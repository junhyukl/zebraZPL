# ZPL Label Preview & Virtual Printer (Chrome Extension)

Chrome extension that converts ZPL (Zebra Programming Language) to **PDF** so you can preview labels without a physical printer.

## Features

- Enter ZPL in the popup → PDF preview
- Auto label size from ZPL `^PW` / `^LL`
- Settings: default size, dpmm, popup vs tab, notifications
- Labelary API (internet required)
- **Optional** virtual printer (TCP / HTTP) via companion — Windows Setup.exe, or macOS/Linux `.tar.gz`

## Install

- **Chrome Web Store** — search for *ZPL Label Preview & Virtual Printer*
  Store listing copy: [`STORE_LISTING.md`](STORE_LISTING.md)
- **Unpacked (developers):** `chrome://extensions` → Developer mode → **Load unpacked** → this `chrome-extension` folder

## Usage

1. Click the extension icon  
2. Paste ZPL (or tap **Sample**)  
3. Choose label size / resolution if needed  
4. Click **View PDF**

## Optional: Virtual printer (Windows / macOS / Linux)

PDF preview from the popup works without this. Install the companion only if you want apps to send ZPL to a local virtual printer (`TCP 127.0.0.1:9191` or `HTTP POST http://127.0.0.1:8765/zpl`) and open a preview automatically.

[Node.js](https://nodejs.org/) LTS is required. Download from the latest release:  
**https://github.com/junhyukl/zebraZPL/releases/latest**

### Windows

1. Download **`ZplPrinterEmulator-Setup-*.exe`**
2. Run Setup.exe (no admin). It auto-detects your Chrome Extension ID when the extension is already installed.
3. Reload the Chrome extension → confirm **Virtual printer connected**.

### macOS

1. Download **`ZplPrinterEmulator-macOS-*.tar.gz`**, unzip it
2. Double-click **`Install.command`** (or run `./native-host/install-macos.sh` in Terminal)
3. Reload the Chrome extension → confirm **Virtual printer connected**

### Linux

1. Download **`ZplPrinterEmulator-linux-*.tar.gz`**, unpack it (`tar -xzf …`)
2. Run **`./install.sh`** (or `./native-host/install-linux.sh`)
3. Reload the Chrome extension → confirm **Virtual printer connected**

You can also use **Install virtual printer** in the extension popup (opens the same release page).

**Note:** The virtual printer companion is distributed as installers only. Its source code is not published.

## Security notes

- The virtual printer companion should listen on `127.0.0.1` only by default (TCP 9191 / HTTP 8765). Exposing it to your LAN without a token lets anyone on the network push labels to your screen.
- Last ZPL is kept in session storage only unless you enable "Remember last ZPL" in Settings. Clear it anytime from Settings.
- Native Messaging protocol: [`docs/native-host-protocol.md`](docs/native-host-protocol.md). Verify installer checksums from the release page before running them.

## Settings

Popup footer **Settings**, or extension details → Extension options.

## Requirements

- Internet access (Labelary API for PDF rendering)
- Virtual printer (optional): Windows, macOS, or Linux + Node.js + companion installer above

## Support

If this extension saves you time, you can support ongoing development on [Ko-fi](https://ko-fi.com/junhyuklee). Contributions are optional — the extension remains fully free to use.

## Privacy Policy

**Last updated:** 2026-12-23

This privacy policy describes how the **ZPL Printer Emulator** Chrome extension (“the Extension”) handles information.

Chrome Web Store privacy field URL (this section):  
https://github.com/junhyukl/zebraZPL/blob/main/README.md#privacy-policy

### Who we are

The Extension is provided as software that runs in your browser.  
Contact: [github.com/junhyukl/zebraZPL](https://github.com/junhyukl/zebraZPL)

### What the Extension does

- Converts ZPL label data to PDF for on-screen preview (via the Labelary API).
- Optionally connects to a **local Native Host** on your computer to receive ZPL over TCP/HTTP (virtual printer).

### Data we process

**Stored on your device (Chrome `storage`)**

- Last ZPL payload used for preview, kept in session storage only (cleared when the browser session ends) unless you enable "Remember last ZPL" in Settings, in which case it is kept in local storage until you clear it from Settings
- Settings you choose (default label size, resolution, popup/notification preferences)
- Connection status for the local Native Host

This data stays in your browser profile. We do **not** operate a backend that collects or sells this data.

**Sent over the network**

- When you generate a PDF preview, ZPL content is sent to **Labelary** (`https://api.labelary.com`) solely to render a PDF.
- See Labelary’s own terms/privacy for how they handle requests.

**Local Native Host (optional companion)**

- If installed, ZPL may be received on your machine (`localhost` / LAN) on ports **8765** (HTTP) and **9191** (TCP) and forwarded to the Extension via Chrome Native Messaging.
- That traffic does not leave your machine except when you then preview via Labelary as above.

### Data we do not collect

- We do not require an account.
- We do not sell personal data.
- We do not use advertising trackers in the Extension.

### Permissions (why they are needed)

| Permission | Purpose |
|------------|---------|
| `storage` | Save settings and last ZPL for preview |
| `nativeMessaging` | Talk to the optional local virtual-printer host |
| `windows` | Open the PDF preview window or tab |
| `alarms` | Keep / restore Native Host connection while Chrome runs |
| `notifications` | Optional notice when a preview opens |
| `https://api.labelary.com/*` | Convert ZPL to PDF |

### Children’s privacy

The Extension is not directed at children under 13.

### Changes

We may update this policy. The “Last updated” date will change when we do.

### Contact

Questions: [github.com/junhyukl/zebraZPL](https://github.com/junhyukl/zebraZPL)

### Donations

Optional tips via Ko-fi are handled by that processor under its own policy. This Extension does not process card numbers.
