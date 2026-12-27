/* ===== 回報問題：學生回報頁、我的回報、老師總覽的回報區、修好後的感謝彈窗 =====
   後端 apps-script/Bugs.gs。回報內容一律當資料處理，畫面上全部 esc()。 */
/* 狀態值＝試算表 status 欄（Duet、LINE 也讀這欄）→ [學生看到的字, 顏色] */
const BUG_ST = {
  "已收到": ["已收到", "st-received"], "待確認": ["等老師確認", "st-review"], "同意": ["處理中", "st-working"], "不要改": ["不會修改", "st-notbug"],
  "修復中": ["處理中", "st-working"], "已上線": ["已修復", "st-fixed"], "不是問題": ["不是問題", "st-notbug"], "功能建議": ["功能建議", "st-idea"]
};
const BUG_CAT = { code: "程式錯誤", content: "題目內容", misuse: "操作誤會", idea: "功能建議", invalid: "無效" };
const BUG_BY = { sys: "系統（自動）", old: "系統（舊的自動回覆）", t: "Allen" };   // 老師端看到的訊息來源
const BUG_SEV = { high: "嚴重", medium: "中", low: "輕微" };
const BUG_ERR = { "too short": "請再補充一些說明", "bug-limit": "每天最多可送出 5 則，請明天再試", busy: "目前送出的人數較多，請稍後再試", "bad image": "不支援這個圖片格式，請改用其他圖片" };
store.bugs = store.bugs || {};          // 名字 → 我的回報（從後端取回）
const BUG_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-7.5L7 21v-3.5H5A1.5 1.5 0 0 1 3.5 16V7A1.5 1.5 0 0 1 5 5.5z"/><path d="M12 9v3.2M12 14.6v.1"/></svg>';

/* ---------- 錯誤紀錄（最近 10 筆，回報時附上） ---------- */
const bugErrs = [];
addEventListener("error", e => { bugErrs.push({ t: Date.now(), m: String(e.message || (e.target && e.target.src ? "load fail " + e.target.src : "")).slice(0, 200), at: e.filename ? e.filename.split("/").pop() + ":" + e.lineno : "" }); if (bugErrs.length > 10) bugErrs.shift(); }, true);
addEventListener("unhandledrejection", e => { bugErrs.push({ t: Date.now(), m: String(e.reason && (e.reason.message || e.reason)).slice(0, 200) }); if (bugErrs.length > 10) bugErrs.shift(); });

/* ---------- 回報當時的畫面（題目、作答） ---------- */
let bugCtx = null;   // { from, att, i } 從作答／解析進來時帶的題目
function bugQuestion(att, i) {
  try {
    const sess = att || S; if (!sess) return null;
    const X = getQ(i, sess); if (!X) return null;
    const q = Object.assign({}, X.q), orig = q.orig; delete q.orig;   // 畫面上的選項是平衡過的順序；orig＝題庫檔案裡的原始順序（修題目時對照用）
    const a = (sess.ans || {})[i];
    return { ref: X.ref || sess.qs[i], bank: X.bank && X.bank.id, no: i + 1, group: X.group ? { title: X.group.title, kind: X.group.kind, passage: [].concat(X.group.passage || []).join("\n").slice(0, 1500) } : null,
      q: JSON.parse(JSON.stringify(q, (k, v) => typeof v === "string" ? v.slice(0, 600) : v)), answer: a ? { resp: a.resp, correct: a.correct } : null, fileOrder: orig ? { opts: orig.opts, ans: orig.ans } : null };
  } catch (e) { return null; }
}
function bugDiag() {
  const v = ((document.querySelector('script[src*="app.js"]') || {}).src || "").split("v=")[1] || "";
  const ctx = bugCtx || {};
  return {
    ua: navigator.userAgent, screen: `${screen.width}x${screen.height}@${devicePixelRatio}`, viewport: `${innerWidth}x${innerHeight}`, ver: v, lowPerf: document.documentElement.classList.contains("low-perf"),
    view: ctx.from || view, quiz: ctx.from === "quiz" && S ? { title: S.title, banks: S.banks, mock: S.mock, blind: S.blind, idx: S.idx, total: S.qs.length } : null,
    question: ctx.i != null ? bugQuestion(ctx.att, ctx.i) : null, attempt: ctx.att ? { id: ctx.att.id, title: ctx.att.title, score: ctx.att.score, total: ctx.att.total } : null,
    kind: bugKind === "idea" && !(bugCtx && bugCtx.from === "quiz") ? "學生選擇：提出建議" : "學生選擇：回報問題", errors: bugErrs.slice(-10), online: navigator.onLine, time: new Date().toString()
  };
}

/* ---------- 回報頁 ---------- */
let bugImgs = [];   // [{ data(base64), mime, url }]
let bugWho = "";
function bugOwner() { const n = Object.keys(store.codes || {}); return n.includes(bugWho) ? bugWho : n.includes(store.who) ? store.who : n[0] || ""; }
let bugKind = "bug";   // bug＝回報問題、idea＝提出建議
const BUG_KIND = {
  bug: { label: "請描述遇到的問題", help: "說明當時的畫面、操作步驟，以及原本預期的結果。", ph: "例：第 3 題選 B 後顯示正確答案為 C，但 B 應該也正確。&#10;例：按下「朗讀全文」後沒有聲音。", send: "送出回報" },
  idea: { label: "請描述你的建議", help: "希望新增或改善的功能、題型或使用方式，並說明原因。", ph: "例：希望單字本可以依字母或加入時間排序。&#10;例：希望聽力練習可以調整播放速度。", send: "送出建議" }
};
function bugsHTML() {
  const who = bugOwner(), names = Object.keys(store.codes || {}), K = BUG_KIND[bugKind];
  const ctx = bugCtx && bugCtx.i != null ? `<div class="bug-ctx">${I.flag}<span>回報題目：${esc(bugCtx.att ? bugCtx.att.title : S ? S.title : "")}・第 ${bugCtx.i + 1} 題</span><button class="btn ghost sm" data-act="bug-ctx-clear">取消指定</button></div>` : "";
  let h = `<section class="view"><div><div class="eyebrow">Feedback</div><h1 class="large-title">問題回報與建議</h1>
  <p class="subtitle">發現功能異常、題目或解答有誤，或有改善網站的想法，都歡迎在此提出。問題經確認並修正後，回報者將獲得經驗值獎勵。</p></div>`;
  if (!names.length) return h + `<div class="glass card empty"><b>請先完成一次練習</b>回報需要名字與個人代碼：請到「練習」輸入名字並完成一份練習，系統會自動建立代碼。</div></section>`;
  h += `<div class="glass card bug-form">
    <div class="bug-top"><div class="seg" role="group" aria-label="類型"><button data-act="bug-kind" data-k="bug" aria-pressed="${bugKind === "bug"}">回報問題</button><button data-act="bug-kind" data-k="idea" aria-pressed="${bugKind === "idea"}">提出建議</button></div>
    ${names.length > 1 ? `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><span class="muted" style="font-size:13.5px">回報人</span>${names.map(n => `<button class="chip" data-act="bug-who" data-n="${esc(n)}" aria-pressed="${n === who}">${esc(n)}</button>`).join("")}</div>` : `<div class="muted" style="font-size:13.5px">回報人：<b>${esc(who)}</b></div>`}</div>
    ${bugKind === "bug" ? ctx : ""}
    <div><label class="bug-lab" for="bug-text">${K.label}</label><p class="muted bug-help">${K.help}</p></div>
    <textarea id="bug-text" class="field" maxlength="2000" placeholder="${K.ph}">${esc(store.bugDraft || "")}</textarea>
    <div class="bug-imgs">${bugImgs.map((m, k) => `<div class="bug-thumb"><img src="${m.url}" alt="附圖 ${k + 1}"><button class="icon-btn" data-act="bug-img-del" data-k="${k}" aria-label="移除這張圖">${I.x}</button></div>`).join("")}
      ${bugImgs.length < 3 ? `<label class="bug-add" tabindex="0" role="button" aria-label="附加截圖（最多 3 張）"><input id="bug-file" type="file" accept="image/*" multiple hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg><span>附加截圖</span></label>` : ""}</div>
    <div class="bug-foot"><p class="muted">最多可附 3 張截圖。送出時會一併附上裝置、瀏覽器與當下畫面的資訊，以便排查問題。</p><button class="btn primary" data-act="bug-send">${BUG_ICON}${K.send}</button></div></div>`;
  const list = store.bugs[who] || [];
  if (bugUnread(who).length) setTimeout(() => bugMarkRead(who), 1200);
  h += `<div class="section-h"><h2>我的回報與建議</h2><button class="btn ghost sm" data-act="bug-refresh">重新整理</button></div>`;
  h += list.length ? `<div class="bug-list">${list.map(b => bugRowHTML(b)).join("")}</div>`
    : `<div class="glass card empty"><b>尚無紀錄</b>送出的回報與建議，以及處理進度，會顯示在這裡。</div>`;
  return h + `</section>`;
}
function bugTag(st, teacher) { const s = BUG_ST[st] || BUG_ST["已收到"]; return `<span class="tag bug-st ${s[1]}">${esc(teacher ? st || "已收到" : s[0])}</span>`; }
/* 收到的訊息（2026-12-24）：罐頭訊息和老師傳的都在，舊的在上面；還沒讀過的老師訊息標「新訊息」 */
const bugFresh = {};   // 這次開站才讀到的訊息（回報 id → 之前讀到哪裡），標示留到重新開站
function bugNew(b) { const from = b.id in bugFresh ? bugFresh[b.id] : Number(b.msgSeen) || 0; return (b.msgs || []).filter(m => m.by === "t" && Number(m.t) > from); }
function bugUnread(who) { return (store.bugs[who] || []).filter(b => (b.msgs || []).some(m => m.by === "t" && Number(m.t) > (Number(b.msgSeen) || 0))); }
function bugMsgList(b) {
  const ms = b.msgs || [], nw = bugNew(b); if (!ms.length) return "";
  return `<ul class="bug-msgs" aria-label="收到的訊息">${ms.map(m => `<li class="${m.by === "t" ? "me" : ""}"><small>${m.by === "t" ? "APX English 回覆" : "自動回覆"}・${fmtDate(Number(m.t) || 0)}${nw.includes(m) ? `<b class="bug-newtag">新訊息</b>` : ""}</small><span>${esc(m.x)}</span></li>`).join("")}</ul>`;
}
/* 底部「回報問題」的小圓點：這台裝置任何一位使用者有還沒讀的訊息 */
function bugDot() {
  const n = Object.keys(store.codes || {}).reduce((s, w) => s + bugUnread(w).length, 0), t = document.querySelector('#tabbar [data-v="bugs"]'); if (!t) return;
  t.classList.toggle("has-new", n > 0); if (n) t.setAttribute("aria-label", "回報問題，有新訊息"); else t.removeAttribute("aria-label");
}
/* 回報頁真的顯示了 1.2 秒才算讀過；只標到畫面上最後一則 */
function bugMarkRead(who) {
  if (view !== "bugs" || document.hidden || bugOwner() !== who) return;
  const un = bugUnread(who); if (!un.length) return;
  const read = {}; un.forEach(b => { if (!(b.id in bugFresh)) bugFresh[b.id] = Number(b.msgSeen) || 0; read[b.id] = b.msgSeen = Math.max(...b.msgs.map(m => Number(m.t) || 0)); });
  save(true); bugDot();
  if (SYNC_ON) postSync({ action: "bugread", name: who, code: store.codes[who], read }, 20000).catch(() => { });   // 沒送到：下次取回時會再標成新訊息
}
function bugRowHTML(b) {
  return `<div class="glass card bug-row"><div class="row" style="justify-content:space-between;gap:8px">${bugTag(b.status)}<span class="muted tnum" style="font-size:12.5px">${fmtDate(b.date)}</span></div>
  <p class="bug-text">${esc(b.text)}</p>${bugMsgList(b)}
  ${b.status === "已上線" && b.xp ? `<div class="muted" style="font-size:13px">獎勵：+${b.xp} XP</div>` : ""}</div>`;
}

/* 圖片壓縮：長邊 1600、JPEG */
function bugShrink(file) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      const d = c.toDataURL("image/jpeg", .82); ok({ data: d.split(",")[1], mime: "image/jpeg", url: d });
    };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error("bad image")); };
    img.src = url;
  });
}
document.addEventListener("change", async e => {
  if (!e.target || e.target.id !== "bug-file") return;
  const files = [...e.target.files].slice(0, 3 - bugImgs.length);
  for (const f of files) { try { bugImgs.push(await bugShrink(f)); } catch (x) { toast("這張圖打不開，請換一張"); } }
  bugKeepDraft(); rerenderKeep();
});
document.addEventListener("input", e => { if (e.target && e.target.id === "bug-text") bugKeepDraft(); });
function bugKeepDraft() { const t = $("#bug-text"); if (t) { store.bugDraft = t.value; save(); } }

/* 送出（回報頁和作答中的彈出式回報共用）：成功回傳 true */
async function bugSubmit(who, text, imgs) {
  const d = bugDiag();
  const j = await postSync({ action: "bugreport", name: who, code: store.codes[who], text, kind: d.kind === "學生選擇：提出建議" ? "idea" : "bug", page: d.view, qref: d.question ? `${d.question.ref || ""} #${d.question.no}` : "", diag: JSON.stringify(d), images: imgs.map(m => ({ data: m.data, mime: m.mime })) }, 60000);
  (store.bugs[who] = store.bugs[who] || []).unshift({ id: j.id, date: Date.now(), text: text.slice(0, 200), status: "已收到", msgs: j.msgs || [], msgSeen: Date.now() }); save();
  postSync({ action: "bugtriage", id: j.id, name: who, code: store.codes[who] }, 90000).then(r => {   // AI 先看一遍（不用等）
    const b = (store.bugs[who] || []).find(x => x.id === j.id); if (b) { b.status = r.status || b.status; save(); if (view === "bugs") rerenderKeep(); }
  }).catch(() => { });
}
async function bugSendUI(btn, who, imgs, done) {
  const text = (($("#bug-text") || {}).value || "").trim();
  if (text.length < 4) { toast("請再補充一些說明"); return; }
  if (!SYNC_ON) { toast("目前沒有連線到老師的系統"); return; }
  const label = btn.innerHTML; btn.disabled = true; btn.textContent = "送出中…";
  try { await bugSubmit(who, text, imgs); done(); toast("已送出，感謝你的回饋"); }
  catch (e) { toast(e.server ? (BUG_ERR[e.message] || CODE_ERR[e.message] || "送出失敗：" + e.message) : "連不上網路，請稍後再試"); btn.disabled = false; btn.innerHTML = label; }
}
function bugSend(btn) { bugSendUI(btn, bugOwner(), bugImgs, () => { store.bugDraft = ""; bugImgs = []; bugCtx = null; save(); rerenderKeep(); }); }

/* ---------- 取回我的回報＋修好後的感謝彈窗 ---------- */
let bugPullBusy = false, bugToasted = false;
async function pullMyBugs(showThanks, open) {   // open：開網站時自動問的；從來沒回報過的人不用問（cardsync 回傳的 store.bugHas，2026-12-27）
  if (!SYNC_ON || bugPullBusy) return; bugPullBusy = true;
  const thanks = [];
  try {
    for (const who of Object.keys(store.codes || {})) {
      if (open && (store.bugHas || {})[nameKey(who)] === false && !(store.bugs[who] || []).length) continue;
      let j; try { j = await postSync({ action: "mybugs", name: who, code: store.codes[who] }, 20000); } catch (e) { continue; }
      store.bugs[who] = j.bugs || [];
      store.bugs[who].filter(b => b.status === "已上線" && !b.seen).forEach(b => thanks.push(Object.assign({ who }, b)));
    }
    save(true);
  } catch (e) { }
  bugPullBusy = false; bugDot();
  if (view === "bugs") rerenderKeep();
  if (showThanks && thanks.length) bugThanks(thanks);
  else if (showThanks && !bugToasted && view !== "bugs" && view !== "quiz" && Object.keys(store.codes || {}).some(w => bugUnread(w).length)) { bugToasted = true; toast("你的回報有新訊息，在「回報問題」查看"); }
}
/* 回報修好獎勵的 XP（card.js 的 playerStats 會加進去） */
function bugXP(who) { return (store.bugs[who] || []).reduce((s, b) => s + (b.status === "已上線" ? Number(b.xp) || 0 : 0), 0); }
function bugThanks(list) {
  if (document.querySelector(".scrim,.cm-scrim") || view === "quiz") { setTimeout(() => bugThanks(list), 4000); return; }
  const xp = list.reduce((s, b) => s + (Number(b.xp) || 0), 0), one = list.length === 1;
  sheet(`<div class="bug-thanks"><div class="q-gain"><b class="tnum">+${xp}</b><span>XP</span></div><div>
    <h3 style="margin:0 0 6px">感謝你的回報，${esc(list[0].who)}</h3>
    <p class="muted" style="margin:0 0 10px">${one ? "你回報的問題已修正完成：" : `你回報的 ${list.length} 個問題已修正完成：`}</p>
    <ul class="bug-thx-list">${list.map(b => `<li>${BUG_ICON}<span>${esc(b.text.length > 60 ? b.text.slice(0, 60) + "…" : b.text)}</span></li>`).join("")}</ul>
    <p class="muted" style="font-size:13px;margin:10px 0 0">感謝你協助改善網站品質。</p></div></div>
    <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn primary" data-act="bug-thanks-ok">知道了</button></div>`);
  const byWho = {}; list.forEach(b => (byWho[b.who] = byWho[b.who] || []).push(b.id));
  Object.entries(byWho).forEach(([who, ids]) => {
    ids.forEach(id => { const b = (store.bugs[who] || []).find(x => x.id === id); if (b) b.seen = true; }); save(true);
    postSync({ action: "bugseen", name: who, code: store.codes[who], ids }, 20000).catch(() => { });
  });
}

/* ---------- 老師總覽：回報區 ---------- */
store.tBugs = store.tBugs || null;
let tBugFilter = "open";
const tBugDraft = {};   // 還沒傳出的訊息（回報 id → 文字），關掉視窗再開還在
document.addEventListener("input", e => { if (e.target && e.target.id === "tb-reply") { const s = document.querySelector("[data-act='t-bug-reply-save']"); if (s) tBugDraft[s.dataset.id] = e.target.value; } });
function bugTeacherHTML() {
  if (!store.teacherCode) return "";
  const all = store.tBugs || [], open = all.filter(b => ["已收到", "待確認", "同意", "修復中"].includes(b.status));
  const list = tBugFilter === "open" ? open : tBugFilter === "review" ? all.filter(b => b.status === "待確認") : tBugFilter === "idea" ? all.filter(b => b.status === "功能建議") : all;
  const nReview = all.filter(b => b.status === "待確認").length;
  let h = `<div class="section-h"><h2>回報</h2>${open.length ? `<span class="tag" style="background:var(--bad);color:#fff">${open.length} 則待處理</span>` : ""}${nReview ? `<span class="tag bug-st st-review">${nReview} 則待確認</span>` : ""}<button class="btn ghost sm" data-act="t-bug-load" style="margin-left:auto">${store.tBugs ? "重新整理" : "載入回報"}</button></div>`;
  if (!store.tBugs) return h + `<div class="glass card muted" style="font-size:14px">按「載入回報」查看學生回報的問題。</div>`;
  h += `<div class="row" style="gap:6px">${[["open", "待處理"], ["review", "待確認"], ["idea", "功能建議"], ["all", "全部"]].map(([k, t]) => `<button class="chip" data-act="t-bug-filter" data-k="${k}" aria-pressed="${tBugFilter === k}">${t}</button>`).join("")}</div>`;
  if (!list.length) return h + `<div class="glass card muted" style="font-size:14px">${tBugFilter === "all" ? "還沒有任何回報。" : "沒有這類回報。"}</div>`;
  return h + `<div class="bug-list">${list.slice(0, 60).map(b => `<details class="glass card bug-t" ${store.ui && store.ui["bug:" + b.id] ? "open" : ""} data-bug="${esc(b.id)}">
    <summary>${bugTag(b.status, true)}${b.category ? `<span class="tag">${esc(BUG_CAT[b.category] || b.category)}</span>` : ""}${b.severity && b.valid ? `<span class="tag ${b.severity === "high" ? "warn" : ""}">${esc(BUG_SEV[b.severity] || "")}</span>` : ""}
      <span class="bug-sum"><b>${esc(b.summary || b.text.slice(0, 50))}</b><br><span class="muted" style="font-size:12.5px">回報人 <b style="color:var(--fg,inherit)">${esc(b.name || "（沒有名字）")}</b>・${fmtDate(b.createdAt)}${b.dupOf ? `・重複 ${esc(b.dupOf)}` : ""}</span></span>${I.chevR}</summary>
    <dl class="kv">
      <dt>學生寫的</dt><dd class="bug-text">${esc(b.text)}</dd>
      ${b.qref ? `<dt>題目</dt><dd>${esc(b.qref)}・${esc(b.page)}</dd>` : `<dt>畫面</dt><dd>${esc(b.page)}</dd>`}
      ${b.images ? `<dt>截圖</dt><dd><div class="bug-imgs" data-imgs="${esc(b.images)}">${String(b.images).split(",").map((f, k) => `<button class="btn sm" data-act="t-bug-img" data-f="${esc(f)}">看第 ${k + 1} 張</button>`).join("")}</div></dd>` : ""}
      ${b.steps ? `<dt>重現步驟</dt><dd>${esc(b.steps)}</dd>` : ""}${b.files ? `<dt>可能位置</dt><dd><code>${esc(b.files)}</code></dd>` : ""}
      ${b.fix ? `<dt>修改建議</dt><dd>${esc(b.fix)}</dd>` : ""}${b.change ? `<dt>已做的修改</dt><dd>${esc(b.change)}${b.branch ? `<br><code>${esc(b.branch)}</code>` : ""}</dd>` : ""}
      <dt>傳給學生的訊息</dt><dd>${(b.msgs || []).length ? `<ul class="bug-msgs">${b.msgs.map(m => `<li class="${m.by === "t" ? "me" : ""}"><small>${BUG_BY[m.by] || "系統"}・${fmtDate(Number(m.t) || 0)}${m.by === "t" ? (Number(m.t) <= Number(b.msgSeen) ? "・學生已看過" : "・學生還沒看") : ""}</small><span>${esc(m.x)}</span></li>`).join("")}</ul>` : `<span class="muted">還沒有傳過訊息</span>`}</dd>
      ${b.reply && !(b.msgs || []).some(m => m.x === b.reply) ? `<dt>AI 草稿</dt><dd class="muted">${esc(b.reply)}（學生看不到）</dd>` : ""}
      ${b.approve ? `<dt>你的決定</dt><dd>${esc(b.approve)}</dd>` : ""}
      <dt>分流</dt><dd class="muted" style="font-size:12.5px">${b.triagedAt ? `${esc(b.aiModel)}・${fmtDate(b.triagedAt)}` : "還沒分流"}</dd>
    </dl>
    <details class="pfold"><summary><span class="muted">診斷資訊</span></summary><pre class="bug-diag">${esc(b.diag)}</pre></details>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">
      ${["待確認", "同意", "不要改"].includes(b.status) ? `<button class="btn ${b.status === "同意" ? "" : "primary"} sm" data-act="t-bug-approve" data-v="同意" ${b.status === "同意" ? "disabled" : ""}>核准（派工修改）</button><button class="btn sm" data-act="t-bug-approve" data-v="不要改" ${b.status === "不要改" ? "disabled" : ""}>不要改</button>` : ""}
      <button class="btn sm" data-act="t-bug-reply">寫新訊息</button>
      <button class="btn sm" data-act="t-bug-status">改狀態</button>
      <button class="btn ghost sm" data-act="t-bug-retriage">重新分流</button>
      <button class="btn ghost sm" data-act="t-bug-del" style="color:var(--bad)">刪除</button>
    </div></details>`).join("")}</div>`;
}
async function tBugLoad(silent) {
  const j = await teacherPost({ action: "buglist" }, silent ? "" : "已載入回報");
  if (j) { store.tBugs = j.bugs || []; save(true); if (view === "teacher") rerenderKeep(); }
}
async function tBugSet(id, set, msg) {
  const j = await teacherPost({ action: "bugset", id, set }, msg); if (!j) return;
  const b = (store.tBugs || []).find(x => x.id === id); if (b) Object.assign(b, set); save(true); tBugLoad(true);
}
document.addEventListener("toggle", e => { const d = e.target; if (d && d.matches && d.matches("details.bug-t")) { store.ui = store.ui || {}; store.ui["bug:" + d.dataset.bug] = d.open; save(); } }, true);

/* ---------- 點擊 ---------- */
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act, card = b.closest("[data-bug]"), id = card && card.dataset.bug;
  if (a === "bug-send") bugSend(b);
  else if (a === "bug-kind") { bugKeepDraft(); bugKind = b.dataset.k; rerenderKeep(); }
  else if (a === "bug-who") { bugWho = b.dataset.n; rerenderKeep(); }
  else if (a === "bug-img-del") { bugImgs.splice(Number(b.dataset.k), 1); rerenderKeep(); }
  else if (a === "bug-ctx-clear") { bugCtx = null; rerenderKeep(); }
  else if (a === "bug-refresh") { b.disabled = true; await pullMyBugs(true); toast("已更新"); }
  else if (a === "bug-thanks-ok") closeSheet();
  else if (a === "bug-here") {   // 作答中或解析裡「回報這題」
    bugCtx = b.dataset.att ? { from: "result", att: findAttAny(b.dataset.att), i: Number(b.dataset.i) } : { from: "quiz", att: null, i: S ? S.idx : null };
    if (bugCtx.from === "quiz") { closeSheet(); bugSheet(); } else go("bugs");
  }
  else if (a === "bug-sheet-send") bugSheetSend(b);
  else if (a === "t-bug-load") { b.disabled = true; await tBugLoad(); }
  else if (a === "t-bug-filter") { tBugFilter = b.dataset.k; rerenderKeep(); }
  else if (a === "t-bug-approve") tBugSet(id, { status: b.dataset.v }, b.dataset.v === "同意" ? "已核准，Duet 會在一小時內派給 Claude Code 修" : "已記下：不要改");
  else if (a === "t-bug-reply") {
    const x = (store.tBugs || []).find(y => y.id === id);
    const dr = x && x.reply && !(x.msgs || []).some(m => m.x === x.reply) ? x.reply : "";
    sheet(`<h3>傳訊息給 ${esc(x && x.name || "學生")}</h3><p class="muted" style="margin:0 0 10px">學生在「我的回報」會看到。傳出後會留在紀錄裡，不能修改或收回。</p><textarea id="tb-reply" class="field" maxlength="500" style="font-size:16px">${esc(tBugDraft[id] || "")}</textarea>
    ${dr ? `<p class="muted" style="font-size:13px;margin:8px 0 0">AI 草稿：${esc(dr)} <button class="btn ghost sm" data-act="t-bug-use" data-id="${esc(id)}">帶入</button></p>` : ""}
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-act="close-sheet">取消</button><button class="btn primary" data-act="t-bug-reply-save" data-id="${esc(id)}" data-mid="${Date.now().toString(36) + Math.random().toString(36).slice(2, 8)}">傳送</button></div>`);
  }
  else if (a === "t-bug-use") { const x = (store.tBugs || []).find(y => y.id === b.dataset.id), t = $("#tb-reply"); if (x && t) { t.value = x.reply; tBugDraft[x.id] = x.reply; t.focus(); } }
  else if (a === "t-bug-reply-save") {   // 傳新訊息：加在紀錄最後；失敗時視窗和文字都留著，同一個 mid 再按不會變兩則
    const v = (($("#tb-reply") || {}).value || "").trim(), rid = b.dataset.id; if (!v) { toast("請先輸入訊息"); return; }
    if (b.dataset.sent && b.dataset.sent !== v) b.dataset.mid += "x";   // 失敗後改過文字＝另一則訊息
    b.dataset.sent = v; tBugDraft[rid] = v; b.disabled = true; b.textContent = "傳送中…";
    const j = await teacherPost({ action: "bugsay", id: rid, text: v, mid: b.dataset.mid }, "訊息已傳送");
    if (!j) { b.disabled = false; b.textContent = "傳送"; return; }
    delete tBugDraft[rid]; closeSheet();
    const x = (store.tBugs || []).find(y => y.id === rid); if (x) x.msgs = j.msgs; save(true); if (view === "teacher") rerenderKeep();
  }
  else if (a === "t-bug-status") {
    const x = (store.tBugs || []).find(y => y.id === id);
    sheet(`<h3>改狀態</h3><p class="muted" style="margin:0 0 10px">改成「已上線」時，會自動給回報的學生獎勵（第一個回報的 50 XP，重複回報的 20 XP），他下次打開網站會看到感謝訊息。</p>
    <div class="row" style="gap:6px;flex-wrap:wrap">${Object.entries(BUG_ST).map(([k, v]) => `<button class="chip" data-act="t-bug-status-set" data-id="${esc(id)}" data-k="${k}" aria-pressed="${x && x.status === k}">${k}</button>`).join("")}</div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-act="close-sheet">取消</button></div>`);
  }
  else if (a === "t-bug-status-set") { closeSheet(); tBugSet(b.dataset.id, { status: b.dataset.k }, "狀態已更新"); }
  else if (a === "t-bug-retriage") { b.disabled = true; b.textContent = "分流中…"; const j = await teacherPost({ action: "bugtriage", id }, "已重新分流"); if (j) tBugLoad(true); else { b.disabled = false; b.textContent = "重新分流"; } }
  else if (a === "t-bug-del") sheet(`<h3>刪除這則回報？</h3><p class="muted" style="margin:0 0 16px">試算表那一列和截圖會一起刪除（截圖移到雲端硬碟垃圾桶），學生的「我的回報」也會看不到。</p><div class="row" style="justify-content:flex-end"><button class="btn" data-act="close-sheet">取消</button><button class="btn danger" data-act="t-bug-del-now" data-id="${esc(id)}">刪除</button></div>`);
  else if (a === "t-bug-del-now") { b.disabled = true; const j = await teacherPost({ action: "bugdel", id: b.dataset.id }, "已刪除"); closeSheet(); if (j) { store.tBugs = (store.tBugs || []).filter(x => x.id !== b.dataset.id); save(true); rerenderKeep(); } }
  else if (a === "t-bug-img") {
    const lab = b.textContent; b.disabled = true; b.textContent = "載入中…";
    try {
      const r = await postSync({ action: "tbugimg", f: b.dataset.f, teacherCode: store.teacherCode }, 30000);   // 老師代碼放在 POST 內容（2026-12-18）
      sheet(`<img src="data:${r.mime};base64,${r.data}" alt="學生附的截圖" style="max-width:100%;border-radius:12px;display:block"><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" data-act="close-sheet">關閉</button></div>`);
    } catch (x) { toast("圖片讀不到"); }
    b.disabled = false; b.textContent = lab;
  }
});
function findAttAny(id) { return typeof findAtt === "function" ? findAtt(id) : store.attempts.find(a => a.id === id); }

/* ---------- 作答中：彈出式回報（不離開考卷） ---------- */
function bugSheet() {
  const who = (S && S.who && store.codes[S.who]) ? S.who : bugOwner();
  if (!who) { toast("尚未建立個人代碼，請交卷後再回報"); return; }
  bugWho = who;
  sheet(`<h3>回報本題問題</h3><p class="muted" style="margin:0 0 10px">第 ${S.idx + 1} 題・${esc(S.title || "")}。送出後可以繼續作答。</p>
  <textarea id="bug-text" class="field" maxlength="2000" placeholder="例：正確答案應為 B，因為……"></textarea>
  <p class="muted" style="font-size:12.5px;margin:8px 0 0">如需附加截圖，請於交卷後到「回報問題」頁面提出。</p>
  <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-act="close-sheet">取消</button><button class="btn primary" data-act="bug-sheet-send">送出</button></div>`);
  setTimeout(() => { const t = $("#bug-text"); if (t) t.focus(); }, 50);
}
function bugSheetSend(btn) {
  const who = S && S.who && store.codes[S.who] ? S.who : bugOwner();
  bugSendUI(btn, who, [], () => { bugCtx = null; closeSheet(); });
}

/* 開站：取回我的回報（修好的跳感謝）；切到回報頁時也更新 */
document.addEventListener("click", e => { const t = e.target.closest('[data-act="tab"][data-v="bugs"]'); if (t) { bugCtx = null; setTimeout(() => pullMyBugs(true), 0); } });
setTimeout(() => pullMyBugs(true, true), 3500);
/* 老師打開總覽：自動載入回報（每次開站第一次） */
let tBugAuto = false;
document.addEventListener("click", e => { const t = e.target.closest('[data-act="tab"][data-v="teacher"]'); if (t && store.teacherCode && !tBugAuto) { tBugAuto = true; setTimeout(() => tBugLoad(true), 0); } });
/* 「附加截圖」用鍵盤也能按（Enter／空白鍵），2026-12-13 網站檢查清單 */
document.addEventListener("keydown", e => {
  const l = e.target && e.target.closest && e.target.closest(".bug-add");
  if (!l || (e.key !== "Enter" && e.key !== " ")) return;
  e.preventDefault(); const f = l.querySelector("input[type=file]"); if (f) f.click();
});
bugDot();   // 上次取回時就有還沒讀的訊息
