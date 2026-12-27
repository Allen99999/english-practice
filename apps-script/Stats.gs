/**
 * 網站狀態總覽（2026-12-15）：https://apxenglish.com/status/ 的資料來源。
 * - POST {action:"stats", teacherCode}            → 統計（快取 60 秒）
 * - POST {action:"aipause", teacherCode, paused}  → 暫停／恢復學生的 AI 批改（和 LINE「暫停AI」「恢復AI」同一個 Script Property aiPaused）
 * 計數在寫入時累加，不在查詢時讀整張 attempts：
 * - 交卷（Code.gs submit_ 一行）→ statSubmit_：當天交卷數、各考試份數、不重複的人數
 * - AI 批改（Code.gs 路由改成 statAiWrap_）→ 三種 AI 的次數、失敗、估算費用；gemini_／gsGemini_ 換備用模型時 statFallback_
 * - 當天的數字存在 Script Properties「sd:yyyyMMdd」（JSON，留 STATS_KEEP_DAYS 天），每天 00:05 的排程（statsNightly）把前一天寫進試算表 daily 工作表；
 *   排程還沒跑到的日子，打開狀態頁時也會補寫。
 * 隱私（2026-12-15 Allen）：只回傳統計數字；唯一會出現名字的地方（最近的 AI 錯誤）只顯示學生名單上的名字，其他人寫「（公開使用者）」。
 * 頂層只放字面常數（檔案載入順序不一定，不能引用別的 .gs 檔的常數）。
 */

/* 後端部署編號：每次 clasp deploy 後加一（狀態頁顯示用） */
const STATS_DEPLOY = 82;

/* 每次 AI 呼叫的估算費用（新台幣）。key＝kind 或 kind:sub；找不到就用同一種 AI 的 default。
   來源：CLAUDE.md 記的實測（托福訪談 0.7＋發音檢查 0.4、Listen and Repeat 0.01、一份英檢初級口說模擬卷約 2 元、回報分流 0.1），其他是依模型與長度推估。
   Allen 想調整就改這張表，重新部署後從那一刻起的呼叫照新價格算（已記的費用不會重算）。 */
const STATS_COST = {
  essay: {
    default: 1.2,
    "email": 1.2, "disc": 1.3, "gept-para": 1.2,
    "gept-i:trans": 0.6, "gept-i:comp": 1.2,
    "gsat:comp": 1.5, "ielts:w1": 2.1, "ielts:w2": 2.3
  },
  sent: {
    default: 0.03,
    "gept-sent": 0.03, "gsat:trans": 0.5, "tcte:trans": 0.5
  },
  speak: {
    default: 0.1,
    "gept-speak:repeat": 0.02, "gept-speak:answer": 0.03, "gept-speak:read": 0.5, "gept-speak:report": 0.05,
    "toefl-speak:lr": 0.01, "toefl-speak:iv": 1.1, "toefl-speak:report": 0.05,
    "ielts-speak:p1": 0.8, "ielts-speak:p2r": 0.7, "ielts-speak:p2": 1.3, "ielts-speak:p3": 1.2, "ielts-speak:report": 0.05,
    "gepti-speak:read": 0.5, "gepti-speak:answer": 0.03, "gepti-speak:pic": 0.9, "gepti-speak:report": 0.05
  }
};
/* 學生專區 2026-12-18 以前的考卷代號是學生的名字；repo 是公開的，所以寫成 rot13，載入時還原（新代號是 sa～sd） */
const STATS_ZONE_OLD = ["nlqra", "lhev", "wbiv", "jrv"].map(function (x) { return x.replace(/[a-z]/g, function (c) { return String.fromCharCode((c.charCodeAt(0) - 97 + 13) % 26 + 97); }); });
/* 題庫 id → 考試（照順序比對，第一個符合的算；模擬卷算進原本的考試） */
const STATS_GROUPS = [
  ["^gept-i", "英檢中級"], ["^gept", "英檢初級"], ["^toeic", "多益"], ["^toefl", "托福"], ["^ielts", "雅思"],
  ["^cap", "會考"], ["^gsat", "學測"], ["^tcte", "統測"], ["^hl", "國中翰林"],
  ["^(s[a-d]-|" + STATS_ZONE_OLD.join("|") + ")", "學生專區"]
];
const STATS_KEEP_DAYS = 40;
const STATS_DAILY_HEADERS = ["date", "submissions", "people", "newUsers", "totalUsers", "aiEssay", "aiSent", "aiSpeak", "aiFail", "aiFallback", "costNT", "banks", "ai", "active", "pplHashes", "actHashes"];   // active＝交卷或有登入動作的不重複人數；Hashes＝名字雜湊（算週活躍、回訪，不是名字）
var STAT_CUR = "", STAT_CK = "";   // 這次請求是哪一種 AI（statAiWrap_ 設定，statFallback_ 用）

function statDay_(t) { return Utilities.formatDate(t ? new Date(t) : new Date(), "Asia/Taipei", "yyyyMMdd"); }
function statDayAgo_(n) { return statDay_(Date.now() - n * 86400000); }
function statEmpty_() { return { sub: 0, ppl: 0, bank: {}, ai: {} }; }
function statGet_(P, day) { try { return Object.assign(statEmpty_(), JSON.parse(P.getProperty("sd:" + day) || "{}")); } catch (x) { return statEmpty_(); } }
/* 改當天的計數：已經在鎖裡（doPost 的交卷）就直接改；不在就短暫上鎖（等不到就不記，不影響原本的功能） */
function statBump_(fn, wait) {
  const how = lockTake_(wait || 5000); if (!how) return false;
  try {
    const P = PropertiesService.getScriptProperties(), day = statDay_(), o = statGet_(P, day);
    fn(o, P, day);
    try { statAbsorb_(o, P, day); } catch (x) { }
    P.setProperty("sd:" + day, JSON.stringify(o)); return true;
  } catch (x) { return false; } finally { lockFree_(how); }
}
function statGroup_(id) {
  id = String(id || "").toLowerCase();
  for (const [re, g] of STATS_GROUPS) if (new RegExp(re).test(id)) return g;
  return "其他";
}
function statGroups_(banks) { const s = {}; [].concat(banks || []).forEach(b => { s[statGroup_(b)] = 1; }); return Object.keys(s); }
function statHash_(name) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, String(name || "").trim().toLowerCase(), Utilities.Charset.UTF_8)).slice(0, 7);
}

/* 交卷（Code.gs submit_，在鎖裡、新的一份才呼叫） */
function statSubLog_(a) { const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("sublog"); if (sh) sh.appendRow(statSubRow_(new Date(), a)); }
function statSubmit_(a) {
  statBump_((o, P, day) => {
    o.sub++;
    statGroups_(a.banks).forEach(g => { o.bank[g] = (o.bank[g] || 0) + 1; });
    const who = String(a.who || "").trim(); if (!who || who === "未署名") return;
    const k = "sdu:" + day, h = statHash_(who), set = P.getProperty(k) || "";
    if (("," + set + ",").indexOf("," + h + ",") >= 0) return;
    o.ppl++;
    if (set.length < 8900) P.setProperty(k, set ? set + "," + h : h);   // 約 1,100 人以上就不再存雜湊（人數照樣加，同一個人可能重複算）
    if (!set) P.deleteProperty("sdu:" + statDayAgo_(3));   // 每天第一個人交卷時清一次就好
  });
}

/* 交卷清單（2026-12-24 Allen）：sublog 工作表只存時間、測驗名稱、題數，不存是誰、題目、對錯。
   第一次打開清單時從 attempts 補回以前的；之後每次交卷加一列（submit_ 已經在鎖裡，和補資料不會重複） */
function statSubRow_(t, a) { return [t, safe_(String(a.title || "").slice(0, 80)), (Array.isArray(a.qs) ? a.qs : []).length]; }
function statSubs_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); let sh = ss.getSheetByName("sublog");
  if (!sh) {
    const lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return { ok: false, error: "busy" };
    try {
      sh = ss.getSheetByName("sublog");
      if (!sh) {
        const src = attSheet_(), rows = [];
        for (let r = 2, last = src.getLastRow(); r <= last; r += 200) {   // 分批讀，作答 JSON 很大
          src.getRange(r, 1, Math.min(200, last - r + 1), ATT_COL + ATT_COLS - 1).getValues().forEach(v => {
            if (!(v[0] instanceof Date)) return; let a = {}; try { a = JSON.parse(attText_(v, ATT_COL - 1)); } catch (x) { }
            rows.push(statSubRow_(v[0], { title: v[3], qs: a.qs }));
          });
        }
        rows.sort((x, y) => x[0] - y[0]);
        sh = ss.insertSheet("sublog_tmp"); sh.getRange(1, 1, rows.length + 1, 3).setValues([["at", "title", "questions"]].concat(rows)); sh.setFrozenRows(1);
        SpreadsheetApp.flush(); sh.setName("sublog");   // 全部寫好才改成正式名字，中途失敗下次重做
      }
    } finally { lock.releaseLock(); }
  }
  const last = sh.getLastRow(), n = Math.min(3000, last - 1), since = Date.now() - 365 * 864e5;
  const subs = n < 1 ? [] : sh.getRange(last - n + 1, 1, n, 3).getValues().filter(r => r[0] instanceof Date && r[0].getTime() >= since)
    .map(r => ({ t: r[0].getTime(), d: statDay_(r[0]), x: String(r[1]), n: Number(r[2]) || 0 })).reverse();
  return { ok: true, subs, cut: last - 1 > 3000 };
}

/* AI 批改的入口（Code.gs 的 aigrade 路由）：照常呼叫 aiGrade_，看結果記次數、失敗、費用。不改任何批改行為 */
function statAiBucket_(b) {
  const k = String(b.kind || ""), s = String(b.sub || "");
  if (/speak$/.test(k)) return "speak";
  if (k === "gept-sent" || k === "tcte" || (k === "gsat" && s === "trans")) return "sent";
  return "essay";
}
function statAiWrap_(body) {
  const bucket = statAiBucket_(body), ck = String(body.kind || "") + (body.sub ? ":" + String(body.sub).slice(0, 12) : "");
  STAT_CUR = bucket; STAT_CK = ck;
  let out;
  try { out = aiGrade_(body); }
  catch (e) { statAi_(bucket, ck, false); throw e; }
  try {
    const r = JSON.parse(out.getContent());
    if (r.ok && r.cached) { if (body.name && !body.teacherCode) statSeen_(body.name); return out; }   // 重送拿到同一份結果（Ai.gs 的 aiGrade_）：不重複記次數和費用
    if (r.ok && r.model && !/^(none|rule)$/.test(r.model)) statAi_(bucket, ck, true);
    if (r.ok && body.name && !body.teacherCode) statSeen_(body.name);
    else if (!r.ok && !/^(busy|pending|s?limit-|klimit-|wrong |locked|no such|bad |empty|missing|not |reserved|ai paused)/.test(String(r.error || ""))) statAi_(bucket, ck, false);
    else if (!r.ok && !body.teacherCode && !/^zz-/.test(String(body.name || ""))) statAiReject_(bucket, String(r.error || ""));
  } catch (x) { }
  return out;
}
function statAi_(bucket, ck, ok) {
  const tab = STATS_COST[bucket] || {}, cost = ok ? (has_(tab, ck) ? tab[ck] : has_(tab, String(ck).split(":")[0]) ? tab[String(ck).split(":")[0]] : tab.default || 0) : 0;
  statBump_(o => {
    const a = o.ai[bucket] || (o.ai[bucket] = { n: 0, fail: 0, fb: 0, cost: 0 });
    a.n++; if (!ok) a.fail++;
    a.cost = Math.round((a.cost + cost) * 1000) / 1000;
  });
}
/* 還沒送到 AI 就被擋下（2026-12-23）：不算失敗，另外記原因。每 10 分鐘最多記 200 次、等鎖最多 0.5 秒，亂送的請求不會拖慢交卷 */
function statAiReject_(bucket, err) {
  const why = /limit-/.test(err) ? "quota" : /^busy/.test(err) ? "busy" : /^ai paused/.test(err) ? "paused" : /^(wrong |locked|no such)/.test(err) ? "code" : "input";
  if (rateLimited_("statrej", 200)) return;
  statBump_(o => {
    const a = o.ai[bucket] || (o.ai[bucket] = { n: 0, fail: 0, fb: 0, cost: 0 }), j = a.rej || (a.rej = {});
    j[why] = (j[why] || 0) + 1;
  }, 500);
}
/* gemini_（Ai.gs）、gsGemini_（AiSpeak.gs）用了備用模型時呼叫；只計數 */
function statFallback_() {
  const bucket = STAT_CUR || "other";
  statBump_(o => { const a = o.ai[bucket] || (o.ai[bucket] = { n: 0, fail: 0, fb: 0, cost: 0 }); a.fb++; });
}

function statPick_(ai, k) { const r = {}; ["essay", "sent", "speak"].forEach(b => { const v = ((ai || {})[b] || {})[k]; if (v) r[b] = v; }); return r; }

/* ===== 狀態頁端點 ===== */
function statsRoute_(body) {
  const err = teacherErr_(body.teacherCode); if (err) return json_({ ok: false, error: err });
  const P = PropertiesService.getScriptProperties(), c = CacheService.getScriptCache();
  if (body.action === "aipause") {
    if (body.paused === true) P.setProperty("aiPaused", "1"); else if (body.paused === false) P.deleteProperty("aiPaused");
    c.remove("stats:v1"); c.remove("aiPausedC");   // aiPausedC＝學生端 aistatus 的快取（AiUsage.gs）
    return json_({ ok: true, paused: P.getProperty("aiPaused") === "1" });
  }
  if (body.list === "subs") return json_(statSubs_());   // 交卷清單：點開卡片才讀
  if (!body.fresh) { const hit = c.get("stats:v1"); if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON); }
  const out = JSON.stringify(statsBuild_());
  try { c.put("stats:v1", out, 60); } catch (x) { }
  return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
}
function statsBuild_() {
  const now = Date.now(), H = 3600000, today = statDay_();
  const notes = [];
  let P = PropertiesService.getScriptProperties();
  /* 第一次：從既有的作答紀錄補回過去的數字；之後每次打開都補寫還沒寫進 daily 的日子；順便確認每天的排程 */
  const lock = LockService.getScriptLock();
  if (lock.tryLock(20000)) {
    try {
      if (!P.getProperty("statsBackfill")) { statsBackfill_(); P.setProperty("statsBackfill", String(now)); P.setProperty("statsBackfill2", String(now)); }
      if (!P.getProperty("statsBackfill2")) { statsBackfill2_(); P.setProperty("statsBackfill2", String(now)); }
      statsCatchUp_(P);
    } catch (e) { notes.push("補資料失敗：" + e); } finally { lock.releaseLock(); }
  }
  const trig = statsEnsureTrigger_(P); if (!trig) notes.push("每天 00:05 的排程還沒建立：請在 Apps Script 編輯器執行 statsSetupTrigger 一次。");

  const all = P.getProperties(), sget = d => { try { return Object.assign(statEmpty_(), JSON.parse(all["sd:" + d] || "{}")); } catch (x) { return statEmpty_(); } };
  /* 使用者 */
  const st = students_(), nSt = Math.max(0, st.getLastRow() - 1), roster = rosterKeys_();
  let inRoster = 0, newToday = 0; const newByDay = {}, signups = [], since = now - 365 * 864e5;
  if (nSt) st.getRange(2, 1, nSt, 3).getValues().forEach(r => {
    const inR = has_(roster, key_(r[0]));
    if (inR) inRoster++;
    if (r[2] instanceof Date) {
      const d = statDay_(r[2]); newByDay[d] = (newByDay[d] || 0) + 1; if (d === today) newToday++;
      /* 新註冊名單（2026-12-20 Allen：狀態頁要看得到名字，只給老師代碼） */
      if (r[2].getTime() >= since) signups.push({ n: String(r[0]).slice(0, 40), d, t: r[2].getTime(), r: inR });
    }
  });
  signups.sort((a, b) => b.t - a.t);
  /* 30 天每天的數字 */
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = statDayAgo_(i), o = sget(d);
    days.push({ d, sub: o.sub, ppl: o.ppl, newUsers: newByDay[d] || 0, bank: o.bank, ai: o.ai });
  }
  const sumBanks = n => { const s = {}; days.slice(-n).forEach(x => Object.keys(x.bank || {}).forEach(g => { s[g] = (s[g] || 0) + x.bank[g]; })); return s; };
  /* AI：今天、這個月、12 小時上限 */
  const month = today.slice(0, 6), slot12 = Math.floor(now / (12 * H));
  const limits = { essay: ["ai:", AI_TOTAL], sent: ["ai:s:", SENT_TOTAL], speak: ["ai:k:", SPEAK_TOTAL] };
  const ai = {};
  ["essay", "sent", "speak"].forEach(b => {
    const t = (days[29].ai || {})[b] || { n: 0, fail: 0, fb: 0, cost: 0 };
    let mCost = 0, w = { n: 0, fail: 0, fb: 0 };
    for (let i = 0; i < 31; i++) { const d = statDayAgo_(i); const a = (sget(d).ai || {})[b]; if (!a) continue; if (d.slice(0, 6) === month) mCost += a.cost || 0; if (i < 7) { w.n += a.n || 0; w.fail += a.fail || 0; w.fb += a.fb || 0; } }
    const [pre, tot] = limits[b], used = Number(all[pre + "all:" + tot[1] + "h:" + Math.floor(now / (tot[1] * H))] || 0);
    ai[b] = { today: t, week: w, monthCost: Math.round(mCost * 100) / 100, quota: { used, max: tot[0], hours: tot[1], resetAt: (Math.floor(now / (tot[1] * H)) + 1) * tot[1] * H } };
  });
  /* 回報問題（只算原本那則，重複回報不算） */
  const bugs = { pending: 0, working: 0, fixedWeek: 0, received: 0, ideas: 0 };
  try {
    bugRows_().forEach(o => {
      if (o.dupOf) return;
      const s = String(o.status);
      if (s === "待確認") bugs.pending++; else if (s === "同意" || s === "修復中") bugs.working++; else if (s === "已收到") bugs.received++; else if (s === "功能建議") bugs.ideas++;
      else if (s === "已上線" && o.fixedAt instanceof Date && now - o.fixedAt.getTime() < 7 * 86400000) bugs.fixedWeek++;
    });
  } catch (e) { notes.push("讀回報失敗：" + e); }
  /* 最近的 AI 錯誤（ailog） */
  let ailog = [];
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("ailog");
    if (sh && sh.getLastRow() > 1) { const n = Math.min(8, sh.getLastRow() - 1); ailog = sh.getRange(sh.getLastRow() - n + 1, 1, n, 4).getValues().reverse().map(r => ({ t: r[0] instanceof Date ? r[0].getTime() : 0, kind: String(r[1]), name: !String(r[2]).trim() ? "" : roster[key_(r[2])] ? String(r[2]) : "（公開使用者）", err: String(r[3]).slice(0, 160) })); }
  } catch (e) { }
  let online = null, active = null, retention = null;
  try { online = statsOnline_(); } catch (e) { notes.push("線上人數讀取失敗：" + e); }
  try { const a = statsActive_(P); active = { days: a.days, dau: a.dau, wau: a.wau, mau: a.mau }; retention = statsRetention_(a.sets); } catch (e) { notes.push("活躍／回訪讀取失敗：" + e); }
  return {
    ok: true, at: now, deploy: STATS_DEPLOY, online, active, retention, trigger: trig, notes,
    users: { total: nSt, newToday, roster: inRoster, public: nSt - inRoster, signups },
    today: { sub: days[29].sub, ppl: days[29].ppl },
    days: days.map(x => ({ d: x.d, sub: x.sub, ppl: x.ppl, newUsers: x.newUsers, ai: { essay: ((x.ai || {}).essay || {}).n || 0, sent: ((x.ai || {}).sent || {}).n || 0, speak: ((x.ai || {}).speak || {}).n || 0 }, aiFail: statPick_(x.ai, "fail"), aiRej: statPick_(x.ai, "rej") })),
    /* AI 每天的次數、失敗、被擋下、換備用、費用；31 天，31 號時「本月」才不會少算 1 號 */
    aiDays: Array.from({ length: 31 }, (_, i) => { const d = statDayAgo_(30 - i), a = sget(d).ai; return { d, n: statPick_(a, "n"), fail: statPick_(a, "fail"), rej: statPick_(a, "rej"), fb: statPick_(a, "fb"), cost: statPick_(a, "cost") }; }),
    banks: { today: sumBanks(1), week: sumBanks(7), month: sumBanks(30) },
    ai, aiPaused: all.aiPaused === "1", bugs, ailog
  };
}

/* 一次性：從 attempts、students 補回過去的數字（交卷數、人數、各考試；AI 用量沒有歷史，從部署這天開始算） */
function statsAttemptsByDay_() {
  const sh = sheet_(), n = sh.getLastRow() - 1, per = {};
  if (n > 0) {
    for (let s = 0; s < n; s += 300) {
      const m = Math.min(300, n - s), rows = sh.getRange(2 + s, 1, m, 10).getValues();
      rows.forEach(r => {
        if (!(r[0] instanceof Date)) return;
        const d = statDay_(r[0]), o = per[d] || (per[d] = { sub: 0, bank: {}, who: Object.create(null) });
        o.sub++;
        // banks 在 JSON 最前面，只看 J 欄就夠
        const mm = String(r[9] || "").match(/"banks":\[([^\]]*)\]/), banks = mm ? (mm[1].match(/"([^"]*)"/g) || []).map(x => x.slice(1, -1)) : [];
        statGroups_(banks).forEach(g => { o.bank[g] = (o.bank[g] || 0) + 1; });
        const who = String(r[2] || "").trim(); if (who && who !== "未署名") o.who[who.toLowerCase()] = 1;
      });
    }
  }
  return per;
}
function statsBackfill_() {
  const P = PropertiesService.getScriptProperties(), per = statsAttemptsByDay_();
  const keep = statDayAgo_(STATS_KEEP_DAYS), today = statDay_();
  Object.keys(per).forEach(d => {
    const x = per[d], ppl = Object.keys(x.who).length;
    if (d >= keep) {   // 留在 Script Properties 的天數：交卷數字以試算表為準，AI 計數保留
      const o = statGet_(P, d); o.sub = x.sub; o.bank = x.bank; o.ppl = ppl;
      P.setProperty("sd:" + d, JSON.stringify(o));
      if (d === today) P.setProperty("sdu:" + d, Object.keys(x.who).map(statHash_).join(",").slice(0, 8900));
    }
  });
  /* 所有過去的日子都寫進 daily（今天不寫，等排程） */
  const dsh = statsDailySheet_(), have = statsDailyIndex_(dsh), newByDay = statsNewByDay_(), rows = [];
  let total = 0; const allDays = Object.keys(Object.assign({}, per, newByDay)).filter(d => d < today).sort();
  const runTotal = {}; Object.keys(newByDay).sort().forEach(d => { total += newByDay[d]; runTotal[d] = total; });
  let lastTotal = 0;
  allDays.forEach(d => {
    if (runTotal[d] !== undefined) lastTotal = runTotal[d];
    if (have[d]) return;
    const x = per[d] || { sub: 0, bank: {}, who: {} };
    const hs = Object.keys(x.who).map(statHash_).join(",");
    rows.push([statFmt_(d), x.sub, Object.keys(x.who).length, newByDay[d] || 0, lastTotal, 0, 0, 0, 0, 0, 0, JSON.stringify(x.bank), "{}", Object.keys(x.who).length, hs, hs]);
  });
  if (rows.length) dsh.getRange(dsh.getLastRow() + 1, 1, rows.length, STATS_DAILY_HEADERS.length).setValues(rows);
  statsSortDaily_(dsh);
}
function statFmt_(d) { return d.slice(0, 4) + "-" + d.slice(4, 6) + "-" + d.slice(6); }
function statsDailySheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName("daily");
  if (!sh) { sh = ss.insertSheet("daily"); sh.appendRow(STATS_DAILY_HEADERS); sh.setFrozenRows(1); sh.getRange("A:A").setNumberFormat("@"); }
  return sh;
}
function statsDailyIndex_(sh) {
  const out = {}; if (sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().forEach((r, k) => { out[String(r[0]).replace(/-/g, "")] = k + 2; });
  return out;
}
function statsSortDaily_(sh) { if (sh.getLastRow() > 2) sh.getRange(2, 1, sh.getLastRow() - 1, STATS_DAILY_HEADERS.length).sort(1); }
function statsNewByDay_() {
  const st = students_(), n = st.getLastRow() - 1, out = {};
  if (n > 0) st.getRange(2, 3, n, 1).getValues().forEach(r => { if (r[0] instanceof Date) { const d = statDay_(r[0]); out[d] = (out[d] || 0) + 1; } });
  return out;
}
/* 把某一天寫進 daily（已經有就覆蓋那一列） */
function statsSnap_(d, P, dsh, have, newByDay, totalUsers) {
  const o = statGet_(P, d), a = o.ai || {}, sum = f => ["essay", "sent", "speak", "other"].reduce((s, b) => s + ((a[b] || {})[f] || 0), 0);
  const row = [statFmt_(d), o.sub, o.ppl, newByDay[d] || 0, totalUsers, (a.essay || {}).n || 0, (a.sent || {}).n || 0, (a.speak || {}).n || 0,
    sum("fail"), sum("fb"), Math.round(sum("cost") * 100) / 100, JSON.stringify(o.bank || {}), JSON.stringify(a)];
  const ppl = P.getProperty("sdu:" + d) || "", act = statUnion_([ppl, P.getProperty("sda:" + d) || ""]);
  if (ppl || act.length || !have[d]) row.push(act.length, ppl, act.join(","));
  else row.push(...dsh.getRange(have[d], 14, 1, 3).getValues()[0]);   // 雜湊已經過期（太久沒寫入）：保留原本的
  if (have[d]) dsh.getRange(have[d], 1, 1, row.length).setValues([row]);
  else { dsh.appendRow(row); have[d] = dsh.getLastRow(); }
}
/* 還沒寫進 daily 的過去日子（最多 STATS_KEEP_DAYS 天）補寫；清掉太舊的 Script Properties */
function statsCatchUp_(P) {
  const last = P.getProperty("statsLastSnap") || "", y = statDayAgo_(1);
  if (last >= y) return;
  const dsh = statsDailySheet_(), have = statsDailyIndex_(dsh), newByDay = statsNewByDay_(), total = Math.max(0, students_().getLastRow() - 1);
  for (let i = STATS_KEEP_DAYS; i >= 1; i--) {
    const d = statDayAgo_(i); if (d <= last) continue;
    if (!P.getProperty("sd:" + d) && have[d]) continue;   // 沒有即時計數、daily 已經有（補回的歷史）就不動
    statsSnap_(d, P, dsh, have, newByDay, i === 1 ? total : (have[d] ? dsh.getRange(have[d], 5).getValue() : total));
  }
  P.setProperty("statsLastSnap", y);
  for (let i = STATS_KEEP_DAYS + 1; i <= STATS_KEEP_DAYS + 10; i++) P.deleteProperty("sd:" + statDayAgo_(i));
  statsSortDaily_(dsh);
}
/* 每天 00:05（台北）的排程：把昨天寫進 daily */
function statsNightly() {
  const lock = LockService.getScriptLock(); if (!lock.tryLock(30000)) return;
  try { statsCatchUp_(PropertiesService.getScriptProperties()); } finally { lock.releaseLock(); }
}
function statsEnsureTrigger_(P) {
  if (P.getProperty("statsTrig")) return true;
  try {
    if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "statsNightly"))
      ScriptApp.newTrigger("statsNightly").timeBased().atHour(0).nearMinute(5).everyDays(1).inTimezone("Asia/Taipei").create();
    P.setProperty("statsTrig", String(Date.now())); return true;
  } catch (e) { return false; }
}
/* 在編輯器手動執行一次（只有狀態頁說排程還沒建立時才需要） */
function statsSetupTrigger() {
  const P = PropertiesService.getScriptProperties(); P.deleteProperty("statsTrig");
  Logger.log(statsEnsureTrigger_(P) ? "ok: statsNightly 每天 00:05 執行" : "建立失敗");
}

/* ===== 第二階段（2026-12-15）：線上人數、活躍趨勢、新使用者回訪 =====
   只算「有登入」的人（名字已登記、代碼對）：交卷、角色同步、取回批改、AI 批改成功、作答中每 3 分鐘的心跳（hb）。
   線上＝最近 5 分鐘有動作；CacheService「online」＝{ id: 時間 }，學生名單上的人 id＝「n:名字」，其他人只存「h:雜湊」（不存名字）。
   每天有動作的人：Script Properties「sda:yyyyMMdd」（名字雜湊，留 3 天），每天寫進 daily 的 actHashes。 */
function statUnion_(lists) { const s = {}; lists.forEach(l => String(l || "").split(",").forEach(h => { if (h) s[h] = 1; })); return Object.keys(s); }
/* 2026-12-27：不再排隊。線上名單分成 8 格（on0～on7），每人固定一格，同時寫到同一格頂多漏掉一次，下次動作就補回來。
   每人記 [最後動作時間, 哪一天已經算進今日活躍]。今天第一次出現先記成「還沒算」，由下一個拿到鎖的請求順便補進今日活躍（statAbsorb_），所以這裡不用等鎖。 */
const STAT_ON = ["on0", "on1", "on2", "on3", "on4", "on5", "on6", "on7"], STAT_ON_KEEP = 21600;
function statOnRead_(txt) {   // 已經算過的留 30 分鐘；還沒算的留到 6 小時
  const on = Object.create(null), now = Date.now();
  try { const o = JSON.parse(txt || "{}"); Object.keys(o).forEach(h => { if (now - o[h][0] < (o[h][1] ? 1800000 : 21600000)) on[h] = o[h]; }); } catch (x) { }
  return on;
}
function statSeen_(name) {
  const nm = name_(name), k = key_(nm); if (!nm || nm === "未署名") return;
  const c = CacheService.getScriptCache(); if (!has_(whoIdx_(c), k)) return;   // 沒登記的名字不算
  const h = statHash_(k), day = statDay_(), ok = STAT_ON[(h.charCodeAt(0) + h.charCodeAt(1)) % 8], on = statOnRead_(c.get(ok)), done = on[h] && on[h][1] === day;
  on[h] = [Date.now(), done ? day : ""]; c.put(ok, JSON.stringify(on), STAT_ON_KEEP);
  if (!done) statBump_(() => { }, 300);   // 沒人在排隊就馬上算；有人排隊就留給他們補
}
/* 在鎖裡呼叫（statBump_）：把「還沒算」的人加進今天的活躍人數 */
function statAbsorb_(o, P, day) {
  const c = CacheService.getScriptCache(), all = c.getAll(STAT_ON); let set = null, n = 0;
  Object.keys(all).forEach(s => {
    const on = statOnRead_(all[s]); let hit = false;
    Object.keys(on).forEach(h => {
      if (on[h][1] === day || statDay_(on[h][0]) !== day) return;
      if (set === null) set = P.getProperty("sda:" + day) || "";
      if (("," + set + ",").indexOf("," + h + ",") < 0) { o.act = (o.act || 0) + 1; if (set.length < 8900) set = set ? set + "," + h : h; n++; }
      on[h][1] = day; hit = true;
    });
    if (hit) c.put(s, JSON.stringify(on), STAT_ON_KEEP);
  });
  if (n) { P.setProperty("sda:" + day, set); if (o.act === n) P.deleteProperty("sda:" + statDayAgo_(3)); }
}
/* 交卷、角色同步、取回批改：照常執行，成功了才記「有動作」 */
function statSeenRoute_(body, fn) {
  const out = fn(body);
  try { if (JSON.parse(out.getContent()).ok) statSeen_(body.name || (body.attempt || {}).who); } catch (x) { }
  return out;
}
/* 心跳：網站作答中每 3 分鐘送一次 {action:"hb", name, code}（不佔 doPost 的鎖；全站每 10 分鐘最多 6000 次） */
function statHb_(body) {
  const c = CacheService.getScriptCache(), rk = "rl:hb:" + Math.floor(Date.now() / 600000), n = Number(c.get(rk) || 0);
  if (n >= 6000) return json_({ ok: false, error: "busy" });
  c.put(rk, String(n + 1), 1200);
  const name = name_(body.name), err = check_(name, code_(body.code));
  if (err) return json_({ ok: false, error: err });
  statSeen_(name);
  return json_({ ok: true });
}
/* 線上人數：名字只列學生名單上的人，公開使用者只給人數 */
function statsOnline_() {
  const c = CacheService.getScriptCache(), now = Date.now(), names = [], roster = rosterKeys_(), idx = whoIdx_(c), by = Object.create(null); let pub = 0;
  Object.keys(roster).forEach(k => { by[statHash_(k)] = has_(idx, k) ? idx[k] : k; });
  const all = c.getAll(STAT_ON);
  Object.keys(all).forEach(s => { let on = {}; try { on = JSON.parse(all[s]); } catch (x) { }
    Object.keys(on).forEach(h => { const t = on[h][0]; if (now - t > 300000) return; if (by[h]) names.push([by[h], t]); else pub++; }); });
  names.sort((a, b) => b[1] - a[1]);
  return { total: names.length + pub, roster: names.map(x => ({ name: x[0], t: x[1] })), public: pub };
}
/* 每天有動作的人（雜湊集合）：今天、還沒寫進 daily 的日子用 Script Properties，其他從 daily 讀 */
function statsActSets_(P, ndays) {
  const sets = {}, dsh = statsDailySheet_(), n = dsh.getLastRow() - 1;
  if (n > 0 && dsh.getLastColumn() >= 16) {
    const m = Math.min(n, ndays + 5), rows = dsh.getRange(dsh.getLastRow() - m + 1, 1, m, 16).getValues();
    rows.forEach(r => { sets[String(r[0]).replace(/-/g, "")] = { ppl: statUnion_([r[14]]), act: statUnion_([r[15]]) }; });
  }
  for (let i = 0; i < 3; i++) {
    const d = statDayAgo_(i), ppl = P.getProperty("sdu:" + d), act = P.getProperty("sda:" + d);
    if (ppl === null && act === null && sets[d]) continue;
    sets[d] = { ppl: statUnion_([ppl]), act: statUnion_([ppl, act]) };
  }
  return sets;
}
function statsActive_(P) {
  const sets = statsActSets_(P, 37), days = [];
  for (let i = 29; i >= 0; i--) { const d = statDayAgo_(i), x = sets[d] || { ppl: [], act: [] }; days.push({ d, act: x.act.length, ppl: x.ppl.length }); }
  const uniq = n => statUnion_(Array.from({ length: n }, (_, i) => ((sets[statDayAgo_(i)] || {}).act || []).join(","))).length;
  return { days, dau: days[29].act, wau: uniq(7), mau: uniq(30), sets };
}
/* 新使用者回訪：註冊那天＝第 1 天；第 2 天（隔天）、第 7 天（註冊後第 6 天）、一週內（第 2～7 天任一天）有沒有動作。
   只算已經過完的日子；公開使用者也算在內，但只回人數 */
function statsRetention_(sets) {
  const st = students_(), n = st.getLastRow() - 1, by = {}, today = statDay_(), keep = statDayAgo_(35);
  if (n > 0) st.getRange(2, 1, n, 3).getValues().forEach(r => {
    if (!(r[2] instanceof Date)) return; const d = statDay_(r[2]); if (d < keep || d >= today) return;
    (by[d] = by[d] || []).push(statHash_(r[0]));
  });
  const has = (d, h) => { const x = sets[d]; return !!x && x.act.indexOf(h) >= 0; };
  const after = (d, k) => statDay_(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6), 4) + k * 86400000);   // 台北中午附近，避免換日誤差
  const cohorts = [], tot = { d2: [0, 0], d7: [0, 0], w: [0, 0] };
  Object.keys(by).sort().reverse().forEach(d => {
    const hs = by[d], d2 = after(d, 1), d7 = after(d, 6), m2 = d2 < today, m7 = d7 < today;
    const back2 = hs.filter(h => has(d2, h)).length, back7 = hs.filter(h => has(d7, h)).length;
    const backW = hs.filter(h => [1, 2, 3, 4, 5, 6].some(k => has(after(d, k), h))).length;
    cohorts.push({ d, n: hs.length, d2: m2 ? back2 : null, d7: m7 ? back7 : null, w: m7 ? backW : null, w0: backW });
    if (m2) { tot.d2[0] += back2; tot.d2[1] += hs.length; }
    if (m7) { tot.d7[0] += back7; tot.d7[1] += hs.length; tot.w[0] += backW; tot.w[1] += hs.length; }
  });
  return { cohorts: cohorts.slice(0, 21), tot };
}
/* 一次性：daily 補上 active／pplHashes／actHashes（從 attempts 的交卷紀錄） */
function statsBackfill2_() {
  const dsh = statsDailySheet_();
  dsh.getRange(1, 1, 1, STATS_DAILY_HEADERS.length).setValues([STATS_DAILY_HEADERS]);
  const n = dsh.getLastRow() - 1; if (n < 1) return;
  const per = statsAttemptsByDay_(), dates = dsh.getRange(2, 1, n, 1).getValues(), cur = dsh.getRange(2, 14, n, 3).getValues();
  const out = dates.map((r, k) => {
    if (cur[k][2] !== "" && cur[k][2] !== null) return cur[k];
    const x = per[String(r[0]).replace(/-/g, "")], hs = x ? Object.keys(x.who).map(statHash_).join(",") : "";
    return [x ? Object.keys(x.who).length : 0, hs, hs];
  });
  dsh.getRange(2, 14, n, 3).setValues(out);
}
