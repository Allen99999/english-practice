/* ===== 雅思 IELTS（電腦考）作答畫面（2026-12-20） =====
   聽力一個 Part、閱讀一篇文章整組一頁：題組照 set 分段（Questions 1–6 填空、7–10 選擇…），和電腦考一樣邊聽邊看、直接在畫面上打字或點選。
   題號照正式考試：聽力、閱讀各自從 1 編到 40（Choose TWO 算 2 題）。
   練習：選擇題點了就公布對錯；填空打好按「確認填空」。正式模擬卷（S.blind）：離開這一頁就自動存，交卷後才公布。 */
const ieG = X => !!(X && X.group && X.group.ielts);
const ieQ = X => !!(X && (X.q.ielts || ieG(X)));
/* 這一題在同一科（聽力／閱讀）裡是第幾題（Choose TWO 佔兩個號碼） */
function ieNo(i, sess = S) {
  const X = getQ(i, sess); if (!ieQ(X)) return null;
  const sk = ((X.group ? X.group.tag : X.q.tag) || "")[0];
  let n = 1;
  for (let k = 0; k < i; k++) { const Y = getQ(k, sess); if (!ieQ(Y) || ((Y.group ? Y.group.tag : Y.q.tag) || "")[0] !== sk) continue; n += Y.q.span || 1; }
  return n;
}
const ieNoTxt = (i, sess = S) => { const n = ieNo(i, sess), X = getQ(i, sess); return n == null ? null : X.q.span ? `${n}–${n + X.q.span - 1}` : String(n); };

/* 題號：雅思一律照正式考試的號碼（題目卡上方「第 1–10 題」、每小題前的號碼） */
const _ieOffNo = offNo;
offNo = function (i, sess = S) { const X = getQ(i, sess); if (ieQ(X) && X.q.type !== "essay" && X.q.type !== "speak") return ieNoTxt(i, sess); return _ieOffNo(i, sess); };
const _ieOffOrig = offOrig;
offOrig = function (i, sess = S) { return ieQ(getQ(i, sess)) ? "" : _ieOffOrig(i, sess); };
/* 整組一頁：聽力一個 Part、閱讀一篇 */
const _ieLg = lgPage, _ieRg = rgPage;
lgPage = function (i) { const X = getQ(i); if (ieG(X)) return X.group.kind === "listening"; return _ieLg(i); };
rgPage = function (i) { const X = getQ(i); if (ieG(X)) return X.group.kind === "article"; return _ieRg(i); };

/* ---------- 判分 ---------- */
/* Choose TWO：每選對一個字母 1 分（IN EITHER ORDER），最多選兩個 */
const _ieMsel = mselPts;
mselPts = function (q, resp) { if (!q.ielts) return _ieMsel(q, resp); const r = (resp || []).slice(0, q.pick || 2); return r.filter(k => q.ans.includes(k)).length; };
/* 填空：拼字要對、大小寫不計；超過字數限制不給分 */
function ieWords(s) { const t = String(s || "").trim().split(/\s+/).filter(Boolean); return { words: t.filter(w => !/^[\d.,:/£$%-]+$/.test(w)).length, nums: t.filter(w => /\d/.test(w)).length }; }
function ieOver(q, resp) {   // AND/OR A NUMBER：字數另外可以加一個數字；沒寫的話數字也算一個字
  if (!q.lim) return false; const c = ieWords(resp), L = q.lim;
  return L.num ? (c.words > L.words || c.nums > 1) : (c.words + c.nums > Math.max(L.words, 1));
}
const _ieGap = gapPts;
gapPts = function (q, resp) { if (!q.ielts) return _ieGap(q, resp); if (ieOver(q, resp)) return 0; const n = x => gapNorm(String(x).replace(/[£$€]/g, " ")), r = n(resp); return r && q.ans.some(x => n(x) === r) ? 1 : 0; };   // 題目已經印了 £，學生再寫一次不扣分
const _ieCorrect = correctText;
correctText = function (q) { if (q.ielts && q.type === "gap") return q.key; return _ieCorrect(q); };

/* ---------- 正式考模式：離開這一頁時整組自動存 ---------- */
const _ieAuto = autoSave;
autoSave = function (i, force) { const X = S && getQ(i); if (ieG(X)) { groupIdx(X.group).forEach(j => _ieAuto(j, force)); return; } return _ieAuto(i, force); };

/* ---------- 畫面 ---------- */
function ieInstr(t) { return esc(t || "").replace(/\b(ONE|TWO|THREE|FOUR|NO MORE THAN|ONLY|AND\/OR A NUMBER|A NUMBER|TRUE|FALSE|NOT GIVEN|YES|NO|IN EITHER ORDER|IN ANY ORDER)\b/g, "<b>$1</b>").replace(/\n/g, "<br>"); }
function ieGapIn(j) {
  const X = getQ(j), q = X.q, a = S.ans[j], w = S.work[j] || {}, show = a && !S.blind;
  const v = a ? a.resp : (w.val || ""), cls = show ? (a.correct ? " right" : " wrong") : "";
  return `<span class="ie-gap${cls}"><b class="ie-n">${esc(ieNoTxt(j))}</b><input class="ie-in" data-j="${j}" value="${esc(v || "")}" ${show ? "readonly" : ""} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="第 ${esc(ieNoTxt(j))} 題">${show && !a.correct ? `<span class="ie-key">${I.check}${esc(q.key)}</span>` : ""}</span>`;
}
/* 從字詞清單選：下拉選單（A、B、C…） */
function ieSelIn(j) {
  const X = getQ(j), q = X.q, a = S.ans[j], show = a && !S.blind, cur = a ? a.resp : null, cls = show ? (a.correct ? " right" : " wrong") : "";
  return `<span class="ie-gap${cls}"><b class="ie-n">${esc(ieNoTxt(j))}</b><select class="ie-sel" data-j="${j}" ${show ? "disabled" : ""} aria-label="第 ${esc(ieNoTxt(j))} 題"><option value="">—</option>${q.lab.map((L, k) => `<option value="${k}" ${cur === k ? "selected" : ""}>${L}</option>`).join("")}</select>${show && !a.correct ? `<span class="ie-key">${I.check}${q.lab[q.ans]}</span>` : ""}</span>`;
}
function ieLine(l, js, k) {
  return esc(l).replace(/\[\[\]\]/g, () => { const j = js[k.n++]; return j === undefined ? "____" : getQ(j).q.type === "gap" ? ieGapIn(j) : ieSelIn(j); });
}
/* 圖片標示題：圖上的空白框標上這次的題號（題號依組卷而不同，所以不畫進圖裡） */
function ieFigNo(s, js) {
  return `<div class="limg ie-fig" style="margin-bottom:12px;max-width:760px"><div class="ie-figw"><img src="${esc(s.img)}" alt="題目附圖" data-err="limg">${s.gapPos.map((p, x) => js[x] === undefined ? "" : `<b class="ie-fn" style="left:${+p[0]}%;top:${+p[1]}%">${esc(ieNoTxt(js[x]))}</b>`).join("")}</div><button class="zbtn" data-zoom="${esc(s.img)}" aria-label="放大圖片">${I.zoom || "⤢"} 放大</button></div>`;
}
function ieGapHTML(s, js) {
  const k = { n: 0 }; let h = !s.img ? "" : s.gapPos ? ieFigNo(s, js) : figHTML(s.img, "題目附圖", 760);
  if (s.t === "wlist") h += `<div class="ie-box">${s.box ? `<div class="ie-box-t">${esc(s.box)}</div>` : ""}<div class="ie-wl">${s.opts.map((o, x) => `<div class="ie-bo"><b>${IE_L[x]}</b><span data-ctx>${wrapWords(o, S.words)}</span></div>`).join("")}</div></div>`;
  h += s.title ? `<div class="ie-ttl">${esc(s.title)}</div>` : "";
  if (s.form === "table") {
    const rows = s.lines.map(l => l.split(/\s*\|\s*/));
    h += `<div class="ie-tw"><table class="ie-tab">${rows.map((r, ri) => `<tr>${r.map(c => ri === 0 ? `<th>${esc(c)}</th>` : `<td>${ieLine(c, js, k)}</td>`).join("")}</tr>`).join("")}</table></div>`;
  } else if (s.form === "flow") {
    h += `<div class="ie-flow">${s.lines.map((l, x) => `${x ? `<div class="ie-arrow">↓</div>` : ""}<div class="ie-step">${ieLine(l, js, k)}</div>`).join("")}</div>`;
  } else {
    h += `<div class="ie-notes ie-${esc(s.form || "notes")}">${s.lines.map(l => { const m = /^(#+|-|\*)\s+(.*)$/.exec(l);
      if (m && m[1][0] === "#") return `<div class="ie-h">${ieLine(m[2], js, k)}</div>`;
      return `<div class="ie-l${m ? " ie-b" : ""}">${ieLine(m ? m[2] : l, js, k)}</div>`; }).join("")}</div>`;
  }
  return h;
}
function ieFb(j) { const a = S.ans[j]; return a && !S.blind ? feedbackHTML(getQ(j), a) : ""; }
/* 配對、地圖：每題一列，點字母 */
function ieLetHTML(j, s) {
  const X = getQ(j), q = X.q, a = S.ans[j], show = a && !S.blind, cur = a ? a.resp : null;
  return `<div class="lsub ie-mrow" data-i="${j}"><div class="lsub-no">${esc(ieNoTxt(j))}</div><div class="ie-mi"><div class="stem" data-ctx>${wrapWords(q.stem, S.words)}</div>
  <div class="ie-lets">${q.opts.map((o, k) => { let c = "ie-let"; if (cur === k) c += " picked"; if (show) { if (k === q.ans) c += " right"; else if (cur === k) c += " wrong"; }
    return `<button class="${c}" data-act="opt" data-k="${k}" ${show ? 'aria-disabled="true"' : ""} aria-pressed="${cur === k}" title="${esc(s.t === "map" ? IE_L[k] : o)}">${(q.lab || IE_L)[k]}</button>`; }).join("")}</div></div>${ieFb(j)}</div>`;
}
/* Choose TWO */
function iePickHTML(j) {
  const X = getQ(j), q = X.q, a = S.ans[j], show = a && !S.blind, pick = a ? (a.resp || []) : ((S.work[j] || {}).picks || []);
  return `<div class="lsub" data-i="${j}"><div class="lsub-no">${esc(ieNoTxt(j))}</div><div class="stem" data-ctx>${wrapWords(q.stem, S.words)}</div>
  <div class="opts msel">${q.opts.map((o, k) => { let c = "opt" + (pick.includes(k) ? " picked" : ""); if (show) { if (q.ans.includes(k)) c += " right"; else if (pick.includes(k)) c += " wrong"; }
    return `<div class="${c}" data-k="${k}"><button class="opt-main" data-act="ie-pick" data-j="${j}" data-k="${k}" ${show ? 'aria-disabled="true"' : ""}><span class="letter">${pick.includes(k) ? I.check : IE_L[k]}</span><span class="txt" data-ctx>${wrapWords(o, S.words)}</span></button></div>`; }).join("")}</div>
  ${show ? ieFb(j) : S.blind ? "" : `<div class="row"><button class="btn primary" data-act="ie-pick-ok" data-j="${j}" ${pick.length === (q.pick || 2) ? "" : "disabled"}>確認</button><span class="muted" style="font-size:13px">選 ${q.pick || 2} 個</span></div>`}</div>`;
}
function ieltsBody(X, i) {
  const g = X.group, idx = groupIdx(g).sort((x, y) => x - y);
  let h = "";
  (g.sets || []).forEach((s, si) => {
    const js = idx.filter(j => getQ(j).q.set === si); if (!js.length) return;
    const last = getQ(js[js.length - 1]).q, n0 = ieNo(js[0]), n1 = ieNo(js[js.length - 1]) + (last.span || 1) - 1;
    h += `<section class="ie-set"><div class="ie-qh">${n1 > n0 ? `Questions ${n0}–${n1}` : `Question ${n0}`}</div><div class="ie-instr">${ieInstr(s.instr)}</div>`;
    if (s.t === "gap" || s.t === "wlist") h += ieGapHTML(s, js);
    else if (s.t === "pick") h += js.map(iePickHTML).join("");
    else if (s.t === "match" || s.t === "map" || s.t === "head") {
      if (s.t === "map" && s.img) h += figHTML(s.img, "地圖／平面圖", 720);
      if (s.t !== "map" && !s.opts.every(o => String(o).length === 1)) h += `<div class="ie-box">${s.box ? `<div class="ie-box-t">${esc(s.box)}</div>` : ""}${s.opts.map((o, k) => `<div class="ie-bo"><b>${(s.t === "head" ? IE_ROMAN : IE_L)[k]}</b><span data-ctx>${wrapWords(o, S.words)}</span></div>`).join("")}</div>`;
      h += js.map(j => ieLetHTML(j, s)).join("");
    } else h += js.map(j => { const Xj = getQ(j), aj = S.blind ? null : S.ans[j];
      return `<div class="lsub" data-i="${j}"><div class="lsub-no">${esc(ieNoTxt(j))}</div>${questionBody(Xj, j, aj, false)}${aj ? feedbackHTML(Xj, aj) : ""}</div>`; }).join("");
    h += `</section>`;
  });
  if (!S.blind) {
    const open = idx.filter(j => getQ(j).q.type === "gap" && !S.ans[j]);
    if (open.length) h += `<div class="row ie-check"><button class="btn primary" data-act="ie-check">確認填空答案</button><span class="muted" style="font-size:13px">還有 ${open.length} 格沒確認；空白的格子不會送出</span></div>`;
  }
  return h;
}
/* 閱讀文章：段落有字母（Matching information／headings 用） */
function ieArticleHTML(X) {
  const g = X.group, cut = typeof qsCut === "function" ? qsCut(g, S) : null;   // 註冊完的 5 題只顯示用得到的段落（quickstart.js 的 QS_CUT）
  return `<div class="glass card passage ie-pass"><div class="eyebrow">Reading Passage ${esc(String(g.no || (g.tag || "").slice(1)))}</div><h3 class="ptitle">${esc(g.title)}</h3>
  ${g.sub ? `<div class="muted ie-sub">${esc(g.sub)}</div>` : ""}${g.img ? figHTML(g.img, "文章附圖", 640) : ""}
  ${cut ? `<div class="muted ie-sub">節錄 ${cut.length} 段，這 ${groupIdx(g).length} 題看這裡就能作答</div>` : ""}
  ${g.passage.map((p, k) => cut && !cut.includes(k + 1) ? "" : `<p class="ie-p" data-ctx>${cut ? `<b class="ie-pn">第 ${k + 1} 段</b>` : ""}${g.lettered ? `<b class="ie-pl">${IE_L[k]}</b>` : ""}${wrapWords(p, S.words)}</p>`).join("")}
  ${g.gloss && g.gloss.length ? `<div class="ie-gl">${g.gloss.map(([w, d]) => `<div><sup>*</sup><b>${esc(w)}</b>：${esc(d)}</div>`).join("")}</div>` : ""}</div>`;
}
const _iePass = passageHTML;
passageHTML = function (X, i) {
  if (ieG(X) && X.group.kind === "article") return ieArticleHTML(X);
  if (ieG(X) && X.group.kind === "listening") return listenGroupHTML(X, i).replace(/<span class="lb-l">[\s\S]*?<\/span><span class="lb-s">[\s\S]*?<\/span>/, `<span class="lb-l">正式考：錄音只播一遍，邊聽邊在右邊作答；開始前先看一下題目</span><span class="lb-s">錄音只播一遍<br>邊聽邊作答</span>`);
  return _iePass(X, i);
};

/* ---------- 操作 ---------- */
let ieSaveT = 0;
document.addEventListener("input", e => {
  const el = e.target.closest && e.target.closest(".ie-in"); if (!el || !S) return;
  const j = +el.dataset.j; work(j).val = el.value;
  clearTimeout(ieSaveT); ieSaveT = setTimeout(() => save(true), 600);
});
document.addEventListener("change", e => {   // 從字詞清單選：選了就存；練習馬上公布對錯
  const el = e.target.closest && e.target.closest(".ie-sel"); if (!el || !S || view !== "quiz") return;
  const j = +el.dataset.j; if (S.ans[j] && !S.blind) return;
  if (el.value === "") { if (S.blind) delete S.ans[j]; save(); return; }
  const a = ieSet(j, +el.value);
  if (!S.blind) { if (a.correct) sfxGood(++S.combo); else { S.combo = 0; sfxBad(); } }
  save(); if (!S.blind) rerenderKeep();
});
document.addEventListener("keydown", e => {   // 填空按 Enter 跳下一格
  const el = e.target.closest && e.target.closest(".ie-in"); if (!el || e.key !== "Enter") return;
  e.preventDefault(); const all = [...document.querySelectorAll(".ie-in:not([readonly])")], n = all.indexOf(el); if (all[n + 1]) all[n + 1].focus(); else el.blur();
});
function ieSet(j, resp) {
  const X = getQ(j), q = X.q, a = { resp, correct: grade(q, resp, X.bank), hint: false, t: Math.round(S.elapsed), max: maxPts(q, X.bank) };
  a.sys = a.correct; a.pts = ptsOf(q, X.bank, a); S.ans[j] = a; return a;
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-act]"); if (!b || !S || view !== "quiz") return;
  const act = b.dataset.act;
  if (act === "ie-pick") {
    const j = +b.dataset.j, q = getQ(j).q; if (S.ans[j] && !S.blind) return;
    const w = work(j), p = w.picks || (w.picks = (S.ans[j] && S.ans[j].resp || []).slice()), k = +b.dataset.k, x = p.indexOf(k);
    if (x >= 0) p.splice(x, 1); else { if (p.length >= (q.pick || 2)) { toast(`最多選 ${q.pick || 2} 個，先取消一個`); return; } p.push(k); }
    if (S.blind) { if (p.length) ieSet(j, p.slice().sort((x2, y) => x2 - y)); else delete S.ans[j]; }
    save(); rerenderKeep();
  } else if (act === "ie-pick-ok") {
    const j = +b.dataset.j, p = (work(j).picks || []).slice().sort((x, y) => x - y); if (!p.length) return;
    const a = ieSet(j, p); if (a.correct) sfxGood(++S.combo); else { S.combo = 0; sfxBad(); }
    save(); rerenderKeep();
  } else if (act === "ie-check") {
    const g = getQ(S.idx).group; let n = 0, ok = 0;
    groupIdx(g).forEach(j => { const q = getQ(j).q; if (q.type !== "gap" || S.ans[j]) return; const v = String((S.work[j] || {}).val || "").trim(); if (!v) return; n++; if (ieSet(j, v).correct) ok++; });
    if (!n) { toast("先在格子裡填答案"); return; }
    if (ok === n) sfxGood(++S.combo); else { S.combo = 0; sfxBad(); }
    save(); rerenderKeep(); toast(`${n} 格中對了 ${ok} 格`);
  }
});

/* ---------- 成績（官方換算表：答對題數 → Band；IDP 官方頁公布的平均切點，每份試卷略有不同） ---------- */
const IE_LBAND = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [11, 4]];   // 10 題以下官方沒列
const IE_RBAND = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5]];   // 3 題以下官方沒列
const ieBand = (raw, T) => { const r = T.find(([c]) => raw >= c); return r ? r[1] : null; };
const ieHalf = x => Math.floor(x * 2 + 0.5) / 2;   // 取最接近的半級，.25、.75 往上（官方 overall 規則）
function ieltsCalc(att) {
  const sec = { l: [0, 0], r: [0, 0], w: { t1: [], t2: [] }, s: [] };
  (att.qs || []).forEach((ref, i) => {
    const X = getQ(i, att); if (!ieQ(X)) return; const q = X.q, a = (att.ans || {})[i], t = ((X.group ? X.group.tag : q.tag) || "")[0];
    if (t === "l" || t === "r") { sec[t][1] += q.span || 1; sec[t][0] += a ? ptsOf(q, X.bank, a) : 0; }
    else if (t === "w" && sec.w[q.part]) sec.w[q.part].push(a ? ptsOf(q, X.bank, a) : 0);
    else if (t === "s") sec.s.push(a ? ptsOf(q, X.bank, a) : 0);
  });
  const out = { l: sec.l, r: sec.r };
  const tag0 = X => ieQ(X) ? ((X.group ? X.group.tag : X.q.tag) || "")[0] : "";
  out.ls = scoreScope(att, X => tag0(X) === "l"); out.rs = scoreScope(att, X => tag0(X) === "r");
  if (sec.l[1] === 40 && out.ls.ok) { out.lb = ieBand(sec.l[0], IE_LBAND); if (out.lb === null) out.lLow = "低於 4.0"; }
  if (sec.r[1] === 40 && out.rs.ok) { out.rb = ieBand(sec.r[0], IE_RBAND); if (out.rb === null) out.rLow = "低於 2.5"; }
  // 寫作、口說（scoreScope）：正式卷空白算 0 分；隨機組卷有題目沒做就不換算 Band（以前只拿最後一題來算，10 題寫 4 題會變成 8.0，2026-12-25）
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  out.ws = scoreScope(att, X => tag0(X) === "w"); out.ss = scoreScope(att, X => tag0(X) === "s"); out.wn = [sec.w.t1.length, sec.w.t2.length];
  if (sec.w.t1.length && sec.w.t2.length && out.ws.ok) out.wb = ieHalf((avg(sec.w.t1) + 2 * avg(sec.w.t2)) / 3);
  if (sec.s.length && out.ss.ok) out.sb = ieHalf(sec.s.reduce((x, y) => x + y, 0) / sec.s.length);
  const four = [out.lb, out.rb, out.wb, out.sb];
  if (four.every(v => typeof v === "number")) out.ob = ieHalf(four.reduce((x, y) => x + y, 0) / 4);
  return out;
}
const IE_BANDNAME = { 9: "Expert", 8: "Very good", 7: "Good", 6: "Competent", 5: "Modest", 4: "Limited", 3: "Extremely limited", 2: "Intermittent", 1: "Non-user", 0: "Did not attempt" };
function ieltsHTML(att) {
  const c = ieltsCalc(att), cell = (name, b, raw, note) => `<div class="ie-sc"><div class="muted">${name}</div><div class="ie-sb tnum">${typeof b === "number" ? b.toFixed(1) : "—"}</div><div class="muted" style="font-size:12.5px">${raw || ""}${note ? `<br>${note}` : ""}</div></div>`;
  if (!c.l[1] && !c.r[1] && !c.ws.n && !c.ss.n) return "";
  const wNote = !c.ws.n ? "" : c.wb != null ? "官方未公開合併規則，僅供參考" + (c.ws.why ? "<br>" + c.ws.why : "") : c.ws.why || "Task 1 和 Task 2 都做才換算 Band", sNote = !c.ss.n ? "" : c.sb != null ? "官方是整場一個級分，網站依三部分估算" + (c.ss.why ? "<br>" + c.ss.why : "") : c.ss.why;
  return `<div class="glass card" style="display:flex;flex-direction:column;gap:14px"><div class="section-h" style="margin:0"><h2>IELTS 成績（估算）</h2>${typeof c.ob === "number" ? `<span class="tag">Overall ${c.ob.toFixed(1)}・${IE_BANDNAME[Math.floor(c.ob)]}</span>` : ""}</div>
  <div class="ie-scs">${cell("Listening", c.lb, c.l[1] ? `答對 ${c.l[0]} / ${c.l[1]}` : "", c.lLow ? c.lLow + "（官方表未列）" : c.l[1] && c.l[1] !== 40 ? "考滿 40 題才換算 Band" : c.ls.why)}${cell("Reading", c.rb, c.r[1] ? `答對 ${c.r[0]} / ${c.r[1]}` : "", c.rLow ? c.rLow + "（官方表未列）" : c.r[1] && c.r[1] !== 40 ? "考滿 40 題才換算 Band" : c.rs.why)}${cell("Writing", c.wb, c.wb != null ? `(Task 1＋2×Task 2) ÷ 3${c.wn[0] > 1 || c.wn[1] > 1 ? "，各取平均" : ""}` : "", wNote)}${cell("Speaking", c.sb, c.sb != null ? "Part 1 40%＋Part 2 20%＋Part 3 40% 加權" : "", sNote)}</div>
  <div class="muted" style="font-size:13px">聽力、閱讀依 IELTS 官方公布的平均換算表（每份試卷略有不同）；Overall＝同一次作答四科都考時，四科平均取最接近的 0.5（.25、.75 往上進；官方例子：6.25 → 6.5、6.125 → 6.0），只考部分科目不合計。寫作兩題合成方式官方未公開，這裡用 (Task 1＋2×Task 2)÷3 估算。${c.ws.n || c.ss.n ? scoreSrc(att, X => X.q.type === "essay" || X.q.type === "speak").replace("級分來自", "寫作、口說的分數來自") : ""}</div></div>`;
}

/* ---------- 解析頁 ---------- */
const _ieRev = questionReview;
questionReview = function (q, bank, noModel) {
  let h = _ieRev(q, bank, noModel); if (!q.ielts) return h;
  if (q.lab && q.lab[0] === "i") h = h.replace('<ol type="A"', '<ol type="i"');                       // 段落標題：i、ii、iii
  if (q.letters && q.opts.every(o => o.length === 1)) h = h.replace(/<ol type="A"[\s\S]*?<\/ol>/, `<div style="color:var(--good);font-weight:700">答案：${esc(q.opts[q.ans])}</div>`);   // 地圖標示
  if (q.type === "essay" || q.type === "gap") h = h.replace(/^<div>/, '<div style="white-space:pre-line">').replace('<div class="muted" style="font-size:14px">', '<div class="muted" style="font-size:14px;white-space:pre-line">');
  return h;
};

/* ---------- 口說 AI：批改系統做好雅思口說批改前（IELTS_SPEAK_AI 還沒設成 true），雅思口說不送 AI，錄完直接自評 0～9 Band ---------- */
var IELTS_SPEAK_AI = typeof IELTS_SPEAK_AI !== "undefined" ? IELTS_SPEAK_AI : false;
if (typeof gsaOn === "function") {
  const _ieRun = gsaRun;   // 要不要送 AI 由 geptspeak.js 的 gsIeOff 決定；這裡只是保險
  gsaRun = function (sess, i, blob) { const X = getQ(i, sess); if (X && X.q.ielts && !IELTS_SPEAK_AI) return Promise.resolve(null); return _ieRun(sess, i, blob); };
}
