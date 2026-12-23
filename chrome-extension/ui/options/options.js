import { Actions, DPMM_OPTIONS, LABEL_SIZES } from '../../lib/constants.js';

const els = {
  form: document.getElementById('form'),
  defaultLabelSize: document.getElementById('defaultLabelSize'),
  defaultDpmm: document.getElementById('defaultDpmm'),
  openAsPopup: document.getElementById('openAsPopup'),
  notifyOnOpen: document.getElementById('notifyOnOpen'),
  rememberLastZpl: document.getElementById('rememberLastZpl'),
  saved: document.getElementById('saved'),
  extId: document.getElementById('extId')
};

function fillSelect(select, options, selected) {
  select.innerHTML = '';
  for (const opt of options) {
    const el = document.createElement('option');
    el.value = opt.value;
    el.textContent = opt.label;
    if (opt.value === selected) el.selected = true;
    select.appendChild(el);
  }
}

els.extId.textContent = chrome.runtime.id;

const settings = (await chrome.runtime.sendMessage({ action: Actions.GET_SETTINGS }).catch(() => null)) || {};
fillSelect(els.defaultLabelSize, LABEL_SIZES, settings.defaultLabelSize);
fillSelect(els.defaultDpmm, DPMM_OPTIONS, settings.defaultDpmm);
els.openAsPopup.checked = settings.openAsPopup !== false;
els.notifyOnOpen.checked = settings.notifyOnOpen !== false;
els.rememberLastZpl.checked = settings.rememberLastZpl === true;

els.form.addEventListener('submit', async (e) => {
  e.preventDefault();
  await chrome.runtime.sendMessage({
    action: Actions.SAVE_SETTINGS,
    settings: {
      defaultLabelSize: els.defaultLabelSize.value,
      defaultDpmm: els.defaultDpmm.value,
      openAsPopup: els.openAsPopup.checked,
      notifyOnOpen: els.notifyOnOpen.checked,
      rememberLastZpl: els.rememberLastZpl.checked
    }
  });
  els.saved.classList.remove('hidden');
  setTimeout(() => els.saved.classList.add('hidden'), 1500);
});

document.getElementById('btnClearZpl').addEventListener('click', async () => {
  await chrome.storage.local.remove(['zplPayload', 'labelSize', 'dpmm', 'lastOpenId']);
  try { await chrome.storage.session.remove(['pendingPreview', 'pendingPreviews']); } catch (_) {}
  const el = document.getElementById('cleared');
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 1500);
});
