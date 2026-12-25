# Bort Chess.com for Windows

A native PC chess client around the live [chess.com](https://www.chess.com/),
built with the same architecture as the Bort Mail desktop app
(`BUILD-GUIDE.md`): Tkinter installer + PyInstaller onefile exes + pywebview on
the WebView2 runtime.

It is **not** a copy of the site. The app loads `https://www.chess.com/` directly,
so every change chess.com ships appears in the app immediately â€” no rebuild, no
reinstall, no update check.

```
ChessComSetup.exe  (PyInstaller + Tkinter installer, ~49 MB)
   â”œâ”€ embeds â”€â”€> ChessComWeb.exe  (PyInstaller + pywebview shell, ~19 MB)
   â””â”€ embeds â”€â”€> chesscom.ico, installer_logo.png
        â”‚
        â””â”€ installs to %LOCALAPPDATA%\ChessCom\
             â”œâ”€ ChessCom.exe          (the shell exe, renamed)
             â”œâ”€ chesscom.ico
             â”œâ”€ uninstall.bat
             â”œâ”€ settings.json         (Bort client settings)
             â”œâ”€ notifications_enabled.txt
             â””â”€ webview\EBWebView\    (persistent cookies + localStorage)
```

## Files

| File | Role |
|---|---|
| `chesscom_pc.py` | The desktop shell: window, ad blocker, Bort settings panel, `window.ChessComApp` bridge, native toasts. |
| `ChessComWeb.spec` | PyInstaller recipe for the shell â†’ `dist\ChessComWeb.exe`. |
| `chesscom_setup.py` | Tkinter installer with animated Pillow-drawn progress UI. |
| `ChessComSetup.spec` | PyInstaller recipe for the installer (embeds the shell exe). |
| `make_icon.py` | Generates `chesscom.ico` (multi-size) and `installer_logo.png`. |
| `fetch_boards.py` | Downloads/optimizes the board textures into `boards\` + `board_manifest.json`. |
| `fetch_pieces.py` | Downloads/optimizes the 40 piece sets into `pieces\` + `piece_manifest.json`. |
| `make_thumbs.py` | Builds the 96px picker previews (`boards_thumbs\`, `pieces_thumbs\`). |
| `boards\`, `pieces\`, manifests | Bundled board/piece assets (embedded in the shell exe). |
| `chesscom.ico`, `installer_logo.png` | Generated artwork. |
| `wintr/` | Bundled local WintrChess build (GPL-3.0; Stockfish 19 WASM, Bort-themed - see `wintr/licenses/`). |
| `build.ps1` | One-command rebuild: icon â†’ shell â†’ installer. |
| `dist\ChessComWeb.exe` | Standalone shell (usable as-is, no install needed). |
| `dist\ChessComSetup.exe` | Installer: shortcuts, Apps & Features entry, uninstaller. |

## Build

Requires Windows, Python 3.13, and the WebView2 runtime (preinstalled on
Windows 11 and current Windows 10).

```powershell
python -m pip install pywebview pyinstaller pillow
cd C:\Users\ELITE\chess-com-desktop
.\build.ps1
```

Or step by step:

```powershell
python make_icon.py
python -m PyInstaller ChessComWeb.spec --noconfirm    # -> dist\ChessComWeb.exe
python -m PyInstaller ChessComSetup.spec --noconfirm  # -> dist\ChessComSetup.exe
```

**Always rebuild the installer after rebuilding the shell** â€” the installer
embeds a copy of `dist\ChessComWeb.exe`.

## Run

- Standalone shell: `dist\ChessComWeb.exe`
  - `dist\ChessComWeb.exe http://127.0.0.1:8787/` opens another URL (dev override).
  - `set CHESSCOM_URL=https://www.chess.com/play` does the same via environment.
- Installer: run `dist\ChessComSetup.exe`. It installs per-user (no admin prompt) to
  `%LOCALAPPDATA%\ChessCom\`, creates Desktop + Start Menu shortcuts named
  **Bort Chess.com**, writes `uninstall.bat`, and registers **Bort Chess.com** in
  Settings â†’ Apps â†’ Installed apps. The finish screen offers
  **Open Bort Chess** instead of auto-launching.

## The Bort client

Click the violet knight button in the bottom-right corner of the page (or press
**Ctrl+,**) to open the client settings:

| Setting | What it does |
|---|---|
| **Ad blocking** | Blocks ad/tracker hosts at the WebView2 network layer and hides the leftover ad slots. On by default; turning it off reloads the page. |
| **Native notifications** | Chess.com alerts become Windows toasts while the app is open. |
| **Always on top** | Keeps the board above other windows. |
| **Zoom** | 70â€“150%, applied through WebView2's native `ZoomFactor`. |
| **Board** | Pick from 197 bundled board textures in a thumbnail grid. â€œDefaultâ€ removes the override. |
| **Piece set** | Pick from 229 bundled piece sets in the same grid style. |
| **Site mode** | Auto (follow chess.com's light/dark), Dark or Light surfaces. |
| **Colors** | Primary/secondary accents, evaluation-bar colors and show/hide, plus **Reset colors**. |
| **Custom uploads** | Your own board image or piece set (files named wp, wn, ... bk). |
| **Layout** | Hide sidebar, coordinates on/off, and a free-form **Custom CSS** box. |
| **System** | Start with Windows, keep screen awake, update check, re-analyze last game. |
| **Reload / Open in browser / Open WintrChess / Test toast / Sign out / Reset settings / Fullscreen / Quit** | Window, session and diagnostic controls. |

Settings persist in `%LOCALAPPDATA%\ChessCom\settings.json`. Keyboard shortcuts:
**F11** fullscreen, **Ctrl+,** settings, **F5** reload, **Esc** closes the panel.

The page-facing bridge exposes: `chess_notify`, `chess_set_notifications_enabled`,
`chess_get_settings`, `chess_set_setting`, `chess_open_browser`, `chess_reload`,
`chess_toggle_fullscreen`, `chess_quit`, `chess_clear_data`,
`chess_get_board_image`, `chess_get_board_previews`, `chess_get_piece_previews`,
`chess_get_piece_set`, `chess_analyze_pgn`, `chess_reset_settings` and
`chess_test_notification`.

### Ad blocking

The shell starts on a blank page, installs a `WebResourceRequested` handler
before navigating, and answers ad/tracker requests with an empty `403`. The
blocklist covers the stack chess.com actually uses â€” Google Ad Manager
(`doubleclick.net`, `googlesyndication.com`), Amazon Ads, Criteo, PubMatic,
Rubicon/Magnite, OpenX, Index Exchange, TripleLift, Aditude/Prebid wrappers,
Confiant, and the usual consent/sync pixels. Cosmetic CSS then collapses the
leftover leaderboard/rectangle slots. Chess.com's own domains and its CDN
(`chesscomfiles.com`) are never touched, so the board, pieces, sounds and login
work normally.

### Bort theme and branding

The app wears the Bort look from `bortmc.de` and `mail.bortmc.de`: deep navy
(`#090817` / `#100d25`) surfaces with the blue â†’ purple accent gradient
(`#7cc2ff` â†’ `#a78bfa`, buttons `#873ee0` â†’ `#5849d9`) and violet borders
(`rgba(159,119,255,.19)`).

- **App icon** (`make_icon.py`) is a rounded navy tile with the ambient purple
  glow, a knight glyph filled with the Bort gradient and a soft violet halo.
- **Top-left logo**: the sidebar's `div.sidebar-logo-image` (chess.com wordmark)
  is replaced in-page with the Bort mark â€” gradient knight tile plus
  â€œBort Chess.comâ€ wordmark. The sidebar/toolbar background is tinted to the
  Bort navy.
- **Settings panel** uses the same palette.

### Board and piece themes

The pickers in the settings panel are purely local. chess.com paints the whole
8Ã—8 checkerboard as one background image on the board element and feeds pieces
through `--theme-piece-set-*` variables and `.piece.<code>` elements, so a
selected theme overrides both layers (`background-image` / the variables with
`!important`). Highlights, arrows and move hints are separate layers and are
left alone; â€œDefaultâ€ removes the override.

When a board is applied, the coordinate colours are recomputed from the
texture's average light/dark square colours so the aâ€“h/1â€“8 labels stay readable
on every board.

The textures come from the public
[basedpolymer/lichess_enhancement](https://github.com/basedpolymer/lichess_enhancement)
repository (`ressources/boards`, `ressources/pieces`) - 197 boards and 229 piece
sets mirrored from chess.com/lichess. `fetch_lichess_assets.py` downloads the
repository tarball once, converts everything to WebP and writes
`board_manifest.json` / `piece_manifest.json`; `make_thumbs.py` builds the 96px
previews used by the pickers. Everything is embedded in the exe and served to
the page as WebP data URLs over the bridge. The artwork belongs to chess.com/lichess.

### Browser extension

`extension/` is a Manifest V3 WebExtension with the same core: chess.com ad
blocking (declarativeNetRequest), Bort navy surfaces, board/piece themes (12
boards + 8 piece sets bundled to stay small), and Analyze game -> WintrChess in an
overlay. It targets **Orion on iOS** and extension-capable Android
browsers (**Firefox, Edge, Kiwi, Samsung Internet**); see `extension/README.md`
for install steps on each.

### Analyze game -> local WintrChess

Clicking "Analyze game" (or "Game Review") after a game hooks the click, finds
the PGN on the page (Share -> PGN, or captures one the site copies to the
clipboard), copies it and opens the bundled **local WintrChess** build in the
Bort window itself (no second window). The page is the real WintrChess
analysis page (GPL-3.0, see `wintr/licenses/`), hosted locally: Stockfish 19
runs in local WASM workers, classifications and the report are computed
in-browser, and nothing is uploaded. It is Bort-themed - navy/violet surfaces,
the Bort Chess Analysis logo instead of the WintrChess wordmark, no ad
containers anywhere - and the board uses your Bort settings board texture and
piece set, auto-flipped so your Chess.com pieces start at the bottom when you
play Black. The shell serves it from a loopback-only HTTP server on
127.0.0.1 (ephemeral port), with the PGN in the URL fragment. The review's
back controls return to the exact chess.com page the review was launched
from. If no PGN can be found, nothing happens; the "Open WintrChess" button
opens the page without a PGN, where a game can be pasted instead.

## How it works

1. **Shell** â€” `chesscom_pc.py`. `webview.create_window("Bort Chess.com", None,
   width=1280, height=820, min_size=(900, 560), background_color="#090817",
   on_top=bool(settings), text_select=True)` and `webview.start(gui="edgechromium", private_mode=False,
   storage_path=%LOCALAPPDATA%\ChessCom\webview)`.
   The window opens blank, the ad filter is installed, and then the shell
   navigates to chess.com. `private_mode=False` + an explicit `storage_path`
   keeps cookies and localStorage, so you stay signed in after closing the app.
2. **Bridge** â€” on every `loaded` event the shell injects `window.ChessComApp`
   (`isApp: true`, `version: '1.5'`, `platform: 'windows'`, `client:
   'Bort Chess.com'`, `notify(title, body)`, `setNotificationsEnabled(bool)`).
   All JS calls guard for `window.pywebview` and fall back to the
   `pywebviewready` event.
3. **Native toasts** â€” the same script wraps `window.Notification`. When
   chess.com raises a Web Notification (daily puzzle, challenge, move alert while
   the app is open), it is shown as a native Windows toast through
   `chess_notify` â†’ WinRT `ToastNotificationManager`. If the Python bridge isn't
   ready, the real browser `Notification` is returned, so the page keeps working.
   Toasts can be muted in the Bort panel (default: on).
4. **AUMID** â€” `ChessCom.Desktop` matches in three places: the process
   (`SetCurrentProcessExplicitAppUserModelID`), the registry
   (`HKCU\Software\Classes\AppUserModelId\ChessCom.Desktop` with `DisplayName` /
   `IconUri`), and both shortcuts (`System.AppUserModel.ID` stamped through the
   Shell `IPropertyStore` from a `.ps1` run with `-File`).
5. **Installer** â€” `chesscom_setup.py`. Three steps on a worker thread feeding a
   `queue.Queue` to Tk's `after()` loop: copy files (killing a running
   `ChessCom.exe` first, with retry), create shortcuts (removing the old
   `Chess.com.lnk` names), write `uninstall.bat` and register
   `HKCU\...\Uninstall\ChessCom` + the AUMID key. Close is disabled until setup
   finishes; errors are shown in the window.

## Uninstall

Settings â†’ Apps â†’ Installed apps â†’ **Bort Chess.com** â†’ Uninstall, or run
`%LOCALAPPDATA%\ChessCom\uninstall.bat`. It kills the app, deletes both shortcuts
(current and legacy names), removes the Uninstall, AUMID and notification-settings registry keys, and
removes the install folder (including `webview\` and `settings.json`).

## Differences from the Bort Mail build

- **No background notifier (`tray.ps1`) and no Startup shortcut.** Bort Mail could
  poll its own backend with a long-lived device token handed over by its own
  website (`saveToken`). Chess.com is a third-party site with no such contract
  and no accessible API for reading a user's account while the app is closed, so
  this layer was dropped rather than shipping a poller against private endpoints.
  Notifications therefore fire **while the app is open** (the case the guide
  calls "toasts from the app").
- **No `saveToken` bridge function** â€” nothing to save it for.
- **Adds an in-page client layer** (shadow-DOM settings panel + cosmetic ad
  cleanup) and network-level ad blocking, which Bort Mail did not need.
- Only two registry-visible AUMID places plus the process; the shortcut stamping
  uses the same `IPropertyStore` approach as the guide.

## Gotchas carried over from BUILD-GUIDE.md

- `private_mode=False` + `storage_path` or users get signed out on every launch.
- The AUMID must match in the process, registry key, and shortcuts or toasts are
  silently dropped.
- PowerShell containing embedded C# must run from a `.ps1` via `-File`, never
  `-Command` (quotes get stripped).
- Rebuild the installer after the shell â€” they are separate builds.
- `console=False` in both specs; multi-size `.ico` or the taskbar icon is blurry.
- `background_color` avoids the white flash before the page paints.
- The exe is unsigned, so SmartScreen may warn on first run on another PC.
- Run the installer while the app is running only via the installer itself â€” it
  kills `ChessCom.exe` before replacing it.

