# Chrome Web Store listing copy

Package version to upload: **2.0.9** (`dist/zpl-printer-emulator-2.0.9-webstore.zip`)

Paste into [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole).  
Privacy policy URL: https://github.com/junhyukl/zebraZPL/blob/main/README.md#privacy-policy

### Automated upload (optional)

1. Copy `.env.example` → `.env` and fill `CLIENT_ID`, `CLIENT_SECRET`, `REFRESH_TOKEN`
2. Get a refresh token: `npx chrome-webstore-upload-keys`
3. Pack + upload draft:

   **Windows**
   ```powershell
   .\chrome-extension\scripts\publish-webstore.ps1 -PackFirst
   ```

   **macOS / Linux**
   ```bash
   chmod +x chrome-extension/scripts/publish-webstore.sh
   ./chrome-extension/scripts/publish-webstore.sh --pack-first
   ```

4. Upload and submit for review:

   **Windows:** `.\chrome-extension\scripts\publish-webstore.ps1 -Publish`  
   **macOS / Linux:** `./chrome-extension/scripts/publish-webstore.sh --publish`

`.env` is gitignored. Never commit secrets. Same `.env` works on all platforms.

---

## Product name (≤ 45 characters)

**Recommended (SEO):**
```
ZPL Label Preview & Virtual Printer
```
(35 characters)

**Alternative (keep brand first):**
```
ZPL Printer Emulator
```
(20 characters — use if you prefer the current brand name)

Tip: If you keep the short brand name, put keywords in the short + detailed description (below).

---

## Summary / short description (≤ 132 characters)

**Primary (131 characters):**
```
Preview Zebra ZPL labels as PDF—no printer needed. Optional local virtual printer (TCP/HTTP) for Windows, macOS & Linux.
```

**Alt A (128 characters):**
```
ZPL to PDF label preview for Chrome. Test shipping labels without a Zebra printer. Optional TCP/HTTP virtual printer.
```

**Alt B (121 characters):**
```
Convert ZPL to PDF and preview labels instantly. Optional virtual ZPL printer via TCP :9191 or HTTP for local apps.
```

---

## Detailed description

```
ZPL Label Preview & Virtual Printer helps you test Zebra Programming Language (ZPL) labels in Chrome—without a physical Zebra printer.

WHO IT’S FOR
• Warehouse, shipping, and e‑commerce teams who print ZPL labels
• Developers integrating ZPL with WMS, ERP, Shopify, or custom apps
• Anyone who needs a quick ZPL → PDF preview before sending jobs to a real printer

WHAT YOU CAN DO (works right after install)
• Paste ZPL in the popup and open a PDF preview
• Auto-detect label size from ^PW / ^LL when possible
• Choose label size and print density (dpmm / dpi)
• Open preview in a popup window or a tab
• Optional desktop notification when a preview opens

OPTIONAL VIRTUAL PRINTER (companion install)
Want your app or browser tool to “print” to this extension automatically?
Install the free local companion from GitHub Releases, then reload the extension:
https://github.com/junhyukl/zebraZPL/releases/latest

Supported platforms: Windows (Setup.exe), macOS, and Linux (.tar.gz installers).

After it’s connected, send ZPL to:
• TCP  127.0.0.1:9191
• HTTP POST  http://127.0.0.1:8765/zpl

The companion talks to Chrome via Native Messaging and opens a PDF preview for you.

HOW PDF RENDERING WORKS
Label previews are rendered with the Labelary API (internet connection required). Your ZPL is sent to Labelary to produce the PDF you see on screen. See the Privacy Policy for details.

GETTING STARTED
1. Click the extension icon
2. Paste ZPL (or tap Sample)
3. Click View PDF
4. (Optional) Install the virtual printer companion for TCP/HTTP intake

TROUBLESHOOTING
• Popup preview works, but virtual printer shows Disconnected → install the companion for your OS, then reload the extension
• Wrong label size → check ^PW/^LL in your ZPL, or set size/dpmm in Settings
• “forbidden” / Native Host errors → re-run the installer so your Extension ID is registered

SUPPORT (OPTIONAL)
If this tool saves you time, you can support ongoing development on Ko-fi:
https://ko-fi.com/junhyuklee
Donations are optional—the extension stays fully free.

Privacy Policy:
https://github.com/junhyukl/zebraZPL/blob/main/README.md#privacy-policy

Keywords people search for: ZPL preview, Zebra label, ZPL to PDF, virtual ZPL printer, labelary, shipping label test, barcode label emulator.
```

---

## Category & language

| Field | Value |
|-------|--------|
| Primary category | **Productivity** |
| Secondary (if available) | Developer Tools |
| Language | English (add Korean later if you localize the UI) |

---

## Official URL / support

| Field | Suggested value |
|-------|-----------------|
| Homepage / Official URL | https://github.com/junhyukl/zebraZPL |
| Support URL | https://github.com/junhyukl/zebraZPL/issues |
| Privacy policy | https://github.com/junhyukl/zebraZPL/blob/main/README.md#privacy-policy |

---

## Single purpose (review question)

```
Preview ZPL (Zebra Programming Language) label output as PDF, with an optional local virtual printer that receives ZPL over TCP/HTTP and opens the same preview.
```

---

## Permission justifications

| Permission | Justification |
|------------|---------------|
| `storage` | Save user settings (label size, dpmm, UI preferences) and last ZPL for preview/retry |
| `nativeMessaging` | Connect to the optional local companion so apps can send ZPL to a virtual printer |
| `windows` | Open the PDF preview in a dedicated popup window or tab |
| `alarms` | Keep / restore the Native Host connection when the service worker sleeps |
| `notifications` | Optional notice when a preview opens (user can disable in Settings) |
| `https://api.labelary.com/*` | Convert ZPL to PDF for on-screen preview |

---

## Remote code

**Answer: No**

All extension logic is bundled in the package. Labelary is used only as a data API that returns PDF bytes—no remotely hosted JavaScript or WASM is executed by the extension.

---

## Screenshot copy (overlay text)

Use 1280×800 (or 640×400). Keep overlays short; show the real UI underneath.

### 1 — Popup + sample ZPL
- Headline: `Paste ZPL → Preview as PDF`
- Sub: `No physical printer required`
- Show: popup with Sample ZPL filled in and **View PDF** visible

### 2 — PDF preview window
- Headline: `Instant label PDF preview`
- Sub: `Check barcodes & layout before you print`
- Show: preview window with a rendered label

### 3 — Virtual printer connected
- Headline: `Optional virtual printer`
- Sub: `TCP :9191 · HTTP :8765`
- Show: popup status `Virtual printer connected · :8765 / :9191`

### 4 — Settings
- Headline: `Defaults that match your labels`
- Sub: `Size · density (dpmm) · popup or tab`
- Show: options page

### 5 — Cross-platform companion
- Headline: `Windows · macOS · Linux`
- Sub: `Install companion from GitHub Releases`
- Show: Install virtual printer button / release page, or a simple 3-OS graphic + URL

---

## Small promo tile text (440×280)

If the tile is mostly graphic, use only:
```
ZPL → PDF
Label preview
```

Optional subtitle line:
```
Virtual printer optional
```

---

## Marquee / large promo (if submitting)

Keep uncluttered:
```
ZPL Label Preview
Test shipping labels without a Zebra printer
```

---

## YouTube / demo script (≈ 45–60 sec)

1. “Need to test ZPL labels without a printer?”
2. Install from Chrome Web Store → open popup → Sample → View PDF
3. Show PDF barcode/layout
4. “Optional: install the virtual printer companion so your app can POST ZPL to localhost”
5. End card with store link + “Free · Windows, macOS, Linux companion”

---

## Checklist before publish

- [ ] Name + short description pasted
- [ ] Detailed description pasted (update Win/Mac/Linux lines if release URLs change)
- [ ] 5 screenshots with overlays above
- [ ] Privacy policy URL set
- [ ] Permission justifications match the table
- [ ] Remote code = No
- [ ] Single purpose statement filled
- [ ] Optional: Ko-fi line kept clearly “optional”
