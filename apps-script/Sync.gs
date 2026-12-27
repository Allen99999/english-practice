/* ===== 跨裝置同步（2026-12-28）：作答紀錄、單字進度 =====
   開站只問 cardsync 一次；回應多帶兩個「有沒有變」的記號，前端和自己存的一樣就不用再問：
   - att＝{ n 份數, v 記號 }：交卷、latefix、老師刪紀錄時會變。記號由「作答 id＋補分數的時間」算出來，存在 xp 工作表的 state（st.s），交卷時順便累加；沒有才從 attempts 的小欄位算一次。
   - wv＝單字進度的記號（students 的 F 欄；0＝還沒有）。
   作答補過分數時，attempts 的 Q 欄（ATT_REV）記下補分數的時間（毫秒），前端用它判斷要不要換新。
   頂層只放字面常數（檔案載入順序不一定）。 */
const ATT_REV = 17;                       // attempts 的 Q 欄
const PULL_ITEMS = 40, PULL_CHARS = 400000;   // attpull 一次最多幾份、幾個字元（至少會給一份）
const SLIM_MIN = 20000, SLIM_STR = 40;    // 超過這麼長的作答先給精簡版；精簡版裡 AI 回饋只留 40 字以內的文字
const WORD_SEND = 1000, WORD_MAX = 4000;  // 單字進度：一次最多送幾個、每人最多存幾個

/* ---------- 作答的記號 ---------- */
function sigHash_(id, rev) {
  let h = 2166136261; const s = id + "|" + (Number(rev) || 0);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function sigStr_(s) { return (s && s[0] || 0) + "." + (s && s[1] || 0).toString(36); }
function sigAdd_(s, id, rev) { return [s[0] + 1, (s[1] + sigHash_(id, rev)) % 4294967296]; }
function sigOf_(list) { return list.reduce((s, r) => sigAdd_(s, r.id, r.rev), [0, 0]); }
/* 一個人的作答清單（只讀 id、名字、補分數時間三個小欄位，不讀作答內容）：[{ row, id, rev }]，由舊到新 */
function attIdx_(name) {
  const sh = attSheet_(), n = sh.getLastRow() - 1, k = key_(name), out = []; if (n < 1) return out;
  const v = sh.getRange(2, 2, n, 2).getValues(), q = sh.getRange(2, ATT_REV, n, 1).getValues();
  v.forEach((r, i) => { if (key_(r[1]) === k) out.push({ row: i + 2, id: String(r[0]), rev: Number(q[i][0]) || 0 }); });
  return out;
}

/* ---------- 精簡版：分數、對錯、學生寫的答案、words 都在；AI 回饋的長文字變成空字串，錯誤清單完整留著（錯誤日誌要用） ---------- */
function slimAi_(x, key) {
  if (typeof x === "string") return x.length > SLIM_STR ? "" : x;
  if (!x || typeof x !== "object" || key === "errors") return x;
  if (Array.isArray(x)) return x.map(y => slimAi_(y, ""));
  const out = {}; Object.keys(x).forEach(k => { out[k] = slimAi_(x[k], k); }); return out;
}
function slim_(a) {
  a.slim = 1;
  Object.keys(a.ans || {}).forEach(i => {
    const r = obj_(a.ans[i]) ? a.ans[i].resp : null; if (!obj_(r)) return;
    ["ai", "report", "rewrites"].forEach(k => { if (r[k] && typeof r[k] === "object") r[k] = slimAi_(r[k], k); });
  });
  return a;
}
/* 讀作答內容：want 由新到舊，位置相近的（中間隔 8 列以內）一次讀一整塊，比一列一列讀快。
   列號可能因為老師刪紀錄而變，所以每列再核對 id 和名字，不對就回 null */
function attReader_(sh, want, k) {
  let top = 0, buf = [];   // buf[0]＝第 top 列
  return i => {
    const r = want[i];
    if (!top || r.row < top || r.row >= top + buf.length) {
      let j = i; while (j + 1 < want.length && want[j].row - want[j + 1].row <= 8 && r.row - want[j + 1].row < 60) j++;
      top = want[j].row; buf = sh.getRange(top, 2, r.row - top + 1, ATT_COL + ATT_COLS - 2).getValues();
    }
    const v = buf[r.row - top]; return String(v[0]) === r.id && key_(v[1]) === k ? attText_(v, ATT_COL - 2) : null;
  };
}
/* POST attpull { name, code, have: { 作答id: rev } } → 缺的、補過分數的作答，新的在前。只讀，不排隊 */
function attPull_(body) {
  if (rateLimited_("attpull", 1000)) return json_({ ok: false, error: "busy" });
  const name = name_(body.name), err = check_(name, code_(body.code)); if (err) return json_({ ok: false, error: err });
  const have = obj_(body.have) ? body.have : {}, k = key_(name); if (Object.keys(have).length > 5000) return json_({ ok: false, error: "bad have" });
  const idx = attIdx_(name), sh = attSheet_(), items = [];
  const want = idx.filter(r => !has_(have, r.id) || (Number(have[r.id]) || 0) < r.rev).reverse();
  const read = attReader_(sh, want, k); let i = 0, size = 0, moved = false;
  for (; i < want.length && items.length < PULL_ITEMS; i++) {
    const txt = read(i); if (txt === null) { moved = true; continue; }
    let a = null; try { a = JSON.parse(txt); } catch (x) { } if (!obj_(a)) continue;   // 壞掉的舊紀錄跳過
    const slim = txt.length > SLIM_MIN && !a.late; if (slim) a = slim_(a);
    const n = slim ? JSON.stringify(a).length : txt.length; if (items.length && size + n > PULL_CHARS) break;
    size += n; items.push({ id: want[i].id, rev: want[i].rev, att: a });
  }
  /* 老師刪掉的：只回「真的有刪除紀錄」的 id，不用「雲端沒有」來推，還沒上傳成功的作答才不會被誤刪 */
  const live = Object.create(null); idx.forEach(r => { live[r.id] = 1; });
  const gone = goneIds_(k).filter(id => has_(have, id) && !live[id]), left = want.length - i;
  return json_({ ok: true, att: { n: idx.length, v: sigStr_(sigOf_(idx)) }, items: items, gone: gone, more: left > 0 || moved, left: left });
}
/* POST attget { name, code, id } → 一份完整的作答（只能拿自己的） */
function attGet_(body) {
  if (rateLimited_("attget", 1000)) return json_({ ok: false, error: "busy" });
  const name = name_(body.name), err = check_(name, code_(body.code)); if (err) return json_({ ok: false, error: err });
  const id = String(body.id || ""), r = attIdx_(name).filter(x => x.id === id)[0], txt = r ? attReader_(attSheet_(), [r], key_(name))(0) : null;
  if (!txt) return json_({ ok: false, error: "no such attempt" });
  try { return json_({ ok: true, id: id, rev: r.rev, att: JSON.parse(txt) }); } catch (x) { return json_({ ok: false, error: "bad attempt" }); }
}
/* 老師刪掉的作答（attgone 工作表：id、名字、時間） */
function goneSheet_(make) {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); let sh = ss.getSheetByName("attgone");
  if (!sh && make) { sh = ss.insertSheet("attgone"); sh.appendRow(["attemptId", "who", "at"]); sh.setFrozenRows(1); }
  return sh;
}
function goneIds_(k) {
  const sh = goneSheet_(), n = sh ? sh.getLastRow() - 1 : 0; if (n < 1) return [];
  return sh.getRange(2, 1, n, 2).getValues().filter(r => key_(r[1]) === k).map(r => String(r[0]));
}
function goneAdd_(id, who) { goneSheet_(true).appendRow([id, safe_(who), new Date()]); }

/* ---------- 單字進度 ----------
   words 工作表每人一列：name、updatedAt、JSON（和作答一樣，太長會往右分格存，C～I 欄）。
   JSON＝{ 單字: [t, known, st, day, rm] }，尾端的 0 省略。t＝最後動作時間（毫秒）、known＝記住了、rm＝移出單字本；
   st（第幾次）、day（上次練習日）給之後的單字練習用，後端只存不解讀。合併規則：逐字比 t，新的為準；t 相同以「沒記住」（留在單字本）為準。 */
const WORD_RE = /^[A-Za-z\u00C0-\u024F][A-Za-z0-9\u00C0-\u024F '\u2019.,\/()&\u2026-]{0,59}$/;
function wordSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); let sh = ss.getSheetByName("words");
  if (!sh) { sh = ss.insertSheet("words"); sh.appendRow(["name", "updatedAt", "json"]); sh.setFrozenRows(1); sh.getRange("A:A").setNumberFormat("@"); }
  return sh;
}
function wordRow_(sh, name) {
  const k = key_(name), n = sh.getLastRow() - 1; if (n < 1) return 0;
  const i = sh.getRange(2, 1, n, 1).getValues().findIndex(r => key_(r[0]) === k); return i < 0 ? 0 : i + 2;
}
function wordRead_(sh, row) {
  const out = Object.create(null); if (!row) return out;
  let j = {}; try { j = JSON.parse(attText_(sh.getRange(row, 3, 1, ATT_COLS).getValues()[0], 0) || "{}"); } catch (x) { throw new Error("bad words"); }   // 讀不懂就停，不要用空的蓋掉
  Object.keys(j).forEach(w => { if (Array.isArray(j[w])) out[w] = j[w]; }); return out;
}
function wordClean_(v, now) {
  if (!obj_(v)) return null; const int = (x, max) => { const n = Math.floor(Number(x)); return n > 0 ? Math.min(n, max) : 0; };
  const t = int(v.t, now); if (!t) return null;   // 裝置時鐘太快：當成現在，才不會永遠贏
  const a = [t, v.known ? 1 : 0, int(v.st, 99), int(v.day, 99999999), v.rm ? 1 : 0];
  while (a.length > 1 && !a[a.length - 1]) a.pop(); return a;
}
function wordOut_(m, keys) {
  const out = {}; keys.forEach(w => { const a = m[w], o = { t: a[0] }; if (a[1]) o.known = 1; if (a[2]) o.st = a[2]; if (a[3]) o.day = a[3]; if (a[4]) o.rm = 1; out[w] = o; }); return out;
}
/* POST wordsync { name, code, wv, words: { 單字: { t, known, st, day, rm } } }
   → { wv, full, words }：full＝true 時 words 是整份；false 時只有「送來的比較舊、要換成雲端」的那幾個字 */
function wordSync_(body) {
  if (rateLimited_("wordsync", 1000)) return json_({ ok: false, error: "busy" });
  const st = findStudent_(name_(body.name)); if (!st) return json_({ ok: false, error: "no such name" });
  const err = verify_(st, body.code); if (err) return json_({ ok: false, error: err });
  const src = obj_(body.words) ? body.words : {}, ks = Object.keys(src), now = Date.now(), mine = Number(body.wv) || 0, inc = Object.create(null); let bad = 0, over = 0;
  if (ks.length > WORD_SEND) return json_({ ok: false, error: "too many" });
  ks.forEach(w => { const c = WORD_RE.test(w) ? wordClean_(src[w], now) : null; if (c) inc[w] = c; else bad++; });
  const say = (m, rev, back) => { const full = mine !== back, keys = Object.keys(m).filter(w => full || (inc[w] && (m[w][0] > inc[w][0] || (m[w][0] === inc[w][0] && !m[w][1] && inc[w][1])))), r = { ok: true, wv: rev, full: full, words: wordOut_(m, keys) }; if (bad) r.bad = bad; if (over) r.over = over; return json_(r); };
  const rev = () => { const v = students_().getRange(st.row, 1, 1, 6).getValues()[0]; return key_(v[0]) === key_(st.name) ? Number(v[5]) || 0 : -1; };   // -1：列號變了（老師剛刪過學生）
  if (!Object.keys(inc).length) {   // 只是來拿：不排隊
    const cur = rev(); if (cur >= 0 && cur === mine) return json_({ ok: true, wv: cur, full: false, words: {} });
    const sh = wordSheet_(); return say(wordRead_(sh, wordRow_(sh, st.name)), Math.max(0, cur), Math.max(0, cur));
  }
  return withLock_(() => {
    let old = rev(); if (old < 0) { const again = findStudent_(st.name); if (!again) return json_({ ok: false, error: "no such name" }); st.row = again.row; old = rev(); }
    const sh = wordSheet_(), row = wordRow_(sh, st.name), m = wordRead_(sh, row); let n = Object.keys(m).length, hit = 0;
    Object.keys(inc).forEach(w => {
      if (m[w]) { if (inc[w][0] > m[w][0] || (inc[w][0] === m[w][0] && m[w][1] && !inc[w][1])) { m[w] = inc[w]; hit++; } }
      else if (n < WORD_MAX) { m[w] = inc[w]; n++; hit++; } else over++;
    });
    if (!hit) return say(m, old, old);
    const nv = Math.max(now, old + 1), vals = [safe_(st.name), new Date()].concat(attCells_(JSON.stringify(m)));
    if (row) sh.getRange(row, 1, 1, vals.length).setValues([vals]); else sh.appendRow(vals);
    const ss = students_(); if (!old) ss.getRange(1, 6).setValue("wordsV");
    ss.getRange(st.row, 6).setValue(nv);
    return say(m, nv, old);
  }, 12000);
}
/* 刪學生時一併刪掉（Code.gs 的 deleteStudent_） */
function syncDrop_(name) {
  const k = key_(name), del = (sh, col) => { const n = sh ? sh.getLastRow() - 1 : 0; if (n < 1) return; const v = sh.getRange(2, col, n, 1).getValues(); for (let i = v.length - 1; i >= 0; i--) if (key_(v[i][0]) === k) sh.deleteRow(i + 2); };
  del(SpreadsheetApp.getActiveSpreadsheet().getSheetByName("words"), 1); del(goneSheet_(), 2);
}
