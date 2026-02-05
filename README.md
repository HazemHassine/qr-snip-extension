# QR Snip & Copy

A lightweight Chrome extension that scans the visible page for a QR code and copies the decoded text to your clipboard.

## Features
- One hotkey to capture and scan the current tab
- Automatic clipboard copy on success
- Desktop notification with the decoded text

## Install (Unpacked)
1. Open `chrome://extensions/`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this folder.
4. Use the command **Scan page for QR Code** or the shortcut:
   - Windows/Linux: `Ctrl+Shift+X`
   - macOS: `Command+Shift+X`

## Usage
- Press the shortcut while viewing a page with a QR code.
- The extension scans the visible area and copies the decoded text.
- A notification will confirm success or show an error.

## Permissions
- `activeTab`: capture the current tab for scanning.
- `scripting`: required by Chrome for extension execution context.
- `offscreen`: run QR decoding offscreen.
- `notifications`: show result status.
- `clipboardWrite`: copy decoded text.

## Files
- `background.js`: service worker; captures screen and sends scan request.
- `offscreen.html`: offscreen document used for decoding.
- `offscreen.js`: QR decode + clipboard copy.
- `jsQR.js`: QR decoding library.
- `copy-helper.html`: legacy clipboard helper (not used by default).

## Development
- No build step is required.
- If you change files, reload the extension from `chrome://extensions/`.

## Notes
- This extension scans the visible portion of the page only.
- Some pages (e.g. protected or special Chrome pages) may not allow capture.
