/* 追蹤 APX English 社群（2026-12-15）
   - 首頁「加到主畫面」那一列下面（socialRowHTML）：深色模式白底、淺色模式黑底
   - 點了跳到 IG／Threads（新分頁），並在 localStorage `apx-follow` 記下 {ig, th, line: 時間}，用 apxFollowed() 讀。
     **這只代表「點過按鈕」，不代表真的追蹤了**：IG、Threads 都沒有能查「某個人有沒有追蹤」的公開 API，所以之後的金幣獎勵只能算點擊（給少量、每人一次）。 */
const SOC_LINKS = [
  { id: "ig", name: "Instagram", url: "https://www.instagram.com/apx.english/" },
  { id: "th", name: "Threads", url: "https://www.threads.com/@apx.english" },
  { id: "line", name: "LINE", url: "https://line.me/R/ti/p/@743wnymr", cta: "加好友" },   // 官方帳號 @743wnymr；後端只回覆、推播給 Allen 本人（Bugs.gs lineWebhook_），學生加好友不會收到任何訊息
];
const SOC_ICON = {
  ig: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.25" fill="currentColor"/></svg>`,
  line: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2c-5 0-9 3.2-9 7.2 0 3.6 3.2 6.6 7.5 7.1.3.1.7.2.8.5.1.2.1.6 0 .8l-.1.8c0 .2-.2.9.8.5s5.4-3.2 7.4-5.4c1.4-1.5 2-3 2-4.3 0-4-4-7.2-9-7.2Z" fill="currentColor"/><text x="12" y="12.6" text-anchor="middle" font-size="5.4" font-weight="800" font-family="Arial,Helvetica,sans-serif" fill="#06c755">LINE</text></svg>`,
  th: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 11.3c-.2-2.6-1.8-4-4.3-4-1.6 0-2.9.7-3.6 1.9l1.5 1c.5-.8 1.2-1.1 2.1-1.1 1.1 0 1.9.4 2.2 1.6-.6-.1-1.3-.2-2-.1-2.3.1-3.8 1.4-3.7 3.2.1 1.8 1.6 2.8 3.4 2.7 2.4-.1 3.6-1.8 3.9-4.2.6.4 1 .9 1.2 1.6.4 1.1.3 2.9-1.1 4.3-1.3 1.3-2.8 1.8-5.1 1.8-2.5 0-4.4-.8-5.6-2.4C4.4 16.2 3.8 14.3 3.8 12s.6-4.2 1.7-5.6C6.7 4.8 8.6 4 11.1 4c2.6 0 4.5.8 5.8 2.4.6.8 1.1 1.7 1.4 2.8l1.8-.5c-.4-1.4-1-2.6-1.8-3.6C16.6 3.1 14.2 2.1 11.1 2.1 8 2.1 5.7 3.1 4.1 5.1 2.7 6.9 2 9.2 2 12s.7 5.1 2.1 6.9c1.6 2 3.9 3 7 3 2.8 0 4.7-.7 6.4-2.3 2.1-2.1 2-4.7 1.4-6.2-.4-1-1.2-1.8-2.3-2.1Zm-4.2 4.1c-1 .1-1.9-.4-2-1.1 0-.6.5-1.3 2-1.4.8 0 1.5 0 2.1.2-.2 1.6-1 2.3-2.1 2.3Z" fill="currentColor"/></svg>`,
};
/* 小圖示（不用 emoji）：細線條、圓角端點，各一個主色 */
const SOC_SVG = (d) => `<svg class="soc-pi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SOC_PERK = {
  news: SOC_SVG(`<circle cx="6" cy="18" r="1.6" fill="currentColor" stroke="none"/><path d="M5 11.5a7.5 7.5 0 0 1 7.5 7.5"/><path d="M5 5.5A13.5 13.5 0 0 1 18.5 19"/>`),
  new: SOC_SVG(`<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 15.5v4M16.5 17.5h4"/>`),
  char: SOC_SVG(`<path d="M12 2.8l7.8 4.5v9.4L12 21.2l-7.8-4.5V7.3z"/><circle cx="12" cy="10" r="2.4"/><path d="M8.2 16.4c.9-1.7 2.2-2.5 3.8-2.5s2.9.8 3.8 2.5"/>`),
  res: SOC_SVG(`<path d="M12 3.5l8.5 4.3-8.5 4.3-8.5-4.3z"/><path d="M3.5 12.1l8.5 4.3 8.5-4.3"/><path d="M3.5 16.2l8.5 4.3 8.5-4.3"/>`),
};
const SOC_CHECK = `<svg class="soc-ck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
const SOC_ARROW = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 16L16 8M9.5 8H16v6.5"/></svg>`;
function apxFollowed() { try { return JSON.parse(localStorage.getItem("apx-follow") || "{}"); } catch (e) { return {}; } }

function socialRowHTML() {
  const f = apxFollowed();
  const perks = [["news", "最新消息"], ["new", "新功能搶先看"], ["char", "限定角色"], ["res", "題庫與學習資源"]];
  return `<div class="soc-row card">
    <div class="soc-sheen" aria-hidden="true"></div>
    <div class="soc-main">
      <div class="soc-head"><span class="soc-badge">追蹤我們</span><span class="soc-handle">@apx.english</span></div>
      <div class="soc-title">追蹤 APX English，第一個知道</div>
      <div class="soc-perks">${perks.map(([e, t]) => `<span class="soc-perk p-${e}">${SOC_PERK[e]}${t}</span>`).join("")}</div>
    </div>
    <div class="soc-btns">${SOC_LINKS.map(l => `<a class="soc-btn soc-${l.id}${f[l.id] ? " done" : ""}" href="${l.url}" target="_blank" rel="noopener" data-soc="${l.id}" aria-label="在 ${l.name} ${l.cta || "追蹤"} APX English（開新分頁）">
      <span class="soc-ic">${SOC_ICON[l.id]}</span><span class="soc-bt"><b>${l.name}</b><small>${f[l.id] ? SOC_CHECK + "已前往" : l.cta || "去追蹤"}</small></span><span class="soc-go" aria-hidden="true">${SOC_ARROW}</span></a>`).join("")}</div>
  </div>`;
}

document.addEventListener("click", e => {
  const a = e.target.closest("a[data-soc]"); if (!a) return;
  try { const f = apxFollowed(); if (!f[a.dataset.soc]) { f[a.dataset.soc] = Date.now(); localStorage.setItem("apx-follow", JSON.stringify(f)); } } catch (err) {}
  setTimeout(() => { a.classList.add("done"); const s = a.querySelector("small"); if (s) s.innerHTML = SOC_CHECK + "已前往"; }, 300);
});
