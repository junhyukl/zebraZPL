import { PREVIEW_PATH } from './constants.js';
import { getSettings, notify } from './settings.js';
import { resolveDpmm, resolveLabelSize, validateZpl } from './zpl.js';

// Serialize preview opens so concurrent jobs (e.g. virtual-printer bursts)
// queue up instead of being dropped or overwriting each other's payload.
let openChain = Promise.resolve();
const MAX_PENDING_PAYLOADS = 20;

function newOpenId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Persist ZPL and open preview (popup or tab per settings).
 */
export function openPreviewWindow(zpl, labelSize, dpmm) {
  const run = openChain.then(() => openPreviewWindowNow(zpl, labelSize, dpmm));
  openChain = run.catch(() => {});
  return run;
}

async function openPreviewWindowNow(zpl, labelSize, dpmm) {
  const invalid = validateZpl(zpl);
  if (invalid) throw new Error(invalid);
  const settings = await getSettings();
  const openId = newOpenId();
  const payload = {
    openId,
    zpl,
    labelSize: resolveLabelSize(zpl, labelSize || settings.defaultLabelSize, dpmm || settings.defaultDpmm),
    dpmm: resolveDpmm(dpmm || settings.defaultDpmm)
  };

  if (settings.rememberLastZpl) {
    await chrome.storage.local.set({
      zplPayload: zpl,
      labelSize: payload.labelSize,
      dpmm: payload.dpmm,
      lastOpenId: openId
    });
  } else {
    // Labels often contain names/addresses: keep payload in session storage
    // only, and clear any previously remembered copy.
    await chrome.storage.local.remove(['zplPayload', 'labelSize', 'dpmm', 'lastOpenId']);
  }
  try {
    const { pendingPreviews = {} } = await chrome.storage.session.get(['pendingPreviews']);
    pendingPreviews[openId] = payload;
    const ids = Object.keys(pendingPreviews);
    for (const id of ids.slice(0, Math.max(0, ids.length - MAX_PENDING_PAYLOADS))) {
      delete pendingPreviews[id];
    }
    await chrome.storage.session.set({ pendingPreview: payload, pendingPreviews });
  } catch (e) {
    console.warn('ZPL Emulator: storage.session failed', e);
  }

  await createPreviewWindow(openId, settings.openAsPopup !== false);
  return payload;
}

async function createPreviewWindow(openId, asPopup) {
  const url =
    chrome.runtime.getURL(PREVIEW_PATH) +
    (openId ? `?id=${encodeURIComponent(openId)}` : '');

  try {
    let tab;
    try {
      const last = await chrome.windows.getLastFocused();
      tab = await chrome.tabs.create({
        url,
        active: true,
        windowId: last?.id
      });
    } catch (_) {
      tab = await chrome.tabs.create({ url, active: true });
    }

    let method = 'tab';
    if (asPopup) {
      try {
        const win = await chrome.windows.create({
          tabId: tab.id,
          type: 'popup',
          focused: true,
          width: 960,
          height: 720,
          left: 80,
          top: 80
        });
        if (win?.id != null) {
          await chrome.windows.update(win.id, {
            focused: true,
            drawAttention: true,
            state: 'normal'
          });
        }
        method = 'tab-then-popup';
        await chrome.storage.local.set({
          lastPreviewOpen: { ok: true, method, windowId: win?.id, at: Date.now() }
        });
        await notify('PDF preview opened');
        return;
      } catch (err) {
        method = 'tab-only';
        await chrome.storage.local.set({
          lastPreviewOpen: {
            ok: true,
            method,
            error: String(err?.message || err),
            at: Date.now()
          }
        });
        await notify('Opened preview tab');
        return;
      }
    }

    await chrome.storage.local.set({
      lastPreviewOpen: { ok: true, method, at: Date.now() }
    });
    await notify('Opened preview tab');
  } catch (err) {
    console.error('ZPL Emulator: createPreviewWindow failed', err);
    await chrome.storage.local.set({
      lastPreviewOpen: {
        ok: false,
        error: String(err?.message || err),
        at: Date.now()
      }
    });
    await notify('Failed to open preview: ' + (err?.message || err), { force: true });
    throw err;
  }
}

export async function getPendingZpl(openId = null) {
  try {
    const session = await chrome.storage.session.get(['pendingPreview', 'pendingPreviews']);
    if (openId) {
      // Strict: a window must only ever show its own payload. No fallback to
      // the latest ZPL, which may belong to a different job.
      const pending = session.pendingPreviews?.[openId];
      return pending?.zpl
        ? { zpl: pending.zpl, labelSize: pending.labelSize, dpmm: pending.dpmm }
        : null;
    }
    const pending = session.pendingPreview;
    if (pending?.zpl) {
      return { zpl: pending.zpl, labelSize: pending.labelSize, dpmm: pending.dpmm };
    }
  } catch (_) {
    if (openId) return null;
  }

  if (openId) return null;
  const stored = await chrome.storage.local.get(['zplPayload', 'labelSize', 'dpmm']);
  if (stored.zplPayload) {
    return {
      zpl: stored.zplPayload,
      labelSize: stored.labelSize,
      dpmm: stored.dpmm
    };
  }
  return null;
}
