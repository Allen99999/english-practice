/* ===== APX English 字標（N1 登頂，2026-12-14 定案） =====
   全部是向量圖形，不用載入字型；顏色一律 currentColor（淺色、深色模式跟著文字顏色走）。
   APX_BRAND.logo({ english, dot })：回傳 <svg> 字串
   APX_BRAND.play(svg, delay)：播一次登頂動畫（只動 transform／opacity），回傳動畫結束的毫秒數
   座標：APX 字高 100（y=0 頂、y=100 基線），English 縮成 0.8 倍、基線對齊。 */
const APX_BRAND = (() => {
  const A = `<polygon points="0,100 75,0 150,100 110,100 75,53.3 40,100"/>`;
  const P = `<path d="M13,100 V13 H92 A19,19 0 0 1 92,51 H13" fill="none" stroke="currentColor" stroke-width="26"/>`;
  const X = `<polygon points="0,0 36,0 150,100 114,100"/><polygon points="114,0 150,0 36,100 0,100"/>`;
  const DOT = { x: 75, y: -18, r: 10 };
  /* English：自己畫的寬體單線字（筆畫 12），和 APX 的重磅字對比 */
  const EN = [
    [92, `<path d="M92,6 H6 V94 H92 M6,50 H80"/>`],
    [80, `<path d="M6,100 V42 H57 A17,17 0 0 1 74,59 V100"/>`],
    [80, `<path d="M74,42 H20 A14,14 0 0 0 6,56 V80 A14,14 0 0 0 20,94 H74 M74,36 V118 A14,14 0 0 1 60,132 H8"/>`],
    [12, `<path d="M6,0 V100"/>`],
    [12, `<path d="M6,36 V100"/><rect x="0" y="8" width="12" height="14" fill="currentColor" stroke="none"/>`],
    [80, `<path d="M74,42 H20 A13,13 0 0 0 20,68 H60 A13,13 0 0 1 60,94 H6"/>`],
    [80, `<path d="M6,0 V100 M6,42 H57 A17,17 0 0 1 74,59 V100"/>`],
  ];
  const EN_GAP = 16, EN_K = .8, EN_X = 512;
  const BOT = "transform-box:fill-box;transform-origin:50% 100%";

  function logo({ english = true, dot = true, title = "APX English" } = {}) {
    let en = "";
    if (english) {
      let x = 0;
      const ls = EN.map(([w, s]) => { const g = `<g class="b-l" transform="translate(${x},0)"><g>${s}</g></g>`; x += w + EN_GAP; return g; }).join("");
      en = `<g class="b-en" transform="translate(${EN_X},${100 - 100 * EN_K}) scale(${EN_K})" fill="none" stroke="currentColor" stroke-width="12">${ls}</g>`;
    }
    const vb = english ? "-4 -32 946 166" : "-4 -32 464 136";
    return `<svg class="apx-logo" xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="currentColor" role="img" aria-label="${title}">` +
      `<g class="b-a" style="${BOT}">${A}</g>` +
      `<g class="b-p" transform="translate(166,0)"><g>${P}</g></g><g class="b-x" transform="translate(306,0)"><g>${X}</g></g>` +
      (dot ? `<circle class="b-dot" cx="${DOT.x}" cy="${DOT.y}" r="${DOT.r}" style="${BOT}"/>` : "") + en + `</svg>`;
  }
  /* 只有 A＋點（小圖示用） */
  function mark() {
    return `<svg class="apx-mark" xmlns="http://www.w3.org/2000/svg" viewBox="-6 -34 162 140" fill="currentColor" role="img" aria-label="APX">${A}<circle cx="${DOT.x}" cy="${DOT.y}" r="${DOT.r}"/></svg>`;
  }

  function play(svg, d = 0) {
    if (!svg || !svg.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return d;
    const OUT = "cubic-bezier(.16,1,.3,1)", POP = "cubic-bezier(.34,1.45,.64,1)", opt = (delay, duration, easing) => ({ delay, duration, easing, fill: "backwards" });
    /* 1. A 從地面長出來 */
    svg.querySelector(".b-a").animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], opt(d, 400, POP));
    /* 2. 點沿著山坡（y = 100 − 4/3·x）一跳一跳爬上山頂，落地壓扁再彈回 */
    const dot = svg.querySelector(".b-dot"), climb = d + 330, CL = 1000;
    if (dot) {
      const on = s => [75 * s - 8.8 - DOT.x, 100 - 100 * s - 6.6 - DOT.y], P = [on(.1), on(.43), on(.76), [0, 0]], kf = [];
      P.forEach((p, i) => {
        if (i) { const q = P[i - 1]; kf.push({ transform: `translate(${(p[0] + q[0]) / 2}px,${(p[1] + q[1]) / 2 - 26}px)`, easing: "ease-in" }); }
        kf.push({ transform: `translate(${p[0]}px,${p[1]}px) scale(${i === P.length - 1 ? "1.3,.7" : "1.15,.85"})`, easing: "ease-out" });
      });
      kf.push({ transform: "translate(0px,0px) scale(1,1)" });
      kf[0].opacity = 0; kf[1].opacity = 1;
      dot.animate(kf, { delay: climb, duration: CL, fill: "backwards" });
    }
    /* 3. P、X 進場 */
    const px = climb + CL - 30;
    svg.querySelectorAll(".b-p > g, .b-x > g").forEach((g, i) => g.animate([{ opacity: 0, transform: "translateX(-26px)" }, { opacity: 1, transform: "translateX(0px)" }], opt(px + i * 100, 460, OUT)));
    /* 4. English 一個字母接一個淡入 */
    let end = px + 560;
    svg.querySelectorAll(".b-l > g").forEach((g, i) => {
      const t = px + 260 + i * 45;
      g.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "translateY(0px)" }], opt(t, 420, OUT));
      end = Math.max(end, t + 420);
    });
    return end;
  }
  return { logo, mark, play };
})();
