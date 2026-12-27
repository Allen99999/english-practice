/* ===== 首頁第一屏（2026-12-14 改版）=====
   - 進站還沒滑動時只有：置中的大字標、左邊站在發光圓環站台上的角色（SVG 紙娃娃 avatar.js）、右邊 Welcome back＋今日任務＋聽說讀寫進度。
   - 已登錄（這台裝置有這個名字的個人代碼）：不顯示作答人欄位（切換、新增使用者在「設定」）。
   - 還沒登錄：右邊是歡迎詞＋輸入名字（沿用 #who，查名字、歡迎畫面、選角色的流程都在 sync.js／card.js）。
   - 手機：字標、角色＋Welcome 並排縮小，今日任務在下面，聽說讀寫進度另外一張卡。
   - 開場動畫結束時，開場的字標會縮放移動到這裡的字標位置（intro.js 的 leave）。 */

/* 角色外觀：名片設定有 av（紙娃娃設定）就用；舊的手繪角色對應到同名的紙娃娃預設；都沒有就依名字固定挑一個 */
function avCfgOf(who) {
  const c = typeof cardOf === "function" ? cardOf(who) : null;
  if (c && c.av) return c.av;
  const byName = id => (AV_PRESETS.find(p => p.name.toLowerCase() === String(id || "").toLowerCase()) || {}).cfg;
  if (c && byName(c.char)) return byName(c.char);
  let h = 0; for (const ch of String(who || "guest")) h = (h * 31 + ch.codePointAt(0)) % 997;
  return AV_PRESETS[h % AV_PRESETS.length].cfg;
}
function homeUser() {
  const users = typeof deviceUsers === "function" ? deviceUsers() : [];
  const who = store.who || (!store.teacherCode && users[0]) || "";
  return { who, logged: !!(who && (store.codes || {})[who]) };
}

/* 站台：比背景稍微亮（深色）或稍微暗（淺色）一點的矮圓台，底部一圈微弱的光（2026-12-14 Allen：不要撞色、不要太卡通科幻） */
function podiumSVG() {
  return `<svg class="hh-pod" viewBox="0 0 400 120" aria-hidden="true">
  <defs>
    <linearGradient id="podTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--pod-top1)"/><stop offset="1" stop-color="var(--pod-top2)"/></linearGradient>
    <linearGradient id="podSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="var(--pod-side2)"/><stop offset=".5" stop-color="var(--pod-side1)"/><stop offset="1" stop-color="var(--pod-side2)"/></linearGradient>
    <filter id="podBlur" x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>
  </defs>
  <ellipse cx="200" cy="72" rx="172" ry="30" fill="none" stroke="var(--pod-glow)" stroke-width="10" filter="url(#podBlur)" opacity="var(--pod-glow-a)"/>
  <path d="M40 46 V60 A160 28 0 0 0 360 60 V46 Z" fill="url(#podSide)"/>
  <ellipse cx="200" cy="46" rx="160" ry="28" fill="url(#podTop)"/>
  <ellipse cx="200" cy="46" rx="159.4" ry="27.4" fill="none" stroke="var(--pod-rim)" stroke-width="1.2"/>
</svg>`;
}

/* 聽說讀寫：選了英檢／托福就用那個；否則用這個人最近練過的那一個 */
function homeSkillRoot(who, atts) {
  const sel = store.sel, fr = sel.banks.length === 1 && famRoot(sel.banks[0]);
  if (fr) return { root: fr, canGo: true };
  for (const a of atts) { const rs = famRoots([a]); if (rs.length) return { root: rs[0], canGo: false }; }
  return null;
}
function homeSkillsHTML(who, atts) {
  const pick = homeSkillRoot(who, atts);
  const head = t => `<div class="hh-sec-h"><b>聽說讀寫進度</b>${t ? `<span class="tag">${esc(t)}</span>` : ""}</div>`;
  if (!pick) return `${head("")}<div class="muted hh-empty">選英檢或托福題庫練習後，這裡會顯示聽、說、讀、寫各部分的進度。</div>`;
  const { root, canGo } = pick, st = skillStats(root, atts), rows = SKILLS.filter(([k]) => st[k].total);
  return `${head(root.title.replace(/（.*?）/, ""))}<div class="hh-skills"><div class="hh-sk hh-skh${canGo ? " go" : ""}" aria-hidden="true"><i></i><span>做過的比例</span><span>得分率</span></div>${rows.map(([k, zh]) => {
    const s = st[k], cov = s.done / s.total, p = s.max ? s.pts / s.max : null, col = s.done ? scoreColor(p) : "var(--ink-3)";
    return `<div class="hh-sk"><b>${zh}</b><div class="hh-bar" role="img" aria-label="已做 ${s.done} / ${s.total} 題" title="已做 ${s.done} / ${s.total} 題"><i style="width:${Math.max(cov * 100, s.done ? 2 : 0)}%;background:${col}"></i></div>
    <span class="tnum" style="color:${col}" aria-label="${s.done ? `得分率 ${Math.round(p * 100)}%` : "還沒練習"}">${s.done ? Math.round(p * 100) + "%" : "—"}</span>${canGo ? `<button class="chip hh-go" data-act="skill-go" data-b="${esc(root.id)}" data-k="${k}">練</button>` : ""}</div>`;
  }).join("")}</div>`;
}
function homeQuestsHTML(who, atts) {
  const qs = questState(who, atts), sk = streaks(atts), done = qs.qs.filter(x => x.done).length;
  return `<div class="hh-sec-h"><b>今日任務</b><span class="muted tnum">${done} / 3</span><span class="hh-streak">${CI.flame}連續 ${sk.cur} 天</span></div>
  <div class="hh-quests">${qs.qs.map(({ q, v, done }) => `<div class="hh-q ${done ? "done" : ""}"><span class="hh-qic" aria-hidden="true">${done ? CI.check : CI[q.icon]}</span>
    <span class="hh-qt">${esc(q.text)}</span><span class="hh-qn tnum">${done ? "完成" : `${v}/${q.target}`}</span><i class="hh-qbar"><i style="width:${Math.round(v / q.target * 100)}%"></i></i></div>`).join("")}</div>`;
}

/* 第一屏的外框：字標、站台上的角色、右邊的內容。這一段和 homeGuestHTML 不能用 app.js 的東西（esc、I、store…），first.js 在題庫載完前就會呼叫 */
const hhEsc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const HH_CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
function hhWrap(cls, cfgs, edit, side) {
  const logo = `<div class="hh-logo"><h1 class="large-title brand hh-brand" aria-label="APX English">${APX_BRAND.logo({ dot: true })}</h1><span class="byline hh-by">Created and designed by Allen L.</span></div>`;
  const stage = `<div class="hh-stage"><div class="hh-figure">${podiumSVG()}${cfgs.map((c, k) => `<div class="av hh-av${k ? "" : " on"}" data-expr="idle">${avatarSVG(c)}</div>`).join("")}</div>${edit}</div>`;
  return `<section class="hh ${cls}">${logo}<div class="hh-main">${stage}${side}</div>
  <button class="hh-more hh-more-top" data-act="hh-down"><span>選範圍，開始練習</span>${HH_CHEV}</button>
</section>`;
}
/* 還沒登錄：四位角色輪流站上站台，每位做完自己的動作（系列角色是專屬動作）才換下一位；右邊是歡迎詞＋輸入名字 */
function homeGuestHTML(who, names) {
  const cfgs = HH_GUESTS.map(g => g.br ? { br: g.br } : AV_PRESETS.find(p => p.name === g.name).cfg);
  const side = `<div class="hh-side">
      <div class="hh-wel"><div class="hh-wtx"><div class="hh-name">Welcome</div></div>${filmBtnHTML()}</div>
      <p class="hh-sub">全方位英語訓練平台。題庫練習、正式模擬考與 AI 批改，聽說讀寫一站完成。</p>
      <div class="glass card hh-join"><label for="who" class="hh-join-l">先輸入你的名字</label>
        <div class="who-row"><input id="who" class="field" placeholder="輸入你的名字" autocomplete="off" value="${hhEsc(who)}" maxlength="20" enterkeyhint="done"></div>
        ${names.length ? `<div class="chips">${names.map(n => `<button class="chip" data-act="pick-who" data-n="${hhEsc(n)}" aria-pressed="${n === who}">${hhEsc(n)}</button>`).join("")}</div>` : ""}
        <div class="muted" style="font-size:13px">換了裝置？輸入之前的名字，再輸入個人代碼就能找回紀錄。</div></div>
      ${muteTipHTML()}
    </div>`;
  return hhWrap("out", cfgs, "", side);
}
function homeHeroHTML() {
  const { who, logged } = homeUser(); if (!logged) return homeGuestHTML(store.who, store.names);
  const atts = attsOf(who);
  const edit = `<button class="chip hh-edit" data-act="card-edit" data-who="${esc(who)}" ${cardOf(who) ? "" : 'data-welcome="1"'}>${cardOf(who) ? "換角色・造型" : "選一位角色"}</button>`;
  const stt = playerStats(who, atts), lv = stt.lv, title = titleOf(lv.L), n = store.outbox.length;
  const side = `<div class="hh-side">
      <div class="hh-wel"><div class="hh-wtx"><div class="hh-hi">Welcome back,</div>
      <div class="hh-name">${esc(who)}</div></div>${filmBtnHTML()}</div>
      <div class="hh-lv"><b>Lv ${lv.L}</b><span>${esc(title[1])}</span><i class="hh-xp"><i style="width:${Math.round(lv.cur / lv.need * 100)}%"></i></i><span class="muted tnum">${lv.cur} / ${lv.need} XP</span></div>
      ${muteTipHTML()}
      <div class="glass card hh-today"><div class="hh-col">${homeQuestsHTML(who, atts)}</div><div class="hh-col hh-col-sk">${homeSkillsHTML(who, atts)}</div></div>
      ${n ? `<div class="muted" style="font-size:13px">還有 ${n} 筆成績等待上傳 <button class="chip" data-act="sync-now">重新上傳</button></div>` : ""}
    </div>`;
  return hhWrap("in", [avCfgOf(who)], edit, side);
}
/* 手機：聽說讀寫另外一張卡，放在首頁第一屏下面 */
function homeSkillsCardHTML() {
  const { who, logged } = homeUser(), next = `<div class="hh-next" aria-hidden="true"></div>`;
  if (!logged) return next;
  return `<div class="glass card hh-skcard">${homeSkillsHTML(who, attsOf(who))}</div>
  <button class="hh-more hh-more-m" data-act="hh-down"><span>選範圍，開始練習</span>${I.chevR}</button>${next}`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act='hh-down']"); if (!b) return;
  const t = document.querySelector(".hh-next"); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
});
/* 首頁出現時角色揮手一次（之後只剩約 40 秒的待機） */
/* 還沒登錄時輪流上站台的角色（2026-12-15 Allen）：APX 原創只留 Yuna（一般動作），加上小王子、灰姑娘、Tung Tung（各做專屬動作）。
   每位停留＝進場 0.4 秒＋動作長度（系列角色照 svg 的 data-sm，灰姑娘變身 3.6 秒）＋做完再站 1 秒，動作不會播到一半被換掉 */
const HH_GUESTS = [{ name: "Yuna", act: "wave" }, { br: "prince" }, { br: "cin" }, { br: "tung" }];
const HH_ENTER = 420, HH_REST = 1000;
let hhBusy = 0;                                                // 目前這個動作做完的時間（分頁切回來時不打斷）
/* 角色一直循環的小動作（2026-12-14 Allen 要求一直循環）：只動 transform／opacity；第一屏不在畫面上或分頁在背景時暫停 */
const HH_ACTS = ["wave", "look", "hop", "nod", "correct", "look", "wave", "stretch", "level"];
let hhIO = null, hhVis = false, hhT = null, hhN = 0;
/* 電腦橫式：第一屏照 1440×900 的設計等比例放大／縮小（大螢幕不會只停在最大尺寸、留一大片空白） */
function hhFit() {
  const hh = document.querySelector(".hh"); if (!hh) return;
  const w = innerWidth, h = innerHeight;
  if (w < 900 || w < h) { hh.style.zoom = ""; hh.style.minHeight = ""; hh.style.removeProperty("--hh-h"); return; }
  const z = Math.max(.8, Math.min(1.8, w / 1440, h / 900));
  hh.style.zoom = z.toFixed(3); hh.style.minHeight = Math.round((h - 20) / z) + "px"; hh.style.setProperty("--hh-h", Math.round(h / z) + "px");
  const app = document.getElementById("app"); if (app) app.style.maxWidth = Math.round(1400 * Math.max(1, z)) + "px";
}
/* 第一屏有一半以上在畫面上時，藏起底部浮動的開始作答（捲動時直接算，不靠 IntersectionObserver 的時機） */
function hhOnSync() {
  const m = document.querySelector(".hh-main"); if (!m) { document.documentElement.classList.remove("hh-on"); return; }
  const r = m.getBoundingClientRect(), on = r.bottom > innerHeight * .45 && r.top < innerHeight * .8;
  hhVis = on; document.documentElement.classList.toggle("hh-on", on);
}
addEventListener("scroll", hhOnSync, { passive: true });
addEventListener("resize", () => { hhFit(); hhOnSync(); });
/* 3 分鐘沒有任何操作（人不在螢幕前）：角色先休息，一動滑鼠、碰螢幕、按鍵或捲動就繼續（2026-12-25 省電） */
const HH_IDLE = 180000; let hhLast = Date.now();
["pointermove", "pointerdown", "keydown", "scroll", "touchstart"].forEach(k => addEventListener(k, () => {
  hhLast = Date.now(); if (document.documentElement.classList.contains("hh-rest")) hhTick();
}, { passive: true, capture: true }));
function hhTick() {
  clearTimeout(hhT);
  const avs = [...document.querySelectorAll(".hh-av")];
  if (!avs.length) return;                                     // 離開首頁：停
  const rest = Date.now() - hhLast > HH_IDLE; document.documentElement.classList.toggle("hh-rest", rest);
  if (!hhVis || rest || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) { hhT = setTimeout(hhTick, 1000); return; }
  const left = hhBusy - Date.now(); if (left > 0) { hhT = setTimeout(hhTick, left); return; }   // 動作還沒做完：等它
  let cur = avs.find(a => a.classList.contains("on")) || avs[0];
  if (avs.length > 1) {                                        // 沒登錄：這位做完動作就換下一位
    if (cur.dataset.done) {
      const nx = avs[(avs.indexOf(cur) + 1) % avs.length];
      delete cur.dataset.done; cur.classList.remove("on", "loop"); nx.classList.add("on", "loop");
      hhT = setTimeout(hhTick, HH_ENTER); return;               // 等進場淡入完再做動作
    }
    const g = HH_GUESTS[avs.indexOf(cur)] || {}, sv = cur.querySelector(".br-svg"), act = sv ? "sig" : g.act || "wave";
    const ms = sv ? +sv.dataset.sm || 2000 : (AV_ACT[act] || [0, 1600])[1];
    avPlay(cur, act); cur.dataset.done = "1"; hhBusy = Date.now() + ms;
    hhT = setTimeout(hhTick, ms + HH_REST); return;
  }
  /* 系列角色（brainrot）每三個動作裡有一次是專屬動作 */
  const act = cur.querySelector(".br-svg") && hhN % 3 === 2 ? "sig" : HH_ACTS[hhN % HH_ACTS.length]; hhN++;
  avPlay(cur, act);
  hhT = setTimeout(hhTick, (act === "sig" ? 4800 : 3600) + Math.random() * 1800);
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && document.querySelector(".hh-av")) hhTick(); });
function homeHeroIn() {
  /* 第一屏在畫面上時，不出現底部浮動的「開始作答」（保持簡潔） */
  if (hhIO) { hhIO.disconnect(); hhIO = null; } document.documentElement.classList.remove("hh-on");
  clearTimeout(hhT); hhVis = false; hhBusy = 0;
  hhFit();
  const main = document.querySelector(".hh-main"), first = document.querySelector(".hh-av.on");
  if (first) first.classList.add("loop");
  hhOnSync(); requestAnimationFrame(hhOnSync);
  const go = () => { hhT = setTimeout(hhTick, 300); };
  if (document.documentElement.classList.contains("intro-on")) addEventListener("apex-intro-done", go, { once: true }); else go();
}

/* ===== 介紹影片（2026-12-16，Allen 選的樣式 5：App 圖示＋播放小圓點＋「認識 APX」）=====
   - 入口在「Welcome back, 名字」右側（還沒登錄時在「Welcome」右側）；手機放在 Welcome back 那一行的右邊（名字在下一行，不會被擠）。
   - 影片 video/apx-intro.mp4（品牌短片加長版 v5，1080p 60fps，約 20 MB，56 秒）；手機直拿改播直式 video/apx-intro-v.mp4（720×1280，約 7.7 MB）；點了才載入。
   - 播放視窗：點入口就開始播（有聲音），播放／暫停、可點可拖的進度條、時間、關閉（✕、Esc、點影片外面）。 */
function filmBtnHTML() {
  return `<button class="hh-film" type="button" aria-label="播放 APX English 介紹影片（56 秒）"><span class="hh-film-ic"><img src="apple-touch-icon-v2.png" alt="" width="58" height="58"><i>${FILM_PLAY}</i></span><span class="hh-film-tx"><b>認識 APX</b><small>介紹影片・0:56</small></span></button>`;
}
const FILM_PLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>`;
const FILM_PAUSE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>`;
function openFilm() {
  if (document.querySelector(".film-scrim")) return;
  const d = document.createElement("div"); d.className = "film-scrim"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "APX English 介紹影片");
  /* 手機直拿：播直式版（apx-intro-v.mp4，720×1280，品牌短片加長版 直式 v1 手機版）；其他：橫式 1080p */
  const vert = matchMedia("(max-width:899px) and (orientation:portrait)").matches, src = vert ? "video/apx-intro-v" : "video/apx-intro";
  d.innerHTML = `<div class="film-box${vert ? " vert" : ""}"><video src="${src}.mp4" poster="${src}.jpg" playsinline preload="auto"></video>
    <button class="film-x" type="button" aria-label="關閉影片"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
    <button class="film-big" type="button" aria-label="播放">${FILM_PLAY}</button>
    <div class="film-bar"><button class="film-pp" type="button" aria-label="播放／暫停"><span class="i-play">${FILM_PLAY}</span><span class="i-pause">${FILM_PAUSE}</span></button>
      <div class="film-track" role="slider" aria-label="影片進度" aria-valuemin="0" aria-valuemax="56" tabindex="0"><i class="film-fill"></i><i class="film-knob"></i></div>
      <span class="film-time tnum">0:00 / 0:56</span></div></div>`;
  document.body.appendChild(d); document.documentElement.classList.add("film-open");
  const v = d.querySelector("video"), box = d.querySelector(".film-box"), tr = d.querySelector(".film-track"), fill = d.querySelector(".film-fill"), knob = d.querySelector(".film-knob"), tm = d.querySelector(".film-time");
  const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  const draw = () => { const dur = v.duration || 56.3, r = Math.min(1, v.currentTime / dur) * 100; fill.style.width = r + "%"; knob.style.left = r + "%"; tm.textContent = `${mmss(v.currentTime)} / ${mmss(dur)}`; tr.setAttribute("aria-valuenow", Math.round(v.currentTime)); };
  let tick, idle;
  const wake = () => { box.classList.remove("idle"); clearTimeout(idle); idle = setTimeout(() => { if (!v.paused) box.classList.add("idle"); }, 2500); };
  const play = () => { if (v.ended) v.currentTime = 0; v.play().catch(() => box.classList.remove("playing")); };
  const toggle = () => v.paused ? play() : v.pause();
  v.addEventListener("play", () => { box.classList.add("playing"); clearInterval(tick); tick = setInterval(draw, 100); wake(); });
  v.addEventListener("pause", () => { box.classList.remove("playing", "idle"); clearInterval(tick); draw(); });
  ["timeupdate", "loadedmetadata", "seeked"].forEach(ev => v.addEventListener(ev, draw));
  const seek = e => { const b = tr.getBoundingClientRect(); v.currentTime = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) * (v.duration || 0); draw(); };
  tr.addEventListener("pointerdown", e => { tr.setPointerCapture(e.pointerId); seek(e); tr.onpointermove = seek; });
  tr.addEventListener("pointerup", () => { tr.onpointermove = null; });
  tr.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { v.currentTime = Math.max(0, v.currentTime + (e.key === "ArrowRight" ? 5 : -5)); e.preventDefault(); } });
  box.addEventListener("pointermove", wake);
  v.addEventListener("click", toggle);
  d.querySelector(".film-big").onclick = play;
  d.querySelector(".film-pp").onclick = toggle;
  d.querySelector(".film-x").onclick = closeFilm;
  d.addEventListener("click", e => { if (e.target === d) closeFilm(); });
  d._stop = () => { clearInterval(tick); clearTimeout(idle); v.pause(); v.removeAttribute("src"); v.load(); };
  play(); d.querySelector(".film-x").focus({ preventScroll: true });
}
function closeFilm() { const d = document.querySelector(".film-scrim"); if (!d) return; d._stop(); d.remove(); document.documentElement.classList.remove("film-open"); const b = document.querySelector(".hh-film"); if (b) b.focus({ preventScroll: true }); }
document.addEventListener("click", e => { if (e.target.closest(".hh-film")) { e.preventDefault(); openFilm(); } });
document.addEventListener("keydown", e => {
  if (!document.querySelector(".film-scrim")) return;
  if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); closeFilm(); }
  else if (e.key === " " && !e.target.closest("button")) { e.preventDefault(); const v = document.querySelector(".film-scrim video"); v.paused ? v.play() : v.pause(); }
}, true);

/* ===== 靜音提醒（2026-12-16，Allen 選樣式 2：提醒卡）=====
   手機開著靜音時聽力、朗讀、影片沒有聲音。只在觸控裝置顯示（CSS 用 pointer:coarse 判斷），每次重新整理頁面都會出現，按「知道了」後收起到下次重新整理（只記在這次頁面的 muteTipOff，切換分頁回首頁也不會再跳）。
   圖示是手機側面＋橘色靜音鍵（Allen 指定要用）；文字要點出「靜音鍵」（很多人只會一直調音量），但新款 iPhone 已改成按鍵，不要描述怎麼撥開關。 */
let muteTipOff = false;
function muteTipHTML() {
  if (muteTipOff) return "";
  return `<div class="mute-tip" role="note"><span class="mute-ph" aria-hidden="true"><svg viewBox="0 0 64 64"><rect x="14" y="4" width="36" height="56" rx="9" fill="none" stroke="currentColor" stroke-width="2.4"/><rect class="mute-key" x="8" y="14" width="8" height="14" rx="3" fill="#ff8a3d"/><rect x="6.5" y="14" width="7" height="7" rx="2.2" fill="currentColor"/><path d="M22 34h20M22 40h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".35"/></svg></span><span class="mute-tx"><b>練習前，先關掉靜音</b><small><i>沒聲音先檢查手機側邊的<em>靜音鍵</em>，</i><i>光調音量沒有用。</i></small></span><button class="mute-ok" type="button">知道了</button></div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest(".mute-ok"); if (!b) return;
  muteTipOff = true;
  b.closest(".mute-tip").remove();
});
