import { DEFAULT_DPMM, FALLBACK_LABEL, MAX_LABELS_PER_PREVIEW, MAX_ZPL_BYTES } from './constants.js';

const SIZE_RE = /^\d+(\.\d+)?x\d+(\.\d+)?$/i;
const COMMON_INCHES = [1, 1.25, 1.5, 2, 2.25, 2.5, 3, 3.5, 4, 4.5, 5, 6, 8];

function dotsToInches(dots, dpmm) {
  const inches = dots / (dpmm * 25.4);
  const rounded = Math.round(inches * 100) / 100;
  for (const c of COMMON_INCHES) {
    if (Math.abs(rounded - c) <= 0.08) return c;
  }
  return rounded;
}

/** Parse ^PW / ^LL from ZPL into Labelary "WxH" inches string. */
export function parseLabelSizeFromZpl(zpl, dpmm = DEFAULT_DPMM) {
  if (!zpl || typeof zpl !== 'string') return null;
  const d = parseFloat(dpmm) || parseFloat(DEFAULT_DPMM);
  if (!(d > 0)) return null;
  const pw = zpl.match(/\^PW(\d+)/i);
  const ll = zpl.match(/\^LL(\d+)/i);
  if (!pw && !ll) return null;
  const w = pw ? dotsToInches(parseInt(pw[1], 10), d) : 4;
  const h = ll ? dotsToInches(parseInt(ll[1], 10), d) : 6;
  if (!(w > 0) || !(h > 0)) return null;
  return `${w}x${h}`;
}

export function resolveLabelSize(zpl, labelSize, dpmm) {
  if (labelSize && SIZE_RE.test(String(labelSize).trim())) {
    return String(labelSize).trim();
  }
  return parseLabelSizeFromZpl(zpl, dpmm) || FALLBACK_LABEL;
}

export function resolveDpmm(dpmm) {
  const v = String(dpmm || DEFAULT_DPMM);
  return ['6', '8', '12', '24'].includes(v) ? v : DEFAULT_DPMM;
}

export function countLabels(zpl) {
  const matches = String(zpl || '').match(/\^XA/gi);
  return matches ? matches.length : 0;
}

/** Validate a ZPL payload at ingress. Returns an error string or null. */
export function validateZpl(zpl) {
  if (!zpl || typeof zpl !== 'string' || !zpl.trim()) return 'Empty ZPL';
  const bytes = new TextEncoder().encode(zpl).length;
  if (bytes > MAX_ZPL_BYTES) return `ZPL is too large (${bytes} bytes, max ${MAX_ZPL_BYTES}).`;
  const labels = countLabels(zpl);
  if (labels > MAX_LABELS_PER_PREVIEW) return `Too many labels (${labels}, max ${MAX_LABELS_PER_PREVIEW}).`;
  return null;
}
