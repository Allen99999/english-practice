/* ===== 同一個使用者跨裝置同步：作答紀錄、單字本、「已學會」（2026-12-28） =====
   1. 「記住了」不刪字，只存標記 store.wmark[名字][單字] = { t: 毫秒, known: 1 }；放回＝新的 t、不帶 known。兩台不一樣時逐字比 t，新的整筆為準。
      rm＝移出單字本；st、day 給之後的單字練習用，這裡只負責存和傳（格式＝後端 Sync.gs 的 wordsync）。
      標記之後考試又按到同一個字（v.last 比較新），就回到單字本，不用另外改標記。單字的 key 一律是 words.js 的原形。
   2. 抓回來的紀錄用作答 id 合併：不重複、不覆蓋；還沒上傳的不動；老師刪掉的只照後端明確列出的 id 刪。
   3. localStorage 滿了：已經在雲端的舊紀錄先拿掉 AI 回饋（slim），打開那一份再抓回來。還沒上傳的不動。 */
const hasOwn = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
const wkey = w => String(wordNow(w).k || "");

/* ---------- 已學會 ---------- */
function wmarks(who) { const M = store.wmark || (store.wmark = {}); return hasOwn(M, who) ? M[who] : (M[who] = {}); }
function wdone(who, k) {
  return wstate(who, k) === "known";
}
/* 這個字現在在哪裡："known" 已學會、"rm" 移出、"" 在單字本 */
function wstate(who, k) {
  const M = store.wmark || {}, x = hasOwn(M, who) && hasOwn(M[who], k) ? M[who][k] : null; if (!x || !x.known && !x.rm) return "";
  const VB = store.vocab[who], v = hasOwn(VB, k) ? VB[k] : null; return v && num(v.last) > num(x.t) ? "" : x.rm ? "rm" : "known";
}
const vocabLive = who => Object.values(vocabBook(who)).filter(v => !wstate(who, v.k));
const vocabDone = who => Object.values(vocabBook(who)).filter(v => wdone(who, v.k));
function wset(who, k, s, at) {
  const M = wmarks(who), o = hasOwn(M, k) ? M[k] : null, v = (store.vocab[who] || {})[k];
  const t = at || Math.max(Date.now(), o ? num(o.t) + 1 : 0, s && v ? num(v.last) + 1 : 0);   // 這台的時鐘比較慢也要算最新的
  const x = Object.assign({}, o, { t }); delete x.known; delete x.rm; if (s) x.known = 1;   // st、day 要一起留著：後端是整筆取代
  M[k] = x; wpend(who)[k] = t;
}
/* 變化形併回原形時（words.js 的 vocabBook），標記也跟著併：時間新的為準 */
function wmFold(who) {
  if (!hasOwn(store.wmark, who)) return; const M = wmarks(who), P = wpend(who);
  Object.keys(M).forEach(k => { const x = M[k], n = wkey({ k, ph: hasOwn(PHR, k) }); if (!n || n === k) return;
    const o = hasOwn(M, n) ? M[n] : null; if (!o || num(x.t) > num(o.t)) { M[n] = x; if (hasOwn(P, k)) P[n] = num(x.t); } delete M[k]; delete P[k]; });
}
/* 還沒傳上去的標記 */
function wpend(who) { const P = store.wmPend || (store.wmPend = {}); return hasOwn(P, who) ? P[who] : (P[who] = {}); }
/* 雲端的標記合併進來，回傳有沒有變。時間一樣時以「沒有 known」為準（和後端同一條規則，兩台才會得到同樣的結果） */
function wmerge(who, inc) {
  if (!isObj(inc)) return false; const M = wmarks(who), P = wpend(who); let ch = false;
  Object.keys(inc).forEach(k0 => {
    const x = inc[k0]; if (k0 === "__proto__" || !isObj(x)) return;
    const k = hasOwn(M, k0) ? k0 : wkey({ k: k0, ph: hasOwn(PHR, k0) }), t = num(x.t), o = hasOwn(M, k) ? M[k] : null; if (!k || !t) return;
    const y = { t }; ["known", "st", "day", "rm"].forEach(f => { const n = Math.floor(num(x[f] === true ? 1 : x[f])); if (n > 0) y[f] = n; });
    if (o && (num(o.t) > t || num(o.t) === t && !(o.known && !y.known))) return;
    M[k] = y; if (hasOwn(P, k)) delete P[k]; ch = true;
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
const attMine = who => { const k = nameKey(who); return store.attempts.filter(a => nameKey(a.who) === k); };
const inOutbox = id => (store.outbox || []).some(x => x.id === id);
/* 完整版補進精簡版：這台的分數、老師批改照舊，只把 AI 回饋放回去 */
function attFill(o, a) {
  Object.keys(a.ans || {}).forEach(i => { const L = (o.ans || {})[i], F = a.ans[i]; o.ans[i] = L ? Object.assign({}, F, L, { resp: F.resp }, F.aiSent ? { aiSent: F.aiSent } : {}) : F; });
  if (a.words && !o.words) o.words = a.words; delete o.slim;
}
/* 雲端那份比較新（別台補過分數）：換掉內容；老師改過的分數先留著，之後取回批改時會再對一次 */
function attSwap(o, a) {
  const was = o.ans || {}, marks = {}; Object.keys(was).forEach(i => { if (was[i].tmark) marks[i] = num(was[i].pts); });
  ["ans", "score", "total", "words", "maxCombo", "duration", "hints", "rev"].forEach(k => { if (a[k] !== undefined) o[k] = a[k]; });
  if (a.late) o.late = a.late; else delete o.late; if (a.slim) o.slim = 1; else delete o.slim;
  if (Object.keys(marks).length) { delete o.origScore; delete o.origTotal; applyMarks(o, marks); }
}
/* 回傳新增、更新了幾筆；一律先過 cleanAtts */
function attMerge(list, who) {
  const at = new Map(store.attempts.map(a => [a.id, a])); let n = 0, ch = 0, skip = 0;
  cleanAtts(list).forEach(a => {
    if (!a.id) return; if (who && nameKey(a.who) !== nameKey(who)) return; if (who) a.who = who;   // Kevin／kevin 是同一個人
    const o = at.get(a.id);
    if (o) {
      o.up = 1;
      if (num(a.rev) > num(o.rev) || o.late && !a.late) { if (inOutbox(o.id)) { skip++; return; } attSwap(o, a); ch++; }   // 這台還有分數沒補上去：先不換，下次再抓
      else if (o.slim && !a.slim) { attFill(o, a); ch++; }
      return;
    }
    if (attForgot(a.who, a.id)) return;
    a.up = 1; a.far = 1; at.set(a.id, a);   // far：別台做的，還在批改中的題目由那一台接著等（aigrade.js 的 lateResume）
     store.attempts.push(a); n++;
    vocabFrom(hasOwn(store.vocab, a.who) ? store.vocab[a.who] : (store.vocab[a.who] = {}), a);
  });
  if (n) store.attempts.sort((a, b) => b.date - a.date);
  return { n, ch, skip };
}
/* 老師刪掉的紀錄（後端明確列出的 id）：還沒上傳的、正在看的不動（skip，下次再刪） */
function attDrop(who, ids) {
  const G = new Set((Array.isArray(ids) ? ids : []).map(String)), k = nameKey(who); let n = 0, skip = 0; if (!G.size) return { n, skip };
  store.attempts = store.attempts.filter(a => { if (!G.has(String(a.id)) || nameKey(a.who) !== k || inOutbox(a.id)) return true; if (view === "result" && viewArg === a.id) { skip++; return true; } n++; return false; });
  return { n, skip };
}

/* ---------- 儲存空間 ---------- */
/* 精簡版（和後端 Sync.gs 的 slim_ 同一套）：AI 回饋裡超過 40 字的文字變成空字串；分數、學生的答案、錯誤清單（錯誤日誌要用）都留著 */
function slimAi(x, key) {
  if (typeof x === "string") return x.length > 40 ? "" : x; if (!x || typeof x !== "object" || key === "errors") return x;
  if (Array.isArray(x)) return x.map(y => slimAi(y, "")); const o = {}; Object.keys(x).forEach(k => { o[k] = slimAi(x[k], k); }); return o;
}
function attSlim(a) {
  Object.values(a.ans || {}).forEach(x => { const r = x && x.resp; if (isObj(r)) ["ai", "report", "rewrites"].forEach(k => { if (r[k] && typeof r[k] === "object") r[k] = slimAi(r[k], k); }); });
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

/* ---------- 和後端對（Sync.gs） ---------- */
/* store.syncV[名字]＝{ att 作答的記號, wv 單字的記號 }，和 cardsync 回的一樣就不用再送請求。後端還是舊版（沒有這兩個欄位）＝先不同步 */
function syncV(who) { const M = store.syncV || (store.syncV = {}), k = nameKey(who); return hasOwn(M, k) ? M[k] : (M[k] = {}); }
/* 交卷、補分數的回應：這台之前的記號接得上（p）才直接換新，接不上就下次再抓 */
function attAck(a, j) {
  const o = store.attempts.find(x => x.id === a.id); if (o) { o.up = 1; if (a.fix && num(j.rev)) o.rev = num(j.rev); }
  const v = syncV(a.who); if (j.att && j.att.v && v.att !== undefined && j.att.p === v.att) v.att = j.att.v;
}
const pullBusy = new Set();
/* 抓這台缺的紀錄：每一批先存好再要下一批，斷線了下次只抓還缺的 */
async function attPull(who) {
  const key = nameKey(who); if (pullBusy.has(key)) return 0; pullBusy.add(key); let got = 0;
  try {
    for (let k = 0, skip = 0; k < 30; k++) {
      const have = {}; Object.keys((store.attGone || {})[key] || {}).forEach(id => { have[id] = 9e15; }); attMine(who).slice(0, 4400).forEach(a => { have[a.id] = num(a.rev); });
      const j = await postSync({ action: "attpull", name: who, code: store.codes[who], have }, 90000);
      const r = attMerge((Array.isArray(j.items) ? j.items : []).filter(x => isObj(x) && isObj(x.att)).map(x => Object.assign(x.att, { id: x.id, rev: num(x.rev) })), who), d = attDrop(who, j.gone);
      got += r.n + r.ch + d.n; skip += r.skip + d.skip;
      if (!j.more) { if (!skip && j.att && j.att.v) syncV(who).att = j.att.v; attAllUp(who, j.att); }
      if (r.n + r.ch + d.n) { save(true); dsRefresh(); }
      if (!j.more || !(r.n + r.ch)) break;   // 沒有進展就停，不要一直問
    }
    save(true);
  } finally { pullBusy.delete(key); }
  return got;
}
/* 全部抓完後，這台的份數和雲端一樣多＝這台的每一份雲端都有（空間不夠時才可以放心精簡） */
function attAllUp(who, att) { const L = attMine(who).filter(a => !inOutbox(a.id)); if (att && L.length + Object.keys((store.attGone || {})[nameKey(who)] || {}).length === num(att.n)) L.forEach(a => { a.up = 1; }); }

/* 單字標記：只送上次之後動過的字 */
const WORD_KEY = /^[A-Za-z\u00C0-\u024F][A-Za-z0-9\u00C0-\u024F '\u2019.,\/()&\u2026-]{0,59}$/;
let wBusy = false, wTimer = 0;
async function wordSync(who) {
  if (wBusy || !SYNC_ON || !store.codes[who]) return; wBusy = true;
  try {
    for (let r = 0; r < 6; r++) {
      const P = wpend(who), M = wmarks(who), V = syncV(who), words = {}; Object.keys(P).forEach(k => { if (!hasOwn(M, k) || !WORD_KEY.test(k)) delete P[k]; });
      Object.keys(P).slice(0, 900).forEach(k => { words[k] = Object.assign({}, M[k]); });
      const j = await postSync({ action: "wordsync", name: who, code: store.codes[who], wv: num(V.wv), words }, 30000);
      Object.keys(words).forEach(k => { if (P[k] === words[k].t) delete P[k]; });   // 送出之後又按過的留著，下一輪再送
      const ch = wmerge(who, j.words); V.wv = num(j.wv); save(true); if (ch) dsRefresh();
      if (!Object.keys(P).length) break;
    }
  } finally { wBusy = false; }
}
/* 停手 10 秒後送；切到背景時馬上送。失敗就留著，下次開站或切回來再送 */
function wpushSoon(ms) { clearTimeout(wTimer); wTimer = setTimeout(wpushNow, ms === undefined ? 10000 : ms); }
async function wpushNow() {
  clearTimeout(wTimer); for (const who of Object.keys(store.codes || {})) if (syncV(who).wv !== undefined && Object.keys(wpend(who)).length) { try { await wordSync(who); } catch (e) { } }
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") wpushNow(); });

/* cardsync 問完之後（sync.js 的 syncCards）：記號有變才抓。背景執行，不擋畫面 */
async function devSync(who, j) {
  if (!store.codes[who]) return;
  const V = syncV(who);
  if (j.wv !== undefined) { const first = V.wv === undefined; if (first) V.wv = 0; if (num(j.wv) !== num(V.wv) || Object.keys(wpend(who)).length) { try { await wordSync(who); } catch (e) { } } }
  if (j.att && j.att.v && j.att.v !== V.att) { try { if (await attPull(who) && (store.rosterOk || {})[nameKey(who)]) pullMyReviews(true); } catch (e) { } }
}

/* ---------- 打開精簡版的紀錄：先抓完整內容再畫 ---------- */
const slimSt = {};   // id → load／fail／skip
function slimHTML(att) {
  if (!att.slim || slimSt[att.id] === "skip") return "";
  const who = Object.keys(store.codes || {}).find(n => nameKey(n) === nameKey(att.who)); if (!who || typeof SYNC_ON === "undefined" || !SYNC_ON) return "";
  if (!slimSt[att.id]) { slimSt[att.id] = "load"; setTimeout(() => slimFetch(att.id, who), 0); }
  const m = attMark(att), bad = slimSt[att.id] === "fail";
  return `<section class="view"><div class="row" style="justify-content:space-between"><button class="btn ghost" data-act="tab" data-v="${esc(resultBack)}">${I.chevL}${resultBack === "teacher" ? "總覽" : "紀錄"}</button><span class="muted" style="font-size:14px">${fmtDate(att.date)}</span></div>
  <div><div class="eyebrow">作答結果・作答人 <span style="text-transform:none;letter-spacing:0">${esc(att.who)}</span></div><h1 class="large-title" style="font-size:clamp(24px,5vw,34px)">${esc(att.title)}</h1><p class="subtitle">成績 ${esc(m.txt)}${m.name ? `（${esc(m.name)}）` : ""}</p></div>
  <div class="glass card" style="display:flex;flex-direction:column;gap:14px">${bad ? `<div><b>完整的批改內容還沒載入</b><div class="muted" style="font-size:14px;margin-top:4px">目前連不上。成績和你的答案都在，只有 AI 的詳細說明要連線才看得到。</div></div>
  <div class="row"><button class="btn primary" data-act="slim-retry" data-id="${esc(att.id)}">再試一次</button><button class="btn" data-act="slim-skip" data-id="${esc(att.id)}">先看成績和答案</button></div>`
    : `<div class="ai-busy" role="status"><span class="ai-spin"></span><div><b>正在載入完整的批改內容…</b><div class="muted" style="font-size:13.5px">大約幾秒鐘。</div></div></div>`}</div></section>`;
}
async function slimFetch(id, who) {
  let ok = false;
  try { const j = await postSync({ action: "attget", name: who, code: store.codes[who], id }, 45000), a = cleanAtts([j.att])[0], o = store.attempts.find(x => x.id === id);
    if (a && !a.slim && o) { a.id = id; a.rev = num(j.rev); if (a.rev > num(o.rev) && !inOutbox(id)) attSwap(o, a); else attFill(o, a); ok = true; save(true); } }
  catch (e) { if (e.server && e.message === "no such attempt") { slimSt[id] = "skip"; ok = null; } }
  if (ok) delete slimSt[id]; else if (ok === false) slimSt[id] = "fail";
  if (view === "result" && viewArg === id) rerenderKeep();
}
document.addEventListener("click", e => { const b = e.target.closest('[data-act="slim-retry"],[data-act="slim-skip"]'); if (!b) return; if (b.dataset.act === "slim-skip") slimSt[b.dataset.id] = "skip"; else delete slimSt[b.dataset.id]; rerenderKeep(); });

wmBackfill();
