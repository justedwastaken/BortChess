"""Portable test harness: runs the extension's content code against chess.com.

The extension's chrome.* APIs are shimmed (storage -> localStorage, getURL ->
a local HTTP server serving the extension folder), so the exact extension code
can be tested without installing the extension. Uses its own WebView profile.
"""
import http.server
import os
import socket
import sys
import threading
import time

import webview


def resource(name):
    base = getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(base, name)


EXTENSION = resource("extension")
STORE = os.path.join(os.environ.get("LOCALAPPDATA", os.path.expanduser("~")), "BortChessTest", "webview")
LOG_PATH = os.path.join(os.path.dirname(STORE), "test.log")


def log(message):
    try:
        os.makedirs(os.path.dirname(LOG_PATH), exist_ok=True)
        with open(LOG_PATH, "a", encoding="utf-8") as handle:
            handle.write(time.strftime("%H:%M:%S ") + str(message) + "\n")
    except OSError:
        pass

SHIM = r"""
(function () {
  var PORT = %PORT%;
  var store = {};
  try { store = JSON.parse(localStorage.getItem('bort_test_storage') || '{}'); } catch (e) { store = {}; }
  function save() { try { localStorage.setItem('bort_test_storage', JSON.stringify(store)); } catch (e) {} }
  function area() {
    return {
      get: function (defaults) { return Promise.resolve(Object.assign({}, defaults || {}, store)); },
      set: function (values) { Object.assign(store, values); save(); return Promise.resolve(); },
      remove: function (key) { delete store[key]; save(); return Promise.resolve(); }
    };
  }
  window.chrome = window.chrome || {};
  chrome.runtime = {
    getURL: function (path) { return 'http://127.0.0.1:' + PORT + '/' + path; },
    sendMessage: function () { return Promise.resolve(); },
    onMessage: { addListener: function () {} },
    onInstalled: { addListener: function () {} },
    getManifest: function () { return { version: 'test' }; }
  };
  chrome.storage = { sync: area(), local: area(), onChanged: { addListener: function () {} } };
  chrome.tabs = { query: function (q, cb) { if (cb) cb([]); }, create: function () {}, reload: function () {} };
})();
"""


def free_port():
    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
    sock.close()
    return port


def main():
    port = free_port()
    handler = lambda *a, **kw: http.server.SimpleHTTPRequestHandler(*a, directory=EXTENSION, **kw)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()

    window = webview.create_window("Bort Chess Test", "https://www.chess.com/", width=1280, height=820,
                                   background_color="#090817", text_select=True)

    log("test app start, extension=" + EXTENSION)

    def on_loaded():
        try:
            url = str(window.get_current_url() or "")
        except Exception:
            url = ""
        log("loaded: " + url)
        if "chess.com" not in url:
            return
        try:
            window.evaluate_js(SHIM.replace("%PORT%", str(port)))
            for name in ("assets.js", "content.js"):
                with open(os.path.join(EXTENSION, name), encoding="utf-8") as handle:
                    window.evaluate_js(handle.read())
            log("injected assets.js + content.js")
            time.sleep(2)
            log("panel present: " + str(window.evaluate_js(
                "!!document.getElementById('bort-client-root')")))
        except Exception as error:
            log("inject failed: %r" % (error,))

    window.events.loaded += on_loaded
    os.makedirs(STORE, exist_ok=True)
    webview.start(gui="edgechromium", private_mode=False, storage_path=STORE)
    server.shutdown()


if __name__ == "__main__":
    main()
