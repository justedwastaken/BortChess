(function () {
  // Cosmetic ad blocking for WintrChess. rules.json already blocks the ad
  // network requests (googlesyndication, googletagmanager, fundingchoices...);
  // this hides the empty AdSense slots and any Google consent dialog.
  // Keep in sync with WINTR_AD_CSS in chesscom_pc.py.
  var WINTR_CSS =
    "ins.adsbygoogle,.adsbygoogle,[data-ad-client],[data-ad-slot]," +
    "iframe[id^='google_ads_iframe'],iframe[name^='google_ads_iframe']," +
    "iframe[src*='doubleclick.net'],iframe[src*='googlesyndication.com']," +
    "#google_ads_top_frame,#fc-consent-root,.fc-consent-root," +
    // Site chrome removed from the analysis page: promo banner, nav links,
    // sign-in/support/settings row, slide-out drawer and footer. The
    // WintrChess logo row stays visible.
    ".JMKBb5kL0Iiev9_wV19q," +
    ".C8zmdaFHPzhFyKfFwN3K .wpbIaHUu2DHjkXuqJMJB," +
    ".C8zmdaFHPzhFyKfFwN3K .m01YOQ1soQ0kHMmzEntw," +
    ".C8zmdaFHPzhFyKfFwN3K > .SU6X3X9xWGWTHbT0iwYs:nth-child(2)," +
    "footer.DN93ILK3MrekfPh0mMbl{display:none !important;}";

  function injectCss() {
    if (document.getElementById('bort-analysis-css')) { return; }
    var style = document.createElement('style');
    style.id = 'bort-analysis-css';
    style.textContent = WINTR_CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  var deadline = Date.now() + 45000;
  var stable = 0;
  var clicks = 0;
  var clickedAt = 0;

  function reportUp() {
    var buttons = document.querySelectorAll('button');
    for (var i = 0; i < buttons.length; i++) {
      if ((buttons[i].textContent || '').replace(/\s+/g, ' ').trim() === 'Report') { return true; }
    }
    return /Accuracies|Solving the CAPTCHA|Evaluating/.test(document.body ? (document.body.innerText || '') : '');
  }

  function step() {
    injectCss();
    if (Date.now() > deadline || reportUp()) { chrome.storage.local.remove('pendingPgn'); return; }
    // A fresh profile can show WintrChess's Google consent dialog over the form.
    var consent = document.querySelector('.fc-cta-do-not-consent, .fc-cta-consent');
    if (consent) { consent.click(); }
    chrome.storage.local.get(['pendingPgn']).then(function (data) {
      var pgn = (data && data.pendingPgn) || '';
      if (!pgn) { setTimeout(step, 800); return; }
      var want = pgn.trim();
      var area = document.querySelector('textarea');
      if (!area) { setTimeout(step, 800); return; }
      if (area.value.trim() !== want) {
        var setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
        setter.call(area, pgn);
        area.dispatchEvent(new Event('input', { bubbles: true }));
        area.dispatchEvent(new Event('change', { bubbles: true }));
        stable = 0;
      }
      if (area.value.trim() !== want) { setTimeout(step, 800); return; }
      if (clickedAt && Date.now() - clickedAt > 5000) { clickedAt = 0; }
      stable++;
      if (stable >= 3 && !clickedAt && clicks < 3) {
        var buttons = document.querySelectorAll('button');
        for (var i = 0; i < buttons.length; i++) {
          var label = (buttons[i].textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
          if ((label === 'analyse' || label === 'analyze') && !buttons[i].disabled) {
            buttons[i].click();
            clickedAt = Date.now();
            clicks++;
            stable = 0;
            break;
          }
        }
      }
      setTimeout(step, 800);
    });
  }
  step();
})();
