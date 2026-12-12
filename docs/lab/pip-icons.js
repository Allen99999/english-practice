/* ===== Apex English App 圖示 v2：Pip 本尊＋深色底（畫法沿用 Life Dashboard 的 design/icons/icons.js） =====
   每個圖示是 1024×1024 的 SVG，圖示本體在 100～924 的圓角方塊裡（輸出 PNG 時裁掉外圍）。 */
const INK = "oklch(0.13 0 0)";
const GOLD = "oklch(0.82 0.1 80)", GOLD_D = "oklch(0.66 0.11 70)";
const SK = { green: "oklch(0.72 0.14 155)", orange: "oklch(0.74 0.14 55)", purple: "oklch(0.66 0.16 295)", blue: "oklch(0.7 0.13 250)", pink: "oklch(0.74 0.14 0)", cyan: "oklch(0.8 0.12 200)" };

/* Pip：cx＝中心 x，top＝頭頂 y，w＝身體寬；o.arms／o.legs＝角度（0 朝下、150 往上），o.look＝眼珠偏移 */
function pip(cx, top, w, o = {}) {
  const h = w * .66, x = cx - w / 2, y = top, col = o.color || INK;
  const body = `M${x + .5 * w},${y} A${.5 * w},${.66 * h} 0 0 1 ${x + w},${y + .66 * h} A${.44 * w},${.34 * h} 0 0 1 ${x + .56 * w},${y + h} L${x + .44 * w},${y + h} A${.44 * w},${.34 * h} 0 0 1 ${x},${y + .66 * h} A${.5 * w},${.66 * h} 0 0 1 ${x + .5 * w},${y} Z`;
  const sw = w * .095, L = w * .36;
  const arm = (side, deg) => { const ox = side === "l" ? x + .08 * w : x + .92 * w, oy = y + .46 * h, a = deg * Math.PI / 180;
    return `<line x1="${ox}" y1="${oy}" x2="${ox - Math.sin(a) * L}" y2="${oy + Math.cos(a) * L}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`; };
  const leg = (side, deg = 0) => { const ox = side === "l" ? x + .3 * w : x + .7 * w, oy = y + h - 4, a = deg * Math.PI / 180, LL = w * .24;
    return `<line x1="${ox}" y1="${oy}" x2="${ox - Math.sin(a) * LL}" y2="${oy + Math.cos(a) * LL}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`; };
  const ew = .265 * w, eh = .32 * w, ec = .1925 * w, ey = y + h / 2, pr = .0675 * w, [dx, dy] = o.look || [0, 0];
  const eye = ex => `<ellipse cx="${ex}" cy="${ey}" rx="${ew / 2}" ry="${eh / 2}" fill="#fff"/><circle cx="${ex + dx * w}" cy="${ey + dy * w}" r="${pr}" fill="${INK}"/><circle cx="${ex + dx * w - pr * .35}" cy="${ey + dy * w - pr * .35}" r="${pr * .28}" fill="#fff"/>`;
  const blush = `<ellipse cx="${cx - .36 * w}" cy="${ey + .16 * w}" rx="${.06 * w}" ry="${.032 * w}" fill="oklch(0.74 0.13 15)"/><ellipse cx="${cx + .36 * w}" cy="${ey + .16 * w}" rx="${.06 * w}" ry="${.032 * w}" fill="oklch(0.74 0.13 15)"/>`;
  return `<g>${o.arms ? arm("l", o.arms[0]) + arm("r", o.arms[1]) : ""}${o.legs ? leg("l", o.legs[0]) + leg("r", o.legs[1]) : ""}<path d="${body}" fill="${col}"/><path d="${body}" fill="url(#pipSheen)"/>${eye(cx - ec)}${eye(cx + ec)}${blush}</g>`;
}
/* 輪廓：r＝外擴寬度，blur＝柔光（0 是實心白邊＝貼紙） */
const outline = (id, r, col, op, blur = 0) => `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="d"/>${blur ? `<feGaussianBlur in="d" stdDeviation="${blur}" result="d"/>` : ""}<feFlood flood-color="${col}" flood-opacity="${op}"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
const grad = (id, top, bot) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>`;
const spot = (id, cx, cy, r, col, op) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
const ICON_BOX = `<rect x="100" y="100" width="824" height="824"`;
function frame(id, defs, inner) {
  return `<svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg"><defs>
    <clipPath id="c${id}"><rect x="100" y="100" width="824" height="824" rx="185"/></clipPath>
    <linearGradient id="pipSheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="gl${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/></linearGradient>
    ${defs}</defs>
  <g clip-path="url(#c${id})">${inner}${ICON_BOX} fill="url(#gl${id})"/></g>
  <rect x="102" y="102" width="820" height="820" rx="183" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="4"/></svg>`;
}
const confetti = list => list.map(([x, y, c, r, k]) => k === "dot" ? `<circle cx="${x}" cy="${y}" r="${r || 13}" fill="${c}"/>`
  : `<rect x="${x - 8}" y="${y - 27}" width="16" height="54" rx="8" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join("");
const sparkle = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-40 9-9 40 0 9 9 0 40-9 9-40 0-9-9z" fill="${c}"/>`;
const tileL = (x, y, s, ch, bg, fg, r) => `<g transform="rotate(${r} ${x + s / 2} ${y + s / 2})"><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * .22}" fill="${bg}"/>
  <text x="${x + s / 2}" y="${y + s * .74}" text-anchor="middle" font-family="ui-rounded,'SF Pro Rounded','Arial Rounded MT Bold',system-ui,sans-serif" font-weight="900" font-size="${s * .68}" fill="${fg}">${ch}</text></g>`;

const PIP_ICONS = [
  { id: "e1", name: "E1　登頂", note: "Apex＝頂峰。Pip 站在白雪山頂舉雙手，左上金色、右邊藍色兩道聚光燈，金色星星在閃。",
    svg: frame("e1",
      grad("bge1", "oklch(0.25 0.012 260)", "oklch(0.1 0 0)") + spot("s1a", ".25", ".18", ".55", GOLD, .55) + spot("s1b", ".85", ".35", ".45", SK.blue, .35)
      + grad("mt1", "oklch(0.36 0.01 260)", "oklch(0.17 0.005 260)") + outline("rim1", 4, "oklch(0.88 0.03 80)", .6, 3),
      `${ICON_BOX} fill="url(#bge1)"/>${ICON_BOX} fill="url(#s1a)"/>${ICON_BOX} fill="url(#s1b)"/>
       <path d="M60 940 L512 612 L980 940 Z" fill="url(#mt1)"/>
       <path d="M512 612 L590 669 L560 660 L536 684 L512 662 L488 684 L462 660 L434 669 Z" fill="#f4f4f6"/>
       ${sparkle(250, 300, 1, GOLD)}${sparkle(790, 250, .7, GOLD)}${sparkle(820, 470, .45, "#fff")}${sparkle(220, 520, .5, "#fff")}
       <g filter="url(#rim1)">${pip(512, 332, 400, { arms: [150, -150], legs: [0, 0], look: [0, -.03] })}</g>`) },
  { id: "e2", name: "E2　畢業貼紙", note: "深藍黑底，Pip 戴學士帽、加一圈粗白邊像貼紙，金色流蘇，聽說讀寫四色彩帶。",
    svg: frame("e2", grad("bge2", "oklch(0.27 0.035 255)", "oklch(0.13 0.02 255)") + outline("rim2", 14, "#fff", 1),
      `${ICON_BOX} fill="url(#bge2)"/>
       ${confetti([[250, 300, SK.green, -30], [770, 270, SK.orange, 28], [300, 470, SK.purple, 0, "dot"], [735, 440, SK.pink, 0, "dot"], [205, 620, SK.blue, 20], [820, 610, GOLD, -24]])}
       <g filter="url(#rim2)">${pip(512, 420, 430, { arms: [150, -150], legs: [14, -14], look: [0, -.035] })}
         <path d="M400 432 Q512 398 624 432 L624 470 Q512 440 400 470 Z" fill="${INK}"/>
         <path d="M512 300 L720 380 L512 456 L304 380 Z" fill="${INK}"/>
         <path d="M512 300 L720 380 L512 456 L304 380 Z" fill="url(#pipSheen)"/>
         <path d="M512 378 Q660 392 676 470" fill="none" stroke="${GOLD}" stroke-width="12" stroke-linecap="round"/>
         <path d="M662 466 L690 466 L698 540 L654 540 Z" fill="${GOLD}"/>
         <circle cx="512" cy="378" r="14" fill="${GOLD}"/></g>`) },
  { id: "e3", name: "E3　夜讀", note: "全黑底，一本打開的書是唯一的光，把 Pip 的臉從下面照亮；Pip 扒著書頁探頭。",
    svg: frame("e3", grad("bge3", "oklch(0.19 0 0)", "oklch(0.08 0 0)") + spot("s3", ".5", ".62", ".5", "oklch(0.95 0.05 85)", .35)
      + outline("rim3", 3, "oklch(0.92 0.06 85)", .75, 2) + grad("pg3", "#ffffff", "oklch(0.92 0.02 85)"),
      `${ICON_BOX} fill="url(#bge3)"/>${ICON_BOX} fill="url(#s3)"/>
       <g filter="url(#rim3)">${pip(512, 250, 460, { look: [0, .03] })}</g>
       <path d="M512 520 Q400 476 230 492 L230 790 Q400 776 512 820 Z" fill="url(#pg3)"/>
       <path d="M512 520 Q624 476 794 492 L794 790 Q624 776 512 820 Z" fill="url(#pg3)"/>
       <path d="M512 520 V820" stroke="oklch(0.78 0.02 85)" stroke-width="4"/>
       ${[0, 1, 2, 3].map(i => `<path d="M275 ${560 + i * 50} Q390 ${548 + i * 50} 470 ${572 + i * 50}" stroke="oklch(0.8 0.01 85)" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M554 ${572 + i * 50} Q634 ${548 + i * 50} 750 ${560 + i * 50}" stroke="${i === 1 ? GOLD_D : "oklch(0.8 0.01 85)"}" stroke-width="12" stroke-linecap="round" fill="none"/>`).join("")}
       <circle cx="358" cy="510" r="30" fill="${INK}"/><circle cx="404" cy="502" r="30" fill="${INK}"/>
       <circle cx="620" cy="502" r="30" fill="${INK}"/><circle cx="666" cy="510" r="30" fill="${INK}"/>`) },
  { id: "e4", name: "E4　舞台耳機", note: "深紫黑底，粉紅、青色兩道舞台燈從上面打下來；Pip 戴發光耳機揮手，金色音符飄著（聽力、口說）。",
    svg: frame("e4", grad("bge4", "oklch(0.22 0.04 300)", "oklch(0.1 0.01 300)")
      + `<linearGradient id="cone4a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SK.pink}" stop-opacity=".55"/><stop offset="1" stop-color="${SK.pink}" stop-opacity="0"/></linearGradient>`
      + `<linearGradient id="cone4b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SK.cyan}" stop-opacity=".5"/><stop offset="1" stop-color="${SK.cyan}" stop-opacity="0"/></linearGradient>`
      + outline("rim4", 4, "oklch(0.9 0.05 330)", .55, 3),
      `${ICON_BOX} fill="url(#bge4)"/>
       <path d="M200 100 L290 100 L640 900 L240 900 Z" fill="url(#cone4a)"/><path d="M734 100 L824 100 L784 900 L384 900 Z" fill="url(#cone4b)"/>
       <ellipse cx="512" cy="812" rx="200" ry="24" fill="#000" opacity=".35"/>
       <g fill="${GOLD}"><circle cx="250" cy="330" r="22"/><path d="M266 330 V246 L306 236 V260 L282 266 V330 Z"/><circle cx="800" cy="640" r="18"/><path d="M813 640 V570 L846 562 V582 L826 587 V640 Z"/></g>
       <g filter="url(#rim4)">${pip(512, 400, 440, { arms: [30, -150], legs: [6, -6], look: [.02, -.02] })}
         <path d="M318 520 Q300 330 512 322 Q724 330 706 520" fill="none" stroke="oklch(0.3 0.01 300)" stroke-width="30" stroke-linecap="round"/>
         <rect x="282" y="480" width="70" height="120" rx="30" fill="oklch(0.3 0.01 300)"/><rect x="672" y="480" width="70" height="120" rx="30" fill="oklch(0.3 0.01 300)"/>
         <rect x="292" y="500" width="22" height="80" rx="11" fill="${SK.pink}"/><rect x="710" y="500" width="22" height="80" rx="11" fill="${SK.cyan}"/></g>`) },
  { id: "e5", name: "E5　字母方塊", note: "炭黑底、頂上一盞金色聚光燈，Pip 把一塊「A」字方塊舉過頭，旁邊的字母方塊和開場動畫的字雨同一個語彙。",
    svg: frame("e5", grad("bge5", "oklch(0.23 0.005 80)", "oklch(0.1 0 0)") + spot("s5", ".5", ".2", ".6", GOLD, .45) + outline("rim5", 4, "oklch(0.9 0.04 80)", .55, 3),
      `${ICON_BOX} fill="url(#bge5)"/>${ICON_BOX} fill="url(#s5)"/>
       ${tileL(170, 420, 96, "E", SK.blue, "#fff", -14)}${tileL(760, 380, 86, "n", SK.green, "#fff", 12)}${tileL(200, 640, 74, "g", SK.orange, "#fff", 9)}${tileL(780, 610, 70, "!", SK.pink, "#fff", -10)}
       ${tileL(392, 176, 240, "A", "#fbfbfd", INK, -4)}
       <g filter="url(#rim5)">${pip(512, 520, 400, { arms: [160, -160], legs: [8, -8], look: [0, -.045] })}</g>`) },
  { id: "e6", name: "E6　金星 A+", note: "墨綠黑底，Pip 抱著一顆大金星（A+），身後一圈金光，四色彩帶飛出來（答對、升級的感覺）。",
    svg: frame("e6", grad("bge6", "oklch(0.24 0.03 165)", "oklch(0.11 0.01 165)") + spot("s6", ".5", ".55", ".45", GOLD, .4)
      + `<linearGradient id="st6" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="oklch(0.9 0.1 90)"/><stop offset="1" stop-color="${GOLD_D}"/></linearGradient>` + outline("rim6", 4, "oklch(0.9 0.06 90)", .55, 3),
      `${ICON_BOX} fill="url(#bge6)"/>${ICON_BOX} fill="url(#s6)"/>
       ${confetti([[240, 290, SK.pink, -30], [780, 260, SK.blue, 28], [210, 520, SK.green, 0, "dot"], [820, 520, SK.orange, 0, "dot"], [270, 760, SK.purple, 20], [770, 770, GOLD, -20]])}
       <g filter="url(#rim6)">${pip(512, 230, 440, { arms: [-11, 11], legs: [0, 0], look: [0, .035] })}</g>
       <path transform="translate(512 640)" d="m0-215 60 123 135 16-99 94 26 134L0 86l-122 66 26-134-99-94 135-16z" fill="url(#st6)" stroke="oklch(0.55 0.1 70)" stroke-width="8" stroke-linejoin="round"/>
       <text x="512" y="700" text-anchor="middle" font-family="ui-rounded,'SF Pro Rounded','Arial Rounded MT Bold',system-ui,sans-serif" font-weight="900" font-size="132" fill="oklch(0.3 0.06 70)">A+</text>
       <circle cx="340" cy="520" r="32" fill="${INK}"/><circle cx="684" cy="520" r="32" fill="${INK}"/>`) }
];
