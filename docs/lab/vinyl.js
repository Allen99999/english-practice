/* 生活英文・黑膠唱片選單（lab 原型，2026-12-20）。lab 的 js 共用全域變數，名稱一律 VN／vn 開頭。
   一個類別＝一張唱片；三個難度＝唱片上三圈音軌（外圈 Lv1 → 內圈 Lv3，和真的唱片從外圈開始播一樣）。
   瀏覽時唱片不轉；按「放下唱針」→ 唱臂移過去 → 唱片加速轉 → 出現曲目；轉一陣子慢慢停，停的時候一定停在標籤正立。 */
const VN_CATS = [
  { id: "daily", en: "Everyday", zh: "日常生活", desc: "購物、點餐、租屋、看醫生、銀行與郵局。", motif: "sun",
    bg: "#ece2cf", acc: "#d2452f", acc2: "#efae3c", ink: "#2a1c16", vinyl: "#c23b2c", label: "#f2e7d3", labelInk: "#2a1c16", ui: "#f06b4f",
    tracks: [["At the Supermarket", "在超市結帳"], ["Ordering Breakfast", "早餐店點餐"], ["A New Phone Plan", "辦手機門號"],
      ["Renting a Room", "看房子、問租約"], ["Seeing a Doctor", "看醫生說症狀"], ["A Package Went Missing", "包裹不見了"],
      ["Neighbors and Noise", "和鄰居溝通噪音"], ["Reading the Fine Print", "看懂合約小字"], ["Disputing a Bill", "帳單有錯怎麼申訴"]] },
  { id: "travel", en: "Travel", zh: "觀光旅遊", desc: "機場、飯店、問路、夜市、景點導覽。", motif: "flight",
    bg: "#0f4c5c", acc: "#f2a541", acc2: "#f6ead2", ink: "#f6ead2", vinyl: "#e39331", label: "#0f4c5c", labelInk: "#f6ead2", ui: "#f2a541",
    tracks: [["Checking In", "機場報到"], ["Asking for Directions", "問路"], ["Night Market Snacks", "夜市小吃"],
      ["A Delayed Flight", "班機延誤"], ["Hotel Problems", "飯店房間有問題"], ["A Museum Audio Guide", "博物館語音導覽"],
      ["Lost Luggage Claim", "行李遺失申報"], ["Planning a Rail Pass Trip", "規劃火車通行證行程"], ["A Travel Blog Review", "旅遊部落格評論"]] },
  { id: "biz", en: "Business", zh: "商務會議", desc: "開會、簡報、談判、商業書信。", motif: "bars",
    bg: "#1e2b4a", acc: "#e3c26a", acc2: "#8aa1c9", ink: "#f3ecd9", vinyl: "#2e4374", label: "#e3c26a", labelInk: "#1e2b4a", ui: "#e3c26a",
    tracks: [["Introducing Yourself", "自我介紹"], ["Setting Up a Meeting", "約開會時間"], ["A Short Email", "寫一封短信"],
      ["Presenting the Numbers", "報告數字"], ["Handling Questions", "回答提問"], ["A Product Launch", "新產品發表"],
      ["Negotiating a Price", "議價"], ["A Difficult Client", "難搞的客戶"], ["Quarterly Strategy", "季度策略"]] },
  { id: "campus", en: "Campus", zh: "校園留學", desc: "選課、宿舍、圖書館、寫信給教授。", motif: "books",
    bg: "#2f5d46", acc: "#f1e4c6", acc2: "#e8a84a", ink: "#f1e4c6", vinyl: "#3f7c5c", label: "#f1e4c6", labelInk: "#2f5d46", ui: "#8fd3a9",
    tracks: [["Choosing Classes", "選課"], ["Dorm Life", "宿舍生活"], ["At the Library", "圖書館借書"],
      ["Emailing a Professor", "寫信給教授"], ["A Group Project", "小組報告"], ["Office Hours", "去找教授問問題"],
      ["Applying for a Scholarship", "申請獎學金"], ["A Lecture on Sleep", "一堂關於睡眠的課"], ["Debating in Seminar", "研討課辯論"]] },
  { id: "career", en: "Career", zh: "求職職場", desc: "面試、履歷、請假、和同事相處。", motif: "steps",
    bg: "#f0c43a", acc: "#1c1c1e", acc2: "#e2573b", ink: "#1c1c1e", vinyl: "#d6a52b", label: "#1c1c1e", labelInk: "#f0c43a", ui: "#f0c43a",
    tracks: [["A Part-time Job Ad", "打工徵人廣告"], ["Calling in Sick", "請病假"], ["Your First Day", "上班第一天"],
      ["Writing a Résumé", "寫履歷"], ["The Job Interview", "面試"], ["Asking for Feedback", "請主管給回饋"],
      ["Negotiating a Salary", "談薪水"], ["Leading a Team", "帶團隊"], ["Changing Careers", "轉換跑道"]] },
  { id: "tech", en: "Tech Life", zh: "科技網路", desc: "App 設定、網購退貨、社群貼文、資安通知。", motif: "signal",
    bg: "#2a2340", acc: "#7de0c3", acc2: "#b69cf5", ink: "#efeaff", vinyl: "#6b55b8", label: "#7de0c3", labelInk: "#2a2340", ui: "#9be8d2",
    tracks: [["Setting Up an App", "設定 App"], ["Returning an Online Order", "網購退貨"], ["A Group Chat", "群組聊天"],
      ["A Security Alert", "帳號安全通知"], ["Writing a Product Review", "寫商品評論"], ["Smart Home Help", "智慧家電客服"],
      ["Deepfakes and Trust", "深偽影片與信任"], ["Privacy Settings Explained", "看懂隱私設定"], ["The Future of Work", "未來的工作"]] }
];
// track 文字裡的 é：正式網站點字查詢會拆錯（CLAUDE.md），上線時改成 resume
VN_CATS.forEach(c => c.tracks.forEach(t => { t[0] = t[0].replace("é", "e"); }));
const VN_LV = [["Lv 1", "入門", "A2"], ["Lv 2", "進階", "B1"], ["Lv 3", "挑戰", "B2"]];
const VN_ICON = {
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M19 5l-5 5"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>'
};
const VN = { i: 0, mode: "color", view: "browse", ang: 0, vel: 0, phase: "idle", raf: 0, last: 0, coastEnd: 0, s0: 0, d: 0, T: 0, t0: 0, cb: null, busy: false, playT: 0 };
const VN_RPM = 200;   // 33⅓ 轉＝每秒 200 度
const vnQ = s => document.querySelector(s);
const vnEsc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const vnReduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let vnId = 0;

/* ---------- 畫圖 ---------- */
const VN_MOTIF = {
  sun: c => `<circle cx="196" cy="118" r="64" fill="${c.acc2}"/>` + [0, 1, 2, 3, 4].map(k => `<rect x="0" y="${150 + k * 17}" width="300" height="${11 - k * 1.7}" fill="${c.acc}"/>`).join(""),
  flight: c => `<circle cx="118" cy="140" r="84" fill="none" stroke="${c.acc2}" stroke-opacity=".28" stroke-width="2"/><path d="M118 56v168M34 140h168M64 86q54 54 0 108M172 86q-54 54 0 108" fill="none" stroke="${c.acc2}" stroke-opacity=".2" stroke-width="2"/>
    <path d="M52 206 Q150 30 256 112" fill="none" stroke="${c.acc}" stroke-width="5" stroke-dasharray="11 9" stroke-linecap="round"/><circle cx="52" cy="206" r="10" fill="${c.acc}"/>
    <path d="M256 112l-30-2 9 9-6 13z" fill="${c.acc}" transform="rotate(32 256 112)"/>`,
  bars: c => [60, 92, 78, 132, 170].map((h, k) => `<rect x="${36 + k * 48}" y="${232 - h}" width="34" height="${h}" fill="${k % 2 ? c.acc2 : c.acc}"/>`).join("") + `<rect x="24" y="232" width="252" height="3" fill="${c.ink}" opacity=".5"/>`,
  books: c => [[52, 186, 44], [70, 168, 40], [44, 196, 36], [86, 150, 44], [60, 176, 36]].map(([x, w, h], k, a) => { const y = 232 - a.slice(0, k + 1).reduce((s, b) => s + b[2], 0); return `<rect x="${x}" y="${y}" width="${w}" height="${h - 4}" rx="3" fill="${k % 2 ? c.acc2 : c.acc}"/><rect x="${x + 14}" y="${y + 8}" width="${w * .4}" height="4" fill="${c.bg}" opacity=".55"/>`; }).join(""),
  steps: c => `<path d="M0 232V198h62v-34h62v-34h62V96h62V62h52v170z" fill="${c.acc}"/><circle cx="268" cy="42" r="14" fill="${c.acc2}"/>`,
  signal: c => [44, 88, 132, 176].map((r, k) => `<path d="M48 ${232 - r}A${r} ${r} 0 0 1 ${48 + r} 232" fill="none" stroke="${k % 2 ? c.acc2 : c.acc}" stroke-width="16"/>`).join("") + `<circle cx="48" cy="232" r="18" fill="${c.acc2}"/>`
};
function vnSleeve(c, i) {
  return `<svg viewBox="0 0 300 300" aria-hidden="true"><rect width="300" height="300" fill="${c.bg}"/>
  <svg x="0" y="20" width="300" height="240" viewBox="0 20 300 240">${VN_MOTIF[c.motif](c)}</svg>
  <text x="18" y="30" font-family="Archivo" font-size="11" font-weight="700" letter-spacing="3" fill="${c.ink}" opacity=".8">LIFE SERIES</text>
  <text x="282" y="30" text-anchor="end" font-family="Archivo" font-size="11" font-weight="700" letter-spacing="2" fill="${c.ink}" opacity=".8">No.0${i + 1}</text>
  <text x="15" y="268" font-family="Archivo" font-stretch="125%" font-size="${Math.min(44, Math.floor(268 / c.en.length))}" font-weight="900" letter-spacing="-1" fill="${c.ink}">${vnEsc(c.en.toUpperCase())}</text>
  <text x="17" y="288" font-family="PingFang TC, Noto Sans TC, sans-serif" font-size="13" font-weight="700" letter-spacing="2" fill="${c.ink}" opacity=".85">${vnEsc(c.zh)}</text></svg>`;
}
function vnRecord(c, i) {
  const black = VN.mode === "black", id = "vn" + (++vnId);
  let g = "";
  for (let r = 184; r <= 476; r += 5) if (!((r > 392 && r < 402) || (r > 306 && r < 316))) g += `<circle r="${r}"/>`;
  return `<svg viewBox="-500 -500 1000 1000" aria-hidden="true">
  <defs><radialGradient id="${id}"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset=".93" stop-color="#000" stop-opacity="${black ? .1 : .2}"/><stop offset="1" stop-color="#000" stop-opacity="${black ? .4 : .42}"/></radialGradient>
  <path id="${id}a" d="M-128 0A128 128 0 0 1 128 0"/><path id="${id}b" d="M-142 0A142 142 0 0 0 142 0"/></defs>
  <circle r="492" fill="${black ? "#141416" : c.vinyl}"/><circle r="492" fill="url(#${id})"/>
  <g fill="none" stroke="${black ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.17)"}" stroke-width="1.6">${g}</g>
  <g fill="none" stroke-width="9" stroke="${black ? "rgba(0,0,0,.6)" : "rgba(0,0,0,.3)"}"><circle r="479"/><circle r="397"/><circle r="311"/><circle r="181"/></g>
  <g class="vn-bands" fill="none"><circle class="b1" r="438" stroke-width="76"/><circle class="b2" r="354" stroke-width="80"/><circle class="b3" r="246" stroke-width="124"/></g>
  <circle r="174" fill="${c.label}"/>
  <circle r="163" fill="none" stroke="${c.labelInk}" stroke-opacity=".3" stroke-width="2"/>
  <text font-family="Archivo" font-size="17" font-weight="700" letter-spacing="5" fill="${c.labelInk}"><textPath href="#${id}a" startOffset="50%" text-anchor="middle">APX ENGLISH · LIFE SERIES</textPath></text>
  <text font-family="Archivo" font-size="14" font-weight="600" letter-spacing="4" fill="${c.labelInk}" opacity=".75" dy="11"><textPath href="#${id}b" startOffset="50%" text-anchor="middle">33⅓ RPM · No.0${i + 1} · LV 1–3</textPath></text>
  <text y="-26" text-anchor="middle" font-family="PingFang TC, Noto Sans TC, sans-serif" font-size="48" font-weight="800" letter-spacing="4" fill="${c.labelInk}">${vnEsc(c.zh)}</text>
  <text y="54" text-anchor="middle" font-family="Archivo" font-stretch="125%" font-size="${c.en.length > 8 ? 25 : 30}" font-weight="900" fill="${c.labelInk}">${vnEsc(c.en.toUpperCase())}</text>
  <rect x="-52" y="74" width="104" height="2" fill="${c.labelInk}" opacity=".35"/>
  <circle r="10" fill="#0b0b0c"/></svg>`;
}

/* ---------- 轉動（rAF，停了就不跑） ---------- */
function vnFrame(t) {
  const dt = Math.min(.05, (t - (VN.last || t)) / 1000); VN.last = t;
  if (VN.phase === "up") { VN.vel = Math.min(VN_RPM, VN.vel + VN_RPM / 1.4 * dt); VN.ang += VN.vel * dt; if (VN.vel >= VN_RPM) VN.phase = "coast"; }
  else if (VN.phase === "coast") { VN.ang += VN.vel * dt; if (VN.coastEnd && t > VN.coastEnd) vnStop(); }
  else if (VN.phase === "stop") {
    const p = Math.min(1, (t - VN.t0) / (VN.T * 1000)), e = 1 - (1 - p) * (1 - p);
    VN.ang = VN.s0 + VN.d * e; VN.vel = VN.d / VN.T * 2 * (1 - p);
    if (p >= 1) { VN.ang = 0; VN.vel = 0; VN.phase = "idle"; }
  }
  vnQ("#disc").style.transform = `rotate(${VN.ang.toFixed(2)}deg)`;
  if (VN.phase === "idle") { VN.raf = 0; VN.last = 0; const cb = VN.cb; VN.cb = null; cb && cb(); return; }
  VN.raf = requestAnimationFrame(vnFrame);
}
function vnRun() { if (!VN.raf) VN.raf = requestAnimationFrame(vnFrame); }
function vnSpin(coastMs) {
  VN.coastEnd = coastMs ? performance.now() + coastMs : 0;
  if (vnReduce) return;
  if (VN.phase !== "coast") VN.phase = "up";
  vnRun();
}
/* 慢慢停下來，而且剛好停在標籤正立（角度是 360 的倍數）；起始速度和目前一樣，看起來不會頓 */
function vnStop(fast, cb) {
  VN.cb = cb || null;
  if (vnReduce || (VN.phase === "idle" && VN.ang % 360 === 0)) { VN.ang = 0; vnQ("#disc").style.transform = ""; VN.phase = "idle"; const c = VN.cb; VN.cb = null; c && c(); return; }
  const v = Math.max(VN.vel, 60), want = fast ? 1.1 : 2.6;
  const tgt = Math.ceil((VN.ang + v * want / 2) / 360) * 360;
  VN.s0 = VN.ang % 360; VN.d = tgt - VN.ang; VN.ang = VN.s0; VN.T = Math.max(.5, 2 * VN.d / v); VN.t0 = performance.now(); VN.phase = "stop";
  vnRun();
}

/* ---------- 畫面 ---------- */
function vnInfo() {
  const c = VN_CATS[VN.i];
  vnQ("#info").innerHTML = `<span class="vn-no">No.0${VN.i + 1} / 0${VN_CATS.length}</span>
    <h2 class="vn-en">${vnEsc(c.en)}</h2><div class="vn-zh">${vnEsc(c.zh)}</div><p class="vn-desc">${vnEsc(c.desc)}</p>
    <div class="vn-lv">${VN_LV.map(l => `<span><b>${l[0]}</b>${l[1]}・${l[2]}</span>`).join("")}</div>
    <div class="vn-meta">${c.tracks.length} 篇・每篇約 2～4 分鐘・附朗讀與題目</div>
    <div class="vn-go"><button class="vn-play" type="button" id="go">${VN_ICON.play}放下唱針・開始</button>
      <button class="vn-arr" type="button" id="pv" aria-label="上一張">${VN_ICON.prev}</button><button class="vn-arr" type="button" id="nx" aria-label="下一張">${VN_ICON.next}</button></div>`;
  vnQ("#go").onclick = vnEnter;
  vnQ("#pv").onclick = () => vnPick((VN.i + VN_CATS.length - 1) % VN_CATS.length);
  vnQ("#nx").onclick = () => vnPick((VN.i + 1) % VN_CATS.length);
  document.documentElement.style.setProperty("--acc", c.ui);
  vnQ("#crate").querySelectorAll(".vn-sl").forEach((b, k) => b.setAttribute("aria-selected", k === VN.i ? "true" : "false"));
}
function vnCrate() {
  vnQ("#crate").innerHTML = VN_CATS.map((c, k) => `<button class="vn-sl" type="button" role="option" aria-label="${vnEsc(c.zh)} ${vnEsc(c.en)}" data-k="${k}">${vnSleeve(c, k)}</button>`).join("");
  vnQ("#crate").querySelectorAll(".vn-sl").forEach(b => b.onclick = () => vnPick(+b.dataset.k));
}
/* 換唱片：舊的往上拿起、淡出，新的從上面放下來。唱片不轉 */
function vnPick(k, force) {
  if (VN.busy || VN.view !== "browse" || (k === VN.i && !force)) return;
  const slot = vnQ("#slot"), dir = k > VN.i || (VN.i === VN_CATS.length - 1 && k === 0) ? 1 : -1;
  VN.i = k; vnInfo();
  if (vnReduce) { vnQ("#disc").innerHTML = vnRecord(VN_CATS[k], k); return; }
  VN.busy = true;
  slot.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${-14 * dir}%,-34%) scale(1.04)`, opacity: 0 }], { duration: 260, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" }).onfinish = () => {
    vnQ("#disc").innerHTML = vnRecord(VN_CATS[k], k);
    const a = slot.animate([{ transform: `translate(${14 * dir}%,-30%) scale(1.04)`, opacity: 0 }, { transform: "translate(0,-2%) scale(1.01)", opacity: 1, offset: .75 }, { transform: "none", opacity: 1 }], { duration: 520, easing: "cubic-bezier(.2,.8,.25,1)", fill: "forwards" });
    a.onfinish = () => { a.cancel(); slot.getAnimations().forEach(x => x.cancel()); VN.busy = false; };
  };
}
function vnEnter() {
  if (VN.busy) return;
  VN.busy = true; VN.view = "tracks";
  vnQ("#tt").classList.add("on"); vnQ("#crate").classList.add("dim");
  setTimeout(() => vnSpin(9000), vnReduce ? 0 : 750);
  setTimeout(() => { vnTracks(); VN.busy = false; }, vnReduce ? 0 : 1150);
}
function vnTracks() {
  const c = VN_CATS[VN.i];
  vnQ("#app").classList.add("playing");
  vnQ("#h1").textContent = "選一首開始";
  vnQ("#info").hidden = true; vnQ("#crate").hidden = true;
  const t = vnQ("#tracks"); t.hidden = false;
  t.innerHTML = `<button class="vn-back" type="button" id="back">${VN_ICON.prev}換一張唱片</button>
    <div class="vn-th"><h2 class="vn-en">${vnEsc(c.en)}</h2><span class="vn-zh">${vnEsc(c.zh)}</span></div>` +
    VN_LV.map((l, g) => `<div class="vn-grp" data-g="${g + 1}"><div class="vn-gh"><b>${l[0]} ${l[1]}</b><span>${l[2]}・唱片${["外圈", "中圈", "內圈"][g]}</span></div>` +
      c.tracks.slice(g * 3, g * 3 + 3).map((x, j) => { const n = g * 3 + j + 1; return `<button class="vn-tr" type="button" data-n="${n}"><i><span class="vn-num">${String(n).padStart(2, "0")}</span><span class="vn-eq"><u></u><u></u><u></u></span></i><span><b>${vnEsc(x[0])}</b><small>${vnEsc(x[1])}</small></span><em>${Math.floor(1.6 + n * .25)}:${String(17 + n * 11 % 40).padStart(2, "0")}</em></button>`; }).join("") + `</div>`).join("");
  vnQ("#back").onclick = vnBack;
  t.querySelectorAll(".vn-grp").forEach(g => { g.onmouseenter = () => vnQ("#tt").dataset.band = g.dataset.g; g.onmouseleave = () => delete vnQ("#tt").dataset.band; });
  t.querySelectorAll(".vn-tr").forEach(b => b.onclick = () => vnPlay(b));
}
/* 原型：點一首＝假裝播 8 秒朗讀（唱片轉），播完慢慢停 */
function vnPlay(b) {
  vnQ("#tracks").querySelectorAll(".vn-tr").forEach(x => { x.classList.remove("on"); x.querySelector(".vn-prog")?.remove(); });
  b.classList.add("on");
  b.insertAdjacentHTML("beforeend", '<span class="vn-prog"><u></u></span>');
  b.querySelector(".vn-prog u").animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 8000, fill: "forwards" });
  vnQ("#tt").dataset.band = b.closest(".vn-grp").dataset.g;
  vnSpin(8000);
  clearTimeout(VN.playT); VN.playT = setTimeout(() => { b.classList.remove("on"); b.querySelector(".vn-prog")?.remove(); delete vnQ("#tt").dataset.band; }, 8600);
}
function vnBack() {
  if (VN.busy) return;
  VN.busy = true; clearTimeout(VN.playT);
  vnQ("#tt").classList.remove("on"); delete vnQ("#tt").dataset.band;
  vnStop(true, () => { VN.busy = false; });
  VN.view = "browse";
  vnQ("#app").classList.remove("playing"); vnQ("#h1").textContent = "選一張唱片";
  vnQ("#tracks").hidden = true; vnQ("#info").hidden = false; vnQ("#crate").hidden = false; vnQ("#crate").classList.remove("dim");
  vnInfo();
  if (!VN.raf) VN.busy = false;
}

document.querySelectorAll(".vn-tog button").forEach(b => b.onclick = () => {
  VN.mode = b.dataset.mode; document.querySelectorAll(".vn-tog button").forEach(x => x.classList.toggle("on", x === b));
  vnQ("#disc").innerHTML = vnRecord(VN_CATS[VN.i], VN.i);
});
document.addEventListener("keydown", e => {
  if (VN.view !== "browse") { if (e.key === "Escape") vnBack(); return; }
  if (e.key === "ArrowRight") vnPick((VN.i + 1) % VN_CATS.length);
  else if (e.key === "ArrowLeft") vnPick((VN.i + VN_CATS.length - 1) % VN_CATS.length);
});
vnCrate(); vnInfo();
vnQ("#disc").innerHTML = vnRecord(VN_CATS[0], 0);
