/* ===== 網站背景庫（2026-12-16）=====
   設定頁「主題」的淺色、深色＝原本那兩張液態玻璃背景，照舊直接按（按了會清掉背景庫選的圖）。
   背景庫：依每張圖本身的顏色分成「淺色」「深色」兩區（液態玻璃淺／深也放在各區第一格），選了網站就跟著那一區的深淺。
   之後背景會越來越多（也可能進商店），所以設定頁只顯示目前這張＋「更換」，不全部攤開。
   新增背景：在 BACKDROPS 最後加一筆（tone＝圖本身是 light 還是 dark，決定放哪一區、網站用哪種深淺），
   圖放 img/backdrop/<id>-2560.webp、-1440.webp、-p.webp（手機直式 1080×1920）、-t.webp（縮圖 480×270）。
   id 上線後不可改（存在學生的 store.settings.backdrop）。新背景不加遮罩，照原圖顯示。
   等級解鎖（2026-12-16 Allen）：液態玻璃淺／深、紙船出航、字母與元素免費；其他用 lv 欄位，每 5 級淺色、深色各解鎖一張
   （Lv 5、Lv 10、之後 Lv 15、20…，新背景照這個規則填 lv）。沒解鎖的變暗、標「Lv N 解鎖」，點了只跳提示不套用；
   已經在用的照舊能用。等級＝目前使用者的 card.js playerStats（經驗值由後端算）。 */
const BD_TONES = [{ id: "light", name: "淺色" }, { id: "dark", name: "深色" }];
const BACKDROPS = [   // 背景庫裡照這個順序排；手機直式圖（-p）是另外構圖的（B 用程式重畫成直式，A 重新裁切），不是電腦版直接切中間
  { id: "sky", from: "復古油畫", name: "雲海", tone: "light", pos: "50% 50%", lv: 5 },
  { id: "summit", from: "復古油畫", name: "山頂黎明", tone: "light", pos: "50% 60%", lv: 10 },
  { id: "boat", from: "復古油畫", name: "紙船出航", tone: "light", pos: "64% 50%" },
  { id: "grid", from: "黑白科技", name: "座標格線", tone: "dark", pos: "50% 50%", lv: 5 },
  { id: "contour", from: "黑白科技", name: "等高線山頂", tone: "dark", pos: "50% 70%", lv: 10 },
  { id: "letters", from: "黑白科技", name: "字母與元素", tone: "dark", pos: "50% 50%" },
];
/* 目前使用者的等級；沒有使用者算 Lv 1 */
function bdLv() {
  try { const who = typeof homeUser === "function" ? homeUser().who : store.who; return who && typeof playerStats === "function" ? playerStats(who).lv.L : 1; } catch (e) { return 1; }
}
const bdNeed = (b, lv) => b && b.lv && lv < b.lv && (store.settings || {}).backdrop !== b.id ? b.lv : 0;   // 已經在用的照舊能用
function bdCur() { const id = (store.settings || {}).backdrop; return BACKDROPS.find(b => b.id === id) || null; }

function applyBackdrop() {
  const b = bdCur(), root = document.documentElement;   // 變數放在 html 上：index.html 開頭的小 script 也照這樣先設好，載入時不會先閃一下預設背景
  if (!b) {
    delete root.dataset.bd; root.classList.remove("bd-on");
    ["--bd-l", "--bd-m", "--bd-p", "--bd-pos"].forEach(k => root.style.removeProperty(k));
    return;
  }
  root.dataset.bd = b.id; root.classList.add("bd-on");
  const u = k => `url("${new URL(`img/backdrop/${b.id}-${k}.webp`, location.href).href}")`;
  root.style.setProperty("--bd-l", u("2560"));
  root.style.setProperty("--bd-m", u("1440"));
  root.style.setProperty("--bd-p", u("p"));
  root.style.setProperty("--bd-pos", b.pos || "50% 50%");
}

/* 沒解鎖的背景：中間一個鎖頭（2026-12-16 Allen：畫面不要變暗、不要 emoji） */
const BD_LOCK = `<span class="bd-lock" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.6"/><path d="M8.2 10.5V7.6a3.8 3.8 0 0 1 7.6 0v2.9"/><path d="M12 14.6v2.2"/></svg></span>`;
const BD_CK = `<svg class="bd-ck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
/* 一格的資料：b＝背景庫的圖；沒有 b＝那個深淺的液態玻璃 */
function bdItem(b, tone) {
  return b ? { v: b.id, tone: b.tone, name: b.name, from: b.from, img: `img/backdrop/${b.id}-t.webp`, lv: b.lv || 0 }
    : { v: "", tone, name: "液態玻璃", from: "APX 預設", img: `img/backdrop/default-${tone}-t.webp` };
}
function bdNow() { const b = bdCur(); return bdItem(b, curTheme() === "light" ? "light" : "dark"); }

/* 設定頁「外觀與聲音」裡的一列：目前背景的縮圖＋名字＋更換 */
function backdropRowHTML() {
  const it = bdNow(), tn = it.tone === "light" ? "淺色" : "深色";
  return `<div class="set-row bd-row"><span>背景</span><button class="bd-now" data-act="bd-open" aria-label="更換背景">
    <img src="${it.img}" alt="" loading="lazy"><span class="bd-now-t"><b>${esc(it.name)}</b><small>${tn}・${esc(it.from)}</small></span><span class="bd-go">更換</span></button></div>`;
}

function bdTile(it, lv) {
  const cur = bdNow(), on = cur.v === it.v && cur.tone === it.tone, need = bdNeed(BACKDROPS.find(b => b.id === it.v), lv);
  return `<button class="bd-tile${on ? " on" : ""}${need ? " lk" : ""}" data-act="bd-pick" data-v="${it.v}" data-t="${it.tone}" aria-pressed="${on}"${need ? ` aria-label="${esc(it.name)}，Lv ${need} 解鎖"` : ""}>
    <span class="bd-img"><img src="${it.img}" alt="" loading="lazy">${on ? BD_CK : ""}${need ? `${BD_LOCK}<i class="bd-lv">Lv ${need}<em> 解鎖</em></i>` : ""}</span>
    <span class="bd-name">${esc(it.name)}<small>${esc(it.from)}</small></span></button>`;
}
function backdropSheet() {
  const lv = bdLv();
  let h = `<div class="bd-lib"><div class="bd-head"><h3>背景庫</h3><button class="btn sm ghost" data-act="bd-close">完成</button></div>
    <div class="muted bd-tip">依圖本身的顏色分成淺色、深色；選哪一張，網站就跟著用那種深淺。有鎖頭的背景升到該等級就能用（你現在 Lv ${lv}）。</div>`;
  BD_TONES.forEach(t => {   // 免費的在前，要解鎖的照等級低到高
    const list = [bdItem(null, t.id), ...BACKDROPS.filter(b => b.tone === t.id).map((b, i) => [b, i]).sort((x, y) => (x[0].lv || 0) - (y[0].lv || 0) || x[1] - y[1]).map(x => bdItem(x[0]))];
    h += `<div class="bd-sec"><div class="bd-sh">${t.name}<span>${list.length}</span></div><div class="bd-grid">${list.map(it => bdTile(it, lv)).join("")}</div></div>`;
  });
  sheet(h + `</div>`);
}

function bdSet(id, tone) {
  const root = document.documentElement;
  root.classList.add("theme-anim");
  store.settings.backdrop = id; store.settings.theme = tone;
  save(true); applyTheme();
  setTimeout(() => root.classList.remove("theme-anim"), 700);
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-act]"); if (!t) return;
  const a = t.dataset.act;
  if (a === "bd-open") backdropSheet();
  else if (a === "bd-close") closeSheet();
  else if (a === "bd-pick") {
    const b = BACKDROPS.find(x => x.id === t.dataset.v), need = bdNeed(b, bdLv());
    if (need) { toast(`「${b.name}」Lv ${need} 解鎖・你現在 Lv ${bdLv()}`); return; }
    bdSet(b ? b.id : "", b ? b.tone : (t.dataset.t === "light" ? "light" : "dark"));
    backdropSheet(); render();
  }
});
applyBackdrop();
