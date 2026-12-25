/* ===== 口說作答流程（全民英檢初級＋托福 2026 新制）：照官方流程自動進行 =====
   托福 Listen and Repeat：句子播一次 → 嗶 → 照原句說一次（8／10／12 秒）；Take an Interview：問題播一次 → 嗶 → 回答 45 秒，沒有準備時間
   複誦：題目播兩次（間隔約 1.5 秒）→ 嗶一聲 → 跟著唸（錄音，時間到自動停）
   朗讀句子與短文：看 1 分鐘 → 嗶 → 錄 1 分鐘（5 句＋短文照官方算 6 題，共用一段錄音）
   回答問題：題目播兩次 → 嗶 → 回答 15 秒
   正式模擬卷（S.mock）：像正式考試一樣一路考完：不能重聽、重錄，不自評，錄完自動上傳並進下一題；評分交給老師（之後接 AI 批改）
   練習：錄音中可以按「重聽題目」（停掉這段錄音、再播一次題目、嗶聲後重新錄）；錄完先聽自己剛錄的（只在記憶體），按「送出批改」才送 AI（不滿意可重錄，不浪費 AI 額度），
   送出後看原句／參考回答、聽示範；AI 不能用時自評 */
let GSP = null;                 // 這一題的進行狀態 { key, i, phase: play|prep|rec|done, n, t0, dur, timer, mr, blob, url }
let GSTREAM = null, GACTX = null;
const GS_PART = {
  "g-repeat": ["第一部分・複誦", "題目不印在試卷上，會播出兩次，兩次之間約有 1～2 秒的間隔。聽完兩次、聽到嗶聲後，請立刻跟著唸一次。"],
  "g-read": ["第二部分・朗讀句子與短文", "請先用 1 分鐘的時間閱讀下面的句子與短文，聽到嗶聲後，以正常的速度在 1 分鐘內將句子和短文清楚正確地唸出來。"],
  "g-answer": ["第三部分・回答問題", "題目不印在試卷上，每題播出兩次。聽到嗶聲後請馬上回答，每題回答時間 15 秒；不一定要用完整的句子，請在作答時間內盡量表達。"],
  "i-read": ["第一部分・朗讀短文", "請先用 1 分鐘的時間默讀下面 2 篇短文（不要發出聲音），聽到嗶聲後，在 2 分鐘內以正常的速度，清楚正確地讀出這 2 篇短文。"],
  "i-answer": ["第二部分・回答問題", "題目不印在試卷上，每題播出兩次。聽完請立即回答：第 1～5 題每題回答 15 秒，第 6～10 題每題回答 30 秒；不一定要用完整的句子，請在作答時間內儘量表達。"],
  "i-pic": ["第三部分・看圖敘述", "下面有一張圖片和幾個相關的問題。請先用 30 秒看圖和問題，聽到嗶聲後在 1 分半內回答；直接回答，不需要唸出題號和題目。"],
  "repeat": ["Listen and Repeat", "句子只播一次。聽到嗶聲後，照你聽到的原句完整說一次（只能說一次）。"],
  "ie-p1": ["Part 1・Introduction and interview", "考官的問題只播一次。聽到嗶聲後直接回答，每題最多 30 秒；不用背稿，自然地回答並加一點理由或例子。"],
  "ie-p2": ["Part 2・Individual long turn", "先看題卡，有 1 分鐘準備（可以在紙上做筆記），聽到嗶聲後連續說 1～2 分鐘；到 2 分鐘會自動停止。題卡上的每一點都要講到。"],
  "ie-p2r": ["Part 2・Rounding-off question", "題卡說完後，考官會再問一個和題卡有關的簡短問題。問題只播一次，聽到嗶聲後簡短回答，最多 20 秒。"],
  "ie-p3": ["Part 3・Two-way discussion", "問題和 Part 2 的主題有關、比較抽象。考官的問題只播一次，聽到嗶聲後回答，每題最多 60 秒；要說明理由、比較不同看法、舉例。"],
  "interview": ["Take an Interview", "訪談者的問題只播一次。聽到嗶聲後馬上回答，作答時間 45 秒，沒有準備時間；請回答問題並說明理由或例子。"]
};
const gsAudioQ = q => !gsPrep(q);                               // 題目是用聽的（可以重聽）：複誦、回答問題、托福兩題
const gsRead = q => q.mode === "g-read" || q.mode === "i-read";   // 先看再唸（英檢初級朗讀、中級朗讀短文）
const gsPrep = q => gsRead(q) || q.mode === "i-pic" || q.mode === "ie-p2";            // 有準備時間的題型（中級看圖敘述：先看 30 秒）
const gsTwice = q => q.gept || q.gi;                            // 英檢（初級、中級）題目播兩次；托福只播一次
const gsKey = i => S.id + ":" + ctSpan(i)[0];
const gsCur = i => GSP && GSP.key === gsKey(i) ? GSP : null;
const gsMock = () => !!(S && S.mock);
const gsIeOff = () => { const X = S && getQ(S.idx); return !!(X && X.q.ielts) && !(typeof IELTS_SPEAK_AI !== "undefined" && IELTS_SPEAK_AI); };   // 雅思口說：批改系統還沒做好前不送 AI、直接自評（2026-12-20）
const gsAI = () => typeof gsaOn === "function" && gsaOn() && !(typeof aiPausedNow === "function" && aiPausedNow()) && !gsIeOff();   // AI 維護中：按鈕只寫「送出」
function gsAnswered(i) { const [a, b] = ctSpan(i); for (let k = a; k <= b; k++) if (!S.ans[k]) return false; return true; }
const gsAlive = G => GSP === G && view === "quiz" && S && gsKey(S.idx) === G.key;
function gsRender() { if (view === "quiz") rerenderKeep(); }

/* ---------- 畫面 ---------- */
function geptSpeakHTML(q, i, a) {
  const X = getQ(i), mock = gsMock(), G = gsCur(i), done = gsAnswered(i), [part, instr] = GS_PART[q.mode], s0 = ctSpan(i)[0];
  let h = `<div class="eyebrow">${q.gept ? "全民英檢初級口說" : q.gi ? "全民英檢中級口說" : q.ielts ? "IELTS Speaking" : "TOEFL Speaking"}・${part}</div><div class="instr">${instr}</div>`;
  if (q.mode === "ie-p1" && q.topic) h += `<div class="ie-topic"><span class="step-label">Topic</span><b>${esc(q.topic)}</b></div>`;
  if (q.mode === "ie-p2") h += `<div class="ie-card"><div class="ie-card-t">${esc(q.card[0])}</div><div class="ie-card-s">You should say:</div><ul>${q.card.slice(1, -1).map(t => `<li>${esc(t)}</li>`).join("")}</ul><div>${esc(q.card[q.card.length - 1])}</div></div>`;
  if (q.scenario) h += `<div class="boxed" style="font-size:15px">${esc(q.scenario)}</div>`;
  if (q.mode === "i-pic") h += `${q.img ? `<img class="essay-img" src="${esc(q.img)}" alt="看圖敘述的圖片" data-err="rm">` : ""}<ol class="gsp-qs">${q.qlist.map(t => `<li>${esc(t)}</li>`).join("")}</ol>`;
  if (gsRead(q)) h += `<div class="gsp-read">${X.group.passage.map((t, k, arr) => `<div class="gsp-line ${k === arr.length - 1 || q.mode === "i-read" ? "psg" : ""}"><span class="tag">${s0 + k + 1}</span><span>${esc(t)}</span></div>`).join("")}</div>`;
  h += `<div class="rec-box">${gsStatusHTML(q, G, done, mock)}</div>`;
  if (!mock && (G ? G.phase === "done" && G.sent : done || gsPend(i))) h += gsRevealHTML(q, X, done);   // 重新作答中、還沒送出：先不顯示答案
  return h;
}
/* 送出後重新整理過：錄音批改中，或批改失敗還沒自評（GSP 已經沒有了，只剩暫存的紀錄） */
const gsPend = i => typeof gsaBusy === "function" && (gsaBusy(S, i) || !!(S.work[ctSpan(i)[0]] || {}).gsaErr);
function gsStatusHTML(q, G, done, mock) {
  if (!mock && !G && !done && gsPend(S.idx)) return gsaBusy(S, S.idx) ? `<span class="gsp-st">${I.check}<span>錄音已送出，等 AI 批改。</span></span>` : `<button class="btn" data-act="gsp-redo">重新作答</button>`;
  if (done && mock) return `<span class="gsp-st">${I.check}<span>這題已錄音${(S.ans[ctSpan(S.idx)[0]].resp || {}).rec ? "" : "（沒有錄到聲音）"}。正式考試不能重錄。</span></span>`;
  if (done && (!G || G.sent)) return `<button class="btn" data-act="gsp-redo">重新作答</button>`;   // 2026-12-18：錄音不保留，送出後不能重聽
  if (!G) {
    const label = mock ? (S.gspStarted ? "繼續口說測驗" : "開始口說測驗") : gsRead(q) ? "開始（先看 1 分鐘）" : q.mode === "i-pic" ? "開始（先看圖 30 秒）" : q.mode === "ie-p2" ? "開始（準備 1 分鐘）" : "播放題目";
    return `<button class="btn primary" data-act="gsp-go">${gsPrep(q) ? I.play : I.speaker}<span>${label}</span></button>
    <span class="muted" style="font-size:13px">${mock ? "開始後會一路自動進行到口說測驗結束：播題目 → 嗶聲 → 錄音 → 下一題，中間不能重聽或重錄。請先確認麥克風可以使用、周圍安靜。" : (gsPrep(q) ? "準備時間結束會嗶一聲，接著自動錄音。" : "播完題目會嗶一聲，接著自動錄音。")}錄音只用來 AI 評分，評完就刪除，不會保留。</span>`;
  }
  if (G.phase === "play") return `<span class="gsp-st">${I.speaker}<span>${!G.n ? "重新播放題目，聽完會嗶一聲再開始錄音…" : gsTwice(q) ? `播放題目中（第 ${G.n} 次，共 2 次）…` : "播放中，仔細聽…"}</span></span>`;
  if (G.phase === "prep") return `<span class="gsp-st">${q.mode === "i-pic" ? "看圖準備時間" : q.mode === "ie-p2" ? "準備時間（可以做筆記）" : "閱讀準備時間"}，剩 <b class="tnum" id="gsp-time">${fmtTime(G.dur)}</b></span>${mock ? "" : `<button class="btn" data-act="gsp-skip">準備好了，開始${q.mode === "i-pic" ? "回答" : q.mode === "ie-p2" ? "說" : "朗讀"}</button>`}`;
  if (G.phase === "rec") return `<span class="gsp-st"><span class="rec-dot"></span>錄音中 <b class="tnum" id="gsp-time">0:00 / ${fmtTime(G.dur)}</b></span>${mock && q.ielts ? `<div class="row"><button class="btn" data-act="gsp-stop">${I.check}<span>我答完了</span></button></div>` : mock ? "" : `<div class="row" style="gap:10px"><button class="btn danger" data-act="gsp-stop"><span class="rec-dot"></span>${gsRead(q) ? "唸完了" : "停止錄音"}</button>${gsAudioQ(q) ? `<button class="btn" data-act="gsp-replay">${I.speaker}<span>重聽題目</span></button>` : ""}</div>`}`;
  if (mock) return `<span class="gsp-st">${I.check}<span>錄音完成，準備下一題…</span></span>`;
  if (!G.sent) return `${G.url ? `<audio controls src="${G.url}" style="width:100%"></audio>` : `<span class="muted">沒有錄到聲音，請重錄。</span>`}
    <div class="row" style="gap:10px">${G.url ? `<button class="btn primary" data-act="gsp-send">${I.check}<span>${gsAI() ? "送出批改" : "送出"}</span></button>` : ""}<button class="btn" data-act="gsp-rerec">${I.redo}<span>重錄</span></button>${gsAudioQ(q) ? `<button class="btn" data-act="gsp-replay">${I.speaker}<span>重聽題目再錄</span></button>` : ""}</div>
    <span class="muted" style="font-size:13px">先聽聽看自己的錄音，滿意再送出${gsAI() ? "，送出後 AI 才會批改（重錄不會用到 AI 額度）" : ""}。</span>`;
  return `${G.url ? "" : `<span class="muted">沒有錄到聲音。</span>`}<button class="btn" data-act="gsp-redo">重新作答</button>`;
}
function gsRevealHTML(q, X, done) {
  const btn = (t, w) => gsModelBtn(t, w), i = S.idx;
  const aiH = typeof gsaQuizHTML === "function" ? gsaQuizHTML(q, i) : "", aiWait = typeof gsaBusy === "function" && (gsaBusy(S, i) || gsaHasAi(i) || (gsaOn() && !gsIeOff() && !(S.work[ctSpan(i)[0]] || {}).gsaErr));
  if (!done && typeof gsaBusy === "function" && gsaBusy(S, i)) return aiH;   // 批完前不顯示原句、參考回答（2026-12-25 Allen，和作文一樣）
  const err = (S.work[ctSpan(i)[0]] || {}).gsaErr, fold = !done && aiH && err && err !== "ai paused" && err !== "offline";   // 批改失敗：參考回答收起來，想自評再打開
  let h = fold ? "" : aiH;
  if (q.mode === "g-repeat") h += `<div class="model"><div class="step-label">原句</div><div class="ptext" style="font-size:16px">${esc(q.text)}</div>${btn("再聽一次")}</div>`;
  if (gsRead(q)) h += `<div class="model"><div class="step-label">示範朗讀</div>${btn("聽示範朗讀")}</div>`;
  if (q.mode === "i-answer") h += `<div class="model"><div class="step-label">題目</div><div class="ptext" style="font-size:16px">${esc(q.text)}</div>${btn("再聽一次題目", "q")}
    <div class="step-label" style="margin-top:8px">參考回答</div><div class="ptext" style="font-size:16px">${esc(q.model)}</div>${btn("聽參考回答")}</div>`;
  if (q.mode === "ie-p1" || q.mode === "ie-p2r" || q.mode === "ie-p3") h += `<div class="model"><div class="step-label">考官的問題</div><div class="ptext" style="font-size:16px">${esc(q.text)}</div>${btn("再聽一次問題", "q")}
    ${q.model ? `<div class="step-label" style="margin-top:8px">參考回答（約 Band 8）</div><div class="ptext" style="font-size:16px">${esc(q.model)}</div>${btn("聽參考回答")}` : ""}</div>`;
  if (q.mode === "ie-p2") h += `<div class="model"><div class="step-label">參考回答（約 Band 8）</div><div class="ptext" style="font-size:16px">${esc(q.model)}</div>${btn("聽參考回答")}</div>`;
  if (q.mode === "i-pic") h += `<div class="model"><div class="step-label">參考回答</div><div class="ptext" style="font-size:16px">${esc(q.model)}</div>${btn("聽參考回答")}</div>`;
  if (q.mode === "g-answer") h += `<div class="model"><div class="step-label">題目</div><div class="ptext" style="font-size:16px">${esc(q.text)}</div>
    <div class="step-label" style="margin-top:8px">參考回答</div><div class="ptext" style="font-size:16px">${esc(q.model)}</div>${btn("聽參考回答")}</div>`;
  if (q.mode === "repeat") h += aiH && gsaHasAi(i) ? `<div class="row">${btn("再聽一次原句")}</div>` : `<div class="model"><div class="step-label">原句</div><div class="ptext" style="font-size:16px">${esc(q.text)}</div>${btn("再聽一次")}</div>`;   // AI 卡片已經有標好的原句，不重複印
  if (q.mode === "interview") h += `<div class="model"><div class="step-label">訪談者的問題</div><div class="ptext" style="font-size:16px">${esc(q.text)}</div>${btn("再聽一次問題", "q")}
    ${q.model ? `<details class="pfold" data-key="tsm-${esc(q.id)}"><summary><span class="step-label">參考回答（5 分範例）</span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary><div class="ptext" style="font-size:16px;margin-top:6px">${esc(q.model)}</div>${btn("聽參考回答")}</details>` : ""}</div>`;
  if (q.exp) h += `<div class="muted" style="font-size:14px">${esc(q.exp)}</div>`;
  if (!done && !aiWait) h += `<div class="muted" style="font-size:13px">先自己評一次：</div>` + selfButtonsHTML(q, X.bank, "gsp-rate");
  if (fold) return aiH + `<details class="pfold" data-key="gs-giveup-${i}"><summary><span>不等 AI 了，看參考內容自評</span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary><div style="display:flex;flex-direction:column;gap:12px;margin-top:8px">${h}</div></details>`;
  return h;
}

/* ---------- 流程 ---------- */
async function gsStream() {
  if (GSTREAM && GSTREAM.getTracks().some(t => t.readyState === "live")) return GSTREAM;
  return GSTREAM = await micOpen();
}
/* 麥克風打不開：彈窗說明怎麼開（2026-12-24 學生回報）。瀏覽器規定只有它自己能跳出「允許使用麥克風」；
   按過「不允許」之後它就不再問，只能到設定改，所以依裝置寫步驟。「再試一次」會重新要求權限，拿到就馬上放掉 */
function micHelp(e, again) {
  const u = navigator.userAgent, none = e && /NotFound|DevicesNotFound/.test(e.name), busy = e && /NotReadable|TrackStart/.test(e.name), odd = e && /InvalidState|Abort/.test(e.name);   // odd：不是權限問題（以前 Safari 的音訊設定會這樣）
  const inApp = /\bLine\/|FBAN|FBAV|Instagram|Threads/i.test(u) || !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  const ios = /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1), app = typeof apxStandalone === "function" && apxStandalone();
  const crios = ios && /CriOS|FxiOS|EdgiOS/.test(u), steps = none ? ["確認耳機或麥克風有接好。", "接好後按「再試一次」。"]
    : busy ? ["關掉其他正在使用麥克風的 App（通話、錄音、視訊）。", "關掉後按「再試一次」。"]
    : odd ? ["重新整理這個網頁（作答會保留），再按一次開始。", "還是不行的話，請用「回報問題」附上這個畫面的截圖。"]
    : inApp ? ["這個 App 裡的瀏覽器可能不能錄音。", `從選單選「用${ios ? " Safari " : "瀏覽器"}開啟」，再回來作答。`]
    : crios ? ["打開手機的「設定」→「App」，找到你用的瀏覽器。", "把「麥克風」打開。", "回到這裡按「再試一次」。"]
    : ios && app ? ["把 APX English 整個關掉（往上滑掉），再重新打開。", "開始口說時，畫面跳出詢問就按「允許」。", "還是不行：到「設定」→「App」→「Safari」→「麥克風」，改成「詢問」或「允許」。"]
    : ios ? ["按網址列旁邊的選單圖示，找到這個網站的設定。", "把「麥克風」改成「允許」。", "回到這裡按「再試一次」。"]
    : /Android/.test(u) ? ["按網址左邊的圖示，選「權限」。", "把「麥克風」打開。", "回到這裡按「再試一次」。"]
    : /Macintosh/.test(u) && /Safari/.test(u) && !/Chrome|Chromium|Edg/.test(u) ? ["按上方選單列的「Safari」→「設定」→「網站」→「麥克風」。", "把 apxenglish.com 改成「允許」。", "回到這裡按「再試一次」。"]
    : ["按網址左邊的圖示，找到「麥克風」。", "改成「允許」，畫面要求重新載入就照做。", "回到這裡按「再試一次」。"];
  sheet(`<h3>${none ? "找不到麥克風" : busy ? "麥克風正在被使用" : odd ? "麥克風打不開" : "需要開啟麥克風"}</h3><p class="muted" style="margin:0 0 10px">${again ? "還是沒辦法使用麥克風，請照下面的步驟做。" : none || busy || odd ? "口說題要錄音才能作答。" : "口說題要錄音才能作答，目前瀏覽器沒有開放麥克風。"}</p>
    <ol style="margin:0 0 16px;padding-left:1.4em;line-height:1.7">${steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol>${e && e.name ? `<p class="muted" style="font-size:12px;margin:-6px 0 14px">錯誤代碼：${esc(e.name)}</p>` : ""}
    <div class="row" style="justify-content:flex-end"><button class="btn" data-act="close-sheet">知道了</button><button class="btn primary" id="mic-retry">再試一次</button></div>`);
  const b = document.getElementById("mic-retry");
  if (b) b.onclick = async () => {
    b.disabled = true;
    try { micClose(await micOpen()); closeSheet(); toast("麥克風可以用了，請再按一次開始"); }
    catch (err) { if (b.isConnected) { micHelp(err, true); } }
  };
}
function gsRelease() { if (GSTREAM) micClose(GSTREAM); GSTREAM = null; try { if (GACTX && GACTX.state === "running") GACTX.suspend(); } catch (e) { } }   // 口說結束就讓出音訊
function gsBeep() {
  try { GACTX = GACTX || new (window.AudioContext || window.webkitAudioContext)(); const o = GACTX.createOscillator(), g = GACTX.createGain();
    o.frequency.value = 880; g.gain.value = .12; o.connect(g); g.connect(GACTX.destination); o.start(); o.stop(GACTX.currentTime + .25); } catch (e) { }
}
async function gsGo(i) {
  const q = getQ(i).q;
  try { GACTX = GACTX || new (window.AudioContext || window.webkitAudioContext)(); GACTX.resume(); } catch (e) { }
  try { await gsStream(); } catch (e) { micHelp(e); return; }
  if (gsMock()) { S.gspStarted = true; save(); }
  gsModelStop();
  const G = GSP = { key: gsKey(i), i: ctSpan(i)[0] };
  if (gsPrep(q)) gsCount(G, "prep", q.prep || 60, () => gsRec(G, q.secs)); else gsPlay(G, q);
}
/* 播一次題目；最多等 12 秒（托福訪談的問題較長，依字數放寬）：瀏覽器語音偶爾不會回報「播完」，不能讓考試卡住 */
function gsPlayOnce(items, cb) {
  const words = items.reduce((t, x) => t + String(x.text).split(/\s+/).length, 0);
  let fin = false; const end = () => { if (fin) return; fin = true; clearTimeout(tm); cb(); }, tm = setTimeout(() => { stopReading(); end(); }, Math.max(12, words * 0.55 + 6) * 1000);
  playItems(items, end);
}
function gsPlay(G, q) {
  const one = questionSpeech(q);
  G.phase = "play"; G.n = 1; gsRender();
  if (!gsTwice(q)) { gsPlayOnce(one, () => { if (gsAlive(G)) gsRec(G, q.secs); }); return; }   // 托福：只播一次
  gsPlayOnce(one, () => setTimeout(() => {
    if (!gsAlive(G)) return;
    G.n = 2; gsRender();
    gsPlayOnce(one, () => { if (gsAlive(G)) gsRec(G, q.secs); });
  }, 1500));
}
/* 倒數（準備或錄音）：每 0.25 秒更新畫面上的時間；離開這題就中止 */
function gsCount(G, phase, secs, onEnd) {
  clearInterval(G.timer); G.phase = phase; G.t0 = Date.now(); G.dur = secs; gsRender();
  G.timer = setInterval(() => {
    if (!gsAlive(G)) { gsAbort(G); return; }
    const t = (Date.now() - G.t0) / 1000, el = document.getElementById("gsp-time");
    if (el) el.textContent = phase === "prep" ? fmtTime(Math.max(0, Math.ceil(secs - t))) : `${fmtTime(Math.min(t, secs))} / ${fmtTime(secs)}`;
    if (t >= secs) { clearInterval(G.timer); onEnd(); }
  }, 250);
}
function gsRec(G, secs) {
  if (!gsAlive(G)) return;
  clearInterval(G.timer); gsBeep();
  setTimeout(() => {
    if (!gsAlive(G)) return;
    // 壓縮：單聲道、約 24 kbps（和托福口說一樣）
    const opt = { audioBitsPerSecond: 24000 }; ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].some(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t) && (opt.mimeType = t));
    let mr; try { mr = new MediaRecorder(GSTREAM, opt); } catch (e) { mr = new MediaRecorder(GSTREAM); }
    const chunks = []; G.mr = mr;
    mr.ondataavailable = e => chunks.push(e.data);
    mr.onstop = () => {
      clearInterval(G.timer);
      if (G.replay && !gsMock()) { G.replay = false; if (!G.aborted) gsReplay(G, getQ(G.i).q); else gsRelease(); return; }   // 錄音中按「重聽題目」：這段不要，重播題目後重新錄
      G.blob = new Blob(chunks, { type: mr.mimeType || "audio/mp4" }); G.url = URL.createObjectURL(G.blob); G.phase = "done"; G.sent = false;
      const ai = typeof gsaRun === "function";
      if (gsMock()) { gsSave(G, null); if (ai) gsaRun(S, G.i, G.blob); if (!G.aborted) gsNext(G); else { if (!GSP) gsRelease(); gsRender(); } }   // 模擬卷：背景批改，不顯示結果
      else { gsRelease(); if (!G.aborted) gsRender(); }   // 練習：先讓學生聽剛錄的，按「送出批改」才送 AI（gsSend）
    };
    try { mr.start(); } catch (e) { gsRelease(); if (GSP === G) GSP = null; gsRender(); toast("麥克風沒有辦法開始錄音，請再按一次開始"); return; }
    gsCount(G, "rec", secs, () => { if (mr.state === "recording") mr.stop(); });
  }, 350);
}
/* 練習：重聽題目（播一次）→ 嗶 → 重新錄音（時間重新算） */
async function gsReplay(G, q) {
  if (!gsAlive(G)) return;
  try { await gsStream(); } catch (e) { micHelp(e); return; }
  gsModelStop(); G.phase = "play"; G.n = 0; gsRender();
  gsPlayOnce(questionSpeech(q), () => { if (gsAlive(G)) gsRec(G, q.secs); });
}
async function gsReRec(G, q) {
  try { await gsStream(); } catch (e) { micHelp(e); return; }
  gsModelStop(); gsRec(G, q.secs);
}
/* 練習：送出這段錄音給 AI 批改（先暫存在這台裝置，批改成功就刪）；AI 不能用時畫面出現自評 */
function gsSend(G) {
  G.sent = true;
  if (G.blob.size > 200) recKeep(G.blob, S.id, ctSpan(G.i)[0]);
  gsRender();
  if (typeof gsaRun === "function") gsaRun(S, G.i, G.blob);
}
/* 離開這題（換題、離開作答、交卷）：停止播放與倒數；正式模擬卷已錄的部分照樣存下來（不能重錄） */
function gsAbort(G) {
  if (G.aborted) return; G.aborted = true; clearInterval(G.timer);
  if (G.phase === "play" && !gsMock()) stopReading();
  if (G.phase === "done" && !G.sent && G.url && !gsMock()) toast("剛剛的錄音還沒送出，這題沒有作答");
  if (G.mr && G.mr.state === "recording") G.mr.stop(); else if (!GSP || GSP === G) gsRelease();   // 播題目、準備中離開：也要關麥克風
  if (GSP === G) GSP = null;
}
/* 存答案：朗讀的 6 題一起存；錄音記在第一題（rec_<作答id>_<第一題>） */
function gsSave(G, level) {
  const [a, b] = ctSpan(G.i), rec = !!(G.blob && G.blob.size > 200), resp = level === null ? { rec } : { level, rec };
  for (let k = a; k <= b; k++) {
    const X = getQ(k), ans = { resp, correct: grade(X.q, resp), hint: false, t: Math.round(S.elapsed) };
    ans.max = maxPts(X.q, X.bank); ans.pts = ptsOf(X.q, X.bank, ans); ans.sys = ans.correct; S.ans[k] = ans;
  }
  S.tipSeen = true; save();
  if (rec && level === null) recKeep(G.blob, S.id, a);   // 正式模擬卷：暫存到 AI 批改完
  else recDrop(S.id, a);   // 自評（AI 不能用、放棄 AI）：不用再留錄音
}
/* 正式模擬卷：自動進下一題；口說考完就停下來等交卷 */
function gsNext(G) {
  gsRender();
  setTimeout(() => {
    if (!gsAlive(G)) return;
    const n = ctSpan(G.i)[1] + 1, X = n < S.qs.length ? getQ(n) : null;
    GSP = null;
    if (X && X.q.type === "speak" && !gsAnswered(n)) { gotoQ(n); gsGo(n); }
    else { gsRelease(); gsRender(); toast("口說測驗結束，請按「交卷」"); }
  }, 1200);
}

/* ---------- 示範朗讀（預先產生的 MP3）：播放／暫停／繼續 ---------- */
let GSM = null;   // { key, paused }
const gsmKey = () => S ? S.id + ":" + S.idx : "";
function gsModelBtn(t, w) {
  const on = GSM && GSM.key === gsmKey() + (w || ""), lab = !on ? t : GSM.paused ? "繼續播放" : "暫停";
  return `<div class="row gsm" data-t="${esc(t)}" data-w="${w || ""}" style="gap:8px"><button class="btn sm" data-act="gsp-model">${on && !GSM.paused ? I.pause : on ? I.play : I.speaker}<span>${lab}</span></button>${on ? `<button class="btn sm" data-act="gsp-model-re">${I.redo}<span>從頭播放</span></button>` : ""}</div>`;
}
function gsModelSync() { document.querySelectorAll(".gsm").forEach(b => { b.outerHTML = gsModelBtn(b.dataset.t, b.dataset.w); }); }
function gsModelStop() { if (GSM) { GSM = null; stopReading(); } }
function gsModelPlay(w) {
  const X = getQ(S.idx), q = X.q;
  const items = gsRead(q) ? passageSpeech(X.group).map(x => Object.assign({ gap: 500 }, x)) : ["g-answer", "interview", "i-answer", "i-pic", "ie-p1", "ie-p2", "ie-p2r", "ie-p3"].includes(q.mode) && w !== "q" ? gsModelSpeech(q) : questionSpeech(q);
  if (!PLAYER.gsmHook) { PLAYER.gsmHook = true; PLAYER.addEventListener("play", () => { if (GSM && GSM.paused) PLAYER.pause(); }); }   // 暫停時剛好遇到句子之間的空檔：下一句一開始就停住
  const G0 = GSM = { key: gsmKey() + (w || ""), paused: false };
  playItems(items, () => { if (GSM === G0) { GSM = null; gsModelSync(); } });
  gsModelSync();
}

/* 換題時中止進行中的口說流程 */
{ const go0 = gotoQ; gotoQ = function (n, ...rest) { if (GSP) gsAbort(GSP); gsModelStop(); return go0(n, ...rest); }; }

document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]"); if (!el || !S || view !== "quiz") return;
  const a = el.dataset.act, i = S.idx, G = gsCur(i);
  if (a === "gsp-go" && !G) gsGo(i);
  if (a === "gsp-skip" && G && G.phase === "prep" && !gsMock()) { clearInterval(G.timer); gsRec(G, getQ(i).q.secs); }
  if (a === "gsp-stop" && G && G.mr && G.mr.state === "recording" && (!gsMock() || getQ(S.idx).q.ielts)) G.mr.stop();   // 雅思正式卷：說完可以按「我答完了」（考官也會在你說完就換題）
  if (a === "gsp-replay" && G && !gsMock() && gsAudioQ(getQ(i).q)) {
    if (G.phase === "rec" && G.mr && G.mr.state === "recording") { clearInterval(G.timer); G.replay = true; G.mr.stop(); }
    else if (G.phase === "done" && !G.sent) { if (G.url) URL.revokeObjectURL(G.url); G.url = null; G.blob = null; gsReplay(G, getQ(i).q); }
  }
  if (a === "gsp-rerec" && G && G.phase === "done" && !G.sent && !gsMock()) { if (G.url) URL.revokeObjectURL(G.url); G.url = null; G.blob = null; gsReRec(G, getQ(i).q); }
  if (a === "gsp-send" && G && G.phase === "done" && !G.sent && G.blob && !gsMock()) gsSend(G);
  if (a === "gsp-redo" && !gsMock() && !(typeof gsaBusy === "function" && gsaBusy(S, i))) { if (G && G.url) URL.revokeObjectURL(G.url); GSP = null; gsGo(i); }
  if (a === "gsp-rate" && G && G.phase === "done" && !gsMock()) { gsSave(G, +el.dataset.v); gsRender(); }
  else if (a === "gsp-rate" && !G && !gsMock() && !gsAnswered(i) && gsPend(i) && !gsaBusy(S, i)) { gsSave({ i, blob: null }, +el.dataset.v); gsRender(); }   // 重新整理後才自評
  const w = (el.closest(".gsm") || {}).dataset ? el.closest(".gsm").dataset.w || "" : "";
  if (a === "gsp-model" && !gsMock()) {
    if (!GSM || GSM.key !== gsmKey() + w) { gsModelStop(); gsModelPlay(w); }
    else if (!GSM.paused) { GSM.paused = true; PLAYER.pause(); try { speechSynthesis.pause(); } catch (e) { } gsModelSync(); }
    else { GSM.paused = false; if (PLAYER.src && !PLAYER.ended && PLAYER.currentTime > 0) PLAYER.play().catch(() => { }); try { speechSynthesis.resume(); } catch (e) { } gsModelSync(); }
  }
  if (a === "gsp-model-re" && !gsMock()) { gsModelStop(); gsModelPlay(w); }
});
