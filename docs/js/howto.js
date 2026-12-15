/* 加到主畫面教學（2026-12-15）
   - 首頁正向心理學那一列下面的淺藍色入口（howtoRowHTML），點了開全螢幕教學（iPhone／Mac 兩個分頁）
   - 截圖在 img/howto/ios-1～5.webp（裁切、模糊、標示都已經做好；聯絡人照片已糊掉）
   - 偵測「從主畫面／Dock 開啟」：iPhone、iPad 是 navigator.standalone，Mac（Safari 加入 Dock）與其他瀏覽器是 display-mode: standalone。
     第一次偵測到就記在 localStorage `apx-install`（{first, last, n, plat}），之後的金幣獎勵用 apxInstall() 讀；只靠 localStorage，可以被竄改，發獎勵前要自己在後端再擋 */
function apxStandalone() {
  try { return navigator.standalone === true || matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches; } catch (e) { return false; }
}
function apxInstall() { try { return JSON.parse(localStorage.getItem("apx-install") || "null"); } catch (e) { return null; } }
(function recordInstall() {
  if (!apxStandalone()) return;
  try {
    const now = Date.now(), r = apxInstall() || { first: now, n: 0 };
    r.last = now; r.n = (r.n || 0) + 1;
    r.plat = /iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 ? "ipad" : /iPhone|iPod/.test(navigator.userAgent) ? "iphone" : /Macintosh/.test(navigator.userAgent) ? "mac" : "other";
    localStorage.setItem("apx-install", JSON.stringify(r));
    addEventListener("DOMContentLoaded", () => dispatchEvent(new CustomEvent("apx-installed", { detail: r })));
  } catch (e) {}
})();

const HT_CK = `<svg class="ht-ck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
function howtoRowHTML() {
  const done = apxStandalone() || !!apxInstall();
  return `<div class="ht-row card${done ? " done" : ""}" data-ht="open" role="button" tabindex="0" aria-label="教學：把 APX English 加到主畫面">
    <div class="ht-row-flow" aria-hidden="true"></div>
    <div class="ht-row-in"><span class="ht-row-badge">${done ? HT_CK + "已完成" : "使用教學"}</span>
      <span class="ht-row-title">把 APX English 加到主畫面</span>
      <span class="ht-row-sub">${done ? "你已經從主畫面開啟過 APX English，之後一點就能練習" : "iPhone・iPad・Mac 都可以，像 App 一樣一點就開"}</span></div>
    <span class="btn primary ht-row-go">看教學</span></div>`;
}

const HT_IOS = [
  ["用 Safari 打開 apxenglish.com，點左下角網址列裡的「三條線」", "沒有三條線？舊版 iOS 直接按畫面下方中間的分享鈕（方框加向上箭頭），跳到第 3 步。"],
  ["在選單裡按「分享」", ""],
  ["分享畫面往下看，按右下角的「View More」（更多）", ""],
  ["在展開的清單裡按「加入主畫面」", ""],
  ["確認名稱是「APX English」，按右上角的「加入」", "「打開為網頁 App」保持開啟。回到主畫面就會看到戴學士帽的 Pip 圖示。"],
];
const HT_MAC = [
  ["用 Safari 打開 apxenglish.com，按右上角的分享鈕（方框加向上箭頭）", "需要 macOS Sonoma（14）以上的 Safari。也可以從螢幕最上方選單列的「檔案」→「加入 Dock 中」。"],
  ["在選單裡選「加入 Dock 中」", ""],
  ["確認名稱是「APX English」，按「加入」", "Dock 和「應用程式」資料夾裡都會出現 APX English，之後一點就開，不用再打開瀏覽器。"],
];

let HT_TAB = "ios";
function howtoOpen() {
  HT_TAB = /Macintosh/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1) ? "mac" : "ios";
  let el = document.getElementById("ht");
  if (!el) { el = document.createElement("div"); el.id = "ht"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "把 APX English 加到主畫面"); document.body.appendChild(el); }
  document.documentElement.classList.add("ht-on");
  history.pushState({ apex: 1, v: "home", arg: null, ht: 1 }, "");
  howtoRender();
}
function howtoClose(fromPop) {
  const el = document.getElementById("ht"); if (el) el.remove();
  document.documentElement.classList.remove("ht-on");
  if (!fromPop && history.state && history.state.ht) history.back();
}
addEventListener("popstate", () => { if (document.getElementById("ht")) howtoClose(true); });

function howtoRender() {
  const el = document.getElementById("ht"); if (!el) return;
  const ios = HT_TAB === "ios", list = ios ? HT_IOS : HT_MAC;
  const done = apxStandalone();
  el.innerHTML = `<div class="ht-wrap">
    <div class="ht-top"><div class="ht-brand">加到主畫面</div><button class="icon-btn ht-x" data-ht="close" aria-label="關閉教學">✕</button></div>
    <div class="ht-hero"><img src="apple-touch-icon-v2.png" alt="" width="64" height="64"><div><h2>像 App 一樣，一點就開</h2>
      <p>加到主畫面（Mac 是 Dock）之後，不用每次打開瀏覽器、輸入網址，畫面也比較大。</p></div></div>
    ${done ? `<div class="ht-done">${HT_CK}你現在就是從主畫面開啟的，已經完成了！</div>` : ""}
    <div class="seg ht-seg" role="tablist"><button data-ht="tab" data-v="ios" aria-pressed="${ios}">iPhone・iPad</button><button data-ht="tab" data-v="mac" aria-pressed="${!ios}">Mac</button></div>
    <ol class="ht-steps">${list.map(([t, note], i) => `<li class="ht-step">
      <div class="ht-step-h"><span class="ht-n">${i + 1}</span><b>${t}</b></div>
      ${note ? `<p class="ht-note">${note}</p>` : ""}
      <img class="ht-img${ios ? "" : " mac"}" src="img/howto/${ios ? "ios" : "mac"}-${i + 1}.webp" alt="第 ${i + 1} 步的畫面" loading="lazy"></li>`).join("")}</ol>
    ${ios ? `<p class="ht-foot">iPad 的步驟一樣：找到「分享」→「加入主畫面」→「加入」。用 Chrome 也可以：按網址列旁的分享鈕 →「加入主畫面」。</p>`
      : `<p class="ht-foot">用 Chrome 的話：右上角「⋮」→「投放、儲存及分享」→「將網頁安裝為應用程式⋯」。</p>`}
    <button class="btn primary big ht-ok" data-ht="close">知道了</button>
  </div>`;
  el.scrollTop = 0;
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-ht]"); if (!t) return;
  const a = t.dataset.ht;
  if (a === "open") { e.preventDefault(); e.stopPropagation(); howtoOpen(); }
  else if (a === "close") howtoClose();
  else if (a === "tab") { HT_TAB = t.dataset.v; howtoRender(); }
});
document.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") { const r = e.target.closest && e.target.closest('.ht-row[data-ht="open"]'); if (r) { e.preventDefault(); howtoOpen(); } }
  if (e.key === "Escape" && document.getElementById("ht")) howtoClose();
});
