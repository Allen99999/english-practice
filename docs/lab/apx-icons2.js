/* ===== APX English App 圖示 v4（2026-12-14）：Allen 選了 L2（白底黑字 APX），用它改出白底 3、黑底 3，加上 Pip 和學習小圖示 =====
   需要先載入 ../js/brand.js、pip-icons.js、apx-icons.js（icAPX、IC_BOX、IC_LIGHT、IC_DARK）。名字一律 I4_ 開頭。
   字標座標：icAPX(x, y, w) 的倍率 k＝w/464，字母原點換算 X＝x＋(vx＋4)k、Y＝y＋(vy＋32)k；A 在 vx 0～150、P 166～290、X 306～456。 */
const I4_W = 600, I4_K = I4_W / 464, I4_X = 512 - I4_W / 2;
const I4_INK = "oklch(0.13 0 0)";
/* 字標放在字母頂端 top 的位置 */
const i4Mark = (top, color, dot = true) => icAPX(I4_X, top - 32 * I4_K, I4_W, color, dot);
const i4x = vx => I4_X + (vx + 4) * I4_K;   // 字標內的 x 換成畫面 x
/* 打開的書：中心 cx、上緣 y、寬 w；fill＝頁面、line＝線條 */
const i4Book = (cx, y, w, fill, line, sw = 12) => {
  const h = w * .42, l = cx - w / 2, r = cx + w / 2;
  const rows = [0, 1, 2].map(i => { const yy = y + h * (.3 + i * .2);
    return `<path d="M${l + w * .08} ${yy} Q${cx - w * .25} ${yy - h * .05} ${cx - w * .06} ${yy + h * .03}" /><path d="M${cx + w * .06} ${yy + h * .03} Q${cx + w * .25} ${yy - h * .05} ${r - w * .08} ${yy}" />`; }).join("");
  return `<g stroke-linejoin="round" stroke-linecap="round">
    <path d="M${cx} ${y + h * .1} Q${cx - w * .22} ${y - h * .08} ${l} ${y} L${l} ${y + h} Q${cx - w * .22} ${y + h * .9} ${cx} ${y + h * 1.08} Z" fill="${fill}" stroke="${line}" stroke-width="${sw}"/>
    <path d="M${cx} ${y + h * .1} Q${cx + w * .22} ${y - h * .08} ${r} ${y} L${r} ${y + h} Q${cx + w * .22} ${y + h * .9} ${cx} ${y + h * 1.08} Z" fill="${fill}" stroke="${line}" stroke-width="${sw}"/>
    <g fill="none" stroke="${line}" stroke-width="${sw * .7}" opacity=".55">${rows}</g></g>`;
};
/* 學士帽：中心 cx、帽頂 y、寬 w */
const i4Cap = (cx, y, w, fill, tassel) => `<g><path d="M${cx - w * .3} ${y + w * .18} Q${cx} ${y + w * .1} ${cx + w * .3} ${y + w * .18} L${cx + w * .3} ${y + w * .34} Q${cx} ${y + w * .26} ${cx - w * .3} ${y + w * .34} Z" fill="${fill}"/>
  <path d="M${cx} ${y} L${cx + w / 2} ${y + w * .17} L${cx} ${y + w * .34} L${cx - w / 2} ${y + w * .17} Z" fill="${fill}"/><path d="M${cx} ${y} L${cx + w / 2} ${y + w * .17} L${cx} ${y + w * .34} L${cx - w / 2} ${y + w * .17} Z" fill="url(#pipSheen)"/>
  <path d="M${cx} ${y + w * .17} Q${cx + w * .36} ${y + w * .2} ${cx + w * .38} ${y + w * .42}" fill="none" stroke="${tassel}" stroke-width="${w * .035}" stroke-linecap="round"/><rect x="${cx + w * .35}" y="${y + w * .4}" width="${w * .07}" height="${w * .14}" rx="${w * .02}" fill="${tassel}"/><circle cx="${cx}" cy="${y + w * .17}" r="${w * .03}" fill="${tassel}"/></g>`;
/* 鉛筆：筆尖在 (x, y)，往右上 ang 度，長 len */
const i4Pencil = (x, y, len, ang, body, line) => `<g transform="translate(${x} ${y}) rotate(${-ang})" stroke="${line}" stroke-width="10" stroke-linejoin="round">
  <path d="M0 0 L${len * .2} -${len * .085} L${len * .2} ${len * .085} Z" fill="${body}"/><path d="M0 0 L${len * .07} -${len * .03} L${len * .07} ${len * .03} Z" fill="${line}"/>
  <rect x="${len * .2}" y="-${len * .085}" width="${len * .62}" height="${len * .17}" fill="${body}"/><rect x="${len * .82}" y="-${len * .085}" width="${len * .18}" height="${len * .17}" rx="${len * .04}" fill="${line}"/></g>`;

const APX_ICONS4 = [
  /* ---------- 白底 ---------- */
  { id: "W1", group: "白底", name: "W1　Pip 就是那個點", note: "L2 原樣，只把 A 頂上的點換成一隻小 Pip，坐在山頂舉雙手。最接近你選的那個，遠看還是 APX。",
    svg: frame("W1", IC_LIGHT("bgW1"), `${IC_BOX} fill="url(#bgW1)"/>${i4Mark(500, I4_INK, false)}
      ${pip(i4x(75), 334, 190, { arms: [150, -150], legs: [12, -12], look: [0, -.04] })}`) },
  { id: "W2", group: "白底", name: "W2　躲在書後面", note: "APX 往上移，下面一本打開的書，Pip 從書後面探出眼睛、兩手扒著書頁。書＝讀、練習。",
    svg: frame("W2", IC_LIGHT("bgW2"), `${IC_BOX} fill="url(#bgW2)"/>${i4Mark(270, I4_INK)}
      ${pip(512, 536, 300, { look: [0, -.03] })}
      ${i4Book(512, 668, 470, "#fff", I4_INK, 14)}
      <circle cx="418" cy="672" r="24" fill="${I4_INK}"/><circle cx="606" cy="672" r="24" fill="${I4_INK}"/>`) },
  { id: "W3", group: "白底", name: "W3　從下面抬頭看", note: "APX 在上面，大大的 Pip 從圖示下緣探頭，抬頭看著字標。最可愛，也最像「角色在看你」。",
    svg: frame("W3", IC_LIGHT("bgW3"), `${IC_BOX} fill="url(#bgW3)"/>${i4Mark(290, I4_INK)}
      ${pip(512, 590, 640, { look: [0, -.05] })}`) },

  /* ---------- 黑底 ---------- */
  { id: "K1", group: "黑底", name: "K1　戴學士帽登頂", note: "黑底白字 APX，Pip 戴學士帽站在 A 的山頂（取代那個點），白色貼紙邊讓黑色 Pip 跳出來。帽子＝畢業、拿到證照。",
    svg: frame("K1", IC_DARK("bgK1") + outline("rimK1", 8, "#fff", 1), `${IC_BOX} fill="url(#bgK1)"/>${i4Mark(560, "#fff", false)}
      <g filter="url(#rimK1)">${pip(i4x(75), 362, 180, { arms: [150, -150], legs: [12, -12], look: [0, -.04] })}${i4Cap(i4x(75), 300, 200, I4_INK, "#fff")}</g>`) },
  { id: "K2", group: "黑底", name: "K2　拿鉛筆畫底線", note: "黑底白字 APX，底下一條鉛筆剛畫好的底線，鉛筆斜放在線的尾巴；Pip 從右下角探頭看。鉛筆＝寫作、練習。",
    svg: frame("K2", IC_DARK("bgK2") + outline("rimK2", 6, "#fff", .9, 4), `${IC_BOX} fill="url(#bgK2)"/>${i4Mark(330, "#fff")}
      <path d="M${I4_X + 6} 562 Q512 550 ${I4_X + 460} 560" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/>
      ${i4Pencil(I4_X + 470, 560, 230, 20, "#fff", I4_INK)}
      <g filter="url(#rimK2)">${pip(330, 650, 420, { look: [.035, -.04] })}</g>`) },
  { id: "K3", group: "黑底", name: "K3　抱著書", note: "黑底白字 APX，Pip 在下面雙手抱著一本打開的白色書、抬頭看字標。和 W2 同一本書，但 Pip 整隻露出來。",
    svg: frame("K3", IC_DARK("bgK3") + outline("rimK3", 8, "#fff", 1), `${IC_BOX} fill="url(#bgK3)"/>${i4Mark(240, "#fff")}
      <g filter="url(#rimK3)">${pip(512, 470, 380, { legs: [6, -6], look: [0, -.04] })}</g>
      ${i4Book(512, 660, 360, "#fff", I4_INK, 12)}
      <circle cx="345" cy="700" r="26" fill="${I4_INK}" stroke="#fff" stroke-width="8"/><circle cx="679" cy="700" r="26" fill="${I4_INK}" stroke="#fff" stroke-width="8"/>`) },
];
