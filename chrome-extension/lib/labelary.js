import { LABELARY_BASE, MAX_LABELS_PER_PREVIEW, MAX_ZPL_BYTES } from './constants.js';
import { parseLabelSizeFromZpl, resolveDpmm, resolveLabelSize } from './zpl.js';
import { PDFDocument } from './vendor/pdf-lib.esm.min.js';

const MAX_LABELS_PER_REQUEST = 50;

function arrayBufferToBase64(buf) {
  const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < u8.length; i += 8192) {
    bin += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
  }
  return btoa(bin);
}

function splitLabels(zpl) {
  const matches = zpl.match(/\^XA[\s\S]*?\^XZ/gi);
  if (matches && matches.length) return matches.map((s) => s.trim());
  const trimmed = (zpl || '').trim();
  return trimmed ? [trimmed] : [];
}

async function fetchPdfChunk(zpl, labelSize, dpmm, attempt = 0) {
  const url = `${LABELARY_BASE}/printers/${dpmm}dpmm/labels/${labelSize}/`;
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/pdf' },
      body: zpl,
      signal: AbortSignal.timeout(30000)
    });
  } catch (err) {
    if (attempt < 2) {
      await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
      return fetchPdfChunk(zpl, labelSize, dpmm, attempt + 1);
    }
    throw err;
  }
  if (!res.ok) {
    const t = (await res.text()).slice(0, 500);
    if ((res.status === 429 || res.status >= 500) && attempt < 2) {
      await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
      return fetchPdfChunk(zpl, labelSize, dpmm, attempt + 1);
    }
    throw new Error(`${res.status}: ${t || res.statusText}`);
  }
  return new Uint8Array(await res.arrayBuffer());
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) { const i = next++; out[i] = await fn(items[i], i); }
  }));
  return out;
}

async function mergePdfs(pdfs) {
  const merged = await PDFDocument.create();
  for (const bytes of pdfs) {
    const src = await PDFDocument.load(bytes);
    const pages = await merged.copyPages(src, src.getPageIndices());
    for (const p of pages) merged.addPage(p);
  }
  return { bytes: await merged.save(), pages: merged.getPageCount() };
}

export async function fetchLabelaryPdf(zpl, labelSize = 'auto', dpmm = '8') {
  try {
    const input = String(zpl || '').trim();
    if (!input) throw new Error('Empty ZPL');
    if (new TextEncoder().encode(input).length > MAX_ZPL_BYTES) {
      throw new Error(`ZPL is too large. Maximum size is ${MAX_ZPL_BYTES} bytes.`);
    }
    const safeDpmm = resolveDpmm(dpmm);
    const safeLabelSize = resolveLabelSize(input, labelSize, safeDpmm);
    const labels = splitLabels(input);
    if (labels.length > MAX_LABELS_PER_PREVIEW) {
      throw new Error(`Too many labels. Maximum preview count is ${MAX_LABELS_PER_PREVIEW}.`);
    }
    const warnings = [];
    const xaCount = (input.match(/\^XA/gi) || []).length;
    if (xaCount !== labels.length) {
      warnings.push(`Found ${xaCount} ^XA but parsed ${labels.length} complete label(s); check for missing ^XZ.`);
    }
    const explicitSize = /^\d+(\.\d+)?x\d+(\.\d+)?$/i.test(String(labelSize || '').trim());
    const jobs = [];
    for (const label of labels) {
      const size = explicitSize ? safeLabelSize : parseLabelSizeFromZpl(label, safeDpmm) || safeLabelSize;
      const last = jobs[jobs.length - 1];
      if (last && last.size === size && last.labels.length < MAX_LABELS_PER_REQUEST) last.labels.push(label);
      else jobs.push({ size, labels: [label] });
    }
    const pdfs = await mapLimit(jobs, 3, (job) => fetchPdfChunk(job.labels.join('\n'), job.size, safeDpmm));
    const { bytes: finalPdf, pages } = await mergePdfs(pdfs);
    return { ok: true, pdfBase64: arrayBufferToBase64(finalPdf), pages, warnings };
  } catch (err) {
    return { ok: false, error: err.message || err.name || String(err) };
  }
}
