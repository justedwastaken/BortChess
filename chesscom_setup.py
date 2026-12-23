"""Chess.com Desktop Setup - installs the shell into %LOCALAPPDATA%\\ChessCom.

A PyInstaller-packaged Tkinter app that embeds dist/ChessComWeb.exe as data.
All work runs on a worker thread; progress events are pushed through a queue
and consumed by Tk's after() loop, so the UI never blocks and widgets are only
touched from the main thread.
"""

import base64
import io
import math
import os
import queue
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import tkinter as tk

from PIL import Image, ImageDraw

APP_NAME = "Bort Chess"
SETUP_VERSION = "2.4.14"
# Must match the AUMID used by the shell (chesscom_pc.py) and its toasts.
AUMID = "ChessCom.Desktop"
INSTALL_FOLDER = "ChessCom"
EXE_NAME = "ChessCom.exe"
NO_WINDOW = getattr(subprocess, "CREATE_NO_WINDOW", 0)
STEP_PAUSE = 0.35  # small pause per step so the progress UI is actually readable

# (title, text while running, text when done)
STEPS = [
    ("Copying app files",
     "Copying application files...",
     "Application files are in place."),
    ("Creating shortcuts",
     "Adding Desktop and Start Menu shortcuts...",
     "Desktop and Start Menu shortcuts created."),
    ("Registering with Windows",
     "Registering with Apps & Features...",
     "Windows registration complete."),
]

# Palette: Bort deep navy/violet identity.
BG = "#090817"
PANEL = "#17142F"
PANEL_ALT = "#1E1A3A"
INSET = "#0B1121"
BORDER = "#3A2B5E"
TEXT = "#F7F4FF"
MUTED = "#9B96B3"
SUBTLE = "#6F6A85"
GREEN = "#A65CFF"  # primary violet accent (name kept from the old palette)
RED = "#FF6E87"
SUCCESS = "#54E6A5"

CARD_BORDER = "#2A2150"
ROW_ACTIVE = "#1C1638"
ROW_ACTIVE_BORDER = "#5A4394"
LABEL = "#9B96B3"
GREEN_LABEL = "#B6A0FF"
GRAD_A = (135, 62, 224)   # #873EE0
GRAD_B = (88, 73, 217)    # #5849D9
LOGO_A = (124, 194, 255)  # #7CC2FF
LOGO_B = (167, 139, 250)  # #A78BFA

# Layout (pixels). The whole window is one canvas.
WIN_W, WIN_H = 760, 566
CARD_X, CARD_Y, CARD_W, CARD_H = 30, 94, 700, 376
IN_X, IN_W = CARD_X + 26, 648
BAR_Y, BAR_H = 242, 8
ROW_Y0, ROW_PITCH, ROW_H = 266, 64, 56
BTN_Y, BTN_H = 492, 42

TILE_STYLES = {
    "pending": ("#17142F", "#3A2B5E", LABEL),
    "active": ("#241A4A", "#7A4FD0", "#C9B4FF"),
    "done": ("#122A26", "#2E6B55", SUCCESS),
    "error": ("#2E1420", "#6E2C40", RED),
}

# Sets System.AppUserModel.ID on a .lnk via the Shell IPropertyStore API. This
# is what makes Windows register the app under Settings -> Notifications -> Apps
# and lets toasts be delivered for that AUMID. Run from a .ps1 file with -File:
# -Command strips the double quotes inside the embedded C# and breaks it.
SET_AUMID_PS = r"""
$code = @'
using System;
using System.Runtime.InteropServices;

[ComImport, Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IPropertyStore {
    uint GetCount(out uint cProps);
    uint GetAt(uint iProp, out PROPERTYKEY pkey);
    uint GetValue(ref PROPERTYKEY key, out PROPVARIANT pv);
    uint SetValue(ref PROPERTYKEY key, ref PROPVARIANT pv);
    uint Commit();
}

[StructLayout(LayoutKind.Sequential)]
struct PROPERTYKEY {
    public Guid fmtid;
    public uint pid;
}

[StructLayout(LayoutKind.Sequential)]
struct PROPVARIANT {
    public ushort vt;
    public ushort wReserved1;
    public ushort wReserved2;
    public ushort wReserved3;
    public IntPtr pwszValue;
}

public static class ChessShortcut {
    [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
    static extern int SHGetPropertyStoreFromParsingName(
        string path, IntPtr pbc, int flags, ref Guid riid, out IPropertyStore store);

    public static void SetAumid(string lnk, string aumid) {
        Guid iid = new Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99");
        IPropertyStore store = null;
        int hr = SHGetPropertyStoreFromParsingName(lnk, IntPtr.Zero, 2, ref iid, out store);
        if (hr != 0 || store == null) return;
        PROPERTYKEY key = new PROPERTYKEY {
            fmtid = new Guid("9F4C2855-9F79-4B39-A8D0-E5D1DE1D265E"),
            pid = 5
        };
        PROPVARIANT pv = new PROPVARIANT();
        pv.vt = 31; // VT_LPWSTR
        pv.pwszValue = Marshal.StringToCoTaskMemUni(aumid);
        try {
            store.SetValue(ref key, ref pv);
            store.Commit();
        } finally {
            Marshal.FreeCoTaskMem(pv.pwszValue);
            Marshal.ReleaseComObject(store);
        }
    }
}
'@
Add-Type -TypeDefinition $code -ErrorAction SilentlyContinue

function Set-ChessAumid($lnk, $id) {
    try { [ChessShortcut]::SetAumid($lnk, $id) } catch {}
}
"""


def resource(name):
    base = getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(base, name)


def ps_quote(value):
    """Escape a value for use inside a single-quoted PowerShell string."""
    return str(value).replace("'", "''")


# ---------------------------------------------------------------------------
# Rendering helpers: every shape is drawn 4x larger with Pillow and scaled down,
# which gives smooth (anti-aliased) edges that Tk's canvas cannot draw itself.
# ---------------------------------------------------------------------------

SS = 4
RESAMPLE = getattr(Image, "Resampling", Image).LANCZOS
NEAREST = getattr(Image, "Resampling", Image).NEAREST


def rgb(color, alpha=255):
    return (int(color[1:3], 16), int(color[3:5], 16), int(color[5:7], 16), alpha)


def photo(image):
    buf = io.BytesIO()
    image.save(buf, "PNG")
    return tk.PhotoImage(data=base64.b64encode(buf.getvalue()).decode("ascii"))


def gradient_layer(w, h, start=GRAD_A, end=GRAD_B):
    row = Image.new("RGB", (w, 1))
    px = row.load()
    for x in range(w):
        t = x / max(w - 1, 1)
        px[x, 0] = tuple(round(start[i] + (end[i] - start[i]) * t) for i in range(3))
    return row.resize((w, h), NEAREST).convert("RGBA")


def rrect(w, h, radius, fill, outline=None, border=1):
    """Anti-aliased rounded rectangle. fill: '#rrggbb' or a (start, end) gradient."""
    W, H = w * SS, h * SS

    def layer(f):
        if isinstance(f, str):
            return Image.new("RGBA", (W, H), rgb(f))
        return gradient_layer(W, H, f[0], f[1])

    def mask(inset, r):
        m = Image.new("L", (W, H), 0)
        ImageDraw.Draw(m).rounded_rectangle(
            (inset, inset, W - 1 - inset, H - 1 - inset), radius=max(r, 0) * SS, fill=255)
        return m

    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    if outline:
        base = layer(outline)
        base.putalpha(mask(0, radius))
        out.alpha_composite(base)
        inner = layer(fill)
        inner.putalpha(mask(border * SS, radius - border))
        out.alpha_composite(inner)
    else:
        base = layer(fill)
        base.putalpha(mask(0, radius))
        out.alpha_composite(base)
    return out.resize((w, h), RESAMPLE)


def tile_image(kind, state):
    """38x38 icon tile. kind: 0-3 step icon, 'check' or 'x'."""
    fill, edge, color = TILE_STYLES[state]
    N = 38
    img = rrect(N, N, 12, fill, edge)
    layer = Image.new("RGBA", (N * SS, N * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    col = rgb(color)
    c = N * SS / 2

    def pt(x, y):
        return (c + x * SS, c + y * SS)

    def line(points, width=2.0):
        pts = [pt(*p) for p in points]
        d.line(pts, fill=col, width=int(width * SS), joint="curve")
        r = width * SS / 2
        for x, y in pts:
            d.ellipse((x - r, y - r, x + r, y + r), fill=col)

    if kind == "check":
        line([(-6, 0), (-2, 5), (6, -5)], 2.8)
    elif kind == "x":
        line([(-5, -5), (5, 5)], 2.8)
        line([(5, -5), (-5, 5)], 2.8)
    elif kind == 0:  # package
        line([(-8, -6), (8, -6), (8, 8), (-8, 8), (-8, -6)])
        line([(-8, 0), (8, 0)])
        line([(0, -6), (0, 0)])
    elif kind == 1:  # paper plane
        line([(-9, 1), (9, -9), (3, 9), (0, 3), (-9, 1)])
        line([(0, 3), (9, -9)])
    elif kind == 2:  # bell
        d.arc((*pt(-6, -9), *pt(6, 3)), 180, 360, fill=col, width=2 * SS)
        line([(-6, -3), (-8, 5), (8, 5), (6, -3)])
        d.arc((*pt(-3, 5), *pt(3, 11)), 0, 180, fill=col, width=2 * SS)
    else:  # clock
        d.ellipse((*pt(-9, -9), *pt(9, 9)), outline=col, width=2 * SS)
        line([(0, -5), (0, 0), (3, 2)])
    img.alpha_composite(layer.resize((N, N), RESAMPLE))
    return img


def spinner_frames(count=24, size=18):
    frames = []
    S = SS * 2
    N = size * S
    margin = 2 * S
    box = (margin, margin, N - margin, N - margin)
    radius = (N - 2 * margin) / 2 - S
    for k in range(count):
        layer = Image.new("RGBA", (N, N), (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        d.ellipse(box, outline=rgb("#3A2B5E"), width=2 * S)
        start = -90 + k * 360 / count
        d.arc(box, start, start + 90, fill=rgb(GREEN), width=2 * S)
        for a in (start, start + 90):
            x = N / 2 + radius * math.cos(math.radians(a))
            y = N / 2 + radius * math.sin(math.radians(a))
            d.ellipse((x - S, y - S, x + S, y + S), fill=rgb(GREEN))
        frames.append(layer.resize((size, size), RESAMPLE))
    return frames


def build_background():
    """Static window art: glow, accent strip, logo, version tag, card, progress track."""
    base = Image.new("RGBA", (WIN_W, WIN_H), rgb(BG))

    # Soft violet ambient glow in the top-left corner, rising toward #211044.
    mask = Image.radial_gradient("L").point(
        lambda v: int(((255 - v) / 255) ** 2 * 255 * 0.55))
    mask = mask.resize((1100, 1100), RESAMPLE).crop((460, 570, 460 + WIN_W, 570 + WIN_H))
    glow = Image.new("RGBA", (WIN_W, WIN_H), (49, 24, 96, 255))
    glow.putalpha(mask)
    base.alpha_composite(glow)

    base.alpha_composite(gradient_layer(WIN_W, 3, LOGO_A, LOGO_B), (0, 0))

    # App logo (same artwork as the icon / shortcuts).
    logo = Image.open(resource("installer_logo.png")).convert("RGBA")
    logo = logo.resize((44, 44), RESAMPLE)
    base.alpha_composite(logo, (30, 30))

    base.alpha_composite(rrect(170, 30, 15, PANEL, BORDER), (560, 37))
    base.alpha_composite(rrect(CARD_W, CARD_H, 20, PANEL, CARD_BORDER), (CARD_X, CARD_Y))
    base.alpha_composite(rrect(IN_W, BAR_H, 4, "#100D25"), (IN_X, BAR_Y))
    return base.convert("RGB")


def bar_image(gradient, fill_w):
    """Progress fill: the full-width gradient, cut to fill_w with rounded ends."""
    W, H = fill_w * SS, BAR_H * SS
    layer = gradient.crop((0, 0, W, H))
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, W - 1, H - 1), radius=4 * SS, fill=255)
    layer.putalpha(m)
    return layer.resize((fill_w, BAR_H), RESAMPLE)


# ---------------------------------------------------------------------------
# Widgets (all drawn on the single window canvas)
# ---------------------------------------------------------------------------

class Button:
    def __init__(self, ui, x, y, w, h, text, command, primary):
        self.ui = ui
        self.command = command
        self.primary = primary
        self.enabled = False

        def lift(color, t):
            return tuple(round(v + (255 - v) * t) for v in color)

        if primary:
            shapes = {
                "normal": rrect(w, h, 12, (GRAD_A, GRAD_B)),
                "hover": rrect(w, h, 12, (lift(GRAD_A, .14), lift(GRAD_B, .14))),
                "disabled": rrect(w, h, 12, "#231B3D"),
            }
        else:
            shapes = {
                "normal": rrect(w, h, 12, PANEL_ALT, BORDER),
                "hover": rrect(w, h, 12, "#241E45", BORDER),
                "disabled": rrect(w, h, 12, PANEL_ALT, BORDER),
            }
        self.imgs = {key: photo(img) for key, img in shapes.items()}
        c = ui.canvas
        tag = f"btn{id(self)}"
        self.item = c.create_image(x, y, image=self.imgs["disabled"], anchor="nw", tags=(tag,))
        self.label = c.create_text(x + w / 2, y + h / 2, text=text, fill=LABEL,
                                   font=("Segoe UI", 10, "bold"), tags=(tag,))
        c.tag_bind(tag, "<Button-1>", self._click)
        c.tag_bind(tag, "<Enter>", self._enter)
        c.tag_bind(tag, "<Leave>", self._leave)

    def set_enabled(self, enabled):
        self.enabled = enabled
        c = self.ui.canvas
        c.itemconfig(self.item, image=self.imgs["normal" if enabled else "disabled"])
        if not enabled:
            fg = LABEL
        else:
            fg = "#F7F4FF" if self.primary else TEXT
        c.itemconfig(self.label, fill=fg)

    def _click(self, _event):
        if self.enabled:
            self.command()

    def _enter(self, _event):
        if self.enabled:
            self.ui.canvas.itemconfig(self.item, image=self.imgs["hover"])
            self.ui.canvas.configure(cursor="hand2")

    def _leave(self, _event):
        if self.enabled:
            self.ui.canvas.itemconfig(self.item, image=self.imgs["normal"])
        self.ui.canvas.configure(cursor="")


class StepRow:
    """One install step: pending -> active (highlight + spinner) -> done / error."""

    def __init__(self, ui, index):
        self.ui = ui
        self.index = index
        self.title_text, self.active_text, self.done_text = STEPS[index]
        c = ui.canvas
        x, y = IN_X, ROW_Y0 + ROW_PITCH * index
        self.bg = c.create_image(x, y, image=ui.row_bg, anchor="nw", state="hidden")
        self.tile = c.create_image(x + 12, y + 9, anchor="nw")
        self.title = c.create_text(x + 66, y + 21, anchor="w", font=("Segoe UI", 10, "bold"))
        self.detail = c.create_text(x + 66, y + 39, anchor="w", font=("Segoe UI", 9))
        self.status = c.create_text(x + IN_W - 16, y + 28, anchor="e",
                                    font=("Segoe UI", 8, "bold"))
        self.spin = c.create_image(x + IN_W - 92, y + 28, image=ui.spin_frames[0],
                                   state="hidden")
        self.state = "pending"
        self.set_state("pending")

    def set_state(self, state):
        self.state = state
        c = self.ui.canvas
        if state == "active":
            title_fg, detail_fg, detail = TEXT, MUTED, self.active_text
            status, status_fg = "WORKING", GREEN
        elif state == "done":
            title_fg, detail_fg, detail = "#F2EEFF", LABEL, self.done_text
            status, status_fg = "DONE", SUCCESS
        elif state == "error":
            title_fg, detail_fg, detail = "#F2EEFF", LABEL, "This step did not finish."
            status, status_fg = "FAILED", RED
        else:
            title_fg, detail_fg, detail = "#8A85A0", "#6F6A85", "Waiting to start"
            status, status_fg = "WAITING", LABEL
        shown = "normal" if state == "active" else "hidden"
        c.itemconfig(self.bg, state=shown)
        c.itemconfig(self.spin, state=shown)
        kind = {"done": "check", "error": "x"}.get(state, self.index)
        c.itemconfig(self.tile, image=self.ui.tile(kind, state))
        c.itemconfig(self.title, text=self.title_text, fill=title_fg)
        c.itemconfig(self.detail, text=detail, fill=detail_fg)
        c.itemconfig(self.status, text=status, fill=status_fg)


# ---------------------------------------------------------------------------
# Installer window
# ---------------------------------------------------------------------------

class InstallerUI:
    def __init__(self, root):
        self.root = root
        root.title("Bort Chess Setup")
        root.resizable(False, False)
        root.configure(bg=BG)
        try:
            root.iconbitmap(resource("chesscom.ico"))
        except Exception:
            pass
        x = (root.winfo_screenwidth() - WIN_W) // 2
        y = (root.winfo_screenheight() - WIN_H) // 2
        root.geometry(f"{WIN_W}x{WIN_H}+{max(x, 0)}+{max(y, 0)}")

        self.canvas = tk.Canvas(root, width=WIN_W, height=WIN_H, bg=BG,
                                highlightthickness=0, bd=0)
        self.canvas.pack()

        self.events = queue.Queue()
        self.progress_value = 0.0
        self.progress_target = 0.0
        self.spinning = True
        self.spin_index = 0
        self.active_step = None
        self.open_requested = False
        self.exe = None
        self._tiles = {}
        self._tick_id = None
        self._spin_id = None

        self.background = photo(build_background())
        self.row_bg = photo(rrect(IN_W, ROW_H, 12, ROW_ACTIVE, ROW_ACTIVE_BORDER))
        self.spin_frames = [photo(f) for f in spinner_frames()]
        self.badges = {
            "installing": photo(rrect(118, 30, 15, "#2A1F4D", "#6B4BB0")),
            "complete": photo(rrect(118, 30, 15, "#122A26", "#2E6B55")),
            "failed": photo(rrect(118, 30, 15, "#2E1420", "#6E2C40")),
        }
        self.bar_gradient = gradient_layer(IN_W * SS, BAR_H * SS)
        self._build()

        root.protocol("WM_DELETE_WINDOW", self._protected_close)
        self._spin_id = self._spin()
        self._tick_id = self._tick()

    def tile(self, kind, state):
        key = (kind, state)
        if key not in self._tiles:
            self._tiles[key] = photo(tile_image(kind, state))
        return self._tiles[key]

    def _build(self):
        c = self.canvas
        c.create_image(0, 0, image=self.background, anchor="nw")

        # Header.
        c.create_text(88, 43, text="Bort Chess Setup", anchor="w", fill="#B6A0FF",
                      font=("Segoe UI", 13, "bold"))
        c.create_text(88, 63, text="The PC chess client for chess.com.",
                      anchor="w", fill=LABEL, font=("Segoe UI", 8))
        c.create_text(645, 52, text=f"Desktop setup  -  v{SETUP_VERSION}", fill=MUTED,
                      font=("Segoe UI", 8, "bold"))

        # Card heading.
        c.create_text(IN_X, 126, text="BORT / CHESS CLIENT", anchor="w", fill=GREEN_LABEL,
                      font=("Segoe UI", 8, "bold"))
        self.title_id = c.create_text(IN_X, 156, text="Installing Bort Chess.com", anchor="w",
                                      fill=TEXT, font=("Segoe UI", 22, "bold"))
        self.subtitle_id = c.create_text(IN_X, 188, text="This only takes a moment.",
                                         anchor="w", fill=MUTED, width=500,
                                         font=("Segoe UI", 10))
        bx = IN_X + IN_W - 118
        self.badge_item = c.create_image(bx, 128, image=self.badges["installing"],
                                         anchor="nw")
        self.badge_text = c.create_text(bx + 59, 143, text="INSTALLING", fill="#B6A0FF",
                                        font=("Segoe UI", 8, "bold"))

        # Progress.
        c.create_text(IN_X, 222, text="Installation progress", anchor="w", fill=TEXT,
                      font=("Segoe UI", 10, "bold"))
        self.percent_id = c.create_text(IN_X + IN_W, 222, text="0%", anchor="e", fill="#B6A0FF",
                                        font=("Segoe UI", 10, "bold"))
        self.bar_item = c.create_image(IN_X, BAR_Y, anchor="nw", state="hidden")
        self.bar_photo = None

        self.rows = [StepRow(self, i) for i in range(len(STEPS))]

        # Footer.
        c.create_text(30, BTN_Y + BTN_H // 2,
                      text="Per-user install  -  Uses the WebView2 runtime already on Windows",
                      anchor="w", fill=LABEL, font=("Segoe UI", 9))
        self.close_btn = Button(self, 454, BTN_Y, 92, BTN_H, "Close", self._shutdown, False)
        self.open_btn = Button(self, 556, BTN_Y, 174, BTN_H, "Open Bort Chess  ->",
                               self.open_app, True)

    # -- animation ------------------------------------------------------------

    def draw_progress(self):
        c = self.canvas
        if self.progress_value > 0.005:
            fill_w = max(8, int(IN_W * self.progress_value))
            image = photo(bar_image(self.bar_gradient, fill_w))
            c.itemconfig(self.bar_item, image=image, state="normal")
            self.bar_photo = image
        c.itemconfig(self.percent_id, text=f"{int(round(self.progress_value * 100))}%")

    def _spin(self):
        if not self.spinning:
            return None
        if self.active_step is not None:
            row = self.rows[self.active_step]
            if row.state == "active":
                self.spin_index = (self.spin_index + 1) % len(self.spin_frames)
                self.canvas.itemconfig(row.spin, image=self.spin_frames[self.spin_index])
        self._spin_id = self.root.after(30, self._spin)
        return self._spin_id

    def _tick(self):
        try:
            while True:
                self._handle(*self.events.get_nowait())
        except queue.Empty:
            pass

        diff = self.progress_target - self.progress_value
        if abs(diff) > 0.002:
            self.progress_value += diff * 0.18
            self.draw_progress()
        elif diff != 0:
            self.progress_value = self.progress_target
            self.draw_progress()
        self._tick_id = self.root.after(16, self._tick)
        return self._tick_id

    def _shutdown(self):
        """Cancel pending animation timers, then destroy the window."""
        for attr in ("_tick_id", "_spin_id"):
            pending = getattr(self, attr)
            if pending:
                try:
                    self.root.after_cancel(pending)
                except Exception:
                    pass
                setattr(self, attr, None)
        try:
            self.root.destroy()
        except Exception:
            pass

    def _handle(self, kind, *args):
        count = len(STEPS)
        if kind == "start":
            index = args[0]
            self.active_step = index
            self.rows[index].set_state("active")
            self.progress_target = (index + 0.5) / count
            self.canvas.itemconfig(self.subtitle_id, text=STEPS[index][1])
        elif kind == "done":
            index = args[0]
            self.rows[index].set_state("done")
            self.progress_target = (index + 1) / count
        elif kind == "finished":
            self._finish(*args)
        elif kind == "error":
            self._fail(*args)

    def _set_badge(self, key, text, fg):
        self.canvas.itemconfig(self.badge_item, image=self.badges[key])
        self.canvas.itemconfig(self.badge_text, text=text, fill=fg)

    def _finish(self, exe, target):
        self.exe = exe
        self.spinning = False
        self.progress_target = 1.0
        c = self.canvas
        c.itemconfig(self.title_id, text="You're all set.")
        c.itemconfig(self.subtitle_id, text=f"Installed to {target}")
        self._set_badge("complete", "COMPLETE", SUCCESS)
        self.close_btn.set_enabled(True)
        self.open_btn.set_enabled(True)

    def _fail(self, message):
        self.spinning = False
        if self.active_step is not None:
            self.rows[self.active_step].set_state("error")
        message = message if len(message) <= 140 else message[:137] + "..."
        c = self.canvas
        c.itemconfig(self.title_id, text="Setup couldn't finish.")
        c.itemconfig(self.subtitle_id, text=message, fill=RED)
        self._set_badge("failed", "FAILED", RED)
        self.close_btn.set_enabled(True)

    # -- actions --------------------------------------------------------------

    def _protected_close(self):
        if self.close_btn.enabled:
            self._shutdown()

    def open_app(self):
        self.open_requested = True
        self._shutdown()

    def start(self):
        def post(*event):
            self.events.put(event)

        def work():
            try:
                exe, target = install(post)
                post("finished", exe, target)
            except Exception as error:
                post("error", str(error))

        threading.Thread(target=work, daemon=True).start()


# ---------------------------------------------------------------------------
# Install logic
# ---------------------------------------------------------------------------

def _copy_with_retry(src, dst, attempts=8):
    """Copy src -> dst, retrying briefly if the old app is still shutting down."""
    last = None
    for _ in range(attempts):
        try:
            shutil.copyfile(src, dst)
            return
        except PermissionError as error:
            last = error
            time.sleep(0.4)
    raise last


def install(post):
    local = os.environ.get("LOCALAPPDATA") or os.path.expanduser("~")
    target = os.path.join(local, INSTALL_FOLDER)
    exe = os.path.join(target, EXE_NAME)

    # Step 1: copy files.
    post("start", 0)
    os.makedirs(target, exist_ok=True)
    # Kill a running copy first so an upgrade can replace the exe.
    subprocess.run(
        ["taskkill", "/F", "/IM", EXE_NAME],
        creationflags=NO_WINDOW,
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False,
    )
    time.sleep(0.4)
    _copy_with_retry(resource("ChessComWeb.exe"), exe)
    _copy_with_retry(resource("chesscom.ico"), os.path.join(target, "chesscom.ico"))
    time.sleep(STEP_PAUSE)
    post("done", 0)

    # Step 2: shortcuts (Start Menu + Desktop), each stamped with our AUMID.
    post("start", 1)
    start_menu = os.path.join(os.environ.get("APPDATA", ""), "Microsoft", "Windows",
                              "Start Menu", "Programs")
    desktop = os.path.join(os.environ.get("USERPROFILE", ""), "Desktop")
    os.makedirs(start_menu, exist_ok=True)

    lnk_start = os.path.join(start_menu, APP_NAME + ".lnk")
    lnk_desktop = os.path.join(desktop, APP_NAME + ".lnk")
    q = ps_quote

    # Remove shortcuts from the pre-Bort "Chess.com" naming so the upgrade does
    # not leave two entries behind.
    for legacy in (
        os.path.join(start_menu, "Chess.com.lnk"),
        os.path.join(desktop, "Chess.com.lnk"),
        os.path.join(start_menu, "Bort Chess.com.lnk"),
        os.path.join(desktop, "Bort Chess.com.lnk"),
    ):
        try:
            os.remove(legacy)
        except OSError:
            pass

    script = (
        SET_AUMID_PS
        + "$ws = New-Object -ComObject WScript.Shell;"
        f"$s = $ws.CreateShortcut('{q(lnk_start)}');"
        f"$s.TargetPath = '{q(exe)}';"
        f"$s.WorkingDirectory = '{q(target)}';"
        f"$s.IconLocation = '{q(exe)}';"
        f"$s.Description = '{q(APP_NAME)}';"
        "$s.Save();"
        f"Set-ChessAumid '{q(lnk_start)}' '{AUMID}';"
        f"$s2 = $ws.CreateShortcut('{q(lnk_desktop)}');"
        f"$s2.TargetPath = '{q(exe)}';"
        f"$s2.WorkingDirectory = '{q(target)}';"
        f"$s2.IconLocation = '{q(exe)}';"
        f"$s2.Description = '{q(APP_NAME)}';"
        "$s2.Save();"
        f"Set-ChessAumid '{q(lnk_desktop)}' '{AUMID}'"
    )
    # Run from a .ps1 file: -Command strips double quotes inside the embedded
    # C# (Guid("...") -> Guid(...)), which silently breaks AUMID registration.
    ps_path = os.path.join(tempfile.gettempdir(), f"chesscom_shortcuts_{os.getpid()}.ps1")
    with open(ps_path, "w", encoding="utf-8") as handle:
        handle.write(script)
    subprocess.run(
        ["powershell", "-NoProfile", "-WindowStyle", "Hidden",
         "-ExecutionPolicy", "Bypass", "-File", ps_path],
        creationflags=NO_WINDOW, check=False,
    )
    try:
        os.remove(ps_path)
    except OSError:
        pass
    time.sleep(STEP_PAUSE)
    post("done", 1)

    # Step 3: uninstaller, Apps & Features entry, notification (AUMID) registration.
    post("start", 2)
    uninstall = os.path.join(target, "uninstall.bat")
    with open(uninstall, "w", encoding="utf-8") as handle:
        handle.write(
            "@echo off\r\n"
            "rem Stop the app first, otherwise it keeps running and the folder cannot be removed.\r\n"
            f"taskkill /F /IM {EXE_NAME} 2>nul\r\n"
            "ping -n 3 127.0.0.1 >nul\r\n"
            f'del "%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\{APP_NAME}.lnk" 2>nul\r\n'
            f'del "%USERPROFILE%\\Desktop\\{APP_NAME}.lnk" 2>nul\r\n'
            'del "%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\Chess.com.lnk" 2>nul\r\n'
            'del "%USERPROFILE%\\Desktop\\Chess.com.lnk" 2>nul\r\n'
            'del "%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\Bort Chess.com.lnk" 2>nul\r\n'
            'del "%USERPROFILE%\\Desktop\\Bort Chess.com.lnk" 2>nul\r\n'
            'reg delete "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ChessCom" /f 2>nul\r\n'
            f'reg delete "HKCU\\Software\\Classes\\AppUserModelId\\{AUMID}" /f 2>nul\r\n'
            f'reg delete "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Notifications\\Settings\\{AUMID}" /f 2>nul\r\n'
            f'rmdir /s /q "{target}" 2>nul\r\n'
        )
    # One reg add per value: reg add only accepts a single /v per command.
    uninstall_key = r"HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall\ChessCom"
    reg_values = {
        "DisplayName": APP_NAME,
        "DisplayIcon": exe,
        "UninstallString": f'"{uninstall}"',
        "Publisher": "Bort Chess",
        "DisplayVersion": SETUP_VERSION,
        "InstallLocation": target,
    }
    for name, value in reg_values.items():
        subprocess.run(
            ["reg", "add", uninstall_key, "/f", "/v", name, "/d", value],
            creationflags=NO_WINDOW, check=False,
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )

    # Register the AUMID's display name/icon for Settings -> Notifications.
    aumid_key = rf"HKCU\Software\Classes\AppUserModelId\{AUMID}"
    for name, value in (("DisplayName", APP_NAME), ("IconUri", exe)):
        subprocess.run(
            ["reg", "add", aumid_key, "/f", "/v", name, "/d", value],
            creationflags=NO_WINDOW, check=False,
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
    time.sleep(STEP_PAUSE)
    post("done", 2)
    return exe, target


def main():
    root = tk.Tk()
    ui = InstallerUI(root)
    ui.start()
    root.mainloop()
    if ui.open_requested and ui.exe and os.path.exists(ui.exe):
        subprocess.Popen([ui.exe], cwd=os.path.dirname(ui.exe))


if __name__ == "__main__":
    main()













