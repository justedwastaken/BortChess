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

// Context-menu and keyboard-shortcut entry points.
const BORT_ANALYSIS_BASE = "https://analysis.bortmc.de/analysis";

function bortBase64Url(text) {
  const bytes = new TextEncoder().encode(String(text || ""));
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function bortAnalysisUrl(pgn) {
  const text = String(pgn || "").trim();
  if (!text) { return BORT_ANALYSIS_BASE; }
  return BORT_ANALYSIS_BASE + "#pgn=" + bortBase64Url(text);
}

chrome.runtime.onInstalled.addListener(function () {
  chrome.contextMenus.removeAll(function () {
    chrome.contextMenus.create({
      id: "bort-open-analysis",
      title: "Open Bort Analysis",
      contexts: ["action", "page"]
    });
    chrome.contextMenus.create({
      id: "bort-analyze-selection",
      title: "Analyze selected PGN with Bort",
      contexts: ["selection"]
    });
  });
});

chrome.contextMenus.onClicked.addListener(function (info) {
  if (info.menuItemId === "bort-open-analysis") {
    chrome.tabs.create({ url: BORT_ANALYSIS_BASE, active: true });
  } else if (info.menuItemId === "bort-analyze-selection") {
    chrome.tabs.create({ url: bortAnalysisUrl(info.selectionText), active: true });
  }
});

chrome.commands.onCommand.addListener(function (command) {
  if (command === "open-bort-analysis") {
    chrome.tabs.create({ url: BORT_ANALYSIS_BASE, active: true });
  }
});
