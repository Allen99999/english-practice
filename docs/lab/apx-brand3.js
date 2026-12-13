/* APX English 字標・第三輪：用 W1（實心寬體）的字母，做「刀劃」類的各種切割變化。
   每個變化都是「定格畫面＝字標」，動畫只動 transform／opacity，播一次就停。
   需要 apx-brand.js（uid、apxFit）和 apx-brand2.js（WG 字母）。 */

const R3_FONT = { font: "Michroma", weight: 400, fs: 112, engGap: 52 };

/* 一條切線（從左邊 x=-40 到右邊 x=W+40）把平面切成上下兩塊，中間留 g 的縫 */
const E = 40;
function unit(W, ya, yb) { const dx = W + 2 * E, dy = yb - ya, L = Math.hypot(dx, dy); return [dx / L, dy / L]; }
function below(W, ya, yb, g) { return `${-E},${ya + g / 2} ${W + E},${yb + g / 2} ${W + E},400 ${-E},400`; }
function above(W, ya, yb, g) { return `${-E},-400 ${W + E},-400 ${W + E},${yb - g / 2} ${-E},${ya - g / 2}`; }
function between(W, top, bot, g) { /* top、bot 是 [ya, yb] */
  return `${-E},${top[0] + g / 2} ${W + E},${top[1] + g / 2} ${W + E},${bot[1] - g / 2} ${-E},${bot[0] - g / 2}`;
}
const mv = (u, d) => [+(u[0] * d).toFixed(2), +(u[1] * d).toFixed(2)];

/* 每個變化：spec(W, letters) → { mode, groups:[{ sel, t, parts:[{pts, d:[dx,dy], from, delay}], blades:[[x0,y0,x1,y1]] }] }
   mode：cut＝先完整、刀劃過、再錯開；in＝碎片從左邊飛進來定位 */
const APX_R3 = [
  {
    key: "slice", name: "V1　刀劃 Slice", idea: "第二輪 F3 的修整版：一刀從左下劃到右上，上半截順著刀口滑出去。刀口改得比較平，三個字母都切得到。",
    spec: (W) => {
      const ya = 84, yb = 30, u = unit(W, ya, yb);
      return { mode: "cut", groups: [{ sel: "all", t: 350, parts: [{ pts: below(W, ya, yb, 6), d: [0, 0] }, { pts: above(W, ya, yb, 6), d: mv(u, 13) }], blades: [[-E, ya, W + E, yb]] }] };
    },
  },
  {
    key: "twin", name: "V2　穿刃 Twin Blade", idea: "兩刀平行劃過，中間那一條被往前推出去，上下兩塊不動。像一把刀剛從字中間穿過。",
    spec: (W) => {
      const L1 = [102, 46], L2 = [70, 14], u = unit(W, ...L1);
      return { mode: "cut", groups: [{ sel: "all", t: 350, parts: [
        { pts: below(W, ...L1, 5), d: [0, 0] }, { pts: between(W, L2, L1, 5), d: mv(u, 20) }, { pts: above(W, ...L2, 5), d: [0, 0] },
      ], blades: [[-E, L1[0], W + E, L1[1]], [-E, L2[0], W + E, L2[1]]] }] };
    },
  },
  {
    key: "shift", name: "V3　錯層 Shift", idea: "水平切一刀，上半部往右錯開。最乾淨、最像科技產品的「故障」效果，縮小也最好認。",
    spec: (W) => ({ mode: "cut", groups: [{ sel: "all", t: 350, parts: [
      { pts: below(W, 54, 54, 6), d: [0, 0] }, { pts: above(W, 54, 54, 6), d: [20, 0] },
    ], blades: [[-E, 54, W + E, 54]] }] }),
  },
  {
    key: "steps", name: "V4　階梯 Steps", idea: "字切成四層，越上面越往右，像一階一階往上爬。動畫是四層由下往上依序飛進來定位。",
    spec: (W) => {
      const b = [[-60, 22.5], [25.5, 47.5], [50.5, 72.5], [75.5, 160]], sh = [27, 18, 9, 0];
      return { mode: "in", groups: [{ sel: "all", parts: b.map(([y0, y1], i) => ({
        pts: `${-E},${y0} ${W + E},${y0} ${W + E},${y1} ${-E},${y1}`, d: [sh[i], 0], from: [sh[i] - 140, 0], delay: (3 - i) * 90,
      })) }] };
    },
  },
  {
    key: "summit", name: "V5　升峰 Summit", idea: "水平切開，上半部整個往上浮起來：三座山頭離開地面。最直接表達「Apex＝登頂」。",
    spec: (W) => ({ mode: "cut", groups: [{ sel: "all", t: 350, parts: [
      { pts: below(W, 44, 44, 4), d: [0, 0] }, { pts: above(W, 44, 44, 4), d: [0, -11] },
    ], blades: [[-E, 44, W + E, 44]] }] }),
  },
  {
    key: "triple", name: "V6　連斬 Triple Slash", idea: "三個字母各挨一刀，刀刀同一個角度，上半截都往右上滑。動畫是「唰、唰、唰」連續三刀，節奏感最強。",
    spec: (W, letters) => ({ mode: "cut", groups: letters.map(([x0, x1], i) => {
      const cx = (x0 + x1) / 2, k = -0.5, xa = x0 - 7, xb = x1 + 7, ya = 56 + k * (xa - cx), yb = 56 + k * (xb - cx);
      const L = Math.hypot(xb - xa, yb - ya), u = [(xb - xa) / L, (yb - ya) / L], h = 2.5;
      return { sel: i, t: 300 + i * 170, parts: [
        { pts: `${xa},${ya + h} ${xb},${yb + h} ${xb},400 ${xa},400`, d: [0, 0] },
        { pts: `${xa},-400 ${xb},-400 ${xb},${yb - h} ${xa},${ya - h}`, d: mv(u, 9) },
      ], blades: [[xa - 14, ya - 14 * k, xb + 14, yb + 14 * k]] };
    }) }),
  },
  {
    key: "scan", name: "V7　掃描錯位 Scan Glitch", idea: "第二輪 F1 的兩條掃描縫，加上錯位：上層往右、中間一條往左。動畫是兩道光掃過去，字跟著錯開。",
    spec: (W) => ({ mode: "cut", groups: [{ sel: "all", t: 350, parts: [
      { pts: above(W, 46, 46, 7), d: [14, 0] }, { pts: between(W, [46, 46], [70, 70], 7), d: [-9, 0] }, { pts: below(W, 70, 70, 7), d: [0, 0] },
    ], blades: [[-E, 46, W + E, 46], [-E, 70, W + E, 70]] }] }),
  },
];

/* W1 的三個字母與位置 */
function r3Glyphs() {
  let x = 0; const out = [];
  for (const k of ["A", "P", "X"]) { const gl = WG[k](); out.push({ s: `<g transform="translate(${x},0)">${gl.s}</g>`, x0: x, x1: x + gl.w }); x += gl.w + 16; }
  return { gl: out, W: x - 16 };
}

/* 依 spec 組出：切好的碎片（定格位置）＋完整的一份（動畫開頭用）＋刀光 */
function r3Build(v, gl, W) {
  const sp = v.spec(W, gl.map(g => [g.x0, g.x1]));
  let defs = "", parts = "", wholes = "", blades = "";
  sp.groups.forEach(gr => {
    const content = gr.sel === "all" ? gl.map(g => g.s).join("") : gl[gr.sel].s;
    wholes += `<g class="whole" data-t="${gr.t || 0}" opacity="0">${content}</g>`;
    gr.parts.forEach(p => {
      const id = uid("r3");
      defs += `<clipPath id="${id}"><polygon points="${p.pts}"/></clipPath>`;
      const f = p.from || [0, 0];
      parts += `<g class="pt" transform="translate(${p.d[0]},${p.d[1]})" data-t="${gr.t || 0}" data-to="${p.d}" data-from="${f}" data-delay="${p.delay || 0}"><g clip-path="url(#${id})">${content}</g></g>`;
    });
    (gr.blades || []).forEach(([x0, y0, x1, y1]) => {
      const len = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
      blades += `<g transform="translate(${x0},${y0}) rotate(${a.toFixed(2)})"><rect class="blade" fill="var(--bg,#fff)" data-t="${gr.t || 0}" x="0" y="-2.2" width="${len.toFixed(1)}" height="4.4" opacity="0"/></g>`;
    });
  });
  return { mode: sp.mode, defs, parts, wholes, blades };
}

function r3Mark(v, withEnglish) {
  const { gl, W } = r3Glyphs(), b = r3Build(v, gl, W);
  const eng = withEnglish ? `<text class="eng" x="${W + R3_FONT.engGap}" y="100" font-family="'${R3_FONT.font}'" font-weight="${R3_FONT.weight}" font-size="${R3_FONT.fs}" fill="currentColor">English</text>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 100" fill="currentColor" data-fit="1" data-mode="${b.mode}"><g><defs>${b.defs}</defs>${b.parts}${b.wholes}${eng}</g><g class="blades">${b.blades}</g></svg>`;
}
/* 符號：只切 A，再依實際範圍置中成正方形 */
function r3Symbol(v) {
  const a = WG.A(), gl = [{ s: a.s, x0: 0, x1: a.w }], b = r3Build(v, gl, a.w);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 150" fill="currentColor" data-sq="1"><g><defs>${b.defs}</defs>${b.parts}</g></svg>`;
}
function r3FitSquares(root = document) {
  root.querySelectorAll("svg[data-sq]").forEach(s => {
    const b = s.firstElementChild.getBBox(), side = Math.max(b.width, b.height) * 1.08;
    s.setAttribute("viewBox", `${b.x + b.width / 2 - side / 2} ${b.y + b.height / 2 - side / 2} ${side} ${side}`);
  });
}

/* 播放一次。只動 transform 和 opacity，播完就停 */
function r3Play(svg) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  svg.getAnimations({ subtree: true }).forEach(a => a.cancel());
  const mode = svg.dataset.mode, ease = "cubic-bezier(.2,.8,.2,1)";
  let end = 0;
  const tr = v => `translate(${v.split(",")[0]}px,${v.split(",")[1]}px)`;
  if (mode === "cut") {
    svg.querySelectorAll(".whole").forEach(w => { const t = +w.dataset.t + 240; w.animate([{ opacity: 1 }, { opacity: 1 }], { duration: t }); });
    svg.querySelectorAll(".blade").forEach(b => {
      const t = +b.dataset.t;
      b.animate([{ opacity: 1, transform: "scaleX(0)" }, { opacity: 1, transform: "scaleX(1)", offset: .5 }, { opacity: 0, transform: "scaleX(1)" }], { duration: 480, delay: t, easing: "ease-out" });
    });
    svg.querySelectorAll(".pt").forEach(p => {
      const t = +p.dataset.t + 240;
      p.animate([{ transform: "translate(0px,0px)" }, { transform: tr(p.dataset.to) }], { duration: 520, delay: t, easing: ease, fill: "backwards" });
      end = Math.max(end, t + 520);
    });
  } else {
    svg.querySelectorAll(".pt").forEach(p => {
      const d = +p.dataset.delay + 150;
      p.animate([{ transform: tr(p.dataset.from), opacity: 0 }, { opacity: 1, offset: .35 }, { transform: tr(p.dataset.to), opacity: 1 }], { duration: 620, delay: d, easing: ease, fill: "backwards" });
      end = Math.max(end, d + 620);
    });
  }
  const en = svg.querySelector(".eng");
  if (en) en.animate([{ opacity: 0, transform: "translateX(-18px)" }, { opacity: 1, transform: "translateX(0px)" }], { duration: 500, delay: end - 150, easing: ease, fill: "backwards" });
}
