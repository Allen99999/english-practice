/* APX English 字標提案・第二輪：鏤空 × 寬體，比第一輪更粗、更大膽。
   用 apx-brand.js 的 apxMark／apxSymbol／apxFit 組字。 */

/* 鏤空・重磅字母（S 系列共用） */
const SG = {
  A: () => {
    const m = uid("sa");
    return { w: 88, s: `<mask id="${m}"><rect x="-10" y="-10" width="110" height="120" fill="#fff"/><rect x="40.5" y="-10" width="7" height="120" fill="#000"/></mask><polygon mask="url(#${m})" points="0,100 30,0 58,0 88,100 60,100 44,46.7 28,100"/>` };
  },
  P: () => ({ w: 86, s: `<rect x="0" y="0" width="28" height="100"/><path fill-rule="evenodd" d="M35,0 H54 A32,32 0 0 1 54,64 H35 Z M35,26 H54 A6,6 0 0 1 54,38 H35 Z"/>` }),
  X: () => {
    const m = uid("sx");
    return { w: 86, s: `<mask id="${m}"><rect x="-10" y="-10" width="110" height="120" fill="#fff"/><path d="M14,-10 L72,110" stroke="#000" stroke-width="38"/></mask><polygon points="0,0 28,0 86,100 58,100"/><polygon mask="url(#${m})" points="58,0 86,0 28,100 0,100"/>` };
  },
};
/* 寬體・重磅字母（W 系列共用）：實心三角 A */
const WG = {
  A: () => ({ w: 150, s: `<polygon points="0,100 75,0 150,100 110,100 75,53.3 40,100"/>` }),
  P: () => ({ w: 124, s: `<path d="M13,100 V13 H92 A19,19 0 0 1 92,51 H13" fill="none" stroke="currentColor" stroke-width="26"/>` }),
  X: () => ({ w: 150, s: `<polygon points="0,0 36,0 150,100 114,100"/><polygon points="114,0 150,0 36,100 0,100"/>` }),
};
/* 寬體・鏤空字母（F2 用） */
const FG = {
  A: () => {
    const m = uid("fa");
    return { w: 140, s: `<mask id="${m}"><rect x="-10" y="-10" width="160" height="120" fill="#fff"/><rect x="66.5" y="-10" width="7" height="120" fill="#000"/></mask><polygon mask="url(#${m})" points="0,100 70,0 140,100 116,100 70,34.3 24,100"/>` };
  },
  P: () => ({ w: 116, s: `<rect x="0" y="0" width="20" height="100"/><path fill-rule="evenodd" d="M27,0 H86 A30,30 0 0 1 86,60 H27 Z M27,20 H86 A10,10 0 0 1 86,40 H27 Z"/>` }),
  X: () => {
    const m = uid("fx");
    return { w: 140, s: `<mask id="${m}"><rect x="-10" y="-10" width="160" height="120" fill="#fff"/><path d="M14,-10 L126,110" stroke="#000" stroke-width="33"/></mask><polygon points="0,0 28,0 140,100 112,100"/><polygon mask="url(#${m})" points="112,0 140,0 28,100 0,100"/>` };
  },
};

/* 一刀斜劃過去，上半截沿著刀口滑開 */
function slice(g, W, y1 = 88, y2 = 22, gap = 6, shift = 10) {
  const a = uid("cb"), b = uid("ct"), dx = W + 60, dy = y2 - y1, L = Math.hypot(dx, dy);
  const sx = (shift * dx / L).toFixed(2), sy = (shift * dy / L).toFixed(2), h = gap / 2;
  return `<defs><clipPath id="${a}"><polygon points="-30,${y1 + h} ${W + 30},${y2 + h} ${W + 30},300 -30,300"/></clipPath>` +
    `<clipPath id="${b}"><polygon points="-30,-300 ${W + 30},-300 ${W + 30},${y2 - h} -30,${y1 - h}"/></clipPath></defs>` +
    `<g clip-path="url(#${a})">${g}</g><g transform="translate(${sx},${sy})"><g clip-path="url(#${b})">${g}</g></g>`;
}

const APX_R2 = [
  {
    key: "bridge", tag: "鏤空", name: "S1　軍規 Bridge", font: "Saira Stencil One", weight: 400, fs: 143, track: 0, gap: 9,
    idea: "最粗的鏤空字：平頂的 A 從中間裂開、P 的圈和直線斷開、X 被另一筆切斷。English 也用鏤空字體，整組像噴在貨櫃、器材箱上的編號。",
    ...SG,
    symbol: () => `<g transform="translate(6,0)">${SG.A().s}</g>`,
    symbolNote: "裂開的平頂 A，像兩片往中間靠的刀刃。",
  },
  {
    key: "plate", tag: "鏤空", name: "S2　鋼板 Plate", font: "Saira Stencil One", weight: 400, fs: 143, track: 0, gap: 9, plate: true,
    idea: "整個字標是一塊實心的黑板子，字母從板子上挖空，斷開的地方就是板子連著的「橋」。最搶眼，放在頁首、貼紙、衣服上都很有存在感。",
    ...SG,
    symbol: () => {
      const m = uid("sp");
      return `<mask id="${m}"><rect x="0" y="0" width="100" height="100" fill="#fff"/><g transform="translate(18,20) scale(.72)" style="color:#000">${SG.A().s}</g></mask><rect x="0" y="0" width="100" height="100" rx="18" mask="url(#${m})"/>`;
    },
    symbolNote: "方形鋼板挖出 A。直接就能當 App 圖示的底。",
  },
  {
    key: "solid", tag: "寬體", name: "W1　實心寬體 Solid Wide", font: "Michroma", weight: 400, fs: 112, track: 0, gap: 16, engGap: 52,
    idea: "又寬又粗：A 是一座實心的山，只在底部留一個三角缺口。和第一輪細的寬體相反，這版很重、很穩，像跑車車尾的字。",
    ...WG,
    symbol: () => `<g transform="translate(5,20) scale(.6)">${WG.A().s}</g>`,
    symbolNote: "一座實心的山。16px 也看得出來。",
  },
  {
    key: "scan", tag: "融合", name: "F1　掃描線 Scanline", font: "Krona One", weight: 400, fs: 108, track: 0, gap: 16, engGap: 52,
    idea: "寬體重磅字母，整個字標（連 English）被兩條橫縫一刀切過，像雷射掃描、高速移動的殘影。寬體的穩加上鏤空的銳利。",
    ...WG,
    maskAll: () => `<rect x="-300" y="46" width="4000" height="7" fill="#000"/><rect x="-300" y="70" width="4000" height="7" fill="#000"/>`,
    symbol: () => {
      const m = uid("ss");
      return `<mask id="${m}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/><rect x="0" y="38.6" width="100" height="5" fill="#000"/><rect x="0" y="56" width="100" height="5" fill="#000"/></mask><g mask="url(#${m})"><g transform="translate(5,20) scale(.6)">${WG.A().s}</g></g>`;
    },
    symbolNote: "被兩道光切過的山。動畫可以讓縫從左掃到右。",
  },
  {
    key: "splitwide", tag: "融合", name: "F2　裂峰 Split Wide", font: "Syncopate", weight: 700, fs: 104, track: 6, gap: 14, engGap: 50,
    idea: "寬體的字母用鏤空的方式斷開：寬 Λ 從頂點裂成兩半、P 的圈脫離直線、X 一筆穿過一筆。English 用寬的大寫字體、字距拉開，整體像太空任務的徽章。",
    ...FG,
    symbol: () => `<g transform="translate(5.2,8) scale(.64)">${FG.A().s}</g><rect x="5" y="80" width="42.8" height="9"/><rect x="52.2" y="80" width="42.8" height="9"/>`,
    symbolNote: "裂開的山峰，底下的地平線也跟著裂開。",
  },
  {
    key: "slice", tag: "融合", name: "F3　刀劃 Slice", font: "Krona One", weight: 400, fs: 108, track: 0, gap: 16, engGap: 58,
    idea: "寬體重磅的 APX 被一刀斜斜劃開，上半截順著刀口往右上滑出去。最大膽的一個：一看就是「往上衝」，很適合做開場動畫（先完整，再一刀切開）。",
    ...WG,
    wrap: (g, W) => slice(g, W),
    symbol: () => slice(`<g transform="translate(5,20) scale(.6)">${WG.A().s}</g>`, 100, 74, 48, 5, 7),
    symbolNote: "被切開、上半截往上滑的山。",
  },
];
