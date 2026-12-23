/** Shared constants for ZPL Label Preview & Virtual Printer */
export const APP_NAME = 'ZPL Label Preview & Virtual Printer';
export const HOST_NAME = 'com.zpl.emulator';
export const DONATION_URL = 'https://ko-fi.com/junhyuklee';
/** Companion Native Host downloads (ZIP / Setup). Prefer /releases/latest. */
export const NATIVE_HOST_RELEASE_URL =
  'https://github.com/junhyukl/zebraZPL/releases/latest';

export const DEFAULT_LABEL = 'auto';
export const FALLBACK_LABEL = '4x6';
export const DEFAULT_DPMM = '8';

export const LABELARY_BASE = 'https://api.labelary.com/v1';
export const PREVIEW_PATH = 'ui/preview/preview.html';

// Chrome Native Messaging messages from the host to Chrome are capped at 1 MB.
// Keep the ZPL payload below that limit with JSON overhead left available.
export const MAX_ZPL_BYTES = 900 * 1024;
export const MAX_LABELS_PER_PREVIEW = 500;

export const ALARM_KEEPALIVE = 'zpl-keepalive';

export const LABEL_SIZES = [
  { value: 'auto', label: 'Auto (from ZPL)' },
  { value: '2x1', label: '2 × 1' },
  { value: '2x2', label: '2 × 2' },
  { value: '3x2', label: '3 × 2' },
  { value: '4x2', label: '4 × 2' },
  { value: '4x6', label: '4 × 6' },
  { value: '4x8', label: '4 × 8' },
  { value: '6x4', label: '6 × 4' },
  { value: 'custom', label: 'Custom…' }
];

export const DPMM_OPTIONS = [
  { value: '6', label: '6 dpmm (152 dpi)' },
  { value: '8', label: '8 dpmm (203 dpi)' },
  { value: '12', label: '12 dpmm (304 dpi)' },
  { value: '24', label: '24 dpmm (609 dpi)' }
];

export const SAMPLE_ZPL = `^XA
^FO50,50^ADN,36,20^FDHello World^FS
^FO50,120^BY2^BCN,100,Y,N,N^FD12345678^FS
^FO50,280^ADN,24,14^FDZPL Label Preview^FS
^XZ`;

export const Actions = Object.freeze({
  GET_ZPL: 'getZplForNewTab',
  ENSURE_CONNECTED: 'ensureConnected',
  OPEN_PREVIEW: 'openPreviewWindow',
  FETCH_LABELARY: 'fetchLabelary',
  GET_SETTINGS: 'getSettings',
  SAVE_SETTINGS: 'saveSettings'
});

export const SAMPLES = [
  SAMPLE_ZPL,
  '^XA\n^FO40,40^ADN,30,18^FDShip to: Jane Doe^FS\n^FO40,90^ADN,24,14^FD123 Main St^FS\n^FO40,150^BY3^BCN,120,Y,N,N^FD1Z999AA10123456784^FS\n^XZ',
  '^XA\n^FO60,60^BQN,2,8^FDQA,https://example.com^FS\n^FO60,320^ADN,28,16^FDQR sample^FS\n^XZ'
];
