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
