/* 台灣小吃系列（原型）：珍奶、雞排各 3 個版本，給 Allen 選
   用正式網站 brainrot.js 的畫法工具（brFace、brCyl、brBall、brSVG…）和 C 版立體光影，座標和紙娃娃相同（腳底 y≈276）。
   lab 的 js 共用全域：這支的名稱都用 sn／SN 開頭。 */

/* 凹凸不平的酥脆邊（雞排）：沿橢圓繞一圈，半徑隨機起伏；seed 固定，每次畫都一樣 */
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
const snShoot = (x, y) => [[-34, -46, 0], [-8, -62, .08], [22, -50, .16], [40, -26, .24], [-24, -22, .3], [10, -74, .38]].map(([tx, ty, d]) =>
  `<circle class="sn-pearl" style="--tx:${tx}px;--ty:${ty}px;--d:${d}s" cx="${x}" cy="${y}" r="5" fill="#3a2216"/>`).join("");

const SN_CHARS = [
/* ---------- 珍奶 A：經典透明杯、粉紅封膜、藍吸管 ---------- */
{ id: "tea-a", name: "珍奶 A・經典杯", zh: "Bubble Tea", what: "透明杯、奶茶色、杯底一堆珍珠、粉紅封膜、藍色粗吸管", sig: "噴珍珠", sigMs: 1800, sigExpr: "happy", shadow: 42,
  draw: () => {
    const sk = "#f6cda4";
    return `${snLegs([88, 112], 238, sk, "#ffcf3a")}
    <g class="br-arml br-up" style="${brO(60, 160)};--up:140deg">${snArm(60, 160, 40, 186, sk)}</g>
    <g class="br-body" style="${brO(100, 240)}">
      <g transform="rotate(14 112 92)"><rect x="106" y="22" width="13" height="74" rx="4" fill="${brCyl("#38c6f4")}"/><path d="M106 34 h13 M106 48 h13 M106 62 h13" stroke="#fff" stroke-width="3" opacity=".75"/></g>
      <path d="M54 92 L66 230 Q68 241 80 241 L120 241 Q132 241 134 230 L146 92Z" fill="#fff" opacity=".42"/>
      <path d="M58 104 L68 227 Q70 236 80 236 L120 236 Q130 236 132 227 L142 104Z" fill="${brCyl("#dca46a", .8)}"/>
      <path d="M58 104 Q100 112 142 104" stroke="${brShade("#dca46a", .3)}" stroke-width="3" fill="none"/>
      ${[[78, 226], [92, 229], [106, 229], [120, 226], [84, 214], [98, 216], [112, 215], [126, 212], [74, 212], [91, 203], [105, 204], [119, 200]].map(([x, y]) => snPearl(x, y)).join("")}
      <path d="M62 100 L72 226" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>
      <ellipse cx="100" cy="92" rx="46" ry="7.5" fill="${brVert("#ff7aa8")}"/>
      <g fill="#fff" opacity=".85"><circle cx="78" cy="91" r="1.6"/><circle cx="92" cy="94" r="1.6"/><circle cx="122" cy="93" r="1.6"/><circle cx="132" cy="90" r="1.6"/></g>
      <ellipse cx="100" cy="92" rx="46" ry="7.5" fill="none" stroke="#fff" stroke-width="2"/>
      <g class="br-head" style="${brO(100, 200)}">
        ${brFace({ lx: 84, rx: 116, y: 146, r: 12.5, p: 6.8, iris: "#6a3c1c", cheek: true, noBrow: true, mx: 100, my: 174, mw: 8, ring: "#5a3216", mouth: "#7a2a2a", sweatX: 140 })}
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(140, 160)};--wv:-130deg">${snArm(140, 160, 160, 186, sk)}</g>`;
  },
  fx: () => snShoot(129, 26) + brTxt(56, 64, 20, "POP!", -12)
},
/* ---------- 珍奶 B：草莓珍奶 Q 版，圓胖粉紅、愛心封膜 ---------- */
{ id: "tea-b", name: "珍奶 B・草莓 Q 版", zh: "Strawberry Bubble Tea", what: "圓胖杯身、草莓粉紅、愛心封膜、黃色吸管、閃亮大眼睛", sig: "愛心跳跳", sigMs: 1800, sigExpr: "star", shadow: 46,
  draw: () => {
    const sk = "#ffd2b8";
    return `${snLegs([88, 112], 238, sk, "#7c6cff")}
    <g class="br-arml br-up" style="${brO(56, 168)};--up:140deg">${snArm(56, 168, 36, 190, sk, 8)}</g>
    <g class="br-body" style="${brO(100, 240)}">
      <g transform="rotate(-12 96 96)"><rect x="90" y="30" width="14" height="70" rx="5" fill="${brCyl("#ffd23f")}"/><path d="M94 44 q3 -3 6 0 q-3 4 -6 0z M94 64 q3 -3 6 0 q-3 4 -6 0z" fill="#ff5a8a"/></g>
      <path d="M48 112 Q48 94 68 94 L132 94 Q152 94 152 112 L144 222 Q142 242 120 242 L80 242 Q58 242 56 222Z" fill="#fff" opacity=".45"/>
      <path d="M53 114 Q53 102 68 102 L132 102 Q147 102 147 114 L140 220 Q138 237 120 237 L80 237 Q62 237 60 220Z" fill="${brCyl("#ff9dbb", .8)}"/>
      ${[[76, 226], [90, 229], [104, 229], [118, 228], [130, 223], [82, 214], [96, 216], [110, 216], [124, 212], [70, 213]].map(([x, y]) => snPearl(x, y, 5.6)).join("")}
      <path d="M58 112 Q57 170 66 222" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/>
      <ellipse cx="100" cy="98" rx="51" ry="8" fill="${brVert("#fff0f5", .5)}"/>
      <path d="M100 103 q-7 -6 -7 -9 q0 -4 4 -4 q3 0 3 3 q0 -3 3 -3 q4 0 4 4 q0 3 -7 9z" fill="#ff4f86"/>
      <path d="M74 96 q-4 -3 -4 -5 q0 -2 2 -2 q2 0 2 2 q0 -2 2 -2 q2 0 2 2 q0 2 -4 5z M128 96 q-4 -3 -4 -5 q0 -2 2 -2 q2 0 2 2 q0 -2 2 -2 q2 0 2 2 q0 2 -4 5z" fill="#ff7aa8"/>
      <g class="br-head" style="${brO(100, 200)}">
        ${brFace({ lx: 82, rx: 118, y: 150, r: 13.5, p: 7.4, iris: "#7a3a8a", cheek: true, noBrow: true, mx: 100, my: 178, mw: 9, ring: "#6a2a4a", mouth: "#a8264a", sweatX: 146 })}
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(144, 168)};--wv:-130deg">${snArm(144, 168, 164, 190, sk, 8)}</g>`;
  },
  fx: () => [[40, 100, 0], [160, 90, .12], [30, 170, .24], [170, 160, .36], [100, 40, .48]].map(([x, y, d]) =>
    `<path class="sn-heart" style="${brO(x, y)};--d:${d}s" d="M${x} ${y + 9} q-12 -9 -12 -15 q0 -7 7 -7 q5 0 5 5 q0 -5 5 -5 q7 0 7 7 q0 6 -12 15z" fill="#ff4f86" stroke="#fff" stroke-width="2"/>`).join("")
},
/* ---------- 珍奶 C：黑糖虎紋＋奶蓋，戴太陽眼鏡 ---------- */
{ id: "tea-c", name: "珍奶 C・黑糖虎紋", zh: "Brown Sugar Boba", what: "白奶茶杯壁有黑糖虎紋、頂上一大團奶蓋、綠吸管、頭上掛彩色太陽眼鏡", sig: "搖一搖", sigMs: 1700, sigExpr: "wow", shadow: 42,
  draw: () => {
    const sk = "#f2c49a";
    return `${snLegs([88, 112], 238, sk, "#ff6b3d")}
    <g class="br-arml br-up" style="${brO(60, 160)};--up:140deg">${snArm(60, 160, 40, 186, sk)}</g>
    <g class="br-body" style="${brO(100, 240)}">
      <g transform="rotate(-16 86 80)"><rect x="80" y="18" width="13" height="70" rx="4" fill="${brCyl("#3fd28a")}"/></g>
      <path d="M54 96 L66 230 Q68 241 80 241 L120 241 Q132 241 134 230 L146 96Z" fill="#fff" opacity=".42"/>
      <path d="M58 104 L68 227 Q70 236 80 236 L120 236 Q130 236 132 227 L142 104Z" fill="${brCyl("#f3e3cc", .6)}"/>
      <g fill="#8a4a1c" opacity=".88">
        <path d="M60 116 Q72 124 64 138 Q76 132 70 152 Q80 140 76 166 Q66 150 62 130Z"/><path d="M140 118 Q126 128 136 140 Q124 138 130 156 Q120 146 124 172 Q134 154 138 132Z"/>
        <path d="M66 176 Q80 184 72 200 Q84 192 80 214 Q70 204 68 188Z"/><path d="M134 182 Q120 190 128 204 Q116 200 122 218 Q132 206 133 192Z"/></g>
      ${[[78, 226], [92, 229], [106, 229], [120, 226], [84, 214], [98, 216], [112, 215], [126, 212], [72, 212]].map(([x, y]) => snPearl(x, y)).join("")}
      <path d="M62 100 L72 226" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>
      <path d="M50 100 Q44 84 60 80 Q62 64 80 68 Q88 54 104 62 Q120 52 130 68 Q150 66 148 84 Q158 92 150 102 Q100 112 50 100Z" fill="${brBall("#fff6e6", .5)}"/>
      <path d="M70 84 q10 -8 20 -2 M110 76 q10 -6 18 2" stroke="#e8d4b4" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <g transform="rotate(-6 100 72)"><circle cx="86" cy="72" r="9" fill="#ff4f86" stroke="#1d1d22" stroke-width="2.4"/><circle cx="114" cy="72" r="9" fill="#3fc3ff" stroke="#1d1d22" stroke-width="2.4"/><path d="M95 72 h10" stroke="#1d1d22" stroke-width="2.4"/><path d="M82 68 l5 -2" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>
      <g class="br-head" style="${brO(100, 200)}">
        ${brFace({ lx: 84, rx: 116, y: 148, r: 12.5, p: 6.8, iris: "#4a2a12", noBrow: false, brow: "#5a3216", bw: 3, cheek: true, mx: 100, my: 176, mw: 9, ring: "#4a2a12", mouth: "#6a2420", sweatX: 140,
          idleMouth: `<path d="M90 176 Q100 183 112 174" stroke="#6a2420" stroke-width="2.8" fill="none" stroke-linecap="round"/>` })}
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(140, 160)};--wv:-130deg">${snArm(140, 160, 160, 186, sk)}</g>`;
  },
  fx: () => `<path class="br-speed" d="M24 120 q-8 10 0 20 M18 170 q-8 10 0 20 M176 120 q8 10 0 20 M182 170 q8 10 0 20" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>${brTxt(100, 44, 22, "SHAKE!", -4)}`
},
/* ---------- 雞排 A：經典大雞排，插在紙袋裡，比臉還大 ---------- */
{ id: "chk-a", name: "雞排 A・經典大雞排", zh: "Fried Chicken Cutlet", what: "金黃酥脆、凹凸邊、插在紅白紙袋裡，比臉還大", sig: "變超大", sigMs: 1800, sigExpr: "wow", shadow: 44,
  draw: () => {
    const sk = "#f6cda4", g = "#eba43a";
    return `${snLegs([90, 110], 232, sk, "#2f8cff")}
    <g class="br-arml br-up" style="${brO(52, 150)};--up:140deg">${snArm(52, 150, 32, 176, sk)}</g>
    <g class="br-body sn-grow" style="${brO(100, 236)}">
      <path d="${snBumpy(100, 130, 56, 70, 26, .14, 7)}" fill="${brShade(g, -.3)}"/>
      <path d="${snBumpy(100, 128, 53, 67, 26, .12, 7)}" fill="${brBall(g, .9)}"/>
      ${snCrumbs(100, 126, 44, 56, 46, brShade(g, .35), brShade(g, -.22), 11)}
      <path d="M66 186 L134 186 L130 236 Q129 240 124 240 L76 240 Q71 240 70 236Z" fill="${brCyl("#fbf5ea", .5)}"/>
      <path d="M68 196 H132 M69 210 H131 M70 224 H130" stroke="#ff4a4a" stroke-width="4.4"/>
      <path d="M66 186 L134 186" stroke="#e8dcc8" stroke-width="2.4"/>
      <g class="br-head" style="${brO(100, 186)}">
        ${brFace({ lx: 82, rx: 118, y: 120, r: 13.5, p: 7.4, iris: "#6a3c1c", cheek: true, noBrow: false, brow: "#7a3a10", bw: 3.4, mx: 100, my: 152, mw: 10, ring: "#5a3010", mouth: "#7a2418", sweatX: 146 })}
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(148, 150)};--wv:-130deg">${snArm(148, 150, 168, 176, sk)}</g>`;
  },
  fx: () => `${brTxt(40, 70, 26, "XL!", -14)}<path class="br-speed" d="M20 110 l12 6 M14 150 h14 M20 190 l12 -6 M180 110 l-12 6 M186 150 h-14 M180 190 l-12 -6" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>`
},
/* ---------- 雞排 B：胡椒鹽大廚，戴廚師帽、拿胡椒罐 ---------- */
{ id: "chk-b", name: "雞排 B・胡椒鹽大廚", zh: "Chef Chicken Cutlet", what: "戴白色廚師帽、綠色九層塔碎、拿著胡椒鹽罐", sig: "撒胡椒鹽", sigMs: 2000, sigExpr: "happy", shadow: 44,
  draw: () => {
    const sk = "#f6cda4", g = "#f0ae45";
    return `${snLegs([88, 112], 226, sk, "#ff5a8a")}
    <g class="br-arml br-up" style="${brO(50, 156)};--up:140deg">${snArm(50, 156, 30, 182, sk)}</g>
    <g class="br-body" style="${brO(100, 230)}">
      <path d="${snBumpy(100, 156, 60, 72, 28, .14, 3)}" fill="${brShade(g, -.3)}"/>
      <path d="${snBumpy(100, 154, 57, 69, 28, .12, 3)}" fill="${brBall(g, .9)}"/>
      ${snCrumbs(100, 156, 46, 56, 40, brShade(g, .35), brShade(g, -.22), 5)}
      ${snCrumbs(100, 160, 44, 52, 16, "#3f9a3a", "#2e7a2a", 9)}
      <g class="br-head" style="${brO(100, 220)}">
        <path d="M70 92 Q60 60 82 60 Q86 42 100 46 Q114 42 118 60 Q140 60 130 92Z" fill="${brBall("#ffffff", .35)}"/>
        <rect x="70" y="88" width="60" height="14" rx="5" fill="${brCyl("#f4f4f8", .4)}"/>
        ${brFace({ lx: 82, rx: 118, y: 134, r: 13.5, p: 7.4, iris: "#3a6a2a", cheek: true, noBrow: false, brow: "#7a3a10", bw: 3.2, mx: 100, my: 170, mw: 10, ring: "#5a3010", mouth: "#7a2418", sweatX: 150,
          idleMouth: `<path d="M100 163 Q92 158 85 163 Q90 168 100 165 Q110 168 115 163 Q108 158 100 163Z" fill="#6a3a14"/><path d="M90 171 Q100 180 110 171" stroke="#7a2418" stroke-width="2.6" fill="none" stroke-linecap="round"/>` })}
      </g>
    </g>
    <g class="br-armr sn-shake" style="${brO(150, 156)}">${snArm(150, 156, 166, 136, sk)}
      <g transform="rotate(-20 168 122)"><rect x="160" y="104" width="18" height="28" rx="5" fill="${brCyl("#e8eef4", .5)}"/><path d="M160 112 Q169 98 178 112Z" fill="${brCyl("#b9c4d0")}"/><circle cx="166" cy="106" r="1.2" fill="#555"/><circle cx="170" cy="104" r="1.2" fill="#555"/><circle cx="173" cy="107" r="1.2" fill="#555"/><rect x="163" y="116" width="12" height="9" rx="2" fill="#ff5a5a"/></g></g>`;
  },
  fx: () => [...Array(14).keys()].map(i => `<circle class="sn-salt" style="--d:${(i % 7) * .09}s" cx="${150 + (i * 7) % 30}" cy="${94 + (i * 5) % 12}" r="${i % 3 ? 1.6 : 2.2}" fill="${i % 4 ? "#fff" : "#4a4a4a"}"/>`).join("") + brTxt(150, 62, 18, "SHAKE!", 10)
},
/* ---------- 雞排 C：辣味，紅橘色、火焰眉、旁邊一根小辣椒 ---------- */
{ id: "chk-c", name: "雞排 C・超辣", zh: "Spicy Chicken Cutlet", what: "紅橘色辣粉、火焰眉毛、手上拿一根小辣椒", sig: "噴火", sigMs: 1900, sigExpr: "wow", shadow: 44,
  draw: () => {
    const sk = "#f6cda4", g = "#f07a2e";
    return `${snLegs([88, 112], 228, sk, "#1d1d22")}
    <g class="br-arml br-up" style="${brO(50, 156)};--up:140deg">${snArm(50, 156, 30, 182, sk)}</g>
    <g class="br-body" style="${brO(100, 232)}">
      <path d="${snBumpy(100, 150, 60, 76, 30, .16, 13)}" fill="${brShade(g, -.35)}"/>
      <path d="${snBumpy(100, 148, 57, 73, 30, .13, 13)}" fill="${brBall(g, .9)}"/>
      ${snCrumbs(100, 150, 46, 60, 40, brShade(g, .35), brShade(g, -.25), 17)}
      ${snCrumbs(100, 150, 44, 58, 22, "#d4201a", "#ffd23f", 23)}
      <g class="br-head" style="${brO(100, 220)}">
        <path d="M70 112 q-2 -14 8 -20 q-2 8 4 10 q0 -12 10 -16 q-4 10 2 16 q4 6 -2 12z" fill="#ff3a1a"/><path d="M130 112 q2 -14 -8 -20 q2 8 -4 10 q0 -12 -10 -16 q4 10 -2 16 q-4 6 2 12z" fill="#ff3a1a"/>
        <path d="M74 110 q0 -8 6 -11 q0 6 4 7 q1 -6 6 -9 q-2 6 2 10z M126 110 q0 -8 -6 -11 q0 6 -4 7 q-1 -6 -6 -9 q2 6 -2 10z" fill="#ffd23f"/>
        ${brFace({ lx: 82, rx: 118, y: 130, r: 13.5, p: 7.4, iris: "#8a2a10", cheek: true, noBrow: true, mx: 100, my: 164, mw: 11, ring: "#5a1a08", mouth: "#6a1408", sweatX: 150 })}
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(150, 156)};--wv:-130deg">${snArm(150, 156, 168, 178, sk)}
      <path d="M166 180 Q178 196 172 222 Q168 232 164 222 Q168 204 160 188Z" fill="${brCyl("#e8231a")}"/><path d="M164 182 q-2 -8 6 -10" stroke="#2e8a2a" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`;
  },
  fx: () => `<g class="sn-fire" style="${brO(100, 168)}"><path d="M100 168 Q70 176 44 196 Q60 200 52 214 Q76 204 84 214 Q88 196 100 176Z" fill="#ff7a1a"/><path d="M100 170 Q80 182 66 198 Q78 198 76 206 Q88 198 92 204 Q94 188 100 176Z" fill="#ffd23f"/></g>${brTxt(48, 72, 22, "HOT!", -12)}`
}];
