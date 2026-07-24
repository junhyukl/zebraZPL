/**
 * Service worker entry (MV3, ES modules).
 */
import { Actions } from './lib/constants.js';
import { fetchLabelaryPdf } from './lib/labelary.js';
import { connectHost, ensureHostConnected, startHostKeepalive } from './lib/native-host.js';
import { getPendingZpl, openPreviewWindow } from './lib/preview-window.js';
import { getSettings, saveSettings } from './lib/settings.js';
import { resolveDpmm, resolveLabelSize } from './lib/zpl.js';

startHostKeepalive();
connectHost();

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || !msg.action) return false;

  if (msg.action === Actions.GET_ZPL) {
    getPendingZpl(msg.openId || null)
      .then((payload) => sendResponse(payload))
      .catch(() => sendResponse(null));
    return true;
  }

  if (msg.action === Actions.ENSURE_CONNECTED) {
    sendResponse(ensureHostConnected());
    return false;
  }

  if (msg.action === Actions.GET_SETTINGS) {
    getSettings().then(sendResponse);
    return true;
  }

  if (msg.action === Actions.SAVE_SETTINGS) {
    saveSettings(msg.settings || {})
      .then((s) => sendResponse({ ok: true, settings: s }))
      .catch((err) => sendResponse({ ok: false, error: String(err?.message || err) }));
    return true;
  }

  if (msg.action === Actions.OPEN_PREVIEW && msg.zpl) {
    (async () => {
      const settings = await getSettings();
      const dpmm = resolveDpmm(msg.dpmm || settings.defaultDpmm);
      const labelSize = resolveLabelSize(msg.zpl, msg.labelSize, dpmm);
      const payload = await openPreviewWindow(msg.zpl, labelSize, dpmm);
      sendResponse({ ok: true, labelSize: payload.labelSize, dpmm: payload.dpmm });
    })().catch((err) =>
      sendResponse({ ok: false, error: String(err?.message || err) })
    );
    return true;
  }

  if (msg.action === Actions.FETCH_LABELARY && msg.zpl) {
    fetchLabelaryPdf(msg.zpl, msg.labelSize, msg.dpmm).then(sendResponse);
    return true;
  }

  return false;
});
