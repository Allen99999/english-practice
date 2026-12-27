/* 文意選填、篇章結構：整組共用同一批選項的題組（2026-12-27 Allen）
   以前每一格都把 10 個選項重列一次，手機上要滑九個畫面，也看不到文章。現在照原卷只列一次：
   - 點文章裡的空格選答案，選了填進文章、自動跳到下一格；已經用過的選項標第幾格，再點就移過來，點同一個就取消。
   - 手機、直立平板：選項從畫面下方打開（#cf-tray，放在 body，不受 #app 的 zoom 影響）；電腦：文章在左、選項固定在右邊。
   - 練習：整篇填完按「對答案」一起判分；正式考模式（S.blind）：選了就存，交卷後才公布。
   作答中選的放在 S.work[i].cf（第幾個選項），判分和存檔都走 app.js 的 draftResp／autoSave，紀錄格式和以前一樣。 */
const CF = { key: "", open: false, done: false, last: 0, lastK: -1 };
/* 這一頁是不是共用選項的題組：每一小題的選項（含順序）都一樣，而且選項數不少於空格數 */
function cfPage(i) {
  const X = S && getQ(i), g = X && X.group; if (!g || g.kind !== "cloze" || g.imgMode === "page" || !rgPage(i)) return false;
  const base = X.q.opts, idx = groupIdx(g);
  return !!base && base.length >= g.qs.length && idx.every(j => { const q = getQ(j).q; return q.blank && q.opts && q.opts.length === base.length && q.opts.every((o, k) => o === base[k]); });
}
function cfIdx(i) { return groupIdx(getQ(i).group).sort((a, b) => a - b); }
const cfLocked = j => !S.blind && !!S.ans[j];
function cfPick(j) { const a = S.ans[j]; if (a) return a.resp; const v = (S.work[j] || {}).cf; return Number.isInteger(v) ? v : undefined; }
const cfAt = (idx, i, from) => { const p = idx.indexOf(i); return idx.slice(p + (from || 0)).concat(idx.slice(0, p + (from || 0))); };

/* ---------- 畫面 ---------- */
function cfCz(g, n, i) {
  const j = groupIdx(g).find(k => getQ(k).q.blank === n); if (j === undefined) return `<span class="cz cf-off" data-n="${n}">${n}</span>`;   // 錯題再練：這次沒有要練的格子
  const q = getQ(j).q, k = cfPick(j), t = k === undefined ? "" : q.opts[k], now = j === i, lk = cfLocked(j), ok = lk && S.ans[j].correct;
  const long = t.length > 24 || lk && !ok && q.opts[q.ans].length > 24;
  const body = k === undefined ? n : lk && !ok ? `${n}. <s>${esc(t)}</s> <b>${esc(q.opts[q.ans])}</b>` : `${n}. ${esc(t)}`;
  return `<span class="cz cf-b${t ? " done" : ""}${long ? " long" : ""}${now ? " now" : ""}${lk ? ok ? " ok" : " no" : ""}" data-n="${n}" data-act="cf-blank" data-i="${j}" role="button" tabindex="0"${now ? ' aria-current="true"' : ""} aria-label="第 ${n} 格${lk ? ok ? "，答對" : `，答錯，正確答案 ${esc(q.opts[q.ans])}` : t ? `，已填 ${esc(t)}` : "，還沒填"}">${body}</span>`;
}
const cfTip = () => S.blind ? "點空格選答案，交卷前都可以改" : cfIdx(S.idx).every(cfLocked) ? "點文章裡的任何一格看解析" : "點空格選答案，整篇填完再對答案";
function cfTipHTML() { return `<div class="cf-tip">${cfTip()}</div>`; }
function cfPoolHTML(i, idx) {
  const q = getQ(i).q, by = {}; idx.forEach(j => { const k = cfPick(j); if (k !== undefined) by[k] = j; });
  const long = q.opts.some(o => o.length > 24);
  return `<div class="cf-pool${long ? " long" : ""}">${q.opts.map((o, k) => { const j = by[k], me = j === i, used = j !== undefined && !me, n = j === undefined ? "" : getQ(j).q.blank;
    return `<button class="cf-o${me ? " on" : ""}${used ? " used" : ""}" data-act="cf-opt" data-k="${k}" aria-pressed="${me}"${used ? ` aria-label="${LETTERS[k]} ${esc(o)}，已填在第 ${n} 格"` : ""}><span class="cf-l">${LETTERS[k]}</span><span class="cf-t" data-ctx>${wrapWords(o, S.words)}</span>${used ? `<span class="cf-u">${n}</span>` : ""}</button>`; }).join("")}</div>`;
}
const cfBtn = (act, svg, label, on) => `<button class="cf-ic${on ? " on" : ""}" data-act="${act}" aria-label="${label}" title="${label}"${on === undefined ? "" : ` aria-pressed="${!!on}"`}>${svg}</button>`;
const CF_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
/* tray：手機下方的選項面板；否則是題目卡（電腦右邊、手機文章下面） */
function cfBoxHTML(i, tray) {
  const idx = cfIdx(i), X = getQ(i), q = X.q, left = idx.filter(j => cfPick(j) === undefined).length, all = idx.every(cfLocked), lk = cfLocked(i);
  const last = ctSpan(i)[1] === S.qs.length - 1 && !(typeof adaptPending === "function" && adaptPending());
  const nextBtn = `<button class="btn primary cf-go" data-act="${last ? "finish" : "next"}">${last ? "交卷" : "下一題"}</button>`;
  const right = idx.filter(j => S.ans[j] && S.ans[j].correct).length, close = tray ? cfBtn("cf-close", CF_X, "收起選項") : "";
  if (tray && CF.done) {
    return all ? `<div class="cf-h"><b>答對 ${right} / ${idx.length} 格</b>${close}</div><div class="cf-m">點文章裡的任何一格看解析</div>${nextBtn}`
      : `<div class="cf-h"><b>${idx.length} 格都填好了</b>${close}</div><div class="cf-m">點任何一格可以再改${S.blind ? "，交卷後才公布對錯" : ""}</div>${S.blind ? nextBtn : `<button class="btn primary cf-go" data-act="cf-check">對答案</button>`}`;
  }
  const bare = S.blind || lk;
  let h = `<div class="cf-h"><b>第 ${num(q.blank)} 格${lk ? "" : `<span class="cf-ask">要填${q.opts.some(o => o.length > 24) ? "哪一句" : "哪一個"}？</span>`}</b>${tray && !bare ? cfBtn("hint", I.bulb, "提示", showHint) + cfBtn("wordmode", I.aa, "生字模式", wordMode) : ""}${cfBtn("cf-prev", I.chevL, "上一格")}${cfBtn("cf-next", I.chevR, "下一格")}${close}</div>`;
  if (lk) {
    const a = S.ans[i];
    h += `<div class="cf-ex">${a.correct ? "" : `<div class="cf-m">你填的：${esc(q.opts[a.resp] || "")}</div>`}${feedbackHTML(X, a)}</div>`;
    if (all) h += tray ? nextBtn : `<div class="cf-m">這篇答對 ${right} / ${idx.length} 格，點文章裡的任何一格看解析。</div>`;
    return h;
  }
  if (showHint) h += `<div class="hintbox">${I.bulb}<div>${esc(q.hint || "這題沒有提示")}</div></div>`;
  h += cfPoolHTML(i, idx);
  if (!tray) h += S.blind ? `<div class="cf-m">${left ? `還有 ${left} 格沒填。` : "都填好了，點任何一格可以再改。"}交卷後才公布對錯。</div>`
    : left ? `<button class="btn cf-go" data-act="cf-left">還有 ${left} 格沒填</button>` : `<button class="btn primary cf-go" data-act="cf-check">對答案</button>`;
  return h;
}
function cfCardHTML(i) { return `<div class="cf-box">${cfBoxHTML(i, false)}</div>`; }

/* 下方面板：不是這種題組、或收起來時整個拿掉 */
function cfTray() {
  const root = document.documentElement; let t = document.getElementById("cf-tray");
  const on = view === "quiz" && S && cfPage(S.idx), key = on ? S.id + "|" + ctSpan(S.idx)[0] : "";
  if (key !== CF.key) { CF.key = key; CF.open = CF.done = false; }
  if (!on || !CF.open) { if (t) t.remove(); root.classList.remove("cf-open"); return; }
  const fresh = !t, top = t ? t.scrollTop : 0, was = t && t.dataset.i;
  if (!t) { t = document.createElement("div"); t.id = "cf-tray"; t.setAttribute("role", "region"); t.setAttribute("aria-label", "選項"); document.body.appendChild(t); }
  t.className = "cf-tray" + (fresh ? " in" : ""); t.dataset.i = S.idx;
  t.innerHTML = `<div class="cf-in">${cfBoxHTML(S.idx, true)}</div>`; linkPhrases(t, S.words);
  t.scrollTop = was === String(S.idx) ? top : 0;
  root.classList.add("cf-open"); root.style.setProperty("--cf-h", t.offsetHeight + "px");
}
/* 只更新空格、選項和上方的已答數，不重畫整頁（文章捲到哪裡、加過的生字都不動） */
function cfPaint() {
  const i = S.idx, g = getQ(i).group, f = document.activeElement, box = document.querySelector("#qcard .cf-box");
  if (!box) { rerenderKeep(); return; }
  const fk = f && f.closest && f.closest(".cf-pool,.cf-h,.ptext") && f.dataset.act ? { tray: !!f.closest("#cf-tray"), sel: `[data-act="${f.dataset.act}"]` + (f.dataset.k ? `[data-k="${f.dataset.k}"]` : f.dataset.n ? `[data-n="${f.dataset.n}"]` : "") } : null;
  document.querySelectorAll(".passage .cz[data-n]").forEach(z => { z.outerHTML = cfCz(g, +z.dataset.n, i); });
  box.innerHTML = cfBoxHTML(i, false); linkPhrases(box, S.words);
  const tip = document.querySelector(".cf-tip"); if (tip) tip.textContent = cfTip();
  const qb = $("#qbar"); if (qb) qb.innerHTML = qbarHTML();
  const cm = $("#combomini"); if (cm) { cm.textContent = "×" + S.combo; cm.classList.toggle("zero", !S.combo); }
  quizMetaSync(); cfTray();
  if (fk) { const e = document.querySelector((fk.tray ? "#cf-tray " : "#app ") + fk.sel); if (e) e.focus({ preventScroll: true }); }
}
/* 目前這一格不在看得到的範圍（被上面的列或下方面板擋住）就捲過去 */
function cfScroll(i) {
  const el = document.querySelector(`.passage .cz[data-i="${i}"]`); if (!el) return;
  const r = el.getClientRects()[0] || el.getBoundingClientRect(), bh = reduced() ? "auto" : "smooth", p = el.closest(".passage");
  if (p.scrollHeight > p.clientHeight + 4 && getComputedStyle(p).overflowY !== "visible") {
    const b = p.getBoundingClientRect(); if (r.top < b.top + 30 || r.bottom > b.bottom - 60) p.scrollTo({ top: p.scrollTop + r.top - b.top - b.height * .4, behavior: bh }); return;
  }
  const qt = document.querySelector(".qtop"), t = document.getElementById("cf-tray"), hi = (qt ? Math.max(0, qt.offsetHeight) + 24 : 60), lo = innerHeight - (t ? t.offsetHeight : 90);
  if (r.top < hi + 24 || r.bottom > lo - 40) scrollTo({ top: Math.max(0, scrollY + r.top - hi - (lo - hi) * .4), behavior: bh });
}

/* ---------- 作答 ---------- */
function cfFocus(j) { S.idx = j; showHint = false; CF.key = S.id + "|" + ctSpan(j)[0]; CF.open = true; CF.done = false; closePop(); save(); cfPaint(); cfScroll(j); }
function cfClear(j) { delete work(j).cf; if (S.blind) delete S.ans[j]; }
function cfSet(k) {
  const i = S.idx, idx = cfIdx(i); if (cfLocked(i) || k < 0 || k >= getQ(i).q.opts.length) return;
  const now = Date.now(); if (k === CF.lastK && now - CF.last < 450) return;   // 連點兩下：第二下不要把剛填的移到下一格
  CF.last = now; CF.lastK = k; S.tipSeen = true; closePop();
  if (cfPick(i) === k) { cfClear(i); save(); cfPaint(); return; }   // 再點一次同一個＝取消
  const from = idx.find(j => j !== i && !cfLocked(j) && cfPick(j) === k);
  if (from !== undefined) { cfClear(from); toast(`已從第 ${getQ(from).q.blank} 格移到第 ${getQ(i).q.blank} 格`); }
  work(i).cf = k; if (S.blind) autoSave(i, true); save();
  const nx = cfAt(idx, i, 1).find(j => cfPick(j) === undefined);
  if (nx === undefined) { CF.done = true; showHint = false; cfPaint(); return; }
  S.idx = nx; showHint = false; save(); cfPaint(); cfScroll(nx);
}
/* 練習：整篇一起對答案 */
function cfCheck() {
  const idx = cfIdx(S.idx), todo = idx.filter(j => !cfLocked(j)); if (S.blind || !todo.length) return;
  const miss = todo.find(j => cfPick(j) === undefined); if (miss !== undefined) { cfFocus(miss); return; }
  todo.forEach(j => { autoSave(j, true); if (S.ans[j].correct) { S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo); } else S.combo = 0; });
  const bad = idx.find(j => !S.ans[j].correct), ok = todo.filter(j => S.ans[j].correct).length;
  S.idx = bad === undefined ? idx[0] : bad; showHint = false; CF.done = true; closePop(); save(); cfPaint(); cfScroll(S.idx);
  if (ok === todo.length) { sfxGood(S.combo); comboFX(S.combo, $("#combomini") || $("#qcard")); } else if (ok >= todo.length * .6) sfxGood(1); else sfxBad();
}
function cfAct(a, el) {
  if (!S || view !== "quiz" || !cfPage(S.idx)) return;
  const idx = cfIdx(S.idx);
  if (a === "cf-blank") cfFocus(+el.dataset.i);
  else if (a === "cf-opt") cfSet(+el.dataset.k);
  else if (a === "cf-prev") cfFocus(idx[(idx.indexOf(S.idx) + idx.length - 1) % idx.length]);
  else if (a === "cf-next") cfFocus(cfAt(idx, S.idx, 1)[0]);
  else if (a === "cf-left") cfFocus(cfAt(idx, S.idx).find(j => cfPick(j) === undefined) ?? S.idx);
  else if (a === "cf-check") cfCheck();
  else if (a === "cf-close") { CF.open = CF.done = false; closePop(); cfTray(); }
}
document.addEventListener("click", e => { const el = e.target.closest('[data-act^="cf-"]'); if (!el || e.defaultPrevented) return; cfAct(el.dataset.act, el); });
document.addEventListener("keydown", e => {
  if (!S || view !== "quiz" || $("#scrim") || document.querySelector(".zoomer") || e.metaKey || e.ctrlKey || e.altKey || !cfPage(S.idx)) return;
  if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".cf-b")) { e.preventDefault(); cfFocus(+e.target.dataset.i); return; }
  if (e.key === "Escape" && CF.open && !e.defaultPrevented) { cfAct("cf-close"); return; }
  if (/^[a-j]$/i.test(e.key) && !/^(input|textarea)$/i.test(e.target.tagName || "")) cfSet("abcdefghij".indexOf(e.key.toLowerCase()));
});

/* ---------- 接到作答流程 ---------- */
/* 題號視窗點同一頁的另一題：直接跳到那一格／那一小題（以前「目前題號＋1」會被當成按下一題，整組跳過） */
function pageJump(n) {
  const [a, b] = ctSpan(S.idx); if (a === b || n < a || n > b) return false;
  if (cfPage(n)) { cfFocus(n); return true; }
  const el = document.querySelector(`#qcard .lsub[data-i="${n}"]`); if (!el) return false;
  S.idx = n; save(); subMark(); const qt = document.querySelector(".qtop");
  scrollTo({ top: Math.max(0, scrollY + el.getBoundingClientRect().top - (qt ? qt.offsetHeight : 60) - 24), behavior: reduced() ? "auto" : "smooth" }); return true;
}
{ const r0 = render;
  render = function () {
    const p = document.querySelector("#app .passage"), k = CF.key, top = p ? p.scrollTop : 0;
    r0.apply(this, arguments); cfTray();
    if (top && k && k === CF.key) { const q = document.querySelector("#app .passage"); if (q) q.scrollTop = top; }   // 電腦版文章框自己捲動，重畫後留在原位
  };
  const g0 = gotoQ;
  gotoQ = function () {
    const sess = S, i = S ? S.idx : -1, idx = S && view === "quiz" && !S.blind && cfPage(i) ? cfIdx(i) : null, r = g0.apply(this, arguments);
    if (!sess || S !== sess || S.idx === i) return r;
    if (idx && !idx.includes(S.idx) && idx.some(j => !S.ans[j] && cfPick(j) !== undefined) && !work(idx[0]).cfNag) { work(idx[0]).cfNag = true; toast("這篇還沒對答案，填好的格子交卷時會一起計分"); }
    if (cfPage(S.idx) && S.idx !== ctSpan(S.idx)[0]) cfFocus(S.idx);   // 從題號直接點到中間某一格
    return r;
  };
}
addEventListener("resize", () => { const t = document.getElementById("cf-tray"); if (t) document.documentElement.style.setProperty("--cf-h", t.offsetHeight + "px"); });
