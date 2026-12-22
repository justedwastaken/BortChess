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
})();
