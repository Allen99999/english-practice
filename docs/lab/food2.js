/* 台灣小吃第三批（原型）：地瓜球（單顆／多顆）、烤玉米、滷肉飯，各 2 版。
   用 brainrot.js 的畫法工具＋twfood.js 的 twArm／twLegs／twSteam。lab 的 js 共用全域：名稱都用 f2／F2 開頭。 */

const F2_SK = "#f6cda4";
/* 邊緣變暗的圓柱陰影（疊在有很多小顆粒的東西上面，讓整體看起來是立體的） */
const f2Shade = (k = .38) => brDef("f2sh" + k, id => `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity="${k}"/><stop offset=".28" stop-color="#000" stop-opacity="0"/><stop offset=".36" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${k + .08}"/></linearGradient>`);
/* 地瓜球：金黃、表面有一點點炸過的紋路和糖粉 */
function f2Ball(x, y, r, d = 0, face = 0) {
  const g = "#f4a83a";
  const dots = [[-.4, -.2], [.3, -.45], [.45, .25], [-.15, .4], [-.55, .2], [.1, -.05]].map(([a, b]) => `<circle cx="${(x + a * r).toFixed(1)}" cy="${(y + b * r).toFixed(1)}" r="${(r * .06).toFixed(1)}" fill="#fff6e0" opacity=".85"/>`).join("");
  const mini = face ? `<circle cx="${(x - r * .3).toFixed(1)}" cy="${(y - r * .05).toFixed(1)}" r="${(r * .13).toFixed(1)}" fill="#3a1e0c"/><circle cx="${(x + r * .3).toFixed(1)}" cy="${(y - r * .05).toFixed(1)}" r="${(r * .13).toFixed(1)}" fill="#3a1e0c"/>
    <circle cx="${(x - r * .26).toFixed(1)}" cy="${(y - r * .1).toFixed(1)}" r="${(r * .05).toFixed(1)}" fill="#fff"/><circle cx="${(x + r * .34).toFixed(1)}" cy="${(y - r * .1).toFixed(1)}" r="${(r * .05).toFixed(1)}" fill="#fff"/>
    <path d="M${(x - r * .16).toFixed(1)} ${(y + r * .2).toFixed(1)} q${(r * .16).toFixed(1)} ${(r * .16).toFixed(1)} ${(r * .32).toFixed(1)} 0" stroke="#7a2a10" stroke-width="${(r * .07).toFixed(1)}" fill="none" stroke-linecap="round"/>
    <ellipse cx="${(x - r * .5).toFixed(1)}" cy="${(y + r * .18).toFixed(1)}" rx="${(r * .14).toFixed(1)}" ry="${(r * .08).toFixed(1)}" fill="#ff7a6a" opacity=".5"/><ellipse cx="${(x + r * .5).toFixed(1)}" cy="${(y + r * .18).toFixed(1)}" rx="${(r * .14).toFixed(1)}" ry="${(r * .08).toFixed(1)}" fill="#ff7a6a" opacity=".5"/>` : "";
  return `<g class="f2-ball" style="${brO(x, y + r)};--d:${d}s"><circle cx="${x}" cy="${y}" r="${r}" fill="${brBall(g, .9)}"/>
    <path d="M${(x - r * .5).toFixed(1)} ${(y - r * .62).toFixed(1)} q${(r * .3).toFixed(1)} ${(-r * .14).toFixed(1)} ${(r * .55).toFixed(1)} ${(r * .02).toFixed(1)}" stroke="#fff" stroke-width="${(r * .1).toFixed(1)}" fill="none" stroke-linecap="round" opacity=".55"/>${dots}${mini}</g>`;
}
/* 玉米粒：一排一排，越靠邊越窄（圓柱） */
function f2Kernels(top, bot, w, c, seed, burnt, face) {
  let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let out = "";
  for (let y = top + 10; y < bot - 4; y += 10.5) {
    const half = w * Math.min(1, Math.sqrt(Math.max(0, (y - top) / 26)));
    for (let k = -3; k <= 3; k++) {
      const t = k / 3.5, x = 100 + Math.sin(t * 1.35) * half, kw = 9.4 * Math.cos(t * 1.25);
      if (kw < 2.5 || (face && Math.abs(x - 100) < 24 && y > face - 18 && y < face + 30)) continue;   // 臉的位置留空
      const col = burnt && rnd() < burnt ? brShade(c, -.5) : c;
      out += `<rect x="${(x - kw / 2).toFixed(1)}" y="${(y - 4.6).toFixed(1)}" width="${kw.toFixed(1)}" height="9.2" rx="${(kw * .42).toFixed(1)}" fill="${brBall(col, .8)}"/>`;
    }
  }
  return out;
}
/* 青花碗：白瓷＋藍色花紋 */
function f2Bowl(top, bot, w, blue) {
  return `<path d="M${100 - w} ${top} Q${100 - w + 6} ${bot} 100 ${bot} Q${100 + w - 6} ${bot} ${100 + w} ${top}Z" fill="${brCyl("#f7f7fb", .55)}"/>
    <path d="M${100 - w + 4} ${top + 8} Q100 ${top + 18} ${100 + w - 4} ${top + 8}" stroke="${blue}" stroke-width="3.4" fill="none"/>
    ${[-.55, -.18, .18, .55].map(k => `<g transform="translate(${100 + k * w * .9} ${top + 30})"><circle r="6" fill="none" stroke="${blue}" stroke-width="2.2"/><circle r="2" fill="${blue}"/><path d="M-9 -3 q-4 -4 -1 -8 M9 -3 q4 -4 1 -8" stroke="${blue}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`).join("")}
    <path d="M${100 - w * .62} ${bot - 10} Q100 ${bot - 2} ${100 + w * .62} ${bot - 10}" stroke="${blue}" stroke-width="2.6" fill="none"/>
    <rect x="${100 - w * .38}" y="${bot - 3}" width="${w * .76}" height="9" rx="4" fill="${brCyl("#eceef4", .5)}"/>`;
}
/* 滷肉：一塊塊深褐色、亮亮的醬汁 */
function f2Pork(cx, cy, rx, ry, seed) {
  let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let out = "";
  for (let k = 0; k < 26; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()), x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r * .8, w = 5 + rnd() * 5;
    out += `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - w * .35).toFixed(1)}" width="${w.toFixed(1)}" height="${(w * .7).toFixed(1)}" rx="2" fill="${brBall(rnd() < .35 ? "#f2d6a8" : "#7a3a14", .9)}" transform="rotate(${(rnd() * 60 - 30).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }
  return out + `<path d="M${cx - rx * .5} ${cy - ry * .3} q${rx * .3} ${-ry * .25} ${rx * .6} 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".5"/>`;
}
/* 滷蛋（切半）：褐色蛋白＋黃色蛋黃 */
const f2Egg = (x, y, r, rot = 0) => `<g class="f2-egg" style="${brO(x, y)}"><g transform="rotate(${rot} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .78}" fill="${brBall("#b8743a", .8)}"/><ellipse cx="${x}" cy="${y}" rx="${r * .78}" ry="${r * .6}" fill="#fff1dc"/><circle cx="${x}" cy="${y + 1}" r="${r * .4}" fill="${brBall("#ffb72a", .8)}"/></g></g>`;
/* 白飯：一粒一粒的小米粒 */
function f2Rice(cx, cy, rx, ry, n, seed) {
  let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let out = "";
  for (let k = 0; k < n; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()), x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
    out += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.6" ry="1.4" fill="#ffffff" stroke="#e4ded2" stroke-width=".6" transform="rotate(${(rnd() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }
  return out;
}
const f2Pop = (x, y) => [[-40, -30, 0], [-18, -46, .07], [10, -50, .14], [34, -34, .21], [-30, -6, .28], [40, -8, .35]].map(([tx, ty, d]) =>
  `<g class="f2-pop" style="--tx:${tx}px;--ty:${ty}px;--d:${d}s"><circle cx="${x}" cy="${y}" r="6" fill="#fffbea"/><circle cx="${x - 4}" cy="${y - 2}" r="4.4" fill="#fffbea"/><circle cx="${x + 4}" cy="${y - 3}" r="4" fill="#fff6d0"/></g>`).join("");

const F2_CHARS = [
/* ---------- 地瓜球 1：單顆大地瓜球，頭上插一根竹籤 ---------- */
{ id: "dg-1", name: "地瓜球 1・單顆大顆", zh: "Sweet Potato Ball", what: "一顆金黃大地瓜球就是整個身體，頭上插一根竹籤、撒了一點糖粉", sig: "壓扁再膨脹", sigMs: 2000, sigExpr: "star", shadow: 50,
  draw: () => `${twLegs([88, 112], 232, F2_SK, "#a06cff")}
    <g class="br-arml br-up" style="${brO(46, 168)};--up:140deg">${twArm(46, 168, 26, 194, F2_SK)}</g>
    <g class="br-body f2-puff" style="${brO(100, 240)}">
      <g transform="rotate(16 116 70)"><rect x="113" y="40" width="5" height="56" rx="2.5" fill="${brCyl("#e8cf98", .5)}"/></g>
      <g class="br-head" style="${brO(100, 236)}">${f2Ball(100, 160, 72)}
        ${brFace({ lx: 78, rx: 122, y: 150, r: 15, p: 8.4, iris: "#5a2e10", cheek: true, noBrow: true, mx: 100, my: 182, mw: 10, ring: "#5a2e10", mouth: "#7a2410", sweatX: 160 })}</g>
    </g>
    <g class="br-armr br-wave" style="${brO(154, 168)};--wv:-130deg">${twArm(154, 168, 174, 194, F2_SK)}</g>`,
  fx: () => brTxt(100, 62, 24, "PUFF!", -6) + brPuff(42, 110, 10, "br-puff", .5) + brPuff(160, 104, 12, "br-puff", .6)
},
/* ---------- 地瓜球 2：一袋很多顆，每一顆都有小臉 ---------- */
{ id: "dg-2", name: "地瓜球 2・一袋多顆", zh: "Sweet Potato Balls", what: "紙袋裡裝了一堆小地瓜球，每一顆都有自己的小臉，袋子正面是大眼睛", sig: "一顆顆彈出來", sigMs: 2000, sigExpr: "happy", shadow: 50,
  draw: () => `${twLegs([88, 112], 238, F2_SK, "#ff6a8a")}
    <g class="br-arml br-up" style="${brO(50, 182)};--up:140deg">${twArm(50, 182, 30, 208, F2_SK)}</g>
    <g class="br-body" style="${brO(100, 244)}">
      ${f2Ball(70, 126, 19, .3, 1)}${f2Ball(104, 116, 21, .1, 1)}${f2Ball(134, 128, 18, .45, 1)}
      ${f2Ball(56, 146, 17, .55, 1)}${f2Ball(88, 142, 19, 0, 1)}${f2Ball(120, 142, 19, .2, 1)}${f2Ball(148, 148, 16, .38, 1)}
      <g class="br-head" style="${brO(100, 240)}">
        <path d="M46 150 L56 240 Q57 245 62 245 L138 245 Q143 245 144 240 L154 150Z" fill="${brCyl("#fff3dc", .55)}"/>
        <path d="M50 160 H150" stroke="#f08a3a" stroke-width="5"/><path d="M53 232 H147" stroke="#f08a3a" stroke-width="5"/>
        <path d="${[...Array(11).keys()].reduce((d, i) => d + ` l5 -5 l5 5`, "M46 150")} L156 154 L46 154Z" fill="#fff3dc"/>
        ${brFace({ lx: 80, rx: 120, y: 190, r: 13, p: 7.2, iris: "#5a2e10", cheek: true, noBrow: true, mx: 100, my: 212, mw: 9, ring: "#5a2e10", mouth: "#7a2410", sweatX: 150 })}
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(150, 182)};--wv:-130deg">${twArm(150, 182, 170, 208, F2_SK)}</g>`,
  fx: () => brTxt(100, 58, 22, "BOING!", -4)
},
/* ---------- 烤玉米 1：金黃烤玉米，下面是剝開的玉米葉，會爆出爆米花 ---------- */
{ id: "cn-1", name: "烤玉米 1・金黃爆爆", zh: "Grilled Corn", what: "直立的金黃玉米，下面是剝開的綠色玉米葉，有一點烤焦的痕跡", sig: "爆出爆米花", sigMs: 1900, sigExpr: "wow", shadow: 44,
  draw: () => `${twLegs([90, 110], 236, F2_SK, "#2fb86a")}
    <g class="br-arml br-up" style="${brO(66, 168)};--up:140deg">${twArm(66, 168, 44, 194, F2_SK)}</g>
    <g class="br-body" style="${brO(100, 240)}">
      <g class="br-head" style="${brO(100, 236)}">
        <path d="M66 210 Q60 120 70 74 Q80 40 100 38 Q120 40 130 74 Q140 120 134 210Z" fill="${brCyl("#f2b62e", .7)}"/>
        ${f2Kernels(40, 210, 34, "#ffc93a", 3, .14, 122)}
        <path d="M66 210 Q60 120 70 74 Q80 40 100 38 Q120 40 130 74 Q140 120 134 210Z" fill="${f2Shade()}"/>
        ${brFace({ lx: 86, rx: 114, y: 122, r: 11, p: 6.2, iris: "#3a5a1a", cheek: true, noBrow: true, mx: 100, my: 142, mw: 8, ring: "#5a3a10", mouth: "#8a2a10", sweatX: 140 })}
      </g>
      <path d="M100 236 Q60 228 52 172 Q72 200 92 206Z" fill="${brCyl("#7ccf5a", .7)}"/><path d="M100 236 Q140 228 148 172 Q128 200 108 206Z" fill="${brCyl("#6cc04c", .7)}"/>
      <path d="M100 240 Q82 214 84 180 Q96 206 104 214Z" fill="${brCyl("#8fdc6a", .6)}"/><path d="M100 240 Q118 214 116 184 Q106 206 98 214Z" fill="${brCyl("#5fb440", .6)}"/>
    </g>
    <g class="br-armr br-wave" style="${brO(134, 168)};--wv:-130deg">${twArm(134, 168, 156, 194, F2_SK)}</g>`,
  fx: () => f2Pop(100, 70) + brTxt(100, 52, 22, "POP!", -6)
},
/* ---------- 烤玉米 2：夜市碳烤玉米，刷醬刷得亮亮的，手上拿刷子 ---------- */
{ id: "cn-2", name: "烤玉米 2・夜市碳烤", zh: "Night Market Grilled Corn", what: "刷滿醬汁的深色碳烤玉米、插在竹籤上，手拿醬料刷，頭上玉米鬚翹起來", sig: "刷醬冒火", sigMs: 2000, sigExpr: "happy", shadow: 44,
  draw: () => `${twLegs([90, 110], 230, F2_SK, "#ff5a3a")}
    <g class="br-arml br-up" style="${brO(66, 168)};--up:140deg">${twArm(66, 168, 44, 194, F2_SK)}</g>
    <g class="br-body" style="${brO(100, 236)}">
      <rect x="97" y="200" width="6" height="34" rx="3" fill="${brCyl("#e8cf98", .5)}"/>
      <g class="br-head" style="${brO(100, 210)}">
        <path d="M92 44 q-10 -14 -4 -24 M100 42 q0 -16 8 -24 M108 44 q12 -10 10 -22" stroke="#e8c070" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M68 204 Q62 120 72 76 Q82 44 100 42 Q118 44 128 76 Q138 120 132 204 Q100 214 68 204Z" fill="${brCyl("#c9781e", .7)}"/>
        ${f2Kernels(44, 204, 32, "#e39a2a", 7, .16, 124)}
        <path d="M68 204 Q62 120 72 76 Q82 44 100 42 Q118 44 128 76 Q138 120 132 204 Q100 214 68 204Z" fill="${f2Shade(.42)}"/>
        <path d="M76 90 Q78 70 92 60" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".45"/>
        ${[[80, 176], [116, 186], [94, 70], [120, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#d4201a"/>`).join("")}
        ${brFace({ lx: 86, rx: 114, y: 124, r: 11, p: 6.2, iris: "#5a2a10", cheek: true, noBrow: false, brow: "#5a2a08", bw: 3, mx: 100, my: 144, mw: 8, ring: "#5a2a08", mouth: "#7a1e0c", sweatX: 140 })}
      </g>
    </g>
    <g class="br-armr f2-brush" style="${brO(134, 168)}">${twArm(134, 168, 156, 146, F2_SK)}
      <g transform="rotate(-38 158 132)"><rect x="155" y="104" width="6" height="34" rx="3" fill="${brCyl("#a8763a", .6)}"/><path d="M152 104 h12 l-2 -14 h-8z" fill="${brCyl("#c0461a", .6)}"/></g></g>`,
  fx: () => `<g class="f2-flame" style="${brO(100, 220)}"><path d="M60 226 q-6 -20 6 -30 q0 12 8 14 q-2 -18 12 -26 q-4 16 6 24 q4 -10 12 -12 q-4 12 4 22 q6 -8 12 -6 q-6 8 0 18 q8 -6 10 -16 q10 12 0 22Z" fill="#ff7a1a" opacity=".9"/><path d="M76 228 q-2 -12 6 -18 q0 8 6 10 q0 -10 8 -14 q-2 10 4 14 q4 -6 8 -6 q-2 8 2 14Z" fill="#ffd23f"/></g>${brTxt(148, 74, 20, "SIZZLE!", 10)}`
},
/* ---------- 滷肉飯 1：青花碗是身體，碗上是滷肉＋半顆滷蛋 ---------- */
{ id: "lr-1", name: "滷肉飯 1・青花碗", zh: "Braised Pork Rice", what: "青花瓷碗就是身體，碗裡白飯堆上滿滿滷肉和半顆滷蛋，冒著熱氣", sig: "滷蛋跳起來", sigMs: 1900, sigExpr: "star", shadow: 52,
  draw: () => `${twLegs([88, 112], 236, F2_SK, "#3a7aff")}
    <g class="br-arml br-up" style="${brO(42, 166)};--up:140deg">${twArm(42, 166, 22, 192, F2_SK)}</g>
    <g class="br-body" style="${brO(100, 242)}">
      ${twSteam(76, 92, "tw-steam", 0)}${twSteam(124, 88, "tw-steam", .6)}
      <path d="M40 146 Q42 108 100 104 Q158 108 160 146Z" fill="${brBall("#fbfaf4", .4)}"/>
      ${f2Rice(100, 132, 56, 18, 46, 5)}
      <path d="M50 140 Q58 112 100 112 Q142 112 150 140 Q100 150 50 140Z" fill="${brBall("#6a3010", .6)}" opacity=".95"/>
      ${f2Pork(100, 128, 46, 18, 11)}
      ${f2Egg(124, 118, 13, -14)}
      <g class="br-head" style="${brO(100, 236)}">
        ${f2Bowl(142, 234, 64, "#2f5fc8")}
        ${brFace({ lx: 80, rx: 120, y: 196, r: 12, p: 6.8, iris: "#2a3a6a", cheek: true, noBrow: true, mx: 100, my: 216, mw: 8, ring: "#2a2a4a", mouth: "#7a2418", sweatX: 152 })}
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(158, 166)};--wv:-130deg">${twArm(158, 166, 178, 192, F2_SK)}</g>`,
  fx: () => twSteam(60, 100, "tw-puff", .5) + twSteam(140, 96, "tw-puff", .6) + brTxt(70, 72, 20, "YUM!", -10)
},
/* ---------- 滷肉飯 2：白飯堆是頭、滷肉是頭髮，坐在碗裡，手拿筷子 ---------- */
{ id: "lr-2", name: "滷肉飯 2・白飯臉＋滷肉頭髮", zh: "Braised Pork Rice", what: "臉是一大團白飯，滷肉像頭髮一樣蓋在上面，坐在青花碗裡，手拿一雙筷子", sig: "夾一口吃", sigMs: 2000, sigExpr: "happy", shadow: 52,
  draw: () => `${twLegs([88, 112], 236, F2_SK, "#ffb02e")}
    <g class="br-arml br-up" style="${brO(42, 178)};--up:140deg">${twArm(42, 178, 22, 204, F2_SK)}</g>
    <g class="br-body" style="${brO(100, 242)}">
      <g class="br-head" style="${brO(100, 180)}">
        <path d="M44 172 Q40 92 100 86 Q160 92 156 172Z" fill="${brBall("#ffffff", .45)}"/>
        ${f2Rice(100, 140, 50, 30, 70, 9)}
        <path d="M46 124 Q48 78 100 76 Q152 78 154 124 Q146 106 132 112 Q124 98 110 108 Q100 96 88 108 Q76 98 66 112 Q54 108 46 124Z" fill="${brBall("#6a3010", .7)}"/>
        ${f2Pork(100, 96, 44, 18, 21)}
        ${f2Egg(136, 90, 11, 18)}
        ${brFace({ lx: 80, rx: 120, y: 140, r: 12.5, p: 7, iris: "#3a2010", cheek: true, noBrow: true, mx: 100, my: 162, mw: 9, ring: "#3a2a1a", mouth: "#8a2418", sweatX: 152 })}
      </g>
      ${f2Bowl(166, 234, 62, "#2f5fc8")}
    </g>
    <g class="br-armr f2-chop" style="${brO(158, 178)}">${twArm(158, 178, 170, 156, F2_SK)}
      <g class="f2-sticks"><path d="M166 160 L132 110 M172 156 L140 104" stroke="#c98a3a" stroke-width="3.2" stroke-linecap="round"/><ellipse class="f2-bite" cx="136" cy="106" rx="7" ry="5" fill="#fff"/></g></g>`,
  fx: () => brTxt(60, 74, 20, "YUM!", -10) + brPuff(70, 172, 6, "br-puff", .9)
}];
