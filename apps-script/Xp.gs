/* ===== 經驗值（2026-12-16 起由後端計算，網站 card.js 的 playerStats 用這裡的數字） =====
   規則（和 card.js 一致，改一邊要改另一邊）：
   - 每份作答：答 5 題以上 +20，每得 1 分 +10，一份最多 500。
   - 每日任務：每個 +30，三個都完成再 +50（任務由「名字＋日期」決定，和網站同一個抽法）。
   - 正式模擬卷：同一份卷（可以分幾次考）答過的題目達到全卷 90% → 一次 +100（XP_MOCK_N 是每份卷的題數，托福只算一個第二階段）。
   - 回報的問題修好（bugs 工作表 status＝已上線 的 xp 欄）。
   存法：xp 工作表每人一列（name、xp、state JSON、updatedAt）。交卷時（submit_）把這份加進去；
   沒有這個人的列（第一次、或老師刪了紀錄）就從 attempts 重算。老師代碼可呼叫 xprebuild 全部重算。
   頂層只放字面常數（檔案載入順序不一定）。 */
const XP_SHEET = "xp";
const XP_BASE = 20, XP_PT = 10, XP_CAP = 500, XP_MIN_ANS = 5, XP_QUEST = 30, XP_QBONUS = 50, XP_MOCK = 100, XP_MOCK_RATIO = 0.9;
/* 新增正式卷時在這裡加一行（題數＝題庫裡的小題數，不含 retired；托福不含 lower） */
const XP_MOCK_N = {
  "cap-111": 64, "cap-112": 64, "cap-113": 64, "cap-114": 64, "cap-115": 64,
  "cap-m1": 64, "cap-m2": 64,   // 會考原創模擬卷（2026-12-27）
  "gept-m1": 94, "gept-m2": 94, "gept-m3": 94, "gept-m4": 60,
  "gept-i-m1": 85, "gept-i-m2": 85, "gept-i-m3": 85,
  "gsat-111": 53, "gsat-112": 53, "gsat-113": 53, "gsat-114": 53, "gsat-115": 53,
  "gsat-m1": 53, "gsat-m2": 53, "gsat-m3": 53,   // 學測原創模擬卷（2026-12-25）
  "tcte-111": 46, "tcte-112": 46, "tcte-113": 46, "tcte-114": 46, "tcte-115": 46,
  "tcte-m1": 46, "tcte-m2": 46,   // 統測原創模擬卷（2026-12-27）
  "toefl-m1": 120, "toefl-m2": 120, "toefl-m3": 120, "toeic-m1": 200, "toeic-m2": 200, "toeic-m3": 200,
  "ielts-m1": 96, "ielts-m2": 96   // 網站小題數（官方「選兩個」算 2 題，這裡算 1 小題）
};
/* 和 card.js 的 QUESTS 同順序：[id, 簡單, 目標] */
const XP_QUESTS = [["finish", 1, 1], ["time", 1, 15], ["words", 1, 5], ["correct", 0, 15], ["combo", 0, 8], ["acc", 0, 1], ["two", 0, 2], ["review", 0, 1]];

function xpSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(XP_SHEET);
  if (!sh) { sh = ss.insertSheet(XP_SHEET); sh.appendRow(["name", "xp", "state", "updatedAt"]); sh.setFrozenRows(1); sh.getRange("A:A").setNumberFormat("@"); }
  return sh;
}
function xpDay_(t) { return Utilities.formatDate(new Date(Number(t) || Date.now()), "Asia/Taipei", "yyyy-M-d"); }
function xpAtt_(a) { const n = Object.keys(a.ans || {}).length; return Math.min((n >= XP_MIN_ANS ? XP_BASE : 0) + Math.round(Number(a.score) || 0) * XP_PT, XP_CAP); }
function xpCombo_(a) {
  let run = 0, best = 0; const ans = a.ans || {};
  (a.qs || []).forEach((_, i) => { const x = ans[i]; if (x && x.correct) { run++; if (run > best) best = run; } else run = 0; });
  const mc = Number(a.maxCombo) || 0;
  return Math.max(mc, a.kind === "vocab" ? 0 : best) || mc;
}
/* 把一份作答加進 state：st.a 作答 XP 合計、st.days[日期]＝[完成份數, 秒數, 查字數, 答對題數, 最大 combo, 80% 份數, 複習份數]、正式卷進度 */
function xpFold_(st, a) {
  st.a = (st.a || 0) + xpAtt_(a); st.n = (st.n || 0) + 1; st.last = Math.max(st.last || 0, Number(a.date) || 0);
  const days = st.days || (st.days = {}), k = xpDay_(a.date), d = days[k] || (days[k] = [0, 0, 0, 0, 0, 0, 0]);
  const qs = a.qs || [], ans = a.ans || {};
  if (qs.length >= 5) d[0]++;
  d[1] += Number(a.duration) || 0;
  d[2] += Object.keys(a.words || {}).length;
  Object.keys(ans).forEach(i => { if (ans[i] && ans[i].correct) d[3]++; });
  d[4] = Math.max(d[4], xpCombo_(a));
  if (a.kind !== "vocab" && qs.length >= 10 && a.total && a.score / a.total >= .8) d[5]++;
  if (a.kind === "vocab" || /^錯題重練/.test(String(a.title || ""))) d[6]++;
  return xpMock_(st, a);
}
/* 正式卷進度：同一題重複加沒有影響 */
function xpMock_(st, a) {
  const qs = a.qs || [], ans = a.ans || {}, md = st.md || (st.md = []), mk = st.mk || (st.mk = {});
  Object.keys(ans).forEach(i => {
    const r = qs[i]; if (typeof r !== "string") return;
    const j = r.indexOf(":"); if (j < 0) return;
    const p = r.slice(0, j), q = r.slice(j + 1);
    if (!has_(XP_MOCK_N, p) || md.indexOf(p) >= 0) return;
    const L = mk[p] || (mk[p] = []); if (L.indexOf(q) < 0) L.push(q);
  });
  Object.keys(mk).forEach(p => { if (mk[p].length >= Math.ceil(XP_MOCK_N[p] * XP_MOCK_RATIO)) { md.push(p); delete mk[p]; } });
  return st;
}
/* 每日任務：和 card.js 的 seededPick／questsFor 一模一樣 */
function xpPick_(seed, arr, n) {
  let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  const a = arr.slice(), out = [];
  while (out.length < n && a.length) { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; out.push(a.splice((h >>> 0) % a.length, 1)[0]); }
  return out;
}
function xpQuestXp_(who, key, d) {
  const v = { finish: d[0], time: Math.floor(d[1] / 60), words: d[2], correct: d[3], combo: d[4], acc: d[5], two: d[0], review: d[6] };
  const qs = xpPick_(who + "|" + key, XP_QUESTS.filter(q => q[1]), 1).concat(xpPick_(key + "|" + who, XP_QUESTS.filter(q => !q[1]), 2));
  const done = qs.filter(q => v[q[0]] >= q[2]).length;
  return done * XP_QUEST + (done === qs.length ? XP_QBONUS : 0);
}
function xpBugs_(name) {
  try { const k = key_(name), m = bugSum_(); return has_(m, k) ? m[k] : 0; } catch (e) { return 0; }   // bugSum_：Bugs.gs，有快取（以前每次交卷都讀整張回報表）
}
function xpTotal_(name, st) {
  let q = 0; Object.keys(st.days || {}).forEach(k => { q += xpQuestXp_(name, k, st.days[k]); });
  return (st.a || 0) + q + (st.md || []).length * XP_MOCK + xpBugs_(name);
}
function xpFind_(name) {
  const sh = xpSheet_(), k = key_(name), n = sh.getLastRow() - 1; if (n < 1) return null;
  const v = sh.getRange(2, 1, n, 1).getValues();
  for (let i = 0; i < v.length; i++) if (key_(v[i][0]) === k) return i + 2;
  return null;
}
function xpWrite_(name, st, row) {
  const sh = xpSheet_(), xp = xpTotal_(name, st), vals = [[name, xp, JSON.stringify(st), new Date()]];
  if (row) sh.getRange(row, 1, 1, 4).setValues(vals); else sh.appendRow(vals[0]);
  const out = { xp: xp, last: st.last || 0, s: st.s || null };
  try { CacheService.getScriptCache().put("xpv:" + key_(name), JSON.stringify(out), 600); } catch (e) { }
  return out;
}
function xpHas_(name) { const sh = sheet_(), k = key_(name); return sh.getLastRow() > 1 && sh.getRange(2, 3, sh.getLastRow() - 1, 1).getValues().some(r => key_(r[0]) === k); }
/* 從 attempts 重算一個人（只讀這個人那幾列的 JSON） */
function xpRebuild_(name) {
  const sh = attSheet_(), st = {}, list = []; let sig = [0, 0];
  if (sh.getLastRow() > 1) {
    const idx = attIdx_(name); sig = sigOf_(idx);   // 作答的記號（Sync.gs）
    idx.forEach(r => { try { list.push(attRead_(sh, r.row)); } catch (e) { } });
  }
  list.sort((x, y) => (x.date || 0) - (y.date || 0)).forEach(a => { try { xpFold_(st, a); } catch (e) { } });
  st.s = sig; return xpWrite_(name, st, xpFind_(name));
}
/* 交卷時呼叫（submit_ 新增一列之後） */
function xpAdd_(a, guess) {   // guess：排隊前先找好的列號，這裡只讀那一列核對名字，縮短占用時間
  const name = name_(a.who); if (!name || name === "未署名") return;
  let row = guess, v = row ? xpSheet_().getRange(row, 1, 1, 3).getValues()[0] : null;
  if (!v || key_(v[0]) !== key_(name)) { row = xpFind_(name); if (!row) return xpRebuild_(name); v = xpSheet_().getRange(row, 1, 1, 3).getValues()[0]; }
  let st = {}; try { st = JSON.parse(v[2] || "{}"); } catch (e) { st = {}; }
  const was = Array.isArray(st.s) ? st.s : null; xpFold_(st, a); st.s = was ? sigAdd_(was, String(a.id), 0) : sigOf_(attIdx_(name));
  const out = xpWrite_(name, st, row); if (was) out.p = was; return out;   // p：交卷前的記號，前端用來判斷中間有沒有別台交過
}
/* 交卷後才補上分數的那份（Code.gs 的 lateFix_）：只加差額，不重算整個人 */
function xpFix_(name, old, now) {
  const row = xpFind_(name); if (!row) { xpRebuild_(name); return; }
  let st = {}; try { st = JSON.parse(xpSheet_().getRange(row, 3).getValue() || "{}"); } catch (e) { xpRebuild_(name); return; }
  const ok = a => Object.keys(a.ans || {}).filter(i => a.ans[i] && a.ans[i].correct).length, acc = a => a.kind !== "vocab" && (a.qs || []).length >= 10 && a.total && a.score / a.total >= .8 ? 1 : 0;
  st.a = (st.a || 0) + xpAtt_(now) - xpAtt_(old);
  const days = st.days || (st.days = {}), k = xpDay_(now.date), d = days[k] || (days[k] = [0, 0, 0, 0, 0, 0, 0]);
  d[3] += ok(now) - ok(old); d[4] = Math.max(d[4], xpCombo_(now)); d[5] += acc(now) - acc(old);
  const was = Array.isArray(st.s) ? st.s : null; st.s = sigOf_(attIdx_(name));
  const out = xpWrite_(name, xpMock_(st, now), row); if (was) out.p = was; return out;
}
/* 讀一個人的經驗值（cardsync、whois 用），快取 10 分鐘 */
function xpGet_(name) {
  name = name_(name); if (!name) return { xp: 0, last: 0 };
  const c = CacheService.getScriptCache(), ck = "xpv:" + key_(name), hit = c.get(ck);
  if (hit) { const h = JSON.parse(hit); if (h.s) return h; }
  /* 沒有排隊也能讀（2026-12-27）：讀出來的列再核對一次名字；要重算（會寫入）才上鎖。還沒交過卷的人不用寫一列 */
  const row = xpFind_(name), v = row ? xpSheet_().getRange(row, 1, 1, 3).getValues()[0] : null; let out;
  if (v && key_(v[0]) === key_(name)) { let st = {}; try { st = JSON.parse(v[2] || "{}"); } catch (e) { } out = { xp: xpTotal_(name, st), last: st.last || 0, s: Array.isArray(st.s) ? st.s : sigOf_(attIdx_(name)) }; }
  else if (!row && !xpHas_(name)) out = { xp: xpTotal_(name, {}), last: 0, s: [0, 0] };
  else { const how = lockTake_(10000); if (!how) throw new Error("busy"); try { return xpRebuild_(name); } finally { lockFree_(how, true); } }
  try { c.put(ck, JSON.stringify(out), 600); } catch (e) { }
  return out;
}
/* 老師或刪紀錄後：讓這個人下次重算 */
function xpDrop_(name) {
  const row = xpFind_(name); if (row) xpSheet_().deleteRow(row);
  CacheService.getScriptCache().remove("xpv:" + key_(name));
}
/* 全部重算（老師代碼，POST xprebuild）：attempts 分段讀，一次寫回 */
function xpRebuildAll_(body) {
  const err = teacherErr_(body.teacherCode); if (err) return json_({ ok: false, error: err });
  const t0 = Date.now(), sh = attSheet_(), last = sh.getLastRow(), by = Object.create(null);
  for (let r = 2; r <= last; r += 300) {
    const n = Math.min(300, last - r + 1), v = sh.getRange(r, 2, n, ATT_REV - 1).getValues();
    v.forEach(row => { const name = name_(row[1]); if (!name || name === "未署名") return; const o = by[key_(name)] || (by[key_(name)] = { name: name, list: [], s: [0, 0] }); o.s = sigAdd_(o.s, String(row[0]), row[ATT_REV - 2]); try { o.list.push(JSON.parse(attText_(row, ATT_COL - 2))); } catch (e) { } });
  }
  const xs = xpSheet_(); if (xs.getLastRow() > 1) xs.deleteRows(2, xs.getLastRow() - 1);
  const rows = Object.keys(by).map(k => {
    const o = by[k], st = {}; o.list.sort((x, y) => (x.date || 0) - (y.date || 0)).forEach(a => { try { xpFold_(st, a); } catch (e) { } });   // 一份壞掉的紀錄不影響其他人
    st.s = o.s; CacheService.getScriptCache().remove("xpv:" + k);
    return [o.name, xpTotal_(o.name, st), JSON.stringify(st), new Date()];
  });
  if (rows.length) xs.getRange(2, 1, rows.length, 4).setValues(rows);
  return json_({ ok: true, people: rows.length, ms: Date.now() - t0 });
}
