/* ===== AI 批改維護模式（2026-12-15）=====
   Allen 暫停 AI（LINE「暫停AI」或狀態頁開關，Script Property aiPaused）時：
   - 開站問後端 GET ?action=aistatus（公開唯讀），暫停中就在開場動畫結束後跳一次提示（每個分頁工作階段一次，sessionStorage）。
   - 作文、單句、口說的 AI 批改一律不送出（aiPausedNow()），直接走原本「AI 不能用」的路：自評／參考答案／系統判定；錄音照樣上傳。
   - 後端暫停時回 "ai paused"（不是 busy），前端收到也會記成暫停，之後的題目就不再送。
   - 從背景切回來（最多每分鐘一次）會再問一次，恢復後就照常批改。 */
let AI_PAUSED = false;
const AI_PAUSED_MSG = "AI 批改系統維護中，暫時無法使用。";
const aiPausedNow = () => AI_PAUSED;
function aiPausedSet(v) {
  v = !!v; if (v === AI_PAUSED) return;
  AI_PAUSED = v;
  if (v) aiPausedPopup();
}
/* 後端回的錯誤是不是「AI 暫停」 */
const isAiPausedErr = e => e === "ai paused" || (e && e.message === "ai paused");
let aiStatusT = 0;
async function aiStatusFetch() {
  if (typeof SYNC_ON === "undefined" || !SYNC_ON || Date.now() - aiStatusT < 60000) return;
  aiStatusT = Date.now();
  try {
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);
    const r = await fetch(SITE_CONFIG.SYNC_URL + "?action=aistatus", { signal: ctl.signal, cache: "no-store" }); clearTimeout(tm);
    const j = await r.json(); if (j && j.ok) aiPausedSet(j.paused);
  } catch (e) { }   // 問不到就當作沒暫停（批改時後端還會再擋一次）
}
/* 提示：開場動畫結束後才跳；每個工作階段只跳一次；作答中不打斷（題目上已經有提示） */
function aiPausedPopup() {
  if (!AI_PAUSED) return;
  try { if (sessionStorage.getItem("apx-aipause-seen")) return; } catch (e) { }
  if (document.documentElement.classList.contains("intro-on")) { addEventListener("apex-intro-done", () => setTimeout(aiPausedPopup, 300), { once: true }); return; }
  if (document.getElementById("scrim") || (typeof view !== "undefined" && view === "quiz")) { setTimeout(aiPausedPopup, 4000); return; }
  try { sessionStorage.setItem("apx-aipause-seen", "1"); } catch (e) { }
  sheet(`<h3>🛠️ ${AI_PAUSED_MSG}</h3>
  <p class="muted" style="margin:0 0 16px;line-height:1.7">其他練習照常可以做；寫作、口說會先保留你的作答（錄音照樣上傳），這段時間改用自評或參考答案。維護結束後就會恢復 AI 批改。</p>
  <div class="row" style="justify-content:flex-end"><button class="btn primary" data-act="close-sheet">知道了</button></div>`);
}
/* 題目上的一行提示（作文、口說） */
const aiPausedNoteHTML = (extra = "") => `<div class="sp-err">🛠️ ${AI_PAUSED_MSG}${extra}</div>`;
aiStatusFetch();
document.addEventListener("visibilitychange", () => { if (!document.hidden) aiStatusFetch(); });
