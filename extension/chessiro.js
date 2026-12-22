(function () {
  var deadline = Date.now() + 45000;
  var stable = 0;
  function step() {
    if (Date.now() > deadline) { chrome.storage.local.remove('pendingPgn'); return; }
    if (location.pathname.indexOf('/review') !== -1) { return; }
    chrome.storage.local.get(['pendingPgn']).then(function (data) {
      var pgn = (data && data.pendingPgn) || '';
      if (!pgn) { setTimeout(step, 800); return; }
      var area = document.querySelector('textarea');
      if (!area) { setTimeout(step, 800); return; }
      if (area.value.trim() !== pgn.trim()) {
        var setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
        setter.call(area, pgn);
        area.dispatchEvent(new Event('input', { bubbles: true }));
        area.dispatchEvent(new Event('change', { bubbles: true }));
      }
      stable++;
      if (stable === 3) {
        var buttons = document.querySelectorAll('button');
        for (var i = 0; i < buttons.length; i++) {
          if (/analy/i.test(buttons[i].textContent || '') && !buttons[i].disabled) { buttons[i].click(); break; }
        }
        chrome.storage.local.remove('pendingPgn');
      }
      setTimeout(step, 800);
    });
  }
  step();
})();
