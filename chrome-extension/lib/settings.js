import { APP_NAME, DEFAULT_DPMM, DEFAULT_LABEL } from './constants.js';

const DEFAULTS = {
  defaultLabelSize: DEFAULT_LABEL,
  defaultDpmm: DEFAULT_DPMM,
  openAsPopup: true,
  notifyOnOpen: true
};

export async function getSettings() {
  const stored = await chrome.storage.local.get(Object.keys(DEFAULTS));
  return { ...DEFAULTS, ...stored };
}

export async function saveSettings(partial) {
  const next = {};
  for (const key of Object.keys(DEFAULTS)) {
    if (partial[key] !== undefined) next[key] = partial[key];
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

export async function notify(message, { force = false } = {}) {
  const { notifyOnOpen } = await getSettings();
  if (!force && !notifyOnOpen) return;
  try {
    await chrome.notifications.create({
      type: 'basic',
      iconUrl: chrome.runtime.getURL('icons/icon128.png'),
      title: APP_NAME,
      message
    });
  } catch (_) {}
}
