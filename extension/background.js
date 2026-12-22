chrome.runtime.onMessage.addListener(function (message) {
  if (message && message.type === "analyze" && message.pgn) {
    chrome.storage.local.set({ pendingPgn: message.pgn });
  }
});

// An updated extension only takes effect in already-open tabs after a reload.
chrome.runtime.onInstalled.addListener(function (details) {
  if (details.reason !== "update" && details.reason !== "install") { return; }
  chrome.tabs.query({ url: "https://www.chess.com/*" }, function (tabs) {
    (tabs || []).forEach(function (tab) {
      if (tab.id !== undefined) { chrome.tabs.reload(tab.id); }
    });
  });
});
