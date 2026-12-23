import { APP_NAME, DEFAULT_DPMM, DEFAULT_LABEL } from './constants.js';

const DEFAULTS = {
  defaultLabelSize: DEFAULT_LABEL,
  defaultDpmm: DEFAULT_DPMM,
  openAsPopup: true,
  notifyOnOpen: true,
  rememberLastZpl: false
};

const VALIDATORS = {
  defaultLabelSize: (v) => v === 'auto' || /^\d+(\.\d+)?x\d+(\.\d+)?$/i.test(String(v)),
  defaultDpmm: (v) => ['6', '8', '12', '24'].includes(String(v)),
  openAsPopup: (v) => typeof v === 'boolean',
  notifyOnOpen: (v) => typeof v === 'boolean',
  rememberLastZpl: (v) => typeof v === 'boolean'
};

export async function getSettings() {
  const stored = await chrome.storage.local.get(Object.keys(DEFAULTS));
  const out = { ...DEFAULTS };
  for (const key of Object.keys(DEFAULTS)) {
    if (stored[key] !== undefined && VALIDATORS[key](stored[key])) out[key] = stored[key];
  }
  return out;
}

export async function saveSettings(partial) {
  const next = {};
  for (const key of Object.keys(DEFAULTS)) {
    if (partial[key] !== undefined && VALIDATORS[key](partial[key])) next[key] = partial[key];
  }
  await chrome.storage.local.set(next);
  return getSettings();
}

export async function setHostStatus(status, error = null) {
  await chrome.storage.local.set({
    nativeHostStatus: status,
    nativeHostError: error || null
  });
}

let lastNotifyAt = 0;
let suppressedNotifies = 0;

export async function notify(message, { force = false } = {}) {
  const { notifyOnOpen } = await getSettings();
  if (!force && !notifyOnOpen) return;
  // Coalesce bursts (virtual-printer batches) into at most one per 10s.
  const now = Date.now();
  if (!force && now - lastNotifyAt < 10000) { suppressedNotifies++; return; }
  if (suppressedNotifies > 0) {
    message = `${message} (+${suppressedNotifies} more)`;
    suppressedNotifies = 0;
  }
  lastNotifyAt = now;
  try {
    await chrome.notifications.create({
      type: 'basic',
      iconUrl: chrome.runtime.getURL('icons/icon128.png'),
      title: APP_NAME,
      message
    });
  } catch (_) {}
}
