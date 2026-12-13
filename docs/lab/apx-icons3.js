/* ===== APX English App 圖示 v5（2026-12-14）：Allen 選 W3（APX＋Pip 從下緣抬頭看），加學習元素再做 4 款：白底 2、黑底 2 =====
   需要先載入 brand.js、pip-icons.js、apx-icons.js、apx-icons2.js（i4Mark、i4Cap、i4Pencil、I4_INK）。名字一律 I5_ 開頭。
   大 Pip：pip(512, 590, 640)：身體 x 192～832、頭頂 y 590，眼睛中心 (389, 801)、(635, 801)，眼白半徑約 85×102。 */
const I5_PIP = (o = {}) => pip(512, 590, 640, Object.assign({ look: [0, -.05] }, o));
/* 圓眼鏡：框線 col，畫在眼睛外圈 */
const i5Glasses = col => `<g fill="none" stroke="${col}" stroke-width="16"><circle cx="389" cy="801" r="112"/><circle cx="635" cy="801" r="112"/>
  <path d="M478 772 Q512 750 546 772"/><path d="M278 770 L200 740"/><path d="M746 770 L824 740"/></g>`;
/* 疊在頭上的書：每本 [寬, 傾斜度, 書背顏色] */
const i5Books = (fill, line) => [[390, -4, 0], [350, 3, 1], [310, -2, 0]].map(([w, r, k], i) => {
  const h = 64, y = 540 - i * (h + 4), x = 512 - w / 2;
  return `<g transform="rotate(${r} 512 ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${k ? line : fill}" stroke="${line}" stroke-width="10"/>
    <path d="M${x + 22} ${y + 14} V${y + h - 14} M${x + w - 22} ${y + 14} V${y + h - 14}" stroke="${k ? fill : line}" stroke-width="8" stroke-linecap="round"/>
    <rect x="${512 - w * .18}" y="${y + h * .36}" width="${w * .36}" height="${h * .28}" rx="5" fill="${k ? fill : line}"/></g>`; }).join("");
/* 耳機：頭帶跨過 Pip 頭頂，兩邊耳罩 */
const i5Phones = (band, cup, light) => `<path d="M215 830 Q200 548 512 540 Q824 548 809 830" fill="none" stroke="${band}" stroke-width="38" stroke-linecap="round"/>
  <rect x="150" y="740" width="112" height="190" rx="46" fill="${cup}" stroke="${band}" stroke-width="12"/><rect x="762" y="740" width="112" height="190" rx="46" fill="${cup}" stroke="${band}" stroke-width="12"/>
  <rect x="178" y="780" width="22" height="110" rx="11" fill="${light}"/><rect x="824" y="780" width="22" height="110" rx="11" fill="${light}"/>`;
const i5Note = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><ellipse cx="0" cy="0" rx="22" ry="17" transform="rotate(-20)"/><path d="M16 -6 V-96 L64 -110 V-84 L28 -74 V-6 Z"/></g>`;

const APX_ICONS5 = [
  { id: "P1", group: "白底", name: "P1　戴學士帽", note: "W3 原樣，Pip 頭頂戴一頂學士帽、流蘇垂在旁邊。帽子＝畢業、拿到證照，一眼看得出是學習的 App。",
    svg: frame("P1", IC_LIGHT("bgP1"), `${IC_BOX} fill="url(#bgP1)"/>${i4Mark(260, I4_INK)}
      ${I5_PIP()}${i4Cap(512, 478, 400, I4_INK, I4_INK)}`) },
  { id: "P2", group: "白底", name: "P2　眼鏡＋鉛筆", note: "Pip 戴上白框圓眼鏡（認真讀書的樣子），頭頂斜插一支鉛筆。小尺寸時眼鏡會讓眼睛更醒目。",
    svg: frame("P2", IC_LIGHT("bgP2"), `${IC_BOX} fill="url(#bgP2)"/>${i4Mark(260, I4_INK)}
      ${i4Pencil(600, 650, 250, 56, "#fff", I4_INK)}${I5_PIP()}${i5Glasses("#fff")}`) },
  { id: "P3", group: "黑底", name: "P3　頭上疊三本書", note: "黑底白字 APX，Pip 頭上頂著三本疊起來的書（中間那本反白），白色輪廓光把 Pip 從黑底襯出來。",
    svg: frame("P3", IC_DARK("bgP3") + outline("rimP3", 6, "#fff", .9, 4), `${IC_BOX} fill="url(#bgP3)"/>${i4Mark(220, "#fff")}
      <g filter="url(#rimP3)">${I5_PIP()}</g>${i5Books("#fff", I4_INK)}`) },
  { id: "P4", group: "黑底", name: "P4　戴耳機聽", note: "黑底白字 APX，Pip 戴一副白色大耳機抬頭聽，旁邊飄一顆音符。耳機＝聽力、口說練習。",
    svg: frame("P4", IC_DARK("bgP4") + outline("rimP4", 6, "#fff", .9, 4), `${IC_BOX} fill="url(#bgP4)"/>${i4Mark(260, "#fff")}
      <g filter="url(#rimP4)">${I5_PIP()}</g>${i5Phones("#fff", I4_INK, "#fff")}${i5Note(806, 560, .9, "#fff")}`) },
];
