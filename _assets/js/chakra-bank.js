const CHAKRAS = [
  { key: 'root', name: '海底輪', latin: 'Muladhara', color: '#B5543F', id: 84601, gist: '安全感・踏實',
    focus: '把注意力放回身體與當下。' },
  { key: 'sacral', name: '生殖輪', latin: 'Svadhisthana', color: '#D08A45', id: 84600, gist: '感受・享受',
    focus: '允許自己感受，也允許自己休息。' },
  { key: 'solar', name: '太陽輪', latin: 'Manipura', color: '#C9A227', id: 84593, gist: '意志・界線',
    focus: '練習說出你要什麼、不要什麼。' },
  { key: 'heart', name: '心輪', latin: 'Anahata', color: '#5F8F6A', id: 84592, gist: '連結・同理',
    focus: '先對自己溫和，才有餘裕對別人溫和。' },
  { key: 'throat', name: '喉輪', latin: 'Visuddha', color: '#4A7C8C', id: 84588, gist: '表達・真誠',
    focus: '把一句真話說出口，不必一次說完。' },
  { key: 'third', name: '眉心輪', latin: 'Ajna', color: '#4B5C8A', id: 84580, gist: '洞察・直覺',
    focus: '分辨「事實」與「我的解讀」。' },
  { key: 'crown', name: '頂輪', latin: 'Sahasrara', color: '#7B5E8C', id: 84578, gist: '意義・視野',
    focus: '留一點時間給沒有目的的事。' },
];

const QUESTIONS = [
  // 海底輪（安全感・踏實）
  ['root', '最近我對「明天要做什麼」感到踏實。'],
  ['root', '我能把注意力放在眼前正在做的事上。'],
  ['root', '我覺得自己的身體是穩的、站得住的。'],
  ['root', '面對變動時，我通常能找到讓自己安定下來的方法。'],
  // 生殖輪（感受・享受）
  ['sacral', '我允許自己享受生活裡的小事。'],
  ['sacral', '我能察覺身體的疲倦或舒適。'],
  ['sacral', '我對新事物仍保有好奇。'],
  ['sacral', '我能自在地表達情緒，不需要一直壓抑。'],
  // 太陽輪（意志・界線）
  ['solar', '我能說出自己真正想要什麼。'],
  ['solar', '我能拒絕不合理的要求。'],
  ['solar', '我做的事，多半是我自己選的。'],
  ['solar', '遇到阻礙時，我會調整方法再試一次。'],
  // 心輪（連結・同理）
  ['heart', '我能感受到對他人的善意。'],
  ['heart', '我願意讓別人靠近我。'],
  ['heart', '我能原諒自己犯的錯。'],
  ['heart', '我身邊有可以說話的人。'],
  // 喉輪（表達・真誠）
  ['throat', '我能把心裡的想法說清楚。'],
  ['throat', '我說的話和我做的事一致。'],
  ['throat', '我需要幫助時，會開口。'],
  ['throat', '我能聽見別人的意思，不急著反駁。'],
  // 眉心輪（洞察・直覺）
  ['third', '我常能察覺自己情緒的變化。'],
  ['third', '我能分辨「事實」與「我的解讀」。'],
  ['third', '我做決定時，會參考直覺。'],
  ['third', '我能想像事情不同的可能。'],
  // 頂輪（意義・視野）
  ['crown', '我對生活仍有好奇與提問。'],
  ['crown', '我能感受到自己屬於某個更大的東西（社群、自然或信念）。'],
  ['crown', '我能接受有些問題沒有答案。'],
  ['crown', '我願意為長遠的事，做眼前的取捨。'],
];

const SCALE = ['非常不符合', '不太符合', '普通', '還算符合', '非常符合'];

const SHOP_BASE = 'https://www.ifher31.com/zh_tw/FrontendPrivateEcProduct/ProductDetail/id/';

// ---------------------------------------------------------------------------
// DS-D2-023 七脈輪資料層
//   計分公式與排序語意完全沿用 chakra.js，未修改任何權重。
//   本機暫存只使用 sessionStorage。
//   結果相容性版本與商品對照版本分開管理：改商品連結不會讓既有作答失效。
// ---------------------------------------------------------------------------

// 結果相容性版本：題目、量表、脈輪定義（key/name）、計分公式、排序規則。
// 不含商品 ID。
const RESULT_VERSION = 'chsr-1@02240de46231';
// 商品對照版本：脈輪 key 對應的商品 ID。
const PRODUCT_MAP_VERSION = 'pm-1@37c57e66ca26';
const BANK_ID = RESULT_VERSION;
const BANK_SIZE = QUESTIONS.length;
const STORAGE_KEY = 'acs.chakra.result.' + RESULT_VERSION;
const STORAGE_PREFIX = 'acs.chakra.result.';
const LEGACY_WINDOW_NAME_PREFIX = 'ACSCHAKRA:';

function byKey(key) {
  return CHAKRAS.find(function (c) { return c.key === key; }) || null;
}

// 原始計分：pct = round((raw - count) / (count*5 - count) * 100)
function score(answerValues) {
  const sums = {}, counts = {};
  CHAKRAS.forEach(function (c) { sums[c.key] = 0; counts[c.key] = 0; });
  QUESTIONS.forEach(function (q, i) { sums[q[0]] += answerValues[i]; counts[q[0]] += 1; });
  return CHAKRAS.map(function (c) {
    const raw = sums[c.key];
    const min = counts[c.key];
    const max = min * 5;
    const pct = Math.round((raw - min) / (max - min) * 100);
    return { key: c.key, name: c.name, latin: c.latin, color: c.color, id: c.id,
             gist: c.gist, focus: c.focus, raw: raw, count: min, pct: pct };
  });
}

// 原始排序語意：穩定排序，同分依 CHAKRAS 順序
function rank(scores) {
  return scores.slice().sort(function (a, b) { return a.pct - b.pct; });
}

// 資料一致性校驗值（非密碼學簽章，僅偵測截斷或誤改）
function checksum(obj) {
  const raw = obj.version + '|' + obj.size + '|' + obj.a.join(',');
  let h = 5381;
  for (let i = 0; i < raw.length; i++) h = ((h * 33) ^ raw.charCodeAt(i)) >>> 0;
  return h.toString(16);
}

function pack(answers) {
  const body = { version: RESULT_VERSION, size: BANK_SIZE, ts: Date.now(), a: answers };
  body.chk = checksum(body);
  return JSON.stringify(body);
}

function validate(obj) {
  if (!obj || typeof obj !== 'object') return 'not-object';
  if (obj.version !== RESULT_VERSION) return 'version-mismatch';
  if (obj.size !== BANK_SIZE) return 'size-mismatch';
  if (!Array.isArray(obj.a) || obj.a.length !== BANK_SIZE) return 'answer-count';
  for (let i = 0; i < obj.a.length; i++) {
    const v = obj.a[i];
    if (!(typeof v === 'number' && v >= 1 && v <= 5 && Math.floor(v) === v)) return 'answer-value';
  }
  if (obj.chk !== checksum(obj)) return 'checksum';
  return null;
}

function purgeLegacy() {
  const removed = [];
  try {
    const st = window.sessionStorage;
    for (let i = st.length - 1; i >= 0; i--) {
      const k = st.key(i);
      if (k && k.indexOf(STORAGE_PREFIX) === 0 && k !== STORAGE_KEY) {
        st.removeItem(k);
        removed.push(k);
      }
    }
  } catch (e) { /* 儲存不可用 */ }
  try {
    if (window.name && window.name.indexOf(LEGACY_WINDOW_NAME_PREFIX) === 0) {
      window.name = '';
      removed.push('window.name');
    }
  } catch (e2) { /* 忽略 */ }
  return removed;
}

function save(answers) {
  purgeLegacy();
  try {
    window.sessionStorage.setItem(STORAGE_KEY, pack(answers));
    return 'sessionStorage';
  } catch (e) {
    return null;
  }
}

function load() {
  let raw = null;
  try {
    raw = window.sessionStorage.getItem(STORAGE_KEY);
  } catch (e) {
    return { state: 'storage-unavailable', how: null, answers: null, reason: 'storage' };
  }
  if (!raw) return { state: 'empty', how: null, answers: null, reason: null };
  let obj;
  try { obj = JSON.parse(raw); } catch (e) {
    return { state: 'invalid', how: 'sessionStorage', answers: null, reason: 'json' };
  }
  const bad = validate(obj);
  if (bad) return { state: 'invalid', how: 'sessionStorage', answers: null, reason: bad };
  return { state: 'ok', how: 'sessionStorage', answers: obj.a.slice(), ts: obj.ts, reason: null };
}

function clear() {
  try { window.sessionStorage.removeItem(STORAGE_KEY); } catch (e) { /* 忽略 */ }
  purgeLegacy();
}

window.AcsChakra = {
  CHAKRAS: CHAKRAS, QUESTIONS: QUESTIONS, SCALE: SCALE, SHOP_BASE: SHOP_BASE,
  RESULT_VERSION: RESULT_VERSION, PRODUCT_MAP_VERSION: PRODUCT_MAP_VERSION,
  BANK_ID: BANK_ID, BANK_SIZE: BANK_SIZE, STORAGE_KEY: STORAGE_KEY,
  byKey: byKey, score: score, rank: rank,
  save: save, load: load, clear: clear,
  validate: validate, checksum: checksum, purgeLegacy: purgeLegacy,
};
