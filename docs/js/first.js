/* ===== 第一次來的人：題庫還在下載時，先給可以用的首頁第一屏（2026-12-25 開站加速）=====
   程式與題庫壓縮後約 2.6 MB，網路普通時要 5～10 秒；首頁第一屏（字標、角色、輸入名字）只需要 avatar／brainrot／fairy／home 幾支，
   所以這幾支和本檔排在最前面，開場動畫播完就能打字。題庫載完後 app.js 第一次 render 時由 apxFirst.take() 接上：
   - 第一屏的元素原封不動（正在打的字、鍵盤焦點、站台上的角色動作都不中斷），只補上下面的「選考試」等內容。
   - 題庫載完前按的 Enter、底部分頁先記下來，接上後照順序補做；app.js 的監聽器那時還沒有，所以不會漏、也不會做兩次。
   只給這台裝置沒有任何資料的人；舊用戶要用自己的紀錄才能畫首頁，等全部載完（開場字標會停住、顯示進度，見 intro.js）。 */
(function () {
  let fresh = true;
  try {
    const raw = localStorage.getItem("glassquiz.v1");
    if (raw) {
      const d = JSON.parse(raw), n = x => x && Object.keys(x).length;
      fresh = !(d.who || d.session || n(d.names) || n(d.codes) || n(d.attempts) || n(d.sessions) || localStorage.getItem("apx-tc"));
    }
  } catch (e) { fresh = false; }
  const app = document.getElementById("app");
  if (!fresh || !app || typeof homeGuestHTML !== "function") return;
  app.classList.add("is-home");
  app.innerHTML = `<section class="view">${homeGuestHTML("", [])}<div class="hh-next" aria-hidden="true"></div>
    <div class="glass card first-wait" role="status"><span class="ai-spin"></span><span>題庫準備中，馬上就好…</span></div></section>`;
  homeHeroIn();
  const who = document.getElementById("who");
  let named = false, tab = "";
  const note = on => {
    let n = app.querySelector(".first-note");
    if (!on) { if (n) n.remove(); return; }
    if (n) return;
    n = document.createElement("div"); n.className = "first-note"; n.setAttribute("role", "status");
    n.innerHTML = `<span class="ai-spin"></span><span>題庫準備中，好了會自動繼續…</span>`;
    who.closest(".who-row").after(n);
  };
  const onKey = e => { if (e.target === who && e.key === "Enter" && !e.isComposing) who.blur(); };
  const onChange = e => { if (e.target !== who) return; named = !!who.value.trim(); note(named); };
  const onInput = e => { if (e.target === who) { named = false; note(false); } };
  const onClick = e => {
    const b = e.target.closest && e.target.closest("#tabbar [data-act='tab']"); if (!b) return;
    tab = b.dataset.v === "home" ? "" : b.dataset.v;
    document.querySelectorAll("#tabbar button").forEach(x => x.setAttribute("aria-current", x === b ? "page" : "false"));
  };
  document.querySelectorAll("#tabbar button").forEach(x => x.setAttribute("aria-current", x.dataset.v === "home" ? "page" : "false"));
  const evs = [["keydown", onKey], ["change", onChange], ["input", onInput], ["click", onClick]];
  evs.forEach(([k, f]) => document.addEventListener(k, f));

  window.apxFirst = {
    /* app.js 第一次畫首頁時呼叫：html＝完整的首頁。接上了回傳 true，不適用就回傳 false（照平常整頁畫） */
    take(html) {
      window.apxFirst = null; evs.forEach(([k, f]) => document.removeEventListener(k, f));
      const t = document.createElement("template"); t.innerHTML = html;
      const nv = t.content.querySelector(".view"), nh = nv && nv.querySelector(".hh.out"), lv = app.querySelector(".view"), lh = lv && lv.querySelector(".hh.out");
      if (!nh || !lh || nh.parentNode !== nv) return false;
      note(false);
      [...lv.children].forEach(c => { if (c !== lh) c.remove(); });
      nh.remove(); lv.append(...nv.childNodes); nv.remove(); app.append(...t.content.childNodes);
      const v = who.value.trim();
      addEventListener("apex-ready", () => setTimeout(() => {   // 等其他模組的 apex-ready 都跑完
        const fire = k => who.isConnected && who.dispatchEvent(new Event(k, { bubbles: true }));
        if (v) fire("input");
        if (v && named && document.activeElement !== who) fire("change");   // 又點回去改字的人：離開輸入框時瀏覽器自己會送
        else if (tab) { const b = document.querySelector(`#tabbar [data-v="${tab}"]`); if (b) b.click(); }
      }), { once: true });
      return true;
    }
  };
  document.documentElement.classList.add("apx-first");
  dispatchEvent(new Event("apex-first"));   // 開場動畫可以收了（intro.js）
})();
