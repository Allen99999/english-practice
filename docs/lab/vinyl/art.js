/* 唱片圖案組（2026-12-20）。程式畫的直接回傳 svg 片段（座標 -500～500，外面會裁成圓形）；圖檔的放在 vinyl/art/<組>-<類別>.webp。 */
const vnRand = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const VN_GEO = {
  daily: c => `<rect x="-500" y="-500" width="1000" height="1000" fill="${c.bg}"/><circle cx="0" cy="-210" r="230" fill="${c.acc2}"/>` +
    [0, 1, 2, 3, 4, 5].map(k => `<rect x="-500" y="${40 + k * 74}" width="1000" height="${44 - k * 5}" fill="${c.acc}"/>`).join(""),
  travel: c => `<rect x="-500" y="-500" width="1000" height="1000" fill="${c.bg}"/>
    <g fill="none" stroke="${c.acc2}" stroke-opacity=".22" stroke-width="5"><circle r="330"/><ellipse rx="160" ry="330"/><ellipse rx="300" ry="330"/><path d="M-330 0H330M-300-140H300M-300 140H300"/></g>
    <path d="M-400 300Q-60-520 380-160" fill="none" stroke="${c.acc}" stroke-width="16" stroke-dasharray="34 26" stroke-linecap="round"/><circle cx="-400" cy="300" r="26" fill="${c.acc}"/>
    <path d="M380-160l-88-10 26 28-14 40z" fill="${c.acc}" transform="rotate(28 380 -160) scale(1.4) translate(-108 46)"/>`,
  biz: c => `<rect x="-500" y="-500" width="1000" height="1000" fill="${c.bg}"/>` +
    [120, 200, 160, 290, 250, 380, 330].map((h, k) => `<rect x="${-420 + k * 122}" y="${430 - h}" width="86" height="${h + 80}" fill="${k % 2 ? c.acc2 : c.acc}"/>`).join("") +
    `<path d="M-430-170L-250-250-90-200 70-330 230-290 420-420" fill="none" stroke="${c.acc}" stroke-width="12" stroke-linejoin="round"/>` +
    [[-430, -170], [-250, -250], [-90, -200], [70, -330], [230, -290]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="${c.bg}" stroke="${c.acc}" stroke-width="8"/>`).join(""),
  campus: c => `<rect x="-500" y="-500" width="1000" height="1000" fill="${c.bg}"/>` +
    [-330, -165, 0, 165, 330].map(x => `<path d="M${x - 70} -170V-330A70 70 0 0 1 ${x + 70}-330V-170z" fill="${c.acc}" opacity=".9"/>`).join("") +
    `<rect x="-500" y="-180" width="1000" height="22" fill="${c.acc}"/>` +
    [[-300, 380, 90], [-260, 300, 80], [-330, 230, 70], [-220, 400, 70], [-280, 330, 60]].map(([x, w, h], k) => `<rect x="${x}" y="${470 - (k + 1) * 64}" width="${w + 200}" height="54" rx="6" fill="${k % 2 ? c.acc2 : c.acc}"/>`).join(""),
  career: c => `<rect x="-500" y="-500" width="1000" height="1000" fill="${c.bg}"/>
    <path d="M-500 500V380h140V260h140V140h140V20h140v-120h140v-120h140V500z" fill="${c.acc}"/><circle cx="300" cy="-330" r="62" fill="${c.acc2}"/>`,
  tech: c => `<rect x="-500" y="-500" width="1000" height="1000" fill="${c.bg}"/>` +
    [140, 260, 380, 500, 620].map((r, k) => `<path d="M-420 ${420 - r}A${r} ${r} 0 0 1 ${-420 + r} 420" fill="none" stroke="${k % 2 ? c.acc2 : c.acc}" stroke-width="44"/>`).join("") +
    `<circle cx="-420" cy="420" r="60" fill="${c.acc2}"/>` + [0, 1, 2, 3, 4].map(k => [0, 1, 2, 3, 4].map(j => `<circle cx="${140 + k * 70}" cy="${-380 + j * 70}" r="9" fill="${c.ink}" opacity=".5"/>`).join("")).join(""),
  health: c => `<rect x="-500" y="-500" width="1000" height="1000" fill="${c.bg}"/>` +
    [0, 1, 2, 3, 4, 5].map(k => `<rect x="${-440 + k * 40}" y="${-300 + k * 40}" width="${880 - k * 80}" height="${600 - k * 80}" rx="${300 - k * 40}" fill="none" stroke="${k % 2 ? c.acc2 : c.acc}" stroke-width="22"/>`).join(""),
  culture: c => `<rect x="-500" y="-500" width="1000" height="1000" fill="${c.bg}"/>` +
    [[-300, -180, 1], [-120, -260, .8], [80, -210, 1.1], [280, -280, .85], [-220, 260, .9], [250, 250, 1]].map(([x, y, s]) => `<path d="M${x} -500V${y - 70 * s}" stroke="${c.acc}" stroke-width="4" opacity=".6"/><ellipse cx="${x}" cy="${y}" rx="${62 * s}" ry="${78 * s}" fill="${c.acc2}"/><rect x="${x - 40 * s}" y="${y - 86 * s}" width="${80 * s}" height="${16 * s}" fill="${c.acc}"/><rect x="${x - 40 * s}" y="${y + 70 * s}" width="${80 * s}" height="${16 * s}" fill="${c.acc}"/>`).join("") +
    [[0, 420], [-400, 60], [400, 40]].map(([x, y]) => Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6; return `<path d="M${x + 30 * Math.cos(a)} ${y + 30 * Math.sin(a)}L${x + 90 * Math.cos(a)} ${y + 90 * Math.sin(a)}" stroke="${c.acc}" stroke-width="8" stroke-linecap="round"/>`; }).join("")).join("")
};
const VN_GLYPH = {   // 徽章版的小圖示（約 60×60，中心 0,0）
  daily: '<path d="M-22-6h44l-6 30h-32z M-12-6v-10a12 12 0 0 1 24 0v10"/>',
  travel: '<path d="M-28 6l56-22-10 30-14-4-8 14-4-16z"/>',
  biz: '<path d="M-26 24V4M-9 24V-8M8 24V-2M25 24V-20"/>',
  campus: '<path d="M-28-8L0-22 28-8 0 6z M-16 0v14c10 8 22 8 32 0V0"/>',
  career: '<path d="M-26 24h12V10h12V-4h12V-18h14"/>',
  tech: '<path d="M-24-4a34 34 0 0 1 48 0M-15 6a20 20 0 0 1 30 0"/><circle cy="18" r="4"/>',
  health: '<path d="M0 22C-30 2-28-22-12-22c6 0 10 4 12 8 2-4 6-8 12-8 16 0 18 24-12 44z"/>',
  culture: '<ellipse rx="18" ry="22"/><path d="M-12-24h24M-12 24h24M0-34v-10"/>'
};
function vnBauhaus(c, i) {
  const R = vnRand(i * 977 + 31), P = [c.acc, c.acc2, c.vinyl, c.ink, c.label], pick = () => P[Math.floor(R() * P.length)];
  let s = `<rect x="-500" y="-500" width="1000" height="1000" fill="${c.bg}"/>`;
  [[-500, -500], [0, -500], [-500, 0], [0, 0]].forEach(([x, y], q) => {
    const k = Math.floor(R() * 4), col = pick(), cx = x + 250, cy = y + 250;
    if (k === 0) s += `<path d="M${x} ${y + 500}A500 500 0 0 1 ${x + 500} ${y}V${y + 500}z" fill="${col}" transform="rotate(${q * 90} ${cx} ${cy})"/>`;
    else if (k === 1) s += `<circle cx="${cx}" cy="${cy}" r="210" fill="${col}"/><circle cx="${cx}" cy="${cy}" r="110" fill="${pick()}"/>`;
    else if (k === 2) s += `<path d="M${x} ${y + 500}L${x + 250} ${y}L${x + 500} ${y + 500}z" fill="${col}" transform="rotate(${q * 90} ${cx} ${cy})"/>`;
    else s += [0, 1, 2, 3].map(j => `<rect x="${x}" y="${y + j * 125}" width="500" height="${62}" fill="${col}"/>`).join("");
  });
  return s + `<circle r="${300 + R() * 60}" fill="none" stroke="${c.ink}" stroke-width="14" opacity=".85"/>`;
}
function vnOp(c, i) {
  const a = i * 45 * Math.PI / 180, n = 15;
  let s = `<rect x="-500" y="-500" width="1000" height="1000" fill="${c.bg}"/>`;
  for (let k = 0; k < n; k++) {
    const r = 720 - k * 46, off = k * (12 + i * 1.5);
    s += `<circle cx="${(Math.cos(a) * off).toFixed(1)}" cy="${(Math.sin(a) * off).toFixed(1)}" r="${r}" fill="${k % 2 ? c.bg : (k % 4 === 0 ? c.acc : c.vinyl)}"/>`;
  }
  return s;
}
function vnBadge(c, i, uid) {
  const g = VN_GLYPH[c.id] || VN_GLYPH.daily, txt = `${c.en.toUpperCase()} · ${c.zh} · APX ENGLISH · LIFE SERIES · `;
  let icons = "";
  for (let k = 0; k < 12; k++) { const a = k * 30; icons += `<g transform="rotate(${a}) translate(0 -354) rotate(${-a})" fill="none" stroke="${c.label}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${g}</g>`; }
  return `<defs><path id="${uid}t" d="M0-448A448 448 0 1 1 -0.1-448"/></defs><rect x="-500" y="-500" width="1000" height="1000" fill="${c.vinyl}"/>
  <circle r="420" fill="none" stroke="${c.label}" stroke-opacity=".5" stroke-width="3"/><circle r="290" fill="none" stroke="${c.label}" stroke-opacity=".5" stroke-width="3"/>${icons}
  <text font-family="Archivo, PingFang TC, sans-serif" font-size="34" font-weight="800" letter-spacing="6" fill="${c.label}"><textPath href="#${uid}t">${vnEsc(txt + txt)}</textPath></text>`;
}
function vnSplat(c, i) {
  const R = vnRand(i * 131 + 7), cols = [c.acc, c.acc2, "#fff", c.label];
  let s = `<rect x="-500" y="-500" width="1000" height="1000" fill="${c.vinyl}"/>`;
  for (let k = 0; k < 26; k++) { const x = R() * 1000 - 500, y = R() * 1000 - 500, r = 22 + R() * 46, col = cols[k % cols.length];
    s += `<circle cx="${x | 0}" cy="${y | 0}" r="${r | 0}" fill="${col}" opacity=".92"/>`;
    for (let j = 0; j < 7; j++) { const a = R() * 6.28, d = r + 10 + R() * 70; s += `<circle cx="${(x + Math.cos(a) * d) | 0}" cy="${(y + Math.sin(a) * d) | 0}" r="${(3 + R() * 9) | 0}" fill="${col}" opacity=".9"/>`; } }
  for (let k = 0; k < 90; k++) s += `<circle cx="${(R() * 1000 - 500) | 0}" cy="${(R() * 1000 - 500) | 0}" r="${(2 + R() * 5) | 0}" fill="${cols[k % 4]}" opacity=".85"/>`;
  return s;
}
function vnMarble(c, i, uid) {
  const cols = [c.vinyl, c.acc, c.label, c.acc2, c.vinyl, c.bg];
  return `<defs><filter id="${uid}m" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".0045" numOctaves="3" seed="${i * 7 + 3}"/><feDisplacementMap in="SourceGraphic" scale="260" xChannelSelector="R" yChannelSelector="G"/></filter></defs>
  <g filter="url(#${uid}m)" transform="rotate(${i * 23})">${Array.from({ length: 16 }, (_, k) => `<rect x="-700" y="${-700 + k * 88}" width="1400" height="90" fill="${cols[k % cols.length]}"/>`).join("")}</g>`;
}
function vnNeon(c, i, uid) {
  const rings = [470, 420, 360, 300, 240];
  return `<defs><filter id="${uid}n" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <rect x="-500" y="-500" width="1000" height="1000" fill="#0c0b12"/>
  <g filter="url(#${uid}n)" fill="none" stroke-linecap="round">${rings.map((r, k) => { const len = 2 * Math.PI * r, on = len * (.35 + ((i + k) % 4) * .14); return `<circle r="${r}" stroke="${k % 2 ? c.ui : c.acc2}" stroke-width="${k ? 8 : 12}" stroke-dasharray="${on.toFixed(0)} ${(len - on).toFixed(0)}" transform="rotate(${(i * 40 + k * 70) % 360})"/>`; }).join("")}</g>`;
}

/* 註冊 */
Object.assign(VN_ART, {
  riso: { group: "vertex", name: "孔版印刷（Risograph）", label: "paper", img: c => `vinyl/art/riso-${c.id}.webp` },
  paper: { group: "vertex", name: "紙雕層次", label: "paper", img: c => `vinyl/art/paper-${c.id}.webp` },
  clay: { group: "vertex", name: "黏土微縮", label: "paper", img: c => `vinyl/art/clay-${c.id}.webp` },
  deco: { group: "vertex", name: "裝飾藝術海報（Art Deco）", label: "paper", img: c => `vinyl/art/deco-${c.id}.webp` },
  glass: { group: "vertex", name: "液態玻璃 3D", label: "clear", groove: .07, img: c => `vinyl/art/glass-${c.id}.webp` },
  lino: { group: "vertex", name: "版畫（麻膠版）", label: "paper", img: c => `vinyl/art/lino-${c.id}.webp` },
  modern: { group: "pd", name: "現代抽象（康丁斯基、德洛內…）", label: "mini", groove: .1, img: c => `vinyl/art/modern-${c.id}.webp` },
  ukiyo: { group: "pd", name: "浮世繪（北齋、廣重）", label: "mini", groove: .1, img: c => `vinyl/art/ukiyo-${c.id}.webp` },
  haeckel: { group: "pd", name: "海克爾《自然的藝術形態》", label: "mini", groove: .1, img: c => `vinyl/art/haeckel-${c.id}.webp` },
  classic: { group: "code", name: "彩色黑膠＋紙標籤", label: "paper", groove: .17, svg: c => `<rect x="-500" y="-500" width="1000" height="1000" fill="${c.vinyl}"/>` },
  geo: { group: "code", name: "中世紀幾何", label: "mini", groove: .08, svg: c => VN_GEO[c.id](c) },
  bauhaus: { group: "code", name: "包浩斯構成", label: "mini", groove: .08, svg: vnBauhaus },
  op: { group: "code", name: "歐普藝術同心圓", label: "mini", groove: .06, svg: vnOp },
  badge: { group: "code", name: "徽章圖示環", label: "paper", groove: .12, svg: vnBadge },
  splat: { group: "code", name: "潑漆彩膠", label: "paper", groove: .14, svg: vnSplat },
  marble: { group: "code", name: "大理石紋彩膠", label: "paper", groove: .12, svg: vnMarble },
  neon: { group: "code", name: "霓虹光環", label: "clear", groove: .05, gap: .5, svg: vnNeon }
});
/* 公有領域名作的出處（圖檔來自 Wikimedia Commons，皆為公有領域） */
const VN_CREDIT = {
  modern: { daily: "Paul Klee, Senecio, 1922", travel: "Robert Delaunay, Circular Forms, Sun No. 2, 1912–13", biz: "Wassily Kandinsky, Composition VIII, 1923", campus: "Wassily Kandinsky, Color Study: Squares with Concentric Circles, 1913",
    career: "Kazimir Malevich, Suprematism, 1915", tech: "Robert Delaunay, Le Premier Disque, 1913", health: "Hilma af Klint, Altarpiece No. 1, Group X, 1915", culture: "Wassily Kandinsky, Several Circles, 1926" },
  ukiyo: { daily: "歌川廣重〈大橋安宅驟雨〉1857", travel: "葛飾北齋〈神奈川沖浪裏〉約 1831", biz: "歌川廣重〈日本橋 朝之景〉約 1833", campus: "歌川廣重〈龜戶梅屋舖〉1857",
    career: "葛飾北齋〈凱風快晴〉約 1831", tech: "葛飾北齋〈駿州江尻〉約 1831", health: "葛飾北齋〈下野黑髮山霧降瀑布〉約 1832", culture: "歌川廣重〈兩國花火〉1858" },
  haeckel: { daily: "Discomedusae（盤水母）", travel: "Diatomea（矽藻）", biz: "Desmidiea（鼓藻）", campus: "Ophiodea（蛇尾）", career: "Cyrtoidea（籠形放射蟲）", tech: "Acanthophracta（棘骨放射蟲）", health: "Spumellaria（泡沫放射蟲）", culture: "Actiniae（海葵）" }
};
