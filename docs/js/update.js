/* 自動更新（2026-12-13）：Dock／主畫面的網頁 App 會直接用快取的舊 index.html，?v= 加一對它沒用。
   開站時、從背景切回來時（最多每分鐘一次）繞過快取重抓 index.html，比對 app.js 的 ?v= 號碼：
   - 版本不同、不在作答／批改中 → 換成 ?r=<新版本> 的網址重新載入（網址不同，快取一定拿不到舊檔）
   - 作答中 → 右下角提示，回到首頁時才更新
   - 同一個新版本最多只自動重整一次（sessionStorage），避免抓不到新檔時一直重整
   版本號唯一來源＝index.html 的 ?v=（不要另外做 version.json）。之後加 service worker 也要沿用這支。 */
(() => {
  const verOf = s => { const m = /app\.js\?v=(\d+)/.exec(s || ""); return m ? Number(m[1]) : 0; };
  const cur = verOf((document.querySelector('script[src*="app.js?v="]') || {}).src);
  const KEY = "apex-upd-tried";
  let latest = 0, lastCheck = 0, waiting = false;

  // 剛因為更新重新載入：把 ?r= 從網址拿掉（其他參數保留）
  try {
    const u = new URL(location.href);
    if (u.searchParams.has("r")) { u.searchParams.delete("r"); history.replaceState(history.state, "", u.pathname + u.search + u.hash); }
  } catch (e) {}

  const busy = () => typeof view !== "undefined" && (view === "quiz" || view === "grade"
    || (view === "bugs" && ((document.getElementById("bug-text") || {}).value || (typeof bugImgs !== "undefined" && bugImgs.length))));

  function reloadTo(v) {
    if (sessionStorage.getItem(KEY) === String(v)) return;   // 已經試過一次還是舊版：不再重整
    sessionStorage.setItem(KEY, String(v));
    const u = new URL(location.href); u.searchParams.set("r", v);
    location.replace(u.pathname + u.search + u.hash);
  }

  function notice() {
    if (waiting || document.querySelector(".upd-note")) return;
    waiting = true;
    const n = document.createElement("div");
    n.className = "upd-note glass"; n.setAttribute("role", "status");
    n.textContent = "網站有新版本，回到首頁後會自動更新";
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 6000);
  }

  async function check() {
    if (!cur || Date.now() - lastCheck < 60000) return;
    lastCheck = Date.now();
    try {
      const r = await fetch("index.html?t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) return;
      latest = verOf(await r.text());
    } catch (e) { return; }
    if (!latest || latest <= cur) return;
    if (busy()) notice(); else reloadTo(latest);
  }

  // 作答中發現新版：回到首頁（或任何非作答畫面）時才更新
  if (typeof go === "function") {
    const orig = go;
    go = function (v, arg) {
      if (latest > cur && v !== "quiz" && v !== "grade" && view !== "bugs") { reloadTo(latest); }
      return orig.apply(this, arguments);
    };
  }

  addEventListener("load", () => setTimeout(check, 1500));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
  addEventListener("pageshow", e => { if (e.persisted) check(); });
})();
