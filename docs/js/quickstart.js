/* 註冊完直接開始寫題（2026-12-25）：
   選完角色 → 「登記完成」＋「你要考什麼？」同一個畫面（qsSheet）→ 點一個考試馬上寫 5 題（qsStart）→ 結果頁給下一步（qsNextHTML）。
   - 5 題只抽很快能作答的短題：不放作文、口說、聽力（很多人手機靜音）和十格的長題組。各考試抽什麼在 QS_MIX，太長的由 QS_MAX 擋掉（2026-12-27）。
   - 選過的考試記成首頁預設（qsRemember）。
   - 已經登記、但一題都沒寫過的人，下次開站也會看到（qsMaybe：每天最多一次、總共最多 3 次；按「我自己選」或關掉都算一次）。 */
const QS_MIX = {   // [細項, 題數]；"mc"＝不分細項的單選題（國中翰林）
  jh: { 5: [["mc", 5]], 10: [["mc", 10]] },
  cap: { 5: [["r1", 5]], 10: [["r1", 4], ["r2", 6]] },
  gsat: { 5: [["v", 5]], 10: [["v", 5], ["c", 5]] },
  tcte: { 5: [["v", 3], ["d", 2]], 10: [["v", 3], ["d", 3], ["c", 4]] },
  "gept-e": { 5: [["g1", 5]], 10: [["g1", 6], ["g2", 4]] },
  "gept-i": { 5: [["r1", 5]], 10: [["r1", 5], ["r2", 5]] },
  toeic: { 5: [["p5", 5]], 10: [["p5", 6], ["p6", 4]] },
  toefl: { 5: [["w1", 2], ["r2", 3]], 10: [["r2", 5], ["r3", 5]] },
  ielts: { 5: [["r1", 5]], 10: [["r1", 10]] }   // 雅思沒有單題，從一篇閱讀裡取幾題（見 qsPick）
};
/* 5 題的長度上限（題目＋選項＋文章的英文字數）：[單題, 題組]。以後新增的長題也不會抽進來；全部超過時才不管上限 */
const QS_MAX = [100, 265];
/* 雅思 5 題只顯示用得到的段落（整篇 850 字以上，新用戶讀不完）：qs＝題號、ps＝第幾段。每一題的答案都要在這幾段裡 */
const QS_CUT = { rp7: { qs: [1, 2, 5, 6, 7], ps: [1, 3] }, rp6: { qs: [8, 9, 11, 12, 13], ps: [2, 6, 7] } };
const qsCutRefs = (id, qs) => qs.map(n => `ielts:${id}-${n}`);
/* 這份快速練習的這篇文章只顯示哪幾段；不是節錄（例如把整篇寫完）回 null */
function qsCut(g, sess) {
  const c = sess && sess.quick && QS_CUT[g.id]; if (!c) return null;
  const ok = qsCutRefs(g.id, c.qs); return sess.qs.filter(r => r.startsWith(`ielts:${g.id}-`)).every(r => ok.includes(r)) ? c.ps : null;
}
const QS_ORDER = [["jh", "國中英語", "翰林版"], ["cap", "國中會考", "英語"], ["gsat", "高中學測", "英文"], ["tcte", "統測", "四技二專"], ["gept-e", "英檢初級", "GEPT"], ["gept-i", "英檢中級", "GEPT"], ["toeic", "多益", "TOEIC"], ["toefl", "托福", "TOEFL iBT"], ["ielts", "雅思", "IELTS"]];
const qsKey = b => QS_MIX[b.id] ? b.id : /翰林/.test((b.publisher || "") + (b.range || "")) ? "jh" : null;
const qsVols = () => BANKS.filter(b => !b.hidden && qsKey(b) === "jh").sort((a, b) => (a.grade || 0) - (b.grade || 0));
const qsAll = b => unitsFor({ banks: [b.id], tags: Object.keys(b.tags), types: TYPE_ORDER });
const qsMc = u => u.refs.every(r => QX[r] && QX[r].q.type === "mc");
const qsWc = s => (String(s || "").replace(/<[^>]+>/g, " ").match(/[A-Za-z0-9'’-]+/g) || []).length;
const qsLen = u => { const g = QX[u.refs[0]].group; return (g ? qsWc([].concat(g.passage || "").join(" ")) : 0) + u.refs.reduce((n, r) => { const q = QX[r].q; return n + qsWc(q.stem) + qsWc(q.box) + qsWc((q.opts || []).join(" ")); }, 0); };
const qsShort = u => qsLen(u) <= QS_MAX[QX[u.refs[0]].group ? 1 : 0] && u.refs.every(r => (QX[r].q.tiles || []).length <= 6);

/* 抽題：沒做過的優先；題組整組出，放不下就換小一點的 */
function qsPick(b, n, who) {
  const mix = (QS_MIX[qsKey(b)] || {})[n]; if (!mix) return [];
  const tiles = u => u.tag === "w1" && b.id === "toefl" && QX[u.refs[0]].q.type === "scramble";   // 托福的短句重組：點字卡就能作答
  const pool = freshFirst(qsAll(b).filter(u => qsMc(u) || tiles(u)), seenRefs(who), drawnOf(who)), out = [];
  mix.forEach(([tag, k]) => {
    let l = pool.filter(u => tag === "mc" ? u.refs.length === 1 && u.type === "mc" : u.tag === tag);
    if (n === 5 && b.id !== "ielts") { const s = l.filter(qsShort); if (qsFill(s, k).length) l = s; }
    if (b.id === "ielts") {
      if (k === 5) {   // 先出節錄的（QS_CUT）；都寫過了才出整篇的
        const done = seenRefs(who), cut = Object.keys(QS_CUT).map(id => qsCutRefs(id, QS_CUT[id].qs)).filter(l => l.every(r => QX[r])), nw = cut.filter(l => !l.some(r => done.has(r)));
        if (nw.length) { out.push(...nw[Math.floor(Math.random() * nw.length)]); return; }
      }
      // 5 題：同一篇裡連續的 True／False／Not Given（三選一，不出配對標題）；10 題：一篇的前 10 題
      const all = freshFirst(qsAll(b).filter(u => /^r/.test(u.tag)), seenRefs(who), drawnOf(who)), mc = r => QX[r].q.type === "mc", tf = r => mc(r) && QX[r].q.opts.length === 3;
      const l = all.map(u => u.refs.filter(k === 5 ? tf : mc)).find(x => x.length >= k); if (l) out.push(...l.slice(0, k)); return; }
    qsFill(l, k).forEach(u => out.push(...u.refs));
  });
  return out;
}
/* 從前面（沒做過的）開始拿，剛好湊到 k 題 */
function qsFill(list, k) {
  const go = (i, left) => {
    if (!left) return [];
    for (let j = i; j < list.length; j++) { const s = list[j].refs.length; if (s > left) continue; const r = go(j + 1, left - s); if (r) return [list[j], ...r]; if (s === 1) break; }
    return null;
  };
  return go(0, k) || [];
}

function qsRemember(b) {
  const sel = store.sel, fam = typeof coverOf === "function" && coverOf(b);
  Object.assign(sel, { banks: [b.id], tags: Object.keys(b.tags), types: TYPE_ORDER.slice(), multi: false, mode: "custom", gMock: 0, count: 10 });
  if (fam) { store.ui = store.ui || {}; store.ui.cvFam = fam.id; store.ui["cvLast:" + fam.id] = b.id; }
  save(true);
}
/* 點了考試（或冊別）：登記好了就開始；還在登記就先記著 */
let qsPend = null;
function qsGo(btn, box, who) {
  if (!box.classList.contains("wait")) { store.who = who; qsStart(btn.dataset.id, 5); return; }
  qsPend = btn.dataset.id;
  box.querySelectorAll(".pend").forEach(x => x.classList.remove("pend")); btn.classList.add("pend");
  const s = box.querySelector(".qs-code small"); if (s) s.textContent = "登記好就馬上開始…";
}
function qsUnpend(box) {   // 改看冊別、退回：先前點的考試不算
  if (!qsPend) return; qsPend = null;
  const s = box.querySelector(".qs-code small"); if (s && box.classList.contains("wait")) s.textContent = "正在登記你的名字…";
}
function qsStart(id, n, refs) {
  const b = bankById(id), who = store.who; if (!b || !who) return;
  refs = refs || qsPick(b, n, who); if (!refs.length) { toast("這個範圍沒有題目"); return; }
  const run = () => {
    closeSheet(); qsRemember(b); markDrawn(refs, who); DRAW = null;
    qsShield = Date.now() + 450;
    newSession(refs, { kind: "exam", title: `${scopeTitle(b)}・快速練習`, banks: [b.id], quick: true, who });
  };
  if (typeof ensureCode === "function" && !store.codes[who]) ensureCode(who).then(ok => { if (ok) run(); }); else run();
}

/* 連點兩下：第二下會落在剛出現的題目上，變成亂選答案。開始後 0.45 秒內的點擊一律不算 */
let qsShield = 0;
document.addEventListener("click", e => { if (Date.now() < qsShield && e.isTrusted) { e.stopPropagation(); e.preventDefault(); } }, true);

/* ===== 畫面：登記完成＋你要考什麼 ===== */
const QS_IC = {
  gauge: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17a8 8 0 1 1 16 0M12 17l4-5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.7" fill="currentColor"/></svg>`,
  sliders: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h9M18 8h2M4 16h2M11 16h9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="15.5" cy="8" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.5" cy="16" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
  ok: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
};
/* mode："new"＝剛登記（code 還沒回來時先顯示「登記中」）、"back"＝登記過但還沒寫過題、"switch"＝結果頁換考試 */
function qsSheet(who, mode, code) {
  const open = document.querySelector(".qs");
  if (open && open.dataset.who === who && mode === "new" && code && open.querySelector(".qs-code")) {   // 代碼回來了：只補上代碼，不重畫（不會再跳一次動畫）
    open.classList.remove("wait"); open.querySelector(".qs-code").outerHTML = qsCodeHTML(who, code);
    open.querySelectorAll("[disabled]").forEach(x => x.disabled = false); $("#scrim").onDismiss = () => qsSkip(who);
    const p = qsPend; qsPend = null; if (p) { store.who = who; qsStart(p, 5); toast(`你的個人代碼是 ${code}，在「設定」可以查看和修改`); }   // 登記好之前就點了考試：現在開始
    return;
  }
  qsPend = null;
  const wait = mode === "new" && !code;   // 還在登記：考試可以先點（qsPend 記著，登記好就開始），其他兩顆等登記好才能按
  sheet(`<div class="qs${wait ? " wait" : ""}" data-who="${esc(who)}" data-mode="${mode}">${mode === "new" ? qsCodeHTML(who, code) : ""}
    <div class="qs-head"><h3>你要考什麼？</h3><p class="muted">${mode === "switch" ? "選一個，馬上寫 5 題。" : "選一個就開始，先寫 5 題，大約 3 分鐘。"}</p></div>
    <div class="qs-body">${qsGridHTML()}</div>
    <div class="qs-foot">${mode === "switch" ? "" : `<button class="qs-alt" data-act="qs-test" ${wait ? "disabled" : ""}>${QS_IC.gauge}<span><b>還不確定</b><small>先測程度，10 題</small></span></button>`}
      <button class="qs-alt" data-act="qs-self" ${wait ? "disabled" : ""}>${QS_IC.sliders}<span><b>我自己選</b><small>到首頁設定範圍</small></span></button></div></div>`);
  const sc = $("#scrim"); sc.classList.add("qs-scrim"); sc.onDismiss = wait ? () => { } : () => qsSkip(who);
}
function qsCodeHTML(who, code) {
  return `<div class="qs-code"><span class="qs-ok">${QS_IC.ok}</span><div class="qs-ct"><small>${code ? "登記完成，記下代碼" : "正在登記你的名字…"}</small>
    <div><span class="qs-nm">${esc(who)}</span><span class="qs-cv">${code ? esc(code) : "······"}</span></div></div>
    ${code ? `<div class="qs-cb"><button class="btn sm" data-act="cs-copy" data-code="${esc(code)}">複製</button><button class="btn sm ghost" data-act="cs-edit" data-n="${esc(who)}">修改</button></div>` : ""}</div>`;
}
function qsGridHTML() {
  const art = id => (typeof COVERS !== "undefined" && (COVERS.find(c => c.id === id) || {}).art) || "";
  return `<div class="qs-grid">${QS_ORDER.filter(([id]) => id === "jh" ? qsVols().length : bankById(id)).map(([id, zh, sub]) =>
    `<button class="qs-ex" data-act="qs-exam" data-id="${id}">${art(id) ? `<img src="img/cover/${art(id)}.webp" alt="" decoding="async">` : ""}<span><b>${esc(zh)}</b><small>${esc(sub)}</small></span></button>`).join("")}</div>`;
}
function qsVolsHTML() {
  return `<div class="qs-vols">${qsVols().map(b => `<button class="qs-vol" data-act="qs-vol" data-id="${esc(b.id)}">${esc(b.title.replace(" 全冊", ""))}</button>`).join("")}</div>
    <button class="btn ghost qs-back" data-act="qs-back">${I.chevL}回上一步</button>`;
}
function qsLog(who) { store.qs = store.qs || {}; const k = who.toLowerCase(), o = store.qs[k] || { n: 0 }; store.qs[k] = { n: o.n + 1, t: Date.now() }; save(); }
function qsSkip(who) { if ((document.querySelector(".qs") || { dataset: {} }).dataset.mode !== "switch") qsLog(who); closeSheet(); }

/* 登記過、一題都沒寫過的人：開站時問一次 */
function qsMaybe() {
  if (view !== "home" || $("#scrim") || document.querySelector(".ae-scrim,#pp,.film-scrim,#ht") || store.teacherCode || typeof homeUser !== "function") return;
  const { who, logged } = homeUser(); if (!logged || !store.codes[who]) return;
  const me = x => nameKey(x.who) === nameKey(who); if (store.attempts.some(me) || store.sessions.some(me)) return;
  if (typeof zoneHTML === "function" && zoneHTML()) return;   // 學生專區的學生有自己的考卷
  const o = (store.qs || {})[who.toLowerCase()]; if (o && (o.n >= 3 || dayKey(o.t) === dayKey(Date.now()))) return;
  store.who = who; qsSheet(who, "back");
}
addEventListener("apex-ready", () => { const f = () => setTimeout(qsMaybe, 700); if (document.documentElement.classList.contains("intro-on")) addEventListener("apex-intro-done", f, { once: true }); else f(); }, { once: true });

/* ===== 結果頁：接下來 ===== */
function qsNextHTML(att) {
  if (!att.quick || typeof isRemote === "function" && isRemote(att)) return "";
  const b = bankById((att.banks || [])[0]); if (!b || nameKey(att.who) !== nameKey(store.who)) return "";
  const rest = qsRest(att), more = rest.length ? `把這篇寫完，還有 ${rest.length} 題` : "再寫 10 題";
  const mock = (b.mockPapers || []).length;
  return `<div class="glass card qs-next"><h2>接下來</h2>
    <button class="btn primary big" data-act="qs-more" data-id="${esc(att.id)}">${I.play}${more}</button>
    <div class="qs-n2"><button class="btn" data-act="qs-mock" data-id="${esc(b.id)}">${mock ? "寫正式模擬卷" : "寫模擬段考"}</button><button class="btn" data-act="qs-switch">換一個考試</button></div>
    <p class="muted">首頁已經選好「${esc(b.title.replace(" 全冊", ""))}」，下次打開就能繼續。</p></div>`;
}
/* 雅思：同一篇文章還沒寫的題 */
function qsRest(att) {
  if ((att.banks || [])[0] !== "ielts") return [];
  const u = qsAll(bankById("ielts")).find(x => x.refs.includes(att.qs[0])); return u ? u.refs.filter(r => !att.qs.includes(r)) : [];
}

document.addEventListener("click", e => {
  const a = e.target.closest("[data-act^='qs-']"); if (!a || a.disabled) return;
  const d = a.dataset, box = a.closest(".qs"), who = box ? box.dataset.who : store.who;
  switch (d.act) {
    case "qs-exam": if (d.id === "jh") { qsUnpend(box); box.querySelector(".qs-head h3").textContent = "國中英語，哪一冊？"; box.querySelector(".qs-body").innerHTML = qsVolsHTML(); } else qsGo(a, box, who); break;
    case "qs-vol": qsGo(a, box, who); break;
    case "qs-back": qsUnpend(box); box.querySelector(".qs-head h3").textContent = "你要考什麼？"; box.querySelector(".qs-body").innerHTML = qsGridHTML(); break;
    case "qs-self": qsSkip(who); if (view !== "home") go("home"); { const s = document.querySelector(".cv-sec"); if (s) s.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "start" }); } break;
    case "qs-test": closeSheet(); qsPP = who; ppOpen(); break;
    case "qs-more": { const att = findAtt(d.id); if (!att) break; const r = qsRest(att); qsStart(att.banks[0], 10, r.length ? r : null); break; }
    case "qs-mock": { const b = bankById(d.id); if (!b) break; qsRemember(b); store.sel.mode = "exam"; if ((b.mockPapers || []).length) store.sel.gMock = 1; save(true); go("home"); setTimeout(() => { const s = document.querySelector(".cv-sec"); if (s) s.scrollIntoView({ block: "start" }); }, 60); break; }
    case "qs-switch": qsSheet(store.who, "switch"); break;
  }
});
/* 從這裡去測程度的人，測完關掉後回到「你要考什麼？」 */
let qsPP = null;
{ const close0 = ppClose; ppClose = function (p) { close0(p); const w = qsPP; qsPP = null; if (w) setTimeout(() => { if (view === "home" && !$("#scrim")) qsSheet(w, "back"); }, 300); }; }
/* 在這個畫面按「修改」代碼：改完或取消都回到「你要考什麼？」，不跑到設定頁 */
let qsEdit = null;
document.addEventListener("click", e => {
  const b = e.target.closest(".qs [data-act='cs-edit']"); if (!b) return;
  e.stopPropagation(); e.preventDefault(); const who = b.dataset.n; codeEditSheet(who); qsEdit = who;
}, true);
{ const c0 = closeSheet; closeSheet = function (...a) { const r = c0.apply(this, a), w = qsEdit; if (w) { qsEdit = null; setTimeout(() => { if (view === "home" && !$("#scrim")) qsSheet(w, "new", store.codes[w]); }, 0); } return r; }; }
