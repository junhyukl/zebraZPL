import { ALARM_KEEPALIVE, HOST_NAME } from './constants.js';
import { openPreviewWindow } from './preview-window.js';
import { getSettings, notify, setHostStatus } from './settings.js';
import { resolveDpmm, parseLabelSizeFromZpl, validateZpl } from './zpl.js';

let port = null;
let reconnectDelayMs = 8000;

export function getPort() {
  return port;
}

export function ensureHostConnected() {
  if (port === null) {
    connectHost();
    return { reconnecting: true };
  }
  return { reconnecting: false, alreadyConnected: true };
}

export function startHostKeepalive() {
  chrome.alarms.create(ALARM_KEEPALIVE, { periodInMinutes: 0.5 });
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM_KEEPALIVE && port === null) connectHost();
  });
}

export function connectHost() {
  try {
    port = chrome.runtime.connectNative(HOST_NAME);
    // Not 'connected' yet: connectNative succeeds synchronously even when the
    // host is missing (disconnect arrives async). A hello/pong from the host
    // confirms immediately; legacy hosts that stay silent are confirmed after
    // a grace period with no disconnect.
    setHostStatus('connecting');
    const thisPort = port;
    try { port.postMessage({ type: 'ping', protocol: 1 }); } catch (_) {}
    setTimeout(() => {
      if (port === thisPort) setHostStatus('connected');
    }, 1500);
  } catch (e) {
    setHostStatus('disconnected', e.message || String(e));
    console.warn('ZPL Emulator: Native host not connected.', e.message);
    scheduleReconnect();
    return;
  }

  port.onMessage.addListener((msg) => {
    reconnectDelayMs = 8000;
    setHostStatus('connected');
    if (msg && (msg.type === 'hello' || msg.type === 'pong')) return;
    if (msg && typeof msg.zpl === 'string' && msg.zpl.length > 0) {
      handleIncomingZpl(msg).catch((err) =>
        console.error('ZPL Emulator: open from host failed', err)
      );
    }
  });

  port.onDisconnect.addListener(() => {
    port = null;
    const err = chrome.runtime.lastError ? chrome.runtime.lastError.message : null;
    setHostStatus('disconnected', err);
    if (err) console.warn('ZPL Emulator: Host disconnected.', err);
    scheduleReconnect();
  });
}

async function handleIncomingZpl(msg) {
  const invalid = validateZpl(msg.zpl);
  if (invalid) {
    try { port?.postMessage({ type: 'error', ok: false, error: invalid }); } catch (_) {}
    await notify('Rejected ZPL from virtual printer: ' + invalid, { force: true });
    return;
  }
  const settings = await getSettings();
  const dpmm = resolveDpmm(msg.dpmm || settings.defaultDpmm);
  const finalSize =
    msg.labelSize ||
    parseLabelSizeFromZpl(msg.zpl, dpmm) ||
    settings.defaultLabelSize;
  await openPreviewWindow(msg.zpl, finalSize, dpmm);
  try { port?.postMessage({ type: 'ack', ok: true }); } catch (_) {}
}

function scheduleReconnect() {
  const jitter = Math.random() * 1000;
  setTimeout(connectHost, reconnectDelayMs + jitter);
  reconnectDelayMs = Math.min(reconnectDelayMs * 2, 5 * 60 * 1000);
}
