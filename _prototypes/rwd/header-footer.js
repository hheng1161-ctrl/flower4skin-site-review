/* DS-D2-024 A：手機導覽抽屜行為（v2）
   變更：
   - 開啟時把抽屜以外的內容設為 inert（背景互動隔離，不只是鎖捲動）
   - 放大到桌機斷點自動收合時，焦點移到可見的桌機導覽連結
   - 維持 aria-expanded / 焦點陷阱 / Esc / 遮罩 / 焦點歸還 */
(function () {
  var btn = document.querySelector('.acs-header__menu');
  var drawer = document.getElementById('acs-drawer');
  if (!btn || !drawer) return;

  var panel = drawer.querySelector('.acs-drawer__panel');
  var overlay = drawer.querySelector('.acs-drawer__overlay');
  var lastFocus = null;
  var inerted = [];

  var FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

  function focusables() {
    return Array.prototype.filter.call(
      panel.querySelectorAll(FOCUSABLE),
      function (el) { return el.offsetParent !== null || el === document.activeElement; }
    );
  }

  function setBackgroundInert(on) {
    if (on) {
      inerted = [];
      // DS-D2-030-ADD-01：改以「語意區塊」為範圍（header / main / footer），
      // 避免抽屜被包在外層 wrapper 時，整個 wrapper 被 inert 而連抽屜一起失效。
      var regions = document.querySelectorAll('header, main, footer, .acs-skip');
      Array.prototype.forEach.call(regions, function (el) {
        if (el === drawer || el.contains(drawer) || drawer.contains(el)) return;
        if (!el.hasAttribute('inert')) {
          el.setAttribute('inert', '');
          inerted.push(el);
        }
      });
    } else {
      inerted.forEach(function (el) { el.removeAttribute('inert'); });
      inerted = [];
    }
  }

  function open() {
    if (drawer.classList.contains('is-open')) return;
    lastFocus = (document.activeElement && document.activeElement !== document.body)
      ? document.activeElement : btn;
    drawer.hidden = false;
    void panel.offsetWidth;
    drawer.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    setBackgroundInert(true);
    // DS-D2-030-ADD-01：抽屜以 visibility 過渡顯示，立即 focus 會被忽略；
    // 先同步嘗試，再於下一帧與 200ms 後各補一次（僅在仍開啟時）。
    var f = focusables();
    (f[0] || panel).focus();
    var tryFocus = function () {
      if (!drawer.classList.contains('is-open')) return;
      var list = focusables();
      var target = list[0] || panel;
      if (document.activeElement !== target) target.focus();
    };
    if (window.requestAnimationFrame) requestAnimationFrame(tryFocus);
    setTimeout(tryFocus, 200);
  }

  function close(returnFocus) {
    if (!drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setBackgroundInert(false);
    window.setTimeout(function () {
      if (!drawer.classList.contains('is-open')) drawer.hidden = true;
    }, 220);
    if (returnFocus === false) return;
    if (lastFocus && lastFocus.focus && document.contains(lastFocus) &&
        lastFocus.offsetParent !== null) {
      lastFocus.focus();
    } else {
      btn.focus();
    }
  }

  // 跨過桌機斷點自動收合：焦點要落在「看得見」的元素上（漢堡鈕此時已隱藏）
  function closeForDesktop() {
    if (!drawer.classList.contains('is-open')) return;
    close(false);
    var target = document.querySelector('.acs-header__nav a[aria-current="page"]') ||
                 document.querySelector('.acs-header__nav a') ||
                 document.querySelector('.acs-header__brand');
    if (target && target.offsetParent !== null) target.focus();
  }

  btn.addEventListener('click', function () {
    drawer.classList.contains('is-open') ? close() : open();
  });

  overlay.addEventListener('click', function () { close(); });

  Array.prototype.forEach.call(
    panel.querySelectorAll('[data-acs-close]'),
    function (el) { el.addEventListener('click', function () { close(); }); }
  );

  document.addEventListener('keydown', function (e) {
    if (!drawer.classList.contains('is-open')) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }

    if (e.key === 'Tab') {
      var f = focusables();
      if (!f.length) { e.preventDefault(); return; }
      var first = f[0], last = f[f.length - 1];
      var active = document.activeElement;

      if (e.shiftKey) {
        if (active === first || !panel.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (active === last || !panel.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  });

  var mq = window.matchMedia('(min-width: 1024px)');
  var onChange = function (ev) { if (ev.matches) closeForDesktop(); };
  if (mq.addEventListener) mq.addEventListener('change', onChange);
  else if (mq.addListener) mq.addListener(onChange);

  window.AcsNav = {
    open: open, close: close,
    isOpen: function () { return drawer.classList.contains('is-open'); },
    inertedCount: function () { return inerted.length; },
  };
})();
