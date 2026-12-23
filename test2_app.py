"""Test2: the extension's theming code + the Windows app's settings panel.

Injects, in order: chrome shims, the extension's assets/content code (its own
panel disabled), then the desktop CLIENT_JS with its maintenance interval
slowed to a crawl so only the extension's theming loop drives the page.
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
STORE = os.path.join(os.environ.get("LOCALAPPDATA", os.path.expanduser("~")), "BortChessTest2", "webview")
LOG_PATH = os.path.join(os.path.dirname(STORE), "test2.log")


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
    getManifest: function () { return { version: 'test2' }; }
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
    import chesscom_pc as desktop

    port = free_port()
    handler = lambda *a, **kw: http.server.SimpleHTTPRequestHandler(*a, directory=EXTENSION, **kw)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()

    window = webview.create_window("Bort Chess Test 2", "https://www.chess.com/", width=1280, height=820,
                                   background_color="#090817", text_select=True)

    with open(os.path.join(EXTENSION, "content.js"), encoding="utf-8") as handle:
        extension_js = handle.read().replace("buildBortPanel();", "")
    with open(os.path.join(EXTENSION, "assets.js"), encoding="utf-8") as handle:
        assets_js = handle.read()
    # The desktop panel stays, but its 3s maintenance loop is parked so the
    # extension's theming is the only thing touching the page.
    desktop_js = desktop.CLIENT_JS.replace("}, 3000);", "}, 3000000);")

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
            window.evaluate_js(assets_js)
            window.evaluate_js(extension_js)
            log("extension theming injected")
            window.evaluate_js(desktop_js)
            log("desktop panel injected")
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
