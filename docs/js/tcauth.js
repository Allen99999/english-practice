/* 老師登入（2026-12-18 資安修正）：主網站與狀態頁（status/）共用。
   - 老師代碼連同輸入時間存在 localStorage「apx-tc」＝{ code, at }，12 小時後自動清掉、要重新輸入（不會因為使用而延長）。
   - 清掉（登出或過期）時一併刪除這台裝置的老師資料：glassquiz.v1 裡的全班成績、全班代碼、名單、回報…，以及舊版狀態頁的 apx-status-tc。
   - 老師代碼只放在 POST 內容裡送出，不放網址。 */
const TC_AUTH = (() => {
  const KEY = "apx-tc", TTL = 12 * 3600 * 1000, SITE_LS = "glassquiz.v1";
  const OLD = ["apx-status-tc"];
  const TDATA = ["teacherCode", "imported", "remoteStudents", "tRoster", "reviews", "tBugs", "tAppeals", "remoteAt", "remoteCount", "tWho"];
  const subs = [];
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function clear() {
    try { localStorage.removeItem(KEY); OLD.forEach(k => localStorage.removeItem(k)); } catch (e) { }
    try {   // 狀態頁沒有載入主網站的 store，直接清 localStorage 裡的那一份
      const raw = localStorage.getItem(SITE_LS);
      if (raw) { const s = JSON.parse(raw); let dirty = false; TDATA.forEach(k => { if (k in s) { delete s[k]; dirty = true; } }); if (dirty) localStorage.setItem(SITE_LS, JSON.stringify(s)); }
    } catch (e) { }
    subs.forEach(f => { try { f(); } catch (e) { } });
  }
  function get() {
    const o = read();
    if (o && typeof o.code === "string" && o.code && typeof o.at === "number" && Date.now() - o.at < TTL && o.at <= Date.now() + 60000) return o.code;
    if (o) clear();   // 過期或格式不對：清掉老師代碼和老師資料
    return "";
  }
  function set(code) {
    code = String(code || "").trim();
    if (!code) { clear(); return; }
    const o = read();
    if (o && o.code === code && get() === code) return;   // 同一個代碼：不重設時間（12 小時從第一次輸入算）
    try { localStorage.setItem(KEY, JSON.stringify({ code, at: Date.now() })); OLD.forEach(k => localStorage.removeItem(k)); } catch (e) { }
  }
  function left() { const o = read(); return o && o.at ? Math.max(0, TTL - (Date.now() - o.at)) : 0; }
  return { get, set, clear, left, onClear: f => subs.push(f), KEY, TTL };
})();
