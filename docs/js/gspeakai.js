/* ===== 英檢初級口說 AI 批改（畫面）：後端 apps-script/AiSpeak.gs；評分規則見本機「全民英檢初級口說 評分與回饋系統.md」
   練習：錄完自動送 AI（複誦、回答約 3～5 秒；朗讀約 15～35 秒），AI 分數就是這題的分數；AI 不能用時才退回自評。
   正式模擬卷：考試中在背景批改、不顯示結果；交卷前等批改完成，再整理整份口說的官方換算與總回饋。 ===== */
const GSA_SUB = { "g-repeat": "repeat", "g-read": "read", "g-answer": "answer", repeat: "lr", interview: "iv", "i-read": "read", "i-answer": "answer", "i-pic": "pic", "ie-p1": "p1", "ie-p2": "p2", "ie-p2r": "p2r", "ie-p3": "p3" };   // 雅思（ie-）的畫面與整份估算在 ieltsai.js   // 英檢中級（i-）的畫面與整份估算在 gispeakai.js   // 托福（lr、iv）的畫面在 tspeakai.js
const GSA_CODE = { P1: "尾音", P2: "th 音", P3: "v／f／w 音", P4: "l／r／n 音", P5: "母音", P6: "單字重音", P7: "句子語調", P8: "字尾 -s／-ed", P9: "節奏與連音",
  F1: "停頓", F2: "速度", F3: "重複、um", C1: "漏字", C2: "加字或換字", C3: "數字時間唸法", C4: "字的順序",
  G1: "動詞時間", G2: "主詞動詞搭配", G3: "be 動詞混用", G4: "單複數", G5: "冠詞與限定詞", G6: "介系詞", G7: "詞性", G8: "句子不完整", G9: "語序", G10: "比較級最高級", G11: "助動詞與問句", G12: "連接詞句型", G13: "被動語態", G14: "關係子句", G15: "動詞變化", G16: "使役動詞與動詞句型", G17: "代名詞", V1: "用字", V2: "中式英文", V3: "字彙太簡單重複", V4: "字的搭配", V5: "語氣" };   // G、V 的定義和寫作同一份（後端 Ai.gs 的 AI_ERR_GUIDE）；V3 在口說是「字彙太簡單重複」
const gsaKind = c => /^P/.test(c) ? "pr" : /^F/.test(c) ? "fl" : /^C/.test(c) ? "ct" : "gr";   // 顏色分類：發音、流利、內容、文法用字
const GSA_SEG = { ok: ["ok", "唸得好"], minor: ["mi", "小問題"], major: ["ma", "要改"], skipped: ["sk", "沒唸到"] };
const GSA_TONE = { flat: "語調太平", wrong: "語調方向不對" };
const GSA_BUSY = new Map();   // "作答id:第一題" → Promise（批改中）

/* ---------- 錄音數據：說話秒數、停頓（音量偵測，不用 AI） ---------- */
async function gsaMetrics(blob) {
  try {
    const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext, ab = await new AC(1, 16000, 16000).decodeAudioData(await blob.arrayBuffer());
    const d = ab.getChannelData(0), sr = ab.sampleRate, hop = Math.max(1, Math.round(sr * 0.02)), n = Math.floor(d.length / hop), rms = new Float32Array(n);
    for (let f = 0; f < n; f++) { let s = 0; for (let k = f * hop; k < (f + 1) * hop; k++) s += d[k] * d[k]; rms[f] = Math.sqrt(s / hop); }
    const srt = Array.from(rms).sort((a, b) => a - b), floor = srt[Math.floor(n * 0.1)] || 0, peak = srt[Math.floor(n * 0.98)] || 0;
    const dur = Math.round(ab.duration * 10) / 10;
    if (peak < 0.006) return { dur, speech: 0, pauses: 0, longest: 0, onset: 0, span: 0 };   // 幾乎沒有聲音
    const thr = Math.max(0.005, floor * 2.5, peak * 0.05), segs = [];
    for (let f = 0; f < n; f++) if (rms[f] > thr) { const t = f * 0.02, last = segs[segs.length - 1]; if (last && t - last[1] < 0.25) last[1] = t + 0.02; else segs.push([t, t + 0.02]); }
    const sp = segs.filter(s => s[1] - s[0] >= 0.1);
    if (!sp.length) return { dur, speech: 0, pauses: 0, longest: 0, onset: 0, span: 0 };
    const gaps = sp.slice(1).map((s, k) => s[0] - sp[k][1]).filter(g => g >= 0.6), r1 = x => Math.round(x * 10) / 10, speech = sp.reduce((t, s) => t + s[1] - s[0], 0), span = sp[sp.length - 1][1] - sp[0][0];
    return { dur, speech: r1(speech), pauses: gaps.length, pauses2: gaps.filter(g => g >= 2).length, longest: r1(gaps.length ? Math.max(...gaps) : 0), onset: r1(sp[0][0]), span: r1(span), ratio: Math.round(speech / Math.max(0.1, span) * 100) };   // span：第一個字到最後一個字（算語速）；ratio：說話比例（托福判斷斷斷續續）
  } catch (e) { return null; }
}
const gsaB64 = blob => new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(",")[1]); fr.onerror = no; fr.readAsDataURL(blob); });
const gsaOn = () => typeof SYNC_ON !== "undefined" && SYNC_ON;
function gsaSpan(sess, i) { const X = getQ(i, sess); if (!X || !X.group) return [i]; return sess.qs.map((_, k) => k).filter(k => { const y = getQ(k, sess); return y && y.group === X.group; }); }

/* ---------- 送 AI 批改；結果寫進這題（朗讀 6 題一起）的答案 ---------- */
function ieP2Card(sess, i) { for (let k = i - 1; k >= 0; k--) { const Y = getQ(k, sess); if (Y && Y.q.mode === "ie-p2") return Y.q.card; if (!Y || !Y.q.ielts) break; } return null; }
function gsaRun(sess, i, blob) {
  const span = gsaSpan(sess, i), a0 = span[0], key = sess.id + ":" + a0;
  if (GSA_BUSY.has(key)) return GSA_BUSY.get(key);
  const X = getQ(a0, sess), q = X.q, sub = GSA_SUB[q.mode], w = sess.work[a0] || (sess.work[a0] = {});
  const refresh = () => { save(true); stateSync(sess); if (S !== sess || view !== "quiz") return; if (span.includes(sess.idx) && !(GSP && GSP.phase === "rec")) rerenderKeep(); else quizMetaSync(); };
  w.gsaErr = ""; w.gsaBusy = true;   // gsaBusy 存在暫存裡：重新整理後自動接著批改（gsaResume）
  const job = (async () => {
    await null;   // 先登記「批改中」再更新畫面（不然畫面要等批完才出現狀態）
    try {
      if (typeof aiPausedNow === "function" && aiPausedNow()) { const e = new Error("ai paused"); e.server = true; throw e; }   // AI 維護中：不送出、不重試（aipause.js）
      if (!gsaOn()) { const e = new Error("offline"); e.server = true; throw e; }
      const metrics = await gsaMetrics(blob);
      const payload = { action: "aigrade", kind: q.gept ? "gept-speak" : q.gi ? "gepti-speak" : q.ielts ? "ielts-speak" : "toefl-speak", sub, name: sess.who, code: store.codes[sess.who] || "", mime: blob.type || "audio/webm", audio: await gsaB64(blob),
        task: q.ielts ? (sub === "p2" ? { card: q.card || [] } : sub === "p2r" ? { question: q.text, card0: ((ieP2Card(sess, a0) || [])[0]) || "" } : { question: q.text, topic: q.topic || "", theme: q.theme || "" }) : sub === "read" ? { segs: X.group.passage } : sub === "pic" ? { questions: q.qlist, draw: q.draw } : sub === "answer" || sub === "iv" ? { question: q.text, secs: q.secs } : { text: q.text } };
      if (metrics) payload.metrics = metrics;
      if (!payload.code && store.teacherCode) payload.teacherCode = store.teacherCode;
      if (!payload.code && !payload.teacherCode && typeof ensureCode === "function") { await ensureCode(sess.who); payload.code = store.codes[sess.who] || ""; }
      const tmo = sub === "read" || sub === "iv" || sub === "pic" || sub === "p2" || sub === "p3" ? 150000 : q.ielts ? 120000 : 60000;
      let r; try { r = await aiSend(payload, tmo); }
      catch (e) { if (aiLeaving() || /klimit|limit-|wrong code|locked|no such name|bad |ai paused/.test(e.message || "") || e.message === "offline") throw e; await new Promise(ok => setTimeout(ok, 2500)); r = await aiSend(payload, tmo); }   // 網路或伺服器一時失敗：自動再送一次（同一組模型，不會換成比較差的）
      const ai = r.result;
      ai.m = metrics || {};
      const lv = q.ielts ? Math.max(0, Math.min(9, Math.round(Number(ai.level) * 2) / 2 || 0)) : Math.max(0, Math.min(5, Math.round(Number(ai.level)) || 0));   // 雅思 0～9（0.5 為單位）
      span.forEach(k => {
        const Y = getQ(k, sess), old = sess.ans[k] || {}, resp = Object.assign({}, old.resp || {}, { level: lv, ai, model: r.model, rec: (old.resp || {}).rec ?? true });
        const ans = Object.assign({ hint: false, t: Math.round(sess.elapsed) }, old, { resp, max: maxPts(Y.q, Y.bank), ai: true });
        delete ans.pts; ans.correct = grade(Y.q, resp); ans.sys = ans.correct; ans.pts = ptsOf(Y.q, Y.bank, ans); sess.ans[k] = ans;
      });
      if (S === sess && span.includes(sess.idx) && !sess.mock) sfxGood(1);
      if (typeof recDrop === "function") recDrop(sess.id, a0);   // 拿到評分就刪掉暫存的錄音（2026-12-18）
    } catch (e) {
      if (!e.server && aiLeaving()) { GSA_BUSY.delete(key); return; }   // 正在重新整理：不是失敗，錄音還在 IndexedDB，開網頁後自動接回
      w.gsaErrT = Date.now(); w.gsaErr = e.server ? e.message : e.name === "AbortError" ? "timeout" : "error"; if (w.gsaErr === "ai paused" && typeof aiPausedSet === "function") aiPausedSet(true); }
    GSA_BUSY.delete(key); w.gsaBusy = false; if (typeof lateDone === "function") lateDone(sess, a0); refresh();
    if (typeof recSweep === "function" && !(store.sessions || []).some(x => x.id === sess.id)) recSweep();   // 已經交卷：批完才清掉這份的錄音
  })();
  GSA_BUSY.set(key, job); refresh();
  return job;
}
const gsaBusy = (sess, i) => { const a0 = gsaSpan(sess, i)[0]; return GSA_BUSY.has(sess.id + ":" + a0) || !!((sess.work || {})[a0] || {}).gsaBusy; };
/* 重新整理前還在批改的錄音：從這台裝置的暫存拿回來再送（同一段錄音後端只批一次、只扣一次額度）；錄音不在了才請學生重錄 */
const GSA_RES = new Set();
function gsaResume(sess, i) {
  const key = sess.id + ":" + i, w = sess.work[i]; if (GSA_BUSY.has(key) || GSA_RES.has(key)) return;
  const a = sess.ans[i]; if (a && a.resp && a.resp.ai) { w.gsaBusy = false; return; }
  GSA_RES.add(key);
  recLocal(sess.id, i).then(b => { GSA_RES.delete(key); if (GSA_BUSY.has(key)) return; if (b) gsaRun(sess, i, b); else { w.gsaBusy = false; w.gsaErr = "lost"; save(true); if (S === sess && view === "quiz") rerenderKeep(); } });
}
const gsaPending = sess => new Set([...GSA_BUSY.keys()].filter(k => k.startsWith(sess.id + ":")).concat(Object.keys(sess.work || {}).filter(k => (sess.work[k] || {}).gsaBusy).map(k => sess.id + ":" + k))).size;
function gsaErrText(e, t) {
  if (e === "ai paused") return "🛠️ AI 批改系統維護中，暫時無法使用。錄音暫時留在這台裝置，" + (S && S.mock ? "直接繼續作答、交卷就可以。" : "先對照下面的原句／參考回答自評。");
  if (AI_LIMITS[e]) return aiLimitText(e, t) + (S && S.mock ? "" : "可以先自評。");
  return e === "lost" ? "重新整理時錄音沒有留下來，請重新作答再錄一次。" : e === "busy" ? "AI 批改的人太多，請稍後再試，或先自評。"
    : e === "offline" ? "目前沒有連線到批改伺服器，請先自評。" : e === "timeout" ? "AI 批改等太久了，可以再試一次或先自評。" : "AI 批改沒有完成，可以再試一次或先自評。";
}

/* ---------- 畫面 ---------- */
const gsaCol = v => v >= 5 ? "var(--good)" : v >= 4 ? "var(--sp-ok)" : v >= 3 ? "var(--gold)" : v >= 2 ? "var(--sp-warn)" : "var(--bad)";
function gsaMeter(lv, label, desc) {
  return `<div class="sp-meter"><div class="sp-num" style="color:${gsaCol(lv)}">${lv}<span>/ 5</span></div><div style="min-width:0;flex:1">
  <div class="sp-pips">${[1, 2, 3, 4, 5].map(k => `<i style="${k <= lv ? `background:${gsaCol(lv)}` : ""}"></i>`).join("")}</div>
  <div class="sp-lab">${esc(label)}</div>${desc ? `<div class="sp-desc">${esc(desc)}</div>` : ""}</div></div>`;
}
const gsaNum = x => Number(x) || 0;   // AI 回傳的數字一律轉成數字再放進畫面（不信任回應內容）
function gsaChips(ai, kind) {
  const m = ai.m || {}, c = [];
  if (m.speech !== undefined) c.push(`🎙️ 說了 ${gsaNum(m.speech)} 秒`);
  const wpm = gsaNum(ai.wpm); if (kind === "read" && wpm) c.push(`⏩ 每分鐘 ${wpm} 字${wpm < 90 ? "・偏慢" : wpm > 170 ? "・偏快" : ""}`);
  if (kind !== "answer" && ai.acc !== undefined) c.push(`🎯 唸到 ${gsaNum(ai.acc)}%`);
  if (m.pauses !== undefined) c.push(`⏸️ 停頓 ${gsaNum(m.pauses)} 次${gsaNum(m.longest) >= 1.5 ? `（最長 ${gsaNum(m.longest)} 秒）` : ""}`);
  if (kind === "answer" && gsaNum(m.onset) >= 3) c.push(`⌛ ${gsaNum(m.onset)} 秒後才開口`);
  return c.length ? `<div class="sp-chips">${c.map(x => `<span>${x}</span>`).join("")}</div>` : "";
}
const gsaTag = code => `<span class="sp-code ${gsaKind(code)}">${esc(GSA_CODE[code] || code)}</span>`;
/* 原句：漏掉或唸錯的字畫底線（前端重新比對一次，標出位置） */
function gsaMarkTarget(text, said) {
  const toks = String(text).split(/\s+/), norm = t => typeof gsNormWord === "function" ? gsNormWord(t) : t.toLowerCase().replace(/[^a-z']/g, "");
  const T = toks.map(norm), A = String(said || "").split(/\s+/).map(norm).filter(Boolean), n = T.length, m = A.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = T[i] && T[i] === A[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hit = new Set(); let i = 0, j = 0;
  while (i < n && j < m) { if (T[i] && T[i] === A[j]) { hit.add(i); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  return toks.map((t, k) => !T[k] || hit.has(k) || /\d/.test(t) ? esc(t) : `<span class="sp-miss" title="漏掉或沒唸清楚">${esc(t)}</span>`).join(" ");
}
function gsaShortHTML(q, ai) {
  const sub = GSA_SUB[q.mode], lv = Number(ai.level) || 0, rub = RUBRICS[q.gi ? "is" : sub === "answer" ? "gg" : "gp"];
  const desc = q.gi && typeof GIA_PIC !== "undefined" ? GIA_PIC.judge(lv) : (rub.levels.find(x => x[0] === lv) || [])[1] || "";   // 中級官方描述是整份口說的，單題只顯示簡短說明
  let h = `<div class="sp-card" style="--lv:${gsaCol(lv)}"><div class="eyebrow">🤖 AI 依英檢${q.gi ? `中級官方標準・整體級分（${q.secs} 秒題）` : `官方標準・${sub === "answer" ? "文法、字彙" : "發音、語調和流利度"}`}</div>${gsaMeter(lv, sub === "answer" ? (ai.answered === false ? "沒有回答到問題" : "回答問題") : "複誦", desc)}${gsaChips(ai, sub)}`;
  if (ai.comment) h += `<div class="sp-say">${esc(ai.comment)}</div>`;
  if (sub === "repeat" && ai.transcript) h += `<div class="sp-line"><span class="sp-k">原句</span><span>${gsaMarkTarget(q.text, ai.transcript)}</span></div><div class="sp-line"><span class="sp-k">你說</span><span class="muted">${esc(ai.transcript)}</span></div>`;
  if (sub === "answer") {
    if (ai.transcript) h += `<div class="sp-line"><span class="sp-k">你說</span><span>${esc(ai.transcript)}</span></div>`;
    aiErrList(ai).forEach(e => { h += `<div class="sp-fix">${gsaTag(errType(e))}<div>${typeof tsaDiff === "function" ? tsaDiff(e.original, e.corrected) : `<s>${esc(e.original)}</s> → <b>${esc(e.corrected)}</b>`}<div class="muted">${esc(e.why)}</div></div></div>`; });
  }
  (ai.problems || []).forEach(p => { h += `<div class="sp-fix">${gsaTag(p.code)}<div><b>${esc(p.word)}</b><div class="muted">${esc(p.tip)}</div></div></div>`; });
  if (sub === "answer" && ai.better) h += `<div class="sp-better"><div class="sp-k">💬 可以這樣說</div><div>${esc(ai.better)}</div></div>`;
  if (ai.tip) h += `<div class="sp-tip">📌 ${esc(ai.tip)}</div>`;
  return h + `</div>`;
}
/* 朗讀：逐段燈號＋問題字上色＋三個優先改進 */
function gsaReadHTML(g, ai, s0, gi) {
  const lv = Number(ai.level) || 0, desc = (RUBRICS[gi ? "is" : "gp"].levels.find(x => x[0] === lv) || [])[1] || "", words = ai.words || [];
  const mark = t => { let h = esc(t); words.forEach((w, k) => { if (!w.word || /^\d/.test(w.word) && !t.includes(w.word)) return; const re = new RegExp(`(^|[^A-Za-z'])(${w.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})(?![A-Za-z'])`, "i");
    h = h.replace(re, (m, a, b) => `${a}<span class="sp-w ${gsaKind(w.code)}" title="${esc((w.heard ? `聽起來像「${w.heard}」・` : "") + w.tip)}">${b}<sup>${k + 1}</sup></span>`); }); return h; };
  let h = `<div class="sp-card" style="--lv:${gsaCol(lv)}"><div class="eyebrow">🤖 AI 依英檢${gi ? "中級官方標準・整體級分" : "官方標準・發音、語調和流利度"}</div>${gsaMeter(lv, gi ? "朗讀短文" : "朗讀句子與短文", desc)}${gsaChips(ai, "read")}
  ${ai.diagnosis ? `<div class="sp-say">🎯 ${esc(ai.diagnosis)}</div>` : ""}${lv < 5 && ai.nextLevel ? `<div class="sp-up">⬆️ <b>要拿到 ${lv + 1} 級分：</b>${esc(ai.nextLevel)}</div>` : ""}
  ${(ai.strengths || []).length ? `<div class="sp-good">👍 ${ai.strengths.map(esc).join("　")}</div>` : ""}</div>`;
  h += `<div class="sp-sec"><h4>逐句檢查</h4><div class="muted" style="font-size:12.5px">🟢 唸得好　🟡 小問題　🔴 要改　⚪ 沒唸到・畫線的字，號碼對應下面的說明</div><div class="sp-segs">${g.passage.map((t, k) => {
    const s = (ai.segments || []).find(x => x.n === k + 1) || { status: "ok", intonation: "na", note: "" }, st = GSA_SEG[s.status] || GSA_SEG.ok;
    return `<div class="sp-seg ${st[0]} ${k === g.passage.length - 1 ? "psg" : ""}"><span class="sp-dot" title="${st[1]}"></span><span class="tag">${s0 + k + 1}</span><div style="min-width:0"><div>${mark(t)}</div>
    ${s.note || GSA_TONE[s.intonation] ? `<div class="sp-note">${GSA_TONE[s.intonation] ? `<b>${GSA_TONE[s.intonation]}</b>　` : ""}${esc(s.note || "")}</div>` : ""}</div></div>`; }).join("")}</div>
  ${words.length ? `<ol class="sp-wlist">${words.map(w => `<li>${gsaTag(w.code)}<div><b>${esc(w.word)}</b>${w.heard && w.heard.toLowerCase() !== String(w.word).toLowerCase() ? `<span class="muted">　聽起來像「${esc(w.heard)}」</span>` : ""}<div class="muted">${esc(w.tip)}</div></div></li>`).join("")}</ol>` : ""}</div>`;
  if ((ai.fixes || []).length) h += `<div class="sp-sec"><h4>先改這三件事</h4><div class="sp-fixes">${ai.fixes.slice(0, 3).map((f, k) => `<div class="sp-pri ${gsaKind(f.code)}"><b><span class="tnum">${k + 1}</span>${esc(f.title)}</b><div>${esc(f.how)}</div></div>`).join("")}</div></div>`;
  if ((ai.drill || []).length) h += `<div class="sp-sec"><h4>跟讀練習</h4><div class="muted" style="font-size:12.5px">先聽一次示範朗讀，再把這幾個字詞慢慢唸 3 遍、放回句子裡唸一次。</div><div class="sp-drill">${ai.drill.map(d => `<span class="sp-dw">${esc(d)}</span>`).join("")}</div></div>`;
  if (ai.transcript) h += `<details class="pfold" data-key="gsa-tr-${s0}"><summary><span>📝 AI 聽到的內容</span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary><div class="ptext muted" style="font-size:15px;margin-top:8px">${esc(ai.transcript)}</div></details>`;
  return h;
}
/* 作答頁（練習）：批改中、結果、失敗 */
function gsaQuizHTML(q, i) {
  const span = gsaSpan(S, i), a = S.ans[span[0]], w = S.work[span[0]] || {};
  if (gsaBusy(S, i)) return `<div class="ai-busy glass"><span class="ai-spin"></span><div><b>AI 正在聽你的錄音…</b><div class="muted" style="font-size:13px">${q.mode === "g-read" || q.mode === "i-read" ? "朗讀會逐句檢查，大約 15～35 秒" : q.mode === "interview" || q.mode === "i-pic" ? `依${q.gi ? "全民英檢" : " ETS "}官方量表詳細批改，大約 15～35 秒` : "大約 5～10 秒"}</div></div></div>`;
  if (a && a.resp && a.resp.ai) return gsaRudeHTML(a.resp.ai) + (!q.gept && !q.gi ? tsaHTML(q, a.resp.ai) : q.mode === "i-pic" ? tsaIvHTML(q, a.resp.ai, GIA_PIC) : gsRead(q) ? gsaReadHTML(getQ(i).group, a.resp.ai, span[0], q.gi) : gsaShortHTML(q, a.resp.ai));
  if (w.gsaErr) return `<div class="sp-err">${esc(gsaErrText(w.gsaErr, w.gsaErrT))}${w.gsaErr !== "offline" && w.gsaErr !== "lost" && w.gsaErr !== "ai paused" && !(S && S.mock) ? ` <button class="btn sm" data-act="gsa-retry">再試一次</button>` : ""}</div>`;
  return "";
}
/* 錄音裡有髒話、歧視字眼（後端判斷，rude）：這題 0 分 */
const gsaRudeHTML = ai => ai && ai.rude ? `<div class="sp-err">⚠️ 錄音裡有不適當的內容，這題以 0 分計${gsaNum(ai.orig) > 0 ? `（不算這點的話，AI 原本評 ${gsaNum(ai.orig)} 分）` : ""}。下面的修改建議照常可以參考；請用正式考試會用的方式回答，老師也看得到這段錄音和文字。</div>` : "";
const gsaHasAi = i => { const a = S.ans[gsaSpan(S, i)[0]]; return !!(a && a.resp && a.resp.ai); };

/* ---------- 解析頁（每題） ---------- */
function gsaReviewHTML(q, a, att, i) { return a && a.resp && a.resp.ai ? gsaRudeHTML(a.resp.ai) + gsaReviewBody(q, a, att, i) : ""; }
function gsaReviewBody(q, a, att, i) {
  if (!q.gept && !q.gi) return tsaHTML(q, a.resp.ai);
  if (q.mode === "i-pic") return tsaIvHTML(q, a.resp.ai, GIA_PIC);
  if (gsRead(q)) { const span = gsaSpan(att, i); return span[0] === i ? gsaReadHTML(getQ(i, att).group, a.resp.ai, i) : `<div class="muted" style="font-size:13.5px">朗讀 6 題一起批改，詳細回饋在第 ${span[0] + 1} 題。</div>`; }
  return gsaShortHTML(q, a.resp.ai);
}

/* ---------- 整份口說（模擬卷）：官方換算＋總回饋 ---------- */
function gsaItems(att) {
  const out = [];
  (att.qs || []).forEach((_, i) => {
    const X = getQ(i, att), a = (att.ans || {})[i]; if (!X || !X.q.gept || X.q.type !== "speak") return;
    if (X.group && gsaSpan(att, i)[0] !== i) return;
    const ai = a && a.resp && a.resp.ai, kind = GSA_SUB[X.q.mode];
    out.push({ i, kind, done: !!ai, level: ai ? Number(ai.level) || 0 : 0, pron: ai ? (kind === "answer" ? Number(ai.pron) || 0 : Number(ai.level) || 0) : 0, ai, q: X.q });
  });
  return out;
}
/* 整份口說能不能估總分（2026-12-25，初級、中級、托福、雅思共用；規則同 scoring.js 的 scoreScope）：
   正式卷沒作答的題目算 0 分；隨機組卷有題目沒做就不估。AI 失敗、還沒評分的回傳 null；自評或老師評分的用那個分數 */
function spkFill(att, items) {
  const mock = items.length > 0 && items.every(x => { const X = getQ(x.i, att); return !!(X && X.bank && X.bank.fixed); }), out = [];
  for (const x of items) {
    if (x.done) { out.push(x); continue; }
    const a = (att.ans || {})[x.i];
    if (a && (a.tmark || a.resp && typeof a.resp.level === "number")) { const X = getQ(x.i, att), v = ptsOf(X.q, X.bank, a); out.push(Object.assign({}, x, { level: v, pron: v })); }
    else if (!a && mock && !lateOn(att, x.i)) out.push(Object.assign({}, x, { level: 0, pron: 0, blank: true }));
    else return null;
  }
  return out;
}
const spkWhy = items => { const b = items.filter(x => x.blank).length; return b ? `有 ${b} 題沒有作答，照正式考試算 0 分。` : ""; };
const spkPart = (items, att) => { const none = items.filter(x => !(att.ans || {})[x.i] && !lateOn(att, x.i)).length, done = items.filter(x => x.done).length;
  return none ? `這次 ${items.length} 題裡有 ${none} 題沒做，所以不換算成績。` : `AI 已批改 ${done} / ${items.length} 題，全部批完才換算成績。`; };
function gsaEstimate(items) {
  const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null, half = x => Math.round(x * 2) / 2;
  const p = ["repeat", "read", "answer"].map(k => avg(items.filter(x => x.kind === k).map(x => x.pron))).filter(x => x !== null), g = avg(items.filter(x => x.kind === "answer").map(x => x.level));
  if (!p.length || g === null) return null;
  const c1 = half(avg(p)), c2 = half(g); return { c1, c2, score: Math.round((c1 + c2) * 10) };
}
/* 交卷前：等背景批改完，再請 AI 寫總回饋（存在第一題口說的答案裡，跟著成績上傳） */
async function gsaReport(sess) {
  if (typeof aiPausedNow === "function" && aiPausedNow()) return;   // AI 維護中：不寫總回饋
  const items = gsaItems(sess); if (!items.length || items.some(x => !x.done)) return;
  const first = sess.ans[items[0].i]; if (!first || first.resp.report) return;
  const est = gsaEstimate(items); if (!est) return;
  const sum = items.map((x, k) => ({ n: x.i + 1, part: x.kind, level: x.level, pron: x.pron, said: String(x.ai.transcript || "").slice(0, 200),
    problems: (x.ai.problems || x.ai.words || []).map(p => (GSA_CODE[p.code] || "") + "：" + (p.word || "")).slice(0, 5), errors: (x.ai.errors || []).map(e => (GSA_CODE[errType(e)] || "") + "：" + e.original + " → " + e.corrected).slice(0, 3), note: x.ai.comment || x.ai.diagnosis || "" }));
  try {
    const payload = { action: "aigrade", kind: "gept-speak", sub: "report", name: sess.who, code: store.codes[sess.who] || "", items: sum, est };
    if (!payload.code && store.teacherCode) payload.teacherCode = store.teacherCode;
    const r = await aiSend(payload, 60000);
    first.resp.report = Object.assign({ est }, r.result); save(true);
  } catch (e) { first.resp.report = { est, err: true }; }
}
function gsaReportHTML(att) {
  const items = gsaItems(att); if (!items.length) return typeof giaItems === "function" && giaItems(att).length ? giaReportHTML(att) : typeof tsaReportHTML === "function" ? tsaReportHTML(att) : "";
  const done = items.filter(x => x.done), fill = spkFill(att, items), est = fill ? gsaEstimate(fill) : null;
  const rep = (att.ans[items[0].i] || {}).resp && att.ans[items[0].i].resp.report;
  const full = items.length === 13;
  if (!done.length) return "";
  let h = `<div class="glass card sp-report"><div class="section-h" style="margin:0"><h2>🎙️ 英檢口說成績（AI 估算）</h2>${est && full ? `<span class="tag" style="background:${est.score >= 80 ? "var(--good)" : "var(--bad)"};color:#fff">${est.score} / 100・${est.score >= 80 ? "達到通過標準" : "未達通過標準"}</span>` : ""}</div>`;
  if (est) h += `<div class="sp-dials">${[["發音、語調和流利度", est.c1, "看三個部分"], ["文法、字彙", est.c2, "看回答問題"]].map(([n, v, s]) => `<div class="sp-dial"><div class="sp-ring" style="--p:${v / 5 * 100};--c:${gsaCol(Math.floor(v))}"><b>${v}</b></div><div><b>${n}</b><div class="muted" style="font-size:12.5px">${s}・滿分 5</div></div></div>`).join("")}
    <div class="sp-dial"><div class="sp-ring" style="--p:${est.score};--c:${est.score >= 80 ? "var(--good)" : "var(--bad)"}"><b>${est.score}</b></div><div><b>百分制</b><div class="muted" style="font-size:12.5px">(兩項相加) × 10・80 分通過</div></div></div></div>`;
  else h += `<div class="muted">${spkPart(items, att)}</div>`;
  h += `<div class="sp-parts">${items.map(x => `<span class="sp-pc ${x.kind}" title="${esc(x.q.text || "")}" style="--c:${x.done ? gsaCol(x.kind === "answer" ? x.level : x.pron) : "var(--ink-3)"}">${x.kind === "read" ? `${x.i + 1}–${x.i + 6}` : x.i + 1}<b>${x.done ? (x.kind === "answer" ? x.level : x.pron) : "–"}</b></span>`).join("")}</div>
  <div class="muted" style="font-size:12px">每格是一題的 AI 級分（複誦、朗讀看發音語調流利度；回答問題看文法字彙）。</div>`;
  if (rep && !rep.err) {
    h += `<div class="sp-say">🎯 ${esc(rep.oneLine || "")}</div><div class="sp-two"><div><b>🗣️ 發音、語調、流利度</b><div>${esc(rep.c1 || "")}</div></div><div><b>🧩 文法、字彙</b><div>${esc(rep.c2 || "")}</div></div></div>`;
    if ((rep.strengths || []).length) h += `<div class="sp-good">👍 ${rep.strengths.map(esc).join("　")}</div>`;
    h += `<div class="sp-sec"><h4>先改這三件事</h4><div class="sp-fixes">${(rep.priorities || []).slice(0, 3).map((p, k) => `<div class="sp-pri"><b><span class="tnum">${k + 1}</span>${esc(p.title)}</b><div class="muted">${esc(p.why)}</div><div>${esc(p.how)}</div></div>`).join("")}</div></div>`;
    if ((rep.week || []).length) h += `<details class="pfold" data-key="sp-week-${esc(att.id)}"><summary><span>📅 接下來一週每天練</span>${I.chevR.replace("<svg", '<svg width="16" height="16"')}</summary><ol style="margin:8px 0 0;padding-left:22px">${rep.week.map(x => `<li>${esc(x)}</li>`).join("")}</ol></details>`;
  }
  h += `<div class="muted" style="font-size:12px">官方是兩位評分老師各給 0～5 級分後平均；這裡依 AI 對每題的評分估算：（一）＝複誦、朗讀、回答問題三部分各自平均後再平均，（二）＝回答問題平均，各取到 0.5。${fill ? spkWhy(fill) : ""}${full ? "" : "這次不是完整的 18 題，估算僅供參考。"}每題的回饋在下方解析裡。</div></div>`;
  return h;
}

/* 交卷：口說 AI 還在批改就先等（模擬卷再整理總回饋），不然 AI 分數來不及跟著成績上傳 */
/* 「不等了」：直接走原本的交卷確認（太短的作文、空白的題目照樣提醒） */
let askFinishPlain = () => { };
{ const ask0 = askFinish; askFinishPlain = ask0;
  askFinish = function () {
    if (!S || !S.qs.some((_, i) => { const y = getQ(i); return y && y.q.type === "speak"; })) return ask0();
    const lvl = gsaItems(S).length ? "e" : giaItems(S).length ? "i" : typeof ieSpeakItems === "function" && ieSpeakItems(S).length ? "ie" : "t", gept = lvl === "e" || lvl === "i";
    const items = () => lvl === "e" ? gsaItems(sess) : lvl === "i" ? giaItems(sess) : lvl === "ie" ? ieSpeakItems(sess) : tsaItems(sess), report = () => lvl === "e" ? gsaReport(sess) : lvl === "i" ? giaReport(sess) : lvl === "ie" ? ieltsReport(sess) : tsaReport(sess);
    const sess = S; if (typeof aiResume === "function") aiResume(sess);
    const tick = async () => {
      if (S !== sess || !document.getElementById("gsa-wait")) return;   // 按了「先不交卷」：停在作答頁
      const left = gsaPending(sess);
      if (left) { const p = document.getElementById("gsa-left"); if (p) p.textContent = left; setTimeout(tick, 600); return; }
      if (sess.mock) { const p = document.getElementById("gsa-msg"); if (p) p.textContent = "正在整理整份口說的總回饋…"; await report(); }
      if (S === sess && document.getElementById("gsa-wait")) { closeSheet(); ask0(); }
    };
    const its = items();
    if (!gsaPending(sess) && !(sess.mock && its.length && its.every(x => x.done) && !(sess.ans[its[0].i].resp || {}).report)) return ask0();
    sheet(`<div id="gsa-wait"><h3>🎙️ AI 正在批改口說</h3><p class="muted" id="gsa-msg" style="margin:0 0 12px">還有 <b id="gsa-left">${gsaPending(sess)}</b> 題在批改，完成後會自動交卷。</p><div class="ai-busy" style="margin-bottom:12px"><span class="ai-spin"></span><div class="muted" style="font-size:13px">${sess.qs.some((_, k) => { const y = getQ(k, sess); return y && y.q.ielts && y.q.type === "speak"; }) ? "每題約 10～40 秒" : gept ? "短題約 3～5 秒、朗讀約 15～35 秒" : "複述約 3～5 秒、訪談約 15～30 秒"}</div></div><p class="muted" style="font-size:13px;margin:0 0 12px">不等的話，還沒批完的題目先記 0 分，批完會自動補上分數。</p>
    <div class="row" style="justify-content:flex-end;flex-wrap:wrap"><button class="btn" data-act="wait-cancel">先不交卷</button><button class="btn" data-act="gsa-skip">不等了，直接交卷</button></div></div>`);
    waitLock();
    tick();
  };
}
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]"); if (!el) return;
  const a = el.dataset.act;
  if (a === "gsa-skip") { closeSheet(); if (S) askFinishPlain(); }
  if (a === "gsa-retry" && S) { const sess = S, a0 = gsaSpan(sess, sess.idx)[0]; (GSP && GSP.blob ? Promise.resolve(GSP.blob) : recLocal(sess.id, a0)).then(b => b ? gsaRun(sess, a0, b) : toast("這段錄音已經不在了，請按「重新作答」再錄一次")); }
});

