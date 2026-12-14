/* 台灣小吃：小籠包（原型，2 版）。一籠很多顆，眼睛畫在蒸籠上。
   用 brainrot.js 的畫法工具＋twfood.js 的 twArm／twLegs。lab 的 js 共用全域：名稱都用 xb／XB 開頭。 */

/* 一顆小籠包：白胖底＋頂端收口的褶子 */
function xbDump(x, y, s = 1, d = 0) {
  const w = 15 * s, h = 12 * s, top = y - h - 7 * s;
  const pleats = [-.8, -.4, 0, .4, .8].map(k => `<path d="M${(x + k * w * .9).toFixed(1)} ${(y - h * .3).toFixed(1)} Q${(x + k * w * .5).toFixed(1)} ${(y - h * .9).toFixed(1)} ${x} ${(top + 2 * s).toFixed(1)}" stroke="#d9c7a8" stroke-width="${(1.4 * s).toFixed(1)}" fill="none" stroke-linecap="round"/>`).join("");
  return `<g class="xb-dp" style="${brO(x, y)};--d:${d}s">
    <path d="M${x - w} ${y} Q${x - w - 1} ${y - h * 1.1} ${x - w * .3} ${y - h * 1.35} Q${x} ${top} ${x + w * .3} ${y - h * 1.35} Q${x + w + 1} ${y - h * 1.1} ${x + w} ${y} Q${x} ${y + h * .45} ${x - w} ${y}Z" fill="${brBall("#fdf6ea", .6)}"/>
    ${pleats}<circle cx="${x}" cy="${(top + 2 * s).toFixed(1)}" r="${(2.6 * s).toFixed(1)}" fill="${brBall("#f4e6cc", .6)}"/></g>`;
}
/* 熱氣（待機時淡淡的，專屬動作時會噴出來） */
const xbSteam = (x, y, cls = "xb-steam", d = 0) => `<path class="${cls}" style="${brO(x, y)};--d:${d}s" d="M${x} ${y} q-7 -9 0 -18 q7 -9 0 -18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>`;
/* 竹蒸籠的身體（正面）：上下兩圈竹框、中間編織紋，臉畫在這裡 */
function xbBasket(top, bot, c) {
  const L = 38, R = 162, ry = 14;
  const weave = [...Array(14).keys()].map(i => { const x = L + 8 + i * 8.6; return `<path d="M${x.toFixed(1)} ${top + 22} V${bot - 18}" stroke="${brShade(c, -.18)}" stroke-width="1.6" opacity=".7"/>`; }).join("");
  return `<path d="M${L} ${top} A62 ${ry} 0 0 0 ${R} ${top} L${R} ${bot} A62 ${ry} 0 0 1 ${L} ${bot}Z" fill="${brCyl(c, .7)}"/>
    ${weave}
    <path d="M${L} ${top} A62 ${ry} 0 0 0 ${R} ${top} L${R} ${top + 14} A62 ${ry} 0 0 1 ${L} ${top + 14}Z" fill="${brCyl(brShade(c, .12), .6)}"/>
    <path d="M${L} ${bot - 14} A62 ${ry} 0 0 0 ${R} ${bot - 14} L${R} ${bot} A62 ${ry} 0 0 1 ${L} ${bot}Z" fill="${brCyl(brShade(c, .12), .6)}"/>
    <path d="M${L} ${top + 14} A62 ${ry} 0 0 0 ${R} ${top + 14} M${L} ${bot - 14} A62 ${ry} 0 0 0 ${R} ${bot - 14}" stroke="${brShade(c, -.35)}" stroke-width="1.6" fill="none"/>`;
}
const XB_SK = "#f6cda4";

const XB_CHARS = [
/* ---------- 小籠包 1：開口蒸籠，七顆擠在籠子裡 ---------- */
{ id: "xlb-1", name: "小籠包 1・一籠七顆", zh: "Xiaolongbao", what: "竹蒸籠就是身體，眼睛和嘴巴在籠子正面，上面擠滿七顆小籠包，冒著熱氣", sig: "小籠包跳跳", sigMs: 2000, sigExpr: "star", shadow: 56,
  draw: () => {
    const c = "#dcae62";
    return `${twLegs([86, 114], 228, XB_SK, "#ff7a59")}
    <g class="br-arml br-up" style="${brO(40, 178)};--up:140deg">${twArm(40, 178, 22, 204, XB_SK)}</g>
    <g class="br-body" style="${brO(100, 240)}">
      ${xbSteam(76, 92, "xb-steam", 0)}${xbSteam(124, 88, "xb-steam", .6)}
      <ellipse cx="100" cy="126" rx="62" ry="14" fill="${brShade(c, -.5)}"/>
      ${xbDump(72, 120, .9, .3)}${xbDump(100, 116, .95, .15)}${xbDump(128, 120, .9, .45)}
      ${xbDump(56, 132, 1, .6)}${xbDump(84, 134, 1, 0)}${xbDump(114, 134, 1, .22)}${xbDump(144, 132, 1, .38)}
      <g class="br-head" style="${brO(100, 230)}">
        ${xbBasket(128, 226, c)}
        ${brFace({ lx: 80, rx: 120, y: 172, r: 13, p: 7.2, iris: "#5a3a1a", cheek: true, noBrow: true, mx: 100, my: 196, mw: 9, ring: "#5a3a16", mouth: "#7a2a1a", sweatX: 150 })}
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(160, 178)};--wv:-130deg">${twArm(160, 178, 178, 204, XB_SK)}</g>`;
  },
  fx: () => xbSteam(62, 104, "xb-puff", .5) + xbSteam(100, 96, "xb-puff", .65) + xbSteam(138, 104, "xb-puff", .8) + brTxt(100, 52, 22, "BOING!", -4)
},
/* ---------- 小籠包 2：蓋子像帽子一樣掀開一點，小籠包從縫裡偷看 ---------- */
{ id: "xlb-2", name: "小籠包 2・掀蓋偷看", zh: "Xiaolongbao", what: "蒸籠蓋歪歪地戴在頭上，縫裡擠出好幾顆小籠包和熱氣；眼睛和嘴巴在籠子正面", sig: "掀蓋噴熱氣", sigMs: 2000, sigExpr: "wow", shadow: 56,
  draw: () => {
    const c = "#e2b46a", lid = "#cf9e52";
    return `${twLegs([86, 114], 228, XB_SK, "#3fb6ff")}
    <g class="br-arml br-up" style="${brO(40, 178)};--up:140deg">${twArm(40, 178, 22, 204, XB_SK)}</g>
    <g class="br-body" style="${brO(100, 240)}">
      <ellipse cx="100" cy="128" rx="62" ry="14" fill="${brShade(c, -.5)}"/>
      ${xbDump(64, 126, .95, .1)}${xbDump(92, 122, 1, .3)}${xbDump(120, 124, .95, 0)}${xbDump(146, 128, .9, .2)}
      ${xbDump(76, 136, 1, .4)}${xbDump(108, 138, 1, .15)}${xbDump(136, 138, .95, .35)}
      <g class="xb-lid" style="${brO(150, 104)}">
        <g transform="rotate(-13 100 100)">
          <path d="M34 106 Q38 66 100 60 Q162 66 166 106Z" fill="${brCyl(lid, .7)}"/>
          ${[-3, -2, -1, 0, 1, 2, 3].map(k => `<path d="M${100 + k * 18} 104 Q${100 + k * 11} 74 100 62" stroke="${brShade(lid, -.25)}" stroke-width="1.6" fill="none"/>`).join("")}
          <ellipse cx="100" cy="106" rx="66" ry="9" fill="${brVert(brShade(lid, .1), .6)}"/>
          <rect x="92" y="50" width="16" height="12" rx="5" fill="${brCyl("#b07a36", .6)}"/>
        </g>
      </g>
      ${xbSteam(40, 112, "xb-steam", 0)}
      <g class="br-head" style="${brO(100, 230)}">
        ${xbBasket(130, 226, c)}
        ${brFace({ lx: 80, rx: 120, y: 174, r: 13.5, p: 7.4, iris: "#3a6a8a", cheek: true, noBrow: false, brow: "#6a4216", bw: 3, mx: 100, my: 198, mw: 9, ring: "#5a3a16", mouth: "#7a2a1a", sweatX: 150 })}
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(160, 178)};--wv:-130deg">${twArm(160, 178, 178, 204, XB_SK)}</g>`;
  },
  fx: () => brPuff(70, 96, 14, "br-puff", 0) + brPuff(100, 84, 17, "br-puff", .1) + brPuff(132, 92, 14, "br-puff", .2) + xbSteam(56, 110, "xb-puff", .3) + xbSteam(146, 106, "xb-puff", .4) + brTxt(100, 48, 22, "HOT!", -6)
}];
