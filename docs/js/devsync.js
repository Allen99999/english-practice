/* ===== 同一個使用者跨裝置同步：作答紀錄、單字本、「已學會」（2026-12-28） =====
   1. 「記住了」不刪字，只存標記 store.wmark[名字][單字] = { s: 1 已學會／0 放回, t: 毫秒 }；兩台不一樣時，時間新的為準。
      標記之後考試又按到同一個字（v.last 比較新），就回到單字本，不用另外改標記。單字的 key 一律是 words.js 的原形。
   2. 抓回來的紀錄用作答 id 合併：不重複、不覆蓋；還沒上傳的不動；老師刪掉的只照後端明確列出的 id 刪。
   3. localStorage 滿了：已經在雲端的舊紀錄先拿掉 AI 回饋（slim），打開那一份再抓回來。還沒上傳的不動。 */
const hasOwn = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
const wkey = w => String(wordNow(w).k || "");

/* ---------- 已學會 ---------- */
function wmarks(who) { const M = store.wmark || (store.wmark = {}); return hasOwn(M, who) ? M[who] : (M[who] = {}); }
function wdone(who, k) {
  const M = store.wmark || {}, x = hasOwn(M, who) && hasOwn(M[who], k) ? M[who][k] : null; if (!x || x.s !== 1) return false;
  const VB = store.vocab[who], v = hasOwn(VB, k) ? VB[k] : null; return !(v && num(v.last) > num(x.t));
}
const vocabLive = who => Object.values(vocabBook(who)).filter(v => !wdone(who, v.k));
const vocabDone = who => Object.values(vocabBook(who)).filter(v => wdone(who, v.k));
function wset(who, k, s, at) {
  const M = wmarks(who), o = hasOwn(M, k) ? M[k] : null, v = (store.vocab[who] || {})[k];
  const t = at || Math.max(Date.now(), o ? num(o.t) + 1 : 0, s && v ? num(v.last) + 1 : 0);   // 這台的時鐘比較慢也要算最新的
  M[k] = Object.assign({}, o, { s: s ? 1 : 0, t }); wpend(who)[k] = t;
}
/* 變化形併回原形時（words.js 的 vocabBook），標記也跟著併：時間新的為準 */
function wmFold(who) {
  if (!hasOwn(store.wmark, who)) return; const M = wmarks(who), P = wpend(who);
  Object.keys(M).forEach(k => { const x = M[k], n = wkey({ k, ph: hasOwn(PHR, k) }); if (!n || n === k) return;
    const o = hasOwn(M, n) ? M[n] : null; if (!o || num(x.t) > num(o.t)) { M[n] = x; if (hasOwn(P, k)) P[n] = num(x.t); } delete M[k]; delete P[k]; });
}
/* 還沒傳上去的標記 */
function wpend(who) { const P = store.wmPend || (store.wmPend = {}); return hasOwn(P, who) ? P[who] : (P[who] = {}); }
/* 雲端的標記合併進來，回傳有沒有變。時間一樣時以「留在單字本」為準（兩台才會得到同樣的結果） */
function wmerge(who, inc) {
  if (!isObj(inc)) return false; const M = wmarks(who), P = wpend(who); let ch = false;
  Object.keys(inc).forEach(k0 => {
    const x = inc[k0]; if (k0 === "__proto__" || !isObj(x)) return;
    const k = hasOwn(M, k0) ? k0 : wkey({ k: k0, ph: hasOwn(PHR, k0) }), t = num(x.t), s = num(x.s) === 1 ? 1 : 0, o = hasOwn(M, k) ? M[k] : null; if (!k || !t) return;
    if (o && (num(o.t) > t || num(o.t) === t && (o.s === s || o.s === 0))) return;
    M[k] = Object.assign({}, o, { s, t }); if (hasOwn(P, k)) delete P[k]; ch = true;
  });
  return ch;
}

/* ---------- 紀錄裡的生字 → 單字本 ---------- */
function vocabFrom(VB, a, only) {
  Object.values(a.words || {}).forEach(w0 => {
    const w = wordNow(w0), k = String(w.k || ""); if (!k || k === "__proto__" || only && !only.has(k)) return;
    const v = hasOwn(VB, k) ? VB[k] : (VB[k] = { k, pos: w.pos, zh: w.zh, ph: !!w.ph, surf: w.surf || null, n: 0, ctx: [], ok: 0, miss: 0, first: a.date });
    v.n = num(v.n) + 1; v.last = Math.max(num(v.last), num(a.date)); v.first = Math.min(num(v.first) || num(a.date), num(a.date)); v.ctx = Array.isArray(v.ctx) ? v.ctx : [].concat(v.ctx || []);
    if (w.ctx && !v.ctx.includes(w.ctx)) v.ctx.push(w.ctx); v.ctx = v.ctx.slice(0, 3);
  });
  if (a.kind === "vocab") (a.qs || []).forEach((q, i) => {
    const k = isObj(q) ? wkey({ k: q.word }) : "", v = hasOwn(VB, k) && (!only || only.has(k)) ? VB[k] : null, r = (a.ans || {})[i]; if (v && r) r.correct ? v.ok = num(v.ok) + 1 : v.miss = num(v.miss) + 1; });
}
/* 舊版按「記住了」是直接刪字：這台的紀錄裡有、單字本沒有的字＝以前按過。只做一次，而且一定要在抓雲端紀錄之前，
   只看這台原本就有的紀錄。標記時間＝最後一次按到這個字之後，別台後來又按到的字才會回到單字本。 */
function wmBackfill() {
  if (store.wmBack) return; let n = 0;
  const by = new Map(); store.attempts.forEach(a => { const who = a.who || "未署名"; (by.get(who) || by.set(who, []).get(who)).push(a); });
  by.forEach((atts, who) => {
    if (who === "__proto__") return; const VB = hasOwn(store.vocab, who) ? vocabBook(who) : (store.vocab[who] = {}), gone = new Map();
    atts.forEach(a => Object.values(a.words || {}).forEach(w => { const k = wkey(w); if (k && k !== "__proto__" && !hasOwn(VB, k)) gone.set(k, Math.max(gone.get(k) || 0, num(a.date))); }));
    if (!gone.size) return; const only = new Set(gone.keys());
    atts.forEach(a => vocabFrom(VB, a, only)); gone.forEach((t, k) => { wset(who, k, 1, t + 1); n++; });
  });
  store.wmBack = 1; save(true); return n;
}

/* ---------- 紀錄合併 ---------- */
/* 這台自己刪掉的紀錄：雲端還有，記住 id 才不會又被抓回來 */
function attForget(att) { const k = nameKey(att.who), G = store.attGone || (store.attGone = {}), g = hasOwn(G, k) ? G[k] : (G[k] = {}); g[att.id] = Date.now(); const ids = Object.keys(g); if (ids.length > 500) ids.sort((x, y) => g[x] - g[y]).slice(0, ids.length - 500).forEach(x => delete g[x]); }
const attForgot = (who, id) => hasOwn((store.attGone || {})[nameKey(who)], id);
const inOutbox = id => (store.outbox || []).some(x => x.id === id);
/* 完整版補進精簡版：這台的分數、老師批改照舊，只把 AI 回饋放回去 */
function attFill(o, a) {
  Object.keys(a.ans || {}).forEach(i => { const L = (o.ans || {})[i], F = a.ans[i]; o.ans[i] = L ? Object.assign({}, F, L, { resp: F.resp }, F.aiSent ? { aiSent: F.aiSent } : {}) : F; });
  if (a.words && !o.words) o.words = a.words; delete o.slim;
}
/* 回傳新增了幾筆；一律先過 cleanAtts */
function attMerge(list, who) {
  const at = new Map(store.attempts.map(a => [a.id, a])); let n = 0, ch = 0;
  cleanAtts(list).forEach(a => {
    if (!a.id) return; if (who && nameKey(a.who) !== nameKey(who)) return; if (who) a.who = who;   // Kevin／kevin 是同一個人
    const o = at.get(a.id);
    if (o) {
      o.up = 1;
      if (o.late && !a.late && !inOutbox(o.id)) { o.ans = a.ans; o.score = a.score; delete o.late; if (a.slim) o.slim = 1; else delete o.slim; ch++; }   // 這台還停在「批改中」、別台已經補好分數
      else if (o.slim && !a.slim) { attFill(o, a); ch++; }
      return;
    }
    if (attForgot(a.who, a.id)) return;
    a.up = 1; at.set(a.id, a); store.attempts.push(a); n++;
    vocabFrom(hasOwn(store.vocab, a.who) ? store.vocab[a.who] : (store.vocab[a.who] = {}), a);
  });
  if (n) store.attempts.sort((a, b) => b.date - a.date);
  return { n, ch };
}
/* 老師刪掉的紀錄（後端明確列出的 id）：還沒上傳的、正在看的不動 */
function attDrop(who, ids) {
  const G = new Set((ids || []).map(String)), k = nameKey(who), n0 = store.attempts.length;
  store.attempts = store.attempts.filter(a => !(G.has(String(a.id)) && nameKey(a.who) === k && !inOutbox(a.id) && !(view === "result" && viewArg === a.id)));
  return n0 - store.attempts.length;
}

/* ---------- 儲存空間 ---------- */
/* 拿掉 AI 回饋裡的長文字；分數、錯誤清單（錯誤日誌要用）留著 */
function attSlim(a) {
  Object.values(a.ans || {}).forEach(x => { const r = x && x.resp; if (!isObj(r)) return;
    if (isObj(r.ai)) { const ai = {}; Object.keys(r.ai).forEach(k => { const v = r.ai[k]; if (k === "errors" || typeof v === "number" || typeof v === "boolean" || typeof v === "string" && v.length <= 40) ai[k] = v; }); r.ai = ai; }
    if (r.report) delete r.report; });
  a.slim = 1;
}
let saveWarnAt = 0;
/* 存不下時（app.js 的 save）：set(要跳過的欄位) 會再存一次，成功回 true */
function saveRescue(set) {
  if (store.imported && set({ imported: 1, reviews: 1, tBugs: 1, remoteAt: 1 })) return true;   // 老師裝置：全班的紀錄可以重新載入，只放在記憶體
  const c = store.attempts.filter(a => a.up && !a.slim && !a.late && a.id !== justFinished && !(view === "result" && viewArg === a.id) && !inOutbox(a.id) && Object.values(a.ans || {}).some(x => isObj(x.resp) && (x.resp.ai || x.resp.report))).sort((x, y) => x.date - y.date);
  while (c.length) { c.splice(0, Math.max(1, Math.ceil(c.length / 4))).forEach(attSlim); if (set()) return true; }
  if (Date.now() - saveWarnAt > 600000) { saveWarnAt = Date.now(); setTimeout(() => toast("這台裝置的儲存空間滿了，新的紀錄可能存不下來。請先不要關掉網頁，等成績上傳完成。")); }
  return false;
}

/* ---------- 畫面 ---------- */
/* 同步完只更新首頁、紀錄頁、單字本；作答中、正在打字、開著視窗時先不動，等有空再更新 */
let dsDirty = false;
function dsRefresh() {
  const f = document.activeElement, typing = f && (f.isContentEditable || f.tagName === "TEXTAREA" || f.tagName === "INPUT" && !/^(checkbox|radio|button|range)$/.test(f.type));
  if (!["home", "hist", "vocab"].includes(view)) { dsDirty = false; return; }   // 其他頁面不用更新，切過去時本來就會重畫
  if (typing || document.getElementById("scrim") || document.querySelector(".ae-scrim")) { dsDirty = true; return; }
  dsDirty = false; rerenderKeep();
}
["focusout", "click"].forEach(n => document.addEventListener(n, () => { if (dsDirty) setTimeout(() => { if (dsDirty) dsRefresh(); }, 500); }));

wmBackfill();
