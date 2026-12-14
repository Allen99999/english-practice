/* 首頁「選考試」：每個考試一張復古油畫封面，橫向切換（2026-12-14）
   - 畫作一律用公有領域名畫（Wikimedia Commons），img/cover/<id>.webp＝原畫、<id>-cut.webp＝macOS 主體去背（字放在主角後面）
   - 封面上的字由網頁排（不交給 AI 畫），中文 Noto Serif TC、英文 Bodoni Moda
   - 只動 transform／opacity；換封面時播一次就停 */
const COVERS = [
  /* zhMain：國內考試以中文為主標、英文為輔；art＝img/cover/<art>.webp（3:4 已裁好）；cut＝有去背層（字放在主角後面）；dark＝深色字 */
  { id: "jh", zhMain: true, en: "Junior High English", zh: "國中英語", zh2: "翰林版", sub: "Hanlin Edition · Grades 7–9", foot: "段考・全冊・單字", no: "01",
    art: "almond", ink: "#1d2b3f", dark: true, credit: "Vincent van Gogh, Almond Blossom, 1890", match: b => /翰林/.test(b.publisher || b.range || "") },
  { id: "cap", zhMain: true, en: "CAP", zh: "國中會考", sub: "Comprehensive Assessment Program", foot: "閱讀・聽力・111～115 年", no: "02",
    art: "sunrise", ink: "#2b2a2c", dark: true, credit: "Claude Monet, Impression, Sunrise, 1872", match: b => b.id === "cap" },
  { id: "gept-e", en: "GEPT", zh: "全民英檢", zh2: "初級", sub: "Elementary", foot: "聽・說・讀・寫", no: "03", match: b => b.id === "gept-e",
    art: "heem", cut: true, ink: "#f3ead8", vert: "right", credit: "Jan Davidsz. de Heem, Vase of Flowers, c. 1660" },
  { id: "gept-i", en: "GEPT", zh: "全民英檢", zh2: "中級", sub: "Intermediate", foot: "聽・說・讀・寫", no: "04", match: b => b.id === "gept-i",
    art: "irises", ink: "#fbf4e6", vert: "left", credit: "Vincent van Gogh, Irises, 1889" },
  { id: "gsat", zhMain: true, en: "GSAT", zh: "高中學測", sub: "General Scholastic Ability Test", foot: "官方試題・111～115 學年度", no: "05", match: b => b.id === "gsat",
    art: "lilies", ink: "#f7f1ea", credit: "Claude Monet, Water Lilies, 1906" },
  { id: "toefl", en: "TOEFL", zh: "托福", sub: "iBT · 2026", foot: "Reading · Listening · Writing · Speaking", no: "06", match: b => b.id === "toefl",
    art: "starry", ink: "#f6e6b0", vert: "left", credit: "Vincent van Gogh, The Starry Night, 1889" }
];
/* 這個題庫屬於哪一張封面（沒有對應的自己一張） */
function coverOf(b) { return COVERS.find(c => c.match(b)) || null; }
function coverFams(shown) {
  const fams = [];
  COVERS.forEach(c => { const banks = shown.filter(c.match); if (banks.length) fams.push(Object.assign({}, c, { banks })); });
  shown.filter(b => !coverOf(b)).forEach((b, i) => fams.push({ id: "b-" + b.id, en: "PRACTICE", zh: b.title, sub: b.range || "", foot: "", no: String(7 + i).padStart(2, "0"), banks: [b] }));
  return fams;
}
function coverHTML(f, opt = {}) {
  const art = f.art ? `<img class="cv-bg" src="img/cover/${f.art}.webp" alt="" decoding="async" ${opt.lazy ? 'loading="lazy"' : ""}>` : `<i class="cv-bg cv-plain"></i>`;
  const cut = f.cut ? `<img class="cv-cut" src="img/cover/${f.art}-cut.webp" alt="" decoding="async" ${opt.lazy ? 'loading="lazy"' : ""}>` : "";
  const en = f.en2 ? `${esc(f.en)}<br>${esc(f.en2)}` : esc(f.en);
  if (f.zhMain) return `<div class="cv cv-${esc(f.id)} zh-main${f.dark ? " dark" : ""}${f.art ? "" : " no-art"}" style="--ink:${f.ink || "#ece4d2"}" role="img" aria-label="${esc(f.zh)}${f.zh2 ? " " + esc(f.zh2) : ""}・${esc(f.en)}">
    ${art}
    <div class="cv-front">
      <span class="cv-no">No.${esc(f.no)}</span>
      <div class="cv-zhb"><b class="cv-zhm${f.zh.length > 4 ? " long" : ""}">${esc(f.zh)}</b>
      ${f.zh2 ? `<span class="cv-zhm2">${esc(f.zh2)}</span>` : ""}
      <span class="cv-enm">${esc(f.en)}${f.sub ? `<small>${esc(f.sub)}</small>` : ""}</span></div>
      ${f.foot ? `<span class="cv-foot">${esc(f.foot)}</span>` : ""}
    </div>
    <i class="cv-grain"></i>
  </div>`;
  return `<div class="cv cv-${esc(f.id)}${f.dark ? " dark" : ""}${f.art ? "" : " no-art"}" style="--ink:${f.ink || "#ece4d2"}" role="img" aria-label="${esc(f.zh)}${f.zh2 ? " " + esc(f.zh2) : ""}・${esc(f.en)}${f.en2 ? " " + esc(f.en2) : ""}">
    ${art}
    <div class="cv-back"><b class="cv-en${f.en2 || f.en.length > 5 ? " long" : ""}">${en}</b></div>
    ${cut}
    <div class="cv-front">
      <span class="cv-no">No.${esc(f.no)}</span>
      <span class="cv-zh ${f.vert === "right" ? "r" : "l"}">${esc(f.zh)}${f.zh2 ? `<small>${esc(f.zh2)}</small>` : ""}</span>
      <span class="cv-sub">${esc(f.sub)}</span>
      ${f.foot ? `<span class="cv-foot">${esc(f.foot)}</span>` : ""}
    </div>
    <i class="cv-grain"></i>
  </div>`;
}
/* 現在選的是哪一張：store.ui.cvFam → 已勾選題庫所在的那張 → 第一張 */
function coverCur(fams, sel) {
  const byUi = fams.findIndex(f => f.id === (store.ui || {}).cvFam);
  if (byUi >= 0) return byUi;
  const bySel = fams.findIndex(f => f.banks.some(b => sel.banks.includes(b.id)));
  return bySel >= 0 ? bySel : 0;
}
/* 首頁「選考試」一整區：左右是其他考試的縮小封面，中間大封面，兩側是現在的設定（題庫細項／題型、題數、順序、開始） */
function coverStageHTML(o) {
  const fams = coverFams(o.shown); if (!fams.length) return "";
  const k = coverCur(fams, o.sel), f = fams[k], sel = o.sel;
  const picked = f.banks.filter(b => sel.banks.includes(b.id));
  const others = sel.banks.filter(id => !f.banks.some(b => b.id === id)).map(bankById).filter(Boolean);
  const left = `<div class="cv-side cv-l">
      <div class="cv-head"><span class="cv-kick">No.${esc(f.no)} / ${String(fams.length).padStart(2, "0")}</span>
        <h2 class="cv-title">${esc(f.zh)}${f.zh2 ? ` <span>${esc(f.zh2)}</span>` : ""}</h2>
        <div class="cv-entitle">${esc(f.en)}${f.en2 ? " " + esc(f.en2) : ""}${f.sub ? ` · ${esc(f.sub)}` : ""}</div></div>
      ${f.banks.length > 1 ? `<div class="opt-block cv-vols"><label>選一冊${sel.multi ? "（複選中，可以多勾幾冊）" : ""}</label><div class="chips">${f.banks.map(b =>
        `<button class="chip" data-act="bank" data-id="${esc(b.id)}" aria-pressed="${sel.banks.includes(b.id)}">${esc(b.title.replace(" 全冊", ""))}</button>`).join("")}</div></div>` : ""}
      ${(f.banks.length > 1 ? (picked.length ? picked : []) : f.banks).map(o.bankCard).join("")}
      ${others.length ? `<div class="muted" style="font-size:13px">也勾了：${others.map(b => esc(b.title)).join("、")}</div>` : ""}
      <button class="chip cv-multi" data-act="multi" aria-pressed="${!!sel.multi}">${sel.multi ? I.check : ""}複選（合併多個範圍）</button>
    </div>`;
  const mini = (g, i) => `<button class="cv-mini${i === k ? " on" : ""}" data-act="cv-go" data-f="${esc(g.id)}" aria-label="${esc(g.zh)}${g.zh2 ? " " + esc(g.zh2) : ""}" aria-current="${i === k}">${coverHTML(g, { lazy: true })}</button>`;
  const prev = fams[(k - 1 + fams.length) % fams.length], next = fams[(k + 1) % fams.length];
  return `<section class="cv-sec" aria-label="選考試">
    <div class="cv-stage">
      <button class="cv-peek cv-prev" data-act="cv-go" data-f="${esc(prev.id)}" aria-label="上一個：${esc(prev.zh)}">${coverHTML(prev, { lazy: true })}<span class="cv-arrow">‹</span></button>
      ${left}
      <div class="cv-main">
        <div class="cv-rail" data-k="${k}">${fams.map((g, i) => `<div class="cv-slide${i === k ? " on" : ""}" data-f="${esc(g.id)}">${coverHTML(g, { lazy: i !== k })}</div>`).join("")}</div>
        ${f.credit ? `<div class="cv-credit">${esc(f.credit)}・Public domain</div>` : ""}
      </div>
      <div class="cv-side cv-r">${o.opts}</div>
      <button class="cv-peek cv-next" data-act="cv-go" data-f="${esc(next.id)}" aria-label="下一個：${esc(next.zh)}">${coverHTML(next, { lazy: true })}<span class="cv-arrow">›</span></button>
    </div>
    <div class="cv-strip" role="tablist" aria-label="所有考試">${fams.map(mini).join("")}</div>
  </section>`;
}
/* 換封面：記住是哪一張；單一題庫的直接選起來，翰林版選回上次那一冊 */
let cvFrom = -1;   // 換封面前是第幾張（動畫從那裡滑過來）
function coverGo(id, noAnim) {
  const fams = coverFams(BANKS.filter(b => !b.hidden)), f = fams.find(g => g.id === id); if (!f) return;
  const sel = store.sel, ui = store.ui || (store.ui = {});
  const was = ui.cvFam; ui.cvFam = id;
  if (!sel.multi && !f.banks.some(b => sel.banks.includes(b.id))) {
    const keep = f.banks.find(b => b.id === (ui["cvLast:" + id])) || f.banks[0];
    sel.banks = [keep.id]; sel.tags = Object.keys(keep.tags); sel.gMock = 0;
    if (keep.mockPapers) { sel.gMock = 1; sel.mode = "exam"; }
  }
  if (was && was !== id) { const cur = fams.find(g => g.id === was); if (cur) { const b = cur.banks.find(x => sel.banks.includes(x.id)); if (b) ui["cvLast:" + was] = b.id; } }
  const rail0 = document.querySelector(".cv-rail"); cvFrom = rail0 && !noAnim ? +rail0.dataset.k : -1;
  save(); rerenderKeep();
}
/* 手機：封面列可以左右滑，停下來時換成中間那張；電腦：滑到現在那張 */
let cvTimer = 0, cvQuiet = 0;
const cvCenter = (rail, s) => { const r = rail.getBoundingClientRect(), q = s.getBoundingClientRect(); return q.left + q.width / 2 - (r.left + r.width / 2); };
function coverSync(anim) {
  const rail = document.querySelector(".cv-rail"); if (!rail) return;
  const k = +rail.dataset.k, s = rail.children[k]; if (!s) return;
  cvQuiet = Date.now() + 400;   // 程式自己捲的，不算使用者滑動
  rail.scrollTo({ left: rail.scrollLeft + cvCenter(rail, s), behavior: "instant" });
  const from = cvFrom; cvFrom = -1;
  if (from < 0 || from === k || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  /* 封面列整排從舊的位置滑到新的位置（只動 transform），兩側設定淡入 */
  const step = rail.children.length > 1 ? rail.children[1].getBoundingClientRect().left - rail.children[0].getBoundingClientRect().left : s.clientWidth;
  const ease = "cubic-bezier(.22,1,.36,1)";
  [...rail.children].forEach(c => c.animate([{ transform: `translateX(${(k - from) * step}px)` }, { transform: "translateX(0)" }], { duration: 620, easing: ease, composite: "add" }));
  document.querySelectorAll(".cv-side,.cv-credit").forEach((el, i) => el.animate([{ opacity: 0, transform: `translateX(${(k > from ? 1 : -1) * 18}px)` }, { opacity: 1, transform: "none" }], { duration: 480, delay: 80 + i * 50, easing: ease, fill: "backwards" }));
  document.querySelectorAll(".cv-peek .cv").forEach(el => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: ease }));
}
document.addEventListener("scroll", e => {
  const rail = e.target; if (!rail.classList || !rail.classList.contains("cv-rail")) return;
  if (Date.now() < cvQuiet || getComputedStyle(rail).overflowX === "hidden") return;   // 電腦版只顯示一張，不靠捲動換
  clearTimeout(cvTimer);
  cvTimer = setTimeout(() => {
    let best = 0, bd = 1e9; [...rail.children].forEach((s, i) => { const d = Math.abs(cvCenter(rail, s)); if (d < bd) { bd = d; best = i; } });
    if (best !== +rail.dataset.k) coverGo(rail.children[best].dataset.f, true);   // 手指已經滑過去了，不用再播動畫
  }, 140);
}, true);
document.addEventListener("click", e => {
  const t = e.target.closest('[data-act="cv-go"]'); if (!t) return;
  e.stopPropagation(); coverGo(t.dataset.f);
}, true);
document.addEventListener("keydown", e => {
  if (!["ArrowLeft", "ArrowRight"].includes(e.key) || !e.target.closest || !e.target.closest(".cv-sec")) return;
  const b = document.querySelector(e.key === "ArrowLeft" ? ".cv-prev" : ".cv-next"); if (b) { e.preventDefault(); coverGo(b.dataset.f); }
});
