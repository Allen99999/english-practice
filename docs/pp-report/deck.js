/* 原本是 index.html 最後的內嵌 script，2026-12-18 為了 CSP 搬成檔案（原稿在本機 正向心理學期末報告/簡報/deck.html）。 */
const S = s => document.querySelector(s), SL = [...document.querySelectorAll(".slide")];
const QRTXT = { site: ["掃描進入網站", "apxenglish.com"], pp: ["掃描開始測驗", "apxenglish.com/?pp"] };
document.querySelectorAll("[data-qr]").forEach(e => { const k = e.dataset.qr, q = QR[k];
  e.innerHTML = `<div class="tile"><svg viewBox="0 0 ${q.n} ${q.n}" shape-rendering="crispEdges"><path d="${q.d}" fill="#0b0b0e"/></svg></div><div><div class="lb">${QRTXT[k][0]}</div><div class="url">${QRTXT[k][1]}</div></div>`; });
document.querySelectorAll("[data-logo]").forEach(e => e.innerHTML = APX_BRAND.logo());
document.querySelectorAll(".win[data-src]").forEach(e => e.innerHTML = `<div class="bar"><i></i><i></i><i></i><span>apxenglish.com</span></div><div class="scr"><img src="assets/img/${e.dataset.src}.jpg" alt=""></div>`);
SL.forEach((s, i) => { if (i && !s.classList.contains("end") && !s.hasAttribute("data-film")) s.insertAdjacentHTML("beforeend", `<div class="ft"><span class="tag">正向心理學報告</span><span class="r"><span class="url">apxenglish.com</span><span class="no">${String(i).padStart(2, "0")} / ${String(SL.length - 1).padStart(2, "0")}</span></span></div>`); });

// 字標循環：先登頂，之後每 6.5 秒 A、P、X 依序翻牌、English 波浪、點在山頂跳一下（只在那一頁顯示時動）
function hop(dot, h) {
  if (!dot) return; dot.style.transformBox = "fill-box"; dot.style.transformOrigin = "50% 100%";
  dot.animate([{ transform: "none" }, { transform: "translateY(2px) scale(1.25,.75)", offset: .12 }, { transform: `translateY(-${h}px) scale(.9,1.12)`, offset: .45, easing: "ease-in" },
    { transform: "translateY(2px) scale(1.25,.75)", offset: .78 }, { transform: "none" }], { duration: 900, easing: "ease-out" });
}
function flipLoop(lg) {
  const run = () => {
    if (!lg.closest(".slide").classList.contains("on")) return;
    [lg.querySelector(".b-a"), lg.querySelector(".b-p > g"), lg.querySelector(".b-x > g")].forEach((g, i) => {
      g.style.transformBox = "fill-box"; g.style.transformOrigin = "50% 50%";
      g.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0.02)", opacity: .5, offset: .5 }, { transform: "scaleX(1)" }], { duration: 700, delay: i * 160, easing: "cubic-bezier(.6,0,.4,1)" }); });
    lg.querySelectorAll(".b-l > g").forEach((g, i) => g.animate([{ transform: "translateY(0)" }, { transform: "translateY(-12px)", offset: .4 }, { transform: "translateY(0)" }], { duration: 620, delay: 520 + i * 55, easing: "ease-in-out" }));
    setTimeout(() => hop(lg.querySelector(".b-dot"), 34), 980);
  };
  APX_BRAND.play(lg, 200);
  setTimeout(() => { run(); setInterval(run, 6500); }, 3200);
}
let coverLoop = false, endLoop = false;

// 心流圖：點沿著通道上下移動，留下軌跡
let flowTimer = 0;
function flowRun() {
  clearInterval(flowTimer);
  const dot = S("#dot"), tr = S("#trail"), pts = [], T = 9000, t0 = performance.now();
  const ax = 170, ay = 616, bx = 700, by = 222, len = Math.hypot(bx - ax, by - ay), nx = (ay - by) / len, ny = (bx - ax) / len;
  let last = -1;
  const tick = () => {
    if (!S("#flow").closest(".slide").classList.contains("on")) { clearInterval(flowTimer); return; }
    const t = ((performance.now() - t0) % (T + 1500)) / T, k = Math.min(t, 1);
    if (t < last) pts.length = 0; last = t;
    const off = 30 * Math.sin(k * Math.PI * 7) * (1 - .3 * k);
    const x = ax + (bx - ax) * k - nx * off, y = ay + (by - ay) * k - ny * off;
    if (k < 1) pts.push(x.toFixed(1) + "," + y.toFixed(1));
    dot.setAttribute("cx", x); dot.setAttribute("cy", y); tr.setAttribute("points", pts.join(" "));
  };
  tick(); flowTimer = setInterval(tick, 33);
}

// 品牌影片：進到這一頁自動播放（瀏覽器擋掉時顯示播放鈕），離開就暫停；點影片＝暫停／繼續
const film = S("#film"), filmSlide = film.closest(".slide");
function filmPlay() { if (film.ended) film.currentTime = 0; film.play().catch(() => filmSlide.classList.remove("playing")); }
film.addEventListener("play", () => filmSlide.classList.add("playing"));
film.addEventListener("pause", () => filmSlide.classList.remove("playing"));
film.addEventListener("ended", () => filmSlide.classList.remove("playing"));
// 控制列：播放／暫停、進度條（點或拖曳跳到該處）、時間；播放中 2.5 秒沒動滑鼠就收起
const vfill = S(".vfill"), vknob = S(".vknob"), vtime = S(".vtime"), vtrack = S(".vtrack");
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
function vDraw() { const d = film.duration || 56.3, r = Math.min(1, film.currentTime / d) * 100; vfill.style.width = r + "%"; vknob.style.left = r + "%"; vtime.textContent = `${mmss(film.currentTime)} / ${mmss(d)}`; }
["timeupdate", "loadedmetadata", "seeked"].forEach(ev => film.addEventListener(ev, vDraw));
let vTick; film.addEventListener("play", () => { clearInterval(vTick); vTick = setInterval(vDraw, 100); vWake(); });
film.addEventListener("pause", () => { clearInterval(vTick); vDraw(); filmSlide.classList.remove("idle"); });
let vIdle; function vWake() { filmSlide.classList.remove("idle"); clearTimeout(vIdle); vIdle = setTimeout(() => { if (!film.paused) filmSlide.classList.add("idle"); }, 2500); }
filmSlide.addEventListener("pointermove", vWake);
function vSeek(e) { const b = vtrack.getBoundingClientRect(); film.currentTime = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) * (film.duration || 0); vDraw(); }
vtrack.addEventListener("pointerdown", e => { vtrack.setPointerCapture(e.pointerId); vSeek(e); vtrack.onpointermove = vSeek; });
vtrack.addEventListener("pointerup", () => { vtrack.onpointermove = null; });
S(".vbtn").addEventListener("click", () => film.paused ? filmPlay() : film.pause());
S(".playbtn").addEventListener("click", () => filmPlay());
S(".vbar").addEventListener("click", e => e.stopPropagation());
S(".playbtn").addEventListener("click", e => e.stopPropagation());

// 換頁：元素依序淡入
let cur = -1;
function show(i) {
  i = Math.max(0, Math.min(SL.length - 1, i)); if (i === cur) return;
  SL.forEach((s, k) => s.classList.toggle("on", k === i)); cur = i;
  S("#stage").classList.toggle("content", i > 0);
  history.replaceState(null, "", location.pathname + location.search + "#" + i);
  const s = SL[i];
  const els = [...s.querySelectorAll(".kick,.th,h2,.lead,.pts li,.stats > div,.note,.formula,.qr.sm,.soc > div,.vis > *,.covers img,.grid2 .card,.vs .card,.perma .card")];
  els.forEach((e, k) => {
    const big = e.matches(".vis > *");
    e.animate([{ opacity: 0, transform: big ? "translateY(40px) scale(.97)" : "translateY(22px)" }, { opacity: 1, transform: "none" }],
      { duration: big ? 1000 : 750, delay: 120 + k * 70, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
  });
  if (i === 0 && !coverLoop) { coverLoop = true; flipLoop(S(".cover .apx-logo")); }
  if (s.classList.contains("end") && !endLoop) { endLoop = true; flipLoop(S(".end .apx-logo")); }
  if (s.contains(S("#flow"))) flowRun();
  if (!s.hasAttribute("data-film")) film.pause(); else vDraw();
}
addEventListener("keydown", e => {
  if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); show(cur + 1); }
  else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); show(cur - 1); }
  else if (e.key === "Home") show(0); else if (e.key === "End") show(SL.length - 1);
  else if (e.key === "f") document.documentElement.requestFullscreen?.();
});
// 換頁：點左邊 30%＝上一頁、其他地方＝下一頁；手機也可以左右滑。
// 用 pointerdown／pointerup 自己判斷（iPhone Safari 點一般畫面不會把 click 送到 window，所以原本手機點了沒反應）
// 影片頁：點左右邊緣（各 22%）換頁，中間＝播放／暫停
let pd = null;
addEventListener("pointerdown", e => { pd = (e.isPrimary && !e.target.closest(".vbar,.playbtn,a,button,input")) ? { x: e.clientX, y: e.clientY } : null; });
addEventListener("pointerup", e => {
  if (!pd) return; const dx = e.clientX - pd.x, dy = e.clientY - pd.y; pd = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { show(cur + (dx < 0 ? 1 : -1)); return; }
  if (Math.hypot(dx, dy) > 12) return;
  const x = e.clientX / innerWidth;
  if (SL[cur] === filmSlide && x > .22 && x < .78) { film.paused ? filmPlay() : film.pause(); return; }
  if (x < .3) { show(cur - 1); hint("prev"); } else { show(cur + 1); hint("next"); }
});
addEventListener("pointercancel", () => { pd = null; });
// 點邊緣時閃一下箭頭，讓人知道點到了
function hint(d) { const el = S(".navhint." + d); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
function fit() { const k = Math.min(innerWidth / 1920, innerHeight / 1080); S("#stage").style.transform = `translate(-50%,-50%) scale(${k})`; }
fit(); addEventListener("resize", fit);
const q = new URLSearchParams(location.search);
show(q.has("s") ? +q.get("s") : +(location.hash.slice(1) || 0));
