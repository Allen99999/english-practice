/* ===== 角色系列：Italian Brainrot（2026-12-14 上線，C 版立體光影）=====
   - 15 隻 SVG 角色，座標系統和 avatar.js 的紙娃娃相同（viewBox 0 20 200 280，腳底約 y=276），所以能直接站上首頁站台、放進名片。
   - avatar.js 的 avatarSVG(cfg) 看到 cfg.br（角色 id）就改畫這裡的角色；動作一樣用 avPlay(el, act)，多一個 "sig"＝這隻的專屬動作。
   - 零件 class：br-fig 整隻、br-body 呼吸、br-head 垂頭、br-eyes 眨眼、br-up 答對時舉起（--up 角度）、br-wave 揮手（--wv 角度）、br-sfx 專屬動作特效。
     專屬動作的 CSS 在 css/brainrot.css，用 svg 上的 c-<id> 區分角色。
   - 效能：只用漸層（不用 filter／模糊），動作只動 transform／opacity。漸層 id 每次畫都不同（brDef），同一頁畫很多隻也不會互相影響。
   - 之後這些特殊角色會移到「商店」（目前選角畫面直接可選）。lab/brainrot.html 是展示頁。 ===== */

function brShade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = c => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
  return "#" + [n >> 16, (n >> 8) & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, "0")).join("");
}
const brO = (x, y) => `transform-origin:${x}px ${y}px`;

/* 漸層登記：畫一隻角色時收集用到的漸層，畫完放進 <defs>；同一隻裡相同的漸層只做一次 */
let BRD = null, brN = 0;
function brDef(key, mk) {
  if (!BRD) return null;
  if (!BRD.c[key]) { const id = BRD.u + "-" + BRD.n++; BRD.d.push(mk(id)); BRD.c[key] = `url(#${id})`; }
  return BRD.c[key];
}
const brStops = (b, list) => list.map(([o, k]) => `<stop offset="${o}" stop-color="${k ? brShade(b, k) : b}"/>`).join("");
/* 直立圓柱（木頭、杯子、仙人掌）：左暗 → 亮面高光 → 右暗 */
const brCyl = (b, k = 1) => brDef("c" + b + k, id => `<linearGradient id="${id}" x1="0" x2="1">${brStops(b, [[0, -.42 * k], [.17, -.06 * k], [.29, .34 * k], [.37, .1 * k], [.72, -.1 * k], [1, -.5 * k]])}</linearGradient>`) || b;
/* 橫躺圓柱（鯊魚、飛機機身）：上面一條亮光、下面暗 */
const brVert = (b, k = 1) => brDef("v" + b + k, id => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${brStops(b, [[0, -.2 * k], [.22, .34 * k], [.42, .06 * k], [.8, -.16 * k], [1, -.46 * k]])}</linearGradient>`) || b;
/* 球（頭、柳橙、土星）：左上亮、右下暗 */
const brBall = (b, k = 1) => brDef("b" + b + k, id => `<radialGradient id="${id}" cx=".36" cy=".3" r=".8">${brStops(b, [[0, .4 * k], [.45, 0], [1, -.44 * k]])}</radialGradient>`) || b;
/* 細長的腳、手（rect）：三段 */
const brLimb = b => brDef("l" + b, id => `<linearGradient id="${id}" x1="0" x2="1">${brStops(b, [[0, -.34], [.42, .18], [1, -.4]])}</linearGradient>`) || b;
/* 用線條畫的手腳：在左上方疊一條細的亮線，看起來是圓的 */
const brHi = (d, c, w) => `<path d="${d}" stroke="${brShade(c, .32)}" stroke-width="${(w * .28).toFixed(1)}" fill="none" stroke-linecap="round" opacity=".75" transform="translate(${(-w * .2).toFixed(1)} ${(-w * .06).toFixed(1)})"/>`;

/* 臉：五種表情都畫好，依 data-expr 只顯示一種 */
function brFace(o) {
  const lx = o.lx, rx = o.rx, y = o.y, r = o.r || 9, p = o.p || r * .45;
  const mx = o.mx ?? (lx + rx) / 2, my = o.my ?? y + r + 14, mw = o.mw ?? 10;
  const brow = o.brow || "#2a1a12", ring = o.ring || "#2a1a12", mouth = o.mouth || "#5a2420", by = y - r - (o.bg ?? 5);
  const pc = o.pupil || "#1b120c";
  /* iris：有虹膜顏色時畫虹膜＋小瞳孔；lid：上眼皮蓋住眼睛上緣（深眼窩） */
  const scl = o.sclera || brDef("scl", id => `<radialGradient id="${id}" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="#fffdf8"/><stop offset=".68" stop-color="#f1e8dc"/><stop offset="1" stop-color="#c9b8a4"/></radialGradient>`) || "#fff";
  const ao = brDef("ao", id => `<radialGradient id="${id}"><stop offset=".55" stop-color="#2a1404" stop-opacity=".34"/><stop offset="1" stop-color="#2a1404" stop-opacity="0"/></radialGradient>`);
  const iris = o.iris && o.iris[0] === "#" ? brDef("i" + o.iris, id => `<radialGradient id="${id}" cx=".4" cy=".35" r=".75">${brStops(o.iris, [[0, .3], [.6, 0], [1, -.5]])}</radialGradient>`) : o.iris;
  const eye = (x, py = 0, rr = r, pr = p) => { const cx = x + (o.look ?? .2) * rr;
    return `${ao ? `<circle cx="${x}" cy="${y + rr * .08}" r="${rr * 1.42}" fill="${ao}"/>` : ""}<circle cx="${x}" cy="${y}" r="${rr}" fill="${scl}" stroke="${ring}" stroke-width="1.5"/>
    ${iris ? `<circle cx="${cx}" cy="${y + py}" r="${pr}" fill="${iris}"/><circle cx="${cx}" cy="${y + py}" r="${pr * .48}" fill="${pc}"/>` : `<circle cx="${cx}" cy="${y + py}" r="${pr}" fill="${pc}"/>`}
    <circle cx="${cx + pr * .35}" cy="${y + py - pr * .4}" r="${pr * .3}" fill="#fff"/><circle cx="${cx - pr * .4}" cy="${y + py + pr * .45}" r="${pr * .14}" fill="#fff" opacity=".7"/>
    ${o.lid ? `<path d="M${x - rr - .5} ${y - rr * .5} Q${x} ${y - rr * 1.4} ${x + rr + .5} ${y - rr * .5} Q${x} ${y - rr * .86} ${x - rr - .5} ${y - rr * .5}Z" fill="${o.lid}"/>` : ""}`; };
  const brows = (l, rr) => o.noBrow ? "" : `<path d="${l} ${rr}" stroke="${brow}" stroke-width="${o.bw || 2.8}" fill="none" stroke-linecap="round"/>`;
  const star = x => `<path transform="translate(${x} ${y}) scale(${r / 8})" d="m0-8 2.3 5 5.5.6-4 3.8 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.8 5.5-.6z" fill="#f2b632" stroke="#9a6a08" stroke-width=".8"/>`;
  const open = `<path d="M${mx - mw} ${my} Q${mx} ${my + mw * 1.3} ${mx + mw} ${my} Z" fill="${mouth}"/><path d="M${mx - mw * .5} ${my + mw * .62} Q${mx} ${my + mw * .3} ${mx + mw * .5} ${my + mw * .62} Q${mx} ${my + mw * 1} ${mx - mw * .5} ${my + mw * .62}Z" fill="#ff7b8a"/>`;
  const M = o.noMouth ? () => "" : s => s;
  const cheek = o.cheek ? `<ellipse cx="${lx - r * .6}" cy="${y + r + 5}" rx="${r * .6}" ry="${r * .35}" fill="#ff8f8f" opacity=".45"/><ellipse cx="${rx + r * .6}" cy="${y + r + 5}" rx="${r * .6}" ry="${r * .35}" fill="#ff8f8f" opacity=".45"/>` : "";
  const sweatX = o.sweatX ?? rx + r + 6;
  return `<g class="br-face">${cheek}
    <g class="ex ex-idle">${brows(`M${lx - r * .8} ${by + 2} Q${lx} ${by - 2} ${lx + r * .8} ${by + 1}`, `M${rx - r * .8} ${by + 1} Q${rx} ${by - 2} ${rx + r * .8} ${by + 2}`)}
      <g class="br-eyes" style="${brO((lx + rx) / 2, y)}">${eye(lx)}${eye(rx)}</g>
      ${M(o.idleMouth || `<path d="M${mx - mw} ${my} Q${mx} ${my + mw * .7} ${mx + mw} ${my}" stroke="${mouth}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`)}</g>
    <g class="ex ex-happy"><path d="M${lx - r * .8} ${y + 2} Q${lx} ${y - r} ${lx + r * .8} ${y + 2} M${rx - r * .8} ${y + 2} Q${rx} ${y - r} ${rx + r * .8} ${y + 2}" stroke="${ring}" stroke-width="3" fill="none" stroke-linecap="round"/>${M(open)}</g>
    <g class="ex ex-sad">${brows(`M${lx - r * .8} ${by - 2} L${lx + r * .8} ${by + 3}`, `M${rx - r * .8} ${by + 3} L${rx + r * .8} ${by - 2}`)}${eye(lx, r * .35)}${eye(rx, r * .35)}
      ${M(`<path d="M${mx - mw * .8} ${my + 5} Q${mx} ${my - 3} ${mx + mw * .8} ${my + 5}" stroke="${mouth}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`)}
      <path class="br-sweat" style="${brO(sweatX, y - r)}" d="M${sweatX} ${y - r - 12} q6 10 3 14 q-5 3 -7 -2 q-1 -4 4 -12z" fill="#8fd0ff" stroke="#4a9ad6" stroke-width="1"/></g>
    <g class="ex ex-wow">${brows(`M${lx - r * .8} ${by - 3} Q${lx} ${by - 7} ${lx + r * .8} ${by - 4}`, `M${rx - r * .8} ${by - 4} Q${rx} ${by - 7} ${rx + r * .8} ${by - 3}`)}${eye(lx, 0, r * 1.12, p * .6)}${eye(rx, 0, r * 1.12, p * .6)}
      ${M(`<ellipse cx="${mx}" cy="${my + 3}" rx="${mw * .42}" ry="${mw * .6}" fill="${mouth}"/>`)}</g>
    <g class="ex ex-star">${star(lx)}${star(rx)}${M(open)}</g>
  </g>`;
}

/* 共用：腳底陰影、升級星星 */
function brSVG(c, opt = {}) {
  BRD = { u: "br" + (++brN), n: 0, d: [], c: {} };
  let fig, fx;
  try { fig = c.draw(); fx = c.fx ? c.fx() : ""; } finally { var defs = BRD.d.join(""); BRD = null; }
  const sp = (x, y, s, d) => `<path class="br-spark" style="--d:${d}s" transform="translate(${x} ${y}) scale(${s})" d="M0-10 2.4-2.4 10 0 2.4 2.4 0 10-2.4 2.4-10 0-2.4-2.4z" fill="#ffd66b"/>`;
  return `<svg class="av-svg br-svg c-${c.id}${opt.bust ? " bust" : ""}" data-sm="${c.sigMs || 2000}" data-se="${c.sigExpr || "happy"}" viewBox="${opt.bust ? c.bust || "40 30 120 120" : "0 20 200 280"}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${c.name}">
  <defs>${defs}</defs>
  <ellipse class="br-shadow" cx="100" cy="279" rx="${c.shadow || 46}" ry="7" fill="rgba(0,0,0,.2)"/>
  <g class="br-fig">${fig}</g>
  <g class="br-fx">${sp(36, 70, 1, 0)}${sp(166, 60, 1.3, .12)}${sp(26, 176, .8, .22)}${sp(176, 166, .9, .3)}${sp(100, 28, 1.1, .4)}</g>
  ${fx ? `<g class="br-sfx">${fx}</g>` : ""}
</svg>`;
}

const brTxt = (x, y, s, t, rot = 0, cls = "br-pop") => `<text class="${cls}" x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" style="${brO(x, y - s / 3)}" font-family="'Arial Black',Impact,-apple-system,sans-serif" font-weight="900" font-size="${s}" fill="#fff" stroke="#1d1d22" stroke-width="${s / 7}" paint-order="stroke" text-anchor="middle">${t}</text>`;
const brPuff = (x, y, r, cls = "br-puff", d = 0) => `<circle class="${cls}" style="${brO(x, y)};--d:${d}s" cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".9"/>`;

/* ---- Tung 用的零件 ---- */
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

/* 專屬動作特效：揮棒的弧線、「TUNG!」、球棒敲地的塵土 */
function brtFx(dx, dy) {
  return `<path class="br-whoosh" style="${brO(125, 124)}" d="M190 52 A92 92 0 0 1 56 236" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="4 10"/>
    ${brPuff(dx, dy, 9, "br-dust", 0)}${brPuff(dx + 18, dy + 2, 7, "br-dust", .06)}${brPuff(dx - 14, dy, 6, "br-dust", .1)}
    ${brTxt(44, 66, 24, "TUNG!", -12)}${brTxt(160, 60, 22, "TUNG!", 10, "br-pop br-pop2")}`;
}


/* ================= 角色 ================= */
const BR_CHARS = [
/* 1 ---------------------------------------------------------------- */
/* Tung：照原版比例（細長圓木、平頂年輪、凸出的棕色大眼、雕出來的眉骨鼻樑、咧嘴笑、球棒垂地），C 版立體光影（2026-12-14 Allen 選定） */
{ id: "tung", name: "Tung Tung Tung Sahur", zh: "咚咚咚薩胡爾", what: "拿球棒的木頭人", sig: "揮棒", sigMs: 2000, sigExpr: "wow", shadow: 40,
  draw: () => {
    const dark = "#5e300f", light = "#f6c98e", limb = "#a8662d";
    const wood = brDef("tw", id => `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#6e3812"/><stop offset=".16" stop-color="#b06c2c"/><stop offset=".29" stop-color="#f3c184"/><stop offset=".36" stop-color="#d9934c"/><stop offset=".72" stop-color="#a95f24"/><stop offset="1" stop-color="#5a2c0c"/></linearGradient>`);
    const leg = brDef("tl", id => `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#6e3812"/><stop offset=".4" stop-color="#c7843f"/><stop offset="1" stop-color="#5a2c0c"/></linearGradient>`);
    const iris = brDef("ti", id => `<radialGradient id="${id}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#9a6234"/><stop offset=".6" stop-color="#5e3416"/><stop offset="1" stop-color="#2e1606"/></radialGradient>`);
    return `<rect x="83" y="192" width="10" height="80" rx="5" fill="${leg}"/><rect x="107" y="192" width="10" height="80" rx="5" fill="${leg}"/>
    <ellipse cx="86" cy="273" rx="10" ry="4.4" fill="#4e2608"/><ellipse cx="114" cy="273" rx="10" ry="4.4" fill="#4e2608"/>
    <g class="br-arml br-up" style="${brO(75, 124)};--up:150deg"><path d="M75 124 Q63 158 65 190" stroke="${limb}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M73 128 Q63 158 64 186" stroke="${brShade(limb, .3)}" stroke-width="1.6" fill="none" opacity=".7"/>${brtHand(65, 194, limb)}</g>
    <g class="br-body" style="${brO(100, 198)}">
      <path d="M72 54 L72 186 Q72 198 86 198 L114 198 Q128 198 128 186 L128 54Z" fill="${wood}"/>
      <path d="M78 68 q3 40 -1 80 q-2 20 1 40 M122 66 q-3 50 1 90 M114 150 q2 20 -1 40 M90 158 q-2 16 1 30 M86 64 q2 14 0 22" stroke="${dark}" stroke-width="1.2" fill="none" opacity=".4"/>
      <path d="M88 168 q4 -4 8 0 q-4 5 -8 0z" fill="${dark}" opacity=".45"/>
      ${brtTop(100, 54, 28, 6.5, "#f2c78e", "#b5732f")}
      <path d="M72 58 Q100 70 128 58" stroke="#3a1a06" stroke-width="2" fill="none" opacity=".25"/>
      <g class="br-head" style="${brO(100, 150)}">
        ${brtCarve(100, 97, 1, dark, light)}
        <ellipse cx="86" cy="128" rx="5" ry="3.4" fill="${light}" opacity=".45"/><ellipse cx="114" cy="128" rx="5" ry="3.4" fill="${light}" opacity=".35"/>
        ${brFace({ lx: 87.5, rx: 112.5, y: 97, r: 11, p: 5.8, iris, pupil: "#120802", lid: "#b8722f", look: .08, noBrow: true, mx: 100, my: 131, mw: 14, ring: "#3e1e08", mouth: "#3a1606", sweatX: 128,
          idleMouth: brtGrin(100, 129, 15.5, "#3a1606", light) + `<path d="M93 140 Q100 143 107 140" stroke="${dark}" stroke-width="1.4" fill="none" opacity=".5"/>` })}
        <path d="M79 104 Q88 109 97 104 M103 104 Q112 109 121 104" stroke="${dark}" stroke-width="1.3" fill="none" opacity=".55"/>
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(125, 124)};--wv:-120deg"><path d="M125 124 Q137 158 135 190" stroke="${limb}" stroke-width="7" fill="none" stroke-linecap="round"/>${brtBat(135, 192, -16, 84, "#d9a462")}${brtHand(135, 194, limb)}</g>`;
  },
  fx: () => brtFx(64, 272)
},
/* 2 ---------------------------------------------------------------- */
{ id: "tral", name: "Tralalero Tralala", zh: "特拉拉雷羅", what: "穿球鞋的三腳鯊魚", sig: "球鞋衝刺", sigMs: 1800, sigExpr: "happy", shadow: 70, bust: "90 100 110 110",
  draw: () => {
    const s = "#7da0c2", sd = brShade(s, -.18);
    const leg = (x, k) => `<g class="br-leg br-leg${k}" style="${brO(x, 196)}"><rect x="${x - 6}" y="192" width="12" height="70" rx="6" fill="${brLimb(sd)}"/>
      <path d="M${x - 9} 276 L${x - 9} 266 Q${x - 8} 258 ${x + 2} 258 L${x + 8} 260 Q${x + 22} 264 ${x + 22} 272 L${x + 22} 276Z" fill="${brVert("#2f6fd6")}"/>
      <rect x="${x - 10}" y="273" width="33" height="5" rx="2.5" fill="#f3f5f8"/><path d="M${x - 3} 268 Q${x + 8} 270 ${x + 16} 263" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <circle cx="${x + 4}" cy="261" r="1.4" fill="#fff"/></g>`;
    return `${leg(66, 1)}${leg(98, 2)}${leg(130, 3)}
    <g class="br-body" style="${brO(100, 200)}">
      <g class="br-wave" style="${brO(44, 166)};--wv:22deg"><path d="M46 166 L14 128 Q12 124 18 126 L30 150 Q32 166 30 180 L16 204 Q12 206 14 200 Z" fill="${brVert(sd)}"/></g>
      <path d="M96 130 Q104 92 126 88 Q118 108 124 130Z" fill="${brCyl(sd)}"/>
      <path d="M38 166 Q60 128 120 126 Q170 126 188 160 Q192 174 180 184 Q150 204 100 202 Q58 200 38 166Z" fill="${brVert(s)}"/>
      <path d="M60 184 Q100 206 150 196 Q178 188 186 172 Q162 194 120 195 Q84 196 60 184Z" fill="${brVert("#eef3f7", .5)}"/>
      <path d="M64 150 Q100 134 150 138" stroke="${brShade(s, .3)}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>
      <path d="M130 154 q-4 10 0 20 M137 152 q-4 10 0 20 M144 152 q-4 10 0 20" stroke="${brShade(s, -.3)}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <g class="br-up" style="${brO(124, 188)};--up:-50deg"><path d="M122 186 Q120 206 104 214 Q128 214 138 192Z" fill="${sd}"/></g>
      <g class="br-head" style="${brO(160, 180)}">${brFace({ lx: 152, rx: 172, y: 152, r: 7.5, p: 3.2, mx: 170, my: 176, mw: 9, bg: 4, mouth: "#3a1c22", sweatX: 186,
        idleMouth: `<path d="M160 176 Q171 182 181 174" stroke="#3a1c22" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M164 178 l2 3.4 2 -2.6 2 3 2 -3 2 2.4 2 -3" stroke="#fff" stroke-width="1.4" fill="none"/>` })}</g>
    </g>`;
  },
  fx: () => `${brPuff(30, 268, 9, "br-puff", 0)}${brPuff(18, 260, 6, "br-puff", .15)}${brPuff(40, 254, 5, "br-puff", .3)}
    <path class="br-speed" d="M8 150 H34 M2 176 H28 M10 202 H32" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".85"/>`
},
/* 3 ---------------------------------------------------------------- */
{ id: "bomb", name: "Bombardiro Crocodilo", zh: "轟炸鱷魚", what: "鱷魚頭的老式轟炸機", sig: "空中翻圈", sigMs: 2400, sigExpr: "happy", shadow: 64, bust: "100 90 100 100",
  draw: () => {
    const p = "#7f8f69", pd = brShade(p, -.2), cr = "#5f9a3e";
    const prop = (x, y) => `<g class="br-prop" style="${brO(x, y)}"><ellipse cx="${x}" cy="${y}" rx="3" ry="17" fill="#3a3a3a"/><circle cx="${x}" cy="${y}" r="3.4" fill="#c9a24a"/></g>`;
    return `<g stroke="#4a4a4a" stroke-width="4" stroke-linecap="round"><path d="M76 182 L70 248 M128 182 L132 248"/></g>
    <circle cx="70" cy="262" r="14" fill="${brBall("#3a3a3e")}"/><circle cx="70" cy="262" r="5" fill="#9aa0a8"/><circle cx="132" cy="262" r="14" fill="${brBall("#3a3a3e")}"/><circle cx="132" cy="262" r="5" fill="#9aa0a8"/>
    <g class="br-body" style="${brO(100, 190)}">
      <path d="M86 146 L120 146 L132 104 L106 104Z" fill="${brShade(p, -.32)}"/>
      <g class="br-wave" style="${brO(40, 150)};--wv:-14deg"><path d="M32 154 L20 106 Q20 100 26 102 L48 110 L60 152Z" fill="${brVert(pd)}"/></g>
      <path d="M26 158 Q30 136 66 134 L132 134 Q152 136 154 160 Q152 184 130 186 L66 186 Q30 184 26 162Z" fill="${brVert(p)}"/>
      <path d="M40 142 Q80 136 140 140" stroke="${brShade(p, .25)}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
      <path d="M70 136 V184 M110 136 V184" stroke="${pd}" stroke-width="1.6" opacity=".7"/>
      <g fill="${pd}">${[46, 58, 82, 94, 122].map(x => `<circle cx="${x}" cy="176" r="1.5"/>`).join("")}</g>
      <rect x="86" y="146" width="18" height="10" rx="3" fill="#bfe3f2" opacity=".9"/><rect x="108" y="146" width="12" height="10" rx="3" fill="#bfe3f2" opacity=".9"/>
      <path d="M78 166 L126 166 L108 220 L54 220Z" fill="${brVert(brShade(p, -.08), .6)}"/><path d="M78 166 L126 166 L120 176 L72 176Z" fill="${brShade(p, .12)}"/>
      <rect x="70" y="194" width="26" height="14" rx="7" fill="${pd}"/>${prop(98, 201)}
      <g class="br-head" style="${brO(150, 160)}">
        <path d="M140 172 L194 160 Q198 170 188 176 Q162 184 142 178Z" fill="${brShade(cr, -.12)}"/>
        <path d="M138 140 Q156 124 184 134 Q200 140 198 152 L142 164Z" fill="${brVert(cr)}"/>
        <path d="M146 162 l3 6 3 -6 3 6 3 -6 3 6 3 -6 3 6 3 -6 3 6 3 -6 3 6 3 -6 3 5" fill="#fff" stroke="#fff" stroke-width=".8" stroke-linejoin="round"/>
        <circle cx="190" cy="138" r="2.6" fill="${brShade(cr, -.4)}"/>
        <circle cx="152" cy="128" r="11" fill="${brBall(cr)}"/><circle cx="170" cy="126" r="11" fill="${brBall(cr)}"/>
        ${brFace({ lx: 152, rx: 170, y: 127, r: 7.5, p: 3, sclera: "#f8f3c0", noMouth: true, bg: 3, brow: "#2e4a1c", sweatX: 184 })}
      </g>
    </g>`;
  },
  fx: () => `${brPuff(40, 120, 14, "br-cloud", 0)}${brPuff(58, 112, 10, "br-cloud", 0)}${brPuff(150, 70, 12, "br-cloud", .3)}${brPuff(166, 76, 9, "br-cloud", .3)}`
},
/* 4 ---------------------------------------------------------------- */
{ id: "bal", name: "Ballerina Cappuccina", zh: "卡布奇諾芭蕾", what: "咖啡杯頭的芭蕾舞者", sig: "旋轉芭蕾", sigMs: 2000, sigExpr: "happy", shadow: 30,
  draw: () => {
    const sk = "#f3c9a8", pk = "#f39abb";
    return `<g><path d="M94 206 L92 268" stroke="${sk}" stroke-width="8" stroke-linecap="round"/><path d="M106 206 L110 268" stroke="${sk}" stroke-width="8" stroke-linecap="round"/>${brHi("M94 208 L92 264", sk, 8)}${brHi("M106 208 L110 264", sk, 8)}
      <path d="M87 262 Q92 258 97 262 L95 278 Q92 280 89 278Z" fill="#f7b9cf"/><path d="M105 262 Q110 258 115 262 L113 278 Q110 280 107 278Z" fill="#f7b9cf"/>
      <path d="M88 252 L97 260 M97 252 L88 260 M106 252 L115 260 M115 252 L106 260" stroke="#e989ab" stroke-width="1.6"/></g>
    <g class="br-arml br-up" style="${brO(87, 146)};--up:160deg"><path d="M87 146 Q66 160 70 188" stroke="${sk}" stroke-width="6.5" fill="none" stroke-linecap="round"/><circle cx="70" cy="190" r="4.6" fill="${sk}"/></g>
    <g class="br-body" style="${brO(100, 206)}">
      <path d="M84 140 Q100 133 116 140 L112 194 L88 194Z" fill="${brCyl("#ee86a8")}"/><path d="M88 150 L112 150" stroke="#f7b9cf" stroke-width="2"/>
      <path d="M48 206 Q58 186 100 184 Q142 186 152 206 Q142 214 132 209 Q122 218 111 211 Q100 220 89 211 Q78 218 68 209 Q58 214 48 206Z" fill="${brCyl(pk, .7)}"/>
      <path d="M60 200 Q66 190 100 189 Q134 190 140 200 Q130 204 120 200 Q110 206 100 201 Q90 206 80 200 Q70 204 60 200Z" fill="#f8c2d6"/>
      <rect x="95" y="124" width="10" height="16" rx="4" fill="${sk}"/>
      <g class="br-head" style="${brO(100, 132)}">
        <ellipse cx="100" cy="128" rx="36" ry="6" fill="#ebe6dc"/>
        <path d="M134 80 Q156 80 152 98 Q148 112 130 110" stroke="#f6f3ec" stroke-width="7" fill="none"/>
        <path d="M62 70 L138 70 Q137 114 112 127 L88 127 Q63 114 62 70Z" fill="${brCyl("#f1ece2", .7)}"/>
        
        <ellipse cx="100" cy="70" rx="38" ry="9" fill="#efe9de"/><ellipse cx="100" cy="70" rx="33" ry="6.6" fill="#b37b4c"/>
        <path d="M100 75 Q92 66 96 64 Q100 63 100 67 Q100 63 104 64 Q108 66 100 75Z" fill="#f5e6cc"/>
        <path d="M74 70 Q84 66 90 70 M110 70 Q118 66 128 70" stroke="#e8d2b0" stroke-width="2" fill="none" stroke-linecap="round"/>
        ${brFace({ lx: 88, rx: 112, y: 96, r: 7, p: 3, mw: 7, my: 112, brow: "#6b4a3a", bw: 2, cheek: true, ring: "#4a3428", mouth: "#9a3b4a" })}
        <path d="M80 89 l-3 -3 M83 87.5 l-2 -4 M120 89 l3 -3 M117 87.5 l2 -4" stroke="#4a3428" stroke-width="1.4" stroke-linecap="round"/>
      </g>
    </g>
    <g class="br-armr br-up br-wave" style="${brO(113, 146)};--up:-160deg;--wv:-150deg"><path d="M113 146 Q134 160 130 188" stroke="${sk}" stroke-width="6.5" fill="none" stroke-linecap="round"/><circle cx="130" cy="190" r="4.6" fill="${sk}"/></g>`;
  },
  fx: () => `<g class="br-steam"><path d="M88 54 q-6 -10 0 -18 q6 -8 0 -18 M100 50 q-6 -10 0 -18 q6 -8 0 -18 M112 54 q-6 -10 0 -18 q6 -8 0 -18" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/></g>
    <path class="br-whoosh" style="${brO(100, 200)}" d="M44 216 Q100 240 156 216" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="3 8"/>`
},
/* 5 ---------------------------------------------------------------- */
{ id: "ass", name: "Cappuccino Assassino", zh: "卡布奇諾刺客", what: "蒙面拿雙刀的外帶咖啡杯", sig: "雙刀斬", sigMs: 1700, sigExpr: "wow", shadow: 38,
  draw: () => {
    const nk = "#1d1d22";
    const kat = (hx, hy, tx, ty) => `<path d="M${hx} ${hy} L${tx} ${ty}" stroke="#dfe5ec" stroke-width="4.2" stroke-linecap="round"/><path d="M${hx} ${hy} L${tx} ${ty}" stroke="#9aa6b2" stroke-width="1.2"/>
      <path d="M${hx} ${hy} L${hx + (hx - tx) * .2} ${hy + (hy - ty) * .2}" stroke="#3a2a2a" stroke-width="5.4" stroke-linecap="round"/>
      <ellipse cx="${hx}" cy="${hy}" rx="6" ry="2.4" transform="rotate(${Math.atan2(ty - hy, tx - hx) * 57.3 + 90} ${hx} ${hy})" fill="#c9a24a"/>`;
    return `<g fill="${nk}"><rect x="84" y="236" width="10" height="34" rx="5"/><rect x="106" y="236" width="10" height="34" rx="5"/>
      <path d="M80 276 Q80 266 90 266 L96 268 L96 278 L80 278Z"/><path d="M104 268 L110 266 Q120 266 120 276 L120 278 L104 278Z"/></g>
    <g class="br-arml br-up" style="${brO(70, 164)};--up:150deg"><path d="M70 164 Q54 176 50 198" stroke="${nk}" stroke-width="7" fill="none" stroke-linecap="round"/>${kat(50, 198, 26, 118)}<circle cx="50" cy="198" r="5.4" fill="#3a2a2a"/></g>
    <g class="br-body" style="${brO(100, 240)}">
      <path d="M64 92 L136 92 L126 242 L74 242Z" fill="${brCyl("#ece3d4", .7)}"/>
      <path d="M68 150 L132 150 L129 202 L71 202Z" fill="${brCyl("#9a6a44")}"/><path d="M70 160 L130 160 M70 192 L130 192" stroke="#7c5233" stroke-width="2"/>
      <path d="M58 84 Q60 74 72 72 L128 72 Q140 74 142 84 L142 94 L58 94Z" fill="${brCyl("#5a3a2a")}"/><rect x="88" y="64" width="24" height="10" rx="4" fill="#4a2e20"/>
      <g class="br-wave" style="${brO(136, 118)};--wv:18deg"><path d="M136 112 Q158 104 176 90 Q166 106 172 110 Q156 116 138 120Z M136 122 Q156 126 176 138 Q160 136 156 142 Q148 132 138 128Z" fill="${nk}"/></g>
      <g class="br-head" style="${brO(100, 140)}">
        <path d="M62 106 L138 106 L137 132 L63 132Z" fill="${brCyl("#2c2c34", .8)}"/>
        ${brFace({ lx: 87, rx: 113, y: 119, r: 7.5, p: 3.2, mw: 8, my: 142, brow: "#1d1d22", bw: 3.2, bg: 4, ring: "#1d1d22", mouth: "#5a2a20" })}
        <path d="M76 108 L94 114 M124 108 L106 114" stroke="#fff" stroke-width="2.6" stroke-linecap="round" class="br-angry"/>
      </g>
    </g>
    <g class="br-armr br-wave2" style="${brO(130, 164)}"><path d="M130 164 Q146 176 150 198" stroke="${nk}" stroke-width="7" fill="none" stroke-linecap="round"/>${kat(150, 198, 174, 118)}<circle cx="150" cy="198" r="5.4" fill="#3a2a2a"/></g>`;
  },
  fx: () => `<path class="br-slash" d="M28 92 Q100 150 176 222" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path class="br-slash br-slash2" d="M176 92 Q100 150 24 222" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`
},
/* 6 ---------------------------------------------------------------- */
{ id: "lir", name: "Lirilì Larilà", zh: "里里拉里拉", what: "象頭仙人掌，穿涼鞋、帶懷錶", sig: "時間暫停", sigMs: 2400, sigExpr: "wow", shadow: 40,
  draw: () => {
    const g = "#5f9e4a", gd = brShade(g, -.22), el = "#9aa3ad";
    const spines = [[72, 130], [128, 140], [74, 172], [126, 186], [76, 214], [124, 224], [100, 150], [96, 196]].map(([x, y]) => `<path d="M${x} ${y} l-3 -3 M${x} ${y} l3 -3" stroke="#f3f0c8" stroke-width="1.3" stroke-linecap="round"/>`).join("");
    return `<g><rect x="80" y="236" width="14" height="30" rx="6" fill="${brLimb(gd)}"/><rect x="106" y="236" width="14" height="30" rx="6" fill="${brLimb(gd)}"/>
      <ellipse cx="86" cy="272" rx="13" ry="7" fill="${el}"/><ellipse cx="114" cy="272" rx="13" ry="7" fill="${el}"/>
      <path d="M72 277 H100 M100 277 H128" stroke="#7a4a2a" stroke-width="4" stroke-linecap="round"/>
      <path d="M76 268 Q86 262 96 268 M104 268 Q114 262 124 268" stroke="#9a5e34" stroke-width="4" fill="none" stroke-linecap="round"/></g>
    <g class="br-arml br-up" style="${brO(70, 172)};--up:30deg"><path d="M70 172 L50 172 Q44 172 44 164 L44 138" stroke="${g}" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${brHi("M50 170 Q44 170 44 164 L44 140", g, 16)}<path d="M40 144 V160" stroke="${gd}" stroke-width="2"/></g>
    <g class="br-body" style="${brO(100, 246)}">
      <rect x="66" y="112" width="68" height="134" rx="32" fill="${brCyl(g)}"/>
      <path d="M82 120 V240 M100 116 V244 M118 120 V240" stroke="${gd}" stroke-width="2.4" opacity=".8"/>
      <rect x="72" y="126" width="5" height="96" rx="2.5" fill="${brShade(g, .25)}" opacity=".7"/>${spines}
      <g class="br-head" style="${brO(100, 120)}">
        <g class="br-wave" style="${brO(70, 84)};--wv:-24deg"><ellipse cx="58" cy="92" rx="22" ry="28" fill="${brBall(el)}"/><ellipse cx="60" cy="94" rx="14" ry="19" fill="#d9a0a8" opacity=".55"/></g>
        <ellipse cx="142" cy="92" rx="22" ry="28" fill="${brBall(el)}"/><ellipse cx="140" cy="94" rx="14" ry="19" fill="#d9a0a8" opacity=".55"/>
        <ellipse cx="100" cy="88" rx="34" ry="30" fill="${brBall(el)}"/><ellipse cx="90" cy="74" rx="16" ry="8" fill="${brShade(el, .2)}" opacity=".7"/>
        <path d="M84 108 q-10 6 -12 14" stroke="#f6f1e2" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M116 108 q10 6 12 14" stroke="#f6f1e2" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M100 98 Q98 126 104 140 Q108 148 116 144" stroke="${el}" stroke-width="14" fill="none" stroke-linecap="round"/>${brHi("M100 100 Q98 126 104 140", el, 14)}
        <path d="M96 112 h9 M96 122 h10 M98 132 h9" stroke="${brShade(el, -.2)}" stroke-width="1.6" stroke-linecap="round"/>
        ${brFace({ lx: 86, rx: 114, y: 86, r: 7, p: 3, noMouth: true, bg: 4, brow: "#4a4f58", sweatX: 130 })}
      </g>
    </g>
    <g class="br-armr br-clockarm" style="${brO(132, 186)}"><path d="M130 186 L150 186 Q158 186 158 178 L158 168" stroke="${g}" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${brHi("M150 184 Q156 184 156 178 L156 170", g, 16)}
      <path d="M150 160 Q146 172 140 178" stroke="#c9a24a" stroke-width="1.6" fill="none" stroke-dasharray="2 2"/>
      <circle cx="160" cy="148" r="15" fill="${brBall("#c9a24a")}"/><circle cx="160" cy="148" r="12" fill="#fffaf0"/><rect x="157" y="129" width="6" height="6" rx="2" fill="#c9a24a"/>
      <g class="br-hands" style="${brO(160, 148)}"><path d="M160 148 V139 M160 148 L166 151" stroke="#2a2a2a" stroke-width="1.8" stroke-linecap="round"/></g><circle cx="160" cy="148" r="1.4" fill="#2a2a2a"/></g>`;
  },
  fx: () => `<circle class="br-ring" style="${brO(160, 148)}" cx="160" cy="148" r="40" fill="none" stroke="#7fd3ff" stroke-width="4"/>
    <circle class="br-ring br-ring2" style="${brO(160, 148)}" cx="160" cy="148" r="40" fill="none" stroke="#b9e6ff" stroke-width="3"/>
    <rect class="br-tint" x="-20" y="20" width="240" height="270" rx="20" fill="#6fb8ff" opacity="0"/>`
},
/* 7 ---------------------------------------------------------------- */
{ id: "pat", name: "Brr Brr Patapim", zh: "布魯布魯帕塔平", what: "長鼻猴臉、大腳的森林樹人", sig: "大腳跺地", sigMs: 2000, sigExpr: "wow", shadow: 58,
  draw: () => {
    const b = "#7a5236", bd = brShade(b, -.2), f = "#e2b08a", m = "#5c8a3a";
    const foot = (x, cls) => `<g class="${cls}" style="${brO(x, 268)}"><ellipse cx="${x}" cy="266" rx="27" ry="12" fill="${brBall(f)}"/>
      ${[-18, -8, 2, 12].map((d, i) => `<ellipse cx="${x + d + (x < 100 ? -4 : 4)}" cy="258" rx="${i === 0 || i === 3 ? 5 : 5.6}" ry="5" fill="${brShade(f, .08)}"/>`).join("")}
      <path d="M${x - 18} 270 Q${x} 276 ${x + 18} 270" stroke="${brShade(f, -.18)}" stroke-width="2" fill="none"/></g>`;
    return `${foot(72, "br-footl")}${foot(128, "br-footr")}
    <g class="br-arml br-up" style="${brO(72, 168)};--up:130deg"><path d="M72 168 Q52 184 44 206" stroke="${bd}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M50 194 l-10 -4 M46 202 l-6 6" stroke="${bd}" stroke-width="3.4" stroke-linecap="round"/><circle cx="48" cy="190" r="4" fill="${m}"/></g>
    <g class="br-body" style="${brO(100, 252)}">
      <path d="M68 142 Q64 210 52 252 Q76 242 100 254 Q124 242 148 252 Q136 210 132 142Z" fill="${brCyl(b)}"/>
      <path d="M80 158 q-4 30 -8 70 M100 156 v80 M120 158 q4 30 8 70" stroke="${bd}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M76 180 q6 4 2 12 M118 200 q-6 4 -2 12" stroke="${brShade(b, .2)}" stroke-width="2" fill="none"/>
      <g class="br-head" style="${brO(100, 146)}">
        <ellipse cx="100" cy="108" rx="31" ry="37" fill="${brBall(f)}"/>
        <path d="M66 96 Q58 54 100 50 Q142 54 134 96 Q128 78 100 76 Q72 78 66 96Z" fill="${brBall(m)}"/>
        <g fill="${brShade(m, .14)}"><circle cx="74" cy="70" r="8"/><circle cx="92" cy="58" r="9"/><circle cx="112" cy="58" r="8"/><circle cx="128" cy="72" r="7"/><circle cx="102" cy="66" r="6"/></g>
        <path d="M70 100 Q66 116 74 128 M130 100 Q134 116 126 128" stroke="${m}" stroke-width="6" fill="none" stroke-linecap="round"/>
        ${brFace({ lx: 89, rx: 111, y: 94, r: 6.4, p: 2.8, mw: 7, my: 141, bg: 3, brow: "#3a5a22", mouth: "#6a2a20", sweatX: 128 })}
        <path d="M94 100 Q84 128 96 140 Q110 148 113 130 Q114 112 106 100Z" fill="${brBall(brShade(f, .06))}"/>
        <path d="M95 104 Q88 126 98 136" stroke="${brShade(f, -.16)}" stroke-width="2" fill="none" stroke-linecap="round"/>
        <ellipse cx="99" cy="136" rx="2" ry="1.4" fill="${brShade(f, -.35)}"/><ellipse cx="107" cy="135" rx="2" ry="1.4" fill="${brShade(f, -.35)}"/>
      </g>
    </g>
    <g class="br-armr br-wave" style="${brO(128, 168)};--wv:-120deg"><path d="M128 168 Q148 184 156 206" stroke="${bd}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M150 194 l10 -4 M154 202 l6 6" stroke="${bd}" stroke-width="3.4" stroke-linecap="round"/><circle cx="152" cy="190" r="4" fill="${m}"/></g>`;
  },
  fx: () => `${brPuff(106, 270, 9, "br-dust", 0)}${brPuff(156, 270, 9, "br-dust", .05)}${brPuff(130, 262, 7, "br-dust", .1)}
    ${[[70, 50], [96, 40], [126, 52], [140, 64]].map(([x, y], i) => `<path class="br-leaf" style="${brO(x, y)};--d:${i * .08}s" d="M${x} ${y} q6 -6 12 0 q-6 6 -12 0z" fill="#6fa346"/>`).join("")}
    ${brTxt(56, 230, 20, "BRR", -10)}${brTxt(160, 222, 20, "BRR", 10, "br-pop br-pop2")}`
},
/* 8 ---------------------------------------------------------------- */
{ id: "chi", name: "Chimpanzini Bananini", zh: "香蕉猩猩", what: "從香蕉裡冒出來的綠猩猩", sig: "剝皮跳出", sigMs: 2000, sigExpr: "star", shadow: 36,
  draw: () => {
    const y = "#f5d14a", yd = brShade(y, -.16), fu = "#6c8b3e", fl = "#c9cf8a";
    return `<path d="M86 270 Q82 236 78 204 L122 204 Q118 236 114 270 Q100 280 86 270Z" fill="${brCyl(y, .8)}"/>
    <ellipse cx="100" cy="274" rx="6" ry="3" fill="#6a4a22"/>
    <g class="br-chimp" style="${brO(100, 220)}">
      <g class="br-body" style="${brO(100, 212)}">
        <ellipse cx="100" cy="178" rx="27" ry="34" fill="${brBall(fu)}"/><ellipse cx="100" cy="188" rx="15" ry="17" fill="${fl}" opacity=".7"/>
        <g class="br-head" style="${brO(100, 150)}">
          <circle cx="64" cy="112" r="11" fill="${brBall(fu)}"/><circle cx="64" cy="112" r="6" fill="${fl}"/><circle cx="136" cy="112" r="11" fill="${brBall(fu)}"/><circle cx="136" cy="112" r="6" fill="${fl}"/>
          <circle cx="100" cy="110" r="36" fill="${brBall(fu)}"/>
          <path d="M100 92 Q112 82 124 92 Q130 104 122 116 Q112 122 100 118 Q88 122 78 116 Q70 104 76 92 Q88 82 100 92Z" fill="${fl}"/>
          <ellipse cx="100" cy="128" rx="22" ry="16" fill="${brBall(fl, .6)}"/>
          <path d="M70 96 Q80 76 100 78 Q120 76 130 96" stroke="${brShade(fu, -.25)}" stroke-width="4" fill="none" stroke-linecap="round"/>
          <ellipse cx="96" cy="122" rx="2" ry="1.4" fill="#4a4a2a"/><ellipse cx="104" cy="122" rx="2" ry="1.4" fill="#4a4a2a"/>
          ${brFace({ lx: 90, rx: 110, y: 102, r: 6.5, p: 2.8, mw: 10, my: 131, noBrow: true, ring: "#3a3a1a", mouth: "#4a2a1a", sweatX: 136 })}
        </g>
      </g>
      <g class="br-arml br-up" style="${brO(78, 180)};--up:140deg"><path d="M78 180 Q60 190 58 208" stroke="${fu}" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="58" cy="210" r="6.4" fill="${fl}"/></g>
      <g class="br-armr br-up br-wave" style="${brO(122, 180)};--up:-140deg;--wv:-130deg"><path d="M122 180 Q140 190 142 208" stroke="${fu}" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="142" cy="210" r="6.4" fill="${fl}"/></g>
    </g>
    <path d="M78 204 Q100 214 122 204 L120 216 Q100 224 80 216Z" fill="${yd}"/>
    <g class="br-peell" style="${brO(82, 208)}"><path d="M82 206 Q54 206 44 236 Q40 252 50 252 Q56 228 84 218Z" fill="${brVert(y, .7)}"/><path d="M82 210 Q60 214 52 240 Q56 226 82 216Z" fill="#fbf0c2"/></g>
    <g class="br-peelr" style="${brO(118, 208)}"><path d="M118 206 Q146 206 156 236 Q160 252 150 252 Q144 228 116 218Z" fill="${brVert(y, .7)}"/><path d="M118 210 Q140 214 148 240 Q144 226 118 216Z" fill="#fbf0c2"/></g>
    <g class="br-peelf" style="${brO(100, 214)}"><path d="M90 214 Q92 240 100 248 Q108 240 110 214Z" fill="${brShade(y, .1)}"/><path d="M95 216 Q97 236 100 242 Q103 236 105 216Z" fill="#fbf0c2"/></g>`;
  },
  fx: () => `${[[50, 120], [150, 110], [64, 70], [140, 60]].map(([x, y], i) => `<path class="br-star" style="${brO(x, y)};--d:${i * .1}s" transform="translate(${x} ${y})" d="m0-9 2.6 5.6 6.2.7-4.5 4.2 1.2 6.1-5.5-3-5.5 3 1.2-6.1-4.5-4.2 6.2-.7z" fill="#ffd34d" stroke="#c99a10"/>`).join("")}`
},
/* 9 ---------------------------------------------------------------- */
{ id: "tri", name: "Trippi Troppi", zh: "崔皮崔皮", what: "貓頭蝦身", sig: "後空翻", sigMs: 1700, sigExpr: "happy", shadow: 40,
  draw: () => {
    const o = "#f08a4b", od = brShade(o, -.2), c = "#f2a65a", cd = brShade(c, -.25);
    return `<g stroke="${od}" stroke-width="3.6" stroke-linecap="round"><path d="M86 230 L78 276 M98 242 L96 276 M112 246 L118 276"/></g>
    <g class="br-body" style="${brO(100, 250)}">
      <g class="br-wave" style="${brO(142, 244)};--wv:-26deg"><path d="M138 238 L166 222 L160 244 L170 264 L140 252Z" fill="${brVert(od)}"/><path d="M146 240 L162 230 M146 246 L164 258" stroke="${o}" stroke-width="2"/></g>
      <path d="M74 146 Q58 200 82 238 Q100 262 128 256 Q146 252 146 238 Q124 242 110 226 Q94 206 106 146Z" fill="${brCyl(o)}"/>
      <path d="M70 172 Q88 178 104 168 M68 194 Q86 202 100 192 M74 216 Q90 222 102 212 M88 236 Q100 240 112 230" stroke="${od}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M80 160 Q72 196 86 226" stroke="${brShade(o, .3)}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>
      <g class="br-up" style="${brO(80, 186)};--up:60deg"><path d="M76 186 Q56 190 54 204 M54 204 l-6 -4 M54 204 l-2 -7" stroke="${od}" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>
      <g class="br-head" style="${brO(92, 146)}">
        <path d="M82 84 Q66 40 32 32 M102 82 Q118 38 152 28" stroke="#d9573a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M64 92 L66 66 L84 82Z M120 92 L118 66 L100 82Z" fill="${c}"/><path d="M68 86 L69 72 L79 82Z M116 86 L115 72 L105 82Z" fill="#f8c7c0"/>
        <circle cx="92" cy="112" r="34" fill="${brBall(c)}"/>
        <path d="M84 80 l2 12 M92 78 v13 M100 80 l-2 12 M62 106 l10 2 M60 116 l10 0 M122 106 l-10 2 M124 116 l-10 0" stroke="${cd}" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="92" cy="128" rx="17" ry="12" fill="#fff4e6"/><path d="M88 122 L96 122 L92 127Z" fill="#f08a9a"/>
        <path d="M70 126 L52 122 M70 131 L54 134 M114 126 L132 122 M114 131 L130 134" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".9"/>
        ${brFace({ lx: 80, rx: 104, y: 108, r: 7.4, p: 3.4, mw: 6, my: 132, pupil: "#2f5a22", noBrow: true, ring: "#4a2a10", sweatX: 126,
          idleMouth: `<path d="M86 131 Q89 135 92 131 Q95 135 98 131" stroke="#5a2420" stroke-width="2" fill="none" stroke-linecap="round"/>` })}
      </g>
    </g>`;
  },
  fx: () => `<path class="br-whoosh" style="${brO(100, 170)}" d="M40 220 A70 70 0 1 1 160 220" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="3 9"/>`
},
/* 10 --------------------------------------------------------------- */
{ id: "tru", name: "Trulimero Trulicina", zh: "特魯里梅羅", what: "四條貓腿的貓頭魚", sig: "甩尾濺水", sigMs: 1800, sigExpr: "happy", shadow: 66, bust: "106 100 100 100",
  draw: () => {
    const f = "#5fa7b8", fd = brShade(f, -.2), c = "#c9a27e", cd = brShade(c, -.28);
    const leg = (x, k) => `<g class="br-leg br-leg${k}" style="${brO(x, 196)}"><rect x="${x - 6}" y="190" width="12" height="80" rx="6" fill="${brLimb(c)}"/><ellipse cx="${x + 2}" cy="273" rx="10" ry="5.6" fill="${brShade(c, .12)}"/><path d="M${x - 2} 270 v5 M${x + 3} 270 v5" stroke="${cd}" stroke-width="1.2"/></g>`;
    return `${leg(60, 1)}${leg(82, 2)}${leg(118, 3)}${leg(140, 4)}
    <g class="br-body" style="${brO(100, 200)}">
      <g class="br-wave" style="${brO(44, 170)};--wv:24deg"><path d="M46 170 L14 136 Q10 134 14 142 L22 170 L14 198 Q10 206 14 204 Z" fill="${brVert(fd)}"/><path d="M40 170 L20 146 M40 170 L20 194" stroke="${f}" stroke-width="2"/></g>
      <path d="M80 136 Q94 112 116 116 Q106 126 108 136Z" fill="${fd}"/>
      <path d="M38 168 Q62 132 120 132 Q150 134 162 160 L162 186 Q150 206 120 206 Q62 208 38 172Z" fill="${brVert(f)}"/>
      <path d="M56 184 Q100 206 150 196" stroke="#e8f3f5" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>
      <g fill="none" stroke="${fd}" stroke-width="1.8" opacity=".7">${[[62, 158], [78, 152], [94, 150], [70, 172], [86, 168], [102, 166]].map(([x, y]) => `<path d="M${x} ${y} q6 6 0 12"/>`).join("")}</g>
      <g class="br-up" style="${brO(112, 178)};--up:-40deg"><path d="M112 176 Q106 196 94 200 Q114 202 122 186Z" fill="${fd}"/></g>
      <g class="br-head" style="${brO(150, 180)}">
        <path d="M128 128 L132 102 L148 118Z M174 128 L170 102 L154 118Z" fill="${c}"/><path d="M132 122 L134 110 L142 118Z M170 122 L168 110 L160 118Z" fill="#f2c4bc"/>
        <circle cx="151" cy="150" r="31" fill="${brBall(c)}"/>
        <path d="M144 122 l2 10 M151 120 v11 M158 122 l-2 10" stroke="${cd}" stroke-width="2.6" stroke-linecap="round"/>
        <ellipse cx="151" cy="166" rx="15" ry="11" fill="#f6ebdc"/><path d="M147 161 L155 161 L151 166Z" fill="#e98a96"/>
        <path d="M134 164 L118 160 M134 169 L120 172 M168 164 L184 160 M168 169 L182 172" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/>
        ${brFace({ lx: 140, rx: 162, y: 146, r: 6.8, p: 3.2, mw: 6, my: 170, pupil: "#3a5a1a", noBrow: true, ring: "#4a2a10", sweatX: 182,
          idleMouth: `<path d="M145 170 Q148 174 151 170 Q154 174 157 170" stroke="#5a2420" stroke-width="2" fill="none" stroke-linecap="round"/>` })}
      </g>
    </g>`;
  },
  fx: () => `${[[30, 250, 6], [18, 232, 4.4], [44, 226, 5], [168, 248, 5.4], [182, 232, 4], [156, 228, 4.6]].map(([x, y, r], i) => `<circle class="br-drop" style="${brO(x, y)};--d:${(i % 3) * .06}s" cx="${x}" cy="${y}" r="${r}" fill="#8fd6ff" stroke="#3a9ad6"/>`).join("")}
    <ellipse class="br-splash" style="${brO(100, 278)}" cx="100" cy="278" rx="70" ry="8" fill="none" stroke="#8fd6ff" stroke-width="3"/>`
},
/* 11 --------------------------------------------------------------- */
{ id: "bon", name: "Boneca Ambalabu", zh: "博內卡安巴拉布", what: "輪胎身體、人腿的青蛙", sig: "輪胎滾動", sigMs: 2000, sigExpr: "happy", shadow: 44,
  draw: () => {
    const sk = "#e8b88f", gr = "#5fa83a";
    return `<g class="br-leg br-leg1" style="${brO(88, 214)}"><rect x="82" y="210" width="12" height="60" rx="6" fill="${brLimb(sk)}"/><path d="M78 276 Q78 268 88 268 L96 270 L96 278 L78 278Z" fill="#f2f2f2"/></g>
    <g class="br-leg br-leg2" style="${brO(112, 214)}"><rect x="106" y="210" width="12" height="60" rx="6" fill="${brLimb(sk)}"/><path d="M104 270 L112 268 Q122 268 122 276 L122 278 L104 278Z" fill="#f2f2f2"/></g>
    <g class="br-body" style="${brO(100, 220)}">
      <g class="br-tire" style="${brO(100, 168)}">
        <circle cx="100" cy="168" r="52" fill="${brBall("#34353b")}"/>
        <circle cx="100" cy="168" r="48" fill="none" stroke="#3c3d43" stroke-width="7" stroke-dasharray="7 5"/>
        <circle cx="100" cy="168" r="34" fill="#1b1c1f"/><circle cx="100" cy="168" r="30" fill="none" stroke="#33343a" stroke-width="2"/>
        <circle cx="100" cy="168" r="18" fill="${brBall("#aab0b8")}"/><circle cx="100" cy="168" r="7" fill="#6c727a"/>
        ${[0, 72, 144, 216, 288].map(a => `<circle cx="${100 + 11 * Math.cos(a / 57.3)}" cy="${168 + 11 * Math.sin(a / 57.3)}" r="2.2" fill="#4a4f56"/>`).join("")}
        <path d="M66 140 Q76 124 94 120" stroke="#5a5c64" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>
      <g class="br-head" style="${brO(100, 122)}">
        <ellipse cx="100" cy="104" rx="44" ry="26" fill="${brBall(gr)}"/>
        <ellipse cx="100" cy="114" rx="32" ry="12" fill="#c9e08a"/>
        <circle cx="77" cy="80" r="16" fill="${brBall(gr)}"/><circle cx="123" cy="80" r="16" fill="${brBall(gr)}"/>
        <ellipse cx="94" cy="96" rx="2" ry="1.4" fill="#2e5a1a"/><ellipse cx="106" cy="96" rx="2" ry="1.4" fill="#2e5a1a"/>
        ${brFace({ lx: 77, rx: 123, y: 80, r: 11, p: 4.4, mw: 22, my: 106, noBrow: true, ring: "#2e5a1a", mouth: "#3a1a1a", sweatX: 146,
          idleMouth: `<path d="M74 105 Q100 116 126 105" stroke="#2e4a1a" stroke-width="3" fill="none" stroke-linecap="round"/>` })}
      </g>
    </g>`;
  },
  fx: () => `${brPuff(34, 268, 8, "br-puff", 0)}${brPuff(22, 260, 5, "br-puff", .12)}
    <path class="br-speed" d="M6 150 H30 M2 180 H26 M8 206 H30" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".85"/>`
},
/* 12 --------------------------------------------------------------- */
{ id: "fri", name: "Frigo Camelo", zh: "冰箱駱駝", what: "冰箱身體、穿靴子的駱駝", sig: "開冰箱", sigMs: 2400, sigExpr: "wow", shadow: 44,
  draw: () => {
    const fr = "#e9ecef", cm = "#c99a5e", cmd = brShade(cm, -.22), bt = "#7a4a26";
    const boot = x => `<path d="M${x - 8} 252 L${x + 6} 252 L${x + 6} 266 Q${x + 20} 266 ${x + 22} 274 L${x + 22} 278 L${x - 10} 278 L${x - 10} 262 Z" fill="${brCyl(bt)}"/><path d="M${x - 9} 256 H${x + 6}" stroke="${brShade(bt, .2)}" stroke-width="2"/><rect x="${x - 11}" y="275" width="34" height="4" rx="2" fill="#3a2414"/>`;
    return `<rect x="80" y="236" width="10" height="20" fill="${cmd}"/><rect x="110" y="236" width="10" height="20" fill="${cmd}"/>${boot(84)}${boot(114)}
    <g class="br-body" style="${brO(100, 242)}">
      <g class="br-head" style="${brO(100, 100)}">
        <path d="M96 104 Q88 72 104 48" stroke="${cm}" stroke-width="18" fill="none" stroke-linecap="round"/>${brHi("M96 102 Q88 72 104 50", cm, 18)}
        <path d="M92 92 Q88 70 98 52" stroke="${cmd}" stroke-width="2" fill="none" opacity=".6"/>
        <g class="br-wave" style="${brO(108, 34)};--wv:-30deg"><ellipse cx="104" cy="30" rx="5" ry="9" transform="rotate(-20 104 30)" fill="${cmd}"/></g>
        <path d="M96 40 Q116 26 142 40 Q152 48 146 58 Q126 66 104 60 Q92 54 96 40Z" fill="${brBall(cm)}"/>
        <path d="M130 56 Q146 58 148 50 Q150 60 140 62 Q130 62 126 58Z" fill="${cmd}"/><ellipse cx="144" cy="46" rx="2" ry="1.4" fill="#4a2a14"/>
        <path d="M98 36 Q104 28 112 34" stroke="${cmd}" stroke-width="3" fill="none" stroke-linecap="round"/>
        ${brFace({ lx: 112, rx: 126, y: 44, r: 5.6, p: 2.6, mx: 138, my: 60, mw: 6, bg: 3, brow: "#4a2a14", sweatX: 152,
          idleMouth: `<path d="M132 61 Q138 64 144 60" stroke="#4a2a14" stroke-width="2" fill="none" stroke-linecap="round"/>` })}
      </g>
      <rect x="58" y="96" width="84" height="144" rx="10" fill="${brCyl(fr, .45)}"/>
      <rect x="62" y="146" width="76" height="90" rx="6" fill="#dff3ff"/>
      <path d="M66 176 H134 M66 206 H134" stroke="#b9dcef" stroke-width="2.4"/>
      <rect x="72" y="156" width="12" height="20" rx="2" fill="#fff" stroke="#9ac" stroke-width="1"/><circle cx="110" cy="200" r="6" fill="#ff8a7a"/><circle cx="122" cy="200" r="5" fill="#9bd36a"/>
      <rect x="92" y="186" width="16" height="20" rx="3" fill="#f6e27a"/>
      <g class="br-door" style="${brO(60, 190)}"><rect x="58" y="142" width="84" height="98" rx="8" fill="${brCyl(fr, .45)}"/><rect x="128" y="152" width="6" height="40" rx="3" fill="#b9c0c8"/>
        <rect x="64" y="150" width="6" height="80" rx="3" fill="#fff" opacity=".8"/></g>
      <path d="M58 140 H142" stroke="#c8ced4" stroke-width="3"/><rect x="128" y="108" width="6" height="24" rx="3" fill="#b9c0c8"/>
      <rect x="64" y="102" width="6" height="34" rx="3" fill="#fff" opacity=".8"/>
    </g>`;
  },
  fx: () => `${[0, 1, 2, 3].map(i => brPuff(130 + i * 6, 190 + (i % 2) * 18, 10 - i, "br-mist", i * .12)).join("")}<circle class="br-glow" cx="100" cy="190" r="40" fill="#e8f8ff" opacity="0"/>`
},
/* 13 --------------------------------------------------------------- */
{ id: "vac", name: "La Vaca Saturno Saturnita", zh: "土星乳牛", what: "乳牛頭的土星，長了人腳", sig: "土星環繞", sigMs: 2400, sigExpr: "star", shadow: 40,
  draw: () => {
    const sk = "#efc4a0", pl = "#e7c38a";
    const moons = [0, 90, 180, 270].map(a => `<circle cx="${92 * Math.cos(a / 57.3)}" cy="${92 * Math.sin(a / 57.3)}" r="9" fill="${brBall("#ffd96b")}"/>`).join("");
    return `<g><rect x="82" y="206" width="12" height="56" rx="6" fill="${brLimb(sk)}"/><rect x="106" y="206" width="12" height="56" rx="6" fill="${brLimb(sk)}"/>
      <path d="M70 276 Q68 260 86 260 L94 262 L96 278 L70 278Z" fill="${sk}"/><path d="M104 262 L112 260 Q130 260 128 276 L128 278 L104 278Z" fill="${sk}"/>
      <path d="M74 266 v4 M80 264 v4 M120 264 v4 M126 266 v4" stroke="${brShade(sk, -.2)}" stroke-width="1.4"/></g>
    <g class="br-body" style="${brO(100, 214)}">
      <ellipse cx="100" cy="152" rx="90" ry="22" fill="none" stroke="#c99f5e" stroke-width="10" transform="rotate(-8 100 152)"/>
      <circle cx="100" cy="146" r="62" fill="${brBall(pl)}"/>
      <path d="M40 128 Q100 112 160 128 M38 160 Q100 146 162 160 M48 186 Q100 176 152 186" stroke="#d4a564" stroke-width="7" fill="none" opacity=".8"/>
      <path d="M62 108 Q76 92 96 88" stroke="#fff3da" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>
      <g class="br-head" style="${brO(100, 170)}">
        <path d="M70 112 Q60 100 64 90 Q72 100 80 104Z M130 112 Q140 100 136 90 Q128 100 120 104Z" fill="#f4ecd8"/>
        <ellipse cx="66" cy="124" rx="12" ry="6" transform="rotate(-20 66 124)" fill="#e6e2da"/><ellipse cx="134" cy="124" rx="12" ry="6" transform="rotate(20 134 124)" fill="#e6e2da"/>
        <ellipse cx="100" cy="140" rx="34" ry="32" fill="${brBall("#f4f1ea", .5)}"/><path d="M110 112 Q132 114 132 136 Q122 132 116 124 Q108 120 110 112Z" fill="#2a2a2e"/>
        <ellipse cx="100" cy="162" rx="22" ry="13" fill="${brBall("#f6b8b8", .6)}"/><ellipse cx="92" cy="160" rx="3" ry="2.2" fill="#c97a82"/><ellipse cx="108" cy="160" rx="3" ry="2.2" fill="#c97a82"/>
        ${brFace({ lx: 88, rx: 112, y: 136, r: 7, p: 3.2, mw: 7, my: 169, noBrow: true, ring: "#2a2a2e", mouth: "#8a3a42", sweatX: 136,
          idleMouth: `<path d="M94 170 Q100 173 106 170" stroke="#8a3a42" stroke-width="2" fill="none" stroke-linecap="round"/>` })}
      </g>
      <path d="M10 164 A90 22 0 0 0 190 140" transform="rotate(-8 100 152)" stroke="#d9b77a" stroke-width="10" fill="none"/>
      <path d="M20 166 A84 18 0 0 0 184 144" transform="rotate(-8 100 152)" stroke="#f0d6a6" stroke-width="3" fill="none"/>
      <g class="br-up" style="${brO(100, 152)};--up:-12deg"></g>
    </g>
    <g class="br-sfx"><g transform="translate(100 150) rotate(-8) scale(1 .26)"><g class="br-orbit">${moons}</g></g></g>`;
  },
  fx: () => `${[[40, 70], [170, 80], [24, 200], [178, 196]].map(([x, y], i) => `<path class="br-star" style="${brO(x, y)};--d:${i * .15}s" transform="translate(${x} ${y})" d="m0-7 1.6 5.4 5.4 1.6-5.4 1.6-1.6 5.4-1.6-5.4-5.4-1.6 5.4-1.6z" fill="#fff6c9"/>`).join("")}`
},
/* 14 --------------------------------------------------------------- */
{ id: "udi", name: "Udin Din Din Dun", zh: "烏丁丁丁咚", what: "上健身房的肌肉柳橙", sig: "舉啞鈴", sigMs: 2000, sigExpr: "happy", shadow: 48,
  draw: () => {
    const or = "#f39a2b", od = brShade(or, -.18), sk = "#d98c56", skd = brShade(sk, -.2);
    const db = (x, y) => `<g class="br-db"><rect x="${x - 14}" y="${y - 3}" width="28" height="6" rx="3" fill="#5a5f68"/><rect x="${x - 18}" y="${y - 10}" width="8" height="20" rx="3" fill="#2b2d33"/><rect x="${x + 10}" y="${y - 10}" width="8" height="20" rx="3" fill="#2b2d33"/></g>`;
    const arm = (s) => { const m = s < 0 ? 1 : -1, x0 = 100 + s * 50;
      return `<path d="M${x0} 150 Q${x0 + s * 22} 160 ${x0 + s * 22} 186" stroke="${sk}" stroke-width="20" fill="none" stroke-linecap="round"/>
        <ellipse cx="${x0 + s * 18}" cy="162" rx="12" ry="11" fill="${brBall(sk)}"/><path d="M${x0 + s * 22} 186 Q${x0 + s * 20} 202 ${x0 + s * 8} 208" stroke="${sk}" stroke-width="16" fill="none" stroke-linecap="round"/>
        <path d="M${x0 + s * 12} 156 Q${x0 + s * 22} 160 ${x0 + s * 24} 172" stroke="${skd}" stroke-width="2" fill="none" opacity=".7"/>
        ${db(x0 + s * 6, 212)}<circle cx="${x0 + s * 6}" cy="210" r="8.5" fill="${sk}"/>`; };
    return `<g><path d="M86 200 L84 256 M114 200 L116 256" stroke="${sk}" stroke-width="16" stroke-linecap="round"/>${brHi("M86 202 L84 252", sk, 16)}${brHi("M114 202 L116 252", sk, 16)}
      <path d="M70 276 Q70 258 86 258 L94 260 L96 278 L70 278Z" fill="${brVert("#e24a4a")}"/><path d="M104 260 L112 258 Q130 258 130 276 L130 278 L104 278Z" fill="${brVert("#e24a4a")}"/>
      <rect x="68" y="274" width="30" height="5" rx="2.5" fill="#fff"/><rect x="102" y="274" width="30" height="5" rx="2.5" fill="#fff"/>
      <path d="M74 268 L90 264 M110 264 L126 268" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>
    <g class="br-arml br-curl" style="${brO(52, 152)};--up:120deg">${arm(-1)}</g>
    <g class="br-body" style="${brO(100, 206)}">
      <circle cx="100" cy="150" r="56" fill="${brBall(or)}"/>
      
      <ellipse cx="78" cy="118" rx="16" ry="10" fill="#ffc06a" opacity=".7" transform="rotate(-30 78 118)"/>
      <g fill="${od}" opacity=".5">${[[70, 150], [86, 180], [118, 188], [134, 140], [60, 172], [108, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join("")}</g>
      <rect x="97" y="86" width="6" height="12" rx="2" fill="#6a4a22"/>
      <g class="br-wave" style="${brO(102, 92)};--wv:30deg"><path d="M102 92 Q114 72 136 78 Q126 96 102 92Z" fill="#4f9a3a"/><path d="M104 90 Q118 82 130 80" stroke="#3a7a2a" stroke-width="1.6" fill="none"/></g>
      <g class="br-head" style="${brO(100, 190)}">
        ${brFace({ lx: 86, rx: 114, y: 140, r: 8, p: 3.4, mw: 12, my: 170, brow: "#5a2a10", bw: 4, bg: 5, ring: "#4a2a10", mouth: "#7a2a1a" })}
        <path d="M98 150 Q100 158 104 156" stroke="${brShade(or, -.35)}" stroke-width="2" fill="none" stroke-linecap="round"/>
      </g>
    </g>
    <g class="br-armr br-curl br-wave2" style="${brO(148, 152)};--up:-120deg">${arm(1)}</g>`;
  },
  fx: () => `${brTxt(40, 74, 20, "DIN", -12)}${brTxt(164, 70, 20, "DUN!", 12, "br-pop br-pop2")}
    <path class="br-drip" style="${brO(150, 112)}" d="M150 104 q6 10 3 14 q-5 3 -7 -2 q-1 -4 4 -12z" fill="#8fd0ff" stroke="#4a9ad6"/>`
},
/* 15 --------------------------------------------------------------- */
{ id: "goo", name: "Bombombini Gusini", zh: "噴射鵝", what: "鵝頭戰鬥機", sig: "後燃器衝刺", sigMs: 1800, sigExpr: "wow", shadow: 62, bust: "110 60 90 90",
  draw: () => {
    const j = "#a7b0ba", jd = brShade(j, -.2);
    return `<g stroke="#4a4a4a" stroke-width="4" stroke-linecap="round"><path d="M64 184 L60 248 M128 184 L130 248"/></g>
    <circle cx="60" cy="262" r="13" fill="${brBall("#3a3a3e")}"/><circle cx="60" cy="262" r="4.6" fill="#9aa0a8"/><circle cx="130" cy="262" r="13" fill="${brBall("#3a3a3e")}"/><circle cx="130" cy="262" r="4.6" fill="#9aa0a8"/>
    <g class="br-body" style="${brO(100, 190)}">
      <path d="M86 164 L120 164 L84 128 L66 128Z" fill="${brShade(j, -.34)}"/>
      <g class="br-wave" style="${brO(42, 158)};--wv:-16deg"><path d="M30 162 L24 118 Q24 112 30 114 L50 124 L64 160Z" fill="${brVert(jd)}"/></g>
      <rect x="10" y="160" width="20" height="20" rx="5" fill="#5a5f68"/>
      <path d="M24 160 L42 152 L142 150 Q166 152 170 168 Q166 184 142 186 L42 184 L24 178Z" fill="${brVert(j)}"/>
      <path d="M44 158 L140 156" stroke="${brShade(j, .3)}" stroke-width="4" stroke-linecap="round" opacity=".7"/>
      <path d="M70 176 L136 176 L82 230 L52 230Z" fill="${brVert(jd, .6)}"/><path d="M70 176 L136 176 L126 184 L66 184Z" fill="${brShade(j, .1)}"/>
      <g class="br-head" style="${brO(140, 160)}">
        <path d="M140 162 Q132 124 150 100" stroke="#ecebe4" stroke-width="18" fill="none" stroke-linecap="round"/>${brHi("M140 158 Q132 124 150 102", "#ecebe4", 18)}
        <path d="M136 150 Q132 128 142 110" stroke="#dcdcd4" stroke-width="2" fill="none"/>
        <ellipse cx="158" cy="94" rx="20" ry="16" fill="${brBall("#ecebe4", .6)}"/>
        <path d="M174 92 Q196 94 198 100 Q190 106 174 104Z" fill="#f29a2e"/><path d="M174 99 Q188 100 196 100" stroke="#c97a1e" stroke-width="1.6"/>
        <path d="M172 88 Q176 82 182 86 Q178 92 172 92Z" fill="#f29a2e"/>
        ${brFace({ lx: 152, rx: 166, y: 90, r: 5.6, p: 2.8, noMouth: true, bg: 3, brow: "#3a3a3a", sweatX: 176 })}
      </g>
    </g>`;
  },
  fx: () => `<g class="br-flame" style="${brO(10, 170)}"><path d="M12 162 Q-20 170 -40 170 Q-20 172 12 178Z" fill="#ffb02e"/><path d="M12 165 Q-8 170 -22 170 Q-8 172 12 175Z" fill="#fff3a0"/></g>
    <path class="br-speed" d="M2 120 H30 M-6 214 H22 M10 236 H36" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".85"/>`
}
];

/* 選角畫面的順序（先放最有名的） */
const BR_ORDER = ["tung", "tral", "bal", "ass", "lir", "chi", "bomb", "pat", "tri", "tru", "bon", "fri", "vac", "udi", "goo"];
function brCharSVG(id, opt) { const c = BR_CHARS.find(x => x.id === id); return c ? brSVG(c, opt) : ""; }
