/**
 * 英文練習網站：成績同步後端（綁定在 Google 試算表上的 Apps Script）
 * - 學生交卷：POST {action:"submit", attempt, code}（名字已登記時，code 要對）
 * - 登記名字：POST {action:"claim", name, code} → 名字沒人用就登記；已登記回 taken
 * - 找回紀錄：POST {action:"login", name, code} → 回傳這個名字的全部作答紀錄
 * - 修改代碼：POST {action:"setcode", name, code, newCode}
 * - 老師讀取：GET ?action=list&teacherCode=...（含學生代碼，學生忘記時可以查）
 * 個人代碼存在「students」工作表；CLASS_CODE 留空就不檢查班級代碼。
 * - AI 批改：POST {action:"aigrade", ...}（見 Ai.gs）
 * 代碼放在 Secrets.gs（不會上傳到 GitHub）
 */
const SHEET_NAME = "attempts";
const HEADERS = ["receivedAt", "attemptId", "who", "title", "score", "total", "percent", "durationSec", "date", "json"];
const STUDENT_SHEET = "students";
const STUDENT_HEADERS = ["name", "code", "createdAt", "updatedAt", "card"];   // card（E 欄）＝角色外觀 JSON（2026-12-14）
const CODE_RE = /^[A-Za-z0-9]{6,12}$/;   // 新代碼 6～12 碼、分大小寫（2026-12-15）；已經存在的 4～5 碼舊代碼照樣能用（只在登記、修改時檢查）
/* 保留名字（2026-12-15，防止冒充官方）：只擋新登記，已登記的名字不受影響；用老師代碼可以登記。
   比對：不分大小寫、去掉空白與標點後 ① 完全等於 EXACT ② 開頭是 PREFIX ③ 含 CONTAINS（中文） */
const RESERVED_NAMES = {
  EXACT: ["apx", "apxenglish", "apex", "apexenglish", "admin", "administrator", "teacher", "official", "support", "staff", "system", "moderator", "owner", "ailun"],
  PREFIX: ["apx", "apex"],
  CONTAINS: ["官方", "老師", "老师", "管理員", "管理员", "客服", "站長", "站长"]
};
const MAX_FAILS = 5, LOCK_SEC = 900; // 同一個名字連續輸錯 5 次鎖 15 分鐘（2026-12-15 Allen；老師總覽可以「解除鎖定」）

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.appendRow(HEADERS); sh.setFrozenRows(1); }
  return sh;
}
/* 作答 JSON 太長時分幾格存（2026-12-25）：試算表一格最多 50,000 字元，整份雅思口說的 AI 批改約 6～10 萬，以前會整筆存不進去。
   第一段照舊放 J 欄；超過 ATT_CELL 才往右接 K～P 欄，每段前面加 ~（不會被當成公式或數字，也看得出是接續的）。一般作答只用 J 欄，舊紀錄不用改。
   讀寫作答 JSON 一律走 attCells_／attText_／attRead_／attWrite_，不要直接讀 J 欄。 */
const ATT_COL = 10, ATT_COLS = 7, ATT_CELL = 45000, ATT_MAX = 300000;
function attSheet_() {   // 確定右邊有足夠的欄位可以讀寫
  const sh = sheet_(), need = ATT_COL + ATT_COLS, have = sh.getMaxColumns();   // 最後一欄（Q）＝補分數的時間（Sync.gs 的 ATT_REV）
  if (have < need) sh.insertColumnsAfter(have, need - have);
  return sh;
}
function attCells_(txt) {   // 一份 JSON → ATT_COLS 格（用不到的是空字串）；不切在空白旁邊或 emoji 中間
  const out = []; let s = String(txt);
  while (s.length) {
    let n = Math.min(ATT_CELL, s.length);
    if (n < s.length) while (n > 1 && (/\s/.test(s[n - 1]) || /[\uD800-\uDBFF]/.test(s[n - 1]))) n--;
    out.push((out.length ? "~" : "") + s.slice(0, n)); s = s.slice(n);
  }
  if (out.length > ATT_COLS) throw new Error("too large");
  while (out.length < ATT_COLS) out.push("");
  return out;
}
function attText_(row, at) {   // 一列的值 → 完整 JSON；at＝J 欄在這列的位置
  let s = String(row[at] || "");
  for (let i = at + 1; i < at + ATT_COLS && String(row[i] || "")[0] === "~"; i++) s += String(row[i]).slice(1);
  return s;
}
function attRead_(sh, row) { return JSON.parse(attText_(sh.getRange(row, ATT_COL, 1, ATT_COLS).getValues()[0], 0)); }
function attWrite_(sh, row, txt) { sh.getRange(row, ATT_COL, 1, ATT_COLS).setValues([attCells_(txt)]); }
function students_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(STUDENT_SHEET);
  if (!sh) { sh = ss.insertSheet(STUDENT_SHEET); sh.appendRow(STUDENT_HEADERS); sh.setFrozenRows(1); sh.getRange("B:B").setNumberFormat("@"); }
  return sh;
}
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function name_(s) { return String(s || "").trim().replace(/\s+/g, " "); }
/* 名字比對一律不分大小寫：Kevin / kevin / KEVIN 是同一個人。顯示時用最早登記的那個寫法 */
function key_(s) { return name_(s).toLowerCase(); }
/* 用名字（或任何別人送來的字串）當 key 查物件一律用 has_，不要直接寫 !!obj[k]；用名字建物件時用 Object.create(null) */
function has_(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
const BAD_KEYS = ["constructor", "__proto__"];   // 程式保留字，不能當名字或作答 id
function code_(s) { return String(s || "").trim(); }   // 代碼分大小寫（2026-12-15）：只去掉前後空白，精確比對
/* 名字格式（2026-12-15，只擋新登記；舊名字含空格或符號照樣能用）：英文字母、數字、中文（任何文字的字母）、底線 _、點 .；
   點不能在頭尾、不能連續兩個；最長 NAME_MAX。名字是不是同一個照舊只看不分大小寫（key_），_ 和 . 的有無與位置都算不同名字 */
function nameOk_(name) {
  const n = name_(name);
  return !!n && BAD_KEYS.indexOf(key_(n)) < 0 && n.length <= NAME_MAX && /^[\p{L}\p{N}_.]+$/u.test(n) && !/^\.|\.$|\.\./.test(n);
}
/* 保留名字的比對去掉空白與所有標點（含 _ 和 .），所以 A.P.X、Ad_min 也算保留名字 */
function reserved_(name) {
  if (BAD_KEYS.indexOf(key_(name)) >= 0) return true;
  const n = name_(name).toLowerCase().replace(/[\s\p{P}\p{S}]/gu, "");
  if (!n) return false;
  return RESERVED_NAMES.EXACT.indexOf(n) >= 0 || RESERVED_NAMES.PREFIX.some(p => n.indexOf(p) === 0) || RESERVED_NAMES.CONTAINS.some(w => n.indexOf(w) >= 0);
}

/* 找名字在 students 的哪一列（不分大小寫；回傳 {row, code, name＝登記時的寫法} 或 null） */
function findStudent_(name) {
  const k = key_(name), sh = students_(), n = sh.getLastRow() - 1;
  if (n < 1) return null;
  const rows = sh.getRange(2, 1, n, 2).getValues();
  for (let i = 0; i < rows.length; i++) if (key_(rows[i][0]) === k) return { row: i + 2, code: code_(rows[i][1]), name: name_(rows[i][0]) };
  return null;
}
function register_(name, code) {
  const now = new Date();
  students_().appendRow([name, code, now, now]);
  CacheService.getScriptCache().remove("whoidx");
}
/* 輸錯次數（CacheService，10 分鐘後自動歸零） */
function locked_(name) { return fails_(name) >= MAX_FAILS; }
function fails_(name) { return Number(CacheService.getScriptCache().get("fail:" + key_(name)) || 0); }
/* 輸錯次數一定要排隊加（2026-12-27）：同時送很多個錯的代碼才不會少算 */
function fail_(name) {
  const c = CacheService.getScriptCache(), k = "fail:" + key_(name), how = lockTake_(10000);
  try { c.put(k, String(Number(c.get(k) || 0) + 1), LOCK_SEC); } finally { lockFree_(how); }
}
function okCode_(name) { CacheService.getScriptCache().remove("fail:" + key_(name)); }
/* 檢查名字＋代碼；回傳錯誤字串或 "" */
function check_(name, code) {
  const st = findStudent_(name);
  if (!st) return "no such name";
  return verify_(st, code);
}
/* 已找到的學生＋代碼：所有比對學生代碼的地方都走這裡（輸錯計次、10 次鎖 10 分鐘），回傳錯誤字串或 "" */
function verify_(st, code) {
  const n = fails_(st.name); if (n >= MAX_FAILS) return "locked";
  if (st.code !== code_(code)) { fail_(st.name); return "wrong code"; }
  if (n) okCode_(st.name); return "";
}

/* 排隊（2026-12-27）：同一時間只有一個請求能寫入。LOCK_ON＝這次執行已經拿到鎖（裡面再呼叫不會重複上鎖，也不會提早放掉）。
   放掉之前一定先 flush：試算表的寫入會先暫存，不 flush 的話下一個請求會讀到舊資料。flush 失敗會丟出錯誤，前端就知道沒存成功、會重送。 */
var LOCK_ON = null;
function lockTake_(ms) {
  if (LOCK_ON) return "in";
  const l = LockService.getScriptLock(); if (!l.tryLock(ms)) return "";
  LOCK_ON = l; return "new";
}
function lockFree_(how, flush) {
  if (how !== "new") return;
  const l = LOCK_ON;
  try { if (flush) SpreadsheetApp.flush(); } finally { LOCK_ON = null; l.releaseLock(); }
}
/* 等不到就回 busy（前端會隔一下自動重送） */
function withLock_(fn, ms) {
  const how = lockTake_(ms || 15000); if (!how) return json_({ ok: false, error: "busy" });
  try { return fn(); } finally { lockFree_(how, true); }
}
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.events && "destination" in body) return lineWebhook_(e, body);   // LINE webhook（Bugs.gs；網址要帶 ?line=暗號，而且只認 Allen 的 userId）
    if (CLASS_CODE && String(body.classCode || "").trim() !== CLASS_CODE) return json_({ ok: false, error: "wrong class code" });
    if (body.action === "aigrade") return statAiWrap_(body);   // 照常 aiGrade_，另外記次數與費用（Stats.gs）
    if (body.action === "stats" || body.action === "aipause") return statsRoute_(body);
    if (body.action === "hb") return statHb_(body);   // 作答中每 3 分鐘的心跳（Stats.gs 線上人數）   // 網站狀態總覽（Stats.gs，老師代碼）
    if (body.action === "sitecopy") return siteCopy_(body);   // 網站在別的網址執行（Bugs.gs，推 LINE）
    if (body.action === "aileft") return aiLeft_(body);   // 作文 AI 批改剩幾篇（只讀）
    if (body.action === "aigen") return aiGen_(body);   // 老師用的 AI 出題／生圖（AiGen.gs；網站前端不呼叫）
    if (/^t(list|audio|drive|bugimg|trashrec)$/.test(String(body.action || ""))) return teacherRoute_(body);   // 老師讀取（POST，2026-12-18 從 GET 搬過來）
    if (body.action === "whois") return whois_(body);
    if (body.action === "namesuggest") return nameSuggest_(body);   // 只讀：名字被用了／是保留名字時，建議 3 個可以用的名字   // 只讀：查名字有沒有人用、拿他的名片（新裝置的歡迎畫面）
    if (body.action === "myaudio") return myAudio_(body);   // 學生重聽自己的錄音（只讀，不佔用鎖）   // AI 批改要跑幾十秒，不佔用鎖（見 Ai.gs）
    if (/^(bug|mybugs$)/.test(String(body.action || ""))) { const r = bugRoute_(body); if (r) return r; }   // 回報問題（Bugs.gs），不佔用鎖
    if (body.action === "audio") return audioUpload_(body);   // 上傳錄音不佔用鎖（檔名各不相同）：寫雲端硬碟要好幾秒，佔著鎖會讓同時送出的 AI 批改等不到而失敗
    /* 只有真的要寫入時才排隊（2026-12-27）：下面這幾個先在外面查資料、驗證代碼，要寫的那一小段自己用 withLock_ 上鎖。
       以前全部動作一次只能處理一件，人多時光是開網站的查詢就會塞住交卷。 */
    switch (body.action) {
      case "submit": return statSeenRoute_(body, submit_);   // statSeenRoute_：成功了記「有動作」（Stats.gs 線上人數）
      case "claim": return claim_(body);
      case "login": if (rateLimited_("login", 400)) return json_({ ok: false, error: "busy" }); return login_(body);
      case "cardsync": if (rateLimited_("cardsync", 2000)) return json_({ ok: false, error: "busy" }); return statSeenRoute_(body, cardSync_);   // 角色外觀跨裝置同步
      case "attpull": return attPull_(body);   // 跨裝置同步（Sync.gs）：這台缺的作答
      case "attget": return attGet_(body);     // 一份完整的作答
      case "wordsync": return wordSync_(body); // 單字進度
      case "myreviews": if (rateLimited_("myreviews", 1000)) return json_({ ok: false, error: "busy" }); return statSeenRoute_(body, myReviews_);
    }
    return withLock_(() => {
      switch (body.action) {
        case "latefix": return statSeenRoute_(body, lateFix_);   // 交卷後 AI 才批好的題目：補分數
        case "setcode": return setcode_(body);
        case "review": return review_(body);
        case "appeal": return appeal_(body);   // 學生申訴一題（只有申訴的才會進老師的待批改）
        case "delete": return deleteAttempt_(body);
        case "delstudent": return deleteStudent_(body);
        case "xprebuild": return xpRebuildAll_(body);   // 經驗值全部重算（老師代碼，Xp.gs）
        case "roster": return roster_(body);
        case "unlock": { const te = teacherErr_(body.teacherCode); if (te) return json_({ ok: false, error: te }); const nm = name_(body.name); if (!nm) return json_({ ok: false, error: "missing name" }); const was = locked_(nm); okCode_(nm); return json_({ ok: true, wasLocked: was }); }   // 老師：清掉某個名字的輸錯
      }
      return json_({ ok: false, error: "unknown action" });
    });
  } catch (err) { return json_({ ok: false, error: String(err) }); }
}

/* 作答結構檢查（2026-12-27）：qs＝陣列（題號字串，單字練習是題目物件）、ans＝{ 題號: 答案物件 }。
   必要的不合就不收；ans 裡的空值拿掉，其他欄位型別不對就刪掉那一欄。不合格回 false */
const ATT_QS_MAX = 3000;   // 首頁題數選「全部」可能有好幾百題
function obj_(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
function attOk_(a) {
  if (!obj_(a) || !Array.isArray(a.qs) || !a.qs.length || a.qs.length > ATT_QS_MAX || !obj_(a.ans)) return false;
  if (!a.qs.every(q => typeof q === "string" ? !!q : obj_(q))) return false;
  const ks = Object.keys(a.ans);
  for (let i = 0; i < ks.length; i++) {
    const v = a.ans[ks[i]]; if (!/^\d{1,4}$/.test(ks[i])) return false;
    if (v === null) delete a.ans[ks[i]]; else if (!obj_(v)) return false;
  }
  if ("banks" in a && !(Array.isArray(a.banks) && a.banks.every(b => typeof b === "string"))) a.banks = [];
  ["words", "late", "card"].forEach(k => { if (k in a && !obj_(a[k])) delete a[k]; });
  if ("kind" in a && typeof a.kind !== "string") delete a.kind;
  ["who", "title"].forEach(k => { if (k in a && typeof a[k] !== "string") a[k] = a[k] == null ? "" : String(a[k]); });
  ["hints", "optv"].forEach(k => { if (k in a && typeof a[k] !== "number") delete a[k]; });
  const t = Number(a.date); a.date = t > 0 && t < 4102444800000 ? t : Date.now();
  return true;
}
function submit_(body) {
  const a = body.attempt || {};
  if (!a.id) return json_({ ok: false, error: "missing attempt" });
  // 基本檢查：擋掉格式怪異或過大的資料（避免有人亂塞東西進試算表）
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(String(a.id)) || BAD_KEYS.indexOf(String(a.id)) >= 0) return json_({ ok: false, error: "bad attempt" });
  if (!attOk_(a)) return json_({ ok: false, error: "bad attempt" });
  if (String(a.who || "").length > 30 || String(a.title || "").length > 200) return json_({ ok: false, error: "bad attempt" });
  if (JSON.stringify(a).length > ATT_MAX) return json_({ ok: false, error: "too large" });
  if (rateLimited_("submit", 1000)) return json_({ ok: false, error: "busy" });
  const name = name_(a.who), code = code_(body.code); let reg = false;
  if (name && name !== "未署名") {
    const st = findStudent_(name);
    if (st) { const e = verify_(st, code); if (e) return json_({ ok: false, error: e }); a.who = st.name; }   // 統一存成登記時的寫法
    else if (reserved_(name)) return json_({ ok: false, error: "reserved" });   // 保留名字不能自動登記（也不收紀錄）
    else if (!nameOk_(name)) return json_({ ok: false, error: "bad name" });   // 新名字格式不對
    else if (CODE_RE.test(code)) reg = true;   // 真正登記在下面（鎖裡面再查一次有沒有人用）
    else return json_({ ok: false, error: "wrong code" });   // 2026-12-18 資安：沒登記、也沒給合格代碼的新名字不收（以前會先存假紀錄，等名字被登記後出現在老師總覽）
  }
  const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };   // 2026-12-18 資安：數字欄位一律轉數字、字串防公式
  ["score", "total", "maxCombo", "origScore", "duration"].forEach(k => { if (k in a) a[k] = num(a[k]); });
  /* 鎖裡面只做：登記新名字、確認沒存過、寫入、計數、經驗值 */
  let added = false, xv = null, xr = null; try { if (name && name !== "未署名") xr = xpFind_(name); } catch (x) { }
  const out = withLock_(() => {
    if (reg) {
      const st = findStudent_(name);
      if (st) { const e = verify_(st, code); if (e) return json_({ ok: false, error: e }); a.who = st.name; }
      else register_(name, code);
    }
    const sh = attSheet_(), last = sh.getLastRow();
    if (last > 1 && sh.getRange(2, 2, last - 1, 1).getValues().some(r => r[0] === a.id)) return json_({ ok: true });
    sh.appendRow([new Date(), a.id, safe_(a.who || "未署名"), safe_(String(a.title || "")), a.score, a.total,
      a.total ? Math.round(a.score / a.total * 100) : "", a.duration || 0, a.date && !isNaN(new Date(a.date)) ? new Date(a.date) : ""].concat(attCells_(JSON.stringify(a))));
    added = true;
    try { statSubmit_(a); } catch (x) { }   // 狀態頁的每日計數（Stats.gs）
    try { xv = xpAdd_(a, xr) || null; } catch (x) { try { xpDrop_(a.who); } catch (y) { } }   // 經驗值（Xp.gs，2026-12-16 起後端計算）
    return json_({ ok: true });
  }, 12000);   // 等不到就先回 busy，前端隔一下自動重送；等太久會占住 Google 同時 30 個執行的名額
  if (!JSON.parse(out.getContent()).ok) return out;
  if (added) {
    const c = CacheService.getScriptCache(); c.remove("whos4:" + (c.get("whogen") || "0") + ":" + key_(a.who));   // 名片、次數變了
    try { statSubLog_(a); } catch (x) { }   // 狀態頁的交卷清單（appendRow 本身不會互相蓋到，不用排隊）
  }
  try { if (!xv && name && name !== "未署名") xv = xpGet_(a.who); } catch (x) { }
  return json_(xv ? Object.assign({ ok: true, xp: xv.xp, xpLast: xv.last }, attSig_(xv, added)) : { ok: true });
}
/* 交卷後 AI 才批好的題目（「不等了，直接交卷」，2026-12-25）：把那幾題的答案和分數補進原本那一列。
   只能補那份紀錄交卷時就標成「批改中」（late）的題目，而且限 2 天內、同一個名字＋個人代碼；其他題目、老師的批改（reviews 工作表）都不會動。
   總分由後端用「新分數－舊分數」算，不看前端送來的總分。 */
function lateFix_(body) {
  if (rateLimited_("latefix", 300)) return json_({ ok: false, error: "busy" });
  const name = name_(body.name), err = check_(name, code_(body.code)); if (err) return json_({ ok: false, error: err });
  const id = String(body.id || ""); if (!/^[A-Za-z0-9_-]{4,40}$/.test(id)) return json_({ ok: false, error: "bad id" });
  const sh = attSheet_(), n = v => { const x = Number(v); return isFinite(x) ? x : 0; }, k = key_(name); let row = 0;
  if (sh.getLastRow() > 1) sh.getRange(2, 2, sh.getLastRow() - 1, 2).getValues().forEach((r, i) => { if (String(r[0]) === id && key_(r[1]) === k) row = i + 2; });
  if (!row) return json_({ ok: false, error: "no such attempt" });
  const got = sh.getRange(row, 1).getValue(); if (got && Date.now() - new Date(got).getTime() > 1728e5) return json_({ ok: false, error: "too old" });
  let old = null; try { old = attRead_(sh, row); } catch (e) { return json_({ ok: false, error: "bad attempt" }); }
  if (!attOk_(old)) return json_({ ok: false, error: "bad attempt" });
  const a = JSON.parse(JSON.stringify(old)), late = a.late || {}, ans = obj_(body.ans) ? body.ans : {}, drop = (Array.isArray(body.drop) ? body.drop : []).map(String), pts = x => !x ? 0 : typeof x.pts === "number" ? x.pts : x.correct ? 1 : 0;
  a.ans = a.ans || {}; let diff = 0, hit = 0;
  Object.keys(late).forEach(i => {
    if (!/^\d{1,3}$/.test(i)) { delete late[i]; return; }
    const x = has_(ans, i) ? ans[i] : null;
    if (x && typeof x === "object" && !Array.isArray(x)) {
      const mx = Math.max(0, Math.min(20, n(x.max) || 20)); x.pts = Math.max(0, Math.min(mx, n(x.pts))); x.correct = !!x.correct; delete x.tmark;
      diff += x.pts - pts(a.ans[i]); a.ans[i] = x; delete late[i]; hit++;
    } else if (drop.indexOf(i) >= 0) { delete late[i]; hit++; }
  });
  if (Object.keys(late).length) a.late = late; else delete a.late;
  const rp = body.report, ra = obj_(rp) && has_(a.ans, String(rp.i)) ? a.ans[String(rp.i)] : null;   // 口說正式卷的總回饋（第一題口說的 resp.report）
  if (ra && obj_(rp.data) && ra.resp && !ra.resp.report && JSON.stringify(rp.data).length < 8000) { ra.resp.report = rp.data; hit++; }
  if (!hit) return json_({ ok: true, skipped: true });
  a.score = Math.round(Math.max(0, Math.min(n(a.total), n(a.score) + diff)) * 100) / 100;
  const txt = JSON.stringify(a); if (txt.length > ATT_MAX) return json_({ ok: false, error: "too large" });
  attWrite_(sh, row, txt); const rev = Date.now(); sh.getRange(row, ATT_REV).setValue(rev); sh.getRange(row, 5).setValue(a.score); sh.getRange(row, 7).setValue(a.total ? Math.round(a.score / a.total * 100) : "");
  const c = CacheService.getScriptCache(); c.remove("whos4:" + (c.get("whogen") || "0") + ":" + k);
  let xv = null; try { xv = xpFix_(name_(old.who) || name, old, a) || null; } catch (x) { try { xpDrop_(name); } catch (y) { } }
  try { if (!xv) xv = xpGet_(name); } catch (x) { }
  return json_(Object.assign({ ok: true, score: a.score, rev: rev }, xv ? { xp: xv.xp, xpLast: xv.last } : {}, attSig_(xv, true)));
}
function claim_(body) {
  if (rateLimited_("claim", 400)) return json_({ ok: false, error: "busy" });
  const name = name_(body.name), code = code_(body.code);
  if (!name) return json_({ ok: false, error: "missing name" });
  if (!CODE_RE.test(code)) return json_({ ok: false, error: "bad code" });
  const st = findStudent_(name);
  if (st) return json_({ ok: false, error: "taken", name: st.name }); // 不透露代碼對不對，避免被拿來猜代碼
  if (!nameOk_(name)) return json_({ ok: false, error: "bad name" });   // 新名字格式（舊名字已登記，上面就回 taken，不受影響）
  if (reserved_(name)) {   // 保留名字：只有帶老師代碼才能登記
    if (!body.teacherCode) return json_({ ok: false, error: "reserved" });
    const terr = teacherErr_(body.teacherCode); if (terr) return json_({ ok: false, error: terr });
  }
  return withLock_(() => {   // 上面都是先查；真正登記前在鎖裡再確認一次，兩個人同時搶同一個名字只有一個會成功
    const now = findStudent_(name); if (now) return json_({ ok: false, error: "taken", name: now.name });
    register_(name, code);
    return json_({ ok: true, created: true });
  });
}
function login_(body) {
  const name = name_(body.name), err = check_(name, code_(body.code));
  if (err) return json_({ ok: false, error: err });
  const st = findStudent_(name), k = key_(name);
  if (body.pull) return json_({ ok: true, attempts: [], name: st.name });   // 新版網站：只確認代碼，作答改用 attpull 分批拿（Sync.gs）
  const sh = attSheet_();
  if (sh.getLastRow() < 2) return json_({ ok: true, attempts: [], name: st.name });
  /* 只讀這個人的列（2026-12-27）：作答 JSON 很大，以前每次登入都把全站的作答讀出來。讀出來的列再核對一次名字 */
  const n = sh.getLastRow() - 1, w = ATT_COL + ATT_COLS - 1, at = [];
  sh.getRange(2, 3, n, 1).getValues().forEach((r, i) => { if (key_(r[0]) === k) at.push(i + 2); });
  let rows = [];
  if (at.length > 40) rows = sh.getRange(at[0], 1, at[at.length - 1] - at[0] + 1, w).getValues();
  else at.forEach(r => { rows.push(sh.getRange(r, 1, 1, w).getValues()[0]); });
  const attempts = rows.filter(r => key_(r[2]) === k).map(r => { try { return JSON.parse(attText_(r, ATT_COL - 1)); } catch (x) { return null; } }).filter(Boolean);
  return json_({ ok: true, attempts: attempts, name: st.name });
}
/* 新裝置輸入名字時：這個名字有沒有人用？有的話回他的名片、練習次數和上次練習時間（不回代碼） */
function whois_(body) {
  try {
    if (rateLimited_("whois", 900)) return json_({ ok: false, error: "busy" });
    const name = name_(body.name);
    if (!name || name.length > 30) return json_({ ok: false, error: "missing name" });
    // 快取（2026-12-14）：名字索引和每個人的名片摘要放 CacheService，大多數查詢不用打開試算表（約 3 秒 → 1.5 秒）
    const c = CacheService.getScriptCache(), k = key_(name), idx = whoIdx_(c);
    if (!has_(idx, k)) return json_(reserved_(name) ? { ok: true, exists: false, reserved: true } : { ok: true, exists: false });   // 保留名字：前端直接說不能用
    const sk = "whos4:" + (c.get("whogen") || "0") + ":" + k, hit = c.get(sk);
    if (hit) return json_(Object.assign({ ok: true, exists: true }, JSON.parse(hit)));
    const st = findStudent_(name);
    if (!st) { c.remove("whoidx"); return json_({ ok: true, exists: false }); }   // 試算表被手動刪過：索引作廢
    const sh = attSheet_(); let card = cardGet_(st), count = 0, last = 0, lastRow = 0, xp = 0;
    if (sh.getLastRow() > 1) {
      /* 經驗值（2026-12-14）：和網站 card.js 的 playerStats 同一個算法（每份 20＋每得 1 分 10），新裝置的歡迎名片才顯示得出正確等級（每日任務的 XP 雲端沒有，不算） */
      const rows = sh.getRange(2, 3, sh.getLastRow() - 1, 3).getValues(), kk = key_(st.name);   // C 名字、D 標題、E 分數（不讀 J 欄的整份 JSON，太大）
      for (let i = 0; i < rows.length; i++) if (key_(rows[i][0]) === kk) { count++; lastRow = i + 2; }
      try { xp = xpGet_(st.name).xp; } catch (x) { }   // 2026-12-16 起經驗值由 Xp.gs 計算（含每日任務、正式卷完成獎勵）
      if (lastRow) { try { const a = attRead_(sh, lastRow); card = card || a.card || null; last = a.date || 0; } catch (x) { } }
    }
    const sum = { name: st.name, card: cardClean_(card), xp: xp };   // 2026-12-18 資安：不回練習次數、上次練習時間（未成年人的作息）
    try { c.put(sk, JSON.stringify(sum), 21600); } catch (x) { }
    return json_(Object.assign({ ok: true, exists: true }, sum));
  } catch (err) { return json_({ ok: false, error: String(err) }); }
}
/* 名字建議（2026-12-15，仿 IG）：回傳 3 個沒人用、也不是保留名字的名字。只讀名字索引快取，不讀整張表；全站每 10 分鐘 600 次 */
const NAME_MAX = 20;   // 和網站名字輸入框的 maxlength 一樣
function nameSuggest_(body) {
  try {
    if (rateLimited_("namesuggest", 600)) return json_({ ok: false, error: "busy" });
    let base = name_(body.name).replace(/[^\p{L}\p{N}_.]/gu, "");   // 只留格式允許的字（空格、連字號等拿掉）
    base = base.replace(/apx|apex|官方|老[師师]|管理[員员]|客服|站[長长]/gi, "").replace(/\.{2,}/g, ".").replace(/^[_.]+|[_.]+$/g, "");
    if (!base || reserved_(base)) base = "Student";
    const idx = whoIdx_(CacheService.getScriptCache()), rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const cut = suf => base.slice(0, NAME_MAX - suf.length) + suf;
    const make = {
      num: () => cut(String(rnd(1, 99))),
      under: () => cut("_" + rnd(10, 99)),
      suffix: () => cut(Math.random() < 0.5 ? ".English" : ".APX")
    };
    const types = Object.keys(make).sort(() => Math.random() - 0.5), out = [], keys = Object.create(null);
    for (let tries = 0; out.length < 3 && tries < 60; tries++) {
      const t = types[(out.length + Math.floor(tries / 6)) % types.length], n = make[t](), k = key_(n);
      if (keys[k] || has_(idx, k) || reserved_(n) || !nameOk_(n)) continue;
      keys[k] = 1; out.push(n);
    }
    return json_({ ok: true, names: out });
  } catch (err) { return json_({ ok: false, error: String(err) }); }
}
/* 角色外觀（students 的 E 欄）：只收 char／outfit／scene／av／updated，值只能是短的英數字或色碼（會直接畫進 SVG，擋掉 HTML） */
function cardClean_(c) {
  if (!c || typeof c !== "object") return null;
  const ok = v => typeof v === "string" && /^[#A-Za-z0-9_-]{1,24}$/.test(v), out = {};
  ["char", "outfit", "scene"].forEach(k => { if (ok(c[k])) out[k] = c[k]; });
  if (c.av && typeof c.av === "object") { const av = {}; Object.keys(c.av).slice(0, 30).forEach(k => { if (/^[A-Za-z]{1,20}$/.test(k) && ok(c.av[k])) av[k] = c.av[k]; }); out.av = av; }
  out.updated = Math.min(Number(c.updated) || 0, Date.now() + 864e5);
  return out.char ? out : null;
}
function cardGet_(st) { try { return cardClean_(JSON.parse(students_().getRange(st.row, 5).getValue() || "null")); } catch (x) { return null; } }
/* 名字＋代碼：裝置上的比較新就存起來，否則回雲端的（兩台裝置以 updated 較新的為準） */
function cardSync_(body) {
  const name = name_(body.name), err = check_(name, code_(body.code));
  if (err) return json_({ ok: false, error: err });
  const k = key_(name), look = () => {   // 名字和角色同一次讀，列號變動也不會拿到別人的
    const sh = students_(), v = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 6).getValues() : [], i = v.findIndex(r => key_(r[0]) === k);
    if (i < 0) return null; let card = null; try { card = cardClean_(JSON.parse(v[i][4] || "null")); } catch (x) { }
    return { row: i + 2, name: name_(v[i][0]), card, wv: Number(v[i][5]) || 0 };   // F 欄＝單字進度的記號（Sync.gs）
  };
  let st = look(); if (!st) return json_({ ok: false, error: "no such name" });
  let srv = st.card;
  const cli = JSON.stringify(body.card || null).length < 3000 ? cardClean_(body.card) : null;
  if (cli && cli.updated && (!srv || cli.updated > (srv.updated || 0))) { const e = withLock_(() => {
    st = look(); if (!st) return json_({ ok: false, error: "no such name" });
    srv = st.card; if (srv && cli.updated <= (srv.updated || 0)) return json_({ ok: true });
    const sh = students_(); if (sh.getRange(1, 5).getValue() !== "card") sh.getRange(1, 5).setValue("card");
    sh.getRange(st.row, 5).setValue(JSON.stringify(cli)); srv = cli;
    const c = CacheService.getScriptCache(); c.remove("whos4:" + (c.get("whogen") || "0") + ":" + key_(st.name));
    return json_({ ok: true });
  }); if (!JSON.parse(e.getContent()).ok) return e; }
  /* roster（在不在學生名單上）、bugs（有沒有回報過問題）：前端用來決定要不要再問 myreviews、mybugs，一般使用者開網站就不用再多問兩次（2026-12-27） */
  const more = { ok: true, card: srv, roster: has_(rosterKeys_(), k), bugs: has_(bugSum_(), k), wv: st.wv };
  try { const xv = xpGet_(st.name); more.xp = xv.xp; more.xpLast = xv.last; Object.assign(more, attSig_(xv)); } catch (x) { }
  return json_(more);
}
/* 作答的記號放進回應（Sync.gs）：att＝{ n, v }；交卷、補分數時多一個 p＝這次之前的記號（前端存的等於 p 才能直接換成 v） */
function attSig_(xv, wrote) { if (!xv || !xv.s) return {}; const o = { n: xv.s[0], v: sigStr_(xv.s) }; if (wrote && xv.p) o.p = sigStr_(xv.p); return { att: o }; }
/* 名字索引：{ 小寫名字: 登記的寫法 }，6 小時；登記新名字、刪學生時清掉 */
function whoIdx_(c) {
  const hit = c.get("whoidx"); if (hit) return JSON.parse(hit);
  const sh = students_(), idx = Object.create(null);
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().forEach(r => { const n = name_(r[0]); if (n) idx[key_(n)] = n; });
  try { c.put("whoidx", JSON.stringify(idx), 21600); } catch (x) { }
  return idx;
}
/* 刪紀錄、刪學生後：所有名片摘要一起作廢（換一代） */
function whoBump_() { const c = CacheService.getScriptCache(); c.put("whogen", String(Date.now()), 21600); c.remove("whoidx"); }
function setcode_(body) {
  const name = name_(body.name), newCode = code_(body.newCode);
  if (!CODE_RE.test(newCode)) return json_({ ok: false, error: "bad code" });
  const err = check_(name, code_(body.code));
  if (err) return json_({ ok: false, error: err });
  const st = findStudent_(name);
  const sh = students_(); sh.getRange(st.row, 2).setValue(newCode); sh.getRange(st.row, 4).setValue(new Date());
  return json_({ ok: true });
}

/* ---------- 口說錄音：學生上傳到老師的雲端硬碟「Apex English 錄音」資料夾，老師用老師代碼取回 ---------- */
const REC_FOLDER = "Apex English 錄音";   // 網站 2026-12-14 改名 APX English；資料夾是用名字找的，沿用舊名
function recFolder_() {
  const props = PropertiesService.getScriptProperties(), id = props.getProperty("recFolder");
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { } }
  const f = DriveApp.createFolder(REC_FOLDER); props.setProperty("recFolder", f.getId()); return f;
}
function recName_(att, i) { return "rec_" + String(att).replace(/[^A-Za-z0-9_-]/g, "") + "_" + Number(i) + ".m4a"; }
function audioUpload_(body) {
  const name = name_(body.name), st = findStudent_(name);
  if (!st) return json_({ ok: false, error: "wrong code" });   // 只收已登記代碼的學生
  const verr = verify_(st, body.code); if (verr) return json_({ ok: false, error: verr });
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(String(body.attemptId || ""))) return json_({ ok: false, error: "bad audio" });
  const data = String(body.data || "");
  if (!data || data.length > 4000000) return json_({ ok: false, error: "too large" });   // 約 3 MB 以內
  if (rateLimited_("audio", 150)) return json_({ ok: false, error: "busy" });
  return json_({ ok: true, stored: false });   // 2026-12-18 Allen：伺服器不再存錄音（口說只送 AI 批改；重聽只在學生自己的裝置）。回 ok 讓舊版網站不報錯
  const folder = recFolder_(), fname = recName_(body.attemptId, body.idx);
  const old = folder.getFilesByName(fname); while (old.hasNext()) old.next().setTrashed(true);
  const mime = /^audio\/[a-z0-9.+-]+$/i.test(String(body.mime || "")) ? String(body.mime).split(";")[0] : "audio/mp4";
  const file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(data), mime, fname));
  file.setDescription(name + "｜" + new Date().toISOString());
  return json_({ ok: true });
}

/* 學生拿回自己的錄音：名字＋個人代碼要對，而且檔案是這個名字上傳的（檔案說明開頭是名字） */
function myAudio_(body) {
  const name = name_(body.name), st = findStudent_(name);
  if (!st) return json_({ ok: false, error: "wrong code" });
  const verr = verify_(st, body.code); if (verr) return json_({ ok: false, error: verr });
  if (rateLimited_("myaudio", 300)) return json_({ ok: false, error: "busy" });
  return json_({ ok: false, error: "no audio" });   // 2026-12-18：伺服器不存錄音
  const it = recFolder_().getFilesByName(recName_(body.att, body.i));
  while (it.hasNext()) {
    const f = it.next();
    if (String(f.getDescription() || "").split("｜")[0] !== name) continue;
    const blob = f.getBlob();
    return json_({ ok: true, mime: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) });
  }
  return json_({ ok: false, error: "no audio" });
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === "ping") return json_({ ok: true });
  if (p.action === "aistatus") return aiStatus_();   // 公開唯讀：AI 批改是否暫停（AiUsage.gs；網站開站時問）
  /* 2026-12-18 資安修正：老師用的讀取（list、audio、drive、bugimg）改成 POST（tlist、taudio、tdrive、tbugimg），老師代碼不再出現在網址 */
  if (p.action === "list" || p.action === "audio" || p.action === "drive" || p.action === "bugimg") return json_({ ok: false, error: "use POST" });
  return json_({ ok: false, error: "unknown action" });
}
/* 老師端點（POST，不佔用鎖）：tlist 全班成績、taudio 播放錄音、tdrive 雲端硬碟空間、tbugimg 回報截圖（Bugs.gs） */
function teacherRoute_(body) {
  const terr = teacherErr_(body.teacherCode); if (terr) return json_({ ok: false, error: terr });   // 連續輸錯 10 次鎖 15 分鐘
  switch (body.action) {
    case "taudio": return json_({ ok: false, error: "no audio" });   // 2026-12-18：伺服器不存錄音
    case "taudio-old": {
      const it = recFolder_().getFilesByName(recName_(body.att, body.i));
      if (!it.hasNext()) return json_({ ok: false, error: "no audio" });
      const blob = it.next().getBlob();
      return json_({ ok: true, mime: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) });
    }
    case "tdrive": {   // 老師檢查雲端硬碟空間（錄音存不進去時用）
      let n = 0, bytes = 0; const it = recFolder_().getFiles(); while (it.hasNext()) { const f = it.next(); n++; bytes += f.getSize(); }
      return json_({ ok: true, used: DriveApp.getStorageUsed(), limit: DriveApp.getStorageLimit(), recFiles: n, recBytes: bytes });
    }
    case "tbugimg": return bugImg_(body);
    case "ttrashrec": {   // 2026-12-18 Allen：舊錄音全部移到垃圾桶（30 天內可救回；不清空垃圾桶）
      let n = 0; const it = recFolder_().getFiles(); while (it.hasNext()) { it.next().setTrashed(true); n++; }
      return json_({ ok: true, trashed: n });
    }
  }
  /* tlist：2026-12-15 網站對外公開：老師總覽只看「學生名單」（roster）上的人，過濾在後端做（公開用戶的資料照樣存，只是不回傳） */
  const ros = rosterKeys_(), on = n => has_(ros, key_(n));
  const sh = attSheet_(), st = students_();
  const students = st.getLastRow() < 2 ? [] : st.getRange(2, 1, st.getLastRow() - 1, 2).getValues().map(r => ({ name: name_(r[0]), code: code_(r[1]) })).filter(s => on(s.name));
  const appeals = appealList_(a => on(a.who));
  const roster = rosterNames_();
  let attempts = [], ids = Object.create(null);
  if (sh.getLastRow() > 1) {
    const rows = sh.getRange(2, 1, sh.getLastRow() - 1, ATT_COL + ATT_COLS - 1).getValues();
    attempts = rows.filter(r => on(r[2])).map(r => { try { return JSON.parse(attText_(r, ATT_COL - 1)); } catch (x) { return null; } }).filter(Boolean);
    attempts.forEach(a => { ids[a.id] = 1; });
  }
  const all = reviewMap_(), reviews = {};
  Object.keys(all).forEach(id => { if (ids[id]) reviews[id] = all[id]; });
  return json_({ ok: true, attempts: attempts, students: students, reviews: reviews, appeals: appeals, roster: roster });
}

/* 老師代碼檢查（2026-12-18 資安）：全站連續猜錯 3 次鎖 24 小時，鎖定中連正確代碼也不收；Allen 在 LINE 回「解鎖老師」解除（AiUsage.gs）。
   計數存 Script Properties「tlock」＝{n, until}（CacheService 最多 6 小時，不夠 24 小時），在 LockService 裡讀寫才不會同時送很多請求時少算。
   所有比對老師代碼的地方都要走這裡（teacherOk_ 給「有帶老師代碼才算」的地方用）。回傳錯誤字串或 "" */
const TEACHER_MAX_FAILS = 3, TEACHER_LOCK_MS = 24 * 3600000;
function teacherErr_(code) {
  const P = PropertiesService.getScriptProperties(), now = Date.now();
  const st = () => { try { return JSON.parse(P.getProperty("tlock") || "{}"); } catch (x) { return {}; } };
  let s = st();
  if (s.until && s.until > now) return "locked";
  if (String(code || "") === TEACHER_CODE) { if (s.n || s.until) P.deleteProperty("tlock"); return ""; }
  const how = lockTake_(10000); if (!how) return "busy";
  try {
    s = st(); if (s.until && s.until <= now) s = {};
    s.n = (s.n || 0) + 1;
    if (s.n >= TEACHER_MAX_FAILS) { s.until = now + TEACHER_LOCK_MS; try { linePush_("🔒 老師代碼連續猜錯 " + s.n + " 次，已鎖 24 小時。是你自己的話，回「解鎖老師」解除。"); } catch (x) { } }
    P.setProperty("tlock", JSON.stringify(s));
  } finally { lockFree_(how); }
  return s.until ? "locked" : "wrong teacher code";
}
function teacherOk_(body) { return !!(body && body.teacherCode) && teacherErr_(body.teacherCode) === ""; }
/* 試算表公式注入：別人控制的字串開頭是 = + - @ 就在前面加 '（寫進 appendRow／setValue 前用） */
function safe_(v) { return typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }
/* 批改紀錄：reviews 工作表（attemptId、是否批改完成、逐題改判、更新時間） */
function reviews_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName("reviews");
  if (!sh) { sh = ss.insertSheet("reviews"); sh.appendRow(["attemptId", "done", "marks", "updatedAt"]); sh.setFrozenRows(1); }
  return sh;
}
function reviewMap_() {
  const sh = reviews_(), out = Object.create(null);
  if (sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues().forEach(r => { let m = {}; try { m = JSON.parse(r[2] || "{}"); } catch (e) { } out[r[0]] = { done: r[1] === true || r[1] === "TRUE", marks: m }; });
  return out;
}
function review_(body) {
  const err = teacherErr_(body.teacherCode); if (err) return json_({ ok: false, error: err });
  const id = String(body.attemptId || ""); if (!/^[A-Za-z0-9_-]{4,40}$/.test(id)) return json_({ ok: false, error: "bad id" });
  const sh = reviews_(), last = sh.getLastRow();
  const ids = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(r => r[0]) : [];
  const k = ids.indexOf(id), row = k >= 0 ? k + 2 : last + 1;
  const cur = k >= 0 ? sh.getRange(row, 1, 1, 3).getValues()[0] : [id, false, "{}"];
  let marks = {}; try { marks = JSON.parse(cur[2] || "{}"); } catch (e) { }
  if (body.marks && typeof body.marks === "object") Object.keys(body.marks).forEach(i => { const v = body.marks[i]; if (v === null) delete marks[i]; else marks[i] = typeof v === "number" ? Math.max(0, Math.min(10, Math.round(v))) : !!v; });
  const done = body.done === undefined ? (cur[1] === true || cur[1] === "TRUE") : !!body.done;
  sh.getRange(row, 1, 1, 4).setValues([[id, done, JSON.stringify(marks), new Date()]]);
  appealResolve_(id, done);   // 標成批改完成＝這一回的申訴處理完，不再出現在待批改
  return json_({ ok: true, done, marks });
}
/* 刪除一筆作答紀錄（連同批改紀錄、錄音） */
function deleteAttempt_(body) {
  const err = teacherErr_(body.teacherCode); if (err) return json_({ ok: false, error: err });
  const id = String(body.attemptId || ""); if (!/^[A-Za-z0-9_-]{4,40}$/.test(id)) return json_({ ok: false, error: "bad id" });
  const del = (sh, col) => { const last = sh.getLastRow(); if (last < 2) return 0; const v = sh.getRange(2, col, last - 1, 1).getValues(); let n = 0; for (let r = v.length - 1; r >= 0; r--) if (String(v[r][0]) === id) { sh.deleteRow(r + 2); n++; } return n; };
  let who = ""; { const sh = sheet_(), last = sh.getLastRow(); if (last > 1) { const v = sh.getRange(2, 2, last - 1, 2).getValues(); const hit = v.find(r => String(r[0]) === id); if (hit) who = name_(hit[1]); } }
  const n = del(sheet_(), 2); del(reviews_(), 1); del(appeals_(), 1); whoBump_();
  if (who) { try { xpDrop_(who); } catch (x) { } try { goneAdd_(id, who); } catch (x) { } }   // 經驗值、作答記號下次重算；記下刪除的 id，其他裝置才知道要拿掉（Sync.gs）
  try { const it = recFolder_().searchFiles('title contains "rec_' + id + '_"'); while (it.hasNext()) it.next().setTrashed(true); } catch (e) { }
  return json_({ ok: true, deleted: n });
}


/* ================= 學生申訴 =================
   AI 批改之後，老師的「待批改」只收學生主動申訴的題目（2026-12-14）。
   一題只會有一筆申訴；老師把那一回標成批改完成時，這一回的申訴就算處理完。 */
function appeals_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName("appeals");
  if (!sh) { sh = ss.insertSheet("appeals"); sh.appendRow(["attemptId", "idx", "who", "reason", "createdAt", "resolvedAt"]); sh.setFrozenRows(1); }
  return sh;
}
function appealRows_() {
  const sh = appeals_(); if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 6).getValues().map((r, k) => ({ row: k + 2, id: String(r[0]), i: Number(r[1]), who: name_(r[2]), reason: String(r[3] || ""), at: r[4], done: !!r[5] }));
}
function appealList_(filter) {
  return appealRows_().filter(a => !filter || filter(a)).map(a => ({ id: a.id, i: a.i, who: a.who, reason: a.reason, at: a.at instanceof Date ? a.at.getTime() : 0, done: a.done }));
}
/* 學生申訴一題（名字＋個人代碼） */
function appeal_(body) {
  if (rateLimited_("appeal", 300)) return json_({ ok: false, error: "busy" });
  const name = name_(body.name), err = check_(name, code_(body.code));
  if (err) return json_({ ok: false, error: err });
  if (!has_(rosterKeys_(), key_(name))) return json_({ ok: false, error: "not in roster" });   // 申訴只給學生名單上的人（公開用戶沒有老師批改）
  const id = String(body.attemptId || ""); if (!/^[A-Za-z0-9_-]{4,40}$/.test(id)) return json_({ ok: false, error: "bad id" });
  const i = Math.round(Number(body.idx)); if (!(i >= 0 && i < 400)) return json_({ ok: false, error: "bad idx" });
  const reason = String(body.reason || "").slice(0, 500);
  const sh = sheet_();   // 這筆紀錄必須是這個名字的，才能申訴
  let owner = false;
  if (sh.getLastRow() > 1) sh.getRange(2, 2, sh.getLastRow() - 1, 2).getValues().forEach(r => { if (String(r[0]) === id && key_(r[1]) === key_(name)) owner = true; });
  if (!owner) return json_({ ok: false, error: "not yours" });
  const rows = appealRows_(), cur = rows.filter(a => a.id === id && a.i === i)[0], asheet = appeals_();
  if (body.undo) { if (cur) asheet.deleteRow(cur.row); return json_({ ok: true, removed: true }); }   // 取消申訴
  if (cur) asheet.getRange(cur.row, 1, 1, 6).setValues([[id, i, safe_(name), safe_(reason), new Date(), ""]]);   // 再按一次＝更新理由、重新打開
  else {
    if (rows.filter(a => key_(a.who) === key_(name) && !a.done).length >= 30) return json_({ ok: false, error: "too many" });
    asheet.appendRow([id, i, safe_(name), safe_(reason), new Date(), ""]);
  }
  return json_({ ok: true });
}
/* 老師把一回標成批改完成 → 這一回的申訴標為處理完 */
function appealResolve_(id, done) {
  const sh = appeals_();
  appealRows_().forEach(a => { if (a.id === id) sh.getRange(a.row, 6).setValue(done ? new Date() : ""); });
}
/* 學生取回自己被老師批改的結果（名字＋個人代碼） */
function myReviews_(body) {
  const name = name_(body.name), err = check_(name, code_(body.code));
  if (err) return json_({ ok: false, error: err });
  const sh = sheet_(), ids = Object.create(null);
  if (sh.getLastRow() > 1) sh.getRange(2, 2, sh.getLastRow() - 1, 2).getValues().forEach(r => { if (name_(r[1]) === name) ids[r[0]] = 1; });
  const all = reviewMap_(), out = {};
  Object.keys(all).forEach(id => { if (ids[id]) out[id] = all[id]; });
  return json_({ ok: true, reviews: out, appeals: appealList_(a => key_(a.who) === key_(name)), roster: has_(rosterKeys_(), key_(name)) });   // roster：在不在學生名單上（前端決定要不要顯示申訴鍵）
}
/* 刪除一位學生：作答紀錄、批改紀錄、錄音、個人代碼全部刪掉 */
function deleteStudent_(body) {
  const err = teacherErr_(body.teacherCode); if (err) return json_({ ok: false, error: err });
  const name = name_(body.name);
  const sh = sheet_(); let ids = [];
  if (sh.getLastRow() > 1) { const v = sh.getRange(2, 2, sh.getLastRow() - 1, 2).getValues(); for (let r = v.length - 1; r >= 0; r--) if (name_(v[r][1]) === name) { ids.push(String(v[r][0])); sh.deleteRow(r + 2); } }
  const rvs = reviews_(); if (rvs.getLastRow() > 1) { const v = rvs.getRange(2, 1, rvs.getLastRow() - 1, 1).getValues(); for (let r = v.length - 1; r >= 0; r--) if (ids.indexOf(String(v[r][0])) >= 0) rvs.deleteRow(r + 2); }
  const aps = appeals_(); if (aps.getLastRow() > 1) { const v = aps.getRange(2, 1, aps.getLastRow() - 1, 1).getValues(); for (let r = v.length - 1; r >= 0; r--) if (ids.indexOf(String(v[r][0])) >= 0) aps.deleteRow(r + 2); }
  try { const f = recFolder_(); ids.forEach(id => { const it = f.searchFiles('title contains "rec_' + id + '_"'); while (it.hasNext()) it.next().setTrashed(true); }); } catch (e) { }
  const st = students_(); let removed = 0;
  if (st.getLastRow() > 1) { const v = st.getRange(2, 1, st.getLastRow() - 1, 1).getValues(); for (let r = v.length - 1; r >= 0; r--) if (name_(v[r][0]) === name) { st.deleteRow(r + 2); removed++; } }
  whoBump_(); try { xpDrop_(name); } catch (x) { } syncDrop_(name);
  return json_({ ok: true, attempts: ids.length, students: removed });
}

/* ================= 學生名單（roster，2026-12-15） =================
   網站對外公開後，老師總覽只顯示名單上的人。名單只是「要不要顯示」，移出名單不刪任何資料。
   第一次用到時建立工作表，並放入當時所有已存在的名字（students＋attempts，只做一次，記在 Script Properties rosterSeeded）。 */
function rosterSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName("roster");
  if (!sh) { sh = ss.insertSheet("roster"); sh.appendRow(["name", "addedAt"]); sh.setFrozenRows(1); sh.getRange("A:A").setNumberFormat("@"); }
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty("rosterSeeded")) {
    const seen = Object.create(null), out = [], now = new Date();
    const add = n => { n = name_(n); if (!n || n === "未署名" || seen[key_(n)]) return; seen[key_(n)] = 1; out.push([n, now]); };
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().forEach(r => { seen[key_(r[0])] = 1; });
    const st = students_(); if (st.getLastRow() > 1) st.getRange(2, 1, st.getLastRow() - 1, 1).getValues().forEach(r => add(r[0]));
    const at = sheet_(); if (at.getLastRow() > 1) at.getRange(2, 3, at.getLastRow() - 1, 1).getValues().forEach(r => add(r[0]));
    if (out.length) sh.getRange(sh.getLastRow() + 1, 1, out.length, 2).setValues(out);
    props.setProperty("rosterSeeded", String(Date.now()));
  }
  return sh;
}
function rosterNames_() {
  const sh = rosterSheet_(); if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(r => name_(r[0])).filter(Boolean);
}
/* { 小寫名字: 1 }，快取 6 小時；加入、移出時清掉 */
function rosterKeys_() {
  const c = CacheService.getScriptCache(), hit = c.get("roster");
  if (hit) return JSON.parse(hit);
  const out = Object.create(null); rosterNames_().forEach(n => { out[key_(n)] = 1; });
  try { c.put("roster", JSON.stringify(out), 21600); } catch (x) { }
  return out;
}
/* 老師：op＝list／add／remove（名字不分大小寫；加入時用 students 登記的寫法） */
function roster_(body) {
  const err = teacherErr_(body.teacherCode); if (err) return json_({ ok: false, error: err });
  const op = String(body.op || "list"), sh = rosterSheet_();
  if (op === "add" || op === "remove") {
    let name = name_(body.name);
    if (!name || name.length > 30) return json_({ ok: false, error: "missing name" });
    const k = key_(name), last = sh.getLastRow();
    const v = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues() : [];
    if (op === "add") {
      if (!v.some(r => key_(r[0]) === k)) { const st = findStudent_(name); if (st) name = st.name; sh.appendRow([name, new Date()]); }
    } else {
      for (let r = v.length - 1; r >= 0; r--) if (key_(v[r][0]) === k) sh.deleteRow(r + 2);
    }
    CacheService.getScriptCache().remove("roster");
  }
  return json_({ ok: true, roster: rosterNames_() });
}

/* 全站流量限制：同一種動作每 10 分鐘最多 max 次（擋掉灌爆試算表的行為） */
/* 全站限流：每個固定的 10 分鐘時段最多 max 次（2026-12-15 修正：以前每次都把 10 分鐘倒數重設，流量不斷時會一直累積、永遠擋住） */
function rateLimited_(key, max) {
  const c = CacheService.getScriptCache(), k = "rl:" + key + ":" + Math.floor(Date.now() / 600000), n = Number(c.get(k) || 0);
  if (n >= max) return true;
  c.put(k, String(n + 1), 1200); return false;
}

/* 在編輯器裡手動執行一次，用來授權並建立工作表 */
function setup() { sheet_(); students_(); reviews_(); appeals_(); rosterSheet_(); recFolder_(); Logger.log("ok: sheet ready"); }
