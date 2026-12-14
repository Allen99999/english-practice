/* 角色系列：童話（2026-12-14 上線）。水彩繪本畫風：咖啡色墨線＋水彩暈染、邊緣顏料堆積。
   原型與落選的剪紙版在 lab/fairy.html。共用 brainrot.js 的 brSVG／brDef／brShade／brO，角色 push 進 BR_CHARS，存法和 brainrot 一樣（cfg.br）。
   名稱一律 ft／FT 開頭。角色 id 上線後不可改（存在學生的名片裡）。
   避開近代電影版造型：灰姑娘不用藍禮服、白雪不用藍黃裙＋紅蝴蝶結、美人魚不用紅髮綠尾巴。
   灰姑娘有兩種樣子：.ft-form1 女僕（平常）、.ft-form2 舞會禮服（只在專屬動作「變身」時出現，fairy.css）。 */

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


/* 通用的專屬動作：身邊冒出閃亮星星（每隻之後可以換成自己的動作） */
const ftSparkle = () => [[44, 80, 6], [156, 70, 5], [36, 170, 4.5], [166, 180, 6], [100, 40, 4]].map(([x, y, s], i) => `<g class="ft-spk" style="${brO(x, y)};--d:${(i * .08).toFixed(2)}s">${ftStar(x, y, s, i % 2 ? "#fff3b0" : "#ffe27a", "A")}</g>`).join("");

BR_CHARS.push(
{ id: "prince", name: "小王子", zh: "The Little Prince", what: "站在自己的小星球上，旁邊是玫瑰和小火山，黃圍巾被風吹起來", shadow: 34, sig: "看流星許願", sigMs: 2600, sigExpr: "star",
  fx: () => `<g class="ft-meteor"><path d="M-30 -14 L0 0" stroke="#fff6c8" stroke-width="3" stroke-linecap="round" opacity=".8" transform="translate(40 46)"/>${ftStar(40, 46, 6, "#ffe27a", "A")}</g>` + ftSparkle(),
  draw: () => { const g = "#6c9c4e", sk = FT_SK, gold = "#f0c44c";
    return `${ftStar(36, 70, 6, "#f7e08a", "A")}${ftStar(166, 150, 4.5, "#f7e08a", "A")}${ftStar(30, 168, 3.5, "#f7e08a", "A")}${ftStar(170, 56, 3.5, "#f7e08a", "A")}
    ${ftAe(100, 252, 34, 30, "#d9b37a")}${ftAe(84, 262, 6, 3.4, "#bb9058", 1)}${ftAe(112, 272, 4.5, 2.4, "#bb9058", 1)}${ftAe(121, 252, 3.4, 2, "#bb9058", 1)}${ftAe(72, 246, 2.6, 1.6, "#bb9058", 1)}
    ${ftA("M125 239 L130 229 L139 230 L143 245Z", "#8f6a4a", 1.2)}${ftL("M134 227 q-3 -4 1 -8 q4 -4 0 -8", 1.1, "#9a8a80", .8)}
    <g class="ft-rose" style="${brO(76, 233)}">${ftL("M76 233 Q72 224 75 214", 1.4, "#4a7a34")}${ftA("M73 224 Q66 222 66 216 Q72 216 74 222Z", "#6fa24e", 1)}${ftA("M69 213 Q70 203 75 206 Q80 202 81 212 Q76 219 69 213Z", "#d8343f", 1.2)}${ftL("M73 209 Q75 212 78 208", .9, FT_INK, .7)}</g>
    ${ftBody(`
      ${ftLegs("A", 202, g, "#6a4a30", [95, 105]).replace(/268/g, "222").replace(/cy="270"/g, 'cy="223"')}
      ${ftA("M88 118 L112 118 L116 150 L123 204 Q100 211 77 204 L84 150Z", g)}
      ${ftL("M100 122 L100 207", 1, FT_INK, .55)}${ftA("M84.6 147 L115.4 147 L116 153 L84 153Z", "#c98f3a", 1.1)}
      ${ftA("M78 204 Q100 211 122 204 L122.6 199 Q100 206 77.4 199Z", "#4f7f3a", 1)}
      ${ftArm("A", 86, 124, 78, 170, g, sk, 7.5, "l")}${ftArm("A", 114, 124, 124, 168, g, sk, 7.5, "r")}
      <g class="ft-scarf" style="${brO(110, 121)}">${ftA("M108 117 C124 116 142 100 166 102 C156 108 151 112 160 117 C144 121 128 126 110 126Z", gold)}</g>
      ${ftA("M88 113 Q100 121 112 113 L113 120 Q100 128 87 120Z", gold)}
      ${ftHead(`${ftAe(100, 96, 19, 20, sk)}
        ${ftA("M80 96 C77 85 80 77 85 72 L87 80 C89 70 94 66 99 61 L100 71 C104 64 110 63 117 65 L113 73 C119 74 123 81 122 89 L118 85 C119 90 121 93 120 98 C114 88 106 84 100 86 C92 84 85 89 80 96Z", gold)}
        ${ftFace("A", 100, 97, { my: 10 })}`)}`)}`; } },
{ id: "rrh", name: "小紅帽", zh: "Little Red Riding Hood", what: "紅斗篷戴兜帽、提著格子布籃子；腳邊的大野狼偷偷探頭", shadow: 54, sig: "大野狼出現！", sigMs: 2200, sigExpr: "wow",
  fx: () => brTxt(166, 208, 15, "GRR!", 8) + brTxt(128, 56, 22, "!", 10, "br-pop br-pop2"),
  draw: () => { const red = "#c23b30", sk = FT_SK, hair = "#7a4a2c";
    return `<g class="ft-wolf" style="${brO(150, 266)}">${ftA("M131 252 L133 232 L143 245Z", "#7d8a9c", 1.2)}${ftA("M149 243 L158 226 L162 249Z", "#7d8a9c", 1.2)}${ftA("M134 247 L134.6 238 L140 245Z", "#e2a0a6", .8)}
    ${ftAe(146, 254, 17, 13, "#8a97aa")}${ftA("M148 255 Q166 250 172 259 Q162 267 148 264Z", "#b5c0cf", 1.2)}${ftAe(171, 258, 2.8, 2.3, "#2a2533", 1)}
    ${ftAe(140, 250, 3.2, 2.6, "#f2c94a", .9)}${ftAe(151, 249, 3.2, 2.6, "#f2c94a", .9)}<rect x="139.4" y="247.8" width="1.3" height="4.4" fill="#2a2533"/><rect x="150.4" y="246.8" width="1.3" height="4.4" fill="#2a2533"/>
    ${ftL("M136 245 L144 247.4 M147 246.6 L155 244", 1.5)}${ftL("M154 263 Q161 266 168 262", 1.2)}<path d="M157 264 l1.4 2.8 l1.4 -2.4Z M163 264 l1.4 2.6 l1.4 -2.6Z" fill="#fff" stroke="${FT_INK}" stroke-width=".5"/>
    </g>${ftLegs("A", 226, "#f3ede2", "#5b3a2a")}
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
{ id: "cin", name: "灰姑娘", zh: "Cinderella", what: "還在做家事的灰姑娘：頭巾、補丁裙子、掃把，舉著玻璃鞋；專屬動作會變身成舞會禮服", shadow: 56,
  sig: "變身", sigMs: 3600, sigExpr: "star",
  draw: () => { const hair = "#e2b048", sc = "#5e8aa0", sk = FT_SK, pink = "#e7b9cc";
    return `<g class="ft-form1">${ftLegs("A", 232, "#b8aea4", "#5a4436")}
    ${ftBody(`
      ${ftL("M60 98 L72 238", 5, FT_INK)}${ftL("M60 98 L72 238", 2.8, "#a5734a")}
      ${ftA("M63 232 L81 232 L88 264 L56 264Z", "#e6c15a", 1.2)}${ftL("M66 238 L62 262 M70 238 L69 262 M74 238 L76 262 M78 238 L83 262", .8, "#a8802a", .7)}${ftA("M62 229 L82 229 L82.6 236 L61.4 236Z", "#a5734a", 1.1)}
      ${ftA("M88 114 L112 114 L124 232 Q100 240 76 232Z", "#8b5e3c")}
      ${ftA("M88 150 L112 150 L118 226 Q100 232 82 226Z", "#efe6d4")}${ftA("M94 196 L106 196 L106 208 Q100 211 94 208Z", "#e0d3b8", 1)}
      ${ftA("M112 169 L121 170.4 L119.6 180.6 L110.6 179.2Z", "#c9874e", 1)}${ftA("M80.6 203.6 L88.4 202.2 L90 211 L82 212.4Z", "#6f8f5f", 1)}
      ${ftL("M113.4 171.6 L119.4 172.6 L118.4 178.8 L112.2 177.8Z M82.2 205 L87.4 204 L88.4 209.6 L83.4 210.6Z", .7, "#fff6e0", .9).replace('fill="none"', 'fill="none" stroke-dasharray="1.6 1.4"')}
      ${ftA("M89 114 Q100 124 111 114 L111 120 Q100 128 89 120Z", "#efe6d4", 1.1)}
      ${ftArm("A", 86, 122, 67, 150, "#8b5e3c", FT_SK, 7.5, "l")}
      <g class="br-armr br-wave" style="${brO(114, 122)};--wv:-130deg">${ftArm("A", 114, 122, 131, 142, "#8b5e3c", FT_SK, 7.5)}
        ${ftA("M124 135 Q125 125 135 127 L147 133 Q148 140 137 140 L126 140Z", "#d4ecf8", 1.2)}${ftL("M127 133 Q129 129 135 130", 1.4, "#fff")}
        ${ftStar(150, 122, 4.6, "#fff3b0", "A")}${ftStar(121, 120, 3.2, "#fff3b0", "A")}${ftStar(145, 147, 2.8, "#fff3b0", "A")}</g>
      ${ftHead(`${ftAe(100, 90, 19, 20, FT_SK)}
        ${ftAe(83, 98, 4.6, 8, hair, 1.1)}${ftAe(117, 98, 4.6, 8, hair, 1.1)}
        ${ftA("M120 84 L133 78 L131 91Z", sc, 1.1)}${ftA("M121 87 L132 97 L124 99Z", sc, 1.1)}
        ${ftA("M76 91 C75 66 89 59 100 59 C111 59 125 66 124 91 C116 80 108 78 100 79 C92 78 84 80 76 91Z", sc)}
        ${[[88, 68], [100, 64], [112, 68], [94, 74], [106, 74], [84, 78], [116, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff" opacity=".9"/>`).join("")}
        ${ftA("M83 87 Q92 79 100 80 Q108 79 117 87 Q108 84 100 85 Q92 84 83 87Z", hair, 1)}
        ${ftAe(88, 101, 3.2, 1.8, "#9a9090", 0).replace(/stroke-width="0"/, 'stroke-width="0" opacity=".6"')}
        ${ftFace("A", 100, 91)}`)}`)}
    ${ftAe(150, 251, 22, 18, "#f28c28")}${ftL("M140 237 Q134 251 140 266 M160 237 Q166 251 160 266 M150 233 L150 269", 1, "#b85a12", .6)}
    ${ftA("M147 234 Q148 226 154 224 L156 227 Q151 229 151 235Z", "#5a7d3a", 1.1)}${ftL("M154 228 q8 -6 10 2 q1 6 -5 5", 1.3, "#5a7d3a")}</g><g class="ft-form2">${ftBody(`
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
        ${ftFace("A", 100, 91)}`)}`)}</g>`; },
  fx: () => `<circle class="ft-flash" style="${brO(100, 170)}" cx="100" cy="170" r="80" fill="${brDef("ftfl", id => `<radialGradient id="${id}"><stop offset="0" stop-color="#fffdf2"/><stop offset=".45" stop-color="#fff6d0" stop-opacity=".85"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></radialGradient>`)}"/>` + [[100, 60, 7], [150, 100, 5], [160, 170, 6], [140, 236, 5], [60, 236, 5], [40, 170, 6], [50, 100, 5], [100, 270, 4], [128, 72, 4], [72, 72, 4]].map(([x, y, s], i) => `<g class="ft-spk" style="${brO(x, y)};--d:${(i * .05).toFixed(2)}s">${ftStar(x, y, s, i % 2 ? "#fff3b0" : "#ffffff", "A")}</g>`).join("") },
{ id: "snow", name: "白雪公主", zh: "Snow White", what: "雪白的皮膚、烏黑長髮、紅唇，紅絲絨斗篷配白毛領，拿著紅蘋果", shadow: 52, sig: "咬一口蘋果就睡著", sigMs: 3200, sigExpr: "happy",
  fx: () => [[126, 86, 12, 0], [137, 72, 15, .35], [149, 58, 18, .7]].map(([x, y, z, d]) => `<text class="ft-z" style="${brO(x, y)};--d:${d}s" x="${x}" y="${y}" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="${z}" fill="#6a7fb8" stroke="#fff" stroke-width="2.4" paint-order="stroke">Z</text>`).join(""),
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
        ${ftAe(137, 157, 9, 8.6, "#d32f3a")}${ftL("M137 149 Q138 145 140 143", 1.3, "#5a3a22")}${ftA("M139 146 Q146 141 148 146 Q143 149 139 146Z", "#5f9a40", 1)}${ftL("M132 153 Q133 151 135 151", 1.6, "#fff", .8)}<g clip-path="${brDef("ftap", id => `<clipPath id="${id}"><circle cx="137" cy="157" r="9.6"/></clipPath>`)}"><circle class="ft-bite" cx="129" cy="152" r="4.6" fill="#fbf1d8" stroke="${FT_INK}" stroke-width="1.1"/></g></g>
      ${ftA("M80 112 Q100 126 120 112 Q123 122 112 127 Q100 131 88 127 Q77 122 80 112Z", "#fbf8f3")}
      ${[[86, 120], [96, 125], [106, 125], [115, 120]].map(([x, y]) => `<path d="M${x} ${y} l.8 3" stroke="${FT_INK}" stroke-width="1.6" stroke-linecap="round"/>`).join("")}
      ${ftHead(`${ftAe(100, 90, 19, 20, sk)}
        ${ftA("M80 98 C77 74 89 66 100 66 C111 66 123 74 120 98 C117 83 109 75 100 74 C91 75 83 83 80 98Z", hair)}${ftL("M100 66 L100 74", 1, "#4a4456")}
        ${ftL("M83 80 Q100 70 117 80", 1.6, "#d9a83a")}${ftAe(100, 73.6, 2.2, 2.2, "#d32f3a", .9)}
        ${ftFace("A", 100, 91, { lip: "#c22c3a" })}`)}`)}`; } },
{ id: "mermaid", name: "小美人魚", zh: "The Little Mermaid", what: "安徒生原著：淡金色長髮戴白百合花環，藍綠到紫的魚尾", shadow: 54, sig: "甩尾巴噴水花", sigMs: 2200, sigExpr: "happy",
  fx: () => [[-30, -60, 0], [-6, -78, .05], [18, -70, .1], [36, -50, .15], [-46, -36, .2], [8, -92, .25], [-20, -86, .3], [44, -76, .35]].map(([tx, ty, d], i) => `<ellipse class="ft-drop" style="${brO(168, 240)};--tx:${tx}px;--ty:${ty}px;--d:${d}s" cx="168" cy="240" rx="${i % 3 ? 3 : 4}" ry="${i % 3 ? 4 : 5.2}" fill="#bfe6f5" stroke="#4f8fb8" stroke-width="1"/>`).join("") + [[58, 0], [146, .3], [68, .6]].map(([x, d]) => `<circle class="ft-bub" style="${brO(x, 210)};--d:${d}s" cx="${x}" cy="210" r="4" fill="#e8f6fb" fill-opacity=".6" stroke="#5a8aa8" stroke-width="1"/>`).join("") + brTxt(60, 230, 16, "SPLASH!", -8),
  draw: () => { const sk = FT_SK, hair = "#efd486";
    const tail = brDef("ftmt1", id => `<linearGradient id="${id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#6cc4cf"/><stop offset=".55" stop-color="#5a9fd0"/><stop offset="1" stop-color="#8a76cc"/></linearGradient>`);
    const td = "M86 150 C80 190 84 228 102 252 C114 266 136 268 150 258 C156 254 154 246 146 246 C134 248 124 244 120 232 C114 214 118 186 114 150Z";
    return `${[[42, 92, 6], [34, 120, 4], [160, 74, 5], [168, 100, 3.2], [48, 150, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e8f6fb" fill-opacity=".5" stroke="#5a8aa8" stroke-width="1"/><path d="M${x - r * .5} ${y - r * .2} q${r * .2} ${-r * .4} ${r * .55} ${-r * .45}" stroke="#fff" stroke-width="1" fill="none"/>`).join("")}
    ${ftBody(`
      ${ftA("M80 84 C68 110 64 150 70 176 Q76 186 66 194 Q84 194 88 176 L86 120 L114 120 L112 176 Q116 194 134 194 Q124 186 130 176 C136 150 132 110 120 84Z", hair)}
      <g class="ft-fin" style="${brO(148, 256)}">${ftA("M146 250 C154 230 170 222 182 226 C174 234 168 242 166 251 C174 253 184 262 184 274 C172 270 158 264 148 258Z", "#a596e2")}
      ${ftL("M150 252 L176 230 M151 255 L170 246 M152 257 L178 268", .9, FT_INK, .35)}</g>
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
        ${ftFace("A", 100, 91)}`)}`)}`; } }
);
const FT_ORDER = ["prince", "rrh", "cin", "snow", "mermaid"];
