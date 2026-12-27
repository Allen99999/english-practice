/* ===== 設定頁（2026-12-14 Allen：底部「總覽」改成「設定」） =====
   一般人看到：使用者（切換、新增、個人代碼、移除）、外觀與聲音、名片、成績同步、關於。
   老師代碼只能在後台 status/ 輸入（2026-12-27 Allen：一般人從網站點不到）；登入過的裝置，這裡才出現「老師總覽」（view "teacher"），後台用 ?teacher 直接打開它。 */
function settingsHTML() {
  const users = typeof deviceUsers === "function" ? deviceUsers() : [];
  const unlimited = !!store.teacherCode, cool = unlimited ? [] : userCooling(), full = !unlimited && userSlotsUsed() >= MAX_USERS;
  const dark = curTheme() === "dark", n = (store.outbox || []).length;
  const fsz = store.settings.fontSize || "m", rate = store.settings.rate || 0.9, an = store.settings.autoNext || "exam";
  const ver = ((document.querySelector('script[src*="app.js"]') || {}).src || "").split("v=")[1] || "";
  let h = `<section class="view"><div class="hero"><div><div class="eyebrow">Settings</div><h1 class="large-title">設定</h1></div></div>`;
  if (store.teacherCode) h += `<button class="glass card set-teacher" data-act="tab" data-v="teacher"><span><b>老師總覽</b><span class="muted" style="display:block;font-size:13.5px">全班成績、待批改、學生回報</span></span>${I.chevR || "›"}</button>`;

  /* 使用者 */
  h += `<div class="glass card set-card"><div class="set-h">使用者<span class="muted">${unlimited ? "這台裝置不限人數（老師）" : `這台裝置最多 ${MAX_USERS} 位・已用 ${users.length} 位${cool.length ? `・冷卻中 ${cool.length} 位` : ""}`}</span></div>`;
  if (!users.length) h += `<div class="muted" style="font-size:14px">還沒有使用者。在下面輸入名字，或用以前的名字＋個人代碼找回紀錄。</div>`;
  users.forEach(u => {
    const code = store.codes[u] || "", cur = u === store.who;
    h += `<div class="set-user ${cur ? "cur" : ""}"><div class="set-user-main"><b>${esc(u)}</b>${cur ? `<span class="tag">目前作答人</span>` : ""}
      <span class="set-code">代碼 <b class="mycode" data-code="${esc(code)}">${"●".repeat(code.length)}</b><button class="chip" data-act="code-show" aria-pressed="false">顯示</button></span></div>
      <div class="row" style="gap:8px">${cur ? "" : `<button class="btn sm primary" data-act="set-use" data-n="${esc(u)}">切換成 ${esc(u)}</button>`}<button class="btn sm" data-act="code-edit" data-n="${esc(u)}">修改代碼</button><button class="btn sm ghost" data-act="set-remove" data-n="${esc(u)}">從這台裝置移除</button></div></div>`;
  });
  if (cool.length) h += `<div class="muted" style="font-size:13.5px">剛移除的 ${cool.map(x => `${esc(x.n)}（${coolUntil(x)} 後空出位子）`).join("、")}：移除後 1 天內這個位子不能給新名字用；本人用名字＋代碼找回不受影響。</div>`;
  h += full ? (cool.length ? "" : `<div class="muted" style="font-size:13.5px">已經 ${MAX_USERS} 位了。要讓別人用這台裝置，請先移除一位（紀錄都在雲端，之後可以用名字＋代碼找回）。移除後要等 1 天才能加新名字。</div>`)
    : `<div class="row set-add"><input id="set-newname" class="field" placeholder="新使用者的名字" maxlength="20" autocomplete="off"><button class="btn" data-act="set-add">新增</button></div>`;
  h += `<div class="row"><button class="btn ghost" data-act="login">用名字＋個人代碼找回紀錄</button></div>
    <div class="muted" style="font-size:13px">個人代碼像密碼，請記下來、不要給別人；換裝置時輸入名字和代碼就能找回紀錄。</div></div>`;

  /* 外觀與聲音 */
  h += `<div class="glass card set-card"><div class="set-h">外觀與聲音</div>
    <div class="set-row"><span>主題</span><div class="seg"><button data-act="set-theme" data-v="light" aria-pressed="${!dark && !store.settings.backdrop}">淺色</button><button data-act="set-theme" data-v="dark" aria-pressed="${dark && !store.settings.backdrop}">深色</button></div></div>
    ${typeof backdropRowHTML === "function" ? backdropRowHTML() : ""}
    <div class="set-row"><span>字體大小</span><div class="seg">${[["s", "小"], ["m", "中"], ["l", "大"]].map(([v, t]) => `<button data-act="set-font" data-v="${v}" aria-pressed="${fsz === v}">${t}</button>`).join("")}</div></div>
    <div class="set-row"><span>音效（答對、答錯、Combo）</span><div class="seg"><button data-act="set-sound" data-v="1" aria-pressed="${!!store.settings.sound}">開</button><button data-act="set-sound" data-v="0" aria-pressed="${!store.settings.sound}">關</button></div></div></div>`;
  /* 作答 */
  h += `<div class="glass card set-card"><div class="set-h">作答</div>
    <div class="set-row"><span>朗讀速度（聽力、朗讀全文、念題目）</span><div class="row" style="gap:8px"><div class="seg">${[[0.7, "慢"], [0.9, "中"], [1.1, "快"]].map(([v, t]) => `<button data-act="rate" data-v="${v}" aria-pressed="${rate === v}">${t}</button>`).join("")}</div><button class="btn sm" data-act="set-tryrate">${I.speaker}試聽</button></div></div>
    <div class="set-row"><span>選完答案自動跳下一題</span><div class="seg">${[["off", "關"], ["exam", "只有正式考"], ["all", "練習答對也跳"]].map(([v, t]) => `<button data-act="set-autonext" data-v="${v}" aria-pressed="${an === v}">${t}</button>`).join("")}</div></div>
    <div class="muted" style="font-size:12.5px">「正式考」＝交卷後才公布答案的卷子；題組（閱讀、克漏字、文意選填）和英檢正式卷聽力一律不自動跳。</div></div>`;

  /* 名片 */
  if (store.who && typeof avatarSVG === "function") h += `<div class="glass card set-card"><div class="set-h">我的角色</div>
    <div class="set-row set-av"><span class="set-avface"><span class="av" data-expr="happy">${avatarSVG(avCfgOf(store.who), { bust: true })}</span></span><span>${esc(store.who)} 的角色與造型</span><button class="btn sm" data-act="card-edit" data-who="${esc(store.who)}" ${typeof cardOf === "function" && cardOf(store.who) ? "" : 'data-welcome="1"'}>換角色・造型</button></div></div>`;

  /* 成績同步 */
  if (typeof SYNC_ON !== "undefined" && SYNC_ON) h += `<div class="glass card set-card"><div class="set-h">成績同步</div>
    <div class="muted" style="font-size:14px">${n ? `還有 ${n} 筆成績等待上傳（網路恢復後會自動重試） <button class="chip" data-act="sync-now">重新上傳</button>` : "交卷後成績會自動同步給老師，不用另外傳。"}</div></div>`;

  /* 關於 */
  h += `<div class="glass card set-card"><div class="set-h">關於</div><div class="muted" style="font-size:14px">APX English${ver ? `・版本 ${esc(ver)}` : ""}・apxenglish.com<br>發現問題或有建議，可以到底部的「回報問題」告訴我們。</div>
  <div class="muted" style="font-size:14px;margin-top:8px"><b>隱私</b>：網站會記錄你輸入的名字和作答內容，只用來計算成績、批改和改善網站；口說錄音只用來 AI 評分，評完就刪除、不會保留。想刪除自己的資料，可以透過底部的「回報問題」告訴我們。</div>
  <div class="muted" style="font-size:14px;margin-top:8px"><b>版權</b>：© 2026 APX English。本站原創的題目、解析、語音、插圖和程式，未經同意不得轉載、重製或用於商業用途。會考、學測、統測官方試題與其他第三方素材，權利依法律規定及原權利人所有。</div></div>`;

  /* 老師專用：只有在後台登入過的裝置才有，沒登入的人完全看不到 */
  if (store.teacherCode) h += `<details class="set-teach" open><summary>老師專用</summary><div class="glass card set-card">
    <div class="muted" style="font-size:14px">這台裝置已經輸入老師代碼（${Math.max(1, Math.ceil(TC_AUTH.left() / 3600000))} 小時內有效，之後要重新輸入）。</div><div class="row"><button class="btn primary" data-act="tab" data-v="teacher">打開老師總覽</button><button class="btn ghost" data-act="set-tlogout">在這台裝置登出老師</button></div></div></details>`;
  return h + `</section>`;
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act;
  if (a === "set-theme") { store.settings.theme = b.dataset.v; store.settings.backdrop = ""; save(true); applyTheme(); render(); }   // 淺色／深色＝原本的兩張液態玻璃，按了就清掉背景庫的圖
  else if (a === "set-sound") { store.settings.sound = b.dataset.v === "1"; save(); render(); if (store.settings.sound && typeof tone === "function") tone(880, 0, .15); }
  else if (a === "set-font") { store.settings.fontSize = b.dataset.v; save(true); applyFont(); render(); }
  else if (a === "set-autonext") { store.settings.autoNext = b.dataset.v; save(true); render(); }
  else if (a === "set-tryrate") {   // 試聽：用一句有 MP3 的課文，照現在的速度播
    const g = BANKS.filter(x => !x.student && !/^toefl/.test(x.id)).flatMap(x => x.items).find(it => it.type === "group" && it.passage && it.passage.length);
    const it = g && typeof passageSpeech === "function" && passageSpeech(g).find(x => /[A-Za-z]/.test(x.text) && x.text.split(" ").length >= 6);
    if (it) playItems([it]); else toast("找不到試聽的句子");
  }
  else if (a === "set-use") { store.who = b.dataset.n; store.histWho = ""; save(true); render(); toast(`現在的作答人是 ${b.dataset.n}`); }
  else if (a === "set-add") {
    const nm = canonName(($("#set-newname") || {}).value || ""); if (!nm) { toast("請輸入名字"); return; }
    addUserFlow(nm, b);   // sync.js：撞名、保留名字、格式不對都走同一套（不是我 → 建議名字）
  }
  else if (a === "set-remove") {
    const n = b.dataset.n, code = store.codes[n] || "";
    if ((store.outbox || []).some(x => nameKey(x.who) === nameKey(n))) { toast(`${n} 還有成績沒上傳，等上傳完再移除`); return; }
    sheet(`<h3>把 ${esc(n)} 從這台裝置移除？</h3><p class="muted" style="margin:0 0 10px">紀錄都存在雲端，不會刪掉。之後要在這台（或別台）裝置使用，輸入名字和個人代碼就能找回。</p>
      ${store.teacherCode ? "" : `<p style="margin:0 0 10px"><b>移除後要等 1 天</b>，這個位子才能給新名字用（${esc(n)} 本人隨時可以用名字＋代碼找回）。</p>`}
      <p style="margin:0 0 14px">請先記下代碼：<b style="font-size:20px;letter-spacing:.12em;font-family:ui-monospace,Menlo,monospace">${esc(code)}</b></p>
      <div class="row" style="justify-content:flex-end"><button class="btn" data-act="close-sheet">取消</button><button class="btn primary" data-act="set-remove-ok" data-n="${esc(n)}">我記下了，移除</button></div>`);
  }
  else if (a === "set-remove-ok") {
    const n = b.dataset.n; delete store.codes[n];
    if (!store.teacherCode) store.userGone = [...(store.userGone || []).filter(x => Date.now() - x.t < USER_COOLDOWN && nameKey(x.n) !== nameKey(n)), { n, t: Date.now() }];
    store.names = store.names.filter(x => nameKey(x) !== nameKey(n));
    if (nameKey(store.who) === nameKey(n)) store.who = deviceUsers()[0] || "";
    store.histWho = ""; save(true); closeSheet(); render(); toast(`已從這台裝置移除 ${n}`);
  }
  else if (a === "set-tlogout") {
    TC_AUTH.clear();   // 老師代碼、全班成績與代碼一起清掉（tcauth.js → app.js 的 tDataWipe）
    if (view === "teacher" || view === "grade") go("settings"); else render(); toast("已在這台裝置登出老師");
  }
});

/* 這台裝置已經有使用者（不是老師裝置）時，作答人一定是其中一位 */
if (typeof deviceUsers === "function" && !store.teacherCode && deviceUsers().length && !deviceUsers().includes(store.who)) { store.who = deviceUsers()[0]; save(true); }

/* 字體大小：放大縮小整個內容區（底部選單不變） */
function applyFont() { const r = document.documentElement; r.classList.remove("fs-s", "fs-l"); const f = store.settings.fontSize; if (f === "s" || f === "l") r.classList.add("fs-" + f); }
applyFont();

/* 從後台按「老師總覽」過來（../?teacher）：已經在後台登入才打開；沒登入的人就是一般首頁 */
if (/[?&]teacher(=|&|$)/.test(location.search)) addEventListener("apex-ready", () => {
  const u = new URL(location.href); u.searchParams.delete("teacher"); u.searchParams.delete("nointro"); history.replaceState(history.state, "", u.pathname + u.search + u.hash);
  if (!store.teacherCode) return;
  go("teacher"); pullRemote(); if (typeof tBugLoad === "function" && !tBugAuto) { tBugAuto = true; tBugLoad(true); }
}, { once: true });
