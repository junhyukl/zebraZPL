import { ALARM_KEEPALIVE, HOST_NAME } from './constants.js';
import { openPreviewWindow } from './preview-window.js';
import { getSettings, setHostStatus } from './settings.js';
import { resolveDpmm, parseLabelSizeFromZpl } from './zpl.js';

let port = null;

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
  chrome.alarms.create(ALARM_KEEPALIVE, { periodInMinutes: 0.25 });
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM_KEEPALIVE && port === null) connectHost();
  });
}

export function connectHost() {
  try {
    port = chrome.runtime.connectNative(HOST_NAME);
    setHostStatus('connected');
  } catch (e) {
    setHostStatus('disconnected', e.message || String(e));
    console.warn('ZPL Emulator: Native host not connected.', e.message);
    setTimeout(connectHost, 10000);
    return;
  }

  port.onMessage.addListener((msg) => {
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
    setTimeout(connectHost, 8000);
  });
}

async function handleIncomingZpl(msg) {
  const settings = await getSettings();
  const dpmm = resolveDpmm(msg.dpmm || settings.defaultDpmm);
  const finalSize =
    msg.labelSize ||
    parseLabelSizeFromZpl(msg.zpl, dpmm) ||
    settings.defaultLabelSize;
  await openPreviewWindow(msg.zpl, finalSize, dpmm);
}
