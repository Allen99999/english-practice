/* Tung Tung Tung Sahur 三個更接近原版的版本（A 忠實、B Q 版、C 立體寫實）
   原版特徵：細長圓木、平切的頂部（看得到年輪）、琥珀色木紋、凸出的大眼睛（棕色虹膜、深眼窩、雕出來的眉骨）、
   雕出來的鼻樑、咧嘴的閉口笑＋法令紋、細長的木頭手腳、球棒垂到地上。
   這支接在 brainrot.js 後面載入，把三個版本加進 BR_CHARS（主頁面只顯示 BR_PICK，不受影響）。 */

/* 共用零件 */
function brtBat(hx, hy, rot, len, c = "#dcaa68") {
  return `<g transform="translate(${hx} ${hy}) rotate(${rot})">
    <path d="M-2.6 -5 L2.6 -5 L3.4 ${len * .34} Q7.4 ${len * .66} 7 ${len - 6} Q7 ${len} 0 ${len} Q-7 ${len} -7 ${len - 6} Q-7.4 ${len * .66} -3.4 ${len * .34} Z" fill="${c}"/>
    <path d="M1.2 0 L2 ${len * .34} Q4.6 ${len * .66} 4.2 ${len - 8}" stroke="${brShade(c, .3)}" stroke-width="1.6" fill="none" opacity=".8"/>
    <path d="M-1.4 4 L-2.4 ${len * .34} Q-6 ${len * .66} -5.6 ${len - 6}" stroke="${brShade(c, -.22)}" stroke-width="1.4" fill="none" opacity=".7"/>
    <ellipse cx="0" cy="-5.5" rx="4.4" ry="2.6" fill="${brShade(c, -.3)}"/></g>`;
}
const brtHand = (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="5.2" ry="6.6" fill="${c}"/><path d="M${x - 3} ${y + 3} v4 M${x} ${y + 4} v4 M${x + 3} ${y + 3} v4" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`;
const brtTop = (cx, cy, rx, ry, light, line) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${light}"/>
  <ellipse cx="${cx + 1}" cy="${cy}" rx="${rx * .68}" ry="${ry * .64}" fill="none" stroke="${line}" stroke-width="1.1" opacity=".7"/>
  <ellipse cx="${cx + 1.5}" cy="${cy}" rx="${rx * .38}" ry="${ry * .36}" fill="none" stroke="${line}" stroke-width="1" opacity=".7"/>
  <circle cx="${cx + 2}" cy="${cy}" r="1.3" fill="${line}"/><path d="M${cx + 4} ${cy - 1} l${rx * .5} ${-ry * .3}" stroke="${line}" stroke-width=".9" opacity=".6"/>
  <path d="M${cx - rx} ${cy} Q${cx} ${cy + ry * 1.5} ${cx + rx} ${cy}" stroke="${brShade(line, -.2)}" stroke-width="1.4" fill="none" opacity=".6"/>`;
/* 雕出來的臉：眉骨、鼻樑、法令紋（不隨表情換），眼睛和嘴交給 brFace */
const brtCarve = (cx, ey, s, dark, light) => `
  <ellipse cx="${cx - 12 * s}" cy="${ey + 1}" rx="${12.5 * s}" ry="${11 * s}" fill="${dark}" opacity=".32"/><ellipse cx="${cx + 12 * s}" cy="${ey + 1}" rx="${12.5 * s}" ry="${11 * s}" fill="${dark}" opacity=".32"/>
  <path d="M${cx - 22 * s} ${ey - 9 * s} Q${cx - 12 * s} ${ey - 17 * s} ${cx - 3 * s} ${ey - 10 * s} M${cx + 3 * s} ${ey - 10 * s} Q${cx + 12 * s} ${ey - 17 * s} ${cx + 22 * s} ${ey - 9 * s}" stroke="${dark}" stroke-width="${3.6 * s}" fill="none" stroke-linecap="round" opacity=".55"/>
  <path d="M${cx - 21 * s} ${ey - 11.5 * s} Q${cx - 12 * s} ${ey - 19 * s} ${cx - 4 * s} ${ey - 12.5 * s} M${cx + 4 * s} ${ey - 12.5 * s} Q${cx + 12 * s} ${ey - 19 * s} ${cx + 21 * s} ${ey - 11.5 * s}" stroke="${light}" stroke-width="${1.6 * s}" fill="none" stroke-linecap="round" opacity=".7"/>
  <path d="M${cx - .5} ${ey - 4 * s} L${cx - 1} ${ey + 16 * s}" stroke="${light}" stroke-width="${3.2 * s}" stroke-linecap="round" opacity=".85"/>
  <path d="M${cx + 2.6 * s} ${ey - 3 * s} L${cx + 3 * s} ${ey + 16 * s}" stroke="${dark}" stroke-width="${1.6 * s}" opacity=".45"/>
  <path d="M${cx - 5 * s} ${ey + 19 * s} Q${cx} ${ey + 23 * s} ${cx + 5 * s} ${ey + 19 * s}" stroke="${dark}" stroke-width="${2 * s}" fill="none" stroke-linecap="round" opacity=".85"/>
  <path d="M${cx - 13 * s} ${ey + 16 * s} Q${cx - 19 * s} ${ey + 26 * s} ${cx - 15 * s} ${ey + 35 * s} M${cx + 13 * s} ${ey + 16 * s} Q${cx + 19 * s} ${ey + 26 * s} ${cx + 15 * s} ${ey + 35 * s}" stroke="${dark}" stroke-width="${1.8 * s}" fill="none" stroke-linecap="round" opacity=".6"/>`;
/* 閉口咧嘴笑（嘴角往上捲＋下唇一點亮光） */
const brtGrin = (cx, my, w, dark, light) => `<path d="M${cx - w} ${my - 2} Q${cx} ${my + w * .9} ${cx + w} ${my - 2}" stroke="${dark}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M${cx - w - 2} ${my - 5} q-1 3 2 4.5 M${cx + w + 2} ${my - 5} q1 3 -2 4.5" stroke="${dark}" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M${cx - w * .7} ${my + w * .5} Q${cx} ${my + w * 1.05} ${cx + w * .7} ${my + w * .5}" stroke="${light}" stroke-width="1.6" fill="none" opacity=".8"/>`;

const BR_TUNG = [
/* A 忠實版：照原版比例，細長圓木、長腿、球棒垂地 */
{ id: "tung-a", name: "A 忠實版", zh: "照原版比例", what: "細長圓木、平頂年輪、長手長腳、球棒垂地，臉是雕出來的", sig: "揮棒", sigMs: 2000, sigExpr: "wow", shadow: 40, cls: "c-tung2",
  draw: () => {
    const dark = "#7a4218", light = "#efbd7d", limb = "#b06e32";
    return `<defs><linearGradient id="tgA" x1="0" x2="1"><stop offset="0" stop-color="#a5622a"/><stop offset=".3" stop-color="#e3a660"/><stop offset=".6" stop-color="#c88442"/><stop offset="1" stop-color="#874a1b"/></linearGradient>
      <linearGradient id="tgAl" x1="0" x2="1"><stop offset="0" stop-color="#8a4c1c"/><stop offset=".45" stop-color="#bf7c3c"/><stop offset="1" stop-color="#743c14"/></linearGradient></defs>
    <rect x="83" y="192" width="10" height="80" rx="5" fill="url(#tgAl)"/><rect x="107" y="192" width="10" height="80" rx="5" fill="url(#tgAl)"/>
    <ellipse cx="86" cy="273" rx="10" ry="4.4" fill="#6a3812"/><ellipse cx="114" cy="273" rx="10" ry="4.4" fill="#6a3812"/>
    <g class="br-arml br-up" style="${brO(75, 124)};--up:150deg"><path d="M75 124 Q63 158 65 190" stroke="${limb}" stroke-width="7" fill="none" stroke-linecap="round"/>${brtHand(65, 194, limb)}</g>
    <g class="br-body" style="${brO(100, 198)}">
      <path d="M72 54 L72 186 Q72 198 86 198 L114 198 Q128 198 128 186 L128 54Z" fill="url(#tgA)"/>
      <path d="M80 70 q3 40 -1 80 q-2 20 1 40 M121 66 q-3 50 1 90 M112 150 q2 20 -1 40 M92 160 q-2 16 1 30" stroke="${dark}" stroke-width="1.3" fill="none" opacity=".35"/>
      ${brtTop(100, 54, 28, 6.5, "#ecbd80", "#c4823f")}
      <g class="br-head" style="${brO(100, 150)}">${brtCarve(100, 97, 1, dark, light)}
        ${brFace({ lx: 87.5, rx: 112.5, y: 97, r: 11, p: 5.6, iris: "#6a3a1a", lid: "#c78442", look: .1, noBrow: true, mx: 100, my: 131, mw: 14, ring: "#5a2e12", mouth: "#4a2210", sweatX: 128,
          idleMouth: brtGrin(100, 129, 15, "#4a2210", light) })}</g>
    </g>
    <g class="br-armr br-wave" style="${brO(125, 124)};--wv:-120deg"><path d="M125 124 Q137 158 135 190" stroke="${limb}" stroke-width="7" fill="none" stroke-linecap="round"/>${brtBat(135, 192, -16, 84)}${brtHand(135, 194, limb)}</g>`;
  },
  fx: () => brtFx(64, 272)
},
/* B Q 版：同樣的臉和平頂，身體矮胖、眼睛更大，和其他角色比較搭 */
{ id: "tung-b", name: "B Q 版", zh: "原版特徵＋可愛比例", what: "一樣的平頂年輪、棕色大眼、咧嘴笑，身體矮胖、腿短，和其他角色比較搭", sig: "揮棒", sigMs: 2000, sigExpr: "wow", shadow: 44, cls: "c-tung2",
  draw: () => {
    const w = "#cf8c48", dark = "#7f4519", light = "#f2c286", limb = "#a9662c";
    return `<rect x="80" y="226" width="13" height="46" rx="6.5" fill="${limb}"/><rect x="107" y="226" width="13" height="46" rx="6.5" fill="${limb}"/>
    <ellipse cx="85" cy="273" rx="12" ry="5" fill="#6a3812"/><ellipse cx="115" cy="273" rx="12" ry="5" fill="#6a3812"/>
    <g class="br-arml br-up" style="${brO(65, 156)};--up:150deg"><path d="M65 156 Q52 186 55 212" stroke="${limb}" stroke-width="8.5" fill="none" stroke-linecap="round"/>${brtHand(55, 216, limb)}</g>
    <g class="br-body" style="${brO(100, 232)}">
      <path d="M62 76 L62 216 Q62 232 80 232 L120 232 Q138 232 138 216 L138 76Z" fill="${w}"/>
      <path d="M122 78 L138 76 L138 216 Q138 232 120 232 L112 232 Q128 226 128 210 L128 80Z" fill="${brShade(w, -.18)}"/>
      <rect x="69" y="92" width="8" height="122" rx="4" fill="${light}" opacity=".75"/>
      <path d="M86 186 q4 18 0 36 M118 176 q-4 18 0 34 M102 200 q3 12 0 24" stroke="${dark}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".45"/>
      <ellipse cx="86" cy="214" rx="4.6" ry="3" fill="${dark}" opacity=".5"/>
      ${brtTop(100, 76, 38, 8, "#f0c48a", "#c4823f")}
      <g class="br-head" style="${brO(100, 180)}">${brtCarve(100, 126, 1.3, dark, light)}
        ${brFace({ lx: 84, rx: 116, y: 126, r: 12.5, p: 6.8, iris: "#7a4520", lid: w, look: .1, noBrow: true, mx: 100, my: 170, mw: 18, ring: "#5a2e12", mouth: "#4a2210", sweatX: 140,
          idleMouth: brtGrin(100, 167, 20, "#4a2210", light) })}</g>
    </g>
    <g class="br-armr br-wave" style="${brO(135, 156)};--wv:-120deg"><path d="M135 156 Q148 186 145 212" stroke="${limb}" stroke-width="8.5" fill="none" stroke-linecap="round"/>${brtBat(145, 216, -18, 64)}${brtHand(145, 218, limb)}</g>`;
  },
  fx: () => brtFx(70, 272)
},
/* C 立體寫實：原版比例＋立體光影（亮面高光、深眼窩、有光澤的眼球），最像原版的 AI 3D 圖 */
{ id: "tung-c", name: "C 立體寫實", zh: "最像原版的 3D 圖", what: "原版比例＋立體光影：圓木的亮面高光、深眼窩、有光澤的眼球、更深的法令紋", sig: "揮棒", sigMs: 2000, sigExpr: "wow", shadow: 40, cls: "c-tung2",
  draw: () => {
    const dark = "#5e300f", light = "#f6c98e", limb = "#a8662d";
    return `<defs><linearGradient id="tgC" x1="0" x2="1"><stop offset="0" stop-color="#6e3812"/><stop offset=".16" stop-color="#b06c2c"/><stop offset=".29" stop-color="#f3c184"/><stop offset=".36" stop-color="#d9934c"/><stop offset=".72" stop-color="#a95f24"/><stop offset="1" stop-color="#5a2c0c"/></linearGradient>
      <linearGradient id="tgCl" x1="0" x2="1"><stop offset="0" stop-color="#6e3812"/><stop offset=".4" stop-color="#c7843f"/><stop offset="1" stop-color="#5a2c0c"/></linearGradient>
      <radialGradient id="tgCs" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fffdf8"/><stop offset=".7" stop-color="#f1e6d6"/><stop offset="1" stop-color="#cdb79c"/></radialGradient>
      <radialGradient id="tgCi" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#9a6234"/><stop offset=".6" stop-color="#5e3416"/><stop offset="1" stop-color="#2e1606"/></radialGradient>
      <radialGradient id="tgCo" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#3a1a06" stop-opacity=".55"/><stop offset="1" stop-color="#3a1a06" stop-opacity="0"/></radialGradient></defs>
    <rect x="83" y="192" width="10" height="80" rx="5" fill="url(#tgCl)"/><rect x="107" y="192" width="10" height="80" rx="5" fill="url(#tgCl)"/>
    <ellipse cx="86" cy="273" rx="10" ry="4.4" fill="#4e2608"/><ellipse cx="114" cy="273" rx="10" ry="4.4" fill="#4e2608"/>
    <g class="br-arml br-up" style="${brO(75, 124)};--up:150deg"><path d="M75 124 Q63 158 65 190" stroke="${limb}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M73 128 Q63 158 64 186" stroke="${brShade(limb, .3)}" stroke-width="1.6" fill="none" opacity=".7"/>${brtHand(65, 194, limb)}</g>
    <g class="br-body" style="${brO(100, 198)}">
      <path d="M72 54 L72 186 Q72 198 86 198 L114 198 Q128 198 128 186 L128 54Z" fill="url(#tgC)"/>
      <path d="M78 68 q3 40 -1 80 q-2 20 1 40 M122 66 q-3 50 1 90 M114 150 q2 20 -1 40 M90 158 q-2 16 1 30 M86 64 q2 14 0 22" stroke="${dark}" stroke-width="1.2" fill="none" opacity=".4"/>
      <path d="M88 168 q4 -4 8 0 q-4 5 -8 0z" fill="${dark}" opacity=".45"/>
      ${brtTop(100, 54, 28, 6.5, "#f2c78e", "#b5732f")}
      <path d="M72 58 Q100 70 128 58" stroke="#3a1a06" stroke-width="2" fill="none" opacity=".25"/>
      <g class="br-head" style="${brO(100, 150)}">
        <ellipse cx="88" cy="98" rx="15" ry="14" fill="url(#tgCo)"/><ellipse cx="112" cy="98" rx="15" ry="14" fill="url(#tgCo)"/>
        ${brtCarve(100, 97, 1, dark, light)}
        <ellipse cx="86" cy="128" rx="5" ry="3.4" fill="${light}" opacity=".45"/><ellipse cx="114" cy="128" rx="5" ry="3.4" fill="${light}" opacity=".35"/>
        ${brFace({ lx: 87.5, rx: 112.5, y: 97, r: 11, p: 5.8, sclera: "url(#tgCs)", iris: "url(#tgCi)", pupil: "#120802", lid: "#b8722f", look: .08, noBrow: true, mx: 100, my: 131, mw: 14, ring: "#3e1e08", mouth: "#3a1606", sweatX: 128,
          idleMouth: brtGrin(100, 129, 15.5, "#3a1606", light) + `<path d="M93 140 Q100 143 107 140" stroke="${dark}" stroke-width="1.4" fill="none" opacity=".5"/>` })}
        <path d="M79 104 Q88 109 97 104 M103 104 Q112 109 121 104" stroke="${dark}" stroke-width="1.3" fill="none" opacity=".55"/>
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(125, 124)};--wv:-120deg"><path d="M125 124 Q137 158 135 190" stroke="${limb}" stroke-width="7" fill="none" stroke-linecap="round"/>${brtBat(135, 192, -16, 84, "#d9a462")}${brtHand(135, 194, limb)}</g>`;
  },
  fx: () => brtFx(64, 272)
}];

/* 專屬動作特效：揮棒的弧線、「TUNG!」、球棒敲地的塵土 */
function brtFx(dx, dy) {
  return `<path class="br-whoosh" style="${brO(125, 124)}" d="M190 52 A92 92 0 0 1 56 236" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="4 10"/>
    ${brPuff(dx, dy, 9, "br-dust", 0)}${brPuff(dx + 18, dy + 2, 7, "br-dust", .06)}${brPuff(dx - 14, dy, 6, "br-dust", .1)}
    ${brTxt(44, 66, 24, "TUNG!", -12)}${brTxt(160, 60, 22, "TUNG!", 10, "br-pop br-pop2")}`;
}

BR_CHARS.push(...BR_TUNG);
