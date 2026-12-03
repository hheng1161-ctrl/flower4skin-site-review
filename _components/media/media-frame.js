/* ACS 圖片容器行為 v0.2
   四態：empty / loading / loaded / error
   10) 避免重複備援載入與錯誤循環：每個節點僅重試一次 */
(function (global) {
  'use strict';
  var STATES = ['empty', 'loading', 'loaded', 'error'];

  function mount(fig) {
    if (fig.__acs) return fig.__acs;
    var img = fig.querySelector('img');
    if (!img) return null;

    var retried = false;
    var api = {};

    function set(s) {
      if (STATES.indexOf(s) < 0) return;
      fig.setAttribute('data-state', s);
    }
    function clearMissing() { img.classList.remove('is-missing'); }

    api.onLoad = function () {
      clearMissing();          // 4) 成功載入時清除 .is-missing
      set('loaded');
    };
    api.onError = function () {
      img.classList.add('is-missing');
      set('error');
      // 10) 僅重試一次，避免無限循環
      if (!retried && img.getAttribute('data-retry')) {
        retried = true;
        img.src = img.getAttribute('data-retry');
      }
    };
    api.reload = function (src) {
      retried = false;
      clearMissing();
      set('loading');
      img.src = src || img.getAttribute('data-src') || img.src;
      // 3) 快取命中時 complete 會立即為 true
      api.probe();
    };
    api.probe = function () {
      if (img.complete) {
        if (img.naturalWidth > 0) api.onLoad(); else api.onError();
        return true;
      }
      return false;
    };
    api.state = function () { return fig.getAttribute('data-state'); };
    api.img = img;

    img.addEventListener('load', api.onLoad);
    img.addEventListener('error', api.onError);

    // 2) 已載入快取圖片：complete 且 naturalWidth>0 → 直接判定 loaded
    //    無 src → 直接 empty（不可誤判為 loaded）
    if (!img.getAttribute("src")) {
      set("empty");
    } else if (!api.probe()) {
      set("loading");
    }

    fig.__acs = api;
    return api;
  }

  function mountAll(root) {
    var list = (root || document).querySelectorAll('[data-acs-media]');
    var out = [];
    for (var i = 0; i < list.length; i++) out.push(mount(list[i]));
    return out;
  }

  global.AcsMedia = { mount: mount, mountAll: mountAll, STATES: STATES };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { mountAll(); });
  } else {
    mountAll();
  }
})(window);
