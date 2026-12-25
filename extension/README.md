# Bort Chess - browser extension

The same Bort experience on mobile browsers: chess.com ad blocking, Bort navy
surfaces, board and piece themes, and Analyze game -> the bundled local WintrChess
build (Stockfish 19, fully offline, no ads).

## Supported browsers

- **Orion on iOS** (Kagi's browser, supports Chrome/Firefox WebExtensions)
- **Android browsers with extension support**: Firefox for Android, Edge for Android,
  Kiwi Browser, Samsung Internet (Chromium-based, Manifest V3)

## Install

### Android
- **Firefox**: open `about:debugging` -> This Firefox -> Load Temporary Add-on -> pick `manifest.json`.
  For a permanent install, package the folder as a `.zip` and distribute via AMO (signed) or use a
  Firefox fork with extension support.
- **Kiwi / Edge / Samsung Internet**: enable developer mode in the extensions settings and
  "Load unpacked"/"Install from file" the `extension` folder (zipped).

### Orion on iOS
1. Open `extension` in Orion's Extensions settings (Kagi supports Chrome Web Store extensions).
2. If loading from a file, zip the folder and install it via Orion's "Install from file".
3. Enable the extension for `chess.com` in Orion's site permissions.

## Notes

- The popup toggles ad blocking and picks a board/piece theme.
- Analyze game on chess.com copies the PGN and opens the bundled local WintrChess
  review in an overlay (Stockfish 19 in the browser; nothing is uploaded, no ads),
  flipped so your pieces start at the bottom, with your Bort board/piece themes.
- Bundled themes come from public chess.com asset mirrors; the art belongs to chess.com.
