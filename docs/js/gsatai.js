/* ===================== 高中學測英文：中譯英、英文作文的 AI 批改回饋（學生版，一頁看完） =====================
   評分基準＝本機「高中學測英文寫作 評分與回饋系統.md」；後端 apps-script/AiGsat.gs，分數由後端程式依大考中心規則重算：
   中譯英：每題 4 分，各部分獨立、每個錯誤扣 0.5，相同錯誤只扣一次，句首大寫、標點各扣 0.5 只扣一次。
   英文作文：內容、組織、文法句構、字彙拼字四項各 0～5 加總（20 分），不到 100 字、未分段各扣 1 分。
   送出、批改中、正式卷交卷一起送，沿用 aigrade.js（isGsatQ、aiRun、essaysThenFinish）。 */
const GSAT_DIMS = [["content", "內容"], ["organization", "組織"], ["grammar", "文法句構"], ["vocab", "字彙拼字"]];
const GSAT_PART = { ok: ["✅", "ok"], error: ["⚠️", "thin"], missing: ["❌", "missing"] };
const GSAT_BAND = { "特優": "19～20 分", "優": "15～18 分", "可": "10～14 分", "差": "5～9 分", "劣": "0～4 分" };
const gsatFold = (key, title, body) => `<details class="pfold" data-key="${key}"><summary><span>${title}</span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary>${body}</details>`;
const gsatErrsHTML = errs => errs.length ? `<ol class="ai-errs">${errs.map((e, k) => `<li><span class="ai-sev"><b class="tnum">${k + 1}</b>${(AI_SEV[e.severity] || AI_SEV.yellow)[0]}</span><div><div>${typeof tsaDiff === "function" ? tsaDiff(e.original, e.corrected) : `<s>${esc(e.original)}</s> → <b>${esc(e.corrected)}</b>`}<span class="tag gx-code">${esc(GEPT_CODE[e.code] || e.code || "")}</span>${e.cost === 0.5 ? `<span class="tag warn">−0.5</span>` : e.repeat ? `<span class="tag">同一個錯誤，不重扣</span>` : ""}</div><div class="muted" style="font-size:13px">${esc(e.why || "")}</div></div></li>`).join("")}</ol>` : `<div class="muted">沒有找到錯誤，很棒！</div>`;

function gsatFeedbackHTML(q, res, opt = {}) {
  return q.tcte ? tcteTransHTML(q, res, opt) : q.part === "trans" ? gsatTransHTML(q, res, opt) : gsatCompHTML(q, res, opt);
}

/* 統測中譯英（2026-12-15）：測驗中心評閱等級 0～4 級分 × 1.5＝6 分；兩位委員平均（規則判讀＋AI 整體判讀），後端 AiGsat.gs 的 tcteTransFinal_ */
const TCTE_LV = ["0 級分：空白、文字瑣碎形同未答、只抄題目、內容完全離題或錯誤。", "1 級分：無法表達原文題意，文法、標點、用字遣詞僅有少數正確之處。",
  "2 級分：僅能部分表達原文題意，文法、標點、用字遣詞有多處失當之處。", "3 級分：能適切表達原文題意，文法、標點、用字遣詞僅有少數不當之處。", "4 級分：能充分表達原文題意，文法、標點正確，用字遣詞沒有不當之處。"];
function tcteTransHTML(q, res, opt) {
  const ai = res.ai, sc = Number(ai.score) || 0, errs = aiErrList(ai), parts = ai.parts || [];
  const lv = typeof ai.level === "number" ? ai.level : Math.round(sc / 1.5 * 2) / 2, A = ai.levelA, B = ai.levelB;
  const lvName = lv % 1 ? `${Math.floor(lv)}～${Math.ceil(lv)} 級分之間` : `${lv} 級分`;
  let h = `<div class="ai-card glass gx">
  <div class="ai-score"><div class="ai-big" style="color:${scoreColor(sc / 6)}">${sc}<span style="white-space:nowrap">/ 6 分</span></div><div style="min-width:0"><div class="eyebrow">📊 AI 估分・統測中譯英</div>
    <b style="font-size:16px">${lvName}（每 1 級分＝1.5 分）</b>
    <div style="font-size:13.5px;margin-top:4px">${esc(TCTE_LV[Math.floor(lv)] || "")}</div>
    <div class="row" style="gap:6px;margin-top:6px"><span class="tag">${wcount(res.text)} 字</span>${res.secs ? `<span class="tag">⏱️ 用時 ${fmtTime(res.secs)}</span>` : ""}</div></div></div>
  ${typeof A === "number" && typeof B === "number" ? `<div class="muted" style="font-size:12.5px">統測由兩位閱卷委員各給 0～4 級分再平均，網站也用兩種判讀平均：照錯誤數判 <b>${A}</b> 級分、AI 整體判斷 <b>${B}</b> 級分${A !== B ? `，平均 ${lv} 級分` : ""}。</div>` : ""}
  ${(ai.zero || {}).isZero ? `<div class="gx-cap">⚠️ 0 級分：${esc(ai.zero.reason || "")}</div>` : ""}
  ${ai.diagnosis ? `<div class="ai-diag">🎯 <b>一句話診斷：</b>${esc(ai.diagnosis)}</div>` : ""}
  ${ai.levelReason && !(ai.zero || {}).isZero ? `<div class="muted" style="font-size:13.5px">🏛️ ${esc(ai.levelReason)}</div>` : ""}</div>`;
  if (parts.length) h += `<div class="ai-sec"><h4>🧩 原文的每個意思有沒有譯到</h4><div class="gx-reqs">${parts.map(p => { const st = GSAT_PART[p.status] || GSAT_PART.error;
    return `<div class="gx-req ${st[1]}"><span class="gx-ric">${st[0]}</span><div style="min-width:0"><b>${esc(p.zh)}</b>${p.learner ? `<div class="ai-quote">「${esc(p.learner)}」</div>` : `<div class="ai-quote muted">（沒有譯出來）</div>`}${p.note ? `<div class="muted" style="font-size:13px">${esc(p.note)}</div>` : ""}</div></div>`; }).join("")}</div></div>`;
  h += `<div class="ai-sec"><h4>🔍 原文標註與錯誤（${errs.length} 個）</h4><div class="muted" style="font-size:12.5px">照錯誤數的判讀：沒有錯＝4 級分；意思都譯到、1～3 個錯＝3 級分；有意思沒譯到或譯錯（🔴）、或錯誤 4 個以上＝2 級分；一半以上的意思沒譯到＝1 級分</div>
    <div class="ptext ai-essay">${markEssay(res.text, errs)}</div>${gsatErrsHTML(errs)}</div>`;
  if (ai.corrected && lv < 4 && !(ai.zero || {}).isZero) h += gsatFold(`tc-fix-${opt.i ?? "x"}`, "✍️ 把你的譯文改到 4 級分（先自己改，再點開對照）", `<div class="ptext" style="font-size:16px;margin-top:8px">${esc(ai.corrected)}</div>`);
  const refs = typeof tcteRefs === "function" ? tcteRefs(q) : [], acc = typeof tcteAccept === "function" ? tcteAccept(q) : "";
  if (refs.length) h += gsatFold(`tc-ref-${opt.i ?? "x"}`, (q.gradeAs ? "📄 參考答案" : "📄 測驗中心參考答案"), `<ul style="margin:8px 0 0;padding-left:22px">${refs.map(r => `<li style="font-size:15.5px">${esc(r)}</li>`).join("")}</ul>${acc ? `<div class="muted" style="font-size:13.5px;margin-top:6px">${q.gradeAs ? "" : "評閱說明"}可以接受的用字：${esc(acc)}</div>` : ""}`);
  h += gsatFold(`tc-rub-${opt.i ?? "x"}`, "🏛️ 測驗中心評閱等級", `<ul style="margin:8px 0 0;padding-left:22px;font-size:13.5px">${TCTE_LV.slice().reverse().map(t => `<li>${esc(t)}</li>`).join("")}</ul><div class="muted" style="font-size:12.5px;margin-top:6px">得分＝級分 × 1.5（滿分 6 分）。兩位委員平均，所以會有 0.75、2.25、3.75、5.25 分。</div>`);
  return h;
}

/* 中譯英：分數、各部分扣分、錯誤清單、句首大寫與標點、改好的句子、大考中心參考答案 */
function gsatTransHTML(q, res, opt) {
  const ai = res.ai, sc = Number(ai.score) || 0, errs = aiErrList(ai), parts = ai.parts || [];
  let h = `<div class="ai-card glass gx">
  <div class="ai-score"><div class="ai-big" style="color:${scoreColor(sc / 4)}">${sc}<span style="white-space:nowrap">/ 4 分</span></div><div style="min-width:0"><div class="eyebrow">📊 AI 估分・學測中譯英</div>
    <b style="font-size:16px">大考中心原則：每個錯誤扣 0.5 分，各部分獨立、扣完為止；相同的錯誤只扣一次</b>
    <div class="row" style="gap:6px;margin-top:6px"><span class="tag">${wcount(res.text)} 字</span>${res.secs ? `<span class="tag">⏱️ 用時 ${fmtTime(res.secs)}</span>` : ""}</div></div></div>
  ${ai.diagnosis ? `<div class="ai-diag">🎯 <b>一句話診斷：</b>${esc(ai.diagnosis)}</div>` : ""}</div>`;
  h += `<div class="ai-sec"><h4>🧩 各部分得分</h4><div class="gx-reqs">${parts.map(p => { const st = GSAT_PART[p.status] || GSAT_PART.error;
    return `<div class="gx-req ${st[1]}"><span class="gx-ric">${st[0]}</span><div style="min-width:0"><b>${esc(p.zh)}</b> <span class="tag tnum">${num(p.got)} / ${num(p.points)}</span>${p.learner ? `<div class="ai-quote">「${esc(p.learner)}」</div>` : `<div class="ai-quote muted">（沒有譯出來）</div>`}${p.note ? `<div class="muted" style="font-size:13px">${esc(p.note)}</div>` : ""}</div></div>`; }).join("")}
    <div class="gx-req ${ai.capital || ai.punct ? "thin" : "ok"}"><span class="gx-ric">${ai.capital || ai.punct ? "⚠️" : "✅"}</span><div style="min-width:0"><b>句首大寫、標點</b> <span class="tag tnum">${ai.capital || ai.punct ? "−" + ((ai.capital ? 0.5 : 0) + (ai.punct ? 0.5 : 0)) : "不扣分"}</span>
      <div class="muted" style="font-size:13px">${[ai.capital ? "句首沒有大寫，扣 0.5 分。" : "", ai.punct ? "標點不妥，扣 0.5 分。" + (ai.punctNote ? esc(ai.punctNote) : "") : ""].filter(Boolean).join(" ") || "句首大寫、標點都正確。"}</div></div></div></div></div>`;
  h += `<div class="ai-sec"><h4>🔍 原文標註與錯誤</h4><div class="ptext ai-essay">${markEssay(res.text, errs)}</div>${gsatErrsHTML(errs)}</div>`;
  if (ai.corrected && sc < 4) h += gsatFold(`gs-fix-${opt.i ?? "x"}`, "✍️ 把你的譯文改到滿分（先自己改，再點開對照）", `<div class="ptext" style="font-size:16px;margin-top:8px">${esc(ai.corrected)}</div>`);
  const refs = typeof gsatRefs === "function" ? gsatRefs(q) : [];
  if (refs.length) h += gsatFold(`gs-ref-${opt.i ?? "x"}`, (q.refs ? "📄 滿分參考答案" : "📄 大考中心滿分參考答案"), `<ul style="margin:8px 0 0;padding-left:22px">${refs.map(r => `<li style="font-size:15.5px">${esc(r)}</li>`).join("")}</ul>`);
  if (opt.who !== undefined) h += gsatLogHTML(opt.who, opt.atts);
  return h;
}

/* 英文作文：20 分＋等級、四項、扣分、段落任務、診斷、原文標註、換字、改寫、範文、下一篇只練一件事 */
function gsatCompHTML(q, res, opt) {
  const ai = res.ai, sc = Number(ai.score) || 0, errs = aiErrList(ai), band = ai.band || "", D = ai.dims || {};
  const rub = typeof rubricOf === "function" ? rubricOf(q) : null;
  let h = `<div class="ai-card glass gx">
  <div class="ai-score"><div class="ai-big" style="color:${scoreColor(sc / 20)}">${sc}<span style="white-space:nowrap">/ 20 分</span></div><div style="min-width:0"><div class="eyebrow">📊 AI 估分・學測英文作文</div>
    <b style="font-size:17px">${esc(band)}${GSAT_BAND[band] ? `（${GSAT_BAND[band]}）` : ""}</b>
    <div class="row" style="gap:6px;margin-top:6px"><span class="tag ${num(ai.wordCount) < 120 ? "warn" : ""}">${num(ai.wordCount)} 字</span><span class="tag ${num(ai.paragraphs) < 2 ? "warn" : ""}">${num(ai.paragraphs)} 段</span>${res.secs ? `<span class="tag">⏱️ 用時 ${fmtTime(res.secs)}</span>` : ""}</div></div></div>
  <div class="gx-dims">${GSAT_DIMS.map(([k, n]) => { const d = D[k] || {}, v = Number(d.score) || 0;
    return `<div class="gx-dim" title="${esc(d.comment || "")}"><span>${n}・${esc(d.level || "")}</span><b style="color:${scoreColor(v / 5)}">${v}</b><i><em style="width:${v / 5 * 100}%;background:${scoreColor(v / 5)}"></em></i></div>`; }).join("")}</div>
  <div class="muted" style="font-size:12px;margin-top:-4px">大考中心：四項得分加總成整體分數（優 5-4、可 3、差 2-1、劣 0）${ai.raw !== sc && !(ai.zero || {}).isZero ? `，四項合計 ${num(ai.raw)} 分` : ""}。</div>
  ${(ai.zero || {}).isZero ? `<div class="gx-cap">⚠️ 0 分：${esc(ai.zero.reason || "")}</div>` : ""}
  ${(ai.deductions || []).map(d => `<div class="gx-cap">⚠️ ${esc(d.text)}</div>`).join("")}
  ${ai.wordNote ? `<div class="gx-cap" style="opacity:.85">ℹ️ ${esc(ai.wordNote)}</div>` : ""}${ai.paraNote ? `<div class="gx-cap" style="opacity:.85">ℹ️ ${esc(ai.paraNote)}</div>` : ""}
  <div class="ai-diag">🎯 <b>一句話診斷：</b>${esc(ai.diagnosis || "")}</div>
  ${sc < 19 && ai.nextLevel ? `<div class="gx-up">⬆️ <b>要到下一個等級：</b>${esc(ai.nextLevel)}</div>` : ""}</div>`;
  h += `<div class="ai-sec"><h4>📋 四項評分說明</h4>${GSAT_DIMS.map(([k, n]) => { const d = D[k] || {};
    return `<div style="margin:6px 0"><b>${n}：${esc(d.level || "")}（${Number(d.score) || 0} 分）</b><div class="muted" style="font-size:13.5px">${esc(d.comment || "")}</div></div>`; }).join("")}</div>`;
  h += `<div class="ai-sec"><h4>✅ 段落任務檢核</h4><div class="gx-reqs">${(ai.requirements || []).map(r => { const st = GEPT_REQ[r.status] || GEPT_REQ.partial;
    return `<div class="gx-req ${st[1]}"><span class="gx-ric">${st[0]}</span><div style="min-width:0"><b>${esc(r.item)}</b>${r.quote ? `<div class="ai-quote">「${esc(r.quote)}」</div>` : ""}<div class="muted" style="font-size:13px">${esc(r.note || "")}</div></div></div>`; }).join("")}</div></div>`;
  h += `<div class="ai-sec"><h4>🔍 原文標註與要改的地方</h4><div class="muted" style="font-size:12.5px">🔴 看不懂、一定要改　🟠 明顯錯誤　🟡 小地方</div>
  <div class="ptext ai-essay" style="white-space:pre-wrap">${markEssay(res.text, errs)}</div>${gsatErrsHTML(errs)}</div>`;
  if ((ai.upgrades || []).length) h += `<div class="ai-sec"><h4>💡 換個字更精準</h4><div class="gx-ups">${ai.upgrades.map(u => `<div class="gx-upw"><div><s>${esc(u.vague)}</s> → <b>${esc(u.better)}</b></div><div class="muted" style="font-size:12.5px">${esc(u.when || "")}</div><div style="font-size:13.5px">${esc(u.example || "")}</div></div>`).join("")}</div></div>`;
  if (ai.rewrite) h += gsatFold(`gs-rw-${opt.i ?? "x"}`, sc >= 15 ? "✍️ 你的作文已經是「優」以上，這是再潤飾過的寫法（參考用）" : "✍️ 你的作文改到「優」的版本（先自己改，再點開對照）", `<div class="ptext" style="font-size:16px;margin-top:8px;white-space:pre-wrap">${esc(ai.rewrite)}</div>`);
  if (q.model) h += gsatFold(`gs-model-${opt.i ?? "x"}`, "📄 參考範文", `<div class="ptext" style="font-size:16px;margin-top:8px">${String(q.model).split(/<br\s*\/?>/i).map(esc).join("<br>")}</div>${q.exp ? `<div class="muted" style="font-size:13.5px;margin-top:6px">💡 ${esc(q.exp)}</div>` : ""}`);
  if (rub) h += gsatFold(`gs-rub-${opt.i ?? "x"}`, "🏛️ 大考中心評分等級", `<ul style="margin:8px 0 0;padding-left:22px;font-size:13.5px">${rub.levels.map(([v, t]) => `<li>${esc(t)}</li>`).join("")}</ul><div class="muted" style="font-size:12.5px;margin-top:6px">字數明顯不足者，扣總分 1 分；未分段者，亦扣總分 1 分。（網站以不到 100 字為「明顯不足」）</div>`);
  const nf = ai.nextFocus || {};
  if (nf.how) h += `<div class="ai-next">📌 <b>下一篇只練一件事：${esc(GEPT_CODE[nf.code] || "")}</b><br>${esc(nf.how)}</div>`;
  if (opt.who !== undefined) h += gsatLogHTML(opt.who, opt.atts);
  return h;
}

/* 學測寫作錯誤日誌與分數趨勢（只算學測，中譯英和作文分開畫趨勢） */
function gsatLogHTML(who, atts) {
  const hist = [];
  const take = (att, date) => (att.qs || []).forEach((r, i) => { const a = (att.ans || {})[i], X = a && getQ(i, att); if (X && isGsatQ(X.q) && !X.q.tcte && a.resp && a.resp.ai) hist.push({ date, trans: X.q.part === "trans", ai: a.resp.ai }); });
  (atts || store.attempts.filter(x => (x.who || "未署名") === (who || "未署名"))).forEach(att => take(att, att.date || 0));
  if (!atts && S && S.who === who && !store.attempts.some(x => x.id === S.id)) take(S, Date.now());
  hist.sort((a, b) => a.date - b.date); if (!hist.length) return "";
  const cats = {}; hist.forEach((e, n) => aiErrList(e.ai).forEach(x => { const o = cats[x.code] || (cats[x.code] = { n: 0, items: new Set(), last: null, lastN: -1 }); o.n++; o.items.add(n); o.last = x; o.lastN = n; }));
  const N = hist.length, rows = Object.entries(cats).map(([c, o]) => ({ c, ...o, status: N - 1 - o.lastN >= 3 ? "🟢" : (o.items.size > 1 || o.n >= 2) ? "🔴" : "🟡" }))
    .sort((a, b) => ({ "🔴": 0, "🟡": 1, "🟢": 2 }[a.status] - { "🔴": 0, "🟡": 1, "🟢": 2 }[b.status]) || b.n - a.n).slice(0, 8);
  const trend = (list, mx, label) => { if (!list.length) return ""; const recent = list.slice(-10), W = 100 / recent.length;
    return `<div class="step-label" style="margin-top:6px">${label}（最近 ${recent.length} 次）</div><div class="trend">${recent.map((e, k) => { const v = Number(e.ai.score) || 0; return `<div class="tr-col" style="width:${W}%"><div class="tr-bar" style="height:${v / mx * 100}%;background:${scoreColor(v / mx)}"><span>${v}</span></div><div class="tr-x">${k + 1}</div></div>`; }).join("")}</div>`; };
  return `<details class="pfold ai-log" data-key="gs-log" ${N > 1 ? "open" : ""}><summary><span>📒 ${esc(who || "")} 的學測寫作錯誤日誌與分數趨勢（${N} 題）</span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary>
  <div class="muted" style="font-size:12.5px;margin-top:6px">🔴 重複出現　🟡 偶爾出現　🟢 連續 3 題沒再犯</div>
  ${rows.length ? `<table class="vtable ai-logt"><thead><tr><th>狀態</th><th>錯誤類型</th><th>次數</th><th>最近一次</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.status}</td><td>${esc(GEPT_CODE[r.c] || r.c)}</td><td class="tnum">${r.n}</td><td><s>${esc(r.last.original)}</s> → <b>${esc(r.last.corrected)}</b></td></tr>`).join("")}</tbody></table>` : ""}
  ${trend(hist.filter(e => !e.trans), 20, "英文作文分數（/20）")}${trend(hist.filter(e => e.trans), 4, "中譯英分數（/4）")}</details>`;
}
