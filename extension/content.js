(function () {
  'use strict';

  // ---- Loading screen: hide chess.com's theme until Bort is painted --------
  (function () {
    var css = [
      'html.bort-loading-on{overflow:hidden !important;}',
      '#bort-loading{position:fixed;inset:0;z-index:2147483647;background:#090817;' +
        'display:flex;flex-direction:column;align-items:center;justify-content:center;' +
        'gap:12px;font-family:"Segoe UI",system-ui,sans-serif;color:#f7f4ff}',
      '#bort-loading .mark{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;' +
        'background:radial-gradient(ellipse at 50% 0%,#211044,#100d25 75%);' +
        'border:1px solid rgba(159,119,255,.35)}',
      '#bort-loading .mark span{font-family:"Segoe UI Symbol",sans-serif;font-size:22px;' +
        'background:linear-gradient(120deg,#d4a9ff,#9c5aff 55%,#6886ff);-webkit-background-clip:text;' +
        'background-clip:text;color:transparent}',
      '#bort-loading .text{font-weight:700;font-size:15px;letter-spacing:.06em}'
    ].join('');
    var style = document.createElement('style');
    style.id = 'bort-loading-css';
    style.textContent = css;
    var loadingRoot = document.head || document.documentElement;
    if (loadingRoot) { loadingRoot.appendChild(style); }
    var host = document.createElement('div');
    host.id = 'bort-loading';
    host.innerHTML = '<div class="mark"><span>\u265e</span></div>' +
      '<div class="text">Bort Chess</div>';
    var loadingHost = document.body || document.documentElement;
    if (loadingHost) { loadingHost.appendChild(host); }
    if (document.documentElement) { document.documentElement.classList.add('bort-loading-on'); }
  })();

  var bortLoadingAt = Date.now();
  function removeBortLoading() {
    var wait = Math.max(0, 350 - (Date.now() - bortLoadingAt));
    setTimeout(function () {
      var el = document.getElementById('bort-loading');
      if (el && el.parentNode) { el.parentNode.removeChild(el); }
      if (document.documentElement) { document.documentElement.classList.remove('bort-loading-on'); }
    }, wait);
  }

  // ---- Bort surfaces: chess.com greys -> Bort navy -------------------------
  var SURFACE_CSS = [
    ':root, body {',
    '  --theme-background-color: #090817 !important;',
    '  --color-bg-surface: #0d0b1e !important;',
    '  --color-bg-panel: rgba(23, 20, 47, .75) !important;',
    // Green tokens feed chess.com's primary buttons (background gradient).
    // Map them to Bort violet so green buttons stay themed; game greens stay.
    '  --color-green-300: #873ee0 !important;',
    '  --color-green-400: #5849d9 !important;',
    '  --color-green-500: #4a39c4 !important;',
    '}',
    'body { background-color: #090817 !important; }',
    '.game-preview-lazy-component, .game-preview-lazy-placeholder { background-color: #100d25 !important; }',
    ':is(wc-chess-board, chess-board, .board) .coordinate-light, :is(wc-chess-board, chess-board, .board) .coordinate-dark { z-index: 50 !important; position: relative !important; pointer-events: none !important; }',
    ':is(wc-chess-board, chess-board, .board) .piece { z-index: 10 !important; }',
    ':is(wc-chess-board, chess-board, .board) [class*="promotion"], :is(wc-chess-board, chess-board, .board) [class*="Promotion"], .promotion-dialog, [class*="promotion-dialog"] { z-index: 100 !important; position: relative !important; }'
  ].join('\n');

  var USER_CSS = ":is([class*='user-username'], [class*='user-rating'], [class*='user-block']) { background-color: #241a4a !important; color: #f7f4ff !important; }" +
    " [class*='evaluation-bar'] [class*='score'], .board-layout-evaluation { color: #f7f4ff !important; }";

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


  // Remap chess.com's own theme variables (name-aware) and repaint any neutral
  // surface that slips through, so the extension matches the desktop client.
  function parseColor(value) {
    var hex = value.match(/^#([0-9a-f]{6})$/i);
    if (hex) { var n = parseInt(hex[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    var rgb = value.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/);
    return rgb ? [+rgb[1], +rgb[2], +rgb[3]] : null;
  }

  function bortTone(name, color) {
    if (CHROME_MAP[name]) { return CHROME_MAP[name]; }
    var r = color[0], g = color[1], b = color[2];
    if (g > r + 12 && g > b + 12) { return '#873ee0'; }  // chess.com green accent
    if (Math.max(r, g, b) - Math.min(r, g, b) > 30) { return null; }
    var lum = (r + g + b) / 3;
    if (/border|line|divider|outline|ring/i.test(name)) { return 'rgba(159,117,255,.28)'; }
    if (/text|fg|foreground|icon|label|link|title|heading|copy/i.test(name)) {
      return lum < 110 ? '#9b96b3' : '#f7f4ff';
    }
    if (/bg|background|surface|panel|card|input|button|hover|active|row|menu|dropdown|modal|overlay|chip|badge|fill|elevated|tooltip|skeleton/i.test(name)) {
      if (lum < 55) { return '#090817'; }
      if (lum < 120) { return '#17142f'; }
      return '#241a4a';
    }
    return null;
  }

  var SKIP_VARS = /(piece|board|square|coordinate|highlight|eval|arrow|accent|brand|logo|green|red|yellow|blue|orange|teal|gold|puzzle-to-move|result-win|confirm-draw)/i;
  var CHROME_MAP = {
    '--background': '#090817', '--card': '#17142f', '--accent': '#873ee0',
    '--border': 'rgba(159,117,255,.28)', '--input': '#0b1121',
    '--foreground': '#f7f4ff', '--muted': '#9b96b3'
  };

  function remapThemeVariables() {
    if (document.getElementById('bort-var-theme')) { return; }
    var computed = getComputedStyle(document.documentElement);
    var rules = [];
    for (var i = 0; i < computed.length; i++) {
      var name = computed[i];
      if (name.indexOf('--') !== 0 || SKIP_VARS.test(name)) { continue; }
      var color = parseColor(computed.getPropertyValue(name).trim());
      if (!color) { continue; }
      var tone = bortTone(name, color);
      if (tone) { rules.push(name + ': ' + tone + ' !important;'); }
    }
    if (!rules.length) { return; }
    var el = document.createElement('style');
    el.id = 'bort-var-theme';
    el.textContent = ':root, body { ' + rules.join(' ') + ' }';
    (document.head || document.documentElement).appendChild(el);
  }

  function paintNeutralSurfaces() {
    var nodes = document.querySelectorAll('div, section, article, li, ul, ol, tr, td, th, header, aside, nav, button, span, p');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.dataset.bortRepaint || el.closest('wc-chess-board, chess-board, #board') || el.closest('[class*="eval"]')) { continue; }
      var match = getComputedStyle(el).backgroundColor.match(
        /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!match) { continue; }
      var r = +match[1], g = +match[2], b = +match[3];
      var alpha = match[4] === undefined ? 1 : +match[4];
      if (alpha < 0.35 || Math.max(r, g, b) - Math.min(r, g, b) > 26) { continue; }
      var rect = el.getBoundingClientRect();
      if (rect.width * rect.height < 1200) { continue; }
      var lum = (r + g + b) / 3;
      el.style.setProperty('background-color', lum < 55 ? '#090817' : (lum < 120 ? '#17142f' : '#241a4a'), 'important');
      el.style.setProperty('color', '#f7f4ff', 'important');
      el.dataset.bortRepaint = '1';
    }
  }

  function fixContrast() {
    var nodes = document.querySelectorAll('span, div, a, b, strong, small, p, td');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.closest('wc-chess-board, chess-board, #board') || el.closest('[class*="eval"]')) { continue; }
      if (!/^(SPAN|DIV|A|B|STRONG|SMALL|P|TD)$/.test(el.tagName) || el.children.length > 2) { continue; }
      var fg = parseColor(getComputedStyle(el).color);
      if (!fg || (fg[0] + fg[1] + fg[2]) / 3 < 160) { continue; }
      var bg = null;
      var parent = el;
      for (var depth = 0; parent && depth < 8 && !bg; depth++, parent = parent.parentElement) {
        var match = getComputedStyle(parent).backgroundColor.match(
          /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        if (match && (match[4] === undefined || +match[4] > 0.5)) { bg = [+match[1], +match[2], +match[3]]; }
      }
      if (!bg) { bg = [9, 8, 23]; }
      if ((bg[0] + bg[1] + bg[2]) / 3 > 150) {
        el.style.setProperty('background-color', '#17142f', 'important');
        el.style.setProperty('color', '#f7f4ff', 'important');
      }
    }
  }

  // Timers/clocks: pick black or white text from the clock's real background
  // (turn highlight, inactive clock, gradients, transparent wrappers), so the
  // time stays readable whatever state chess.com puts the clock in.
  function parseRgba(value) {
    var m = String(value || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!m) { return null; }
    return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
  }

  function blendRgba(top, base) {
    var a = top[3];
    return [top[0] * a + base[0] * (1 - a), top[1] * a + base[1] * (1 - a), top[2] * a + base[2] * (1 - a)];
  }

  function gradientAverage(bgImage) {
    if (!bgImage || bgImage === 'none' || bgImage.indexOf('gradient') === -1) { return null; }
    var matches = bgImage.match(/rgba?\(\d+,\s*\d+,\s*\d+(?:,\s*[\d.]+)?\)/g) || [];
    if (!matches.length) { return null; }
    var sum = [0, 0, 0, 0];
    for (var i = 0; i < matches.length; i++) {
      var c = parseRgba(matches[i]);
      if (!c) { continue; }
      sum[0] += c[0] * c[3]; sum[1] += c[1] * c[3]; sum[2] += c[2] * c[3]; sum[3] += c[3];
    }
    if (!sum[3]) { return null; }
    return [sum[0] / sum[3], sum[1] / sum[3], sum[2] / sum[3], 1];
  }

  function clockBackground(el) {
    var layers = [];
    var cs = getComputedStyle(el);
    var own = parseRgba(cs.backgroundColor);
    if (!own || own[3] <= 0.05) { own = gradientAverage(cs.backgroundImage); }
    if (own && own[3] > 0.05) {
      layers.push(own);
    } else {
      // Transparent wrapper: the visible chip may be a child filling the clock.
      var rect = el.getBoundingClientRect();
      var area = rect.width * rect.height;
      var best = null, bestArea = 0;
      var kids = el.querySelectorAll('*');
      for (var i = 0; i < kids.length; i++) {
        var kcs = getComputedStyle(kids[i]);
        var kbg = parseRgba(kcs.backgroundColor);
        if (!kbg || kbg[3] <= 0.05) { kbg = gradientAverage(kcs.backgroundImage); }
        if (!kbg || kbg[3] <= 0.05) { continue; }
        var kr = kids[i].getBoundingClientRect();
        var ka = kr.width * kr.height;
        if (area && ka < area * 0.3) { continue; }
        if (ka > bestArea) { bestArea = ka; best = kbg; }
      }
      if (best) { layers.push(best); }
    }
    var node = el.parentElement, guard = 0;
    while (node && guard++ < 80) {
      var pcs = getComputedStyle(node);
      var pbg = parseRgba(pcs.backgroundColor);
      if (!pbg || pbg[3] <= 0.05) { pbg = gradientAverage(pcs.backgroundImage); }
      if (pbg && pbg[3] > 0.05) {
        layers.push(pbg);
        if (pbg[3] >= 0.999) { break; }
      }
      node = node.parentElement;
    }
    var base = [9, 8, 23];
    var last = layers[layers.length - 1];
    if (last && last[3] >= 0.999) {
      base = [last[0], last[1], last[2]];
      layers.pop();
    } else if (last) {
      base = blendRgba(last, base);
      layers.pop();
    }
    for (var k = layers.length - 1; k >= 0; k--) {
      base = blendRgba(layers[k], base);
    }
    return base;
  }

  function fixClockContrast() {
    var nodes = document.querySelectorAll("[class*='clock'], [class*='time-monospace']");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.closest('[class*="eval"]')) { continue; }
      var bg = clockBackground(el);
      var brightness = (bg[0] * 299 + bg[1] * 587 + bg[2] * 114) / 1000;
      var color = brightness >= 140 ? '#000000' : '#ffffff';
      el.style.setProperty('color', color, 'important');
      var kids = el.querySelectorAll('*');
      for (var k = 0; k < kids.length; k++) {
        if (kids[k].tagName === 'STYLE' || kids[k].tagName === 'SCRIPT') { continue; }
        kids[k].style.setProperty('color', color, 'important');
      }
    }
  }

  function hideUpsells() {
    var nodes = document.querySelectorAll('a, button');
    for (var i = 0; i < nodes.length; i++) {
      var text = (nodes[i].textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (text === 'remove ads' || text === 'go ad-free' || text === 'upgrade' ||
          text === 'premium' || text === 'go premium' ||
          /\/premium/.test(nodes[i].getAttribute('href') || '')) { nodes[i].style.display = 'none'; }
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
        '<span style="font-size:20px;background:linear-gradient(120deg,#d4a9ff,#9c5aff 55%,#6886ff);-webkit-background-clip:text;background-clip:text;color:transparent;">\u265e</span></span>' +
      '<span style="font:700 15px/1 Segoe UI,system-ui,sans-serif;color:#f7f4ff;">Bort<span style="background:linear-gradient(120deg,#d4a9ff,#9c5aff 55%,#6886ff);-webkit-background-clip:text;background-clip:text;color:transparent;">Chess</span></span></span>';
  }

  // ---- Themes ---------------------------------------------------------------
  var settings = { adblock: true, board: '', piece: '', analysis: true };

  function applyBoard(name) {
    var el = document.getElementById('bort-board');
    var otherBoard = document.getElementById('bort-board-theme');
    if (otherBoard) { otherBoard.remove(); }
    if (!name) { if (el) { el.remove(); } return; }
    var url = chrome.runtime.getURL('boards/' + name);
    if (!el) { el = document.createElement('style'); el.id = 'bort-board'; (document.head || document.documentElement).appendChild(el); }
    el.textContent = ':is(wc-chess-board, chess-board, #board, .board){background-image:url("' + url + '") !important;' +
      'background-size:cover !important;background-position:center !important;background-repeat:no-repeat !important;}';
  }

  function applyPiece(name) {
    var el = document.getElementById('bort-pieces');
    // The desktop stack (Test2) uses #bort-piece-theme: clearing only our own
    // style left its pieces on screen, so Default appeared to do nothing.
    var otherPiece = document.getElementById('bort-piece-theme');
    if (otherPiece) { otherPiece.remove(); }
    if (!name) { if (el) { el.remove(); } return; }
    var codes = ['wp', 'wn', 'wb', 'wr', 'wq', 'wk', 'bp', 'bn', 'bb', 'br', 'bq', 'bk'];
    if (!el) { el = document.createElement('style'); el.id = 'bort-pieces'; (document.head || document.documentElement).appendChild(el); }
    var urlFor = function (code) { return chrome.runtime.getURL('pieces/' + name + '/' + code + '.webp'); };
    var varRules = codes.map(function (code) {
      return ':root, body { --theme-piece-set-' + code + ': url("' + urlFor(code) + '") !important; }';
    }).join('\n');
    // Per-set calibration (assets.js): scale the artwork to chess.com's
    // default visual size; 3D sets use a tall ::after layer so the art can
    // overhang its square / peek over the board edge (see chesscom_pc.py).
    var metrics = (window.BORT_PIECE_METRICS && window.BORT_PIECE_METRICS[name]) || null;
    var is3d = !!(metrics && metrics.is3d) || name.indexOf('3d_') === 0;
    if (is3d) {
      var bottoms = (metrics && metrics.bottom) || {};
      var rules = [
        'wc-chess-board, chess-board, #board, .board { overflow: visible !important; }',
        '.piece { overflow: visible !important; }'
      ].concat(codes.map(function (code) {
        var bot = bottoms[code] != null ? bottoms[code] : 10;
        return '.piece.' + code + ' { background-image: none !important; }\n' +
          '.piece.' + code + '::after { content: "" !important; display: block; position: absolute; left: 0; bottom: ' + bot + '%; width: 100%; height: 150%; background-image: url("' + urlFor(code) + '") !important; background-size: contain !important; background-position: center bottom !important; background-repeat: no-repeat !important; pointer-events: none !important; }\n' +
          '.promotion-piece.' + code + ' { background-image: url("' + urlFor(code) + '") !important; background-size: contain !important; background-position: center !important; background-repeat: no-repeat !important; }';
      }));
      el.textContent = varRules + '\n' + rules.join('\n');
    } else {
      var fit = metrics
        ? 'background-size: ' + Math.round((metrics.scale || 1) * 100) + '% auto !important; background-position: center !important;'
        : 'background-size: contain !important; background-position: center !important;';
      el.textContent = varRules + '\n' + codes.map(function (code) {
        return '.piece.' + code + ', .promotion-piece.' + code + ' { background-image: url("' + urlFor(code) + '") !important;' +
          ' ' + fit + ' background-repeat: no-repeat !important; }';
      }).join('\n');
    }
  }

  function applyAll() {
    applyBoard(settings.board);
    applyPiece(settings.piece);
  }

  // document_start: paint surfaces/ads right away; stored themes follow as
  // soon as storage resolves (no grey flash while chess.com boots).
  inject('bort-surfaces', SURFACE_CSS);
  inject('bort-users', USER_CSS);
  inject('bort-ads', AD_CSS);

  // Keep the loading overlay up until the page finishes loading so chess.com's
  // grey shell never flashes; the interval below no longer tears it down early.
  if (document.readyState === 'complete') {
    removeBortLoading();
  } else {
    window.addEventListener('load', removeBortLoading);
    setTimeout(removeBortLoading, 12000);
  }

  chrome.storage.sync.get(settings).then(function (stored) {
    settings = Object.assign(settings, stored || {});
    if (settings.adblock) { inject('bort-ads', AD_CSS); } else { var earlyAds = document.getElementById('bort-ads'); if (earlyAds) { earlyAds.remove(); } }
    inject('bort-surfaces', SURFACE_CSS);
    inject('bort-users', USER_CSS);
    fixClockContrast();
    applyAll();
    brand();
    hideUpsells();
  });
  chrome.storage.onChanged.addListener(function (changes) {
    if (changes.board) { settings.board = changes.board.newValue || ''; applyBoard(settings.board); }
    if (changes.piece) { settings.piece = changes.piece.newValue || ''; applyPiece(settings.piece); }
    if (changes.adblock) {
      settings.adblock = !!changes.adblock.newValue;
      if (settings.adblock) {
        inject('bort-ads', AD_CSS);
      } else {
        var adStyle = document.getElementById('bort-ads');
        if (adStyle) { adStyle.remove(); }
      }
    }
    if (changes.analysis !== undefined) { settings.analysis = !!changes.analysis.newValue; }
  });

  setInterval(function () {
    if (settings.adblock) { inject('bort-ads', AD_CSS); hideUpsells(); }
    inject('bort-surfaces', SURFACE_CSS);
    inject('bort-users', USER_CSS);
    remapThemeVariables();
    paintNeutralSurfaces();
    fixContrast();
    fixClockContrast();
    brand();
    if (!document.getElementById('bort-board') && settings.board) { applyBoard(settings.board); }
    if (!document.getElementById('bort-pieces') && settings.piece) { applyPiece(settings.piece); }
  }, 3000);
  // Clock/turn highlights change between ticks: keep timer text readable 24/7.
  setInterval(fixClockContrast, 300);

  // ---- Analyze game -> local WintrChess (Bort build) ------------------------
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

  function pgnFromAnalysisHtml(html) {
    html = String(html || '');
    // /analysis/game/<type>/<id> embeds the game context as JS:
    //   pgn: '\u005BEvent...'
    var m = /(?:^|[\s,{])pgn\s*:\s*'((?:[^'\\]|\\.)*)'/.exec(html);
    if (!m) { m = /(?:^|[\s,{])pgn\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(html); }
    if (!m) { return ''; }
    var decoded = m[1].replace(/\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|[rnbtfv0'"\\\/])/g, function (all, code) {
      var c = code.charAt(0);
      if (c === 'u' || c === 'x') { return String.fromCharCode(parseInt(code.slice(1), 16)); }
      if (c === 'n') { return '\n'; }
      if (c === 'r') { return '\r'; }
      if (c === 't') { return '\t'; }
      if (c === 'b') { return '\b'; }
      if (c === 'f') { return '\f'; }
      if (c === 'v') { return '\v'; }
      if (c === '0') { return '\0'; }
      return c;
    });
    return looksLikePgn(decoded) ? decoded.trim() : '';
  }

  function reviewGameTarget(el) {
    var link = el && el.closest ? el.closest('[href]') : null;
    if (!link) { return null; }
    var href = link.getAttribute('href') || '';
    var m = /\/analysis\/game\/(daily|live|master|pgn|computer|coach)\/([^/?#]+)/.exec(href);
    if (!m) { return null; }
    var abs = href;
    try { abs = new URL(href, location.href).href; } catch (e) {
      if (!/^https?:/i.test(abs)) { abs = location.origin + (href.charAt(0) === '/' ? '' : '/') + href; }
    }
    return { href: abs, type: m[1], id: m[2] };
  }

  function fetchReviewPgn(target, callback) {
    var done = false;
    var timer = 0;
    function finish(pgn) {
      if (done) { return; }
      done = true;
      clearTimeout(timer);
      callback(String(pgn || '').trim());
    }
    timer = setTimeout(function () { finish(''); }, 9000);
    if (!target || !window.fetch) { finish(''); return; }
    try {
      fetch(target.href, { credentials: 'same-origin' }).then(function (res) {
        if (!res.ok) { throw new Error('status ' + res.status); }
        return res.text();
      }).then(function (html) {
        finish(pgnFromAnalysisHtml(html));
      }).catch(function () { finish(''); });
    } catch (e) { finish(''); }
  }

  function fallbackCopy(text) {
    try {
      var area = document.createElement('textarea');
      area.value = text;
      area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      (document.body || document.documentElement).appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    } catch (e) {}
  }

  function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(function () { fallbackCopy(text); });
        return;
      }
    } catch (e) {}
    fallbackCopy(text);
  }

  // Per-set piece scales (same calibration the desktop app uses).
  var PIECE_SCALES = {"8_bit": 1.1, "8qetl": 0.92, "alien": 1.69, "alpha": 1.04, "american_football": 1.68, "amogus_1": 1.01, "amogus_2": 1.02, "back_to_school": 1.73, "band_class": 1.68, "baseball": 1.66, "bases": 1.01, "basketball": 1.73, "bbq": 1.7, "book": 0.96, "bubblegum": 1.04, "ca09k": 0.99, "carbolite": 1.22, "cases": 1.08, "celtic": 0.9, "chess_pieces": 1.69, "chessboart": 1.06, "chessvision": 1.28, "chicago": 1.12, "chips": 0.94, "christmas": 0.89, "circus": 1.7, "clash_chess": 1.83, "classic": 1.03, "club": 1.01, "cryptids": 1.66, "cs_cosmos": 0.93, "cs_deep_sea": 0.94, "cs_dinos": 0.91, "cs_dojo": 0.96, "cs_doodle": 0.95, "cs_duckies": 0.97, "cs_garden_bugs": 0.95, "cs_goofball": 0.93, "cs_high_seas": 0.96, "cs_invaders": 0.98, "cs_midnight_gothic": 1.03, "cs_monster_mash": 1.01, "cs_neon_grid": 0.9, "cs_pixel": 0.92, "cs_polar": 1.02, "cs_robots": 0.94, "cs_snack_attack": 1.02, "cs_spellbound": 0.95, "cs_spooky": 0.96, "cs_sweet_tooth": 1.06, "cs_thin_line": 1.04, "cs_valhalla": 0.97, "cs_wild_west": 0.94, "cs_woodland": 0.92, "dash": 1.01, "dating_bachelor": 1.7, "dinosaurs": 1.7, "doge": 1.13, "earth_day": 1.7, "echiquier": 1.06, "enter_the_dojo": 1.7, "esports_world_cup": 1.71, "eyes": 0.93, "falcon": 2.5, "fantasy": 0.93, "fantasy_alt": 0.95, "fly_or_dream": 0.89, "freak": 0.91, "game_room": 1.02, "geometric": 1.04, "gothic": 1.02, "graffiti": 1.05, "grand_chess_auto": 1.71, "halloween": 1.71, "hartwig": 1.15, "heist": 1.7, "hl_anime": 0.91, "hl_apollo": 0.88, "hl_artemis": 0.92, "hl_attack": 0.98, "hl_clash": 0.96, "hl_cyborg": 1.02, "hl_hades": 0.94, "hl_halloween": 0.98, "hl_hera": 0.89, "hl_juno": 1.06, "hl_jupiter": 0.97, "hl_mars": 1.09, "hl_minerva": 0.82, "hl_stone": 0.84, "hl_venus": 1.11, "holiday": 1.71, "holidays": 1.71, "icy_sea": 1.01, "iowa": 1.16, "julius": 0.97, "kaneo": 1.05, "kaneo_midnight": 1.05, "kpop": 1.71, "libra": 1.1, "lichess_alpha": 1.02, "lichess_anarcandy": 0.96, "lichess_california": 1.04, "lichess_cardinal": 1.04, "lichess_cburnett": 1.07, "lichess_celtic": 0.93, "lichess_chess7": 0.94, "lichess_chessnut": 1.06, "lichess_companion": 1.01, "lichess_cooke": 1.04, "lichess_dubrovny": 1.06, "lichess_fantasy": 0.96, "lichess_firi": 1.04, "lichess_fresca": 1.1, "lichess_gioco": 1.08, "lichess_governor": 1.03, "lichess_horsey": 1.02, "lichess_icpieces": 1.15, "lichess_kiwen_suwi": 1.03, "lichess_leipzig": 0.95, "lichess_letter": 1.47, "lichess_maestro": 0.98, "lichess_merida": 0.97, "lichess_minimal_warmth": 1.02, "lichess_monarchy": 0.82, "lichess_mpchess": 1.11, "lichess_papercut": 0.98, "lichess_pirouetti": 0.96, "lichess_pixel": 0.96, "lichess_reillycraig": 0.92, "lichess_rhosgfx": 0.99, "lichess_shahi_ivory_brown": 1.01, "lichess_shapes": 1.01, "lichess_spatial": 0.97, "lichess_staunty": 1.05, "lichess_tatiana": 1.05, "lichess_totoy": 1.1, "lichess_xkcd": 1.1, "light": 1.05, "linear": 1.02, "livius": 1.04, "lneo_bitty": 1.02, "lneo_bop": 0.91, "lneo_loop": 0.94, "lneo_mellow": 1.03, "lneo_mochi": 0.92, "lneo_pebble": 1.03, "lneo_poppy": 1.06, "luca": 0.99, "luca_wood": 1.68, "lucas_alfonsox": 1.06, "lucas_book_classic": 0.84, "lucas_book_diagram": 0.86, "lucas_book_strategie": 0.86, "lucas_cartoon": 0.96, "lucas_etruscan": 1.06, "lucas_kilfiger": 0.98, "lucas_montreal": 0.93, "lucas_qwertyxp": 0.98, "marble": 0.96, "martins_family": 1.7, "meridian": 0.97, "metal": 1.01, "metaltops": 1.04, "modern": 1.08, "moldenke": 1.01, "nature": 1.04, "neo": 1.78, "neo_angle": 1.57, "neo_new": 1.71, "neo_wood": 1.03, "neon": 0.9, "new_years": 1.7, "newspaper": 0.93, "noun_alfarishy": 1.04, "noun_bogart": 1.07, "noun_icon54": 1.08, "noun_kinard": 1.12, "noun_saakyan": 1.02, "noun_vecon": 1.04, "nyc": 0.94, "ocean": 1.01, "odyssey": 1.68, "oslo": 1.29, "penguin": 0.92, "pirate": 1.7, "pokemon": 2.11, "pony": 0.84, "prmi": 0.93, "pumpkins": 1.13, "qootee": 1.01, "roman_empire": 1.72, "royale": 0.91, "runescape": 1.66, "sahne": 1.04, "sea": 1.78, "sketch": 0.97, "skulls": 0.97, "sky": 0.96, "space": 1.02, "spatial": 1.02, "summer": 1.72, "symmetric": 0.97, "the_woods": 1.72, "tigers": 0.96, "tournament": 1.01, "ultra": 1.01, "wb_brilliants": 0.99, "wb_calendar": 1.04, "wb_halloween": 1.15, "wb_knights_dragons": 1.02, "wehrmacht_soviet": 2.5, "winter_athletes": 1.71, "wood": 1.01};

  function b64urlEncode(text) {
    var bytes = new TextEncoder().encode(text);
    var bin = '';
    for (var i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function currentUsername() {
    var sels = [
      'a.profile-avatar[href^="/member/"]',
      'a.cc-user-username-component[href^="/member/"]',
      'a[class*="avatar"][href^="/member/"]'
    ];
    for (var i = 0; i < sels.length; i++) {
      var el = document.querySelector(sels[i]);
      if (!el) continue;
      var m = /\/member\/([^/?#]+)/.exec(el.getAttribute('href') || '');
      if (m) { try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; } }
    }
    // Fallback: extract username from the current page URL (/member/<name>/...)
    var um = /\/member\/([^/?#]+)/.exec(window.location.pathname || '');
    if (um) { try { return decodeURIComponent(um[1]); } catch (e) { return um[1]; } }
    return '';
  }

  // Flip the local review board so the logged-in user's pieces start at
  // the bottom when the user plays Black in this game.
  function orientationFor(pgn) {
    var user = currentUsername().toLowerCase();
    if (!user) return 'white';
    var black = /\[Black\s+"([^"]*)"\]/.exec(String(pgn || ''));
    if (black && black[1].trim().toLowerCase() === user) return 'black';
    return 'white';
  }

  function startAnalysis(pgn) {
    pgn = String(pgn || '').trim();
    if (!pgn) { return false; }
    if (!settings.analysis) { return false; }
    copyText(pgn);
    var flip = orientationFor(pgn);
    chrome.storage.sync.get({ board: '', piece: '' }).then(function (stored) {
      showAnalysisOverlay(pgn, flip, stored.board || '', stored.piece || '');
    }, function () { showAnalysisOverlay(pgn, flip, '', ''); });
    return true;
  }

  var bypassClick = false;
  document.addEventListener('click', function (event) {
    if (bypassClick) { return; }
    var el = event.target && event.target.closest ? event.target.closest('a, button, [role="button"]') : null;
    if (!el) { return; }
    var text = (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
    var review = reviewGameTarget(el);
    var isReview = !!review || /analy[sz]e game|game review|review game/.test(text) ||
      /^(review|start review|review now)$/.test(text);
    if (!isReview) { return; }
    event.preventDefault();
    event.stopPropagation();
    function launch(pgn) {
      if (startAnalysis(pgn)) { return; }
      if (review) { window.location.href = review.href; return; }
      // No PGN available: let chess.com handle its button as before.
      try { bypassClick = true; el.click(); } finally { bypassClick = false; }
    }
    if (review) {
      // Archive/history Review links: fetch the target analysis page, which
      // carries the game's PGN, then copy it and open the local review there.
      fetchReviewPgn(review, launch);
      return;
    }
    extractPgn(function (pgn) {
      if (pgn) { launch(pgn); }
    });
  }, true);

  // ---- Bort settings button + panel (mirrors the desktop client) -----------
  function buildBortPanel() {
    if (document.getElementById('bort-client-root')) { return; }
    var host = document.createElement('div');
    host.id = 'bort-client-root';
    host.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:2147483647;';
    var shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML =
      '<style>' +
      '*{box-sizing:border-box}' +
      '#fab{width:46px;height:46px;border-radius:12px;border:1px solid rgba(159,119,255,.35);cursor:pointer;' +
        'background:linear-gradient(120deg,#873ee0,#5849d9);color:#fff;font-size:24px;line-height:1;' +
        'box-shadow:0 6px 22px rgba(111,57,216,.45);font-family:"Segoe UI Symbol","Segoe UI",sans-serif}' +
      '#panel{position:absolute;right:0;bottom:56px;width:375px;min-width:260px;max-width:600px;max-height:calc(100vh - 140px);overflow:auto;' +
        'background:linear-gradient(145deg,rgba(27,23,55,.98),rgba(16,15,36,.99));color:#f7f4ff;' +
        'border:1px solid rgba(159,119,255,.19);border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.6);padding:17px;' +
        'font:15px "Segoe UI",system-ui,sans-serif;resize:horizontal}' +
      '.panel-resize{position:absolute;left:-7px;top:0;bottom:0;width:14px;cursor:ew-resize;z-index:1;' +
        'background:rgba(159,119,255,.15);border-left:1px solid rgba(159,119,255,.35)}' +
      '.panel-resize:hover{background:rgba(170,126,255,.35)}' +
      '.board-preview{width:120px;aspect-ratio:1;background-size:cover;background-position:center;background-repeat:no-repeat}' +
      '.tile .board-preview{width:100%;height:100%}' +
      '[hidden]{display:none!important}' +
      '.head{display:flex;align-items:center;gap:10px;padding-bottom:10px;border-bottom:1px solid rgba(159,119,255,.19)}' +
      '.logo{width:34px;height:34px;border-radius:9px;display:grid;place-items:center;font-size:20px;flex:none;' +
        'background:radial-gradient(ellipse at 50% 0%,#211044,#100d25 75%);border:1px solid rgba(159,119,255,.35)}' +
      '.logo span{background:linear-gradient(120deg,#d4a9ff,#9c5aff 55%,#6886ff);-webkit-background-clip:text;background-clip:text;color:transparent}' +
      '.t1{font-weight:700;font-size:16px}.t2{font-size:13px;color:#9b96b3}' +
      '#close{margin-left:auto;background:none;border:0;color:#9b96b3;font-size:20px;cursor:pointer}' +
      '.section{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#b58aff;margin:16px 0 4px;font-weight:700}' +
      '.row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 0}' +
      '.switch{appearance:none;width:38px;height:21px;border-radius:99px;background:#2a2446;position:relative;cursor:pointer;border:0;flex:none}' +
      '.switch::after{content:"";position:absolute;top:2px;left:2px;width:17px;height:17px;border-radius:50%;background:#fff;transition:left .15s}' +
      '.switch:checked{background:linear-gradient(100deg,#8b5cf6,#6366f1)}.switch:checked::after{left:19px}' +
      '.grid{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-height:210px;overflow:auto;padding:4px 0}' +
      '.tile{padding:0;border:2px solid transparent;border-radius:8px;background:#0b1121;color:#9b96b3;cursor:pointer;overflow:hidden;aspect-ratio:1;' +
        'display:grid;place-items:center;font-size:17px}' +
      '.tile img{width:100%;height:100%;object-fit:cover;display:block}' +
      '.tile.selected{border-color:#a78bfa;box-shadow:0 0 10px rgba(167,139,250,.55)}' +
      '.tile{position:relative}' +
      '.tile .fav{position:absolute;top:2px;right:2px;width:19px;height:19px;border-radius:6px;display:grid;place-items:center;' +
        'font-size:12px;line-height:1;color:#6d668a;background:rgba(9,8,23,.6);cursor:pointer;user-select:none}' +
      '.tile .fav:hover{color:#e6d9ff}' +
      '.tile .fav.on{color:#ffcf4d}' +
      '.searchbar{width:100%;background:#0b1121;color:#f7f4ff;border:1px solid rgba(159,119,255,.19);border-radius:8px;' +
        'padding:7px 9px;font-family:inherit;font-size:12px;margin:2px 0 4px;outline:0}' +
      '.searchbar:focus{border-color:rgba(170,126,255,.55)}' +
      '.searchbar::placeholder{color:#6d668a}' +
      '::-webkit-scrollbar{width:10px;height:10px}' +
      '::-webkit-scrollbar-track{background:#100d25}' +
      '::-webkit-scrollbar-thumb{background:#3a2b5e;border-radius:6px;border:2px solid #100d25}' +
      '::-webkit-scrollbar-thumb:hover{background:#a78bfa}' +
      '.foot{font-size:10px;color:#77718e;margin-top:10px;border-top:1px solid rgba(159,119,255,.19);padding-top:8px}' +
      '</style>' +
      '<button id="fab" title="Bort Chess settings">\u265e</button>' +
      '<div id="panel" hidden>' +
        '<div class="panel-resize" id="panel-resize"></div>' +
        '<div class="head"><div class="logo"><span>\u265e</span></div>' +
          '<div><div class="t1">Bort Chess</div><div class="t2">Client settings</div></div>' +
          '<button id="close">\u00d7</button></div>' +
        '<div class="section">Experience</div>' +
        '<label class="row">Ad blocking <input type="checkbox" class="switch" id="set-adblock"></label>' +
        '<div class="section">Board</div>' +
        '<input class="searchbar" id="board-search" type="text" placeholder="Search boards..." autocomplete="off">' +
        '<div class="grid" id="board-grid"></div>' +
        '<div class="section">Pieces</div>' +
        '<input class="searchbar" id="piece-search" type="text" placeholder="Search piece sets..." autocomplete="off">' +
        '<div class="grid" id="piece-grid"></div>' +
        '<div class="section">Layout</div>' +
        '<label class="row">Hide sidebar <input type="checkbox" class="switch" id="set-hide-sidebar"></label>' +
        '<label class="row">Coordinates <input type="checkbox" class="switch" id="set-coordinates"></label>' +
        '<div class="section">Custom CSS</div>' +
        '<textarea id="set-custom-css" placeholder=".selector { color: red; }" style="width:100%;height:52px;background:#0b1121;' +
          'color:#f7f4ff;border:1px solid rgba(159,119,255,.19);border-radius:8px;padding:6px;' +
          'font:11px Consolas,monospace;resize:vertical"></textarea>' +
        '<div class="section">Analysis</div>' +
        '<label class="row">Enable analysis <input type="checkbox" class="switch" id="set-analysis-enabled"></label>' +
        '<button id="set-open-analysis" style="width:100%;margin-top:6px;padding:9px;border:0;border-radius:9px;cursor:pointer;' +
          'background:linear-gradient(120deg,#873ee0,#5849d9);color:#fff;font:600 13px/1 sans-serif;">Open Bort Analysis</button>' +
        '<div class="foot">Bort Chess - browser extension</div>' +
      '</div>';
    document.documentElement.appendChild(host);

    var panel = shadow.getElementById('panel');
    shadow.getElementById('fab').addEventListener('click', function () { panel.hidden = !panel.hidden; });
    shadow.getElementById('close').addEventListener('click', function () { panel.hidden = true; });

    // ---- Resizable settings panel -----------------------------------------
    var panelResize = shadow.getElementById('panel-resize');
    var panelWidth = 375;
    var resizing = false;
    if (panelResize) {
      panelResize.addEventListener('mousedown', function (e) {
        resizing = true;
        var startX = e.clientX;
        var startWidth = panel.offsetWidth;
        var move = function (ev) {
          if (!resizing) { return; }
          var w = startWidth + (startX - ev.clientX);
          w = Math.max(260, Math.min(600, w));
          panel.style.width = w + 'px';
          panelWidth = w;
        };
        var up = function () { resizing = false; window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
        window.addEventListener('mousemove', move);
        window.addEventListener('mouseup', up);
      });
    }

    var adSwitch = shadow.getElementById('set-adblock');
    var boardFavs = [];
    var pieceFavs = [];

    chrome.storage.sync.get({ adblock: true, board: '', piece: '', boardFavs: [], pieceFavs: [], analysis: true }).then(function (stored) {
      adSwitch.checked = !!stored.adblock;
      boardFavs = Array.isArray(stored.boardFavs) ? stored.boardFavs.slice() : [];
      pieceFavs = Array.isArray(stored.pieceFavs) ? stored.pieceFavs.slice() : [];
      var analysisSwitch = shadow.getElementById('set-analysis-enabled');
      if (analysisSwitch) { analysisSwitch.checked = stored.analysis !== false; }
      rebuildBoardGrid();
      rebuildPieceGrid();
    });
    adSwitch.addEventListener('change', function () { chrome.storage.sync.set({ adblock: adSwitch.checked }); });
    var analysisSwitch = shadow.getElementById('set-analysis-enabled');
    if (analysisSwitch) {
      analysisSwitch.addEventListener('change', function () {
        chrome.storage.sync.set({ analysis: analysisSwitch.checked });
      });
    }
    var openAnalysisBtn = shadow.getElementById('set-open-analysis');
    if (openAnalysisBtn) {
      openAnalysisBtn.addEventListener('click', function () {
        chrome.storage.sync.get({ board: '', piece: '' }).then(function (stored) {
          showAnalysisOverlay('', 'white', stored.board || '', stored.piece || '');
        }, function () { showAnalysisOverlay('', 'white', '', ''); });
      });
    }

    function mark(grid, value) {
      if (!grid) { return; }
      var tiles = grid.querySelectorAll('.tile');
      for (var i = 0; i < tiles.length; i++) {
        tiles[i].classList.toggle('selected', (tiles[i].dataset.value || '') === (value || ''));
      }
    }

    function fillGrid(grid, items, onPick, makeSrc, favKind, favList, searchInput, currentValue, boardPreview) {
      if (!grid) { return; }
      var query = (searchInput && searchInput.value || '').trim().toLowerCase();
      var shown = items.filter(function (item) {
        return !query || item.label.toLowerCase().indexOf(query) !== -1;
      });
      shown.sort(function (a, b) {
        var af = favList.indexOf(a.value) !== -1 ? 0 : 1;
        var bf = favList.indexOf(b.value) !== -1 ? 0 : 1;
        return af - bf;
      });
      grid.innerHTML = '';
      function add(value, label, node) {
        var tile = document.createElement('button');
        tile.className = 'tile';
        tile.dataset.value = value;
        tile.title = label;
        if (node) { tile.appendChild(node); } else { tile.textContent = label; tile.style.fontSize = '9px'; }
        if (favKind) {
          var isFav = favList.indexOf(value) !== -1;
          var star = document.createElement('span');
          star.className = 'fav' + (isFav ? ' on' : '');
          star.textContent = '\u2605';
          star.title = isFav ? 'Remove from favourites' : 'Add to favourites';
          star.addEventListener('click', function (event) {
            event.stopPropagation();
            var index = favList.indexOf(value);
            if (index === -1) { favList.push(value); } else { favList.splice(index, 1); }
            var payload = {};
            payload[favKind === 'board' ? 'boardFavs' : 'pieceFavs'] = favList.slice();
            chrome.storage.sync.set(payload);
            fillGrid(grid, items, onPick, makeSrc, favKind, favList, searchInput, currentValue, boardPreview);
          });
          tile.appendChild(star);
        }
        tile.addEventListener('click', function () { mark(grid, value); onPick(value); });
        grid.appendChild(tile);
      }
      if (!query || 'default'.indexOf(query) !== -1) { add('', 'Default', null); }
      shown.forEach(function (item) {
        var node;
        if (boardPreview) {
          node = document.createElement('div');
          node.className = 'board-preview';
          node.style.backgroundImage = 'url("' + makeSrc(item.value) + '")';
          node.setAttribute('role', 'img');
          node.setAttribute('aria-label', label);
        } else {
          var img = document.createElement('img');
          img.loading = 'lazy';
          img.src = makeSrc(item.value);
          node = img;
        }
        add(item.value, item.label, node);
      });
      mark(grid, currentValue);
    }

    var boardSearch = shadow.getElementById('board-search');
    var pieceSearch = shadow.getElementById('piece-search');
    var currentBoard = '', currentPiece = '';

    function rebuildBoardGrid() {
      fillGrid(shadow.getElementById('board-grid'), window.BORT_BOARDS || [], function (value) {
        currentBoard = value;
        chrome.storage.sync.set({ board: value });
      }, function (value) { return chrome.runtime.getURL('boards/' + value); },
        'board', boardFavs, boardSearch, currentBoard, true);
    }

    function rebuildPieceGrid() {
      fillGrid(shadow.getElementById('piece-grid'), window.BORT_PIECES || [], function (value) {
        currentPiece = value;
        chrome.storage.sync.set({ piece: value });
      }, function (value) { return chrome.runtime.getURL('pieces/' + value + '/wn.webp'); },
        'piece', pieceFavs, pieceSearch, currentPiece);
    }

    if (boardSearch) { boardSearch.addEventListener('input', rebuildBoardGrid); }
    if (pieceSearch) { pieceSearch.addEventListener('input', rebuildPieceGrid); }

    chrome.storage.sync.get({ board: '', piece: '' }).then(function (stored) {
      currentBoard = stored.board || '';
      currentPiece = stored.piece || '';
      rebuildBoardGrid();
      rebuildPieceGrid();
    });

    // Layout + custom CSS, stored alongside the theme choices.
    var layout = { hideSidebar: false, coordinates: true, customCss: '' };
    var sidebarSwitch = shadow.getElementById('set-hide-sidebar');
    var coordinatesSwitch = shadow.getElementById('set-coordinates');
    var customCss = shadow.getElementById('set-custom-css');

    function applyLayout() {
      var css = [];
      if (layout.hideSidebar) { css.push('nav#sidebar-main-menu, .base-sidebar { display: none !important; }'); }
      if (!layout.coordinates) { css.push(':is(wc-chess-board, chess-board, .board) svg.coordinates { display: none !important; }'); }
      if (layout.customCss) { css.push(layout.customCss); }
      var el = document.getElementById('bort-layout');
      if (!el) { el = document.createElement('style'); el.id = 'bort-layout'; (document.head || document.documentElement).appendChild(el); }
      el.textContent = css.join('\n');
    }

    chrome.storage.sync.get({ hideSidebar: false, coordinates: true, customCss: '' }).then(function (stored) {
      layout = stored;
      sidebarSwitch.checked = !!stored.hideSidebar;
      coordinatesSwitch.checked = stored.coordinates !== false;
      customCss.value = stored.customCss || '';
      applyLayout();
    });
    sidebarSwitch.addEventListener('change', function () { layout.hideSidebar = sidebarSwitch.checked; chrome.storage.sync.set({ hideSidebar: layout.hideSidebar }); applyLayout(); });
    coordinatesSwitch.addEventListener('change', function () { layout.coordinates = coordinatesSwitch.checked; chrome.storage.sync.set({ coordinates: layout.coordinates }); applyLayout(); });
    customCss.addEventListener('change', function () { layout.customCss = customCss.value; chrome.storage.sync.set({ customCss: layout.customCss }); applyLayout(); });
  }


  // Local WintrChess embedded over chess.com instead of a new tab: the
  // bundled wintr/ build runs Stockfish 19 locally in the iframe, with the
  // Bort board/piece themes and the board flipped to the user's colour.
  function showAnalysisOverlay(pgn, flip, boardValue, pieceValue) {
    if (document.getElementById('bort-analysis-overlay')) { return; }
    var host = document.createElement('div');
    host.id = 'bort-analysis-overlay';
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:#090817;';
    var frame = document.createElement('iframe');
    var boardKey = String(boardValue || '').replace(/\.webp$/i, '') || 'green';
    var pieceKey = String(pieceValue || '') || 'classic';
    var pieceBottom = (window.BORT_PIECE_BOTTOM && window.BORT_PIECE_BOTTOM[pieceKey]) || null;
    frame.src = chrome.runtime.getURL('wintr/apps/features/analysis.html') +
      '#pgn=' + b64urlEncode(pgn) + '&flip=' + encodeURIComponent(flip || 'white') +
      '&board=' + encodeURIComponent(boardKey) + '&piece=' + encodeURIComponent(pieceKey) +
      '&pscale=' + encodeURIComponent(String(PIECE_SCALES[pieceKey] || 1)) +
      (pieceBottom ? '&pmetrics=' + b64urlEncode(JSON.stringify(pieceBottom)) : '');
    frame.style.cssText = 'width:100%;height:100%;border:0;background:#090817;';
    var reviewOrigin = '';
    try { reviewOrigin = new URL(frame.src).origin; } catch (e) { reviewOrigin = ''; }
    function onMessage(event) {
      if (!host.isConnected || event.origin !== reviewOrigin) { return; }
      if (event.data && event.data.type === 'bort-review-back') { host.remove(); }
    }
    window.addEventListener('message', onMessage);
    var close = document.createElement('button');
    close.textContent = '\u00d7';
    close.title = 'Close analysis';
    close.style.cssText = 'position:absolute;top:12px;right:14px;z-index:2;width:34px;height:34px;' +
      'border-radius:9px;border:1px solid rgba(255,91,123,.4);background:rgba(20,16,40,.9);' +
      'color:#ff9aac;font-size:18px;line-height:1;cursor:pointer;';
    close.addEventListener('click', function () { host.remove(); });
    host.appendChild(frame);
    host.appendChild(close);
    document.documentElement.appendChild(host);
  }

  buildBortPanel();
})();
