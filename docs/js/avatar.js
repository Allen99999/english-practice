/* ===== SVG 分層紙娃娃（2026-12-14 Allen 定案為正式角色系統；首頁用，lab/avatar-svg.html 是調整用的展示頁） =====
   - avatarSVG(cfg, {bust}) 回傳一段 SVG 字串。cfg 見 AV_DEFAULT；bust: true 只畫頭肩（小頭像用）。
   - 圖層由下到上：陰影 → 後髮 → 腿 → 下身 → 鞋 → 上身 → 脖子 → 頭 → 臉 → 前髮 → 配件 → 手臂 → 特效。
   - 換裝＝換 cfg 裡的 id 或顏色；表情由外層 data-expr（idle／happy／sad／wow／star）用 CSS 切換，不重畫。
   - 動作＝外層加 class（act-correct／act-wrong／act-level／act-wave），CSS 只動 transform／opacity，都有結束時間。
   ============================================================================ */
const AV_SKIN = { light: "#ffe0c8", warm: "#f6c9a4", tan: "#dca27a", brown: "#a86e4a", deep: "#6e4330" };
/* 預設角色（仿照現有 6 位手繪角色的感覺）；原型 A、B 共用 */
const AV_PRESETS = [
  { name: "Kai", cfg: { skin: "warm", hair: "spiky", hairColor: "#1f1a18", top: "jersey", topColor: "#e8743b", bottom: "shorts", bottomColor: "#2c3446", shoes: "sneakers", shoeColor: "#ffffff", acc: "none" } },
  { name: "Jaylen", cfg: { skin: "deep", hair: "curly", hairColor: "#141010", top: "hoodie", topColor: "#ff7eb6", bottom: "jeans", bottomColor: "#3b5a8c", shoes: "sneakers", shoeColor: "#f4f4f4", acc: "headphones", accColor: "#38e1ff" } },
  { name: "Mateo", cfg: { skin: "tan", hair: "short", hairColor: "#4a2f20", top: "tee", topColor: "#2f8f6a", bottom: "jeans", bottomColor: "#2a3550", shoes: "boots", shoeColor: "#7a4a2a", acc: "cap", accColor: "#c42f3c" } },
  { name: "Yuna", cfg: { skin: "light", hair: "bob", hairColor: "#22191a", top: "blazer", topColor: "#27325a", bottom: "skirt", bottomColor: "#5a3a4a", shoes: "boots", shoeColor: "#2a2226", acc: "star", accColor: "#ffd66b" } },
  { name: "Priya", cfg: { skin: "brown", hair: "long", hairColor: "#1a1210", top: "tee", topColor: "#7b4fd6", bottom: "jeans", bottomColor: "#26304a", shoes: "sneakers", shoeColor: "#ffffff", acc: "glasses", accColor: "#3a2a20" } },
  { name: "Freya", cfg: { skin: "light", hair: "pony", hairColor: "#e7c27a", eyes: "#3a5a8a", top: "hoodie", topColor: "#5fa8e8", bottom: "skirt", bottomColor: "#2c3446", shoes: "sneakers", shoeColor: "#ffffff", acc: "headphones", accColor: "#ff4fa8" } }
];
const AV_DEFAULT = { skin: "warm", hair: "spiky", hairColor: "#2a2420", eyes: "#3a2a20",
  top: "jersey", topColor: "#e8743b", bottom: "shorts", bottomColor: "#2c3446", shoes: "sneakers", shoeColor: "#ffffff", acc: "none", accColor: "#ff4fa8" };

/* 顏色深淺：amt < 0 變暗，> 0 變亮 */
function avShade(hex, amt) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return "#" + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, "0")).join("");
}

/* ---------- 頭髮（back＝畫在身體後面，front＝畫在臉上面） ---------- */
const AV_HAIR = {
  short: { name: "短髮",
    front: "M55 92 Q50 46 100 42 Q150 46 145 92 Q140 70 126 64 Q112 74 96 66 Q80 74 66 70 Q58 78 55 92 Z" },
  spiky: { name: "刺蝟頭",
    front: "M55 90 Q53 56 68 50 L62 34 L82 44 L90 26 L102 42 L118 28 L120 46 L140 38 L134 56 Q147 66 145 90 Q136 70 120 66 Q104 76 88 68 Q72 76 60 80 Z" },
  bob: { name: "短髮（女）",
    back: "M48 96 Q44 44 100 40 Q156 44 152 96 L154 130 Q140 138 128 130 L126 104 L74 104 L72 130 Q60 138 46 130 Z",
    front: "M55 92 Q53 48 100 44 Q147 48 145 92 Q141 74 131 68 L129 80 Q116 68 100 70 Q84 68 71 80 L69 68 Q59 74 55 92 Z" },
  long: { name: "長直髮",
    back: "M48 92 Q44 42 100 40 Q156 42 152 92 L158 168 Q132 178 120 156 L120 112 L80 112 L80 156 Q68 178 42 168 Z",
    front: "M55 94 Q55 46 100 44 Q145 46 145 94 Q132 62 100 54 Q68 62 55 94 Z" },
  pony: { name: "馬尾",
    back: "M54 92 Q50 44 100 40 Q150 44 146 92 Z M138 58 Q178 66 170 118 Q166 142 152 150 Q160 118 146 94 Z",
    front: "M55 92 Q53 48 100 44 Q142 46 146 80 Q122 58 84 74 Q66 80 55 92 Z",
    extra: c => `<circle cx="143" cy="62" r="5" fill="${avShade(c, -0.45)}"/>` },
  curly: { name: "捲髮",
    back: "M50 98 Q42 40 100 36 Q158 40 150 98 Z",
    front: "", curls: true },
  /* 2026-12-16：瀏海長直髮（齊瀏海蓋住眉毛）、日式斜瀏海（從左上斜到右眼上方，髮尾到肩膀） */
  bangs: { name: "瀏海長直髮",
    back: "M48 92 Q44 42 100 40 Q156 42 152 92 L158 168 Q132 178 120 156 L120 112 L80 112 L80 156 Q68 178 42 168 Z",
    front: "M53 100 Q50 44 100 42 Q150 44 147 100 L141 100 L140 84 Q128 87 118 84 Q109 87 100 85 Q91 87 82 84 Q72 87 60 84 L59 100 Z" },
  side: { name: "日式斜瀏海",
    back: "M47 94 Q43 42 100 40 Q157 42 153 94 L156 142 Q142 150 130 140 L128 110 L72 110 L70 140 Q58 150 44 142 Z",
    front: "M53 102 Q48 44 100 42 Q152 44 147 102 L142 102 Q142 88 139 80 L127 96 Q120 82 104 76 Q84 70 64 70 Q59 82 58 102 Z" }
};
/* 等級解鎖（2026-12-16 Allen）：只鎖髮型和配件，其他（膚色、眼睛、上衣、下身、鞋子、顏色、APX 原創 6 位本身）全部開放。
   數字＝要幾級；"pp"＝正向心理學課程限定（這台裝置做過正向心理學課堂測驗才能戴）。沒列在這裡的都免費。 */
const AV_LV = {
  hair: { pony: 2, spiky: 5, curly: 8, bangs: 8, side: 10 },
  top: { sweater: 2, vest: 8, astro: 10 },
  bottom: { cargo: 5, plaid: 8, galaxy: 10 },
  shoes: { slip: 2, hightop: 5, rocket: 10 },
  acc: { star: 2, beanie: 2, glasses: 5, cap: 5, cat: 5, crown: 8, headphones: 10, pgrad: "pp" }
};
const AV_LV_SLOT = { hair: "髮型", top: "上衣", bottom: "下身", shoes: "鞋子", acc: "配件" };
function avCurls(c) {   // 捲髮：沿頭頂排一圈小圓
  let s = "";
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (1.02 + i * 0.096), x = 100 + Math.cos(a) * 46, y = 84 + Math.sin(a) * 44;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 2 ? 11 : 13}" fill="${i % 2 ? c : avShade(c, 0.08)}"/>`;
  }
  return s + `<circle cx="84" cy="56" r="10" fill="${c}"/><circle cx="104" cy="52" r="11" fill="${avShade(c, 0.08)}"/><circle cx="122" cy="58" r="9" fill="${c}"/>`;
}

/* ---------- 上身（sleeve＝袖長，0 是無袖） ---------- */
const AV_TORSO = "M70 150 Q72 142 86 140 L114 140 Q128 142 130 150 L126 212 L74 212 Z";
const AV_TOPS = {
  tee: { name: "T 恤", sleeve: 22, draw: c => `<path d="${AV_TORSO}" fill="${c}"/>
    <path d="m100 166 3.2 6.6 7.2.9-5.3 5 1.4 7.1-6.5-3.5-6.5 3.5 1.4-7.1-5.3-5 7.2-.9z" fill="${avShade(c, 0.55)}"/>` },
  hoodie: { name: "連帽衫", sleeve: 52, draw: c => `<path d="${AV_TORSO}" fill="${c}"/>
    <path d="M84 188 H116 L121 208 H79 Z" fill="${avShade(c, -0.14)}"/>
    <path d="M76 146 Q100 160 124 146 Q122 138 100 136 Q78 138 76 146 Z" fill="${avShade(c, -0.2)}"/>
    <path d="M94 150 L93 172 M106 150 L107 172" stroke="${avShade(c, 0.6)}" stroke-width="2" stroke-linecap="round"/>` },
  jersey: { name: "球衣", sleeve: 0, draw: c => `<path d="M76 150 Q80 140 88 140 Q100 150 112 140 Q120 140 124 150 L126 212 L74 212 Z" fill="${c}"/>
    <path d="M88 140 Q100 150 112 140" fill="none" stroke="#fff" stroke-width="3"/>
    <path d="M76 150 Q80 140 88 140 M124 150 Q120 140 112 140" fill="none" stroke="#fff" stroke-width="2.5"/>
    <text x="100" y="192" text-anchor="middle" font-family="ui-rounded,Arial Rounded MT Bold,system-ui,sans-serif" font-weight="900" font-size="30" fill="#fff">7</text>` },
  blazer: { name: "學院外套", sleeve: 52, draw: c => `<path d="${AV_TORSO}" fill="${c}"/>
    <path d="M88 140 L100 174 L112 140 Z" fill="#fbfbfd"/>
    <path d="M98 146 H102 L104.5 170 L100 177 L95.5 170 Z" fill="#c23a4a"/>
    <path d="M88 140 L100 174 M112 140 L100 174" stroke="${avShade(c, -0.35)}" stroke-width="2.2" fill="none"/>
    <circle cx="96" cy="190" r="2" fill="${avShade(c, 0.45)}"/><circle cx="96" cy="201" r="2" fill="${avShade(c, 0.45)}"/>
    <rect x="110" y="184" width="10" height="3" rx="1.5" fill="${avShade(c, 0.35)}"/>` },
  /* 2026-12-16 新增（等級解鎖）：毛衣、毛衣背心＋白襯衫、太空衣 */
  sweater: { name: "麻花毛衣", sleeve: 52, draw: c => `<path d="${AV_TORSO}" fill="${c}"/>
    <path d="M74 199 H126 L126 212 H74 Z" fill="${avShade(c, -0.16)}"/>
    <path d="M80 200V211M86 200V211M92 200V211M98 200V211M104 200V211M110 200V211M116 200V211M122 200V211" stroke="${avShade(c, -0.32)}" stroke-width="1.2"/>
    <path d="M85 141 Q100 153 115 141" fill="none" stroke="${avShade(c, -0.2)}" stroke-width="4.5"/>
    <path d="M93 156 q6 5.5 0 11 q-6 5.5 0 11 q6 5.5 0 11 M107 156 q-6 5.5 0 11 q6 5.5 0 11 q-6 5.5 0 11" fill="none" stroke="${avShade(c, 0.28)}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M80 160V194M120 160V194" stroke="${avShade(c, -0.12)}" stroke-width="2" stroke-dasharray="3 3"/>` },
  vest: { name: "毛衣背心", sleeve: 22, sleeveC: () => "#f5f6fa", draw: c => `<path d="${AV_TORSO}" fill="#f5f6fa"/>
    <path d="M86 140 L94 152 L100 144 L106 152 L114 140 Z" fill="#ffffff" stroke="#c9ccd6" stroke-width="1.2"/>
    <path d="M75 152 Q77 145 86 143 L100 174 L114 143 Q123 145 125 152 L126 212 L74 212 Z" fill="${c}"/>
    <path d="M86 143 L100 174 L114 143" fill="none" stroke="${avShade(c, -0.3)}" stroke-width="3.2"/>
    <path d="M88 186 l6 -7 6 7 -6 7z M100 186 l6 -7 6 7 -6 7z M94 199 l6 -7 6 7 -6 7z" fill="${avShade(c, 0.3)}"/>
    <path d="M74 204 H126" stroke="${avShade(c, -0.25)}" stroke-width="5"/>` },
  astro: { name: "太空衣", sleeve: 52, sleeveC: () => "#eef1f6", draw: c => `<path d="${AV_TORSO}" fill="#eef1f6"/>
    <path d="M84 140 Q100 150 116 140 L117 146 Q100 157 83 146 Z" fill="#a9b2c3"/>
    <rect x="86" y="160" width="28" height="22" rx="4" fill="#dfe4ec" stroke="#a9b2c3" stroke-width="1.5"/>
    <circle cx="93" cy="167" r="2.6" fill="${c}"/><circle cx="100" cy="167" r="2.6" fill="#ffd66b"/><circle cx="107" cy="167" r="2.6" fill="#5ad19a"/>
    <rect x="91" y="173" width="18" height="4" rx="2" fill="${c}"/>
    <path d="M118 152 h6 v8 h-6z" fill="${c}"/>
    <rect x="74" y="196" width="52" height="7" fill="#a9b2c3"/><rect x="96" y="195" width="8" height="9" rx="1.5" fill="#7d8799"/>` }
};

/* ---------- 下身 ---------- */
const AV_BOTTOMS = {
  jeans: { name: "長褲", draw: c => `<rect x="74" y="204" width="52" height="18" rx="4" fill="${c}"/>
    <rect x="79" y="210" width="20" height="56" rx="6" fill="${c}"/><rect x="101" y="210" width="20" height="56" rx="6" fill="${c}"/>
    <path d="M100 210 V228" stroke="${avShade(c, -0.3)}" stroke-width="1.6"/>` },
  shorts: { name: "短褲", draw: c => `<rect x="74" y="204" width="52" height="18" rx="4" fill="${c}"/>
    <rect x="77" y="210" width="23" height="28" rx="5" fill="${c}"/><rect x="100" y="210" width="23" height="28" rx="5" fill="${c}"/>
    <path d="M78 233 H99 M101 233 H122" stroke="${avShade(c, 0.5)}" stroke-width="2"/>` },
  skirt: { name: "百褶裙", draw: c => `<path d="M74 204 H126 L136 244 H64 Z" fill="${c}"/>
    <path d="M88 208 L84 244 M100 208 V244 M112 208 L116 244" stroke="${avShade(c, -0.25)}" stroke-width="1.6"/>` },
  /* 2026-12-16 新增（等級解鎖）：工裝褲、格子裙、星空褲 */
  cargo: { name: "工裝褲", draw: c => `<rect x="74" y="204" width="52" height="18" rx="4" fill="${c}"/>
    <path d="M77 210 H99 L98 266 H78 Z M101 210 H123 L122 266 H102 Z" fill="${c}"/>
    <rect x="74" y="230" width="9" height="15" rx="2" fill="${avShade(c, -0.18)}"/><rect x="117" y="230" width="9" height="15" rx="2" fill="${avShade(c, -0.18)}"/>
    <path d="M74 234 H83 M117 234 H126" stroke="${avShade(c, -0.35)}" stroke-width="1.4"/>
    <path d="M78 258 H98 M102 258 H122" stroke="${avShade(c, -0.22)}" stroke-width="3"/>
    <path d="M100 210 V226" stroke="${avShade(c, -0.3)}" stroke-width="1.6"/>` },
  plaid: { name: "格子裙", draw: c => `<path d="M74 204 H126 L136 244 H64 Z" fill="${c}"/>
    <g stroke-width="3.2" opacity=".85"><path d="M70 216 H130 M66 232 H134" stroke="${avShade(c, -0.32)}"/>
    <path d="M86 204 L82 244 M100 204 V244 M114 204 L118 244" stroke="${avShade(c, -0.32)}"/></g>
    <g stroke-width="1.2" opacity=".75" stroke="#fff"><path d="M72 222 H128 M67 238 H133 M93 204 L91 244 M107 204 L109 244"/></g>
    <path d="M74 204 H126" stroke="${avShade(c, -0.45)}" stroke-width="4"/>` },
  galaxy: { name: "星空褲", draw: c => { const d = avShade(c, -0.62), m = avShade(c, -0.35);
    return `<rect x="74" y="204" width="52" height="18" rx="4" fill="${d}"/>
    <rect x="79" y="210" width="20" height="56" rx="6" fill="${d}"/><rect x="101" y="210" width="20" height="56" rx="6" fill="${d}"/>
    <ellipse cx="88" cy="236" rx="9" ry="14" fill="${m}" opacity=".7"/><ellipse cx="112" cy="222" rx="10" ry="9" fill="${m}" opacity=".6"/>
    <g fill="#fff"><circle cx="84" cy="218" r="1.3"/><circle cx="93" cy="246" r="1"/><circle cx="108" cy="240" r="1.4"/><circle cx="116" cy="256" r="1"/><circle cx="86" cy="258" r="1.1"/><circle cx="118" cy="212" r="1"/></g>
    <path d="m111 232 1.4 3 3 .4-2.2 2 .6 3-2.8-1.5-2.8 1.5.6-3-2.2-2 3-.4z" fill="#ffd66b"/><path d="m89 226 .9 2 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="#ffd66b"/>` } }
};

/* ---------- 鞋 ---------- */
const AV_SHOES = {
  sneakers: { name: "球鞋", draw: c => [80, 102].map(x => `<path d="M${x - 6} 266 Q${x - 6} 260 ${x} 260 H${x + 18} Q${x + 24} 262 ${x + 26} 272 Q${x + 26} 278 ${x + 20} 278 H${x - 2} Q${x - 6} 278 ${x - 6} 272 Z" fill="${c}"/>
    <path d="M${x - 6} 275 H${x + 26}" stroke="${avShade(c, -0.25)}" stroke-width="3"/>
    <path d="M${x + 4} 266 L${x + 16} 264" stroke="#e8743b" stroke-width="2.5" stroke-linecap="round"/>`).join("") },
  boots: { name: "短靴", draw: c => [80, 102].map(x => `<path d="M${x - 3} 250 H${x + 17} V264 Q${x + 26} 266 ${x + 26} 274 V278 H${x - 4} Z" fill="${c}"/>
    <path d="M${x - 4} 276 H${x + 26}" stroke="${avShade(c, -0.4)}" stroke-width="3"/>`).join("") },
  /* 2026-12-16 新增（等級解鎖）：帆布鞋、高筒籃球鞋、火箭鞋 */
  slip: { name: "帆布鞋", draw: c => [80, 102].map(x => `<path d="M${x - 6} 270 Q${x - 6} 262 ${x} 262 H${x + 15} Q${x + 24} 264 ${x + 26} 273 H${x - 6} Z" fill="${c}"/>
    <rect x="${x - 7}" y="272" width="34" height="6.5" rx="2.5" fill="#f4f4f2"/><path d="M${x - 7} 275.5 H${x + 27}" stroke="#d8d8d4" stroke-width="1"/>
    <path d="M${x + 14} 264.5 Q${x + 22} 266 ${x + 25} 272" fill="none" stroke="#f4f4f2" stroke-width="3.4"/>
    <path d="M${x + 2} 266 H${x + 12}" stroke="${avShade(c, 0.6)}" stroke-width="1.6" stroke-dasharray="2 1.6"/>`).join("") },
  hightop: { name: "高筒球鞋", draw: c => [80, 102].map(x => `<path d="M${x - 4} 248 H${x + 16} L${x + 17} 262 Q${x + 26} 265 ${x + 26} 273 H${x - 6} Q${x - 6} 258 ${x - 4} 248 Z" fill="${c}"/>
    <rect x="${x - 5}" y="245" width="22" height="6" rx="3" fill="${avShade(c, -0.3)}"/>
    <rect x="${x - 7}" y="272" width="34" height="6.5" rx="2.5" fill="#fafafa"/>
    <path d="M${x - 2} 266 Q${x + 8} 268 ${x + 20} 259" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <path d="M${x + 5} 253 h7 M${x + 5} 257 h7" stroke="${avShade(c, 0.55)}" stroke-width="1.5"/>`).join("") },
  rocket: { name: "火箭鞋", draw: c => [80, 102].map(x => `<path class="av-glow" d="M${x - 1} 279 Q${x + 2} 292 ${x + 5} 296 Q${x + 9} 290 ${x + 11} 279 Z" fill="#ffb33a"/>
    <path class="av-glow" d="M${x + 2} 279 Q${x + 4} 287 ${x + 5} 290 Q${x + 7} 286 ${x + 8} 279 Z" fill="#fff2a8"/>
    <path d="M${x - 6} 270 Q${x - 6} 258 ${x + 2} 258 H${x + 14} Q${x + 26} 260 ${x + 27} 272 L${x + 26} 279 H${x - 6} Z" fill="#cfd6e2"/>
    <path d="M${x - 6} 274 H${x + 27}" stroke="#8a93a6" stroke-width="3"/>
    <path d="M${x} 264 L${x + 18} 262" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="${x + 22}" cy="268" r="2.2" fill="${c}" class="av-glow"/>`).join("") }
};

/* ---------- 配件 ---------- */
const AV_ACCS = {
  none: { name: "無", draw: () => "" },
  headphones: { name: "發光耳機", draw: c => `<path d="M52 90 Q50 34 100 32 Q150 34 148 90" fill="none" stroke="#2b2d36" stroke-width="7" stroke-linecap="round"/>
    <rect x="44" y="78" width="16" height="28" rx="7" fill="#2b2d36"/><rect x="140" y="78" width="16" height="28" rx="7" fill="#2b2d36"/>
    <rect x="47" y="83" width="5" height="18" rx="2.5" fill="${c}" class="av-glow"/><rect x="148" y="83" width="5" height="18" rx="2.5" fill="${c}" class="av-glow"/>` },
  cap: { name: "棒球帽", draw: c => `<path d="M55 72 Q58 32 100 32 Q142 32 145 72 Z" fill="${c}"/>
    <path d="M50 72 Q100 84 150 72 L152 80 Q100 96 48 80 Z" fill="${avShade(c, -0.3)}"/>
    <circle cx="100" cy="34" r="3.5" fill="${avShade(c, -0.3)}"/>
    <path d="M94 54 L100 44 L106 54 M96.5 50 H103.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` },
  glasses: { name: "圓框眼鏡", draw: c => `<g fill="none" stroke="${c}" stroke-width="2.8"><circle cx="84" cy="95" r="11"/><circle cx="116" cy="95" r="11"/><path d="M95 94 Q100 90 105 94 M73 93 L58 89 M127 93 L142 89"/></g>` },
  star: { name: "星星髮夾", draw: c => `<path d="m134 52 4 8.2 9 1.1-6.6 6.2 1.7 8.9-8.1-4.4-8.1 4.4 1.7-8.9-6.6-6.2 9-1.1z" fill="${c}" stroke="#fff" stroke-width="1.5"/>` },
  /* 2026-12-16 新增（等級解鎖）：毛帽、貓耳髮箍、小皇冠（皇冠固定金色） */
  beanie: { name: "毛帽", draw: c => `<circle cx="100" cy="20" r="8" fill="${avShade(c, 0.35)}"/>
    <path d="M54 76 Q54 24 100 22 Q146 24 146 76 Z" fill="${c}"/>
    <path d="M72 36 Q70 56 72 70 M86 28 Q85 52 86 70 M100 26 V70 M114 28 Q115 52 114 70 M128 36 Q130 56 128 70" stroke="${avShade(c, -0.15)}" stroke-width="2" fill="none"/>
    <rect x="53" y="66" width="94" height="15" rx="7" fill="${avShade(c, -0.12)}"/>
    <path d="M62 68V79M70 68V79M78 68V79M86 68V79M94 68V79M102 68V79M110 68V79M118 68V79M126 68V79M134 68V79" stroke="${avShade(c, -0.3)}" stroke-width="1.6"/>` },
  cat: { name: "貓耳髮箍", draw: c => `<path d="M60 72 Q60 38 100 36 Q140 38 140 72" fill="none" stroke="${avShade(c, -0.35)}" stroke-width="5" stroke-linecap="round"/>
    <path d="M62 56 L62 26 L86 42 Z M138 56 L138 26 L114 42 Z" fill="${c}" stroke="${avShade(c, -0.35)}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M66 48 L66 34 L78 42 Z M134 48 L134 34 L122 42 Z" fill="#ffc2d6"/>` },
  crown: { name: "小皇冠", fixed: true, draw: () => `<path d="M76 50 L79 28 L90 40 L100 22 L110 40 L121 28 L124 50 Z" fill="#f5c542" stroke="#b8860b" stroke-width="2" stroke-linejoin="round"/>
    <rect x="75" y="47" width="50" height="7" rx="2" fill="#e0a92a" stroke="#b8860b" stroke-width="1.6"/>
    <circle cx="100" cy="22" r="3" fill="#ff5f7a"/><circle cx="79" cy="28" r="2.4" fill="#5fb8ff"/><circle cx="121" cy="28" r="2.4" fill="#5fb8ff"/>
    <circle cx="100" cy="50.5" r="2.6" fill="#ff5f7a"/><circle cx="88" cy="50.5" r="1.8" fill="#5ad19a"/><circle cx="112" cy="50.5" r="1.8" fill="#5ad19a"/>` },
  /* 粉色學士帽：正向心理學課程限定款（顏色固定粉紅，不跟 accColor） */
  pgrad: { name: "粉色學士帽", fixed: true, draw: () => `<path d="M62 70 Q62 54 100 52 Q138 54 138 70 L136 80 Q100 70 64 80 Z" fill="#e2679e"/>
    <path d="M100 26 L158 46 L100 66 L42 46 Z" fill="#ff8fc4"/><path d="M42 46 L100 66 L158 46 L158 50 L100 70 L42 50 Z" fill="#d85a92"/>
    <circle cx="100" cy="46" r="4" fill="#fff2a8"/><path d="M100 46 Q132 48 146 54 L147 80" fill="none" stroke="#fff2a8" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M143 78 h8 l1.5 14 h-11 z" fill="#fff2a8"/>` }
};

/* ---------- 臉：五種表情都畫好，CSS 依 data-expr 只顯示一種 ---------- */
function avFace(eye) {
  const eyeN = (x) => `<ellipse cx="${x}" cy="95" rx="5.6" ry="7.2" fill="${eye}"/><circle cx="${x + 2}" cy="92" r="2" fill="#fff"/>`;
  const star = (x) => `<path transform="translate(${x} 95)" d="m0-8 2.3 5 5.5.6-4 3.8 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.8 5.5-.6z" fill="#f2b632" stroke="#b07a10" stroke-width=".8"/>`;
  return `<g class="av-face">
    <ellipse cx="74" cy="108" rx="7" ry="4" fill="#ff8f8f" opacity=".42"/><ellipse cx="126" cy="108" rx="7" ry="4" fill="#ff8f8f" opacity=".42"/>
    <g class="ex ex-idle"><path d="M77 80 Q84 76 91 79 M109 79 Q116 76 123 80" stroke="${avShade(eye, -0.2)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <g class="av-eyes">${eyeN(84)}${eyeN(116)}</g><path d="M92 112 Q100 119 108 112" stroke="#7a3a30" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
    <g class="ex ex-happy"><path d="M77 96 Q84 87 91 96 M109 96 Q116 87 123 96" stroke="${eye}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M89 108 Q100 108 111 108 Q110 122 100 122 Q90 122 89 108 Z" fill="#7a2e2e"/><path d="M94 117 Q100 113 106 117 Q103 121 100 121 Q97 121 94 117Z" fill="#ff7b8a"/></g>
    <g class="ex ex-sad"><path d="M77 78 Q84 82 91 84 M109 84 Q116 82 123 78" stroke="${avShade(eye, -0.2)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <g>${eyeN(84)}${eyeN(116)}</g><path d="M93 117 Q100 111 107 117" stroke="#7a3a30" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path class="av-sweat" d="M140 64 Q146 74 143 78 Q138 81 136 76 Q135 72 140 64Z" fill="#8fd0ff" stroke="#4a9ad6" stroke-width="1"/></g>
    <g class="ex ex-wow"><path d="M77 76 Q84 72 91 75 M109 75 Q116 72 123 76" stroke="${avShade(eye, -0.2)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <g>${eyeN(84)}${eyeN(116)}</g><ellipse cx="100" cy="114" rx="5" ry="6.4" fill="#7a2e2e"/></g>
    <g class="ex ex-star">${star(84)}${star(116)}<path d="M89 108 Q100 108 111 108 Q110 122 100 122 Q90 122 89 108 Z" fill="#7a2e2e"/></g>
  </g>`;
}

/* 一隻手臂（袖子顏色跟上衣）；side＝l／r */
function avArm(side, cfg, skin) {
  const x = side === "l" ? 62 : 122, hx = x + 8, top = AV_TOPS[cfg.top] || AV_TOPS.tee;
  const sc = top.sleeveC ? top.sleeveC(cfg.topColor) : cfg.topColor;
  const sleeve = top.sleeve ? `<rect x="${x - 1}" y="145" width="18" height="${top.sleeve}" rx="8" fill="${sc}"/>
    <rect x="${x - 1}" y="${143 + top.sleeve - 4}" width="18" height="4" rx="2" fill="${avShade(sc, -0.18)}"/>` : "";
  return `<g class="av-arm av-arm-${side}"><rect x="${x}" y="146" width="16" height="60" rx="8" fill="${skin}"/>${sleeve}
    <circle cx="${hx}" cy="208" r="8.5" fill="${skin}"/></g>`;
}

function avatarSVG(cfg, opt = {}) {
  /* 設定可能來自雲端（別的裝置、交卷紀錄）：值只收短的英數字或色碼，其他丟掉改用預設，避免被塞 HTML */
  const safe = {}; Object.keys(cfg || {}).forEach(k => { const v = cfg[k]; if (typeof v === "string" && /^[#A-Za-z0-9_-]{1,24}$/.test(v)) safe[k] = v; });
  /* 系列角色（Italian Brainrot…）：cfg.br＝角色 id，畫法在 brainrot.js */
  if (safe.br && typeof brCharSVG === "function") { const h = brCharSVG(safe.br, opt); if (h) return h; }
  cfg = Object.assign({}, AV_DEFAULT, safe);
  const skin = AV_SKIN[cfg.skin] || cfg.skin, skinD = avShade(skin, -0.14), hc = cfg.hairColor;
  const hair = AV_HAIR[cfg.hair] || AV_HAIR.short;
  const vb = opt.bust ? "38 26 124 124" : "0 20 200 280";
  const sparkle = (x, y, s, d) => `<path class="av-spark" style="--d:${d}s" transform="translate(${x} ${y}) scale(${s})" d="M0-10 2.4-2.4 10 0 2.4 2.4 0 10-2.4 2.4-10 0-2.4-2.4z" fill="#ffd66b"/>`;
  return `<svg class="av-svg${opt.bust ? " bust" : ""}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="角色">
  <ellipse class="av-shadow" cx="100" cy="282" rx="40" ry="7" fill="rgba(0,0,0,.18)"/>
  <g class="av-fig">
    ${hair.back ? `<path d="${hair.back}" fill="${avShade(hc, -0.12)}" fill-rule="evenodd"/>` : ""}
    <g class="av-legs"><rect x="81" y="206" width="17" height="62" rx="8" fill="${skin}"/><rect x="102" y="206" width="17" height="62" rx="8" fill="${skin}"/></g>
    ${(AV_BOTTOMS[cfg.bottom] || AV_BOTTOMS.jeans).draw(cfg.bottomColor)}
    ${(AV_SHOES[cfg.shoes] || AV_SHOES.sneakers).draw(cfg.shoeColor)}
    <g class="av-body">
      ${(AV_TOPS[cfg.top] || AV_TOPS.tee).draw(cfg.topColor)}
      <rect x="93" y="124" width="14" height="20" rx="5" fill="${skinD}"/>
      <g class="av-head">
        <ellipse cx="55" cy="96" rx="7" ry="9" fill="${skinD}"/><ellipse cx="145" cy="96" rx="7" ry="9" fill="${skinD}"/>
        <ellipse cx="100" cy="90" rx="45" ry="43" fill="${skin}"/>
        ${avFace(cfg.eyes)}
        ${hair.curls ? avCurls(hc) : `<path d="${hair.front}" fill="${hc}"/>`}
        ${hair.extra ? hair.extra(hc) : ""}
        ${(AV_ACCS[cfg.acc] || AV_ACCS.none).draw(cfg.accColor)}
      </g>
    </g>
    ${avArm("l", cfg, skin)}${avArm("r", cfg, skin)}
  </g>
  <g class="av-fx">${sparkle(40, 70, 1, 0)}${sparkle(162, 60, 1.3, .12)}${sparkle(30, 170, .8, .22)}${sparkle(172, 160, .9, .3)}${sparkle(100, 30, 1.1, .4)}</g>
</svg>`;
}

/* 播一個動作：加 class、換表情，結束後回到待機。名稱：correct／wrong／level／wave */
const AV_ACT = { correct: ["happy", 1000], wrong: ["sad", 1500], level: ["star", 1900], wave: ["happy", 1700], look: ["wow", 1600], hop: ["happy", 1100], nod: ["happy", 1200], stretch: ["idle", 1800] };
function avPlay(el, act) {
  /* "sig"＝系列角色的專屬動作（時間、表情寫在 svg 的 data-sm／data-se）；紙娃娃沒有專屬動作就改成揮手 */
  const sv = el.querySelector(".br-svg");
  if (act === "sig" && !sv) act = "wave";
  const [expr, ms] = act === "sig" ? [sv.dataset.se || "happy", +sv.dataset.sm || 2000] : AV_ACT[act] || ["idle", 600];
  clearTimeout(el._avT);
  el.classList.remove("act-sig", ...Object.keys(AV_ACT).map(k => "act-" + k));
  void el.offsetWidth;                         // 重新觸發同一個動畫
  el.classList.add("act-" + act); el.dataset.expr = expr;
  el._avT = setTimeout(() => { el.classList.remove("act-" + act); el.dataset.expr = "idle"; if (!el.classList.contains("loop")) avIdle(el); }, ms);
}
/* 待機（呼吸＋眨眼）只跑約 40 秒就停，避免一直耗電；有互動時再重啟 */
function avIdle(el) { el.classList.remove("idle"); void el.offsetWidth; el.classList.add("idle"); }
