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
const STATS_DEPLOY = 50;

/* 每次 AI 呼叫的估算費用（新台幣）。key＝kind 或 kind:sub；找不到就用同一種 AI 的 default。
   來源：CLAUDE.md 記的實測（托福訪談 0.7＋發音檢查 0.4、Listen and Repeat 0.01、一份英檢初級口說模擬卷約 2 元、回報分流 0.1），其他是依模型與長度推估。
   Allen 想調整就改這張表，重新部署後從那一刻起的呼叫照新價格算（已記的費用不會重算）。 */
const STATS_COST = {
  essay: {
    default: 1.2,
    "email": 1.2, "disc": 1.3, "gept-para": 1.2,
    "gept-i:trans": 0.6, "gept-i:comp": 1.2,
    "gsat:comp": 1.5
  },
  sent: {
    default: 0.03,
    "gept-sent": 0.03, "gsat:trans": 0.5, "tcte:trans": 0.5
  },
  speak: {
    default: 0.1,
    "gept-speak:repeat": 0.02, "gept-speak:answer": 0.03, "gept-speak:read": 0.5, "gept-speak:report": 0.05,
    "toefl-speak:lr": 0.01, "toefl-speak:iv": 1.1, "toefl-speak:report": 0.05,
    "gepti-speak:read": 0.5, "gepti-speak:answer": 0.03, "gepti-speak:pic": 0.9, "gepti-speak:report": 0.05
  }
};
/* 題庫 id → 考試（照順序比對，第一個符合的算；模擬卷算進原本的考試） */
const STATS_GROUPS = [
  ["^gept-i", "英檢中級"], ["^gept", "英檢初級"], ["^toeic", "多益"], ["^toefl", "托福"],
  ["^cap", "會考"], ["^gsat", "學測"], ["^tcte", "統測"], ["^hl", "國中翰林"],
  ["^(ayden|yuri|jovi|wei)", "學生專區"]
];
const STATS_KEEP_DAYS = 40;
const STATS_DAILY_HEADERS = ["date", "submissions", "people", "newUsers", "totalUsers", "aiEssay", "aiSent", "aiSpeak", "aiFail", "aiFallback", "costNT", "banks", "ai"];
var STAT_CUR = "";   // 這次請求是哪一種 AI（statAiWrap_ 設定，statFallback_ 用）

function statDay_(t) { return Utilities.formatDate(t ? new Date(t) : new Date(), "Asia/Taipei", "yyyyMMdd"); }
function statDayAgo_(n) { return statDay_(Date.now() - n * 86400000); }
function statEmpty_() { return { sub: 0, ppl: 0, bank: {}, ai: {} }; }
function statGet_(P, day) { try { return Object.assign(statEmpty_(), JSON.parse(P.getProperty("sd:" + day) || "{}")); } catch (x) { return statEmpty_(); } }
/* 改當天的計數：已經在鎖裡（doPost 的交卷）就直接改；不在就短暫上鎖（等不到就不記，不影響原本的功能） */
function statBump_(fn) {
  const lock = LockService.getScriptLock(), had = lock.hasLock();
  if (!had && !lock.tryLock(5000)) return;
  try {
    const P = PropertiesService.getScriptProperties(), day = statDay_(), o = statGet_(P, day);
    fn(o, P, day);
    P.setProperty("sd:" + day, JSON.stringify(o));
  } catch (x) { } finally { if (!had) lock.releaseLock(); }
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
function statSubmit_(a) {
  statBump_((o, P, day) => {
    o.sub++;
    statGroups_(a.banks).forEach(g => { o.bank[g] = (o.bank[g] || 0) + 1; });
    const who = String(a.who || "").trim(); if (!who || who === "未署名") return;
    const k = "sdu:" + day, h = statHash_(who), set = P.getProperty(k) || "";
    if (("," + set + ",").indexOf("," + h + ",") >= 0) return;
    o.ppl++;
    if (set.length < 8900) P.setProperty(k, set ? set + "," + h : h);   // 約 1,100 人以上就不再存雜湊（人數照樣加，同一個人可能重複算）
    P.deleteProperty("sdu:" + statDayAgo_(3));
  });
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
  STAT_CUR = bucket;
  let out;
  try { out = aiGrade_(body); }
  catch (e) { statAi_(bucket, ck, false); throw e; }
  try {
    const r = JSON.parse(out.getContent());
    if (r.ok && r.model && !/^(none|rule)$/.test(r.model)) statAi_(bucket, ck, true);
    else if (!r.ok && !/^(busy|s?limit-|klimit-|wrong |locked|no such|bad |empty|missing|not |reserved|ai paused)/.test(String(r.error || ""))) statAi_(bucket, ck, false);
  } catch (x) { }
  return out;
}
function statAi_(bucket, ck, ok) {
  const tab = STATS_COST[bucket] || {}, cost = ok ? (ck in tab ? tab[ck] : String(ck).split(":")[0] in tab ? tab[String(ck).split(":")[0]] : tab.default || 0) : 0;
  statBump_(o => {
    const a = o.ai[bucket] || (o.ai[bucket] = { n: 0, fail: 0, fb: 0, cost: 0 });
    a.n++; if (!ok) a.fail++;
    a.cost = Math.round((a.cost + cost) * 1000) / 1000;
  });
}
/* gemini_（Ai.gs）、gsGemini_（AiSpeak.gs）用了備用模型時呼叫；只計數 */
function statFallback_() {
  const bucket = STAT_CUR || "other";
  statBump_(o => { const a = o.ai[bucket] || (o.ai[bucket] = { n: 0, fail: 0, fb: 0, cost: 0 }); a.fb++; });
}

/* ===== 狀態頁端點 ===== */
function statsRoute_(body) {
  const err = teacherErr_(body.teacherCode); if (err) return json_({ ok: false, error: err });
  const P = PropertiesService.getScriptProperties(), c = CacheService.getScriptCache();
  if (body.action === "aipause") {
    if (body.paused === true) P.setProperty("aiPaused", "1"); else if (body.paused === false) P.deleteProperty("aiPaused");
    c.remove("stats:v1"); c.remove("aiPausedC");   // aiPausedC＝學生端 aistatus 的快取（AiUsage.gs）
    return json_({ ok: true, paused: P.getProperty("aiPaused") === "1" });
  }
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
      if (!P.getProperty("statsBackfill")) { statsBackfill_(); P.setProperty("statsBackfill", String(now)); }
      statsCatchUp_(P);
    } catch (e) { notes.push("補資料失敗：" + e); } finally { lock.releaseLock(); }
  }
  const trig = statsEnsureTrigger_(P); if (!trig) notes.push("每天 00:05 的排程還沒建立：請在 Apps Script 編輯器執行 statsSetupTrigger 一次。");

  const all = P.getProperties(), sget = d => { try { return Object.assign(statEmpty_(), JSON.parse(all["sd:" + d] || "{}")); } catch (x) { return statEmpty_(); } };
  /* 使用者 */
  const st = students_(), nSt = Math.max(0, st.getLastRow() - 1), roster = rosterKeys_();
  let inRoster = 0, newToday = 0; const newByDay = {};
  if (nSt) st.getRange(2, 1, nSt, 3).getValues().forEach(r => {
    if (roster[key_(r[0])]) inRoster++;
    if (r[2] instanceof Date) { const d = statDay_(r[2]); newByDay[d] = (newByDay[d] || 0) + 1; if (d === today) newToday++; }
  });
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
  return {
    ok: true, at: now, deploy: STATS_DEPLOY, trigger: trig, notes,
    users: { total: nSt, newToday, roster: inRoster, public: nSt - inRoster },
    today: { sub: days[29].sub, ppl: days[29].ppl },
    days: days.map(x => ({ d: x.d, sub: x.sub, ppl: x.ppl, newUsers: x.newUsers, ai: { essay: ((x.ai || {}).essay || {}).n || 0, sent: ((x.ai || {}).sent || {}).n || 0, speak: ((x.ai || {}).speak || {}).n || 0 } })),
    banks: { today: sumBanks(1), week: sumBanks(7), month: sumBanks(30) },
    ai, aiPaused: all.aiPaused === "1", bugs, ailog
  };
}

/* 一次性：從 attempts、students 補回過去的數字（交卷數、人數、各考試；AI 用量沒有歷史，從部署這天開始算） */
function statsBackfill_() {
  const P = PropertiesService.getScriptProperties(), sh = sheet_(), n = sh.getLastRow() - 1, per = {};
  if (n > 0) {
    for (let s = 0; s < n; s += 300) {
      const m = Math.min(300, n - s), rows = sh.getRange(2 + s, 1, m, 10).getValues();
      rows.forEach(r => {
        if (!(r[0] instanceof Date)) return;
        const d = statDay_(r[0]), o = per[d] || (per[d] = { sub: 0, bank: {}, who: {} });
        o.sub++;
        const mm = String(r[9] || "").match(/"banks":\[([^\]]*)\]/), banks = mm ? (mm[1].match(/"([^"]*)"/g) || []).map(x => x.slice(1, -1)) : [];
        statGroups_(banks).forEach(g => { o.bank[g] = (o.bank[g] || 0) + 1; });
        const who = String(r[2] || "").trim(); if (who && who !== "未署名") o.who[who.toLowerCase()] = 1;
      });
    }
  }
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
    rows.push([statFmt_(d), x.sub, Object.keys(x.who).length, newByDay[d] || 0, lastTotal, 0, 0, 0, 0, 0, 0, JSON.stringify(x.bank), "{}"]);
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
