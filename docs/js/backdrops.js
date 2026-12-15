/* ===== 網站背景庫（2026-12-16）=====
   主題（深色／淺色）在設定頁照舊直接按；背景是另一層選擇：「預設」＝原本的液態玻璃（跟著主題換深淺），
   其他背景放在背景庫裡，按「更換」打開。之後背景會越來越多（也可能進商店），所以設定頁只顯示目前這張，不全部攤開。
   新增背景：在 BACKDROPS 最後加一筆，圖放 img/backdrop/<id>-2560.webp、-1440.webp、-p.webp（手機直式 1080×1920）、-t.webp（縮圖 480×270）。
   id 上線後不可改（存在學生的 store.settings.backdrop）。
   tone＝這張圖本身是亮還是暗：選了會自動把主題換成同一種（文字才看得清楚）；之後學生自己改主題也可以，遮罩會加深。 */
const BD_SERIES = [
  { id: "apx", name: "APX 預設" },
  { id: "paint", name: "復古油畫" },
  { id: "tech", name: "黑白科技" },
];
const BACKDROPS = [
  { id: "boat", series: "paint", name: "紙船出航", tone: "light", pos: "64% 50%" },
  { id: "letters", series: "tech", name: "字母與元素", tone: "dark", pos: "50% 50%" },
];
function bdCur() { const id = (store.settings || {}).backdrop; return BACKDROPS.find(b => b.id === id) || null; }

function applyBackdrop() {
  const b = bdCur(), root = document.documentElement, ph = root;   // 變數放在 html 上：index.html 開頭的小 script 也照這樣先設好，載入時不會先閃一下預設背景
  if (!b) {
    delete root.dataset.bd; root.classList.remove("bd-on", "bd-off-tone");
    ph.style.removeProperty("--bd-l"), ph.style.removeProperty("--bd-m"), ph.style.removeProperty("--bd-p"), ph.style.removeProperty("--bd-pos");
    return;
  }
  root.dataset.bd = b.id; root.classList.add("bd-on");
  root.classList.toggle("bd-off-tone", (root.dataset.theme || "dark") !== b.tone);
  {
    ph.style.setProperty("--bd-l", `url("${new URL(`img/backdrop/${b.id}-2560.webp`, location.href).href}")`);
    ph.style.setProperty("--bd-m", `url("${new URL(`img/backdrop/${b.id}-1440.webp`, location.href).href}")`);
    ph.style.setProperty("--bd-p", `url("${new URL(`img/backdrop/${b.id}-p.webp`, location.href).href}")`);
    ph.style.setProperty("--bd-pos", b.pos || "50% 50%");
  }
}

const BD_CK = `<svg class="bd-ck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
function bdThumb(b) { return b ? `img/backdrop/${b.id}-t.webp` : `img/backdrop/default-${curTheme() === "light" ? "light" : "dark"}-t.webp`; }

/* 設定頁「外觀與聲音」裡的一列：目前背景的縮圖＋名字＋更換 */
function backdropRowHTML() {
  const b = bdCur();
  return `<div class="set-row bd-row"><span>背景</span><button class="bd-now" data-act="bd-open" aria-label="更換背景">
    <img src="${bdThumb(b)}" alt="" loading="lazy"><span class="bd-now-t"><b>${b ? esc(b.name) : "預設"}</b><small>${b ? esc(BD_SERIES.find(s => s.id === b.series).name) : "液態玻璃・跟著主題"}</small></span><span class="bd-go">更換</span></button></div>`;
}

function bdTile(b) {
  const on = (bdCur() || null) === b;
  return `<button class="bd-tile${on ? " on" : ""}" data-act="bd-pick" data-v="${b ? b.id : ""}" aria-pressed="${on}">
    <span class="bd-img"><img src="${bdThumb(b)}" alt="" loading="lazy">${on ? BD_CK : ""}</span>
    <span class="bd-name">${b ? esc(b.name) : "液態玻璃"}<small>${b ? (b.tone === "light" ? "淺色" : "深色") : "跟著主題"}</small></span></button>`;
}
function backdropSheet() {
  let h = `<div class="bd-lib"><div class="bd-head"><h3>背景庫</h3><button class="btn sm ghost" data-act="bd-close">完成</button></div>
    <div class="muted bd-tip">深色、淺色在設定頁直接切換；選一張背景會自動換成適合它的深淺。</div>`;
  BD_SERIES.forEach(s => {
    const list = s.id === "apx" ? [null] : BACKDROPS.filter(b => b.series === s.id);
    if (!list.length) return;
    h += `<div class="bd-sec"><div class="bd-sh">${esc(s.name)}<span>${list.length}</span></div><div class="bd-grid">${list.map(bdTile).join("")}</div></div>`;
  });
  sheet(h + `</div>`);
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-act]"); if (!t) return;
  const a = t.dataset.act;
  if (a === "bd-open") backdropSheet();
  else if (a === "bd-close") closeSheet();
  else if (a === "bd-pick") {
    const id = t.dataset.v || "", b = BACKDROPS.find(x => x.id === id);
    store.settings.backdrop = id;
    const root = document.documentElement;
    root.classList.add("theme-anim");
    if (b && store.settings.theme !== b.tone) store.settings.theme = b.tone;
    save(true); applyTheme(); applyBackdrop();
    setTimeout(() => root.classList.remove("theme-anim"), 700);
    backdropSheet(); render();
  }
});
applyBackdrop();
