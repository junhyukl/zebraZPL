import {
  Actions,
  DPMM_OPTIONS,
  LABEL_SIZES,
  NATIVE_HOST_RELEASE_URL,
  SAMPLE_ZPL
} from '../../lib/constants.js';

const els = {
  zpl: document.getElementById('zpl'),
  labelSize: document.getElementById('labelSize'),
  dpmm: document.getElementById('dpmm'),
  btnPreview: document.getElementById('btnPreview'),
  btnSample: document.getElementById('btnSample'),
  hostStatus: document.getElementById('hostStatus'),
  hostStatusMsg: document.getElementById('hostStatusMsg'),
  hostStatusHint: document.getElementById('hostStatusHint'),
  hostStatusActions: document.getElementById('hostStatusActions'),
  btnInstallHost: document.getElementById('btnInstallHost'),
  btnReconnect: document.getElementById('btnReconnect')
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

async function loadDefaults() {
  const settings = await chrome.runtime.sendMessage({ action: Actions.GET_SETTINGS });
  fillSelect(els.labelSize, LABEL_SIZES, settings?.defaultLabelSize || 'auto');
  fillSelect(els.dpmm, DPMM_OPTIONS, settings?.defaultDpmm || '8');
}

function installHintForOs(os) {
  if (os === 'mac') {
    return 'Download the macOS package (.tar.gz) from GitHub Releases, run Install.command, then reload this extension.';
  }
  if (os === 'linux') {
    return 'Download the Linux package (.tar.gz) from GitHub Releases, run ./install.sh, then reload this extension.';
  }
  if (os === 'win') {
    return 'Download Setup.exe from GitHub Releases, run it, then reload this extension.';
  }
  return 'Virtual printer companion is available for Windows, macOS, and Linux. See GitHub Releases.';
}

async function updateHostStatus() {
  let os = 'win';
  try {
    const platform = await chrome.runtime.getPlatformInfo();
    os = platform?.os || os;
  } catch (_) {}

  chrome.storage.local.get(
    ['nativeHostStatus', 'nativeHostError', 'lastPreviewOpen'],
    (data) => {
      const status = data.nativeHostStatus;
      const err = data.nativeHostError || '';
      els.hostStatusHint.classList.add('hidden');
      els.hostStatusActions.classList.add('hidden');
      els.hostStatusHint.textContent = '';

      if (status === 'connecting') {
        els.hostStatus.dataset.state = 'connecting';
        els.hostStatusMsg.textContent = 'Virtual printer connecting…';
      } else if (status === 'connected') {
        els.hostStatus.dataset.state = 'connected';
        els.hostStatusMsg.textContent = 'Virtual printer connected · :8765 / :9191';
      } else {
        els.hostStatus.dataset.state = 'disconnected';
        els.hostStatusMsg.textContent = 'Virtual printer disconnected';
        els.hostStatusHint.textContent = installHintForOs(os);
        if (err) els.hostStatusHint.textContent += ` · ${err}`;
        els.hostStatusHint.classList.remove('hidden');
        els.hostStatusActions.classList.remove('hidden');
      }

      const last = data.lastPreviewOpen;
      if (last?.at && Date.now() - last.at < 60000) {
        const extra = last.ok
          ? `Last preview OK (${last.method || 'ok'})`
          : `Last failure: ${last.error || 'unknown'}`;
        els.hostStatusHint.textContent = els.hostStatusHint.textContent
          ? `${els.hostStatusHint.textContent} · ${extra}`
          : extra;
        els.hostStatusHint.classList.remove('hidden');
      }
    }
  );
}

chrome.runtime.sendMessage({ action: Actions.ENSURE_CONNECTED }).catch(() => {});

els.btnInstallHost.addEventListener('click', () => {
  chrome.tabs.create({ url: NATIVE_HOST_RELEASE_URL });
});

els.btnReconnect.addEventListener('click', () => {
  els.btnReconnect.disabled = true;
  els.btnReconnect.textContent = 'Connecting…';
  chrome.runtime.sendMessage({ action: Actions.ENSURE_CONNECTED }, () => {
    setTimeout(() => {
      updateHostStatus();
      els.btnReconnect.disabled = false;
      els.btnReconnect.textContent = 'Reconnect';
    }, 1200);
  });
});

els.btnPreview.addEventListener('click', async () => {
  const zpl = els.zpl.value.trim();
  if (!zpl) {
    alert('Please enter ZPL code.');
    return;
  }
  els.btnPreview.disabled = true;
  els.btnPreview.textContent = 'Converting…';
  try {
    const resp = await chrome.runtime.sendMessage({
      action: Actions.OPEN_PREVIEW,
      zpl,
      labelSize: els.labelSize.value,
      dpmm: els.dpmm.value
    });
    if (resp && resp.ok === false) alert('Failed to open window: ' + (resp.error || ''));
  } catch (e) {
    alert('Failed to open window: ' + (e.message || e));
  } finally {
    els.btnPreview.disabled = false;
    els.btnPreview.textContent = 'View PDF';
  }
});

els.btnSample.addEventListener('click', () => {
  els.zpl.value = SAMPLE_ZPL;
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (
    area === 'local' &&
    (changes.nativeHostStatus || changes.nativeHostError || changes.lastPreviewOpen)
  ) {
    updateHostStatus();
  }
});

await loadDefaults();
updateHostStatus();
