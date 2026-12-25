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
/* 角色系列（2026-12-14）：「角色」分頁列出各系列，點開來選。之後特殊系列會移到「商店」。
   doll＝APX 原創（紙娃娃，可以換膚色、髮型、衣服）；其他系列是整隻角色（cfg.br＝角色 id），不能換裝，但每隻有專屬動作。 */
const AE_SERIES = [
  { id: "apx", name: "APX 原創角色", note: "可以自己換膚色、髮型、衣服", doll: true },
  { id: "brainrot", name: "Italian Brainrot", note: "義大利迷因角色，每隻都有自己的專屬動作", ids: () => typeof BR_ORDER !== "undefined" ? BR_ORDER : [] },
  { id: "twfood", name: "台灣小吃", note: "珍奶、雞排…會動的台灣小吃，每隻都有自己的專屬動作", ids: () => typeof TW_ORDER !== "undefined" ? TW_ORDER : [] },
  { id: "fairy", name: "童話", note: "小王子、小紅帽…水彩繪本風的童話角色，灰姑娘會變身", ids: () => typeof FT_ORDER !== "undefined" ? FT_ORDER : [] }
];
const aeIsBr = () => !!(AE && AE.cfg.br && typeof BR_CHARS !== "undefined" && BR_CHARS.some(c => c.id === AE.cfg.br));
const aeBr = () => aeIsBr() ? BR_CHARS.find(c => c.id === AE.cfg.br) : null;
let AE = null;
/* ---------- 等級解鎖（2026-12-16 Allen）：髮型、配件有一部分要等級（avatar.js 的 AV_LV），其他全部開放 ----------
   沒解鎖的選項變暗、標「Lv N 解鎖」，點了一樣可以試穿，但不能按完成。
   例外（照舊能用）：① APX 原創角色預設的搭配：髮型＋配件的組合和某位原創角色一樣（例如 Jaylen 的捲髮＋發光耳機）就直接解鎖
   （2026-12-16 Allen：維持這樣，不要改成只認整套）② 等級鎖上線前就穿著的（AE.orig）。
   等級照 card.js 的 playerStats（目前在瀏覽器裡算）。 */
const aeLv = who => { try { return typeof playerStats === "function" ? playerStats(who).lv.L : 1; } catch (e) { return 1; } };
const aePP = () => { try { return typeof ppBest === "function" && ppBest() > 0; } catch (e) { return false; } };
function aeNeed(slot, key, cfg) {   // 能用回 null，不能用回需求（數字＝等級、"pp"＝正向心理學課程限定）
  const r = (AV_LV[slot] || {})[key]; if (r == null) return null;
  if (r === "pp" ? aePP() : AE.lv >= r) return null;
  if (AE.orig && AE.orig[slot] === key) return null;
  if ((slot === "hair" || slot === "acc") && AV_PRESETS.some(p => (p.cfg.hair || AV_DEFAULT.hair) === cfg.hair && (p.cfg.acc || "none") === (cfg.acc || "none"))) return null;
  return r;
}
const aeLocks = cfg => cfg.br ? [] : Object.keys(AV_LV).map(s => [s, cfg[s], aeNeed(s, cfg[s], cfg)]).filter(x => x[2] != null);
const AE_PARTS = () => ({ hair: AV_HAIR, top: AV_TOPS, bottom: AV_BOTTOMS, shoes: AV_SHOES, acc: AV_ACCS });
const aePartName = (slot, key) => ((AE_PARTS()[slot] || {})[key] || {}).name || key;
/* 選項排序（2026-12-16 Allen）：不用解鎖的照原本順序放前面，要等級解鎖的放後面、等級低到高，課程限定款最後 */
const aeRank = (slot, key) => { const r = (AV_LV[slot] || {})[key]; return r == null ? 0 : typeof r === "number" ? r : 99; };
const aeSorted = (slot, list) => list.map((x, i) => [x, i]).sort((a, b) => aeRank(slot, a[0][0]) - aeRank(slot, b[0][0]) || a[1] - b[1]).map(x => x[0]);
const aeLvTxt = r => r === "pp" ? "正向心理學課程限定" : `Lv ${r} 解鎖`;
/* 把還不能用的換回原本的（或免費的），「先用這樣」、隨機用 */
const AE_FREE = { hair: "short", top: "tee", bottom: "jeans", shoes: "sneakers", acc: "none" };
function aeFixLocks(cfg) { aeLocks(cfg).forEach(([s]) => { cfg[s] = AE.orig && !aeNeed(s, AE.orig[s], Object.assign({}, cfg, { [s]: AE.orig[s] })) ? AE.orig[s] : AE_FREE[s]; }); return cfg; }

function openAvEditor(who, welcome) {
  if (!who || document.querySelector(".ae-scrim")) return;
  const c = typeof cardOf === "function" ? cardOf(who) : null;
  AE = { who, welcome: !!welcome, tab: "role", lv: aeLv(who), cfg: Object.assign({}, AV_DEFAULT, c ? avCfgOf(who) : AV_PRESETS[Math.floor(Math.random() * AV_PRESETS.length)].cfg) };
  AE.orig = c ? Object.assign({}, AE.cfg) : null;
  const se0 = aeIsBr() && AE_SERIES.find(x => !x.doll && x.ids().includes(AE.cfg.br));   // 一開始打開目前角色所在的系列
  AE.open = { [se0 ? se0.id : "apx"]: true };
  const sc = document.createElement("div");
  sc.className = "ae-scrim"; sc.setAttribute("role", "dialog"); sc.setAttribute("aria-modal", "true"); sc.setAttribute("aria-label", "角色編輯器");
  sc.innerHTML = `<div class="ae-box">
    <div class="ae-stage"><div class="hh-figure ae-figure">${podiumSVG()}<div class="av hh-av on loop ae-av" data-expr="idle"></div></div>
      <div class="ae-who"></div></div>
    <div class="ae-panel"></div></div>`;
  document.body.appendChild(sc);
  document.documentElement.classList.add("ae-open");
  aeDraw(true);
  sc.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: "both" });
  sc.querySelector(".ae-box").animate([{ opacity: 0, transform: "translateY(16px) scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.16,1,.3,1)", fill: "both" });
  setTimeout(() => { const av = sc.querySelector(".ae-av"); if (av) avPlay(av, "wave"); }, 300);
}
/* 系列裡的角色按鈕；縮圖畫好就存起來（同一隻每次重畫都一樣，不用再算一次 SVG） */
const AE_THUMB = new Map();
/* 縮圖改成 <img>（SVG 轉成圖片網址）：瀏覽器只要點陣化一次，不用把幾十個帶漸層的 SVG 放進畫面，手機展開系列才不卡（2026-12-14）。
   圖片裡讀不到網站的 CSS，所以把「只顯示這個表情、特效先藏起來」的規則直接塞進 SVG */
function aeImg(svg, expr) {
  const css = `<style>.ex{display:none}.ex-${expr}{display:inline}.br-fx,.br-spark,.br-sfx,.av-fx,.av-spark,.tw-puff,.ft-form2{opacity:0}</style>`;
  const s = svg.replace(/<svg([^>]*)>/, (m, at) => `<svg${/xmlns=/.test(at) ? "" : ' xmlns="http://www.w3.org/2000/svg"'}${at}>${css}`);
  return `<img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}" alt="" decoding="async" draggable="false">`;
}
function aeThumb(key, mk) { let h = AE_THUMB.get(key); if (!h) { h = mk(); AE_THUMB.set(key, h); } return h; }
function aeItems(se) {
  const cfg = AE.cfg, br = aeBr();
  return se.doll ? AV_PRESETS.map((p, i) => {
    const on = !br && JSON.stringify(Object.assign({}, AV_DEFAULT, p.cfg)) === JSON.stringify(cfg);
    return `<button class="ae-ch ${on ? "on" : ""}" aria-pressed="${on}" data-act="ae-pre" data-i="${i}"><span class="av" data-expr="happy">${aeThumb("p" + i, () => aeImg(avatarSVG(p.cfg, { bust: true }), "happy"))}</span><b>${esc(p.name)}</b></button>`;
  }) : se.ids().map(id => {
    const c = BR_CHARS.find(x => x.id === id), on = br && br.id === id;
    return `<button class="ae-ch full ${on ? "on" : ""}" aria-pressed="${!!on}" data-act="ae-br" data-v="${id}" aria-label="${esc(c.name)}"><span class="av" data-expr="idle">${aeThumb("b" + id, () => aeImg(avatarSVG({ br: id }), "idle"))}</span><b>${esc(c.name)}</b></button>`;
  });
}
/* 系列角色換成另一隻系列角色：分頁不變，只換預覽、名字和選取框（不重畫整個面板，手機比較順） */
function aeLight(btn, act) {
  const sc = document.querySelector(".ae-scrim"), av = sc && sc.querySelector(".ae-av"), br = aeBr(); if (!av || !br) return aeDraw(false, act);
  av.innerHTML = avatarSVG(AE.cfg);
  sc.querySelector(".ae-who").innerHTML = aeWhoHTML(br);
  sc.querySelectorAll(".ae-ch.on").forEach(x => { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
  btn.classList.add("on"); btn.setAttribute("aria-pressed", "true");
  if (act) avPlay(av, act);
}
const aeWhoHTML = br => `<div class="ae-name"><b>${esc(br ? br.name : "我的角色")}</b><span>${esc(br ? br.zh + "・" + br.what : "APX 原創・可以換裝")}</span></div>
    ${br ? `<div class="ae-try"><button class="btn sm primary" data-act="ae-play" data-v="sig">★ ${esc(br.sig)}</button></div>` : ""}`;
function aeDraw(all, act) {
  const sc = document.querySelector(".ae-scrim"); if (!sc || !AE) return;
  const cfg = AE.cfg, av = sc.querySelector(".ae-av"), br = aeBr();
  av.innerHTML = avatarSVG(cfg);
  /* 預覽下面：名字＋試動作（系列角色多一顆專屬動作） */
  sc.querySelector(".ae-who").innerHTML = aeWhoHTML(br);
  const panel = sc.querySelector(".ae-panel"), y = (panel.querySelector(".ae-scroll") || panel).scrollTop;
  if (br && AE.tab !== "role") AE.tab = "role";
  const tabs = [["role", "角色"]].concat(br ? [] : AE_TABS.map(t => [t[0], t[1]]));
  let body;
  if (AE.tab === "role") {
    body = AE_SERIES.map(se => {
      const n = se.doll ? AV_PRESETS.length : se.ids().length, open = !!AE.open[se.id];
      const items = open ? aeItems(se) : [];   // 只畫打開的系列（手機上一次畫幾十隻很卡，2026-12-14）
      return `<details class="ae-series" data-s="${se.id}" ${open ? "open" : ""}><summary><span class="ae-sh"><b>${esc(se.name)}</b><span>${esc(se.note)}・${n} 位</span></span><i class="ae-chev" aria-hidden="true"></i></summary>
        <div class="ae-chs ${se.doll ? "bust" : "full"}"${open ? "" : " data-lazy=\"1\""}>${items.join("")}</div></details>`;
    }).join("") + (br ? `<p class="ae-note muted">這個系列是整隻角色，不能換衣服；想換裝就選「APX 原創角色」。</p>` : `<p class="ae-note muted">選好原創角色後，可以在上面的分頁換膚色、髮型和衣服。</p>`);
  } else {
    const tab = AE_TABS.find(t => t[0] === AE.tab), [k, , opts, col, bust] = tab;
    body = `<div class="ae-opts ${bust ? "bust" : "full"}">${aeSorted(k, opts()).map(([v, name]) => {
      const on = cfg[k] === v, pv = Object.assign({}, cfg, { [k]: v }), need = AV_LV[k] ? aeNeed(k, v, pv) : null, ltd = AV_LV[k] && AV_LV[k][v] === "pp";
      const badge = need == null ? (ltd ? `<i class="ae-lv pp">限定款</i>` : "") : `<i class="ae-lv${ltd ? " pp" : ""}">${ltd ? "課程限定" : `Lv ${need}<em> 解鎖</em>`}</i>`;
      return `<button class="ae-opt ${on ? "on" : ""}${need != null ? " lk" : ""}${ltd ? " ltd" : ""}" aria-pressed="${on}" data-act="ae-set" data-k="${k}" data-v="${v}"${need != null ? ` aria-label="${esc(name)}，${aeLvTxt(need)}"` : ""}>${badge}<span class="av" data-expr="idle">${avatarSVG(pv, { bust })}</span><b>${esc(name || AE_SKIN_NAME[v] || v)}</b></button>`;
    }).join("")}</div>
    ${k === "acc" ? `<p class="ae-ltd-note"><i></i>粉色學士帽是正向心理學課程限定款，上過課堂測驗的同學才能戴</p>` : ""}
    ${AV_LV[k] ? `<p class="ae-note muted">你現在 Lv ${AE.lv}・變暗的可以先點來試穿，升到該等級就能用</p>` : ""}
    ${col && !(k === "acc" && (AV_ACCS[cfg.acc] || {}).fixed) ? `<div class="ae-lbl">${col[2] || "顏色"}</div><div class="ae-sw">${col[1].map(c => `<button class="${(cfg[col[0]] || "").toLowerCase() === c ? "on" : ""}" aria-pressed="${(cfg[col[0]] || "").toLowerCase() === c}" data-act="ae-set" data-k="${col[0]}" data-v="${c}" style="background:${c}" aria-label="顏色 ${c}"></button>`).join("")}</div>` : ""}`;
  }
  const locks = aeLocks(cfg);
  panel.innerHTML = `<div class="ae-scroll"><div class="ae-head"><h3>${AE.welcome ? `Welcome, ${esc(AE.who)}！選一位角色` : "換角色・造型"}</h3><span class="muted">之後隨時可以在首頁或「設定」再改</span></div>
  <div class="ae-tabs" role="tablist"${tabs.length < 2 ? " hidden" : ""}>${tabs.map(t => `<button role="tab" class="ae-tab ${t[0] === AE.tab ? "on" : ""}" aria-selected="${t[0] === AE.tab}" data-act="ae-tab" data-v="${t[0]}">${t[1]}</button>`).join("")}</div>
  ${body}</div>
  <div class="row ae-actions"><button class="btn ghost" data-act="ae-rand">${I.shuffle || ""}隨機</button><span style="flex:1"></span>
    ${AE.welcome ? "" : `<button class="btn ghost" data-act="ae-close">取消</button>`}<button class="btn primary" data-act="ae-done">${I.check}完成</button></div>`;   /* 第一次選角色只有「完成」；身上有沒解鎖的，按完成會換回預設（2026-12-17 Allen） */
  panel.querySelector(".ae-scroll").scrollTop = y;   /* 底下「隨機／取消／完成」固定在面板最下面，只有上面這塊會捲（2026-12-14 Allen） */
  if (act) avPlay(av, act);
}
function closeAvEditor(saveIt) {
  const sc = document.querySelector(".ae-scrim"); if (!sc || !AE || sc.dataset.closing) return;   // 正在關：連點「完成」只算一次
  if (!saveIt && AE.welcome) return;   // 第一次選角色：一定要按完成（點外面不關）
  const fixed = aeLocks(AE.cfg).length;
  if (saveIt && fixed) aeFixLocks(AE.cfg);   // 沒解鎖的換回預設（原本的或免費款）
  if (saveIt) {
    const old = (store.cards || {})[AE.who] || {}, pre = AV_PRESETS.find(p => JSON.stringify(Object.assign({}, AV_DEFAULT, p.cfg)) === JSON.stringify(AE.cfg));
    (store.cards || (store.cards = {}))[AE.who] = { char: pre ? pre.name.toLowerCase() : (old.char || "kai"), outfit: old.outfit || "court", scene: old.scene || "court", av: Object.assign({}, AE.cfg), updated: Date.now() };
    save(true);
    if (typeof syncCards === "function" && (store.codes || {})[AE.who]) setTimeout(() => syncCards(true), 0);   // 馬上傳到雲端，其他裝置開站就會更新
  }
  sc.dataset.closing = "1"; document.documentElement.classList.remove("ae-open");
  const out = sc.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" });
  const who = AE.who, reg = saveIt && typeof SYNC_ON !== "undefined" && SYNC_ON && typeof ensureCode === "function" && !(store.codes || {})[who];
  let ended = false;
  const end = () => {
    if (ended) return; ended = true;
    sc.remove(); AE = null; if (["home", "hist", "result", "settings"].includes(view)) rerenderKeep();
    /* 選完角色就登記名字（2026-12-17 Allen：以前要按開始作答才登記，只選了角色的人後台看不到、角色也沒上雲端） */
    if (reg && view === "home" && typeof qsSheet === "function" && !userLimitHit(who)) qsSheet(who, "new");   // 先顯示「你要考什麼？」，代碼登記好再補上
    if (reg) ensureCode(who, { sheet: true }).then(ok => { if (ok && typeof syncCards === "function") syncCards(true); if (ok && view === "home") rerenderKeep(); });
  };
  out.onfinish = end; setTimeout(end, 600);   // 保底：切到別的 App、螢幕關掉時動畫不會回報結束，登記照樣要進行（2026-12-25）
  if (saveIt && !reg) toast(fixed ? `角色已儲存（${fixed} 件未解鎖的換回預設）` : "角色已儲存");
}
document.addEventListener("click", e => {
  if (!AE) return;
  const sc = document.querySelector(".ae-scrim");
  if (e.target === sc) { closeAvEditor(false); return; }
  const a = e.target.closest("[data-act^='ae-']"); if (!a) return;
  const act = a.dataset.act;
  if (act === "ae-tab") { AE.tab = a.dataset.v; aeDraw(false); const p = sc.querySelector(".ae-scroll"); if (p) p.scrollTop = 0; }
  else if (act === "ae-set") {
    const k = a.dataset.k, v = a.dataset.v; AE.cfg[k] = v; aeDraw(false, "hop");
    const need = AV_LV[k] ? aeNeed(k, v, AE.cfg) : null;
    if (need != null && typeof toast === "function") toast(need === "pp" ? `「${aePartName(k, v)}」是正向心理學課程限定款，先試穿看看` : `「${aePartName(k, v)}」Lv ${need} 解鎖・你現在 Lv ${AE.lv}，先試穿看看`);
  }
  else if (act === "ae-pre") { AE.cfg = Object.assign({}, AV_DEFAULT, AV_PRESETS[+a.dataset.i].cfg); aeDraw(false, "wave"); }
  else if (act === "ae-br") { const was = aeIsBr(); AE.cfg = Object.assign({}, AE.cfg, { br: a.dataset.v }); was ? aeLight(a, "sig") : aeDraw(false, "sig"); }
  else if (act === "ae-play") { const av = sc.querySelector(".ae-av"); if (av) avPlay(av, a.dataset.v); }
  else if (act === "ae-rand") {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    delete AE.cfg.br;
    AE_TABS.forEach(([k, , opts, col]) => { AE.cfg[k] = pick(opts())[0]; if (col) AE.cfg[col[0]] = pick(col[1]); });
    if (Math.random() < .4) AE.cfg.acc = "none";
    aeFixLocks(AE.cfg);
    aeDraw(false, "correct");
  }
  else if (act === "ae-close") closeAvEditor(false);
  else if (act === "ae-done") {   // 身上有沒解鎖的：按鈕寫「N 件未解鎖」，按了才用一行提示說是哪一件（2026-12-16 Allen：不要一大段黃字）
    closeAvEditor(true);
  }
});
/* 交卷結算「這個等級解鎖了」的小頭像：打開角色編輯器，直接到那個分頁 */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act='unl-open']"); if (!b || AE) return;
  openAvEditor(b.dataset.who);
  if (AE) { delete AE.cfg.br; AE.tab = b.dataset.slot; aeDraw(false); }
});
/* 系列一次只開一個：開了一個，其他的自動收起（2026-12-14 Allen） */
document.addEventListener("toggle", e => {
  const d = e.target; if (!AE || !d.classList || !d.classList.contains("ae-series")) return;
  AE.open[d.dataset.s] = d.open;
  if (d.open) document.querySelectorAll(".ae-series[open]").forEach(x => { if (x !== d) { x.open = false; AE.open[x.dataset.s] = false; const b = x.querySelector(".ae-chs"); if (b) { b.innerHTML = ""; b.dataset.lazy = "1"; } } });
  const box = d.querySelector(".ae-chs[data-lazy]"), se = AE_SERIES.find(x => x.id === d.dataset.s);
  if (d.open && box && se) { box.innerHTML = aeItems(se).join(""); delete box.dataset.lazy; }   // 打開才載入這個系列的角色
}, true);
document.addEventListener("keydown", e => { if (AE && e.key === "Escape") { e.stopPropagation(); closeAvEditor(false); } }, true);
