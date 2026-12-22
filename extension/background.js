chrome.runtime.onMessage.addListener(function (message) {
  if (message && message.type === "analyze" && message.pgn) {
    chrome.storage.local.set({ pendingPgn: message.pgn });
  }
});
