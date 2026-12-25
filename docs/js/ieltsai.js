/* 雅思 IELTS Academic：寫作、口說 AI 批改的畫面（2026-12-20，A/E 批改系統）
   評分基準＝本機「雅思 Academic 寫作口說 評分與回饋系統.md」（官方 Band Descriptors 逐字、不可改）；後端 apps-script/AiIelts.gs（kind ielts、ielts-speak）。
   送出與批改中沿用 aigrade.js（isIeltsQ、aiRun、essaysThenFinish）與 gspeakai.js（gsaRun、交卷時等批改）。
   畫面一律不用 emoji（2026-12 Allen）。在 ielts.js 後面載入。 */
var IELTS_SPEAK_AI = true;   // geptspeak.js 的 gsIeOff、ielts.js 的 gsaRun 保險都看這個

const IE_CN = { TA: "任務完成度", TR: "回應題目", CC: "組織與連貫", LR: "字彙", GRA: "文法", FC: "流利與連貫", P: "發音" };
const IE_EN = { TA: "Task Achievement", TR: "Task Response", CC: "Coherence & Cohesion", LR: "Lexical Resource", GRA: "Grammatical Range & Accuracy", FC: "Fluency & Coherence", P: "Pronunciation" };
/* 封頂代碼的白話說明（第六、七節） */
const IE_CAP_ZH = {
  UNREL: "內容和題目無關", NODATA: "沒有用數據支持描述", NOOV: "沒有 overview（整體趨勢總結）", OV6: "有 overview 但不夠清楚", KEYERR: "主要特徵寫錯", MECH: "只是機械式列數字、沒有比較",
  FMT1: "用了條列、標題或書信格式", FMT2: "大部分用條列或筆記寫", NOPARA1: "沒有分段", NOPARA2: "沒有分段（Task 2 分段是 Band 6 以上的要求）", SPELL5: "拼字錯誤明顯、造成閱讀困難",
  SUB4: "幾乎都是簡單句", ERR5: "文法錯誤多、造成閱讀困難", SYS7: "沒錯的句子沒有過半（Band 8 要求 majority of sentences are error-free）", LEN3: "字數不到要求的一半，展現不出足夠的字彙、文法",
  PART5: "題目有一部分沒有回答", TANG4: "只擦邊回應題目", POS5: "沒有和題目直接相關的立場", POS3: "找不到立場", POS6: "立場不夠清楚或結論不連貫", EXT6: "主要論點沒有延伸、沒有支持",
  "PI-MIN": "偶爾有字不夠清楚", "PI-OCC": "有時候聽不太懂", "PI-FREQ": "常常聽不懂", "PI-MOST": "大部分聽不懂", CHOP: "停頓多、說話時間比例低"
};
const IE_ERR_ZH = { K1: "漏了主要特徵", K2: "沒有或不清楚的 overview", K3: "數據或趨勢寫錯", K4: "沒有數據支持", K5: "寫了圖表以外的推測或意見", K6: "只列數字沒比較",
  R1: "題目某部分沒回答", R2: "立場不清楚或前後不一", R3: "論點沒有延伸", R4: "例子模糊或不相關", R5: "結論不清楚或重複", R6: "套用背好的句子",
  O1: "漏掉重點", O2: "順序混亂", O3: "句子之間沒有銜接", O4: "離題", O5: "缺主題句或結論", O6: "分段問題", O7: "連接詞太多或太機械", O8: "指代不清或名詞重複",
  G1: "時態", G2: "主詞動詞一致", G3: "be 動詞和一般動詞混用", G4: "單複數", G5: "冠詞、限定詞", G6: "介系詞", G7: "詞性", G8: "句子不完整、逗號連接兩句", G9: "字的順序", G10: "比較級、最高級", G11: "助動詞、問句", G12: "連接詞句型", G13: "被動語態", G14: "關係子句",
  V1: "用字不恰當", V2: "中式英文", V3: "拼字", V4: "字的搭配", V5: "語氣太口語", V6: "沒有換句話說", M1: "大小寫", M2: "標點", M3: "格式（條列、標題、書信）",
  F1: "停頓太多太長", F2: "太慢或太快", F3: "重複、um 太多", D1: "沒有直接回答", D2: "只回答一部分", D3: "沒有理由或例子", D4: "沒有連接詞", D5: "重複同一個意思", D6: "照念題目" };
const IE_PCODE = { P1: "子音", P2: "母音", P3: "字尾子音漏掉", P4: "重音位置", P5: "句子重音", P6: "語調", P7: "連音", P8: "音節", P9: "th 音" };
const IE_INTEL = { clear: "很好懂", minor: "偶爾有字不夠清楚", occasional: "有時候聽不太懂", frequent: "常常聽不懂", mostly: "大部分聽不懂" };
const IE_ACC = { none: "幾乎沒有口音", light: "輕微口音", moderate: "明顯口音", heavy: "很重的口音" };
const ieB = x => { const n = Number(x); return isFinite(n) ? Math.max(0, Math.min(9, Math.round(n * 2) / 2)) : 0; };
const ieCol = b => scoreColor(ieB(b) / 9);
const ieBandTxt = b => ieB(b).toFixed(1);
const isIeltsSpeak = q => !!(q && q.ielts && q.type === "speak");
const IE_FOLD = (key, title, body) => `<details class="pfold" data-key="${esc(key)}"><summary><span>${title}</span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary><div style="margin-top:8px">${body}</div></details>`;

const ieZh = s => /[\u4e00-\u9fff]/.test(String(s || ""));
/* 檢核標題一律中文；舊紀錄有英文標題的，改寫「第 N 個…」，英文放在下面小字（2026-12-25） */
const ieItem = (t, n, name) => ieZh(t) ? [t, ""] : [`${name} ${n}`, String(t || "")];
/* 四項：分數條＋為什麼＋怎麼到下一級（只顯示中文說明；官方英文描述語仍存在紀錄裡，2026-12-25 起不顯示） */
function ieCritHTML(keys, ai, fin, key) {
  const C = ai.criteria || {};
  return `<div class="ie-crits">${keys.map(k => { const c = C[k] || {}, b = Math.max(0, Math.min(9, Number((fin.bands || {})[k] ?? c.band) || 0)), caps = (fin.caps || []).filter(z => z.crit === k && z.max < (Number(c.orig) || 9));
    return `<div class="ie-crit"><div class="ie-ch"><b>${IE_CN[k]}</b><span class="muted">${IE_EN[k]}</span><span class="ie-cb tnum" style="color:${ieCol(b)}">${b}</span></div>
    <div class="sk-bar"><i style="width:${b / 9 * 100}%;background:${ieCol(b)}"></i></div>
    ${c.why ? `<div style="font-size:14px">${esc(c.why)}</div>` : ""}
    ${caps.length ? `<div class="gx-cap">封頂：${caps.map(z => `${esc(IE_CAP_ZH[z.code] || z.code)}，${IE_CN[k]}最高 ${num(z.max)}`).join("；")}${Number(c.orig) > b ? `（不算封頂是 ${num(c.orig)}）` : ""}</div>` : ""}
    ${(c.evidence || []).length ? `<div class="ie-ev">${c.evidence.slice(0, 3).map(e => `<div><span class="ai-quote">「${esc(e.quote)}」</span>${e.note ? ` <span class="muted">${esc(e.note)}</span>` : ""}</div>`).join("")}</div>` : ""}
    ${b < 9 && c.next && ieZh(c.next.zh) ? `<div class="ie-next"><span class="step-label">往 Band ${b + 1}</span><div>${esc(c.next.zh)}</div></div>` : ""}</div>`; }).join("")}</div>`;
}
const ieMarks = errs => errs.map(e => ({ original: e.wrong, corrected: e.right, context: e.context, severity: e.sev === "major" ? "red" : e.sev === "slip" ? "yellow" : "orange" }));
function ieErrsHTML(errs) {
  return `<ol class="ie-errs">${errs.map(e => `<li><span class="tag">${esc(IE_ERR_ZH[e.code] || e.code)}</span>${e.sys ? `<span class="tag">重複出現</span>` : ""} <s>${esc(e.wrong)}</s> → <b>${esc(e.right) || "（刪掉）"}</b>${e.why ? `<div class="muted" style="font-size:13.5px">${esc(e.why)}</div>` : ""}</li>`).join("")}</ol>`;
}
function iePriHTML(pr) {
  return pr.length ? `<div class="ai-sec"><h4>先改這${["", "一", "兩", "三"][Math.min(3, pr.length)]}件事</h4><div class="sp-fixes">${pr.slice(0, 3).map((p, k) => `<div class="sp-pri"><b><span class="tnum">${k + 1}</span>${esc(IE_CN[p.crit] ? IE_CN[p.crit] + "：" : "")}${esc(p.what)}</b><div>${esc(p.how)}</div></div>`).join("")}</div></div>` : "";
}
const ieNone = s => /^\s*(none|null|undefined|n\/?a|0|無)?\s*$/i.test(String(s ?? ""));   // AI 有時把沒有內容寫成 None
function ieVocabHTML(v) {
  v = (Array.isArray(v) ? v : []).filter(x => x && !ieNone(x.from) && !ieNone(x.to) && String(x.from) !== String(x.to));   // 舊紀錄的字已經變成 0，還原不回來就不列
  return v.length ? `<div class="ai-sec"><h4>換個更好的字</h4>${v.slice(0, 3).map(x => `<div class="ie-voc"><s>${esc(x.from)}</s> → <b>${esc(x.to)}</b>${x.example ? `<div class="muted" style="font-size:13.5px">${esc(x.example)}</div>` : ""}</div>`).join("")}</div>` : "";
}
const ieRude = ai => ai && ai.rude ? `<div class="sp-err">這段內容有不適當的字眼，這題以 0 分計${Number(ai.orig) > 0 ? `（不算這點的話，AI 原本評 ${ieBandTxt(ai.orig)}）` : ""}。下面的建議照常可以參考。</div>` : "";

/* ===================== 寫作 ===================== */
const IE_OV = { clear: ["good", "清楚"], attempted: ["thin", "有寫，但不完整"], none: ["missing", "沒有"] };
const IE_KF = { covered: ["good", "有寫到"], partial: ["thin", "提到但沒數據或比較"], missing: ["missing", "漏掉"], wrong: ["missing", "寫錯"] };
const IE_PT = { full: ["good", "完整回答"], partial: ["thin", "只回答一部分"], missing: ["missing", "沒有回答"] };
const IE_POS = { clear_developed: "清楚而且全篇發展", clear: "清楚", relevant: "有，但不夠清楚", discernible: "勉強看得出來", none: "找不到立場" };
const IE_CONC = { logical: "結論和前面一致", unclear: "結論不清楚", repetitive: "結論只是重複", missing: "沒有結論" };
const ieReq = (st, title, quote, note) => `<div class="gx-req ${st[0]}"><span class="ie-dot"></span><div style="min-width:0"><b>${esc(title)}</b> <span class="tag">${esc(st[1])}</span>${quote ? `<div class="ai-quote">「${esc(quote)}」</div>` : ""}${note ? `<div class="muted" style="font-size:13.5px">${esc(note)}</div>` : ""}</div></div>`;
function ieltsWFeedbackHTML(q, res, opt = {}) {
  const ai = res.ai || {}, fin = ai.final || {}, t1 = q.part === "t1", keys = t1 ? ["TA", "CC", "LR", "GRA"] : ["TR", "CC", "LR", "GRA"], band = ieB(ai.score ?? fin.task), errs = aiErrList(ai), key = "ie" + (opt.i ?? "x");
  const min = t1 ? 150 : 250, eff = num(fin.effective ?? wcount(res.text)), flags = fin.flags || [];
  let h = `<div class="ai-card glass gx"><div class="ai-score"><div class="ai-big" style="color:${ieCol(band)}">${ieBandTxt(band)}<span style="white-space:nowrap">/ 9</span></div><div style="min-width:0">
    <div class="eyebrow">AI 估算，非官方成績・Writing Task ${t1 ? 1 : 2}</div><b style="font-size:16px">Band ${ieBandTxt(band)}・${esc((typeof IE_BANDNAME !== "undefined" && IE_BANDNAME[Math.floor(band)]) || "")}</b>
    <div class="row" style="gap:6px;margin-top:6px"><span class="tag">${num(fin.words ?? wcount(res.text))} 字</span>${num(fin.copied) ? `<span class="tag">抄題目 ${num(fin.copied)} 字不計</span>` : ""}${res.secs ? `<span class="tag">用時 ${fmtTime(res.secs)}</span>` : ""}</div></div></div>
    ${eff < min ? `<div class="gx-cap">有效字數 ${eff} 字，比要求的 ${min} 字少 ${min - eff} 字。官方沒有公布固定的扣分，但字數不夠會讓內容發展和字彙文法的展現不足${eff < min / 2 ? "；不到一半，文法最高 Band 3" : ""}。</div>` : ""}
    ${flags.includes("MEM2") ? `<div class="gx-cap">有一部分和網站的參考範文幾乎一樣，背好的句子不算你自己的字彙和文法。</div>` : ""}
    ${flags.includes("TITLE") ? `<div class="muted" style="font-size:13.5px">雅思寫作不需要標題。</div>` : ""}
    ${ai.diagnosis ? `<div class="ai-diag"><b>一句話診斷：</b>${esc(ai.diagnosis)}</div>` : ""}
    <div class="muted" style="font-size:12.5px">四項各 0～9（整數），這題＝四項平均取最接近的 0.5。官方只給整份寫作一個 Band，兩題合併方式沒有公開，這裡的分數僅供練習參考。</div></div>`;
  if (ai.fixed) return h + ieCritHTML(keys, ai, fin, key);   // 空白、背範文、20 字以下：不送 AI
  h += ieRude(ai);
  h += `<div class="ai-sec"><h4>四個評分項目</h4>${ieCritHTML(keys, ai, fin, key)}</div>`;
  if (t1) {
    let r = "";
    if (ai.overview) r += ieReq(IE_OV[ai.overview.status] || IE_OV.none, "Overview（整體趨勢總結）", ai.overview.quote, ai.overview.note);
    (ai.keyFeatures || []).forEach((k, n) => { const [t, en] = ieItem(k.feature, n + 1, "主要特徵"); r += ieReq(IE_KF[k.status] || IE_KF.missing, t, k.quote, [en, k.note].filter(Boolean).join("："));  });
    if (r) h += `<div class="ai-sec"><h4>題目要求檢核</h4><div class="gx-reqs">${r}</div></div>`;
    const bad = (ai.dataChecks || []).filter(d => d.verdict === "wrong"), out = ai.outside || [];
    if (bad.length || out.length) h += `<div class="ai-sec"><h4>數據與內容核對</h4>${bad.map(d => `<div class="ie-voc"><s>${esc(d.quote)}</s><div class="muted" style="font-size:13.5px">圖上是：${esc(d.truth)}</div></div>`).join("")}${out.map(d => `<div class="ie-voc"><span class="ai-quote">「${esc(d.quote)}」</span><div class="muted" style="font-size:13.5px">${d.type === "opinion" ? "個人意見" : d.type === "speculation" ? "圖表以外的推測" : "不相關"}：Task 1 只描述圖表上的資訊</div></div>`).join("")}</div>`;
  } else {
    let r = "";
    (ai.parts || []).forEach((p, n) => { const [t, en] = ieItem(p.part, n + 1, "題目要求"); r += ieReq(IE_PT[p.status] || IE_PT.missing, t, p.quote, [en, p.note].filter(Boolean).join("：")); });
    if (ai.position) r += ieReq([ai.position.status === "none" || ai.position.status === "discernible" ? "missing" : ai.position.status === "relevant" ? "thin" : "good", IE_POS[ai.position.status] || ""], "你的立場", ai.position.quote, [IE_CONC[ai.position.conclusion], ai.position.note].filter(Boolean).join("。"));
    if (r) h += `<div class="ai-sec"><h4>題目要求檢核</h4><div class="gx-reqs">${r}</div></div>`;
    const ideas = ai.ideas || [];
    if (ideas.length) h += `<div class="ai-sec"><h4>論點有沒有發展</h4>${ideas.map((x, n) => `<div class="ie-idea"><b>${esc(ieItem(x.idea, n + 1, "論點").filter(Boolean).join("："))}</b> <span class="tag">${x.extended ? "有延伸" : "沒延伸"}</span><span class="tag">${x.supported ? "有例子或理由" : "沒有支持"}</span>${x.relevant === false ? `<span class="tag">不太相關</span>` : ""}${x.note ? `<div class="muted" style="font-size:13.5px">${esc(x.note)}</div>` : ""}</div>`).join("")}</div>`;
    if (ai.formulaic && ai.formulaic.suspect && (ai.formulaic.quotes || []).length) h += `<div class="gx-cap">有些句子像是背好的萬用句，和題目沒有直接關係：${ai.formulaic.quotes.slice(0, 3).map(x => `「${esc(x)}」`).join("、")}</div>`;
  }
  h += `<div class="ai-sec"><h4>原文標註與錯誤（${errs.length} 個）</h4><div class="muted" style="font-size:12.5px">紅＝改變意思或讓人要猜；橘＝錯了但看得懂；黃＝拼字、標點、大小寫。</div>
    <div class="ptext ai-essay" style="white-space:pre-line">${markEssay(res.text, ieMarks(errs))}</div>${errs.length ? ieErrsHTML(errs) : ""}</div>`;
  const lx = ai.lexis || {};
  if ((lx.good || []).length || (lx.repeat || []).length) h += `<div class="ai-sec"><h4>字彙</h4>${(lx.good || []).length ? `<div style="font-size:14px">用得好的：${lx.good.slice(0, 6).map(x => `<span class="tag">${esc(x)}</span>`).join(" ")}</div>` : ""}${(lx.repeat || []).length ? `<div style="font-size:14px;margin-top:4px">重複太多次：${lx.repeat.slice(0, 6).map(x => `<span class="tag">${esc(x)}</span>`).join(" ")}</div>` : ""}</div>`;
  if (band < 9) h += iePriHTML(ai.priorities || []);
  if (ai.improved && ai.improved.rewrite) h += IE_FOLD(key + "-imp", band >= 9 ? "再潤飾過的寫法（參考用）" : "把最弱的一段改高一級（先自己改，再點開對照）", `${ai.improved.original ? `<div class="muted" style="font-size:14px">原文：${esc(ai.improved.original)}</div>` : ""}<div class="ptext" style="font-size:16px;margin-top:6px">${esc(ai.improved.rewrite)}</div>${(ai.improved.changes || []).length ? `<ul style="margin:6px 0 0;padding-left:20px;font-size:14px">${ai.improved.changes.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}`);
  h += ieVocabHTML(ai.vocab || []);
  if (ai.oneThing && !ieNone(ai.oneThing.how) && !noAdvice(ai.oneThing.how)) h += `<div class="ai-sec"><h4>${band >= 9 ? "已經滿分，下一篇可以挑戰" : "下一篇只練一件事"}</h4><div>${band < 9 && IE_ERR_ZH[ai.oneThing.code] ? `<span class="tag">${esc(IE_ERR_ZH[ai.oneThing.code])}</span> ` : ""}${esc(ai.oneThing.how)}</div></div>`;
  if (q.model) h += IE_FOLD(key + "-model", "網站參考範文（約 Band 8）", `<div class="ptext" style="font-size:16px;white-space:pre-line">${esc(q.model)}</div>`);
  return h;
}

/* ===================== 口說（每題） ===================== */
const IE_PART = { "ie-p1": "Part 1", "ie-p2": "Part 2", "ie-p2r": "Part 2 追問", "ie-p3": "Part 3" };
function ieltsSFeedbackHTML(q, ai) {
  const fin = ai.final || {}, band = ieB(ai.level ?? fin.band), m = ai.m || {}, key = "ies-" + q.id;
  let h = `<div class="sp-card glass"><div class="ai-score"><div class="ai-big" style="color:${ieCol(band)}">${ieBandTxt(band)}<span style="white-space:nowrap">/ 9</span></div><div style="min-width:0">
    <div class="eyebrow">AI 估算，非官方成績・${IE_PART[q.mode] || "Speaking"}</div><div style="font-size:13.5px">這是這一部分的表現；正式考試三部分一起評。</div>
    ${num(m.speech) ? `<div class="sp-chips"><span>說話 ${num(Math.round(num(m.speech)))} 秒</span>${ai.wpm ? `<span>每分鐘約 ${num(ai.wpm)} 字</span>` : ""}${num(m.pauses2) ? `<span>2 秒以上停頓 ${num(m.pauses2)} 次</span>` : ""}</div>` : ""}</div></div>
    ${(fin.flags || []).includes("THIN") ? `<div class="muted" style="font-size:13.5px">這段說得很短，能評的內容不多，分數僅供參考。</div>` : ""}
    ${(fin.flags || []).includes("under1min") ? `<div class="gx-cap">Part 2 說不到 1 分鐘。官方沒有固定扣分，但會影響「能不能持續長時間說話」的評分，練習時盡量說滿 1～2 分鐘。</div>` : ""}
    ${ai.diagnosis ? `<div class="ai-diag"><b>一句話診斷：</b>${esc(ai.diagnosis)}</div>` : ""}</div>`;
  h += ieRude(ai);
  if (!ai.criteria || !Object.keys(ai.criteria).length || (fin.flags || []).includes("S0")) return h;
  if (ai.transcript) h += `<div class="sp-sec"><h4>AI 聽到的內容</h4><div class="ptext" style="font-size:15.5px">${esc(ai.transcript)}</div><div class="muted" style="font-size:12px">AI 沒看題目、照聲音逐字寫下來的；um、重複都保留。</div></div>`;
  h += `<div class="sp-sec"><h4>四個評分項目</h4>${ieCritHTML(["FC", "LR", "GRA", "P"], ai, fin, key)}</div>`;
  if ((ai.card || []).length) h += `<div class="sp-sec"><h4>題卡的每一點</h4><div class="gx-reqs">${ai.card.map(c => ieReq(c.status === "covered" ? ["good", "有講"] : c.status === "brief" ? ["thin", "講得很少"] : ["missing", "沒講"], c.point, "", "")).join("")}</div>${ai.longTurn && ai.longTurn.note ? `<div class="muted" style="font-size:13.5px">${esc(ai.longTurn.note)}</div>` : ""}</div>`;
  else if (ai.note) h += `<div class="sp-sec"><h4>有沒有回答到問題</h4><div style="font-size:14.5px"><span class="tag">${ai.answered === "yes" ? "有回答" : ai.answered === "partial" ? "只回答一部分" : "沒有回答"}</span><span class="tag">${ai.developed === "extended" ? "有延伸" : ai.developed === "basic" ? "基本" : "太短"}</span> ${esc(ai.note)}</div></div>`;
  const errs = aiErrList(ai);
  if (errs.length) h += `<div class="sp-sec"><h4>文法、用字（${errs.length} 個）</h4>${ieErrsHTML(errs.map(e => ({ code: e.code, wrong: e.wrong, right: e.right, why: e.why })))}</div>`;
  const pc = ai.pronCheck, pw = ai.pronWords || [];
  if (pc || pw.length) h += `<div class="sp-sec"><h4>發音</h4>${pc ? `<div class="sp-chips"><span>${esc(IE_ACC[(pc.accent || {}).strength] || "")}</span><span>${esc(IE_INTEL[pc.intelligibility] || "")}</span></div>` : ""}
    ${pw.map(p => `<div class="sp-fix"><span class="tag">${esc(IE_PCODE[p.code] || p.code || "")}</span><div><b>${esc(p.word)}</b>${p.heard ? `<span class="muted">　聽起來像「${esc(p.heard)}」</span>` : ""}${p.tip ? `<div class="muted">${esc(p.tip)}</div>` : ""}</div></div>`).join("")}
    <div class="muted" style="font-size:12px">口音本身不扣分；會影響分數的是讓人聽不懂或聽錯的字。</div></div>`;
  if (band < 9) h += iePriHTML(ai.priorities || []);
  if (ai.better) h += IE_FOLD(key + "-better", "可以這樣說（約 Band 7～8，保留你的想法）", `<div class="ptext" style="font-size:16px">${esc(ai.better)}</div>`);
  if ((ai.plan || []).length) h += IE_FOLD(key + "-plan", "這張題卡可以這樣準備（1 分鐘筆記）", `<ol style="margin:0;padding-left:22px">${ai.plan.map(x => `<li>${esc(x)}</li>`).join("")}</ol>`);
  h += ieVocabHTML(ai.vocab || []);
  if (ai.oneThing && !ieNone(ai.oneThing.how) && !noAdvice(ai.oneThing.how)) h += `<div class="sp-sec"><h4>${band >= 9 ? "已經滿分，下一題可以挑戰" : "下一題只練一件事"}</h4><div>${esc(ai.oneThing.how)}</div></div>`;
  return h;
}

/* ===================== 整份口說：三部分加權（Part 1 0.4、Part 2 0.2、Part 3 0.4）＋總回饋 ===================== */
const IE_SW = { "ie-p1": ["p1", 1], "ie-p2": ["p2", 3], "ie-p2r": ["p2", 1], "ie-p3": ["p3", 1] };   // Part 2 裡題卡長答佔 3、追問佔 1
function ieSpeakItems(att) {
  const out = [];
  (att.qs || []).forEach((_, i) => { const X = getQ(i, att), a = (att.ans || {})[i]; if (!X || !isIeltsSpeak(X.q)) return;
    const ai = a && a.resp && a.resp.ai; out.push({ i, q: X.q, done: !!ai, ai, level: a ? ptsOf(X.q, X.bank, a) : null, mode: X.q.mode }); });
  return out;
}
function ieSpeakEst(items, att) {   // att 有給：照 scoreScope，正式卷空白算 0、隨機組卷沒做完就不估
  if (att) { items = spkFill(att, items); if (!items) return null; }
  const got = items.filter(x => x.level !== null); if (!got.length) return null;
  const part = {};
  got.forEach(x => { const [p, w] = IE_SW[x.mode] || ["p1", 1], o = part[p] || (part[p] = { w: 0, c: { FC: 0, LR: 0, GRA: 0, P: 0 }, lv: 0 });
    const b = x.ai && x.ai.final && x.ai.final.bands; o.w += w; o.lv += w * x.level;
    ["FC", "LR", "GRA", "P"].forEach(k => { o.c[k] += w * (b && typeof b[k] === "number" && !x.ai.rude ? b[k] : x.level); }); });
  const PW = { p1: 0.4, p2: 0.2, p3: 0.4 }, ps = Object.keys(part), tw = ps.reduce((s, p) => s + PW[p], 0), crit = {};
  ["FC", "LR", "GRA", "P"].forEach(k => { crit[k] = Math.round(ps.reduce((s, p) => s + PW[p] * part[p].c[k] / part[p].w, 0) / tw); });   // 每項先四捨五入成整數（官方每項是整數）
  return { crit, band: ieHalf((crit.FC + crit.LR + crit.GRA + crit.P) / 4), parts: ps.length, full: ps.length === 3 };
}
if (typeof ieltsCalc === "function") {   // 口說 Band 改用三部分加權（原本 ielts.js 是每題平均）
  const _ieCalc = ieltsCalc;
  ieltsCalc = function (att) {
    const c = _ieCalc(att), est = c.ss.ok ? ieSpeakEst(ieSpeakItems(att), att) : null;
    if (est) { c.sb = est.band; const four = [c.lb, c.rb, c.wb, c.sb]; if (four.every(v => typeof v === "number")) c.ob = ieHalf(four.reduce((x, y) => x + y, 0) / 4); }
    return c;
  };
}
async function ieltsReport(sess) {
  if (typeof aiPausedNow === "function" && aiPausedNow()) return;
  const items = ieSpeakItems(sess); if (!items.length || items.some(x => !x.done)) return;
  const first = sess.ans[items[0].i]; if (!first || first.resp.report) return;
  const est = ieSpeakEst(items); if (!est) return;
  const sum = items.map(x => ({ part: IE_PART[x.mode], q: String(x.q.text || (x.q.card || [])[0] || "").slice(0, 160), band: x.level, crit: (x.ai.final || {}).bands, said: String(x.ai.transcript || "").slice(0, 300), diag: x.ai.diagnosis || "",
    errors: (x.ai.errors || []).slice(0, 3).map(e => e.wrong + " → " + e.right), pron: (x.ai.pronWords || []).slice(0, 3).map(p => p.word) }));
  try {
    const payload = { action: "aigrade", kind: "ielts-speak", sub: "report", name: sess.who, code: store.codes[sess.who] || "", items: sum, est };
    if (!payload.code && store.teacherCode) payload.teacherCode = store.teacherCode;
    const r = await aiSend(payload, 60000);
    first.resp.report = Object.assign({ est }, r.result); save(true);
  } catch (e) { first.resp.report = { est, err: true }; }
}
function ieltsReportHTML(att) {
  const items = ieSpeakItems(att); if (!items.length || !items.some(x => x.done)) return "";
  const est = ieSpeakEst(items, att), scope = scoreScope(att, X => isIeltsSpeak(X.q)), rep = ((att.ans[items[0].i] || {}).resp || {}).report;
  let h = `<div class="glass card sp-report"><div class="section-h" style="margin:0"><h2>IELTS 口說成績（AI 估算，非官方成績）</h2>${est ? `<span class="tag">Speaking ${est.band.toFixed(1)}</span>` : ""}</div>`;
  if (est) h += `<div class="sp-dials">${["FC", "LR", "GRA", "P"].map(k => `<div class="sp-dial"><div class="sp-ring" style="--p:${est.crit[k] / 9 * 100};--c:${ieCol(est.crit[k])}"><b>${est.crit[k]}</b></div><div><b>${IE_CN[k]}</b><div class="muted" style="font-size:12.5px">${IE_EN[k]}</div></div></div>`).join("")}</div>`;
  h += `<div class="sp-parts">${items.map(x => `<span class="sp-pc" title="${esc(IE_PART[x.mode] || "")}" style="--c:${x.level !== null ? ieCol(x.level) : "var(--ink-3)"}">${x.i + 1}<b>${x.level !== null ? ieBandTxt(x.level) : "–"}</b></span>`).join("")}</div>`;
  if (rep && !rep.err) {
    h += `<div class="sp-say">${esc(rep.oneLine || "")}</div>`;
    if ((rep.strengths || []).length) h += `<div class="sp-good"><b>做得好的：</b>${rep.strengths.map(esc).join("　")}</div>`;
    const pc = rep.perCrit || {};
    h += `<div class="sp-two">${["FC", "LR", "GRA", "P"].filter(k => pc[k]).map(k => `<div><b>${IE_CN[k]}</b><div>${esc(pc[k])}</div></div>`).join("")}</div>`;
    h += `<div class="sp-sec"><h4>先改這${["", "一", "兩", "三"][Math.min(3, (rep.priorities || []).length)]}件事</h4><div class="sp-fixes">${(rep.priorities || []).slice(0, 3).map((p, k) => `<div class="sp-pri"><b><span class="tnum">${k + 1}</span>${esc(p.title)}</b><div class="muted">${esc(p.why)}</div><div>${esc(p.how)}</div></div>`).join("")}</div></div>`;
    if ((rep.week || []).length) h += IE_FOLD("ie-week-" + att.id, "接下來一週每天練", `<ol style="margin:0;padding-left:22px">${rep.week.map(x => `<li>${esc(x)}</li>`).join("")}</ol>`);
  }
  h += `<div class="muted" style="font-size:12px">官方是一位考官聽完三部分（11～14 分鐘）給四項各 0～9 整數、平均取到 0.5。網站每題分開批改，再依作答時間加權合併（Part 1 40%、Part 2 20%、Part 3 40%），四項各取整數後平均。${!est || est.full ? "" : "這次沒有三部分都考，估算僅供參考。"}${scope.why}每題的回饋在下方解析裡。</div></div>`;
  return h;
}

/* ---------- 接上 gspeakai.js：作答頁、解析頁、交卷時的總回饋 ---------- */
if (typeof gsaQuizHTML === "function") {
  const _q = gsaQuizHTML;
  gsaQuizHTML = function (q, i) {
    if (!isIeltsSpeak(q)) return _q(q, i);
    const a = S.ans[i], w = S.work[i] || {};
    if (gsaBusy(S, i)) return `<div class="ai-busy glass"><span class="ai-spin"></span><div><b>AI 正在聽你的錄音…</b><div class="muted" style="font-size:13px">依 IELTS 官方評分標準批改，${q.mode === "ie-p2" || q.mode === "ie-p3" ? "大約 20～40 秒" : "大約 10～20 秒"}</div></div></div>`;
    if (a && a.resp && a.resp.ai) return ieltsSFeedbackHTML(q, a.resp.ai);
    if (w.gsaErr) return `<div class="sp-err">${esc(gsaErrText(w.gsaErr, w.gsaErrT))}${w.gsaErr !== "offline" && w.gsaErr !== "lost" && w.gsaErr !== "ai paused" && !(S && S.mock) ? ` <button class="btn sm" data-act="gsa-retry">再試一次</button>` : ""}</div>`;
    return "";
  };
  const _r = gsaReviewBody;
  gsaReviewBody = function (q, a, att, i) { return isIeltsSpeak(q) ? ieltsSFeedbackHTML(q, a.resp.ai) : _r(q, a, att, i); };
  const _rep = gsaReportHTML;
  gsaReportHTML = function (att) { return ieSpeakItems(att).length ? ieltsReportHTML(att) : _rep(att); };
}
if (typeof tsaItems === "function") { const _t = tsaItems; tsaItems = att => _t(att).filter(x => !x.q.ielts); }   // 托福的整份估算不算雅思題
