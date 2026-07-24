import {
  LABELARY_BASE,
  MAX_LABELS_PER_PREVIEW,
  MAX_ZPL_BYTES
} from './constants.js';
import { resolveDpmm, resolveLabelSize } from './zpl.js';
import { PDFDocument } from './vendor/pdf-lib.esm.min.js';

// Labelary allows at most 50 labels per request; split larger jobs.
const MAX_LABELS_PER_REQUEST = 50;

function arrayBufferToBase64(buf) {
  const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = '';
  const chunk = 8192;
  for (let i = 0; i < u8.length; i += chunk) {
    bin += String.fromCharCode.apply(null, u8.subarray(i, i + chunk));
  }
  return btoa(bin);
}

/** Split a ZPL stream into individual ^XA…^XZ labels. */
function splitLabels(zpl) {
  const matches = zpl.match(/\^XA[\s\S]*?\^XZ/gi);
  if (matches && matches.length) return matches.map((s) => s.trim());
  const trimmed = (zpl || '').trim();
  return trimmed ? [trimmed] : [];
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function byteLength(text) {
  return new TextEncoder().encode(text || '').length;
}

async function fetchPdfChunk(zpl, labelSize, dpmm) {
  const url = `${LABELARY_BASE}/printers/${dpmm}dpmm/labels/${labelSize}/`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/pdf',
      'User-Agent': 'ZPL-Printer-Emulator/2.0 Chrome'
    },
    body: zpl
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`${res.status}: ${t || res.statusText}`);
  }
  return new Uint8Array(await res.arrayBuffer());
}

/** Merge multiple PDF byte arrays into a single PDF (Uint8Array). */
async function mergePdfs(pdfs) {
  if (pdfs.length === 1) return pdfs[0];
  const merged = await PDFDocument.create();
  for (const bytes of pdfs) {
    const src = await PDFDocument.load(bytes);
    const pages = await merged.copyPages(src, src.getPageIndices());
    for (const p of pages) merged.addPage(p);
  }
  return merged.save();
}

/**
 * Convert ZPL → PDF via Labelary. Splits into 50-label chunks and merges the
 * resulting PDFs so ALL labels are rendered (not just the last one).
 * Returns { ok, pdfBase64, pages } or { ok:false, error }.
 */
export async function fetchLabelaryPdf(zpl, labelSize = '4x6', dpmm = '8') {
  try {
    const input = String(zpl || '').trim();
    if (!input) throw new Error('Empty ZPL');
    if (byteLength(input) > MAX_ZPL_BYTES) {
      throw new Error(`ZPL is too large. Maximum size is ${MAX_ZPL_BYTES} bytes.`);
    }

    const safeDpmm = resolveDpmm(dpmm);
    const safeLabelSize = resolveLabelSize(input, labelSize, safeDpmm);
    const labels = splitLabels(input);
    if (labels.length > MAX_LABELS_PER_PREVIEW) {
      throw new Error(`Too many labels. Maximum preview count is ${MAX_LABELS_PER_PREVIEW}.`);
    }

    const groups =
      labels.length > MAX_LABELS_PER_REQUEST
        ? chunk(labels, MAX_LABELS_PER_REQUEST)
        : [labels];

    const pdfs = [];
    for (const group of groups) {
      const body = group.join('\n');
      pdfs.push(await fetchPdfChunk(body, safeLabelSize, safeDpmm));
    }

    const finalPdf = await mergePdfs(pdfs);
    return {
      ok: true,
      pdfBase64: arrayBufferToBase64(finalPdf),
      pages: labels.length
    };
  } catch (err) {
    return { ok: false, error: err.message || err.name || String(err) };
  }
}
