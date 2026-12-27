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

/* 每小時一格的用量紀錄（2026-12-14 Allen：「用量」要看過去 12 小時，至少每小時更新）
   Script Properties「aiu:<小時序號>」＝{ essay: { n: 總數, by: { 名字: 次數 } }, sent: …, speak: … }；只留最近 14 格。
   每格每種最多記 150 個名字，再多的併進「（其他）」，避免有人用大量名字把格子撐爆（單一屬性上限 9KB）。 */
function aiUsageRecord_(P, bucket, name) {
  const H = 3600000, h = Math.floor(Date.now() / H), k = "aiu:" + h;
  let o = {}; try { o = JSON.parse(P.getProperty(k) || "{}"); } catch (x) { }
  const b = o[bucket] || (o[bucket] = { n: 0, by: {} }); b.n++;
  let nm = String(name || "").toLowerCase().slice(0, 20) || "（老師）";
  if (!has_(b.by, nm) && Object.keys(b.by).length >= 150) nm = "（其他）";
  if (BAD_KEYS.indexOf(nm) >= 0) nm = "（其他）";   // 沒登記的名字也可能走到這裡
  b.by[nm] = (b.by[nm] || 0) + 1;
  let js = JSON.stringify(o); if (js.length > 8500) { b.by = {}; js = JSON.stringify(o); }   // 保險：太大就只留總數
  P.setProperty(k, js);
  [14, 15, 16].forEach(d => P.deleteProperty("aiu:" + (h - d)));
}

/* 「用量」：過去 12 小時（以整點為格，最新一格是這個小時到現在）三種 AI 的用量＋用最多的名字，另附上限時段的用量 */
function aiUsageText_() {
  const P = PropertiesService.getScriptProperties(), all = P.getProperties(), now = Date.now(), H = 3600000, tz = "Asia/Taipei";
  const h = Math.floor(now / H), hm = t => Utilities.formatDate(new Date(t), tz, "HH:mm");
  const sum = {}; ["essay", "sent", "speak"].forEach(b => { sum[b] = { n: 0, by: Object.create(null) }; });
  for (let i = h - 11; i <= h; i++) {
    let o = {}; try { o = JSON.parse(all["aiu:" + i] || "{}"); } catch (x) { }
    Object.keys(sum).forEach(b => { if (!o[b]) return; sum[b].n += o[b].n || 0; Object.keys(o[b].by || {}).forEach(n => { sum[b].by[n] = (sum[b].by[n] || 0) + o[b].by[n]; }); });
  }
  const L = ["📊 AI 用量・過去 12 小時（" + hm((h - 11) * H) + "～現在 " + hm(now) + "，每小時更新）"];
  const rows = [["essay", "ai:", AI_TOTAL], ["sent", "ai:s:", SENT_TOTAL], ["speak", "ai:k:", SPEAK_TOTAL]];
  rows.forEach(([b]) => {
    const top = Object.keys(sum[b].by).map(n => [n, sum[b].by[n]]).sort((x, y) => y[1] - x[1]).slice(0, 5);
    L.push(AIU_NAMES[b] + "：" + sum[b].n + (top.length ? "\n  用最多：" + top.map(x => x[0] + " " + x[1]).join("、") : ""));
  });
  const s12 = Math.floor(now / (12 * H));
  L.push("", "上限（" + hm(s12 * 12 * H) + " 起算，" + hm((s12 + 1) * 12 * H) + " 歸零）：" + rows.map(([b, pre, tot]) => {
    const n = Number(all[pre + "all:" + tot[1] + "h:" + Math.floor(now / (tot[1] * H))] || 0);
    return AIU_NAMES[b] + " " + n + "/" + tot[0] + "（" + Math.round(n / tot[0] * 100) + "%）";
  }).join("、"));
  if (P.getProperty("aiPaused") === "1") L.push("", "⏸ 目前 AI 批改暫停中（回「恢復AI」恢復）");
  return L.join("\n");
}

/* LINE 指令；不是用量指令就回 null，交給回報處理 */
function aiUsageLine_(text) {
  const t = String(text).replace(/\s+/g, "").toLowerCase();
  if (/^(用量|ai用量|額度|ai額度)$/.test(t)) return aiUsageText_();
  if (/^(暫停ai|停止ai|關閉ai)$/.test(t)) { PropertiesService.getScriptProperties().setProperty("aiPaused", "1"); CacheService.getScriptCache().remove("aiPausedC"); return "⏸ 已暫停學生的 AI 批改（老師代碼照常可用）。回「恢復AI」恢復。"; }
  if (/^(解鎖老師|老師解鎖|解除老師鎖定)$/.test(t)) { const P = PropertiesService.getScriptProperties(), had = P.getProperty("tlock"); P.deleteProperty("tlock"); return had ? "🔓 老師代碼已解鎖，猜錯次數歸零。" : "老師代碼目前沒有被鎖。"; }   // 2026-12-18 資安：老師代碼猜錯 3 次鎖 24 小時（Code.gs teacherErr_）
  if (/^(恢復ai|開啟ai|啟用ai)$/.test(t)) { PropertiesService.getScriptProperties().deleteProperty("aiPaused"); CacheService.getScriptCache().remove("aiPausedC"); return "▶️ AI 批改已恢復。"; }
  return null;
}

/* AI 維護模式（2026-12-15）：Script Property「aiPaused」＝"1" 時暫停學生的 AI 批改（LINE「暫停AI」、狀態頁的開關都改這個屬性）。
   aiPausedNow_：批改前檢查，直接讀屬性（不快取，切換立刻生效）。
   aiStatus_：GET ?action=aistatus，公開唯讀、不用代碼，網站開站時問一次；快取 30 秒（別處改屬性最慢 30 秒反映在開站彈窗，批改本身立刻生效）。 */
function aiPausedNow_() { return PropertiesService.getScriptProperties().getProperty("aiPaused") === "1"; }
function aiStatus_() {
  const c = CacheService.getScriptCache(); let v = c.get("aiPausedC");
  if (v === null) { v = aiPausedNow_() ? "1" : "0"; c.put("aiPausedC", v, 30); }
  return json_({ ok: true, paused: v === "1" });
}
