(function () {
  'use strict';

  // ---- Bort surfaces: chess.com greys -> Bort navy -------------------------
  var SURFACE_CSS = [
    ':root, body {',
    '  --theme-background-color: #090817 !important;',
    '  --color-bg-surface: #0d0b1e !important;',
    '  --color-bg-panel: rgba(23, 20, 47, .75) !important;',
    '}',
    'body { background-color: #090817 !important; }',
    '.game-preview-lazy-component, .game-preview-lazy-placeholder { background-color: #100d25 !important; }'
  ].join('\n');

  var AD_CSS = [
    '#leaderboard-atf-ad,#medium-rectangle-atf-ad,#medium-rectangle-btf-ad,',
    '#rectangle-1,#rectangle-2,#report-ad-modal,',
    '#google_ads_top_frame,#goog_plcm_frame,',
    'iframe[id^="google_ads_iframe"],iframe[name^="google_ads_iframe"],',
    'iframe[src*="doubleclick.net"],iframe[src*="googlesyndication.com"],',
    '[data-ad-slot],[data-ad-unit],[class*="ad-slot"],[class*="ad-container"],',
    '[class*="advertisement"],[id^="div-gpt-ad"],[id^="google_ads_"]',
    '{display:none !important;}'
  ].join('');

  function inject(id, css) {
    if (document.getElementById(id)) { return; }
    var style = document.createElement('style');
    style.id = id;
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  function hideUpsells() {
    var nodes = document.querySelectorAll('a, button');
    for (var i = 0; i < nodes.length; i++) {
      var text = (nodes[i].textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (text === 'remove ads' || text === 'go ad-free') { nodes[i].style.display = 'none'; }
    }
  }

  function brand() {
    var el = document.querySelector('.sidebar-logo-image');
    if (!el || el.querySelector('.bort-brand')) { return; }
    el.classList.remove('sidebar-logo-image');
    el.style.cssText = 'background:none!important;display:flex;align-items:center;height:32px;width:auto;';
    el.innerHTML = '<span class="bort-brand" style="display:inline-flex;align-items:center;gap:9px;line-height:1;">' +
      '<span style="width:32px;height:32px;border-radius:10px;display:grid;place-items:center;' +
        'background:radial-gradient(ellipse at 50% 0%,#211044,#100d25 75%);border:1px solid rgba(159,119,255,.35);">' +
        '<span style="font-size:20px;background:linear-gradient(135deg,#7cc2ff,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent;">\u265e</span></span>' +
      '<span style="font:700 15px/1 Segoe UI,system-ui,sans-serif;color:#f7f4ff;">Bort<span style="background:linear-gradient(135deg,#7cc2ff,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent;">Chess</span></span></span>';
  }

  // ---- Themes ---------------------------------------------------------------
  var settings = { adblock: true, board: '', piece: '' };

  function applyBoard(name) {
    var el = document.getElementById('bort-board');
    if (!name) { if (el) { el.remove(); } return; }
    var url = chrome.runtime.getURL('boards/' + name);
    if (!el) { el = document.createElement('style'); el.id = 'bort-board'; (document.head || document.documentElement).appendChild(el); }
    el.textContent = ':is(wc-chess-board, chess-board, #board, .board){background-image:url("' + url + '") !important;' +
      'background-size:cover !important;background-position:center !important;background-repeat:no-repeat !important;}';
  }

  function applyPiece(name) {
    var el = document.getElementById('bort-pieces');
    if (!name) { if (el) { el.remove(); } return; }
    var codes = ['wp', 'wn', 'wb', 'wr', 'wq', 'wk', 'bp', 'bn', 'bb', 'br', 'bq', 'bk'];
    if (!el) { el = document.createElement('style'); el.id = 'bort-pieces'; (document.head || document.documentElement).appendChild(el); }
    el.textContent = codes.map(function (code) {
      var url = chrome.runtime.getURL('pieces/' + name + '/' + code + '.webp');
      return ':root, body { --theme-piece-set-' + code + ': url("' + url + '") !important; }\n' +
        '.piece.' + code + ', .promotion-piece.' + code + ' { background-image: url("' + url + '") !important;' +
        ' background-size: contain !important; background-position: center !important; background-repeat: no-repeat !important; }';
    }).join('\n');
  }

  function applyAll() {
    applyBoard(settings.board);
    applyPiece(settings.piece);
  }

  chrome.storage.sync.get(settings).then(function (stored) {
    settings = Object.assign(settings, stored || {});
    if (settings.adblock) { inject('bort-ads', AD_CSS); }
    inject('bort-surfaces', SURFACE_CSS);
    applyAll();
    brand();
    hideUpsells();
  });
  chrome.storage.onChanged.addListener(function (changes) {
    if (changes.board) { settings.board = changes.board.newValue || ''; applyBoard(settings.board); }
    if (changes.piece) { settings.piece = changes.piece.newValue || ''; applyPiece(settings.piece); }
    if (changes.adblock) { settings.adblock = !!changes.adblock.newValue; if (settings.adblock) { inject('bort-ads', AD_CSS); } }
  });

  setInterval(function () {
    if (settings.adblock) { inject('bort-ads', AD_CSS); hideUpsells(); }
    inject('bort-surfaces', SURFACE_CSS);
    brand();
    if (!document.getElementById('bort-board') && settings.board) { applyBoard(settings.board); }
    if (!document.getElementById('bort-pieces') && settings.piece) { applyPiece(settings.piece); }
  }, 3000);

  // ---- Analyze game -> Chessiro ---------------------------------------------
  function looksLikePgn(text) {
    text = String(text || '');
    return /\[Event\s/.test(text) || /\[Site\s/.test(text) || (/\b1\.\s/.test(text) && (text.match(/\d+\./g) || []).length >= 3);
  }

  function pgnFromDom() {
    var nodes = document.querySelectorAll('textarea, pre, code');
    for (var i = 0; i < nodes.length; i++) {
      var value = nodes[i].value || nodes[i].textContent || '';
      if (looksLikePgn(value)) { return value.trim(); }
    }
    return '';
  }

  function extractPgn(callback) {
    var finished = false;
    function finish(pgn) { if (!finished) { finished = true; callback(String(pgn || '').trim()); } }
    function label(el) {
      return ((el.textContent || '') + ' ' + (el.getAttribute('aria-label') || '') + ' ' + (el.title || '')).replace(/\s+/g, ' ').trim();
    }
    function clickVisible(pattern) {
      var els = document.querySelectorAll('button, [role="button"], a, [role="tab"]');
      for (var i = 0; i < els.length; i++) {
        var rect = els[i].getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && pattern.test(label(els[i]))) { els[i].click(); return true; }
      }
      return false;
    }
    var existing = pgnFromDom();
    if (existing) { finish(existing); return; }
    if (!clickVisible(/share/i)) { finish(''); return; }
    var tries = 0, clickedPgn = false;
    var timer = setInterval(function () {
      tries++;
      if (!clickedPgn) { clickedPgn = clickVisible(/^pgn$/i); }
      var pgn = pgnFromDom();
      if (pgn) { clearInterval(timer); finish(pgn); }
      else if (tries >= 20) { clearInterval(timer); finish(''); }
    }, 400);
  }

  document.addEventListener('click', function (event) {
    var el = event.target && event.target.closest ? event.target.closest('a, button, [role="button"]') : null;
    if (!el) { return; }
    var text = (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!/analy[sz]e game|game review|review game/.test(text)) { return; }
    event.preventDefault();
    event.stopPropagation();
    extractPgn(function (pgn) {
      if (pgn) { chrome.runtime.sendMessage({ type: 'analyze', pgn: pgn }); }
    });
  }, true);
})();
