/* ===== AI 批改：托福 Write an Email、Write for an Academic Discussion（後端 Apps Script → Vertex AI Gemini，評分標準見 apps-script/Ai.gs）
   作答時計時（隨機組卷只計時；正式模擬卷限時 7／10 分鐘、時間到自動送出）→ 交出後 AI 批改 → 顯示：
   Email：估分卡、一句診斷、任務檢核、原文標註＋錯誤清單、語域檢查、替換字、錯誤日誌與分數趨勢、5 分鐘限時重寫、C1／C2 範文
   AD：估分卡、一句診斷、任務檢核（教授問句／同學回應／新增貢獻）、論證鏈、原文標註＋錯誤清單、替換字、升級一句、錯誤日誌（和 Email 共用）、7 分鐘限時重寫、範文 ===== */
const EMAIL_LIMIT = 420, REWRITE_LIMIT = 300;
const AI_DIMS = [["task", "A 任務達成與內容發展"], ["register", "B 社交慣例與語域"], ["syntax", "C 句法多樣性與用字"], ["accuracy", "D 語言正確性"]];
const AI_LEVEL = { 5: "完全成功", 4: "大致成功", 3: "部分成功", 2: "大多不成功", 1: "不成功", 0: "無法計分" };
const AI_STATUS = { ok: ["✅", "完整"], thin: ["⚠️", "偏薄"], missing: ["❌", "缺漏"] };
const AI_SEV = { red: ["🔴", "影響理解，必改"], orange: ["🟠", "明顯錯誤，會扣分"], yellow: ["🟡", "小失誤或可以更好"] };
const isEmailQ = q => q && q.type === "essay" && !!q.mail;
const isDiscQ = q => q && q.type === "essay" && !!q.posts && /Academic Discussion/.test(q.label || "");
const isGeptQ = q => q && q.type === "essay" && !!(q.gept || q.gi);   // gi：英檢中級（中譯英、英文作文）
const isGsatQ = q => q && q.type === "essay" && !!(q.gsat || q.tcte);   // 高中學測：中譯英（4 分）、英文作文（20 分），依大考中心評分原則；統測中譯英（6 分），依測驗中心評閱等級（gsatai.js 畫回饋）
const gsMax = q => q.tcte ? 6 : q.part === "trans" ? 4 : 20;
const isIeltsQ = q => q && q.type === "essay" && !!q.ielts;   // 雅思 Academic Writing Task 1／2：官方 Band Descriptors，四項 0～9（ieltsai.js 畫回饋，2026-12-20）
const isAiQ = q => isEmailQ(q) || isDiscQ(q) || isGeptQ(q) || isGsatQ(q) || isIeltsQ(q);
const AI_CFG = {
  email: { kind: "email", name: "Email", tag: "E", limit: EMAIL_LIMIT, rw: REWRITE_LIMIT, dims: AI_DIMS, words: "100～130", what: "Email" },
  disc: { kind: "disc", name: "Academic Discussion", tag: "AD", limit: 600, rw: 420, words: "120～150", what: "回文",
    dims: [["respond", "A 回應與貢獻"], ["develop", "B 展開與連貫"], ["syntax", "C 句法與用字"], ["accuracy", "D 語言正確性"]] },
  gept: { kind: "gept-para", name: "段落寫作", tag: "G", limit: 0, rw: 0, words: "約 50", what: "短文", dims: [] },
  gtrans: { kind: "gept-i", sub: "trans", name: "中譯英", tag: "IT", limit: 0, rw: 0, words: "", what: "譯文", dims: [] },
  gcomp: { kind: "gept-i", sub: "comp", name: "英文作文", tag: "IC", limit: 0, rw: 0, words: "約 120", what: "作文", dims: [] },
  strans: { kind: "gsat", sub: "trans", name: "中譯英", tag: "ST", limit: 0, rw: 0, words: "", what: "譯文", dims: [] },
  scomp: { kind: "gsat", sub: "comp", name: "英文作文", tag: "SC", limit: 0, rw: 0, words: "至少 120", what: "作文", dims: [] },
  vtrans: { kind: "tcte", sub: "trans", name: "中譯英", tag: "VT", limit: 0, rw: 0, words: "", what: "譯文", dims: [] },
  iw1: { kind: "ielts", sub: "w1", name: "Writing Task 1", tag: "IW1", limit: 0, rw: 0, words: "至少 150", what: "作文", dims: [] },
  iw2: { kind: "ielts", sub: "w2", name: "Writing Task 2", tag: "IW2", limit: 0, rw: 0, words: "至少 250", what: "作文", dims: [] }
};
const aiWaitText = q => q && q.part === "trans" ? "10～30 秒" : "30～90 秒";   // 批改大約要等多久（按鈕旁、等待中、交卷視窗都用這一個）
const aiCfg = q => q && q.ielts ? AI_CFG[q.part === "t1" ? "iw1" : "iw2"] : q && q.tcte ? AI_CFG.vtrans : q && q.gsat ? AI_CFG[q.part === "trans" ? "strans" : "scomp"] : q && q.gi ? AI_CFG[q.part === "trans" ? "gtrans" : "gcomp"] : isGeptQ(q) ? AI_CFG.gept : isDiscQ(q) ? AI_CFG.disc : AI_CFG.email;
/* 英檢錯誤代碼 → 國中生看得懂的名稱 */
const GEPT_CODE = { G1: "動詞時間（時態）", G2: "主詞和動詞要搭配", G3: "be 動詞和一般動詞混用", G4: "單數、複數", G5: "冠詞與限定詞（a、the、many、much…）", G6: "介系詞", G7: "詞性用錯", G8: "句子不完整／逗號連接兩句",
  G9: "字的順序", G10: "比較級、最高級", G11: "助動詞與問句", G12: "連接詞句型", V1: "用字不恰當", V2: "中式英文", V3: "拼字", V4: "字的搭配", M1: "大小寫", M2: "標點", O1: "漏寫重點", O2: "順序混亂", O3: "缺少連接詞", O4: "離題、和圖不符", O5: "缺主題句或結論句", UP: "升級挑戰" };
const GEPT_DIMS = [["T", "任務"], ["O", "組織"], ["G", "文法"], ["V", "用字"], ["M", "格式"]];
const GEPT_REQ = { ok: ["✅", "ok"], partial: ["⚠️", "thin"], missing: ["❌", "missing"] };
const AI_PEER = { advance: ["↗️", "有推進"], restate: ["↔️", "只點名或重述"], none: ["⛔", "未回應"] };
const AI_LINKS = [["claim", "主張"], ["reason", "理由"], ["example", "例子"], ["tieback", "回扣"]];
/* Email 本文：去掉開頭稱呼、結尾敬語與署名，整封寫成一行也可以（以前沒換行會變成 0 字）；後端 Ai.gs 的 aiMailBody_ 同一套，要一起改 */
function mailBody(t) {
  let s = String(t || "").replace(/\r/g, "").trim();
  s = s.replace(/^(?:dear|hi|hello|hey|to whom)\b(?:(?:mrs?|ms|dr|prof)\.|[^,:.!?\n]){0,60}(?:[,:!]|\n|$)/i, "").replace(/^(?:Dear|Hi|Hello)(?:\s+(?!I\b)[A-Z][\w.'’-]*){1,3}\s/, "");
  const close = "(?:(?:best|kind|warm|warmest) (?:regards|wishes)|all the best|yours (?:sincerely|truly|faithfully)|sincerely(?: yours)?|respectfully|regards|best|many thanks|thanks|thank you|cheers)";
  s = s.replace(new RegExp("(^|[\\n.!?])\\s*" + close + "\\s*(?:[,.!\\n]\\s*(?:[\\w.'’-]+\\s*){0,4})?$", "i"), "$1").replace(new RegExp("(^|[\\n.!?])\\s*(?:(?:best |kind |warm )?regards|sincerely)\\s+(?:[A-Z][\\w.'’-]*\\s*){1,3}$"), "$1");
  return s.trim();
}
const bodyWords = t => wcount(mailBody(t));
/* 要顯示的錯誤：去掉「改正和原文一樣」「說明自己寫原句正確」的假錯誤（後端 aiPolish_ 會再核對一次，這裡讓舊紀錄和錯誤日誌也不出現；學測舊紀錄已經扣分的保留） */
function aiErrList(ai) {
  const n = s => String(s || "").replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\s+/g, " ").trim();
  return (Array.isArray((ai || {}).errors) ? ai.errors : []).filter(e => { if (!e || typeof e !== "object") return false; if (e.cost) return true;
    const o = n(e.original ?? e.wrong), c = n(e.corrected ?? e.right);
    return (o || c) && o !== c && !/(原句|原文|原本的?寫法|這個寫法|這樣寫)[^。；，]{0,8}(完全正確|正確無誤|沒有錯|是正確的|已經正確|無誤)/.test(String(e.why || e.rule || "")); });
}
const aiBand = s => s % 1 ? `介於「${AI_LEVEL[Math.ceil(s)]}」與「${AI_LEVEL[Math.floor(s)]}」之間` : AI_LEVEL[s] || "";

/* 學測中譯英：大考中心滿分參考答案收在 exp 最後一段（用「／」分隔） */
/* 統測中譯英：測驗中心參考答案、評閱說明可接受的用字收在 exp 最後幾行 */
function tcteRefs(q) { const m = /(?:公告答案|參考答案)：(.*)/.exec(q.exp || ""); return m ? [m[1].trim()] : (q.model ? [q.model] : []); }
function tcteAccept(q) { const m = /可以?接受的用字：(.*)/.exec(q.exp || ""); return m ? m[1].trim() : ""; }
function gsatRefs(q) { if (q.refs) return q.refs.slice(0, 8); const m = /大考中心滿分參考答案：([\s\S]*)$/.exec(q.exp || ""); return m ? m[1].split("／").map(x => x.trim()).filter(Boolean).slice(0, 8) : (q.model ? [q.model] : []); }
const paraCount = t => String(t || "").replace(/\r/g, "").split(/\n/).filter(s => (s.match(/[A-Za-z]+/g) || []).length >= 3).length;
/* ---------- 作答畫面 ---------- */
const wcText = (q, t) => q && q.ielts ? `${wcount(t)} 字（至少 ${q.part === "t1" ? 150 : 250} 字）` : q && q.tcte ? `${wcount(t)} 字` : q && q.gsat ? (q.part === "trans" ? `${wcount(t)} 字` : `${wcount(t)} 字・${paraCount(t)} 段（至少 120 字、分兩段）`) : q && q.gi ? (q.part === "trans" ? `${wcount(t)} 字` : `${wcount(t)} 字（約 120 字、8～12 句）`) : isGeptQ(q) ? `${wcount(t)} 字（約 50 字）` : isDiscQ(q) ? `${wcount(t)} 字（建議 120～150 字，至少 100 字）` : `${wcount(t)} 字・本文約 ${bodyWords(t)} 字（建議 100～130 字）`;
function emailHTML(X, i, a, st, m) {
  const q = X.q, K = aiCfg(q), res = a && a.resp, sub = !!a || (S.mock ? !!st.locked : !!st.submitted), txt = res ? res.text : (st.val || "");
  const secs = res ? (res.secs || 0) : (st.secs || 0), mock = S.mock, left = K.limit - secs;
  let h = `<div class="eyebrow">${K.name === "Email" ? "Write an Email" : "Academic Discussion"}${mock ? `・限時 ${K.limit / 60} 分鐘` : ""}</div><div class="stem" style="font-size:17px">${esc(q.prompt)}</div>`;
  if (q.gsat || q.tcte) h = `<div class="eyebrow">${q.tcte ? "統測英文" : "學測英文"}・${esc(q.label)}（${gsMax(q)} 分）</div><div class="stem" style="font-size:17px">${esc(q.prompt)}</div>${q.pairZh ? `<div class="muted" style="font-size:14px">兩句是同一個主題。第 ${3 - q.pairNo} 句：${esc(q.pairZh)}</div>` : ""}
    ${q.img ? `<img class="essay-img" src="${esc(q.img)}" alt="英文作文題目的圖片" data-err="rm">` : ""}`;
  else if (q.ielts) h = `<div class="eyebrow">IELTS Academic Writing・Task ${q.part === "t1" ? "1（約 20 分鐘，至少 150 字）" : "2（約 40 分鐘，至少 250 字）"}</div><div class="stem" style="font-size:17px;white-space:pre-line">${esc(q.prompt)}</div>
    ${q.img ? `<img class="essay-img" src="${esc(q.img)}" alt="Task 1 的圖表" data-err="rm">` : ""}`;
  else if (q.gi) h = `<div class="eyebrow">全民英檢中級・${esc(q.label)}</div><div class="stem" style="font-size:17px">${esc(q.prompt)}</div><div class="boxed" style="font-size:16.5px;line-height:1.8">${esc(q.scenario)}</div>`;
  else if (isGeptQ(q)) h = `<div class="eyebrow">段落寫作・看圖寫約 50 字</div><div class="stem" style="font-size:17px">${esc(q.prompt)}</div>
    ${q.img ? `<img class="essay-img" src="${esc(q.img)}" alt="看圖寫作的三格圖" data-err="rm">` : ""}
    ${q.scenes && !(S.mock && q.img) ? `<div class="scenes">${q.scenes.map((s, k) => `<div class="scene"><span class="sn">${k + 1}</span><span data-ctx>${wrapWords(s, m)}</span></div>`).join("")}</div>` : ""}
    ${q.keywords && !S.mock ? `<div class="row" style="gap:6px"><span class="step-label">可以用的字：</span>${q.keywords.map(k => `<span class="tag">${esc(k)}</span>`).join("")}</div>` : ""}`;
  else if (isDiscQ(q)) h += `<div class="posts">${q.posts.map(([who, t], k) => `<div class="post ${k ? "" : "prof"}"><div class="post-who">${esc(who)}</div><div data-ctx>${wrapWords(t, m)}</div></div>`).join("")}</div>`;
  else h += `<div class="boxed" style="font-size:16px" data-ctx>${wrapWords(q.scenario, m)}<ul style="margin:8px 0 0;padding-left:22px">${q.bullets.map(b => `<li data-ctx>${wrapWords(b, m)}</li>`).join("")}</ul></div>
  <div class="mailhead"><div><span>To</span>${esc(q.mail.to)}</div><div><span>Subject</span>${esc(q.mail.subject)}</div></div>`;
  if (!sub) h += `<div class="etimer ${!K.limit ? "" : mock && left < 60 ? "low" : !mock && secs > K.limit ? "over" : ""}" id="etime">${emailTimerText(secs, mock, K)}</div>`;
  h += `<textarea class="field essay" id="essayin" spellcheck="false" autocorrect="off" autocapitalize="sentences" placeholder="${q.ielts ? "Write your answer…" : isGsatQ(q) ? (q.part === "trans" ? "Write your translation…" : "Write your essay (two paragraphs)…") : q.gi ? (q.part === "trans" ? "Write your translation…" : "Write your essay…") : isGeptQ(q) ? "Write your paragraph…" : isDiscQ(q) ? "Write your post…" : "Dear …,"}" ${sub ? "readonly" : ""}>${esc(txt)}</textarea>
  <div class="muted tnum" id="wc" style="font-size:13.5px">${wcText(q, txt)}</div>`;
  if (!sub && typeof aiPausedNow === "function" && aiPausedNow()) h += `<div class="muted" style="font-size:13px;margin-top:4px">🛠️ AI 批改系統維護中：${mock ? "寫完直接做下一題，交卷時不會送 AI，你寫的內容會保留下來" : "按下送出後會保留你寫的內容，改用" + (q.part === "trans" ? "參考譯文" : "範文") + "自評"}。</div>`;
  if (mock && !a) { aiLeftText(); return h + `<div class="muted" id="prenote" style="font-size:13px">${essayNote(q, st)}</div>`; }   // 正式卷：沒有送出鍵、交卷後才看結果（2026-12-24 Allen，所有測驗一致）
  if (!sub) return h + `<div class="row"><button class="btn primary" data-act="ai-submit">${I.check}${typeof aiPausedNow === "function" && aiPausedNow() ? "寫好了，送出" : "寫好了，交給 AI 批改"}</button><span class="muted ai-left" style="font-size:13px">${aiLeftText(q)}</span></div>
    <div class="muted" style="font-size:12.5px">${q.ielts ? "AI 依 IELTS 官方 Band Descriptors 批改（四項各 0～9），約需 30～90 秒；這是 AI 估算，非官方成績；覺得分數不對，可以在解析按「申訴這題」" : q.tcte ? "AI 依測驗中心評閱等級批改（0～4 級分，每級 1.5 分，滿分 6 分）" : q.gsat ? (q.part === "trans" ? "AI 依大考中心評分原則批改（每題 4 分，每個錯誤扣 0.5 分）" : "AI 依大考中心評分原則批改（20 分）") : isGeptQ(q) ? "AI 依全民英檢官方 0～5 級分標準批改" : "AI 依 ETS 官方 0～5 分標準批改"}${q.ielts ? "" : `，約需 ${aiWaitText(q)}；覺得分數不對，可以在解析按「申訴這題」`}。練習時建議關掉自動校正。</div>`;
  if (st.aiBusy && !a && !AI_LIVE.has(S.id + ":" + i + ":first")) setTimeout(() => S && aiResume(S), 0);   // 重新整理或離開過：自動接著等，不顯示失敗、不露出範文
  if (st.aiBusy && !a) return h + aiBusyHTML(`AI 正在依${q.ielts ? " IELTS 官方評分標準" : q.tcte ? "測驗中心評閱等級" : q.gsat ? "大考中心評分原則" : isGeptQ(q) ? "全民英檢官方標準" : " ETS 標準"}批改你的${K.what}…`, st.aiT0, q);
  if (!a && st.aiErr === "ai paused" && S && S.blind) return h + `<div class="feedback"><span class="fb-ic">🛠️</span><div><b>AI 批改系統維護中</b><p>你寫的內容已經保留下來，<b>直接交卷就可以</b>，不用等。交卷後在解析看參考答案；維護結束後要評分，按「申訴這題」請老師批改。</p></div></div>`;
  if (!a && st.aiErr === "ai paused") return h + `<div class="feedback"><span class="fb-ic">🛠️</span><div><b>AI 批改系統維護中</b><p>${esc(aiErrText(st.aiErr, q))}</p></div></div>
    <div class="muted" style="font-size:13px">先看${q.part === "trans" ? "參考譯文" : "範文"}自評：</div>${modelsHTML(q)}${selfButtonsHTML(q, X.bank, "essay-rate")}`;
  if (!a) return h + `<div class="feedback no"><span class="fb-ic">${I.x}</span><div><b>AI 批改沒有完成</b><p>${esc(aiErrText(st.aiErr, q, st.aiErrT))}</p></div></div>
    <div class="row"><button class="btn primary" data-act="ai-retry">再試一次</button></div>
    ${S && S.blind ? `<div class="muted" style="font-size:13px">正式考不顯示參考答案。一直失敗的話可以直接交卷，交卷後在解析看參考答案、按「申訴這題」請老師批改。</div>` : `${AI_LIMITS[st.aiErr] ? "" : `<div class="muted" style="font-size:13px">你寫的內容有保留，再試一次不會重複扣額度。</div>`}
    <details class="pfold" data-key="ai-giveup-${i}"><summary><span>不等 AI 了，看${q.part === "trans" ? "參考譯文" : "範文"}自評</span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary><div style="display:flex;flex-direction:column;gap:12px;margin-top:8px">${modelsHTML(q)}${selfButtonsHTML(q, X.bank, "essay-rate")}</div></details>`}`;
  if (!res.ai) return h + modelsHTML(q);   // 舊紀錄或自評（沒有 AI 結果）
  const fallback = () => `<div class="feedback"><span class="fb-ic">${I.check}</span><div><b>AI 給分：${esc(String(res.ai.score ?? res.level ?? "—"))} / ${q.ielts ? 9 : isGsatQ(q) ? gsMax(q) : 5}</b><p>詳細回饋這次無法顯示（批改結果的格式有問題），分數已經記錄；覺得不對可以在解析按「申訴這題」。</p></div></div>${modelsHTML(q)}`;
  try {
    if (res.ai.exact) return h + exactHTML(q, res);
    if (isIeltsQ(q) && typeof ieltsWFeedbackHTML === "function") return h + ieltsWFeedbackHTML(q, res, { who: S.who, i });
    if (isGsatQ(q)) return h + gsatFeedbackHTML(q, res, { who: S.who, i });
    if (isGeptQ(q)) return h + geptFeedbackHTML(q, res, { who: S.who, i });
    return h + aiFeedbackHTML(q, res, { who: S.who, live: true, i }) + rewriteHTML(q, res, st, i) + modelsHTML(q);
  } catch (e) { console.error(e); if (typeof bugErrs !== "undefined") bugErrs.push({ t: Date.now(), m: ("ai feedback: " + e.message).slice(0, 200) }); return h + fallback(); }
}
function emailTimerText(secs, mock, K = AI_CFG.email) {
  if (!K.limit) return `本題用時 <b class="tnum">${fmtTime(secs)}</b>`;
  return mock ? `${I.flag}剩 <b class="tnum">${fmtTime(Math.max(0, K.limit - secs))}</b>・時間到會自動收卷`
    : `本題用時 <b class="tnum">${fmtTime(secs)}</b> / 建議 ${fmtTime(K.limit)}${secs > K.limit ? `・已超過 ${fmtTime(secs - K.limit)}` : ""}`;
}
function aiBusyHTML(msg, t0, q) { return `<div class="ai-busy glass"><span class="ai-spin"></span><div><b>${esc(msg)}</b><div class="muted" style="font-size:13px">大約 ${aiWaitText(q)}，可以先做其他題，批完會自動顯示。<span id="aiwait" data-t0="${t0 || ""}"></span></div></div></div>`; }
/* 等待時間：每秒更新；超過 2 分鐘提醒可以先做別題（最多等 4 分鐘，之後會出現「再試一次」） */
function aiWaitTick() {
  const el = document.getElementById("aiwait"); if (!el || !el.dataset.t0) return;
  const s = Math.round((Date.now() - Number(el.dataset.t0)) / 1000);
  el.textContent = `（已等 ${fmtTime(s)}${s > 120 ? "，這次比較慢，可以先做其他題" : ""}）`;
}
/* 額度用完：上限多少、什麼時候可以再送（後端 Ai.gs 的上限是固定時段，每 h 小時一格；t＝被擋下的時間） */
const AI_LIMITS = { "limit-1h": ["作文 AI 批改", 5, "篇", 1], "limit-5h": ["作文 AI 批改", 10, "篇", 5], "slimit-1h": ["單句、中譯英的 AI 批改", 40, "題", 1], "slimit-5h": ["單句、中譯英的 AI 批改", 120, "題", 5], "klimit-1h": ["口說 AI 批改", 60, "題", 1], "klimit-5h": ["口說 AI 批改", 150, "題", 5] };
const aiSlotEnd = (h, t) => (Math.floor((t || Date.now()) / (h * 3600000)) + 1) * h * 3600000;
const aiClock = t => { const d = new Date(t), n = new Date(); return (d.getDate() !== n.getDate() ? "明天 " : "") + d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0"); };
function aiLimitText(e, t) {
  const L = AI_LIMITS[e]; if (!L) return ""; const [what, n, unit, h] = L, end = aiSlotEnd(h, t);
  return `${what}${h === 1 ? "每小時" : `每 ${h} 小時`}最多 ${n} ${unit}，這段時間的額度用完了，${end > Date.now() ? `${aiClock(end)} 之後可以再送` : "現在可以再送了"}。`;
}
function aiErrText(e, q, t) { return AI_LIMITS[e] ? aiLimitText(e, t) + "你寫的內容會保留。" : aiErrMsg(e); }
function aiErrMsg(e) {
  return { interrupted: "批改中斷了，請按「再試一次」，不會重複扣額度。", pending: "AI 還在批改，請稍等再按「再試一次」，不會重複扣額度。", timeout: "AI 批改超過 4 分鐘沒有回應，請按「再試一次」。", busy: "現在批改的人太多，請過幾分鐘再試一次。", empty: "內容太短，AI 無法批改。", "wrong code": "個人代碼不對，請到「設定」確認代碼（代碼有分大小寫）。", locked: "代碼輸錯太多次，請 15 分鐘後再試（代碼有分大小寫）。", "no such name": "這個名字還沒登記，請先完成一次作答讓系統產生代碼。", offline: "沒有網路連線。", "ai paused": "AI 批改系統維護中，暫時無法使用。你寫的內容已經保留下來，先看參考答案自評；維護結束後覺得分數不對，可以在解析按「申訴這題」。" }[e] || "連線逾時或發生錯誤，請再試一次。";
}
/* 範文分段：換行（或舊資料的 <br>）變成段落 */
function paraHTML(t) { return String(t || "").split(/(?:<br\s*\/?>|\n)+/i).map(x => x.trim()).filter(Boolean).map(x => `<p>${esc(x)}</p>`).join(""); }
function modelsHTML(q) {
  if (q.part === "trans" && q.type === "essay") return transRefsHTML(q) + (q.gi && q.exp ? `<div class="muted" style="font-size:13.5px;margin-top:6px">💡 ${esc(q.exp)}</div>` : "");
  if (!q.models) return q.model ? `<div class="model"><div class="step-label">參考範文</div><div class="ptext" style="font-size:16px">${paraHTML(q.model)}</div>${q.gi && q.exp ? `<div class="muted" style="font-size:13.5px;margin-top:6px">💡 ${esc(q.exp)}</div>` : ""}</div>` : "";
  return `<div class="ai-sec"><h4>📝 範文（C1／C2）</h4><div class="muted" style="font-size:13px">C1 約等於寫作 band 5～5.5、C2 約等於 band 6。比較兩篇的句型和用字差在哪裡。</div>
  ${Object.entries(q.models).map(([lv, t]) => `<details class="pfold model-fold" data-key="m-${lv}"><summary><span><b>${lv} 等級範文</b><span class="muted" style="font-size:13px">・本文約 ${bodyWords(t)} 字</span></span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary><div class="ptext mail-model">${esc(t)}</div></details>`).join("")}
  ${q.exp ? `<div class="muted" style="font-size:13.5px">💡 ${esc(q.exp)}</div>` : ""}</div>`;
}

/* ---------- 批改結果 ---------- */
function aiFeedbackHTML(q, res, opt = {}) {
  const ai = res.ai, K = aiCfg(q), D = isDiscQ(q), secs = res.secs || 0, wc = D ? wcount(res.text) : bodyWords(res.text);
  const dimRow = ([k, n]) => { const d = (ai.dims || {})[k] || {}; const v = Number(d.score) || 0;
    return `<div class="ai-dim"><div class="ai-dim-h"><span>${n}</span><b class="tnum" style="color:${scoreColor(v / 5)}">${v}</b></div><div class="sk-bar"><i style="width:${v / 5 * 100}%;background:${scoreColor(v / 5)}"></i></div><div class="muted" style="font-size:13px">${esc(d.comment || "")}</div></div>`; };
  let h = `<div class="ai-card glass">
  <div class="ai-score"><div class="ai-big" style="color:${scoreColor(num(ai.score) / 5)}">${num(ai.score)}<span>/ 5</span></div><div><div class="eyebrow">📊 AI 估分・ETS ${D ? "Academic Discussion" : "Write an Email"}</div><b style="font-size:18px">${esc(aiBand(ai.score))}</b>
    <div class="row" style="gap:6px;margin-top:6px"><span class="tag">${D ? "" : "本文 "}${wc} 字${wc < (D ? 100 : 80) ? "・偏少" : wc > (D ? 180 : 150) ? "・偏多" : ""}</span><span class="tag ${secs > K.limit ? "warn" : ""}">${secs > K.limit ? "⏱️ " : ""}用時 ${fmtTime(secs)}${secs > K.limit ? `（超過 ${fmtTime(secs - K.limit)}）` : ""}</span></div></div></div>
  <div class="ai-dims">${K.dims.map(dimRow).join("")}</div>
  ${ai.caps && ai.caps.length ? `<div class="ai-caps"><b>觸發封頂規則</b>${ai.caps.map(c => `<div>• ${esc(c)}</div>`).join("")}</div>` : ""}
  <div class="ai-diag">🎯 <b>一句診斷：</b>${esc(ai.diagnosis || "")}</div>
  ${(ai.strengths || []).length ? `<div class="ai-good">${ai.strengths.map(s => `<div>🟢 ${esc(s)}</div>`).join("")}</div>` : ""}</div>`;
  if (D) {
    h += `<div class="ai-sec"><h4>✅ 任務檢核</h4><div class="step-label">（a）教授的問題</div><div class="ai-points">${(ai.questionParts || []).map(p => { const st = AI_STATUS[p.status] || AI_STATUS.thin;
      return `<div class="ai-point ${clsOk(p.status)}"><div class="ai-pt-h"><span>${st[0]} ${st[1]}</span><b>${esc(p.part)}</b></div>${p.quote ? `<div class="ai-quote">「${esc(p.quote)}」</div>` : `<div class="ai-quote muted">（沒有回答這一部分）</div>`}<div class="muted" style="font-size:13.5px">${esc(p.note)}</div></div>`; }).join("")}</div>
    <div class="step-label">（b）同學觀點回應</div><div class="ai-points">${(ai.peers || []).map(p => { const st = AI_PEER[p.status] || AI_PEER.none;
      return `<div class="ai-point ${p.status === "advance" ? "ok" : p.status === "restate" ? "thin" : "missing"}"><div class="ai-pt-h"><span>${st[0]} ${st[1]}</span><b>${esc(p.name)}：${esc(p.stance)}</b></div>${p.quote ? `<div class="ai-quote">「${esc(p.quote)}」</div>` : `<div class="ai-quote muted">（未提及）</div>`}<div class="muted" style="font-size:13.5px">${esc(p.note)}</div></div>`; }).join("")}</div>
    <div class="step-label">（c）我的新增貢獻 🧩</div>${(c => `<div class="ai-point ${c.quote && c.isNew ? "ok" : "thin"}"><div class="ai-pt-h"><span>${c.quote && c.isNew ? "🟢 兩位同學都沒提" : c.quote ? "🟡 同學已經說過" : "⚠️ 沒有新增點"}</span></div>${c.quote ? `<div class="ai-quote">「${esc(c.quote)}」</div>` : ""}<div class="muted" style="font-size:13.5px">${esc(c.note || "")}</div></div>`)(ai.contribution || {})}</div>`;
    const ch = aiChain(ai.chain);
    h += `<div class="ai-sec"><h4>🧱 論證鏈</h4><div class="ai-chain">${AI_LINKS.map(([k, n], x) => `${x ? `<span class="ai-arrow">→</span>` : ""}<div class="ai-link ${ch.broken === k ? "broken" : ch[k] ? "" : "empty"}"><span>${n}${ch.broken === k ? "・⛓️ 斷在這裡" : ""}</span><b>${esc(ch[k] || "（沒有）")}</b></div>`).join("")}</div>
    ${ch.note ? `<div class="muted" style="font-size:13.5px">${esc(ch.note)}</div>` : ""}</div>`;
  } else {
  h += `<div class="ai-sec"><h4>✅ 任務檢核</h4><div class="ai-points">${(ai.points || []).map((p, k) => { const s = AI_STATUS[p.status] || AI_STATUS.thin;
    return `<div class="ai-point ${clsOk(p.status)}"><div class="ai-pt-h"><span>${s[0]} ${s[1]}</span><b>要點 ${k + 1}：${esc(p.point)}</b></div>${p.quote ? `<div class="ai-quote">「${esc(p.quote)}」</div>` : `<div class="ai-quote muted">（沒有回應這一點）</div>`}<div class="muted" style="font-size:13.5px">${esc(p.note)}</div></div>`; }).join("")}</div></div>`;
  }
  const errs = aiErrList(ai);
  h += `<div class="ai-sec"><h4>🔍 原文標註與錯誤清單</h4><div class="muted" style="font-size:12.5px">${Object.values(AI_SEV).map(([e, t]) => `${e} ${t}`).join("　")}</div>
  <div class="ptext ai-essay">${markEssay(res.text, errs)}</div>
  ${errs.length ? `<ol class="ai-errs">${errs.map((e, k) => `<li id="aie-${opt.i ?? "x"}-${k}"><span class="ai-sev"><b class="tnum">${k + 1}</b>${(AI_SEV[e.severity] || AI_SEV.yellow)[0]}</span><div><div>${typeof tsaDiff === "function" ? tsaDiff(e.original, e.corrected) : `<s>${esc(e.original)}</s> → <b>${esc(e.corrected)}</b>`}</div><div class="muted" style="font-size:13px">${esc(e.category || "")}｜${esc(e.rule)}</div></div></li>`).join("")}</ol>` : `<div class="muted">沒有找到明顯錯誤，做得好！</div>`}</div>`;
  const rc = ai.registerCheck || {};
  if (!D) h += `<div class="ai-sec"><h4>🗣️ 語域檢查</h4><dl class="kv ai-kv"><dt>稱謂</dt><dd>${esc(rc.greeting || "")}</dd><dt>結尾署名</dt><dd>${esc(rc.closing || "")}</dd><dt>請求句</dt><dd>${esc(rc.requests || "")}</dd><dt>語氣跳動</dt><dd>${esc(rc.toneShifts || "")}</dd></dl></div>`;
  if ((ai.upgrades || []).length) h += `<div class="ai-sec"><h4>🔄 替換字</h4><div class="ai-ups">${ai.upgrades.map(u => `<div class="ai-up"><div><s>${esc(u.vague)}</s> → <b>${esc(u.better)}</b></div><div class="muted" style="font-size:13.5px">${esc(u.example)}</div></div>`).join("")}</div></div>`;
  const us = ai.upgradeSentence;
  if (D && us && us.original) h += `<div class="ai-sec"><h4>✍️ 升級一句</h4><div class="ai-up"><div><s>${esc(us.original)}</s></div><div>→ <b>${esc(us.improved)}</b></div><div class="muted" style="font-size:13.5px">${esc(us.why || "")}</div></div></div>`;
  h += nextFocusHTML(ai.nextFocus, "", num(ai.score) >= 5);
  if (opt.who !== undefined && !opt.noLog) h += emailLogHTML(opt.who, opt.atts, K);
  return h;
}
/* 「下一篇只練一件事」：滿分的作文不掛錯誤類型的名稱（以前會寫「漏了主要特徵」、內文卻說沒有要改的），改成可以再挑戰什麼；只說「不用改」就不顯示（2026-12-25） */
const noAdvice = t => { const s = String(t || "").trim(); return !s || /^(none|null|n\/?a|無|沒有)[。.]?$/i.test(s) || s.length < 40 && /(沒有|無|不)(什麼)?(需要?|用|必|須)?(要|再)?(特別)?(改|修正|修改|加強)的?(地方)?/.test(s) && !/(練習|試著|可以|挑戰|加入|使用)/.test(s); };
function nextFocusHTML(how, code, full) {
  if (noAdvice(how)) return "";
  return `<div class="ai-next">📌 <b>${full ? "已經滿分，下一篇可以挑戰：" : `下一篇只練一件事：${esc(GEPT_CODE[code] || "")}`}</b>${code ? "<br>" : ""}${esc(how)}</div>`;
}
/* 原文標註：把 AI 指出的錯誤片段在原文裡標色（找不到的片段只列在清單） */
function markEssay(text, errs) {
  const spans = [], src = String(text), rx = t => new RegExp(t.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"), "gi");
  const wb = t => { const r = rx(t).source; return new RegExp((/^\w/.test(t) ? "(?<!\\w)" : "") + r + (/\w$/.test(t) ? "(?!\\w)" : ""), "gi"); };   // 整個字才算（was 不會標到 wasn 裡面）
  const all = (t, s0, base) => { const out = []; let m; const re = (() => { try { return wb(t); } catch (e) { return rx(t); } })(); while ((m = re.exec(s0)) && out.length < 50) { out.push([base + m.index, base + m.index + m[0].length]); if (!m[0]) re.lastIndex++; } return out; };
  errs.forEach((e, k) => {
    const o = String(e.original || "").trim(); if (!o) return;
    const free = r => !spans.some(s => r[0] < s.end && r[1] > s.start), exact = L => L.find(r => src.slice(r[0], r[1]) === o) || L[0];
    let hits = [];
    if (e.context) { const c = rx(String(e.context)).exec(src); if (c) hits = all(o, c[0], c.index).filter(free); }   // 有前後文：標在 AI 指的那一個
    if (!hits.length) { const L = all(o, src, 0); if (!L.length) { const m = rx(o).exec(src); if (m) L.push([m.index, m.index + m[0].length]); }
      const ex = L.filter(r => src.slice(r[0], r[1]) === o), use = (ex.length ? ex : L).filter(free);
      if (!e.context && use.length > 1 && o.split(/\s+/).length <= 2) return;   // 舊紀錄沒有前後文，同一個字又出現好幾次：不知道是哪一個，只列在清單，不亂標在對的字上
      hits = use; }
    const at = exact(hits); if (at) spans.push({ start: at[0], end: at[1], k, sev: e.severity });
  });
  spans.sort((a, b) => a.start - b.start);
  let out = "", p = 0;
  spans.forEach(s => { out += esc(src.slice(p, s.start)) + `<mark class="m-${clsOk(s.sev)}" title="${esc(errs[s.k].corrected)}">${esc(src.slice(s.start, s.end))}<sup>${s.k + 1}</sup></mark>`; p = s.end; });
  return out + esc(src.slice(p));
}

/* ---------- 限時重寫（Email 5 分鐘、AD 7 分鐘） ---------- */
function rewriteHTML(q, res, st, i) {
  const rws = res.rewrites || [], rw = st.rw, K = aiCfg(q), M = K.rw / 60;
  let h = `<div class="ai-sec"><h4>✍️ 限時重寫（${M} 分鐘）</h4>`;
  if (rws.length) h += rws.map((r, k) => { const prev = k ? rws[k - 1].ai.score : res.ai.score, d = r.ai.score - prev;
    return `<details class="pfold rw-fold" data-key="rw-${k}"><summary><span>第 ${k + 1} 次重寫：<b style="color:${scoreColor(num(r.ai.score) / 5)}">${num(r.ai.score)} / 5</b> <span class="tag ${d > 0 ? "up" : d < 0 ? "down" : ""}">${d > 0 ? "📈 +" + d : d < 0 ? "📉 " + d : "➖ 持平"}</span><span class="muted" style="font-size:13px">・用時 ${fmtTime(r.secs || 0)}</span></span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary>
    ${aiFeedbackHTML(q, r, { noLog: true, i: i + "r" + k })}</details>`; }).join("");
  if (rw && rw.busy) return h + aiBusyHTML("AI 正在批改你的重寫…") + `</div>`;
  if (rw && !rw.done) return h + `<div class="muted" style="font-size:13.5px">參考上面的回饋，同一題在 ${M} 分鐘內重寫一次，時間到會自動送出。</div>
    <div class="etimer ${K.rw - (rw.secs || 0) < 60 ? "low" : ""}" id="rwtime">${I.flag}剩 <b class="tnum">${fmtTime(Math.max(0, K.rw - (rw.secs || 0)))}</b></div>
    <textarea class="field essay" id="rwin" spellcheck="false" autocorrect="off" placeholder="重寫你的${K.what}…">${esc(rw.val || "")}</textarea>
    ${rw.err ? `<div class="muted" style="color:var(--bad)">${esc(aiErrText(rw.err, q, rw.errT))}</div>` : ""}
    <div class="row"><button class="btn primary" data-act="rw-submit">送出重寫</button></div></div>`;
  return h + `<div class="row"><button class="btn" data-act="rw-start">${I.redo}${rws.length ? "再重寫一次" : `開始 ${M} 分鐘重寫`}</button></div></div>`;
}

/* 分數趨勢長條圖（所有寫作共用；2026-12-27 F3）：長條只在中間那塊畫、從 0 開始照比例，數字固定在長條上方。
   以前長條和下面的編號擠在同一個高度裡，八成以上的分數都被壓成一樣高，最高的數字還會蓋到標題。list＝[{ v, c 顏色 }] */
function trendHTML(list, max) {
  return `<div class="trend tr2">${list.map((e, k) => `<div class="tr-col" style="width:${100 / list.length}%"><div class="tr-plot"><div class="tr-bar" style="height:${Math.max(0, Math.min(100, e.v / max * 100))}%;background:${e.c}"><span>${e.v}</span></div></div><div class="tr-x">${k + 1}</div></div>`).join("")}</div>`;
}
/* 日期 → 同一份裡最後寫的時間 → 題號：同一份考卷有好幾題寫作時照完成的先後排 */
const logSort = (a, b) => a.date - b.date || a.t - b.t || a.i - b.i;
/* ---------- 錯誤日誌（Email＋AD 共用）與分數趨勢（只看同一題型），同一個名字 ---------- */
function emailHistory(who, atts) {
  const list = [];
  const take = (att, date) => (att.qs || []).forEach((r, i) => { const a = (att.ans || {})[i], X = a && getQ(i, att); if (X && (isEmailQ(X.q) || isDiscQ(X.q)) && a.resp && a.resp.ai) list.push({ date, t: num(a.t), i, ai: a.resp.ai, rewrites: a.resp.rewrites || [], kind: aiCfg(X.q).kind }); });
  (atts || store.attempts.filter(x => (x.who || "未署名") === (who || "未署名"))).forEach(att => take(att, att.date || 0));
  if (!atts && S && S.who === who && !store.attempts.some(x => x.id === S.id)) take(S, Date.now());
  return list.sort(logSort);
}
function emailLogHTML(who, atts, K = AI_CFG.email, more) {   // more：Email、討論兩張趨勢圖都要時，第二張不再重複共用的錯誤表
  const hist = emailHistory(who, atts); if (!hist.length) return "";
  const nth = { email: 0, disc: 0 }; hist.forEach(e => e.no = AI_CFG[e.kind].tag + (++nth[e.kind]));
  const cats = {};
  hist.forEach((e, n) => aiErrList(e.ai).forEach(x => { const c = x.category || "其他", o = cats[c] || (cats[c] = { n: 0, essays: new Set(), last: null, lastN: -1 }); o.n++; o.essays.add(n); o.last = x; o.lastN = n; o.lastNo = e.no; }));
  const N = hist.length, rows = Object.entries(cats).map(([c, o]) => ({ c, ...o, status: N - 1 - o.lastN >= 3 ? "🟢" : (o.essays.size > 1 || o.n >= 2) ? "🔴" : "🟡" })).sort((a, b) => ({ "🔴": 0, "🟡": 1, "🟢": 2 }[a.status] - { "🔴": 0, "🟡": 1, "🟢": 2 }[b.status]) || b.n - a.n);
  const mine = hist.filter(e => e.kind === K.kind), recent = mine.slice(-10);
  const dimAvg = recent.length ? K.dims.map(([k, n]) => { const last = recent.slice(-3), v = last.reduce((s, e) => s + (Number((e.ai.dims || {})[k] && e.ai.dims[k].score) || 0), 0) / last.length; return [n, Math.round(v * 10) / 10]; }) : [];
  return `<div class="ai-sec ai-log">${more ? "" : `<h4>📒 ${esc(who || "")} 的寫作錯誤日誌（Email＋AD 共用）與 ${K.name} 分數趨勢</h4>
  <div class="muted" style="font-size:12.5px">累積 ${N} 篇（Email ${nth.email}、AD ${nth.disc}）。🔴 重複出現　🟡 偶爾出現　🟢 連續 3 篇沒再犯</div>`}
  ${rows.length && !more ? `<table class="vtable ai-logt"><thead><tr><th>狀態</th><th>錯誤類型</th><th>次數</th><th>最近一次</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.status}</td><td>${esc(r.c)}</td><td class="tnum">${r.n}</td><td><span class="tag">${esc(r.lastNo)}</span> <s>${esc(r.last.original)}</s> → <b>${esc(r.last.corrected)}</b></td></tr>`).join("")}</tbody></table>` : ""}
  ${recent.length ? `<div class="step-label" style="margin-top:6px">${K.name} 最近 ${recent.length} 篇任務分</div>${trendHTML(recent.map(e => ({ v: num(e.ai.score), c: scoreColor(num(e.ai.score) / 5) })), 5)}` : ""}
  <div class="ai-dimavg">${dimAvg.map(([n, v]) => `<span class="tag">${esc(n.split(" ")[0])} ${esc(n.split(" ")[1])} ${v}</span>`).join("")}<span class="muted" style="font-size:12px">${recent.length > 1 ? `（最近 ${Math.min(3, recent.length)} 篇平均）` : "（這一篇的分數）"}</span></div></div>`;
}

/* ---------- 計時、送出、重寫 ---------- */
function emailTick() {
  if (!S || view !== "quiz") return;
  aiResume(S); aiWaitTick(); if (waitOpen()) return;   // 交卷等批改：不算作答時間
  const i = S.idx, X = getQ(i); if (!X || !isAiQ(X.q)) return;
  const K = aiCfg(X.q);
  const w = work(i);
  if (!S.ans[i] && !(S.mock ? w.locked : w.submitted)) {
    w.secs = (w.secs || 0) + 1;
    const el = $("#etime"); if (el) { el.innerHTML = emailTimerText(w.secs, S.mock, K); el.classList.toggle("low", !!K.limit && S.mock && K.limit - w.secs < 60); el.classList.toggle("over", !!K.limit && !S.mock && w.secs > K.limit); }
    if (S.mock && K.limit && w.secs >= K.limit) {
      const inp = $("#essayin"); if (inp) w.val = inp.value;
      w.locked = true; toast(`${K.limit / 60} 分鐘到，這題已收卷`); save(true); essayPre(S, i, true); rerenderKeep();
    } else if (S.mock && w.tEdit && Date.now() - w.tEdit > 25000 && wcount(w.val) >= essayGoal(X.q)) essayPre(S, i);   // 寫完停下來一陣子：先在背景送批改
  } else if (w.rw && !w.rw.done && !w.rw.busy) {
    w.rw.secs = (w.rw.secs || 0) + 1; const inp = $("#rwin"); if (inp) w.rw.val = inp.value;
    const el = $("#rwtime"); if (el) { el.innerHTML = `${I.flag}剩 <b class="tnum">${fmtTime(Math.max(0, K.rw - w.rw.secs))}</b>`; el.classList.toggle("low", K.rw - w.rw.secs < 60); }
    if (w.rw.secs >= K.rw) { toast(`${K.rw / 60} 分鐘到，自動送出重寫`); rewriteSubmit(true); }
  }
}
function emailSubmit(auto) {
  const i = S.idx, w = work(i), inp = $("#essayin"); if (inp) w.val = inp.value;
  if (!auto && wcount(w.val) < 5) { toast("先寫幾句再交出"); return; }
  w.submitted = true; save(true); AI_LEFT.t = 0; aiRun(S, i, "first");
}
function rewriteSubmit(auto) {
  const w = work(S.idx), inp = $("#rwin"); if (inp) w.rw.val = inp.value;
  if (!auto && wcount(w.rw.val) < 5) { toast("先寫幾句再送出"); return; }
  aiRun(S, S.idx, "rw");
}
/* AI 回傳的欄位格式偶爾不一樣（該是陣列的給成物件或字串）：先整理成畫面要的型別 */
const AI_ARR = ["errors", "caps", "fixes", "strengths", "upgrades", "swaps", "checklist", "drill", "parts", "pronWords", "scenes", "points", "tips"];
/* 論證鏈是物件 {claim, reason, example, tieback, broken, note}。2026-12-25 前存的紀錄被轉成陣列（畫面就一直顯示「沒有」），照欄位順序還原 */
function aiChain(c) {
  if (!Array.isArray(c)) return c && typeof c === "object" ? c : {};
  const o = {}, B = ["none", "claim", "reason", "example", "tieback"], k = c.findIndex(x => B.includes(x));
  if (c.length === 6 && k >= 0) { const rest = c.filter((_, j) => j !== k), order = k === 0 ? ["claim", "example", "note", "reason", "tieback"] : ["claim", "reason", "example", "tieback", "note"]; o.broken = c[k]; order.forEach((n, j) => { o[n] = String(rest[j] || ""); }); }
  return o;
}
function aiNorm(ai) {
  ai = ai && typeof ai === "object" && !Array.isArray(ai) ? ai : {};
  AI_ARR.forEach(k => { if (k in ai && !Array.isArray(ai[k])) ai[k] = ai[k] == null || ai[k] === "" ? [] : typeof ai[k] === "object" ? Object.values(ai[k]) : [ai[k]]; });
  if (ai.dims != null && (typeof ai.dims !== "object" || Array.isArray(ai.dims))) ai.dims = {};
  return ai;
}
/* 中譯英的解析（q.exp）最後幾行是參考答案和可接受用字，批改也從那裡取（上面三支），資料不動；
   顯示時拆成「解析」和「參考譯文」兩塊，每一句參考答案只列一次（2026-12-23 學測區測試報告） */
function transParts(q) {
  const out = { exp: String((q && q.exp) || ""), label: "參考譯文", refs: q && q.model ? [q.model] : [], acc: "" };
  if (!q || q.type !== "essay" || q.part !== "trans") return out;
  const keep = [];
  out.exp.split("\n").forEach(l => {
    const r = /^(.{0,60}(?:參考答案|公告答案))：(.+)$/.exec(l), c = /^.{0,60}接受的用字：(.+)$/.exec(l);
    if (c) out.acc = c[1].trim();
    else if (r) { out.label = r[1]; out.refs = r[2].split("／").map(x => x.trim()).filter(Boolean); }
    else keep.push(l);
  });
  out.exp = keep.join("\n"); return out;
}
function transRefsHTML(q, skip) {
  const p = transParts(q), refs = p.refs.filter(r => !skip || exactNorm(r) !== exactNorm(skip)), one = !skip && refs.length === 1;
  if (!refs.length && !p.acc) return "";
  return `<div class="model"><div class="step-label">${skip && refs.length ? "其他也可以拿滿分的寫法" : esc(p.label)}</div>${one ? `<div class="ptext" style="font-size:16px">${esc(refs[0])}</div>` : refs.length ? `<ul style="margin:4px 0 0;padding-left:22px">${refs.map(r => `<li style="font-size:15.5px">${esc(r)}</li>`).join("")}</ul>` : ""}
    ${p.acc ? `<div class="muted" style="font-size:13.5px;margin-top:6px">可以接受的用字：${esc(p.acc)}</div>` : ""}</div>`;
}
/* 中譯英先對參考答案（2026-12-17 Allen）：和任何一個參考答案完全一樣就直接滿分、不送 AI（統測、學測、英檢中級中譯英）。
   只忽略多餘空白、標點前的空白、彎直引號；字、大小寫、句尾標點都要一樣（學測、統測會扣句首大寫和標點）。 */
function exactRefs(q) {
  if (!q || q.type !== "essay" || q.part !== "trans" && !q.tcte) return [];
  const r = q.tcte ? tcteRefs(q).flatMap(x => x.split("／")) : q.gsat ? gsatRefs(q) : q.gi && q.model ? [q.model] : [];
  return r.map(x => String(x).trim()).filter(x => x && !/^[①②]/.test(x))
    .flatMap(x => /\([^)]*\)/.test(x) ? [x.replace(/\s*\(([^)]*)\)/g, ""), x.replace(/\(([^)]*)\)/g, "$1")] : [x]);   // 「say (that) this」＝寫不寫 that 都對
}
const exactNorm = s => String(s || "").replace(/[\u2018\u2019\u02BC]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/\s+/g, " ").replace(/ ([,.?!;:])/g, "$1").trim();
function exactHit(q, text) { const t = exactNorm(text); return t ? exactRefs(q).find(r => exactNorm(r) === t) || null : null; }
function exactAi(q, ref) {
  const mx = q.tcte ? 6 : q.gsat ? 4 : 5;
  return { score: mx, level: q.tcte ? 4 : q.gi ? 5 : undefined, exact: true, ref, errors: [], parts: [] };
}
function exactHTML(q, res) {
  const mx = q.tcte ? 6 : q.gsat ? 4 : 5, unit = q.gi ? "級分" : "分", src = q.tcte ? (q.gradeAs ? "參考答案" : "測驗中心公告答案") : q.gsat ? (q.refs ? "滿分參考答案" : "大考中心滿分參考答案") : "參考譯文";
  return `<div class="ai-card glass gx"><div class="ai-score"><div class="ai-big" style="color:${scoreColor(1)}">${mx}<span style="white-space:nowrap">/ ${mx} ${unit}</span></div><div style="min-width:0">
    <div class="eyebrow">和參考答案一致</div><b style="font-size:17px">你的譯文和${src}完全一樣，直接給滿分</b>
    <div class="muted" style="font-size:13px;margin-top:4px">一字不差（含大小寫和標點），所以不用送 AI 批改。</div></div></div>
    <div class="ptext" style="font-size:16px">${esc(res.text)}</div></div>${transRefsHTML(q, res.text)}`;
}
/* 這一次開網頁送出、還在等結果的批改（不存進暫存）。重新整理或換裝置後，暫存裡的 aiBusy 其實已經沒有請求在跑 */
const AI_LIVE = new Set();
/* 重新整理、關掉網頁再打開：暫存裡還在「批改中」的作文、重寫、單句、口說自動接著批改（2026-12-25）。
   後端記得同一份內容，批好了直接回結果、還在批就等同一個結果，所以不會多扣額度；批完前一直顯示批改中，不露出範文。 */
function aiResume(sess) {
  if (!sess || aiLeaving() || !sess.work) return;
  Object.keys(sess.work).forEach(k => {
    const i = +k, w = sess.work[k]; if (!w || typeof w !== "object") return; const live = m => AI_LIVE.has(sess.id + ":" + i + ":" + m);
    if (w.aiBusy && !live("first")) { if (sess.ans[i]) w.aiBusy = false; else aiRun(sess, i, "first"); }
    if (w.pre && w.pre.busy && !live("pre" + w.pre.n)) { if (!sess.ans[i] && w.pre.text === w.val) aiRun(sess, i, "pre"); else { w.pre.busy = false; w.pre.err = "interrupted"; } }   // 內容改過了：交卷時再批
    if (w.rw && w.rw.busy && !live("rw")) { if (sess.ans[i]) aiRun(sess, i, "rw"); else w.rw.busy = false; }
    if (w.sentBusy && !live("sent")) { if (sess.ans[i] && !sess.ans[i].aiSent) sentAiRun(sess, i); else w.sentBusy = false; }
    if (w.gsaBusy && typeof gsaResume === "function") gsaResume(sess, i);
  });
}
async function aiRun(sess, i, mode) {
  const X = getQ(i, sess), q = X.q, w = sess.work[i] || (sess.work[i] = {}), rw = mode === "rw";
  const pre = mode === "pre" ? w.pre = { text: w.val, n: ((w.pre || {}).n || 0) + 1, busy: true, err: "", ans: null } : null;   // 正式卷：結果先收在 w.pre，交卷時才放進答案
  const text = rw ? w.rw.val : w.val, secs = rw ? w.rw.secs : w.secs;
  const here = () => S === sess && view === "quiz";
  const refresh = () => { save(true); stateSync(sess); if (!here()) return; if (pre) essayNoteSync(); else if (sess.idx === i) rerenderKeep(); else quizMetaSync(); };   // 學生已經在寫別題：不重畫，免得打字到一半游標不見、畫面跳回最上面（2026-12-25）
  const key = sess.id + ":" + i + ":" + mode + (pre ? pre.n : ""); if (AI_LIVE.has(key)) return; AI_LIVE.add(key);
  const hit = rw ? null : exactHit(q, text);
  if (hit) {   // 和參考答案完全一樣：直接滿分，不送 AI
    const ai = exactAi(q, hit), resp = { text, level: ai.score, ai, model: "exact", secs }, correct = grade(q, resp);
    const a = { resp, correct, hint: false, t: w.tw ?? Math.round(sess.elapsed), max: maxPts(q, X.bank), sys: correct, ai: true };
    a.pts = ptsOf(q, X.bank, a);
    if (pre) { pre.ans = a; pre.busy = false; }
    else { sess.ans[i] = a; w.aiBusy = false; w.aiErr = ""; if (S === sess && sess.idx === i) sfxGood(1); }
    AI_LIVE.delete(key); refresh(); return;
  }
  if (rw) { w.rw.busy = true; w.rw.err = ""; w.rw.t0 = Date.now(); } else if (!pre) { const again = w.aiBusy && w.aiT0 && Date.now() - w.aiT0 < 600000; w.aiBusy = true; w.aiErr = ""; if (!again) w.aiT0 = Date.now(); }   // again：重新整理後接著等，等待時間接續算
  refresh();
  const payload = { action: "aigrade", kind: aiCfg(q).kind, sub: aiCfg(q).sub, name: sess.who, code: store.codes[sess.who] || "", essay: text, secs,
    qid: isGsatQ(q) ? (q.gradeAs || q.id) : q.ielts ? q.id : undefined,   // gradeAs：AI 原創題借用官方題號格式送批改（統測後端只用年份當標籤，參考答案、可接受用字都由 task 帶，2026-12-16）
    task: q.ielts ? Object.assign({ prompt: q.prompt, points: q.points || [], model: q.model || "" }, q.part === "t1" ? { img: q.img, data: q.data } : { qtype: q.qtype || "" }) : q.tcte ? { zh: q.prompt, refs: tcteRefs(q), accept: tcteAccept(q) } : q.gsat ? (q.part === "trans" ? Object.assign({ zh: q.prompt, refs: gsatRefs(q) }, q.notes ? { notes: q.notes } : {}) : Object.assign({ prompt: q.prompt }, q.taskEn ? { taskEn: q.taskEn } : {})) : q.gi ? { zh: q.scenario } : isGeptQ(q) ? { prompt: q.prompt, scenes: q.scenes, keywords: q.keywords } : isDiscQ(q) ? { prompt: q.prompt, posts: q.posts } : { scenario: q.scenario, bullets: q.bullets, to: q.mail.to, subject: q.mail.subject } };
  if (!payload.code && store.teacherCode) payload.teacherCode = store.teacherCode;
  try {
    if (typeof aiPausedNow === "function" && aiPausedNow()) { const e = new Error("ai paused"); e.server = true; throw e; }   // AI 維護中：不送出、不重試（aipause.js）
    if (typeof SYNC_ON === "undefined" || !SYNC_ON) { const e = new Error("offline"); e.server = true; throw e; }
    if (!payload.code && !payload.teacherCode && typeof ensureCode === "function") { await ensureCode(sess.who); payload.code = store.codes[sess.who] || ""; }
    const r = await aiSend(payload, 240000), ai = aiNorm(r.result);
    if (q.ielts) ai.score = Math.max(0, Math.min(9, Math.round(Number(ai.score) * 2) / 2 || 0));   // 雅思：0～9（0.5 為單位）
    else if (q.tcte) ai.score = Math.max(0, Math.min(6, Math.round(Number(ai.score) * 4) / 4 || 0));   // 統測中譯英：0～6（兩位委員平均，0.75 為單位）
    else if (isGsatQ(q)) { const mx = q.part === "trans" ? 4 : 20; ai.score = Math.max(0, Math.min(mx, Math.round(Number(ai.score) * 2) / 2 || 0)); }   // 學測：中譯英 0～4（0.5 為單位）、作文 0～20
    else {
      if (isGeptQ(q)) ai.score = Math.max(0, Math.min(5, Math.round(Number(ai.level)) || 0));
      ai.score = Math.max(0, Math.min(5, Math.round(Number(ai.score) * 2) / 2 || 0));
    }
    if (rw) { const a = sess.ans[i]; (a.resp.rewrites || (a.resp.rewrites = [])).push({ text, secs, ai, model: r.model }); w.rw = null; }
    else {
      const resp = { text, level: ai.score, ai, model: r.model, secs }, correct = grade(q, resp);
      const a = { resp, correct, hint: false, t: w.tw ?? Math.round(sess.elapsed), max: maxPts(q, X.bank), sys: correct, ai: true };
      a.pts = ptsOf(q, X.bank, a);
      if (pre) pre.ans = a; else { sess.ans[i] = a; w.aiBusy = false; if (S === sess && sess.idx === i) sfxGood(1); }
    }
  } catch (e) {
    if (!e.server && aiLeaving()) { AI_LIVE.delete(key); return; }   // 正在重新整理：不是失敗，保留「批改中」，開網頁後自動接回（aiResume）
    const msg = e.server ? e.message : e.name === "AbortError" ? "timeout" : "error", errT = Date.now(); if (AI_LIMITS[msg]) AI_LEFT.t = 0;   // 額度用完：旁邊的剩餘數馬上重抓
    if (msg === "ai paused" && typeof aiPausedSet === "function") aiPausedSet(true);
    if (rw) { if (w.rw) { w.rw.busy = false; w.rw.err = msg; w.rw.errT = errT; } } else if (pre) { pre.err = msg; pre.errT = errT; } else { w.aiBusy = false; w.aiErr = msg; w.aiErrT = errT; }
  }
  if (pre) pre.busy = false;
  AI_LIVE.delete(key);
  if (!rw) lateDone(sess, i);
  refresh();
  if (!pre && here() && sess.idx !== i && w.aiErr !== "ai paused" && !document.getElementById("scrim")) toast(sess.ans[i] && !(rw && w.rw) ? `第 ${i + 1} 題批改好了，可以回去看結果` : `第 ${i + 1} 題批改沒有完成，回到那題可以再試一次`);
}

document.addEventListener("click", e => {
  const act = e.target.closest("[data-act]"); if (!act || !S) return;
  const a = act.dataset.act;
  if (a === "ai-submit") emailSubmit(false);
  if (a === "ai-retry") { const w = work(S.idx); aiRun(S, S.idx, "first"); }
  if (a === "rw-start") { const w = work(S.idx); w.rw = { secs: 0, val: "" }; save(); rerenderKeep(); setTimeout(() => { const t = $("#rwin"); if (t) t.focus(); }, 50); }
  if (a === "rw-submit") rewriteSubmit(false);
});
document.addEventListener("input", e => {
  if (!S || !e.target) return;
  if (e.target.id === "rwin") { const w = work(S.idx); if (w.rw) w.rw.val = e.target.value; }
  if (e.target.id === "essayin") { const q = (getQ(S.idx) || {}).q; if (isAiQ(q)) { work(S.idx).tEdit = Date.now(); if (S.mock) setTimeout(essayNoteSync, 0); const c = $("#wc"); if (c) c.textContent = wcText(q, e.target.value); } }
});

/* ---------- 解析頁、老師批改頁 ---------- */
function rewritesStaticHTML(q, res, key) {
  return (res.rewrites || []).map((r, k) => { const prev = k ? res.rewrites[k - 1].ai.score : res.ai.score, d = r.ai.score - prev;
    return `<details class="pfold rw-fold" data-key="${key}-rw-${k}"><summary><span>第 ${k + 1} 次限時重寫：<b style="color:${scoreColor(num(r.ai.score) / 5)}">${num(r.ai.score)} / 5</b> <span class="tag ${d > 0 ? "up" : d < 0 ? "down" : ""}">${d > 0 ? "📈 +" + d : d < 0 ? "📉 " + d : "➖ 持平"}</span></span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary>
    ${aiFeedbackHTML(q, r, { noLog: true, i: key + "r" + k })}</details>`; }).join("");
}
/* 結果頁：寫作錯誤日誌與分數趨勢，整份只列一次（2026-12-27 F8：以前每篇作文、每題中譯英的解析下面都重複一次） */
function writeLogsHTML(att) {
  const L = []; (att.qs || []).forEach((_, i) => { const X = getQ(i, att), a = (att.ans || {})[i], q = X && X.q; if (!q || q.type !== "essay" || !a || !a.resp || !a.resp.ai || a.resp.ai.exact || isIeltsQ(q) || q.tcte) return;
    const k = isGsatQ(q) ? "gsat" : isGeptQ(q) ? q.gi ? "gi" : "ge" : isAiQ(q) ? aiCfg(q).kind : ""; if (k && !L.some(x => x[0] === k)) L.push([k, q]); });
  if (!L.length) return "";
  const who = att.who || "未署名", remote = typeof isRemote === "function" && isRemote(att);
  const pool = (remote && typeof allAttempts === "function" ? allAttempts() : store.attempts).filter(x => (x.who || "未署名") === who);
  return `<div class="glass card ai-review">${L.map(([k, q], n) => k === "gsat" ? gsatLogHTML(who, pool) : k === "gi" || k === "ge" ? geptLogHTML(who, pool, k === "gi") : emailLogHTML(who, pool, aiCfg(q), L.slice(0, n).some(x => x[0] === "email" || x[0] === "disc"))).join("")}</div>`;
}
function aiReviewHTML(q, a, att, i) {
  const res = a && a.resp;
  if (!res || !res.ai) return modelsHTML(q);
  if (res.ai.exact) return `<div class="ai-review">${exactHTML(q, res)}</div>`;
  if (isIeltsQ(q) && typeof ieltsWFeedbackHTML === "function") return `<div class="ai-review">${ieltsWFeedbackHTML(q, res, { who: att.who, i: "v" + i })}</div>`;
  if (isGsatQ(q)) { return `<div class="ai-review">${gsatFeedbackHTML(q, res, { i: "v" + i })}</div>`; }
  if (isGeptQ(q)) { return `<div class="ai-review">${geptFeedbackHTML(q, res, { i: "v" + i })}</div>`; }
  return `<div class="ai-review">${aiFeedbackHTML(q, res, { noLog: true, i: "v" + i })}${rewritesStaticHTML(q, res, "v" + i)}${modelsHTML(q)}</div>`;
}

/* ===================== 全民英檢初級：段落寫作回饋（學生版，一頁看完） ===================== */
const gLv = v => scoreColor(v / 5);
function geptFeedbackHTML(q, res, opt = {}) {
  const ai = res.ai, lv = Math.max(0, Math.min(5, Number(ai.level) || 0)), wc = wcount(res.text), secs = res.secs || 0, errs = aiErrList(ai);
  const gi = !!q.gi, trans = gi && q.part === "trans", few = gi ? (trans ? wc < 25 : wc < 90) : wc < 35, many = gi ? (!trans && wc > 180) : wc > 90;
  const desc = typeof levelDesc === "function" ? levelDesc(q, null, lv) : "";
  let h = `<div class="ai-card glass gx">
  <div class="ai-score"><div class="ai-big" style="color:${gLv(lv)}">${lv}<span style="white-space:nowrap">/ 5 級分</span></div><div style="min-width:0"><div class="eyebrow">📊 AI 估分・全民英檢${gi ? "中級 " + esc(q.label) : "初級 段落寫作"}</div>${(([t, d]) => d ? `<b style="font-size:17px">${esc(t)}</b><div class="muted" style="font-size:13px;line-height:1.6;margin-top:2px">${esc(d)}</div>` : `<b style="font-size:17px">${esc(t)}</b>`)(String(desc).split("："))}
    <div class="row" style="gap:6px;margin-top:6px"><span class="tag ${few ? "warn" : ""}">${wc} 字${few ? "・偏少" : many ? "・偏多" : ""}</span><span class="tag">⏱️ 用時 ${fmtTime(secs)}</span>${(ai.caps || []).length ? `<span class="tag warn">⚠️ 觸發上限規則</span>` : ""}</div></div></div>
  <div class="gx-dims">${GEPT_DIMS.map(([k, n]) => { const d = (ai.dims || {})[k] || {}, v = Number(d.score) || 0;
    return `<div class="gx-dim"><span>${n}</span><b style="color:${gLv(v)}">${v}</b><i><em style="width:${v / 5 * 100}%;background:${gLv(v)}"></em></i></div>`; }).join("")}</div>
  <div class="muted" style="font-size:12px;margin-top:-4px">五個面向是診斷參考，官方只給一個整體級分。</div>
  ${(c => c && `<div class="gx-dcs">${c}</div>`)(GEPT_DIMS.map(([k, n]) => { const t = ((ai.dims || {})[k] || {}).comment; return t ? `<div><b>${n}</b><span>${esc(t)}</span></div>` : ""; }).join(""))}
  <div class="ai-diag">🎯 <b>一句話診斷：</b>${esc(ai.diagnosis || "")}</div>
  ${lv < 5 && ai.nextLevel ? `<div class="gx-up">⬆️ <b>要拿到 ${lv + 1} 級分：</b>${esc(ai.nextLevel)}</div>` : ""}
  ${(ai.caps || []).map(c => `<div class="gx-cap">⚠️ ${esc(c.text)}</div>`).join("")}</div>`;
  h += `<div class="ai-sec"><h4>✅ 題目要求檢核</h4><div class="gx-reqs">${(ai.requirements || []).map(r => { const st = GEPT_REQ[r.status] || GEPT_REQ.partial;
    return `<div class="gx-req ${st[1]}"><span class="gx-ric">${st[0]}</span><div style="min-width:0"><b>${esc(r.item)}</b>${r.quote ? `<div class="ai-quote">「${esc(r.quote)}」</div>` : ""}<div class="muted" style="font-size:13px">${esc(r.note || "")}</div></div></div>`; }).join("")}</div></div>`;
  h += `<div class="ai-sec"><h4>🔍 原文標註與要改的地方</h4><div class="muted" style="font-size:12.5px">🔴 看不懂、一定要改　🟠 明顯錯誤　🟡 小地方</div>
  <div class="ptext ai-essay">${markEssay(res.text, errs)}</div>
  ${errs.length ? `<ol class="ai-errs">${errs.map((e, k) => `<li><span class="ai-sev"><b class="tnum">${k + 1}</b>${(AI_SEV[e.severity] || AI_SEV.yellow)[0]}</span><div><div>${typeof tsaDiff === "function" ? tsaDiff(e.original, e.corrected) : `<s>${esc(e.original)}</s> → <b>${esc(e.corrected)}</b>`}<span class="tag gx-code">${esc(GEPT_CODE[e.code] || e.code)}</span></div><div class="muted" style="font-size:13px">${esc(e.why || "")}</div></div></li>`).join("")}</ol>` : `<div class="muted">沒有找到錯誤，很棒！</div>`}</div>`;
  if ((ai.upgrades || []).length) h += `<div class="ai-sec"><h4>💡 換個字更厲害</h4><div class="gx-ups">${ai.upgrades.map(u => `<div class="gx-upw"><div><s>${esc(u.vague)}</s> → <b>${esc(u.better)}</b></div><div class="muted" style="font-size:12.5px">${esc(u.when || "")}</div><div style="font-size:13.5px">${esc(u.example || "")}</div></div>`).join("")}</div></div>`;
  if (ai.rewrite) h += `<details class="pfold gx-rw" data-key="gx-rw-${opt.i ?? "x"}"><summary><span>✍️ ${lv >= 5 ? (trans ? "你的譯文已經 5 級分，這是再潤飾過的寫法（參考用）" : "已經 5 級分，這是再潤飾過的寫法（參考用）") : (trans ? "把你的譯文改到 5 級分" : "5 級分示範") + "（先自己改完，再點開對照）"}</span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary><div class="ptext" style="font-size:16px;margin-top:8px">${esc(ai.rewrite)}</div></details>`;
  if (q.model) h += `<details class="pfold" data-key="gx-model-${opt.i ?? "x"}"><summary><span>📄 ${trans ? "參考譯文" : "參考範文"}</span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary><div class="ptext" style="font-size:16px;margin-top:8px">${paraHTML(q.model)}</div>${q.exp ? `<div class="muted" style="font-size:13.5px;margin-top:6px">💡 ${esc(q.exp)}</div>` : ""}</details>`;
  const nf = ai.nextFocus || {};
  h += nextFocusHTML(nf.how, nf.code, lv >= 5);
  if (opt.who !== undefined) h += geptLogHTML(opt.who, opt.atts, gi);
  return h;
}
/* 英檢寫作錯誤日誌與級分趨勢（同一個名字的所有英檢段落寫作） */
function geptLogHTML(who, atts, gi) {
  const hist = [];   // 初級、中級各自一組，不混在一起
  const take = (att, date) => (att.qs || []).forEach((r, i) => { const a = (att.ans || {})[i], X = a && getQ(i, att); if (X && isGeptQ(X.q) && !!X.q.gi === !!gi && a.resp && a.resp.ai) hist.push({ date, t: num(a.t), i, ai: a.resp.ai }); });
  (atts || store.attempts.filter(x => (x.who || "未署名") === (who || "未署名"))).forEach(att => take(att, att.date || 0));
  if (!atts && S && S.who === who && !store.attempts.some(x => x.id === S.id)) take(S, Date.now());
  hist.sort(logSort); if (!hist.length) return "";
  const cats = {}; hist.forEach((e, n) => aiErrList(e.ai).forEach(x => { const o = cats[x.code] || (cats[x.code] = { n: 0, essays: new Set(), last: null, lastN: -1 }); o.n++; o.essays.add(n); o.last = x; o.lastN = n; }));
  const N = hist.length, rows = Object.entries(cats).map(([c, o]) => ({ c, ...o, status: N - 1 - o.lastN >= 3 ? "🟢" : (o.essays.size > 1 || o.n >= 2) ? "🔴" : "🟡" }))
    .sort((a, b) => ({ "🔴": 0, "🟡": 1, "🟢": 2 }[a.status] - { "🔴": 0, "🟡": 1, "🟢": 2 }[b.status]) || b.n - a.n).slice(0, 8);
  const recent = hist.slice(-10);
  return `<details class="pfold ai-log" data-key="gx-log" ${N > 1 ? "open" : ""}><summary><span>📒 ${esc(who || "")} 的英檢${gi ? "中級" : "初級"}寫作錯誤日誌與級分趨勢（${N} 篇）</span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary>
  <div class="muted" style="font-size:12.5px;margin-top:6px">🔴 重複出現　🟡 偶爾出現　🟢 連續 3 篇沒再犯</div>
  ${rows.length ? `<table class="vtable ai-logt"><thead><tr><th>狀態</th><th>錯誤類型</th><th>次數</th><th>最近一次</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.status}</td><td>${esc(GEPT_CODE[r.c] || r.c)}</td><td class="tnum">${r.n}</td><td><s>${esc(r.last.original)}</s> → <b>${esc(r.last.corrected)}</b></td></tr>`).join("")}</tbody></table>` : ""}
  <div class="step-label" style="margin-top:6px">最近 ${recent.length} 篇級分</div>${trendHTML(recent.map(e => { const v = Number(e.ai.level) || 0; return { v, c: gLv(v) }; }), 5)}</details>`;
}

/* ===================== 全民英檢初級：單句寫作（改寫、合併）系統判錯時請 AI 依官方 0／1／2 分再判一次 ===================== */
/* 要 AI 判分的單句題：英檢的句子改寫、合併依官方 0／1／2；國中翰林和學生專區的翻譯、改寫沒有官方標準，依合理性評分。
   回傳 "gept"／"jh"／""（不送 AI）。學測的中譯英、作文是 essay 型，不走這裡。正式模擬卷（blind）也在背景判，交卷後才看到。 */
function sentMode(X) {
  if (!X || !X.q || !X.bank) return "";
  if (X.q.type !== "rewrite" && X.q.type !== "trans") return "";
  return /^gept/.test(X.bank.id) ? "gept" : "jh";
}
const isGeptSent = (X, sess) => !!sentMode(X);
async function sentAiRun(sess, i) {
  const X = getQ(i, sess), q = X.q, a = sess.ans[i]; if (!a || a.correct || a.aiSent) return;
  const w = sess.work[i] || (sess.work[i] = {});
  const refresh = () => { save(true); stateSync(sess); if (S === sess && view === "quiz" && sess.idx === i) rerenderKeep(); };
  const key = sess.id + ":" + i + ":sent"; if (AI_LIVE.has(key)) return; AI_LIVE.add(key);
  w.sentBusy = true; w.sentErr = ""; refresh();
  const mode = sentMode(X), exp1 = x => typeof expand === "function" ? expand(x)[0] : x;
  const task = q.type === "trans"
    ? { type: "中翻英", zh: q.zh, hint: q.hint, ans: q.ans.map(exp1) }
    : { type: mode === "gept" && (X.q.tag === "g5" || X.q.tag === "w2") ? "句子合併" : "句子改寫", src: q.src, instr: q.instr, start: q.start, ans: q.ans.map(exp1) };
  const payload = { action: "aigrade", kind: "gept-sent", mode, name: sess.who, code: store.codes[sess.who] || "", essay: String(a.resp || ""), task };
  if (!payload.code && store.teacherCode) payload.teacherCode = store.teacherCode;
  try {
    if (typeof aiPausedNow === "function" && aiPausedNow()) { const e = new Error("ai paused"); e.server = true; throw e; }   // AI 維護中：不送出、不重試（aipause.js）
    if (typeof SYNC_ON === "undefined" || !SYNC_ON) { const e = new Error("offline"); e.server = true; throw e; }
    if (!payload.code && !payload.teacherCode && typeof ensureCode === "function") { await ensureCode(sess.who); payload.code = store.codes[sess.who] || ""; }
    const r = await aiSend(payload, 120000), res = r.result, sc = Math.max(0, Math.min(2, Math.round(Number(res.score)) || 0));
    a.aiSent = { score: sc, point: res.point || "", reason: res.reason || "", corrected: res.corrected || "", model: r.model };
    if (!a.claim && !a.self && !a.tmark) { a.pts = sc; a.correct = sc >= 2; }
  } catch (e) {
    if (!e.server && aiLeaving()) { AI_LIVE.delete(key); return; }   // 正在重新整理：開網頁後自動接回
    w.sentErr = e.server ? e.message : "error"; w.sentErrT = Date.now(); if (w.sentErr === "ai paused" && typeof aiPausedSet === "function") aiPausedSet(true); }
  AI_LIVE.delete(key); w.sentBusy = false; lateDone(sess, i); refresh();
}
function sentAiHTML(X, a, w) {
  if (!isGeptSent(X) || !a || (a.sys !== false && !a.aiSent)) return "";
  const jh = sentMode(X) === "jh", std = jh ? "合理性" : "英檢標準";
  if (w && w.sentBusy) return `<div class="gx-sent busy"><span class="ai-spin"></span>AI 正在依${std}評分（0～2 分）…</div>`;
  const s = a.aiSent;
  if (!s) return w && w.sentErr ? `<div class="gx-sent"><span class="muted">${esc(AI_LIMITS[w.sentErr] ? aiLimitText(w.sentErr, w.sentErrT) + "先依系統判定，覺得自己寫的對，可以在解析裡按「申訴這題」請老師看。" : w.sentErr === "ai paused" ? "🛠️ AI 批改系統維護中，先依系統判定；覺得自己寫的對，可以在解析裡按「申訴這題」。" : "AI 評分沒有完成，先依系統判定；覺得自己寫的對，可以在解析裡按「申訴這題」。")}</span></div>` : "";
  const col = s.score === 2 ? "var(--good)" : s.score === 1 ? "var(--gold)" : "var(--bad)";
  return `<div class="gx-sent"><div class="gx-sent-h"><b style="color:${col}">🤖 AI 依${std}：${num(s.score)} / 2 分</b><span class="tag">${s.score === 2 ? "正確無誤" : s.score === 1 ? "重點對了，有小錯" : "重點結構有誤"}</span></div>
  ${s.point ? `<div class="muted" style="font-size:13px">考點：${esc(s.point)}</div>` : ""}<div style="font-size:14px">${esc(s.reason)}</div>
  ${s.corrected && s.score < 2 ? `<div style="font-size:14px">改成：<b>${esc(s.corrected)}</b></div>` : ""}</div>`;
}

/* 交卷：寫作 AI 還在批改（作文、英檢單句寫作背景再判）就先等，分數才會跟著成績上傳（2026-12-13）。最多等 4 分鐘，也可以不等 */
function aiWritePending(sess) {
  return Object.keys(sess.work || {}).filter(i => { const w = sess.work[i]; return w && (w.sentBusy || (w.aiBusy && AI_LIVE.has(sess.id + ":" + i + ":first")) || preLive(sess, i)); }).length;
}
/* ---------- 交卷自動送批改、正式卷背景先批（2026-12-24 Allen）----------
   練習（隨機組卷）：按「交給 AI 批改」當場看結果；沒按就做下一題會提示，交卷時自動送出、批完才交卷。
   正式卷（所有測驗，sess.mock）：沒有送出鍵、作答中不顯示結果，交卷前都可以改（托福有單題時限，時間到就收卷）。
     離開這題、或寫滿字數後停 25 秒，就先在背景送一次（w.pre），交卷時大多已經批好；送出後又改過內容，交卷時才重新批改，所以一題最多用 2 次額度。
     額度不夠「先送一次＋交卷再送一次」時就不先送，留給交卷。 */
const ESSAY_MIN = 5;   // 少於 5 個字不送
const essayGoal = q => q.part === "trans" ? 6 : q.ielts ? (q.part === "t1" ? 150 : 250) : isGsatQ(q) || q.gi ? 120 : isGeptQ(q) ? 45 : 100;   // 大約寫完了
const isSentQuota = q => isGsatQ(q) && q.part === "trans" || !!q.tcte;   // 學測、統測中譯英算「單句」額度（很多），不用省
const preLive = (sess, i) => { const p = ((sess.work || {})[i] || {}).pre; return !!(p && p.busy && AI_LIVE.has(sess.id + ":" + i + ":pre" + p.n)); };
const preOk = w => !!(w && w.pre && w.pre.ans && w.pre.text === w.val);
/* 有寫、還沒有結果、可以送 AI 的作文 */
function essayReady(sess, i) { const X = getQ(i, sess), w = (sess.work || {})[i] || {}; return !!X && isAiQ(X.q) && !sess.ans[i] && wcount(w.val || "") >= ESSAY_MIN; }
function essayTodo(sess) { return sess.qs.map((_, i) => i).filter(i => essayReady(sess, i) && !(sess.mock && preOk(sess.work[i]))); }
function essayPre(sess, i, force) {
  if (!sess || !sess.mock || !essayReady(sess, i) || (typeof aiPausedNow === "function" && aiPausedNow())) return;
  const q = getQ(i, sess).q, w = sess.work[i];
  if (w.pre || !force && wcount(w.val) < essayGoal(q) * .6) return;   // 只先送一次；才寫一點點就離開，等寫完再送
  if (!isSentQuota(q)) {
    const n = AI_LEFT.who === sess.who ? AI_LEFT.n : undefined, need = essayTodo(sess).filter(k => !isSentQuota(getQ(k, sess).q)).length + 1;
    if (!force && n !== undefined && n < need) return;
    if (AI_LEFT.n) AI_LEFT.n--;
  }
  aiRun(sess, i, "pre");
}
function essayNote(q, w) {
  const std = q.ielts ? " IELTS 官方 Band Descriptors" : q.tcte ? "測驗中心評閱等級" : q.gsat ? "大考中心評分原則" : isGeptQ(q) ? "全民英檢官方 0～5 級分" : " ETS 官方 0～5 分標準";
  if (typeof aiPausedNow === "function" && aiPausedNow()) return "";
  if (w.locked) return "時間到，這題已收卷，交卷後看批改結果。";
  if (w.pre && w.pre.text === w.val && !w.pre.err) return "<b>已經先送 AI 批改</b>，交卷後看結果。交卷前還可以回來改，改過會在交卷時重新批改。";
  if (w.pre && w.pre.text !== w.val) return "內容改過了，<b>交卷時會重新批改</b>。";
  return `寫完由 AI 批改（依${std}），<b>交卷後看結果</b>。${q.mail || q.posts ? "時間還沒到，" : "交卷前"}都可以回來改。`;
}
function essayNoteSync() { const el = document.getElementById("prenote"); if (el && S) el.innerHTML = essayNote(getQ(S.idx).q, work(S.idx)); }
/* 離開一題：正式卷先在背景送批改；練習還沒送就提示一次 */
{ const go0 = gotoQ;
  gotoQ = function () {
    const sess = S, i = S ? S.idx : -1, r = go0.apply(this, arguments);
    if (!sess || S !== sess || S.idx === i || !essayReady(sess, i)) return r;
    const w = sess.work[i];
    if (sess.mock) essayPre(sess, i);
    else if (!w.submitted && !w.nagged) { w.nagged = true; toast(`這${getQ(i).q.part === "trans" ? "題" : "篇"}還沒送批改，交卷時會一起送`); }
    return r;
  };
}
/* 交卷：把背景批好的結果放進答案（內容改過的不算） */
function essayAdopt(sess) { sess.qs.forEach((_, i) => { const w = (sess.work || {})[i]; if (sess.mock && !sess.ans[i] && preOk(w)) sess.ans[i] = w.pre.ans; }); }
function essaysThenFinish() {
  const sess = S; if (!sess) return;
  if (view === "quiz") { const inp = $("#essayin"), w = sess.work[sess.idx]; if (inp && w && !inp.readOnly) w.val = inp.value; }
  draftIdx().forEach(i => { if (getQ(i).q.type !== "essay") autoSave(i, true); });   // 練習裡寫了沒按確認的翻譯、改寫、拼字：照常判分，需要時送 AI
  const paused = () => typeof aiPausedNow === "function" && aiPausedNow(), tried = new Set();
  const kick = () => { if (!paused()) essayTodo(sess).forEach(i => {
    const w = sess.work[i]; if (tried.has(i) || preLive(sess, i) && w.pre.text === w.val || w.aiBusy && AI_LIVE.has(sess.id + ":" + i + ":first")) return;
    tried.add(i); w.submitted = true; AI_LEFT.t = 0; aiRun(sess, i, sess.mock ? "pre" : "first");
  }); };
  aiResume(sess); kick();
  if (!aiWritePending(sess) && !(essayTodo(sess).length && !paused())) return finish();
  const n = aiWritePending(sess), essay = essayTodo(sess).length;
  sheet(`<div id="aiw-wait"><h3>AI 正在批改寫作</h3><p class="muted" style="margin:0 0 12px">還有 <b id="aiw-left">${n}</b> 題在批改，完成後會自動交卷。</p><div class="ai-busy" style="margin-bottom:12px"><span class="ai-spin"></span><div class="muted" style="font-size:13px">${!essay ? "通常幾秒" : "大約 " + aiWaitText(sess.qs.map((_, k) => k).filter(k => essayReady(sess, k) && !(sess.mock && preOk(sess.work[k]))).every(k => getQ(k, sess).q.part === "trans") ? { part: "trans" } : null)}</div></div>
    <p class="muted" style="font-size:13px;margin:0 0 12px">不等的話，還沒批完的題目先記 0 分，批完會自動補上分數。</p>
    <div class="row" style="justify-content:flex-end;flex-wrap:wrap"><button class="btn" data-act="wait-cancel">先不交卷</button><button class="btn" data-act="aiw-skip">不等了，直接交卷</button></div></div>`);
  waitLock();
  const tick = () => {
    if (S !== sess || !document.getElementById("aiw-wait")) return;   // 按了「先不交卷」：繼續作答
    kick();
    const left = aiWritePending(sess), p = document.getElementById("aiw-left");
    if (left) { if (p) p.textContent = left; setTimeout(tick, 500); return; }
    const bad = paused() ? [] : essayTodo(sess);
    closeSheet();
    if (!bad.length) return finish();
    const err1 = i => { const w = sess.work[i]; return sess.mock ? [(w.pre || {}).err, (w.pre || {}).errT] : [w.aiErr, w.aiErrT]; };
    const seen = new Set(), errs = bad.map(err1).filter(([e]) => e && !seen.has(e) && seen.add(e)), lim = errs.some(([e]) => AI_LIMITS[e]);
    const why = errs.map(([e, t]) => aiErrText(e, null, t).replace("你寫的內容會保留。", "")).join("");
    sheet(`<h3>有 ${bad.length} 題批改沒有完成</h3><p class="muted" style="margin:0 0 14px">第 ${bad.map(i => i + 1).join("、")} 題：${esc(why)}</p>
    <p class="muted" style="margin:0 0 14px">${lim ? "可以先不交卷：回首頁時作答會自動存著，時間到再回來按交卷，就會送 AI 批改。" : "可以再試一次，不會重複扣額度。"}直接交卷的話，這${bad.length > 1 ? "些題目" : "題"}先記 0 分，寫的內容會保留，之後可以在解析看參考答案、按「申訴這題」。</p>
    <div class="row" style="justify-content:flex-end;flex-wrap:wrap"><button class="btn" data-act="close-sheet">繼續作答</button><button class="btn" data-act="aiw-skip">直接交卷</button><button class="btn primary" data-act="finish-now">再試一次</button></div>`);
  };
  setTimeout(tick, 300);
}
document.addEventListener("click", e => { if (!e.target.closest('[data-act="aiw-skip"]')) return; closeSheet(); if (S) finish(); });

/* ---------- 交卷後才批好的題目（「不等了，直接交卷」，2026-12-25）----------
   交卷時把還在批改的題目記在 att.late[i]＝{ m: essay／sent／spk, t, secs }；批完（或失敗）時 lateDone 把結果放進紀錄、重算總分、
   把那幾題補送到雲端（outbox 的 fix → 後端 latefix），結果頁、首頁、紀錄頁開著就直接更新。
   批改到一半關掉網頁：下次開站 lateResume 接著等同一個結果（後端記得同一份內容，不會多扣額度）。超過 6 小時就當成沒有批到。
   lateOn（這題是不是還在等）放在 scoring.js，所有成績換算都看它。 */
function lateOf(sess) {
  const L = {};
  sess.qs.forEach((_, i) => {
    const w = (sess.work || {})[i] || {}, live = m => AI_LIVE.has(sess.id + ":" + i + ":" + m), a = sess.ans[i], X = getQ(i, sess); if (!X) return;
    const essay = X.q.type === "essay" && !(a && a.resp && a.resp.ai) && (w.aiBusy && live("first") || preLive(sess, i) && String(w.pre.text).trim() === String(w.val || "").trim());
    const m = essay ? "essay" : w.sentBusy && live("sent") ? "sent" : X.q.type === "speak" && gsaBusy(sess, i) ? "spk" : "";
    if (m) L[i] = { m, t: Date.now(), secs: num(w.secs) };
  });
  return Object.keys(L).length ? L : null;
}
function lateDone(sess, i) {
  const att = store.attempts.find(x => x.id === sess.id); if (!att || !att.late || !att.late[i]) return;
  const w = (sess.work || {})[i] || {}, m = att.late[i].m, span = m === "spk" ? gsaSpan(sess, i) : [i];
  if (preOk(w) && !((sess.ans[i] || {}).resp || {}).ai) sess.ans[i] = w.pre.ans;
  const good = a => !!(a && (m === "sent" ? a.aiSent : a.resp && a.resp.ai)), fix = { fix: true, id: att.id, who: att.who, ans: {}, drop: [] };
  span.forEach(k => {
    delete att.late[k]; const a = sess.ans[k];
    if (good(a)) { if (!a.tmark) { delete a.auto; delete a.autoPts; } att.ans[k] = a; fix.ans[k] = a; } else fix.drop.push(k);
  });
  if (!Object.keys(att.late).length) delete att.late;
  if ((att.qs || []).every((_, k) => getQ(k, att))) { const P = attPoints(att); att.score = P.s; att.total = P.t; if (att.origScore !== undefined && !(att.regrade || []).length) att.origScore = P.s; }
  latePush(fix);
  const ok = Object.keys(fix.ans).length > 0, no = i + 1, on = view === "result" && viewArg === att.id ? "" : `「${att.title}」`;
  if (view !== "quiz" && !document.getElementById("scrim")) { if (view === "result" ? viewArg === att.id : view === "home" || view === "hist") rerenderKeep(); toast(ok ? `${on}第 ${no} 題批改好了，分數已經補上` : `${on}第 ${no} 題批改沒有完成，分數沒有變`); }
  if (ok && m === "spk") lateReport(sess, att);
}
function latePush(fix) { if (typeof SYNC_ON === "undefined" || !SYNC_ON) { save(true); return; } store.outbox.push(JSON.parse(JSON.stringify(fix))); save(true); flushOutbox(); }
/* 口說正式卷：最後一題也批完了，補寫整份總回饋 */
async function lateReport(sess, att) {
  if (att.late && Object.values(att.late).some(x => x.m === "spk") || !att.qs.every((_, k) => { const X = getQ(k, att); return !X || X.q.type !== "speak" || X.bank && X.bank.fixed; })) return;
  const [it, run] = gsaItems(att).length ? [gsaItems(att), gsaReport] : giaItems(att).length ? [giaItems(att), giaReport] : ieSpeakItems(att).length ? [ieSpeakItems(att), ieltsReport] : [tsaItems(att), tsaReport];
  if (!it.length || it.some(x => !x.done)) return;
  await run({ id: att.id, who: att.who, qs: att.qs, ans: att.ans, optv: att.optv, work: {} });
  const rep = ((att.ans[it[0].i] || {}).resp || {}).report; if (!rep || rep.err) return;
  latePush({ fix: true, id: att.id, who: att.who, ans: {}, drop: [], report: { i: it[0].i, data: rep } });
  if (view === "result" && viewArg === att.id && !document.getElementById("scrim")) rerenderKeep();
}
function lateBannerHTML(att) {
  const n = lateCount(att); if (!n) return "";
  return `<div class="glass card"><div class="ai-busy"><span class="ai-spin"></span><div><b>還有 ${n} 題 AI 正在批改，先記 0 分</b><div class="muted" style="font-size:13.5px">批完會自動補上分數，這一頁也會跟著更新。現在離開也沒關係，之後到「紀錄」打開這一筆就看得到。</div></div></div></div>`;
}
/* 開站時：上次交卷後還沒批完的題目接著等 */
function lateResume() {
  store.attempts.slice(0, 40).forEach(att => {
    if (!att.late) return; const sess = { id: att.id, who: att.who, qs: att.qs, ans: att.ans, optv: att.optv, banks: att.banks, elapsed: num(att.duration), work: {} };
    Object.keys(att.late).map(Number).forEach(i => {
      const L = (att.late || {})[i]; if (!L) return; const a = att.ans[i], X = getQ(i, att);
      if (!store.codes[att.who]) return;
      if (!X || !lateOn(att, i)) { lateDone(sess, i); return; }
      if (L.m === "essay" && a && a.resp && a.resp.text) { sess.work[i] = { val: a.resp.text, secs: num(L.secs), submitted: true }; aiRun(sess, i, "first"); }
      else if (L.m === "sent" && a && !a.aiSent && !a.correct) sentAiRun(sess, i);
      else if (L.m === "spk") { if (gsaSpan(sess, i)[0] === i) recLocal(att.id, i).then(b => b ? gsaRun(sess, i, b) : lateDone(sess, i)); }
      else lateDone(sess, i);
    });
  });
}
addEventListener("apex-ready", () => setTimeout(lateResume, 1500), { once: true });

/* 送出作文前顯示「這小時還能批改幾篇」（後端 aileft 只讀，不計數；60 秒內用快取）。2026-12-13 */
const AI_LEFT = { who: "", t: 0, busy: false, n: undefined, left: null, sent: null };   // n：作文還能用幾篇（沒有上限或還不知道＝undefined）；left／sent：作文、單句（學測、統測中譯英）兩種額度
function aiLeftText(q) {
  if (typeof aiPausedNow === "function" && aiPausedNow()) return "";
  const who = S && S.who; q = q || (S && (getQ(S.idx) || {}).q);
  if (who && (AI_LEFT.who !== who || Date.now() - AI_LEFT.t > 60000)) setTimeout(aiLeftFetch, 0);
  const st = q && isSentQuota(q), L = AI_LEFT.who === who ? (st ? AI_LEFT.sent : AI_LEFT.left) : null; if (!L || !L.length) return "";
  const unit = st ? "題" : "篇", zero = L.filter(x => x.left <= 0).sort((a, b) => b.hours - a.hours)[0];
  return zero ? `${st ? "中譯英" : "作文"} AI 批改額度已用完（${L.map(x => `${x.hours === 1 ? "每小時" : `每 ${x.hours} 小時`} ${x.max} ${unit}`).join("、")}），${aiClock(aiSlotEnd(zero.hours, AI_LEFT.t))} 之後可以再送`
    : `${st ? "中譯英" : "作文"} AI 批改這段時間還能用 ${Math.min(...L.map(x => x.left))} ${unit}`;
}
async function aiLeftFetch() {
  const who = S && S.who; if (!who || AI_LEFT.busy || typeof postSync !== "function") return;
  const code = (store.codes || {})[who]; if (!code) return;
  AI_LEFT.busy = true;
  try {
    const j = await postSync({ action: "aileft", name: who, code }, 15000), has = j && j.ok && !j.unlimited, arr = x => Array.isArray(x) ? x.map(o => ({ hours: num(o.hours), max: num(o.max), left: num(o.left) })) : null;
    const left = has ? arr(j.left) : null, sent = has ? arr(j.sent) : null;
    Object.assign(AI_LEFT, { who, t: Date.now(), left, sent, n: left && left.length ? Math.min(...left.map(x => x.left)) : undefined });
    document.querySelectorAll(".ai-left").forEach(el => el.textContent = aiLeftText());
  } catch (e) { AI_LEFT.t = Date.now(); }
  AI_LEFT.busy = false;
}
