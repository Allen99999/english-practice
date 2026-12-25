/* index.html <head> 開頭同步載入（原本是兩段內嵌 script，2026-12-18 為了 CSP 的 script-src 'self' 搬成檔案）。
   1. 分頁標題只留品牌名：iOS 加入主畫面拿分頁標題當名字（不看 apple-mobile-web-app-title），原始碼的完整 <title> 給搜尋引擎。
   2. 畫面出來前先套主題和背景，不會先閃一下預設背景。新用戶（沒有 glassquiz.v1）＝紙船出航、淺色，和 app.js 同一個條件。
      要包在 function 裡、不可以宣告全域變數（會和網站的 S、R 撞名）。
   3. 圖片載入失敗的處理（取代原本 <img onerror="…">，CSP 不允許內嵌事件屬性）：img 加 data-err＝
      rm 拿掉圖／limg 外框 .limg 加 noimg 再拿掉圖／pnoimg 上一層加 noimg 再拿掉圖／prm 連上一層一起拿掉。 */
document.title = "APX English";
(function () {
  try {
    var L = localStorage.getItem("glassquiz.v1"), S = L ? (JSON.parse(L).settings || {}) : { theme: "light", backdrop: "boat" }, R = document.documentElement;
    R.dataset.theme = S.theme || "dark";
    if (/^[a-z0-9-]+$/.test(S.backdrop || "")) {
      var b = new URL("img/backdrop/" + S.backdrop, location.href).href;
      R.dataset.bd = S.backdrop; R.classList.add("bd-on");
      R.style.setProperty("--bd-l", 'url("' + b + '-2560.webp")');
      R.style.setProperty("--bd-m", 'url("' + b + '-1440.webp")');
      R.style.setProperty("--bd-p", 'url("' + b + '-p.webp")');
    }
  } catch (e) { document.documentElement.dataset.theme = "dark"; }
})();
/* 有程式檔沒下載成功（網路斷掉）：以前會停在空白畫面，現在請他重新載入（2026-12-25） */
function apxLoadFail() {
  window.apxFailed = true;
  if (document.querySelector(".load-fail") || !document.body) return;
  var d = document.createElement("div"); d.className = "load-fail"; d.setAttribute("role", "alert");
  d.innerHTML = "<b>網路不太穩，有些檔案沒有載入</b><button type=\"button\">重新載入</button>";
  d.querySelector("button").onclick = function () { location.reload(); };
  document.body.appendChild(d);
}
/* Google 字型（link[data-font]）不擋畫面：先用 media="print" 載，載好再套用（內嵌 onload 不符合 CSP，所以在這裡接） */
document.addEventListener("load", function (e) { var t = e.target; if (t && t.tagName === "LINK" && t.hasAttribute("data-font")) t.media = "all"; }, true);
document.addEventListener("error", function (e) {
  var t = e.target, k = t && t.tagName === "IMG" && t.getAttribute("data-err");
  if (t && t.tagName === "SCRIPT" && /\/js\//.test(t.src)) apxLoadFail();
  if (!k) return;
  var p = t.parentNode;
  if (k === "limg") { var l = t.closest(".limg"); if (l) l.classList.add("noimg"); t.remove(); }
  else if (k === "pnoimg") { if (p) p.classList.add("noimg"); t.remove(); }
  else if (k === "prm") { if (p) p.remove(); else t.remove(); }
  else t.remove();
}, true);
