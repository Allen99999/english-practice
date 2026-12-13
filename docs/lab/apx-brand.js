/* APX English 字標提案：六個方向。
   字母都在「字高 100」的座標裡畫（y=0 頂、y=100 基線），顏色一律 currentColor，
   所以黑底、白底只要換 CSS 的 color。English 先用網路字型排，定案後再轉成外框路徑。 */
let APX_UID = 0;
const uid = p => p + "-" + (APX_UID++);

/* 點陣字：5×7 格 */
function dots(rows, cell = 100 / 7, r = 5.3) {
  let s = "";
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === "#") s += `<circle cx="${(x + .5) * cell}" cy="${(y + .5) * cell}" r="${r}"/>`;
  }));
  return s;
}
const DOT = {
  A: ["..#..", ".#.#.", ".#.#.", "#...#", "#####", "#...#", "#...#"],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
};

const APX_CONCEPTS = [
  {
    key: "peak", name: "1　頂峰 Λ", font: "Inter Tight", weight: 500, fs: 137, track: -2,
    idea: "A 拿掉橫槓，只剩一個尖角 Λ，直接就是「頂峰」。字母緊靠、像一個單字（念 Apex）。粗細一致、筆畫切口平直，最俐落。",
    ref: "NASA 蟲形字標、Vercel",
    gap: 9,
    A: () => ({ w: 76, s: `<polygon points="0,100 38,0 76,100 57,100 38,50 19,100"/>` }),
    P: () => ({ w: 71, s: `<path d="M9,100 V9 H38 A23.5,23.5 0 0 1 38,56 H9" fill="none" stroke="currentColor" stroke-width="18"/>` }),
    X: () => ({ w: 74, s: `<polygon points="0,0 20,0 74,100 54,100"/><polygon points="54,0 74,0 20,100 0,100"/>` }),
    symbol: () => `<rect x="0" y="0" width="100" height="100" rx="22"/><polygon fill="var(--bg,#fff)" points="22,76 50,20 78,76 64,76 50,48 36,76"/>`,
    symbolNote: "實心方塊裡挖出 Λ，小尺寸最清楚。",
  },
  {
    key: "mono", name: "2　單線 Monoline", font: "Sora", weight: 300, fs: 140, track: 0,
    idea: "全部同一條粗細、圓頭的線，像精密儀器上的刻字。A 沒有橫槓，改成一個點：站在頂峰上的人。字距放寬，比較輕盈。",
    ref: "Linear、Apple 產品線字標",
    gap: 18,
    A: () => ({ w: 64, s: `<path d="M0,100 L32,0 L64,100" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="74" r="6.5"/>` }),
    P: () => ({ w: 55, s: `<path d="M0,100 V0 H28 A25,25 0 0 1 28,50 H0" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>` }),
    X: () => ({ w: 60, s: `<path d="M0,0 L60,100 M60,0 L0,100" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round"/>` }),
    symbol: () => `<path d="M14,86 L50,14 L86,86" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="68" r="8"/>`,
    symbolNote: "Λ＋一個點；點也可以做成動畫（答對時往上跳）。",
  },
  {
    key: "stencil", name: "3　鏤空 Stencil", font: "Space Grotesk", weight: 500, fs: 142, track: -1,
    idea: "粗字母切出細縫：A 從頂點裂開、P 的圈和直線分開、X 一筆穿過另一筆。像工業標示、軍規器材，科技感最重。",
    ref: "IBM 橫條字標、AMD",
    gap: 8,
    A: () => {
      const m = uid("ma");
      return { w: 80, s: `<mask id="${m}"><rect x="-10" y="-10" width="100" height="120" fill="#fff"/><rect x="36.5" y="-10" width="7" height="120" fill="#000"/></mask><polygon mask="url(#${m})" points="0,100 40,0 80,100 56,100 40,60 24,100"/>` };
    },
    P: () => ({ w: 78, s: `<rect x="0" y="0" width="22" height="100"/><path fill-rule="evenodd" d="M29,0 H48 A30,30 0 0 1 48,60 H29 Z M29,22 H48 A8,8 0 0 1 48,38 H29 Z"/>` }),
    X: () => {
      const m = uid("mx");
      return { w: 80, s: `<mask id="${m}"><rect x="-10" y="-10" width="100" height="120" fill="#fff"/><path d="M12,-10 L68,110" stroke="#000" stroke-width="35"/></mask><polygon points="0,0 24,0 80,100 56,100"/><polygon mask="url(#${m})" points="56,0 80,0 24,100 0,100"/>` };
    },
    symbol: () => {
      const m = uid("ms");
      return `<mask id="${m}"><rect x="-10" y="-10" width="120" height="120" fill="#fff"/><rect x="46" y="-10" width="8" height="120" fill="#000"/></mask><polygon mask="url(#${m})" points="10,92 50,8 90,92 63,92 50,64 37,92"/>`;
    },
    symbolNote: "裂開的 Λ，看起來也像往上的箭頭。",
  },
  {
    key: "ax", name: "4　合字 AX", font: "Manrope", weight: 500, fs: 139, track: -1,
    idea: "平頂的 A 和 X 用同一個斜度，三個字母節奏一致。符號把 A 藏進 X：X 下半部加一條橫槓就變成 A，頭尾兩個字母合成一個。",
    ref: "Volkswagen、Monogram 合字傳統",
    gap: 10,
    A: () => ({ w: 74, s: `<polygon points="0,100 30,0 44,0 74,100 59,100 37,26.7 15,100"/><rect x="18" y="64" width="38" height="14"/>` }),
    P: () => ({ w: 65, s: `<path d="M7,100 V7 H36 A22,22 0 0 1 36,51 H7" fill="none" stroke="currentColor" stroke-width="14"/>` }),
    X: () => ({ w: 74, s: `<polygon points="0,0 15,0 74,100 59,100"/><polygon points="59,0 74,0 15,100 0,100"/>` }),
    symbol: () => `<g transform="translate(13,0)"><polygon points="0,0 15,0 74,100 59,100"/><polygon points="59,0 74,0 15,100 0,100"/><rect x="20" y="70" width="34" height="12"/></g>`,
    symbolNote: "X 的下半部是 A。注意：單獨一個 X 容易聯想到 X（Twitter），橫槓要夠明顯。",
  },
  {
    key: "dot", name: "5　點陣 Dot Matrix", font: "JetBrains Mono", weight: 400, fs: 137, track: 0,
    idea: "APX 用 5×7 的圓點排出來，像電子看板、計算機螢幕；English 用等寬字。很有「程式」感，也很好做成開場動畫（點一顆一顆亮起來）。",
    ref: "Nothing（Ndot 字體）、Teenage Engineering",
    gap: 100 / 7,
    A: () => ({ w: 500 / 7, s: dots(DOT.A) }),
    P: () => ({ w: 500 / 7, s: dots(DOT.P) }),
    X: () => ({ w: 500 / 7, s: dots(DOT.X) }),
    symbol: () => `<g transform="translate(14.3,0)">${dots(DOT.A)}</g>`,
    symbolNote: "點陣的 A。16px 時圓點會糊在一起，favicon 要另外做方點版。",
  },
  {
    key: "wide", name: "6　寬體 Extended", font: "Unbounded", weight: 200, fs: 132, track: 0,
    idea: "字母拉寬、筆畫偏細，像跑車、太空公司的字標，安靜但有速度感。符號是寬 Λ 站在地平線上。",
    ref: "Tesla、Lexus、太空與汽車品牌",
    gap: 14,
    A: () => ({ w: 120, s: `<polygon points="0,100 60,0 120,100 105,100 60,25 15,100"/>` }),
    P: () => ({ w: 104, s: `<path d="M6.5,100 V6.5 H75 A22.5,22.5 0 0 1 75,51.5 H6.5" fill="none" stroke="currentColor" stroke-width="13"/>` }),
    X: () => ({ w: 120, s: `<polygon points="0,0 19,0 120,100 101,100"/><polygon points="101,0 120,0 19,100 0,100"/>` }),
    symbol: () => `<polygon points="14,74 50,14 86,74 77,74 50,29 23,74"/><rect x="4" y="80" width="92" height="8"/>`,
    symbolNote: "地平線上的山峰。很細，16px 要加粗一版。",
  },
];

/* 組字：只有 APX，或 APX English。
   c.wrap(g, W)：把 APX 部分整組再加工（例如斜切錯位）；c.maskAll()：整個字標（含 English）一起切縫；
   c.plate：字母從一塊實心板子挖空（apxFit 時依實際寬度做板子）。 */
function apxMark(c, withEnglish) {
  let x = 0, g = "";
  for (const k of ["A", "P", "X"]) {
    const gl = c[k]();
    g += `<g transform="translate(${x},0)">${gl.s}</g>`;
    x += gl.w + c.gap;
  }
  x -= c.gap;
  if (c.wrap) g = c.wrap(g, x);
  if (withEnglish) {
    const st = c.engStyle ? ` style="${c.engStyle}"` : "";
    g += `<text x="${x + (c.engGap || 46)}" y="100" font-family="'${c.font}'" font-weight="${c.weight}" font-size="${c.fs}" letter-spacing="${c.track}" fill="currentColor"${st}>English</text>`;
  }
  let defs = "";
  if (c.maskAll) {
    const m = uid("mall");
    defs += `<mask id="${m}" maskUnits="userSpaceOnUse" x="-300" y="-300" width="4000" height="700"><rect x="-300" y="-300" width="4000" height="700" fill="#fff"/>${c.maskAll(x)}</mask>`;
    g = `<g mask="url(#${m})">${g}</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x} 100" fill="currentColor" data-fit="1"${c.plate ? ' data-plate="1"' : ""}><g>${g}</g><defs>${defs}</defs></svg>`;
}
function apxSymbol(c) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor">${c.symbol()}</svg>`;
}
/* 字型載入後依實際寬度調整 viewBox */
function apxFit(root = document) {
  const NS = "http://www.w3.org/2000/svg";
  root.querySelectorAll("svg[data-fit]").forEach(s => {
    const g = s.firstElementChild;
    let b = g.getBBox(), p = 10;
    if (s.dataset.plate && !s.dataset.plated) {
      s.dataset.plated = 1;
      const q = 26, id = uid("plate"), y0 = Math.min(b.y, 0) - q, h = Math.max(b.y + b.height, 100) + q - y0;
      const m = document.createElementNS(NS, "mask");
      m.setAttribute("id", id); m.setAttribute("maskUnits", "userSpaceOnUse");
      const wr = document.createElementNS(NS, "rect");
      Object.entries({ x: b.x - q, y: y0, width: b.width + 2 * q, height: h, fill: "#fff" }).forEach(([k, v]) => wr.setAttribute(k, v));
      m.setAttribute("x", b.x - q); m.setAttribute("y", y0); m.setAttribute("width", b.width + 2 * q); m.setAttribute("height", h);
      const cl = g.cloneNode(true); cl.setAttribute("style", "color:#000");
      m.append(wr, cl); s.querySelector("defs").append(m);
      const pr = document.createElementNS(NS, "rect");
      Object.entries({ x: b.x - q, y: y0, width: b.width + 2 * q, height: h, rx: 10, mask: `url(#${id})` }).forEach(([k, v]) => pr.setAttribute(k, v));
      g.setAttribute("opacity", 0); s.append(pr);
      b = { x: b.x - q, y: y0, width: b.width + 2 * q, height: h }; p = 4;
    } else if (s.dataset.plated) return;
    const y0 = Math.min(b.y, 0) - p, y1 = Math.max(b.y + b.height, 100) + p;
    s.setAttribute("viewBox", `${b.x - p} ${y0} ${b.width + 2 * p} ${y1 - y0}`);
  });
}
