/* ===== 其他程式與題庫的載入（2026-12-25 開站加速）=====
   index.html 的 <template id="apx-scripts"> 裡是 config.js 之後的全部程式：放在 template 裡瀏覽器不會自己先抓
   （iPhone 的 Safari 會把 80 多支檔案同時抓、平均分頻寬，首頁要用的幾支小檔反而被題庫拖慢好幾秒）。
   - 第一次來的人：等首頁第一屏（first.js）畫好才開始下載。
   - 舊用戶：馬上開始下載（preload），照原本順序執行。
   全部跑完送出 apex-loaded，app.js 收到才啟動。DOMContentLoaded 這時已經過了，模組要等「全部載完」請用 apex-ready。 */
(function () {
  let fresh = true;
  try {
    const raw = localStorage.getItem("glassquiz.v1");
    if (raw) {
      const d = JSON.parse(raw), n = x => x && Object.keys(x).length;
      fresh = !(d.who || d.session || n(d.names) || n(d.codes) || n(d.attempts) || n(d.sessions) || localStorage.getItem("apx-tc"));
    }
  } catch (e) { fresh = false; }
  window.apxFresh = fresh;
  const list = [...document.getElementById("apx-scripts").content.querySelectorAll("script")].map(s => s.getAttribute("src"));
  window.apxScripts = list.length;
  if (!fresh) list.forEach(src => { const l = document.createElement("link"); l.rel = "preload"; l.as = "script"; l.href = src; document.head.appendChild(l); });
  const run = () => {
    let left = list.length;
    const end = () => { if (!--left) dispatchEvent(new Event("apex-loaded")); };
    list.forEach(src => {
      const s = document.createElement("script"); s.src = src; s.async = false;   // async=false：同時下載、照順序執行
      s.onload = s.onerror = end; document.body.appendChild(s);
    });
  };
  /* DOMContentLoaded＝排在前面的 avatar～first.js（defer）都執行完；第一次來的人先讓第一屏畫出來再開始 */
  document.addEventListener("DOMContentLoaded", () => fresh ? setTimeout(run, 0) : run(), { once: true });
})();
