/* DS-D2-024 B：商品列表的搜尋與分類切換
   只操作 DOM 顯示狀態；不新增購物車、不做站內結帳、不送任何網路請求。 */
(function () {
  var grid = document.getElementById('pc-grid');
  var input = document.getElementById('pc-search');
  var clearBtn = document.getElementById('pc-clear');
  var filters = Array.prototype.slice.call(document.querySelectorAll('.pc-filter'));
  var countEl = document.getElementById('pc-count');
  var emptyEl = document.getElementById('pc-empty');
  if (!grid) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll('.pc-card'));
  var activeCat = 'all';

  function normalize(s) { return (s || '').toString().trim().toLowerCase(); }

  function apply() {
    var q = normalize(input.value);
    var shown = 0;

    cards.forEach(function (card) {
      var cat = card.getAttribute('data-category');
      var hay = normalize(card.getAttribute('data-name'));
      var matchCat = activeCat === 'all' || cat === activeCat;
      var matchQ = !q || hay.indexOf(q) !== -1;
      var on = matchCat && matchQ;
      card.hidden = !on;
      if (on) shown++;
    });

    countEl.textContent = '共 ' + shown + ' 項';
    emptyEl.classList.toggle('is-on', shown === 0);
    clearBtn.classList.toggle('is-on', q.length > 0);
  }

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeCat = btn.getAttribute('data-filter');
      filters.forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      apply();
    });
  });

  input.addEventListener('input', apply);

  clearBtn.addEventListener('click', function () {
    input.value = '';
    input.focus();
    apply();
  });

  document.getElementById('pc-empty-reset').addEventListener('click', function () {
    input.value = '';
    activeCat = 'all';
    filters.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-filter') === 'all' ? 'true' : 'false');
    });
    apply();
    input.focus();
  });

  apply();
})();
