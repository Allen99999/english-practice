/* 角色系列原型：童話（小王子、小紅帽、灰姑娘、白雪公主、小美人魚），各 2 版（2026-12-14）
   A 版＝水彩墨線繪本（咖啡色墨線＋水彩暈染、邊緣顏料堆積）；B 版＝剪紙水粉（沒有線、平塗、幾何、圖案裝飾）。
   動畫先不做。共用 brainrot.js 的 brSVG／brDef／brShade／brO，名稱一律 ft／FT 開頭（lab 全域變數不能和其他檔重複）。
   避開近代電影版造型：灰姑娘不用藍禮服、白雪不用藍黃裙＋紅蝴蝶結、美人魚不用紅髮綠尾巴。 */

const FT_INK = "#3b2a22", FT_SK = "#f6d8c2", FT_SKB = "#fbdfcb";

/* ---- A 版：水彩 ---- */
function ftG(c, k = .16) {
  return brDef("ftg" + c + k, id => `<linearGradient id="${id}" x1=".15" y1="0" x2=".75" y2="1"><stop offset="0" stop-color="${brShade(c, k)}"/><stop offset=".6" stop-color="${c}"/><stop offset="1" stop-color="${brShade(c, -k)}"/></linearGradient>`);
}
/* 一塊水彩：漸層底色＋邊緣顏料堆積（半透明深色粗線）＋墨線 */
const ftA = (d, c, sw = 1.4) => `<path d="${d}" fill="${ftG(c)}"/><path d="${d}" fill="none" stroke="${brShade(c, -.32)}" stroke-width="3.6" opacity=".26" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${FT_INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
const ftAe = (cx, cy, rx, ry, c, sw = 1.4) => ftA(`M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`, c, sw);
const ftL = (d, sw = 1.2, c = FT_INK, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
/* ---- B 版：剪紙平塗 ---- */
const ftB = (d, c, op) => `<path d="${d}" fill="${c}"${op ? ` opacity="${op}"` : ""}/>`;
const ftBe = (cx, cy, rx, ry, c, op) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"${op ? ` opacity="${op}"` : ""}/>`;

const ftStar = (x, y, s, c, st) => { const d = `M${x} ${y - s}Q${x + s * .18} ${y - s * .18} ${x + s} ${y}Q${x + s * .18} ${y + s * .18} ${x} ${y + s}Q${x - s * .18} ${y + s * .18} ${x - s} ${y}Q${x - s * .18} ${y - s * .18} ${x} ${y - s}Z`;
  return st === "A" ? `<path d="${d}" fill="${c}" stroke="${FT_INK}" stroke-width=".9" stroke-linejoin="round"/>` : ftB(d, c); };
const ftStar5 = (x, y, r, c) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? "L" : "M") + (x + rr * Math.cos(a)).toFixed(1) + " " + (y + rr * Math.sin(a)).toFixed(1); } return ftB(d + "Z", c); };
const ftHeart = (x, y, s, c) => ftB(`M${x} ${y + s * .9}C${x - s * 1.4} ${y - s * .1} ${x - s * .7} ${y - s * 1.1} ${x} ${y - s * .35}C${x + s * .7} ${y - s * 1.1} ${x + s * 1.4} ${y - s * .1} ${x} ${y + s * .9}Z`, c);

/* 臉：兩種畫風，五種表情（idle／happy／sad／wow／star，和其他角色一樣用 data-expr 切換） */
function ftFace(st, cx, cy, o = {}) {
  const A = st === "A", ink = A ? FT_INK : "#2a1d1a", lip = o.lip || (A ? "#b5473f" : "#d23a4a"), dx = o.dx || 7.5, ey = cy + (o.ey ?? 1), my = cy + (o.my ?? 11);
  const L = cx - dx, R = cx + dx;
  const cheek = A ? `<ellipse cx="${L - 4.5}" cy="${ey + 7}" rx="4.4" ry="2.8" fill="#ee7f7f" opacity=".38"/><ellipse cx="${R + 4.5}" cy="${ey + 7}" rx="4.4" ry="2.8" fill="#ee7f7f" opacity=".38"/>`
    : `<circle cx="${L - 4}" cy="${ey + 7}" r="4.2" fill="#ff8fa3" opacity=".7"/><circle cx="${R + 4}" cy="${ey + 7}" r="4.2" fill="#ff8fa3" opacity=".7"/>`;
  const eye = (x, dy = 0, s = 1, side = 1) => A
    ? `<ellipse cx="${x}" cy="${ey + dy}" rx="${2.1 * s}" ry="${2.8 * s}" fill="${ink}"/><circle cx="${x + .7}" cy="${ey + dy - 1}" r="${.75 * s}" fill="#fff"/>`
    : `<circle cx="${x}" cy="${ey + dy}" r="${2.2 * s}" fill="${ink}"/><path d="M${x + side * 2} ${ey + dy - 1.4}l${side * 2.2} -1.8M${x + side * 2.3} ${ey + dy}l${side * 2.6} -.4" stroke="${ink}" stroke-width="1" stroke-linecap="round"/>`;
  const brow = (dl, dr) => A ? ftL(`M${L - 3.4} ${ey - 6 + dl}Q${L} ${ey - 7.6 + dl * .5} ${L + 3.4} ${ey - 6.2}M${R - 3.4} ${ey - 6.2}Q${R} ${ey - 7.6 + dr * .5} ${R + 3.4} ${ey - 6 + dr}`, 1.1, o.brow || ink, .8) : "";
  const open = `<path d="M${cx - 4.2} ${my - .5}Q${cx} ${my + 6.5} ${cx + 4.2} ${my - .5}Z" fill="${lip}"/>`;
  const star = x => `<path transform="translate(${x} ${ey}) scale(.42)" d="m0-8 2.3 5 5.5.6-4 3.8 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.8 5.5-.6z" fill="#f2b632" stroke="${ink}" stroke-width="1.4"/>`;
  return `<g class="br-face">${cheek}
    <g class="ex ex-idle">${brow(0, 0)}${eye(L, 0, 1, -1)}${eye(R, 0, 1, 1)}${ftL(`M${cx - 3.4} ${my}Q${cx} ${my + 2.8} ${cx + 3.4} ${my}`, 1.5, lip)}</g>
    <g class="ex ex-happy">${ftL(`M${L - 3} ${ey + 1}Q${L} ${ey - 3} ${L + 3} ${ey + 1}M${R - 3} ${ey + 1}Q${R} ${ey - 3} ${R + 3} ${ey + 1}`, 1.6, ink)}${open}</g>
    <g class="ex ex-sad">${A ? ftL(`M${L - 3.4} ${ey - 7.5}L${L + 3} ${ey - 5.4}M${R - 3} ${ey - 5.4}L${R + 3.4} ${ey - 7.5}`, 1.1, ink, .8) : ""}${eye(L, 1, 1, -1)}${eye(R, 1, 1, 1)}${ftL(`M${cx - 3.4} ${my + 2}Q${cx} ${my - 1} ${cx + 3.4} ${my + 2}`, 1.5, lip)}</g>
    <g class="ex ex-wow">${brow(-2, -2)}${eye(L, 0, 1.3, -1)}${eye(R, 0, 1.3, 1)}<ellipse cx="${cx}" cy="${my + 1.5}" rx="2.4" ry="3.2" fill="${lip}"/></g>
    <g class="ex ex-star">${star(L)}${star(R)}${open}</g>
  </g>`;
}

/* 手臂：袖子一路畫到手腕，手是小圓（A 有墨線） */
function ftArm(st, x0, y0, x1, y1, sleeve, skin, w = 7.5, cls = "") {
  const mx = (x0 + x1) / 2 + (x1 < x0 ? -4 : 4), my = (y0 + y1) / 2, d = `M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}`;
  const g = cls === "l" ? `<g class="br-arml br-up" style="${brO(x0, y0)};--up:150deg">` : cls === "r" ? `<g class="br-armr br-wave" style="${brO(x0, y0)};--wv:-130deg">` : "<g>";
  return g + (st === "A"
    ? `<path d="${d}" stroke="${FT_INK}" stroke-width="${w + 2.6}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${sleeve}" stroke-width="${w}" fill="none" stroke-linecap="round"/><circle cx="${x1}" cy="${y1 + 1}" r="${w * .5}" fill="${skin}" stroke="${FT_INK}" stroke-width="1.2"/>`
    : `<path d="${d}" stroke="${sleeve}" stroke-width="${w}" fill="none" stroke-linecap="round"/><circle cx="${x1}" cy="${y1 + 1}" r="${w * .5}" fill="${skin}"/>`) + "</g>";
}
function ftLegs(st, top, sock, shoe, xs = [93, 107]) {
  return xs.map(x => st === "A"
    ? `<rect x="${x - 3.5}" y="${top}" width="7" height="${268 - top}" rx="3" fill="${sock}" stroke="${FT_INK}" stroke-width="1.2"/>${ftAe(x + (x < 100 ? -2 : 2), 270, 7, 4.2, shoe, 1.2)}`
    : `<rect x="${x - 3.5}" y="${top}" width="7" height="${268 - top}" rx="3" fill="${sock}"/><path d="M${x + (x < 100 ? -9 : -5)} 273Q${x + (x < 100 ? -9 : -5)} 265 ${x} 265Q${x + (x < 100 ? 5 : 9)} 265 ${x + (x < 100 ? 5 : 9)} 273Z" fill="${shoe}"/>`).join("");
}
const ftChain = (pts, rx, ry, c, st) => pts.map(([x, y]) => st === "A" ? ftAe(x, y, rx, ry, c, 1.1) : ftBe(x, y, rx, ry, c)).join("");
const ftBody = (inner, h = 266) => `<g class="br-body" style="${brO(100, h)}">${inner}</g>`;
const ftHead = (inner, y = 110) => `<g class="br-head" style="${brO(100, y)}">${inner}</g>`;

const FT_CHARS = [
/* ---------------- 小王子 ---------------- */
{ id: "lp-1", name: "小王子 1・水彩繪本", zh: "The Little Prince", what: "站在自己的小星球 B612 上，旁邊是玫瑰和小火山，黃圍巾被風吹起來", shadow: 34,
  draw: () => { const g = "#6c9c4e", sk = FT_SK, gold = "#f0c44c";
    return `${ftStar(36, 70, 6, "#f7e08a", "A")}${ftStar(166, 150, 4.5, "#f7e08a", "A")}${ftStar(30, 168, 3.5, "#f7e08a", "A")}${ftStar(170, 56, 3.5, "#f7e08a", "A")}
    ${ftAe(100, 252, 34, 30, "#d9b37a")}${ftAe(84, 262, 6, 3.4, "#bb9058", 1)}${ftAe(112, 272, 4.5, 2.4, "#bb9058", 1)}${ftAe(121, 252, 3.4, 2, "#bb9058", 1)}${ftAe(72, 246, 2.6, 1.6, "#bb9058", 1)}
    ${ftA("M125 239 L130 229 L139 230 L143 245Z", "#8f6a4a", 1.2)}${ftL("M134 227 q-3 -4 1 -8 q4 -4 0 -8", 1.1, "#9a8a80", .8)}
    ${ftL("M76 233 Q72 224 75 214", 1.4, "#4a7a34")}${ftA("M73 224 Q66 222 66 216 Q72 216 74 222Z", "#6fa24e", 1)}${ftA("M69 213 Q70 203 75 206 Q80 202 81 212 Q76 219 69 213Z", "#d8343f", 1.2)}${ftL("M73 209 Q75 212 78 208", .9, FT_INK, .7)}
    ${ftBody(`
      ${ftLegs("A", 202, g, "#6a4a30", [95, 105]).replace(/268/g, "222").replace(/cy="270"/g, 'cy="223"')}
      ${ftA("M88 118 L112 118 L116 150 L123 204 Q100 211 77 204 L84 150Z", g)}
      ${ftL("M100 122 L100 207", 1, FT_INK, .55)}${ftA("M84.6 147 L115.4 147 L116 153 L84 153Z", "#c98f3a", 1.1)}
      ${ftA("M78 204 Q100 211 122 204 L122.6 199 Q100 206 77.4 199Z", "#4f7f3a", 1)}
      ${ftArm("A", 86, 124, 78, 170, g, sk, 7.5, "l")}${ftArm("A", 114, 124, 124, 168, g, sk, 7.5, "r")}
      ${ftA("M108 117 C124 116 142 100 166 102 C156 108 151 112 160 117 C144 121 128 126 110 126Z", gold)}
      ${ftA("M88 113 Q100 121 112 113 L113 120 Q100 128 87 120Z", gold)}
      ${ftHead(`${ftAe(100, 96, 19, 20, sk)}
        ${ftA("M80 96 C77 85 80 77 85 72 L87 80 C89 70 94 66 99 61 L100 71 C104 64 110 63 117 65 L113 73 C119 74 123 81 122 89 L118 85 C119 90 121 93 120 98 C114 88 106 84 100 86 C92 84 85 89 80 96Z", gold)}
        ${ftFace("A", 100, 97, { my: 10 })}`)}`)}`; } },
{ id: "lp-2", name: "小王子 2・剪紙童話", zh: "The Little Prince", what: "長大衣、金色肩章，手上拿著一朵玫瑰，身邊有星星", shadow: 44,
  draw: () => { const g = "#2f7d5b", sk = FT_SKB, gold = "#f6c945";
    return `${ftStar5(40, 64, 8, gold)}${ftStar5(164, 70, 6, gold)}${ftStar5(30, 150, 5, gold)}${ftStar5(170, 186, 7, gold)}${ftStar5(150, 40, 4, gold)}
    ${ftBody(`
      ${ftLegs("B", 236, "#24563f", "#5a3a2a")}
      ${ftB("M91 118 C76 116 58 104 32 108 C42 112 46 117 38 123 C56 125 74 127 92 127Z", gold)}
      ${ftB("M86 114 L114 114 L131 238 Q100 246 69 238Z", g)}${ftB("M94 114 L106 114 L100 142Z", "#fdf6e3")}
      ${ftB("M100 142 L100 240", g)}${ftB("M99 142 L101 142 L101 241 L99 241Z", "#24563f")}
      ${[152, 168, 184, 200].map(y => `<circle cx="104" cy="${y}" r="2.4" fill="${gold}"/>`).join("")}
      ${ftB("M70 232 Q100 241 130 232 L131 238 Q100 246 69 238Z", "#24563f")}
      ${ftStar5(88, 136, 5, gold)}
      ${ftArm("B", 86, 123, 70, 168, g, sk, 8, "l")}
      <g class="br-armr br-wave" style="${brO(114, 123)};--wv:-130deg">${ftArm("B", 114, 123, 132, 150, g, sk, 8)}
        ${ftL("M134 152 L140 124", 1.8, "#3a8a4a")}${ftB("M137 138 Q146 134 148 140 Q141 142 137 138Z", "#3a8a4a")}
        <circle cx="141" cy="119" r="7" fill="#e63946"/><circle cx="139" cy="116" r="4" fill="#b81f30"/><path d="M135 121 Q141 126 147 121" stroke="#b81f30" stroke-width="1.4" fill="none"/></g>
      ${ftB("M76 119 Q86 108 96 117 L95 122 L77 124Z", gold)}${ftB("M124 119 Q114 108 104 117 L105 122 L123 124Z", gold)}
      ${[78, 82, 86, 90, 94].map(x => `<rect x="${x - .6}" y="122" width="1.2" height="5" fill="${gold}"/>`).join("")}${[106, 110, 114, 118, 122].map(x => `<rect x="${x - .6}" y="122" width="1.2" height="5" fill="${gold}"/>`).join("")}
      ${ftB("M88 111 Q100 119 112 111 L113 118 Q100 126 87 118Z", gold)}
      ${ftHead(`<circle cx="100" cy="92" r="19" fill="${sk}"/>
        ${[[84, 82, 9], [92, 72, 10], [104, 70, 10], [115, 78, 9], [119, 89, 6], [81, 92, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${gold}"/>`).join("")}
        ${ftB("M95 66 L100 51 L105 66Z", gold)}${ftB("M86 72 L84 60 L93 68Z", gold)}${ftB("M112 68 L118 58 L117 72Z", gold)}
        ${ftB("M84 88 Q92 80 100 83 Q108 80 116 88 Q108 85 100 87 Q92 85 84 88Z", "#e0a92e")}
        ${ftFace("B", 100, 94, { my: 10 })}`)}`)}`; } },

/* ---------------- 小紅帽 ---------------- */
{ id: "rrh-1", name: "小紅帽 1・水彩繪本", zh: "Little Red Riding Hood", what: "紅色斗篷戴著兜帽、兩條辮子，提著蓋了格子布的籃子，手上一朵小雛菊", shadow: 50,
  draw: () => { const red = "#c23b30", sk = FT_SK, hair = "#7a4a2c";
    return `${ftLegs("A", 226, "#f3ede2", "#5b3a2a")}
    ${ftBody(`
      ${ftA("M100 56 C74 56 64 78 66 100 C62 140 52 188 46 228 Q100 242 154 228 C148 188 138 140 134 100 C136 78 126 56 100 56Z", red)}
      ${ftA("M88 114 L112 114 L116 150 L130 226 Q100 234 70 226 L84 150Z", "#4d6b9c")}
      ${ftA("M86 150 Q100 155 114 150 L121 218 Q100 225 79 218Z", "#f7f1e4")}
      ${ftL("M80 218 q3 4 6 1 q3 4 6 1 q3 4 6 1 q3 4 6 1 q3 4 6 1 q3 4 6 0 q3 4 6 -1", .9, FT_INK, .5)}
      ${ftA("M90 114 L110 114 L111 124 L89 124Z", "#f7f1e4", 1.1)}${ftA("M89 124 L111 124 L113 149 Q100 153 87 149Z", "#3a3040")}
      ${ftL("M96 128 L104 133 M104 128 L96 133 M96 137 L104 142 M104 137 L96 142", .9, "#f0e6d2")}
      ${ftA("M78 100 C74 140 62 190 56 228 Q68 232 78 230 C82 182 86 142 92 112Z", red)}
      ${ftA("M122 100 C126 140 138 190 144 228 Q132 232 122 230 C118 182 114 142 108 112Z", red)}
      ${ftChain([[82, 104], [81, 112], [80, 120], [80, 128]], 4.2, 4.8, hair, "A")}${ftChain([[118, 104], [119, 112], [120, 120], [120, 128]], 4.2, 4.8, hair, "A")}
      ${ftAe(80, 134, 3, 2.4, red, 1)}${ftAe(120, 134, 3, 2.4, red, 1)}
      ${ftL("M46 170 Q62 132 80 170", 3.4, "#8a5a2c")}
      ${ftArm("A", 85, 122, 64, 146, "#f7f1e4", sk, 7, "l")}
      ${ftA("M44 168 L82 168 L77 193 Q63 199 49 193Z", "#c58c4c")}${ftL("M47 176 H79 M49 184 H77 M56 169 L55 195 M64 169 V197 M72 169 L73 195", .8, "#7a5026", .6)}
      ${ftA("M45 169 Q52 158 62 162 Q72 156 81 169Z", "#f3ede2", 1.1)}${ftL("M52 166 l3 -2 M60 165 l3 -2 M68 165 l3 -2 M75 166 l3 -2", 1.6, red, .8)}
      ${ftArm("A", 115, 122, 131, 166, "#f7f1e4", sk, 7, "r")}
      ${ftL("M132 166 L138 140", 1.3, "#5a8a3a")}${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="${139 + 4 * Math.cos(a * Math.PI / 180)}" cy="${137 + 4 * Math.sin(a * Math.PI / 180)}" rx="2.6" ry="1.6" transform="rotate(${a} ${139 + 4 * Math.cos(a * Math.PI / 180)} ${137 + 4 * Math.sin(a * Math.PI / 180)})" fill="#fff" stroke="${FT_INK}" stroke-width=".7"/>`).join("")}<circle cx="139" cy="137" r="2" fill="#f2c24a" stroke="${FT_INK}" stroke-width=".7"/>
      ${ftHead(`${ftAe(100, 88, 20, 21, sk)}
        ${ftA("M81 87 C82 71 92 67 100 67 C108 67 118 71 119 87 C112 78 106 77 100 80 C94 77 88 78 81 87Z", hair)}
        <path d="M75 106 C70 74 86 60 100 60 C114 60 130 74 125 106" fill="none" stroke="${FT_INK}" stroke-width="10.6" stroke-linecap="round"/><path d="M75 106 C70 74 86 60 100 60 C114 60 130 74 125 106" fill="none" stroke="${red}" stroke-width="8"/>
        ${ftL("M78 96 C76 76 88 64 100 64", 1.4, "#e86a5a", .7)}
        ${ftFace("A", 100, 89)}`)}
      ${ftA("M100 113 L89 107 L89 119Z", red, 1.1)}${ftA("M100 113 L111 107 L111 119Z", red, 1.1)}${ftAe(100, 113, 2.6, 2.6, red, 1.1)}${ftL("M99 115 L95 125 M101 115 L105 125", 2, red)}`)}`; } },
{ id: "rrh-2", name: "小紅帽 2・剪紙童話", zh: "Little Red Riding Hood", what: "三角形紅斗篷、黃色點點洋裝，提著一籃花；後面的大野狼偷偷探頭", shadow: 50,
  draw: () => { const R = "#d7263d", Rd = "#a51c30", sk = FT_SKB, W = "#7d8ca8";
    return `${ftB("M136 114 L139 92 L151 108Z", W)}${ftB("M152 106 L163 88 L167 112Z", W)}${ftB("M139 108 L140 98 L147 106Z", "#e8a0a8")}${ftB("M156 104 L162 94 L164 108Z", "#e8a0a8")}
    ${ftBe(150, 124, 20, 16, W)}${ftB("M150 127 Q170 122 177 133 Q165 142 150 138Z", "#a9b6cc")}<circle cx="176" cy="131" r="3.2" fill="#2a2533"/>
    ${ftBe(145, 119, 3.6, 3, "#ffd34d")}${ftBe(157, 118, 3.6, 3, "#ffd34d")}<rect x="144.3" y="116.6" width="1.4" height="4.8" fill="#2a2533"/><rect x="156.3" y="115.6" width="1.4" height="4.8" fill="#2a2533"/>
    ${ftB("M140 114 L150 116 M152 115 L162 112", "none")}<path d="M140 113 L150 116 M152 115 L162 111" stroke="#2a2533" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M155 138 Q164 143 173 137" stroke="#2a2533" stroke-width="1.5" fill="none"/>${ftB("M158 139 L160 143 L162 140Z", "#fff")}${ftB("M166 140 L168 143.5 L170 139.5Z", "#fff")}
    ${ftLegs("B", 228, "#2d2a3a", R)}
    ${ftBody(`
      ${ftB("M100 52 C80 52 70 74 74 96 L46 232 Q100 246 154 232 L126 96 C130 74 120 52 100 52Z", R)}
      ${ftB("M46 232 Q100 246 154 232 L152.4 224 Q100 238 47.6 224Z", Rd)}
      ${[54, 66, 78, 90, 100, 110, 122, 134, 146].map((x, i) => `<circle cx="${x}" cy="${231 + (x - 100) * (x - 100) * -.0011 + 3.6}" r="1.4" fill="#fff"/>`).join("")}
      ${ftBe(100, 86, 25, 27, Rd)}
      ${ftB("M88 112 L112 112 L127 230 Q100 238 73 230Z", "#f5c33b")}
      ${[[92, 130], [106, 134], [99, 148], [86, 158], [112, 156], [94, 170], [108, 176], [82, 190], [100, 192], [116, 198], [90, 212], [108, 216], [78, 222], [122, 222]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`).join("")}
      ${ftB("M77 98 L50 230 Q60 234 70 234 L90 116Z", R)}${ftB("M123 98 L150 230 Q140 234 130 234 L110 116Z", R)}
      <circle cx="94" cy="114" r="6" fill="#fff"/><circle cx="106" cy="114" r="6" fill="#fff"/>
      ${ftArm("B", 86, 122, 68, 168, "#f5c33b", sk, 8, "l")}
      <g class="br-armr br-wave" style="${brO(114, 122)};--wv:-130deg">
        <path d="M116 186 Q134 154 152 186" stroke="#c4833a" stroke-width="3.6" fill="none"/>${ftArm("B", 114, 122, 133, 168, "#f5c33b", sk, 8)}
        ${ftB("M114 184 L154 184 L150 202 Q134 210 118 202Z", "#e0a458")}${ftB("M115.6 190 L152.4 190 L151.4 195 L116.6 195Z", "#c4833a")}
        ${ftBe(122, 182, 5, 3, "#5aa05a")}${ftBe(146, 182, 5, 3, "#5aa05a")}
        <circle cx="124" cy="177" r="6" fill="#ff8fab"/><circle cx="124" cy="177" r="2" fill="#fff"/><circle cx="136" cy="174" r="6.4" fill="#fff"/><circle cx="136" cy="174" r="2.2" fill="#f5c33b"/><circle cx="147" cy="178" r="5" fill="#9ad0ff"/><circle cx="147" cy="178" r="1.8" fill="#fff"/></g>
      ${ftHead(`<circle cx="100" cy="87" r="19.5" fill="${sk}"/>
        ${ftBe(82, 97, 6, 10, "#4a2a1c")}${ftBe(118, 97, 6, 10, "#4a2a1c")}
        ${ftB("M80.5 89 C80 71 90 65 100 65 C110 65 120 71 119.5 89 L114 82 L108 88 L102 82 L96 88 L90 82 L85 88Z", "#4a2a1c")}
        ${ftFace("B", 100, 90)}`)}`)}`; } },

/* ---------------- 灰姑娘 ---------------- */
{ id: "cin-1", name: "灰姑娘 1・水彩繪本", zh: "Cinderella", what: "玫瑰銀色的舞會禮服、盤髮戴小皇冠，裙襬下露出一隻玻璃鞋", shadow: 58,
  draw: () => { const sk = FT_SK, hair = "#e2b048", pink = "#e7b9cc";
    return `${ftBody(`
      ${ftAe(100, 84, 24, 23, hair)}
      ${ftA("M86 144 Q100 150 114 144 C130 170 150 216 158 254 Q100 270 42 254 C50 216 70 170 86 144Z", pink)}
      ${ftL("M60 230 Q66 196 84 160 M140 230 Q134 196 116 160", 1, FT_INK, .35)}
      ${ftA("M86 146 Q100 152 114 146 C121 172 126 212 124 256 Q100 262 76 256 C74 212 79 172 86 146Z", "#f6dce7")}
      ${ftL("M44 253 q4 5 8 2 q4 5 8 2 q4 5 8 2 q4 5 8 3 q4 5 8 2 q4 5 8 2 q4 5 8 2 q4 5 8 1 q4 5 8 1 q4 5 8 -1 q4 5 8 -2 q4 5 8 -3 q4 5 8 -2 q4 5 8 -3", .9, FT_INK, .45)}
      ${ftA("M104 271 Q106 262 116 264 L128 268 Q129 275 118 275 L106 275Z", "#d4ecf8", 1.2)}${ftL("M109 266 Q115 265 123 269", 1, "#fff", .9)}${ftStar(132, 262, 3.4, "#fffbe8", "A")}
      ${[[66, 214, 3.4], [92, 236, 3], [112, 200, 2.6], [134, 224, 3.6], [84, 186, 2.4], [102, 170, 2.2], [124, 244, 2.4], [58, 244, 2.2], [146, 248, 2.4]].map(([x, y, s]) => ftStar(x, y, s, "#fffbe8", "A")).join("")}
      ${ftA("M88 116 Q100 121 112 116 L114 146 Q100 152 86 146Z", "#d9a3bb")}${ftL("M100 122 L100 147", .9, FT_INK, .4)}
      ${ftArm("A", 82, 124, 70, 168, "#fbf8f4", "#fbf8f4", 6.6, "l")}${ftArm("A", 118, 124, 130, 168, "#fbf8f4", "#fbf8f4", 6.6, "r")}
      ${ftAe(84, 119, 8, 6.5, "#f6dce7")}${ftAe(116, 119, 8, 6.5, "#f6dce7")}
      ${ftL("M93 112 Q100 117 107 112", 2.2, "#7d5aa6")}${ftAe(100, 116, 2, 2, "#cfe6f5", 1)}
      ${ftHead(`${ftAe(100, 90, 19, 20, sk)}
        ${ftAe(100, 64, 11, 9, hair)}
        ${ftA("M81 92 C79 74 90 68 100 68 C112 68 122 76 119 92 C114 80 104 76 96 80 C90 82 84 86 81 92Z", hair)}
        ${ftL("M81 94 q-3 6 0 12 M119 94 q3 6 0 12", 1.6, "#c98f2c")}
        ${ftA("M88 72 L91 63 L95 69 L100 59 L105 69 L109 63 L112 72 Q100 68 88 72Z", "#e6edf3", 1.1)}${ftAe(100, 66, 1.8, 1.8, "#7ab3e0", .8)}
        ${ftFace("A", 100, 91)}`)}`)}`; } },
{ id: "cin-2", name: "灰姑娘 2・剪紙童話", zh: "Cinderella", what: "還在做家事的灰姑娘：補丁裙子、頭巾、掃把，手上舉著玻璃鞋，腳邊是會變馬車的南瓜", shadow: 54,
  draw: () => { const sk = FT_SKB, hair = "#f0c75e", sc = "#5e8aa0";
    return `${ftLegs("B", 232, "#9a8f86", "#5a4436")}
    ${ftBody(`
      ${ftL("M60 98 L72 238", 4, "#a5734a")}${ftB("M63 232 L81 232 L88 264 L56 264Z", "#e6c15a")}${ftB("M62 230 L82 230 L82.6 236 L61.4 236Z", "#a5734a")}
      ${[62, 67, 72, 77, 82].map(x => `<path d="M${x} 238 L${x + (x - 72) * .35} 263" stroke="#c9a03e" stroke-width="1"/>`).join("")}
      ${ftB("M88 114 L112 114 L124 232 Q100 240 76 232Z", "#8b5e3c")}
      ${ftB("M88 150 L112 150 L118 226 Q100 232 82 226Z", "#efe6d4")}${ftB("M94 196 L106 196 L106 208 Q100 211 94 208Z", "#e0d3b8")}
      <rect x="112" y="170" width="9" height="10" fill="#c9874e" transform="rotate(8 116 175)"/><rect x="80" y="204" width="8" height="9" fill="#6f8f5f" transform="rotate(-10 84 208)"/>
      <rect x="112" y="170" width="9" height="10" fill="none" stroke="#fff6e0" stroke-width=".9" stroke-dasharray="2 1.6" transform="rotate(8 116 175)"/><rect x="80" y="204" width="8" height="9" fill="none" stroke="#fff6e0" stroke-width=".9" stroke-dasharray="2 1.6" transform="rotate(-10 84 208)"/>
      ${ftB("M89 114 Q100 124 111 114 L111 120 Q100 128 89 120Z", "#efe6d4")}
      ${ftArm("B", 86, 122, 67, 150, "#8b5e3c", sk, 8, "l")}
      <g class="br-armr br-wave" style="${brO(114, 122)};--wv:-130deg">${ftArm("B", 114, 122, 131, 142, "#8b5e3c", sk, 8)}
        ${ftB("M124 135 Q125 125 135 127 L147 133 Q148 140 137 140 L126 140Z", "#cfe9f7")}${ftB("M127 132 Q129 128 135 129", "none")}<path d="M127 133 Q129 129 135 130" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        ${ftStar(150, 122, 5, "#fff3b0", "B")}${ftStar(122, 120, 3.4, "#fff3b0", "B")}${ftStar(144, 146, 3, "#fff3b0", "B")}</g>
      ${ftHead(`<circle cx="100" cy="90" r="19" fill="${sk}"/>
        ${ftBe(83, 98, 5, 8, hair)}${ftBe(117, 98, 5, 8, hair)}
        ${ftB("M76 91 C75 66 89 59 100 59 C111 59 125 66 124 91 C116 80 108 78 100 79 C92 78 84 80 76 91Z", sc)}
        ${ftB("M83 86 Q92 79 100 80 Q108 79 117 86 Q108 83 100 84 Q92 83 83 86Z", hair)}
        ${[[88, 68], [100, 64], [112, 68], [94, 74], [106, 74], [84, 78], [116, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/>`).join("")}
        ${ftB("M120 84 L132 78 L130 90Z", sc)}${ftB("M121 87 L131 96 L124 98Z", sc)}
        ${ftBe(88, 101, 3.4, 2, "#8e8a8a", .5)}
        ${ftFace("B", 100, 91)}`)}`)}
    ${ftBe(150, 251, 22, 18, "#f28c28")}${ftBe(150, 251, 12, 18, "#f7a145")}${ftBe(150, 251, 4, 17, "#e07418")}
    ${ftB("M147 234 Q148 226 154 224 L156 227 Q151 229 151 235Z", "#5a7d3a")}<path d="M154 228 q8 -6 10 2 q1 6 -5 5" stroke="#5a7d3a" stroke-width="1.4" fill="none"/>
    ${ftStar(172, 232, 4.4, "#ffd66b", "B")}${ftStar(128, 236, 3, "#ffd66b", "B")}${ftStar(170, 262, 3, "#ffd66b", "B")}`; } },

/* ---------------- 白雪公主 ---------------- */
{ id: "sw-1", name: "白雪公主 1・水彩繪本", zh: "Snow White", what: "雪白的皮膚、烏黑長髮、紅唇；紅色絲絨斗篷配白毛領，手上拿著紅蘋果", shadow: 52,
  draw: () => { const sk = "#fcefe8", hair = "#1f1b24", red = "#9c2532", rd = "#b8303e";
    return `${ftLegs("A", 246, "#f3ede2", rd)}
    ${ftBody(`
      ${ftA("M80 112 C70 150 58 210 52 252 Q100 266 148 252 C142 210 130 150 120 112Z", red)}
      ${ftA("M79 92 C74 120 74 152 80 170 Q100 178 120 170 C126 152 126 120 121 92Z", hair)}
      ${ftA("M88 116 L112 116 L118 150 L132 252 Q100 262 68 252 L82 150Z", "#f8f4ec")}
      ${ftA("M70 236 Q100 246 130 236 L132 252 Q100 262 68 252Z", rd, 1.2)}
      ${[76, 88, 100, 112, 124].map(x => ftHeart(x, 246 + Math.abs(x - 100) * -.08, 2.6, "#f8f4ec")).join("")}
      ${[160, 176, 192, 208, 224].map(y => ftHeart(100, y, 2.2, rd)).join("")}
      ${ftA("M89 120 L111 120 L113 150 Q100 155 87 150Z", rd)}${ftL("M96 126 L104 131 M104 126 L96 131 M96 136 L104 141 M104 136 L96 141", .9, "#f2c86a")}
      ${ftA("M84 116 C78 160 70 210 66 252 Q72 256 78 255 C80 210 84 160 90 120Z", red)}${ftA("M116 116 C122 160 130 210 134 252 Q128 256 122 255 C120 210 116 160 110 120Z", red)}
      ${ftArm("A", 84, 124, 74, 170, "#f8f4ec", sk, 7, "l")}
      <g class="br-armr br-wave" style="${brO(116, 124)};--wv:-130deg">${ftArm("A", 116, 124, 131, 160, "#f8f4ec", sk, 7)}
        ${ftAe(137, 157, 9, 8.6, "#d32f3a")}${ftL("M137 149 Q138 145 140 143", 1.3, "#5a3a22")}${ftA("M139 146 Q146 141 148 146 Q143 149 139 146Z", "#5f9a40", 1)}${ftL("M132 153 Q133 151 135 151", 1.6, "#fff", .8)}</g>
      ${ftA("M80 112 Q100 126 120 112 Q123 122 112 127 Q100 131 88 127 Q77 122 80 112Z", "#fbf8f3")}
      ${[[86, 120], [96, 125], [106, 125], [115, 120]].map(([x, y]) => `<path d="M${x} ${y} l.8 3" stroke="${FT_INK}" stroke-width="1.6" stroke-linecap="round"/>`).join("")}
      ${ftHead(`${ftAe(100, 90, 19, 20, sk)}
        ${ftA("M80 98 C77 74 89 66 100 66 C111 66 123 74 120 98 C117 83 109 75 100 74 C91 75 83 83 80 98Z", hair)}${ftL("M100 66 L100 74", 1, "#4a4456")}
        ${ftL("M83 80 Q100 70 117 80", 1.6, "#d9a83a")}${ftAe(100, 73.6, 2.2, 2.2, "#d32f3a", .9)}
        ${ftFace("A", 100, 91, { lip: "#c22c3a" })}`)}`)}`; } },
{ id: "sw-2", name: "白雪公主 2・剪紙童話", zh: "Snow White", what: "黑髮編成髮冠和一條長辮，白裙上有紅色愛心花紋，手上停著小藍鳥、拿著蘋果", shadow: 48,
  draw: () => { const sk = "#fff1ea", hair = "#1b1b2a", R = "#d7263d";
    return `${ftLegs("B", 234, "#fbf8f3", R)}
    ${ftBody(`
      ${ftB("M86 140 L114 140 L131 238 Q100 247 69 238Z", "#fbf8f3")}
      ${ftB("M71 226 Q100 234 129 226 L131 238 Q100 247 69 238Z", R)}
      ${[78, 89, 100, 111, 122].map(x => ftHeart(x, 233.5 + Math.abs(x - 100) * -.06, 2.4, "#fbf8f3")).join("")}
      ${[[92, 156], [108, 160], [100, 176], [86, 190], [114, 194], [96, 206], [106, 216], [82, 214], [119, 214]].map(([x, y]) => ftHeart(x, y, 2.6, R)).join("")}
      ${ftB("M88 114 L112 114 L114 142 L86 142Z", R)}<path d="M95 120 L105 124 L95 128 L105 132 L95 136 L105 140" stroke="#fff" stroke-width="1.2" fill="none"/>
      <circle cx="85" cy="119" r="8" fill="#fbf8f3"/><circle cx="115" cy="119" r="8" fill="#fbf8f3"/>
      <g class="br-arml br-up" style="${brO(86, 124)};--up:150deg">${ftArm("B", 86, 124, 68, 148, "#fbf8f3", sk, 7)}
        ${ftB("M54 140 L46 136 L50 144Z", "#3b6fb5")}${ftBe(62, 141, 8.5, 6, "#4f8fd8")}<circle cx="69" cy="136" r="4.6" fill="#4f8fd8"/>${ftB("M73 135 L78 136.5 L73 138Z", "#f5a623")}
        ${ftB("M58 139 Q64 134 68 141 Q62 144 58 139Z", "#3b6fb5")}<circle cx="70" cy="135" r="1" fill="#1b1b2a"/>${ftBe(63, 144.6, 4, 2.2, "#f2f6ff")}</g>
      ${ftArm("B", 114, 124, 130, 170, "#fbf8f3", sk, 7, "r")}
      <circle cx="134" cy="173" r="8.6" fill="#e63946"/>${ftB("M134 165 Q140 160 143 164 Q138 167 134 165Z", "#4c9a4a")}<path d="M134 165 L133 161" stroke="#5a3a22" stroke-width="1.3"/><circle cx="131" cy="170" r="1.8" fill="#fff" opacity=".7"/>
      ${ftChain([[116, 108], [117, 116], [118, 124], [118, 132], [119, 140], [119, 148]], 4.4, 4.8, hair, "B")}${ftB("M115 152 L123 152 L121 158 L119 155 L117 158Z", R)}
      ${ftHead(`<circle cx="100" cy="89" r="23" fill="${hair}"/><circle cx="100" cy="91" r="18.5" fill="${sk}"/>
        ${ftB("M82 92 C81 78 90 72 100 72 C110 72 119 78 118 92 C114 83 107 80 100 84 C93 80 86 83 82 92Z", hair)}
        ${[[79, 84], [80, 75], [85, 68], [92, 64], [100, 62], [108, 64], [115, 68], [120, 75], [121, 84]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="3.6" transform="rotate(${-70 + i * 17.5} ${x} ${y})" fill="#2e2e44"/>`).join("")}
        ${ftB("M84 69 Q88 63 93 66 Q89 70 84 69Z", R)}<circle cx="88.6" cy="66.6" r="1.4" fill="#fff"/>
        ${ftFace("B", 100, 92, { lip: "#d7263d" })}`)}`)}`; } },

/* ---------------- 小美人魚 ---------------- */
{ id: "mm-1", name: "小美人魚 1・水彩繪本", zh: "The Little Mermaid", what: "安徒生原著：淡金色長髮戴白百合花環、珍珠項鍊，藍綠到紫的魚尾，身邊冒泡泡", shadow: 54,
  draw: () => { const sk = FT_SK, hair = "#efd486";
    const tail = brDef("ftmt1", id => `<linearGradient id="${id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#6cc4cf"/><stop offset=".55" stop-color="#5a9fd0"/><stop offset="1" stop-color="#8a76cc"/></linearGradient>`);
    const td = "M86 150 C80 190 84 228 102 252 C114 266 136 268 150 258 C156 254 154 246 146 246 C134 248 124 244 120 232 C114 214 118 186 114 150Z";
    return `${[[42, 92, 6], [34, 120, 4], [160, 74, 5], [168, 100, 3.2], [48, 150, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e8f6fb" fill-opacity=".5" stroke="#5a8aa8" stroke-width="1"/><path d="M${x - r * .5} ${y - r * .2} q${r * .2} ${-r * .4} ${r * .55} ${-r * .45}" stroke="#fff" stroke-width="1" fill="none"/>`).join("")}
    ${ftBody(`
      ${ftA("M80 84 C68 110 64 150 70 176 Q76 186 66 194 Q84 194 88 176 L86 120 L114 120 L112 176 Q116 194 134 194 Q124 186 130 176 C136 150 132 110 120 84Z", hair)}
      ${ftA("M146 250 C154 230 170 222 182 226 C174 234 168 242 166 251 C174 253 184 262 184 274 C172 270 158 264 148 258Z", "#a596e2")}
      ${ftL("M150 252 L176 230 M151 255 L170 246 M152 257 L178 268", .9, FT_INK, .35)}
      <path d="${td}" fill="${tail}"/><path d="${td}" fill="none" stroke="#3c5a8a" stroke-width="3.6" opacity=".22"/>
      ${[[92, 166], [104, 166], [98, 176], [90, 186], [104, 186], [97, 196], [91, 206], [106, 206], [99, 216], [106, 226], [114, 236], [118, 248], [130, 252]].map(([x, y]) => `<path d="M${x - 4} ${y} q4 4 8 0" stroke="#fff" stroke-width="1.1" fill="none" opacity=".55"/>`).join("")}
      <path d="${td}" fill="none" stroke="${FT_INK}" stroke-width="1.4" stroke-linejoin="round"/>
      ${ftA("M88 116 L112 116 L115 152 Q100 158 85 152Z", sk)}
      ${ftA("M87 128 Q100 134 113 128 L114 142 Q100 147 86 142Z", "#a6dcd2")}
      ${ftA("M85 149 Q100 155 115 149 L115.6 156 Q100 162 84.4 156Z", "#7fbfa8", 1.1)}${[88, 94, 100, 106, 112].map(x => `<circle cx="${x}" cy="${153.6 + Math.abs(x - 100) * -.06}" r="1.6" fill="#fff" stroke="${FT_INK}" stroke-width=".5"/>`).join("")}
      ${ftArm("A", 86, 124, 80, 102, sk, sk, 6.6, "l")}${ftArm("A", 114, 124, 124, 164, sk, sk, 6.6, "r")}
      ${[90, 94.5, 99, 103.5, 108].map((x, i) => `<circle cx="${x + 1}" cy="${118 + [0, 2.2, 3, 2.2, 0][i]}" r="1.7" fill="#fff" stroke="${FT_INK}" stroke-width=".6"/>`).join("")}
      ${ftHead(`${ftAe(100, 90, 19, 20, sk)}
        ${ftA("M80 94 C77 72 90 66 100 66 C112 66 123 74 120 94 C115 80 107 77 100 81 C93 76 85 81 80 94Z", hair)}
        ${[[83, 78, -40], [91, 70, -20], [101, 67, 0], [111, 70, 20], [118, 78, 40]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})">${ftA(`M${x} ${y - 6} Q${x + 4} ${y - 1} ${x} ${y + 2} Q${x - 4} ${y - 1} ${x} ${y - 6}Z`, "#fbfaf4", .8)}<circle cx="${x}" cy="${y - 1}" r="1" fill="#e8b93a"/></g>`).join("")}
        ${ftFace("A", 100, 91)}`)}`)}`; } },
{ id: "mm-2", name: "小美人魚 2・剪紙童話", zh: "The Little Mermaid", what: "深海藍的長髮綴著珍珠和海星髮夾，珊瑚粉魚尾有一排排魚鱗圖案，手上拿著海螺", shadow: 54,
  draw: () => { const sk = FT_SKB, hair = "#22325e", T = "#f28b82";
    const td = "M114 150 C120 190 116 228 98 252 C86 266 64 268 50 258 C44 254 46 246 54 246 C66 248 76 244 80 232 C86 214 82 186 86 150Z";
    return `${[[156, 92, 6], [166, 120, 4], [40, 74, 5], [32, 100, 3.2], [150, 156, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".75"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .3}" fill="#dff1ff"/>`).join("")}
    ${ftBody(`
      ${ftB("M80 84 C66 112 62 150 68 180 Q72 192 62 200 Q84 202 88 182 L86 120 L114 120 L112 182 Q116 202 138 200 Q128 192 132 180 C138 150 134 112 120 84Z", hair)}
      ${[[74, 130], [70, 160], [128, 140], [130, 168], [80, 184]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="#fff"/>`).join("")}
      ${ftB("M54 250 C46 230 30 222 18 226 C26 234 32 242 34 251 C26 253 16 262 16 274 C28 270 42 264 52 258Z", "#ffc7bd")}
      ${ftB(td, T)}
      ${[[[90, 166], [102, 166]], [[86, 180], [98, 180], [110, 180]], [[90, 194], [102, 194]], [[84, 208], [96, 208], [108, 208]], [[88, 222], [100, 222]], [[80, 236], [92, 236]], [[70, 248], [82, 246]], [[60, 256]]].flat().map(([x, y]) => `<path d="M${x - 5} ${y} a5 5 0 0 0 10 0Z" fill="#f9b3ab"/>`).join("")}
      ${ftB("M86 116 L114 116 L116 152 Q100 158 84 152Z", sk)}
      ${ftB("M87 128 Q100 134 113 128 L114 142 Q100 148 86 142Z", "#b59ad8")}${[92, 100, 108].map(x => `<circle cx="${x}" cy="${136 + (x === 100 ? 1.5 : 0)}" r="1.6" fill="#fff"/>`).join("")}
      ${ftB("M84.5 148 Q100 154 115.5 148 L116 155 Q100 161 84 155Z", "#ffd36e")}
      ${ftArm("B", 86, 124, 74, 166, sk, sk, 7, "l")}
      <g class="br-armr br-wave" style="${brO(114, 124)};--wv:-130deg">${ftArm("B", 114, 124, 128, 146, sk, sk, 7)}
        ${ftB("M124 146 C124 132 138 128 144 136 C150 144 144 154 136 154 L128 154Z", "#ffb4c8")}<path d="M131 148 C130 141 137 137 141 142 C143 146 139 149 136 147" stroke="#e07a9a" stroke-width="1.4" fill="none"/></g>
      ${ftHead(`<circle cx="100" cy="90" r="19" fill="${sk}"/>
        ${ftB("M80 94 C77 70 90 64 100 64 C111 64 123 70 120 94 C117 84 110 80 104 80 L98 86 L96 80 C88 80 83 86 80 94Z", hair)}
        ${[[86, 72], [96, 67], [108, 68]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join("")}
        ${ftStar5(117, 76, 7, "#ff9f6b")}<circle cx="117" cy="76" r="1.6" fill="#ffd0b0"/>
        ${ftFace("B", 100, 92)}`)}`)}`; } },
];
