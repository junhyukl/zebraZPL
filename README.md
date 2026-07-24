# ZPL Printer Emulator (Chrome Extension)

Chrome extension that converts ZPL (Zebra Programming Language) to **PDF** so you can preview labels without a physical printer.

## Features

- Enter ZPL in the popup → PDF preview
- Auto label size from ZPL `^PW` / `^LL`
- Settings: default size, dpmm, popup vs tab, notifications
- Labelary API (internet required)
- **Optional** Windows virtual printer (TCP / HTTP) via companion Setup.exe

## Install

- **Chrome Web Store** — search for *ZPL Printer Emulator*, or install from your listing once published  
- **Unpacked (developers):** `chrome://extensions` → Developer mode → **Load unpacked** → this `chrome-extension` folder

## Usage

1. Click the extension icon  
2. Paste ZPL (or tap **Sample**)  
3. Choose label size / resolution if needed  
4. Click **View PDF**

## Optional: Virtual printer (Windows)

PDF preview from the popup works without this. Install the companion only if you want apps to send ZPL to a local virtual printer (`TCP 127.0.0.1:9191` or `HTTP POST http://127.0.0.1:8765/zpl`) and open a preview automatically.

1. Download **`ZplPrinterEmulator-Setup-*.exe`** from the latest release:  
   **https://github.com/junhyukl/zebraZPL/releases/latest**  
   (Example: [ZplPrinterEmulator-Setup-2.0.4.exe](https://github.com/junhyukl/zebraZPL/releases/download/v2.0.4/ZplPrinterEmulator-Setup-2.0.4.exe))
2. Run the Setup.exe (no admin required). [Node.js](https://nodejs.org/) LTS is required — Setup will warn you if it is missing.
3. Reload the Chrome extension, then open the popup and confirm **Virtual printer connected**.

You can also use **Install virtual printer** in the extension popup (opens the same release page).

**Note:** The virtual printer companion is distributed as Setup.exe only. Its source code is not published.

## Settings

Popup footer **Settings**, or extension details → Extension options.

## Requirements

- Internet access (Labelary API for PDF rendering)
- Virtual printer (optional): Windows + Node.js + Setup.exe above

## Support

If this extension saves you time, you can support ongoing development on [Ko-fi](https://ko-fi.com/junhyuklee). Contributions are optional — the extension remains fully free to use.
