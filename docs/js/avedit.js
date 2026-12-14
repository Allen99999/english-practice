/* ===== 紙娃娃角色編輯器（2026-12-14，取代舊的手繪角色選角面板）=====
   - openAvEditor(who, welcome)：全螢幕，左邊角色站在站台上即時預覽，右邊分頁換膚色／髮型／上衣／下身／鞋子／配件與顏色。
   - 存在 store.cards[名字].av（紙娃娃設定）；char／outfit／scene 照舊保留（老師總覽、舊名片還在用）。
   - card.js 的 openCardEditor 會轉來這裡，所以首頁、設定頁、名字查詢後的「選角色」都用這個。 ===== */
const AE_TABS = [
  ["skin", "膚色", () => Object.keys(AV_SKIN).map(k => [k, ""]), ["eyes", ["#3a2a20", "#1b1c20", "#3a5a8a", "#2f6a4a", "#6a4a8a"], "眼睛"], true],
  ["hair", "髮型", () => Object.entries(AV_HAIR).map(([k, v]) => [k, v.name]), ["hairColor", ["#1f1a18", "#4a2f20", "#a0522d", "#e7c27a", "#d94f7a", "#6a7bd8", "#e8e8ee"]], true],
  ["top", "上衣", () => Object.entries(AV_TOPS).map(([k, v]) => [k, v.name]), ["topColor", ["#e8743b", "#ff7eb6", "#2f8f6a", "#27325a", "#7b4fd6", "#5fa8e8", "#f2f2f4", "#1b1c20"]], false],
  ["bottom", "下身", () => Object.entries(AV_BOTTOMS).map(([k, v]) => [k, v.name]), ["bottomColor", ["#2c3446", "#3b5a8c", "#5a3a4a", "#c9b48a", "#1b1c20"]], false],
  ["shoes", "鞋子", () => Object.entries(AV_SHOES).map(([k, v]) => [k, v.name]), ["shoeColor", ["#ffffff", "#1b1c20", "#7a4a2a", "#e8743b"]], false],
  ["acc", "配件", () => Object.entries(AV_ACCS).map(([k, v]) => [k, v.name]), ["accColor", ["#ff4fa8", "#38e1ff", "#ffd66b", "#c42f3c", "#3a2a20"]], true]
];
const AE_SKIN_NAME = { light: "白皙", warm: "暖色", tan: "小麥", brown: "棕色", deep: "深色" };
let AE = null;

function openAvEditor(who, welcome) {
  if (!who || document.querySelector(".ae-scrim")) return;
  const c = typeof cardOf === "function" ? cardOf(who) : null;
  AE = { who, welcome: !!welcome, tab: "skin", cfg: Object.assign({}, AV_DEFAULT, c ? avCfgOf(who) : AV_PRESETS[Math.floor(Math.random() * AV_PRESETS.length)].cfg) };
  const sc = document.createElement("div");
  sc.className = "ae-scrim"; sc.setAttribute("role", "dialog"); sc.setAttribute("aria-modal", "true"); sc.setAttribute("aria-label", "角色編輯器");
  sc.innerHTML = `<div class="ae-box">
    <div class="ae-stage"><div class="hh-figure ae-figure">${podiumSVG()}<div class="av hh-av on loop ae-av" data-expr="idle"></div></div>
      <div class="ae-presets"></div></div>
    <div class="ae-panel"></div></div>`;
  document.body.appendChild(sc);
  document.documentElement.classList.add("ae-open");
  aeDraw(true);
  sc.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: "both" });
  sc.querySelector(".ae-box").animate([{ opacity: 0, transform: "translateY(16px) scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.16,1,.3,1)", fill: "both" });
  setTimeout(() => { const av = sc.querySelector(".ae-av"); if (av) avPlay(av, "wave"); }, 300);
}
function aeDraw(all, act) {
  const sc = document.querySelector(".ae-scrim"); if (!sc || !AE) return;
  const cfg = AE.cfg, av = sc.querySelector(".ae-av");
  av.innerHTML = avatarSVG(cfg);
  if (all) sc.querySelector(".ae-presets").innerHTML = `<div class="ae-lbl">快速選一位</div><div class="ae-prow">${AV_PRESETS.map((p, i) =>
    `<button class="ae-pre" data-act="ae-pre" data-i="${i}" aria-label="${esc(p.name)}"><span class="av" data-expr="happy">${avatarSVG(p.cfg, { bust: true })}</span><b>${esc(p.name)}</b></button>`).join("")}</div>`;
  const panel = sc.querySelector(".ae-panel"), y = panel.scrollTop;
  const tab = AE_TABS.find(t => t[0] === AE.tab), [k, , opts, col, bust] = tab;
  panel.innerHTML = `<div class="ae-head"><h3>${AE.welcome ? `Welcome, ${esc(AE.who)}！打造你的角色` : "換角色・造型"}</h3><span class="muted">之後隨時可以在首頁或「設定」再改</span></div>
  <div class="ae-tabs" role="tablist">${AE_TABS.map(t => `<button role="tab" class="ae-tab ${t[0] === AE.tab ? "on" : ""}" aria-selected="${t[0] === AE.tab}" data-act="ae-tab" data-v="${t[0]}">${t[1]}</button>`).join("")}</div>
  <div class="ae-opts ${bust ? "bust" : "full"}">${opts().map(([v, name]) => {
    const on = cfg[k] === v, pv = Object.assign({}, cfg, { [k]: v });
    return `<button class="ae-opt ${on ? "on" : ""}" aria-pressed="${on}" data-act="ae-set" data-k="${k}" data-v="${v}"><span class="av" data-expr="idle">${avatarSVG(pv, { bust })}</span><b>${esc(name || AE_SKIN_NAME[v] || v)}</b></button>`;
  }).join("")}</div>
  ${col ? `<div class="ae-lbl">${col[2] || "顏色"}</div><div class="ae-sw">${col[1].map(c => `<button class="${(cfg[col[0]] || "").toLowerCase() === c ? "on" : ""}" aria-pressed="${(cfg[col[0]] || "").toLowerCase() === c}" data-act="ae-set" data-k="${col[0]}" data-v="${c}" style="background:${c}" aria-label="顏色 ${c}"></button>`).join("")}</div>` : ""}
  <div class="row ae-actions"><button class="btn ghost" data-act="ae-rand">${I.shuffle || ""}隨機</button><span style="flex:1"></span>
    <button class="btn ghost" data-act="ae-close">${AE.welcome ? "先用這樣" : "取消"}</button><button class="btn primary" data-act="ae-done">${I.check}完成</button></div>`;
  panel.scrollTop = y;
  if (act) avPlay(av, act);
}
function closeAvEditor(saveIt) {
  const sc = document.querySelector(".ae-scrim"); if (!sc || !AE) return;
  if (saveIt || AE.welcome) {
    const old = (store.cards || {})[AE.who] || {}, pre = AV_PRESETS.find(p => JSON.stringify(Object.assign({}, AV_DEFAULT, p.cfg)) === JSON.stringify(AE.cfg));
    (store.cards || (store.cards = {}))[AE.who] = { char: pre ? pre.name.toLowerCase() : (old.char || "kai"), outfit: old.outfit || "court", scene: old.scene || "court", av: Object.assign({}, AE.cfg), updated: Date.now() };
    save(true);
    if (typeof syncCards === "function" && (store.codes || {})[AE.who]) setTimeout(() => syncCards(true), 0);   // 馬上傳到雲端，其他裝置開站就會更新
  }
  document.documentElement.classList.remove("ae-open");
  const out = sc.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" });
  out.onfinish = () => { sc.remove(); AE = null; if (["home", "hist", "result", "settings"].includes(view)) rerenderKeep(); };
  if (saveIt) toast("角色已儲存");
}
document.addEventListener("click", e => {
  if (!AE) return;
  const sc = document.querySelector(".ae-scrim");
  if (e.target === sc) { closeAvEditor(false); return; }
  const a = e.target.closest("[data-act^='ae-']"); if (!a) return;
  const act = a.dataset.act;
  if (act === "ae-tab") { AE.tab = a.dataset.v; aeDraw(false); const p = sc.querySelector(".ae-panel"); if (p) p.scrollTop = 0; }
  else if (act === "ae-set") { AE.cfg[a.dataset.k] = a.dataset.v; aeDraw(false, "hop"); }
  else if (act === "ae-pre") { AE.cfg = Object.assign({}, AV_DEFAULT, AV_PRESETS[+a.dataset.i].cfg); aeDraw(false, "wave"); }
  else if (act === "ae-rand") {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    AE_TABS.forEach(([k, , opts, col]) => { AE.cfg[k] = pick(opts())[0]; if (col) AE.cfg[col[0]] = pick(col[1]); });
    if (Math.random() < .4) AE.cfg.acc = "none";
    aeDraw(false, "correct");
  }
  else if (act === "ae-close") closeAvEditor(false);
  else if (act === "ae-done") closeAvEditor(true);
});
document.addEventListener("keydown", e => { if (AE && e.key === "Escape") { e.stopPropagation(); closeAvEditor(false); } }, true);
