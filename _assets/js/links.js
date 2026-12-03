/* DS-D2-025/026 LINK-R01：統一路由解析
   問題：links.json 內固定寫死 ../../，一旦頁面位於不同目錄深度就會指錯。
   方案：設定檔只存「站台根目錄相對路徑」，由本檔依頁面宣告的 base 前綴解析。 */
(function () {
  function siteBase() {
    var m = document.querySelector('meta[name="acs-base"]');
    var b = m ? (m.getAttribute('content') || '') : '';
    if (b && !/\/$/.test(b)) b += '/';
    return b;
  }

  function isAbsolute(p) {
    return /^(https?:|mailto:|tel:|#)/i.test(p || '');
  }

  /** 把站台根相對路徑解析成目前頁面可用的相對路徑 */
  function resolve(p) {
    if (!p) return null;
    if (isAbsolute(p)) return p;
    return siteBase() + String(p).replace(/^\/+/, '');
  }

  function linksUrl() {
    var m = document.querySelector('meta[name="acs-links"]');
    return m ? m.getAttribute('content') : null;
  }

  var cache = null;

  function load() {
    if (cache) return Promise.resolve(cache);
    var url = linksUrl();
    if (!url || typeof fetch !== 'function') return Promise.resolve(null);
    return fetch(url, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { cache = j; return j; })
      .catch(function () { return null; });
  }

  function entry(data, key) {
    if (!data) return null;
    var parts = key.split('.');
    var cur = data;
    for (var i = 0; i < parts.length; i++) {
      if (!cur) return null;
      cur = cur[parts[i]];
    }
    return cur && typeof cur === 'object' ? cur : null;
  }

  /**
   * 依 data-link 套用連結與狀態：
   *   approved / internal → 正常連結
   *   pending-approval / pending-company / needs-url-state → 移除 href、加 aria-disabled
   * 未核准的外部入口不會被渲染成可用入口。
   */
  function apply(root) {
    return load().then(function (data) {
      if (!data) return { applied: 0, disabled: 0 };
      var applied = 0, disabled = 0;
      Array.prototype.forEach.call(
        (root || document).querySelectorAll('[data-link]'), function (el) {
          var key = el.getAttribute('data-link');
          var e = entry(data, key);
          if (!e || !e.url) {
            el.removeAttribute('href');
            el.setAttribute('aria-disabled', 'true');
            el.setAttribute('data-link-status', (e && e.status) || 'unknown');
            disabled++;
            return;
          }
          el.setAttribute('href', resolve(e.url));
          el.setAttribute('data-link-status', e.status);
          if (e.status === 'approved' || e.status === 'internal') {
            applied++;
          } else {
            el.removeAttribute('href');
            el.setAttribute('aria-disabled', 'true');
            disabled++;
          }
        });
      return { applied: applied, disabled: disabled };
    });
  }

  window.AcsLinks = { resolve: resolve, load: load, apply: apply, siteBase: siteBase };
})();
