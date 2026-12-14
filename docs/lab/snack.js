/* 台灣小吃系列（原型）第二輪：珍奶 A 改良 2 版、雞排重做 2 版（一半在紙袋裡、酥皮更明顯、專屬動作撒胡椒鹽）
   用正式網站 brainrot.js 的畫法工具和 C 版立體光影，座標和紙娃娃相同（腳底 y≈276）。lab 的 js 共用全域：名稱都用 sn／SN 開頭。
   第一輪 6 個版本在 git 紀錄裡（2026-12-14「台灣小吃系列原型」那次 commit）。 */

function snBumpy(cx, cy, rx, ry, n, amp, seed) {
  let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const pts = [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2, k = 1 + (rnd() - .5) * amp; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${mid(pts[n - 1], pts[0]).map(v => v.toFixed(1)).join(" ")}`;
  pts.forEach((p, i) => { const m = mid(p, pts[(i + 1) % n]); d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; });
  return d + "Z";
}
/* 雞排表面的酥皮顆粒 */
function snCrumbs(cx, cy, rx, ry, n, c1, c2, seed) {
  let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  return [...Array(n)].map(() => { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()); const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
    return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(1.4 + rnd() * 2.2).toFixed(1)}" ry="${(1 + rnd() * 1.4).toFixed(1)}" fill="${rnd() < .55 ? c1 : c2}"/>`; }).join("");
}
const snPearl = (x, y, r = 5.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${brBall("#4a2a1a")}"/>`;
const snArm = (x0, y0, x1, y1, c, w = 8) => `<path d="M${x0} ${y0} Q${(x0 + x1) / 2 + (x1 < x0 ? -6 : 6)} ${y0 + 6} ${x1} ${y1}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/><circle cx="${x1}" cy="${y1 + 2}" r="${w * .8}" fill="${brBall(c, .6)}"/>`;
const snLegs = (xs, y0, c, shoe) => xs.map(x => `<rect x="${x - 6}" y="${y0}" width="12" height="${266 - y0}" rx="6" fill="${brLimb(c)}"/>
  <path d="M${x - 10} 277 Q${x - 11} 262 ${x} 262 Q${x + 12} 262 ${x + 13} 277Z" fill="${brVert(shoe)}"/><path d="M${x - 9} 276 H${x + 12}" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`).join("");
/* 珍珠從吸管噴出去（專屬動作） */

/* 珍珠從吸管口噴出去（專屬動作）：往上拋再落下，全部留在畫面裡 */
const snShoot = (x, y) => [[-62, 34, 0], [-42, -8, .06], [-16, -22, .12], [14, -24, .18], [42, -6, .24], [64, 30, .3], [-30, 50, .36], [32, 52, .42]].map(([tx, ty, d]) =>
  `<circle class="sn-pearl" style="--tx:${tx}px;--ty:${ty}px;--d:${d}s" cx="${x}" cy="${y}" r="6.6" fill="${brBall("#4a2a1a")}"/>`).join("")
  + `<circle class="sn-ring" style="${brO(x, y)}" cx="${x}" cy="${y}" r="15" fill="none" stroke="#fff" stroke-width="3"/>`;

/* 珍奶共用：透明杯、奶茶、杯底珍珠；lid＝杯口（flat 平口／dome 透明圓蓋）；straw＝吸管顏色 */
function snTea(o) {
  const sk = "#f6cda4", top = o.lid === "dome" ? 92 : 92;
  const lid = o.lid === "dome"
    ? `<path d="M52 94 Q54 58 100 56 Q146 58 148 94Z" fill="#fff" opacity=".28"/><path d="M60 88 Q66 66 92 62" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/><ellipse cx="100" cy="94" rx="49" ry="7" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>`
    : `<ellipse cx="100" cy="${top}" rx="46" ry="7" fill="#fff" opacity=".22"/><ellipse cx="100" cy="${top}" rx="46" ry="7" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>`;
  const sy = o.lid === "dome" ? 40 : 50;   // 吸管頂端（比第一版短）
  return `${snLegs([88, 112], 238, sk, o.shoe)}
    <g class="br-arml br-up" style="${brO(60, 160)};--up:140deg">${snArm(60, 160, 40, 186, sk)}</g>
    <g class="br-body" style="${brO(100, 240)}">
      <g transform="rotate(14 112 100)"><rect x="106" y="${sy}" width="13" height="${100 - sy}" rx="5" fill="${brCyl(o.straw, .7)}"/>${o.stripe ? `<path d="M106 ${sy + 10} h13 M106 ${sy + 22} h13 M106 ${sy + 34} h13" stroke="#fff" stroke-width="3" opacity=".85"/>` : ""}</g>
      <path d="M54 92 L66 230 Q68 241 80 241 L120 241 Q132 241 134 230 L146 92Z" fill="#fff" opacity=".42"/>
      <path d="M58 100 L68 227 Q70 236 80 236 L120 236 Q130 236 132 227 L142 100Z" fill="${brCyl(o.tea, .8)}"/>
      <ellipse cx="100" cy="100" rx="42" ry="5" fill="${brShade(o.tea, .18)}"/>
      ${[[78, 226], [92, 229], [106, 229], [120, 226], [84, 214], [98, 216], [112, 215], [126, 212], [74, 212], [91, 203], [105, 204], [119, 200]].map(([x, y]) => snPearl(x, y)).join("")}
      <path d="M62 100 L72 226" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>
      ${lid}
      <g class="br-head" style="${brO(100, 200)}">
        ${brFace({ lx: 84, rx: 116, y: 146, r: 12.5, p: 6.8, iris: "#6a3c1c", cheek: true, noBrow: true, mx: 100, my: 174, mw: 8, ring: "#5a3216", mouth: "#7a2a2a", sweatX: 140 })}
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(140, 160)};--wv:-130deg">${snArm(140, 160, 160, 186, sk)}</g>`;
}

/* 立體酥皮：裁在雞排輪廓裡，一顆顆凸起的麵衣（亮面＋陰影），加幾道裂縫 */
function snCrust(shape, cx, cy, rx, ry, g, seed) {
  let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const clip = brDef("clip" + seed, id => `<clipPath id="${id}"><path d="${shape}"/></clipPath>`), hi = brShade(g, .2), lo = brShade(g, -.45);
  let bumps = "", cracks = "";
  for (let k = 0; k < 90; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 1.05, x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r, rr = 2.8 + rnd() * 3.6;
    if (Math.abs(x - 100) < 36 && y > 78 && y < 132) continue;   // 臉的位置留平滑，五官才看得清楚
    bumps += `<circle cx="${(x + 1).toFixed(1)}" cy="${(y + 1.8).toFixed(1)}" r="${rr.toFixed(1)}" fill="${lo}" opacity=".5"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="${brBall(hi, .9)}"/>`; }
  for (let k = 0; k < 14; k++) { const x = cx + (rnd() - .5) * rx * 1.5, y = cy + (rnd() - .5) * ry * 1.5, w = 4 + rnd() * 6;
    if (Math.abs(x - 100) < 40 && y > 76 && y < 134) continue;
    cracks += `<path d="M${(x - w).toFixed(1)} ${y.toFixed(1)} q${w.toFixed(1)} ${(-3 - rnd() * 3).toFixed(1)} ${(w * 2).toFixed(1)} 0" stroke="${lo}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".75"/>`; }
  return `<path d="${shape}" fill="${brBall(g, .9)}"/><g clip-path="${clip}">${bumps}${cracks}</g><path d="${shape}" fill="none" stroke="${brShade(g, -.4)}" stroke-width="2.6"/>`;
}
/* 胡椒鹽罐（右手舉著）和撒下來的顆粒 */
const snShaker = () => `<g transform="rotate(-24 170 116)"><rect x="161" y="100" width="18" height="28" rx="5" fill="${brCyl("#eef3f8", .5)}"/><path d="M161 108 Q170 93 179 108Z" fill="${brCyl("#b9c4d0")}"/><circle cx="167" cy="102" r="1.2" fill="#555"/><circle cx="171" cy="100" r="1.2" fill="#555"/><circle cx="174" cy="103" r="1.2" fill="#555"/><rect x="164" y="112" width="12" height="9" rx="2" fill="#ff5a5a"/></g>`;
const snSaltFx = () => [...Array(16).keys()].map(i => `<circle class="sn-salt" style="--d:${(i % 8) * .08}s" cx="${152 + (i * 7) % 20}" cy="${90 + (i * 5) % 12}" r="${i % 3 ? 1.8 : 2.4}" fill="${i % 4 ? "#fff" : "#3a3a3a"}" stroke="${i % 4 ? "#c9b48a" : "none"}" stroke-width=".6"/>`).join("") + brTxt(152, 58, 18, "SHAKE!", 10);
/* 雞排共用：上半身露出來，下半身在紙袋裡（袋子畫在雞排前面） */
function snCutlet(o) {
  const sk = "#f6cda4", shape = snBumpy(100, 116, 54, 66, 28, .17, o.seed);
  return `${snLegs([90, 110], 244, sk, o.shoe)}
    <g class="br-arml br-up" style="${brO(56, 176)};--up:140deg">${snArm(56, 176, 36, 202, sk)}</g>
    <g class="br-body" style="${brO(100, 246)}">
      <g class="br-head" style="${brO(100, 150)}">
        ${snCrust(shape, 100, 112, 52, 64, o.g, o.seed)}
        ${brFace({ lx: 82, rx: 118, y: 96, r: 13, p: 7.2, iris: "#6a3c1c", cheek: true, noBrow: false, brow: "#7a3a10", bw: 3.2, mx: 100, my: 120, mw: 9, ring: "#5a3010", mouth: "#7a2418", sweatX: 146 })}
      </g>
      ${o.bag}
    </g>
    <g class="br-armr sn-shake" style="${brO(144, 176)}">${snArm(144, 176, 164, 148, sk)}${snShaker()}</g>`;
}
/* 紙袋上緣鋸齒 */
const snZig = (x0, x1, y, n, h) => { let d = `M${x0} ${y}`; const w = (x1 - x0) / n; for (let i = 0; i < n; i++) d += ` l${(w / 2).toFixed(2)} ${-h} l${(w / 2).toFixed(2)} ${h}`; return d; };

const SN_CHARS = [
{ id: "tea-a1", name: "珍奶 A1・平口", zh: "Bubble Tea", what: "拿掉粉紅封膜改成透明杯口、吸管改淡天空藍白條紋、吸管變短", sig: "噴珍珠", sigMs: 1900, sigExpr: "happy", shadow: 42,
  draw: () => snTea({ lid: "flat", straw: "#9fd8f2", stripe: true, tea: "#dca46a", shoe: "#ffcf3a" }),
  fx: () => snShoot(124, 57) + brTxt(60, 74, 22, "POP!", -12)
},
{ id: "tea-a2", name: "珍奶 A2・透明圓蓋", zh: "Bubble Tea", what: "透明圓頂杯蓋、吸管淡薰衣草紫（沒有條紋）、奶茶色淡一點", sig: "噴珍珠", sigMs: 1900, sigExpr: "happy", shadow: 42,
  draw: () => snTea({ lid: "dome", straw: "#c9b8f0", stripe: false, tea: "#e2b27e", shoe: "#8fd3a8" }),
  fx: () => snShoot(126, 47) + brTxt(60, 74, 22, "POP!", -12)
},
{ id: "chk-d1", name: "雞排 D1・紅白條紋紙袋", zh: "Fried Chicken Cutlet", what: "下半身在紅白條紋紙袋裡、凸起的立體酥皮、右手拿胡椒鹽罐", sig: "撒胡椒鹽", sigMs: 2000, sigExpr: "happy", shadow: 46,
  draw: () => snCutlet({ seed: 7, g: "#e9a23a", shoe: "#2f8cff",
    bag: `<path d="M50 140 L58 244 Q59 248 64 248 L136 248 Q141 248 142 244 L150 140Z" fill="${brCyl("#fbf6ec", .5)}"/>
      <path d="M53 158 H147 M55 180 H145 M57 202 H143 M58 224 H142" stroke="#ff4d4d" stroke-width="7" opacity=".9"/>
      <path d="${snZig(50, 150, 140, 12, 5)} L150 146 L50 146Z" fill="#fbf6ec"/><path d="${snZig(50, 150, 140, 12, 5)}" stroke="#e2d6c0" stroke-width="2" fill="none"/>` }),
  fx: snSaltFx
},
{ id: "chk-d2", name: "雞排 D2・牛皮紙袋", zh: "Fried Chicken Cutlet", what: "牛皮紙袋印一顆愛心、炸得比較深的金棕色", sig: "撒胡椒鹽", sigMs: 2000, sigExpr: "happy", shadow: 46,
  draw: () => snCutlet({ seed: 13, g: "#d98a2c", shoe: "#ff5a8a",
    bag: `<path d="M48 138 L57 244 Q58 248 63 248 L137 248 Q142 248 143 244 L152 138Z" fill="${brCyl("#c9935a", .6)}"/>
      <path d="M48 138 L152 138 L151 150 L49 150Z" fill="${brShade("#c9935a", -.12)}"/>
      <circle cx="100" cy="196" r="22" fill="#fff4e0"/><path d="M100 206 q-13 -9 -13 -16 q0 -7 7 -7 q4 0 6 4 q2 -4 6 -4 q7 0 7 7 q0 7 -13 16z" fill="#ff5a6e"/>
      <path d="M58 160 L62 236" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".25"/>` }),
  fx: snSaltFx
}];
