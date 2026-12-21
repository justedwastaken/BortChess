"""Bort Chess.com - a native Windows desktop client for the live chess.com site.

Uses the WebView2 engine that already ships with Windows (no bundled browser),
so the app *is* chess.com: every change on the site shows up the moment it goes
live, with no rebuild or update check.

What the Bort client adds on top of the site:
  * a persistent profile (cookies/localStorage) so you stay signed in;
  * network-level ad and tracker blocking (plus cosmetic cleanup);
  * a "Bort" settings panel: ad blocking, native notifications, always on top,
    zoom, fullscreen, reload, open in browser, quit;
  * window.ChessComApp, a feature-detectable native bridge;
  * native Windows toasts whenever chess.com raises a Web Notification.

Run from source:  pythonw chesscom_pc.py
Dev override:     set CHESSCOM_URL, or pass a URL as argv[1]
"""

import ctypes
import json
import os
import subprocess
import sys
import time
import webbrowser
from urllib.parse import urlparse

import webview

APP_NAME = "Bort Chess.com"
VERSION = "1.2"
# Must match the System.AppUserModel.ID the installer stamps on shortcuts and
# the HKCU\Software\Classes\AppUserModelId key it registers.
AUMID = "ChessCom.Desktop"
DEFAULT_URL = "https://www.chess.com/"
INSTALL_DIR_NAME = "ChessCom"

DEFAULT_SETTINGS = {
    "adblock": True,
    "notifications": True,
    "on_top": False,
    "zoom": 100,
    "board_theme": "Default",
}

# Hosts that serve ads, trackers or ad-auction plumbing on chess.com.
# Matched as exact host or any subdomain, so "criteo.com" also covers
# "gum.criteo.com" / "ssp-sync.criteo.com".
AD_HOST_SUFFIXES = (
    "doubleclick.net",
    "googlesyndication.com",
    "googleadservices.com",
    "googletagmanager.com",
    "googletagservices.com",
    "google-analytics.com",
    "amazon-adsystem.com",
    "adnxs.com",
    "adnxs-simple.com",
    "criteo.com",
    "criteo.net",
    "pubmatic.com",
    "rubiconproject.com",
    "magnite.com",
    "openx.net",
    "casalemedia.com",
    "adsrvr.org",
    "33across.com",
    "sharethrough.com",
    "smartadserver.com",
    "teads.tv",
    "tremorhub.com",
    "yieldmo.com",
    "gumgum.com",
    "indexww.com",
    "indexexchange.com",
    "sovrn.com",
    "lijit.com",
    "360yield.com",
    "improvedigital.com",
    "bidswitch.net",
    "adform.net",
    "moatads.com",
    "adsafeprotected.com",
    "doubleverify.com",
    "serving-sys.com",
    "2mdn.net",
    "aditude.io",
    "aditude.cloud",
    "confiant-integrations.net",
    "quantserve.com",
    "quantcount.com",
    "scorecardresearch.com",
    "cootlogix.com",
    "a-mo.net",
    "3lift.com",
    "connect.facebook.net",
    "nitropay.com",
    "media.net",
    "advertising.com",
    "yieldlab.net",
    "stickyadstv.com",
    "loopme.me",
    "smaato.net",
    "mopub.com",
    "inmobi.com",
    "adcolony.com",
)

_window = None
_core = None
_settings = dict(DEFAULT_SETTINGS)


def set_app_user_model_id(aumid):
    """Register this process under the same AUMID the installer uses.

    Windows only lists the app under Settings -> Notifications -> Apps and only
    delivers its toasts when the process, shortcut and registry agree.
    """
    try:
        ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID(aumid)
    except Exception:
        pass


def _data_dir():
    folder = os.path.join(
        os.environ.get("LOCALAPPDATA", os.path.expanduser("~")), INSTALL_DIR_NAME
    )
    os.makedirs(folder, exist_ok=True)
    return folder


def _data_path(name):
    return os.path.join(_data_dir(), name)


# --------------------------------------------------------------------------- #
# Settings
# --------------------------------------------------------------------------- #

def _load_settings():
    """Merge settings.json over the defaults; keep notifications in sync."""
    global _settings
    loaded = {}
    try:
        with open(_data_path("settings.json"), encoding="utf-8") as handle:
            loaded = json.load(handle)
    except (OSError, ValueError):
        loaded = {}
    if not isinstance(loaded, dict):
        loaded = {}

    _settings = dict(DEFAULT_SETTINGS)
    for key in DEFAULT_SETTINGS:
        if key in loaded:
            _settings[key] = loaded[key]

    # Migrate the old notifications_enabled.txt flag if settings.json is new.
    if "notifications" not in loaded:
        try:
            with open(_data_path("notifications_enabled.txt"), encoding="utf-8") as handle:
                _settings["notifications"] = handle.read().strip() != "0"
        except OSError:
            pass

    try:
        _settings["zoom"] = max(70, min(150, int(_settings.get("zoom", 100))))
    except (TypeError, ValueError):
        _settings["zoom"] = 100
    if not isinstance(_settings.get("board_theme"), str):
        _settings["board_theme"] = DEFAULT_SETTINGS["board_theme"]
    return _settings


def _save_settings():
    try:
        with open(_data_path("settings.json"), "w", encoding="utf-8") as handle:
            json.dump(_settings, handle, indent=2)
    except OSError:
        pass


def _write_notifications_flag(enabled):
    try:
        with open(_data_path("notifications_enabled.txt"), "w", encoding="utf-8") as handle:
            handle.write("1" if enabled else "0")
    except OSError:
        pass


def _notifications_enabled():
    return bool(_settings.get("notifications", True))


# --------------------------------------------------------------------------- #
# Native toasts
# --------------------------------------------------------------------------- #

def _clean(value, limit=200):
    text = str(value or "").replace("\r", " ").replace("\n", " ")
    return text.replace("'", "''").replace('"', "'")[:limit]


def show_windows_notification(title, body):
    """Fire a native toast for our AUMID via the WinRT toast API."""
    title = _clean(title or APP_NAME)
    body = _clean(body or "")
    script = (
        "[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null;"
        "$template = [Windows.UI.Notifications.ToastNotificationManager]::GetTemplateContent([Windows.UI.Notifications.ToastTemplateType]::ToastText02);"
        "$texts = $template.GetElementsByTagName('text');"
        f"$texts.Item(0).AppendChild($template.CreateTextNode('{title}')) | Out-Null;"
        f"$texts.Item(1).AppendChild($template.CreateTextNode('{body}')) | Out-Null;"
        "$toast = [Windows.UI.Notifications.ToastNotification]::new($template);"
        f"[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('{AUMID}').Show($toast)"
    )
    subprocess.Popen(
        ["powershell", "-NoProfile", "-WindowStyle", "Hidden", "-Command", script],
        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
    )


# --------------------------------------------------------------------------- #
# Ad blocking (WebView2 network layer)
# --------------------------------------------------------------------------- #

def _is_ad_url(url):
    try:
        parsed = urlparse(url)
    except ValueError:
        return False
    host = (parsed.hostname or "").lower()
    if not host:
        return False
    if host == "chess.com" or host.endswith(".chess.com"):
        return False
    for suffix in AD_HOST_SUFFIXES:
        if host == suffix or host.endswith("." + suffix):
            return True
    if host.startswith("prebid.") or ".prebid." in host:
        return True
    path = (parsed.path or "").lower()
    # Prebid wrapper bundles served from shared CDNs.
    if "prebid" in path and host.endswith(("cloudfront.net", "amazonaws.com")):
        return True
    if path.endswith("/gpt.js") or "/pagead/" in path:
        return True
    return False


def _on_web_resource_requested(sender, args):
    if not _settings.get("adblock", True):
        return
    try:
        uri = str(args.Request.Uri)
    except Exception:
        return
    if not _is_ad_url(uri):
        return
    try:
        from System.IO import MemoryStream

        args.Response = sender.Environment.CreateWebResourceResponse(
            MemoryStream(), 403, "Blocked by Bort Chess", "Content-Type: text/plain"
        )
    except Exception:
        pass


def _install_adblock(core):
    """Hook WebResourceRequested. Must run on the UI thread (WebView2 is STA)."""
    global _core
    try:
        from Microsoft.Web.WebView2.Core import CoreWebView2WebResourceContext

        core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All)
        core.WebResourceRequested += _on_web_resource_requested
        _core = core
    except Exception:
        pass


# --------------------------------------------------------------------------- #
# JavaScript injected into the page
# --------------------------------------------------------------------------- #

# Injected into every page load. Two jobs:
#   1. Publish window.ChessComApp (isApp/version/platform/notify/...), guarded
#      for window.pywebview and falling back to the pywebviewready event.
#   2. Stand in for window.Notification so chess.com's own Web Notifications
#      (daily puzzles, challenges, move alerts while the app is open) arrive as
#      native Windows toasts. If the bridge is not ready it returns the real
#      browser Notification, so the site keeps working.
BRIDGE_JS = """
(function () {
  function callApi(name, args) {
    var run = function () {
      try {
        var api = window.pywebview && window.pywebview.api;
        if (api && typeof api[name] === 'function') api[name].apply(api, args || []);
      } catch (e) {}
    };
    if (window.pywebview && window.pywebview.api) run();
    else document.addEventListener('pywebviewready', run, { once: true });
  }

  if (!window.ChessComApp) {
    window.ChessComApp = {
      isApp: true,
      version: '%VERSION%',
      platform: 'windows',
      client: 'Bort Chess.com',
      notify: function (title, body) {
        callApi('chess_notify', [String(title || ''), String(body || '')]);
        return true;
      },
      setNotificationsEnabled: function (enabled) {
        callApi('chess_set_notifications_enabled', [!!enabled]);
        return true;
      }
    };
    try { window.dispatchEvent(new Event('chesscomapp-ready')); } catch (e) {}
  }

  try {
    if (typeof window.Notification === 'function' && !window.Notification.__chesscomNative) {
      var NativeNotification = window.Notification;
      var bridgeReady = function () {
        return !!(window.pywebview && window.pywebview.api &&
                  typeof window.pywebview.api.chess_notify === 'function');
      };
      var ChessNotification = function (title, options) {
        options = options || {};
        if (bridgeReady()) {
          try {
            window.pywebview.api.chess_notify(String(title || ''), String(options.body || ''));
          } catch (e) {}
          var target = new EventTarget();
          target.title = String(title || '');
          target.body = String(options.body || '');
          target.icon = String(options.icon || '');
          target.tag = String(options.tag || '');
          target.onclick = null;
          target.onclose = null;
          target.onerror = null;
          target.onshow = null;
          target.close = function () { target.dispatchEvent(new Event('close')); };
          setTimeout(function () { target.dispatchEvent(new Event('show')); }, 0);
          return target;
        }
        return new NativeNotification(title, options);
      };
      ChessNotification.prototype = NativeNotification.prototype;
      ChessNotification.__chesscomNative = true;
      Object.defineProperty(ChessNotification, 'permission', {
        get: function () {
          return bridgeReady() ? 'granted' : NativeNotification.permission;
        }
      });
      ChessNotification.requestPermission = function (callback) {
        if (bridgeReady()) {
          if (typeof callback === 'function') { try { callback('granted'); } catch (e) {} }
          return Promise.resolve('granted');
        }
        return NativeNotification.requestPermission(callback);
      };
      window.Notification = ChessNotification;
    }
  } catch (e) {}
})();
""".replace("%VERSION%", VERSION)


# The Bort client layer: cosmetic ad cleanup + the settings panel (shadow DOM,
# so chess.com's CSS can never restyle it).
CLIENT_JS = r"""
(function () {
  'use strict';
  var VERSION = '%VERSION%';

  var AD_CSS = [
    '#leaderboard-atf-ad,#medium-rectangle-atf-ad,#medium-rectangle-btf-ad,',
    '#rectangle-1,#rectangle-2,#report-ad-modal,',
    '#google_ads_top_frame,#goog_plcm_frame,',
    'iframe[id^="google_ads_iframe"],iframe[name^="google_ads_iframe"],',
    'iframe[src*="doubleclick.net"],iframe[src*="googlesyndication.com"],',
    'iframe[src*="aditude"],',
    '[data-ad-slot],[data-ad-unit],[class*="ad-slot"],[class*="ad-container"],',
    '[class*="ad-wrapper"],[class*="ad-unit"],[class*="ad-banner"],',
    '[class*="advertisement"],[id^="div-gpt-ad"],[id^="google_ads_"],',
    '[id^="ad-slot"],[id*="-ad-slot"]',
    '{display:none !important;}'
  ].join('');

  var adblockOn = true;
  var boardTheme = null;

  // Board themes: name + light/dark square colours (Bort board theme list).
  var BORT_BOARD_THEMES = [
    {name:"8 Bit", light:"#f3f3f4", dark:"#6a9b41"},
    {name:"Bases", light:"#efcca1", dark:"#c26b38"},
    {name:"Black & White", light:"#282f3f", dark:"#667188"},
    {name:"Blue", light:"#ececd7", dark:"#4d6d92"},
    {name:"Brown", light:"#f0d9b5", dark:"#b58863"},
    {name:"Bubblegum", light:"#fff3f3", dark:"#f9cdd3"},
    {name:"Burled Wood", light:"#d9b088", dark:"#895132"},
    {name:"Checkers", light:"#999999", dark:"#e3a6a9"},
    {name:"Wood", light:"#e7cdb2", dark:"#8d675e"},
    {name:"Dash", light:"#bd9257", dark:"#6b3a27"},
    {name:"Green", light:"#edeed1", dark:"#779952"},
    {name:"Glass", light:"#667188", dark:"#282f3f"},
    {name:"Graffiti", light:"#aeaeae", dark:"#b96f18"},
    {name:"Light", light:"#dcdcdc", dark:"#aaaaaa"},
    {name:"Icy Sea", light:"#c5d5dc", dark:"#7a9db2"},
    {name:"Lolz", light:"#e0e9e9", dark:"#909898"},
    {name:"Marble", light:"#c7bdaa", dark:"#706b66"},
    {name:"Metal", light:"#c9c9c9", dark:"#6e6e6e"},
    {name:"Tan", light:"#fce4b2", dark:"#d08b18"},
    {name:"Nature", light:"#c3d1a4", dark:"#8c976e"},
    {name:"Neon", light:"#b9b9b9", dark:"#636363"},
    {name:"Newspaper", light:"#5a5956", dark:"#5a5956"},
    {name:"Orange", light:"#fce4b2", dark:"#d08b18"},
    {name:"Overlay", light:"#4878a0", dark:"#789ebd"},
    {name:"Parchment", light:"#f0d9b5", dark:"#b58863"},
    {name:"Purple", light:"#efefef", dark:"#8877b7"},
    {name:"Red", light:"#f0d8bf", dark:"#ba5546"},
    {name:"Sand", light:"#e5d3c4", dark:"#b8a590"},
    {name:"Sky", light:"#efefef", dark:"#c2d7e2"},
    {name:"Stone", light:"#c8c3bd", dark:"#666463"},
    {name:"Tournament", light:"#ebece8", dark:"#316549"},
    {name:"Walnut", light:"#c0a684", dark:"#835f42"},
    {name:"February 2024", light:"#e0e0d0", dark:"#709050"},
    {name:"February 2024 II", light:"#e0e0d0", dark:"#709050"},
    {name:"April 2024", light:"#f0f0f0", dark:"#e02050"},
    {name:"April 2024 II", light:"#f0f0f0", dark:"#7090b0"},
    {name:"April 2024 III", light:"#f0f0e0", dark:"#e0a020"},
    {name:"April 2024 IV", light:"#f0f0e0", dark:"#f07020"},
    {name:"April 2024 V", light:"#f0f0f0", dark:"#20d0b0"},
    {name:"April 2024 VI", light:"#f0f0f0", dark:"#00a0d0"},
    {name:"April 2024 VII", light:"#f0f0f0", dark:"#7060f0"},
    {name:"July 2024", light:"#f0f0e0", dark:"#1060a0"},
    {name:"August 2024", light:"#f0f0e0", dark:"#608050"},
    {name:"September 2024", light:"#f0f0e0", dark:"#5060e0"},
    {name:"Halloween 2024", light:"#b0d060", dark:"#509040"},
    {name:"Halloween 2024 II", light:"#d0e0b0", dark:"#d08030"},
    {name:"November 2024", light:"#f0d0b0", dark:"#e0d0a0"},
    {name:"Valentine's 2025", light:"#f0f0f0", dark:"#f0a0a0"},
    {name:"March 2025", light:"#f0d090", dark:"#e0c080"},
    {name:"March 2025 II", light:"#f0f0f0", dark:"#60a070"},
    {name:"April 2025", light:"#f0f0f0", dark:"#5090f0"},
    {name:"April 2025 II", light:"#f0f0f0", dark:"#e090a0"},
    {name:"April 2025 III", light:"#f0f0d0", dark:"#709090"},
    {name:"May 2025", light:"#404040", dark:"#202010"},
    {name:"June 2025", light:"#b0a080", dark:"#203030"},
    {name:"July 2025", light:"#e0e0e0", dark:"#608090"},
    {name:"August 2025", light:"#f0e0b0", dark:"#f07070"},
    {name:"Halloween 2025", light:"#e0e0d0", dark:"#f07020"},
    {name:"November 2025", light:"#e0d0b0", dark:"#a09070"},
    {name:"Holiday", light:"#c0e0f0", dark:"#30a0d0"},
    {name:"Holiday II", light:"#d0d0d0", dark:"#807070"},
    {name:"Winter Athletes", light:"#e0e0e0", dark:"#c0c0c0"},
    {name:"Winter Athletes II", light:"#d0e0f0", dark:"#5080b0"},
    {name:"K-Pop", light:"#e0e0f0", dark:"#e09080"},
    {name:"The Circus", light:"#709050", dark:"#608040"},
    {name:"May 2026", light:"#e0d0b0", dark:"#b08060"},
    {name:"May 2026 II", light:"#e0e0e0", dark:"#909080"},
    {name:"May 2026 III", light:"#f0c070", dark:"#b07040"},
    {name:"May 2026 IV", light:"#709050", dark:"#205000"},
    {name:"Aliens", light:"#b0d0d0", dark:"#90c0d0"},
    {name:"Aliens II", light:"#b0b0f0", dark:"#7060f0"},
    {name:"The Woods", light:"#e0d0b0", dark:"#c08050"},
    {name:"The Odyssey", light:"#e0f0f0", dark:"#a0d0f0"},
    {name:"Band Class", light:"#f0e0c0", dark:"#909090"},
    {name:"Cryptids", light:"#b0e070", dark:"#90c050"},
    {name:"Cryptids II", light:"#f0f0e0", dark:"#c0a060"},
    {name:"Grand Chess Auto", light:"#f0e0e0", dark:"#4080a0"},
    {name:"Endgame Heroes", light:"#d0e0c0", dark:"#90a090"},
    {name:"Beast Games", light:"#dedfe2", dark:"#2e2e31"}
  ];

  // Bort theme (bortmc.de / mail.bortmc.de): navy-violet surfaces, blue -> purple
  // accents. Kept here so the panel and logo share one palette.
  var THEME = {
    bg: '#090817', panel: '#17142f', panel2: '#100d25', line: 'rgba(159,119,255,.19)',
    purple: '#a65cff', blue: '#4769ff', text: '#f7f4ff', muted: '#9b96b3',
    gradA: '#7cc2ff', gradB: '#a78bfa', btnA: '#873ee0', btnB: '#5849d9'
  };

  function applyAdblock(on) {
    adblockOn = !!on;
    var el = document.getElementById('bort-adblock-css');
    if (on) {
      if (!el) {
        el = document.createElement('style');
        el.id = 'bort-adblock-css';
        el.textContent = AD_CSS;
        (document.head || document.documentElement).appendChild(el);
      }
    } else if (el && el.parentNode) {
      el.parentNode.removeChild(el);
    }
  }
  window.__bortApplyAdblock = applyAdblock;
  applyAdblock(true);

  // Recolour the board's light/dark squares locally. Pieces, highlights and
  // arrows are separate elements, so only square backgrounds are touched.
  function boardThemeByName(name) {
    for (var i = 0; i < BORT_BOARD_THEMES.length; i++) {
      if (BORT_BOARD_THEMES[i].name === name) { return BORT_BOARD_THEMES[i]; }
    }
    return null;
  }

  function boardThemeCss(theme) {
    var L = theme.light, D = theme.dark;
    // chess.com paints the 8x8 checkerboard as ONE background image on the
    // board element, so a repeating 2x2 conic-gradient is the reliable override.
    // The board also exposes colour vars (--light-square/--dark-square and the
    // coordinate colours); those are safe to override, unlike
    // --theme-board-style-image which its JS loads as an image URL.
    var checker = 'conic-gradient(' + D + ' 0 90deg, ' + L + ' 90deg 180deg, ' +
                  D + ' 180deg 270deg, ' + L + ' 270deg 360deg)';
    return [
      ':is(wc-chess-board, chess-board, #board, .board) {',
      '  --light-square: ' + L + ' !important;',
      '  --dark-square: ' + D + ' !important;',
      '  --theme-board-style-coordinate-color-light: ' + L + ' !important;',
      '  --theme-board-style-coordinate-color-dark: ' + D + ' !important;',
      '  background-image: ' + checker + ' !important;',
      '  background-size: 25% 25% !important;',
      '  background-position: 0 0 !important;',
      '  background-repeat: repeat !important;',
      '}',
      // Legibility of the a-h/1-8 labels over custom colours.
      ':is(wc-chess-board, chess-board, .board) .coordinate-light { fill: ' + D + ' !important; }',
      ':is(wc-chess-board, chess-board, .board) .coordinate-dark { fill: ' + L + ' !important; }',
      // Defensive fallback for legacy per-square markup (matches nothing today).
      '.square.light:not(.piece):not(.highlight), .light-square { background-color: ' + L + ' !important; }',
      '.square.dark:not(.piece):not(.highlight), .dark-square { background-color: ' + D + ' !important; }'
    ].join('\n');
  }

  function applyBoardTheme(name) {
    var theme = name === 'Default' ? null : boardThemeByName(name);
    if (!theme && name !== 'Default') { theme = boardThemeByName('Brown'); }
    boardTheme = theme || { name: 'Default' };
    var el = document.getElementById('bort-board-theme');
    if (!theme) {
      if (el && el.parentNode) { el.parentNode.removeChild(el); }
    } else {
      if (!el) {
        el = document.createElement('style');
        el.id = 'bort-board-theme';
        (document.head || document.documentElement).appendChild(el);
      }
      el.textContent = boardThemeCss(theme);
    }
    if (root) {
      var label = root.getElementById('board-theme-label');
      if (label) { label.textContent = theme ? theme.name : 'Chess.com default'; }
      var swatch = root.getElementById('board-swatch');
      if (swatch && swatch.children.length === 4) {
        var light = theme ? theme.light : '#ebecd0';
        var dark = theme ? theme.dark : '#779556';
        swatch.children[0].style.background = light;
        swatch.children[1].style.background = dark;
        swatch.children[2].style.background = dark;
        swatch.children[3].style.background = light;
      }
      var select = root.getElementById('set-board-theme');
      if (select) { select.value = theme ? theme.name : 'Default'; }
    }
  }

  if (window.__bortClientUI) { return; }
  window.__bortClientUI = true;
  window.__bortApplyBoardTheme = applyBoardTheme;

  function api(name, args) {
    return new Promise(function (resolve) {
      var run = function () {
        try {
          var a = window.pywebview && window.pywebview.api;
          if (a && typeof a[name] === 'function') {
            Promise.resolve(a[name].apply(a, args || [])).then(resolve, function () { resolve(null); });
          } else { resolve(null); }
        } catch (e) { resolve(null); }
      };
      if (window.pywebview && window.pywebview.api) { run(); }
      else { document.addEventListener('pywebviewready', run, { once: true }); }
    });
  }

  var host = document.createElement('div');
  host.id = 'bort-client-root';
  host.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:2147483647;';
  var root = host.attachShadow({ mode: 'open' });

  root.innerHTML =
    '<style>' +
    '*{box-sizing:border-box}' +
    '#fab{position:relative;width:46px;height:46px;border-radius:12px;border:1px solid rgba(159,119,255,.35);cursor:pointer;' +
      'background:linear-gradient(120deg,#873ee0,#5849d9);color:#fff;font-size:24px;line-height:1;' +
      'box-shadow:0 6px 22px rgba(111,57,216,.45),inset 0 1px rgba(255,255,255,.2);' +
      'display:flex;align-items:center;justify-content:center;transition:transform .15s,box-shadow .15s;' +
      'font-family:"Segoe UI Symbol","Segoe UI",sans-serif}' +
    '#fab:hover{transform:translateY(-2px) scale(1.03);box-shadow:0 10px 30px rgba(143,78,255,.55),inset 0 1px rgba(255,255,255,.2)}' +
    '#panel{position:absolute;right:0;bottom:56px;width:312px;max-height:calc(100vh - 120px);overflow:auto;' +
      'background:linear-gradient(145deg,rgba(27,23,55,.97),rgba(16,15,36,.98));color:#f7f4ff;' +
      'border:1px solid rgba(159,119,255,.19);border-radius:14px;' +
      'box-shadow:0 18px 50px rgba(0,0,0,.6),0 0 40px rgba(119,57,218,.14);padding:14px;' +
      'font-family:"Segoe UI",system-ui,sans-serif;font-size:13px}' +
    '[hidden]{display:none!important}' +
    '.head{display:flex;align-items:center;gap:10px;padding-bottom:10px;border-bottom:1px solid rgba(159,119,255,.19);margin-bottom:4px}' +
    '.logo{width:34px;height:34px;border-radius:9px;display:flex;align-items:center;' +
      'justify-content:center;font-size:20px;flex:none;' +
      'background:radial-gradient(ellipse at 50% 0%,#211044,#100d25 75%);' +
      'border:1px solid rgba(159,119,255,.35);box-shadow:0 0 16px rgba(124,157,255,.25)}' +
    '.logo span{background:linear-gradient(135deg,#7cc2ff,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '.t1{font-weight:700;font-size:14px;line-height:1.15}' +
    '.t2{font-size:11px;color:#9b96b3}' +
    '#close{margin-left:auto;background:transparent;border:0;color:#9b96b3;font-size:20px;cursor:pointer;line-height:1;padding:0 2px}' +
    '#close:hover{color:#fff}' +
    '.section{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#b58aff;margin:13px 0 2px;font-weight:700}' +
    '.row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 0}' +
    '.row b{display:block;font-size:12.5px;font-weight:600}' +
    '.row small{display:block;font-size:11px;color:#9b96b3;margin-top:1px}' +
    '.switch{appearance:none;-webkit-appearance:none;width:38px;height:21px;border-radius:99px;background:#2a2446;' +
      'position:relative;cursor:pointer;transition:background .15s;flex:none;border:0;outline:0}' +
    '.switch::after{content:"";position:absolute;top:2px;left:2px;width:17px;height:17px;border-radius:50%;' +
      'background:#fff;transition:left .15s}' +
    '.switch:checked{background:linear-gradient(100deg,#8b5cf6,#6366f1)}' +
    '.switch:checked::after{left:19px}' +
    'input[type=range]{width:112px;accent-color:#a78bfa}' +
    '.buttons{display:flex;gap:8px;padding:5px 0}' +
    '.buttons button{flex:1;background:rgba(255,255,255,.025);color:#f7f4ff;border:1px solid rgba(159,119,255,.19);border-radius:8px;' +
      'padding:8px 6px;font-size:11.5px;cursor:pointer;font-family:inherit;transition:background .15s,border-color .15s}' +
    '.buttons button:hover{background:rgba(148,95,255,.12);border-color:rgba(170,126,255,.4)}' +
    '.buttons .danger:hover{background:rgba(255,91,123,.14);border-color:rgba(255,91,123,.45)}' +
    '.hint{font-size:10.5px;color:#8f89a7;margin-top:12px;line-height:1.5}' +
    '.foot{font-size:10px;color:#77718e;margin-top:10px;border-top:1px solid rgba(159,119,255,.19);padding-top:8px}' +
    '</style>' +
    '<button id="fab" title="Bort Chess client settings (Ctrl+,)">\u265e</button>' +
    '<div id="panel" hidden>' +
      '<div class="head">' +
        '<div class="logo"><span>\u265e</span></div>' +
        '<div><div class="t1">Bort Chess.com</div><div class="t2">Client settings</div></div>' +
        '<button id="close" title="Close">\u00d7</button>' +
      '</div>' +
      '<div class="section">Experience</div>' +
      '<label class="row"><span><b>Ad blocking</b><small>Hide ads and trackers</small></span>' +
        '<input type="checkbox" class="switch" id="set-adblock"></label>' +
      '<label class="row"><span><b>Native notifications</b><small>Chess.com alerts as Windows toasts</small></span>' +
        '<input type="checkbox" class="switch" id="set-notifications"></label>' +
      '<label class="row"><span><b>Always on top</b><small>Keep the board above other windows</small></span>' +
        '<input type="checkbox" class="switch" id="set-ontop"></label>' +
      '<div class="section">Display</div>' +
      '<div class="row"><span><b>Zoom</b><small id="zoom-label">100%</small></span>' +
        '<input type="range" id="set-zoom" min="70" max="150" step="5"></div>' +
      '<div class="section">Board</div>' +
      '<div class="row"><span><b>Board theme</b><small id="board-theme-label">Brown</small></span>' +
        '<span id="board-swatch" style="width:30px;height:30px;border-radius:7px;overflow:hidden;display:grid;' +
          'grid-template-columns:1fr 1fr;flex:none;border:1px solid rgba(159,119,255,.35)">' +
          '<i></i><i></i><i></i><i></i></span></div>' +
      '<div class="row"><select id="set-board-theme" style="width:100%;background:#0b1121;color:#f7f4ff;' +
        'border:1px solid rgba(159,119,255,.19);border-radius:8px;padding:7px 8px;font-family:inherit;font-size:12px"></select></div>' +
      '<div class="section">Client</div>' +
      '<div class="row buttons"><button id="btn-reload">Reload</button>' +
        '<button id="btn-browser">Open in browser</button></div>' +
      '<div class="row buttons"><button id="btn-fullscreen">Fullscreen (F11)</button>' +
        '<button id="btn-quit" class="danger">Quit</button></div>' +
      '<div class="hint">F11 fullscreen \u00b7 Ctrl+, settings \u00b7 F5 reload</div>' +
      '<div class="foot">Bort Chess.com <span id="ver"></span> \u00b7 PC client for chess.com</div>' +
    '</div>';

  document.documentElement.appendChild(host);

  var panel = root.getElementById('panel');
  var fab = root.getElementById('fab');
  var sAd = root.getElementById('set-adblock');
  var sNotif = root.getElementById('set-notifications');
  var sTop = root.getElementById('set-ontop');
  var sZoom = root.getElementById('set-zoom');
  var zoomLabel = root.getElementById('zoom-label');
  var sBoard = root.getElementById('set-board-theme');
  var defaultOption = document.createElement('option');
  defaultOption.value = 'Default';
  defaultOption.textContent = 'Default (chess.com)';
  sBoard.appendChild(defaultOption);
  BORT_BOARD_THEMES.forEach(function (theme) {
    var option = document.createElement('option');
    option.value = theme.name;
    option.textContent = theme.name;
    sBoard.appendChild(option);
  });
  sBoard.value = 'Default';
  applyBoardTheme('Default');
  root.getElementById('ver').textContent = 'v' + VERSION;

  function openPanel(open) {
    panel.hidden = !open;
    if (open) { refresh(); }
  }

  function refresh() {
    api('chess_get_settings').then(function (s) {
      if (!s) { return; }
      sAd.checked = !!s.adblock;
      sNotif.checked = !!s.notifications;
      sTop.checked = !!s.on_top;
      sZoom.value = s.zoom || 100;
      zoomLabel.textContent = (s.zoom || 100) + '%';
      var saved = (s.board_theme === 'Default' || boardThemeByName(s.board_theme)) ? s.board_theme : 'Default';
      sBoard.value = saved;
      applyBoardTheme(saved);
      applyAdblock(!!s.adblock);
    });
  }
  refresh();

  fab.addEventListener('click', function () { openPanel(panel.hidden); });
  root.getElementById('close').addEventListener('click', function () { openPanel(false); });

  // ---- Bort logo in the top-left corner -------------------------------------
  // The sidebar brand is a div.sidebar-logo-image (a CSS background wordmark),
  // so it is replaced with the Bort mark: knight tile + blue/purple wordmark.
  function bortMark(tile) {
    return '<span style="display:inline-flex;align-items:center;gap:9px;text-decoration:none;line-height:1;">' +
      '<span style="width:' + tile + 'px;height:' + tile + 'px;border-radius:10px;display:grid;place-items:center;flex:none;' +
        'background:radial-gradient(ellipse at 50% 0%,#211044,#100d25 75%);' +
        'border:1px solid rgba(159,119,255,.35);box-shadow:0 0 16px rgba(124,157,255,.25);">' +
        '<span style="font-family:\'Segoe UI Symbol\',sans-serif;font-size:' + Math.round(tile * 0.62) + 'px;' +
          'background:linear-gradient(135deg,#7cc2ff,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent;">\u265e</span>' +
      '</span>' +
      '<span style="font:700 15px/1 \'Segoe UI\',system-ui,sans-serif;color:#f7f4ff;white-space:nowrap;">Bort' +
        '<span style="color:#9b96b3;font-weight:500;"> Chess.com</span></span>' +
    '</span>';
  }

  function findBrand() {
    return document.querySelector('.sidebar-logo-image') ||
           document.querySelector('a[data-interaction="header"]') ||
           document.querySelector('a[data-cy="header-logo"]') ||
           document.querySelector('a#logo') ||
           document.querySelector('header a[href="/"]');
  }

  function applyBrand() {
    try {
      var el = findBrand();
      if (!el || el.querySelector('.bort-brand')) { return !!el; }
      el.classList.remove('sidebar-logo-image');
      el.style.cssText = 'background:none!important;display:flex;align-items:center;height:32px;width:auto;';
      el.innerHTML = bortMark(32);
      el.firstChild.classList.add('bort-brand');
      return true;
    } catch (e) { return false; }
  }

  // Bort navy chrome on the sidebar/toolbar so the themed logo sits in a
  // matching surface (backgrounds only - nothing structural).
  function applyBortChrome() {
    [
      ['nav#sidebar-main-menu', 'border-right:1px solid rgba(159,119,255,.19)'],
      ['.base-sidebar', ''],
      ['header#mobile-toolbar', ''],
      ['#top-navigation', '']
    ].forEach(function (entry) {
      var el = document.querySelector(entry[0]);
      if (!el || el.dataset.bortThemed) { return; }
      el.dataset.bortThemed = '1';
      el.style.setProperty('background', '#0d0b1e', 'important');
      if (entry[1]) { el.style.cssText += ';' + entry[1]; }
    });
  }

  applyBrand();
  applyBortChrome();

  sAd.addEventListener('change', function () {
    applyAdblock(sAd.checked);
    api('chess_set_setting', ['adblock', sAd.checked]).then(function () {
      if (!sAd.checked) { try { location.reload(); } catch (e) {} }
    });
  });
  sNotif.addEventListener('change', function () {
    api('chess_set_setting', ['notifications', sNotif.checked]);
  });
  sTop.addEventListener('change', function () {
    api('chess_set_setting', ['on_top', sTop.checked]);
  });
  sZoom.addEventListener('input', function () {
    zoomLabel.textContent = sZoom.value + '%';
  });
  sZoom.addEventListener('change', function () {
    api('chess_set_setting', ['zoom', parseInt(sZoom.value, 10)]);
  });
  sBoard.addEventListener('change', function () {
    applyBoardTheme(sBoard.value);
    api('chess_set_setting', ['board_theme', sBoard.value]);
  });

  root.getElementById('btn-reload').addEventListener('click', function () { api('chess_reload'); });
  root.getElementById('btn-browser').addEventListener('click', function () { api('chess_open_browser'); });
  root.getElementById('btn-fullscreen').addEventListener('click', function () { api('chess_toggle_fullscreen'); });
  root.getElementById('btn-quit').addEventListener('click', function () { api('chess_quit'); });

  document.addEventListener('keydown', function (e) {
    var key = e.key;
    if (key === ',' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      openPanel(panel.hidden);
    } else if (key === 'Escape' && !panel.hidden) {
      e.preventDefault();
      openPanel(false);
    } else if (key === 'F11') {
      e.preventDefault();
      api('chess_toggle_fullscreen');
    }
  }, true);

  // Keep the launcher alive if the SPA replaces large parts of the DOM, and
  // restore the cosmetic filter if the site swaps out <head>.
  try {
    new MutationObserver(function () {
      if (!host.isConnected) { document.documentElement.appendChild(host); }
    }).observe(document.documentElement, { childList: true });
  } catch (e) {}
  setInterval(function () {
    if (adblockOn && !document.getElementById('bort-adblock-css')) { applyAdblock(true); }
    if (boardTheme && boardTheme.name !== 'Default' && !document.getElementById('bort-board-theme')) { applyBoardTheme(boardTheme.name); }
    applyBrand();
    applyBortChrome();
  }, 3000);
})();
""".replace("%VERSION%", VERSION)


# --------------------------------------------------------------------------- #
# Bridge exposed to JavaScript
# --------------------------------------------------------------------------- #

def chess_notify(title, body):
    """Exposed to JS as window.pywebview.api.chess_notify."""
    if _notifications_enabled():
        show_windows_notification(title, body)
    return True


def chess_set_notifications_enabled(enabled):
    """Exposed to JS as window.pywebview.api.chess_set_notifications_enabled."""
    _settings["notifications"] = bool(enabled)
    _write_notifications_flag(bool(enabled))
    _save_settings()
    return True


def chess_get_settings():
    """Exposed to JS as window.pywebview.api.chess_get_settings."""
    return {
        "adblock": bool(_settings.get("adblock", True)),
        "notifications": bool(_settings.get("notifications", True)),
        "on_top": bool(_settings.get("on_top", False)),
        "zoom": int(_settings.get("zoom", 100)),
        "board_theme": str(_settings.get("board_theme") or DEFAULT_SETTINGS["board_theme"]),
        "version": VERSION,
        "app": APP_NAME,
        "aumid": AUMID,
    }


def _set_zoom(percent):
    """Set WebView2's native zoom factor. Must run on the UI thread."""
    try:
        _window.native.browser.webview.ZoomFactor = float(percent) / 100.0
    except Exception:
        pass


def chess_set_setting(key, value):
    """Exposed to JS as window.pywebview.api.chess_set_setting."""
    key = str(key or "")
    if key == "adblock":
        _settings["adblock"] = bool(value)
    elif key == "notifications":
        _settings["notifications"] = bool(value)
        _write_notifications_flag(bool(value))
    elif key == "on_top":
        _settings["on_top"] = bool(value)
        try:
            _window.on_top = bool(value)
        except Exception:
            pass
    elif key == "zoom":
        try:
            zoom = max(70, min(150, int(value)))
        except (TypeError, ValueError):
            return False
        _settings["zoom"] = zoom
        _run_on_ui(lambda: _set_zoom(zoom))
    elif key == "board_theme":
        name = value if isinstance(value, str) else ""
        _settings["board_theme"] = name[:60] if name else DEFAULT_SETTINGS["board_theme"]
    else:
        return False
    _save_settings()
    return True


def chess_open_browser():
    """Exposed to JS as window.pywebview.api.chess_open_browser."""
    try:
        webbrowser.open(DEFAULT_URL)
    except Exception:
        pass
    return True


def chess_reload():
    """Exposed to JS as window.pywebview.api.chess_reload."""
    try:
        _window.evaluate_js("window.location.reload()")
    except Exception:
        pass
    return True


def chess_toggle_fullscreen():
    """Exposed to JS as window.pywebview.api.chess_toggle_fullscreen."""
    try:
        _window.toggle_fullscreen()
    except Exception:
        pass
    return True


def chess_quit():
    """Exposed to JS as window.pywebview.api.chess_quit."""
    try:
        _window.destroy()
    except Exception:
        pass
    return True


def chess_clear_data():
    """Sign out and wipe cookies/localStorage for this client."""
    try:
        native = _window.native
        native.browser.clear_cookies()
    except Exception:
        pass
    try:
        _window.evaluate_js(
            "try{localStorage.clear();sessionStorage.clear();}catch(e){}"
        )
    except Exception:
        pass
    try:
        _window.load_url(DEFAULT_URL)
    except Exception:
        pass
    return True


# --------------------------------------------------------------------------- #
# Startup
# --------------------------------------------------------------------------- #

def _wait_for_native(timeout=20.0):
    """The WinForms form is attached to window.native shortly after startup."""
    deadline = time.time() + timeout
    while time.time() < deadline:
        native = getattr(_window, "native", None)
        if native is not None:
            return native
        time.sleep(0.1)
    return None


def _run_on_ui(callback):
    """Marshal a callable onto WebView2's UI thread; safe from any thread."""
    try:
        from System import Func, Type

        native = getattr(_window, "native", None)
        if native is None:
            return False
        native.Invoke(Func[Type](callback))
        return True
    except Exception:
        return False


def _wire_webview2(native):
    """UI-thread body of _boot: hook the ad filter before the first request."""
    try:
        view = native.browser.webview
    except Exception:
        return
    core = None
    try:
        core = view.CoreWebView2
    except Exception:
        core = None
    if core is not None:
        _install_adblock(core)
        return
    # CoreWebView2 is still initialising: install the moment it is ready.
    def on_ready(sender, args):
        try:
            if args.IsSuccess:
                _install_adblock(view.CoreWebView2)
        except Exception:
            pass

    try:
        view.CoreWebView2InitializationCompleted += on_ready
    except Exception:
        pass


def _boot(url):
    """Install the ad blocker before the first real request, then navigate."""
    native = _wait_for_native()
    if native is not None:
        _run_on_ui(lambda: _wire_webview2(native))
        _run_on_ui(lambda: _set_zoom(_settings.get("zoom", 100)))
    try:
        _window.load_url(url)
    except Exception:
        pass


def _on_loaded():
    try:
        _window.evaluate_js(BRIDGE_JS)
    except Exception:
        pass
    try:
        _window.evaluate_js(CLIENT_JS)
    except Exception:
        pass


def main():
    global _window
    # Register the AUMID as early as possible so the window and its toasts are
    # attributed to the installed app entry.
    set_app_user_model_id(AUMID)
    _load_settings()

    url = os.environ.get("CHESSCOM_URL", DEFAULT_URL).strip() or DEFAULT_URL
    if len(sys.argv) > 1 and sys.argv[1].startswith("http"):
        url = sys.argv[1]

    storage_path = os.path.join(_data_dir(), "webview")
    os.makedirs(storage_path, exist_ok=True)

    # Start on a blank page so the ad blocker is wired up before chess.com
    # sends its first request; _boot() navigates once the filter is installed.
    _window = webview.create_window(
        APP_NAME,
        None,
        width=1280,
        height=820,
        min_size=(900, 560),
        background_color="#090817",  # Bort navy, avoids a white flash
        text_select=True,
        on_top=bool(_settings.get("on_top", False)),
    )
    for handler in (
        chess_notify,
        chess_set_notifications_enabled,
        chess_get_settings,
        chess_set_setting,
        chess_open_browser,
        chess_reload,
        chess_toggle_fullscreen,
        chess_quit,
        chess_clear_data,
    ):
        _window.expose(handler)

    # Re-publish the bridge and the Bort client UI on every page load.
    _window.events.loaded += _on_loaded

    webview.start(
        lambda: _boot(url),
        gui="edgechromium",
        private_mode=False,  # REQUIRED: persist cookies/localStorage so login survives restarts
        storage_path=storage_path,
    )


if __name__ == "__main__":
    main()
