/* ===== APX English App 圖示（2026-12-14）：字標 2、吉祥物 2、字標＋吉祥物 2 =====
   需要先載入 ../js/brand.js（APX_BRAND）和 pip-icons.js（pip、outline、grad、spot、frame、sparkle）。
   lab 的 js 都是全域變數，這支的名字一律用 IC_ 開頭，避免和前面幾支重複。 */
const IC_A = "0,100 75,0 150,100 110,100 75,53.3 40,100";   // 和 brand.js 的 A 同一個形狀
/* A（＋點）：x0＝左邊、ty＝山頂 y、s＝倍率 */
const icA = (x0, ty, s, fill, dot = true) => `<g transform="translate(${x0} ${ty}) scale(${s})" fill="${fill}"><polygon points="${IC_A}"/>${dot ? `<circle cx="75" cy="-18" r="10"/>` : ""}</g>`;
/* APX 字標（不含 English）：放在 (x, y) 寬 w；字母頂端在 y＋32·w/464 */
const icAPX = (x, y, w, color, dot = true) => APX_BRAND.logo({ english: false, dot })
  .replace('<svg class="apx-logo"', `<svg x="${x}" y="${y}" width="${w}" height="${w * 136 / 464}" style="color:${color}"`);
const IC_BOX = `<rect x="100" y="100" width="824" height="824"`;
const IC_DARK = (id) => grad(id, "oklch(0.24 0.004 260)", "oklch(0.09 0 0)");
const IC_LIGHT = (id) => grad(id, "oklch(0.995 0 0)", "oklch(0.9 0.003 260)");

const APX_ICONS = [
  { id: "L1", group: "字標", name: "L1　登頂符號・黑", note: "只有 A＋山頂的點（字標裡的符號），白色放大在黑底正中間，頂上一圈很淡的光。最簡潔，16px 也認得出來。",
    svg: frame("L1", IC_DARK("bgL1") + spot("glL1", ".5", ".22", ".6", "#fff", .16) + grad("aL1", "#ffffff", "oklch(0.82 0 0)"),
      `${IC_BOX} fill="url(#bgL1)"/>${IC_BOX} fill="url(#glL1)"/>${icA(252, 387, 3.47, "url(#aL1)")}`) },
  { id: "L2", group: "字標", name: "L2　APX 字標・白", note: "白底黑字的 APX 短標（含山頂的點），像產品名牌。和網站首頁的字標一模一樣，但小尺寸時字會變細。",
    svg: frame("L2", IC_LIGHT("bgL2"),
      `${IC_BOX} fill="url(#bgL2)"/>${icAPX(142, 390, 740, "oklch(0.13 0 0)")}`) },

  { id: "M1", group: "吉祥物", name: "M1　Pip 揮手・白", note: "白底上一隻大大的黑色 Pip 在揮手，腳下一點影子。黑白最強烈的對比，和字標同一套顏色，只留 Pip 臉頰的粉紅。",
    svg: frame("M1", IC_LIGHT("bgM1"),
      `${IC_BOX} fill="url(#bgM1)"/><ellipse cx="512" cy="790" rx="190" ry="22" fill="oklch(0.13 0 0)" opacity=".12"/>
       ${pip(512, 300, 500, { arms: [30, -150], legs: [6, -6], look: [.02, -.02] })}`) },
  { id: "M2", group: "吉祥物", name: "M2　Pip 探頭・黑", note: "黑底，Pip 從下面探出半個身體往上看，邊緣一圈白色輪廓光把牠從黑底襯出來，頂上一顆小星星。",
    svg: frame("M2", IC_DARK("bgM2") + spot("glM2", ".5", ".35", ".55", "#fff", .14) + outline("rimM2", 6, "#fff", .9, 4),
      `${IC_BOX} fill="url(#bgM2)"/>${IC_BOX} fill="url(#glM2)"/>${sparkle(512, 300, 1.3, "#fff")}${sparkle(300, 420, .5, "oklch(0.8 0 0)")}${sparkle(740, 380, .6, "oklch(0.8 0 0)")}
       <g filter="url(#rimM2)">${pip(512, 470, 860, { look: [0, -.045] })}</g>`) },

  { id: "B1", group: "字標＋吉祥物", name: "B1　Pip 就是那個點・白", note: "字標的 A，但山頂的點換成 Pip 本人：Pip 爬上 A 的山頂舉雙手。和開場動畫「點跳上山頂」是同一個故事。",
    svg: frame("B1", IC_LIGHT("bgB1"),
      `${IC_BOX} fill="url(#bgB1)"/>${icA(264, 515, 3.3, "oklch(0.13 0 0)", false)}
       ${sparkle(300, 330, .55, "oklch(0.13 0 0)")}${sparkle(735, 290, .4, "oklch(0.13 0 0)")}
       ${pip(512, 300, 240, { arms: [150, -150], legs: [10, -10], look: [0, -.04] })}`) },
  { id: "B2", group: "字標＋吉祥物", name: "B2　Pip 站在 APX 上・黑", note: "黑底白字的 APX（沒有點），Pip 加一圈白色貼紙邊，站在字標上面歡呼。名字和角色一次都看到，但小尺寸時字比較小。",
    svg: frame("B2", IC_DARK("bgB2") + spot("glB2", ".5", ".3", ".55", "#fff", .12) + outline("rimB2", 9, "#fff", 1),
      `${IC_BOX} fill="url(#bgB2)"/>${IC_BOX} fill="url(#glB2)"/>${icAPX(192, 596, 640, "#fff", false)}
       <g filter="url(#rimB2)">${pip(512, 300, 330, { arms: [150, -150], legs: [8, -8], look: [0, -.03] })}</g>`) },
];
