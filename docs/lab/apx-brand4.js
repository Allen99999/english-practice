/* APX English 字標・第四輪：保留第三輪的 V1、V5、V6，再加三個「不是切割」的動畫字標。
   字母一樣是 W1（apx-brand2.js 的 WG）。動畫只動 transform／opacity，播一次就停。
   需要 apx-brand.js、apx-brand2.js、apx-brand3.js。 */

const EASE = "cubic-bezier(.2,.8,.2,1)", BOUNCE = "cubic-bezier(.34,1.56,.64,1)";
const r4Eng = x => `<text class="eng" x="${x + R3_FONT.engGap}" y="100" font-family="'${R3_FONT.font}'" font-weight="${R3_FONT.weight}" font-size="${R3_FONT.fs}" fill="currentColor">English</text>`;
const r4Svg = (inner, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 100" fill="currentColor" data-fit="1"${extra}><g>${inner}</g></svg>`;
const r4Sym = inner => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 150" fill="currentColor" data-sq="1"><g>${inner}</g></svg>`;
function r4EngIn(svg, at) {
  const en = svg.querySelector(".eng");
  if (en) en.animate([{ opacity: 0, transform: "translateX(-18px)" }, { opacity: 1, transform: "translateX(0px)" }], { duration: 520, delay: at, easing: EASE, fill: "backwards" });
}
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const stopAll = svg => svg.getAnimations({ subtree: true }).forEach(a => a.cancel());

/* ── N1 登頂：一顆點沿著 A 的山坡跳上山頂 ── */
const PEAKDOT = { x: 75, y: -18, r: 10 };
function climbInner(withEnglish, offP = 0) {
  return `<g class="la">${WG.A().s}</g><g class="lt" transform="translate(${166 + offP},0)"><g>${WG.P().s}</g></g><g class="lt" transform="translate(${306 + offP},0)"><g>${WG.X().s}</g></g>` +
    `<circle class="dot" cx="${PEAKDOT.x}" cy="${PEAKDOT.y}" r="${PEAKDOT.r}"/>` + (withEnglish ? r4Eng(456 + offP) : "");
}
function climbPlay(svg) {
  if (reduced()) return; stopAll(svg);
  const A = svg.querySelector(".la"), dot = svg.querySelector(".dot");
  A.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 380, easing: BOUNCE, fill: "backwards" });
  /* 山坡 y = 100 − 4/3·x，點貼著坡面（往左上偏一點） */
  const on = s => [75 * s - 8.8 - PEAKDOT.x, 100 - 100 * s - 6.6 - PEAKDOT.y];
  const P = [on(.1), on(.43), on(.76), [0, 0]], kf = [];
  P.forEach((p, i) => {
    if (i) { const q = P[i - 1]; kf.push({ transform: `translate(${(p[0] + q[0]) / 2}px,${(p[1] + q[1]) / 2 - 26}px)`, easing: "ease-in" }); }
    kf.push({ transform: `translate(${p[0]}px,${p[1]}px) scale(${i === P.length - 1 ? "1.3,.7" : "1.15,.85"})`, easing: "ease-out" });
  });
  kf.push({ transform: "translate(0px,0px) scale(1,1)" });
  kf[0].opacity = 0; kf[1].opacity = 1;
  dot.animate(kf, { duration: 1250, delay: 380, fill: "backwards" });
  svg.querySelectorAll(".lt").forEach((g, i) => g.firstElementChild.animate([{ opacity: 0, transform: "translateX(-28px)" }, { opacity: 1, transform: "translateX(0px)" }],
    { duration: 480, delay: 1500 + i * 110, easing: EASE, fill: "backwards" }));
  r4EngIn(svg, 1800);
}

/* ── N2 回聲：A 後面一圈一圈的山稜線往外擴散 ── */
const ECHO = [1.24, 1.5], ECHO_W = 4.5, ECHO_OFF = 58;
function echoLines() {
  return ECHO.map((k, i) => {
    const w = 75 * k, h = 100 * k;
    return `<polyline class="echo" data-i="${i}" points="${75 - w},100 75,${100 - h} ${75 + w},100" fill="none" stroke="currentColor" stroke-width="${ECHO_W}" stroke-linejoin="miter" stroke-miterlimit="10"/>`;
  }).join("");
}
function echoInner(withEnglish) {
  return echoLines() + `<g class="la">${WG.A().s}</g><g class="lt" transform="translate(${166 + ECHO_OFF},0)"><g>${WG.P().s}</g></g><g class="lt" transform="translate(${306 + ECHO_OFF},0)"><g>${WG.X().s}</g></g>` +
    (withEnglish ? r4Eng(456 + ECHO_OFF) : "");
}
function echoPlay(svg) {
  if (reduced()) return; stopAll(svg);
  svg.querySelector(".la").animate([{ transform: "scale(.4)", opacity: 0 }, { opacity: 1, offset: .4 }, { transform: "scale(1)", opacity: 1 }], { duration: 480, easing: BOUNCE, fill: "backwards" });
  svg.querySelectorAll(".echo").forEach((e, i) => {
    /* 先衝過頭再收回，像聲波一圈圈推出去 */
    e.animate([{ transform: "scale(.66)", opacity: 0 }, { transform: "scale(1.12)", opacity: 1, offset: .6 }, { transform: "scale(1)", opacity: 1 }],
      { duration: 700, delay: 380 + i * 200, easing: "ease-out", fill: "backwards" });
  });
  svg.querySelectorAll(".lt").forEach((g, i) => g.firstElementChild.animate([{ opacity: 0, transform: "translateX(-28px)" }, { opacity: 1, transform: "translateX(0px)" }],
    { duration: 480, delay: 1000 + i * 110, easing: EASE, fill: "backwards" }));
  r4EngIn(svg, 1300);
}

/* ── N3 翻牌：機場的翻牌看板，每一格翻幾次才停在 A、P、X ── */
const TILE = { w: 140, h: 112, gap: 10, k: .66, rx: 14 };
const FLIP_SEQ = [["X", "P", "A"], ["A", "X", "P"], ["P", "A", "X"]];
function tileGlyph(k) { const g = WG[k](); return `<g transform="translate(${(TILE.w - g.w * TILE.k) / 2},${(TILE.h - 100 * TILE.k) / 2 - 6}) scale(${TILE.k})">${g.s}</g>`; }
function flipInner(withEnglish, only) {
  let s = "", x = 0;
  (only != null ? [only] : [0, 1, 2]).forEach(i => {
    const seq = FLIP_SEQ[i];
    const m = uid("tm");
    s += `<g class="ftile" transform="translate(${x},-6)"><g class="flap"><mask id="${m}" maskUnits="userSpaceOnUse" x="0" y="0" width="${TILE.w}" height="${TILE.h}">` +
      `<rect width="${TILE.w}" height="${TILE.h}" fill="#fff"/><g fill="#000" style="color:#000">` +
      seq.map((k, j) => `<g class="face" data-j="${j}"${j < seq.length - 1 ? ' opacity="0"' : ""}>${tileGlyph(k)}</g>`).join("") +
      `</g><rect y="${TILE.h / 2 - 1.2}" width="${TILE.w}" height="2.4" fill="#000"/></mask>` +
      `<rect width="${TILE.w}" height="${TILE.h}" rx="${TILE.rx}" mask="url(#${m})"/></g></g>`;
    x += TILE.w + TILE.gap;
  });
  return s + (withEnglish ? r4Eng(x - TILE.gap - 6) : "");
}
function flipPlay(svg) {
  if (reduced()) return; stopAll(svg);
  const flips = 3, per = 230;
  svg.querySelectorAll(".flap").forEach((f, i) => {
    const d = 150 + i * 140, T = flips * per, kf = [];
    for (let n = 0; n < flips; n++) {
      kf.push({ transform: "scaleY(1)", offset: n / flips, easing: "ease-in" });
      kf.push({ transform: "scaleY(0)", offset: (n + .5) / flips, easing: "ease-out" });
    }
    kf.push({ transform: "scaleY(1)", offset: 1 });
    kf[0].opacity = 0; kf[1].opacity = 1;
    f.animate(kf, { duration: T, delay: d, fill: "backwards" });
    /* 每次翻到一半（看不見的時候）換一張臉 */
    f.querySelectorAll(".face").forEach(face => {
      const j = +face.dataset.j, a = (j + .5) / flips, b = (j + 1.5) / flips, last = j === flips - 1;
      const k = [{ opacity: 0, offset: 0 }, { opacity: 0, offset: a }, { opacity: 1, offset: Math.min(a + .001, 1) }];
      if (!last) k.push({ opacity: 1, offset: b }, { opacity: 0, offset: b + .001 }, { opacity: 0, offset: 1 });
      else k.push({ opacity: 1, offset: 1 });
      face.animate(k, { duration: T, delay: d, fill: "backwards" });
    });
  });
  r4EngIn(svg, 150 + 2 * 140 + flips * per - 100);
}

const APX_R4 = [
  ...APX_R3.filter(v => ["slice", "summit", "triple"].includes(v.key)).map(v => ({ ...v, kept: true })),
  {
    key: "climb", name: "N1　登頂 Climb",
    idea: "A 從地面長出來，一顆點沿著山坡一跳一跳爬上山頂，站穩（壓扁再彈回）之後 P、X 才進場。那顆點就是學生：定格畫面裡它永遠站在頂峰上。",
    mark: e => r4Svg(climbInner(e)), symbol: () => r4Sym(`${WG.A().s}<circle cx="${PEAKDOT.x}" cy="${PEAKDOT.y}" r="${PEAKDOT.r}"/>`), play: climbPlay,
  },
  {
    key: "echo", name: "N2　回聲 Echo",
    idea: "A 彈出來之後，後面兩圈山稜線像聲波一樣往外推、再收回定位。可以看成層層山脈，也可以看成「聲音」（聽說讀寫的聽和說）。定格畫面是實心山＋兩道線。",
    mark: e => r4Svg(echoInner(e)), symbol: () => r4Sym(echoLines() + WG.A().s), play: echoPlay,
  },
  {
    key: "flip", name: "N3　翻牌 Flip Board",
    idea: "像機場、車站的翻牌看板：三格黑牌一格接一格翻，翻幾次才停在 A、P、X。定格畫面是三塊牌子，中間留一條翻牌的接縫，很有科技、資訊看板的感覺。",
    mark: e => r4Svg(flipInner(e)), symbol: () => r4Sym(flipInner(false, 0)), play: flipPlay,
  },
];
