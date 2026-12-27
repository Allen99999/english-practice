/* ===== 成績同步（Google 試算表 / Apps Script）＋ 個人代碼 ===== */
const SYNC_ON = !!(SITE_CONFIG.SYNC_URL);
store.outbox = store.outbox || [];
store.codes = store.codes || {};   // 名字 → 個人代碼（像密碼，換裝置時用來找回紀錄）
const CODE_CHARS = "abcdefghjkmnpqrstuvwxyz23456789"; // 拿掉容易看錯的 i l o 0 1
function newCode() { const r = crypto.getRandomValues(new Uint32Array(6)); return [...r].map(x => CODE_CHARS[x % CODE_CHARS.length]).join(""); }
function normCode(s) { return String(s || "").trim(); }   // 代碼分大小寫（2026-12-15）：只去掉前後空白；系統產生的代碼仍只用小寫
function validCode(s) { return /^[A-Za-z0-9]{6,12}$/.test(s); }   // 新代碼 6～12 碼（舊的 4～5 碼照樣能登入）
function compactAttempt(a) { return { id: a.id, optv: a.optv, quick: a.quick ? 1 : undefined, who: a.who, kind: a.kind, title: a.title, banks: a.banks, date: a.date, duration: a.duration, qs: a.qs, ans: a.ans, words: a.words, maxCombo: a.maxCombo, score: a.score, total: a.total, hints: a.hints, late: a.late, card: typeof cardOf === "function" && cardOf(a.who) ? { char: cardOf(a.who).char, outfit: cardOf(a.who).outfit, scene: cardOf(a.who).scene, av: cardOf(a.who).av } : undefined }; }
async function postSync(payload, timeout) {
  const ctl = timeout ? new AbortController() : null; const tm = ctl && setTimeout(() => ctl.abort(), timeout);
  try {
    const r = await fetch(SITE_CONFIG.SYNC_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), signal: ctl && ctl.signal });
    const j = await r.json(); if (!j.ok) { const e = new Error(j.error || "sync failed"); e.server = true; e.data = j; throw e; } return j;
  } finally { clearTimeout(tm); }
}
/* AI 批改專用（2026-12-25）：網路斷掉（換 Wi-Fi、手機鎖定畫面）會自動再送。同一份內容後端只批改一次、只扣一次額度（Ai.gs 的 aiGrade_），重送會接到同一份結果。
   aiLeaving：正在重新整理或離開網頁，請求被瀏覽器中斷不算失敗，下次開網頁會自動接著等（aigrade.js 的 aiResume）。 */
let aiLeaveT = 0; const aiLeaving = () => aiLeaveT > 0 && Date.now() - aiLeaveT < 6000;
["pagehide", "beforeunload"].forEach(n => addEventListener(n, () => { aiLeaveT = Date.now(); }));
addEventListener("pageshow", () => { aiLeaveT = 0; });
async function aiSend(payload, timeout) {
  for (let k = 0; ; k++) {
    try { return await postSync(payload, timeout); }
    catch (e) {
      if (e.name === "AbortError" || e.server && e.message !== "pending" || k >= 3 || aiLeaving()) throw e;
      for (let n = 0; document.hidden && n < 600; n++) await new Promise(ok => setTimeout(ok, 1000));   // 畫面回來再送
      await new Promise(ok => setTimeout(ok, 2000 * (k + 1)));
    }
  }
}
const CODE_ERR = { "wrong code": "名字或代碼不對，請確認和之前輸入的一模一樣（代碼有分大小寫）", "locked": "代碼輸錯太多次，請 15 分鐘後再試（代碼有分大小寫）", "no such name": "名字或代碼不對，請確認和之前輸入的一模一樣（代碼有分大小寫）", "bad code": "代碼要 6～12 個英文字母或數字（有分大小寫）", "reserved": "這個名字不能使用，請換一個名字" };
/* 保留名字（官方、老師、APX…）：後端 claim／whois 回 reserved 時，直接顯示建議名字 */
function reservedSheet(name) { suggestSheet(name, true); }
/* 名字格式（2026-12-15）：只檢查新名字（雲端已經有的舊名字含空格或符號照樣能用、能找回） */
const NAME_FMT_MSG = "名字只能用英文、數字、中文、底線 _ 和點 .，不能有空格或其他符號（點不能放在開頭、結尾，也不能連續兩個）";
function nameFmtOk(n) { n = String(n || "").trim(); return !!n && n.length <= 20 && /^[\p{L}\p{N}_.]+$/u.test(n) && !/^\.|\.$|\.\./.test(n); }
function badNameSheet(name) {
  forgetName(name); lastWelcome = null;
  sheet(`<h3>這個名字不能用</h3><p class="muted" style="margin:0 0 14px">「${esc(name)}」：${NAME_FMT_MSG}。</p>
  <div class="row" style="justify-content:flex-end"><button class="btn primary" data-act="not-me">換個名字</button></div>`);
  const sc = $("#scrim"); if (sc) sc.onDismiss = notMe;
}
/* 名字建議（2026-12-15，仿 IG）：撞名按「不是我」、或碰到保留名字時，同一個 sheet 換成「試試這些」＋自己輸入。
   被拒絕的名字先清掉（不留在 store.who、名字清單）；點建議＝直接用（接新名字流程：選角色，開始作答時登記代碼）；
   自己輸入要按確定或 Enter 才檢查（不邊打邊查），又撞名或是保留名字就換一組新建議。 */
function forgetName(nm) {
  if (nm) store.names = (store.names || []).filter(n => nameKey(n) !== nameKey(nm) || knownHere(n));
  if (!knownHere(store.who)) store.who = "";
  const f = $("#who"); if (f && !knownHere(f.value)) f.value = store.who || "";
  const g = $("#set-newname"); if (g) g.value = "";   // 設定頁新增使用者的輸入框
  save();
}
let nsSeq = 0;
function suggestSheet(name, reserved) {
  forgetName(name); lastWelcome = null;
  const seq = ++nsSeq;
  sheet(`<div class="ns"><h3 style="margin:0 0 6px">${reserved ? "這個名字不能使用" : `「${esc(name)}」已經有人使用了`}</h3>
  <p class="muted" style="margin:0 0 10px">${reserved ? "這是保留給網站官方的名字。" : "每個名字只能有一個人用。"}試試這些：</p>
  <div class="ns-list" id="ns-list"><span class="muted" style="font-size:14px">產生中…</span></div>
  <div class="ns-own"><span class="muted" style="font-size:14px;white-space:nowrap">或自己輸入：</span><input id="ns-in" class="field" maxlength="20" autocomplete="off" enterkeyhint="done" placeholder="新名字"><button class="btn primary" data-act="ns-go">確定</button></div></div>`);
  const sc = $("#scrim"); if (sc) sc.onDismiss = notMe;
  postSync({ action: "namesuggest", name }, 8000).then(j => {
    const el = $("#ns-list"); if (!el || seq !== nsSeq) return;
    const list = (j.names || []).filter(n => !knownHere(n));
    el.innerHTML = list.length ? list.map(n => `<button class="chip ns-pick" data-act="ns-pick" data-n="${esc(n)}">${esc(n)}</button>`).join("") : `<span class="muted" style="font-size:14px">請自己輸入一個新名字。</span>`;
  }).catch(() => { const el = $("#ns-list"); if (el && seq === nsSeq) el.innerHTML = `<span class="muted" style="font-size:14px">暫時想不出建議，請自己輸入一個新名字。</span>`; });
}
/* 名字是從哪裡輸入的（2026-12-15 修：設定頁「新增使用者」撞名按「不是我」會直接跳回首頁）：
   "settings"＝設定頁新增使用者（換名字後要完成新增、留在設定頁），"home"＝首頁作答人／開始作答 */
let nameCtx = "home";
/* 設定頁新增使用者：登記代碼 → 設成作答人 → 還沒有名片就選角色 */
function addUserFlow(nm, btn) {
  nameCtx = "settings";
  if (userLimitHit(nm)) { userLimitSheet(); return; }
  if (btn) btn.disabled = true;
  ensureCode(nm).then(ok => {
    if (btn) btn.disabled = false; if (!ok) return;
    store.who = nm; store.names = [nm, ...(store.names || []).filter(x => nameKey(x) !== nameKey(nm))].slice(0, 8); save(true); render();
    if (typeof cardOf === "function" && !cardOf(nm) && typeof openCardEditor === "function") setTimeout(() => openCardEditor(nm, true), 30);
  });
}
/* 用一個新名字：和在首頁輸入新名字一樣（還沒有名片就打開選角色）；從設定頁來的就完成新增使用者 */
function useNewName(n) {
  if (nameCtx === "settings" && view === "settings") { closeSheet(); addUserFlow(n); return; }
  closeSheet();
  store.who = n; save();
  if (view !== "home") go("home"); else rerenderKeep();
  setTimeout(() => {
    const f = $("#who"); if (f) f.value = n;
    if (typeof cardOf === "function" && !cardOf(n) && typeof openCardEditor === "function") openCardEditor(n, true);
  }, 30);
}
async function nsTry(raw) {
  const n = String(raw || "").trim().replace(/\s+/g, " ");
  if (!n) { toast("請輸入名字"); return; }
  const fix = canonName(n);
  if (knownHere(fix)) { useNewName(fix); return; }
  const btn = $('[data-act="ns-go"]'); if (btn) { btn.disabled = true; btn.textContent = "確認中…"; }
  let j = null;
  try { j = await postSync({ action: "whois", name: fix }, 8000); } catch (e) { }   // 離線：當作新名字，交卷登記時再確認
  if (j && j.reserved && !store.teacherCode) { suggestSheet(fix, true); return; }
  if (j && j.exists) { suggestSheet(j.name || fix, false); return; }
  if (!nameFmtOk(fix)) { if (btn) { btn.disabled = false; btn.textContent = "確定"; } toast(NAME_FMT_MSG); return; }
  useNewName(fix);
}

/* 名字不分大小寫（Kevin / kevin / KEVIN 是同一個人）：回傳這台裝置上已經有的那個寫法 */
const nameKey = s => String(s || "").trim().replace(/\s+/g, " ").toLowerCase();
function canonName(name) {
  const k = nameKey(name); if (!k) return String(name || "").trim();
  const pools = [Object.keys(store.codes || {}), store.names || [], Object.keys(store.cards || {}), (store.attempts || []).map(a => a.who)];
  for (const p of pools) { const hit = p.find(n => nameKey(n) === k); if (hit) return hit; }
  return String(name || "").trim().replace(/\s+/g, " ");
}
/* 這台裝置上認得這個名字嗎（有代碼或有紀錄）＝不用再問後端 */
function knownHere(name) { const k = nameKey(name); return Object.keys(store.codes || {}).some(n => nameKey(n) === k) || (store.attempts || []).some(a => nameKey(a.who) === k); }

/* 開始作答前：這個名字在這台裝置還沒有代碼 → 向後端登記一個新的；名字已被登記 → 請他輸入代碼 */
/* 每台裝置最多 2 位使用者（＝這台裝置存了代碼的名字）；存過老師代碼的裝置不限（2026-12-14 Allen） */
const MAX_USERS = 2;
const deviceUsers = () => Object.keys(store.codes || {});
/* 移除使用者後 1 天內，那個位子不能給新名字用（2026-12-14 Allen：防止一直刪了再建新名字刷 AI 額度）；
   被移除的本人用名字＋代碼找回不受影響。只存在這台裝置（store.userGone）。 */
const USER_COOLDOWN = 86400000;
function userCooling() { const now = Date.now(), cur = deviceUsers().map(nameKey); return (store.userGone || []).filter(x => now - x.t < USER_COOLDOWN && !cur.includes(nameKey(x.n))); }
const userSlotsUsed = () => deviceUsers().length + userCooling().length;
const coolUntil = x => { const d = new Date(x.t + USER_COOLDOWN); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
function userLimitHit(name) {
  if (store.teacherCode) return false;
  const k = nameKey(name); if (deviceUsers().some(n => nameKey(n) === k)) return false;
  if (userCooling().some(x => nameKey(x.n) === k)) return false;   // 剛移除的本人回來
  return userSlotsUsed() >= MAX_USERS;
}
function userLimitSheet() {
  const cool = userCooling(), users = deviceUsers();
  sheet(`<h3>這台裝置已經有 ${MAX_USERS} 位使用者</h3><p class="muted" style="margin:0 0 10px">每台裝置最多 ${MAX_USERS} 位${users.length ? "：" + users.map(esc).join("、") : ""}。</p>
  ${cool.length ? `<p style="margin:0 0 12px">剛從這台裝置移除的 ${cool.map(x => esc(x.n)).join("、")}，位子要等到 <b>${cool.map(coolUntil).sort()[0]}</b> 才能給新名字用（移除後要等 1 天）。${cool.map(x => esc(x.n)).join("、")} 本人用名字＋個人代碼找回不受影響。</p>`
    : `<p style="margin:0 0 12px">要換別人用，請先到「設定」把其中一位從這台裝置移除（紀錄都存在雲端，之後用名字＋個人代碼就能找回）。<br><b>注意：移除後要等 1 天，才能在這台裝置加新名字。</b></p>`}
  <div class="row" style="justify-content:flex-end"><button class="btn" data-act="close-sheet">知道了</button><button class="btn primary" data-act="tab" data-v="settings">到設定</button></div>`);
}
/* opts.sheet：登記成功後跳出「你的個人代碼」畫面（選完角色按完成時用；開始作答時照舊只跳一行提示） */
async function ensureCode(name, opts) {
  if (!SYNC_ON || !name || store.codes[name]) return true;
  if (userLimitHit(name)) { userLimitSheet(); return false; }
  const code = newCode();
  try { await postSync({ action: "claim", name, code }, 6000); }
  catch (e) {
    if (e.server && e.message === "taken") { welcomeSheet({ name: e.data && e.data.name || name }); return false; }
    if (e.server && e.message === "reserved") { reservedSheet(name); return false; }
    if (e.server && e.message === "bad name") { badNameSheet(name); return false; }
    // 離線、逾時或後端忙線：先用新代碼，記下來，角色同步時再登記一次（syncCards；以前要等到交卷才會登記）
    (store.claimPend || (store.claimPend = {}))[name] = 1;
  }
  store.codes[name] = code; save(true);
  if (opts && opts.sheet) { if (typeof qsSheet === "function" && view === "home") qsSheet(name, "new", code); else codeSheet(name, code); }   // 首頁：代碼和「你要考什麼？」同一個畫面
  else toast(`你的個人代碼是 ${code}，在「設定」可以查看和修改`);
  return true;
}
/* 新名字登記完成（2026-12-17 Allen）：顯示系統產生的個人代碼；「修改代碼」直接到設定頁改（順便知道位置） */
function codeSheet(name, code) {
  sheet(`<h3 style="margin:0">登記完成</h3>
  <p class="muted" style="margin:6px 0 0">這是 ${esc(name)} 的個人代碼，換裝置時用名字＋代碼找回紀錄。</p>
  <div class="cs-code"><span class="cs-val" aria-label="個人代碼">${esc(code)}</span><button class="btn sm" data-act="cs-copy" data-code="${esc(code)}">複製</button></div>
  <div class="row" style="margin-top:14px;gap:8px"><button class="btn" data-act="cs-edit" data-n="${esc(name)}" style="flex:1">修改代碼</button><button class="btn primary" data-act="cs-ok" style="flex:1">知道了</button></div>`);
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act='cs-copy'],[data-act='cs-ok'],[data-act='cs-edit']"); if (!b) return;
  if (b.dataset.act === "cs-ok") { closeSheet(); return; }
  if (b.dataset.act === "cs-edit") { const n = b.dataset.n; closeSheet(); go("settings"); setTimeout(() => codeEditSheet(n), 60); return; }
  const c = b.dataset.code;
  (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(() => { b.textContent = "已複製"; }, () => { b.textContent = "請手動記下"; });
});

/* 上傳佇列（2026-12-25 改）：一筆送不出去就先跳過，後面的照送；失敗的留在佇列、記 fails，下次排到最後再試。以前第一筆失敗，後面的全部卡住。
   - 同一份作答的補分數（fix）要等那份先送成功，所以同一個 id 失敗，它的 fix 也先跳過。
   - 代碼不對／被鎖：只跳過那個名字的，最後才問代碼。後端忙線、連續兩筆連不上：這次先停。 */
let flushing = false;
/* 沒傳上去的自動重送（2026-12-27）：第一次隔 8～20 秒，之後每次加倍、最長約 5 分鐘；時間隨機錯開，全班同時交卷才不會又一起撞上。
   代碼不對、名字不能用的不自動重送（要學生自己處理）。自動重送時不重複跳「還沒傳上去」的提示。 */
let reT = 0, reN = 0;
function flushLater() {
  clearTimeout(reT); if (reN >= 12) return;
  const base = Math.min(300000, 8000 * 2 ** reN++);
  reT = setTimeout(() => flushOutbox(true), base * (1 + Math.random() * 1.5));
}
/* 剛交卷的結果頁：同步狀態寫在日期旁邊，不跳通知（以前會蓋住下面的標題，2026-12-27） */
const syncNote = att => att.id && att.id === justFinished && !att.quick && typeof SYNC_ON !== "undefined" && SYNC_ON ? store.outbox.some(x => x.id === att.id && !x.fix) ? "成績同步中・" : "成績已同步・" : "";
async function flushOutbox(auto) {
  auto = auto === true;   // 也當事件處理函式用（online），那時會收到 Event
  if (!SYNC_ON || flushing || !store.outbox.length) return;
  flushing = true; let tell = false, offline = 0, askWho = "", reserved = false;   // tell：快速練習不提示（新用戶沒有老師，提示又會蓋住「再寫 10 題」）
  const tried = new Set(), skipId = new Set(), skipWho = new Set();
  const next = () => {
    const slow = new Set(store.outbox.filter(x => x.fails).map(x => x.id)), ok = store.outbox.filter(x => !tried.has(x) && !skipId.has(x.id) && !skipWho.has(nameKey(x.who)));
    return ok.find(x => !slow.has(x.id)) || ok[0];
  };
  const drop = a => { const k = store.outbox.indexOf(a); if (k >= 0) store.outbox.splice(k, 1); save(true); };
  try {
    for (let a; (a = next());) {
      tried.add(a);
      try {
        if (a.fix) {   // 交卷後才批好的題目：只補那幾題的分數（後端 latefix）；雲端沒有這份或已經補過就不用再送
          try { xpKeep(a.who, await postSync({ action: "latefix", id: a.id, name: a.who, code: store.codes[a.who] || "", ans: a.ans || {}, drop: a.drop || [], report: a.report }, 90000)); }
          catch (e) { if (!e.server || !/^(no such attempt|too old|too large|bad id|bad attempt|no such name)$/.test(e.message)) throw e; }
        } else {
          const { fails, ...att } = a;
          xpKeep(a.who, await postSync({ action: "submit", attempt: att, code: store.codes[a.who] || "" }, 90000)); if (!a.quick) tell = true;
        }
        offline = 0; drop(a);
      } catch (e) {
        const m = e.server ? e.message : "";
        if (m === "busy") break;
        if (m === "reserved") { drop(a); reserved = true; continue; }
        if (m === "wrong code" || m === "locked") { skipWho.add(nameKey(a.who)); if (m === "wrong code" && !askWho) askWho = a.who; continue; }
        skipId.add(a.id);
        if (!e.server && ++offline >= 2) break;   // 連續兩筆都連不上＝網路斷了，不算這幾筆的錯
        if (e.server) { offline = 0; a.fails = (a.fails || 0) + 1; save(true); }
      }
    }
  } finally { flushing = false; }
  const left = store.outbox.filter(x => !x.fix).length;
  if (store.outbox.some(x => !skipWho.has(nameKey(x.who)) && !(x.fails >= 5))) flushLater(); else { clearTimeout(reT); reN = 0; }
  if (reserved) toast("這個名字不能使用，這份成績只存在這台裝置");
  else if (tell && !(auto && left)) { if (left) toast(`有 ${left} 筆成績還沒傳上去，之後會自動再試`); else if (!(view === "result" && viewArg === justFinished)) toast("成績已同步到老師那邊"); }
  if (askWho) { loginSheet(askWho, `「${askWho}」的成績還沒上傳：這個名字已經登記過代碼，請輸入你的個人代碼。`); return; }
  const sn = document.getElementById("sync-note"); if (sn) sn.textContent = syncNote(findAtt(justFinished) || {});
  if (view === "home" || view === "hist") rerenderKeep();
}
function onAttemptSaved(att) {
  if (!SYNC_ON) return;
  store.outbox.push(compactAttempt(att)); save(true);
  flushOutbox();
}

/* 用代碼找回紀錄（換裝置時）：把雲端紀錄合併進這台裝置，並重建單字本 */
function mergeAttempts(list) {
  const ids = new Set(store.attempts.map(a => a.id)); let n = 0;
  cleanAtts(list).forEach(a => {
    if (ids.has(a.id)) {   // 這台還停在「批改中」、別台已經補好分數：換成雲端那份
      const o = store.attempts.find(x => x.id === a.id); if (o && o.late && !a.late) { o.ans = a.ans; o.score = a.score; delete o.late; } return; }
    ids.add(a.id); store.attempts.push(a); n++;
    const VB = store.vocab[a.who] || (store.vocab[a.who] = {});
    Object.values(a.words || {}).forEach(w => {
      const v = VB[w.k] || (VB[w.k] = { k: w.k, pos: w.pos, zh: w.zh, ph: !!w.ph, surf: w.surf || null, n: 0, ctx: [], ok: 0, miss: 0, first: a.date });
      v.n++; v.last = Math.max(v.last || 0, a.date); if (w.ctx && !v.ctx.includes(w.ctx)) v.ctx.push(w.ctx); v.ctx = v.ctx.slice(0, 3);
    });
    if (a.kind === "vocab") (a.qs || []).forEach((q, i) => { const v = VB[q.word]; const r = (a.ans || {})[i]; if (v && r) r.correct ? v.ok++ : v.miss++; });
  });
  store.attempts.sort((a, b) => b.date - a.date);
  return n;
}
function loginSheet(name, msg) {
  sheet(`<h3>用個人代碼找回紀錄</h3><p class="muted" style="margin:0 0 12px">${esc(msg || "在其他裝置做過練習？輸入當時的名字和個人代碼，就能把紀錄找回這台裝置。")}</p>
  <div style="display:flex;flex-direction:column;gap:10px"><input id="lg-name" class="field" placeholder="名字（要和之前一模一樣）" autocomplete="off" maxlength="20" value="${esc(name || "")}">
  <input id="lg-code" class="field" placeholder="個人代碼（有分大小寫）" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="12"></div>
  <p class="muted" style="font-size:13px;margin:10px 0 0">忘記代碼的話，請問老師。</p>
  <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-act="close-sheet">取消</button><button class="btn primary" data-act="do-login">找回紀錄</button></div>`);
  setTimeout(() => { const f = $(name ? "#lg-code" : "#lg-name"); if (f) f.focus(); }, 50);
}
async function doLogin(btn) {
  const name = (($("#lg-name") || {}).value || "").trim(), code = normCode(($("#lg-code") || {}).value);
  if (!name || !code) { toast("請輸入名字和個人代碼"); return; }
  if (userLimitHit(canonName(name))) { userLimitSheet(); return; }
  const label = btn.textContent; btn.disabled = true; btn.textContent = "查詢中…";
  try {
    const j = await postSync({ action: "login", name, code }, 15000);
    const who = j.name || name;   // 以後端登記的寫法為準
    store.codes[who] = code; store.who = who; store.names = [who, ...store.names.filter(n => nameKey(n) !== nameKey(who))].slice(0, 8);
    const n = mergeAttempts(j.attempts || []);
    restoreCard(who); save(true); closeSheet(); render();
    toast(n ? `找回 ${n} 筆紀錄` : "代碼正確，雲端沒有其他新紀錄");
    flushOutbox();
  } catch (e) { toast(e.server ? (CODE_ERR[e.message] || "找回失敗") : "連不上網路，請稍後再試"); btn.disabled = false; btn.textContent = label; }
}
/* 找回紀錄後：用最新一筆紀錄裡的名片設定還原這台裝置的名片 */
function restoreCard(who) {
  if (typeof cardOf !== "function" || cardOf(who)) return;
  const mine = store.attempts.filter(a => nameKey(a.who) === nameKey(who) && a.card && a.card.char).sort((a, b) => (b.date || 0) - (a.date || 0));
  if (mine.length) { store.cards = store.cards || {}; store.cards[who] = { char: mine[0].card.char, outfit: mine[0].card.outfit, scene: mine[0].card.scene, av: mine[0].card.av }; }
}

/* 新裝置輸入了已經有人用的名字：Welcome 畫面（名片＋輸入代碼＋教學） */
let whoisBusy = false;
function welcomeSheet(info) {
  lastWelcome = info;   // 「不是我」要知道是哪個名字（ensureCode 撞名時也會從這裡進來）
  const who = info.name, cfg = info.card && info.card.char ? info.card : null;
  const card = typeof playerCardHTML === "function"
    ? `<div class="wl-card">${playerCardHTML(who, cfg, { preview: { count: info.count, last: info.last, xp: info.xp } })}</div>` : "";
  sheet(`<div class="wl-head"><h3 style="margin:0">Welcome back, ${esc(who)}！</h3>
  <p class="muted" style="margin:6px 0 0">這個名字已經有人在用了。如果就是你，輸入你的個人代碼，就能把之前的紀錄、單字本和名片帶到這台裝置。</p></div>
  ${card}
  <input id="lg-code" class="field" placeholder="個人代碼（有分大小寫）" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="12" style="margin-top:12px">
  <input id="lg-name" type="hidden" value="${esc(who)}">
  <div class="row" style="margin-top:12px"><button class="btn primary" data-act="do-login" style="flex:1">登錄</button></div>
  <div class="row" style="margin-top:8px"><button class="btn ghost sm" data-act="code-help">${I.bulb}怎麼找我的代碼？</button><button class="btn ghost sm" data-act="not-me">不是我，換個名字</button></div>`);
  const sc = $("#scrim"); if (sc) sc.onDismiss = notMe;   // 點外面關掉＝不是我（這個名字還沒驗證，不能留著用）
  setTimeout(() => { const f = $("#lg-code"); if (f) f.focus(); }, 50);
}
/* 輸入名字按 Enter 後馬上出現：等雲端確認這個名字有沒有人用 */
function nameCheckSheet(name) {
  sheet(`<div class="nc-wait"><span class="nc-spin" aria-hidden="true"></span><div><b>正在確認名字…</b><div class="muted" style="font-size:14px;margin-top:2px">「${esc(name)}」</div></div></div>`);
  const sc = $("#scrim"); if (sc) sc.onDismiss = () => { };   // 等結果，點外面不關
}
/* 不是我／關掉歡迎畫面：清掉這個名字，回到輸入名字的地方 */
function notMe() {
  const nm = lastWelcome && lastWelcome.name;
  closeSheet();
  if (nm) store.names = (store.names || []).filter(n => nameKey(n) !== nameKey(nm) || knownHere(n));
  if (!knownHere(store.who)) store.who = "";
  save();
  if (nameCtx === "settings" && view === "settings") {   // 設定頁新增使用者：留在設定頁、清掉輸入框
    rerenderKeep(); setTimeout(() => { const f = $("#set-newname"); if (f) { f.value = ""; f.focus(); } }, 30); return;
  }
  if (view !== "home") go("home"); else rerenderKeep();
  setTimeout(() => { const f = $("#who"); if (f) { f.value = ""; f.scrollIntoView({ block: "center", behavior: "smooth" }); f.focus(); } }, 30);
}
function codeHelpSheet() {
  sheet(`<h3>怎麼找我的個人代碼？</h3>
  <ol class="wl-steps"><li>拿出你<b>之前練習用的那台裝置</b>（手機、平板或電腦），打開 APX English。</li>
  <li>點畫面最下面的<b>「紀錄」</b>。</li>
  <li>最上面那張卡片<b>「我的個人代碼」</b>，裡面 6 個英文字母和數字就是你的代碼。</li>
  <li>在那裡也可以按<b>「修改」</b>把代碼換成你記得住的。</li></ol>
  <p class="muted" style="font-size:13.5px;margin:12px 0 0">找不到舊裝置？直接問老師，老師那邊查得到你的代碼。</p>
  <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" data-act="back-welcome">知道了</button></div>`);
  const sc = $("#scrim"); if (sc) sc.onDismiss = () => lastWelcome ? welcomeSheet(lastWelcome) : notMe();
}
function codeEditSheet(name) {
  sheet(`<h3>修改個人代碼</h3><p class="muted" style="margin:0 0 12px">「${esc(name)}」的新代碼：6～12 個英文字母或數字（有分大小寫，大寫、小寫算不同字）。改好之後，換裝置時要用新代碼找回紀錄。</p>
  <input id="cd-new" class="field" placeholder="新代碼" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="12" value="${esc(store.codes[name] || "")}">
  <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-act="close-sheet">取消</button><button class="btn primary" data-act="do-setcode" data-n="${esc(name)}">儲存</button></div>`);
  setTimeout(() => { const f = $("#cd-new"); if (f) { f.focus(); f.select(); } }, 50);
}
async function doSetCode(btn, name) {
  const nc = normCode(($("#cd-new") || {}).value);
  if (!validCode(nc)) { toast(CODE_ERR["bad code"]); return; }
  if (nc === store.codes[name]) { closeSheet(); return; }
  btn.disabled = true; btn.textContent = "儲存中…";
  try {
    await postSync({ action: "setcode", name, code: store.codes[name], newCode: nc }, 15000);
    store.codes[name] = nc; save(true); closeSheet(); render(); toast("代碼已更新");
  } catch (e) {
    if (e.server && e.message === "no such name") { store.codes[name] = nc; save(true); closeSheet(); render(); toast("代碼已更新"); }
    else { toast(e.server ? (CODE_ERR[e.message] || "儲存失敗") : "連不上網路，請稍後再試"); btn.disabled = false; btn.textContent = "儲存"; }
  }
}

function syncHomeHTML() {
  if (!SYNC_ON) return "";
  const n = store.outbox.length;
  return `<div class="muted" style="font-size:13px">${n ? `還有 ${n} 筆成績等待上傳 <button class="chip" data-act="sync-now">重新上傳</button>` : "交卷後成績會自動同步給老師"}・換裝置找回紀錄、個人代碼都在<button class="chip" data-act="tab" data-v="settings">設定</button></div>`;
}
function syncHistHTML() {
  if (!SYNC_ON) return "";
  const n = store.outbox.length;
  const who = store.histWho || store.who;
  const code = who && store.codes[who];
  return `<div class="glass card" style="display:flex;flex-direction:column;gap:10px"><div style="font-weight:700">我的個人代碼</div>
  ${code ? `<div class="row" style="align-items:center;gap:12px"><span>${esc(who)}</span><b class="mycode" data-code="${esc(code)}" style="font-size:22px;letter-spacing:.12em;font-family:ui-monospace,Menlo,monospace">${"●".repeat(code.length)}</b><button class="btn ghost" data-act="code-show" aria-pressed="false">顯示</button><button class="btn ghost" data-act="code-edit" data-n="${esc(who)}">修改</button></div>
  <div class="muted" style="font-size:14px">像密碼一樣，請記下來、不要給別人。換裝置時輸入名字和這個代碼，就能找回紀錄。</div>`
    : `<div class="muted" style="font-size:14px">${who ? `「${esc(who)}」在這台裝置還沒有代碼，開始作答時會自動產生。` : "輸入名字開始作答後，會自動產生個人代碼。"}</div>`}
  <div class="row"><button class="btn" data-act="login">在這台裝置找回其他紀錄</button></div>
  <div class="muted" style="font-size:13px">${n ? `還有 ${n} 筆成績等待上傳（網路恢復後會自動重試） <button class="chip" data-act="sync-now">重新上傳</button>` : "交卷後成績會自動同步給老師，不用另外傳。"}</div></div>`;
}
function syncTeacherHTML() {
  if (!SYNC_ON) return "";
  const st = store.remoteStudents || [];
  return `<div class="glass card" style="display:flex;flex-direction:column;gap:10px"><div style="font-weight:700">雲端成績</div>
  <div class="row"><button class="btn primary" data-act="sync-pull">${store.remoteAt ? "更新" : "載入"}全班成績</button></div>
  <div class="muted" style="font-size:13px">${store.remoteAt ? `上次更新 ${fmtDate(store.remoteAt)}，共 ${store.remoteCount || 0} 筆` : store.teacherCode ? "按「載入全班成績」就能看到所有學生交卷的紀錄" : "老師登入已結束，請從後台重新登入"}</div>
  ${st.length ? `<details><summary style="cursor:pointer;font-size:14px">學生個人代碼（${st.length} 人，學生忘記時可以查）</summary>
  <div style="display:grid;grid-template-columns:auto auto;gap:4px 16px;justify-content:start;margin-top:8px;font-size:14px">${st.map(s => `<span>${esc(s.name)}</span><b style="font-family:ui-monospace,Menlo,monospace">${esc(s.code)}</b>`).join("")}</div></details>` : ""}
  ${rosterHTML()}
  <details><summary style="cursor:pointer;font-size:14px">解除鎖定（學生代碼輸錯 5 次會鎖 15 分鐘）</summary>
  <div class="row" style="margin-top:8px;gap:8px"><input id="unlockin" class="field" placeholder="學生名字" maxlength="30" style="max-width:200px"><button class="btn sm" data-act="t-unlock">解除鎖定</button></div>
  <div class="muted" style="font-size:12.5px;margin-top:4px">鎖定是以名字為單位：有人故意輸錯讓同學被鎖時，在這裡輸入那位同學的名字就能馬上解開。</div></details></div>`;
}
/* 學生名單（2026-12-15 網站對外公開）：老師總覽只顯示名單上的人；移出名單只是不顯示，不刪資料 */
function rosterHTML() {
  if (!store.teacherCode || !store.tRoster) return "";
  const r = store.tRoster.slice().sort((a, b) => a.localeCompare(b));
  return `<details ${store.ui && store.ui.rosterOpen ? "open" : ""}><summary style="cursor:pointer;font-size:14px">學生名單（${r.length} 人，只有名單上的人會出現在總覽）</summary>
  <div class="row" style="margin-top:8px;gap:8px"><input id="rosterin" class="field" placeholder="輸入名字" maxlength="30" style="max-width:200px"><button class="btn primary sm" data-act="t-roster-add">加入學生名單</button></div>
  <div class="muted" style="font-size:12.5px;margin-top:4px">加入後，這個人過去的紀錄會一起出現；移出名單只是不顯示，資料不會刪掉。網站公開的其他使用者不會出現在這裡。</div>
  <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">${r.map(n => `<span class="chip" style="display:inline-flex;gap:6px;align-items:center">${esc(n)}<button class="btn ghost sm" data-act="t-roster-rm" data-n="${esc(n)}" title="移出名單" aria-label="把 ${esc(n)} 移出名單" style="padding:0 6px;min-height:0">✕</button></span>`).join("")}</div></details>`;
}
async function rosterOp(op, name) {
  name = String(name || "").trim().replace(/\s+/g, " ");
  if (!name) { toast("請輸入名字"); return; }
  if (typeof teacherPost !== "function") return;
  store.ui = store.ui || {}; store.ui.rosterOpen = true;
  const j = await teacherPost({ action: "roster", op, name }, op === "add" ? `已把 ${name} 加入學生名單` : `已把 ${name} 移出名單（資料沒有刪）`);
  if (j) pullRemote();   // 重新載入：加入的人過去的紀錄一起出現，移出的人從總覽消失
}
async function pullRemote() {
  const code = store.teacherCode;
  if (!code) { toast("請從後台登入老師"); return; }
  try {
    const j = await postSync({ action: "tlist", teacherCode: code }, 60000);   // 老師代碼放在 POST 內容，不放網址（2026-12-18）
    store.teacherCode = code;
    const imp = store.imported || (store.imported = { attempts: [], vocab: {}, at: 0 });
    imp.attempts = cleanAtts(j.attempts);   // 以雲端為準：老師刪掉的紀錄也會從這裡消失
    store.reviews = j.reviews || {}; store.tAppeals = j.appeals || []; applyReviews();   // 申訴清單＝老師的待批改來源
    imp.at = store.remoteAt = Date.now(); store.remoteCount = j.attempts.length; store.remoteStudents = j.students || []; store.tRoster = j.roster || null;   // 後端只回傳學生名單上的人（2026-12-15）
    save(true); render(); toast(`載入 ${j.attempts.length} 筆雲端紀錄`);
  } catch (e) { if (e.server && /teacher code/.test(String(e.message)) && store.teacherCode) store.teacherCode = "";   // 代碼被改掉了：登出
    toast(String(e.message).includes("teacher") ? "老師代碼不對" : String(e.message).includes("locked") ? "老師代碼輸錯太多次，已鎖 24 小時" : "載入失敗，請檢查網路"); }
}
document.addEventListener("click", e => {
  const act = e.target.closest("[data-act]"); if (!act) return;
  const a = act.dataset.act;
  if (a === "sync-now") flushOutbox();
  if (a === "sync-pull") pullRemote();
  if (a === "t-unlock") { const n = String(($("#unlockin") || {}).value || "").trim(); if (!n) toast("請輸入名字"); else if (typeof teacherPost === "function") teacherPost({ action: "unlock", name: n }).then(j => { if (j) toast(j.wasLocked ? `已解除 ${n} 的鎖定` : `${n} 沒有被鎖，輸錯次數已歸零`); }); }
  if (a === "t-roster-add") rosterOp("add", ($("#rosterin") || {}).value);
  if (a === "t-roster-rm") { const n = act.dataset.n; sheet(`<h3>把 ${esc(n)} 移出學生名單？</h3><p class="muted" style="margin:0 0 16px">只是不在老師總覽顯示，作答紀錄、代碼、錄音都不會刪除，之後可以再加回來。</p><div class="row" style="justify-content:flex-end"><button class="btn" data-act="close-sheet">取消</button><button class="btn primary" data-act="t-roster-rm-ok" data-n="${esc(n)}">移出名單</button></div>`); }
  if (a === "t-roster-rm-ok") { if (typeof closeSheet === "function") closeSheet(); rosterOp("remove", act.dataset.n); }
  if (a === "tab" && act.dataset.v === "teacher" && store.teacherCode) setTimeout(pullRemote, 0);
  if (a === "login") loginSheet(store.who);
  if (a === "do-login") doLogin(act);
  if (a === "code-edit") codeEditSheet(act.dataset.n);
  if (a === "do-setcode") doSetCode(act, act.dataset.n);
});
let lastWelcome = null;
async function checkName(raw) {
  nameCtx = "home";
  const typed = String(raw || "").trim().replace(/\s+/g, " ");
  if (!typed) return;
  const fix = canonName(typed);
  if (fix !== typed) { const f = $("#who"); if (f) f.value = fix; store.who = fix; save(); if (view === "home") rerenderKeep(); }
  if (!SYNC_ON || knownHere(fix) || whoisBusy) return;
  whoisBusy = true;
  const free = view === "home" && !document.querySelector(".scrim,.cm-scrim");
  if (free) nameCheckSheet(fix);   // 馬上有反應，不讓學生以為已經好了
  const still = () => nameKey(($("#who") || {}).value || store.who) === nameKey(fix);
  let j = null;
  try { j = await postSync({ action: "whois", name: fix }, 8000); } catch (e) { }   // 離線或逾時：當作新名字，照舊流程走
  whoisBusy = false;
  const waiting = !!document.querySelector(".nc-wait");
  if (j && j.reserved && !store.teacherCode && view === "home" && still()) { reservedSheet(fix); return; }
  if (j && j.exists && !knownHere(j.name || fix) && view === "home" && still() && (waiting || !document.querySelector(".scrim,.cm-scrim"))) {
    const who = j.name || fix; const f = $("#who"); if (f) f.value = who;
    lastWelcome = { name: who, card: j.card, count: j.count, last: j.last };
    welcomeSheet(lastWelcome);
    return;
  }
  if (waiting) closeSheet();
  if (!(j && j.exists) && !nameFmtOk(fix) && view === "home" && still()) { badNameSheet(fix); return; }   // 新名字格式不對（雲端已有的舊名字不擋）
  if (view === "home" && still() && typeof cardOf === "function" && !cardOf(fix) && !document.querySelector(".scrim,.cm-scrim")) openCardEditor(fix, true);
}
document.addEventListener("change", e => { if (e.target && e.target.id === "who") checkName(e.target.value); });
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  if (b.dataset.act === "code-help") codeHelpSheet();
  if (b.dataset.act === "back-welcome") { if (lastWelcome) welcomeSheet(lastWelcome); else closeSheet(); }
  if (b.dataset.act === "not-me") { const nm = lastWelcome && lastWelcome.name; if (nm && $(".wl-head")) suggestSheet(nm, false); else notMe(); }   // 撞名「不是我」→ 建議其他名字
  if (b.dataset.act === "ns-pick") useNewName(b.dataset.n);
  if (b.dataset.act === "ns-go") nsTry(($("#ns-in") || {}).value);
});
document.addEventListener("keydown", e => {
  if (e.key !== "Enter") return;
  if (e.target.id === "ns-in") { nsTry(e.target.value); return; }
  if (e.target.id === "lg-code" || e.target.id === "lg-name") { const b = document.querySelector('[data-act="do-login"]'); if (b) b.click(); }
  if (e.target.id === "cd-new") { const b = document.querySelector('[data-act="do-setcode"]'); if (b) b.click(); }
});
/* 學生端：取回老師對自己作答的批改，更新這台裝置上的成績 */
let myRvBusy = false;
async function pullMyReviews(silent) {
  if (!SYNC_ON || myRvBusy) return; myRvBusy = true;
  let changed = 0, rosChanged = false;
  try {
    for (const who of Object.keys(store.codes || {})) {
      const mine = store.attempts.filter(a => (a.who || "未署名") === who); if (!mine.length) continue;
      if ((store.rosterOk || {})[nameKey(who)] === false) continue;   // 不在學生名單上＝沒有老師批改，不用問（2026-12-27；名單有變動時 cardsync 會告訴我們）
      let j; try { j = await postSync({ action: "myreviews", name: who, code: store.codes[who] }, 20000); } catch (e) { continue; }   // 一個名字出錯（例如被老師刪掉）不影響其他名字
      store.myAppeals = (store.myAppeals || []).filter(x => String(x.who || "").toLowerCase() !== String(who).toLowerCase()).concat(j.appeals || []);   // 自己送出的申訴與處理狀態
      const ros = store.rosterOk || (store.rosterOk = {}), rk = nameKey(who);   // 在不在學生名單上（決定解析頁要不要有「申訴這題」，2026-12-15）
      if (ros[rk] !== !!j.roster) { ros[rk] = !!j.roster; rosChanged = true; }
      mine.forEach(att => {
        const r = (j.reviews || {})[att.id]; if (!r) return;
        const before = JSON.stringify(att.regrade || []);
        applyMarks(att, r.marks || {}); att.tdone = !!r.done;
        if (JSON.stringify(att.regrade || []) !== before) changed++;
      });
    }
  } catch (e) { }
  myRvBusy = false;
  if (changed) { save(true); if (!silent || view === "hist" || view === "home") rerenderKeep(); toast(`老師批改了 ${changed} 份作答，成績已更新`); }
  else if (rosChanged) { save(true); if (view === "result") rerenderKeep(); }
}
document.addEventListener("click", e => { const t = e.target.closest('[data-act="tab"][data-v="hist"]'); if (t) setTimeout(() => pullMyReviews(true), 0); });
setTimeout(() => pullMyReviews(true), 2500);
/* 角色外觀跨裝置同步（2026-12-14）：每個有個人代碼的名字送出這台的名片，後端以 updated 較新的為準並回傳；
   開站、切回分頁（最多每分鐘一次）、存完角色時各跑一次 */
let cardSyncBusy = false, cardSyncAt = 0;
const CARD_GAP = 600000;   // 切回分頁時，最多每 10 分鐘問一次（2026-12-27 從 1 分鐘放寬，減少後端排隊）；開站和換角色照樣馬上同步
/* 經驗值以後端為準（2026-12-16，apps-script/Xp.gs）：交卷、cardsync 回傳的 xp 存起來，card.js 的 xpOf 會用 */
function xpKeep(who, j) {
  if (!j || typeof j.xp !== "number") return;
  const k = nameKey(who), o = store.xpSrv || (store.xpSrv = {}), old = o[k];
  o[k] = { xp: j.xp, last: j.xpLast || 0, at: Date.now() };
  if (!old || old.xp !== j.xp) { save(true); if (["home", "hist", "settings"].includes(view) && !document.querySelector(".ae-scrim")) setTimeout(rerenderKeep, 0); }
}
async function syncCards(force) {
  if (!SYNC_ON || cardSyncBusy || (!force && Date.now() - cardSyncAt < CARD_GAP)) return;
  cardSyncBusy = true; cardSyncAt = Date.now(); let changed = false, joined = false;
  try {
    for (const who of Object.keys(store.codes || {})) {
      const mine = (store.cards || {})[who] || null;
      const ask = () => postSync({ action: "cardsync", name: who, code: store.codes[who], card: mine }, 15000), pend = store.claimPend || {};
      let j; try { j = await ask(); }
      catch (e) {
        if (!(pend[who] && e.server && e.message === "no such name")) continue;   // 選角時後端太忙、沒登記成功的名字：現在補登記
        try { await postSync({ action: "claim", name: who, code: store.codes[who] }, 15000); j = await ask(); } catch (x) { continue; }
      }
      if (pend[who]) { delete pend[who]; changed = true; }
      if (typeof j.roster === "boolean") {
        const ros = store.rosterOk || (store.rosterOk = {}), k = nameKey(who);
        if (ros[k] !== j.roster) { if (j.roster) joined = true; ros[k] = j.roster; save(true); }
      }
      if (typeof j.bugs === "boolean") (store.bugHas || (store.bugHas = {}))[nameKey(who)] = j.bugs;
      xpKeep(who, j);
      const srv = j && j.card;
      if (srv && srv.char && (!mine || (srv.updated || 0) > (mine.updated || 0))) {
        (store.cards || (store.cards = {}))[who] = { char: srv.char, outfit: srv.outfit || "court", scene: srv.scene || "court", av: srv.av, updated: srv.updated }; changed = true;
      }
    }
  } catch (e) { }
  cardSyncBusy = false;
  if (joined) pullMyReviews(true);   // 剛被加進學生名單：馬上取回老師批改
  if (changed) { save(true); if (["home", "hist", "settings"].includes(view) && !document.querySelector(".ae-scrim")) rerenderKeep(); }
}
setTimeout(() => syncCards(true), 1800);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") syncCards(); });
addEventListener("online", flushOutbox);
setTimeout(flushOutbox, 1500);

/* 個人代碼預設遮住，按「顯示」才看得到（2026-12-14 建議 13） */
document.addEventListener("click", e => {
  const b = e.target.closest('[data-act="code-show"]'); if (!b) return;
  const el = b.parentElement.querySelector(".mycode"); if (!el) return;
  const on = b.getAttribute("aria-pressed") !== "true";
  el.textContent = on ? el.dataset.code : "●".repeat(el.dataset.code.length);
  b.setAttribute("aria-pressed", on); b.textContent = on ? "隱藏" : "顯示";
});
/* 線上人數（2026-12-15，網站狀態總覽）：作答中每 3 分鐘告訴後端「這個名字還在」（只送名字＋個人代碼，不送作答內容）；
   分頁在背景、沒有個人代碼（沒登入）就不送。進入作答後 30 秒內送第一次 */
let hbAt = 0;
setInterval(() => {
  if (!SYNC_ON || view !== "quiz" || document.hidden || Date.now() - hbAt < 175000) return;
  const who = (S && S.who) || store.who, code = who && store.codes && store.codes[who];
  if (!code) return;
  hbAt = Date.now();
  postSync({ action: "hb", name: who, code }, 15000).catch(() => { });
}, 30000);
