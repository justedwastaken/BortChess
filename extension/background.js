// An updated extension only takes effect in already-open tabs after a reload.
chrome.runtime.onInstalled.addListener(function (details) {
  if (details.reason !== "update" && details.reason !== "install") { return; }
  chrome.tabs.query({ url: "https://www.chess.com/*" }, function (tabs) {
    (tabs || []).forEach(function (tab) {
      if (tab.id !== undefined) { chrome.tabs.reload(tab.id); }
    });
  });
});

// Open the hosted Bort Analysis tab from the content script. The background
// context keeps the navigation alive after asynchronous PGN extraction.
chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
  if (!message || message.type !== "BORT_OPEN_ANALYSIS" || !message.url) {
    return false;
  }
  var url = String(message.url);
  if (!/^https:\/\/analysis\.bortmc\.de\/analysis(?:[#?]|$)/.test(url)) {
    sendResponse({ ok: false, error: "invalid analysis URL" });
    return false;
  }
  chrome.tabs.create({ url: url, active: true }, function (tab) {
    sendResponse({ ok: !chrome.runtime.lastError, tabId: tab && tab.id });
  });
  return true;
});
