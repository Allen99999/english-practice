/* 台灣小吃系列（2026-12-14 上線）：和 Italian Brainrot 同一套畫法（brainrot.js 的 brFace、brCyl、brBall…、C 版立體光影），
   角色加進 BR_CHARS，所以 avatarSVG({br: id}) 直接畫得出來；選角畫面的系列清單在 avedit.js 的 AE_SERIES（ids: TW_ORDER）。
   原型與其他版本在 lab/snack.html。id 上線後不可改（存在學生的名片裡）。名稱一律 tw／TW 開頭。 */
function twBumpy(cx, cy, rx, ry, n, amp, seed) {
  let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const pts = [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2, k = 1 + (rnd() - .5) * amp; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${mid(pts[n - 1], pts[0]).map(v => v.toFixed(1)).join(" ")}`;
  pts.forEach((p, i) => { const m = mid(p, pts[(i + 1) % n]); d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; });
  return d + "Z";
}
const twPearl = (x, y, r = 5.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${brBall("#4a2a1a")}"/>`;
const twArm = (x0, y0, x1, y1, c, w = 8) => `<path d="M${x0} ${y0} Q${(x0 + x1) / 2 + (x1 < x0 ? -6 : 6)} ${y0 + 6} ${x1} ${y1}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/><circle cx="${x1}" cy="${y1 + 2}" r="${w * .8}" fill="${brBall(c, .6)}"/>`;
const twLegs = (xs, y0, c, shoe) => xs.map(x => `<rect x="${x - 6}" y="${y0}" width="12" height="${266 - y0}" rx="6" fill="${brLimb(c)}"/>
  <path d="M${x - 10} 277 Q${x - 11} 262 ${x} 262 Q${x + 12} 262 ${x + 13} 277Z" fill="${brVert(shoe)}"/><path d="M${x - 9} 276 H${x + 12}" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`).join("");
/* 珍珠從吸管噴出去（專屬動作） */

/* 珍珠從吸管口噴出去（專屬動作）：往上拋再落下，全部留在畫面裡 */
const twShoot = (x, y) => [[-62, 34, 0], [-42, -8, .06], [-16, -22, .12], [14, -24, .18], [42, -6, .24], [64, 30, .3], [-30, 50, .36], [32, 52, .42]].map(([tx, ty, d]) =>
  `<circle class="tw-pearl" style="--tx:${tx}px;--ty:${ty}px;--d:${d}s" cx="${x}" cy="${y}" r="6.6" fill="${brBall("#4a2a1a")}"/>`).join("")
  + `<circle class="tw-ring" style="${brO(x, y)}" cx="${x}" cy="${y}" r="15" fill="none" stroke="#fff" stroke-width="3"/>`;

/* 珍奶共用：透明杯、奶茶、杯底珍珠；lid＝杯口（flat 平口／dome 透明圓蓋）；straw＝吸管顏色 */
function twTea(o) {
  const sk = "#f6cda4", top = o.lid === "dome" ? 92 : 92;
  const lid = o.lid === "dome"
    ? `<path d="M52 94 Q54 58 100 56 Q146 58 148 94Z" fill="#fff" opacity=".28"/><path d="M60 88 Q66 66 92 62" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/><ellipse cx="100" cy="94" rx="49" ry="7" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>`
    : `<ellipse cx="100" cy="${top}" rx="46" ry="7" fill="#fff" opacity=".22"/><ellipse cx="100" cy="${top}" rx="46" ry="7" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>`;
  const sy = o.lid === "dome" ? 40 : 50;   // 吸管頂端（比第一版短）
  return `${twLegs([88, 112], 238, sk, o.shoe)}
    <g class="br-arml br-up" style="${brO(60, 160)};--up:140deg">${twArm(60, 160, 40, 186, sk)}</g>
    <g class="br-body" style="${brO(100, 240)}">
      <g transform="rotate(14 112 100)"><rect x="106" y="${sy}" width="13" height="${100 - sy}" rx="5" fill="${brCyl(o.straw, .7)}"/>${o.stripe ? `<path d="M106 ${sy + 10} h13 M106 ${sy + 22} h13 M106 ${sy + 34} h13" stroke="#fff" stroke-width="3" opacity=".85"/>` : ""}</g>
      <path d="M54 92 L66 230 Q68 241 80 241 L120 241 Q132 241 134 230 L146 92Z" fill="#fff" opacity=".42"/>
      <path d="M58 100 L68 227 Q70 236 80 236 L120 236 Q130 236 132 227 L142 100Z" fill="${brCyl(o.tea, .8)}"/>
      <ellipse cx="100" cy="100" rx="42" ry="5" fill="${brShade(o.tea, .18)}"/>
      ${[[78, 226], [92, 229], [106, 229], [120, 226], [84, 214], [98, 216], [112, 215], [126, 212], [74, 212], [91, 203], [105, 204], [119, 200]].map(([x, y]) => twPearl(x, y)).join("")}
      <path d="M62 100 L72 226" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>
      ${lid}
      <g class="br-head" style="${brO(100, 200)}">
        ${brFace({ lx: 84, rx: 116, y: 146, r: 12.5, p: 6.8, iris: "#6a3c1c", cheek: true, noBrow: true, mx: 100, my: 174, mw: 8, ring: "#5a3216", mouth: "#7a2a2a", sweatX: 140 })}
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(140, 160)};--wv:-130deg">${twArm(140, 160, 160, 186, sk)}</g>`;
}

/* 立體酥皮：裁在雞排輪廓裡，一顆顆凸起的麵衣（亮面＋陰影），加幾道裂縫 */
function twCrust(shape, cx, cy, rx, ry, g, seed) {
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
const twShaker = () => `<g transform="rotate(-24 170 116)"><rect x="161" y="100" width="18" height="28" rx="5" fill="${brCyl("#eef3f8", .5)}"/><path d="M161 108 Q170 93 179 108Z" fill="${brCyl("#b9c4d0")}"/><circle cx="167" cy="102" r="1.2" fill="#555"/><circle cx="171" cy="100" r="1.2" fill="#555"/><circle cx="174" cy="103" r="1.2" fill="#555"/><rect x="164" y="112" width="12" height="9" rx="2" fill="#ff5a5a"/></g>`;
const twSaltFx = () => [...Array(16).keys()].map(i => `<circle class="tw-salt" style="--d:${(i % 8) * .08}s" cx="${152 + (i * 7) % 20}" cy="${90 + (i * 5) % 12}" r="${i % 3 ? 1.8 : 2.4}" fill="${i % 4 ? "#fff" : "#3a3a3a"}" stroke="${i % 4 ? "#c9b48a" : "none"}" stroke-width=".6"/>`).join("") + brTxt(152, 58, 18, "SHAKE!", 10);
/* 雞排共用：上半身露出來，下半身在紙袋裡（袋子畫在雞排前面） */
function twCutlet(o) {
  const sk = "#f6cda4", shape = twBumpy(100, 116, 54, 66, 28, .17, o.seed);
  return `${twLegs([90, 110], 244, sk, o.shoe)}
    <g class="br-arml br-up" style="${brO(56, 176)};--up:140deg">${twArm(56, 176, 36, 202, sk)}</g>
    <g class="br-body" style="${brO(100, 246)}">
      <g class="br-head" style="${brO(100, 150)}">
        ${twCrust(shape, 100, 112, 52, 64, o.g, o.seed)}
        ${brFace({ lx: 82, rx: 118, y: 96, r: 13, p: 7.2, iris: "#6a3c1c", cheek: true, noBrow: false, brow: "#7a3a10", bw: 3.2, mx: 100, my: 120, mw: 9, ring: "#5a3010", mouth: "#7a2418", sweatX: 146 })}
      </g>
      ${o.bag}
    </g>
    <g class="br-armr tw-shake" style="${brO(144, 176)}">${twArm(144, 176, 164, 148, sk)}${twShaker()}</g>`;
}
/* 紙袋上緣鋸齒 */
const twZig = (x0, x1, y, n, h) => { let d = `M${x0} ${y}`; const w = (x1 - x0) / n; for (let i = 0; i < n; i++) d += ` l${(w / 2).toFixed(2)} ${-h} l${(w / 2).toFixed(2)} ${h}`; return d; };

/* 一顆小籠包：白胖底＋頂端收口的褶子 */
function twDump(x, y, s = 1, d = 0) {
  const w = 15 * s, h = 12 * s, top = y - h - 7 * s;
  const pleats = [-.8, -.4, 0, .4, .8].map(k => `<path d="M${(x + k * w * .9).toFixed(1)} ${(y - h * .3).toFixed(1)} Q${(x + k * w * .5).toFixed(1)} ${(y - h * .9).toFixed(1)} ${x} ${(top + 2 * s).toFixed(1)}" stroke="#d9c7a8" stroke-width="${(1.4 * s).toFixed(1)}" fill="none" stroke-linecap="round"/>`).join("");
  return `<g class="tw-dp" style="${brO(x, y)};--d:${d}s">
    <path d="M${x - w} ${y} Q${x - w - 1} ${y - h * 1.1} ${x - w * .3} ${y - h * 1.35} Q${x} ${top} ${x + w * .3} ${y - h * 1.35} Q${x + w + 1} ${y - h * 1.1} ${x + w} ${y} Q${x} ${y + h * .45} ${x - w} ${y}Z" fill="${brBall("#fdf6ea", .6)}"/>
    ${pleats}<circle cx="${x}" cy="${(top + 2 * s).toFixed(1)}" r="${(2.6 * s).toFixed(1)}" fill="${brBall("#f4e6cc", .6)}"/></g>`;
}
/* 熱氣（待機時淡淡的，專屬動作時會噴出來） */
const twSteam = (x, y, cls = "tw-steam", d = 0) => `<path class="${cls}" style="${brO(x, y)};--d:${d}s" d="M${x} ${y} q-7 -9 0 -18 q7 -9 0 -18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>`;
/* 竹蒸籠的身體（正面）：上下兩圈竹框、中間編織紋，臉畫在這裡；ry 越大＝上面的開口越往前傾 */
function twBasket(top, bot, c, ry = 14, band = 14) {
  const L = 38, R = 162;
  const weave = [...Array(14).keys()].map(i => { const x = L + 8 + i * 8.6, t = Math.sqrt(Math.max(0, 1 - ((x - 100) / 62) ** 2)) * ry; return `<path d="M${x.toFixed(1)} ${(top + t + band).toFixed(1)} V${(bot + t - band).toFixed(1)}" stroke="${brShade(c, -.18)}" stroke-width="1.6" opacity=".7"/>`; }).join("");
  const ring = (y0) => `<path d="M${L} ${y0} A62 ${ry} 0 0 0 ${R} ${y0} L${R} ${y0 + band} A62 ${ry} 0 0 1 ${L} ${y0 + band}Z" fill="${brCyl(brShade(c, .12), .6)}"/>`;
  return `<path d="M${L} ${top} A62 ${ry} 0 0 0 ${R} ${top} L${R} ${bot} A62 ${ry} 0 0 1 ${L} ${bot}Z" fill="${brCyl(c, .7)}"/>
    ${weave}${ring(top)}${ring(bot - band)}
    <path d="M${L} ${top + band} A62 ${ry} 0 0 0 ${R} ${top + band} M${L} ${bot - band} A62 ${ry} 0 0 0 ${R} ${bot - band}" stroke="${brShade(c, -.35)}" stroke-width="1.6" fill="none"/>`;
}

BR_CHARS.push(
{ id: "tea", name: "珍奶", zh: "Bubble Tea", what: "透明圓蓋杯、淡紫色吸管、杯底一堆珍珠", sig: "噴珍珠", sigMs: 1900, sigExpr: "happy", shadow: 42,
  draw: () => twTea({ lid: "dome", straw: "#c9b8f0", stripe: false, tea: "#e2b27e", shoe: "#8fd3a8" }),
  fx: () => twShoot(126, 47) + brTxt(60, 74, 22, "POP!", -12)
},
{ id: "chk", name: "雞排", zh: "Fried Chicken Cutlet", what: "裝在紅白條紋紙袋裡的大雞排，手上拿胡椒鹽罐", sig: "撒胡椒鹽", sigMs: 2000, sigExpr: "happy", shadow: 46,
  draw: () => twCutlet({ seed: 7, g: "#e9a23a", shoe: "#2f8cff",
    bag: `<path d="M50 140 L58 244 Q59 248 64 248 L136 248 Q141 248 142 244 L150 140Z" fill="${brCyl("#fbf6ec", .5)}"/>
      <path d="M53 158 H147 M55 180 H145 M57 202 H143 M58 224 H142" stroke="#ff4d4d" stroke-width="7" opacity=".9"/>
      <path d="${twZig(50, 150, 140, 12, 5)} L150 146 L50 146Z" fill="#fbf6ec"/><path d="${twZig(50, 150, 140, 12, 5)}" stroke="#e2d6c0" stroke-width="2" fill="none"/>` }),
  fx: twSaltFx
},
{ id: "xlb", name: "小籠包", zh: "Xiaolongbao", what: "竹蒸籠就是身體，眼睛和嘴巴在籠子正面，一籠擠了七顆小籠包，冒著熱氣", sig: "小籠包跳跳", sigMs: 2000, sigExpr: "star", shadow: 56,
  draw: () => {
    const c = "#dcae62", sk = "#f6cda4", top = 140, ry = 22;
    return `${twLegs([86, 114], 214, sk, "#ff7a59")}
    <g class="br-arml br-up" style="${brO(40, 188)};--up:140deg">${twArm(40, 188, 22, 212, sk)}</g>
    <g class="br-body" style="${brO(100, 236)}">
      ${twSteam(72, 104, "tw-steam", 0)}${twSteam(128, 100, "tw-steam", .6)}
      <ellipse cx="100" cy="${top}" rx="62" ry="${ry}" fill="${brShade(c, -.5)}"/>
      ${twDump(72, 132, .88, .3)}${twDump(100, 128, .9, .15)}${twDump(128, 132, .88, .45)}
      ${twDump(56, 148, 1, .6)}${twDump(85, 152, 1.04, 0)}${twDump(115, 152, 1.04, .22)}${twDump(144, 148, 1, .38)}
      <g class="br-head" style="${brO(100, 230)}">
        ${twBasket(top, 200, c, ry, 10)}
        ${brFace({ lx: 80, rx: 120, y: 190, r: 12, p: 6.8, iris: "#5a3a1a", cheek: true, noBrow: true, mx: 100, my: 208, mw: 8, ring: "#5a3a16", mouth: "#7a2a1a", sweatX: 150 })}
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(160, 188)};--wv:-130deg">${twArm(160, 188, 178, 212, sk)}</g>`;
  },
  fx: () => twSteam(62, 116, "tw-puff", .5) + twSteam(100, 108, "tw-puff", .65) + twSteam(138, 116, "tw-puff", .8) + brTxt(100, 64, 22, "BOING!", -4)
});
const TW_ORDER = ["tea", "chk", "xlb"];
