import { Actions } from '../../lib/constants.js';

const statusEl = document.getElementById('status');
const pdfFrame = document.getElementById('pdfFrame');
const errorEl = document.getElementById('error');
const errorMessage = document.getElementById('errorMessage');

function getOpenIdFromUrl() {
  try {
    return new URLSearchParams(location.search).get('id');
  } catch (_) {
    return null;
  }
}

function sendMessageAsync(message) {
  return new Promise((resolve) => {
    try {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) resolve(null);
        else resolve(response || null);
      });
    } catch (_) {
      resolve(null);
    }
  });
}

let currentPayload = null;
let pdfUrl = null;
let rotation = 0;

async function loadAndRender(payload) {
  if (payload?.zpl) currentPayload = payload;
  let zplPayload = payload?.zpl;
  let labelSize = payload?.labelSize || '4x6';
  let dpmmVal = payload?.dpmm || '8';

  if (!zplPayload) {
    const stored = await chrome.storage.local.get(['zplPayload', 'labelSize', 'dpmm']);
    zplPayload = stored.zplPayload;
    labelSize = stored.labelSize || labelSize;
    dpmmVal = stored.dpmm || dpmmVal;
  }

  if (!zplPayload) {
    errorEl.classList.remove('hidden');
    errorMessage.textContent =
      'No ZPL saved. Enter ZPL in the extension popup and click View PDF.';
    pdfFrame.style.display = 'none';
    statusEl.textContent = 'No ZPL';
    return;
  }

  statusEl.textContent = 'Converting to PDF…';
  errorEl.classList.add('hidden');
  pdfFrame.style.display = 'none';

  try {
    const resp = await sendMessageAsync({
      action: Actions.FETCH_LABELARY,
      zpl: zplPayload,
      labelSize,
      dpmm: dpmmVal
    });
    if (!resp?.ok) throw new Error(resp?.error || 'Failed to fetch');
    const bytes = Uint8Array.from(atob(resp.pdfBase64), (c) => c.charCodeAt(0));
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    pdfUrl = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    pdfFrame.src = pdfUrl;
    pdfFrame.style.display = 'block';
    const warn = resp.warnings?.length ? ` — ${resp.warnings.join(' ')}` : '';
    statusEl.textContent = `${labelSize} · ${dpmmVal}dpmm · ${resp.pages} page(s)${warn}`;
  } catch (err) {
    errorEl.classList.remove('hidden');
    const msg = err?.message || 'PDF conversion failed';
    let hint = '';
    if (/fetch|NetworkError/i.test(msg)) {
      hint = ' — Check your internet connection and Labelary access.';
    }
    errorMessage.textContent = msg + hint;
    statusEl.textContent = 'Error';
  }
}

async function bootPreview() {
  const openId = getOpenIdFromUrl();
  for (let i = 0; i < 8; i++) {
    const response = await sendMessageAsync({ action: Actions.GET_ZPL, openId });
    if (response?.zpl) {
      await loadAndRender(response);
      return;
    }
    if (!openId) {
      const stored = await chrome.storage.local.get(['zplPayload']);
      if (stored.zplPayload) {
        await loadAndRender();
        return;
      }
    }
    await new Promise((r) => setTimeout(r, 80));
  }
  if (openId) {
    // This window's payload is gone (expired/evicted). Never substitute a
    // different job's ZPL.
    errorEl.classList.remove('hidden');
    errorMessage.textContent = 'This preview has expired. Send the label again to reopen it.';
    pdfFrame.style.display = 'none';
    statusEl.textContent = 'Expired';
    return;
  }
  await loadAndRender();
}

function retry() {
  errorEl.classList.add('hidden');
  loadAndRender(currentPayload);
}

document.getElementById('btnClose').addEventListener('click', () => window.close());
document.getElementById('btnRetry').addEventListener('click', retry);
document.getElementById('btnRetryError').addEventListener('click', retry);

bootPreview();

document.getElementById('btnDownload').addEventListener('click', () => {
  if (!pdfUrl) return;
  const a = document.createElement('a');
  a.href = pdfUrl;
  a.download = 'zpl-labels.pdf';
  a.click();
});
document.getElementById('btnPrint').addEventListener('click', () => {
  pdfFrame.contentWindow?.focus();
  pdfFrame.contentWindow?.print();
});
document.getElementById('btnRotate').addEventListener('click', () => {
  rotation = (rotation + 90) % 360;
  pdfFrame.style.transform = `rotate(${rotation}deg)`;
});
