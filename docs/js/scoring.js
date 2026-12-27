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
  /* 統測（技專校院入學測驗中心 111、112 年試題研討會「評閱等級」：中譯英 0～4 級分，得分＝級分 ÷ 4 × 6） */
  vt: { name: "統測中譯英評分（測驗中心：0～4 級分，換算成 6 分）", max: 6, pass: 4.5, selfFull: true, levels: [
    [6, "4 級分：能充分表達原文題意，文法、標點正確，用字遣詞沒有不當之處。"], [4.5, "3 級分：能適切表達原文題意，文法、標點、用字遣詞僅有少數不當之處。"],
    [3, "2 級分：僅能部分表達原文題意，文法、標點、用字遣詞有多處失當之處。"], [1.5, "1 級分：無法表達原文題意，文法、標點、用字遣詞僅有少數正確之處。"],
    [0, "0 級分：空白、文字瑣碎形同未答、只抄題目或其他試題、內容完全離題或錯誤。"]] },
  /* 雅思寫作、口說：官方 0～9 Band（AI 不能用時自評；描述是官方 band descriptors 的中文摘要，完整英文原文在「雅思 Academic 寫作口說 評分與回饋系統.md」） */
  iw: { name: "IELTS Writing 評分（官方 Band 0～9）", max: 9, pass: 6, selfFull: true, levels: [
    [9, "Band 9：完全切題、發展完整；連貫毫不費力；用字精確自然；文法幾乎沒有錯"], [8, "Band 8：充分回應題目、論點發展好；組織清楚；用字廣、偶有小失誤；多數句子無誤"],
    [7, "Band 7：回應所有要求、立場清楚；有條理、連接詞運用得當；用字有彈性；常寫出無誤的複雜句"], [6, "Band 6：回應題目，但有些部分發展不足；大致連貫；用字足以完成任務、有些錯；簡單句複雜句混用、有錯但不太影響理解"],
    [5, "Band 5：只部分回應題目、發展有限；組織有但不夠清楚；用字有限、錯誤可能造成理解困難；複雜句少、錯誤多"], [4, "Band 4：回應很少或偏題；連貫性差；用字基本、重複；文法錯誤多、影響理解"],
    [3, "Band 3：沒有適當回應題目；組織混亂；字彙極少；幾乎沒有正確句子"], [2, "Band 2：幾乎沒有回應題目"], [1, "Band 1：和題目無關，或 20 字以下"], [0, "Band 0：沒有作答、完全背誦或非英文"]] },
  isp: { name: "IELTS Speaking 評分（官方 Band 0～9）", max: 9, pass: 6, selfFull: true, levels: [
    [9, "Band 9：流暢、少有停頓；用字精確自然；文法完全正確；發音輕鬆易懂"], [8, "Band 8：流暢、偶爾為了找字停頓；用字廣而有彈性；多數句子無誤；發音清楚、口音幾乎不影響理解"],
    [7, "Band 7：能長篇說下去、不太費力；會用較不常見的字和慣用語；常說出無誤的複雜句；大致容易聽懂"], [6, "Band 6：願意長篇說但有時重複、自我修正或停頓；字彙足以討論、偶有用錯；簡單句與複雜句混用；大致聽得懂、偶有發音不清"],
    [5, "Band 5：能說下去但要靠重複、放慢；字彙夠談熟悉話題；基本句型大致正確、複雜句有錯；發音問題有時造成理解困難"], [4, "Band 4：回答常停頓、無法長篇；只能談熟悉話題；基本句型常錯；發音錯誤常造成理解困難"],
    [3, "Band 3：停頓很長；只能用簡單字表達基本訊息；只有零星的正確句型；大多難以聽懂"], [2, "Band 2：只有零散的字或背好的句子"], [1, "Band 1：幾乎無法溝通"], [0, "Band 0：沒有應考"]] },
  ti: { name: "Take an Interview 評分（ETS 0～5 分）", max: 5, pass: 3, levels: [
    [5, "完全成功：完整回答、充分展開；語速自然、很容易聽懂；文法字彙多樣正確"], [4, "大致成功：有回答也有展開，可能缺少連接；偶有停頓或要稍微用力聽的字"],
    [3, "部分成功：有回答但展開有限；停頓多、斷斷續續；文法字彙明顯限制表達"], [2, "大多不成功：只沾到問題的邊、幾乎沒有展開或照念題目；常常聽不出意思"],
    [1, "不成功：大多是零散的字詞，大部分聽不懂"], [0, "沒有回答、沒有英文，或和問題無關"]] }
};
function rubricOf(q, bank) {
  if (!q) return null;
  if (q.ielts && q.type === "essay") return RUBRICS.iw;   // 雅思：0～9 Band
  if (q.ielts && q.type === "speak") return RUBRICS.isp;
  if (q.type === "essay" && q.tcte) return RUBRICS.vt;   // 統測中譯英：0～4 級分 × 1.5
  if (q.type === "essay" && q.gsat) return RUBRICS[q.part === "trans" ? "gt" : "gc"];   // 高中學測：中譯英 4 分、作文 20 分
  if (q.type === "essay") return RUBRICS[q.gi ? (q.part === "trans" ? "it" : "ic") : q.label ? "tw" : "ge"];   // gi：英檢中級
  if (q.type === "speak" && q.gi) return RUBRICS.is;   // 英檢中級口說：整體 0～5 級分
  if (q.type === "speak" && q.gept) return RUBRICS[q.mode === "g-answer" ? "gg" : "gp"];   // 英檢初級口說（gept.org.tw 口說分數說明）
  if (q.type === "speak") return RUBRICS[q.mode === "repeat" ? "tr" : "ti"];
  if (q.type === "rewrite" || q.type === "trans") return RUBRICS.gs;
  if (q.type === "scramble" && !q.ctx && bank && /^gept/.test(bank.id)) return RUBRICS.gs;   // 英檢重組也是單句寫作
  return null;
}
function maxPts(q, bank) { const r = rubricOf(q, bank); return r ? r.max : (num(q.pts) || (bank && (/^tcte/.test(bank.id) || /^gsat/.test(bank.id) && (q.tag === "s" || q.tag === "r")) ? 2 : 1)); }   // 統測選擇題每題 2 分   // 學測：篇章結構、閱讀測驗每題 2 分（選擇題共 62 分，2026-12-13 S3）   // q.pts：學測混合題（填充 2、多選 4）
function passPts(q, bank) { const r = rubricOf(q, bank); return r ? r.pass : 1; }
/* 這題得幾分：老師／自評給的分數 > 自評等級 > 系統判對錯 */
function ptsOf(q, bank, a) {
  if (!a) return 0;
  const m = maxPts(q, bank);
  if (typeof a.pts === "number") return Math.max(0, Math.min(m, a.pts));
  if (a.punct && !a.correct) return Math.min(m, 1);   // 英檢單句寫作只錯句尾標點：1 分
  if (a.resp && typeof a.resp.level === "number") return Math.max(0, Math.min(m, a.resp.level));
  if (q.type === "gap") return a.correct && !q.ielts ? m : gapPts(q, a.resp);   // 以前判對的照舊（2026-12-28 改成分大小寫，舊成績不重算）
  if (q.type === "scramble" && q.pts && !a.correct) return scrPts(q, a.resp);   // 統測句子重組：部分給分     // 學測混合題：部分給分
  if (q.type === "msel") return mselPts(q, a.resp);
  return a.correct ? m : 0;
}
/* 學測混合題 填充／簡答（大考中心）：完全正確 2 分；字形變化錯或拼字錯 1 分；其他 0 分 */
const gapNorm = s => String(s || "").toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?;:"“”]+/g, " ").replace(/\s+/g, " ").trim();
function editDist(a, b) { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; }
/* 填充：大小寫要對、前面和中間不能多空格（最後面的空格不算，2026-12-28 Allen）；標點照舊不計 */
const gapCase = s => String(s || "").replace(/[’‘]/g, "'").replace(/[.,!?;:"“”]+/g, " ").replace(/\s+/g, " ").trim();
function gapPts(q, resp) {
  const r = gapNorm(resp), full = q.pts || 2, rc = gapCase(resp), sp = /^\s|\s\s/.test(String(resp || "").trimEnd()); if (!r) return 0;
  if (!sp && q.ans.some(x => gapCase(x) === rc)) return full;
  if (!sp && q.pre && q.ans.some(x => gapCase(x) === gapCase(q.pre + rc))) return full;   // 統測填充：題目已印字首，只寫後面的字母也算對
  if (q.strict) return 0;   // 統測填充：拼對才給分（每格 2 分）
  if ((q.half || []).some(x => gapNorm(x) === r)) return full / 2;
  // 字形變化錯（同字根）或拼錯（差 1～2 個字母）：一半分數
  const near = x => { const a = gapNorm(x); if (r.split(" ").length !== a.split(" ").length) return false;
    const n = Math.min(a.length, r.length), stem = a.slice(0, Math.max(4, Math.min(n, a.length - 3)));
    return editDist(a, r) <= (a.length >= 6 ? 2 : 1) || (r.startsWith(stem) && Math.abs(r.length - a.length) <= 4); };
  return q.ans.some(near) ? full / 2 : 0;
}
/* 統測句子重組（測驗中心評閱等級）：字詞組合全對 4 級分；多數 3、半數 2、少數 1、全錯 0，得分＝級分 ÷ 4 × 6。
   網站用字卡作答（沒有拼字、增減字的錯），「組合正確」的數量＝和標準順序相同的最長子序列 */
function scrPts(q, resp) {
  /* 統測句子重組（測驗中心 111 研討會「評閱等級」）：4＝所有字詞組合正確且拼字、大小寫、標點無誤；3＝全部組合正確但標點錯，或多數組合正確且標點對；
     2＝多數正確但標點錯，或半數正確；1＝半數正確但標點錯，或少數正確；0＝少數正確但標點錯、全部錯、空白。
     「組合正確」用相鄰銜接算：句首→第一段、每兩段之間、最後一段→句尾，共 n＋1 個銜接，接對幾個（5 段＝6 個）。
     2026-12-15 統測測試：以前用最長正確子序列，兩張相鄰字卡對調還拿 3 級分（4.5 分），偏寬；現在拿 2 級分（3 分）。 */
  const r = scrSeq(resp), n = q.tiles.length; if (r.length !== n || r.includes(null)) return 0;
  const want = q.tiles.map((_, k) => k), path = [-1].concat(r.map(i => want.indexOf(i)), [n]);
  let ok = 0; for (let k = 1; k < path.length; k++) if (path[k] === path[k - 1] + 1) ok++;
  const J = n + 1, tier = ok >= J ? 4 : ok * 2 > J ? 3 : ok * 2 === J ? 2 : ok > 0 ? 1 : 0;
  const punctOk = !scrPQ(q) || scrMark(resp) === scrEndP(q);
  const lv = Math.max(0, tier - (punctOk ? 0 : 1));
  return lv / 4 * (q.pts || 6);
}
/* 學測多選題（大考中心）：n 個選項各自判定，答錯 k 個選項得 (n－2k)/n × 配分；全未作答或答錯多於 n/2 個得 0 分 */
function mselPts(q, resp) {
  const n = q.opts.length, full = q.pts || 4, pick = new Set(Array.isArray(resp) ? resp : []); if (!pick.size) return 0;
  const k = q.opts.filter((_, i) => pick.has(i) !== q.ans.includes(i)).length;
  return k > n / 2 ? 0 : Math.max(0, Math.round((n - 2 * k) / n * full * 100) / 100);
}
/* 結果頁、題號、篩選共用：ok 全對、part 部分得分、no 答錯（0 分）、pend 還沒評分、skip 沒作答（2026-12-27 F7：以前寫作 3/4 分標成「答對」） */
function rvState(X, a) {
  if (!a) return "skip"; if (!X || !X.q) return a.correct ? "ok" : "no"; if (a.blindPend) return "pend";
  const m = maxPts(X.q, X.bank), p = ptsOf(X.q, X.bank, a); return p >= m - 1e-9 ? "ok" : p > 0 ? "part" : "no";
}
const RV_NAME = { ok: "答對", part: "部分得分", no: "答錯", pend: "還沒評分", skip: "沒作答" };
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
  <div class="muted rb-desc">${cur === null || cur === undefined ? esc(r.name) : `${cur} 分：${esc(levelDesc(q, bank, cur))}`}</div>
  <details class="pfold rb-all"><summary><span>各級分說明</span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary>${r.levels.map(([lv, d]) => `<div><b>${lv}</b> ${esc(d)}</div>`).join("")}</details></div>`;
}
/* 英檢初級初試（聽力＋閱讀）成績：官方是量尺分數、各科滿分 120，
   通過標準＝兩科總和 160 分以上，且任一科不低於 72 分（LTTC）。這裡依答對率估算：答對率 × 120。 */
/* 英檢中級初試同樣是聽力、閱讀各 120 分、通過標準相同（gept.org.tw 中級測驗介紹）；完整卷是 35＋35 題 */
function geptLRHTML(att) { return geptLRCore(att, false) + geptLRCore(att, true); }
const isGeptI = b => !!b && /^gept-i/.test(b.id);
const geptLRKey = (X, inter) => !X || !X.bank || !/^gept/.test(X.bank.id) || isGeptI(X.bank) !== inter ? null : X.q.type === "listen" ? "l" : /^(g[123]|r[123])$/.test(X.q.tag || (X.group && X.group.tag) || "") ? "r" : null;
function geptLRCore(att, inter) {
  const P = { l: [0, 0], r: [0, 0] }, N = inter ? 35 : 30;
  (att.qs || []).forEach((_, i) => {
    const X = getQ(i, att); if (!X || !X.bank || !/^gept/.test(X.bank.id) || isGeptI(X.bank) !== inter) return;
    const k = X.q.type === "listen" ? "l" : /^(g[123]|r[123])$/.test(X.q.tag || (X.group && X.group.tag) || "") ? "r" : null; if (!k) return;
    P[k][1]++; if ((att.ans || {})[i] && att.ans[i].correct) P[k][0]++;
  });
  if (P.l[1] + P.r[1] < 10) return "";   // 題數太少（例如只做 1 題）不估算，免得出現 120/120
  const scope = scoreScope(att, X => geptLRKey(X, inter)); if (!scope.ok) return scopeCard(`英檢${inter ? "中級" : "初級"}初試成績（估算）`, scope);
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
  const scope = scoreScope(att, X => X.bank && /^toeic/.test(X.bank.id)); if (!scope.ok) return scopeCard("多益成績（估算）", scope);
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
/* 寫作、口說能不能換算成總分（2026-12-25，所有考試共用；上面的大圓圈、下面的成績卡、紀錄頁都用這一套）：
   正式模擬卷：空白照正式考試算 0 分，一律換算；隨機組卷：有任何一題沒寫就不換算（只做一部分，換出來的分數沒有意義）。
   兩種都一樣：寫了但 AI 還沒批好的（blindPend），等有分數才換算。pick(X)＝這份成績要看的題目 */
/* 交卷後 AI 還在批改的題目（att.late，見 aigrade.js 的 lateOf）；超過 6 小時就當成沒有批到 */
const lateOn = (att, i) => { const L = ((att || {}).late || {})[i]; return !!L && Date.now() - num(L.t) < 216e5; };
const lateCount = att => { const s = new Set(); Object.keys((att || {}).late || {}).forEach(i => { if (lateOn(att, i)) s.add(att.late[i].m === "spk" ? gsaSpan(att, +i)[0] : +i); }); return s.size; };
function scoreScope(att, pick) {
  const r = { n: 0, blank: 0, pend: 0, mock: true };
  (att.qs || []).forEach((_, i) => {
    const X = getQ(i, att); if (!X || !pick(X, i)) return; const a = (att.ans || {})[i];
    r.n++; if (!(X.bank && X.bank.fixed)) r.mock = false;
    if (lateOn(att, i) || a && a.unsent && a.blindPend && !a.tmark) r.pend++; else if (!a || a.unsent && !a.tmark) r.blank++;
  });
  r.ok = r.n > 0 && !r.pend && (r.mock || !r.blank);
  r.why = r.ok ? (r.blank ? `有 ${r.blank} 題空白，照正式考試算 0 分。` : "") : r.pend ? `有 ${r.pend} 題還沒評分，所以先不換算成績。` : r.blank ? `這次 ${r.n} 題裡有 ${r.blank} 題沒做，所以不換算成績。` : "";
  return r;
}
/* 不換算時的說明卡：各考試的成績卡都用這一張 */
const scopeCard = (title, sc) => `<div class="glass card" style="display:flex;flex-direction:column;gap:8px"><div class="section-h" style="margin:0"><h2>${title}</h2><span class="tag">不換算</span></div><div class="muted" style="font-size:14px">${sc.why}${sc.blank ? "隨機組卷要全部做完，換算出來的分數才有參考價值；每題的對錯和回饋在下面的解析。" : ""}</div></div>`;
/* 這些分數是誰給的：AI、自評、老師（以前固定寫「現在是自評」，2026-12-25） */
function scoreSrc(att, pick) {
  let ai = 0, self = 0, tm = 0;
  (att.qs || []).forEach((_, i) => { const X = getQ(i, att), a = (att.ans || {})[i]; if (!X || !a || !pick(X, i) || a.unsent && !a.tmark) return;
    if (a.tmark) tm++; else if (a.ai || a.resp && a.resp.ai || a.aiSent) ai++; else if (a.resp && typeof a.resp === "object") self++; });
  const p = [ai && "AI 批改", self && "你的自評", tm && "老師批改"].filter(Boolean);
  return p.length ? `級分來自 ${p.join("、")}${tm && !ai && !self ? "" : "；覺得不對，可以在解析按「申訴這題」請老師看"}。` : "";
}
/* 學測、統測成績卡：寫作部分的分數來源（沒有寫作題就不寫） */
/* 五標、三標：每個數字下面對齊自己的名稱 */
const marksHTML = L => `<div class="marks">${L.map(([n, v]) => `<div><b class="tnum">${v}</b><span class="muted">${n}</span></div>`).join("")}</div>`;
const writeSrc = (att, name) => { const t = scoreSrc(att, X => X.q.type === "essay"); return t ? name + t.replace("級分來自", "分數來自") : ""; };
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
  const scope = scoreScope(att, X => { const r = X.bank && /^gept/.test(X.bank.id) ? rubricOf(X.q, X.bank) : null; return r === RUBRICS.gs || r === RUBRICS.ge; });
  const full = !!(m1 && lv !== null) && scope.ok, score = full ? Math.round((p1 / m1 + lv / 5) * 50) : null;
  return { any, other, p1, m1, lv, full, score, scope };
}
/* 整份都是英檢寫作、而且單句＋段落都有做 → 用官方換算的百分制當這份的成績（結果頁大字、紀錄、首頁、Dashboard 一致；2026-12-13）。其他卷子＝得分 ÷ 滿分 */
function attPct(att) {
  if (!att) return 0;
  const e = geptWritingCalc(att); if (e.any && !e.other && e.full) return e.score / 100;
  const g = typeof geptIWritingCalc === "function" ? geptIWritingCalc(att) : null; if (g && g.only && g.score !== null) return g.score / 100;
  return att.total ? Math.max(0, Math.min(1, att.score / att.total)) || 0 : 0;
}
function geptWritingHTML(att) {
  const { any, p1, m1, lv, full, score, scope } = geptWritingCalc(att);
  if (!any) return "";
  const own = X => { const r = X.bank && /^gept/.test(X.bank.id) ? rubricOf(X.q, X.bank) : null; return r === RUBRICS.gs || r === RUBRICS.ge; }, src = scoreSrc(att, own);
  const pn = k => scoreScope(att, X => own(X) && rubricOf(X.q, X.bank) === k).pend, ps = m1 ? pn(RUBRICS.gs) : 0, pe = lv !== null ? pn(RUBRICS.ge) : 0, wait = n => n ? `<div class="muted" style="font-size:12.5px">${n} 題還沒評分</div>` : "";
  return `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="section-h" style="margin:0"><h2>英檢寫作成績（官方換算）</h2>${full ? `<span class="tag" style="background:${score >= 70 ? "var(--good)" : "var(--bad)"};color:#fff">${score} / 100・${score >= 70 ? "通過" : "未通過"}</span>` : ""}</div>
  <div class="stats">${m1 ? `<div class="stat"><div class="k">單句寫作</div><div class="v">${p1}<span class="muted" style="font-size:15px"> / ${m1}</span></div>${wait(ps)}</div>` : ""}${lv !== null ? `<div class="stat"><div class="k">段落寫作</div><div class="v">${pe ? "—" : `${Number.isInteger(lv) ? lv : lv.toFixed(1)}<span class="muted" style="font-size:15px"> / 5 級分</span>`}</div>${wait(pe)}</div>` : ""}</div>
  <div class="muted" style="font-size:12.5px">單句寫作每題 0～2 分、段落寫作 0～5 級分；寫作成績＝（單句得分 ÷ 30 ＋ 段落級分 ÷ 5）× 50，70 分通過。${scope.why || (full ? "" : "這次只考了部分題型，所以不換算總分。")}${m1 ? "單句寫作和標準答案一樣就直接給分，不一樣的再由 AI 判分。" : ""}${src}</div></div>`;
}

/* 英檢中級寫作（官方）：中譯英 40%＋英文作文 60%，各 0～5 級分 × 20 換成百分制，80 分通過；
   口說：整體 0～5 級分 × 20，80 分通過（兩位評分員平均；這裡用自評／老師給的級分，多題就取平均） */
const giRub = X => X && X.q && X.q.gi ? Object.keys({ it: 1, ic: 1, is: 1 }).find(k => RUBRICS[k] === rubricOf(X.q, X.bank)) : undefined;
function geptIWritingCalc(att) {
  const L = { it: [], ic: [] }, D = { it: 0, ic: 0 }, P = { it: 0, ic: 0 }; let other = false;
  (att.qs || []).forEach((_, i) => {
    const X = getQ(i, att); if (!X) return;
    const k = giRub(X); if (!k || !L[k]) { other = true; return; }
    const a = (att.ans || {})[i]; if (a && a.unsent && a.blindPend && !a.tmark) { P[k]++; D[k]++; } else if (a && !(a.unsent && !a.tmark)) D[k]++; L[k].push(a ? ptsOf(X.q, X.bank, a) : 0);
  });
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null, t = avg(L.it), c = avg(L.ic), scope = scoreScope(att, X => /^i[tc]$/.test(giRub(X) || ""));
  return { only: !other && (t !== null || c !== null), t, c, n: { it: L.it.length, ic: L.ic.length }, done: D, pend: P, scope, score: t !== null && c !== null && scope.ok ? t * 20 * 0.4 + c * 20 * 0.6 : null };
}
function geptIWritingHTML(att) {
  const G = geptIWritingCalc(att), f = v => Number.isInteger(v) ? v : v.toFixed(1), sum = [], own = X => /^i[tc]$/.test(giRub(X) || ""); let h = "";
  const tag = (v) => `<span class="tag" style="background:${v >= 80 ? "var(--good)" : "var(--bad)"};color:#fff">${Math.round(v)} / 100・${v >= 80 ? "通過" : "未通過"}</span>`;
  if (G.t !== null || G.c !== null) {
    const part = (k, name, v) => v === null ? "" : `<div class="stat"><div class="k">${name}</div><div class="v">${G.scope.ok || G.done[k] === G.n[k] && !G.pend[k] ? `${f(v)}<span class="muted" style="font-size:15px"> / 5 級分</span>` : "—"}</div>${G.done[k] < G.n[k] || G.pend[k] ? `<div class="muted" style="font-size:12.5px">${G.n[k]} 題做了 ${G.done[k]} 題${G.pend[k] ? `，${G.pend[k]} 題還沒評分` : ""}</div>` : G.n[k] > 1 ? `<div class="muted" style="font-size:12.5px">${G.n[k]} 題平均</div>` : ""}</div>`;
    h += `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="section-h" style="margin:0"><h2>英檢中級寫作成績（官方換算）</h2>${G.score !== null ? tag(G.score) : ""}</div>
    <div class="stats">${part("it", "中譯英（40%）", G.t)}${part("ic", "英文作文（60%）", G.c)}</div>
    <div class="muted" style="font-size:12.5px">寫作成績＝中譯英級分 × 20 × 40% ＋ 英文作文級分 × 20 × 60%，80 分通過（官方是兩位評分老師的平均）。${G.scope.why || (G.score !== null ? "" : "這次只考了其中一部分，所以不換算總分。")}${scoreSrc(att, own)}</div></div>`;
  }
  // 口說：有 AI 批改時看「英檢中級口說成績（AI 估算）」，這張只給自評或老師評分用
  const isSp = (X, i) => giRub(X) === "is" && !(X.group && recIdx(att, i) !== i);   // 朗讀 2 篇共用一個評分
  (att.qs || []).forEach((_, i) => { const X = getQ(i, att); if (!X || !isSp(X, i)) return; const a = (att.ans || {})[i]; sum.push(a ? ptsOf(X.q, X.bank, a) : 0); });
  if (sum.length && (att.qs || []).some((_, i) => (att.ans || {})[i] && isSp(getQ(i, att), i)) && !(typeof giaItems === "function" && giaItems(att).some(x => x.done))) {
    const sc = scoreScope(att, isSp), sp = sum.reduce((x, y) => x + y, 0) / sum.length;
    h += `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="section-h" style="margin:0"><h2>英檢中級口說成績（官方換算）</h2>${sc.ok ? tag(sp * 20) : ""}</div>
    <div class="stats"><div class="stat"><div class="k">口說</div><div class="v">${sc.ok ? `${f(sp)}<span class="muted" style="font-size:15px"> / 5 級分</span>` : "—"}</div><div class="muted" style="font-size:12.5px">共 ${sum.length} 個評分</div></div></div>
    <div class="muted" style="font-size:12.5px">官方口說是整體評分 0～5 級分，× 20 換成百分制，80 分（4 級分）通過。這裡取各題級分的平均。${sc.why}${scoreSrc(att, isSp)}</div></div>`;
  }
  return h;
}

/* 學生自評：簡化成三個選項（老師批改才用完整的官方量表） */
function selfLevels(max) { if (max === 20) return [[7, "還需加強"], [12, "中等"], [17, "達到要求"]]; if (max === 4) return [[1, "還需加強"], [2, "中等"], [4, "達到要求"]]; return max >= 5 ? [[1, "還需加強"], [3, "中等"], [5, "達到要求"]] : [[0, "還需加強"], [1, "中等"], [max, "達到要求"]]; }
function selfButtonsHTML(q, bank, act) {
  const m = maxPts(q, bank), r = rubricOf(q, bank);
  // 統測中譯英：自評照測驗中心 0～4 級分（換成 0～6 分），每一級附官方描述，按鈕的分數和描述一致（2026-12-15 統測測試：以前只有 1／3／5 分）
  if (r && r.selfFull) return `<div class="self-rate full">${r.levels.map(([lv, t]) => { const k = t.indexOf("："), h = k > 0 ? t.slice(0, k) : "", d = k > 0 ? t.slice(k + 1) : t;
    return `<button class="btn ${lv === m ? "primary" : ""}" data-act="${act}" data-v="${lv}"><b>${esc(h)}・${lv} 分</b><span class="muted">${esc(d)}</span></button>`; }).join("")}</div>`;
  return `<div class="row self-rate">${selfLevels(m).map(([lv, t]) => `<button class="btn ${lv === m ? "primary" : ""}" data-act="${act}" data-v="${lv}">${t}<span class="muted" style="font-size:12px;margin-left:4px">${lv} 分</span></button>`).join("")}</div>`;
}
/* 系統原本判錯嗎（判對的就不用老師批改） */
function sysWrong(a) { if (!a) return false; if (a.sys !== undefined) return !a.sys; if (a.self || a.claim) return true; return a.autoPts !== undefined ? !a.auto : !a.correct; }
/* 套用老師評分：保留批改前的結果（auto＋autoPts 一起存），回傳有變動的題目。
   有沒有存過一律看 autoPts：2026-12-25 以前，沒按確認、換題或交卷時自動收進來的答案也叫 auto: true（意思是「自動存的」），
   只看 auto 會把那些題全部當成答對（老師總覽的分數比學生端高）。 */
function applyMarks(att, marks) {
  const changes = [];
  Object.entries(att.ans || {}).forEach(([i, a]) => {
    const X = getQ(+i, att); if (!X) return;
    if (a.autoPts === undefined) { a.auto = !!a.correct; a.autoPts = ptsOf(X.q, X.bank, a); }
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

/* ---------- 結果頁大圓圈：各檢定用官方計分方式顯示（2026-12-25 Allen：首頁、紀錄頁也用同一個成績，見 attMark） ---------- */
/* 會考英語（官方「各科等級加標示與答對題數對照表」111～115 年）：
   加權分數＝閱讀答對 × 80/43 ＋ 聽力答對 × 20/21（四捨五入到小數第 2 位，已用官方 112～115 年的 44×22 對照表逐格驗證）；
   w＝A++、A+、A、B++、B+、B 的加權分數下限；r＝免考聽力考生只看閱讀答對題數的下限；rp＝閱讀「精熟」下限；聽力 13 題以上＝基礎 */
const CAP_CUT = {
  111: { w: [96.28, 93.47, 88.84, 80.44, 69.15, 38.43], r: [41, 40, 37, 32, 26, 14], rp: 37 },
  112: { w: [98.14, 96.23, 90.70, 82.26, 69.01, 38.43], r: [42, 41, 38, 33, 26, 14], rp: 38 },
  113: { w: [98.14, 96.23, 90.70, 82.30, 70.01, 38.43], r: [42, 41, 38, 33, 26, 14], rp: 38 },
  114: { w: [98.14, 95.33, 90.70, 83.21, 71.05, 38.43], r: [42, 40, 38, 33, 27, 14], rp: 38 },
  115: { w: [98.14, 96.28, 90.70, 82.30, 69.28, 38.43], r: [42, 41, 38, 33, 26, 14], rp: 38 },
};
const CAP_MARK = ["A++", "A+", "A", "B++", "B+", "B"];
const capLv = m => /^A/.test(m) ? "精熟" : /^B/.test(m) ? "基礎" : "待加強";
/* 學測英文（大考中心「原得總分與級分對照表」111～115 學年度）：ub[n-1]＝n 級分的原始分上限（X ≦ ub），超過 14 級分上限＝15 級分、0 分＝0 級分；
   five＝當年英文五標（頂、前、均、後、底，大考中心「各科成績標準一覽表」） */
const GSAT_CUT = {
  111: { L: "6.20867", ub: [6.21, 12.42, 18.63, 24.83, 31.04, 37.25, 43.46, 49.67, 55.88, 62.09, 68.3, 74.5, 80.71, 86.92], five: [13, 12, 8, 5, 4] },
  112: { L: "6.11533", ub: [6.12, 12.23, 18.35, 24.46, 30.58, 36.69, 42.81, 48.92, 55.04, 61.15, 67.27, 73.38, 79.5, 85.61], five: [13, 11, 8, 5, 4] },
  113: { L: "6.19600", ub: [6.2, 12.39, 18.59, 24.78, 30.98, 37.18, 43.37, 49.57, 55.76, 61.96, 68.16, 74.35, 80.55, 86.74], five: [13, 11, 8, 5, 3] },
  114: { L: "6.17067", ub: [6.17, 12.34, 18.51, 24.68, 30.85, 37.02, 43.19, 49.37, 55.54, 61.71, 67.88, 74.05, 80.22, 86.39], five: [13, 11, 8, 4, 3] },
  115: { L: "6.09733", ub: [6.1, 12.19, 18.29, 24.39, 30.49, 36.58, 42.68, 48.78, 54.88, 60.97, 67.07, 73.17, 79.27, 85.36], five: [13, 11, 8, 5, 3] },
};
const gsatLevel = (y, raw) => { if (raw <= 0) return 0; const u = GSAT_CUT[y].ub; for (let n = 0; n < 14; n++) if (raw <= u[n] + 1e-9) return n + 1; return 15; };
/* 這份紀錄是哪一年的會考／學測（整份同一年＝那年的標準；混了好幾年或 AI 原創題＝最新一年，標「估算」） */
function examYear(att, kind) {
  const ys = new Set(); let ai = false;
  (att.qs || []).forEach((_, i) => {
    const X = getQ(i, att); if (!X || !X.bank) return;
    const m = new RegExp(`^${kind}-(\\d+)$`).exec(X.bank.id), pv = X.q.prov || (X.group && X.group.prov);
    const y = m ? +m[1] : pv && pv.kind === "official" ? +pv.year : 0;
    if (y) ys.add(y); else ai = true;
  });
  const T = kind === "cap" ? CAP_CUT : GSAT_CUT, y = ys.size === 1 && !ai ? [...ys][0] : 115;
  return { y: T[y] ? y : 115, exact: ys.size === 1 && !ai && !!T[y] };
}
/* 統測英文級分（甄選入學委員會「各招生群類考科級距表」，測驗中心各年度試題頁的 <年>Grade_Mapping.pdf）：lo[k]＝15-k 級分的原始分數下限，0 分＝0 級分。
   英文 111～115 學年度界線完全相同（15 級分 93.34～100.00、14 級分 86.67～93.33…1 級分 0.01～6.62）；成績單同時印原始分數和原始級分 */
const TCTE_STEP = [93.34, 86.67, 80, 73.33, 66.66, 59.99, 53.32, 46.65, 39.98, 33.31, 26.64, 19.97, 13.3, 6.63, .01];
function tcteLevel(raw) { const x = Math.round(raw * 100 + 1e-6) / 100, k = TCTE_STEP.findIndex(c => x >= c); return k < 0 ? 0 : 15 - k; }
/* 統測英文（技專校院入學測驗中心「各單科原始成績組距」，111～115 學年度）：原始分數 100 分；hi＝前標（第 75 百分位）、lo＝後標、mean＝平均（都不含缺考），
   ge[s]＝分數 s 分以上（含）的到考考生比例（%），用來估「贏過多少考生」 */
const TCTE_CUT = {
  111: { hi: 65, mean: 46.2, lo: 26, n: 74537, ge: [100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 99.9, 99.9, 99.7, 99.7, 99.1, 99.0, 98.1, 97.9, 96.4, 95.8, 93.8, 93.0, 89.0, 87.9, 84.1, 82.2, 78.7, 76.9, 73.5, 71.6, 68.9, 67.2, 64.9, 63.3, 61.2, 59.8, 58.0, 56.8, 55.2, 54.3, 52.9, 51.8, 50.4, 49.5, 48.2, 47.2, 46.1, 45.2, 44.0, 43.1, 42.0, 41.1, 39.9, 38.9, 37.9, 36.8, 35.7, 34.8, 33.7, 32.7, 31.6, 30.5, 29.6, 28.5, 27.7, 26.5, 25.7, 24.5, 23.8, 22.6, 21.9, 20.7, 20.1, 18.7, 18.2, 16.8, 16.3, 15.0, 14.5, 13.3, 12.9, 11.7, 11.3, 10.0, 9.6, 8.5, 8.2, 7.0, 6.7, 5.6, 5.3, 4.4, 3.9, 3.1, 2.8, 1.9, 1.6, 1.1, 0.9, 0.5, 0.2, 0.1] },
  112: { hi: 59, mean: 43.5, lo: 25.5, n: 70010, ge: [100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 99.9, 99.9, 99.5, 99.5, 99.0, 99.0, 98.1, 97.9, 96.3, 96.1, 92.9, 92.4, 88.1, 87.3, 83.0, 81.8, 77.5, 76.3, 72.3, 71.1, 67.4, 66.2, 62.9, 61.7, 59.0, 57.9, 55.3, 54.4, 52.0, 51.1, 48.9, 48.1, 46.1, 45.3, 43.3, 42.6, 40.8, 40.0, 38.3, 37.6, 35.9, 35.3, 33.7, 33.1, 31.6, 31.0, 29.6, 28.8, 27.6, 26.8, 25.7, 24.9, 23.8, 22.8, 21.9, 21.0, 20.3, 19.3, 18.6, 17.6, 17.0, 16.1, 15.5, 14.5, 13.8, 12.9, 12.5, 11.3, 10.9, 9.8, 9.4, 8.5, 8.0, 7.2, 6.9, 6.0, 5.7, 4.9, 4.5, 3.9, 3.5, 3.0, 2.5, 2.0, 1.6, 1.3, 1.0, 0.7, 0.4, 0.2, 0.1, 0.1] },
  113: { hi: 67, mean: 46.8, lo: 26, n: 65379, ge: [100.0, 99.9, 99.9, 99.9, 99.9, 99.9, 99.9, 99.9, 99.9, 99.8, 99.8, 99.6, 99.6, 99.1, 99.0, 98.0, 97.8, 96.1, 95.9, 93.4, 92.9, 88.9, 88.3, 83.3, 82.2, 77.9, 76.7, 73.0, 71.9, 68.4, 67.5, 64.7, 63.7, 61.2, 60.4, 58.2, 57.3, 55.4, 54.6, 52.8, 52.0, 50.5, 49.8, 48.3, 47.5, 46.1, 45.4, 44.0, 43.3, 42.0, 41.3, 40.1, 39.1, 38.0, 37.1, 36.2, 35.2, 34.3, 33.3, 32.5, 31.5, 30.8, 29.7, 29.0, 27.9, 27.2, 26.0, 25.4, 24.2, 23.7, 22.4, 22.0, 20.7, 20.3, 18.9, 18.5, 17.2, 16.8, 15.4, 15.0, 13.6, 13.2, 11.9, 11.5, 10.2, 9.9, 8.6, 8.3, 7.0, 6.7, 5.5, 5.2, 4.0, 3.7, 2.8, 2.3, 1.5, 1.2, 0.6, 0.3, 0.1] },
  114: { hi: 64, mean: 45.9, lo: 26, n: 62655, ge: [100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 99.9, 99.9, 99.8, 99.8, 99.6, 99.6, 99.2, 99.1, 98.1, 98.0, 96.3, 96.1, 93.7, 93.2, 89.1, 88.4, 83.5, 82.3, 78.3, 76.8, 73.2, 71.9, 68.7, 67.4, 64.8, 63.5, 61.2, 60.1, 58.1, 57.0, 55.2, 54.3, 52.7, 51.8, 50.3, 49.3, 47.8, 46.9, 45.4, 44.6, 43.3, 42.4, 41.2, 40.3, 39.1, 38.2, 37.0, 36.3, 34.9, 34.2, 32.8, 32.1, 30.7, 30.1, 28.8, 28.0, 26.8, 26.1, 24.9, 24.2, 23.0, 22.4, 21.2, 20.5, 19.3, 18.6, 17.5, 16.7, 15.7, 15.0, 14.0, 13.2, 12.2, 11.5, 10.5, 9.8, 8.9, 8.1, 7.3, 6.6, 5.8, 5.1, 4.4, 3.7, 3.3, 2.4, 2.0, 1.5, 1.2, 0.7, 0.5, 0.3, 0.1, 0.1] },
  115: { hi: 61, mean: 43.1, lo: 23, n: 62105, ge: [100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 99.9, 99.9, 99.7, 99.7, 99.3, 99.3, 98.3, 98.2, 96.5, 96.3, 93.9, 93.4, 89.6, 89.0, 82.9, 81.9, 76.4, 74.8, 70.4, 69.0, 65.1, 63.8, 60.5, 59.1, 56.6, 55.3, 53.2, 52.0, 50.3, 49.2, 47.7, 46.7, 45.3, 44.4, 43.1, 42.3, 41.1, 40.3, 39.2, 38.4, 37.2, 36.4, 35.3, 34.6, 33.5, 32.8, 31.8, 31.2, 30.1, 29.5, 28.5, 27.9, 26.9, 26.4, 25.4, 24.9, 23.9, 23.4, 22.6, 22.0, 21.1, 20.6, 19.7, 19.2, 18.3, 17.8, 17.0, 16.4, 15.7, 15.2, 14.4, 13.8, 13.1, 12.5, 11.9, 11.2, 10.6, 9.9, 9.2, 8.4, 7.9, 7.1, 6.6, 5.7, 5.2, 4.2, 3.8, 2.9, 2.5, 1.5, 1.3, 0.6, 0.4, 0.1] }
};
function tcteCalc(att) {
  let got = 0, max = 0, n = 0;
  (att.qs || []).forEach((_, i) => {
    const X = getQ(i, att); if (!X || !X.bank || !/^tcte/.test(X.bank.id)) return;
    n++; max += maxPts(X.q, X.bank); got += ptsOf(X.q, X.bank, (att.ans || {})[i]);
  });
  if (n < 10 || !max) return null;
  const scope = scoreScope(att, X => X.bank && /^tcte/.test(X.bank.id)); if (!scope.ok) return { skip: scope };
  const ys = new Set(); let ai = false;
  (att.qs || []).forEach((_, i) => { const X = getQ(i, att); if (!X || !X.bank) return; const m = /^tcte-(\d+)$/.exec(X.bank.id), pv = X.q.prov || (X.group && X.group.prov); const y = m ? +m[1] : pv && pv.kind === "official" ? +pv.year : 0; if (y) ys.add(y); else ai = true; });
  const y0 = ys.size === 1 && !ai ? [...ys][0] : 115, y = TCTE_CUT[y0] ? y0 : 115, exact = ys.size === 1 && !ai && !!TCTE_CUT[y0];
  const full = Math.abs(max - 100) < 0.01, raw = Math.round((full ? got : got / max * 100) * 100) / 100, C = TCTE_CUT[y];
  const above = C.ge[Math.min(100, Math.max(0, Math.ceil(raw)))] || 0, beat = Math.max(0, Math.min(99.9, Math.round((100 - above) * 10) / 10));
  return { y, exact, full, got: Math.round(got * 100) / 100, max, raw, lv: tcteLevel(raw), C, beat };
}
function tcteHTML(att) {
  const g = tcteCalc(att); if (!g) return ""; if (g.skip) return scopeCard("統測英文級分（估算）", g.skip);
  const C = g.C, pos = g.raw >= C.hi ? "前標以上" : g.raw >= C.mean ? "平均～前標" : g.raw >= C.lo ? "後標～平均" : "後標以下";
  const est = !g.full || !g.exact;
  return `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="section-h" style="margin:0"><h2>統測英文級分${est ? "（估算）" : ""}</h2><span class="tag">${g.y} 學年度標準</span></div>
  <div class="stats"><div class="stat"><div class="k">級分</div><div class="v">${g.lv}<span class="muted" style="font-size:15px"> / 15</span></div></div>
  <div class="stat"><div class="k">原始分數</div><div class="v">${g.full ? g.got : g.raw}<span class="muted" style="font-size:15px"> / 100</span></div><div class="muted" style="font-size:12.5px">${g.full ? "" : `原始得分 ${g.got} / ${g.max}・`}當年落在${pos}</div></div>
  <div class="stat"><div class="k">贏過的考生</div><div class="v">約 ${g.beat}%</div><div class="muted" style="font-size:12.5px">${g.y} 年到考 ${C.n.toLocaleString()} 人</div></div>
  <div class="stat"><div class="k">${g.y} 年三標</div>${marksHTML([["前標", C.hi], ["平均", C.mean], ["後標", C.lo]])}</div></div>
  <div class="muted" style="font-size:12.5px">統測英文滿分 100 分（選擇題 42 題 84 分、非選擇題 16 分），成績單會印原始分數和級分。級分照 ${g.y} 學年度四技二專甄選入學的「各招生群類考科級距表」換成 0～15 級分；贏過的考生照技專校院入學測驗中心 ${g.y} 學年度的「各單科原始成績組距」估算，前標、後標是第 75、25 百分位的考生成績。${g.full ? "" : "這次不是完整的一份（滿分不是 100），所以照得分率換算成 100 分，只能當參考。"}${g.exact ? "" : "這次的題目不是同一年的考卷，所以用最新一年的標準估算。"}句子重組依字卡順序部分給分。${writeSrc(att, "中譯英的")}</div></div>`;
}
function capCalc(att) {
  const P = { l: [0, 0], r: [0, 0] };
  (att.qs || []).forEach((_, i) => {
    const X = getQ(i, att); if (!X || !X.bank || !/^cap/.test(X.bank.id)) return;
    const k = X.q.type === "listen" ? "l" : "r"; P[k][1]++; if ((att.ans || {})[i] && att.ans[i].correct) P[k][0]++;
  });
  if (P.l[1] + P.r[1] < 10) return null;
  const scope = scoreScope(att, X => X.bank && /^cap/.test(X.bank.id)); if (!scope.ok) return { skip: scope };
  const { y, exact } = examYear(att, "cap"), C = CAP_CUT[y];
  const full = P.r[1] === 43 && (P.l[1] === 21 || !P.l[1]) || P.l[1] === 21 && !P.r[1];
  const R = P.r[1] >= 5 ? (P.r[1] === 43 ? P.r[0] : Math.round(P.r[0] / P.r[1] * 43)) : null;   // 不是整卷時照答對率換成 43 題
  const L = P.l[1] >= 5 ? (P.l[1] === 21 ? P.l[0] : Math.round(P.l[0] / P.l[1] * 21)) : null;
  let mark = null, w = null;
  if (R !== null && L !== null) { w = Math.round((R * 80 / 43 + L * 20 / 21) * 100) / 100; const k = C.w.findIndex(c => w >= c); mark = k < 0 ? "C" : CAP_MARK[k]; }
  else if (R !== null) { const k = C.r.findIndex(c => R >= c); mark = k < 0 ? "C" : CAP_MARK[k]; }
  return { y, exact, full, P, R, L, w, mark, rLv: R === null ? null : R >= C.rp ? "精熟" : R >= 14 ? "基礎" : "待加強", lLv: L === null ? null : L >= 13 ? "基礎" : "待加強" };
}
function gsatCalc(att) {
  let got = 0, max = 0, n = 0;
  (att.qs || []).forEach((_, i) => {
    const X = getQ(i, att); if (!X || !X.bank || !/^gsat/.test(X.bank.id)) return;
    n++; max += maxPts(X.q, X.bank); got += ptsOf(X.q, X.bank, (att.ans || {})[i]);
  });
  if (n < 10 || !max) return null;
  const scope = scoreScope(att, X => X.bank && /^gsat/.test(X.bank.id)); if (!scope.ok) return { skip: scope };
  const { y, exact } = examYear(att, "gsat"), full = Math.abs(max - 100) < 0.01;
  const raw = full ? got : Math.round(got / max * 10000) / 100;
  return { y, exact, full, got: Math.round(got * 100) / 100, max, raw, lv: gsatLevel(y, raw), C: GSAT_CUT[y] };
}
function capHTML(att) {
  const c = capCalc(att); if (!c) return ""; if (c.skip) return scopeCard("會考英語成績（估算）", c.skip);
  const est = !c.full || !c.exact;
  const cell = (k, v, sub) => `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div>${sub ? `<div class="muted" style="font-size:12.5px">${sub}</div>` : ""}</div>`;
  return `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="section-h" style="margin:0"><h2>會考英語成績${est ? "（估算）" : ""}</h2><span class="tag">${c.y} 年標準</span></div>
  <div class="stats">${c.R !== null ? cell("閱讀", c.rLv, `答對 ${c.P.r[0]} / ${c.P.r[1]} 題${c.P.r[1] !== 43 ? `（約等於 43 題答對 ${c.R}）` : ""}`) : ""}${c.L !== null ? cell("聽力", c.lLv, `答對 ${c.P.l[0]} / ${c.P.l[1]} 題${c.P.l[1] !== 21 ? `（約等於 21 題答對 ${c.L}）` : ""}`) : ""}${c.mark ? cell("英語整體", c.mark, `${capLv(c.mark)}・${c.w !== null ? `加權分數 ${c.w.toFixed(2)}` : "只考閱讀：照免考聽力考生的對照表"}`) : ""}</div>
  <div class="muted" style="font-size:12.5px">會考英語照答對題數給等級：閱讀分精熟／基礎／待加強，聽力只分基礎／待加強；英語整體等級用加權分數（閱讀答對 × 80/43 ＋ 聽力答對 × 20/21）對照國中教育會考 ${c.y} 年公布的「等級加標示與答對題數對照表」，A++、B++ 這類標示是同等級裡的前 25%。${c.L === null && c.R !== null ? "這次沒有考聽力，正式會考的英語整體等級要閱讀和聽力一起算。" : ""}${c.R === null ? "這次只考聽力，英語整體等級要閱讀和聽力一起算。" : ""}${est ? (c.exact ? "這次不是整卷，所以照答對率換算成整卷題數，只能當參考。" : "這次的題目不是同一年的考卷（含練習題），所以用最新一年的標準估算。") : ""}</div></div>`;
}
function gsatHTML(att) {
  const g = gsatCalc(att); if (!g) return ""; if (g.skip) return scopeCard("學測英文級分（估算）", g.skip);
  const [t, f, m, b, d] = g.C.five, pos = g.lv >= t ? "頂標以上" : g.lv >= f ? "前標～頂標" : g.lv >= m ? "均標～前標" : g.lv >= b ? "後標～均標" : g.lv >= d ? "底標～後標" : "底標以下";
  const est = !g.full || !g.exact;
  return `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="section-h" style="margin:0"><h2>學測英文級分${est ? "（估算）" : ""}</h2><span class="tag">${g.y} 學年度級距 ${g.C.L}</span></div>
  <div class="stats"><div class="stat"><div class="k">級分</div><div class="v">${g.lv}<span class="muted" style="font-size:15px"> / 15</span></div><div class="muted" style="font-size:12.5px">當年落在${pos}</div></div>
  <div class="stat"><div class="k">原始分數</div><div class="v">${g.got}<span class="muted" style="font-size:15px"> / ${g.max}</span></div>${g.full ? "" : `<div class="muted" style="font-size:12.5px">換算成滿分 100 約 ${g.raw}</div>`}</div>
  <div class="stat"><div class="k">${g.y} 年五標</div>${marksHTML(["頂", "前", "均", "後", "底"].map((n, k) => [n, g.C.five[k]]))}</div></div>
  <div class="muted" style="font-size:12.5px">學測英文原始總分 100 分，照大考中心 ${g.y} 學年度公布的「原得總分與級分對照表」換成 0～15 級分。${g.full ? "" : "這次不是完整的一份（滿分不是 100），所以照得分率換算，只能當參考。"}${g.exact ? "" : "這次的題目不是同一年的考卷（含練習題），所以用最新一年的級距估算。"}${writeSrc(att, "中譯英、英文作文的")}</div></div>`;
}
/* 整份都是口說（AI 估算）：和下面的口說成績卡同一個分數 */
function spkRing(att) {
  if (!(att.qs || []).length || !att.qs.every((_, i) => { const X = getQ(i, att); return X && X.q.type === "speak"; })) return null;
  const run = (items, est, name) => { if (!items.length) return null; const fill = spkFill(att, items), e = fill && est(fill); return e ? { big: Math.round(e.score), of: "/ 100", name, sub: "估算成績" } : null; };
  return run(gsaItems(att), gsaEstimate, "英檢初級口說") || run(giaItems(att), giaEstimate, "英檢中級口說");
}
/* 首頁「最近一次」、紀錄列表的圓圈：和結果頁大圓圈同一個成績；沒有換算成績的就顯示得分率，並加上 %（2026-12-25 Allen）。
   記在 WeakMap：同一份紀錄分數沒變就不重算（紀錄很多時列表才不會變慢） */
const MARK_MEMO = new WeakMap();
function attMark(att) {
  const p = attPct(att), sig = [att.score, att.total, Object.keys(att.ans || {}).length, lateCount(att), p].join("/"), m = MARK_MEMO.get(att);
  if (m && m.sig === sig) return m.v;
  let o = null; try { o = att.kind === "vocab" ? null : officialRing(att); } catch (e) { }
  const v = o ? { txt: String(o.big), name: `${o.name}${o.of ? " " + o.of : ""}`, official: true } : { txt: Math.round(p * 100) + "%", name: "", official: false };
  MARK_MEMO.set(att, { sig, v }); return v;
}
/* 結果頁大圓圈：big＝分數、of＝圈裡的滿分或等級（要短，8 個字以內）、name＝考試名稱、sub＝說明；name 和 sub 顯示在圓圈下面（2026-12-27 Allen：圈裡字太擠）。
   不是檢定（或題數太少）就回傳 null，照舊顯示百分比 */
function officialRing(att) {
  if (att.quick) return null;   // 快速練習：題數少、只有選擇題，不換算
  const qs = att.qs || [], banks = new Set(qs.map((_, i) => { const X = getQ(i, att); return X && X.bank ? X.bank.id.replace(/-.*$/, m => /^-i/.test(m) ? "-i" : "") : ""; }));
  if (banks.size !== 1) return null;
  const b = [...banks][0];
  if (b === "ielts" && typeof ieltsCalc === "function") {   // 雅思：Overall（四科都有）或單科 Band
    const c = ieltsCalc(att), one = [["lb", "聽力"], ["rb", "閱讀"], ["wb", "寫作"], ["sb", "口說"]].filter(([k]) => typeof c[k] === "number");
    if (typeof c.ob === "number") return { big: c.ob.toFixed(1), of: "/ 9", name: "IELTS Overall", sub: "估算成績" };
    if (one.length === 1) return { big: c[one[0][0]].toFixed(1), of: "/ 9", name: `IELTS ${one[0][1]} Band`, sub: "估算成績" };
    return null;
  }
  if (b === "toeic") {
    if (!scoreScope(att, () => true).ok) return null;
    const P = { l: [0, 0], r: [0, 0] };
    qs.forEach((_, i) => { const X = getQ(i, att), t = X && (X.q.tag || (X.group && X.group.tag) || ""), k = /^p[1-4]$/.test(t) ? "l" : /^p[5-7]$/.test(t) ? "r" : null; if (!k) return; P[k][1]++; if ((att.ans || {})[i] && att.ans[i].correct) P[k][0]++; });
    if (P.l[1] + P.r[1] < 10) return null;
    const sc = k => P[k][1] >= 5 ? toeicScale(k, P[k][0] / P[k][1] * 100) : null, L = sc("l"), R = sc("r");
    if (L !== null && R !== null) return { big: L + R, of: "/ 990", name: "多益總分", sub: "估算成績" };
    if (L !== null || R !== null) return { big: L ?? R, of: "/ 495", name: `多益${L !== null ? "聽力" : "閱讀"}`, sub: "估算成績" };
    return null;
  }
  if (b === "gept" || b === "gept-i") {
    const inter = b === "gept-i", N = inter ? "中級" : "初級", P = { l: [0, 0], r: [0, 0] };
    qs.forEach((_, i) => { const X = getQ(i, att); if (!X) return; const k = X.q.type === "listen" ? "l" : /^(g[123]|r[123])$/.test(X.q.tag || (X.group && X.group.tag) || "") ? "r" : null; if (!k) return; P[k][1]++; if ((att.ans || {})[i] && att.ans[i].correct) P[k][0]++; });
    const sc = k => P[k][1] >= 5 ? Math.round(P[k][0] / P[k][1] * 120) : null, L = sc("l"), R = sc("r");
    if (P.l[1] + P.r[1] >= 10 && scoreScope(att, X => geptLRKey(X, inter)).ok) {   // 有考初試（聽讀）就顯示初試；寫作、口說在下面的卡片
      if (L !== null && R !== null) return { big: L + R, of: "/ 240", name: `英檢${N}初試`, sub: `${L + R >= 160 && L >= 72 && R >= 72 ? "通過" : "未通過"}（估算）` };
      if (L !== null || R !== null) return { big: L ?? R, of: "/ 120", name: `英檢${N}${L !== null ? "聽力" : "閱讀"}`, sub: "估算成績" };
    }
    const sp = spkRing(att); if (sp) return sp;
    if (!inter) { const e = geptWritingCalc(att); if (e.any && !e.other && e.full) return { big: e.score, of: "/ 100", name: "英檢初級寫作", sub: "70 分通過" }; }
    else { const g = geptIWritingCalc(att); if (g && g.only && g.score !== null) return { big: Math.round(g.score), of: "/ 100", name: "英檢中級寫作", sub: "80 分通過" }; }
    return null;
  }
  if (b === "toefl" && typeof toeflCalc === "function") {   // 和下面「預估級分」同一套（toefl.js 的 toeflCalc）
    const c = toeflCalc(att); if (!c || c.avg === null || qs.length < 5) return null;
    return { big: c.avg.toFixed(1), of: "/ 6", name: "TOEFL 級分", sub: `估算成績${c.rows.length < 4 ? `，考了 ${c.rows.length} 個部分` : ""}` };
  }
  if (b === "cap") { const c = capCalc(att); if (!c || c.skip || !c.mark && !c.lLv) return null; return c.mark ? { big: c.mark, of: capLv(c.mark), name: "會考英語", sub: `${c.y} 年標準${!c.full || !c.exact ? "（估算）" : ""}` } : { big: c.lLv, of: "", name: "會考聽力等級", sub: `${c.y} 年標準${!c.full || !c.exact ? "（估算）" : ""}` }; }
  if (b === "tcte") { const g = tcteCalc(att); if (!g || g.skip) return null; return { big: g.lv, of: "/ 15 級分", name: "統測英文", sub: `原始分數 ${g.full ? g.got : g.raw} / 100${!g.full || !g.exact ? "（級分為估算）" : ""}` }; }
  if (b === "gsat") { const g = gsatCalc(att); if (!g || g.skip) return null; return { big: g.lv, of: "/ 15 級分", name: "學測英文", sub: `原始得分 ${g.got} / ${g.max}${!g.full || !g.exact ? "（級分為估算）" : ""}` }; }
  return null;
}
