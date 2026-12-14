/* ===== 評分：依官方評分方式給分（不是只有對或錯）
   英檢初級寫作（gept.org.tw 寫作分數說明）：單句寫作每題 0／1／2 分；段落寫作 0～5 級分；
     寫作成績 =（單句得分 ÷ 30 ＋ 段落級分 ÷ 5）× 50，70 分通過。
   TOEFL iBT 2026（ETS 規格書）：Build a Sentence、閱讀、聽力每題 1 分；Email、Academic Discussion、
     Listen and Repeat、Take an Interview 每題 0～5 分（描述依 ETS 評分面向整理）。
   國中翻譯沒有官方標準，比照單句寫作 0／1／2 分。其他客觀題每題 1 分。 ===== */
const RUBRICS = {
  gs: { name: "單句寫作評分（英檢官方 0～2 分）", max: 2, pass: 2, levels: [
    [2, "正確無誤"], [1, "有誤，但重點結構正確"], [0, "錯誤過多、未答、等同未答"]] },
  ge: { name: "段落寫作評分（英檢官方 0～5 級分）", max: 5, pass: 3, levels: [
    [5, "正確表達題目要求；文法、用字等幾乎無誤"], [4, "大致正確表達題目要求；有錯誤，但不影響理解"],
    [3, "未能完全達意；文法、用字有誤，稍影響理解"], [2, "表達有令人不解或誤解之處，讀者須耐心解讀"],
    [1, "只回答部分要求；錯誤過多，嚴重影響理解"], [0, "未答、等同未答"]] },
  tw: { name: "TOEFL Writing 評分（ETS 0～5 分）", max: 5, pass: 3, levels: [
    [5, "完全達成任務：切題、充分發展；句型多樣、用字精準，幾乎沒有錯誤"], [4, "大致達成：切題且有發展；偶有小錯，不影響理解"],
    [3, "部分達成：有回應任務，但發展不足或部分不清楚；錯誤較明顯"], [2, "大多未達成：內容有限、組織鬆散；錯誤常造成理解困難"],
    [1, "未達成：只有零星想法；錯誤嚴重"], [0, "空白、離題、照抄題目或不是英文"]] },
  tr: { name: "Listen and Repeat 評分（ETS 0～5 分）", max: 5, pass: 3, levels: [
    [5, "完全照原句複述：一字不差，完全聽得懂"], [4, "意思都在，但不是一字不差：一兩個小字或字尾錯漏、長句漏一個字、兩個字對調"],
    [3, "大致完整，但沒有準確表達原意：重要的字漏掉或改掉，或偶爾不好懂"], [2, "漏掉原句的重要部分或錯誤很多：只說前半句、不是完整句子、很難聽懂"],
    [1, "幾乎沒說到原句（只有幾個字），或大部分聽不懂"], [0, "沒有回答、沒有英文，或和原句無關"]] },
  gp: { name: "英檢口說：發音、語調和流利度（官方 0～5 級分）", max: 5, pass: 4, levels: [
    [5, "發音、語調正確、自然，表達流利，無礙溝通"], [4, "發音、語調大致正確、自然，雖然有錯但不妨礙了解；尚稱流利"],
    [3, "發音、語調時有錯誤，但仍可理解；速度較慢、時有停頓，但仍可溝通"], [2, "發音、語調常有錯誤，影響理解；速度慢、時常停頓"],
    [1, "發音、語調錯誤甚多，不當停頓甚多，難以理解"], [0, "未答或等同未答"]] },
  gg: { name: "英檢口說：文法、字彙之正確性和適切性（官方 0～5 級分）", max: 5, pass: 4, levels: [
    [5, "內容符合題目要求，能大致掌握基本語法及字彙"], [4, "內容大致符合要求，語法及字彙大致正確，但尚未能自在應用"],
    [3, "內容多不可解，語法常有錯誤，字彙有限，阻礙表達"], [2, "內容難解，語法錯誤多，語句多呈片段，字彙不足"],
    [1, "幾乎無句型語法可言，字彙嚴重不足，難以表達"], [0, "未答或等同未答"]] },
  /* 英檢中級（gept.org.tw 中級測驗介紹「寫作／口說能力測驗分數說明」，官方文字不可改） */
  it: { name: "中譯英評分（英檢中級官方 0～5 級分）", max: 5, pass: 4, levels: [
    [5, "翻譯能力佳：內容能充分表達題意；文段組織、連貫性甚佳，能充分掌握句型結構；用字遣詞、文法、拼字、標點及大小寫幾乎無誤。"],
    [4, "翻譯能力可：內容適切表達題意；文段組織、連貫性及句型結構大致良好；用字遣詞、文法、拼字、標點及大小寫偶有錯誤，但不妨礙題意之表達。"],
    [3, "翻譯能力有限：內容未能完全表達題意；文段組織鬆散，連貫性不足，未能完全掌握句型結構；用字遣詞及文法時有錯誤，妨礙題意之表達，拼字、標點及大小寫也有錯誤。"],
    [2, "稍具翻譯能力：僅能局部表達原文題意；文段組織不良並缺乏連貫性，句型結構掌握欠佳，大多難以理解；用字遣詞、文法、拼字、標點及大小寫錯誤嚴重。"],
    [1, "無翻譯能力：內容無法表達題意；句型結構掌握差，無法理解；用字遣詞、文法、拼字、標點及大小寫之錯誤多且嚴重。"],
    [0, "未答／等同未答"]] },
  ic: { name: "英文作文評分（英檢中級官方 0～5 級分）", max: 5, pass: 4, levels: [
    [5, "寫作能力佳：內容適切表達題目要求，清楚有條理；組織甚佳；能靈活運用字彙及句型；文法、拼字或標點符號偶有錯誤。"],
    [4, "寫作能力可：內容符合題目要求，大致清楚；組織大致完整；能正確運用字彙及句型；文法、拼字或標點符號雖有錯誤，但不影響理解。"],
    [3, "寫作能力有限：內容大致符合題目要求，但未完全達意；組織尚可；字彙及句型掌握不佳；文法、拼字、標點符號錯誤偏多，影響理解。"],
    [2, "稍具寫作能力：內容局部符合題目要求，大多難以理解；組織不良；能運用的字彙及句型有限；文法、拼字、標點符號有許多錯誤。"],
    [1, "無寫作能力：內容未能符合題目要求，無法理解；缺乏組織；能運用的字彙及句型非常有限；文法、拼字、標點符號有過多錯誤。"],
    [0, "未答／等同未答"]] },
  is: { name: "英檢中級口說評分（官方 0～5 級分）", max: 5, pass: 4, levels: [
    [5, "發音清晰、正確，語調正確、自然；對應內容切題，表達流暢；語法、字彙使用自如，雖仍偶有錯誤，但無礙溝通。"],
    [4, "發音大致清晰、正確，語調大致正確、自然；對應內容切題，語法、字彙之使用雖有錯誤，但無礙溝通。"],
    [3, "發音、語調時有錯誤，因而影響聽者對其語意的瞭解。已能掌握基本句型結構，語法仍有錯誤；且因字彙、片語有限，阻礙表達。"],
    [2, "發音、語調錯誤均多，朗讀時常因缺乏辨識能力而略過不讀；因語法、字彙常有錯誤，而無法進行有效的溝通。"],
    [1, "發音、語調錯誤多且嚴重，又因語法錯誤甚多，認識之單字片語有限，無法清楚表達，幾乎無溝通能力。"],
    [0, "未答／等同未答。"]] },
  /* 高中學測（大考中心「英文考科非選擇題參考答案與評分原則」） */
  gt: { name: "學測中譯英評分（大考中心：每題 4 分，每個錯誤扣 0.5 分）", max: 4, pass: 3, levels: [
    [4, "完全正確：句法、用字、拼字、大小寫與標點都正確"], [3, "有 1～2 個錯誤（每個錯誤扣 0.5 分；相同的拼字或文法錯誤只扣一次）"],
    [2, "有 3～4 個錯誤，或漏譯部分意思"], [1, "錯誤很多，只譯出部分意思"], [0, "空白或完全錯誤"]] },
  gc: { name: "學測英文作文評分（大考中心 0～20 分）", max: 20, pass: 10, levels: [
    [19, "特優（19～20 分）：各項表現優異"],
    [15, "優（15～18 分）：主題清楚切題，有具體、完整的細節；有開頭、發展、結尾，前後連貫、轉承語得當；文法、標點幾乎無誤，句構富變化；用字精確，拼字幾乎無誤"],
    [10, "可（10～14 分）：主題不夠清楚，部分敘述發展不全；重點安排或轉承語欠妥；文法、標點偶有錯誤但不影響文意；字詞單調重複，拼字偶有錯誤"],
    [5, "差（5～9 分）：主題不明，敘述發展不全或與主題無關；連貫性差；文法、拼字錯誤多，明顯影響文意表達"],
    [1, "劣（1～4 分）：幾乎沒有內容或文意難辨；毫無重點、前後不連貫；文法、拼字幾乎全錯"],
    [0, "0 分：空白、完全文不對題或離題、完全抄襲選文、文句完全錯誤或文字不足成句"]] },
  ti: { name: "Take an Interview 評分（ETS 0～5 分）", max: 5, pass: 3, levels: [
    [5, "完全成功：完整回答、充分展開；語速自然、很容易聽懂；文法字彙多樣正確"], [4, "大致成功：有回答也有展開，可能缺少連接；偶有停頓或要稍微用力聽的字"],
    [3, "部分成功：有回答但展開有限；停頓多、斷斷續續；文法字彙明顯限制表達"], [2, "大多不成功：只沾到問題的邊、幾乎沒有展開或照念題目；常常聽不出意思"],
    [1, "不成功：大多是零散的字詞，大部分聽不懂"], [0, "沒有回答、沒有英文，或和問題無關"]] }
};
function rubricOf(q, bank) {
  if (!q) return null;
  if (q.type === "essay" && q.gsat) return RUBRICS[q.part === "trans" ? "gt" : "gc"];   // 高中學測：中譯英 4 分、作文 20 分
  if (q.type === "essay") return RUBRICS[q.gi ? (q.part === "trans" ? "it" : "ic") : q.label ? "tw" : "ge"];   // gi：英檢中級
  if (q.type === "speak" && q.gi) return RUBRICS.is;   // 英檢中級口說：整體 0～5 級分
  if (q.type === "speak" && q.gept) return RUBRICS[q.mode === "g-answer" ? "gg" : "gp"];   // 英檢初級口說（gept.org.tw 口說分數說明）
  if (q.type === "speak") return RUBRICS[q.mode === "repeat" ? "tr" : "ti"];
  if (q.type === "rewrite" || q.type === "trans") return RUBRICS.gs;
  if (q.type === "scramble" && !q.ctx && bank && /^gept/.test(bank.id)) return RUBRICS.gs;   // 英檢重組也是單句寫作
  return null;
}
function maxPts(q, bank) { const r = rubricOf(q, bank); return r ? r.max : (q.pts || (bank && /^gsat/.test(bank.id) && (q.tag === "s" || q.tag === "r") ? 2 : 1)); }   // 學測：篇章結構、閱讀測驗每題 2 分（選擇題共 62 分，2026-12-13 S3）   // q.pts：學測混合題（填充 2、多選 4）
function passPts(q, bank) { const r = rubricOf(q, bank); return r ? r.pass : 1; }
/* 這題得幾分：老師／自評給的分數 > 自評等級 > 系統判對錯 */
function ptsOf(q, bank, a) {
  if (!a) return 0;
  const m = maxPts(q, bank);
  if (typeof a.pts === "number") return Math.max(0, Math.min(m, a.pts));
  if (a.punct && !a.correct) return Math.min(m, 1);   // 英檢單句寫作只錯句尾標點：1 分
  if (a.resp && typeof a.resp.level === "number") return Math.max(0, Math.min(m, a.resp.level));
  if (q.type === "gap") return gapPts(q, a.resp);     // 學測混合題：部分給分
  if (q.type === "msel") return mselPts(q, a.resp);
  return a.correct ? m : 0;
}
/* 學測混合題 填充／簡答（大考中心）：完全正確 2 分；字形變化錯或拼字錯 1 分；其他 0 分 */
const gapNorm = s => String(s || "").toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?;:"“”]+/g, " ").replace(/\s+/g, " ").trim();
function editDist(a, b) { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; }
function gapPts(q, resp) {
  const r = gapNorm(resp), full = q.pts || 2; if (!r) return 0;
  if (q.ans.some(x => gapNorm(x) === r)) return full;
  if ((q.half || []).some(x => gapNorm(x) === r)) return full / 2;
  // 字形變化錯（同字根）或拼錯（差 1～2 個字母）：一半分數
  const near = x => { const a = gapNorm(x); if (r.split(" ").length !== a.split(" ").length) return false;
    const n = Math.min(a.length, r.length), stem = a.slice(0, Math.max(4, Math.min(n, a.length - 3)));
    return editDist(a, r) <= (a.length >= 6 ? 2 : 1) || (r.startsWith(stem) && Math.abs(r.length - a.length) <= 4); };
  return q.ans.some(near) ? full / 2 : 0;
}
/* 學測多選題（大考中心）：n 個選項各自判定，答錯 k 個選項得 (n－2k)/n × 配分；全未作答或答錯多於 n/2 個得 0 分 */
function mselPts(q, resp) {
  const n = q.opts.length, full = q.pts || 4, pick = new Set(resp || []); if (!pick.size) return 0;
  const k = q.opts.filter((_, i) => pick.has(i) !== q.ans.includes(i)).length;
  return k > n / 2 ? 0 : Math.max(0, Math.round((n - 2 * k) / n * full * 100) / 100);
}
function attPoints(att) {
  let s = 0, t = 0;
  (att.qs || []).forEach((_, i) => { const X = getQ(i, att); if (!X) return; t += maxPts(X.q, X.bank); s += ptsOf(X.q, X.bank, (att.ans || {})[i]); });
  return { s, t };
}
function levelDesc(q, bank, lv) { const r = rubricOf(q, bank); const l = r && r.levels.find(x => x[0] === lv); return l ? l[1] : ""; }
/* 分數按鈕（自評或老師批改共用）：act = 事件名稱，cur = 目前分數 */
const SHORT = { 2: ["錯誤", "小錯", "正確"], 5: ["未答", "很弱", "不足", "尚可", "良好", "優秀"] };
function rubricButtonsHTML(q, bank, act, cur, extra) {
  const r = rubricOf(q, bank); if (!r) return "";
  const short = SHORT[r.max] || [];
  return `<div class="rubric"><div class="rb-row">${r.levels.map(([lv, d]) =>
    `<button class="rb ${cur === lv ? "on" : ""}" data-act="${act}" data-v="${lv}" title="${esc(d)}" ${extra || ""}><b>${lv}</b>${short[lv] ? `<span>${short[lv]}</span>` : ""}</button>`).join("")}</div>
  <div class="muted rb-desc">${cur === null || cur === undefined ? `${esc(r.name)}・把滑鼠移到按鈕上可以看說明` : `${cur} 分：${esc(levelDesc(q, bank, cur))}`}</div></div>`;
}
/* 英檢初級初試（聽力＋閱讀）成績：官方是量尺分數、各科滿分 120，
   通過標準＝兩科總和 160 分以上，且任一科不低於 72 分（LTTC）。這裡依答對率估算：答對率 × 120。 */
/* 英檢中級初試同樣是聽力、閱讀各 120 分、通過標準相同（gept.org.tw 中級測驗介紹）；完整卷是 35＋35 題 */
function geptLRHTML(att) { return geptLRCore(att, false) + geptLRCore(att, true); }
const isGeptI = b => !!b && /^gept-i/.test(b.id);
function geptLRCore(att, inter) {
  const P = { l: [0, 0], r: [0, 0] }, N = inter ? 35 : 30;
  (att.qs || []).forEach((_, i) => {
    const X = getQ(i, att); if (!X || !X.bank || !/^gept/.test(X.bank.id) || isGeptI(X.bank) !== inter) return;
    const k = X.q.type === "listen" ? "l" : /^(g[123]|r[123])$/.test(X.q.tag || (X.group && X.group.tag) || "") ? "r" : null; if (!k) return;
    P[k][1]++; if ((att.ans || {})[i] && att.ans[i].correct) P[k][0]++;
  });
  if (P.l[1] + P.r[1] < 10) return "";   // 題數太少（例如只做 1 題）不估算，免得出現 120/120
  const sc = k => P[k][1] >= 5 ? Math.round(P[k][0] / P[k][1] * 120) : null, L = sc("l"), R = sc("r"), both = L !== null && R !== null;
  const pass = both && L + R >= 160 && L >= 72 && R >= 72, full = P.l[1] === N && P.r[1] === N;
  const cell = (name, v, p) => v === null ? "" : `<div class="stat"><div class="k">${name}</div><div class="v" style="color:${v >= 72 ? "var(--good)" : "var(--bad)"}">${v}<span class="muted" style="font-size:15px"> / 120</span></div><div class="muted" style="font-size:12.5px">答對 ${p[0]} / ${p[1]} 題${v < 72 ? "・低於 72" : ""}</div></div>`;
  return `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="section-h" style="margin:0"><h2>英檢${inter ? "中級" : "初級"}初試成績（估算）</h2>${both ? `<span class="tag" style="background:${pass ? "var(--good)" : "var(--bad)"};color:#fff">${pass ? "達到通過標準" : "未達通過標準"}</span>` : ""}</div>
  <div class="stats">${cell("聽力", L, P.l)}${cell("閱讀", R, P.r)}${both ? `<div class="stat"><div class="k">兩科總和</div><div class="v" style="color:${L + R >= 160 ? "var(--good)" : "var(--bad)"}">${L + R}<span class="muted" style="font-size:15px"> / 240</span></div><div class="muted" style="font-size:12.5px">${L + R >= 160 ? "已達 160" : `差 ${160 - L - R} 分到 160`}</div></div>` : ""}</div>
  <div class="muted" style="font-size:12.5px">通過標準：聽力＋閱讀總和 160 分以上，且任一科不低於 72 分。官方成績是量尺分數，這裡用答對率 × 120 估算${full ? "" : `；這次題數不是完整的 ${N}＋${N} 題，估算僅供參考`}${both ? "" : "；這次只做了一科，所以不判斷是否通過"}。</div></div>`;
}
/* 多益聽力、閱讀量尺分數（估算）：答對率換成 100 題的原始分，再照常見的 ETS 換算區間內插（各 5～495，取到 5 分） */
const TOEIC_CONV = { l: [[0, 5], [10, 40], [20, 90], [30, 140], [40, 190], [50, 245], [60, 295], [70, 350], [80, 405], [90, 460], [96, 495], [100, 495]],
  r: [[0, 5], [10, 25], [20, 70], [30, 120], [40, 165], [50, 215], [60, 265], [70, 320], [80, 375], [90, 435], [96, 480], [100, 495]] };
function toeicScale(k, raw) { const t = TOEIC_CONV[k]; for (let j = 1; j < t.length; j++) if (raw <= t[j][0]) { const [x0, y0] = t[j - 1], [x1, y1] = t[j]; return Math.max(5, Math.min(495, Math.round((y0 + (y1 - y0) * (raw - x0) / (x1 - x0)) / 5) * 5)); } return 495; }
function toeicHTML(att) {
  const P = { l: [0, 0], r: [0, 0] };
  (att.qs || []).forEach((_, i) => {
    const X = getQ(i, att); if (!X || !X.bank || !/^toeic/.test(X.bank.id)) return;
    const t = X.q.tag || (X.group && X.group.tag) || "", k = /^p[1-4]$/.test(t) ? "l" : /^p[5-7]$/.test(t) ? "r" : null; if (!k) return;
    P[k][1]++; if ((att.ans || {})[i] && att.ans[i].correct) P[k][0]++;
  });
  if (P.l[1] + P.r[1] < 10) return "";
  const sc = k => P[k][1] >= 5 ? toeicScale(k, P[k][0] / P[k][1] * 100) : null, L = sc("l"), R = sc("r");
  const cell = (name, v, p) => v === null ? "" : `<div class="stat"><div class="k">${name}</div><div class="v">${v}<span class="muted" style="font-size:15px"> / 495</span></div><div class="muted" style="font-size:12.5px">答對 ${p[0]} / ${p[1]}</div></div>`;
  const full = P.l[1] === 100 && P.r[1] === 100;
  /* 只考了一科（正式模擬卷分開考聽力、閱讀時）：清楚註明這只是一半，總分要兩科加起來（2026-12-15 Allen） */
  const one = L === null ? (R === null ? null : "r") : R === null ? "l" : null;
  const mockN = (() => { for (let i = 0; i < (att.qs || []).length; i++) { const X = getQ(i, att), m = X && X.bank && /^toeic-m(\d+)$/.exec(X.bank.id); if (m) return +m[1]; } return 0; })();
  const done = one === "l" ? "聽力" : "閱讀", todo = one === "l" ? "閱讀" : "聽力", todoLen = one === "l" ? "75 分鐘、100 題" : "約 45 分鐘、100 題";
  const half = one ? `<div class="boxed" style="font-family:inherit;font-weight:400;font-size:15px;line-height:1.6;border-left:4px solid var(--sp-warn)"><b>這次只考了多益的「${done}」部分，不是完整的多益。</b><br>
    完整的多益＝聽力＋閱讀，兩科各 5～495 分，<b>總分 990 是兩科加起來</b>。${mockN ? `請再做「正式模擬卷 ${mockN}」的「${todo}」部分（${todoLen}），` : `請再做一份${todo}，`}把兩科的分數加起來，才是你的多益總分。網站不會自動幫你加總。</div>` : "";
  const totalCell = L !== null && R !== null ? `<div class="stat"><div class="k">總分</div><div class="v">${L + R}<span class="muted" style="font-size:15px"> / 990</span></div></div>`
    : one ? `<div class="stat"><div class="k">總分</div><div class="v">—<span class="muted" style="font-size:15px"> / 990</span></div><div class="muted" style="font-size:12.5px">還要做${todo}才有總分</div></div>` : "";
  return `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="section-h" style="margin:0"><h2>多益成績（估算）${one ? `・只有${done}` : ""}</h2></div>
  ${half}<div class="stats">${cell("聽力", L, P.l)}${cell("閱讀", R, P.r)}${totalCell}</div>
  <div class="muted" style="font-size:12.5px">官方成績是量尺分數（聽力、閱讀各 5～495），ETS 沒有公布換算表，這裡用答對率照常見的換算區間估算${full || (one && P[one][1] === 100) ? "" : "；這次題數不是完整的 100 題，只能當參考"}。</div></div>`;
}
/* 英檢初級寫作成績（官方換算） */
function geptWritingCalc(att) {
  let p1 = 0, m1 = 0, p2 = [], any = false, other = false;
  (att.qs || []).forEach((_, i) => {
    const X = getQ(i, att); if (!X) return;
    const r = X.bank && /^gept/.test(X.bank.id) ? rubricOf(X.q, X.bank) : null;
    if (r !== RUBRICS.gs && r !== RUBRICS.ge) { other = true; return; } any = true;   // 只算寫作（口說也有級分）
    const p = ptsOf(X.q, X.bank, (att.ans || {})[i]);
    if (r === RUBRICS.gs) { p1 += p; m1 += r.max; } else if (r === RUBRICS.ge) p2.push(p);
  });
  const lv = p2.length ? p2.reduce((a, b) => a + b, 0) / p2.length : null;
  const full = !!(m1 && lv !== null), score = full ? Math.round((p1 / m1 + lv / 5) * 50) : null;
  return { any, other, p1, m1, lv, full, score };
}
/* 整份都是英檢寫作、而且單句＋段落都有做 → 用官方換算的百分制當這份的成績（結果頁大字、紀錄、首頁、Dashboard 一致；2026-12-13）。其他卷子＝得分 ÷ 滿分 */
function attPct(att) {
  if (!att) return 0;
  const e = geptWritingCalc(att); if (e.any && !e.other && e.full) return e.score / 100;
  const g = typeof geptIWritingCalc === "function" ? geptIWritingCalc(att) : null; if (g && g.only && g.score !== null) return g.score / 100;
  return att.total ? att.score / att.total : 0;
}
function geptWritingHTML(att) {
  const { any, p1, m1, lv, full, score } = geptWritingCalc(att);
  if (!any) return "";
  return `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="section-h" style="margin:0"><h2>英檢寫作成績（官方換算）</h2>${full ? `<span class="tag" style="background:${score >= 70 ? "var(--good)" : "var(--bad)"};color:#fff">${score} / 100・${score >= 70 ? "通過" : "未通過"}</span>` : ""}</div>
  <div class="stats">${m1 ? `<div class="stat"><div class="k">單句寫作</div><div class="v">${p1}<span class="muted" style="font-size:15px"> / ${m1}</span></div></div>` : ""}${lv !== null ? `<div class="stat"><div class="k">段落寫作</div><div class="v">${Number.isInteger(lv) ? lv : lv.toFixed(1)}<span class="muted" style="font-size:15px"> / 5 級分</span></div></div>` : ""}</div>
  <div class="muted" style="font-size:12.5px">單句寫作每題 0～2 分、段落寫作 0～5 級分；寫作成績＝（單句得分 ÷ 30 ＋ 段落級分 ÷ 5）× 50，70 分通過。${full ? "" : "這次只做了部分題型，所以不換算總分。"}</div></div>`;
}

/* 英檢中級寫作（官方）：中譯英 40%＋英文作文 60%，各 0～5 級分 × 20 換成百分制，80 分通過；
   口說：整體 0～5 級分 × 20，80 分通過（兩位評分員平均；這裡用自評／老師給的級分，多題就取平均） */
function geptIWritingCalc(att) {
  const L = { it: [], ic: [] }; let other = false;
  (att.qs || []).forEach((_, i) => {
    const X = getQ(i, att); if (!X) return;
    const r = X.q.gi ? rubricOf(X.q, X.bank) : null, k = Object.keys(L).find(k => RUBRICS[k] === r); if (!k) { other = true; return; }
    const a = (att.ans || {})[i]; L[k].push(a ? ptsOf(X.q, X.bank, a) : 0);
  });
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null, t = avg(L.it), c = avg(L.ic);
  return { only: !other && (t !== null || c !== null), score: t !== null && c !== null ? t * 20 * 0.4 + c * 20 * 0.6 : null };
}
function geptIWritingHTML(att) {
  const L = { it: [], ic: [], is: [] };
  (att.qs || []).forEach((_, i) => {
    const X = getQ(i, att); if (!X || !X.q.gi) return;
    const r = rubricOf(X.q, X.bank), k = Object.keys(L).find(k => RUBRICS[k] === r); if (!k) return;
    if (X.group && recIdx(att, i) !== i) return;   // 朗讀 2 篇共用一個評分
    const a = (att.ans || {})[i]; if (!a) return;
    L[k].push(ptsOf(X.q, X.bank, a));
  });
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null, f = v => Number.isInteger(v) ? v : v.toFixed(1);
  const t = avg(L.it), c = avg(L.ic), sp = avg(L.is); let h = "";
  const tag = (v) => `<span class="tag" style="background:${v >= 80 ? "var(--good)" : "var(--bad)"};color:#fff">${Math.round(v)} / 100・${v >= 80 ? "通過" : "未通過"}</span>`;
  if (t !== null || c !== null) {
    const full = t !== null && c !== null, score = full ? t * 20 * 0.4 + c * 20 * 0.6 : null;
    h += `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="section-h" style="margin:0"><h2>英檢中級寫作成績（官方換算）</h2>${full ? tag(score) : ""}</div>
    <div class="stats">${t !== null ? `<div class="stat"><div class="k">中譯英（40%）</div><div class="v">${f(t)}<span class="muted" style="font-size:15px"> / 5 級分</span></div></div>` : ""}${c !== null ? `<div class="stat"><div class="k">英文作文（60%）</div><div class="v">${f(c)}<span class="muted" style="font-size:15px"> / 5 級分</span></div></div>` : ""}</div>
    <div class="muted" style="font-size:12.5px">寫作成績＝中譯英級分 × 20 × 40% ＋ 英文作文級分 × 20 × 60%，80 分通過（官方是兩位評分老師的平均）。${full ? "" : "這次只做了其中一部分，所以不換算總分。"}現在是自評；老師批改後會以老師的級分為準。</div></div>`;
  }
  if (sp !== null && !(typeof giaItems === "function" && giaItems(att).some(x => x.done))) {   // 有 AI 批改時改看「英檢中級口說成績（AI 估算）」
    const v = sp * 20;
    h += `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="section-h" style="margin:0"><h2>英檢中級口說成績（官方換算）</h2>${tag(v)}</div>
    <div class="stats"><div class="stat"><div class="k">口說</div><div class="v">${f(sp)}<span class="muted" style="font-size:15px"> / 5 級分</span></div><div class="muted" style="font-size:12.5px">共 ${L.is.length} 個評分</div></div></div>
    <div class="muted" style="font-size:12.5px">官方口說是整體評分 0～5 級分，× 20 換成百分制，80 分（4 級分）通過。這裡取各題級分的平均；現在是自評，老師批改後以老師的級分為準。</div></div>`;
  }
  return h;
}

/* 學生自評：簡化成三個選項（老師批改才用完整的官方量表） */
function selfLevels(max) { if (max === 20) return [[7, "還需加強"], [12, "中等"], [17, "達到要求"]]; if (max === 4) return [[1, "還需加強"], [2, "中等"], [4, "達到要求"]]; return max >= 5 ? [[1, "還需加強"], [3, "中等"], [5, "達到要求"]] : [[0, "還需加強"], [1, "中等"], [max, "達到要求"]]; }
function selfButtonsHTML(q, bank, act) {
  const m = maxPts(q, bank);
  return `<div class="row self-rate">${selfLevels(m).map(([lv, t]) => `<button class="btn ${lv === m ? "primary" : ""}" data-act="${act}" data-v="${lv}">${t}<span class="muted" style="font-size:12px;margin-left:4px">${lv} 分</span></button>`).join("")}</div>`;
}
/* 系統原本判錯嗎（判對的就不用老師批改） */
function sysWrong(a) { if (!a) return false; if (a.sys !== undefined) return !a.sys; if (a.self || a.claim) return true; return a.auto !== undefined ? !a.auto : !a.correct; }
/* 套用老師評分：保留批改前的結果（auto），回傳有變動的題目 */
function applyMarks(att, marks) {
  const changes = [];
  Object.entries(att.ans || {}).forEach(([i, a]) => {
    const X = getQ(+i, att); if (!X) return;
    if (a.auto === undefined) { a.auto = a.correct; a.autoPts = ptsOf(X.q, X.bank, a); }
    const mk = marks && X.group && X.group.kind === "readaloud" ? recIdx(att, +i) : i;   // 英檢朗讀 6 題共用一個評分
    if (marks && mk in marks && marks[mk] !== null) {
      const v = typeof marks[mk] === "number" ? marks[mk] : (marks[mk] ? maxPts(X.q, X.bank) : 0);
      a.pts = v; a.correct = v >= passPts(X.q, X.bank); a.tmark = true;
      if (v !== a.autoPts) changes.push({ i: +i, from: a.autoPts, to: v });
    } else { a.correct = a.auto; a.pts = a.autoPts; delete a.tmark; }
  });
  if (att.origScore === undefined) { att.origScore = att.score; att.origTotal = att.total; }
  // 題庫改版後已刪除的題目算不出分數：保留原本的成績，不要重算
  if ((att.qs || []).every((_, i) => getQ(i, att))) { const P = attPoints(att); att.score = P.s; att.total = P.t; }
  att.regrade = changes;
  return changes;
}
/* 英檢口說朗讀（5 句＋短文＝6 題）共用一段錄音：錄音、評分都記在這段的第一題 */
function recIdx(att, i) {
  const X = getQ(i, att); if (!X || !X.group || X.group.kind !== "readaloud") return i;
  return (att.qs || []).findIndex((_, k) => { const y = getQ(k, att); return y && y.group === X.group; });
}
