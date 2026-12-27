/* ================= 工具 ================= */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const LETTERS = "ABCDEFGHIJ";   // 學測文意選填有 10 個選項（A～J）
const fmtTime = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, "0")}`; };
/* 雲端紀錄是任何人都能寫的資料（2026-12-18 資安檢查）：程式當成數字的欄位一律轉成數字、當 class 用的欄位只留英數字，畫進 HTML 前就不會夾帶標籤 */
const num = x => Number(x) || 0;
const clsOk = x => String(x == null ? "" : x).replace(/[^A-Za-z0-9_-]/g, "");
const ATT_NUM = ["score", "total", "origScore", "origTotal", "maxCombo", "duration", "date", "optv"];
const DEEP_NUM = new Set(["score", "got", "points", "wordCount", "paragraphs", "raw", "pts", "autoPts", "secs"]);   // from／to 不在這裡：雅思「換個更好的字」用這兩個欄位放英文字，轉成數字會變成 0 → 0（2026-12-25；老師改分的 from／to 在 cleanAtt 另外轉）
const DEEP_CLS = new Set(["status", "sev"]);
const txtOf = x => x == null || typeof x === "object" || typeof x === "function" ? "" : String(x);
const isObj = x => !!x && typeof x === "object" && !Array.isArray(x);
function cleanDeep(o, d) {
  if (!o || typeof o !== "object" || d > 12) return;
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (DEEP_CLS.has(k) && v != null) o[k] = clsOk(txtOf(v));
    else if (v && typeof v === "object") { if (DEEP_NUM.has(k) && Array.isArray(v) && !(k === "points" && v.every(isObj))) o[k] = 0; else cleanDeep(v, d + 1); }   // points：Email 批改的「任務檢核」是物件清單，不是數字
    else if (DEEP_NUM.has(k) && v != null && typeof v !== "number" && typeof v !== "boolean") o[k] = num(v);
  }
}
/* 單字練習的題目是整題存在紀錄裡（不在題庫）：只留 makeDrill 會產生的欄位並轉成固定格式；格式不對的回傳 ""（畫面顯示「題目已從題庫移除」，題號不變） */
function cleanDrill(q) {
  if (!isObj(q) || q.type !== "mc" && q.type !== "spell") return "";
  const o = { id: txtOf(q.id), type: q.type, tag: "vocab-drill" };
  ["word", "zhPrompt", "stem", "hint", "exp"].forEach(k => { if (q[k] != null) o[k] = txtOf(q[k]); });
  if (o.stem === undefined) o.stem = "";
  if (q.type === "mc") { if (q.zhOpts) o.zhOpts = true; o.opts = Array.isArray(q.opts) ? q.opts.map(txtOf).slice(0, LETTERS.length) : []; o.ans = num(txtOf(q.ans)); if (!(o.ans in o.opts)) return ""; }
  else { o.ans = txtOf(q.ans); if (!o.ans) return ""; }
  return o;
}
function cleanWord(w) {   // 生字表的一個字；單字本（vocab）多了 n、ok、miss 和陣列的 ctx
  if (!isObj(w) || !txtOf(w.k) || txtOf(w.k) === "__proto__") return null;
  ["k", "pos", "zh", "surface"].forEach(k => { if (w[k] != null && typeof w[k] !== "string") w[k] = txtOf(w[k]); });
  ["q", "n", "ok", "miss", "first", "last"].forEach(k => { if (w[k] != null && typeof w[k] !== "number") w[k] = num(txtOf(w[k])); });
  if (w.surf != null) w.surf = Array.isArray(w.surf) ? w.surf.map(txtOf).filter(Boolean) : null;
  return w;
}
function cleanAtt(a) {
  if (!isObj(a)) return a;
  a.id = txtOf(Array.isArray(a.id) ? a.id[0] : a.id); a.title = txtOf(a.title);
  ["who", "kind"].forEach(k => { if (a[k] != null && typeof a[k] !== "string") a[k] = txtOf(a[k]); });
  ATT_NUM.forEach(k => { if (a[k] != null && typeof a[k] !== "number") a[k] = num(txtOf(a[k])); });
  ["score", "total", "duration", "date"].forEach(k => { if (a[k] == null) a[k] = 0; });
  a.qs = Array.isArray(a.qs) ? a.qs.map(r => typeof r === "string" ? r : cleanDrill(r)) : [];
  if (!isObj(a.ans)) a.ans = Array.isArray(a.ans) ? Object.assign({}, a.ans) : {};
  Object.keys(a.ans).forEach(i => { if (!/^\d+$/.test(i) || !isObj(a.ans[i])) delete a.ans[i]; });
  cleanDeep(a.ans, 0);
  if (a.words != null) { if (!isObj(a.words)) a.words = {}; Object.keys(a.words).forEach(k => { const w = cleanWord(a.words[k]); if (!w) delete a.words[k]; else if (w.ctx != null && typeof w.ctx !== "string") w.ctx = txtOf(w.ctx); }); }
  if (a.banks != null) a.banks = Array.isArray(a.banks) ? a.banks.filter(x => typeof x === "string") : [];
  if (a.card != null && !isObj(a.card)) delete a.card;
  if (a.regrade != null) { if (Array.isArray(a.regrade)) a.regrade = a.regrade.filter(isObj).map(c => { c.i = num(txtOf(c.i)); c.from = num(txtOf(c.from)); c.to = num(txtOf(c.to)); return c; }); else delete a.regrade; }
  if (a.late != null) { if (isObj(a.late)) Object.keys(a.late).forEach(i => { const x = a.late[i]; if (!/^\d+$/.test(i) || !isObj(x)) delete a.late[i]; else { x.t = num(txtOf(x.t)); x.secs = num(txtOf(x.secs)); } }); else delete a.late; }
  return a;
}
const cleanAtts = l => (Array.isArray(l) ? l : []).filter(isObj).map(cleanAtt);
function cleanVocab(vb) {   // 單字本：{ 名字: { 單字: {...} } }（貼上成績碼、備份碼時用）
  const out = {};
  if (isObj(vb)) Object.keys(vb).forEach(who => { if (who === "__proto__" || !isObj(vb[who])) return; const m = out[who] = {};
    Object.keys(vb[who]).forEach(k => { const w = cleanWord(vb[who][k]); if (!w || k === "__proto__") return; w.ctx = [].concat(w.ctx || []).map(txtOf).filter(Boolean); m[k] = w; }); });
  return out;
}
/* 畫面的一部分算不出來時只少那一塊，不讓整頁打不開；錯誤記進 bugErrs */
function safeHTML(fn, alt) {
  try { return fn() || ""; }
  catch (e) { console.warn(e); if (typeof bugErrs !== "undefined") { bugErrs.push({ t: Date.now(), m: ("part: " + (e && e.message)).slice(0, 200), at: String((e && e.stack) || "").split("\n")[1] || "" }); if (bugErrs.length > 10) bugErrs.shift(); } return alt || ""; }
}
const fmtDate = t => { const d = new Date(t); return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };

const I = {
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V16h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="6" height="6" rx="1.6"/><rect x="14" y="4" width="6" height="6" rx="1.6"/><rect x="4" y="14" width="6" height="6" rx="1.6"/><rect x="14" y="14" width="6" height="6" rx="1.6"/></svg>',
  aa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18l4.5-12L12 18M4.6 14h5.8"/><path d="M19.5 18v-5.2a2.6 2.6 0 0 0-5 -1"/><path d="M19.5 15.2c-3.6-.5-5.4.4-5.4 1.6 0 .9.8 1.4 1.9 1.4 1.6 0 3.5-1.2 3.5-3"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  strike: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M6 18L18 6"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" fill-opacity=".15"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-6.5 8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5h10.5A3.5 3.5 0 0 1 19 8v11.5H8.5A3.5 3.5 0 0 1 5 16z"/><path d="M5 16a3.5 3.5 0 0 1 3.5-3.5H19M9 8.5h6"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>',
  redo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4.5M5 5h11l-2 4 2 4H5"/></svg>',
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>',
  save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5h11l3.5 3.5V18a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V6A1.5 1.5 0 0 1 6 4.5z"/><path d="M8 4.5v4.5h7V4.5M8 19.5v-5.5h8v5.5"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="6.5" width="11" height="11" rx="2.5"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.5"/><rect x="13.5" y="5" width="4" height="14" rx="1.5"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/></svg>',
  mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path d="M3 3l18 18"/></svg>'
};

/* ================= 儲存 ================= */
const LS = "glassquiz.v1";
function blankStore() { return { attempts: [], vocab: {}, sessions: [], names: [], who: "", histWho: "", vocabWho: "", settings: { sound: true }, sel: null }; }
let store = blankStore();
let lsRaw = null;
try { lsRaw = localStorage.getItem(LS); if (lsRaw) store = Object.assign(blankStore(), JSON.parse(lsRaw)); } catch (e) { }
/* 新用戶（這台裝置完全沒有 glassquiz.v1）預設背景＝紙船出航（2026-12-17 Allen）；紙船是淺色圖，照背景庫規則網站用淺色。
   舊用戶不動。index.html 開頭的小 script 也照同一個條件先套好，載入時不會先閃液態玻璃。 */
if (!lsRaw) { store.settings.backdrop = "boat"; store.settings.theme = "light"; try { localStorage.setItem(LS, JSON.stringify(store)); } catch (e) { } }
/* 舊版資料搬家：單一 session → sessions；vocab → 依作答人分開 */
if (store.session) { store.sessions = store.sessions || []; store.sessions.push(store.session); delete store.session; }
store.sessions = store.sessions || []; store.names = store.names || [];
store.attempts = cleanAtts(store.attempts); if (store.imported) store.imported.attempts = cleanAtts(store.imported.attempts);   // 以前存下的紀錄也整理成同一種格式
if (store.vocab && Object.values(store.vocab).some(v => v && typeof v.k === "string")) store.vocab = { "未署名": store.vocab };
const SAVE_SKIP = { remoteStudents: 1 };   // 全班學生的代碼只放在記憶體，不寫進 localStorage
let saveTimer = null;
function save(now) {
  const set = skip => { try { localStorage.setItem(LS, JSON.stringify(store, (k, v) => SAVE_SKIP[k] || skip && skip[k] ? undefined : v)); return true; } catch (e) { return false; } };
  const run = () => { if (!set() && typeof saveRescue === "function") saveRescue(set); };   // 存不下：先把已經上傳的舊紀錄變小（devsync.js）
  clearTimeout(saveTimer); if (now) run(); else saveTimer = setTimeout(run, 250);
}
/* 老師代碼（2026-12-18 資安修正，tcauth.js）：不再存在 glassquiz.v1，改存 apx-tc（12 小時過期）；
   store.teacherCode 讀的時候檢查有沒有過期，設成空字串＝登出。舊版存在 glassquiz.v1 的老師代碼與老師資料直接清掉（要重新輸入）。 */
const hadTC = Object.prototype.hasOwnProperty.call(store, "teacherCode"); delete store.teacherCode;
Object.defineProperty(store, "teacherCode", { get: () => TC_AUTH.get(), set: v => v ? TC_AUTH.set(v) : TC_AUTH.clear(), enumerable: false, configurable: false });
const T_DATA = ["imported", "remoteStudents", "tRoster", "reviews", "tBugs", "tAppeals", "remoteCount", "tWho"];
function tDataWipe() { T_DATA.forEach(k => { delete store[k]; }); store.remoteAt = 0; }
if (!TC_AUTH.get() && (hadTC || T_DATA.some(k => k in store))) { tDataWipe(); save(true); }   // 沒有登入（或過期）就不留老師資料
TC_AUTH.onClear(() => { tDataWipe(); save(true); });
/* 開著網站超過 12 小時：切回分頁或每 5 分鐘檢查一次，過期就回到要輸入代碼的畫面 */
function tcExpireCheck() { if (store.teacherCode || !(store.remoteAt || view === "teacher" || view === "grade")) return; if (view === "teacher" || view === "grade") { go("home"); toast("老師登入已超過 12 小時，請從後台重新登入"); } else render(); }
document.addEventListener("visibilitychange", () => { if (!document.hidden) tcExpireCheck(); });
setInterval(tcExpireCheck, 5 * 60 * 1000);

/* ================= 題庫索引 ================= */
const TYPE_LABEL = { listen: "聽力", cword: "補字母", speak: "口說", lgroup: "聽力題組", rewrite: "句子改寫／合併", essay: "段落寫作", mc: "單選題", dict: "字典題", group: "閱讀題組", spell: "文意字彙", trans: "翻譯", scramble: "句子重組", match: "配對", error: "挑錯改正", order: "排序", vocab: "單字練習", gap: "填充／簡答", msel: "多選題" };
const TYPE_ORDER = ["cword", "listen", "lgroup", "mc", "dict", "group", "spell", "trans", "scramble", "match", "error", "gap", "msel", "rewrite", "essay", "speak"];
const TRANS_CHECK = ["每個意思都有翻到，沒有漏掉", "時態、主詞動詞一致都對", "拼字正確", "句首大寫、句尾有標點"];
const essayCheck = q => q.check || (q.part === "trans" ? TRANS_CHECK : ESSAY_CHECK);   // 中譯英不用「寫 50 字」那份檢查表
const ESSAY_CHECK = ["寫了大約 50 個字以上", "每一個提示（圖或問題）都有寫到", "時態正確（過去的事用過去式）", "句首大寫、句尾有標點", "至少用了一個連接詞（and / but / so / because / when）"];
const isMC = q => q.type === "mc" || q.type === "dict" || q.type === "listen";
/* 題組依內容分類：補字母（Complete the Words）、聽力題組、一般閱讀題組 */
const unitType = it => it.type === "group" ? (it.kind === "ctest" ? "cword" : it.kind === "listening" ? "lgroup" : "group") : it.type;
const KIND_LABEL = { ctest: "Complete the Words", listening: "聽力題組", readaloud: "口說・朗讀句子與短文" };
const wcount = s => (String(s || "").match(/\S+/g) || []).filter(w => /[A-Za-z0-9]/.test(w)).length;   // 全站同一種算法（後端 Ai.gs 的 aiWords_ 也是）：用空白切開，有字母或數字就算 1 個字，和雅思、托福考試畫面一樣（2026-12-25）
/* 選項順序平衡：每份題庫的單選正解平均落在 A/B/C/D，其餘選項以題號為種子固定打散；
   解析裡的 (A)（B 錯）等字母會跟著換。舊紀錄（沒有 optv）仍用原始順序顯示。
   OPTV 3（2026-12-13）：照順序作答的整份卷子（fixed 模擬卷、學生專區 balance 卷）原本正解照 A→B→C→D 輪流，看得出規律；
   改成每 n 題一輪、輪內順序用種子打亂（還是平均）。其他題庫的排法不變。optv 2 的舊紀錄用 q.ov2 保留當時的順序。
   OPTV 4（2026-12-27）：其他題庫原本整份照 A→B→C→D 一路排，題組一定連號，猜到第一題就猜得到整組。改成用題號當種子隨機挑，
   題組不能照順序輪（optCyc）、同一個字母不能太多，整份仍平均；整份卷子只有剛好連號的地方才和別題對調。optv 3 的舊紀錄用 q.ov3。
   只看前面的題目決定，所以題目加在題庫最後不會動到舊題。解析的逐項說明用 expSort 排回 (A)(B)(C)(D)（正解可以先講）。新增題目後跑 node tools/check_answers.mjs。 */
const OPTV = 4;
function optCyc(s, n) { if (s.length < 3) return false; const d = s.slice(1).map((x, i) => (x - s[i] + n) % n); return d.every(x => x === 1) || d.every(x => x === n - 1); }
/* 克漏字問「哪一句」還是「哪一個」：四個選項都是完整的句子（大寫開頭、有句尾標點）才叫句，片語一律「哪一個」 */
const isSent = o => /^["“‘']?[A-Z0-9]/.test(o.trim()) && /[.!?…]["”’']?$/.test(o.trim());
const optAsk = q => q.opts.every(isSent) ? "哪一句" : "哪一個";
/* 解析：把逐項說明排成 (A)(B)(C)(D)，正解的說明留在原位。以「。；」分句，句子只換位置、不改字；
   「…，都不合」這種總結留在最後；一句講兩三個選項時在句內對調。看不出總結是講哪幾個的就不動（check_answers.mjs 會列出來，手動改） */
function expSort(s, ans) {
  if (!s) return s;
  const R = LETTERS[ans], LT = /[(（]([A-J])[)）]/g, CUE = /，?(?:都|皆|均|三者|兩者|三個|兩個|二者)/, wrong = t => [...t.matchAll(LT)].map(m => m[1]).filter(l => l !== R);
  const mask = t => { let q = 0; return [...t].map((c, i, a) => { if (/[(（]/.test(c) && /[A-J]/.test(a[i + 1] || "") && /[)）]/.test(a[i + 2] || "")) return c; if (/[（「“]/.test(c) || c === "(" ) { q++; return "_"; } if (/[）」”]/.test(c) || c === ")" && !(/[A-J]/.test(a[i - 1] || "") && /[(（]/.test(a[i - 2] || ""))) { q = Math.max(0, q - 1); return "_"; } return q ? "_" : c; }).join(""); };
  const asc = l => l.every((x, i) => !i || x >= l[i - 1]);
  s = s.replace(/[(（][A-J][)）](?:\s*[、和與及,]?\s*[(（][A-J][)）])+/g, m => { const o = m.match(/[(（][A-J][)）]/g).sort((a, b) => a[1] < b[1] ? -1 : 1); let k = 0; return m.replace(/[(（][A-J][)）]/g, () => o[k++]); });
  if (asc(wrong(s))) return s;
  const M = mask(s), cl = []; for (let i = 0, j = 0; i < M.length; i++) if (/[。；;\n]/.test(M[i]) || i === M.length - 1) { cl.push(s.slice(j, i + 1)); j = i + 1; }
  if ([...cl.join("")].length !== [...s].length) return s;
  const lead = c => { const m = /^\s*[(（]([A-J])[)）]/.exec(c); return m && m[1] !== R ? m[1] : ""; }, first = cl.findIndex(lead); if (first < 0) return s;
  const g = [], end = []; let rest = cl.slice(first);
  while (rest.length > 1 && !lead(rest[rest.length - 1]) && (!wrong(rest[rest.length - 1]).length)&& /^\s*(?:都|皆|均|以上|其他|其餘|因此|所以|故|句意|整句|全句|三|兩|這|前文|後文|上下文|依據|根據|因為)/.test(rest[rest.length - 1])) end.unshift(rest.pop());
  for (const c of rest) { if (lead(c)) g.push(c); else if (/^\s*(?:都|皆|均|以上|三|兩者)/.test(c) || wrong(c).length) return s; else g[g.length - 1] += c; }
  const sorted = asc(g.map(lead)) ; let tail = "";
  const parts = g.map((c, gi) => {
    const d = (/[。；;\n]$/.exec(c) || [""])[0]; let b = c.slice(0, c.length - d.length), mb = mask(b); const it = [...mb.matchAll(LT)], ls = it.map(m => m[1]);
    if (it.length > 1 && !ls.includes(R)) {
      if (!asc(ls)) {   // 一句講好幾個選項：句內對調
        const lastAt = it[it.length - 1].index, cue = CUE.exec(mb.slice(lastAt)), cm = mb.slice(lastAt).indexOf("，"), pre = cue ? mb.slice(lastAt + 3, lastAt + cue.index) : "";
        const cut = !cue ? (cm < 0 ? b.length : -1) : cue[0][0] === "，" ? lastAt + cue.index : pre.includes("，") ? lastAt + 3 + pre.lastIndexOf("，") : /[\u4e00-\u9fff]/.test(pre) ? -1 : lastAt + cue.index;
        if (cut < 0) return null;   // 分不出最後一項到哪裡為止
        const seg = it.map((m, k) => { const e = k < it.length - 1 ? it[k + 1].index : cut, raw = b.slice(m.index, e), sp = k < it.length - 1 ? /[、，,]?\s*(?:和|與|或|及|跟|而)?\s*$/.exec(raw)[0] : ""; return { l: m[1], t: raw.slice(0, raw.length - sp.length), sp }; });
        const so = seg.slice().sort((x, y) => x.l < y.l ? -1 : 1); b = b.slice(0, it[0].index) + so.map((x, k) => x.t + seg[k].sp).join("") + b.slice(cut);
      }
      return { l: ls.slice().sort()[0], b, d };
    }
    if (it.length > 1) return sorted ? { l: ls[0], b, d } : { l: lead(c), b, d };
    const cue = CUE.exec(mb);   // 只講一個選項卻有「都…」＝總結前面好幾個
    if (cue && !sorted && g.length > 1 && gi) { if (gi < g.length - 1 || !/^，/.test(cue[0])) return null; tail = b.slice(cue.index); b = b.slice(0, cue.index); }
    return { l: ls[0], b, d };
  });
  if (parts.some(x => !x) || new Set(parts.map(x => x.l)).size !== parts.length) return s;
  const so = parts.slice().sort((x, y) => x.l < y.l ? -1 : 1);
  return cl.slice(0, first).join("") + so.map((x, k) => x.b + (k === so.length - 1 ? tail : "") + parts[k].d).join("") + end.join("");
}
function seeded(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
BANKS.forEach(b => {
  let k = 0, round = []; const cnt = {};
  const seq = !!(b.fixed || b.balance), rr = seeded(b.id + ":rounds");
  const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const permOf = (q, n, target) => { const others = shuffle([...Array(n).keys()].filter(i => i !== q.ans), seeded(b.id + ":" + q.id)); others.splice(target, 0, q.ans); return others; };
  const apply = (o, perm) => {
    const newOf = {}; perm.forEach((x, ni) => newOf[x] = ni);
    const remap = s => s && s.replace(/([(（])([A-D])(?=[)）\s])/g, (m, p, l) => p + LETTERS[newOf[LETTERS.indexOf(l)]]);
    return { opts: perm.map(x => o.opts[x]), ans: newOf[o.ans], exp: expSort(remap(o.exp), newOf[o.ans]), hint: remap(o.hint) };
  };
  /* 一題或一個題組的正解位置：隨機挑，取整份最平均、又不連號的那一種 */
  const pick = (qs, cyc) => {
    const rnd = seeded(b.id + ":" + qs[0].id + ":v4"), ns = qs.map(q => q.opts.length); rnd(); let best = null, score = 1e9;
    for (let t = 0; t < 60; t++) {
      const v = ns.map(n => Math.floor(rnd() * n)), add = {}; let sc = 0;
      v.forEach((x, i) => { const n = ns[i]; (add[n] = add[n] || Array(n).fill(0))[x]++; });
      for (const n in add) { const c = add[n].map((x, i) => x + (cnt[n] ? cnt[n][i] : 0)), d = Math.max(...c) - Math.min(...c); sc += d > 1 ? (d - 1) * 10 : 0; const m = add[n].reduce((x, y) => x + y, 0); if (Math.max(...add[n]) > Math.max(2, Math.ceil(m / 2))) sc += 500; }
      if (cyc(v)) sc += 1000;
      if (sc < score) { score = sc; best = v; if (!sc) break; }
    }
    best.forEach((x, i) => { const n = ns[i]; (cnt[n] = cnt[n] || Array(n).fill(0))[x]++; }); return best;
  };
  const done = [];
  b.items.forEach(it => (it.type === "group" ? it.qs : [it]).forEach(q => {
    if (!isMC(q)) return;
    if (q.fixedOrder) { q.exp = expSort(q.exp, q.ans); return; }
    const n = q.opts.length, t2 = (k++) % n;
    let t3 = t2;
    if (seq) { if (!round.length || round.n !== n) { round = shuffle([...Array(n).keys()], rr); round.n = n; } t3 = round.shift(); }
    q.orig = { opts: q.opts, ans: q.ans, exp: q.exp, hint: q.hint };
    if (t3 !== t2) q.ov2 = apply(q.orig, permOf(q, n, t2));   // optv 2 舊紀錄用（不能叫 v2：聽力題的 v2 是「換一組聲音」，撞名會找不到 MP3）
    done.push({ q, n, t3, it });
  }));
  /* 照順序作答的整份卷子：連續 5 題以上照順序輪、或整個題組照順序輪，就和同一份裡別的題目對調位置（A～D 的題數不變） */
  if (seq && done.length) {
    const all = [], rnd = seeded(b.id + ":v4"); rnd(); done.forEach(x => x.t4 = x.t3);
    b.items.forEach(it => (it.type === "group" ? it.qs : [it]).filter(isMC).forEach(q => all.push(done.find(x => x.q === q) || { q, n: q.opts.length, t4: q.ans, it, fix: true })));
    const spans = () => { const out = [];
      for (let i = 0, j; i < all.length; i = Math.max(j - 1, i + 1)) { const n = all[i].n, d = j => j < all.length && all[j].n === n ? (all[j].t4 - all[j - 1].t4 + n) % n : -1; j = i + 1; const d0 = d(j); if (n < 3 || d0 !== 1 && d0 !== n - 1) continue; while (d(j) === d0) j++; if (j - i > 4) out.push(all.slice(i, j)); }
      for (let i = 0, j; i < all.length; i = j) { for (j = i + 1; j < all.length && all[j].it === all[i].it;) j++; const g = all.slice(i, j); if (all[i].it.type === "group" && (optCyc(g.map(x => x.t4), Math.max(...g.map(x => x.n))) || g.length > 2 && g.some(x => g.filter(y => y.t4 === x.t4).length > Math.max(2, Math.ceil(g.length / 2))))) out.push(g); }
      return out.map(g => g.filter(x => !x.fix)).filter(g => g.length); };
    for (let t = 0, bad = spans(); t < 400 && bad.length; t++) {
      const g = bad[0], x = g[Math.floor(rnd() * g.length)], pool = done.filter(y => y.n === x.n && y.t4 !== x.t4); if (!pool.length) break;
      const y = pool[Math.floor(rnd() * pool.length)], sw = () => { const z = x.t4; x.t4 = y.t4; y.t4 = z; };
      sw(); const now = spans(); if (now.length <= bad.length) bad = now; else sw();
    }
  }
  for (let i = 0, j; i < done.length; i = j) {
    for (j = i + 1; j < done.length && done[j].it === done[i].it;) j++;
    const u = done.slice(i, j), it = done[i].it, N = Math.max(...u.map(x => x.n)); let t4;
    const cyc = v => it.type === "group" && optCyc(it.qs.filter(isMC).map(q => { const k = u.findIndex(x => x.q === q); return k < 0 ? q.ans : v[k]; }), N);   // 同組裡不能換順序的題目也算進來
    t4 = seq ? u.map(x => x.t4) : pick(u.map(x => x.q), cyc);
    u.forEach(({ q, n, t3 }, k) => { if (b.bal4) q.ov2 = q.ov3 = q.orig; else if (t4[k] !== t3) q.ov3 = apply(q.orig, permOf(q, n, t3)); Object.assign(q, apply(q.orig, permOf(q, n, t4[k]))); });
  }
});
const QX = Object.create(null);   // "bank:qid" -> {q, bank, group}
BANKS.forEach(b => b.items.forEach(it => {
  if (it.type === "group") it.qs.forEach(q => { QX[b.id + ":" + q.id] = { q: Object.assign({ tag: it.tag }, q), bank: b, group: it, ftype: "group" }; });
  else QX[b.id + ":" + it.id] = { q: it, bank: b, group: null, ftype: it.type };
}));
const bankById = id => BANKS.find(b => b.id === id) || BANKS.find(b => (b.also || []).includes(id));   // also＝這份卷子以前用過的代號（學生專區 2026-12-18 換代號），舊紀錄才打得開
function tagName(bank, tag) { return (bank && bank.tags[tag]) || (tag === "vocab-drill" ? "單字練習" : tag); }

/* ================= 狀態 ================= */
let view = "home", viewArg = null;
let S = null;          // 進行中的 session（= store.session）
let wordMode = false, showHint = false;
let tick = null, animNext = true;

/* 新裝置的預設（2026-12-23 Allen，暫時）：學測隨機組卷、題型全選、20 題 */
function defaultSel() {
  const b = bankById("gsat") || BANKS.filter(x => !x.fixed).slice(-1)[0];
  return { banks: [b.id], tags: Object.keys(b.tags), types: TYPE_ORDER.slice(), count: 20, mode: "custom", gMock: 0 };
}
if (!store.sel) store.sel = defaultSel();
// 12/20～12/23 的新裝置被存成舊預設（雅思正式模擬卷）：沒選過卷（gMock 沒設定）也沒做過題的，換成新預設
if (store.sel.gMock === undefined && (store.sel.banks || []).join() === "ielts" && !(store.attempts || []).length && !(store.sessions || []).length) store.sel = defaultSel();
store.sel.banks = store.sel.banks.filter(id => bankById(id) && !bankById(id).hidden);
if (!store.sel.multi && store.sel.banks.length > 1) store.sel.banks = store.sel.banks.slice(-1);
if (!store.sel.banks.length) store.sel = Object.assign(store.sel, { banks: defaultSel().banks, tags: defaultSel().tags });
store.ui = store.ui || {};
{ const pb = store.sel.banks.length === 1 && bankById(store.sel.banks[0]); if (pb && pb.mockPapers && store.sel.mode === "exam" && store.sel.gMock === 0) store.sel.mode = "custom"; }
if (store.sel.gPart === "lr") store.sel.gPart = 0; if (store.sel.gPart === "w") store.sel.gPart = 1;
/* 考哪一部分、快速選擇：直接點就能複選，不再有「複選」鍵（2026-12-15 Allen） */
store.sel.gMulti = true; if (!Array.isArray(store.sel.gParts) || !store.sel.gParts.length) store.sel.gParts = [+store.sel.gPart || 0];
if (!store.sel.types.includes("listen") && !store.sel.listenAdded) { store.sel.types.unshift("listen"); store.sel.listenAdded = true; }

/* ================= 文字 → 可點單字 ================= */
function wrapWords(str, marked, uline) {
  return String(str).split(/([A-Za-z][A-Za-z'’-]*[A-Za-z]|[A-Za-z])/).map((seg, i) => {
    if (i % 2 === 0) return esc(seg);
    const r = lookup(seg); const n = normWord(seg);
    const u = uline && uline.includes(seg.toLowerCase()) ? " u" : "";
    const tap = r && !(r.entry && r.entry.zh === "人名");
    const key = r ? r.key : (IRREG[n] || n);
    const base = IRREG[n] || key;
    return `<span class="t${tap ? " w" : ""}${tap && marked && marked[key] ? " marked" : ""}${u}" data-k="${esc(key)}" data-b="${esc(base)}">${esc(seg)}</span>`;
  }).join("");
}
/* 片語：把同一組的字標成同一個 data-g */
let GID = 0;
function matchAt(parts, keys, i, used) {
  const rec = (pi, ti, acc) => {
    if (pi === parts.length) return acc;
    const p = parts[pi];
    if (p === "*") return ti < keys.length && !used.has(ti) ? rec(pi + 1, ti + 1, acc) : null;
    if (p[0] === "~") { const n = +p.slice(1); for (let s = 0; s <= n; s++) { const r = rec(pi + 1, ti + s, acc); if (r) return r; } return null; }
    if (ti >= keys.length || used.has(ti) || !p.split("/").includes(keys[ti])) return null;
    return rec(pi + 1, ti + 1, acc.concat(ti));
  };
  return rec(0, i, []);
}
function linkPhrases(root, marked) {
  root.querySelectorAll("[data-ctx]").forEach(box => {
    if (box.querySelector("[data-ctx]")) return;
    const toks = [...box.querySelectorAll(".t")]; if (toks.length < 2) return;
    const keys = toks.map(t => t.dataset.b); const used = new Set();
    for (let i = 0; i < toks.length; i++) {
      if (used.has(i)) continue;
      for (const ph of PHRASES) {
        const m = matchAt(ph.parts, keys, i, used);
        if (!m) continue;
        const g = "g" + (++GID);
        m.forEach(j => { used.add(j); const el = toks[j]; el.classList.add("w", "ph"); el.dataset.g = g; el.dataset.p = ph.k; if (marked && marked[ph.k]) el.classList.add("marked"); });
        break;
      }
    }
  });
}
function stemHTML(text, marked, fills, uline) {
  let n = 0;
  return String(text).split("___").map((part, i, arr) => {
    let h = wrapWords(part, marked, uline);
    if (i < arr.length - 1) {
      const f = fills && fills[n]; n++;
      h += f ? `<span class="blank filled">${esc(f)}</span>` : `<span class="blank"></span>`;
    }
    return h;
  }).join("");
}
function lineHTML(line, marked, fills, uline) {
  const m = /^([A-Z][A-Za-z. ]{0,14}):\s(.*)$/.exec(line);
  if (m) return `<span class="spkr">${esc(m[1])}:</span>${stemHTML(m[2], marked, fills, uline)}`;
  return stemHTML(line, marked, fills, uline);
}
function blankCount(stem) { return [].concat(stem).join("\n").split("___").length - 1; }

/* ================= 題目組卷 ================= */
function unitsFor(sel) {
  const units = [];
  sel.banks.forEach(bid => {
    const b = bankById(bid); if (!b) return;
    b.items.forEach(it => {
      if (!sel.types.includes(unitType(it)) && !b.fixed && !b.tagIsType) return;   // 英檢、托福：細項本身就是題型
      if (!sel.tags.includes(it.tag)) return;
      if (it.stage === "retired" && !b.fixed) return;   // 不再抽的題（例：會考／學測／統測 112～115 官方題只在正式卷，2026-12-16）；題目留著，舊紀錄才找得到
      if (it.type === "group") units.push({ type: unitType(it), bank: b.id, tag: it.tag, stage: it.stage, refs: it.qs.map(q => b.id + ":" + q.id) });
      else {   // 統測填充：同一句的兩格（u115-f1、f2）一起抽，不會只出一格、另一格空著（2026-12-15 統測測試）
        const last = units[units.length - 1];
        if (it.withPrev && last && last.bank === b.id) { last.refs.push(b.id + ":" + it.id); return; }   // 雅思 Part 2 追問：跟著前面的題卡一起抽（2026-12-20）
        const tn = it.gsat && it.part === "trans" && /^(.*\D)(\d+)$/.exec(it.id), tp = tn && tn[1] + +tn[2];   // 學測中譯英：同主題的兩句一起抽、照順序（t1＋t2、t3＋t4…，2026-12-23 學測區測試）
        if (tn && +tn[2] % 2 === 0 && last && last.bank === b.id && last.tp === tn[1] + (tn[2] - 1)) { last.refs.push(b.id + ":" + it.id); return; }
        const pre = it.type === "gap" && it.no && it.id.replace(/\d+$/, "");
        if (pre && last && last.type === "gap" && last.bank === b.id && last.pair === pre) { last.refs.push(b.id + ":" + it.id); return; }
        units.push({ type: it.type, bank: b.id, tag: it.tag, stage: it.stage, refs: [b.id + ":" + it.id], pair: pre || undefined, tp: tp || undefined });
      }
    });
  });
  return units;
}
/* 有正式模擬卷的題庫（英檢、托福）：選「正式模擬卷 N」＝模擬段考（整卷固定順序）；「隨機組卷」＝自訂練習 */
function paperBank(sel) { const b = sel.banks.length === 1 && bankById(sel.banks[0]); return b && b.mockPapers ? b : null; }
function geptMock(sel) {
  const b = paperBank(sel); if (!b || sel.mode !== "exam") return null;
  const n = sel.gMock ?? 1; if (!n) return null;
  const mb = bankById(b.mockPapers[n - 1]); if (!mb) return null;
  const pi = Math.min(+sel.gPart || 0, mb.exams.length - 1);
  // 複選：可以同時考好幾個部分（例如 Reading＋Listening），照考卷原本的順序接在一起
  const pk = (sel.gParts || []).filter(k => k < mb.exams.length).sort((a, b) => a - b), pis = pk.length ? pk : [pi];
  const exs = pis.map(k => mb.exams[k]), tags = [...new Set(exs.flatMap(e => e.tags))];
  const blind = (mb.blind || []).some(t => tags.includes(t));
  return { bank: mb, root: b, n, pi: pis[0], pis, part: blind ? "lr" : "w", name: exs.map(e => e.name).join("＋"), tags, blind, adaptive: mb.adaptive };
}
/* 模擬卷照題型順序（Reading→Listening→Writing→Speaking，每部分裡照 tag 順序）；同題型維持題庫裡的先後 */
function byTagOrder(units, b) { const order = Object.keys(b.tags); return units.map((u, k) => [u, k]).sort((x, y) => order.indexOf(x[0].tag) - order.indexOf(y[0].tag) || x[1] - y[1]).map(x => x[0]); }
function adaptivePlan(gm) { return typeof toeflAdaptivePlan === "function" ? toeflAdaptivePlan(gm) : null; }
function isFixedSel(sel) { return sel.banks.length > 0 && sel.banks.every(id => (bankById(id) || {}).fixed); }
/* 正式卷就是官方原題的題庫（統測、學測、會考）：模擬卷 tcte-115 的題目和隨機組卷 tcte 是同一題（id 相同），
   做過正式卷也算做過那一題、題數不重複算（2026-12-15 統測測試：做完五份卷，首頁和隨機組卷還說都沒做過）。 */
const CANON = new Map();
function canonRef(r) {
  const k = r.indexOf(":"); if (k < 0) return r; const bid = r.slice(0, k), qid = r.slice(k + 1);
  let m = CANON.get(bid);
  if (m === undefined) {
    const root = BANKS.find(x => (x.mockPapers || []).includes(bid) || (x.oldPapers || []).includes(bid)); m = null;   // oldPapers：從正式卷移到隨機組卷的那一年（2026-12-16）
    if (root) { const ids = new Set(); root.items.forEach(it => it.type === "group" ? it.qs.forEach(q => ids.add(q.id)) : ids.add(it.id)); m = { root: root.id, ids }; }
    CANON.set(bid, m);
  }
  return m && m.ids.has(qid) ? m.root + ":" + qid : r;
}
/* 做過的題目：從「這個名字」的作答紀錄和暫存即時計算。刪掉紀錄或暫存，那些題目就算沒做過 */
function seenRefs(who) {
  const set = new Set(), me = r => (r.who || "未署名") === (who || "未署名");
  // 只算真的作答過的題（2026-12-13：以前抽到但沒作答、只是存在暫存裡的題也算「做過」）
  const add = x => (x.qs || []).forEach((r, i) => { if (typeof r === "string" && x.ans && x.ans[i]) { set.add(r); set.add(canonRef(r)); } });
  store.attempts.filter(me).forEach(add);
  store.sessions.filter(me).forEach(add);
  return set;
}
/* 打亂後，沒做過的排前面（題組看裡面做過的比例）；做過的程度一樣時，最近抽到過的往後排：題組少的題型（綜合測驗、文意選填…）會輪流出，
   不會連續幾份卷都是同一篇。抽到過的記在這台裝置（store.drawn[名字]＝{ 大題第一題: 第幾次抽 }），沒作答也算（2026-12-23） */
function freshFirst(units, seen, drawn = {}) {
  const rate = u => u.refs.filter(r => seen.has(r)).length / u.refs.length;
  return shuffle(units).map((u, k) => [u, rate(u), drawn[u.refs[0]] || 0, k]).sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[3] - b[3]).map(x => x[0]);
}
const whoNow = () => ((document.getElementById("who") || {}).value || store.who || "").trim();
const drawnOf = who => { const d = store.drawn && store.drawn[who.toLowerCase()]; return d && typeof d === "object" ? d : {}; };
function markDrawn(refs, who) {
  const d = Object.assign({}, drawnOf(who)), n = Object.values(d).reduce((m, x) => Math.max(m, +x || 0), 0) + 1;
  refs.forEach(r => { if (typeof r === "string") d[r] = n; });
  const keep = Object.entries(d).sort((a, b) => b[1] - a[1]).slice(0, 800);
  (store.drawn = store.drawn || {})[who.toLowerCase()] = Object.fromEntries(keep);
}
/* 隨機組卷：首頁先抽好，畫面寫的題數就是實際開出來的題數；條件或作答紀錄變了才重抽 */
let DRAW = null;
function drawFor(sel) {
  const who = whoNow(), key = JSON.stringify([sel.banks, sel.tags, sel.types, countOf(sel), who, store.attempts.length, (store.attempts[0] || {}).id, store.sessions.map(x => [x.id, Object.keys(x.ans || {}).length]), Object.keys(drawnOf(who)).length]);
  if (!DRAW || DRAW.key !== key) DRAW = { key, refs: buildRefs(sel) };
  return DRAW.refs;
}
/* 選了段考範圍或部分單元時，標題寫出實際範圍，不寫「全冊」（2026-12-13 H4） */
function scopeTitle(b) {
  const sel = store.sel;
  if (!b || !sel || !sel.tags || b.tagIsType || b.mockPapers || b.fixed) return b ? b.title : "";
  const all = Object.keys(b.tags || {}), on = all.filter(t => sel.tags.includes(t));
  if (!on.length || on.length === all.length) return b.title;
  const base = b.title.replace(" 全冊", ""), ex = (b.exams || []).find(e => e.tags.length === on.length && e.tags.every(t => on.includes(t)));
  return ex ? `${base} ${ex.name}` : `${base}（${on.length} 個單元）`;
}
/* 翻譯題的答案是不是已抽到的單選題（填好空格）同一句 */
function sameAsMC(u, picked) {
  const key = x => String(x || "").toLowerCase().replace(/[^a-z ]+/g, " ").replace(/\s+/g, " ").trim();
  const X = QX[u.refs[0]]; if (!X) return false;
  const t = key((transRefs(X.q) || [])[0]); if (t.split(" ").length < 3) return false;
  return picked.some(p => p.type === "mc" && p.refs.some(r => { const Y = QX[r]; if (!Y || !Y.q.opts) return false;
    const fills = String(Y.q.opts[Y.q.ans]).split(/\s*;\s*/); let n = 0;
    const f = key([].concat(Y.q.stem).map(l => l.replace(/^[A-Z][A-Za-z. ]{0,14}:\s/, "")).join(" ").replace(/_{3,}/g, () => " " + (fills[n++] || fills[0]) + " "));
    const fw = new Set(f.split(" ")), tw = t.split(" ");   // 翻譯答案的字 80% 以上都在這題單選裡＝同一句
    return f.includes(t) || (tw.length >= 5 && tw.filter(w => fw.has(w)).length >= tw.length * .8); }));
}
/* 同一份英檢隨機卷不要出現相同的答案字（例如問答答 I'm full、詞彙題又答 full）或相同標題的題組（2026-12-13） */
const ANSW_STOP = new Set("the and that this with from they them their there what when where which have will would could should about your into some more very just only than then were been isn't it's i'm you're".split(" "));
const ansWords = u => u._aw || (u._aw = (() => { const w = new Set();
  u.refs.forEach(r => { const X = QX[r]; if (!X || !X.q.opts || X.q.ans == null) return;
    String(X.q.opts[X.q.ans]).toLowerCase().match(/[a-z']+/g)?.forEach(x => { if (x.length >= 4 && !ANSW_STOP.has(x)) w.add(x); }); });
  const g = QX[u.refs[0]] && QX[u.refs[0]].group; if (g && g.title) w.add("#" + g.title.toLowerCase());
  return w; })());
/* 其他考試（2026-12-27 T8）：只比填空、克漏字的短答案（三個字以內、不是 the／in 這類虛詞），同一份卷不要兩題都答同一個字 */
const ansShort = u => u._as || (u._as = (() => { const w = new Set();
  u.refs.forEach(r => { const q = QX[r] && QX[r].q; if (!q) return;
    const a = q.type === "gap" ? [].concat(q.ans)[0] : q.type === "mc" && q.opts && (q.blank || /_{3}|-{4}/.test([].concat(q.stem || "").join(" "))) ? q.opts[q.ans] : "";
    const t = String(a || "").toLowerCase().replace(/[.!?]$/, "").trim(); if (t.length >= 4 && t.split(/\s+/).length <= 3 && !ANSW_STOP.has(t)) w.add(t); });
  return w; })());
function ansClash(u, picked) {
  if (!/^gept/.test(u.bank || "")) { const w = ansShort(u); return !!w.size && picked.some(p => p !== u && !/^gept/.test(p.bank || "") && [...ansShort(p)].some(x => w.has(x))); }
  const w = ansWords(u); if (!w.size) return false;
  return picked.some(p => p !== u && /^gept/.test(p.bank || "") && [...ansWords(p)].some(x => w.has(x)));
}
/* 「1 題」只給作文練習（2026-12-23 Allen）：英文作文、段落寫作、Email、學術討論、雅思 Task 1／2；中譯英不算。
   勾選的範圍裡沒有作文時不能選 1 題；原本存著 1 題、後來換了測驗或題型的，一律當成 10 題。題數只從 countOf 讀，不要直接讀 sel.count */
function isEssayUnit(u) { const X = QX[u.refs[0]]; return !!X && X.q.type === "essay" && X.q.part !== "trans"; }
/* 作文和其他題型一起勾：一份卷裡每種作文最多一題，選「全部」也一樣；只勾作文時不限 */
function essayMixed(units) { return units.some(isEssayUnit) && !units.every(isEssayUnit); }
function countOf(sel) { return sel.count === 1 && !unitsFor(sel).some(isEssayUnit) ? 10 : sel.count; }
function countBlockHTML(sel) {
  const us = unitsFor(sel), can = us.some(isEssayUnit), n = countOf(sel), got = us.length ? drawFor(sel).length : 0, mixed = essayMixed(us), nE = us.filter(isEssayUnit).length;
  const note = n === 1 ? (mixed ? "選 1 題只會出作文，不會出其他題型" : "") : (got && n && got < n ? `勾選的題型這次湊得出 ${got} 題。` : "") + (mixed && nE > new Set(us.filter(isEssayUnit).map(u => u.bank + u.tag)).size && (!n || got < n) ? "作文類每種最多出 1 題，想一次練很多篇，請只勾作文。" : "");
  return `<div class="opt-block"><label>題數</label><div class="seg">${[1, 10, 20, 30, 0].map(c => `<button data-act="count" data-v="${c}" aria-pressed="${n === c}"${c === 1 && !can ? ` aria-disabled="true"` : ""}>${c === 1 ? "1 題" : c || "全部"}</button>`).join("")}</div>${note ? `<div class="muted" style="font-size:13.5px">${note}</div>` : ""}</div>`;
}
function buildRefs(sel, countOnly) {
  const seen = countOnly ? null : seenRefs(whoNow());
  const mix = countOnly ? (x => x) : (u => freshFirst(u, seen, drawnOf(whoNow())));
  let units = unitsFor(sel);
  const gm = geptMock(sel);
  if (gm) return byTagOrder(unitsFor({ banks: [gm.bank.id], tags: gm.tags, types: TYPE_ORDER }).filter(u => !u.stage || u.stage === "router"), gm.bank).flatMap(u => u.refs);   // 正式考卷：照正式考試的題型順序
  if (sel.mode === "exam") {
    // 有自訂配分（例如英檢）的題庫：照它的配分抽
    const mockBanks = sel.banks.map(bankById).filter(b => b && b.mock);
    const mockOut = [];
    mockBanks.forEach(b => b.mock.forEach(([tag, k]) => {
      if (!sel.tags.includes(tag)) return;
      const pool = mix(units.filter(u => u.bank === b.id && u.tag === tag)), got = [];
      for (const u of pool) { if (got.length >= k) break; if (!countOnly && ansClash(u, mockOut.concat(got))) continue; got.push(u); }
      for (const u of pool) { if (got.length >= k) break; if (!got.includes(u)) got.push(u); }   // 避開後不夠才補回
      mockOut.push(...got);
    }));
    const isMock = u => mockBanks.some(b => b.id === u.bank);
    units = units.filter(u => !isMock(u));
    const quota = { mc: 15, dict: 1, group: 3, spell: 10, trans: 4 };
    const out = []; let short = 0;   // 範圍裡不夠的題數（題組一組約算 4 題）
    TYPE_ORDER.forEach(t => { const q = quota[t]; if (!q) return;
      let pool = mix(units.filter(u => u.type === t));
      if (t === "trans") pool = pool.filter(u => !sameAsMC(u, out));   // 翻譯不要和已抽到的單選同一句（2026-12-13 H3）
      const got = pool.slice(0, q); out.push(...got); short += (q - got.length) * (t === "group" ? 4 : 1); });
    // 範圍小（例如國一只考兩課）時，用重組、配對、挑錯補上不夠的題數，而且至少到約 30 題（2026-12-13 H5）
    if (out.length) {
      let n = out.reduce((s, u) => s + u.refs.length, 0); const goal = Math.max(30, n + short);
      const extra = mix(units.filter(u => ["scramble", "match", "error"].includes(u.type)));
      for (const u of extra) { if (n >= goal) break; out.push(u); n += u.refs.length; }
      out.sort((x, y) => TYPE_ORDER.indexOf(x.type) - TYPE_ORDER.indexOf(y.type));
    }
    return mockOut.concat(out).flatMap(u => u.refs);
  }
  units = mix(units);
  let out = [];
  const count = countOf(sel);
  if (count === 1) out = units.filter(isEssayUnit).slice(0, 1);   // 1 題＝只出一題作文，沒做過的優先
  else if (count) out = ratioPick(units, count);   // 照正式考試的題型比例（2026-12-23）
  else { const e = {}; out = essayMixed(units) ? units.filter(u => !isEssayUnit(u) || !e[u.bank + u.tag] && (e[u.bank + u.tag] = 1)) : units; }   // 「全部」＝整個題庫，但作文類各出一題
  if (count && !out.length && units.length) out = [units.reduce((m, u) => u.refs.length < m.refs.length ? u : m)];   // 每個題組都比選的題數大：只放最小的一組
  const tagIdx = u => { const b = bankById(u.bank), ks = b && b.tagIsType ? Object.keys(b.tags) : []; return ks.indexOf(u.tag); };
  const okey = u => tagIdx(u) >= 0 ? BANKS.findIndex(b => b.id === u.bank) * 1000 + tagIdx(u) : 1e6 + TYPE_ORDER.indexOf(u.type);
  return out.slice().sort((a, b) => okey(a) - okey(b)).flatMap(u => u.refs);   // 一律照題型順序（2026-12-23 Allen 取消「完全隨機」）
}

/* 一份正式考卷各題型的題數（n）和大題組數（u）：有 b.mock 配分的照配分，其他照正式模擬卷第一份（托福＝第一階段＋upper）；
   沒有正式卷的題庫（國中翰林）回傳 null，改照題庫裡各單元的題數 */
const PAPER_MIX = new Map();
function paperMix(b) {
  if (PAPER_MIX.has(b.id)) return PAPER_MIX.get(b.id);
  const all = Object.keys(b.tags), us = x => unitsFor({ banks: [x.id], tags: Object.keys(x.tags), types: TYPE_ORDER }), mix = {};
  const m = b.mockPapers && bankById(b.mockPapers[0]);
  if (b.mock) { const pool = us(b);
    b.mock.forEach(([t, k]) => { const l = pool.filter(u => u.tag === t); if (l.length) mix[t] = { u: k, n: k * l.reduce((s, u) => s + u.refs.length, 0) / l.length }; }); }
  else if (m) us(m).forEach(u => { if (u.stage === "lower" || u.stage === "retired" || !all.includes(u.tag)) return; const x = mix[u.tag] = mix[u.tag] || { u: 0, n: 0 }; x.u++; x.n += u.refs.length; });
  const out = Object.keys(mix).length ? mix : null;
  PAPER_MIX.set(b.id, out); return out;
}
/* 照正式考試的比例抽題（2026-12-23 Allen；以前平均分給聽說讀寫，學測 20 題會出 5 篇作文）：
   每個題型的目標題數＝題數 × 正式卷的占比，題組不能拆，用機率決定要不要出，多份平均下來就是正式比例。
   寫作、口說裡正式卷只有一大題的題型（作文、中譯英、Email、看圖敘述…）最多一大題；其他題型湊不到題數時才放寬，但作文類只要有別的題型一起勾就一定最多一題。
   放寬順序：0 都遵守 → 1 題組可以占超過七成 → 2 不限一題。題數一律不超過選的數字 */
function ratioPick(units, count) {
  const T = {};
  units.forEach(u => { const k = u.bank + ":" + u.tag; (T[k] = T[k] || { bank: bankById(u.bank), tag: u.tag, list: [], size: 0 }).list.push(u); T[k].size += u.refs.length; });
  const ts = Object.values(T), share = {};
  ts.forEach(t => { const m = (paperMix(t.bank) || {})[t.tag];
    t.w = m ? m.n : paperMix(t.bank) ? 0 : t.size; const sk = skillOf(t.bank, t.tag) || "", q0 = QX[t.list[0].refs[0]];
    t.one = !!m && m.u === 1 && /^[ws]$/.test(sk); t.essay = isEssayUnit(t.list[0]);
    t.open = /^[ws]$/.test(sk) || !!q0 && /^(gap|msel)$/.test(q0.q.type) && !(q0.group && q0.group.ielts); share[t.bank.id] = (share[t.bank.id] || 0) + t.w; });
  ts.forEach(t => t.w = share[t.bank.id] ? t.w / share[t.bank.id] : 0);   // 複選好幾個題庫：各題庫平分
  const mixed = essayMixed(units), goalN = Math.min(count, ts.reduce((s, t) => s + (t.essay && mixed ? 1 : t.size), 0));
  let best = [], bestN = 0;
  for (let lv = 0; lv < 3; lv++) for (let k = 0; k < 60; k++) {
    if (lv === 2 && bestN >= goalN * .9) break;   // 只差一兩題就不用多出作文來湊
    const L = new Map(ts.map(t => [t, k < 30 ? t.list : shuffle(t.list)]));   // 沒做過的優先；題組大小湊不到剛好的題數時才換順序試
    const big = lv ? count : Math.max(1, count * .7), out = [], used = new Set(), got = new Map(ts.map(t => [t, 0])); let n = 0;
    const next = (t, max) => { if (got.get(t) && (t.essay && mixed || lv < 2 && t.one)) return null;
      const l = L.get(t).filter(u => !used.has(u) && u.refs.length <= Math.min(max, big)); return l.find(u => !ansClash(u, out)) || l[0] || null; };
    const take = (t, u) => { out.push(u); used.add(u); got.set(t, got.get(t) + u.refs.length); n += u.refs.length; };
    if (ts.length <= 3 && count > ts.length) ts.filter(t => t.one).forEach(t => { const u = next(t, count - n); if (u) take(t, u); });   // 特地只勾兩三種題型：作文這類至少出一題
    // 非選擇題（寫作、口說、混合題）先決定，再來是大題組（最後才輪到就放不下了），單題最後；每決定一種，剩下的題數再照比例分給還沒決定的題型。
    // 要不要出用「系統抽樣」：同一類的機率一路累加，滿 1 就出一組，所以學測 20 題每份都有非選擇題、不會有時全沒有有時一堆
    const len = new Map(ts.map(t => { const u = next(t, count); return [t, u ? u.refs.length : 0]; }));
    const todo = shuffle(ts.filter(t => len.get(t))).sort((a, b) => b.open - a.open || (len.get(b) > 1) - (len.get(a) > 1) || (a.open ? b.one - a.one : 0) || len.get(b) - len.get(a) || b.one - a.one), acc = { o: Math.random(), g: Math.random(), s: Math.random() };
    while (todo.length && n < count) {
      const W = todo.reduce((s, t) => s + t.w, 0), t = todo.shift(), goal = W ? (count - n) * t.w / W : 0;
      for (let u; got.get(t) < goal && (u = next(t, count - n));) { const need = goal - got.get(t);
        if (need < u.refs.length - 1e-9) { const c = t.open ? "o" : u.refs.length > 1 ? "g" : "s"; acc[c] += need / u.refs.length; if (acc[c] < 1) break; acc[c] -= 1; take(t, u); break; }
        take(t, u); }
    }
    while (n < count) {   // 還不夠（題庫裡的題目用完、題組放不下）：放得下的題型照比例補
      const c = ts.map(t => [t, next(t, count - n)]).filter(x => x[1]); if (!c.length) break;
      let r = Math.random() * c.reduce((s, [t]) => s + t.w + 1e-6, 0), i = 0;
      while (i < c.length - 1 && (r -= c[i][0].w + 1e-6) > 0) i++;
      take(...c[i]); }
    if (n > bestN) { best = out; bestN = n; }
    if (n === goalN) return out;
  }
  return best;
}
function newSession(refs, opts = {}) {
  S = {
    id: uid(), optv: OPTV, limit: opts.limit || 0, blind: !!opts.blind, mock: !!opts.mock, quick: opts.quick ? 1 : undefined, adaptive: opts.adaptive || null, who: opts.who || store.who || "未署名", kind: opts.kind || "exam", title: opts.title || "", banks: opts.banks || [], saved: Date.now(),
    qs: refs, idx: 0, ans: {}, work: {}, words: {}, combo: 0, maxCombo: 0, elapsed: 0, started: Date.now()
  };
  store.sessions.unshift(S);
  wordMode = false; showHint = false;
  save(true); go("quiz");
}
function getQ(i, sess = S) {
  const r = sess.qs[i];
  if (typeof r === "string") {
    const x = QX[r]; if (!x) return null;
    const y = Object.assign({ ref: r }, x);
    if (!sess.optv && x.q.orig) y.q = Object.assign({}, x.q, x.q.orig);
    else if (!sess.optv && x.q.ov3) y.q = Object.assign({}, x.q, x.q.ov3);   // 選項固定、後來才換過的題目（雅思）
    else if (sess.optv === 2 && (x.q.ov2 || x.q.ov3)) y.q = Object.assign({}, x.q, x.q.ov2 || x.q.ov3);   // 沒有 ov2＝當時和 optv 3 相同
    else if (sess.optv === 3 && x.q.ov3) y.q = Object.assign({}, x.q, x.q.ov3);
    return y;
  }
  if (!r || typeof r !== "object") return null;
  return { ref: r.id, q: r, bank: null, group: null, ftype: "vocab" };
}

/* ================= 判分 ================= */
const CONTR = [[/\bit's\b/g, "it is"], [/\bi'm\b/g, "i am"], [/\bi'll\b/g, "i will"], [/\bcan't\b/g, "cannot"], [/\bcan not\b/g, "cannot"],
[/\bdon't\b/g, "do not"], [/\bdoesn't\b/g, "does not"], [/\bdidn't\b/g, "did not"], [/\bisn't\b/g, "is not"], [/\baren't\b/g, "are not"],
[/\bwasn't\b/g, "was not"], [/\bhe's\b/g, "he is"], [/\bshe's\b/g, "she is"], [/\bthat's\b/g, "that is"], [/\bwhat's\b/g, "what is"],
[/\bthey're\b/g, "they are"], [/\bwe're\b/g, "we are"], [/\byou're\b/g, "you are"], [/\bwon't\b/g, "will not"], [/\bcouldn't\b/g, "could not"], [/\bwho's\b/g, "who is"], [/\bwhen's\b/g, "when is"], [/\bwe'll\b/g, "we will"], [/\byou'll\b/g, "you will"], [/\bhe'll\b/g, "he will"], [/\bshe'll\b/g, "she will"], [/\bthey'll\b/g, "they will"], [/\bit'll\b/g, "it will"], [/\bi'd\b/g, "i would"], [/\bhaven't\b/g, "have not"], [/\bhasn't\b/g, "has not"], [/\bweren't\b/g, "were not"], [/\bmustn't\b/g, "must not"], [/\bshouldn't\b/g, "should not"], [/\bwhere's\b/g, "where is"], [/\blet's\b/g, "let us"], [/\bthere's\b/g, "there is"], [/\bi've\b/g, "i have"], [/\byou've\b/g, "you have"], [/\bwe've\b/g, "we have"], [/\bthey've\b/g, "they have"], [/\b(he|she|it)'s (been|gone|had|seen|done|finished|lived|taught|eaten|made)\b/g, "$1 has $2"]];
CONTR.unshift(CONTR.pop()); // "he's been" 要先判成 has
function norm(s) {
  s = String(s || "").toLowerCase().replace(/[’‘`]/g, "'").replace(/[“”]/g, '"');
  CONTR.forEach(([re, r]) => s = s.replace(re, r));
  return s.replace(/[^a-z0-9'\s-]/g, " ").replace(/'/g, "").replace(/\s+/g, " ").trim();
}
function expand(p) {
  const m = /\{([^{}]*)\}/.exec(p);
  if (!m) return [p];
  return m[1].split("|").flatMap(alt => expand(p.slice(0, m.index) + alt + p.slice(m.index + m[0].length)));
}
function transRefs(q) { return q.ans.flatMap(expand).map(s => s.replace(/\s+/g, " ").trim()); }
function lcs(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const keepA = new Set(), keepB = new Set(); let i = 0, j = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { keepA.add(i); keepB.add(j); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  return { len: dp[0][0], keepA, keepB };
}
function bestRef(q, resp) {
  const u = norm(resp).split(" ").filter(Boolean);
  let best = null;
  transRefs(q).forEach(r => { const rw = norm(r).split(" "); const L = lcs(u, rw); const score = L.len * 2 / (u.length + rw.length || 1); if (!best || score > best.score) best = { r, rw, u, L, score }; });
  return best;
}
function diffHTML(q, resp) {
  const b = bestRef(q, resp); if (!b) return "";
  const mine = b.u.map((w, i) => b.L.keepA.has(i) ? esc(w) : `<span class="extra">${esc(w)}</span>`).join(" ");
  const ref = b.rw.map((w, j) => b.L.keepB.has(j) ? esc(w) : `<span class="miss">${esc(w)}</span>`).join(" ");
  return `<div class="diff"><div><span class="muted">你寫的：</span>${mine || "（空白）"}</div><div><span class="muted">對照：</span>${ref}</div></div>`;
}
function spellParts(ans, full) { if (full) return { first: "", last: "", mid: Math.max(8, ans.length + 2) }; const show = ans.length >= 4; return { first: ans[0], last: show ? ans[ans.length - 1] : "", mid: ans.length - 1 - (show ? 1 : 0) }; }   // full：不給提示字母（學生專區）
function spellBlank(q) { const p = spellParts(q.ans, q.full); return q.full ? "____" : Array(Math.max(1, p.mid)).fill("_").join(" "); }   // 缺幾個字母就幾條底線（以前一律 4 條）
function spellFull(q, typed) {
  const p = spellParts(q.ans, q.full); const t = String(typed || "").trimEnd(), l = t.trim().toLowerCase(), a = q.ans.toLowerCase();
  if (l === a || p.last && (l === a.slice(0, -1) || l === a.slice(1))) return t;   // 打了完整單字，或頭尾只少一邊：照學生打的顯示
  return p.first + t + p.last;
}
/* 大小寫：norm 會忽略大小寫，所以另外檢查。句首要大寫；I 和專有名詞要大寫（以標準答案為準）；其他字不能亂用大寫 */
function caseToks(s) {
  const out = []; const re = /[A-Za-z]+(?:'[A-Za-z]+)?/g; const t = String(s || "").replace(/[’‘`]/g, "'"); let m;
  while ((m = re.exec(t))) { const before = t.slice(0, m.index).replace(/[\s"“”'(]+$/, ""); out.push({ w: m[0], first: !before || /[.!?]$/.test(before) }); }
  return out;
}
function caseErr(resp, ref) {
  const forms = new Map(); caseToks(ref).forEach(x => { if (!x.first) { const k = x.w.toLowerCase(); (forms.get(k) || forms.set(k, new Set()).get(k)).add(x.w); } });
  for (const { w, first } of caseToks(resp)) {
    const k = w.toLowerCase(), f = forms.get(k);
    if (k === "i" || k.startsWith("i'")) { if (w[0] !== "I" || /[A-Z]/.test(w.slice(1))) return `「${w}」的 I 要大寫`; continue; }
    if (first) { if (!/^[A-Z]/.test(w)) return `句子開頭的「${w}」要大寫`; if (/[A-Z]/.test(w.slice(1)) && !(f && f.has(w))) return `「${w}」不用大寫`; continue; }
    if (/[A-Z]/.test(w)) { if (!(f && f.has(w))) return `「${w}」不用大寫`; }
    else if (f && !f.has(w)) return `「${w}」要大寫（${[...f][0]}）`;
  }
  return "";
}
/* 寫對了但大小寫錯：回傳說明（給回饋用） */
function caseNote(q, resp) { const n = norm(resp), rs = transRefs(q).filter(r => norm(r) === n); return rs.length && !rs.some(r => !caseErr(resp, r)) ? caseErr(resp, rs[0]) : ""; }
/* 英檢單句寫作：字和大小寫都對、只有句尾標點少了或用錯 → 官方「有小錯誤但不影響理解」＝1 分，不送 AI（2026-12-13 Allen 定案） */
function sentPunct(X, resp) {
  if (!X || !X.q || X.q.type !== "rewrite" || !X.bank || !/^gept/.test(X.bank.id) || typeof resp !== "string") return false;
  const n = norm(resp), end = s => (String(s).trim().replace(/["'”’)\s]+$/, "").slice(-1).match(/[.?!]/) || [""])[0];
  const rs = transRefs(X.q).filter(r => norm(r) === n && !caseErr(resp, r));
  return rs.length > 0 && !rs.some(r => !end(r) || end(r) === end(resp));
}
/* 國中翰林版：文意字彙、挑錯改正、翻譯不看大小寫（2026-12-13 網站檢查清單 H2；英檢、托福等照舊要對） */
const caseFree = bank => !!bank && /翰林/.test(bank.range || "");
/* 拼字、填空、補字母、挑錯的判分（2026-12-28 Allen）：大小寫要和答案一樣；前面、中間不能多空格（最後面的不算，手機選字會自動補）；
   有提示字母的只收「完整單字」或「題目沒印出來的那幾個字母」，頭尾只少一邊算錯。國中翰林版照舊不看大小寫（caseFree）。 */
const typedT = x => String(x == null ? "" : x).replace(/[’‘`]/g, "'").trimEnd();
/* 這一題可以打的寫法 */
function typedForms(q) {
  if (q.type === "spell") { const p = spellParts(q.ans, q.full); return [q.ans, ...(q.also || [])].flatMap(a => q.full ? [a] : [a, a.slice(1, p.last ? -1 : undefined)]).filter(Boolean).map(typedT); }
  if (q.type === "gap") return q.ans.flatMap(a => q.pre && a.startsWith(q.pre) ? [a, a.slice(q.pre.length)] : [a]).map(typedT);
  if (q.type === "cword") return [q.ans, ...(q.alt || [])].map(typedT);
  if (q.type === "error") return q.fix.map(typedT);
  return [];
}
const spellOK = (q, resp, free) => { const c = x => free ? x.toLowerCase() : x, t = c(typedT(resp)); return typedForms(q).some(f => c(f) === t); };
/* 拼字其實對，只是大小寫、空格或頭尾不合規則：告訴學生差在哪 */
function typedNote(X, resp) {
  const q = X.q, t = typedT(q.type === "error" ? (resp || {}).fix : resp), lo = t.toLowerCase(); if (!t || q.ielts || q.type === "error" && resp.tok !== q.wrong) return "";
  const F = typedForms(q); if (!F.length) return "";
  const sq = x => x.replace(/\s+/g, ""), sp = "前面和中間不能多空格";
  if (F.some(f => f.toLowerCase() === lo)) return "拼字對了，但大小寫要和答案一樣";
  if (F.some(f => sq(f) === sq(t))) return /\s/.test(F[0]) && !/^\s|\s\s/.test(t) ? "拼字對了，但空格的位置不對" : `拼字對了，但${sp}`;
  if (F.some(f => sq(f).toLowerCase() === sq(lo))) return `拼字對了，但大小寫要和答案一樣，${sp}`;
  if (q.type === "spell" && !q.full && spellParts(q.ans).last && [q.ans.slice(0, -1), q.ans.slice(1)].some(f => f.toLowerCase() === lo)) return "頭尾的提示字母只打了一邊：要打完整單字，或頭尾都不打、只打中間";
  return "";
}
/* 統測句子重組：官方要「在句尾加上適當標點符號」，所以字卡排完還要選句尾標點（2026-12-15 統測測試）。
   答案存成字卡號碼的陣列，最後一個元素是選的標點字串（舊紀錄沒有標點，照舊只看字卡）。 */
const scrPQ = q => !!(q && q.type === "scramble" && q.pts && !q.frame);
const scrEndP = q => q.endP || (String(q.full || q.ans).trim().match(/[.?!]$/) || ["."])[0];
const scrSeq = r => (Array.isArray(r) ? r : []).filter(x => typeof x === "number");
const scrMark = r => { const l = Array.isArray(r) && r[r.length - 1]; return typeof l === "string" ? l : ""; };
/* 挑錯改正：改別的字也能讓整句正確的寫法（2026-12-25 盲測），q.also = [[題目裡的字, 改成], …] */
const errAlso = (q, resp, free) => (q.also || []).some(([w, f]) => (q.sent.split(" ")[resp.tok] || "").replace(/[.,?!]/g, "") === w && (free ? typedT(resp.fix).toLowerCase() === f.toLowerCase() : typedT(resp.fix) === typedT(f)));
function grade(q, resp, bank) {
  const free = caseFree(bank);
  if (caseFree(bank) && typeof resp !== "undefined") {
    if (q.type === "trans") { const n = norm(resp); return transRefs(q).some(r => norm(r) === n); }
  }
  switch (q.type) {
    case "mc": case "dict": case "listen": return resp === q.ans;
    case "order": return JSON.stringify(resp) === JSON.stringify(q.ans);
    case "spell": return spellOK(q, resp, free);
    case "gap": return gapPts(q, resp) >= (q.pts || 2);
    case "msel": return mselPts(q, resp) >= (q.pts || 4);
    case "trans": case "rewrite": { const n = norm(resp); return transRefs(q).some(r => norm(r) === n && !caseErr(resp, r)); }
    case "essay": case "speak": return !!resp && (typeof resp.level === "number" ? resp.level >= passPts(q) : resp.rate === "ok");
    case "cword": return spellOK(q, resp, free);
    case "scramble": { const all = q.tiles.concat(q.extra || []); const s = norm(scrSeq(resp).map(i => all[i]).join(" "));
      if (scrPQ(q) && scrMark(resp) !== scrEndP(q)) return false;   // 統測：句尾標點也要對
      return [q.ans, ...(q.alt || [])].some(a => norm(a) === s); }
    case "match": return resp.every((r, i) => r === i);
    case "error": return errAlso(q, resp, free) || resp.tok === q.wrong && q.fix.some(f => { const a = typedT(f), b = typedT(resp.fix), al = a.toLowerCase(), bl = b.toLowerCase();
      return a === b || free && al === bl || (!/^\s|\s\s/.test(b) && !/'/.test(a) && !/'/.test(b) && norm(a) === norm(b) && (free || al !== bl && caseSame(a, b))); });   // 撇號要完全一樣（childrens ≠ children's）
  }
  return false;
}
function correctText(q) {
  switch (q.type) {
    case "mc": case "dict": case "listen": return /^\(?[A-L]\)?$/.test(String(q.opts[q.ans]).trim()) ? `(${LETTERS[q.ans]})` : `(${LETTERS[q.ans]}) ${q.opts[q.ans]}`;   // 圖片選項（選項文字只有字母）不要重複「(C) (C)」
    case "order": return q.ans.map(i => "abcdefgh"[i]).join(" → ");
    case "spell": return q.ans;
    case "gap": return q.ans.join("／");
    case "msel": return q.opts.some(o => o.length > 3) ? q.ans.map(k => `(${LETTERS[k]}) ${q.opts[k]}`).join("\n") : q.ans.map(k => `(${LETTERS[k]})`).join(" ");
    case "trans": case "rewrite": return q.ans.map(a => expand(a)[0]).filter((v, i, a) => a.indexOf(v) === i).slice(0, 2).join("／");
    case "essay": return q.part === "trans" ? "參考譯文：" + transParts(q).refs.join("／") : "參考範文：" + q.model;
    case "speak": return q.mode === "repeat" || q.mode === "g-repeat" || q.mode === "g-read" || q.mode === "i-read" ? q.text : "參考回答：" + (q.model || "");
    case "cword": return q.ans;
    case "scramble": return q.frame ? bsFill(q, q.tiles) : scrPQ(q) ? String(q.ans).replace(/[.?!]$/, "") + scrEndP(q) : q.ans;
    case "match": return q.left.map((l, i) => `${l} → ${q.right[i]}`).join("；");
    case "error": return `${q.sent.split(" ")[q.wrong].replace(/[.,?!]/g, "")} → ${q.fix[0]}`;
  }
  return "";
}
function respText(q, a) {
  if (!a) return "未作答";
  const r = a.resp;
  switch (q.type) {
    case "mc": case "dict": case "listen": return `(${LETTERS[r]}) ${q.opts[r]}`;
    case "order": return r.map(i => "abcdefgh"[i]).join(" → ");
    case "spell": return spellFull(q, r);
    case "gap": return r || "（空白）";
    case "msel": return (r || []).length ? r.slice().sort((x, y) => x - y).map(k => `(${LETTERS[k]})${q.opts[k] && q.opts.some(o => o.length > 3) ? " " + q.opts[k] : ""}`).join(q.opts.some(o => o.length > 3) ? "\n" : " ") : "（未選）";
    case "trans": case "rewrite": return r || "（空白）";
    case "essay": return `${r.text || "（空白）"}（${wcount(r.text)} 字・${a.unsent && !a.tmark ? (a.blindPend ? "還沒評分，0 分" : "沒有送出，0 分") : typeof r.level === "number" ? `${r.ai ? "AI 評分" : "自評"} ${r.level} / ${maxPts(q)} 分` : `自評${r.rate === "ok" ? "達到要求" : "還需加強"}`}）`;
    case "speak": if (r.ai) return r.ai.transcript ? `「${r.ai.transcript.slice(0, 160)}」` : "（沒有聽到英文）";
      if (typeof r.level !== "number") return r.rec ? "已錄音（待批改）" : "沒有錄到音";
      return typeof r.level === "number" ? `自評 ${r.level} / ${maxPts(q)} 分${a.resp.rec ? "（有錄音）" : ""}` : `自評${r.rate === "ok" ? "達到要求" : "還需加強"}`;
    case "cword": return r || "（空白）";
    case "scramble": { const all = q.tiles.concat(q.extra || []), sq = scrSeq(r); return q.frame ? bsFill(q, sq.map(i => all[i])) : (q.pre ? q.pre + " " : "") + sq.map(i => all[i]).join(" ") + (q.post ? " " + q.post : "") + (scrPQ(q) ? scrMark(r) || "（沒有選句尾標點）" : ""); }
    case "match": return q.left.map((l, i) => `${l} → ${q.right[r[i]] ?? "?"}`).join("；");
    case "error": return `${(q.sent.split(" ")[r.tok] || "").replace(/[.,?!]/g, "")} → ${r.fix || "?"}`;
  }
  return "";
}

/* ================= 音效 / 發音 ================= */
let AC = null;
/* 音訊工作階段設成 ambient：和其他 App 的音樂混音、不打斷（iOS 的靜音開關打開時網站會靜音）。
   以前是 playback＋每次點畫面就播一段無聲音效「解鎖」，開站點一下就會搶走音樂、出現「正在播放」。
   音效只在真的要響時才建立／喚醒 AudioContext，響完 1.5 秒就暫停，不會一直佔著音訊。 */
try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (e) { }
/* 開麥克風一律走 micOpen／micClose（2026-12-24）：Safari（iPhone、iPad、Mac）的音訊工作階段是 ambient 或 playback 時，
   getUserMedia 會直接失敗（InvalidStateError，連詢問權限都不會跳），學生已經按「允許」也沒用。所以錄音前改成 auto，
   麥克風全部關掉後才改回 ambient（還在錄就改回去會中斷錄音）。 */
function micSession(t) { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) { } }
async function micOpen() {
  micSession("auto");
  try { return await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }); }
  catch (e) { micSession("ambient"); throw e; }
}
function micClose(stream) { if (stream) stream.getTracks().forEach(t => t.stop()); micSession("ambient"); }
let acIdle = 0;
function acSleepSoon(ac, ms) {
  clearTimeout(acIdle);
  acIdle = setTimeout(() => { try { if (ac.state === "running") ac.suspend(); } catch (e) { } }, ms);
}
function audio() { if (!store.settings.sound) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); acSleepSoon(AC, 1500); return AC; } catch (e) { return null; } }
function tone(freq, t0, dur, type = "sine", vol = .16) {
  const ac = audio(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime + t0); g.gain.linearRampToValueAtTime(vol, ac.currentTime + t0 + .015);
  g.gain.exponentialRampToValueAtTime(.0008, ac.currentTime + t0 + dur);
  o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + t0); o.stop(ac.currentTime + t0 + dur + .05);
}
function sfxGood(c) { const base = 660 * Math.pow(2, Math.min(c - 1, 12) / 12); tone(base, 0, .18); tone(base * 1.26, .07, .22); if (c >= 3) tone(base * 1.5, .14, .3, "triangle", .1); if (c >= 5) tone(base * 2, .21, .4, "sine", .08); }
function sfxBad() { tone(196, 0, .28, "triangle", .14); tone(147, .08, .32, "sine", .1); }
function speak(w) {
  try { const u = new SpeechSynthesisUtterance(w); u.lang = "en-US"; u.rate = .88; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { toast("這個瀏覽器不支援發音"); }
}

/* ================= Combo 特效 ================= */
const fx = { cv: null, ctx: null, parts: [], raf: 0 };
function fxInit() { fx.cv = $("#fx"); fx.ctx = fx.cv.getContext("2d"); const rs = () => { const d = devicePixelRatio || 1; fx.cv.width = innerWidth * d; fx.cv.height = innerHeight * d; fx.ctx.setTransform(d, 0, 0, d, 0, 0); }; rs(); addEventListener("resize", rs); }
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const SPR = {};
function sprite(c) {
  if (SPR[c]) return SPR[c];
  const cv = document.createElement("canvas"); cv.width = cv.height = 48; const g = cv.getContext("2d");
  const gr = g.createRadialGradient(18, 17, 2, 24, 24, 23); gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(.45, c); gr.addColorStop(1, c + "00");
  g.fillStyle = gr; g.beginPath(); g.arc(24, 24, 23, 0, Math.PI * 2); g.fill();
  return SPR[c] = cv;
}
function burst(x, y, n, palette) {
  if (reduced()) return;
  if (fx.parts.length > 160) fx.parts.splice(0, fx.parts.length - 160);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 7;
    fx.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3, r: 3 + Math.random() * 6, life: 1, c: palette[i % palette.length], spin: Math.random() < .5 });
  }
  if (!fx.raf) fx.raf = requestAnimationFrame(fxLoop);
}
function fxLoop() {
  const c = fx.ctx; c.clearRect(0, 0, innerWidth, innerHeight);
  fx.parts = fx.parts.filter(p => p.life > 0);
  fx.parts.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += .22; p.vx *= .985; p.life -= .016;
    c.globalAlpha = Math.max(0, p.life);
    const rr = p.r * 2, ry = p.spin ? rr * (.55 + .45 * Math.abs(Math.cos(p.life * 6))) : rr;
    c.drawImage(sprite(p.c), p.x - rr / 2, p.y - ry / 2, rr, ry);
  });
  c.globalAlpha = 1;
  fx.raf = fx.parts.length ? requestAnimationFrame(fxLoop) : 0;
}
const COMBO_MSG = { 2: "Nice!", 3: "Great!", 4: "Excellent!", 5: "太強了！", 7: "勢不可擋！", 10: "英文之神！", 15: "完美節奏！", 20: "傳說級！" };
function comboFX(c, el) {
  const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const dark = document.documentElement.dataset.theme !== "light";
  const mono = dark ? ["#ffffff", "#c9ccd2", "#8d9199"] : ["#5d6169", "#9a9ea6", "#2a2c31"];
  const pal = c >= 5 ? mono.concat(dark ? ["#e0c38c", "#f3e2bd"] : ["#a07d45", "#c9a96e"]) : mono;
  burst(cx, cy, Math.min(14 + c * 3, 48), pal);
  if (c < 2) return;
  document.querySelectorAll(".combo-burst,.ring,.edge-glow").forEach(e => e.remove());
  const msg = COMBO_MSG[c] || (c > 20 && c % 5 === 0 ? "停不下來！" : "");
  const d = document.createElement("div"); d.className = "combo-burst show";
  d.innerHTML = `<div class="cb-card glass"><div class="cb-n">${c}</div><div><div class="cb-t">COMBO</div>${msg ? `<div class="cb-m">${msg}</div>` : ""}</div></div>`;
  document.body.appendChild(d); setTimeout(() => d.remove(), 1300);
  if (c >= 5 || c % 5 === 0) {
    const ring = document.createElement("div"); ring.className = "ring"; document.body.appendChild(ring); setTimeout(() => ring.remove(), 950);
    if (!reduced()) burst(innerWidth / 2, 96, Math.min(20 + c * 2, 56), pal);
  }
  if (c >= 7 && !reduced()) { const g = document.createElement("div"); g.className = "edge-glow"; document.body.appendChild(g); setTimeout(() => g.remove(), 1250); }
}

/* ================= 共用 UI ================= */
let lastRemoved = null;
function toast(msg, btn) { document.querySelectorAll(".toast").forEach(t => t.remove()); const t = document.createElement("div"); t.className = "toast glass" + (view === "quiz" ? " in-quiz" : ""); t.setAttribute("role", "status"); t.textContent = msg;
  if (btn) { const b = document.createElement("button"); b.className = "toast-btn"; b.dataset.act = btn.act; b.textContent = btn.label; t.appendChild(b); }
  document.body.appendChild(t); setTimeout(() => t.remove(), btn ? 6000 : Math.min(6000, Math.max(2500, 1200 + String(msg).length * 110))); }   // 字多就多留一下
function sheet(html) { closeSheet(); const s = document.createElement("div"); s.className = "scrim"; s.id = "scrim"; s.innerHTML = `<div class="sheet glass" role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(s); s.addEventListener("click", e => { if (e.target !== s) return; if (s.onDismiss) s.onDismiss(); else closeSheet(); }); }
/* 交卷後等 AI 批改的視窗：按 Esc、點旁邊都不關，要停下來按「先不交卷」（以前會默默關掉、也不再自動交卷，2026-12-25） */
function waitLock() { const s = $("#scrim"); if (s) s.onDismiss = () => { }; }
const waitOpen = () => !!(document.getElementById("aiw-wait") || document.getElementById("gsa-wait"));
function closeSheet() { const s = $("#scrim"); if (s) s.remove(); }
function quitNow() { closeSheet(); store.sessions = store.sessions.filter(x => x.id !== S.id); S = null; save(true); go("home"); toast("已離開，沒有存檔"); }
function closePop() { const p = $("#wpop"); if (p) p.remove(); }

/* ===== 瀏覽器上一頁／下一頁（2026-11-08）=====
   以前完全沒處理，按上一頁會直接離開網站。現在每次換畫面都寫進歷史：
   分頁之間互跳、解析回紀錄、作答中按上一頁會先問要不要存檔（不會直接離站）。
   popping = 正在處理 popstate，這時不要再往歷史裡塞東西。 */
let popping = false;
function pushView(v, arg) {
  if (popping) return;
  const st = { apex: 1, v, arg: arg ?? null };
  if (!history.state || !history.state.apex) history.replaceState(st, "");
  else if (history.state.v !== v || (history.state.arg ?? null) !== (arg ?? null)) history.pushState(st, "");
}
/* 開站時先把「首頁」寫進歷史，第一次切換才會是「新增」而不是「取代」（不然第一次按上一頁還是會離站） */
if (!history.state || !history.state.apex) history.replaceState({ apex: 1, v: "home", arg: null }, "");
addEventListener("popstate", e => {
  const st = e.state && e.state.apex ? e.state : { v: "home", arg: null };
  if (view === "quiz" && st.v !== "quiz") {   // 作答中：先問，暫時留在考卷上
    history.pushState({ apex: 1, v: "quiz", arg: null }, "");
    const b = document.querySelector('[data-act="exit"]'); if (b) b.click();
    return;
  }
  popping = true; try { go(st.v, st.arg); } finally { popping = false; }
});
function go(v, arg) {
  pushView(v, arg);
  view = v; viewArg = arg ?? null; closePop(); closeSheet(); animNext = true; stopReading();
  if (fx.ctx) { fx.parts = []; fx.ctx.clearRect(0, 0, innerWidth, innerHeight); }
  document.querySelectorAll(".combo-burst,.ring,.edge-glow").forEach(e => e.remove());
  clearInterval(tick); tick = null;
  render(); scrollTo(0, 0);
}
/* 首頁很長：開始作答鈕不在畫面上時，底部浮出一顆「開始作答」，按了捲到設定區（2026-12-14 建議 11） */
let startIO = null;
function startFloatSync() {
  if (startIO) { startIO.disconnect(); startIO = null; }
  const f = document.querySelector(".start-float"), bar = document.querySelector(".start-bar");
  if (!f || !bar || !("IntersectionObserver" in window)) return;
  startIO = new IntersectionObserver(es => { f.hidden = es[0].isIntersecting || es[0].boundingClientRect.top < 0; });
  startIO.observe(bar);
}
function render() {
  const app = $("#app");
  /* 2026-12-13：某一題畫面出錯（例如 AI 批改結果的格式不對）時，以前整頁停在舊畫面、上一題／下一題／繼續作答全部沒反應。
     現在出錯只影響那一頁：顯示錯誤卡，題號列照常能用，錯誤記進 bugErrs（回報問題會一起送出） */
  try {
    app.classList.toggle("is-home", view === "home");
    app.classList.toggle("is-quiz", view === "quiz");
    if (view !== "home") app.style.maxWidth = "";
    if (view === "home") {
      const html = homeHTML(), took = window.apxFirst && apxFirst.take(html);   // 第一次來的人：第一屏已經先畫好（first.js），只補下面的內容
      if (took) animNext = false; else app.innerHTML = html;
      startFloatSync(); if (!took && typeof homeHeroIn === "function") homeHeroIn(); if (typeof coverSync === "function") coverSync(); }
    else if (view === "quiz") { app.innerHTML = quizPost(quizHTML()); startTick(); subMark(); confirmSync(); }
    else if (view === "result") app.innerHTML = resultHTML(viewArg);
    else if (view === "hist") app.innerHTML = histHTML();
    else if (view === "vocab") app.innerHTML = vocabHTML();
    else if (view === "bugs") app.innerHTML = bugsHTML();
    else if (view === "teacher") app.innerHTML = teacherHTML();
    else if (view === "settings") app.innerHTML = settingsHTML();
    else if (view === "grade") app.innerHTML = gradeHTML(viewArg);
  } catch (e) {
    console.error(e);
    if (typeof bugErrs !== "undefined") { bugErrs.push({ t: Date.now(), m: ("render " + view + ": " + (e && e.message)).slice(0, 200), at: String((e && e.stack) || "").split("\n")[1] || "" }); if (bugErrs.length > 10) bugErrs.shift(); }
    app.innerHTML = `<section class="view"><div class="glass card empty"><b>這${view === "quiz" ? "一題" : "個畫面"}暫時無法顯示</b>${view === "quiz" ? "你的答案沒有遺失，可以用下方按鈕換到其他題，或按「存檔」稍後再回來。" : "請重新整理再試一次。"}遇到這個畫面可以到「回報問題」告訴我們，系統會自動附上錯誤資訊。</div></section>`;
    if (view === "quiz") startTick();
  }
  if (view === "quiz" && S) linkPhrases(app, S.words); else linkPhrases(app, null);
  const vw = app.querySelector(".view");
  if (vw && animNext) { vw.classList.add("enter"); [...vw.children].forEach((c, k) => c.style.setProperty("--i", Math.min(k, 10))); }
  animNext = false;
  $("#tabbar").hidden = view === "quiz";
  $("#qbar").hidden = view !== "quiz";
  if (view === "quiz") { try { $("#qbar").innerHTML = qbarHTML(); } catch (e) { console.error(e); } }
  qbarPos();
  if (view === "quiz") essayFit();
  document.querySelectorAll("#tabbar button").forEach(b => b.setAttribute("aria-current", b.dataset.v === (view === "result" ? resultBack : view === "grade" || view === "teacher" ? "settings" : view) ? "page" : "false"));
  moveTabIndicator();
}
/* 底部選單：玻璃膠囊跟著目前的分頁滑動 */
function moveTabIndicator() {
  const bar = $("#tabbar"); if (!bar || bar.hidden) return;
  let ind = bar.querySelector(".tab-ind"); if (!ind) { ind = document.createElement("span"); ind.className = "tab-ind"; bar.prepend(ind); }
  const cur = bar.querySelector('button[aria-current="page"]'); if (!cur) { ind.style.opacity = 0; return; }
  const b = bar.getBoundingClientRect(), c = cur.getBoundingClientRect();
  ind.style.opacity = 1; ind.style.width = c.width + "px"; ind.style.transform = `translateX(${c.left - b.left - 6}px)`;
}
addEventListener("resize", () => moveTabIndicator());
/* 折疊群組：點一下展開／收合（有高度動畫） */
document.addEventListener("click", e => {
  const sm = e.target.closest(".bank-group > summary"); if (!sm) return;
  e.preventDefault();
  const g = sm.parentElement, body = g.querySelector(".bank-group-body"), opening = !g.open;
  const done = () => { store.ui[`open:${g.dataset.group}`] = g.open; save(); };
  if (reduced() || !body.animate) { g.open = opening; done(); return; }
  if (opening) {
    g.open = true; const h = body.scrollHeight;
    body.animate([{ height: "0px", opacity: 0, transform: "translateY(-6px)" }, { height: h + "px", opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.9,.25,1)" });
    done();
  } else {
    const h = body.scrollHeight;
    const an = body.animate([{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 300, easing: "cubic-bezier(.4,0,.2,1)" });
    g.classList.add("closing"); an.onfinish = () => { g.open = false; g.classList.remove("closing"); done(); };
  }
});

/* ================= 首頁 ================= */
function countBy(sel, t) { return unitsFor(Object.assign({}, sel, { types: [t] })).reduce((n, u) => n + u.refs.length, 0); }
/* 學生專區（bankstudent.js）：作答人是學生專區的人時（zoneName 回傳名字雜湊），首頁多一列老師準備的考卷 */
function zoneHTML() {
  const zn = typeof zoneName === "function" && zoneName(store.who); if (!zn) return "";
  const papers = STUDENT_ZONE[zn].map(bankById).filter(Boolean);
  const me = String(store.who || "").trim().toLowerCase();
  const mine = id => store.attempts.filter(a => (a.who || "").trim().toLowerCase() === me && (a.banks || []).some(x => x === id || (bankById(x) || {}).id === id));   // 舊紀錄存的是舊代號，用 bankById 換算回來
  return `<div class="section-h"><h2>學生專區・${esc(store.who)}</h2><span class="muted" style="font-size:13px">老師為你準備的題目</span></div>
  <div class="glass card resume-list zone-list">${papers.length ? papers.map(b => {
    const n = b.items.reduce((t, it) => t + (it.type === "group" ? it.qs.length : 1), 0), done = mine(b.id), last = done[0];
    return `<div class="resume"><div style="min-width:0"><div style="font-weight:700;font-size:16px">${esc(b.title)}</div>
      <div class="muted tnum" style="font-size:13.5px;margin-top:4px">${esc(b.range)}・共 ${n} 題・限時 ${b.minutes} 分鐘・整回做完才公布分數和對錯</div>
      ${last ? `<div class="muted tnum" style="font-size:13.5px;margin-top:2px">已做 ${done.length} 次・上次 ${num(last.score)} / ${num(last.total)} 分（${fmtDate(last.date)}）</div>` : ""}</div>
      <div class="row">${last ? `<button class="btn ghost" data-act="open-att" data-id="${esc(last.id)}">看結果</button>` : ""}<button class="btn primary" data-act="zone-start" data-id="${esc(b.id)}">${I.play}${last ? "再做一次" : "開始作答"}</button></div></div>`;
  }).join("") : `<div class="muted" style="padding:6px 2px">老師還沒有放題目，敬請期待！</div>`}</div>`;
}
function homeHTML() {
  const sel = store.sel;
  const sess = store.sessions;
  const avail = unitsFor(sel).reduce((n, u) => n + u.refs.length, 0);
  const gm0 = geptMock(sel);   // 適應性模擬卷：第二階段的題數也算進去
  const examN = sel.mode === "exam" ? buildRefsCount(sel) + (gm0 && gm0.adaptive ? (adaptivePlan(gm0) || []).reduce((t, p) => t + Math.max(p.lower.length, p.upper.length), 0) : 0) : avail ? drawFor(sel).length : 0;
  const last = store.attempts[0];
  let h = `<section class="view">${typeof homeHeroHTML === "function" ? homeHeroHTML() + homeSkillsCardHTML() : ""}`;   // 首頁第一屏（home.js，2026-12-14 改版）
  h += zoneHTML();
  if (sess.length) {
    h += `<div class="section-h"><h2>已存檔，可繼續</h2><span class="muted" style="font-size:13px">${sess.length} 份</span></div><div class="glass card resume-list">`;
    sess.slice().sort((a, b) => (b.saved || 0) - (a.saved || 0)).forEach(ses => {
      
      h += `<div class="resume"><div style="min-width:0"><div class="row" style="gap:8px"><span class="tag who-tag">${esc(ses.who || "未署名")}</span><span style="font-weight:700;font-size:16px">${esc(ses.title)}</span></div>
      <div class="muted tnum" style="font-size:13.5px;margin-top:4px"><span data-ses="${esc(ses.id)}">${sesNote(ses)}</span>・用時 ${fmtTime(ses.elapsed)}・存於 ${fmtDate(ses.saved || ses.started)}</div></div>
      <div class="row"><button class="btn ghost" data-act="discard" data-id="${esc(ses.id)}">刪除</button><button class="btn primary" data-act="resume" data-id="${esc(ses.id)}">${I.play}繼續作答</button></div></div>`;
    });
    h += `</div>`;
  }
  const shown = BANKS.filter(b => !b.hidden).sort((x, y) => (x.grade || 0) - (y.grade || 0));
  const gm = geptMock(sel);
  /* 2026-12-14：考試範圍改成橫向油畫封面（covers.js）；沒載入 covers.js 時用舊的清單 */
  if (typeof coverStageHTML === "function") {
    if (typeof ppRowHTML === "function") h += ppRowHTML();
    if (typeof howtoRowHTML === "function") h += howtoRowHTML();   // 加到主畫面教學（howto.js）
    if (typeof socialRowHTML === "function") h += socialRowHTML();   // 追蹤社群（social.js）
  const opts = `<div class="glass card" style="display:flex;flex-direction:column;gap:18px">
    <div class="opt-block">${paperBank(sel) ? `<label>${gm ? "正式模擬卷" : "隨機組卷"}</label>` : `<label>模式</label><div class="seg">
      <button data-act="mode" data-v="exam" aria-pressed="${sel.mode === "exam"}">模擬段考</button>
      <button data-act="mode" data-v="custom" aria-pressed="${sel.mode === "custom"}">自訂練習</button></div>`}
      <div class="muted" style="font-size:13.5px">${gm ? `${esc(gm.bank.title)}・${esc(gm.name)}：${gm.pis.map(k => esc((gm.bank.partNotes || [])[k] || "")).join(" ")}${gm.blind ? `作答時不顯示對錯、沒有提示，${gm.tags.some(t => skillOf(gm.bank, t) === "l") ? (/^cap/.test(gm.bank.id) ? "聽力每題只能按一次播放（音檔裡每題念兩次），" : /^gept/.test(gm.bank.id) ? "聽力自動連播、每題只播一遍，播完有作答倒數，時間到自動下一題，" : "聽力每題只播一遍，") : ""}交卷後才看成績和解析。` : ""}`
      : sel.mode === "exam" ? (sel.banks.some(id => (bankById(id) || {}).mock) ? "依英檢各部分的題數，從練習題隨機抽題組卷" : "照段考配分抽題：單選 15・字典題 1・題組 3 組・文意字彙 10・翻譯 4；範圍小、某種題目不夠時，用重組、配對、挑錯補上（至少約 30 題）") + "。作答時不顯示對錯、沒有提示，交卷後才看成績和解析" : sel.banks.length && sel.banks.every(id => (bankById(id) || {}).tagIsType) ? "依勾選的題型，照正式考試的題型比例和順序抽題" : "依下方題型與題數隨機抽題"}</div></div>
    ${gm || (sel.banks.length && sel.banks.every(id => (bankById(id) || {}).tagIsType)) ? "" : foldHTML("types", "題型", TYPE_ORDER.filter(t => countBy(sel, t)).filter(t => sel.types.includes(t)).length, TYPE_ORDER.filter(t => countBy(sel, t)).length, `<div class="chips">${TYPE_ORDER.map(t => {
      const c = countBy(sel, t); const dis = false; if (!c) return "";
      return `<button class="chip" data-act="type" data-t="${t}" aria-pressed="${sel.types.includes(t) && !dis}" ${dis ? "disabled style=\"opacity:.4\"" : ""}>${TYPE_LABEL[t]}<span class="n">${c}</span></button>`;
    }).join("")}</div>`)}
    ${sel.mode === "custom" ? countBlockHTML(sel) : ""}
    <div class="start-bar"><div class="muted tnum">這次共 <b style="color:var(--ink);font-size:18px">${examN}</b> 題${store.who && !gm ? (() => { const seen = seenRefs(store.who), all = unitsFor(sel).filter(u => sel.mode !== "custom" || countOf(sel) !== 1 || isEssayUnit(u)).flatMap(u => u.refs), left = all.filter(r => !seen.has(r)).length; return `<div style="font-size:12.5px">${esc(store.who)} 在這個範圍還有 ${left} / ${all.length} 題沒做過，會優先出</div>`; })() : ""}</div>
    <button class="btn primary big" data-act="start" ${examN ? "" : "disabled"}>${I.play}開始作答</button></div>
  </div>${examN ? `<button class="btn primary start-float" data-act="start-jump" hidden>${I.play}開始作答・${examN} 題</button>` : ""}`;
    h += coverStageHTML({ shown, sel, gm, opts, bankCard: b => bankCardHTML(b, sel, gm) });
  } else {
  h += `<div class="section-h"><h2>考試範圍</h2><div class="row" style="gap:10px;flex-wrap:nowrap"><span class="muted" style="font-size:13px">${shown.length} 個題庫</span>
    <button class="chip" data-act="multi" aria-pressed="${!!sel.multi}">${sel.multi ? I.check : ""}複選</button></div></div>
    <div class="muted" style="font-size:13px;margin-top:-8px">${sel.multi ? "複選中：可以同時勾選多個範圍一起練習" : "一次選一個範圍；要合併多個範圍一起練習，請先按右邊的「複選」"}</div>`;
  if (typeof ppRowHTML === "function") h += ppRowHTML();   // 3 分鐘英文程度快測（ppdemo.js，免登錄體驗）
  if (typeof howtoRowHTML === "function") h += howtoRowHTML();
  if (typeof socialRowHTML === "function") h += socialRowHTML();
  const pubOf = b => b.publisher || (/翰林/.test(b.range || "") ? "翰林版" : "");
  const groups = [["國一～國三（翰林版）", shown.filter(b => pubOf(b) === "翰林版")], ["", shown.filter(b => pubOf(b) !== "翰林版")]];
  groups.forEach(([name, list]) => {
    if (!list.length) return;
    if (!name) { list.forEach(b => h += bankCardHTML(b, sel, gm)); return; }
    const picked = list.filter(b => sel.banks.includes(b.id));
    h += `<details class="bank-group" data-group="${esc(name)}" ${store.ui[`open:${name}`] ? "open" : ""}><summary class="glass card"><span style="min-width:0;flex:1"><span class="bank-title" style="display:block">${esc(name)}</span>
      <span class="muted" style="font-size:14px">${list.map(b => esc(b.title.replace(" 全冊", ""))).join("・")}${picked.length ? `<br>已選：<b style="color:var(--ink)">${picked.map(b => esc(scopeTitle(b))).join("、")}</b>` : ""}</span></span><span class="fold-btn" aria-hidden="true"><span class="fold-hint">${store.ui[`open:${name}`] ? "收合" : "展開"}</span><span class="fold-ic">${I.chevR}</span></span></summary>
      <div class="bank-group-body">${list.map(b => bankCardHTML(b, sel, gm)).join("")}</div></details>`;
  });
  h += `<div class="glass card" style="display:flex;flex-direction:column;gap:18px">
    <div class="opt-block">${paperBank(sel) ? `<label>${gm ? "正式模擬卷" : "隨機組卷"}</label>` : `<label>模式</label><div class="seg">
      <button data-act="mode" data-v="exam" aria-pressed="${sel.mode === "exam"}">模擬段考</button>
      <button data-act="mode" data-v="custom" aria-pressed="${sel.mode === "custom"}">自訂練習</button></div>`}
      <div class="muted" style="font-size:13.5px">${gm ? `${esc(gm.bank.title)}・${esc(gm.name)}：${gm.pis.map(k => esc((gm.bank.partNotes || [])[k] || "")).join(" ")}${gm.blind ? `作答時不顯示對錯、沒有提示，${gm.tags.some(t => skillOf(gm.bank, t) === "l") ? (/^cap/.test(gm.bank.id) ? "聽力每題只能按一次播放（音檔裡每題念兩次），" : /^gept/.test(gm.bank.id) ? "聽力自動連播、每題只播一遍，播完有作答倒數，時間到自動下一題，" : "聽力每題只播一遍，") : ""}交卷後才看成績和解析。` : ""}`
      : sel.mode === "exam" ? (sel.banks.some(id => (bankById(id) || {}).mock) ? "依英檢各部分的題數，從練習題隨機抽題組卷" : "照段考配分抽題：單選 15・字典題 1・題組 3 組・文意字彙 10・翻譯 4；範圍小、某種題目不夠時，用重組、配對、挑錯補上（至少約 30 題）") + "。作答時不顯示對錯、沒有提示，交卷後才看成績和解析" : sel.banks.length && sel.banks.every(id => (bankById(id) || {}).tagIsType) ? "依勾選的題型，照正式考試的題型比例和順序抽題" : "依下方題型與題數隨機抽題"}</div></div>
    ${gm || (sel.banks.length && sel.banks.every(id => (bankById(id) || {}).tagIsType)) ? "" : `<div class="opt-block"><label>題型</label><div class="chips">${TYPE_ORDER.map(t => {
      const c = countBy(sel, t); const dis = false; if (!c) return "";
      return `<button class="chip" data-act="type" data-t="${t}" aria-pressed="${sel.types.includes(t) && !dis}" ${dis ? "disabled style=\"opacity:.4\"" : ""}>${TYPE_LABEL[t]}<span class="n">${c}</span></button>`;
    }).join("")}</div></div>`}
    ${sel.mode === "custom" ? countBlockHTML(sel) : ""}
    <div class="start-bar"><div class="muted tnum">這次共 <b style="color:var(--ink);font-size:18px">${examN}</b> 題${store.who && !gm ? (() => { const seen = seenRefs(store.who), all = unitsFor(sel).filter(u => sel.mode !== "custom" || countOf(sel) !== 1 || isEssayUnit(u)).flatMap(u => u.refs), left = all.filter(r => !seen.has(r)).length; return `<div style="font-size:12.5px">${esc(store.who)} 在這個範圍還有 ${left} / ${all.length} 題沒做過，會優先出</div>`; })() : ""}</div>
    <button class="btn primary big" data-act="start" ${examN ? "" : "disabled"}>${I.play}開始作答</button></div>
  </div>${examN ? `<button class="btn primary start-float" data-act="start-jump" hidden>${I.play}開始作答・${examN} 題</button>` : ""}`;
  }
  if (last) {
    h += `<div class="section-h"><h2>最近一次</h2><button class="btn ghost" data-act="tab" data-v="hist">全部紀錄</button></div>${histItem(last)}`;
  }
  return h + `</section>`;
}
function bankCardHTML(b, sel, gm) {
  const on = sel.banks.includes(b.id);
  const n = b.items.reduce((s, it) => s + (it.stage === "retired" ? 0 : it.type === "group" ? it.qs.length : 1), 0);   // 只算抽得到的（112～115 官方題在正式卷），和紀錄頁一致
  const papers = on && b.mockPapers && sel.banks.length === 1;   // 隨機組卷時也要顯示，才能切回正式模擬卷
  const chips = () => foldHTML("tag-" + b.id, b.tagIsType ? "題型（可複選）" : "細項", Object.keys(b.tags).filter(k => sel.tags.includes(k)).length, Object.keys(b.tags).length, `<div class="chips">${Object.entries(b.tags).map(([k, v]) => {
      const c = b.items.filter(it => it.tag === k && it.stage !== "retired").reduce((s, it) => s + (it.type === "group" ? it.qs.length : 1), 0);
      return `<button class="chip" data-act="tag" data-k="${k}" aria-pressed="${sel.tags.includes(k)}">${esc(v)}<span class="n">${c}</span></button>`;
    }).join("")}</div>`);
  return `<div class="glass card bank">
      <div class="bank-head"><button class="row" data-act="bank" data-id="${b.id}" style="text-align:left;flex:1;min-width:0;gap:14px;flex-wrap:nowrap" aria-pressed="${on}">
        <span class="check ${on ? "on" : ""}">${on ? I.check : ""}</span>
        <span style="min-width:0"><span class="bank-title" style="display:block">${esc(b.title)}</span><span class="muted" style="font-size:14px">${esc(b.range)}・${n} 題</span></span></button>
</div>
      ${b.note ? `<details class="bnote"><summary>題庫說明</summary><div class="muted" style="font-size:13.5px">${esc(b.note)}</div></details>` : ""}
      ${papers ? `<div class="opt-block"><label>選擇考卷</label>
      <button class="rand-pick" data-act="gmock" data-v="0" aria-pressed="${!gm}"><span class="rp-t"><b>隨機組卷</b><span class="rp-tag">建議先做</span></span><span class="rp-d">題型、題數都能自己選</span><span class="check ${gm ? "" : "on"}">${gm ? "" : I.check}</span></button>
      <label class="rp-or">或做整份正式模擬卷</label>
      <div class="seg">${b.mockPapers.map((id, i) => `<button data-act="gmock" data-v="${i + 1}" aria-pressed="${!!gm && gm.n === i + 1}">${esc((b.mockNames || [])[i] || "正式模擬卷 " + (i + 1))}</button>`).join("")}</div>
      ${gm ? `<div class="muted" style="font-size:13px">正式模擬卷＝照官方題型、題數、時間出的完整考卷</div>` : ""}</div>
      ${gm ? `<div class="opt-block"><div class="row" style="justify-content:space-between;gap:10px"><label>考哪一部分</label></div><div class="seg">${gm.bank.exams.map((ex, i) => `<button data-act="gpart" data-v="${i}" aria-pressed="${gm.pis.includes(i)}">${esc(ex.name)}</button>`).join("")}</div>
      <div class="muted" style="font-size:13px">可以點好幾個部分一起考，會照正式考試的順序接在一起；再點一次取消（至少留一個）</div></div>
      ${b.officialLinks ? `<div class="muted" style="font-size:13px">想做官方真題：${b.officialLinks.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener" style="color:var(--ink);text-decoration:underline">${esc(t)}</a>`).join("、")}</div>` : ""}` : chips()}`
      : `${on && b.exams ? `<div class="opt-block"><div class="row" style="justify-content:space-between;gap:10px"><label>${b.tagIsType ? "快速選擇" : "段考範圍快選"}</label></div><div class="seg">${b.exams.map((ex, i) => `<button data-act="exam-pick" data-id="${b.id}" data-i="${i}" aria-pressed="${b.tagIsType && sel.gMulti ? ex.tags.every(t => sel.tags.includes(t)) : sameSet(Object.keys(b.tags).filter(t => sel.tags.includes(t)), ex.tags)}">${esc(ex.name)}</button>`).join("")}<button data-act="exam-pick" data-id="${b.id}" data-i="all" aria-pressed="${Object.keys(b.tags).every(t => sel.tags.includes(t))}">${b.tagIsType ? "全部" : "全冊"}</button></div></div>` : ""}
      ${on ? chips() : ""}`}
    </div>`;
}
/* 折疊的題庫群組：記住開合狀態 */
document.addEventListener("toggle", e => { const g = e.target.closest && e.target.closest(".bank-group"); if (g && e.target === g) { const t = g.querySelector(".fold-hint"); if (t) t.textContent = g.open ? "收合" : "展開"; } }, true);
function sameSet(a, b) { return a.length === b.length && a.every(x => b.includes(x)); }
function buildRefsCount(sel) { return buildRefs(sel, true).length; }

/* ================= 作答畫面 ================= */
/* 限時：時間到不會自動交卷，只改成顯示超過了多少時間（學生還是可以把題目寫完） */
function overtime() { return !!S && !!S.limit && S.elapsed > S.limit; }
function timeText() { if (!S) return ""; if (!S.limit) return fmtTime(S.elapsed); const left = S.limit - S.elapsed; return left >= 0 ? "剩 " + fmtTime(left) : "超時 " + fmtTime(-left); }
/* 學生只能等 AI 的時候不算作答時間：交卷等批改、練習停在正在批改的那一題（2026-12-25） */
function aiWaiting() {
  if (waitOpen()) return true; if (S.mock || S.blind) return false;
  const w = (S.work || {})[S.idx] || {};
  return !S.ans[S.idx] && !!w.aiBusy || !!(w.rw && w.rw.busy) || typeof gsaBusy === "function" && getQ(S.idx).q.type === "speak" && gsaBusy(S, S.idx);
}
function startTick() {
  clearInterval(tick); let lastT = Date.now();
  tick = setInterval(() => {
    if (!S || view !== "quiz" || document.hidden) { lastT = Date.now(); return; }
    const now = Date.now(); if (!aiWaiting()) S.elapsed += (now - lastT) / 1000; lastT = now;
    const t = $("#qtime"); if (t) { t.textContent = timeText(); t.classList.toggle("over", overtime()); }
    if (S.limit) {
      const left = S.limit - S.elapsed, tb = $("#tbar");
      if (tb) { tb.style.width = Math.max(0, left / S.limit * 100) + "%"; tb.classList.toggle("low", left < 300); tb.classList.toggle("over", left <= 0); }
      if (left <= 0 && !S.overToast) { S.overToast = true; toast("時間到了，之後只會顯示超過多少時間（不會自動交卷）"); }
    }
    if (typeof emailTick === "function") emailTick();   // Email：每題計時、限時重寫
    S.saved = now;   // 作答內容本來就會自動存，首頁的「存於」跟著更新
    if (Math.round(S.elapsed) % 5 === 0) save();
  }, 1000);
}
/* 總題數：適應性模擬卷還沒接上的第二階段也算進去，題數才不會中途突然變多 */
function qTotal() { return S.qs.length + (S.adaptive || []).filter(p => !p.done).reduce((t, p) => t + Math.max(p.lower.length, p.upper.length), 0); }
/* 補字母（Complete the Words）一段 10 格、英檢口說朗讀 5 句＋短文，照官方各算 1 題，但畫面上整段是一頁：回傳這一段的題號範圍 */
/* 學測、會考官方試題：題號照原卷（例如混合題 47、48、47A），不用這份作答裡的順序（2026-12-13 S8） */
/* 統測、學測、會考：題型標籤用官方大題名稱（綜合測驗、中譯英…），不用網站的通用名稱（閱讀題組、段落寫作）（2026-12-15 統測測試） */
function offTag(X) { if (!X || !X.bank || !/^(gsat|cap|tcte)/.test(X.bank.id)) return ""; const t = X.bank.tags && X.bank.tags[X.q.tag || (X.group && X.group.tag)]; return t ? t.replace(/^非選・/, "") : ""; }
/* 隨機組卷不用原卷題號（不然進度 1/10、題目卻寫「第 9 題」），改在旁邊標「原 113 年第 9 題」（offOrig；2026-12-15 統測測試） */
function offNo(i, sess = S) { const X = getQ(i, sess); return X && X.bank && X.bank.fixed ? offNoRaw(i, sess) : null; }
function offOrig(i, sess = S) {
  const X = getQ(i, sess); if (!X || !X.bank || X.bank.fixed) return ""; const n = offNoRaw(i, sess), p = X.q.prov || (X.group && X.group.prov); if (!n || !p || !p.year) return "";
  return `原 ${p.year} 年${/^\d/.test(n) ? `第 ${n} 題` : n}`;
}
/* 整組一頁：寫整組的原題號「原 111 年第 11–15 題」，不要跟著目前選到的小題變 */
function offOrigSpan(i) {
  const [a, b] = grpPage(i) ? ctSpan(i) : [i, i], x = offOrig(a), y = offOrig(b), m = /^(.*第 )(\d+)( 題)$/.exec(x), k = /第 (\d+) 題$/.exec(y);
  return a !== b && m && k ? `${m[1]}${m[2]}–${k[1]}${m[3]}` : offOrig(i);
}
function offNoRaw(i, sess = S) {
  const X = getQ(i, sess); if (!X || !X.bank || !/^(gsat|cap|tcte)/.test(X.bank.id)) return null;
  const m = /^(?:[sou]\d{3}|gm\d+|cm\d+|um\d+)-0*(\d+[A-Z]?)$/.exec(X.q.id || ""); if (m) return m[1];   // gm1-…：學測原創模擬卷，題號照正式卷排（2026-12-25）；cm、um＝會考、統測原創模擬卷
  const u = /^u(?:\d{3}|m\d+)-(f[12]|o|t)$/.exec(X.q.id || ""); if (u) return { f1: "非選 Ⅰ①", f2: "非選 Ⅰ②", o: "非選 Ⅱ", t: "非選 Ⅲ" }[u[1]];   // 統測非選擇題
  const t = /^s\d{3}-(t)(\d)$/.exec(X.q.id || ""); if (t) return "中譯英 " + t[2];
  if (/^s\d{3}-w$/.test(X.q.id || "")) return "作文";
  if (X.bank.fixed && X.q.gsat) return X.q.part === "trans" ? "中譯英 " + (X.q.pairNo || 1) : "作文";   // 學測原創模擬卷的 ga-tNN、ga-wNN
  return null;
}
/* 多益聽力題組（Part 3／4）：一段錄音的三題一頁，和題本一樣聽的時候就看得到三題（2026-12-15 Allen） */
function lgPage(i) { const X = getQ(i); return !!(X && X.group && X.group.kind === "listening" && X.bank && /^toeic/.test(X.bank.id)); }
/* 閱讀題組整組一頁（2026-12-15 Allen）：電腦左文右題、手機文上題下。多益 Part 6、7 先做，同一天擴大到所有題庫的閱讀題組，只有托福維持一題一頁（正式托福本來就一題一題出現）。
   題組裡每一小題都是選擇題才整組一頁；有填空、翻譯、多選這類輸入題的題組照舊一題一頁（作答框、確認鍵都是一頁一題的設計） */
function rgPage(i) {
  const X = getQ(i); if (!X || !X.group || !X.bank || /^toefl/.test(X.bank.id)) return false;
  const g = X.group; if (["listening", "ctest", "readaloud"].includes(g.kind)) return false;
  const idx = groupIdx(g); return idx.length > 1 && idx.every(j => { const y = getQ(j); return y && (y.q.type === "mc" || y.q.type === "dict"); });
}
function grpPage(i) { return lgPage(i) || rgPage(i); }
function lgFocus(el) { const sub = el && el.closest(".lsub"); if (S && sub) { S.idx = +sub.dataset.i; subMark(); } }
/* 整組一頁時，標出目前作答到哪一小題（.now）；鍵盤 A～D 就是答這一題。整組都答完、公布對錯後就不標 */
const canPick = j => { const X = getQ(j); return !!X && (isMC(X.q) || X.q.type === "msel") && (S.blind || !S.ans[j]); };
function subMark() {
  if (!S || view !== "quiz") return; const on = grpPage(S.idx) && !(typeof cfPage === "function" && cfPage(S.idx));
  document.querySelectorAll("#qcard .lsub[data-i]").forEach(e => { const now = on && +e.dataset.i === S.idx && canPick(S.idx); e.classList.toggle("now", now); now ? e.setAttribute("aria-current", "true") : e.removeAttribute("aria-current"); });
}
/* 小題有沒有在看得到的範圍（扣掉上面的進度列、下面的工具列） */
function subSeen(e, whole) {
  const r = e.getBoundingClientRect(), qt = document.querySelector(".qtop"), top = qt ? Math.max(0, qt.getBoundingClientRect().bottom) : 0, qb = document.querySelector(".qbar:not(.qbar-away)"), bot = innerHeight - (qb ? qb.offsetHeight + 18 : 12);
  return whole ? r.top >= top - 2 && r.bottom <= bot + 2 : r.bottom > top + 40 && r.top < bot - 40;
}
function subScroll(j) {
  const e = document.querySelector(`#qcard .lsub[data-i="${j}"]`); if (!e || subSeen(e, true)) return;
  const qt = document.querySelector(".qtop"); scrollTo({ top: Math.max(0, scrollY + e.getBoundingClientRect().top - (qt ? qt.offsetHeight : 60) - 24), behavior: reduced() ? "auto" : "smooth" });
}
/* 答完一小題：標記移到後面第一個還沒作答的小題（後面都答完就留在這題）。鍵盤作答時順便捲過去 */
function subNext(i, scroll) {
  if (!grpPage(i) || typeof cfPage === "function" && cfPage(i)) return;
  const n = groupIdx(getQ(i).group).sort((a, b) => a - b).find(j => j > i && !S.ans[j] && canPick(j)); if (n === undefined) { subMark(); return; }
  S.idx = n; save(); subMark(); if (scroll) subScroll(n);
}
/* 按字母鍵要答哪一題：目前這題（看得到的話）→ 畫面上第一個還沒答的小題 → 都看不到就先捲到目前這題、不作答（2026-12-27 F1：以前捲出畫面也會改到第一題） */
function keyTarget() {
  const i = S.idx; if (!grpPage(i)) return i;
  const at = j => document.querySelector(`#qcard .lsub[data-i="${j}"]`), me = at(i);
  if (me && canPick(i) && subSeen(me)) return i;
  const seen = groupIdx(getQ(i).group).sort((a, b) => a - b).filter(j => { const e = at(j); return e && canPick(j) && !S.ans[j] && subSeen(e); });
  if (seen.length) return seen[0];
  if (me && canPick(i)) subScroll(i); return -1;
}
function ctSpan(i) { const X = getQ(i); if (!X || !X.group || (X.group.kind !== "ctest" && X.group.kind !== "readaloud" && !grpPage(i))) return [i, i]; const idxs = groupIdx(X.group); return [Math.min(...idxs), Math.max(...idxs)]; }
/* 正式卷的作文交卷後才有結果，寫了字就算已作答 */
/* 寫好了、還沒有存成答案（作文還沒批改；練習裡還沒按確認的填空、翻譯、重組…）：題號、進度、首頁都算已作答（2026-12-25） */
/* 寫了一半、還不算作答的題目：回傳缺什麼（統測重組沒選句尾標點、字卡沒排完、配對沒配完、挑錯只點了字…；2026-12-27 F6） */
function halfDone(i, sess = S) {
  const X = getQ(i, sess); if (!X) return ""; const q = X.q, a = sess.ans[i], w = (sess.work || {})[i] || {};
  if (q.type === "scramble" && scrPQ(q)) { const r = a ? sess.blind && a.resp : draftResp(i, sess); if (r && !scrMark(r)) return "還沒選句尾標點"; }
  if (a) return "";
  if (q.type === "scramble") return (w.seq || []).some(x => typeof x === "number") && draftResp(i, sess) === undefined ? "字卡還沒排完" : "";
  if (q.type === "order") return (w.pick || []).length && w.pick.length < q.items.length ? "順序還沒排完" : "";
  if (q.type === "match") { const n = Object.values(w.pairs || {}).filter(v => v !== undefined && v !== null).length; return n && n < q.left.length ? "還沒配完" : ""; }
  if (q.type === "error") { const t = w.tok !== undefined && w.tok !== null, f = String(w.fix || "").trim(); return t && !f ? "還沒寫改正後的字" : !t && f ? "還沒點出錯字" : ""; }
  return "";
}
/* 少了句尾標點會少幾分（測驗中心評閱等級降一級） */
const markLoss = q => Math.round((q.pts || 6) / 4 * 100) / 100;
function wroteQ(i, sess = S) {
  if (sess.ans[i] || halfDone(i, sess)) return false; const X = getQ(i, sess); if (!X) return false;
  if (X.q.type === "speak") return typeof gsaBusy === "function" && gsaBusy(sess, i);   // 口說送出、還在批改：算已作答
  return X.q.type === "essay" ? wcount(((sess.work || {})[i] || {}).val) >= 5 : draftResp(i, sess) !== undefined;
}
function wroteList(sess = S) { return sess.qs.map((_, i) => i).filter(i => wroteQ(i, sess)); }
function answeredCount(sess = S) { return Object.keys(sess.ans).filter(i => !halfDone(+i, sess)).length + wroteList(sess).length; }
/* 這一題送出、批改到哪裡：busy 批改中、fail 批改沒完成、wrote 寫好還沒送出（首頁存檔卡、題號視窗共用；2026-12-25 C3）。
   正式卷（blind／mock）作答時不顯示批改狀態，一律只算已作答 */
function qState(i, sess = S) {
  const w = (sess.work || {})[i] || {}, X = getQ(i, sess); if (!X) return "";
  if (halfDone(i, sess)) return "half";
  if (w.sentBusy) return "busy";   // 翻譯、改寫：系統先判過，AI 正在再判
  if (sess.ans[i]) return "";
  if (X.q.type === "speak") { if (typeof gsaBusy !== "function") return ""; return gsaBusy(sess, i) ? "busy" : ((sess.work || {})[gsaSpan(sess, i)[0]] || {}).gsaErr ? "fail" : ""; }
  if (X.q.type === "essay") { if (w.aiBusy) return "busy"; if (w.aiErr) return "fail"; }
  return wroteQ(i, sess) ? "wrote" : "";
}
const Q_STATE = { half: "還沒完成", busy: "批改中", fail: "批改沒完成", wrote: "寫好還沒送出" };
function sesNote(ses) {
  const n = {}, ex = ses.mock || ses.blind; ses.qs.forEach((_, i) => { const s = qState(i, ses); if (s && (!ex || s === "half")) n[s] = (n[s] || 0) + 1; });
  const t = Object.keys(Q_STATE).filter(k => n[k]).map(k => `${n[k]} 題${Q_STATE[k]}`).join("、");
  return `已作答 ${answeredCount(ses)} / ${ses.qs.length} 題${t ? `（${t}）` : ""}`;
}
/* 題號視窗：底色＝這題的狀態，外圈＝目前這題（外圈畫在格子外面，不會被狀態蓋掉；C7） */
const G_NAME = { ok: "答對", no: "答錯", done: "已作答", part: "部分得分", ...Q_STATE };
const gridState = i => { const a = S.ans[i], X = getQ(i); if (halfDone(i)) return "half"; return S.blind || S.mock ? (a || wroteQ(i) ? "done" : "") : qState(i) || (a ? rvState(X, a) : ""); };
/* 題號依大題分組（連續同一種題型為一段；2026-12-27 F20） */
function secName(X) { if (!X) return ""; if (X.ftype === "vocab") return ""; const t = X.q.tag || (X.group && X.group.tag); return offTag(X) || (X.bank ? tagName(X.bank, t) : "") || ""; }
function secRuns(sess = S) { const out = []; sess.qs.forEach((_, i) => { const n = secName(getQ(i, sess)), l = out[out.length - 1]; if (l && l.name === n) l.idx.push(i); else out.push({ name: n, idx: [i] }); }); return out; }
function gridHTML() {
  const [a0, b0] = ctSpan(S.idx), btn = i => { const c = gridState(i), cur = i === S.idx;
    return `<button class="gn ${c} ${cur ? "cur" : ""}" data-act="goto" data-i="${i}" aria-label="第 ${i + 1} 題，${G_NAME[c] || "未作答"}${cur ? "，目前這題" : ""}"${cur ? ' aria-current="true"' : ""}>${i + 1}</button>`; };
  const runs = secRuns(), heads = runs.length > 1 && runs.length <= S.qs.length * .6;   // 題型一題一換（以前的完全隨機卷）就不分組
  return `<div class="gridbox">${heads ? runs.map(r => `<div class="grid-sec"><div class="grid-h"><b>${esc(r.name || "其他")}</b><span class="tnum">${r.idx.filter(i => gridState(i) && gridState(i) !== "half").length} / ${r.idx.length}</span></div><div class="grid-nums">${r.idx.map(btn).join("")}</div></div>`).join("") : `<div class="grid-nums">${S.qs.map((_, i) => btn(i)).join("")}</div>`}</div>`;
}
function gridLegend() {
  const ex = S.blind || S.mock, st = new Set(S.qs.map((_, i) => gridState(i))), lg = (c, t) => `<span><i class="gk ${c}"></i>${t}</span>`;
  return `<div class="legend">${lg("cur", "目前這題")}${(ex ? ["done"] : ["ok", "no"]).concat(["part"].concat(Object.keys(Q_STATE)).filter(k => st.has(k))).map(k => lg(k, G_NAME[k])).join("")}${lg("", "未作答")}</div>`;
}
/* 批改狀態變了：打開中的題號視窗、首頁存檔卡就地更新（不重畫整頁） */
function stateSync(sess) {
  const g = document.querySelector("#scrim .gridbox"); if (g && S === sess && view === "quiz") { g.outerHTML = gridHTML(); const l = document.querySelector("#scrim .legend"); if (l) l.outerHTML = gridLegend(); }
  if (view === "home") document.querySelectorAll("[data-ses]").forEach(e => { if (e.dataset.ses === String(sess.id)) e.textContent = sesNote(sess); });
}
function qbarHTML() {
  const bare = S.blind || (S.mock && ["speak", "essay", "trans", "rewrite"].includes(getQ(S.idx).q.type));   // 正式考模式、口說／寫作模擬卷：不顯示提示、生字（2026-12-13 I4）
  const hintOK = !bare || !!((getQ(S.idx).bank || {}).hints && getQ(S.idx).q.hint);   // hints 的考卷（學生專區）正式考模式也留著提示鍵，但只在這題真的有提示時才出現
  const last = ctSpan(S.idx)[1] === S.qs.length - 1 && !(typeof adaptPending === "function" && adaptPending());
  return `<button class="nav" data-act="prev" ${ctSpan(S.idx)[0] === 0 || (typeof toeflNoBack === "function" && toeflNoBack()) ? "disabled" : ""} aria-label="上一題">${I.chevL}<span>上一題</span></button>
  ${hintOK ? `<button class="tb ${showHint ? "on" : ""}" data-act="hint" aria-pressed="${!!showHint}">${I.bulb}提示</button>` : ""}
  <button class="tb" data-act="grid">${I.grid}題號</button>
  ${bare ? "" : `<button class="tb ${wordMode ? "on" : ""}" data-act="wordmode" aria-pressed="${!!wordMode}" aria-label="生字模式：點選項裡的字加入生字">${I.aa}生字</button>`}
  <button class="nav next${last ? " fin" : ""}" data-act="${last ? "finish" : "next"}"><span>${last ? "交卷" : "下一題"}</span>${last ? I.flag : I.chevR}</button>`;
}
/* 作答頁版面（2026-12-15 Allen：電腦版多用左右空間）：題目卡裡有圖（照片、看圖寫作）時把圖和其他內容分成左右兩欄（.qm-l／.qm-r），
   多益聽力題組記下小題數（--n，電腦版排成並排欄），選項都很短時標 .short（電腦版排兩欄）。手機上這些包裝都是 display:contents，版面不變 */
/* 寫作題：畫面放不下時，先把輸入框縮短（最矮 150px，打字後照樣長高），下面的字數、送出鈕、說明才不會被底部按鈕蓋住（2026-12-23 學測區測試） */
function essayFit() {
  const t = document.querySelector("#qcard textarea.essay"), c = document.getElementById("qcard"), b = document.querySelector(".qbar"); if (!t || !c || !b) return;
  t.style.minHeight = "";
  const z = +getComputedStyle(document.getElementById("app")).zoom || 1, over = c.getBoundingClientRect().bottom + scrollY - (innerHeight - b.offsetHeight - 26);
  if (over > 0 && !t.readOnly) t.style.minHeight = Math.max(150, 240 - Math.ceil(over / z)) + "px";
}
addEventListener("resize", () => { if (S) essayFit(); qbarPos(); });
/* 電腦左右兩欄（左文章／圖片、右題目）：工具列移到左欄下面，右邊的最後一個選項、「確認」就不會被蓋住（2026-12-27 F12） */
function qbarPos() {
  const root = document.documentElement; let x = 0;
  if (view === "quiz" && innerWidth >= 1100) {
    const l = document.querySelector(".qlayout.has-passage>.passage, #qcard.qmedia .qm-l"), r = document.querySelector(l && l.classList.contains("passage") ? "#qcard" : "#qcard .qm-r");
    if (l && r) { const a = l.getBoundingClientRect(), b = r.getBoundingClientRect(); if (a.width > 330 && a.right <= b.left + 1) x = a.left + a.width / 2; }
  }
  root.classList.toggle("qb-left", x > 0); if (x) root.style.setProperty("--qb-x", Math.round(x) + "px");
}
document.addEventListener("load", e => { if (e.target.closest && e.target.closest("#qcard")) essayFit(); }, true);   // 題目圖載入後高度才定
function quizPost(html) {
  const t = document.createElement("template"); t.innerHTML = html;
  const lay = t.content.querySelector(".qlayout"), card = t.content.querySelector("#qcard");
  if (!lay || !card) return html;
  const subs = card.querySelectorAll(":scope>.lsub"); if (subs.length) card.style.setProperty("--n", subs.length);
  if (!lay.classList.contains("has-passage") && !lay.classList.contains("lgp")) {
    const media = [...card.children].filter(c => c.matches(".limg, img.essay-img"));
    if (media.length) {
      const L = document.createElement("div"), R = document.createElement("div"), M = document.createElement("div");
      L.className = "qm-l"; R.className = "qm-r"; M.className = "qm";
      [...card.children].forEach((c, k) => { if (c.matches(".qhead")) return; c.style.order = k; (c.matches(".limg, img.essay-img, .scenes") ? L : R).appendChild(c); });   // order：手機上（display:contents）維持原本順序
      M.append(L, R); card.appendChild(M); card.classList.add("qmedia");
    } else {
      const o = card.querySelector(":scope>.opts");
      if (o) { const ts = [...o.querySelectorAll(".opt-main")].map(b => b.textContent.trim().replace(/^[A-E]\s*/, "")); if (ts.length >= 3 && ts.every(x => x.length <= 34)) o.classList.add("short"); }
    }
  }
  return t.innerHTML;
}
function quizHTML() {
  const i = S.idx, X = getQ(i); const q = X.q; const a = S.blind && q.type !== "essay" ? null : S.ans[i];   // 作文的 AI 批改回饋在正式考模式也照常顯示
  const answered = answeredCount(), cf = typeof cfPage === "function" && cfPage(i);
  const typeLabel = X.ftype === "vocab" ? "單字練習" : q.label ? q.label : offTag(X) ? offTag(X) : q.ctx ? "Build a Sentence" : X.group && KIND_LABEL[X.group.kind] ? KIND_LABEL[X.group.kind] : TYPE_LABEL[X.ftype] + (q.type === "order" ? "・排序" : "");
  let h = `<section class="view ${wordMode ? "wordmode" : ""}" style="gap:16px">
  <div class="qtop glass pill"><button class="icon-btn" data-act="exit" aria-label="離開">${I.x}</button>
    <button class="save-btn" data-act="save-now" aria-label="存檔">${I.save}<span>存檔</span></button>
    <div class="progress"><div class="meta"><span>${(no => `<span class="mt-l">第 ${no} / ${qTotal()} 題・已答 ${answered}</span><span class="mt-s">${no} / ${qTotal()}・已答 ${answered}</span>`)(ctSpan(i)[0] === ctSpan(i)[1] ? i + 1 : `${ctSpan(i)[0] + 1}–${ctSpan(i)[1] + 1}`)}</span><span id="qtime" class="${overtime() ? "over" : ""}">${timeText()}</span></div>
    <div class="bar"><i style="width:${answered / qTotal() * 100}%"></i></div>
    ${S.limit ? `<div class="tbar-track" title="剩餘時間"><i id="tbar" class="${S.limit - S.elapsed <= 0 ? "over" : S.limit - S.elapsed < 300 ? "low" : ""}" style="width:${Math.max(0, (S.limit - S.elapsed) / S.limit * 100)}%"></i></div>` : ""}</div>
    ${S.blind || S.mock ? "" : `<div class="combo-mini ${S.combo ? "" : "zero"}" id="combomini">×${S.combo}</div>`}</div>`;   // 正式考交卷前不公布對錯，Combo 一直是 0，所以不顯示（2026-12-27 F15）
  const passage = X.group ? passageHTML(X, i) : "";
  h += `<div class="qlayout ${passage ? "has-passage" : ""}${lgPage(i) ? " lgp" : ""}${rgPage(i) ? " rgp" : ""}">${passage}<div class="glass card qcard${typeof toeflLHide === "function" && toeflLHide(i) ? " lhide" : ""}" id="qcard" data-i="${i}">
    <div class="qhead"><span class="qnum">${grpPage(i) && offNo(ctSpan(i)[0]) && offNo(ctSpan(i)[1]) ? `第 ${String(offNo(ctSpan(i)[0])).split("–")[0]}–${String(offNo(ctSpan(i)[1])).split("–").pop()} 題` : offNo(i) ? (/^\d/.test(offNo(i)) ? "第 " + offNo(i) + " 題" : offNo(i)) : `Q${ctSpan(i)[0] === ctSpan(i)[1] ? i + 1 : `${ctSpan(i)[0] + 1}–${ctSpan(i)[1] + 1}`}`}</span>${offOrig(i) ? `<span class="muted qorig" style="font-size:12.5px">${esc(offOrigSpan(i))}</span>` : ""}${["trans", "essay", "listen", "cword", "speak"].includes(q.type) || (X.group && X.group.kind === "listening") || (X.bank && /^(to(efl|eic)|ielts)/.test(X.bank.id)) || q.zhPrompt || S.blind || cf ? "" : `<button class="speak" data-act="read-q" aria-label="念題目" title="念題目">${I.speaker}</button>`}<span class="tag">${typeLabel}</span>${X.group || offTag(X) ? "" : X.bank ? `<span class="tag">${esc(tagName(X.bank, q.tag))}</span>` : ""}${srcTagHTML(X)}</div>
    ${cf ? cfCardHTML(i) : grpPage(i) && typeof ieltsBody === "function" && X.group.ielts ? ieltsBody(X, i) : grpPage(i) ? groupIdx(X.group).sort((x, y) => x - y).map(j => { const Xj = getQ(j), aj = S.blind ? null : S.ans[j], rg = rgPage(j);
      return `<div class="lsub${rg ? " rsub" : ""}" data-i="${j}"><div class="lsub-no">${offNo(j) && /^\d/.test(offNo(j)) ? offNo(j) + "." : "Q" + (j + 1)}</div>${questionBody(Xj, j, aj, false)}${rg && showHint && !aj ? `<div class="hintbox">${I.bulb}<div>${esc(Xj.q.hint || "這題沒有提示")}</div></div>` : ""}${aj ? feedbackHTML(Xj, aj) : ""}</div>`; }).join("")
    : questionBody(X, i, a, false)}
    ${typeof toeflLHide === "function" && toeflLHide(i) ? `<div class="lhide-note muted">${I.speaker}<span>聽完錄音後才會顯示題目和選項（和正式考試一樣）</span></div>` : ""}
    ${showHint && !a && !grpPage(i) ? `<div class="hintbox">${I.bulb}<div>${esc(q.hint || "這題沒有提示")}</div></div>` : ""}
    ${grpPage(i) ? "" : a ? feedbackHTML(X, a) : S.blind && S.ans[i] && !isMC(q) && !["speak", "essay", "cword"].includes(q.type) ? blindSavedHTML(q, S.ans[i]) : ""}
    ${i === 0 && !cf && !a && !S.tipSeen && !S.blind && !S.mock && q.type !== "speak" ? `<div class="muted" style="font-size:13.5px">小技巧：題目裡不會的字直接點一下就會加入生字表。${isMC(q) ? "選項裡的字請先打開下方「生字」。選項右邊的圓圈斜線按鈕可以先劃掉不要的答案。" : ""}</div>` : ""}
  </div></div></section>`;
  return h;
}
/* 圖文排版（kind "doc"、q.doc）：把原卷的菜單、公告、聊天、圖表改成網頁文字（2026-12-13）。每行一種格式：
   "# 標題"、"## 小標"、"- 項目"（前面兩個空白＝第二層）、"1. 編號項目"、"> 方框"（連續幾行併成一框）、"@名字: 對話"、
   "| 格 | 格 |"（連續幾行＝一張表；下一行是 "|---|" 時上一行當表頭）、"[[40]]" 克漏字空格、"__字__" 底線、"[圖：說明]" 圖片說明、其他＝段落 */
function docInline(t, m, blank) {
  return String(t).split(/(\[\[\d+\]\]|__[^_]+__|\[圖：[^\]]*\])/).map(seg => {
    let mm;
    if ((mm = /^\[\[(\d+)\]\]$/.exec(seg))) return blank ? blank(+mm[1]) : `<span class="cz">${mm[1]}</span>`;
    if ((mm = /^__([^_]+)__$/.exec(seg))) return `<u>${wrapWords(mm[1], m)}</u>`;
    if ((mm = /^\[圖：([^\]]*)\]$/.exec(seg))) return `<span class="doc-fig">（圖：${esc(mm[1])}）</span>`;
    return wrapWords(seg, m);
  }).join("");
}
function docHTML(lines, m, blank) {
  const out = []; let k = 0;
  const L = i => lines[i] || "";
  while (k < lines.length) {
    const l = L(k);
    if (/^\|/.test(l)) {
      const rows = []; let head = -1;
      while (k < lines.length && /^\|/.test(L(k))) { if (/^\|[\s|:-]+\|?$/.test(L(k)) && /-/.test(L(k))) head = rows.length - 1; else rows.push(L(k).replace(/^\||\|$/g, "").split("|").map(c => c.trim())); k++; }
      out.push(`<div class="doc-tbl"><table>${rows.map((r, j) => `<tr>${r.map(c => j === head ? `<th>${docInline(c, m, blank)}</th>` : `<td>${docInline(c, m, blank)}</td>`).join("")}</tr>`).join("")}</table></div>`);
      continue;
    }
    if (/^> /.test(l)) {
      const box = []; while (k < lines.length && /^> /.test(L(k))) box.push(L(k++).slice(2));
      out.push(`<div class="doc-box">${box.map(b => `<div>${docInline(b, m, blank)}</div>`).join("")}</div>`); continue;
    }
    let mm;
    if ((mm = /^(#{1,2}) (.*)$/.exec(l))) out.push(`<div class="doc-h${mm[1].length}">${docInline(mm[2], m, blank)}</div>`);
    else if ((mm = /^( *)- (.*)$/.exec(l))) out.push(`<div class="doc-li${mm[1].length >= 2 ? " sub" : ""}">${docInline(mm[2], m, blank)}</div>`);
    else if ((mm = /^(\d+)\. (.*)$/.exec(l))) out.push(`<div class="doc-num"><b>${mm[1]}.</b><span>${docInline(mm[2], m, blank)}</span></div>`);
    else if ((mm = /^@([^:]+): (.*)$/.exec(l))) out.push(`<div class="doc-chat"><b>${esc(mm[1])}</b><span>${docInline(mm[2], m, blank)}</span></div>`);
    else out.push(`<p>${docInline(l, m, blank)}</p>`);
    k++;
  }
  return `<div class="doc" data-ctx>${out.join("")}</div>`;
}
function passageHTML(X, i) {
  const g = X.group, m = S.words, cf = typeof cfPage === "function" && cfPage(i);   // cf：文意選填、篇章結構，點空格選答案（clozefill.js）
  let body = "";
  if (g.kind === "ctest") return ctestPassageHTML(X, i);
  if (g.kind === "listening") return listenGroupHTML(X, i);
  if (g.kind === "readaloud") return "";   // 英檢朗讀：句子和短文在題目卡裡（geptspeak.js）
  if (g.kind === "cloze") {
    body = g.passage.map(p => `<p data-ctx>${p.split(/(\[\[\d+\]\])/).map(seg => {
      const mm = /\[\[(\d+)\]\]/.exec(seg); if (!mm) return wrapWords(seg, m);
      const n = +mm[1]; if (cf) return cfCz(g, n, i); const qi = S.qs.findIndex((r, k) => { const y = getQ(k); return y && y.group === g && y.q.blank === n; });
      const qa = qi >= 0 ? S.ans[qi] : null; const qq = qi >= 0 ? getQ(qi).q : null;
      if (qa) return `<span class="cz done" data-n="${n}">${n}. ${esc(qq.opts[S.blind ? qa.resp : qq.ans])}</span>`;   // 正式考模式：顯示自己選的，不洩漏答案
      return `<span class="cz ${qi === i && (!rgPage(i) || !S.blind) ? "now" : ""}" data-n="${n}">${n}</span>`;
    }).join("")}</p>`).join("");
  } else if (g.kind === "dialogue") {
    body = g.passage.map(l => `<span class="dl" data-ctx>${lineHTML(l, m, null, g.uline)}</span>`).join("");
  } else if (g.kind === "doc") {
    body = docHTML(g.passage, m, n => {   // 克漏字空格：和 cloze 一樣顯示作答狀態
      const qi = S.qs.findIndex((r, k) => { const y = getQ(k); return y && y.group === g && y.q.blank === n; });
      const qa = qi >= 0 ? S.ans[qi] : null, qq = qi >= 0 ? getQ(qi).q : null;
      if (qa) return `<span class="cz done" data-n="${n}">${n}. ${esc(qq.opts[S.blind ? qa.resp : qq.ans])}</span>`;
      return `<span class="cz ${qi === i && (!rgPage(i) || !S.blind) ? "now" : ""}" data-n="${n}">${n}</span>`;
    });
  } else if (g.kind === "notice") {
    body = g.passage.map((l, k) => `<span class="dl" data-ctx ${k === 0 && !/—|\d/.test(l) ? 'style="font-weight:700"' : ""}>${wrapWords(l, m)}</span>`).join("");   // F37：第一行是資料（例如「Playing sports — 12 students」）就不加粗，免得剛好標出答案
  } else if (toeicP7Like(g, X.bank)) {
    body = insMarks(toeicP7HTML(g.passage, s => wrapWords(s, m, g.uline)), g, insShown(g));
  } else {
    body = insMarks(g.passage.map(p => `<p data-ctx>${wrapWords(p, m, g.uline)}</p>`).join(""), g, insShown(g));
  }
  const toefl = X.bank && /^toefl/.test(X.bank.id);
  return `<div class="glass card passage"><div class="eyebrow">${toefl || /^(gsat|cap|tcte)/.test((X.bank || {}).id || "") ? esc(tagName(X.bank, X.q.tag)) : "題組・" + { dialogue: "對話", article: "短文", cloze: "克漏字", notice: "公告", doc: "圖文" }[g.kind]}</div>
  <h3 class="ptitle" data-ctx>${wrapWords(g.title, m)}</h3>
  ${g.sec ? `<div class="sec-instr">${esc(g.sec)}</div>` : ""}
  ${S.blind || (X.bank && /^(to(efl|eic)|ielts)/.test(X.bank.id)) ? "" : `<div class="read-bar"><button class="btn sm" data-act="read-all">${reading ? `${I.stop}<span>停止</span>` : `${I.speaker}<span>朗讀全文</span>`}</button>
  <div class="seg sm">${[0.7, 0.9, 1.1].map(r => `<button data-act="rate" data-v="${r}" aria-pressed="${(store.settings.rate || 0.9) === r}">${r === 0.7 ? "慢" : r === 0.9 ? "中" : "快"}</button>`).join("")}</div></div>`}
  ${g.img && g.imgMode === "page" ? `${figHTML(g.img, "題組原卷圖", 0, "full page")}<details class="ofig txtv"><summary>文字版（點單字查字典）</summary><div class="ptext ${g.kind}">${body}</div></details></div>` : ""}
  ${g.img && g.imgMode === "page" ? "" : `${g.img ? (g.imgMode === "fold" ? `<details class="ofig" open><summary>原卷版面（含圖表，點圖可放大）</summary>${figHTML(g.img, "題組圖片", 0, "full")}</details>` : figHTML(g.img, "題組圖片", 0, g.prov && g.prov.kind === "official" ? "full" : "")) : ""}
  ${cf ? cfTipHTML() : ""}<div class="ptext ${g.kind}">${body}</div>
  ${g.gloss && !(view === "quiz" && S && (S.mock || S.blind)) ? `<div class="gloss">${g.gloss.map(([e, z]) => `<span><b>${esc(e)}</b> ${esc(z)}</span>`).join("")}</div>` : ""}</div>`}`;
}
/* 圖片（點一下開原圖，手機可放大看）；官方試題的年份出處標籤 */
function figHTML(src, alt, maxw, cls) { return `<div class="limg ${cls || ""}" style="margin-bottom:12px${maxw ? ";max-width:" + maxw + "px" : ""}"><img src="${esc(src)}" alt="${esc(alt)}" data-err="limg"><button class="zbtn" data-zoom="${esc(src)}" aria-label="放大圖片">${I.zoom || "⤢"} 放大</button></div>`; }
/* 放大看圖（2026-12-13）：點任何題目圖片或「放大」→ 全螢幕攤開，照原比例盡量放大；太高的圖在窄螢幕改成滿寬、可上下捲動 */
function openZoom(src) {
  closeZoom();
  const d = document.createElement("div"); d.className = "zoomer"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "放大的題目圖片");
  d.innerHTML = `<div class="zwrap"><img alt="放大的題目圖片"></div><button class="zx" aria-label="關閉">✕</button>`;
  const im = d.querySelector("img");
  const fit = () => { if (!im.naturalWidth) return; const r = im.naturalWidth / im.naturalHeight, vw = innerWidth, vh = innerHeight;
    let w = Math.min(vw * .96, vh * .94 * r); if (w < vw * .7 && vw < 900) { w = vw * .96; d.classList.add("tall"); } else d.classList.remove("tall");
    if (d.classList.contains("big")) { w *= 2; d.classList.add("tall"); } im.style.width = Math.round(w) + "px"; };
  im.onload = fit; im.src = src; window.addEventListener("resize", fit); d._fit = fit;
  d.addEventListener("click", e => { if (e.target.closest(".zx") || !e.target.closest("img")) closeZoom(); else { d.classList.toggle("big"); fit(); } });   // 點圖：再放大兩倍／縮回
  document.body.appendChild(d); document.documentElement.classList.add("zoom-open");
}
function closeZoom() { const d = document.querySelector(".zoomer"); if (!d) return; window.removeEventListener("resize", d._fit); d.remove(); document.documentElement.classList.remove("zoom-open"); }
document.addEventListener("click", e => { const t = e.target.closest("[data-zoom], .limg img"); if (!t || t.closest(".zoomer")) return; e.preventDefault(); e.stopPropagation(); openZoom(t.dataset.zoom || t.getAttribute("src")); }, true);
document.addEventListener("keydown", e => { if (e.key === "Escape" && document.querySelector(".zoomer")) { e.stopPropagation(); closeZoom(); } }, true);
/* Esc 關掉最上層的視窗：生字彈窗 → 確認視窗（2026-12-13 F9；名片視窗在 card.js） */
document.addEventListener("keydown", e => {
  if (e.key !== "Escape" || document.querySelector(".zoomer")) return;
  if ($("#wpop")) { closePop(); e.preventDefault(); return; }
  if ($("#scrim") && !document.querySelector(".cm-scrim")) { const s = $("#scrim"); if (s.onDismiss) s.onDismiss(); else closeSheet(); e.preventDefault(); }
});
function srcTagHTML(X) { const p = (X.group && X.group.prov) || X.q.prov; if (!p || p.kind !== "official") return ""; return `<span class="tag src-tag">${p.exam === "cap" ? `${p.year} 年會考` : p.exam === "tcte" ? `${p.year} 年統測` : `${p.year} 學測`}・官方試題</span>`; }
/* ---------- 聽力 ---------- */
/* 逐字稿的說話者代號（W、M、WB 英國腔、MA 澳洲腔…）換成「女：」「男：」，同性別有兩人以上加 1、2（2026-12-27 F4；單題、題組、解析共用） */
function spkLines(lines) {
  const RE = /^([WMN])([A-C]?)(\d?): /, who = { W: [], M: [] };
  lines.forEach(l => { const m = RE.exec(l), c = m && m[0]; if (c && who[m[1]] && !who[m[1]].includes(c)) who[m[1]].push(c); });
  return lines.map(l => l.replace(RE, (c, g) => { const L = who[g]; return g === "N" ? "旁白：" : (g === "W" ? "女" : "男") + (L.length > 1 ? L.indexOf(c) + 1 : "") + "："; }));
}
function listenScript(q) { return spkLines(q.script); }
function listenHTML(q, i, a, review) {
  const w = review ? {} : (S.work[i] || {});
  const bk = (getQ(i) || {}).bank;
  const once = !review && S.blind && !(bk && bk.relisten), used = once && w.played;
  const reveal = review || (a && !once);
  let h = q.img ? `<div class="limg ${q.part === 4 ? "tri" : ""}"><img src="${esc(q.img)}" alt="聽力題圖片" data-err="pnoimg">${q.part === 4 ? "<span>A</span><span>B</span><span>C</span>" : ""}</div>` : "";
  if (!review) h += `<div class="listen-bar"><button class="btn ${used ? "" : "primary"}" data-act="listen-play" ${used ? "disabled" : ""}>${I.speaker}<span>${used ? "已播放" : w.played ? "再聽一次" : "播放題目"}</span></button>
  <span class="muted" style="font-size:13.5px">${esc(q.plabel || { 1: "看圖，聽問題和三個選項", 2: "聽一句話，選出最適合的回應", 3: "聽一段對話和問題", 4: "聽短文和問題，選出符合的圖", cr: "Listen and choose the best response. 聽一句話，選出最適合的回應" }[q.part] || "")}${once ? (q.audio ? "（照正式考試：題目念兩次，只能播放一次）" : "（正式考：每題只播一遍）") : q.audio ? ((q.prov || {}).kind === "official" ? "（官方音檔，題目會念兩次）" : "（題目會念兩次）") : ""}</span></div>`;
  if (reveal && !review) h += `<details class="script"><summary>聽力原文</summary>${listenScript(q).map(l => `<div data-ctx>${wrapWords(l, S.words)}</div>`).join("")}</details>`;
  return h;
}
function fillsFor(q, a) {
  if (!a || !isMC(q)) return null;
  const n = blankCount(q.stem); if (!n) return null;
  const parts = n > 1 ? q.opts[q.ans].split(/;\s*/) : [q.opts[q.ans]];
  return parts.length === n ? parts : null;
}
/* Build a Sentence 的回應句：固定的字＋空格（空格依序放字卡；點已放的字卡可以拿回來） */
function bsFrameHTML(q, seq, all, locked) {
  let k = 0;
  return q.frame.split(/(_)/).map(p => {
    if (p !== "_") { const t = p.trim(); return t ? `<span class="bs-fix ${/^[?.!,]+$/.test(t) ? "punct" : ""}">${esc(t)}</span>` : ""; }
    const j = k++, t = seq[j];
    return t !== undefined && t !== null ? `<button class="tile" data-act="slot" data-k="${j}" ${locked ? "disabled" : ""}>${esc(all[t])}</button>` : `<span class="bs-blank"></span>`;
  }).join("");
}
function bsFill(q, words) { let k = 0; return q.frame.replace(/_/g, () => words[k++] || "___").replace(/\s+([?.!,])/g, "$1"); }
/* 句子插入題：把文章裡的 ■ 編號；show = 把句子放進正確的位置（練習答完、看解析時） */
/* 多益 Part 7 文章排版（2026-12-15 Allen：多篇題組被擠成一段）：每篇【Text n: X】一張小卡；
   To／From／Date／Subject 照信頭排；連續的「鍵: 值」（時刻表、日期表、表單欄位）排成表格，中間單獨一行的短字（Friday）當分段列；
   * 開頭排清單；聊天「名字 [時間]: 內容」名字加粗；短行（簽名、問候）用換行，不另起一段。cell＝每段文字怎麼包（作答頁點字查詢、解析頁只跳脫） */
const TP_HEAD = /^(To|From|Date|Sent|Cc|Subject|Re|Attachment|Attachments):\s+(.*)$/;
const TP_KV = /^((?:\d{1,2}:\d{2}\s*[AP]\.?M\.?)|[A-Z][A-Za-z0-9 #&'’./()-]{0,28}?):\s+(.+)$/;
function toeicP7Like(g, bank) { return !!(bank && /^toeic/.test(bank.id) && g.tag === "p7" && g.kind === "article" && g.passage.some(p => /【Text \d|\n|^(To|From|Date):\s/.test(p))); }
function toeicP7HTML(passage, cell) {
  const toks = [];   // {t: 文字} 或 {b: "hard"|"soft"}
  passage.forEach((p, k) => { if (k) toks.push({ b: p.trim() ? "soft" : "hard" }); String(p).split("\n").forEach((l, j) => { if (j) toks.push({ b: l.trim() ? "line" : "hard" }); if (l.trim()) toks.push({ t: l.trim() }); }); });
  const docs = []; let cur = { label: "", toks: [] };
  for (const x of toks) { const mm = x.t && /^【Text \d+:\s*(.+?)】$/.exec(x.t); if (mm) { if (cur.toks.some(y => y.t) || cur.label) docs.push(cur); cur = { label: mm[1], toks: [] }; } else cur.toks.push(x); }
  docs.push(cur);
  const isKV = s => { if (!s) return false; const mm = TP_KV.exec(s); return !!mm && !/[.!?]$/.test(mm[1]) && !/^(Hello|Hi|Dear|Note|Thanks?)\b/.test(mm[1]); };
  const short = s => s && s.length <= 22 && !/[.,:;!?]$/.test(s) && !/:\s/.test(s);
  const one = d => {
    const L = d.toks.filter(x => x.t !== undefined || x.b);
    const lines = []; L.forEach(x => { if (x.t) lines.push({ t: x.t, br: lines.length ? (lines._b || "soft") : "hard" }), lines._b = null; else lines._b = x.b === "hard" || lines._b === "hard" ? "hard" : (x.b === "line" ? (lines._b || "line") : (lines._b || "soft")); });
    const out = []; let k = 0, first = true;
    while (k < lines.length) {
      const l = lines[k].t;
      if (TP_HEAD.test(l) && lines[k + 1] && TP_HEAD.test(lines[k + 1].t)) {
        const rows = []; while (k < lines.length && TP_HEAD.test(lines[k].t)) { const mm = TP_HEAD.exec(lines[k].t); rows.push(`<div><b>${esc(mm[1])}:</b> <span data-ctx>${cell(mm[2])}</span></div>`); k++; }
        out.push(`<div class="tp-mail">${rows.join("")}</div>`); first = false; continue;
      }
      const runAt = j => isKV(lines[j] && lines[j].t) || (short(lines[j] && lines[j].t) && isKV(lines[j + 1] && lines[j + 1].t) && isKV(lines[j + 2] && lines[j + 2].t));
      if (runAt(k) && (isKV(l) ? (isKV(lines[k + 1] && lines[k + 1].t) || (short(lines[k + 1] && lines[k + 1].t) && runAt(k + 1))) : true)) {
        const rows = [];
        while (k < lines.length && runAt(k)) {
          const s = lines[k].t;
          if (isKV(s)) { const mm = TP_KV.exec(s); rows.push(`<tr><th data-ctx${mm[1].length <= 10 ? ' class="nw"' : ""}>${cell(mm[1])}</th><td data-ctx>${cell(mm[2])}</td></tr>`); }
          else rows.push(`<tr class="tp-sec"><td colspan="2" data-ctx>${cell(s)}</td></tr>`);
          k++;
        }
        out.push(`<div class="gtab tp-tab"><table>${rows.join("")}</table></div>`); first = false; continue;
      }
      if (/^[*•-]\s+/.test(l)) {
        const items = []; while (k < lines.length && /^[*•-]\s+/.test(lines[k].t)) items.push(`<li data-ctx>${cell(lines[k++].t.replace(/^[*•-]\s+/, ""))}</li>`);
        out.push(`<ul class="tp-ul">${items.join("")}</ul>`); first = false; continue;
      }
      const chat = /^(.+?) \[([^\]]+)\]:\s+(.*)$/.exec(l);
      if (chat) { out.push(`<p class="tp-chat" data-ctx><b>${esc(chat[1])}</b> <span class="muted">[${esc(chat[2])}]</span> ${cell(chat[3])}</p>`); k++; first = false; continue; }
      if (first && l.length <= 70 && !/[.!?,]$/.test(l) && !isKV(l)) { out.push(`<div class="tp-title" data-ctx>${cell(l)}</div>`); k++; first = false; continue; }
      const para = [l]; k++;
      while (k < lines.length && lines[k].br !== "hard" && !TP_HEAD.test(lines[k].t) && !runAt(k) && !/^[*•-]\s+/.test(lines[k].t)
        && (lines[k].br === "line" || (para[para.length - 1].length <= 45 && lines[k].t.length <= 45))) para.push(lines[k++].t);
      const kv = para.length === 1 && TP_KV.exec(l) && isKV(l) ? TP_KV.exec(l) : null;
      out.push(kv ? `<p data-ctx><b>${cell(kv[1])}:</b> ${cell(kv[2])}</p>` : `<p data-ctx>${para.map(cell).join("<br>")}</p>`);
      first = false;
    }
    return `<div class="tp-doc">${d.label ? `<div class="tp-label">${esc(d.label)}</div>` : ""}${out.join("")}</div>`;
  };
  const many = docs.filter(d => d.label).length > 1;
  return `<div class="tp-docs${many ? " multi" : ""}">${docs.map(one).join("")}</div>`;
}
function insMarks(html, g, show) {
  if (!html.includes("■")) return html;
  const iq = g.qs.find(x => x.ins); let n = 0;
  return html.replace(/■/g, () => { const j = n++; return `<b class="ins-mk">■<small>${j + 1}</small></b>${show && iq && j === iq.ans ? `<span class="ins-sent">${esc(iq.ins)}</span>` : ""}`; });
}
function insShown(g) {
  const iq = g.qs.find(x => x.ins); if (!iq || S.blind) return false;
  const k = S.qs.findIndex((r, j) => { const y = getQ(j); return y && y.group === g && y.q.id === iq.id; });
  return k >= 0 && !!S.ans[k];
}
/* 看圖表題的圖表（q.box）改成真正的表格（2026-12-15 Allen）：多益看圖表題、英檢中級聽力的表格。
   每行用「 | 」「 — 」「 : 」「 - 」或兩個以上空白分欄；第一行沒有分隔＝表名；第一列沒有數字而後面有＝表頭。分不成整齊表格就回傳 ""（照舊顯示）。 */
const GFX_LABEL = new Set("class instructor room destination flight time gate departure arrival price per person menu package packages name date day location speaker topic event session item cost fee course teacher title talk presenter workshop".split(" "));
function gfxTable(q, bank, cell) {
  if (!q.box || !(q.type === "listen" || (bank && /^toeic/.test(bank.id)))) return "";
  const seps = [/\s+\|\s+/, /\s+—\s+/, /\s+:\s+/, /\s+-\s+/, /\s{2,}/];
  let rows = q.box.map(String), cap = "";
  const fits = rs => seps.find(re => rs.length && rs.every(l => re.test(l)));
  let re = fits(rows);
  if (!re && rows.length > 2 && (re = fits(rows.slice(1))) && !re.test(rows[0])) { cap = rows[0]; rows = rows.slice(1); }
  if (!re) return "";
  const cells = rows.map(l => l.split(re).map(c => c.trim()));
  if (cells[0].length < 2 || cells.some(r => r.length !== cells[0].length)) return "";
  const dig = r => r.some(c => /\d/.test(c)), r0 = cells[0];
  const head = cells.length > 2 && !dig(r0) && (cells.slice(1).every(dig) || r0.join(" ").toLowerCase().split(/\s+/).every(w => GFX_LABEL.has(w)));
  const body = head ? cells.slice(1) : cells;
  return `<div class="gtab" data-ctx>${cap ? `<div class="gtab-cap">${cell(cap)}</div>` : ""}<table>${head ? `<tr>${r0.map(c => `<th>${cell(c)}</th>`).join("")}</tr>` : ""}${body.map(r => `<tr>${r.map(c => `<td${c.length <= 12 ? ' class="nw"' : ""}>${cell(c)}</td>`).join("")}</tr>`).join("")}</table></div>`;
}
function questionBody(X, i, a, review) {
  const q = X.q, m = review ? (review.words || {}) : S.words, locked = !!a;
  const st = review ? {} : (S.work[i] || {});
  let h = "";
  if (q.sec && !review) h += `<div class="sec-instr">${esc(q.sec)}</div>`;   // 原卷的大題作答說明（統測，2026-12-15）
  if (isMC(q)) {
    const fills = fillsFor(q, a);
    if (q.type === "listen") h += listenHTML(q, i, a, review);
    else if (q.blank) h += `<div class="stem">第 <b>${num(q.blank)}</b> 格應填入${optAsk(q)}？</div>`;
    else h += `<div class="stem" data-ctx>${[].concat(q.stem).map(l => `<span class="line" data-ctx>${lineHTML(l, m, fills, Array.isArray(q.uline) ? q.uline : null)}</span>`).join("")}</div>`;   // uline：統測字彙題畫底線的字
    if (q.img && q.type !== "listen") h += figHTML(q.img, "題目附圖", 640);
    if (q.doc) h += `<div class="boxed doc-q">${docHTML(q.doc, m)}</div>`;
    const gt = q.box ? gfxTable(q, X.bank, c => wrapWords(c, m)) : "";
    if (gt) h += gt;
    else if (q.box) h += `<div class="boxed${q.type === "listen" ? " ltab" : ""}" data-ctx>${q.box.map(l => `<div>${lineHTML(l, m, null, [q.uline])}</div>`).join("")}</div>`;
    if (q.post) h += `<div class="stem" style="font-size:17px" data-ctx>${wrapWords(q.post, m)}</div>`;
    if (q.entry) h += `<div class="boxed dict-entry" data-ctx><div class="de-word">${esc(q.uline)}</div>${q.entry.map(([pos, def, ex], k) => `<div class="de-sense"><b>${k + 1}</b> <i>${esc(pos)}</i> ${wrapWords(def, m)}${ex ? `<div class="de-ex">${wrapWords(ex, m)}</div>` : ""}</div>`).join("")}</div>`;   // 字典題：一段字典條目（2026-12-14 H7）
    const struck = st.struck || [];
    /* 文意選填（同一組共用 8 個以上選項）：別格已經選過的選項標「第 n 格已用」（2026-12-14 S7） */
    const usedBy = {};
    if (!review && X.group && q.opts.length >= 8) S.qs.forEach((_, j) => { if (j === i || !S.ans[j]) return; const y = getQ(j); if (!y || y.group !== X.group) return; const t = y.q.opts[S.ans[j].resp]; if (t !== undefined) usedBy[t] = y.q.blank || (offNo(j) || j + 1); });
    h += `<div class="opts ${locked ? "locked" : ""}">${q.opts.map((o, k) => {
      let cls = "opt"; if (locked) { cls += " locked"; if (k === q.ans) cls += " right"; else if (a.resp === k) cls += " wrong"; } else if (struck.includes(k)) cls += " struck";
      if (!review && !locked && S.blind && S.ans[i] && S.ans[i].resp === k) cls += " picked";
      const hideTxt = q.type === "listen" && (q.part === 1 || q.part === 4 || q.picOpts) && !locked;
      if (usedBy[o] !== undefined && !(a && a.resp === k) && !(S.blind && S.ans[i] && S.ans[i].resp === k)) cls += " used";
      return `<div class="${cls}" data-k="${k}"><button class="opt-main" data-act="opt" data-k="${k}" aria-pressed="${(a && a.resp === k) || (!review && S && S.blind && S.ans[i] && S.ans[i].resp === k) ? "true" : "false"}" ${locked ? 'aria-disabled="true"' : ""}><span class="letter">${LETTERS[k]}</span><span class="txt" data-ctx>${hideTxt ? `<span class="muted">${q.part === 1 ? "（聽選項 " + LETTERS[k] + "）" : "圖 " + LETTERS[k]}</span>` : q.type === "listen" && q.part === 4 && /[\u4e00-\u9fff]/.test(o) ? `圖 ${LETTERS[k]}<span class="muted">（${esc(o)}）</span>` : q.zhOpts ? esc(o) : wrapWords(o, m)}</span>${cls.includes(" used") ? `<span class="used-tag">第 ${esc(String(usedBy[o]))} 格已用</span>` : ""}</button>${locked ? "" : `<button class="strike" data-act="strike" data-k="${k}" aria-label="劃掉 ${LETTERS[k]}" aria-pressed="${struck.includes(k)}" title="劃掉">${I.strike}</button>`}</div>`;
    }).join("")}</div>`;
  }
  else if (q.type === "order") {
    const pick = locked ? a.resp : (st.pick || []);
    h += `<div class="stem" data-ctx>${wrapWords(q.stem, m)}</div><div class="order-list">${q.items.map((t, k) => {
      const pos = pick.indexOf(k); const ok = locked && q.ans[pos] === k;
      return `<button class="order-item ${pos >= 0 ? "picked" : ""}" data-act="opick" data-k="${k}" ${locked ? "disabled" : ""} style="${locked && pos >= 0 ? `box-shadow:inset 0 0 0 2px var(${ok ? "--good" : "--bad"})` : ""}">
      <span class="badge">${pos >= 0 ? pos + 1 : ""}</span><span><span class="lab">${"abcd"[k]}.</span> <span data-ctx>${wrapWords(t, m)}</span></span></button>`;
    }).join("")}</div>
    ${locked ? "" : `<div class="row"><button class="btn ghost" data-act="order-reset">重排</button><button class="btn primary" data-act="submit" ${pick.length === q.items.length ? "" : "disabled"}>確認順序</button></div>`}`;
  }
  else if (q.type === "spell") {
    const p = spellParts(q.ans, q.full); const val = locked ? a.resp : (st.val || "");
    const inp = `<span class="spellwrap"><span class="fixed">${esc(p.first)}</span><input id="spellin" style="--n:${Math.max(p.mid, q.ans.length)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="text" enterkeyhint="done" ${q.full ? "" : `placeholder="${spellBlank(q)}"`} value="${esc(val)}" ${locked ? `readonly class="${a.correct ? "ok" : "no"}"` : ""} aria-label="填入單字中間的字母"><span class="fixed">${esc(p.last)}</span></span>`;
    if (q.dictation) { const pl = (S.work[i] || {}).played;
      h += `<div class="listen-bar"><button class="btn ${pl ? "" : "primary"}" data-act="listen-play">${I.speaker}<span>${pl ? "再聽一次" : "播放單字"}</span></button>
      <span class="muted" style="font-size:13.5px">${esc(q.plabel || "聽單字，把它拼出來")}</span></div>`; }
    if (q.zhPrompt) h += `<div class="zh">${esc(q.zhPrompt)}</div>`;
    h += `<div class="stem" data-ctx>${q.stem.split("___").map((s, k, arr) => wrapWords(s, m) + (k < arr.length - 1 ? inp : "")).join("")}</div>
    <div class="muted" style="font-size:13.5px">${q.full ? (q.ans.length <= 2 ? "請填入正確的字母（大小寫要一樣）。" : "請寫出完整的英文單字（大小寫要正確，不要有多餘的空格）。") : `提示字母已給：第一個字母${p.last ? "和最後一個字母" : ""}，請填入${p.last ? "中間" : "後面"} ${p.mid} 個字母，或打完整單字。${caseFree(X.bank) ? "" : "大小寫要正確，"}不要有多餘的空格。`}</div>
    ${locked ? "" : `<div class="row"><button class="btn primary" data-act="submit">確認</button></div>`}`;
  }
  else if (q.type === "gap") {
    const others = q.no && /（(\d+[A-Z]?|[①②])）/.test(q.stem);   // 題目裡同時出現別的空格（例如 47、48 同一句）：標清楚這格是哪一題（2026-12-13 S1）
    h += `${q.instr ? `<div class="instr">${esc(q.instr)}</div>` : ""}<div class="stem" data-ctx>${esc(q.stem).replace(/_{3,}/g, `<b class="gap-mk${others ? " cur" : ""}">（${esc(q.no || "")}）</b>`)}</div>
    ${q.no && !q.short ? `<div class="gap-which">本題填 <b>（${esc(q.no)}）</b>${others ? "，其他空格是另一題" : ""}</div>` : ""}
    <input class="field" id="gapin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="${q.no ? `第 ${esc(q.no)} 題答案` : "答案"}" placeholder="${q.short ? "填入答案…" : q.no ? `填入（${esc(q.no)}）的單詞…` : "填入一個單詞…"}" value="${esc(locked ? a.resp : (st.val || ""))}" ${locked ? "readonly" : ""}>
    <div class="muted" style="font-size:13.5px">${q.pre ? `可以打完整單字，或只打「${esc(q.pre)}」後面的字母。` : ""}大小寫要正確，不要有多餘的空格。</div>
    ${locked ? "" : `<div class="row"><button class="btn primary" data-act="submit">確認</button></div>`}`;
  }
  else if (q.type === "msel") {
    const pick = locked ? (a.resp || []) : (st.picks || []);
    h += `<div class="stem" data-ctx>${esc(q.stem)}</div><div class="muted" style="font-size:13.5px">多選題：可以選一個以上的選項，選好再按「確認」。${q.pts ? `（${num(q.pts)} 分，答錯的選項會倒扣部分分數）` : ""}</div>
    <div class="opts msel ${locked ? "locked" : ""}">${q.opts.map((o, k) => { let cls = "opt" + (pick.includes(k) ? " picked" : "");
      if (locked && !S.blind) { if (q.ans.includes(k)) cls += " right"; else if (pick.includes(k)) cls += " wrong"; }
      return `<div class="${cls}" data-k="${k}"><button class="opt-main" data-act="mpick" data-k="${k}" ${locked ? 'aria-disabled="true"' : ""}><span class="letter">${pick.includes(k) ? I.check : LETTERS[k]}</span><span class="txt" data-ctx>${wrapWords(o, m)}</span></button></div>`; }).join("")}</div>
    ${locked ? "" : `<div class="row"><button class="btn primary" data-act="submit" ${pick.length ? "" : "disabled"}>確認</button></div>`}`;
  }
  else if (q.type === "trans") {
    h += `<div class="eyebrow">請翻譯成英文</div><div class="zh">${esc(q.zh)}</div>
    <textarea class="field" id="transin" placeholder="在這裡輸入英文句子…" autocapitalize="sentences" autocorrect="off" spellcheck="false" ${locked ? "readonly" : ""}>${esc(locked ? a.resp : (st.val || ""))}</textarea>
    ${locked ? "" : `<div class="row"><button class="btn primary" data-act="submit">確認</button></div>`}`;
  }
  else if (q.type === "rewrite") {
    h += `<div class="instr">${esc(q.instr)}</div><div class="boxed" data-ctx>${[].concat(q.src).map(s => `<div data-ctx>${wrapWords(s, m)}</div>`).join("")}</div>
    <textarea class="field" id="transin" autocapitalize="sentences" autocorrect="off" spellcheck="false" ${locked ? "readonly" : ""}>${esc(locked ? a.resp : (st.val !== undefined ? st.val : (q.start ? q.start + " " : "")))}</textarea>
    <div class="muted" style="font-size:13.5px">${q.start ? `已幫你寫好開頭「${esc(q.start)}」，請寫出完整的句子。` : "請寫出完整的句子。"}</div>
    ${locked ? "" : `<div class="row"><button class="btn primary" data-act="submit">確認</button></div>`}`;
  }
  else if (q.type === "cword") h += ctestCardHTML(X, i, a);
  else if (q.type === "speak") h += speakHTML(q, i, a);
  else if (q.type === "essay" && typeof isAiQ === "function" && isAiQ(q)) h += emailHTML(X, i, a, st, m);   // 托福 Email、Academic Discussion：AI 批改
  else if (q.type === "essay") {
    const fin = S && S.blind && !locked;   // 正式考模式：和正式考試一樣，作答到交卷都不顯示參考答案，交卷後才在解析看（2026-12-15 Allen）
    const sub = locked || st.submitted; const txt = locked ? a.resp.text : (st.val || "");
    h += `<div class="eyebrow">${esc(q.label || "段落寫作")}</div><div class="stem" style="font-size:17px${q.ielts ? ";white-space:pre-line" : ""}">${esc(q.prompt)}</div>
    ${q.scenario ? `<div class="boxed" style="font-size:16px">${esc(q.scenario)}${q.bullets ? `<ul style="margin:8px 0 0;padding-left:22px">${q.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}</div>` : ""}
    ${q.mail ? `<div class="mailhead"><div><span>To</span>${esc(q.mail.to)}</div><div><span>Subject</span>${esc(q.mail.subject)}</div></div>` : ""}
    ${q.posts ? `<div class="posts">${q.posts.map(([who, t], k) => `<div class="post ${k ? "" : "prof"}"><div class="post-who">${esc(who)}</div><div data-ctx>${wrapWords(t, m)}</div></div>`).join("")}</div>` : ""}
    ${q.img ? `<img class="essay-img" src="${esc(q.img)}" alt="看圖寫作的圖片" data-err="rm">` : ""}
    ${q.scenes ? `<div class="scenes">${q.scenes.map((s, k) => `<div class="scene"><span class="sn">${k + 1}</span><span data-ctx>${wrapWords(s, m)}</span></div>`).join("")}</div>` : ""}
    ${q.keywords ? `<div class="row" style="gap:6px"><span class="step-label">可以用的字：</span>${q.keywords.map(k => `<span class="tag">${esc(k)}</span>`).join("")}</div>` : ""}
    <textarea class="field essay" id="essayin" spellcheck="false" autocorrect="off" placeholder="${q.part === "trans" ? "在這裡寫你的英文譯文…" : "在這裡寫你的短文…"}" ${sub ? "readonly" : ""}>${esc(txt)}</textarea>
    <div class="muted tnum" id="wc" style="font-size:13.5px">${wcount(txt)} 字（建議 ${q.minWords || 50} 字以上）</div>
    ${fin ? `<div class="muted" style="font-size:13.5px">正式考：寫好直接作答下一題。和正式考試一樣，參考${q.part === "trans" ? "譯文" : "範文"}交卷後才能在解析看。</div>` : !sub ? `<div class="row"><button class="btn primary" data-act="essay-submit">寫好了，看範文和檢查表</button></div>` : `
    <div class="model"><div class="step-label">${q.part === "trans" ? "參考譯文" : "參考範文"}</div><div class="ptext" style="font-size:16px">${paraHTML(q.model)}</div></div>
    ${q.exp && q.gi ? `<div class="muted" style="font-size:14px">${esc(q.exp)}</div>` : ""}
    <div class="step-label">自我檢查</div><div class="checklist">${essayCheck(q).map((c, k) => `<label class="ck"><input type="checkbox" id="ck${k}" ${locked ? "disabled" : ""}><span>${esc(c)}</span></label>`).join("")}</div>
    ${locked ? "" : selfButtonsHTML(q, X.bank, "essay-rate")}`}`;
  }
  else if (q.type === "scramble") {
    const seq = locked ? scrSeq(a.resp) : (st.seq || []), all = q.tiles.concat(q.extra || []), pq = scrPQ(q), mark = locked ? scrMark(a.resp) : (st.mark || ""), full = seq.length === q.tiles.length && !seq.includes(null) && (!pq || !!mark);
    h += `<div class="eyebrow">${q.ctx ? "Build a Sentence：用字卡完成回應的句子" + (q.extra && q.extra.length ? "（有一張字卡用不到）" : "") : q.scrLabel || "把字卡排成正確的句子"}</div>${q.zh ? `<div class="zh">${esc(q.zh)}</div>` : ""}
    ${q.ctx ? `<div class="bs-ctx" data-ctx>${wrapWords(q.ctx, m)}</div>` : ""}
    ${q.frame ? `<div class="bs-line frame">${bsFrameHTML(q, seq, all, locked)}</div>` : `<div class="bs-line">${q.pre ? `<span class="bs-fix">${esc(q.pre)}</span>` : ""}<div class="slots ${seq.length ? "" : "empty"}">${seq.map((t, k) => `<button class="tile" data-act="slot" data-k="${k}" ${locked ? "disabled" : ""}>${esc(all[t])}</button>`).join("")}</div>${q.post ? `<span class="bs-fix">${esc(q.post)}</span>` : ""}${pq && mark ? `<span class="bs-fix scr-mark">${esc(mark)}</span>` : ""}</div>`}
    ${pq && !locked ? `<div class="row scr-p" style="gap:8px;align-items:center"><span class="step-label" style="margin:0">句尾標點：</span>${[".", "?", "!"].map(p => `<button class="btn ${mark === p ? "primary" : ""}" data-act="scr-p" data-v="${p}" aria-pressed="${mark === p}" style="min-width:52px;font-size:20px;font-weight:800">${p}</button>`).join("")}</div>${seq.length === q.tiles.length && !seq.includes(null) && !mark ? `<div class="half-note">還沒完成：句尾標點還沒選。沒選標點會降一級，最多少 ${markLoss(q)} 分。</div>` : ""}` : ""}
    ${locked ? "" : `<div class="tiles">${(st.perm || all.map((_, k) => k)).map(t => `<button class="tile ${seq.includes(t) ? "used" : ""}" data-act="tile" data-k="${t}">${esc(all[t])}</button>`).join("")}</div>
    <div class="row"><button class="btn ghost" data-act="scr-reset">清除</button><button class="btn primary" data-act="submit" ${full ? "" : "disabled"}>確認</button></div>`}`;
  }
  else if (q.type === "match") {
    const PC = Array(6).fill("var(--accent)");
    const pairs = locked ? a.resp : (st.pairs || {}); const perm = st.perm || (a && a.perm) || q.right.map((_, k) => k);
    const rightOwner = {}; Object.entries(pairs).forEach(([l, r]) => { if (r !== undefined && r !== null) rightOwner[r] = +l; });
    h += `<div class="stem" style="font-size:17px">${esc(q.stem)}</div><div class="muted" style="font-size:13.5px">先點左邊，再點右邊配成一對；點已配對的項目可以取消。</div>
    <div class="match"><div class="col">${q.left.map((l, k) => {
      const r = pairs[k]; const has = r !== undefined && r !== null; let cls = "mitem";
      if (locked) cls += r === k ? " ok" : " no"; else if (st.selL === k) cls += " sel";
      return `<button class="${cls}" data-act="m-left" data-k="${k}" ${locked ? "disabled" : ""}>${has ? `<span class="mk" style="background:${PC[k % 6]}">${k + 1}</span>` : `<span class="mk" style="background:var(--ink-3)">${k + 1}</span>`}<span data-ctx>${wrapWords(l, m)}</span></button>`;
    }).join("")}</div><div class="col">${perm.map(r => {
      const owner = rightOwner[r]; const has = owner !== undefined; let cls = "mitem";
      if (locked) cls += owner === r ? " ok" : " no";
      return `<button class="${cls}" data-act="m-right" data-k="${r}" ${locked ? "disabled" : ""}>${has ? `<span class="mk" style="background:${PC[owner % 6]}">${owner + 1}</span>` : ""}<span data-ctx>${wrapWords(q.right[r], m)}</span></button>`;
    }).join("")}</div></div>
    ${locked ? "" : `<div class="row"><button class="btn ghost" data-act="m-reset">清除</button><button class="btn primary" data-act="submit" ${Object.values(pairs).filter(v => v !== undefined && v !== null).length === q.left.length ? "" : "disabled"}>確認配對</button></div>`}`;
  }
  else if (q.type === "error") {
    const toks = q.sent.split(" "); const sel = locked ? a.resp.tok : st.tok;
    h += `<div class="step-label">① 點出句子中錯誤的那個字</div><div class="err-sent">${toks.map((t, k) => {
      let cls = "etok"; if (locked) { if (k === q.wrong) cls += " ok"; else if (k === sel) cls += " no"; } else if (k === sel) cls += " sel";
      return `<button class="${cls}" data-act="etok" data-k="${k}" ${locked ? "disabled" : ""}>${esc(t)}</button>`;
    }).join("")}</div>
    <div class="step-label">② 改成正確的字</div>
    <input class="field" id="errfix" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${sel !== undefined && sel !== null ? `把「${esc(toks[sel].replace(/[.,?!]/g, ""))}」改成…` : "先選出錯字"}" value="${esc(locked ? a.resp.fix : (st.fix || ""))}" ${locked ? "readonly" : ""}>
    ${locked ? "" : `<div class="row"><button class="btn primary" data-act="submit">確認</button></div>`}`;
  }
  return h;
}
/* 正式考模式（不公布對錯）按下確認後：顯示已作答，確認鍵改成「重新確認」 */
function blindSavedHTML(q, a) {
  return `<div class="feedback saved"><span class="fb-ic">${I.check}</span><div style="min-width:0"><b>已作答</b><p>你的答案：<b style="display:inline;color:var(--ink)">${esc(respText(q, a))}</b></p><p class="muted">交卷後才公布對錯。要修改就直接改，改完按「重新確認」（直接做下一題也會自動存）。</p></div></div>`;
}
function feedbackHTML(X, a) {
  const q = X.q;
  if (q.type === "essay" && typeof isAiQ === "function" && isAiQ(q) && a.resp && a.resp.ai) return "";   // AI 批改結果在題目卡裡
  if (q.type === "speak") return "";   // 英檢口說：狀態在題目卡裡（geptspeak.js）
  if (a.unsent && a.blindPend && q.type === "essay") return `<div class="feedback no"><span class="fb-ic">${I.x}</span><div style="min-width:0">
    <b>這題還沒有評分，暫時 0 分</b><p>${isAiQ(q) ? "AI 批改沒有完成（批改失敗，或 AI 維護中）。" : "正式卷作答時不顯示參考答案，所以這題沒有自評。"}你寫的內容已經保留下來（${wcount(a.resp && a.resp.text)} 字），參考答案在下面；要評分請按「申訴這題」請老師批改。</p></div></div>`;
  if (a.unsent && q.type === "essay") return `<div class="feedback no"><span class="fb-ic">${I.x}</span><div style="min-width:0">
    <b>這篇沒有送出${isAiQ(q) ? "批改" : "自評"}，所以是 0 分</b><p>你寫的內容已經幫你保留下來（${wcount(a.resp && a.resp.text)} 字）。覺得要重新評分，可以按下面的「申訴這題」請老師看。</p>
    <p class="muted">${isAiQ(q) ? "字數太少，AI 沒辦法批改（至少要 5 個字）。" : "下次寫完一定要先按「寫好了，看範文和檢查表」，再按交卷。"}</p></div></div>`;
  if (q.type === "speak" || q.type === "essay") { const p = ptsOf(q, X.bank, a), m = maxPts(q, X.bank);
    const part = rvState(X, a) === "part"; return `<div class="feedback ${part ? "part" : a.correct ? "ok" : "no"}"><span class="fb-ic">${part ? RV_HALF : a.correct ? I.check : I.x}</span><div style="min-width:0"><b>自評 ${p} / ${m} 分</b><p>${esc(levelDesc(q, X.bank, p))}</p>${q.gi || q.models ? "" : `<p>${esc(transParts(q).exp)}</p>`}</div></div>`; }   // 英檢中級、托福 Email 的說明已經印在範文下面
  const cn = (q.type === "trans" || q.type === "rewrite") && !a.correct ? caseNote(q, a.resp) : "";
  const tn = a.correct || a.tmark ? "" : typedNote(X, a.resp);
  const extra = tn ? `<div class="diff"><div><b>${esc(tn)}。</b></div></div>` : a.punct && !a.correct && !a.tmark ? `<div class="diff"><div><b>句尾標點少了或用錯，扣 1 分（得 1 / 2 分）。</b>其他都對；官方評分「有小錯誤但不影響理解」給 1 分。</div></div>` : cn ? `<div class="diff"><div><b>大小寫有錯：</b>${esc(cn)}</div></div>` : (q.type === "trans" || q.type === "rewrite") && !a.correct ? diffHTML(q, a.resp) : "";
  const canClaim = (q.type === "trans" || q.type === "rewrite") && !a.correct && !a.claim && !a.self && !a.punct;
  const self = canClaim ? `<div class="muted" style="font-size:13.5px;margin-top:10px">標準答案只列出常見寫法。如果你覺得自己的寫法也對：</div><button class="btn" data-act="claim" style="margin-top:6px">我覺得我寫的也對</button>`
    : a.claim ? `<div class="muted" style="font-size:13.5px;margin-top:8px">已反應給老師，這題先給你分數；老師批改後可能會調整。</div>` : "";
  const fs = rvState(X, a), part = fs === "part";
  return `<div class="feedback ${part ? "part" : a.correct ? "ok" : "no"}"><span class="fb-ic">${part ? RV_HALF : a.correct ? I.check : I.x}</span><div style="min-width:0">
  <b>${a.aiSent && !a.claim && !a.self ? `AI 評分：${num(a.aiSent.score)} / 2 分` : a.claim ? "已反應：我寫的也對" : a.self ? `自評 ${ptsOf(q, X.bank, a)} / ${maxPts(q, X.bank)} 分` : part ? `部分給分：${ptsOf(q, X.bank, a)} / ${maxPts(q, X.bank)} 分` : a.correct ? ["答對了！", "正確！", "漂亮！", "沒錯！"][Math.floor(Math.random() * 4)] : "答錯了"}</b>
  ${a.correct && !a.claim ? "" : `<p>正確答案：<b style="display:inline;color:var(--ink)">${esc(correctText(q))}</b></p>`}
  <p>${esc(q.exp || "")}</p>${typeof sentAiHTML === "function" ? sentAiHTML(X, a, S && S.work[S.idx]) : ""}${extra}${self}</div></div>`;
}

/* ---------- 作答動作 ---------- */
function work(i) { return S.work[i] || (S.work[i] = {}); }
function commit(resp, el) {
  const i = S.idx, X = getQ(i), q = X.q;
  if (S.ans[i] && !S.blind) return;
  setTimeout(() => { if (typeof qbarShow === "function") qbarShow(); });   // 答完就要看得到「下一題」（F5）
  const punct = sentPunct(X, resp), correct = !punct && grade(q, resp, X.bank);
  if (S.blind) { S.ans[i] = { resp, correct, hint: false, t: Math.round(S.elapsed), sys: correct, punct }; S.ans[i].max = maxPts(q, X.bank); S.ans[i].pts = ptsOf(q, X.bank, S.ans[i]); S.tipSeen = true; save(); rerenderKeep(); if (isMC(q)) subNext(i, el === "key");
    if (!correct && !punct && typeof isGeptSent === "function" && isGeptSent(X, S)) sentAiRun(S, i);   // 英檢單句寫作：背景請 AI 再判，畫面不顯示
    // 選擇題選完自動跳下一題（最後一題留著讓學生自己按交卷；補字母整段一頁的不跳）
    if (isMC(q) && !X.group && (store.settings.autoNext || "exam") !== "off" && !(typeof lAutoOn === "function" && lAutoOn(X)) && ctSpan(i)[1] + 1 < S.qs.length) setTimeout(() => { if (S && view === "quiz" && S.idx === i) gotoQ(i + 1); }, 420);
    return; }
  S.ans[i] = { resp, correct, hint: !!(S.work[i] && S.work[i].hint), t: Math.round(S.elapsed), punct };
  S.ans[i].max = maxPts(q, X.bank); S.ans[i].pts = ptsOf(q, X.bank, S.ans[i]); S.ans[i].sys = correct;
  if (q.type === "match") S.ans[i].perm = work(i).perm;
  if (correct) { S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo); } else S.combo = 0;
  S.tipSeen = true; showHint = false;
  save();
  const sy = scrollY; render(); scrollTo(0, sy);
  if (!correct && !punct && typeof isGeptSent === "function" && isGeptSent(X, S)) sentAiRun(S, i);   // 英檢單句寫作：系統判錯時請 AI 依官方 0／1／2 分再判
  const card = $("#qcard"), R = document.querySelector(`.lsub[data-i="${i}"]`) || document;
  if (correct) {
    sfxGood(S.combo);
    if (store.settings.autoNext === "all" && isMC(q) && !X.group && ctSpan(i)[1] + 1 < S.qs.length) setTimeout(() => { if (S && view === "quiz" && S.idx === i) gotoQ(i + 1); }, 1000);   // 設定「練習答對也跳」（2026-12-14）
    let target = card;
    if (isMC(q)) target = R.querySelector(`.opt[data-k="${q.ans}"]`) || card;
    target.classList.add("pop");
    comboFX(S.combo, target);
    const cm = $("#combomini"); if (cm) { cm.style.transform = "scale(1.3)"; setTimeout(() => cm.style.transform = "", 220); }
  } else {
    sfxBad();
    const t = isMC(q) ? R.querySelector(`.opt[data-k="${resp}"]`) : card;
    if (t) t.classList.add("shake");
  }
  const fb = R.querySelector(".feedback"); if (fb) fb.classList.add("fresh");   // 只有剛作答時播一次
  if (fb && fb.getBoundingClientRect().bottom > innerHeight - 90) {
    fb.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "center" });
    setTimeout(qbarShow, 700);   // 自動捲到解析不算在讀文章：「下一題」要留著（小手機、解析很長時）
  }
  if (isMC(q)) subNext(i);
}
function submitCurrent() {
  const i = S.idx, q = getQ(i).q, w = work(i);
  if (q.type === "spell") { const v = $("#spellin").value.trimEnd(); if (!v) { toast("先填入字母"); return; } commit(v); }
  else if (q.type === "trans" || q.type === "rewrite") { const v = $("#transin").value.trim(); if (!v) { toast("先輸入英文句子"); return; } commit(v); }
  else if (q.type === "gap") { const v = $("#gapin").value.trimEnd(); if (!v) { toast("先填入答案"); return; } commit(v); }
  else if (q.type === "msel") { if ((w.picks || []).length) commit(w.picks.slice().sort((x, y) => x - y)); }
  else if (q.type === "order") { if ((w.pick || []).length === q.items.length) commit(w.pick.slice()); }
  else if (q.type === "scramble") { if ((w.seq || []).length === q.tiles.length && !w.seq.includes(null) && (!scrPQ(q) || w.mark)) commit(scrPQ(q) ? w.seq.concat(w.mark) : w.seq.slice()); }
  else if (q.type === "match") { const arr = q.left.map((_, k) => w.pairs[k]); if (arr.every(v => v !== undefined && v !== null)) commit(arr); }
  else if (q.type === "error") {
    if (w.tok === undefined || w.tok === null) { toast("先點出錯誤的字"); return; }
    const v = $("#errfix").value.trimEnd(); if (!v) { toast("輸入改正後的字"); return; }
    commit({ tok: w.tok, fix: v });
  }
}
/* 細項、題型預設收起，標題列有顯眼的「展開」鈕（2026-12-14 Allen） */
function foldHTML(key, label, on, all, inner) {
  return `<details class="opt-block fold" data-key="fold-${key}"><summary><span class="fold-l">${label}</span><span class="fold-s">已選 ${on} / ${all}</span><span class="fold-btn"><span class="fo">展開</span><span class="fc">收起</span> ▾</span></summary>${inner}</details>`;
}
/* 首頁改題型、題數、考卷：只換「設定」那一塊，不重畫整頁（以前每點一下整頁重畫、鍵盤焦點跑掉；2026-12-27 F21） */
function selRedraw() { save(); if (view === "home" && typeof cvPanelSwap === "function" && cvPanelSwap()) return; rerenderKeep(); }
/* 重畫前記住焦點在哪顆按鈕，重畫後放回去（作答頁不放：那裡的 Enter、字母鍵另有用途） */
function focusKey() {
  const f = document.activeElement; if (view === "quiz" || !f || !f.closest || !f.closest("#app") || !f.dataset || !f.dataset.act) return null;
  return `${f.tagName.toLowerCase()}${Object.entries(f.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, c => "-" + c.toLowerCase())}="${CSS.escape(v)}"]`).join("")}`;
}
function focusBack(key) { if (!key || document.activeElement && document.activeElement !== document.body) return; const t = document.querySelector("#app " + key); if (t && !t.disabled) t.focus({ preventScroll: true }); }
function rerenderKeep() {
  const fkey = focusKey();
  const sy = scrollY, keep = {};
  // 正在打字的輸入框：重畫後把游標、選取範圍、框內捲動位置放回去（例如聽力播完、AI 批完時還在填答案，2026-12-25）
  const f0 = document.activeElement, fsel = f0 && f0.matches && f0.matches("#app input, #app textarea") ? f0.id ? "#" + f0.id : f0.dataset.j ? `.${f0.classList[0]}[data-j="${f0.dataset.j}"]` : "" : "";
  const f1 = fsel ? { v: f0.value, a: f0.selectionStart, b: f0.selectionEnd, top: f0.scrollTop, ro: f0.readOnly } : null;
  const imgs = {}; document.querySelectorAll("#app img").forEach(m => { if (m.complete && m.naturalWidth) (imgs[m.getAttribute("src")] || (imgs[m.getAttribute("src")] = [])).push(m); });
  const keyOf = (d, k) => d.id || d.dataset.key || d.dataset.who || d.dataset.group || "d" + k;
  document.querySelectorAll("#app details").forEach((d, k) => keep[keyOf(d, k)] = d.open);
  render();
  document.querySelectorAll("#app details").forEach((d, k) => { const key = keyOf(d, k); if (key in keep) d.open = keep[key]; });
  // 已經載入的圖沿用原本那一張：新的圖要等一下才有高度，頁面會先縮短、被捲回上面
  document.querySelectorAll("#app img").forEach(m => { const o = (imgs[m.getAttribute("src")] || []).shift(); if (o) { o.className = m.className; o.style.cssText = m.style.cssText; m.replaceWith(o); } });
  if (view === "quiz") essayFit();
  if (f1 && document.activeElement !== f0) { const t = document.querySelector("#app " + fsel);
    if (t && t.readOnly === f1.ro) { if (!t.readOnly && t.value !== f1.v) t.value = f1.v; t.focus({ preventScroll: true }); try { t.setSelectionRange(f1.a, f1.b); } catch (e) { } t.scrollTop = f1.top; } }
  focusBack(fkey);
  scrollTo(0, sy);
}
/* 正式考：這題存過、又沒有改，確認鍵顯示「已確認」（不能按）；改過才變成「重新確認」（2026-12-27 F16） */
function confirmSync() {
  if (!S || view !== "quiz" || !S.blind || grpPage(S.idx)) return;
  const a = S.ans[S.idx], b = document.querySelector('#qcard [data-act="submit"]'); if (!a || !b) return;
  const r = draftResp(S.idx), same = r !== undefined && JSON.stringify(r) === JSON.stringify(a.resp);
  if (same) { b.dataset.ok = "1"; b.disabled = true; b.textContent = "已確認"; b.classList.remove("primary"); }
  else { if (b.dataset.ok) { b.disabled = false; delete b.dataset.ok; } b.textContent = "重新確認"; b.classList.add("primary"); }
}
/* 作答頁最上面的「第幾題・已答幾題」：只換數字，不重畫題目 */
function quizMetaSync() {
  if (!S || view !== "quiz") return; const n = answeredCount();
  document.querySelectorAll(".qtop .mt-l, .qtop .mt-s").forEach(e => { e.textContent = e.textContent.replace(/已答 \d+/, "已答 " + n); });
  const b = document.querySelector(".qtop .bar i"); if (b) b.style.width = n / qTotal() * 100 + "%";
}
/* 「做完才公布答案」的卷子（S.blind）：離開一題時自動存檔，不用每題按確認。
   2026-11-26 Allen：反正最後才公布分數，填空寫完直接按下一題就好。作文不在此列（要按「送出批改」才會送 AI）。 */
/* 這一題寫好、還沒存進 ans 的答案（正式考模式離開一題時自動存） */
function draftResp(i, sess = S) {
  const X = getQ(i, sess); if (!X) return;
  const q = X.q, w = (sess.work || {})[i] || {};
  let resp;
  if (["trans", "rewrite", "spell", "cword", "gap"].includes(q.type)) { const t = q.type === "trans" || q.type === "rewrite" ? String(w.val || "").trim() : String(w.val || "").trimEnd(); if (t && t !== q.start) resp = t; }   // 只有網站幫忙寫好的開頭不算作答
  else if (q.type === "mc" && Number.isInteger(w.cf) && w.cf >= 0 && w.cf < q.opts.length) resp = w.cf;   // 文意選填、篇章結構：填進空格、還沒對答案的（clozefill.js）
  else if (q.type === "msel") { if ((w.picks || []).length) resp = w.picks.slice().sort((x, y) => x - y); }
  else if (q.type === "error") { const f = String(w.fix || "").trimEnd(); if (w.tok !== undefined && w.tok !== null && f) resp = { tok: w.tok, fix: f }; }
  else if (q.type === "scramble") { if ((w.seq || []).length === q.tiles.length && !w.seq.includes(null)) resp = scrPQ(q) ? w.seq.concat(w.mark || "") : w.seq; }
  else if (q.type === "match") { const arr = q.left.map((_, k) => (w.pairs || {})[k]); if (arr.every(v => v !== undefined && v !== null)) resp = arr; }
  else if (q.type === "order") { if ((w.pick || []).length === q.items.length) resp = w.pick.slice(); }   // 排順序：以前漏了，排好沒按確認就離開會變成沒作答
  return resp;
}
function autoSave(i, force) {
  if (!S || !S.blind && !force) return;
  const X = getQ(i); if (!X) return;
  const q = X.q, w = S.work[i] || {}, resp = draftResp(i);
  if (resp === undefined || !S.ans[i] && halfDone(i)) return;   // 還沒完成的先留在草稿，交卷時才存（saveDrafts）
  const cur = S.ans[i]; if (cur && JSON.stringify(cur.resp) === JSON.stringify(resp)) return;   // 沒改就不用重存
  const punct = sentPunct(X, resp);
  const a = { resp, correct: !punct && grade(q, resp, X.bank), hint: !!w.hint, t: Math.round(S.elapsed), max: maxPts(q, X.bank), punct };
  a.sys = a.correct; a.pts = ptsOf(q, X.bank, a); S.ans[i] = a; save();
  if (!a.correct && !punct && typeof isGeptSent === "function" && isGeptSent(X, S)) sentAiRun(S, i);
}
/* 英檢正式模擬卷的聽力：英檢是紙本考試，可以回到前面的題目改答案，但錄音只播一遍（2026-12-14 Allen，原本 12-13 是不能回去）。
   S.lMax＝聽力目前播到第幾題；比它前面的題目、或已經離開過的題目（w.lDone）不再播放、不再倒數（tts.js 的 lAutoTick）。 */
function geptListenIsL(k) { const g = getQ(k); return !!g && /^gept/.test(g.bank && g.bank.id || "") && g.q.type === "listen"; }
function geptListenLeave(i) {
  if (!S || !S.mock || !geptListenIsL(i)) return;
  const w = work(i); if (w.played) w.lDone = true;
}
/* 英檢正式模擬卷：聽力進行中用題號往後跳，跳過的聽力題就回不來了，先提醒（2026-12-13 複測） */
function geptListenSkip(n) {
  if (!S || !S.mock || n <= ctSpan(S.idx)[1] + 1) return [];
  const isL = geptListenIsL;
  if (!isL(S.idx)) return [];
  const out = [];
  for (let k = S.idx; k < n; k++) if (isL(k) && !S.ans[k] && k >= (S.lMax ?? -1) && !work(k).played) out.push(k);
  return out;
}
function gotoQ(n, force) {
  const skip = force ? [] : geptListenSkip(n);
  if (skip.length) {
    const toL = (() => { const g = getQ(n); return g && g.q.type === "listen"; })();
    sheet(`<h3>確定要跳到第 ${n + 1} 題嗎？</h3><p class="muted" style="margin:0 0 16px">聽力錄音只播一遍。跳過去之後，還沒播的 <b>${skip.length} 題聽力</b>（第 ${skip.length > 2 && skip.at(-1) - skip[0] === skip.length - 1 ? `${skip[0] + 1}～${skip.at(-1) + 1}` : skip.map(k => k + 1).join("、")} 題）就不會再播放錄音；之後還是可以回來作答，但聽不到題目。</p>
    <div class="row" style="justify-content:flex-end"><button class="btn primary" data-act="close-sheet">繼續作答聽力</button><button class="btn danger" data-act="goto-force" data-i="${n}">還是跳過去</button></div>`);
    return;
  }
  autoSave(S.idx); geptListenLeave(S.idx);
  if (n === S.idx + 1) n = ctSpan(S.idx)[1] + 1;        // 補字母整段算一頁：下一題跳過這一段
  else if (n === S.idx - 1 && n >= 0) { n = ctSpan(S.idx)[0] - 1; if (n >= 0) n = ctSpan(n)[0]; } // 上一題回到上一頁的開頭（整段一頁的補字母、多益聽力題組）
  if (typeof adaptAdvance === "function" && n > S.idx) adaptAdvance(n);
  if (n < 0 || n >= S.qs.length) return;
  const pg = getQ(S.idx).group, sameGroup = pg && getQ(n).group === pg;
  S.idx = n; showHint = false; save(); animNext = true; stopReading();
  render();
  // F19：手機上同一個題組換子題時，直接停在題目，不用每次從文章開頭往下捲
  const qc = innerWidth < 900 && sameGroup && $("#qcard"), top = $(".qtop");
  window.scrollTo({ top: qc ? Math.max(0, qc.getBoundingClientRect().top + scrollY - (top ? top.getBoundingClientRect().bottom + 8 : 80)) : 0 });
}
function prepWork(i) {
  const q = getQ(i).q, w = work(i);
  if (q.type === "scramble" && !w.perm) { const n = q.tiles.length + (q.extra || []).length; let p; do { p = shuffle([...Array(n).keys()]); } while (n > 2 && p.every((v, k) => v === k)); w.perm = p; }
  if (q.type === "match" && !w.perm) { let p; do { p = shuffle(q.right.map((_, k) => k)); } while (p.some((v, k) => v === k) && Math.random() < .9); w.perm = p; w.pairs = w.pairs || {}; }
}

/* ---------- 交卷 ---------- */
/* 寫了字但還沒送出的題目（作文、翻譯、改寫、拼字）。
   2026-11-26：有學生寫了 10 分鐘的作文沒按「送出批改」就交卷，文字整個消失、拿 0 分。
   草稿本來就有即時存在 S.work[i].val，但 finish() 沒有寫進 ans，而交卷後暫存會被刪掉。 */
function draftIdx() {
  return S.qs.map((_, i) => i).filter(i => {
    if (S.ans[i]) return false;
    const X = getQ(i); if (!X) return false;
    const t = X.q.type; if (t !== "essay") return draftResp(i) !== undefined;   // 選好、排好但沒按確認的（多選、重組、配對、挑錯、補字母）也算，交卷時照常判分
    if (t === "essay" && S.blind && !(typeof isAiQ === "function" && isAiQ(X.q))) return false;   // 正式卷不用 AI 的作文：沒有送出鍵，交卷時直接存起來（saveDrafts）
    return wcount(((S.work[i] || {}).val) || "") >= 1;
  });
}
/* 交卷時把草稿存起來：客觀題照常判分，作文存文字、0 分並進「待批改」讓老師補給分 */
/* AI 維護中（aipause.js）按了送出、沒有 AI 結果的作文：不擋交卷，存成「還沒評分」（blindPend），解析看參考答案、可申訴 */
const aiHeld = i => { const w = (S.work || {})[i] || {}; return !!(w.submitted && w.aiErr === "ai paused"); };
function saveDrafts() {
  draftIdx().forEach(i => {
    const X = getQ(i), q = X.q, txt = q.type === "essay" ? String((S.work[i] || {}).val || "").trim() : draftResp(i);
    const max = maxPts(q, X.bank);
    if (q.type === "essay") S.ans[i] = { resp: { text: txt }, correct: false, hint: false, t: Math.round(S.elapsed), unsent: true, max, pts: 0, ...(S.blind || S.mock || wcount(txt) >= 5 ? { blindPend: true } : {}) };
    else { const correct = grade(q, txt, X.bank); const a = { resp: txt, correct, hint: !!(S.work[i] || {}).hint, t: Math.round(S.elapsed), unsent: true, max };
      a.pts = ptsOf(q, X.bank, a); S.ans[i] = a; }
  });
}
function askFinish() {
  autoSave(S.idx);   // 最後一題寫完直接按交卷也要存
  if (typeof adaptPending === "function" && adaptPending()) { gotoQ(S.qs.length); return; }
  // 2026-12-24 Allen：寫了沒送的作文、翻譯，按交卷就自動送批改（finishGo），不再要學生回去按；只有字數太少、AI 沒辦法批改的作文才先提醒
  const ready = i => getQ(i).q.type !== "essay" || typeof essayReady === "function" && essayReady(S, i) && (S.mock || !(typeof aiPausedNow === "function" && aiPausedNow())), drafts = draftIdx();
  const dr = drafts.filter(i => !aiHeld(i) && !ready(i));
  const blank = S.qs.map((_, i) => i).filter(i => !S.ans[i] && !aiHeld(i) && !drafts.includes(i)), left = blank.length;   // 寫好還沒送的、AI 維護中保留的作文不算沒作答
  const half = S.qs.map((_, i) => i).filter(i => halfDone(i)), halfT = half.map(i => { const q = getQ(i).q, t = halfDone(i); return `<li><button class="fin-no" data-act="goto" data-i="${i}">第 ${i + 1} 題</button>${t}，${t.includes("標點") ? `直接交卷最多會少 <b>${markLoss(q)} 分</b>` : "直接交卷會算沒作答"}</li>`; }).join("");
  const none = blank.filter(i => !half.includes(i)), nos = l => `<div class="fin-nos">${l.map(i => `<button class="fin-no" data-act="goto" data-i="${i}">${i + 1}</button>`).join("")}</div>`;   // 全部列出來，點了就回到那一題（2026-12-27 F14）
  const rest = (half.length ? `<p class="fin-t"><b>${half.length} 題還沒完成</b></p><ul class="wl-steps" style="margin:0">${halfT}</ul>` : "") + (none.length ? `<p class="fin-t"><b>${none.length} 題沒作答</b>（點題號可以回去寫）</p>${nos(none)}` : "");
  if (dr.length) {   // 先擋這個：有寫字但沒送出，直接交卷會拿 0 分
    const ai = i => typeof isAiQ === "function" && isAiQ(getQ(i).q);
    const list = dr.map(i => { const q = getQ(i).q; return `<li>第 ${i + 1} 題（${esc(q.label || TYPE_LABEL[getQ(i).ftype] || "")}）：${ai(i) && wcount((S.work[i] || {}).val) < 5 ? `只寫了 <b>${wcount((S.work[i] || {}).val)}</b> 個字，AI 沒辦法批改（至少要 5 個字）` : `寫了 <b>${wcount((S.work[i] || {}).val)}</b> 個字，還沒${ai(i) ? "自評（AI 批改維護中，按「寫好了，送出」就能對照範文自評）" : "送出"}`}</li>`; }).join("");
    sheet(`<h3>有 ${dr.length} 題${dr.every(i => ai(i) && wcount((S.work[i] || {}).val) < 5) ? "寫得太少" : "還沒送出"}</h3>
    <ul class="wl-steps" style="margin:0 0 4px">${list}</ul>
    ${rest}
    <p class="muted" style="font-size:13.5px;margin:10px 0 0">直接交卷的話，這些題目會以 <b>0 分</b>計算，你寫的內容會保留在紀錄裡。</p>
    <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn primary" data-act="goto-draft" data-i="${dr[0]}">回去寫（第 ${dr[0] + 1} 題）</button></div>
    <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn" data-act="close-sheet">繼續作答</button><button class="btn danger" data-act="finish-now">還是交卷</button></div>`);
    return;
  }
  if (!none.length && !half.length) return finishGo();
  sheet(`<h3>${none.length ? `還有 ${none.length} 題沒作答` : `有 ${half.length} 題還沒完成`}</h3>${none.length && !half.length ? nos(none) : rest}<p class="muted" style="margin:12px 0 16px">${none.length ? "點題號可以回去寫。沒作答的題目會算錯，" : ""}要現在交卷嗎？</p>
  <div class="row" style="justify-content:flex-end"><button class="btn" data-act="close-sheet">繼續作答</button><button class="btn primary" data-act="finish-now">交卷</button></div>`);
}
/* 最長連續答對：依題目順序和最後的答案計算（正式考模式作答時不累計 combo，舊紀錄也靠這個補算） */
function streakOf(att) {
  let run = 0, best = 0;
  (att.qs || []).forEach((_, i) => { const a = (att.ans || {})[i]; if (a && a.correct) { run++; if (run > best) best = run; } else run = 0; });
  return best;
}
function attCombo(att) { return num(Math.max(num(att.maxCombo), att.kind === "vocab" ? 0 : streakOf(att))); }
/* 學生專區：答錯的題目把正確答案的單字加進這次的生字表（中文選項的題目用題目的英文字） */
function addMissedWords(sess) {
  sess.qs.forEach((r, i) => {
    const a = sess.ans[i]; if (a && a.correct) return;
    const q = getQ(i, sess).q; const cands = [];
    if (q.type === "mc") cands.push(q.opts[q.ans], q.stem); else if (q.type === "spell") cands.push(q.ans); else if (q.type === "scramble") cands.push(...q.tiles);
    else if (q.type === "listen") cands.push(q.opts[q.ans], ...q.script);   // 聽力：唸的那個字（整句會被下面的字數檢查擋掉）
    cands.forEach(c => {
      if (typeof c !== "string" || !/^[A-Za-z][A-Za-z' -]*$/.test(c.trim()) || c.trim().split(/\s+/).length > 2) return;
      const surface = c.trim(), lk = lookup(surface), k = lk && lk.key && DICT[lk.key] ? lk.key : surface.toLowerCase(), e = DICT[k];
      if (!e || sess.words[k]) return;
      const ctx = q.type === "scramble" && q.frame ? bsFill(q, q.tiles) : typeof q.stem === "string" && q.stem.includes("___") && !/[\u3400-\u9fff]/.test(q.stem) && (q.stem.match(/[A-Za-z]{2,}/g) || []).length >= 3 ? q.stem.replace(/\s*\([^)]*\)/, "").replace("___", surface) : "";
      sess.words[k] = { k, pos: e.pos, zh: e.zh, ctx, surface, q: i, missed: true };
    });
  });
}
/* 確定要交卷：先把還沒送的作文、翻譯送批改並等結果（aigrade.js 的 essaysThenFinish），再真的交卷 */
function finishGo() { if (typeof essaysThenFinish === "function") essaysThenFinish(); else finish(); }
let justFinished = null;   // 剛交卷的那份：結果頁才顯示經驗值、任務、解鎖（card.js）
function finish() {
  if (typeof essayAdopt === "function") essayAdopt(S);   // 正式卷：背景批好的作文結果放進答案
  autoSave(S.idx); saveDrafts();   // 保底：沒送出的草稿也要存進紀錄，不然文字會消失（2026-11-26）
  const late = typeof lateOf === "function" ? lateOf(S) : null;   // 「不等了，直接交卷」：還在批改的題目，批完再補進總分（aigrade.js 的 lateDone）
  const P = attPoints(S), total = P.t, ok = P.s;   // 依官方配分：客觀題 1 分、單句寫作 2 分、作文與口說 5 分
  const att = {
    id: S.id, optv: S.optv, who: S.who || "未署名", kind: S.kind, title: S.title, banks: S.banks, date: Date.now(), duration: Math.round(S.elapsed),
    qs: S.qs, ans: S.ans, words: S.words, maxCombo: Math.max(S.maxCombo, S.blind ? streakOf(S) : 0), score: ok, total,
    hints: Object.values(S.work).filter(w => w.hint).length, ...(late ? { late } : {})
  };
  if (S.quick) att.quick = 1;   // 註冊完的快速練習（quickstart.js）：結果頁顯示「接下來」
  store.attempts.unshift(att); justFinished = att.id;
  // 單字本（要在上傳之前做：答錯自動加的字、例句才會一起傳上去，別台才看得到）
  try {
  if (studentBankOf(S)) addMissedWords(S);
  const VB = store.vocab[att.who] || (store.vocab[att.who] = {}); vocabBook(att.who);
  Object.values(S.words).forEach(w => {
    if (!w.ph && (!w.ctx || /^[a-z]/.test(w.ctx))) { try { w.ctx = [optionCtx(w, S), exampleOf(w.k), w.ctx].find(x => x && isSent(x)) || w.ctx || ""; } catch (e) { console.warn(e); } }
    const v = VB[w.k] || (VB[w.k] = { k: w.k, pos: w.pos, zh: w.zh, ph: !!w.ph, surf: w.surf || null, n: 0, ctx: [], ok: 0, miss: 0, first: Date.now() });
    v.n++; v.last = Math.max(Date.now(), num((((store.wmark || {})[att.who] || {})[w.k] || {}).t) + 1); if (w.ctx && !v.ctx.includes(w.ctx)) v.ctx.unshift(w.ctx); v.ctx = v.ctx.slice(0, 3);
  });
  if (S.kind === "vocab") S.qs.forEach((q, i) => { const v = VB[q.word]; const a = S.ans[i]; if (v && a) a.correct ? v.ok++ : v.miss++; });
  } catch (e) { console.warn(e); }
  if (typeof onAttemptSaved === "function") { try { onAttemptSaved(att); } catch (e) { } }
  store.sessions = store.sessions.filter(x => x.id !== S.id); S = null; save(true);
  go("result", att.id);
}

/* ================= 單字 ================= */
const OPT_SEL = ".opts, .opt-main, .mitem, .order-item, .tile, .cf-o";
function sentenceOf(el, word) {
  const r = sentenceOf0(el, word);
  if (el.closest(OPT_SEL) && r.split(/\s+/).length >= 4 && !isSent(r)) return "";   // 選項只是半句話（without harming the environment）：一樣等交卷時找完整的句子
  // 點的是選項裡的字（例如只有 "kept"、"rural"）：找文章或題目裡有這個字的句子；題目有空格就把字填進去（2026-12-13）
  if (r.split(/\s+/).length < 4) {
    const wre = new RegExp("\\b" + String(word).replace(/[^a-z'-]/gi, "") + "\\b", "i");
    const txt = sel => [...document.querySelectorAll(sel)].map(x => x.textContent.replace(/\s+/g, " ").trim()).join(" ");
    const sents = t => t.match(/[^.!?]+[.!?"”]*/g) || [];
    const hit = [txt(".passage"), txt("#qcard .stem")].flatMap(sents).map(x => x.trim()).find(x => wre.test(x) && x.split(/\s+/).length >= 4);
    if (hit) return hit.slice(0, 180);
    if (el.closest(OPT_SEL)) return "";   // 選項裡的單字：交卷時再找例句（words.js 的 optionCtx、exampleOf）；不能直接填進空格，填到錯的選項會變成錯的句子
  }
  return r;
}
function sentenceOf0(el, word) {
  const box0 = el.closest("[data-ctx]"); if (!box0) return "";
  const box = box0.cloneNode(true);
  box.querySelectorAll(".spk").forEach(x => x.remove());
  box.querySelectorAll(".blank:not(.filled)").forEach(x => x.textContent = "___");
  box.querySelectorAll(".cz").forEach(x => x.textContent = " ___ ");
  box.querySelectorAll(".ins-mk,.ins-sent").forEach(x => x.remove());
  const txt = box.textContent.replace(/\s+/g, " ").trim();
  const sents = txt.match(/[^.!?]+[.!?"]*/g) || [txt];
  const re = new RegExp("\\b" + word.replace(/[^a-z'-]/gi, "") + "\\b", "i");
  return (sents.find(s => re.test(s)) || txt).trim().slice(0, 180);
}
/* 題組整組一頁：這個字是在哪一小題點的 */
const qOfEl = el => { const x = el.closest(".lsub[data-i],.rsub[data-i]"); return x ? +x.dataset.i : S.idx; };
function markPhrase(el) {
  const k = el.dataset.p, ph = PHR[k]; const grp = el.dataset.g;
  const parts = [...document.querySelectorAll(`[data-g="${grp}"]`)];
  const surf = parts.map(x => x.textContent);
  if (!S.words[k]) {
    S.words[k] = { k, pos: "phr.", zh: ph.zh, ph: true, surf, ctx: sentenceOf(el, surf[0]), surface: surf.join(" "), q: S.idx };
    document.querySelectorAll(`[data-p="${CSS.escape(k)}"]`).forEach(x => x.classList.add("marked"));
    save();
  }
  showPop(el, k, true, true);
}
function markWord(el) {
  if (el.dataset.p && !el._single) return markPhrase(el);
  const k = el.dataset.k; const surface = el.textContent;
  const r = lookup(surface) || { key: k, entry: DICT[k] };
  const e = r.entry || DICT[k];
  const has = !!S.words[k];
  if (!has) {
    S.words[k] = { k, pos: e ? e.pos : "", zh: e ? e.zh : "（字典未收錄）", ctx: sentenceOf(el, surface), surface, q: qOfEl(el) };
    document.querySelectorAll(`.w[data-k="${CSS.escape(k)}"]`).forEach(x => x.classList.add("marked"));
    save();
  }
  showPop(el, k, true);
}
/* 學生專區考卷的單字表（bank.vocab → bankstudent.js 的 WORDLISTS，轉成字典原形）：考試中點到這些字不顯示中文、詞性（其他字照常）；單字練習的干擾選項也從這裡挑 */
const paperWordsCache = {};
function paperWords(bid) {
  if (paperWordsCache[bid]) return paperWordsCache[bid];
  const b = bankById(bid), set = new Set();
  (b && b.vocab ? wordListOf(b.vocab) : []).forEach(w => { const r = lookup(w); set.add(r && DICT[r.key] ? r.key : w.toLowerCase()); });
  return paperWordsCache[bid] = set;
}
const studentBankOf = sess => sess && (sess.banks || []).map(bankById).find(b => b && b.student) || null;
let popEl = null;
function showPop(el, k, inSession, isPh) {
  closePop(); popEl = el;
  let e = (isPh ? PHR[k] : DICT[k]) || (inSession && S.words[k]) || { pos: "", zh: "（字典未收錄）" };
  const sb = inSession && view === "quiz" && studentBankOf(S);
  if (sb && paperWords(sb.id).has(k)) e = { pos: "", zh: "考試範圍的字：交卷後才看得到中文" };   // 學生專區考試中：不洩漏範圍內單字的意思
  const p = document.createElement("div"); p.className = "wpop glass"; p.id = "wpop";
  const marked = inSession && S.words[k];
  p.innerHTML = `<div class="wh"><div><span class="ww">${esc(k)}</span><span class="wpos">${esc(e.pos)}</span></div><button class="speak" data-act="speak" data-w="${esc(k)}" aria-label="發音">${I.speaker}</button></div>
  <div class="wzh">${esc(e.zh)}</div>
  ${isPh ? `<div class="muted" style="font-size:13px;margin:-4px 0 10px">片語・整組加入</div>` : ""}
  ${inSession ? `<div class="wact">${marked ? `<span class="tag mark-tag">已加入生字表</span><button class="btn ghost" data-act="w-unmark" data-k="${esc(k)}">移除</button>` : ""}${isPh ? `<button class="btn ghost" data-act="w-single">只加「${esc(el.textContent)}」</button>` : ""}<button class="btn ghost" data-act="w-close" style="margin-left:auto">關閉</button></div>` : ""}`;
  document.body.appendChild(p);
  const r = el.getBoundingClientRect(); const pr = p.getBoundingClientRect();
  // 2026-12-13 F10：不超出題目卡片左右；選項裡的字優先放在上方，不蓋住下面的選項
  const card = el.closest("#qcard, .card"), cr = card && card.getBoundingClientRect();
  const lo = cr && cr.width >= pr.width + 8 ? Math.max(12, cr.left + 4) : 12, hi = cr && cr.width >= pr.width + 8 ? Math.min(innerWidth - 12, cr.right - 4) : innerWidth - 12;
  let left = Math.min(Math.max(lo, r.left + r.width / 2 - pr.width / 2), hi - pr.width);
  const above = r.top - pr.height - 10, below = r.bottom + 10, inOpt = !!el.closest(".opts, .order-list, .tiles, .match, .cf-pool");
  let top = inOpt && above >= 12 ? above : below;
  if (top + pr.height > innerHeight - 90) top = Math.max(12, above);
  p.style.left = left + "px"; p.style.top = top + "px";
}

/* ---------- 單字練習生成 ---------- */
/* 干擾選項 distractors 在 words.js */
function makeDrill(words, max, pool) {
  words = foldWords(words).filter(w => w.pos !== "×"); pool = pool || words.map(w => w.k);   // 解釋一律用現在的字典
  const items = [];
  const kinds = ["en2zh", "ctx", "zh2en", "spell"];
  const list = shuffle(words);
  const per = list.length < 6 ? 2 : 1, last = lastKinds(words.map(w => w.k));
  const diff = L => new Set(L).size > 1, P0 = p => String(p || "").split(/[./]/)[0];
  list.forEach((w, wi) => {
    const ph = !!(w.ph || PHR[w.k]);
    const e = { w: w.k, pos: w.pos, zh: zhPlain(w.zh) }, full = w.ctx || (ph ? "" : exampleOf(w.k)), form = ph ? "" : (f => f.length > 1 && f === f.toUpperCase() && w.k !== w.k.toUpperCase() ? w.k.toLowerCase() === f.toLowerCase() ? w.k : f.toLowerCase() : f)(formIn(w.k, full).replace(/['’]s$/, ""));   // 原句整個字大寫（標題、招牌）：答案用一般寫法
    const avail = ph ? ["en2zh", "zh2en"] : kinds.filter(x => x !== "ctx" || (form && (full.match(/[A-Za-z]+/g) || []).length >= 4 && full.split(new RegExp("\\b" + form + "\\b", "i")).length === 2));
    const used = last[w.k] || new Set(), ks = shuffle(avail.filter(k => !used.has(k))).concat(shuffle(avail.filter(k => used.has(k)))).slice(0, per);   // 上一輪考過的題型排後面：同一個字連兩輪會換題型
    // 提示要真的有幫助：選項的詞性、開頭字母都一樣時不拿來當提示；改用例句、字數，都沒有就不給提示（2026-12-27 F9）
    const ctx = String(full).replace(/_{3,}/g, "…"), re = new RegExp("\\b" + String(form || w.surface || w.k).replace(/[^\w' -]/g, "") + "\\b", "i"), sent = (ctx.match(/[A-Za-z]+/g) || []).length >= 4 && ctx.length <= 200 && re.test(ctx) ? ctx : "",
      sentQ = sent && (ph || form.toLowerCase() === w.k.toLowerCase()) ? sent.replace(new RegExp(re.source, "gi"), "____") : "";   // 挖空的例句：同一個字全部挖掉；句子裡是變化形（kept）、答案是原形（keep）就不用
    ks.forEach(kind => {
      const id = "v-" + uid();
      if (kind === "en2zh") {
        const ds = distractors(w.k, "zh", 3, ph, pool), opts = shuffle([e.zh, ...ds.map(x => x.zh)]);
        const hint = !ph && e.pos && diff([e.pos, ...ds.map(x => x.pos)].map(P0)) ? `詞性：${e.pos}` : sent ? `例句：${sent}` : "";
        items.push({ id, type: "mc", tag: "vocab-drill", word: w.k, zhOpts: true, stem: `What does "${w.k}" mean?`, opts, ans: opts.indexOf(e.zh), hint, exp: `${w.k}（${e.pos}）${e.zh}` });
      } else if (kind === "zh2en") {
        const ds = distractors(w.k, "w", 3, ph, pool).map(x => x.w), opts = shuffle([w.k, ...ds]);
        const hint = diff(opts.map(x => x[0].toLowerCase())) ? `開頭字母是 ${w.k[0]}` : sentQ ? `例句：${sentQ}` : !ph && diff(opts.map(x => x.length)) ? `共 ${w.k.length} 個字母` : "";
        items.push({ id, type: "mc", tag: "vocab-drill", word: w.k, stem: `「${e.zh}」的英文是哪一個？`, opts, ans: opts.indexOf(w.k), hint, exp: `${e.zh} = ${w.k}（${e.pos}）` });
      } else if (kind === "spell") {
        items.push({ id, type: "spell", tag: "vocab-drill", word: w.k, zhPrompt: `${e.zh}（${e.pos}）`, stem: "___", ans: w.k, hint: `共 ${w.k.length} 個字母${sentQ ? `。例句：${sentQ}` : w.k.length > 4 ? `，前兩個字母是 ${w.k.slice(0, 2)}` : ""}`, exp: `${w.k}（${e.pos}）${e.zh}` });
      } else {
        const surf = form;
        items.push({ id, type: "spell", tag: "vocab-drill", word: w.k, zhPrompt: `${e.zh}（${e.pos}）`, stem: ctx.replace(re, "___"), ans: surf, hint: `共 ${surf.length} 個字母${surf.length > 4 ? `，前兩個字母是 ${surf.slice(0, 2)}` : ""}`, exp: `${surf.toLowerCase() === w.k.toLowerCase() ? w.k : `${surf}（原形 ${w.k}）`}（${e.pos}）${e.zh}` });
      }
    });
  });
  let out = shuffle(items);   // 同一個字的兩題盡量不要連在一起
  for (let k = 0; k < 30 && out.some((x, i) => i && x.word === out[i - 1].word); k++) out = shuffle(items);
  return out.slice(0, max || items.length);
}
/* 每個字最近一次單字練習考過的題型（從作答紀錄看，不另外存） */
const drillKind = q => q.type === "mc" ? q.zhOpts ? "en2zh" : "zh2en" : q.stem === "___" ? "spell" : "ctx";
function lastKinds(ks) {
  const want = new Set(ks), out = {};
  store.attempts.filter(a => a.kind === "vocab").sort((a, b) => (b.date || 0) - (a.date || 0)).slice(0, 12).forEach(a => {
    const here = {}; a.qs.forEach(q => { if (q && q.word && want.has(q.word) && !out[q.word]) (here[q.word] = here[q.word] || new Set()).add(drillKind(q)); }); Object.assign(out, here); });
  return out;
}
function startDrill(words, title, who, pool) {
  if (!words.length) { toast("還沒有生字，作答時點一下不會的單字就會加入"); return; }
  let items;
  try { items = makeDrill(words, 30, pool); } catch (e) { if (typeof bugErrs !== "undefined") try { bugErrs.push(String(e && e.stack || e).slice(0, 300)); } catch (_) {} items = []; }
  if (!items.length) { toast("這些字暫時無法出成練習題，請再多加幾個生字"); return; }
  newSession(items, { kind: "vocab", who: who || store.who, title: title || "單字練習" });
}
function vocabOwner() {
  const names = Object.keys(store.vocab).filter(n => Object.keys(store.vocab[n] || {}).length);
  if (store.vocabWho && names.includes(store.vocabWho)) return store.vocabWho;
  if (names.includes(store.who)) return store.who;
  return names[0] || store.who || "未署名";
}

/* ================= 結果 / 解析 ================= */
function scoreColor(p) { return p >= .85 ? "var(--good)" : p >= .6 ? "var(--gold)" : "var(--bad)"; }
function resultHTML(id) {
  const att = cleanAtt(findAtt(id));   // 雲端或舊紀錄：數字欄位轉成數字再畫
  if (!att) return `<section class="view"><div class="glass card empty"><b>找不到這筆紀錄</b><button class="btn" data-act="tab" data-v="hist">回紀錄</button></div></section>`;
  const sl = typeof slimHTML === "function" ? slimHTML(att) : ""; if (sl) return sl;   // 精簡版：先抓完整內容（devsync.js）
  const p = attPct(att);
  const C = 2 * Math.PI * 70;
  const hintCount = Object.values(att.ans).filter(a => a.hint).length;
  // 圓圈裡只放分數和滿分；考試名稱、說明放在圓圈下面，字才不會擠
  const pc = Math.round(p * 100), raw = `${num(att.score)} / ${num(att.total)}`;
  const ring = safeHTML(() => typeof officialRing === "function" ? officialRing(att) : null) || { big: `${pc}%`, of: "", name: "", sub: pc !== Math.round((att.total ? att.score / att.total : 0) * 100) ? `官方換算 / 100・原始得分 ${raw}` : att.total !== (att.qs || []).length ? `得分 ${raw}` : `${raw} 題答對` };
  let h = `<section class="view"><div class="row" style="justify-content:space-between"><button class="btn ghost" data-act="tab" data-v="${resultBack}">${I.chevL}${resultBack === "teacher" ? "總覽" : "紀錄"}</button><span class="muted" style="font-size:14px"><span id="sync-note">${typeof syncNote === "function" ? syncNote(att) : ""}</span>${fmtDate(att.date)}</span></div>
  <div><div class="eyebrow">${att.kind === "vocab" ? "單字練習" : "作答結果"}・作答人 <span style="text-transform:none;letter-spacing:0">${esc(att.who || "未署名")}</span></div><h1 class="large-title" style="font-size:clamp(26px,5vw,36px)">${esc(att.title)}</h1></div>
  <div class="glass card res-top"><div class="ring-box"><div class="ring-score"><svg viewBox="0 0 160 160"><circle cx="80" cy="80" r="70" fill="none" stroke="var(--edge)" stroke-width="12"/>
  <circle cx="80" cy="80" r="70" fill="none" stroke="${scoreColor(p)}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C * p} ${C}"/></svg>
  <div class="lbl"><div><div class="big tnum${String(ring.big).length > 4 || /[\u4e00-\u9fff]{3}/.test(ring.big) ? " xs" : String(ring.big).length > 3 ? " sm" : ""}">${esc(ring.big)}</div>${ring.of ? `<div class="small tnum">${esc(ring.of)}</div>` : ""}</div></div></div>
  <div class="ring-cap">${ring.name ? `<b>${esc(ring.name)}</b>` : ""}<span>${esc(ring.sub)}</span></div></div>
  ${att.quick ? "" : `<div class="stats"><div class="stat"><div class="k">用時</div><div class="v">${fmtTime(att.duration)}</div></div>
  <div class="stat"><div class="k">最高 Combo</div><div class="v" style="color:var(--gold)">×${attCombo(att)}</div></div>
  <div class="stat"><div class="k">用了提示</div><div class="v">${hintCount}</div></div>
  <div class="stat"><div class="k">生字</div><div class="v">${Object.keys(att.words || {}).length}</div></div></div>`}</div>`;   // 快速練習不顯示四格數據，手機一進來就看得到「接下來」
  if (att.regrade && att.regrade.length && !(typeof isRemote === "function" && isRemote(att) && store.teacherCode)) h += `<div class="glass card regrade-card"><div class="section-h" style="margin:0"><h2>老師的批改</h2><span class="tag regrade-tag">${att.regrade.length} 題分數有調整</span></div>
    ${att.regrade.map(c => { const X = getQ(num(c.i), att); return `<button class="pend-row" data-act="rv-jump" data-i="${num(c.i)}"><span class="tag">第 ${num(c.i) + 1} 題</span><span style="flex:1;text-align:left;min-width:0">${esc(X ? tagName(X.bank, X.q.tag) : "")}<br><span class="muted" style="font-size:13px">${num(c.from)} 分 → <b style="color:${num(c.to) > num(c.from) ? "var(--good)" : "var(--bad)"}">${num(c.to)} 分</b>（滿分 ${X ? maxPts(X.q, X.bank) : "?"}）</span></span>${I.chevR}</button>`; }).join("")}</div>`;
  if (typeof lateBannerHTML === "function") h += safeHTML(() => lateBannerHTML(att));   // 還有題目在批改：批完自動補進總分
  if (typeof qsNextHTML === "function") h += safeHTML(() => qsNextHTML(att));   // 快速練習：接下來做什麼
  if (att.id === justFinished && typeof questResultHTML === "function") h += safeHTML(() => questResultHTML(att));
  if (typeof teacherResultBar === "function") h += safeHTML(() => teacherResultBar(att));
  if (!att.quick) {   // 快速練習只有幾題選擇題，換算成級分、總分會失真，只顯示答對率（2026-12-25）
  if (typeof geptLRHTML === "function") h += safeHTML(() => geptLRHTML(att));   // 英檢初試（聽力＋閱讀）估算
  if (typeof toeicHTML === "function") h += safeHTML(() => toeicHTML(att));   // 多益聽力＋閱讀估算
  if (typeof ieltsHTML === "function") h += safeHTML(() => ieltsHTML(att));   // 雅思四科 Band 估算（ielts.js）
  if (typeof geptWritingHTML === "function") h += safeHTML(() => geptWritingHTML(att));
  if (typeof geptIWritingHTML === "function") h += safeHTML(() => geptIWritingHTML(att));   // 英檢中級寫作、口說
  if (typeof gsaReportHTML === "function") h += safeHTML(() => gsaReportHTML(att));   // 英檢口說（AI 估算）
  if (typeof toeflBandHTML === "function") h += safeHTML(() => toeflBandHTML(att));
  if (typeof capHTML === "function") h += safeHTML(() => capHTML(att) + gsatHTML(att) + tcteHTML(att));   // 會考等級、學測級分（官方對照表）
  }
  // 細項分析
  if (att.kind !== "vocab") {
    const by = {}, ord = {}, paper = (att.banks || []).some(id => (bankById(id) || {}).fixed) || att.qs.some((r, i) => { const X = getQ(i, att); return X && X.bank && X.bank.tagIsType; });   // 正式模擬卷、英檢托福這類「細項就是題型」的題庫：照題型順序（聽力一、二…，2026-12-13 I6）
    att.qs.forEach((r, i) => { const X = getQ(i, att); if (!X) return; const t = tagName(X.bank, X.q.tag); if (!(t in ord)) ord[t] = (BANKS.indexOf(X.bank) + 1) * 1000 + Object.keys((X.bank || {}).tags || {}).indexOf(X.q.tag); by[t] = by[t] || [0, 0, 0, 0, false]; by[t][1]++; if (att.ans[i] && att.ans[i].correct) by[t][0]++;
      // 有部分給分的題型（作文、口說、統測重組、學測混合題、填充…）改算得分，不然 3 / 6 分只會顯示 0/1 題（2026-12-15 統測測試）
      const q = X.q, mx = maxPts(q, X.bank); by[t][2] += att.ans[i] ? ptsOf(q, X.bank, att.ans[i]) : 0; by[t][3] += mx;
      if (rubricOf(q, X.bank) || ["essay", "speak", "msel", "gap"].includes(q.type) || q.type === "scramble" && q.pts) by[t][4] = true; });
    h += `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="section-h" style="margin:0"><h2>各細項答對率</h2>${paper ? "" : `<span class="muted" style="font-size:12.5px">答對率低的排前面</span>`}</div><div class="tagbars${Object.values(by).some(x => x[4]) ? " pts" : ""}">${Object.entries(by).sort((a, b) => paper ? ord[a[0]] - ord[b[0]] : (a[1][4] ? a[1][2] / (a[1][3] || 1) : a[1][0] / a[1][1]) - (b[1][4] ? b[1][2] / (b[1][3] || 1) : b[1][0] / b[1][1])).map(([t, [o, n, g, mx, pt]]) =>
      `<div class="tb-row"><span>${esc(t)}</span><span class="track"><i style="width:${(pt ? g / (mx || 1) : o / n) * 100}%;background:${scoreColor(pt ? g / (mx || 1) : o / n)}"></i></span><span class="pct">${pt ? `${+g.toFixed(1)}/${+mx.toFixed(1)} 分` : `${o}/${n}`}</span></div>`).join("")}</div></div>`;
  }
  if (typeof writeLogsHTML === "function") h += safeHTML(() => writeLogsHTML(att));   // 寫作錯誤日誌：整份只列一次（以前每篇作文的解析裡都重複一次）
  // 單字表（單字練習本來就在練生字，沒有標記時不顯示這張卡）
  const words = Object.values(att.words || {});
  if (att.kind !== "vocab" || words.length) h += `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="section-h" style="margin:0;flex-wrap:wrap"><h2>這次的生字表</h2>
  ${words.length ? `<button class="btn primary" data-act="drill-att" data-id="${esc(att.id)}">${I.play}用這些字練習</button>` : ""}</div>
  ${words.length ? vtable(words.map(w => ({ k: w.k, pos: w.pos, zh: w.zh, ctx: w.ctx ? [w.ctx] : [] }))) : `<div class="muted">這次沒有標記生字。作答時點一下不會的單字，就會出現在這裡。</div>`}</div>`;
  // 解析
  const st = att.qs.map((_, i) => rvStateOf(att, i)), cnt = k => st.filter(x => x === k).length;
  const redo = retryIdx(att, false).length, skipN = retryIdx(att, true).length - redo, vocab = att.kind === "vocab";
  if (rvFilter !== "all" && !cnt(rvFilter)) rvFilter = "all";
  h += `<div class="section-h rv-h"><h2>完整解析</h2><div class="row rv-redo">${vocab ? "" : `${redo && skipN ? `<label class="rv-inc"><input type="checkbox" data-act="rv-skip" ${rvSkip ? "checked" : ""}>含沒作答的 ${skipN} 題</label>` : ""}${redo || skipN ? `<button class="btn" data-act="retry-wrong" data-id="${esc(att.id)}">${I.redo}${redo ? `錯題再練（${redo + (rvSkip ? skipN : 0)}）` : `沒作答的再練（${skipN}）`}</button>` : ""}`}</div></div>
  <div class="seg rv-seg" style="align-self:flex-start">${[["all", "全部", att.qs.length], ["no", RV_NAME.no], ["part", RV_NAME.part], ["skip", RV_NAME.skip], ["pend", RV_NAME.pend]].filter(([k]) => k === "all" || cnt(k)).map(([k, l, n]) => `<button data-act="rv-filter" data-v="${k}" aria-pressed="${rvFilter === k}">${l}（${n || cnt(k)}）</button>`).join("")}</div>`;
  const row = i => safeHTML(() => reviewItem(att, i), `<details class="rv" id="rv-${i}"><summary><span class="st skip">?</span><span class="tag">${i + 1}</span><span class="sum">這題的作答格式有問題，無法顯示</span></summary></details>`);
  const show = i => rvFilter === "all" || st[i] === rvFilter, runs = vocab ? [] : secRuns(att);
  // 照大題收合：題目多的一開始只列大題（標答對題數），篩選時全部打開；題型一題一換的舊卷不分組
  h += runs.length > 1 && runs.length <= att.qs.length * .6 ? runs.map((r, k) => { const L = r.idx.filter(show); if (!L.length) return "";
    const ok = r.idx.filter(i => st[i] === "ok").length, part = r.idx.filter(i => st[i] === "part").length;
    return `<details class="rv-sec" data-key="rvs-${esc(att.id)}-${k}-${rvFilter}" ${rvFilter !== "all" || att.qs.length <= 20 ? "open" : ""}><summary><b>${esc(r.name || "其他")}</b><span class="muted tnum">${rvFilter === "all" ? `答對 ${ok} / ${r.idx.length}${part ? `・部分得分 ${part}` : ""}` : `${L.length} 題`}</span><span class="chev">${I.chevR.replace("<svg", '<svg width="16" height="16"')}</span></summary><div class="rv-list">${L.map(row).join("")}</div></details>`; }).join("")
    : `<div class="rv-list">${att.qs.map((_, i) => i).filter(show).map(row).join("")}</div>`;
  if (vocab) h += `<div class="row drill-next">${redo + skipN ? `<button class="btn primary" data-act="drill-redo" data-id="${esc(att.id)}">${I.redo}錯的再練一次（${drillWrong(att).length} 個字）</button>` : ""}<button class="btn${redo + skipN ? "" : " primary"}" data-act="tab" data-v="vocab">${I.book || ""}回單字本</button></div>`;
  h += `<div class="row" style="justify-content:center;margin-top:8px"><button class="btn" data-act="tab" data-v="home">${I.home}回首頁</button></div></section>`;
  return h;
}
let rvFilter = "all", rvSkip = false;   // 解析的篩選（all／no／part／skip／pend）；錯題再練要不要含沒作答的
const rvStateOf = (att, i) => rvState(getQ(i, att), att.ans[i]);
/* 可以再練的題目：答錯的；skip＝連沒作答的一起。已從題庫刪除的不算 */
const retryIdx = (att, skip) => att.qs.map((_, i) => i).filter(i => getQ(i, att) && (att.ans[i] ? !att.ans[i].correct : skip));
const drillWrong = att => [...new Set(retryIdx(att, true).map(i => getQ(i, att).q.word).filter(Boolean))];
/* 克漏字：第 n 格所在的那一句（答案的位置畫底線），列表看得到原句，不只寫「第 3 格」 */
function clozeSent(X, fill) {
  const g = X.group, n = X.q.blank; if (!g || !n) return "";
  const p = [].concat(g.passage || []).find(t => String(t).includes(`[[${n}]]`)); if (!p) return "";
  const t = String(p), at = t.indexOf(`[[${n}]]`), L = t.slice(0, at), R = t.slice(at + `[[${n}]]`.length);
  const a = Math.max(...[...L.matchAll(/[.?!][”"’)]*\s+(?=\S)/g)].map(m => m.index + m[0].length), 0), e = /[.?!][”"’)]*(?=\s|$)/.exec(R);
  const cut = x => x.replace(/\[\[(\d+)\]\]/g, "($1)____").replace(/\*\*|^[#>\-|\s]+/g, "");
  return cut(L.slice(a)) + fill + cut(e ? R.slice(0, e.index + e[0].length) : R);
}
/* 解析列、題組的名稱：標題只寫「綜合測驗」的題組，改用文章開頭幾個字，才分得出是哪一篇 */
function groupName(X) {
  const g = X.group, t = g.title || ""; if (t && t !== offTag(X) && t !== tagName(X.bank, g.tag)) return t;
  const l = [].concat(g.passage || []).map(x => String(x).replace(/^[#>\-\s]+/, "")).find(x => x.length > 12 && !/^(Read|Answer|根據|閱讀)/.test(x)) || "";
  const w = l.replace(/\[\[\d+\]\]|\{\d+\}|_{2,}/g, "…").split(/\s+/); return l ? w.slice(0, 7).join(" ").replace(/[,.;:]$/, "") + (w.length > 7 ? "…" : "") : t;
}
const RV_HALF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 12h12"/></svg>';   // 部分得分
const linesHTML = t => esc(t).replace(/\n/g, "<br>");   // 作文分段、多選答案一個一行
/* 句子重組沒有中文題目、或中文只是大題說明時，用對方的話或字卡當標題 */
function scrTitle(q) { return q.zh && !/句子重組|提示字詞/.test(q.zh) ? q.zh : q.ctx || (q.tiles || []).join(" / "); }
function reviewItem(att, i) {
  const X = getQ(i, att);
  if (!X) return `<details class="rv"><summary><span class="st skip">?</span><span class="sum">題目已從題庫移除</span></summary></details>`;
  const q = X.q, a = att.ans[i];
  const st = rvState(X, a), cloze = X.q.type !== "cword" && X.q.blank ? clozeSent(X, " ____ ") : "";
  const sumText = q.dictation ? q.ans : q.type === "cword" ? `${X.group.title}・第 ${q.blank} 格` : q.type === "scramble" ? scrTitle(q) : q.type === "speak" ? q.text : q.type === "listen" ? `${(q.part === 1 ? listenScript(q)[0] : listenScript(q).slice(-1)[0]) || ""}` : q.gi && q.scenario ? q.scenario : q.zh || q.zhPrompt || q.prompt || (q.src ? [].concat(q.src).join(" ") : "") || (q.blank ? cloze.trim() ? `(${q.blank}) ${cloze}` : `${groupName(X)}・第 ${q.blank} 格` : [].concat(q.stem || q.sent || "").join(" "));
  const typeL = X.ftype === "vocab" ? "單字" : (q.gi || q.gsat || q.tcte || X.bank && X.bank.student) && q.label ? q.label : offTag(X) || (X.group && KIND_LABEL[X.group.kind] ? KIND_LABEL[X.group.kind] : TYPE_LABEL[X.ftype]);
  let body = "";
  if (X.group && X.group.kind === "listening") body += `<details class="pfold"><summary><span class="muted">聽力原文：${esc(X.group.title)}</span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary><div class="ptext dialogue" style="margin-top:8px;font-size:15.5px">${listenGroupScript(X.group).map(l => `<p>${esc(l)}</p>`).join("")}</div></details>`;
  else if (X.group && X.group.kind === "ctest") body += `<div class="ptext" style="font-size:15.5px">${esc(X.group.passage[0].replace(/\{([^}]*)\}/g, "$1"))}</div>`;
  else if (X.group) body += `<details class="pfold"><summary><span class="muted">題組：${esc(groupName(X))}（展開文章）</span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary>${X.group.img ? `<div class="limg" style="max-width:${X.group.imgMode === "page" ? 760 : 520}px;margin-top:8px"><img src="${esc(X.group.img)}" alt="" data-err="prm"></div>` : ""}${X.group.imgMode === "page" ? "" : X.group.kind === "doc" ? docHTML(X.group.passage, {}) : toeicP7Like(X.group, X.bank) ? `<div class="ptext" style="margin-top:8px;font-size:15.5px">${insMarks(toeicP7HTML(X.group.passage, esc), X.group, true)}</div>` : `<div class="ptext ${X.group.kind}" style="margin-top:8px;font-size:15.5px">${insMarks(X.group.passage.map(p => `<p>${esc(p).replace(/\[\[(\d+)\]\]/g, '<span class="cz">$1</span>')}</p>`).join(""), X.group, true)}</div>`}</details>`;
  const aiQ = typeof isAiQ === "function" && isAiQ(q), expT = transParts(q).exp;
  if (cloze.trim()) body += `<div class="cz-sent">${esc(clozeSent(X, "\u0001")).replace("\u0001", ` <b>${typeof q.ans === "number" && q.opts ? esc(q.opts[q.ans]) : "____"}</b> `)}</div>`;
  body += `<div>${questionReview(q, X.bank, q.type === "essay")}</div>`;   // 範文、參考譯文只在下面印一次（2026-12-23）
  body += `<dl class="kv"><dt>你的答案</dt><dd class="${q.type === "essay" && a ? "ans-essay" : st === "ok" ? "ans-ok" : st === "part" || st === "pend" ? "ans-part" : "ans-no"}" style="text-decoration:none">${linesHTML(respText(q, a))}${a && a.claim ? "（學生反應：我寫的也對）" : ""}${a && (a.self || a.tmark || rubricOf(q, X.bank) || q.pts) && !(q.type === "essay" && a.resp && typeof a.resp.level === "number" && !a.tmark) && !(q.type === "essay" && a.unsent && !a.tmark) ? `（${a.tmark ? "老師評分" : a.resp && a.resp.ai ? "AI 評分" : a.self || q.type === "essay" || q.type === "speak" ? "自評" : "得分"} ${ptsOf(q, X.bank, a)} / ${maxPts(q, X.bank)}）` : ""}${a && a.hint ? ` <span class="tag">用了提示</span>` : ""}</dd>
  ${q.mail || aiQ || q.type === "speak" ? "" : `<dt>${q.type === "essay" ? "參考答案" : "正確答案"}</dt><dd class="ans-ok">${linesHTML(correctText(q))}</dd>`}
  ${q.type === "trans" || q.type === "rewrite" ? `<dt>可接受</dt><dd class="muted" style="font-size:14px">${q.ans.map(x => esc(x).replace(/\{([^}]*)\}/g, (m, g) => `[${g.split("|").map(s => s || "∅").join(" / ")}]`)).join("<br>")}</dd>` : ""}
  ${a && a.aiSent && typeof sentAiHTML === "function" ? `<dt>AI 評分</dt><dd>${sentAiHTML(X, a, null)}</dd>` : ""}
  ${a && !a.correct && !a.tmark && typedNote(X, a.resp) ? `<dt>差在哪</dt><dd>${esc(typedNote(X, a.resp))}</dd>` : ""}
  ${expT ? `<dt>解析</dt><dd>${esc(expT)}</dd>` : ""}
  ${q.hint ? `<dt>提示</dt><dd class="muted">${esc(q.hint)}</dd>` : ""}</dl>`;
  if ((q.type === "trans" || q.type === "rewrite") && a && !a.correct) body += diffHTML(q, a.resp);
  if (typeof isAiQ === "function" && isAiQ(q) && typeof aiReviewHTML === "function") body += aiReviewHTML(q.exp && !(q.part === "trans" && isGsatQ(q)) ? Object.assign({}, q, { exp: "" }) : q, a, att, i);   // 解析上面已經印過，這裡不重複（學測、統測中譯英的參考答案要從 exp 取，所以保留）。Email、AD：AI 批改結果、重寫、範文
  if (q.type === "speak" && typeof gsaReviewHTML === "function") body += gsaReviewHTML(q, a, att, i);   // 英檢口說 AI 批改
  if (lateOn(att, i)) body += `<div class="ai-busy"><span class="ai-spin"></span><div class="muted" style="font-size:13.5px">AI 還在批改這題，批完會自動補上分數。</div></div>`;
  if (typeof gradeButtonsHTML === "function") body += gradeButtonsHTML(att, i);
  body += appealHTML(att, i);   // 學生申訴這題（只有申訴的才進老師的待批改）
  if (!store.teacherCode && typeof BUG_ICON === "string") body += `<div class="row" style="justify-content:flex-end;margin-top:6px"><button class="btn ghost sm" data-act="bug-here" data-att="${esc(att.id)}" data-i="${i}">${BUG_ICON}回報本題</button></div>`;   // 回報這題（bugs.js）
  const autoOpen = animNext && att.regrade && att.regrade.some(c => c.i === i) && !(typeof isRemote === "function" && isRemote(att) && store.teacherCode);
  return `<details class="rv" id="rv-${i}" ${autoOpen ? "open" : ""}><summary><span class="st ${st}" role="img" aria-label="${RV_NAME[st]}">${st === "ok" ? I.check : st === "no" ? I.x : st === "part" ? RV_HALF : st === "pend" ? "…" : "–"}</span><span class="tag">${offNo(i, att) || i + 1}</span>${offOrig(i, att) ? `<span class="muted" style="font-size:12px;white-space:nowrap">${esc(offOrig(i, att))}</span>` : ""}<span class="sum">${esc(sumText)}</span>${st === "part" ? `<span class="tag rv-pt">${ptsOf(q, X.bank, a)} / ${maxPts(q, X.bank)} 分</span>` : ""}<span class="tag${typeL === secName(X) ? " rv-ty" : ""}">${esc(typeL)}</span><span class="chev">${I.chevR.replace("<svg", '<svg width="16" height="16"')}</span></summary><div class="rv-body">${body}</div></details>`;
}

/* ================= 申訴（2026-12-14） =================
   寫作、口說、翻譯、改寫都由 AI 批改，老師的「待批改」只收學生主動申訴的題目。
   學生覺得 AI 或系統判得不對，就在解析裡按「申訴這題」，那一回才會出現在老師的待批改。 */
function myAppeal(attId, i) { return (store.myAppeals || []).find(a => a.id === attId && a.i === i) || null; }
function appealHTML(att, i) {
  if (store.teacherCode) return "";
  if (!(store.rosterOk || {})[nameKey(att.who || "")]) return "";   // 申訴只給學生名單上的人（公開用戶沒有老師批改；myreviews 回傳 roster，2026-12-15）
  const X = getQ(i, att), a = att.ans && att.ans[i];
  if (!X || !a) return "";
  const ap = myAppeal(att.id, i);
  if (!ap && ptsOf(X.q, X.bank, a) >= maxPts(X.q, X.bank)) return "";   // 已經滿分就不用申訴（已經申訴過的照樣顯示結果）
  if (ap) return `<div class="appeal-row ${ap.done ? "done" : ""}">${ap.done ? `✅ 老師看過你的申訴了，這題現在是 ${ptsOf(X.q, X.bank, a)} / ${maxPts(X.q, X.bank)} 分。` : "🙋 已申訴，等老師看。"}${ap.reason ? `<span class="muted">理由：${esc(ap.reason)}</span>` : ""}
    ${ap.done ? "" : `<button class="btn ghost sm" data-act="appeal-undo" data-att="${esc(att.id)}" data-i="${i}">取消申訴</button>`}</div>`;
  return `<div class="row" style="justify-content:flex-end;margin-top:6px"><button class="btn ghost sm" data-act="appeal-here" data-att="${esc(att.id)}" data-i="${i}">🙋 申訴這題</button></div>`;
}
function appealSheet(attId, i) {
  const att = (typeof findAtt === "function" ? findAtt(attId) : null) || store.attempts.find(x => x.id === attId);
  const X = att && getQ(i, att);
  sheet(`<h3>申訴第 ${i + 1} 題</h3>
  <p class="muted" style="margin:0 0 10px">覺得這題被判錯了嗎？寫一句話說明，老師會親自看這題並重新評分。${X ? `<br><b>你的答案：</b>${esc(respText(X.q, att.ans[i]))}` : ""}</p>
  <textarea id="apin" rows="3" placeholder="例如：我用的句型不一樣，但意思一樣"></textarea>
  <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-act="close-sheet">取消</button>
  <button class="btn primary" data-act="appeal-send" data-att="${esc(attId)}" data-i="${i}">送出申訴</button></div>`);
  setTimeout(() => { const el = $("#apin"); if (el) el.focus(); }, 60);
}
async function appealSend(attId, i, reason, undo) {
  const att = (typeof findAtt === "function" ? findAtt(attId) : null) || store.attempts.find(x => x.id === attId);
  const who = (att && att.who) || store.who || "";
  const code = (store.codes || {})[who] || "";
  if (!code) { toast("要先有個人代碼才能申訴，請到「紀錄」頁確認"); return; }
  const send = () => postSync({ action: "appeal", name: who, code, attemptId: attId, idx: i, reason: String(reason || "").slice(0, 500), undo: !!undo }, 30000);
  try {
    let j;
    try { j = await send(); }
    catch (e1) {
      const m1 = String(e1.message || "");
      if (m1.includes("not yours") && typeof flushOutbox === "function") { await flushOutbox(); j = await send(); }   // 這份還在待上傳的佇列裡：先傳上去再申訴
      else if (e1.server && !m1.includes("busy")) throw e1;   // 代碼不對這類錯誤不用重試
      else { await new Promise(ok => setTimeout(ok, 2000)); j = await send(); }   // 連線逾時：自動再送一次
    }
    if (!j.ok) throw new Error(j.error || "");
    store.myAppeals = (store.myAppeals || []).filter(x => !(x.id === attId && x.i === i));
    if (!undo) store.myAppeals.push({ id: attId, i, who, reason: String(reason || ""), at: Date.now(), done: false });
    save(true); closeSheet(); rerenderKeep();
    toast(undo ? "已取消申訴" : "已送出申訴，老師會再看這題");
  } catch (e) {
    const m = String(e.message || "");
    toast(m.includes("not yours") ? "這筆紀錄還沒同步到雲端，請稍後再試" : m.includes("wrong code") ? "個人代碼不對，請到「設定」確認（代碼有分大小寫）" : m.includes("locked") ? "代碼輸錯太多次，請 15 分鐘後再試（代碼有分大小寫）" : m.includes("too many") ? "申訴太多了，等老師處理完再申訴" : "送不出去，請檢查網路");
  }
}
document.addEventListener("click", e => {
  const t = e.target.closest("[data-act]"); if (!t) return;
  const a = t.dataset.act;
  if (a === "appeal-here") appealSheet(t.dataset.att, Number(t.dataset.i));
  else if (a === "appeal-send") appealSend(t.dataset.att, Number(t.dataset.i), ($("#apin") || {}).value || "", false);
  else if (a === "appeal-undo") appealSend(t.dataset.att, Number(t.dataset.i), "", true);
});
function questionReview(q, bank, noModel) {   // noModel：外面另外會印範文、參考譯文
  const gt = q.box ? gfxTable(q, bank, esc) : "";
  const opts = q.opts ? `<ol type="A" style="margin:6px 0 0;padding-left:26px">${q.opts.map((o, k) => `<li style="${k === q.ans ? "color:var(--good);font-weight:700" : ""}">${esc(o)}</li>`).join("")}</ol>` : "";
  if (q.type === "listen") return `${q.box ? gt ? `<div style="max-width:420px">${gt}</div>` : `<div class="boxed ltab" style="max-width:420px">${q.box.map(l => `<div>${esc(l)}</div>`).join("")}</div>` : ""}${q.img ? `<div class="limg ${q.part === 4 ? "tri" : ""}" style="max-width:420px"><img src="${esc(q.img)}" alt="${q.part === 4 ? "選項圖片 A、B、C" : "題目圖片"}" data-err="prm">${q.part === 4 ? "<span>A</span><span>B</span><span>C</span>" : ""}</div>` : ""}${q.plabel ? `<div class="muted" style="font-size:13.5px;margin-bottom:6px">${esc(q.plabel)}</div>` : ""}<div class="script">${listenScript(q).map(l => `<div>${esc(l)}</div>`).join("")}</div>${q.part === 1 ? "" : opts}`;
  if (isMC(q)) return `${q.blank ? `<b>第 ${num(q.blank)} 格</b>` : [].concat(q.stem).map(l => `<div>${esc(l)}</div>`).join("")}${q.img ? figHTML(q.img, "題目附圖", 420) : ""}${gt ? `<div style="max-width:520px">${gt}</div>` : q.box ? `<div class="boxed ltab">${q.box.map(l => `<div>${esc(l)}</div>`).join("")}</div>` : ""}${q.doc ? `<div class="boxed doc-q">${docHTML(q.doc, {})}</div>` : ""}${q.post ? `<div>${esc(q.post)}</div>` : ""}${opts}`;
  if (q.type === "order") return `<div>${esc(q.stem)}</div><div style="margin-top:6px">${q.items.map((t, k) => `<div><b>${"abcd"[k]}.</b> ${esc(t)}</div>`).join("")}</div>`;
  if (q.type === "spell") return `${q.dictation ? `<div class="muted" style="font-size:13.5px">${esc(q.plabel || "聽單字，把它拼出來")}${q.dictSent ? `（例句：${esc(q.dictSent)}）` : ""}</div>` : ""}${q.zhPrompt ? `<div>${esc(q.zhPrompt)}</div>` : ""}<div>${esc(q.stem).replace("___", `<b>${esc(spellParts(q.ans, q.full).first)} ${spellBlank(q)} ${esc(spellParts(q.ans, q.full).last)}</b>`)}</div>`;
  if (q.type === "trans") return `<div style="font-weight:650">${esc(q.zh)}</div>`;
  if (q.type === "gap") return `${q.instr ? `<div class="muted" style="font-size:14px">${esc(q.instr)}</div>` : ""}<div style="font-weight:650">${esc(q.stem)}</div>`;
  if (q.type === "msel") return `<div style="font-weight:650">${esc(q.stem)}</div><ol type="A" style="margin:6px 0 0;padding-left:26px">${q.opts.map((o, k) => `<li style="${q.ans.includes(k) ? "color:var(--good);font-weight:700" : ""}">${esc(o)}</li>`).join("")}</ol>`;
  if (q.type === "rewrite") return `<div class="muted">${esc(q.instr)}</div>${[].concat(q.src).map(s => `<div style="font-weight:650">${esc(s)}</div>`).join("")}`;
  if (q.type === "essay") return `<div>${esc(q.prompt)}</div>${q.scenario ? `<div class="muted">${esc(q.scenario)}</div>` : ""}${(q.bullets || []).map(b => `<div class="muted">• ${esc(b)}</div>`).join("")}${(q.posts || []).map(([w, t]) => `<div class="muted"><b>${esc(w)}：</b>${esc(t)}</div>`).join("")}${(q.scenes || []).map((s, k) => `<div class="muted">${k + 1}. ${esc(s)}</div>`).join("")}${q.img ? `<div style="margin-top:8px">${figHTML(q.img, "題目圖片", 520)}</div>` : ""}${noModel ? "" : `<div style="margin-top:8px"><b>${q.part === "trans" ? "參考譯文" : "參考範文"}：</b>${esc(q.part === "trans" ? transParts(q).refs.join("／") : q.model)}</div>`}`;
  if (q.type === "scramble") return `${q.ctx ? `<div>${esc(q.ctx)}</div>` : ""}<div style="font-weight:650">${esc(q.frame ? q.frame.replace(/_/g, "____") : q.zh || "")}</div><div class="muted">${q.tiles.concat(q.extra || []).map(esc).join(" / ")}</div>`;
  if (q.type === "cword") return `<div>${esc(q.pre)}<b>${"_".repeat(q.miss.length)}</b></div>`;
  if (q.type === "speak") return `${q.scenario ? `<div class="muted">${esc(q.scenario)}</div>` : ""}<div style="font-weight:650">${esc(q.text)}</div>${q.img ? `<div style="margin-top:8px">${figHTML(q.img, "題目圖片", 520)}</div>` : ""}${q.model && !noModel ? `<div style="margin-top:8px"><b>參考回答：</b>${esc(q.model)}</div>` : ""}`;
  if (q.type === "match") return `<div>${esc(q.stem)}</div>`;
  if (q.type === "error") return `<div style="font-weight:650">${esc(q.sent)}</div>`;
  return "";
}
function vtable(rows, opts = {}) {
  return `<div class="vtable-wrap"><table class="vtable"><thead><tr><th></th><th>單字</th><th>詞性</th><th>中文</th><th>出現的句子</th>${opts.extra ? "<th>練習</th><th></th>" : opts.back ? "<th></th>" : ""}</tr></thead><tbody>
  ${foldWords(rows).map(w => {
    const ctx = (w.ctx || [])[0] || (w.ph ? "" : exampleOf(w.k)), form = w.ph ? "" : formIn(w.k, ctx);
    let hl = esc(ctx);
    const words = (w.surf && w.surf.length ? w.surf : [form || w.k]).map(x => x.replace(/[^a-z'-]/gi, "")).filter(Boolean);
    if (ctx) words.forEach(x => { hl = hl.replace(new RegExp("\\b(" + x + (w.surf ? "" : "\\w*") + ")\\b", "i"), "<mark>$1</mark>"); });
    return `<tr><td><button class="speak" data-act="speak" data-w="${esc(w.k)}" aria-label="念 ${esc(w.k)}">${I.speaker}</button></td><td class="vw">${esc(w.k)}</td><td class="vp">${esc(w.pos)}</td><td>${esc(w.zh)}</td><td class="vc">${hl}</td>
    ${opts.extra ? `<td class="tnum muted" style="white-space:nowrap"><span style="color:var(--good)">✓${num(w.ok)}</span> <span style="color:var(--bad)">✗${num(w.miss)}</span></td><td><button class="btn ghost" style="min-height:34px;font-size:13px;padding:0 12px" data-act="vremove" data-k="${esc(w.k)}">記住了</button></td>` : opts.back ? `<td><button class="btn ghost" style="min-height:34px;font-size:13px;padding:0 12px;white-space:nowrap" data-act="vback" data-k="${esc(w.k)}">放回</button></td>` : ""}</tr>`;
  }).join("")}</tbody></table></div>`;
}

/* ================= 紀錄 ================= */
/* ================= 聽說讀寫進度：長條＝做過的題目佔這部分總題數（練習題＋正式模擬卷），顏色＝答對率 ================= */
const SK_NAME = { l: "聽力", s: "口說", r: "閱讀", w: "寫作" };
const SKILLS = [["l", "聽", "Listening", /^(Listening|聽力)/], ["s", "說", "Speaking", /^(Speaking|口說)/], ["r", "讀", "Reading", /^(Reading|閱讀|詞彙題|字彙題|對話題|綜合測驗|文意選填|篇章結構|混合題)/], ["w", "寫", "Writing", /^(Writing|寫作|中譯英|英文作文|非選)/]];   // 學測的題型名稱沒有「閱讀」開頭，另外列（2026-12-13 S2）
function skillOf(b, tag) { const n = tagName(b, tag), k = SKILLS.find(x => x[3].test(n)); return k ? k[0] : null; }
/* 有正式模擬卷的題庫（英檢、托福）＋它的模擬卷算同一組 */
function famRoot(id) { const b = bankById(id); if (!b) return null; return b.mockPapers ? b : BANKS.find(x => (x.mockPapers || []).includes(id) || (x.oldPapers || []).includes(id)) || null; }
function famRoots(atts) { const set = new Set(); atts.forEach(a => (a.qs || []).forEach(r => { if (typeof r === "string") { const f = famRoot(r.split(":")[0]); if (f) set.add(f); } })); return [...set]; }
function skillStats(root, atts) {
  const ids = [root.id, ...(root.mockPapers || []), ...(root.oldPapers || [])], st = {};
  SKILLS.forEach(([k]) => st[k] = { total: 0, done: 0, pts: 0, max: 0, tags: [] });
  const cnted = new Set();   // 正式卷和隨機組卷是同一題（統測、學測、會考）：只算一次
  ids.forEach(id => { const b = bankById(id); if (b) b.items.forEach(it => { const k = skillOf(b, it.tag); if (!k || it.stage === "retired") return;
    (it.type === "group" ? it.qs : [it]).forEach(q => { const c = canonRef(id + ":" + q.id); if (!cnted.has(c)) { cnted.add(c); st[k].total++; } });
    if (id === root.id && !st[k].tags.includes(it.tag)) st[k].tags.push(it.tag); }); });
  const seen = new Set();   // 同一題做過好幾次：只算最近一次
  const list = []; atts.forEach(att => (att.qs || []).forEach((r, i) => { if (typeof r === "string" && (att.ans || {})[i] && ids.includes(r.split(":")[0])) list.push({ att, r, i, at: ansAt(att, i) }); }));   // 照每一題完成的時間，不是照交卷時間（2026-12-27）
  list.sort((x, y) => y.at - x.at).forEach(({ att, r, i }) => {
    if (seen.has(canonRef(r))) return;
    const a = att.ans[i], X = getQ(i, att); if (!X) return;
    const k = skillOf(X.bank, X.q.tag); if (!k) return;
    seen.add(canonRef(r)); st[k].done++; st[k].max += maxPts(X.q, X.bank); st[k].pts += ptsOf(X.q, X.bank, a);
  });
  return st;
}
function skillBarsHTML(root, atts, who, canGo) {
  const st = skillStats(root, atts), rows = SKILLS.filter(([k]) => st[k].total);
  if (!rows.length) return "";
  const acc = k => st[k].max ? st[k].pts / st[k].max : null;
  const tried = rows.filter(([k]) => st[k].done >= 5).sort((x, y) => acc(x[0]) - acc(y[0]));
  const weak = tried.length > 1 && acc(tried[0][0]) < .85 ? tried[0][0] : null, none = rows.filter(([k]) => !st[k].done);
  const tip = !rows.some(([k]) => st[k].done) ? "還沒有作答紀錄，做完第一回就會顯示各部分的進度。"
    : none.length ? `${none.map(x => SK_NAME[x[0]]).join("、")}還沒練習過，建議先各做一回，才看得出哪裡弱。`
    : weak ? `${SK_NAME[weak]}得分率最低，建議優先加強這部分。`
    : tried.length < rows.length ? "有些部分題數還太少，多做幾題結果會更準。" : "各部分表現平均，可以用正式模擬卷檢驗整體實力。";
  const cnt = id => { const b = bankById(id); return b ? b.items.reduce((n, it) => n + (it.stage === "retired" ? 0 : it.type === "group" ? it.qs.length : 1), 0) : 0; };
  const nPrac = cnt(root.id), nMock = (root.mockPapers || []).reduce((n, id) => n + cnt(id), 0);   // F14：題庫寫的題數只算練習題，這裡把模擬卷也算進來，寫清楚
  return `<div class="glass card skills"><div class="section-h" style="margin:0"><h2>聽說讀寫進度${who ? `・${esc(who)}` : ""}</h2><span class="tag">${esc(root.title.replace(/（.*?）/, ""))}</span></div>
  ${nMock && rows.reduce((n, [k]) => n + st[k].total, 0) !== nPrac ? `<div class="muted" style="font-size:12.5px">下面的題數包含正式模擬卷（共 ${rows.reduce((n, [k]) => n + st[k].total, 0)} 題）；題庫選單寫的 ${nPrac} 題只算練習題</div>` : ""}
  ${rows.map(([k, zh, en]) => {
    const s = st[k], cov = s.done / s.total, p = acc(k), col = s.done ? scoreColor(p) : "var(--ink-3)";
    return `<div class="sk-row"><div class="sk-name"><b>${zh}</b><span>${en}</span></div>
    <div class="sk-bar" title="完成度 ${Math.round(cov * 100)}%"><i style="width:${Math.max(cov * 100, s.done ? 1.5 : 0)}%;background:${col}"></i></div>
    <div class="sk-meta"><span class="tnum">已做 <b>${s.done}</b> / ${s.total} 題（${Math.round(cov * 100)}%）</span>${s.done ? `<span class="tnum">得分率 <b style="color:${col}">${Math.round(p * 100)}%</b></span>` : ""}
    ${!s.done ? `<span class="tag none">還沒練習</span>` : k === weak ? `<span class="tag weak">建議加強</span>` : ""}
    ${canGo ? `<button class="chip" data-act="skill-go" data-b="${esc(root.id)}" data-k="${k}" style="min-height:28px;padding:0 10px;font-size:12.5px">練這部分</button>` : ""}</div></div>`;
  }).join("")}
  <div class="sk-tip">${esc(tip)}</div>
  <div class="muted" style="font-size:12px">長條長度＝做過的題目佔這部分總題數（練習題＋正式模擬卷，同一題只算一次）；顏色＝最近一次作答的得分率：綠 ≥ 85%、黃 ≥ 60%、紅 &lt; 60%。寫作、口說用 AI 批改的分數（自評或老師改判過的，用那個分數）。</div></div>`;
}
function histItem(a) {
  const p = attPct(a), mk = attMark(a), late = lateCount(a);
  return `<button class="hitem" data-act="open-att" data-id="${esc(a.id)}"><span class="hs" style="background:color-mix(in srgb,${scoreColor(p)} 16%,transparent);color:${scoreColor(p)}"${mk.txt.length > 3 ? ' data-l="1"' : ""}>${esc(mk.txt)}</span>
  <span class="hm"><span class="ht" style="display:block"><span class="tag who-tag">${esc(a.who || "未署名")}</span> ${esc(a.title)}</span>${a.regrade && a.regrade.length ? `<span class="tag regrade-tag">老師已批改・${a.origTotal === a.total ? `原 ${num(a.origScore)} → ` : ""}${num(a.score)}/${num(a.total)}</span>` : ""}<span class="hd tnum">${[late ? `AI 批改中 ${late} 題` : "", mk.name, fmtDate(a.date), `${num(a.score)}/${num(a.total)} ${a.total !== (a.qs || []).length ? "分" : "題"}`, fmtTime(num(a.duration)), `Combo ×${attCombo(a)}`, `生字 ${Object.keys(a.words || {}).length}`].filter(Boolean).map(x => `<span class="nw">${x}</span>`).join("・")}</span></span>
  <span style="color:var(--ink-3)">${I.chevR.replace("<svg", '<svg width="18" height="18"')}</span></button>`;
}
function whoChips(act, cur, names) {
  if (names.length < 2 && act === "vocab-who") return "";
  return `<div class="chips">${act === "hist-who" ? `<button class="chip" data-act="${act}" data-n="*" aria-pressed="${!cur}">全部</button>` : ""}${names.map(n => `<button class="chip" data-act="${act}" data-n="${esc(n)}" aria-pressed="${cur === n}">${esc(n)}</button>`).join("")}</div>`;
}
function histHTML() {
  const names = [...new Set(store.attempts.map(a => a.who || "未署名"))];
  if (store.histWho && store.histWho !== "*" && !names.includes(store.histWho)) store.histWho = "";
  // 預設看「目前的作答人」（新名字還沒有紀錄也一樣），按「全部」才看所有人（histWho = "*"）
  const cur = store.histWho === "*" ? "" : store.histWho || store.who || (names.length === 1 ? names[0] : "");
  if (cur && !names.includes(cur)) names.push(cur);
  const list = store.attempts.filter(a => !cur || (a.who || "未署名") === cur);
  let h = `<section class="view"><div><div class="eyebrow">History</div><h1 class="large-title">作答紀錄</h1><p class="subtitle">點任何一筆就能看完整解析和當次的生字表。</p></div>`;
  if (names.length > 1) h += whoChips("hist-who", cur, names);
  if (!list.length) { if (cur && typeof dashboardHTML === "function") h += dashboardHTML(cur, []); h += `<div class="glass card empty"><b>還沒有紀錄</b>完成第一次練習後，成績和解析都會存在這裡。</div>`; }
  else {
    const hw0 = cur;
    if (hw0 && typeof dashboardHTML === "function") h += dashboardHTML(hw0, list);   // 個人 Dashboard（card.js）
    const avg = hw0 && typeof dashboardHTML === "function" ? [] : list.filter(a => a.kind === "exam").map(a => attPct(a));
    if (avg.length) h += `<div class="stats"><div class="stat glass"><div class="k">練習次數</div><div class="v">${list.length}</div></div><div class="stat glass"><div class="k">平均答對率</div><div class="v">${Math.round(avg.reduce((s, x) => s + x, 0) / avg.length * 100)}%</div></div><div class="stat glass"><div class="k">最佳 Combo</div><div class="v" style="color:var(--gold)">×${Math.max(...list.map(attCombo))}</div></div><div class="stat glass"><div class="k">作答人</div><div class="v">${names.length}</div></div></div>`;
    const hw = cur;
    if (hw) famRoots(list).forEach(fr => h += skillBarsHTML(fr, list, names.length > 1 ? hw : "", false));
    h += `<div class="glass card hist">${list.map(a => `<div class="hrow">${histItem(a)}<button class="icon-btn hdel" data-act="del-att" data-id="${esc(a.id)}" aria-label="刪除這筆" style="flex:none;background:transparent;box-shadow:none;color:var(--ink-3)">${I.x}</button></div>`).join("")}</div>`;
  }
  h += `
  <div class="muted" style="font-size:13.5px;text-align:center">個人代碼、切換使用者、換裝置找回紀錄，都在<button class="chip" data-act="tab" data-v="settings">設定</button></div>`;
  return h + `</section>`;
}

/* ================= 單字本 ================= */
function vocabHTML() {
  const owner = vocabOwner();
  const names = Object.keys(store.vocab).filter(n => Object.keys(store.vocab[n] || {}).length);
  const byLast = (a, b) => (b.last || 0) - (a.last || 0), list = vocabLive(owner).sort(byLast), done = vocabDone(owner).sort(byLast);
  const doneH = done.length ? `<details class="glass card fold vdone" id="vdone"><summary><span class="fold-l">已學會</span><span class="fold-s tnum">${done.length} 個字</span><span class="fold-btn"><span class="fo">展開</span><span class="fc">收起</span> ▾</span></summary><div class="muted" style="font-size:13.5px">之後作答時又點到這些字，會自動回到單字本。</div>${vtable(done, { back: true })}</details>` : "";
  let h = `<section class="view"><div><div class="eyebrow">Word Bank</div><h1 class="large-title">${names.length ? esc(owner) + " 的單字本" : "單字本"}</h1><p class="subtitle">每次作答標記的生字和片語都會收進來。練到會了就按「記住了」，會移到下面的「已學會」。</p></div>${whoChips("vocab-who", owner, names)}`;
  if (!list.length) return h + `<div class="glass card empty">${done.length ? "<b>單字本的字都學會了</b>作答時再點不會的單字，交卷後就會出現在這裡。" : "<b>單字本是空的</b>作答時點一下不會的單字，交卷後就會出現在這裡。"}</div>${doneH}</section>`;
  h += `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="start-bar"><div class="muted tnum">共 <b style="color:var(--ink);font-size:18px">${list.length}</b> 個生字</div>
  <div class="row"><button class="btn" data-act="drill-weak">練最常錯的 10 個</button><button class="btn primary" data-act="drill-all">${I.play}全部練習</button></div></div>
  <div class="muted" style="font-size:13.5px">單字練習會自動出四種題：看英文選中文、看中文選英文、拼字、回到原本句子裡填空。</div>
  ${vtable(list, { extra: true })}</div>${doneH}`;
  return h + `</section>`;
}

/* ================= 事件 ================= */
document.addEventListener("click", e => {
  const pop = $("#wpop");
  const w = e.target.closest(".w");
  const act = e.target.closest("[data-act]");
  if (view === "quiz" && S && e.target.closest("#qcard .lsub")) lgFocus(e.target);   // 點到哪一小題，目前作答的就是那一題
  if (pop && !e.target.closest("#wpop") && !w) closePop();

  // 點單字
  if (w && view === "quiz" && S) {
    const inOpt = w.closest(OPT_SEL);
    const sub = w.closest(".lsub[data-i],.rsub[data-i]"), locked = !S.blind && !!S.ans[sub ? +sub.dataset.i : S.idx];   // 題組整組一頁：看點的是哪一小題，還沒作答的要能點字選答案；正式考模式交卷前都能改，所以一律是選答案
    if (!inOpt || wordMode || locked) { e.preventDefault(); e.stopPropagation(); markWord(w); return; }
  } else if (w && view !== "quiz") { showPop(w, w.dataset.p || w.dataset.k, false, !!w.dataset.p); return; }

  if (!act) return;
  const A = act.dataset.act, d = act.dataset;
  const sel = store.sel;
  switch (A) {
    case "tab": go(d.v); break;
    case "sound": store.settings.sound = !store.settings.sound; save(); render(); if (store.settings.sound) tone(880, 0, .15); break;
    case "bank": {
      const i = sel.banks.indexOf(d.id), nb = bankById(d.id);
      if (i >= 0) sel.banks.splice(i, 1);
      else if (!sel.multi) { sel.banks = [d.id]; sel.tags = Object.keys(nb.tags); }   // 單選：換成這一冊
      else { sel.banks.push(d.id); Object.keys(nb.tags).forEach(t => { if (!sel.tags.includes(t)) sel.tags.push(t); }); }
      selRedraw(); break;
    }
    case "multi": sel.multi = !sel.multi; if (!sel.multi && sel.banks.length > 1) { sel.banks = sel.banks.slice(-1); toast("已改回單選，只保留最後選的範圍"); } selRedraw(); break;
    case "gmock": sel.gMock = +d.v; sel.mode = +d.v ? "exam" : "custom"; selRedraw(); break;
    case "gpart": {
      const v = +d.v;
      const ps = sel.gParts || (sel.gParts = []), k = ps.indexOf(v); if (k >= 0) { if (ps.length > 1) ps.splice(k, 1); } else ps.push(v);
      sel.gPart = ps[0];
      selRedraw(); break;
    }
    case "skill-go": {   // 從進度條直接練某一部分：隨機組卷、只勾這部分的題型
      const b = bankById(d.b); if (!b) break;
      sel.banks = [b.id]; sel.gMock = 0; sel.mode = "custom"; sel.tags = Object.keys(b.tags).filter(t => skillOf(b, t) === d.k);
      save(); rerenderKeep(); setTimeout(() => { const c = document.querySelector(".bank .check.on"); if (c) c.closest(".bank").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" }); }, 60);
      toast(`已選好 ${b.title} 的${SK_NAME[d.k]}題型，可以按開始作答`); break;
    }
    case "exam-pick": {
      const b = bankById(d.id); const own = Object.keys(b.tags);
      if (b.tagIsType && sel.gMulti && d.i !== "all") {   // 複選：點一下加入／移除這個部分
        const ex = b.exams[+d.i].tags, has = ex.every(t => sel.tags.includes(t));
        const mine = own.filter(t => sel.tags.includes(t));
        if (has && mine.some(t => !ex.includes(t))) sel.tags = sel.tags.filter(t => !ex.includes(t));
        else if (!has) sel.tags = sel.tags.filter(t => !own.includes(t) || mine.length !== own.length).concat(ex.filter(t => !sel.tags.includes(t)));
      } else
      sel.tags = sel.tags.filter(t => !own.includes(t)).concat(d.i === "all" ? own : b.exams[+d.i].tags);
      selRedraw(); break;
    }
    case "tag": { const i = sel.tags.indexOf(d.k); if (i >= 0) sel.tags.splice(i, 1); else sel.tags.push(d.k); selRedraw(); break; }
    case "type": { const i = sel.types.indexOf(d.t); if (i >= 0) sel.types.splice(i, 1); else sel.types.push(d.t); selRedraw(); break; }
    case "mode": sel.mode = d.v; if (d.v === "exam") TYPE_ORDER.slice(0, 5).forEach(t => { if (!sel.types.includes(t)) sel.types.push(t); }); selRedraw(); break;
    case "count": if (act.getAttribute("aria-disabled")) { toast("1 題只給作文練習，目前勾選的範圍沒有作文"); break; } sel.count = +d.v; if (countOf(sel) !== sel.count) sel.count = countOf(sel); selRedraw(); break;
    case "start-jump": case "start": {
      if (!sel.banks.length) { toast("先勾選一個考試範圍"); break; }
      const refs = sel.mode === "custom" && !geptMock(sel) ? drawFor(sel) : buildRefs(sel); if (!refs.length) { toast("這個範圍沒有題目"); break; }
      const nm = (($("#who") || {}).value || store.who || "").trim();
      if (!nm) { toast("請先輸入作答人名字"); const f = $("#who"); if (f) { f.focus(); f.scrollIntoView({ block: "center" }); } break; }
      store.who = nm; store.names = [nm, ...store.names.filter(n => n !== nm)].slice(0, 8);
      if (sel.mode === "custom") { markDrawn(refs, nm); DRAW = null; }
      const titles = sel.banks.map(id => scopeTitle(bankById(id))).join("＋");
      // 英檢模擬考：照正式考試時間倒數（閱讀 35 分、寫作 40 分）
      let limit = 0;
      const gm = geptMock(sel);
      if (gm) (gm.bank.timeLimits || []).forEach(([tags, min]) => { if (tags.some(t => gm.tags.includes(t))) limit += min * 60; });
      else if (sel.mode === "exam") sel.banks.map(bankById).forEach(b => (b.timeLimits || []).forEach(([tags, min]) => { if (tags.some(t => sel.tags.includes(t))) limit += min * 60; }));
      const blind = gm ? !!gm.blind : sel.mode === "exam";   // 模擬段考也照正式考：交卷前不顯示對錯、沒有提示（2026-12-14 H1）
      const opts = { kind: "exam", limit, blind, mock: !!gm, adaptive: gm && gm.adaptive ? adaptivePlan(gm) : null, title: gm ? `${titles}・${(gm.root && (gm.root.mockNames || [])[gm.n - 1]) || "正式模擬卷 " + gm.n}・${gm.name.replace(/（.*?）/g, "")}` : `${titles}・${sel.mode === "exam" ? (limit ? "模擬測驗" : "模擬段考") : paperBank(sel) ? "隨機組卷" : "自訂練習"}`, banks: gm ? [gm.bank.id] : sel.banks.slice() };
      // 這個名字在這台裝置還沒有個人代碼 → 先登記（名字被別人用了就請他輸入代碼）
      if (typeof ensureCode === "function" && !store.codes[nm]) { act.disabled = true; ensureCode(nm).then(ok => { act.disabled = false; if (ok) newSession(refs, opts); }); }
      else newSession(refs, opts);
      break;
    }
    case "zone-start": {   // 學生專區：整回照順序、正式考模式（做完才公布對錯）
      const b = bankById(d.id); if (!b) break;
      const nm = (($("#who") || {}).value || store.who || "").trim();
      store.who = nm; store.names = [nm, ...store.names.filter(n => n !== nm)].slice(0, 8);
      const refs = b.items.flatMap(it => it.type === "group" ? it.qs.map(q => b.id + ":" + q.id) : [b.id + ":" + it.id]);
      const opts = { kind: "exam", limit: b.minutes * 60, blind: true, title: `學生專區・${b.title}`, banks: [b.id] };
      if (typeof ensureCode === "function" && !store.codes[nm]) { act.disabled = true; ensureCode(nm).then(ok => { act.disabled = false; if (ok) newSession(refs, opts); }); }
      else newSession(refs, opts);
      break;
    }
    case "resume": S = store.sessions.find(x => x.id === d.id); if (S) { if (S.who) store.who = S.who; wordMode = false; showHint = false; go("quiz"); } break;
    case "discard": sheet(`<h3>刪除這份存檔？</h3><p class="muted" style="margin:0 0 16px">還沒交卷的答案和生字都不會保存。</p><div class="row" style="justify-content:flex-end"><button class="btn" data-act="close-sheet">取消</button><button class="btn danger" data-act="discard-now" data-id="${d.id}">刪除</button></div>`); break;
    case "discard-now": store.sessions = store.sessions.filter(x => x.id !== d.id); save(true); closeSheet(); render(); break;
    case "pick-who": store.who = d.n; store.histWho = ""; save(); rerenderKeep(); break;   // F17：點名字只切換作答人，不自動跳名片視窗（首頁有「選一位角色」入口）
    case "save-now": autoSave(S.idx); S.saved = Date.now(); save(true); toast("已存檔，下次在首頁「繼續作答」接著做"); break;
    case "hist-who": store.histWho = d.n; save(); rerenderKeep(); break;
    case "vocab-who": store.vocabWho = d.n; save(); rerenderKeep(); break;
    case "close-sheet": closeSheet(); break;
    case "wait-cancel": closeSheet(); toast("已取消交卷，可以繼續作答。已經送出的會繼續批改"); break;

    // quiz
    case "opt": lgFocus(act); if (S && (!S.ans[S.idx] || S.blind)) { const st = work(S.idx).struck || []; if (st.includes(+d.k)) { toast("這個選項已劃掉，先取消劃掉再選"); break; } commit(+d.k); } break;
    case "mpick": if (S && (!S.ans[S.idx] || S.blind)) { const w2 = work(S.idx), p = w2.picks || (w2.picks = []), k = +d.k, j = p.indexOf(k); if (j >= 0) p.splice(j, 1); else p.push(k); save(); rerenderKeep(); } break;
    case "strike": { lgFocus(act); const w2 = work(S.idx); const st = w2.struck || (w2.struck = []); const k = +d.k; const i = st.indexOf(k); if (i >= 0) st.splice(i, 1); else st.push(k); save(); const el = act.closest(".opt"); el.classList.toggle("struck"); break; }
    case "prev": gotoQ(S.idx - 1); break;
    case "next": gotoQ(S.idx + 1); break;
    case "hint": showHint = !showHint; if (showHint && !S.ans[S.idx]) work(S.idx).hint = true; save(); rerenderKeep(); break;
    case "wordmode": wordMode = !wordMode; toast(wordMode ? "生字模式：點任何單字都會加入生字表" : "已關閉生字模式"); rerenderKeep(); break;
    case "grid": {
      autoSave(S.idx);
      sheet(`<div class="sheet-top"><h3>題號</h3><button class="icon-btn" data-act="close-sheet" aria-label="關閉">${I.x}</button></div><div class="sheet-mid">${gridHTML()}</div>
      <div class="sheet-end">${gridLegend()}<div class="row"><button class="btn" data-act="close-sheet">關閉</button><button class="btn primary" data-act="finish">交卷</button></div></div>`);   // F26：有關閉鈕（Esc 也可以關）；關閉、交卷固定在上下兩端，只有題號會捲（2026-12-27 F20）
      $("#scrim .sheet").classList.add("pin"); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      const c = $("#scrim .gn.cur"); if (c) c.scrollIntoView({ block: "center" });
      break;
    }
    case "goto": closeSheet(); if (!pageJump(+d.i)) gotoQ(+d.i); break;
    case "goto-force": closeSheet(); gotoQ(+d.i, true); break;
    case "exit": sheet(`<h3>要離開嗎？</h3><p class="muted" style="margin:0 0 16px">選「暫存離開」之後可以從首頁繼續。</p><div class="row" style="justify-content:flex-end"><button class="btn" data-act="close-sheet">繼續作答</button><button class="btn" data-act="save-exit">暫存離開</button><button class="btn danger" data-act="quit-nosave">不存檔離開</button><button class="btn primary" data-act="finish">交卷</button></div><div class="row" style="justify-content:flex-start;margin-top:10px"><button class="btn ghost sm" data-act="bug-here">${typeof BUG_ICON === "string" ? BUG_ICON : ""}本題有誤？回報問題</button></div>`); break;
    case "quit-nosave": if (!answeredCount() && !S.qs.some((_, i) => halfDone(i) || String((S.work[i] || {}).val || "").trim()) && !Object.keys(S.words || {}).length) { quitNow(); break; }   // 什麼都還沒寫：不用再問一次（2026-12-27 F19）
      sheet(`<h3>不存檔離開？</h3><p class="muted" style="margin:0 0 16px">這份的答案和生字都不會保存，也不會留在「繼續作答」。</p><div class="row" style="justify-content:flex-end"><button class="btn" data-act="close-sheet">取消</button><button class="btn danger" data-act="quit-now">確定離開</button></div>`); break;
    case "quit-now": quitNow(); break;
    case "save-exit": autoSave(S.idx); S.saved = Date.now(); save(true); S = null; go("home"); toast("已存檔"); break;
    case "finish": closeSheet(); askFinish(); break;
    case "finish-now": closeSheet(); finishGo(); break;
    case "goto-draft": closeSheet(); gotoQ(+d.i); break;
    case "submit": submitCurrent(); break;
    case "essay-submit": { const w2 = work(S.idx); w2.val = $("#essayin").value; if (wcount(w2.val) < 5) { toast("先寫幾句再看範文"); break; } w2.submitted = true; save(); rerenderKeep(); break; }
    case "essay-rate": { const w2 = work(S.idx); commit({ text: w2.val, level: +d.v }); break; }
    case "rv-jump": { if (rvFilter !== "all" && !document.getElementById("rv-" + d.i)) { rvFilter = "all"; rerenderKeep(); } const el = document.getElementById("rv-" + d.i); if (el) { const sec = el.closest(".rv-sec"); if (sec) sec.open = true; el.open = true; el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("pop"); } break; }
    case "claim": { const a = S.ans[S.idx], X = getQ(S.idx); a.claim = true; a.pts = maxPts(X.q, X.bank); a.correct = true; save(); rerenderKeep(); toast("已反應給老師，這題先給你分數"); break; }
    case "selfok": case "selfpts": { const a = S.ans[S.idx], X = getQ(S.idx), v = d.v === undefined ? maxPts(X.q, X.bank) : +d.v; a.pts = v; a.correct = v >= passPts(X.q, X.bank); a.self = true; save(); rerenderKeep(); break; }
    case "opick": { const w2 = work(S.idx); const p = w2.pick || (w2.pick = []); const k = +d.k; const i = p.indexOf(k); if (i >= 0) p.splice(i); else p.push(k); save(); rerenderKeep(); break; }
    case "order-reset": work(S.idx).pick = []; save(); rerenderKeep(); break;
    case "tile": { const w2 = work(S.idx), q2 = getQ(S.idx).q, sq = w2.seq || (w2.seq = []), h0 = sq.indexOf(null);
      if (q2.frame && h0 >= 0) sq[h0] = +d.k; else if (sq.length < q2.tiles.length) sq.push(+d.k); save(); rerenderKeep(); break; }
    case "slot": { const w2 = work(S.idx), q2 = getQ(S.idx).q;
      if (q2.frame) { w2.seq[+d.k] = null; while (w2.seq.length && w2.seq[w2.seq.length - 1] === null) w2.seq.pop(); } else w2.seq.splice(+d.k, 1); save(); rerenderKeep(); break; }
    case "scr-reset": work(S.idx).seq = []; work(S.idx).mark = ""; save(); rerenderKeep(); break;
    case "scr-p": { const w2 = work(S.idx); w2.mark = w2.mark === d.v ? "" : d.v; save(); rerenderKeep(); break; }
    case "m-left": { const w2 = work(S.idx); const k = +d.k; if (w2.pairs[k] !== undefined && w2.pairs[k] !== null) { delete w2.pairs[k]; w2.selL = null; } else w2.selL = w2.selL === k ? null : k; save(); rerenderKeep(); break; }
    case "m-right": {
      const w2 = work(S.idx); const r = +d.k;
      const owner = Object.keys(w2.pairs).find(l => w2.pairs[l] === r);
      if (owner !== undefined) { delete w2.pairs[owner]; save(); rerenderKeep(); break; }
      if (w2.selL === null || w2.selL === undefined) { toast("先點左邊的項目"); break; }
      w2.pairs[w2.selL] = r; w2.selL = null; save(); rerenderKeep(); break;
    }
    case "m-reset": { const w2 = work(S.idx); w2.pairs = {}; w2.selL = null; save(); rerenderKeep(); break; }
    case "etok": { const w2 = work(S.idx); w2.tok = +d.k; const f = $("#errfix"); w2.fix = f ? f.value : ""; save(); rerenderKeep(); setTimeout(() => { const f2 = $("#errfix"); if (f2) f2.focus(); }, 30); break; }

    // popover
    case "speak": speak(d.w); break;
    case "w-close": closePop(); break;
    case "w-unmark": delete S.words[d.k]; document.querySelectorAll(`.w[data-k="${CSS.escape(d.k)}"], [data-p="${CSS.escape(d.k)}"]`).forEach(x => { if (!x.dataset.p || x.dataset.p === d.k) x.classList.remove("marked"); }); save(); closePop(); break;
    case "w-single": if (popEl) { const el = popEl; closePop(); el._single = true; markWord(el); el._single = false; } break;

    // results
    case "open-att": rvFilter = "all"; rvSkip = false; resultBack = view === "teacher" ? "teacher" : "hist"; go("result", d.id); break;
    case "rv-filter": rvFilter = d.v; rerenderKeep(); break;
    case "rv-skip": rvSkip = !!t.checked; rerenderKeep(); break;
    case "drill-redo": { const att = findAtt(d.id), who = att.who || "未署名", voc = store.vocab[who] || {};
      startDrill(drillWrong(att).map(k => { const v = voc[k], w = (att.words || {})[k]; return v ? { k: v.k, pos: v.pos, zh: v.zh, ph: v.ph, surf: v.surf, ctx: (v.ctx || [])[0] || "" } : w || (DICT[k] ? { k, pos: DICT[k].pos, zh: DICT[k].zh } : PHR[k] ? { k, pos: "phr.", zh: PHR[k].zh, ph: 1 } : null); }).filter(Boolean), "單字練習・錯的再練", att.who); break; }
    case "drill-att": { const att = findAtt(d.id), sb = studentBankOf(att); startDrill(Object.values(att.words || {}), "單字練習・" + (sb ? sb.title : att.title.split("・")[0]), att.who, sb ? [...paperWords(sb.id)] : null); break; }
    case "retry-wrong": {
      const att = findAtt(d.id);
      const only = retryIdx(att, false), refs = (rvSkip || !only.length ? retryIdx(att, true) : only).map(i => att.qs[i]);
      if (!refs.length) { toast("這些錯題已經從題庫移除了"); break; }
      newSession(refs, { kind: "exam", who: att.who, title: "錯題重練・" + att.title.split("・")[0], banks: att.banks });
      break;
    }
    case "del-att": {
      // 2026-12-13 F8／F13：原本「刪除?」2.5 秒就跳回叉叉（畫面重繪時也會），改成確認視窗，並說明會一起扣掉什麼
      const att = findAtt(d.id); if (!att) break;
      sheet(`<h3>刪除這筆紀錄？</h3><p style="margin:0 0 8px"><b>${esc(att.title)}</b>（${fmtDate(att.date)}，${num(att.score)} / ${num(att.total)} 分）</p>
        <p class="muted" style="margin:0 0 16px;font-size:14px">刪除後這份作答的經驗值、今日任務進度、連續練習天數都會重新計算，不能復原。單字本裡的生字會保留。</p>
        <div class="row" style="justify-content:flex-end"><button class="btn" data-act="close-sheet">取消</button><button class="btn danger" data-act="del-att-ok" data-id="${esc(d.id)}">刪除</button></div>`);
      break;
    }
    case "del-att-ok": {
      { const a0 = findAtt(d.id); if (a0) attForget(a0); }   // 雲端還有這一份：記住不要再抓回來
      closeSheet(); store.attempts = store.attempts.filter(a => a.id !== d.id); save(true); render(); toast("已刪除");
      break;
    }
    case "backup-legacy": {
      let code = ""; try { code = btoa(unescape(encodeURIComponent(JSON.stringify({ v: 1, attempts: store.attempts, vocab: store.vocab })))); } catch (er) { }
      sheet(`<h3>備份碼</h3><p class="muted" style="margin:0 0 10px">把這段文字存到備忘錄或傳給自己，之後在「貼上備份碼還原」貼回來。</p><textarea class="field" id="bk" readonly style="font-size:12px;min-height:140px">${esc(code)}</textarea><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-act="close-sheet">關閉</button><button class="btn primary" data-act="copy">複製</button></div>`);
      break;
    }
    case "copy": { const t = $("#bk"); const v = t.value; const done = () => toast("已複製"); try { navigator.clipboard.writeText(v).then(done, () => { t.select(); toast("請手動複製（已全選）"); }); } catch (er) { t.select(); toast("請手動複製（已全選）"); } break; }
    case "restore": sheet(`<h3>貼上備份碼</h3><textarea class="field" id="rs" style="font-size:12px;min-height:140px" placeholder="在這裡貼上備份碼"></textarea><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-act="close-sheet">取消</button><button class="btn primary" data-act="do-restore">還原</button></div>`); break;
    case "do-restore-legacy": {
      try {
        const data = JSON.parse(decodeURIComponent(escape(atob($("#rs").value.trim()))));
        const ids = new Set(store.attempts.map(a => a.id)); let n = 0;
        cleanAtts(data.attempts).forEach(a => { if (!ids.has(a.id)) { store.attempts.push(a); n++; } });
        store.attempts.sort((a, b) => b.date - a.date);
        let vb = data.vocab || {}; if (Object.values(vb).some(v => v && typeof v.k === "string")) vb = { "未署名": vb };
        Object.entries(cleanVocab(vb)).forEach(([who, words]) => { const T = store.vocab[who] || (store.vocab[who] = {}); Object.entries(words).forEach(([k, v]) => { if (!T[k]) T[k] = v; }); });
        save(true); closeSheet(); render(); toast(`已還原 ${n} 筆紀錄`);
      } catch (er) { toast("備份碼格式不對，請確認有完整貼上"); }
      break;
    }

    // vocab
    case "vremove": { const own = vocabOwner(); lastRemoved = { own, k: d.k }; wset(own, d.k, 1); save(); rerenderKeep(); toast(`「${d.k}」已移到「已學會」`, { label: "復原", act: "vundo" }); wpushSoon(); break; }   // F16：可以復原；字不刪，移到收起來的「已學會」（devsync.js）
    case "vback": { const own = vocabOwner(); wset(own, d.k, 0); save(); rerenderKeep(); toast(`「${d.k}」已放回單字本`); wpushSoon(); break; }
    case "vundo": { const r = lastRemoved; if (r) { wset(r.own, r.k, 0); save(); rerenderKeep(); wpushSoon(); } lastRemoved = null; document.querySelectorAll(".toast").forEach(t => t.remove()); if (r) toast(`「${r.k}」已放回單字本`); break; }
    case "drill-all": startDrill(vocabLive(vocabOwner()).map(v => ({ k: v.k, pos: v.pos, zh: v.zh, ph: v.ph, surf: v.surf, ctx: v.ctx[0] || "" })), "單字練習・單字本", vocabOwner()); break;
    case "drill-weak": {
      const list = vocabLive(vocabOwner()).sort((a, b) => (b.miss - b.ok + b.n) - (a.miss - a.ok + a.n)).slice(0, 10);
      startDrill(list.map(v => ({ k: v.k, pos: v.pos, zh: v.zh, ph: v.ph, surf: v.surf, ctx: v.ctx[0] || "" })), "單字練習・最常錯的字", vocabOwner()); break;
    }
  }
});
document.addEventListener("mouseover", e => { const p = e.target.closest && e.target.closest(".ph"); document.querySelectorAll(".ph.hov").forEach(x => { if (!p || x.dataset.g !== p.dataset.g) x.classList.remove("hov"); }); if (p) document.querySelectorAll(`[data-g="${p.dataset.g}"]`).forEach(x => x.classList.add("hov")); });
document.addEventListener("input", e => {
  if (e.target.id === "who") { store.who = typeof canonName === "function" ? canonName(e.target.value) : e.target.value.trim(); store.histWho = ""; save(); document.querySelectorAll('[data-act="pick-who"]').forEach(c => c.setAttribute("aria-pressed", c.dataset.n === store.who)); return; }
  if (!S || view !== "quiz") return;
  const w = work(S.idx);
  if (e.target.id === "spellin" || e.target.id === "transin" || e.target.id === "gapin") { w.val = e.target.value; save(); }
  if (e.target.id === "errfix") { w.fix = e.target.value; save(); }
  if (["spellin", "transin", "gapin", "errfix", "essayin"].includes(e.target.id)) w.tw = Math.round(S.elapsed);   // 最後一次寫這題是第幾秒（寫作趨勢圖照完成順序排）
  if (e.target.id === "essayin") { w.val = e.target.value; save(); const c = $("#wc"); if (c) c.textContent = `${wcount(w.val)} 字（建議 ${getQ(S.idx).q.minWords || 50} 字以上）`; }
  if (["spellin", "transin", "gapin", "errfix", "essayin"].includes(e.target.id)) { quizMetaSync(); confirmSync(); }
});
/* 名字輸入完（Enter 或離開輸入框）：學生專區出現或消失 */
document.addEventListener("change", e => { if (e.target && e.target.id === "who" && view === "home" && !!document.querySelector(".zone-list") !== !!zoneName(store.who)) rerenderKeep(); });
document.addEventListener("keydown", e => {
  if (view !== "quiz" || !S) return;
  const tag = (e.target.tagName || "").toLowerCase(), typing = tag === "input" || tag === "textarea" || tag === "select";
  const letter = !e.metaKey && !e.ctrlKey && !e.altKey && /^[a-l]$/i.test(e.key) ? "abcdefghijkl".indexOf(e.key.toLowerCase()) : -1;
  if ($("#scrim")) { if ($("#scrim .grid-nums") && letter >= 0 && !typing && canPick(S.idx)) closeSheet(); else return; }   // F26：題號面板開著時按 A～D 也照常作答（先關面板）；正在打字（翻譯題）時不關（2026-12-27 F20）
  if (e.key === "Enter" && (e.target.id === "spellin" || e.target.id === "gapin" || e.target.id === "errfix" || (e.target.id === "transin" && !e.shiftKey))) { e.preventDefault(); if (!S.ans[S.idx]) submitCurrent(); else gotoQ(S.idx + 1); return; }
  if (typing) return;
  if (e.key === "ArrowRight") gotoQ(S.idx + 1);
  if (e.key === "ArrowLeft") gotoQ(S.idx - 1);
  if (letter < 0 || cfPage(S.idx) || typeof toeflLHide === "function" && toeflLHide(S.idx)) return;
  const i = keyTarget(); if (i < 0 || !canPick(i)) return;
  const q = getQ(i).q; if (letter >= q.opts.length || q.lab && q.lab[0] !== "A") return;   // 雅思段落標題是 i、ii…，字母鍵不適用
  if (i !== S.idx) { S.idx = i; subMark(); }
  if (q.type === "msel") { const b = document.querySelector(`${grpPage(i) ? `#qcard .lsub[data-i="${i}"]` : "#qcard"} .opt-main[data-k="${letter}"]`); if (b) b.click(); return; }   // 多選：字母鍵＝點那個選項
  if ((work(i).struck || []).includes(letter)) { toast("這個選項已劃掉，先取消劃掉再選"); return; }
  commit(letter, "key");
});
// 每次進題目前準備亂序
const _render = render;
render = function () { if (view === "quiz" && S) prepWork(S.idx); _render(); };

/* ================= 啟動 ================= */
function start(data) {
  if (data && data.sessions && !store.sessions.length) store.sessions = data.sessions;
  // 題庫改版後，暫存裡有已刪除題目的那一份無法繼續作答，直接移除
  const ok = r => typeof r !== "string" || QX[r], n0 = store.sessions.length, all0 = store.sessions;
  store.sessions = store.sessions.filter(x => (x.qs || []).every(ok) && (x.adaptive || []).every(p => ["router", "lower", "upper"].every(k => (p[k] || []).every(ok))));
  if (store.sessions.length !== n0) window.apxFailed ? store.sessions = all0 : save(true);   // 有題庫檔沒下載成功（boot.js）：找不到題目不代表題目被刪掉，存檔不能刪
  fxInit();
  animNext = false;   // 開站第一次不用進場動畫（被開場動畫蓋住；而且動畫的 fill 會讓首頁卡片的毛玻璃失效）
  render();
  window.dispatchEvent(new Event("apex-ready"));   // 開場動畫（intro.js）等這個訊號再收起
}
if (window.claude && window.claude.hot) {
  window.claude.hot.snapshot && window.claude.hot.snapshot(() => ({ sessions: store.sessions }));
}
// 等後面的模組（toefl、aigrade、card…）都載入完再畫第一個畫面
const boot = () => window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
window.apxScripts ? addEventListener("apex-loaded", boot, { once: true }) : document.addEventListener("DOMContentLoaded", boot, { once: true });   // load.js 全部載完才啟動；沒有 load.js＝瀏覽器還在用快取的舊 index.html
/* 低階裝置（記憶體 ≤ 4GB 或核心數 ≤ 4）：加 low-perf，CSS 會關掉毛玻璃與背景動畫（2026-11-08） */
if ((navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)) document.documentElement.classList.add("low-perf");

/* 背景視差：滑鼠移動或手機傾斜時，背景跟著微微移動 */
(() => {
  const el = document.querySelector(".bg-move"); if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0, last = 0;
  /* 背景一動，上面每塊毛玻璃都要重算：120Hz 螢幕也只更新到 60 次，差不到 0.2px 就停（2026-12-25 省電） */
  const step = t => {
    if (t - last < 12) { raf = requestAnimationFrame(step); return; } last = t;
    x += (tx - x) * .06; y += (ty - y) * .06; el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`; raf = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(step) : 0;
  };
  const go = (nx, ny) => { tx = nx * 18; ty = ny * 18; if (!raf) raf = requestAnimationFrame(step); };
  addEventListener("pointermove", e => go(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5), { passive: true });
  addEventListener("deviceorientation", e => { if (e.gamma != null) go(Math.max(-1, Math.min(1, e.gamma / 30)) / 2, Math.max(-1, Math.min(1, (e.beta - 45) / 30)) / 2); }, { passive: true });
})();

/* 淺色／深色模式：沒手動選過一律深色（2026-12-15 Allen，不再跟著系統）；設定頁選了淺色才是淺色 */
function curTheme() { return document.documentElement.dataset.theme === "dark" ? "dark" : "light"; }
function applyTheme() {
  const t = store.settings.theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = t;
  document.documentElement.style.colorScheme = t;
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute("content", t === "dark" ? "#08080a" : "#f3f0fa"));
  if (typeof applyBackdrop === "function") applyBackdrop();   // 背景庫（backdrops.js）：主題和背景深淺不同時加深遮罩
}
applyTheme();
document.addEventListener("click", e => {
  if (!e.target.closest('[data-act="theme"]')) return;
  store.settings.theme = curTheme() === "dark" ? "light" : "dark"; store.settings.backdrop = ""; save(true);
  document.documentElement.classList.add("theme-anim"); applyTheme(); rerenderKeep();
  setTimeout(() => document.documentElement.classList.remove("theme-anim"), 700);
});
/* 所有可展開的區塊（解析、待批改、聽力原文…）：點標題時用高度動畫展開／收合 */
document.addEventListener("click", e => {
  const sm = e.target.closest("details > summary"); if (!sm) return;
  const d = sm.parentElement; if (d.classList.contains("bank-group")) return;   // 題庫群組有自己的動畫
  if (e.target.closest("button, a, input") && e.target.closest("button, a, input") !== sm) return;
  if (reduced() || !d.animate) return;
  e.preventDefault();
  if (d._anim) { const old = d._anim; d._anim = null; old.cancel(); d.style.overflow = ""; }
  const start = d.offsetHeight;
  if (!d.open) {
    d.open = true;
    const end = d.offsetHeight;
    d.style.overflow = "hidden";
    const an = d._anim = d.animate([{ height: start + "px" }, { height: end + "px" }], { duration: 340, easing: "cubic-bezier(.2,.9,.25,1)" });
    const done = () => { if (d._anim !== an) return; d.style.overflow = ""; d._anim = null; };
    an.onfinish = an.oncancel = done; setTimeout(() => { if (d._anim === an) { an.cancel(); } }, 420);   // 保底：分頁在背景時動畫會暫停
  } else {
    const end = sm.offsetHeight + parseFloat(getComputedStyle(d).paddingTop) + parseFloat(getComputedStyle(d).paddingBottom) + parseFloat(getComputedStyle(d).borderTopWidth) * 2;
    d.style.overflow = "hidden";
    const an = d._anim = d.animate([{ height: start + "px" }, { height: end + "px" }], { duration: 260, easing: "cubic-bezier(.4,0,.2,1)" });
    const done = () => { if (d._anim !== an) return; d.open = false; d.style.overflow = ""; d._anim = null; };
    an.onfinish = done; an.oncancel = () => { if (d._anim === an) { d.style.overflow = ""; d._anim = null; } };
    setTimeout(() => { if (d._anim === an) { done(); an.cancel(); } }, 340);   // 保底
  }
});
/* F35：不支援 field-sizing 的瀏覽器（Safari 舊版）用程式讓寫作框長高 */
document.addEventListener("input", e => {
  const t = e.target; if (!t || t.tagName !== "TEXTAREA" || !t.classList.contains("essay") || CSS.supports("field-sizing", "content")) return;
  t.style.height = "auto"; t.style.height = Math.max(240, t.scrollHeight + 4) + "px";
});


/* 作答時，底部浮動的上一題／題號／下一題會蓋住正在讀的文章（2026-12-15 多益測試報告：手機、平板；同日統測測試：電腦也一樣）：
   往下捲（在讀）時收起，往上捲、停在頁底附近或點一下畫面時再出現。只動 transform。 */
(function () {
  let lastY = 0, ticking = false;
  const bar = () => document.querySelector(".qbar");
  const show = on => { const b = bar(); if (b) b.classList.toggle("qbar-away", !on); };
  /* 只有「使用者自己往下捲」才收起（2026-12-27 F5）：手機打字時鍵盤彈出、收起、瀏覽器自動捲到輸入框都會觸發 scroll，以前會被當成在讀文章，工具列收起來就一直不見。
     g＝最近一次手指滑動、滾輪、方向鍵的時間，慣性捲動中會一直延長；quiet＝這段時間內不收（剛打完字、剛確認答案） */
  let g = 0, quiet = 0;
  window.qbarShow = () => { quiet = Date.now() + 900; show(true); };
  const typing = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !!a.closest("#app"); };
  ["touchmove", "wheel"].forEach(t => addEventListener(t, () => { g = Date.now(); }, { passive: true }));
  addEventListener("keydown", e => { if (["ArrowDown", "PageDown", " ", "End"].includes(e.key) && !typing()) g = Date.now(); });
  addEventListener("mousedown", e => { if (e.target === document.documentElement) g = Date.now() + 1e4; });   // 拖捲軸
  addEventListener("mouseup", () => { if (g > Date.now()) g = Date.now(); });
  addEventListener("focusout", e => { if (e.target.closest && e.target.closest("#app.is-quiz")) window.qbarShow(); });
  if (window.visualViewport) { let vh = visualViewport.height; visualViewport.addEventListener("resize", () => { const up = visualViewport.height > vh + 60; vh = visualViewport.height; if (up) window.qbarShow(); }); }   // 鍵盤收起來了
  addEventListener("scroll", () => {
    const app = document.getElementById("app"), y = scrollY;
    if (!app || !app.classList.contains("is-quiz")) { if (!ticking) show(true); ticking = true; lastY = y; return; }   // 2026-12-15 統測測試：電腦（寬 1440）也會蓋住選項，所以所有寬度都一樣
    ticking = false;
    const nearEnd = y + innerHeight >= document.documentElement.scrollHeight - 90;
    const now = Date.now(), mine = now - g < 260; if (mine && g < now) g = now;
    if (nearEnd || y < 60 || y < lastY - 6) show(true);
    else if (y > lastY + 6 && mine && now > quiet && !typing()) show(false);
    if (Math.abs(y - lastY) > 6) lastY = y;
  }, { passive: true });
  addEventListener("click", e => { if (!e.target.closest || !e.target.closest(".qbar")) show(true); }, true);
})();

