(function () {
  var boardSelect = document.getElementById('board');
  var pieceSelect = document.getElementById('pieces');
  var adblock = document.getElementById('adblock');

  function fill(select, items) {
    var def = document.createElement('option');
    def.value = '';
    def.textContent = 'Default (chess.com)';
    select.appendChild(def);
    (items || []).forEach(function (item) {
      var option = document.createElement('option');
      option.value = item.value;
      option.textContent = item.label;
      select.appendChild(option);
    });
  }

  fill(boardSelect, window.BORT_BOARDS);
  fill(pieceSelect, window.BORT_PIECES);

  chrome.storage.sync.get({ adblock: true, board: '', piece: '' }).then(function (stored) {
    adblock.checked = !!stored.adblock;
    boardSelect.value = stored.board || '';
    pieceSelect.value = stored.piece || '';
  });

  adblock.addEventListener('change', function () { chrome.storage.sync.set({ adblock: adblock.checked }); });
  boardSelect.addEventListener('change', function () { chrome.storage.sync.set({ board: boardSelect.value }); });
  pieceSelect.addEventListener('change', function () { chrome.storage.sync.set({ piece: pieceSelect.value }); });

  function b64urlEncode(text) {
    var bytes = new TextEncoder().encode(text);
    var bin = '';
    for (var i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  var webButton = document.getElementById('open-web-analysis');
  if (webButton) {
    webButton.addEventListener('click', function () {
      chrome.storage.sync.get({ board: '', piece: 'neo' }, function (stored) {
        var board = String(stored.board || 'green').replace(/\.webp$/i, '') || 'green';
        var piece = String(stored.piece || 'neo').replace(/\.webp$/i, '') || 'neo';
        var metrics = (window.BORT_PIECE_METRICS || {})[piece] || {};
        var params = [
          'board=' + encodeURIComponent(board),
          'piece=' + encodeURIComponent(piece),
          'pscale=' + encodeURIComponent(String(metrics.scale || 1))
        ];
        if (metrics.bottom) {
          params.push('pmetrics=' + b64urlEncode(JSON.stringify(metrics.bottom)));
        }
        chrome.tabs.create({
          url: 'https://analysis.bortmc.de/analysis#' + params.join('&')
        });
      });
    });
  }
})();

  // The browser cannot update an unpacked extension from git, but we can tell
  // the user when the published release is newer than what is installed.
  var updateButton = document.getElementById('check-update');
  var updateStatus = document.getElementById('update-status');
  if (updateButton) {
    updateButton.addEventListener('click', function () {
      updateStatus.textContent = 'Checking...';
      fetch('https://api.github.com/repos/justedwastaken/BortChess/releases/latest')
        .then(function (response) { return response.json(); })
        .then(function (data) {
          var latest = String(data.tag_name || '').replace(/^v/, '');
          var current = chrome.runtime.getManifest().version;
          if (!latest) { updateStatus.textContent = 'Could not read the latest release.'; return; }
          if (latest === current) { updateStatus.textContent = 'Up to date (v' + current + ').'; return; }
          updateStatus.innerHTML = '';
          var link = document.createElement('a');
          link.href = data.html_url;
          link.target = '_blank';
          link.style.color = '#9f77ff';
          link.textContent = 'v' + latest + ' available - open the release';
          updateStatus.appendChild(link);
        })
        .catch(function () { updateStatus.textContent = 'Update check failed.'; });
    });
  }
