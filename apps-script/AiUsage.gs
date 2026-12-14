/* AI 用量警報與查詢（2026-12-14 Allen）
   - 全站 12 小時上限（作文、單句、口說各自）用到 80% 和用完時，用 LINE 推給 Allen（每個時段每個等級只推一次）
   - Allen 在 LINE 回「用量」看目前用量與用最多的名字；「暫停AI」讓學生暫時不能用 AI 批改（老師代碼照常），「恢復AI」恢復
   頂層只放字面常數（檔案載入順序不一定）。 */
const AIU_NAMES = { essay: "作文", sent: "單句寫作", speak: "口說" };

/* aiQuota_ 計數後呼叫（已在鎖裡）：剛好跨過 80% 或 100% 時推 LINE */
function aiUsageWarn_(P, bucket, count, max) {
  const level = count >= max ? 100 : count >= Math.ceil(max * 0.8) ? 80 : 0; if (!level) return;
  const slot = Math.floor(Date.now() / (12 * 3600000)), key = bucket + ":" + slot;
  let w = {}; try { w = JSON.parse(P.getProperty("aiWarn") || "{}"); } catch (x) { }
  if ((w[key] || 0) >= level) return;
  Object.keys(w).forEach(k => { if (Number(k.split(":")[1]) < slot) delete w[k]; });   // 清掉過去時段
  w[key] = level; P.setProperty("aiWarn", JSON.stringify(w));
  try {
    linePush_((level === 100 ? "🛑 AI 批改已達上限" : "⚠️ AI 批改用量到 80%") + "\n" + (AIU_NAMES[bucket] || bucket) + "：這個 12 小時時段已用 " + count + " / " + max +
      (level === 100 ? "\n到下個時段前，學生的" + (AIU_NAMES[bucket] || bucket) + "AI 批改會顯示「太多人使用」。" : "") + "\n\n" + aiUsageText_() + "\n\n回「暫停AI」可以先全部停掉，「恢復AI」恢復。");
  } catch (x) { try { aiLog_("line", "", "usage warn " + x); } catch (y) { } }
}

/* 「用量」：三種 AI 的全站時段用量＋這 5 小時用最多的名字 */
function aiUsageText_() {
  const P = PropertiesService.getScriptProperties(), all = P.getProperties(), now = Date.now(), H = 3600000;
  const tz = "Asia/Taipei", s12 = Math.floor(now / (12 * H)), s5 = Math.floor(now / (5 * H));
  const fmt = t => Utilities.formatDate(new Date(t), tz, "M/d HH:mm");
  const rows = [["essay", "ai:", AI_TOTAL], ["sent", "ai:s:", SENT_TOTAL], ["speak", "ai:k:", SPEAK_TOTAL]];
  const L = ["📊 AI 用量（時段 " + fmt(s12 * 12 * H) + "～" + Utilities.formatDate(new Date((s12 + 1) * 12 * H), tz, "HH:mm") + "）"];
  rows.forEach(([b, pre, tot]) => {
    const n = Number(all[pre + "all:" + tot[1] + "h:" + Math.floor(now / (tot[1] * H))] || 0);
    const top = Object.keys(all).map(k => { const m = k.match(new RegExp("^" + pre.replace(/:/g, "\\:") + "n:(.+):5h:(\\d+)$")); return m && Number(m[2]) === s5 ? [m[1], Number(all[k])] : null; })
      .filter(Boolean).sort((a, b) => b[1] - a[1]).slice(0, 5);
    L.push(AIU_NAMES[b] + "：" + n + " / " + tot[0] + "（" + Math.round(n / tot[0] * 100) + "%）" + (top.length ? "\n  近 5 小時最多：" + top.map(x => x[0] + " " + x[1]).join("、") : ""));
  });
  if (P.getProperty("aiPaused") === "1") L.push("", "⏸ 目前 AI 批改暫停中（回「恢復AI」恢復）");
  return L.join("\n");
}

/* LINE 指令；不是用量指令就回 null，交給回報處理 */
function aiUsageLine_(text) {
  const t = String(text).replace(/\s+/g, "").toLowerCase();
  if (/^(用量|ai用量|額度|ai額度)$/.test(t)) return aiUsageText_();
  if (/^(暫停ai|停止ai|關閉ai)$/.test(t)) { PropertiesService.getScriptProperties().setProperty("aiPaused", "1"); return "⏸ 已暫停學生的 AI 批改（老師代碼照常可用）。回「恢復AI」恢復。"; }
  if (/^(恢復ai|開啟ai|啟用ai)$/.test(t)) { PropertiesService.getScriptProperties().deleteProperty("aiPaused"); return "▶️ AI 批改已恢復。"; }
  return null;
}
