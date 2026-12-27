/* 首頁「選考試」：每個考試一張復古油畫封面，橫向切換（2026-12-14）
   - 畫作一律用公有領域名畫（Wikimedia Commons），img/cover/<id>.webp＝原畫、<id>-cut.webp＝macOS 主體去背（字放在主角後面）
   - 封面上的字由網頁排（不交給 AI 畫），中文 Noto Serif TC、英文 Bodoni Moda
   - 只動 transform／opacity；換封面時播一次就停 */
const COVERS = [
  /* zhMain：國內考試以中文為主標、英文為輔；art＝img/cover/<art>.webp（3:4 已裁好）；cut＝有去背層（字放在主角後面）；dark＝深色字 */
  { id: "jh", zhMain: true, en: "Junior High English", zh: "國中英語", zh2: "翰林版", sub: "Hanlin Edition · Grades 7–9", foot: "段考・全冊・單字", no: "01",
    art: "almond", ink: "#1d2b3f", dark: true, credit: "Vincent van Gogh, Almond Blossom, 1890", match: b => /翰林/.test(b.publisher || b.range || "") },
  { id: "cap", zhMain: true, en: "CAP", zh: "國中會考", sub: "Comprehensive Assessment Program", foot: "官方試題・原創模擬", no: "02",
    art: "books", ink: "#f6eedd", credit: "Jan Davidsz. de Heem, Still Life with Books and a Violin, 1628", match: b => b.id === "cap" },
  { id: "gept-e", en: "GEPT", zh: "全民英檢", zh2: "初級", sub: "Elementary", foot: "聽・說・讀・寫", no: "03", match: b => b.id === "gept-e",
    art: "heem", cut: true, ink: "#f3ead8", vert: "right", credit: "Jan Davidsz. de Heem, Vase of Flowers, c. 1660" },
  { id: "gept-i", en: "GEPT", zh: "全民英檢", zh2: "中級", sub: "Intermediate", foot: "聽・說・讀・寫", no: "04", match: b => b.id === "gept-i",
    art: "irises", ink: "#fbf4e6", vert: "left", credit: "Vincent van Gogh, Irises, 1889" },
  { id: "gsat", zhMain: true, en: "GSAT", zh: "高中學測", sub: "General Scholastic Ability Test", foot: "官方試題・原創模擬", no: "05", match: b => b.id === "gsat",
    art: "lilies", ink: "#f7f1ea", credit: "Claude Monet, Water Lilies, 1906" },
  { id: "toefl", en: "TOEFL", zh: "托福", sub: "iBT · 2026", foot: "Reading · Listening · Writing · Speaking", no: "06", match: b => b.id === "toefl",
    art: "starry", ink: "#f6e6b0", vert: "left", credit: "Vincent van Gogh, The Starry Night, 1889" },
  { id: "toeic", en: "TOEIC", zh: "多益", sub: "Listening & Reading", foot: "Listening · Reading", no: "07", match: b => /toeic/i.test(b.id),
    art: "ruysch", cut: true, ink: "#f3ead8", vert: "left", credit: "Rachel Ruysch, Summer Flowers in a Vase, c. 1685" },
  /* 統測（2026-12-15）：Allen 選備用封面庫的博斯查特《窗邊花瓶》 */
  { id: "tcte", zhMain: true, art: "window", ink: "#2b2a2c", dark: true, credit: "Ambrosius Bosschaert the Elder, Vase of Flowers in a Window, c. 1618", en: "TVE Joint Exam", zh: "統測", zh2: "四技二專", sub: "Technological & Vocational Colleges", foot: "官方試題・原創模擬", no: "08", match: b => b.id === "tcte" },
  /* 雅思（2026-12-20）：Allen 選備用封面庫的弗里德里希《冰海》。天空很淺、下方冰塊偏灰，所以 IELTS 用深藍字、下方加暗色讓白色「雅思」浮出來（style.css 的 .cv-ielts） */
  { id: "ielts", en: "IELTS", zh: "雅思", sub: "Academic", foot: "Listening · Reading · Writing · Speaking", no: "09", match: b => /ielts/i.test(b.id),
    art: "ice", ink: "#f6f3ec", vert: "left", credit: "Caspar David Friedrich, The Sea of Ice, 1823–24" }
];
/* 這個題庫屬於哪一張封面（沒有對應的自己一張） */
function coverOf(b) { return COVERS.find(c => c.match(b)) || null; }
function coverFams(shown) {
  const fams = [];
  COVERS.forEach(c => { const banks = shown.filter(c.match); if (banks.length) fams.push(Object.assign({}, c, { banks })); });
  shown.filter(b => !coverOf(b)).forEach((b, i) => fams.push({ id: "b-" + b.id, en: "PRACTICE", zh: b.title, sub: b.range || "", foot: "", no: String(7 + i).padStart(2, "0"), banks: [b] }));
  return fams;
}
/* 封面圖共約 2 MB、都在第一屏下面：捲到附近（1.5 個畫面內）才開始下載，全部封面一起抓，之後換封面不會閃（2026-12-25 開站加速） */
let cvSeen = false;
function cvNear() {
  if (cvSeen) return;
  const s = document.querySelector(".cv-sec"); if (!s || s.getBoundingClientRect().top > innerHeight * 1.5) return;
  cvSeen = true; removeEventListener("scroll", cvNear); removeEventListener("resize", cvNear);
  document.querySelectorAll("img[data-cv]").forEach(i => { i.src = i.dataset.cv; i.removeAttribute("data-cv"); });
  setTimeout(() => COVERS.forEach(c => { if (c.art) { new Image().src = `img/cover/${c.art}.webp`; if (c.cut) new Image().src = `img/cover/${c.art}-cut.webp`; } }), 1200);
}
addEventListener("scroll", cvNear, { passive: true }); addEventListener("resize", cvNear);
const cvImg = (cls, art) => `<img class="${cls}" ${cvSeen ? "src" : "data-cv"}="img/cover/${art}.webp" alt="" decoding="async">`;
function coverHTML(f) {
  const art = f.art ? cvImg("cv-bg", f.art) : `<i class="cv-bg ${f.clear ? "cv-clear" : "cv-plain"}"></i>`;
  const cut = f.cut ? cvImg("cv-cut", f.art + "-cut") : "";
  const en = f.en2 ? `${esc(f.en)}<br>${esc(f.en2)}` : esc(f.en);
  if (f.zhMain) return `<div class="cv cv-${esc(f.id)} zh-main${f.dark ? " dark" : ""}${f.art ? "" : " no-art"}${f.clear ? " clear" : ""}" style="--ink:${f.ink || "#ece4d2"}" role="img" aria-label="${esc(f.zh)}${f.zh2 ? " " + esc(f.zh2) : ""}・${esc(f.en)}">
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
/* 首頁「選考試」一整區（2026-12-14 第二版，照 Oryzo 的感覺）：整區佔滿一個畫面；左邊是這個考試的題庫與設定，中間大封面，右邊排著後面幾個考試的縮圖。
   電腦點縮圖、左右箭頭或鍵盤左右鍵切換（滾輪留給頁面上下捲），手機左右滑；換的時候縮圖放大成大封面、原本的大封面縮小消失。 */
const CV_NAME = { jh: "國中翰林", cap: "會考", "gept-e": "英檢初級", "gept-i": "英檢中級", gsat: "學測", tcte: "統測" }, cvName = g => CV_NAME[g.id] || g.zh;   // 切換列用的短名稱（兩張英檢分得出來）
const CV_Q = 3;   // 右邊排幾張
function coverStageHTML(o) {
  const fams = coverFams(o.shown); if (!fams.length) return "";
  const k = coverCur(fams, o.sel), f = fams[k], sel = o.sel, n = fams.length;
  const picked = f.banks.filter(b => sel.banks.includes(b.id));
  const others = sel.banks.filter(id => !f.banks.some(b => b.id === id)).map(bankById).filter(Boolean);
  const panel = `<aside class="cv-panel">
      <div class="cv-head"><span class="cv-kick">No.${esc(f.no)} / ${String(n).padStart(2, "0")}</span>
        <h2 class="cv-title">${esc(f.zh)}${f.zh2 ? ` <span>${esc(f.zh2)}</span>` : ""}</h2>
        <div class="cv-entitle">${esc(f.en)}${f.en2 ? " " + esc(f.en2) : ""}${f.sub ? ` · ${esc(f.sub)}` : ""}</div></div>
      ${f.banks.length > 1 ? `<div class="opt-block cv-vols"><label>選一冊${sel.multi ? "（複選中，可以多勾幾冊）" : ""}</label><div class="chips">${f.banks.map(b =>
        `<button class="chip" data-act="bank" data-id="${esc(b.id)}" aria-pressed="${sel.banks.includes(b.id)}">${esc(b.title.replace(" 全冊", ""))}</button>`).join("")}</div></div>` : ""}
      ${(f.banks.length > 1 ? picked : f.banks).map(o.bankCard).join("")}
      ${others.length ? `<div class="muted" style="font-size:13px">也勾了：${others.map(b => esc(b.title)).join("、")}</div>` : ""}
      <button class="chip cv-multi" data-act="multi" aria-pressed="${!!sel.multi}">${sel.multi ? I.check : ""}複選（合併多個範圍）</button>
      ${o.opts}
    </aside>`;
  const queue = []; for (let i = 1; i <= Math.min(CV_Q, n - 1); i++) queue.push(fams[(k + i) % n]);
  return `<section class="cv-sec" aria-label="選考試" data-k="${k}" data-n="${n}">
    <div class="cv-stage">
      ${panel}
      <div class="cv-view">
        <div class="cv-main">
          <div class="cv-hero" data-f="${esc(f.id)}">${coverHTML(f)}</div>
          ${f.credit ? `<div class="cv-credit">${esc(f.credit)}・Public domain</div>` : ""}
        </div>
        <div class="cv-queue">
          ${queue.map(g => `<button class="cv-q" data-act="cv-go" data-f="${esc(g.id)}" aria-label="下一個：${esc(g.zh)}${g.zh2 ? " " + esc(g.zh2) : ""}">${coverHTML(g)}</button>`).join("")}
        </div>
        <div class="cv-hint"><span class="cv-tabs" role="group" aria-label="選考試">${fams.map((g, i) => `<button class="cv-tab${i === k ? " on" : ""}" data-act="cv-go" data-f="${esc(g.id)}"${i === k ? ' aria-current="true"' : ""}>${esc(cvName(g))}</button>`).join("")}</span></div>
        <button class="cv-nav cv-navl" data-act="cv-step" data-d="-1" aria-label="上一個考試">‹</button>
        <button class="cv-nav cv-navr" data-act="cv-step" data-d="1" aria-label="下一個考試">›</button>
      </div>
    </div>
    <div class="cv-mob">
      <div class="cv-strip" role="tablist" aria-label="所有考試">${fams.map((g, i) => `<button class="cv-mini${i === k ? " on" : ""}" data-act="cv-go" data-f="${esc(g.id)}" aria-label="${esc(g.zh)}${g.zh2 ? " " + esc(g.zh2) : ""}">${coverHTML(g)}</button>`).join("")}</div>
      <div class="cv-rail" data-k="${k}">${fams.map((g, i) => `<div class="cv-slide" data-f="${esc(g.id)}">${coverHTML(g)}</div>`).join("")}</div>
      ${f.credit ? `<div class="cv-credit">${esc(f.credit)}・Public domain</div>` : ""}
    </div>
  </section>`;
}
/* 換封面：記住是哪一張；單一題庫的直接選起來，翰林版選回上次那一冊 */
let cvAnim = null, cvPanelTop = 0, cvMob = null;
const cvRel = (el, sr) => { const r = el.getBoundingClientRect(); return { x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height }; };
function coverGo(id, dir) {
  const fams = coverFams(BANKS.filter(b => !b.hidden)), f = fams.find(g => g.id === id); if (!f) return;
  const sel = store.sel, ui = store.ui || (store.ui = {});
  const was = ui.cvFam || (document.querySelector(".cv-hero") || {}).dataset?.f; if (was === id) return;
  ui.cvFam = id;
  if (!sel.multi && !f.banks.some(b => sel.banks.includes(b.id))) {
    const keep = f.banks.find(b => b.id === (ui["cvLast:" + id])) || f.banks[0];
    sel.banks = [keep.id]; sel.tags = Object.keys(keep.tags); sel.gMock = 0;
    if (keep.mockPapers) sel.mode = "custom";   // 換考試時先選隨機組卷（2026-12-27 Allen：希望先做隨機卷）
  }
  if (was && was !== id) { const cur = fams.find(g => g.id === was); if (cur) { const b = cur.banks.find(x => sel.banks.includes(x.id)); if (b) ui["cvLast:" + was] = b.id; } }
  /* 記下換之前每張封面的位置，換完再從那裡動過去（FLIP） */
  const sec = document.querySelector(".cv-sec");
  if (sec) {
    const sr = sec.getBoundingClientRect(), hero = sec.querySelector(".cv-hero"), at = {};
    sec.querySelectorAll(".cv-q").forEach(q => at[q.dataset.f] = cvRel(q, sr));
    if (hero) at[hero.dataset.f] = cvRel(hero, sr);
    cvAnim = { at, old: hero && hero.dataset.f, oldHTML: hero && hero.innerHTML, dir: dir || 1 };
  }
  cvPanelTop = 0;
  const rail = document.querySelector(".cv-rail");
  if (rail && cvMobile() && cvSwapMobile()) return;
  cvMob = null;
  save(); rerenderKeep();
}
/* 只換設定那一塊（題型、題數、考卷…）：封面、角色、任務都不動；捲動位置、展開狀態、焦點留在原地 */
function cvPanelSwap() {
  const sec = document.querySelector(".cv-sec"), old = sec && sec.querySelector(".cv-panel"); if (!old) return false;
  const tmp = document.createElement("div"); try { tmp.innerHTML = homeHTML(); } catch (e) { return false; }
  const ns = tmp.querySelector(".cv-sec"); if (!ns || ns.dataset.k !== sec.dataset.k) return false;
  const pan = ns.querySelector(".cv-panel"), top = old.scrollTop, sy = scrollY, fk = focusKey(), open = {}, keyOf = (d, k) => d.dataset.key || "d" + k;
  old.querySelectorAll("details").forEach((d, k) => open[keyOf(d, k)] = d.open);
  pan.querySelectorAll("details").forEach((d, k) => { const x = open[keyOf(d, k)]; if (x !== undefined) d.open = x; });
  const oldF = sec.querySelector(".start-float"), newF = pan.querySelector(".start-float"); if (newF) newF.remove();
  old.replaceWith(pan); pan.scrollTop = cvPanelTop = top;
  if (oldF && newF) { oldF.innerHTML = newF.innerHTML; oldF.disabled = newF.disabled; } else if (oldF) oldF.remove(); else if (newF) sec.appendChild(newF);
  cvSkills(tmp); startFloatSync(); focusBack(fk); if (scrollY !== sy) scrollTo(0, sy);
  return true;
}
/* 聽說讀寫進度跟著現在選的考試換（手機以前換了考試，這張卡還停在上一個；2026-12-27 F22） */
function cvSkills(tmp) {
  [".hh-skcard", ".hh-col-sk"].forEach(s => { const o = document.querySelector("#app " + s), n = tmp.querySelector(s); if (o && n && o.innerHTML !== n.innerHTML) o.innerHTML = n.innerHTML; });
}
/* 手機換考試：整頁重畫會讓 iPhone 上下跳，所以只把「設定」那塊換掉；封面列、上面的東西都不動 */
function cvSwapMobile() {
  save();
  const sec = document.querySelector(".cv-sec"), tmp = document.createElement("div");
  try { tmp.innerHTML = homeHTML(); } catch (e) { return false; }
  const ns = tmp.querySelector(".cv-sec"); if (!sec || !ns) return false;
  const sy = scrollY, app = document.getElementById("app");
  app.style.minHeight = document.documentElement.scrollHeight + "px";
  const oldF = document.querySelector(".start-float"), newF = ns.querySelector(".start-float");
  if (newF) newF.remove();
  sec.querySelector(".cv-panel").replaceWith(ns.querySelector(".cv-panel"));
  sec.querySelector(".cv-view").replaceWith(ns.querySelector(".cv-view"));
  const oc = sec.querySelector(".cv-mob .cv-credit"), nc = ns.querySelector(".cv-mob .cv-credit");
  if (oc && nc) oc.replaceWith(nc); else if (oc) oc.remove(); else if (nc) sec.querySelector(".cv-mob").appendChild(nc);
  cvSkills(tmp);
  sec.dataset.k = ns.dataset.k; sec.querySelector(".cv-rail").dataset.k = ns.dataset.k;
  const fid = (store.ui || {}).cvFam, rl = sec.querySelector(".cv-rail"), sl = rl.children[+rl.dataset.k];
  if (sl && Math.abs(cvCenter(rl, sl)) > rl.clientWidth * .3) { cvQuiet = Date.now() + 900; rl.scrollBy({ left: cvCenter(rl, sl), behavior: "smooth" }); }   // 不是用手滑的（鍵盤方向鍵）：封面跟著捲過去
  sec.querySelectorAll(".cv-mini").forEach(m => m.classList.toggle("on", m.dataset.f === fid));
  /* 浮動的開始作答鈕：留著原本那顆，只換文字，位置不會跳 */
  if (oldF && newF) { oldF.innerHTML = newF.innerHTML; oldF.disabled = newF.disabled; }
  else if (oldF) oldF.remove();
  else if (newF) sec.appendChild(newF);
  if (typeof startFloatSync === "function") startFloatSync();
  if (scrollY !== sy) scrollTo(0, sy);
  setTimeout(() => app.style.minHeight = "", 700);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    sec.querySelectorAll(".cv-panel>*,.cv-mob .cv-credit").forEach((el, i) => el.animate([{ opacity: 0 }, { opacity: 1 }],
      { duration: 380, delay: Math.min(i, 6) * 40, easing: "ease-out", fill: "backwards" }));
  return true;
}
function coverStep(d, wrap = true) {
  const sec = document.querySelector(".cv-sec"); if (!sec) return false;
  const k = +sec.dataset.k, n = +sec.dataset.n; let j = k + d;
  if (!wrap && (j < 0 || j >= n)) return false;
  j = (j + n) % n;
  coverGo(coverFams(BANKS.filter(b => !b.hidden))[j].id, d); return true;
}
const cvMobile = () => matchMedia("(max-width:899px),(orientation:portrait) and (max-width:1100px)").matches;
function coverSync() {
  const sec = document.querySelector(".cv-sec"); if (!sec) { cvAnim = null; return; }
  const pan = sec.querySelector(".cv-panel"); if (pan) pan.scrollTop = cvPanelTop;
  const sf = pan && pan.querySelector(".start-float"); if (sf) sec.appendChild(sf);
  cvNear();
  const rail = sec.querySelector(".cv-rail");
  if (rail && cvMobile()) {
    const m = cvMob; cvMob = null;
    const app = document.getElementById("app");
    if (m) {   // 換完：封面列留在原本的位置，頁面高度先撐住，下面的文字淡入
      app.style.minHeight = m.h + "px"; setTimeout(() => app.style.minHeight = "", 700);
      cvQuiet = Date.now() + 300; rail.scrollLeft = m.left;
    } else { cvQuiet = Date.now() + 300; const s = rail.children[+rail.dataset.k]; if (s) rail.scrollLeft += cvCenter(rail, s); }
    cvShade(rail);
    if (m && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sec.querySelectorAll(".cv-panel>*,.cv-mob .cv-credit").forEach((el, i) => el.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
        { duration: 420, delay: Math.min(i, 6) * 40, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));
      sec.querySelectorAll(".cv-mini").forEach(el => el.style.transition = "none");
      requestAnimationFrame(() => sec.querySelectorAll(".cv-mini").forEach(el => el.style.transition = ""));
    }
    cvAnim = null; return;
  }
  const a = cvAnim; cvAnim = null;
  if (!a || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sr = sec.getBoundingClientRect(), E = "cubic-bezier(.7,0,.16,1)", D = 900;
  const flip = (el, from, to, opt = {}) => el.animate([{ transform: `translate(${from.x - to.x}px,${from.y - to.y}px) scale(${from.w / to.w})`, opacity: opt.o0 ?? 1 }, { transform: "none", opacity: 1 }],
    { duration: opt.d || D, delay: opt.delay || 0, easing: E, fill: "backwards" });
  const hero = sec.querySelector(".cv-hero"), H = cvRel(hero, sr), seen = new Set();
  /* 大封面：從原本縮圖的位置放大過來；往回換時從左邊放大進來 */
  if (a.at[hero.dataset.f]) flip(hero, a.at[hero.dataset.f], H);
  else hero.animate([{ transform: "translateX(-14%) scale(.82)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: D, easing: E });
  seen.add(hero.dataset.f);
  /* 右邊的縮圖：還在的從舊位置移過去，新排進來的從右邊滑進來 */
  sec.querySelectorAll(".cv-q").forEach((q, i) => {
    const to = cvRel(q, sr), from = a.at[q.dataset.f]; seen.add(q.dataset.f);
    if (from) flip(q, from, to);
    else q.animate([{ transform: "translateX(70%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: D, delay: 120 + i * 60, easing: E, fill: "backwards" });
  });
  /* 原本的大封面如果沒有留在畫面上：縮小、淡出 */
  if (a.old && !seen.has(a.old) && a.at[a.old]) {
    const o = a.at[a.old], g = document.createElement("div");
    g.className = "cv-ghost"; g.style.cssText = `left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px`; g.innerHTML = a.oldHTML;
    sec.appendChild(g);
    g.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${a.dir > 0 ? "-22%" : "30%"},6%) scale(.5)`, opacity: 0 }], { duration: D * .8, easing: E, fill: "forwards" }).onfinish = () => g.remove();
  }
  sec.querySelectorAll(".cv-panel>*,.cv-credit").forEach((el, i) => el.animate([{ opacity: 0, translate: "0 14px" }, { opacity: 1, translate: "0 0" }],
    { duration: 560, delay: 260 + Math.min(i, 6) * 45, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));
}
/* 手機封面列：每張依離中間多遠連續調整大小和亮度（只動 transform／opacity），手指滑到哪就亮到哪，不會停下來才突然變亮 */
let cvTimer = 0, cvQuiet = 0, cvRaf = 0;
const cvCenter = (rail, s) => { const r = rail.getBoundingClientRect(), q = s.getBoundingClientRect(); return q.left + q.width / 2 - (r.left + r.width / 2); };
function cvShade(rail) {
  const w = rail.clientWidth * .62 || 1;
  [...rail.children].forEach(s => { const t = Math.min(1, Math.abs(cvCenter(rail, s)) / w); s.style.transform = `scale(${1 - .3 * t})`; s.style.opacity = 1 - .55 * t; });
}
document.addEventListener("scroll", e => {
  const rail = e.target; if (!rail.classList || !rail.classList.contains("cv-rail")) return;
  cancelAnimationFrame(cvRaf); cvRaf = requestAnimationFrame(() => cvShade(rail));
  if (Date.now() < cvQuiet) return;
  clearTimeout(cvTimer);
  cvTimer = setTimeout(() => {
    let best = 0, bd = 1e9; [...rail.children].forEach((s, i) => { const d = Math.abs(cvCenter(rail, s)); if (d < bd) { bd = d; best = i; } });
    if (best !== +rail.dataset.k) coverGo(rail.children[best].dataset.f);
  }, 160);
}, true);
/* 視窗變窄、平板轉向：手機版的封面列剛出現時停在最左邊，手指一碰就會換成第一個考試（國中）；寬度一變就把現在這張捲回中間（2026-12-27 F24） */
let cvW = innerWidth, cvRzT = 0;
function cvRecenter() {
  const rail = document.querySelector(".cv-rail"); if (!rail || !cvMobile()) return;
  clearTimeout(cvTimer); cvQuiet = Date.now() + 450; const s = rail.children[+rail.dataset.k]; if (s) rail.scrollLeft += cvCenter(rail, s); cvShade(rail);
}
addEventListener("resize", () => { if (innerWidth === cvW) return; cvW = innerWidth; cvRecenter(); clearTimeout(cvRzT); cvRzT = setTimeout(cvRecenter, 260); });
/* 左邊設定捲到哪裡：換題型、題數時畫面會重畫，要留在原位 */
document.addEventListener("scroll", e => { if (e.target.classList && e.target.classList.contains("cv-panel")) cvPanelTop = e.target.scrollTop; }, true);
/* 手機：在封面上左右滑 */
let cvTouch = null;
document.addEventListener("touchstart", e => { const v = e.target.closest && e.target.closest(".cv-view"); cvTouch = v && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
document.addEventListener("touchend", e => {
  if (!cvTouch) return; const t = e.changedTouches[0], dx = t.clientX - cvTouch.x, dy = t.clientY - cvTouch.y; cvTouch = null;
  if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) coverStep(dx < 0 ? 1 : -1);
}, { passive: true });
document.addEventListener("click", e => {
  const st = e.target.closest('[data-act="cv-step"]'); if (st) { e.stopPropagation(); coverStep(+st.dataset.d); return; }
  const t = e.target.closest('[data-act="cv-go"]'); if (!t) return;
  e.stopPropagation();
  const rail = document.querySelector(".cv-rail");
  if (rail && cvMobile()) { const s = [...rail.children].find(x => x.dataset.f === t.dataset.f); if (s) { rail.scrollBy({ left: cvCenter(rail, s), behavior: "smooth" }); return; } }
  const sec = document.querySelector(".cv-sec"), fams = coverFams(BANKS.filter(b => !b.hidden)), j = fams.findIndex(g => g.id === t.dataset.f);
  coverGo(t.dataset.f, sec && j < +sec.dataset.k ? -1 : 1);
}, true);
document.addEventListener("keydown", e => {
  if (!["ArrowLeft", "ArrowRight"].includes(e.key) || !e.target.closest || !e.target.closest(".cv-sec") || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  e.preventDefault(); coverStep(e.key === "ArrowLeft" ? -1 : 1);
});
