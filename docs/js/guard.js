/* 防止別的網站用 iframe 包住本站（點擊劫持）。GitHub Pages 不能設 X-Frame-Options／frame-ancestors，
   meta CSP 也不支援 frame-ancestors，所以用程式擋：被不同網域的網頁框住時整頁不顯示，並嘗試跳出成獨立分頁。
   同網域的框（lab 比較頁）照常顯示。這支要在 <head> 最前面同步載入。（2026-12-18 資安修正） */
(function () {
  try { if (window.top === window.self) return; } catch (e) { }
  var same = false;
  try { same = window.top.location.origin === window.location.origin; } catch (e) { }
  if (same) return;
  document.documentElement.style.display = "none";
  try { window.top.location.replace(window.location.href); } catch (e) { }
})();
/* 整站被複製到別的網址時通知後台（2026-12-27）：只送網址，不送使用者的任何資料；後端 Bugs.gs 的 siteCopy_ 推 LINE 給 Allen。
   本站、本機測試、區網、Google 翻譯和網頁存檔不算。後台網址直接寫在這裡（和 config.js 的 SYNC_URL 相同，改的時候兩邊一起改）。 */
(function () {
  var h = location.hostname.toLowerCase();
  if (!/^https?:$/.test(location.protocol) || h.indexOf(".") < 0) return;
  if (/(^|\.)apxenglish\.com$|^allen99999\.github\.io$|\.(localhost|local|test|translate\.goog)$|(^|\.)archive\.(org|ph|today|is)$/.test(h)) return;
  if (/^(127|10)\.|^192\.168\.|^169\.254\.|^172\.(1[6-9]|2\d|3[01])\./.test(h)) return;
  try { if (sessionStorage.getItem("apx-host")) return; sessionStorage.setItem("apx-host", "1"); } catch (e) { }
  setTimeout(function () {
    try {
      fetch("https://script.google.com/macros/s/AKfycbxUOJh6cY5d-FLqT1JgWKAulP2mtr1Pw40fBy8nXt7kFCy-PCB2GNrgOaL4-oRKi58/exec", { method: "POST", mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ action: "sitecopy", host: h }) }).catch(function () { });
    } catch (e) { }
  }, 4000);
})();
