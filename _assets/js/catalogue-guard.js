/* 商品目錄守門員（DS-D2-028-ADD-04）
   目的：確保「公司確認已下架」的商品永遠不出現在公開頁面。
   依據：大愛夏 DS-D2-028-ADD-04 §三.2、§三.5
     - 已排除的 28 項不得公開展示、搜尋、分類、推薦、導購。
     - 不得改導商城首頁或客服入口（所以這裡是「移除」，不是「替換連結」）。
   依賴：catalogue.js（window.ACS_CATALOGUE）

   行為：
   1. 卡片有 data-product-id 且目錄狀態不是 published → 直接從 DOM 移除。
   2. 卡片沒有 data-product-id → 不移除，但標記 unmapped 並在主控台警告
      （這些是 Stitch 時期的虛構商品卡，屬於另一個待修項目，不在本輪範圍）。
   3. 卡片名稱命中已排除商品名稱 → 一併移除（防止有人漏填 ID）。
   4. 把稽核結果掛在 window.__acsCatalogueAudit 供驗收程式讀取。
*/
(function () {
  'use strict';

  var CAT = window.ACS_CATALOGUE;
  if (!CAT) {
    if (window.console && console.warn) console.warn('[catalogue-guard] 缺少 catalogue.js');
    return;
  }

  var SELECTOR = '.pc-card, .product-card';
  var audit = {
    version: CAT.VERSION,
    totalCards: 0,
    published: 0,
    unmapped: [],
    removed: 0,
    removedIds: [],
    removedBy: [],
  };

  function norm(s) {
    return (s || '').replace(/\s+/g, '').trim();
  }

  // 已排除／暫緩商品的可比對名稱集合
  var blockedNames = {};
  CAT.items.forEach(function (it) {
    if (it.status === 'published') return;
    blockedNames[norm(it.name)] = it.id;
    // 去掉容量後的名稱也納入比對
    blockedNames[norm(it.name.replace(/\s*\d+\s*ml.*$/, ''))] = it.id;
  });

  function run() {
    var cards = Array.prototype.slice.call(document.querySelectorAll(SELECTOR))
      .filter(function (c) { return !c.closest('#pc-testcases'); });
    audit.totalCards = cards.length;

    cards.forEach(function (card) {
      var id = card.getAttribute('data-product-id');
      var name = card.getAttribute('data-name') || card.textContent || '';

      // 1) 有 ID：以目錄為準
      if (id) {
        if (CAT.mayDisplay(id)) {
          card.setAttribute('data-catalogue-state', 'published');
          audit.published++;
          return;
        }
        card.parentNode && card.parentNode.removeChild(card);
        audit.removed++;
        audit.removedIds.push(id);
        audit.removedBy.push('id');
        return;
      }

      // 2) 無 ID：用名稱比對已排除商品
      var hit = null;
      var keys = Object.keys(blockedNames);
      for (var i = 0; i < keys.length; i++) {
        if (keys[i] && norm(name).indexOf(keys[i]) !== -1) { hit = blockedNames[keys[i]]; break; }
      }
      if (hit) {
        card.parentNode && card.parentNode.removeChild(card);
        audit.removed++;
        audit.removedIds.push(hit);
        audit.removedBy.push('name');
        return;
      }

      card.setAttribute('data-catalogue-state', 'unmapped');
      audit.unmapped.push(norm(name).slice(0, 40));
    });

    window.__acsCatalogueAudit = audit;

    if (audit.removed && window.console && console.warn) {
      console.warn('[catalogue-guard] 移除已下架商品卡:', audit.removedIds);
    }
    if (audit.unmapped.length && window.console && console.warn) {
      console.warn('[catalogue-guard] 未能對應目錄的商品卡（需人工處理）:', audit.unmapped);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
