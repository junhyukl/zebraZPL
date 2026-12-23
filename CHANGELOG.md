# Changelog

## 2.1.0
- Privacy: last ZPL kept in session storage only unless "Remember last ZPL" is enabled; clear button in Settings.
- Labelary: 30s timeout, retry on network/429/5xx, parallel chunks, per-label sizes for mixed jobs, parse warnings, real PDF page count.
- Preview: Blob URL instead of base64 data URL, Download/Print/Rotate, aria-live status.
- Popup: inline errors, label/byte count with ^XA/^XZ mismatch warning, open/drop .zpl files, custom label size, 3 samples.
- Native host: exponential reconnect backoff with jitter.
- Settings values validated; notifications coalesced during bursts.
- i18n (en/ko) for name/description, keyboard shortcut Ctrl+Shift+Z, minimum Chrome 102.
- Unit tests + CI.

## 2.0.10
- Preview open queue (no dropped jobs), strict per-window payload, Auto label size, host connecting state + ping, ingress validation with ack/error.

## 2.0.9
- Previous release.
