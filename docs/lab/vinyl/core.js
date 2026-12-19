/* 生活英文・黑膠唱片 lab 共用（2026-12-20）。各版面頁面共用：類別資料、picture disc（圖直接印在唱片上）、唱片機、轉動、曲目。
   全部 VN 開頭（lab 的 js 是全域變數）。瀏覽時唱片一律不轉；放下唱針才轉，停的時候一定停在標籤正立。 */
const VN_CATS = [
  { id: "daily", en: "Everyday", zh: "日常生活", desc: "購物、點餐、租屋、看醫生、銀行與郵局。",
    bg: "#ece2cf", acc: "#d2452f", acc2: "#efae3c", ink: "#2a1c16", vinyl: "#c23b2c", label: "#f2e7d3", labelInk: "#2a1c16", ui: "#f06b4f",
    tracks: [["At the Supermarket", "在超市結帳"], ["Ordering Breakfast", "早餐店點餐"], ["A New Phone Plan", "辦手機門號"],
      ["Renting a Room", "看房子、問租約"], ["Seeing a Doctor", "看醫生說症狀"], ["A Package Went Missing", "包裹不見了"],
      ["Neighbors and Noise", "和鄰居溝通噪音"], ["Reading the Fine Print", "看懂合約小字"], ["Disputing a Bill", "帳單有錯怎麼申訴"]] },
  { id: "travel", en: "Travel", zh: "觀光旅遊", desc: "機場、飯店、問路、夜市、景點導覽。",
    bg: "#0f4c5c", acc: "#f2a541", acc2: "#f6ead2", ink: "#f6ead2", vinyl: "#e39331", label: "#0f4c5c", labelInk: "#f6ead2", ui: "#f2a541",
    tracks: [["Checking In", "機場報到"], ["Asking for Directions", "問路"], ["Night Market Snacks", "夜市小吃"],
      ["A Delayed Flight", "班機延誤"], ["Hotel Problems", "飯店房間有問題"], ["A Museum Audio Guide", "博物館語音導覽"],
      ["Lost Luggage Claim", "行李遺失申報"], ["Planning a Rail Pass Trip", "規劃火車通行證行程"], ["A Travel Blog Review", "旅遊部落格評論"]] },
  { id: "biz", en: "Business", zh: "商務會議", desc: "開會、簡報、談判、商業書信。",
    bg: "#1e2b4a", acc: "#e3c26a", acc2: "#8aa1c9", ink: "#f3ecd9", vinyl: "#2e4374", label: "#e3c26a", labelInk: "#1e2b4a", ui: "#e3c26a",
    tracks: [["Introducing Yourself", "自我介紹"], ["Setting Up a Meeting", "約開會時間"], ["A Short Email", "寫一封短信"],
      ["Presenting the Numbers", "報告數字"], ["Handling Questions", "回答提問"], ["A Product Launch", "新產品發表"],
      ["Negotiating a Price", "議價"], ["A Difficult Client", "難搞的客戶"], ["Quarterly Strategy", "季度策略"]] },
  { id: "campus", en: "Campus", zh: "校園留學", desc: "選課、宿舍、圖書館、寫信給教授。",
    bg: "#2f5d46", acc: "#f1e4c6", acc2: "#e8a84a", ink: "#f1e4c6", vinyl: "#3f7c5c", label: "#f1e4c6", labelInk: "#2f5d46", ui: "#8fd3a9",
    tracks: [["Choosing Classes", "選課"], ["Dorm Life", "宿舍生活"], ["At the Library", "圖書館借書"],
      ["Emailing a Professor", "寫信給教授"], ["A Group Project", "小組報告"], ["Office Hours", "去找教授問問題"],
      ["Applying for a Scholarship", "申請獎學金"], ["A Lecture on Sleep", "一堂關於睡眠的課"], ["Debating in Seminar", "研討課辯論"]] },
  { id: "career", en: "Career", zh: "求職職場", desc: "面試、履歷、請假、和同事相處。",
    bg: "#f0c43a", acc: "#1c1c1e", acc2: "#e2573b", ink: "#1c1c1e", vinyl: "#d6a52b", label: "#1c1c1e", labelInk: "#f0c43a", ui: "#f0c43a",
    tracks: [["A Part-time Job Ad", "打工徵人廣告"], ["Calling in Sick", "請病假"], ["Your First Day", "上班第一天"],
      ["Writing a Resume", "寫履歷"], ["The Job Interview", "面試"], ["Asking for Feedback", "請主管給回饋"],
      ["Negotiating a Salary", "談薪水"], ["Leading a Team", "帶團隊"], ["Changing Careers", "轉換跑道"]] },
  { id: "tech", en: "Tech Life", zh: "科技網路", desc: "App 設定、網購退貨、社群貼文、資安通知。",
    bg: "#2a2340", acc: "#7de0c3", acc2: "#b69cf5", ink: "#efeaff", vinyl: "#6b55b8", label: "#7de0c3", labelInk: "#2a2340", ui: "#9be8d2",
    tracks: [["Setting Up an App", "設定 App"], ["Returning an Online Order", "網購退貨"], ["A Group Chat", "群組聊天"],
      ["A Security Alert", "帳號安全通知"], ["Writing a Product Review", "寫商品評論"], ["Smart Home Help", "智慧家電客服"],
      ["Deepfakes and Trust", "深偽影片與信任"], ["Privacy Settings Explained", "看懂隱私設定"], ["The Future of Work", "未來的工作"]] },
  { id: "health", en: "Health", zh: "健康運動", desc: "健身房、看診拿藥、飲食、睡眠與運動習慣。",
    bg: "#e4eee2", acc: "#2f8f6b", acc2: "#f2b134", ink: "#16302a", vinyl: "#3d9b74", label: "#f4efe2", labelInk: "#16302a", ui: "#5fd0a0",
    tracks: [["Joining a Gym", "健身房入會"], ["A Morning Run", "晨跑"], ["At the Pharmacy", "藥局買藥"],
      ["Healthy Lunch Choices", "健康午餐"], ["A Yoga Class", "瑜伽課"], ["A Sports Injury", "運動傷害"],
      ["Sleep and Screens", "睡眠與螢幕"], ["Training for a Marathon", "準備馬拉松"], ["The Science of Habits", "習慣的科學"]] },
  { id: "culture", en: "Festivals", zh: "文化節慶", desc: "新年、中秋、萬聖節、婚禮與世界各地的節慶。",
    bg: "#6b1d2a", acc: "#f2c14e", acc2: "#f08a5d", ink: "#fbe9d0", vinyl: "#a3263a", label: "#f2c14e", labelInk: "#6b1d2a", ui: "#f2c14e",
    tracks: [["Lunar New Year", "農曆新年"], ["A Birthday Party", "生日派對"], ["Halloween Costumes", "萬聖節裝扮"],
      ["Mid-Autumn Night", "中秋夜"], ["Dragon Boat Race", "划龍舟"], ["A Temple Festival", "廟會"],
      ["Thanksgiving Dinner", "感恩節晚餐"], ["Wedding Customs", "婚禮習俗"], ["Festivals Around the World", "世界各地節慶"]] }
];
const VN_LV = [["Lv 1", "入門", "A2", "外圈"], ["Lv 2", "進階", "B1", "中圈"], ["Lv 3", "挑戰", "B2", "內圈"]];
const VN_BAND = [438, 354, 246];          // 三圈音軌的中心半徑（唱片座標，半徑 500）
const VN_ICO = {
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M19 5l-5 5"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 6l-6 6 6 6M4 12h16"/></svg>'
};
const vnEsc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const vnReduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const vnDur = n => (1.4 + n * .27 | 0) + ":" + String(13 + n * 11 % 44).padStart(2, "0");
let vnUid = 0;

/* ---------- 圖案組（art.js 會再加入程式畫的、Vertex 的、公有領域的） ---------- */
const VN_ART = {};
const VN_ART_GROUPS = [["code", "程式繪製"], ["vertex", "Vertex 生圖"], ["pd", "公有領域名作"]];
function vnArtId() {
  const q = new URLSearchParams(location.search).get("art");
  if (q && VN_ART[q]) return q;
  const s = localStorage.getItem("vn-art");
  return s && VN_ART[s] ? s : "riso";
}
function vnArtSave(id) { try { localStorage.setItem("vn-art", id); } catch (e) { } }
/* 圖案下拉選單（每個版面頁共用）：選了就存起來，換頁也記得 */
function vnArtPicker(el, cur, onChange) {
  el.innerHTML = `<label class="vn-pick"><span>唱片圖案</span><select>${VN_ART_GROUPS.map(([g, n]) => `<optgroup label="${n}">` +
    Object.entries(VN_ART).filter(([, a]) => a.group === g).map(([id, a]) => `<option value="${id}"${id === cur ? " selected" : ""}>${vnEsc(a.name)}</option>`).join("") + "</optgroup>").join("")}</select></label>`;
  el.querySelector("select").onchange = e => { vnArtSave(e.target.value); onChange(e.target.value); };
}

/* ---------- 唱片（picture disc） ---------- */
function vnGrooves(a) {
  let g = "";
  for (let r = 186; r <= 478; r += 6) if (!((r > 390 && r < 402) || (r > 304 && r < 316))) g += `<circle r="${r}"/>`;
  return `<g fill="none" stroke="rgba(0,0,0,${a})" stroke-width="1.4">${g}</g><g fill="none" stroke="rgba(255,255,255,${a * .45})" stroke-width="1"><circle r="300"/><circle r="380"/><circle r="460"/></g>`;
}
function vnLabel(c, i, kind, uid) {
  const zh = vnEsc(c.zh), en = vnEsc(c.en.toUpperCase()), no = "No.0" + (i + 1);
  const arcs = `<path id="${uid}a" d="M-128 0A128 128 0 0 1 128 0"/><path id="${uid}b" d="M-142 0A142 142 0 0 0 142 0"/>`;
  if (kind === "none") return `<circle r="40" fill="rgba(10,10,12,.55)" stroke="rgba(255,255,255,.35)" stroke-width="2"/>`;
  if (kind === "mini") return `<circle r="104" fill="${c.label}"/><circle r="96" fill="none" stroke="${c.labelInk}" stroke-opacity=".3" stroke-width="2"/>
    <text y="-14" text-anchor="middle" font-family="PingFang TC, Noto Sans TC, sans-serif" font-size="34" font-weight="800" letter-spacing="2" fill="${c.labelInk}">${zh}</text>
    <text y="40" text-anchor="middle" font-family="Archivo, sans-serif" font-stretch="125%" font-size="${Math.min(19, 190 / en.length)}" font-weight="900" fill="${c.labelInk}">${en}</text>`;
  const clear = kind === "clear", fill = clear ? "rgba(255,255,255,.16)" : c.label, ink = clear ? "#fff" : c.labelInk;
  const halo = clear ? ` stroke="rgba(0,0,0,.35)" stroke-width="5" paint-order="stroke"` : "";
  return `<defs>${arcs}</defs><circle r="174" fill="${fill}"${clear ? ' stroke="rgba(255,255,255,.55)" stroke-width="2"' : ""}/>
  <circle r="163" fill="none" stroke="${ink}" stroke-opacity=".3" stroke-width="2"/>
  <text font-family="Archivo, sans-serif" font-size="17" font-weight="700" letter-spacing="5" fill="${ink}"${halo}><textPath href="#${uid}a" startOffset="50%" text-anchor="middle">APX ENGLISH · LIFE SERIES</textPath></text>
  <text font-family="Archivo, sans-serif" font-size="14" font-weight="600" letter-spacing="4" fill="${ink}" opacity=".8" dy="11"><textPath href="#${uid}b" startOffset="50%" text-anchor="middle">33⅓ RPM · ${no} · LV 1–3</textPath></text>
  <text y="-26" text-anchor="middle" font-family="PingFang TC, Noto Sans TC, sans-serif" font-size="48" font-weight="800" letter-spacing="4" fill="${ink}"${halo}>${zh}</text>
  <text y="54" text-anchor="middle" font-family="Archivo, sans-serif" font-stretch="125%" font-size="${Math.min(30, 300 / en.length)}" font-weight="900" fill="${ink}"${halo}>${en}</text>
  <rect x="-52" y="74" width="104" height="2" fill="${ink}" opacity=".35"/>`;
}
/* 回傳一張唱片的 HTML：.vd（陰影與不轉的反光）＞.vd-rot（轉的部分）＞svg。o.label 可改標籤樣式（paper／clear／mini／none） */
function vnDisc(c, i, artId, o = {}) {
  const a = VN_ART[artId] || VN_ART.classic, uid = "vd" + (++vnUid), label = o.label || a.label || "paper";
  const art = a.img ? `<rect x="-500" y="-500" width="1000" height="1000" fill="${c.vinyl}"/><image href="${a.img(c, i)}" x="-${a.zoom || 500}" y="-${a.zoom || 500}" width="${2 * (a.zoom || 500)}" height="${2 * (a.zoom || 500)}" preserveAspectRatio="xMidYMid slice"/>` : a.svg(c, i, uid);
  return `<div class="vd${a.img ? " vd-pic" : ""}" data-cat="${c.id}"><div class="vd-rot"><svg viewBox="-500 -500 1000 1000" aria-hidden="true">
  <defs><clipPath id="${uid}c"><circle r="493"/></clipPath><radialGradient id="${uid}e"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset=".94" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs>
  <circle r="499" fill="#121214"/>
  <g clip-path="url(#${uid}c)">${art}</g>
  <circle r="493" fill="url(#${uid}e)"/>
  ${vnGrooves(a.groove == null ? .13 : a.groove)}
  <g fill="none" stroke-width="7" stroke="rgba(0,0,0,${a.gap == null ? .28 : a.gap})"><circle r="396"/><circle r="310"/><circle r="180"/></g>
  <circle r="494" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="3"/>
  <g class="vd-bands" fill="none"><circle class="b1" r="438" stroke-width="80"/><circle class="b2" r="354" stroke-width="82"/><circle class="b3" r="246" stroke-width="128"/></g>
  ${vnLabel(c, i, label, uid)}
  <circle r="10" fill="#0b0b0c"/><circle r="10" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1.5"/></svg></div><i class="vd-gloss"></i></div>`;
}

/* ---------- 轉動：加速 → 等速 → 慢慢停（停在 360 的倍數＝標籤正立）。停了就不跑 rAF ---------- */
function vnSpinner(getEl) {
  const S = { ang: 0, vel: 0, phase: "idle", raf: 0, last: 0, coastEnd: 0, s0: 0, d: 0, T: 0, t0: 0, cb: null };
  const RPM = 200;
  const set = () => { const el = getEl(); if (el) el.style.transform = S.ang ? `rotate(${S.ang.toFixed(2)}deg)` : ""; };
  function frame(t) {
    const dt = Math.min(.05, (t - (S.last || t)) / 1000); S.last = t;
    if (S.phase === "up") { S.vel = Math.min(RPM, S.vel + RPM / 1.4 * dt); S.ang += S.vel * dt; if (S.vel >= RPM) S.phase = "coast"; }
    else if (S.phase === "coast") { S.ang += S.vel * dt; if (S.coastEnd && t > S.coastEnd) stop(); }
    else if (S.phase === "stop") {
      const p = Math.min(1, (t - S.t0) / (S.T * 1000)), e = 1 - (1 - p) * (1 - p);
      S.ang = S.s0 + S.d * e; S.vel = S.d / S.T * 2 * (1 - p);
      if (p >= 1) { S.ang = 0; S.vel = 0; S.phase = "idle"; }
    }
    set();
    if (S.phase === "idle") { S.raf = 0; S.last = 0; const cb = S.cb; S.cb = null; cb && cb(); return; }
    S.raf = requestAnimationFrame(frame);
  }
  const run = () => { if (!S.raf) S.raf = requestAnimationFrame(frame); };
  function spin(coastMs) {
    S.coastEnd = coastMs ? performance.now() + coastMs : 0;
    if (vnReduce()) return;
    if (S.phase !== "coast") S.phase = "up";
    run();
  }
  function stop(fast, cb) {
    S.cb = cb || null;
    if (vnReduce() || (S.phase === "idle" && !S.ang)) { S.ang = 0; S.phase = "idle"; set(); const c = S.cb; S.cb = null; c && c(); return; }
    const v = Math.max(S.vel, 60), want = fast ? 1 : 2.6;
    const tgt = Math.ceil((S.ang + v * want / 2) / 360) * 360;
    S.s0 = S.ang % 360; S.d = tgt - S.ang; S.ang = S.s0; S.T = Math.max(.45, 2 * S.d / v); S.t0 = performance.now(); S.phase = "stop";
    run();
  }
  return { spin, stop, get idle() { return S.phase === "idle"; }, get spinning() { return S.phase === "up" || S.phase === "coast"; } };
}

/* ---------- 唱片機：底座 svg ＋ 唱片槽 ＋ 唱臂。theme：dark／wood／glass／silver／paper ---------- */
const VN_PIV = [1040, 170], VN_ARM = 457;
function vnArmDeg(r) {           // 唱針要落在離唱片中心 r（唱片機座標）時，唱臂要轉幾度
  let best = 0, err = 1e9;
  for (let d = 0; d <= 60; d += .1) { const a = d * Math.PI / 180, x = VN_PIV[0] - VN_ARM * Math.sin(a) - 480, y = VN_PIV[1] + VN_ARM * Math.cos(a) - 500, e = Math.abs(Math.hypot(x, y) - r); if (e < err) { err = e; best = d; } }
  return best;
}
const VN_ARM_DEG = { lead: vnArmDeg(408), 1: vnArmDeg(VN_BAND[0] * .84), 2: vnArmDeg(VN_BAND[1] * .84), 3: vnArmDeg(VN_BAND[2] * .84) };
function vnDeckHTML(theme = "dark", brand = "APX · LIFE") {
  const u = "vk" + (++vnUid);
  let grain = "";
  if (theme === "wood") { for (let k = 0; k < 46; k++) { const y = 12 + k * 21 + (k * 37 % 9); grain += `<path d="M10 ${y}C300 ${y + (k % 5) * 3 - 6} 700 ${y + 8 - (k % 3) * 5} 1190 ${y + (k % 4) * 2}" stroke="${k % 3 ? "#58321a" : "#7d4b2a"}" stroke-width="${1 + k % 3}" fill="none"/>`; } }
  return `<div class="vdk t-${theme}">
  <svg class="vdk-base" viewBox="0 0 1200 1000" aria-hidden="true">
    ${grain ? `<defs><clipPath id="${u}"><rect x="10" y="10" width="1180" height="960" rx="44"/></clipPath></defs>` : ""}
    <rect class="k-shadow" x="22" y="30" width="1160" height="955" rx="46"/>
    <rect class="k-plinth" x="10" y="10" width="1180" height="960" rx="44"/>${grain ? `<g class="k-grain" clip-path="url(#${u})">${grain}</g>` : ""}
    <rect class="k-top" x="26" y="26" width="1148" height="928" rx="34"/>
    <circle class="k-well" cx="480" cy="500" r="458"/>
    <circle class="k-platter" cx="480" cy="500" r="448"/>
    <circle class="k-dots" cx="480" cy="500" r="440"/>
    <circle class="k-mat" cx="480" cy="500" r="425"/>
    <circle class="k-pbase" cx="1040" cy="170" r="92"/><circle class="k-pring" cx="1040" cy="170" r="70"/>
    <rect class="k-rest" x="1110" y="560" width="26" height="90" rx="13"/>
    <g class="k-btns"><rect x="1040" y="822" width="92" height="52" rx="10"/><rect x="940" y="822" width="92" height="52" rx="10"/>
      <text x="986" y="856" text-anchor="middle">33</text><text x="1086" y="856" text-anchor="middle">45</text></g>
    <circle class="k-led" cx="70" cy="920" r="8"/>
    <text class="k-brand" x="1140" y="926" text-anchor="end">${vnEsc(brand)}</text>
  </svg>
  <div class="vdk-slot"></div>
  <svg class="vdk-arm" viewBox="0 0 1200 1000" aria-hidden="true"><g class="vdk-armr">
    <g class="k-armsh"><path d="M1052 150V610" stroke-width="16" stroke-linecap="round"/><rect x="1032" y="612" width="54" height="92" rx="9" transform="rotate(-24 1060 640)"/></g>
    <rect class="k-cw" x="1014" y="86" width="52" height="70" rx="10"/>
    <path class="k-tube" d="M1040 140V600" stroke-width="13" stroke-linecap="round"/>
    <path class="k-tubehi" d="M1036 150V596" stroke-width="3" stroke-linecap="round"/>
    <g transform="rotate(-24 1040 627)"><rect class="k-head" x="1018" y="598" width="46" height="80" rx="8"/><circle class="k-stylus" cx="1041" cy="664" r="6"/><path class="k-lift" d="M1064 612h26" stroke-width="7" stroke-linecap="round"/></g>
    <circle class="k-pivot" cx="1040" cy="170" r="40"/><circle class="k-pivotin" cx="1040" cy="170" r="16"/>
  </g></svg></div>`;
}
/* 把一個 .vdk 包成可以操作的唱片機 */
function vnDeck(root) {
  const el = root.matches(".vdk") ? root : root.querySelector(".vdk");
  const slot = el.querySelector(".vdk-slot"), arm = el.querySelector(".vdk-armr");
  const sp = vnSpinner(() => slot.querySelector(".vd-rot"));
  let armT = 0;
  const D = {
    el, slot, spinner: sp,
    set(html) { slot.innerHTML = html; },
    disc() { return slot.querySelector(".vd"); },
    band(n) { const d = D.disc(); if (!d) return; if (n) d.dataset.band = n; else delete d.dataset.band; },
    arm(pos) { clearTimeout(armT); arm.style.transform = pos ? `rotate(${VN_ARM_DEG[pos].toFixed(1)}deg)` : ""; el.classList.toggle("on", !!pos); },
    /* 放下唱針：唱臂移過去 → 0.75 秒後唱片開始轉 */
    start(coastMs = 9000, pos = "lead") { D.arm(pos); armT = setTimeout(() => sp.spin(coastMs), vnReduce() ? 0 : 750); },
    play(level, ms = 8000) { D.arm(level); D.band(level); armT = setTimeout(() => sp.spin(ms), vnReduce() ? 0 : 500); },
    /* 收唱針＋停唱片（停在正立） */
    end(cb) { clearTimeout(armT); D.arm(0); D.band(0); sp.stop(true, cb); }
  };
  return D;
}

/* ---------- 曲目清單（三個難度一組，滑過去唱片那一圈會亮） ---------- */
function vnTracksHTML(c) {
  return VN_LV.map((l, g) => `<div class="vt-grp" data-g="${g + 1}"><div class="vt-gh"><b>${l[0]} ${l[1]}</b><span>${l[2]}・唱片${l[3]}</span></div>` +
    c.tracks.slice(g * 3, g * 3 + 3).map((x, j) => { const n = g * 3 + j + 1; return `<button class="vt-tr" type="button" data-n="${n}" data-g="${g + 1}"><i><span class="vt-num">${String(n).padStart(2, "0")}</span><span class="vt-eq"><u></u><u></u><u></u></span></i><span class="vt-t"><b>${vnEsc(x[0])}</b><small>${vnEsc(x[1])}</small></span><em>${vnDur(n)}</em></button>`; }).join("") + `</div>`).join("");
}
function vnWireTracks(box, deck) {
  let t = 0;
  box.querySelectorAll(".vt-grp").forEach(g => { g.onmouseenter = () => { if (!box.querySelector(".vt-tr.on")) deck.band(+g.dataset.g); }; g.onmouseleave = () => { if (!box.querySelector(".vt-tr.on")) deck.band(0); }; });
  box.querySelectorAll(".vt-tr").forEach(b => b.onclick = () => {
    box.querySelectorAll(".vt-tr").forEach(x => { x.classList.remove("on"); x.querySelector(".vt-prog")?.remove(); });
    b.classList.add("on");
    b.insertAdjacentHTML("beforeend", '<span class="vt-prog"><u></u></span>');
    b.querySelector(".vt-prog u").animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 8000, fill: "forwards" });
    deck.play(+b.dataset.g, 8000);
    clearTimeout(t); t = setTimeout(() => { b.classList.remove("on"); b.querySelector(".vt-prog")?.remove(); deck.band(0); deck.arm("lead"); }, 8700);
  });
  return () => clearTimeout(t);
}
/* 換唱片用的 WAAPI：拿起來（往 dir 方向淡出）→ 換 → 放下。唱片不轉 */
function vnSwap(el, dir, swap, opt = {}) {
  if (vnReduce()) { swap(); return Promise.resolve(); }
  const dx = opt.dx ?? 14, dy = opt.dy ?? -30;
  return new Promise(res => {
    el.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${-dx * dir}%,${dy}%) scale(1.04)`, opacity: 0 }], { duration: 240, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" }).onfinish = () => {
      swap();
      const a = el.animate([{ transform: `translate(${dx * dir}%,${dy}%) scale(1.04)`, opacity: 0 }, { transform: "translate(0,-1.5%) scale(1.01)", opacity: 1, offset: .75 }, { transform: "none", opacity: 1 }], { duration: 500, easing: "cubic-bezier(.2,.8,.25,1)", fill: "forwards" });
      a.onfinish = () => { el.getAnimations().forEach(x => x.cancel()); res(); };
    };
  });
}
