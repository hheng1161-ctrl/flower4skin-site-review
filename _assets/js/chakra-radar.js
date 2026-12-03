/**
 * DS-D2-022 七脈輪雷達圖
 * 幾何與繪製方式沿用既有 chakra.js 的 radarHTML()：
 *   viewBox 320×320、中心 160,160、半徑 118、七軸、四道參考環（25/50/75/100）。
 * 差異僅有：
 *   1. 配色改為深綠底可讀（原版為淺底）
 *   2. SVG 加上 <title>/<desc> 與含數值的 aria-label
 *   3. 不自行計算分數，只接收 AcsChakra.score() 的結果
 */
(function () {
  var SIZE = 320, CX = 160, CY = 160, R = 118;
  var LABEL_R = R + 26;

  function pt(i, r, n) {
    var a = -Math.PI / 2 + i * 2 * Math.PI / n;
    return [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /**
   * @param {Array} scores - AcsChakra.score() 的輸出（7 輪，含 name/pct/color）
   * @returns {string} SVG 標記
   */
  function render(scores) {
    var n = scores.length;

    var caption = scores
      .map(function (c) { return c.name + ' ' + c.pct + ' 分'; })
      .join('、');
    var a11yLabel = '七脈輪分數雷達圖，0 到 100 分尺度。' + caption + '。';

    var rings = '';
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      var pts = scores.map(function (_, i) { return pt(i, R * f, n).join(','); }).join(' ');
      rings += '<polygon points="' + pts + '" fill="none" stroke="rgba(216,231,211,.22)" stroke-width="1"/>';
    });

    var axes = '', labels = '';
    scores.forEach(function (c, i) {
      var p = pt(i, R, n);
      axes += '<line x1="' + CX + '" y1="' + CY + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) +
              '" stroke="rgba(216,231,211,.16)" stroke-width="1"/>';
      var lp = pt(i, LABEL_R, n);
      labels += '<text class="acs-radar__label" x="' + lp[0].toFixed(1) + '" y="' + lp[1].toFixed(1) +
                '" text-anchor="middle" dominant-baseline="middle" font-size="12" fill="#D8E7D3"' +
                ' font-family="Noto Sans TC, sans-serif">' + esc(c.name) + '</text>';
    });

    // DS-D2-023：取消 6% 數值下限，一律以真實分數換算半徑。
    // 全 0 分時多邊形會退化為中心一點，改以中心標記呈現（說明文字在面板與 aria-label）。
    var allZero = scores.every(function (c) { return c.pct === 0; });

    var shape = '', dots = '';
    if (allZero) {
      dots = '<circle class="acs-radar__zero" cx="' + CX + '" cy="' + CY + '" r="6" fill="none"' +
             ' stroke="#D8E7D3" stroke-width="1.5" stroke-dasharray="3 3"/>';
    } else {
      var pts = scores.map(function (c, i) {
        return pt(i, R * c.pct / 100, n).join(',');
      }).join(' ');
      shape = '<polygon points="' + pts + '" fill="rgba(216,231,211,.18)" stroke="#D8E7D3" stroke-width="1.6"/>';
      dots = scores.map(function (c, i) {
        var p = pt(i, R * c.pct / 100, n);
        return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4" fill="' + c.color + '"/>';
      }).join('');
    }

    return '<svg class="acs-radar__svg" viewBox="0 0 ' + SIZE + ' ' + SIZE + '" width="100%" height="auto"' +
      ' role="img" aria-label="' + esc(a11yLabel) + '" data-radar="1"' +
      (allZero ? ' data-radar-zero="1"' : '') + '>' +
      '<title>七脈輪分數雷達圖</title>' +
      '<desc>' + esc(a11yLabel) + '</desc>' +
      rings + axes + shape +
      dots + labels +
      '</svg>';
  }

  window.AcsChakraRadar = { render: render, SIZE: SIZE };
})();
