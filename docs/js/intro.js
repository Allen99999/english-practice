/* ===== 開場動畫：景深字雨（遠、中、近三層字母落過畫面）＋ APX English 字標「登頂」動畫（brand.js） =====
   字標：A 長出來 → 點沿山坡跳上山頂 → P、X 進場 → English 逐字淡入 → 細線與署名。
   放在 <body> 最前面同步執行（題庫還在載入時就開始播）；點一下或按任意鍵可以跳過；
   減少動態效果時只淡入品牌字。動畫播完而程式還沒載好時停在字標、顯示進度（2026-12-25）。 */
(function () {
  const el = document.getElementById("intro");
  if (!el) return;
  if (/[?&]nointro\b/.test(location.search)) { el.remove(); return; }   // 開場動畫試驗頁（intro-lab.html）內嵌網站時不播
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const W = innerWidth, H = innerHeight, t0 = performance.now();
  const MIN = reduce ? 650 : 3450, MAX = 60000;   // MAX：題庫一直載不完時的最後保險
  el.style.animation = "none";   // 這支有跑起來就由程式決定何時收；CSS 保險（introFailsafe）只留給這支沒載入的情況
  let ready = false, leaving = false, want = false;
  const anims = [];
  const ease = { gravity: "cubic-bezier(.45,0,.9,.55)", out: "cubic-bezier(.16,1,.3,1)" };

  /* 品牌字 */
  const mark = document.createElement("div");
  mark.className = "intro-mark";
  mark.innerHTML = `<div class="intro-logo">${APX_BRAND.logo()}</div><span class="intro-line"></span><span class="intro-by">Created and designed by Allen L.</span>`;
  el.appendChild(mark);

  if (reduce) {
    anims.push(mark.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: "both" }));
  } else {
    /* 景深字雨：遠、中、近三層字母落過畫面（近的超大、模糊、很快；遠的小而淡），不在底部堆積 */
    const unit = Math.min(W, H), A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", rnd = (a, b) => a + Math.random() * (b - a);
    const layers = [{ n: 26, s: [.07, .11], blur: 2.5, op: .35, dur: [1500, 2100], cls: "ghost" }, { n: 16, s: [.14, .22], blur: 0, op: .85, dur: [1100, 1500] }, { n: 6, s: [.38, .6], blur: 7, op: .28, dur: [700, 950], z: 6 }];
    const rain = document.createDocumentFragment();
    layers.forEach(L => { for (let k = 0; k < L.n; k++) {
      const s = Math.round(unit * rnd(L.s[0], L.s[1])), t = document.createElement("span");
      t.className = "it " + (L.cls || (L.z ? "" : Math.random() < .2 ? "solid" : ""));
      t.textContent = A[Math.floor(Math.random() * 26)];
      t.style.cssText = `width:${s}px;height:${s}px;font-size:${Math.round(s * .54)}px;left:0;top:0;${L.blur ? `filter:blur(${L.blur}px);` : ""}${L.z ? `z-index:${L.z};` : ""}`;
      rain.appendChild(t);
      const x = rnd(-s * .3, W - s * .7), r0 = rnd(-40, 40), r1 = r0 + rnd(-30, 30);
      anims.push(t.animate([{ transform: `translate(${x}px,${-s * 1.2}px) rotate(${r0}deg)`, opacity: L.op }, { transform: `translate(${x + rnd(-30, 30)}px,${H + s * .2}px) rotate(${r1}deg)`, opacity: L.op }],
        { duration: rnd(L.dur[0], L.dur[1]), delay: rnd(0, 1900 - L.dur[0] * .4), easing: "cubic-bezier(.4,0,.85,.6)", fill: "both" }));
    } });
    el.appendChild(rain);

    /* 字標：登頂動畫 */
    const end = APX_BRAND.play(mark.querySelector("svg"), 750);   // 字雨先下 0.75 秒，字標再開始
    anims.push(mark.querySelector(".intro-line").animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 600, delay: end - 450, easing: ease.out, fill: "both" }));
    anims.push(mark.querySelector(".intro-by").animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 500, delay: end - 300, easing: ease.out, fill: "both" }));
  }

  function leave(fast) {
    if (leaving) return; leaving = true; clearInterval(waitT); const w0 = el.querySelector(".intro-wait"); if (w0) w0.remove();
    const d = fast ? 260 : reduce ? 300 : 520;
    const done = () => { removeEventListener("keydown", skip); el.remove(); document.documentElement.classList.remove("intro-on"); dispatchEvent(new Event("apex-intro-done")); };
    /* 首頁的大字標在畫面上：開場字標直接縮放、移動到那個位置（2026-12-14），其他東西淡出 */
    const from = mark.querySelector(".intro-logo svg"), target = document.querySelector(".hh-brand svg");
    const tr = target && target.getBoundingClientRect(), fr = from && from.getBoundingClientRect();
    if (!reduce && tr && fr && tr.width && tr.bottom > 0 && tr.top < innerHeight) {
      anims.forEach(a => { try { a.finish(); } catch (e) { } });   // 跳過時：字標先到定位
      const fr2 = from.getBoundingClientRect(), s = tr.width / fr2.width, dx = tr.left - fr2.left, dy = tr.top - fr2.top;
      const fly = document.createElement("div");
      fly.className = "intro-fly"; fly.style.cssText = `position:fixed;left:${fr2.left}px;top:${fr2.top}px;width:${fr2.width}px;z-index:10001;color:var(--ink);transform-origin:0 0;pointer-events:none`;
      fly.appendChild(from); from.style.width = "100%"; from.style.height = "auto"; document.body.appendChild(fly);
      const dur = fast ? 420 : 820, ease2 = "cubic-bezier(.65,0,.25,1)";
      mark.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: "forwards" });
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur * .8, delay: dur * .15, easing: "ease-out", fill: "forwards" });
      fly.animate([{ transform: "none" }, { transform: `translate(${dx}px,${dy}px) scale(${s})` }], { duration: dur, easing: ease2, fill: "forwards" }).onfinish = () => {
        done(); requestAnimationFrame(() => fly.remove());
      };
      return;
    }
    if (!reduce) {
      mark.animate([{ opacity: 1, transform: "translate(-50%,-50%)", filter: "blur(0)" }, { opacity: 0, transform: "translate(-50%,calc(-50% - 8px)) scale(.97)", filter: "blur(8px)" }], { duration: d, easing: "ease-in", fill: "forwards" });
    }
    const out = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: d + (reduce ? 0 : 160), easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
    out.onfinish = done;
  }
  /* 動畫播完、程式還沒載好：停在字標、顯示載入進度，不露出空白首頁（2026-12-25） */
  let waitT = 0;
  function showWait() {
    if (ready || leaving || waitT) return;
    const w = document.createElement("div"); w.className = "intro-wait"; w.innerHTML = `<i><b></b></i><span>正在準備題庫…</span>`; el.appendChild(w);
    const bar = w.querySelector("b"), all = () => document.querySelectorAll('script[src^="js/"]').length || 1;
    const step = () => { const n = performance.getEntriesByType("resource").filter(r => /\/js\/[\w-]+\.js/.test(r.name) && r.responseEnd).length; bar.style.transform = `scaleX(${Math.min(.97, n / all()).toFixed(3)})`; };
    step(); waitT = setInterval(step, 300);
  }
  const tryLeave = () => { if (!ready) return; const left = MIN - (performance.now() - t0); left <= 20 ? leave(false) : setTimeout(tryLeave, left); };
  /* apex-first＝第一次來的人第一屏已經可以用（first.js）；apex-ready＝全部載完 */
  const onReady = () => { if (ready) return; ready = true; if (want) leave(true); else setTimeout(tryLeave, Math.max(0, MIN - (performance.now() - t0))); };
  window.addEventListener("apex-first", onReady, { once: true });
  window.addEventListener("apex-ready", onReady, { once: true });
  setTimeout(showWait, MIN + 150);
  setTimeout(() => leave(false), MAX);
  const skip = () => { if (ready) leave(true); else { want = true; showWait(); } };   // 還沒載好就先記下來，好了馬上收
  el.addEventListener("pointerdown", skip);
  addEventListener("keydown", skip);
  document.documentElement.classList.add("intro-on");
})();
