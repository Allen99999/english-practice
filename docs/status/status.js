/* 網站狀態總覽（2026-12-15）：資料來自後端 stats 端點（老師代碼），版本與部署狀態直接查網站與 GitHub。
   ?demo 用示範資料看版面（不連後端）。 */
(() => {
  const REPO = "Allen99999/english-practice";
  const DEMO = /[?&]demo\b/.test(location.search);
  const AI = [["essay", "作文", "--s1"], ["sent", "單句", "--s2"], ["speak", "口說", "--s3"]];
  const $ = s => document.querySelector(s);
  const main = $("#main"), tip = $("#tip");
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = n => Number(n || 0).toLocaleString("en-US");
  const nt = n => "NT$" + (Number(n || 0) >= 100 ? Math.round(n).toLocaleString("en-US") : Number(n || 0).toFixed(Number(n) >= 10 ? 1 : 2));
  const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 : 0;
  const md = d => Number(d.slice(4, 6)) + "/" + Number(d.slice(6));
  const hm = t => new Date(t).toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit", hour12: false });
  const ago = t => { const s = (Date.now() - t) / 1000; return s < 60 ? "剛剛" : s < 3600 ? Math.round(s / 60) + " 分鐘前" : s < 86400 ? Math.round(s / 3600) + " 小時前" : Math.round(s / 86400) + " 天前"; };
  const cssv = v => getComputedStyle(document.body).getPropertyValue(v).trim();

  $("#brand").innerHTML = typeof APX_BRAND !== "undefined" ? APX_BRAND.logo() : "APX English";

  /* 老師代碼：和主網站共用 tcauth.js（apx-tc，12 小時過期；登出會一起清掉主網站的老師資料） */
  function code() { return TC_AUTH.get(); }
  function logout() { TC_AUTH.clear(); DATA = null; bugForget(); loginView("已登出"); }
  async function post(body, ms = 60000) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(SITE_CONFIG.SYNC_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body), signal: ctl.signal });
      return await r.json();
    } finally { clearTimeout(t); }
  }

  /* ===== 登入 ===== */
  function loginView(err) {
    $("#logout").hidden = true;
    main.innerHTML = `<div class="st-card login"><h2 style="justify-content:center">輸入老師代碼</h2><p>這一頁只給老師看。代碼只存在這台裝置，12 小時後要重新輸入。</p>
      <form id="lf"><input id="lc" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" placeholder="老師代碼" required><button class="st-btn" type="submit">進入</button></form>
      <div class="err">${esc(err || "")}</div></div>`;
    $("#lf").onsubmit = e => { e.preventDefault(); TC_AUTH.set($("#lc").value.trim()); load(true); };
    $("#lc").focus();
  }

  /* ===== 讀資料 ===== */
  let DATA = null, EXTRA = {}, RANGE = "week", ARANGE = 30, REG_OPEN = false, REG_DAYS = 7, SYS_OPEN = false, AIF_OPEN = false, AIF_DAYS = "1", BUG_OPEN = false, BUGS = null, SUB_OPEN = false, SUB_DAYS = 7, SUBS = null, SUB_ERR = "", SUB_CUT = false;
  const BUG_UI = { open: {}, edit: "", draft: {}, busy: "", err: "", imgs: {}, mid: null };
  async function ping() {
    const t0 = performance.now();
    try { const r = await fetch(SITE_CONFIG.SYNC_URL + "?action=ping", { cache: "no-store" }); const j = await r.json(); return { ok: !!j.ok, ms: Math.round(performance.now() - t0) }; }
    catch (e) { return { ok: false, ms: 0 }; }
  }
  async function siteVer() {
    try { const h = await (await fetch("../index.html", { cache: "no-store" })).text(); const m = h.match(/app\.js\?v=(\d+)/); return m ? m[1] : "?"; } catch (e) { return "?"; }
  }
  async function pages() {
    try {
      const j = await (await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/pages.yml/runs?per_page=1`, { headers: { Accept: "application/vnd.github+json" } })).json();
      const r = (j.workflow_runs || [])[0]; if (!r) return null;
      return { status: r.status, concl: r.conclusion, at: Date.parse(r.updated_at || r.created_at), url: r.html_url, msg: (r.head_commit && r.head_commit.message || "").split("\n")[0], sha: (r.head_sha || "").slice(0, 7) };
    } catch (e) { return null; }
  }
  async function load(fresh) {
    const btn = $("#refresh"); btn.classList.add("spin");
    if (!DATA) main.innerHTML = `<div class="st-row st-r4">${'<div class="st-skel"></div>'.repeat(4)}</div><div class="st-skel" style="height:90px"></div><div class="st-skel" style="height:260px"></div>`;
    try {
      const tc = code();
      if (!DEMO && !tc) { loginView(); return; }
      const [stats, p, v, g] = await Promise.all([DEMO ? demoData() : post({ action: "stats", teacherCode: tc, fresh: !!fresh }), DEMO ? { ok: true, ms: 640 } : ping(), siteVer(), pages()]);
      if (!stats || !stats.ok) {
        const e = stats && stats.error;
        if (e === "wrong teacher code" || e === "locked") { if (e === "wrong teacher code") TC_AUTH.clear(); loginView(e === "locked" ? "老師代碼輸錯太多次，已鎖 24 小時。在 LINE 回「解鎖老師」可以馬上解除" : "代碼不對"); return; }
        throw new Error(e || "讀取失敗");
      }
      DATA = stats; EXTRA = { ping: p, ver: v, pages: g }; $("#logout").hidden = DEMO;
      render();
      if (BUG_OPEN) bugLoad();
      if (SUB_OPEN) subLoad();
    } catch (e) {
      if (!DATA) main.innerHTML = `<div class="st-note">讀不到資料：${esc(e.message || e)}。請稍後按「更新」再試。</div>`;
      else toast("更新失敗：" + (e.message || e));
    } finally { btn.classList.remove("spin"); }
  }
  $("#refresh").onclick = () => load(true);
  $("#logout").onclick = logout;
  /* 開著超過 12 小時：切回分頁或每 5 分鐘檢查，過期就回到登入畫面 */
  const expireCheck = () => { if (!DEMO && DATA && !code()) { DATA = null; bugForget(); loginView("登入已超過 12 小時，請重新輸入老師代碼"); } };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) expireCheck(); });
  setInterval(expireCheck, 5 * 60 * 1000);
  function toast(t) { const n = document.createElement("div"); n.className = "st-note"; n.textContent = t; main.prepend(n); setTimeout(() => n.remove(), 4000); }

  /* ===== 小圖 ===== */
  function spark(vals, w = 220, h = 34) {
    const max = Math.max(1, ...vals), n = vals.length, x = i => i / (n - 1) * w, y = v => h - 3 - v / max * (h - 6);
    const d = vals.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join("");
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}L${w} ${h}L0 ${h}Z" fill="rgba(255,255,255,.06)"/><path d="${d}" fill="none" stroke="var(--ink-2)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
  }
  const niceMax = m => { if (m <= 4) return 4; const p = Math.pow(10, Math.floor(Math.log10(m))), f = m / p; return (f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; };

  /* 30 天直條圖：series＝[{key, color}] 堆疊；line＝{key} 畫成點線 */
  function barChart(el, days, series, line) {
    const W = Math.max(280, el.clientWidth), H = W < 500 ? 170 : 250, L = 34, R = 6, T = 8, B = 24;
    const tot = d => series.reduce((s, x) => s + (x.get(d) || 0), 0);
    const max = niceMax(Math.max(1, ...days.map(d => Math.max(tot(d), line ? line.get(d) : 0))));
    const n = days.length, bw = (W - L - R) / n, y = v => T + (H - T - B) * (1 - v / max);
    let s = "";
    [0, .5, 1].forEach(f => { const v = max * f, yy = y(v); s += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="var(--grid)"/><text class="ax" x="${L - 6}" y="${yy + 4}" text-anchor="end">${fmt(v)}</text>`; });
    days.forEach((d, i) => {
      const x0 = L + i * bw, w = Math.max(2, bw - Math.max(2, bw * .28)), x = x0 + (bw - w) / 2;
      s += `<rect class="hl" data-i="${i}" x="${x0}" y="${T}" width="${bw}" height="${H - T - B}"/>`;
      let acc = 0;
      series.forEach((sr, k) => {
        const v = sr.get(d) || 0; if (!v) return;
        const top = y(acc + v), bot = y(acc), gap = acc ? 2 : 0, hh = Math.max(1, bot - top - gap);
        const r = Math.min(4, w / 2, hh), isTop = !series.slice(k + 1).some(z => z.get(d));
        s += isTop ? `<path d="M${x} ${bot - gap}V${top + r}Q${x} ${top} ${x + r} ${top}H${x + w - r}Q${x + w} ${top} ${x + w} ${top + r}V${bot - gap}Z" fill="${sr.color}"/>` : `<rect x="${x}" y="${top}" width="${w}" height="${hh}" fill="${sr.color}"/>`;
        acc += v;
      });
      if (n <= 10 || i % 7 === (n - 1) % 7) s += `<text class="ax" x="${x0 + bw / 2}" y="${H - 6}" text-anchor="middle">${i === n - 1 ? "今天" : md(d.d)}</text>`;
    });
    if (line) {
      const pts = days.map((d, i) => [L + i * bw + bw / 2, y(line.get(d) || 0)]);
      s += `<path d="${pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("")}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>`;
      if (bw >= 9 && !line.plain) pts.forEach(p => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`; });
    }
    days.forEach((d, i) => { s += `<rect class="hit" data-i="${i}" x="${L + i * bw}" y="0" width="${bw}" height="${H}"/>`; });
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="近 30 天">${s}</svg>`;
    const svg = el.firstChild, hls = svg.querySelectorAll(".hl");
    const show = (e, i) => {
      hls.forEach(h => h.classList.toggle("on", Number(h.dataset.i) === i));
      const d = days[i];
      tip.innerHTML = `<b>${i === n - 1 ? "今天 " : ""}${md(d.d)}</b>` + (line ? `<div class="r"><span><i class="sw" style="background:var(--ink);border-radius:50%"></i>${line.name}</span><b>${fmt(line.get(d))}</b></div>` : "") +
        series.slice().reverse().map(sr => `<div class="r"><span><i class="sw" style="background:${sr.color}"></i>${sr.name}</span><b>${fmt(sr.get(d))}</b></div>`).join("");
      tip.classList.add("on");
      const r = tip.getBoundingClientRect(), px = e.clientX, py = e.clientY;
      tip.style.left = Math.min(innerWidth - r.width - 8, Math.max(8, px + 14)) + "px";
      tip.style.top = Math.max(8, py - r.height - 12) + "px";
    };
    svg.querySelectorAll(".hit").forEach(h => {
      const i = Number(h.dataset.i);
      h.addEventListener("pointermove", e => show(e, i));
      h.addEventListener("pointerdown", e => show(e, i));
      h.addEventListener("pointerleave", () => { tip.classList.remove("on"); hls.forEach(x => x.classList.remove("on")); });
    });
  }

  /* ===== 畫面 ===== */
  function render() {
    const D = DATA, X = EXTRA, days = D.days || [], today = days[days.length - 1] || {};
    const ai = D.ai || {}, aiToday = AI.reduce((s, [k]) => s + ((ai[k] || {}).today || {}).n, 0) || 0;
    const aiMonth = aiRange("m").reduce((s, d) => s + AI.reduce((x, [k]) => x + (Number(d.n[k]) || 0), 0), 0);
    const b = D.bugs || {};
    $("#updated").textContent = (DEMO ? "示範資料・" : "") + "資料時間 " + hm(D.at);

    /* 狀態列 */
    const pg = X.pages, p = X.ping || {};
    const pingPill = !p.ok ? `<span class="pill bad">連不上</span>` : `<span class="pill ${p.ms < 1500 ? "ok" : p.ms < 4000 ? "warn" : "bad"}">${p.ms < 1500 ? "正常" : "偏慢"}</span>`;
    const pgPill = !pg ? `<span class="pill idle">查不到</span>` : pg.status !== "completed" ? `<span class="pill warn">部署中</span>` : pg.concl === "success" ? `<span class="pill ok">成功</span>` : `<span class="pill bad">失敗</span>`;
    const sys = !p.ok ? ["bad", "後端連不上"] : pg && pg.status === "completed" && pg.concl !== "success" ? ["bad", "網站部署失敗"] : !D.trigger ? ["warn", "排程還沒建立"] : pg && pg.status !== "completed" ? ["warn", "網站更新中"] : p.ms >= 1500 ? ["warn", "後端偏慢"] : ["ok", "正常"];
    const health = `<details class="st-card" id="d-sys"${SYS_OPEN ? " open" : ""}><summary>系統狀態 <span class="pill ${sys[0]}">${sys[1]}</span></summary><div class="in"><div class="health">
      <div class="hcell"><div class="lab">後端連線</div><div class="v">${pingPill}${p.ok ? fmt(p.ms) + " ms" : ""}</div><small>從這台裝置 ping Apps Script</small></div>
      <div class="hcell"><div class="lab">AI 批改</div><div class="v">${D.aiPaused ? `<span class="pill bad">暫停中</span>` : `<span class="pill ok">運作中</span>`}</div><small>${D.aiPaused ? "學生送 AI 批改會被擋下" : "老師代碼不受暫停影響"}</small></div>
      <div class="hcell"><div class="lab">網站版本</div><div class="v">?v=${esc(X.ver)}</div><small>正式網站 index.html</small></div>
      <div class="hcell"><div class="lab">後端部署</div><div class="v">@${esc(D.deploy)}</div><small>${D.trigger ? "每天 00:05 寫入 daily" : "每日排程還沒建立"}</small></div>
      <div class="hcell"><div class="lab">GitHub Pages 部署</div><div class="v">${pgPill}${pg ? `<a href="${esc(pg.url)}" target="_blank" rel="noopener">${esc(pg.sha)}</a>` : ""}</div><small>${pg ? esc(ago(pg.at)) + "・" + esc(pg.msg.slice(0, 28)) : "GitHub API 沒有回應"}</small></div>
    </div></div></details>`;

    /* AI 額度與開關：平常收在「AI 批改」展開裡，暫停中才直接顯示在外面 */
    const meters = AI.map(([k, nm, c]) => {
      const q = (ai[k] || {}).quota || { used: 0, max: 1 }, f = pct(q.used, q.max), cls = f >= 100 ? "bad" : f >= 80 ? "warn" : "";
      return `<div class="meter ${cls}"><div class="nm"><i class="sw" style="background:var(${c})"></i>${nm}</div><div class="bar" role="meter" aria-valuenow="${f}" aria-valuemin="0" aria-valuemax="100" aria-label="${nm} 12 小時額度"><i style="width:${Math.min(100, f)}%"></i></div>
        <div class="fig"><b>${f}%</b> ${cls ? (cls === "bad" ? "・已用完" : "・快滿了") : ""}<small>${fmt(q.used)} / ${fmt(q.max)}・<span style="white-space:nowrap">${hm(q.resetAt)} 歸零</span></small></div></div>`;
    }).join("");
    const pauseIn = `<div class="txt"><b>${D.aiPaused ? "學生的 AI 批改已暫停" : "AI 批改開放中"}</b><p>和 LINE 回「暫停AI」「恢復AI」是同一個開關；暫停時學生會看到維護提示，老師代碼照常可用。</p></div>
      <button class="st-btn ${D.aiPaused ? "go" : "danger"}" id="pausebtn" type="button">${D.aiPaused ? "恢復 AI 批改" : "暫停 AI 批改"}</button>`;
    const pause = D.aiPaused ? `<section class="st-card pause on">${pauseIn}</section>` : "";

    /* 數字卡 */
    const u = D.users || {}, newSeries = days.map(d => d.newUsers || 0), subSeries = days.map(d => d.sub || 0), aiSeries = days.map(d => (d.ai.essay || 0) + (d.ai.sent || 0) + (d.ai.speak || 0));
    const sum7 = a => a.slice(-7).reduce((s, x) => s + x, 0);
    const SU = u.signups || [], REG_MAX = Math.max(1, Math.min(365, SU.length ? Math.ceil((Date.now() - SU[SU.length - 1].t) / 864e5) + 1 : 30));
    const kpis = `<div class="st-row st-r4">
      <button type="button" id="regbtn" class="st-card kpi kbtn${REG_OPEN ? " on" : ""}" aria-expanded="${REG_OPEN}" aria-controls="reg"><div class="lab">註冊使用者<span class="more">${REG_OPEN ? "收起名單" : "看名單"}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><div class="val">${fmt(u.total)}</div><div class="meta"><span>今天新增 <b>+${fmt(u.newToday)}</b></span><span>7 天 <b>+${fmt(sum7(newSeries))}</b></span></div><div class="spark">${spark(newSeries)}</div></button>
      <button type="button" id="subbtn" class="st-card kpi kbtn${SUB_OPEN ? " on" : ""}" aria-expanded="${SUB_OPEN}" aria-controls="subp"><div class="lab">今天交卷<span class="more">${SUB_OPEN ? "收起" : "看清單"}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><div class="val">${fmt(D.today.sub)}<small>份</small></div><div class="meta"><span><b>${fmt(D.today.ppl)}</b> 人交卷</span><span>7 天 <b>${fmt(sum7(subSeries))}</b> 份</span></div><div class="spark">${spark(subSeries)}</div></button>
      <button type="button" id="aifbtn" class="st-card kpi kbtn${AIF_OPEN ? " on" : ""}" aria-expanded="${AIF_OPEN}" aria-controls="aif"><div class="lab">今天 AI 批改<span class="more">${AIF_OPEN ? "收起" : "看詳細"}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><div class="val">${fmt(aiToday)}<small>次</small></div><div class="meta"><span>本月 <b>${fmt(aiMonth)}</b> 次</span></div><div class="spark">${spark(aiSeries)}</div></button>
      <button type="button" id="bugbtn" class="st-card kpi kbtn${BUG_OPEN ? " on" : ""}" aria-expanded="${BUG_OPEN}" aria-controls="bugp"><div class="lab">回報問題<span class="more">${BUG_OPEN ? "收起" : "看回報"}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><div class="val"><span data-bn="pending">${fmt(b.pending)}</span><small>待確認</small></div><div class="meta"><span>處理中 <b data-bn="working">${fmt(b.working)}</b></span><span>本週修好 <b data-bn="fixedWeek">${fmt(b.fixedWeek)}</b></span></div></button>
    </div>
    <section class="st-card reg" id="reg"${REG_OPEN ? "" : " hidden"}><h2>新註冊名單</h2><p class="sub">拉動選最近幾天，最多一年；有外框的是學生名單上的人</p>
      <div class="rg-ctl"><input type="range" id="rgr" min="1" max="${REG_MAX}" step="1" value="${Math.min(REG_DAYS, REG_MAX)}" aria-label="最近幾天"><output id="rgo"></output></div>
      <div class="seg" id="rgseg">${[[1, "今天"], [7, "7 天"], [30, "30 天"], [90, "90 天"], [REG_MAX, "全部"]].filter((x, i, a) => x[0] <= REG_MAX && a.findIndex(y => y[0] === x[0]) === i).map(([k, t]) => `<button type="button" data-g="${k}">${t}</button>`).join("")}</div>
      <div id="rgbody"></div></section>
    <section class="st-card reg" id="subp"${SUB_OPEN ? "" : " hidden"}><h2>交卷清單</h2><p class="sub">拉動選最近幾天，最多一年；只記測驗名稱和題數，不顯示是誰做的</p>
      <div class="rg-ctl"><input type="range" id="sbr" min="1" max="30" step="1" value="${SUB_DAYS}" aria-label="最近幾天"><output id="sbo"></output></div>
      <div class="seg" id="sbseg"></div>
      <div id="sbbody"></div></section>
    <section class="st-card reg" id="aif"${AIF_OPEN ? "" : " hidden"}><h2>AI 批改</h2><p class="sub">失敗＝已送到 AI 但沒有批改結果；被擋下＝還沒送到 AI，不算失敗；費用是估算</p>
      <div class="seg" id="aifseg">${[["1", "今天"], ["7", "7 天"], ["m", "本月"], ["30", "30 天"]].map(([k, t]) => `<button type="button" data-f="${k}">${t}</button>`).join("")}</div>
      <div id="aifbody"></div>
      <h3>全站 12 小時額度</h3><p class="sub">用到 80% 和用完時 LINE 會通知</p><div class="meters">${meters}</div>${D.aiPaused ? "" : `<div class="ai-sw">${pauseIn}</div>`}</section>
    <section class="st-card reg" id="bugp"${BUG_OPEN ? "" : " hidden"}><h2>所有回報</h2><p class="sub">還沒處理的直接攤開；已處理的收在下面，按一下標題才會打開</p>
      <div id="bugbody"></div></section>`;

    /* 老師總覽的入口（2026-12-27）：主網站已經沒有輸入老師代碼的地方，只能從這裡進去；登入狀態兩邊共用（tcauth.js） */
    const teach = `<a class="st-card st-link" href="../?teacher&nointro"><span><b>老師總覽</b><small>全班成績、申訴批改、學生名單與代碼</small></span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 3l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`;

    /* 交卷趨勢＋排行 */
    const trend = `<div class="st-row st-r2">
      <section class="st-card"><h2>近 30 天交卷</h2><p class="sub">每天交卷份數與交卷人數</p>
        <div class="legend"><span><i class="sw" style="background:var(--ink-3)"></i>交卷份數</span><span><i class="dt"></i>交卷人數</span></div><div class="chart" id="ch-sub"></div></section>
      <section class="st-card"><h2>熱門考試</h2><p class="sub">交卷份數；模擬卷算進原本的考試</p>
        <div class="seg" id="rank-seg" role="tablist">${[["today", "今天"], ["week", "7 天"], ["month", "30 天"]].map(([k, t]) => `<button type="button" data-r="${k}" class="${RANGE === k ? "on" : ""}">${t}</button>`).join("")}</div><div class="rank" id="rank"></div></section>
    </div>`;

    /* 使用者＋回報 */
    const pubPct = pct(u.public, u.total);
    const people = `<div class="st-row st-r2e">
      <section class="st-card"><h2>使用者組成</h2><p class="sub">學生名單（老師總覽看得到的人）和公開使用者</p>
        <div class="split" role="img" aria-label="學生名單 ${u.roster} 人，公開使用者 ${u.public} 人"><i class="a" style="width:${100 - pubPct}%"></i><i class="b" style="width:${pubPct}%"></i></div>
        <div class="kv"><span><i class="sw" style="background:var(--ink)"></i>學生名單</span><b>${fmt(u.roster)}</b><span><i class="sw" style="background:var(--ink-3)"></i>公開使用者</span><b>${fmt(u.public)}（${pubPct}%）</b><span>今天新註冊</span><b>${fmt(u.newToday)}</b></div></section>
      <section class="st-card"><h2>回報問題</h2><p class="sub">只算原本那則（重複回報不算）</p>
        <div class="bugs"><div class="bug ${b.pending ? "hot" : ""}"><div class="lab">待確認</div><div class="v" data-bn="pending">${fmt(b.pending)}</div></div>
        <div class="bug"><div class="lab">處理中</div><div class="v" data-bn="working">${fmt(b.working)}</div></div><div class="bug"><div class="lab">本週修好</div><div class="v" data-bn="fixedWeek">${fmt(b.fixedWeek)}</div></div></div>
        <div class="kv" style="margin-top:12px"><span>還沒分流</span><b data-bn="received">${fmt(b.received)}</b><span>功能建議</span><b data-bn="ideas">${fmt(b.ideas)}</b></div></section>
    </div>`;

    /* 第二階段：線上、活躍、回訪 */
    const on = D.online || { total: 0, roster: [], public: 0 }, A = D.active, R = D.retention;
    const onCard = `<section class="st-card"><h2>目前線上 <span class="pill ${on.total ? "ok" : "idle"}">${fmt(on.total)} 人</span></h2><p class="sub">最近 5 分鐘有動作、有登入的人（作答中每 3 分鐘回報一次）</p>
      <div class="kv"><span><i class="sw" style="background:var(--ink)"></i>學生名單</span><b>${fmt(on.roster.length)}</b><span><i class="sw" style="background:var(--ink-3)"></i>公開使用者</span><b>${fmt(on.public)}</b></div>
      <div class="st-chips">${on.roster.map(x => `<span class="st-chip">${esc(x.name)}<small>${esc(ago(x.t))}</small></span>`).join("") || `<p class="empty">學生名單上目前沒有人在線上</p>`}</div>
      <p class="st-fine">公開使用者只顯示人數，不顯示名字。</p></section>`;
    const actCard = A ? `<section class="st-card"><h2>活躍使用者</h2><p class="sub">每天有交卷或登入動作的不重複人數；線是 7 天平均</p>
        <div class="st-trio"><div><b>${fmt(A.dau)}</b><span>今天</span></div><div><b>${fmt(A.wau)}</b><span>7 天內</span></div><div><b>${fmt(A.mau)}</b><span>30 天內</span></div></div>
        <div class="seg" id="aseg">${[[7, "7 天"], [30, "30 天"]].map(([k, t]) => `<button type="button" data-a="${k}" class="${ARANGE === k ? "on" : ""}">${t}</button>`).join("")}</div>
        <div class="legend"><span><i class="sw" style="background:var(--ink-3)"></i>當天人數</span><span><i class="ln"></i>7 天平均</span></div><div class="chart" id="ch-act"></div></section>` : "";
    const ring = (lab, v, note) => { const f = v && v[1] ? v[0] / v[1] : null, C = 2 * Math.PI * 34;
      return `<div class="rt-ring"><svg viewBox="0 0 80 80" width="88" height="88" role="img" aria-label="${lab} ${f === null ? "還沒有資料" : Math.round(f * 100) + "%"}"><circle cx="40" cy="40" r="34" fill="none" stroke="var(--grid)" stroke-width="7"/>${f === null ? "" : `<circle cx="40" cy="40" r="34" fill="none" stroke="var(--ink)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(f * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 40 40)"/>`}<text x="40" y="45" text-anchor="middle" font-size="17" font-weight="700" fill="var(--ink)">${f === null ? "—" : Math.round(f * 100) + "%"}</text></svg>
        <div><b>${lab}</b><span>${v && v[1] ? fmt(v[0]) + " / " + fmt(v[1]) + " 人" : "還沒有過完的日子"}</span><small>${note}</small></div></div>`; };
    const cell = (v, n) => v === null ? `<span class="muted">—</span>` : `${fmt(v)} <span class="muted">${n ? Math.round(v / n * 100) + "%" : ""}</span>`;
    const retCard = R ? `<section class="st-card"><h2>新使用者回訪</h2><p class="sub">近 35 天註冊的人；註冊那天算第 1 天，只算已經過完的日子</p>
        <div class="rt-rings">${ring("第 2 天回來", R.tot.d2, "註冊隔天有動作")}${ring("第 7 天回來", R.tot.d7, "註冊後第 7 天有動作")}${ring("一週內回來", R.tot.w, "第 2～7 天任一天")}</div>
        <details class="inner"><summary>每天的註冊與回訪</summary><div class="tscroll"><table class="tbl"><thead><tr><th>註冊日</th><th>人數</th><th>第 2 天</th><th>第 7 天</th><th>一週內</th></tr></thead>
        <tbody>${R.cohorts.slice(0, 14).map(c => `<tr><td>${md(c.d)}</td><td>${fmt(c.n)}</td><td>${cell(c.d2, c.n)}</td><td>${cell(c.d7, c.n)}</td><td>${c.w === null ? `<span class="muted">${fmt(c.w0)}（進行中）</span>` : cell(c.w, c.n)}</td></tr>`).join("") || `<tr><td colspan="5" class="muted">近 35 天沒有新註冊</td></tr>`}</tbody></table></div></details></section>` : "";
    const phase2 = `<div class="st-row st-r2">${actCard}${onCard}</div>${retCard}`;

    /* 收起的區塊 */
    const aiDaily = `<details class="st-card" id="d-ai"><summary>AI 每日用量 <small>近 30 天，三種疊在一起</small></summary><div class="in">
      <div class="legend">${AI.map(([k, nm, c]) => `<span><i class="sw" style="background:var(${c})"></i>${nm}</span>`).join("")}</div><div class="chart" id="ch-ai"></div></div></details>`;
    const log = `<details class="st-card"><summary>最近的 AI 錯誤 <small>${(D.ailog || []).length ? "最後 " + D.ailog.length + " 筆" : "沒有紀錄"}</small></summary><div class="in"><div class="log">${(D.ailog || []).map(l => `<div><time>${new Date(l.t).toLocaleString("zh-TW", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}</time><span>${esc(l.kind)}${l.name ? "・" + esc(l.name) : ""}</span><code>${esc(l.err)}</code></div>`).join("") || `<p class="empty">沒有錯誤紀錄</p>`}</div></div></details>`;
    const about = `<details class="st-card"><summary>資料說明</summary><div class="in" style="font-size:13.5px;color:var(--ink-2);line-height:1.7">
      <p style="margin-top:0">・後端資料每 60 秒更新一次，按右上角「更新」會馬上重讀。</p>
      <p>・交卷、AI 次數在寫入時就累加（Script Properties），每天 00:05 寫進試算表 <b>daily</b> 工作表；AI 次數、失敗、費用從後端 @50 部署那天開始記，之前的日子是 0。</p>
      <p>・費用是估算：每次呼叫乘上 <b>apps-script/Stats.gs 的 STATS_COST</b> 單價表（新台幣），實際以 Google Cloud 帳單為準。</p>
      <p>・「換備用模型」＝主力模型失敗或限流，改用備用模型才成功的次數；失敗率只算真的批改失敗（額度用完、代碼錯不算）。</p>
      <p style="margin-bottom:0">・版本與 Pages 部署直接查正式網站和 GitHub；後端連線是這台裝置量的往返時間（Apps Script 冷啟動常在 1～3 秒）。</p></div></details>`;

    main.innerHTML = (DEMO ? `<div class="st-demo">示範資料：只用來看版面，不是真的數字。</div>` : "") + (D.notes || []).map(n => `<div class="st-note">${esc(n)}</div>`).join("") +
      health + pause + kpis + teach + trend + phase2 + people + aiDaily + log + about;

    const drawCharts = () => {
      barChart($("#ch-sub"), days, [{ name: "交卷份數", color: "var(--ink-3)", get: d => d.sub }], { name: "交卷人數", get: d => d.ppl });
      if (A && $("#ch-act")) { const ad = A.days.map((d, i, a) => { const w = a.slice(Math.max(0, i - 6), i + 1); return Object.assign({ ma: Math.round(w.reduce((s, x) => s + x.act, 0) / w.length * 10) / 10 }, d); }).slice(-ARANGE);
        barChart($("#ch-act"), ad, [{ name: "當天人數", color: "var(--ink-3)", get: d => d.act }], { name: "7 天平均", get: d => d.ma, plain: true }); }
      if ($("#d-ai").open) barChart($("#ch-ai"), days, AI.map(([k, nm, c]) => ({ name: nm, color: `var(${c})`, get: d => d.ai[k] })));
    };
    drawCharts(); drawRank();
    $("#d-ai").addEventListener("toggle", drawCharts);
    window.onresize = () => { clearTimeout(window.__rz); window.__rz = setTimeout(drawCharts, 150); };
    document.querySelectorAll("#rank-seg button").forEach(bt => bt.onclick = () => { RANGE = bt.dataset.r; document.querySelectorAll("#rank-seg button").forEach(x => x.classList.toggle("on", x === bt)); drawRank(); });
    $("#d-sys").addEventListener("toggle", e => { SYS_OPEN = e.target.open; });
    $("#pausebtn").onclick = togglePause;
    $("#regbtn").onclick = () => { REG_OPEN = !REG_OPEN; const b = $("#regbtn"); b.classList.toggle("on", REG_OPEN); b.setAttribute("aria-expanded", REG_OPEN); b.querySelector(".more").firstChild.textContent = REG_OPEN ? "收起名單" : "看名單"; $("#reg").hidden = !REG_OPEN; if (REG_OPEN) { drawReg(); $("#reg").scrollIntoView({ behavior: "smooth", block: "nearest" }); } };
    $("#rgr").oninput = e => { REG_DAYS = Number(e.target.value); drawReg(); };
    document.querySelectorAll("#rgseg button").forEach(bt => bt.onclick = () => { REG_DAYS = Number(bt.dataset.g); $("#rgr").value = REG_DAYS; drawReg(); });
    if (REG_OPEN) drawReg();
    $("#subbtn").onclick = () => { SUB_OPEN = !SUB_OPEN; const b = $("#subbtn"); b.classList.toggle("on", SUB_OPEN); b.setAttribute("aria-expanded", SUB_OPEN); b.querySelector(".more").firstChild.textContent = SUB_OPEN ? "收起" : "看清單"; $("#subp").hidden = !SUB_OPEN; if (SUB_OPEN) { drawSubs(); subLoad(); $("#subp").scrollIntoView({ behavior: "smooth", block: "nearest" }); } };
    $("#sbr").oninput = e => { SUB_DAYS = Number(e.target.value); drawSubs(); };
    $("#sbseg").onclick = e => { const b = e.target.closest("[data-s]"); if (b) { SUB_DAYS = Number(b.dataset.s); drawSubs(); } };
    if (SUB_OPEN) drawSubs();
    $("#aifbtn").onclick = () => { AIF_OPEN = !AIF_OPEN; const b = $("#aifbtn"); b.classList.toggle("on", AIF_OPEN); b.setAttribute("aria-expanded", AIF_OPEN); b.querySelector(".more").firstChild.textContent = AIF_OPEN ? "收起" : "看詳細"; $("#aif").hidden = !AIF_OPEN; if (AIF_OPEN) { drawAif(); $("#aif").scrollIntoView({ behavior: "smooth", block: "nearest" }); } };
    document.querySelectorAll("#aifseg button").forEach(bt => bt.onclick = () => { AIF_DAYS = bt.dataset.f; drawAif(); });
    if (AIF_OPEN) drawAif();
    $("#bugbtn").onclick = () => { BUG_OPEN = !BUG_OPEN; const b = $("#bugbtn"); b.classList.toggle("on", BUG_OPEN); b.setAttribute("aria-expanded", BUG_OPEN); b.querySelector(".more").firstChild.textContent = BUG_OPEN ? "收起" : "看回報"; $("#bugp").hidden = !BUG_OPEN; if (BUG_OPEN) { drawBugs(); bugLoad(); $("#bugp").scrollIntoView({ behavior: "smooth", block: "nearest" }); } };
    $("#bugbody").onclick = bugClick;
    $("#bugbody").oninput = e => { if (e.target.dataset.draft) BUG_UI.draft[e.target.dataset.draft] = e.target.value; };
    if (BUG_OPEN) drawBugs();
    document.querySelectorAll("#aseg button").forEach(bt => bt.onclick = () => { ARANGE = Number(bt.dataset.a); document.querySelectorAll("#aseg button").forEach(x => x.classList.toggle("on", x === bt)); drawCharts(); });
  }
  /* 交卷清單（2026-12-24）：點開才讀；依日期列出測驗名稱、題數、時間，沒有名字 */
  async function subLoad() {
    try {
      const j = DEMO ? { subs: demoSubs() } : await bugPost({ action: "stats", list: "subs" });
      if (!j.subs) throw new Error("後端還沒更新"); SUBS = j.subs; SUB_CUT = !!j.cut; SUB_ERR = "";
    } catch (e) { SUB_ERR = "讀不到交卷清單：" + (e.message || e); }
    drawSubs();
  }
  function drawSubs() {
    const el = $("#sbbody"); if (!el) return;
    const err = SUB_ERR ? `<div class="st-note">${esc(SUB_ERR)}</div>` : "", ctl = [$("#sbr").parentNode, $("#sbseg")]; ctl.forEach(x => { x.hidden = !SUBS; });
    if (!SUBS) { el.innerHTML = err || `<p class="empty">讀取中…</p>`; return; }
    const mx = Math.max(7, Math.min(365, SUBS.length ? Math.ceil((Date.now() - SUBS[SUBS.length - 1].t) / 864e5) + 1 : 7)), n = Math.min(SUB_DAYS, mx);
    $("#sbr").max = mx; $("#sbr").value = n;
    $("#sbseg").innerHTML = [[1, "今天"], [7, "7 天"], [30, "30 天"], [90, "90 天"], [mx, "全部"]].filter((x, i, a) => x[0] <= mx && a.findIndex(y => y[0] === x[0]) === i).map(([k, t]) => `<button type="button" data-s="${k}" class="${k === n ? "on" : ""}">${t}</button>`).join("");
    const by = {}; SUBS.forEach(x => { (by[x.d] = by[x.d] || []).push(x); });
    const ds = []; for (let i = 0; i < n; i++) ds.push(dayAgo(i));
    const tot = ds.reduce((s, d) => s + (by[d] || []).length, 0);
    $("#sbo").innerHTML = `最近 <b>${n === 1 ? "今天" : n + " 天"}</b>・<b>${fmt(tot)}</b> 份`;
    el.innerHTML = err + ds.map((d, i) => { const a = by[d] || []; if (!a.length && i > 2) return "";   // 今天、昨天、前天一定列出，更早的只列有交卷的日子
      return `<div class="rg-day"><div class="rg-h"><b>${["今天", "昨天", "前天"][i] || md(d)}</b><span>${i < 3 ? md(d) + "・" : ""}${fmt(a.length)} 份</span></div>${a.length ? `<ul class="sb-list">${a.map(x => `<li><time>${hm(x.t)}</time><span>${esc(x.x || "（沒有名稱）")}</span><b>${x.n ? fmt(x.n) + " 題" : "—"}</b></li>`).join("")}</ul>` : ""}</div>`; }).join("")
      + (SUB_CUT && n === mx ? `<p class="empty">只列出最近 3,000 份</p>` : "");
  }
  /* 新註冊名單：最近 REG_DAYS 天（今天算第 1 天），依日期分組 */
  function drawReg() {
    const SU = ((DATA.users || {}).signups) || [], mx = Number($("#rgr").max), n = Math.min(REG_DAYS, mx);
    const keep = {}; for (let i = 0; i < n; i++) keep[dayAgo(i)] = 1;
    const list = SU.filter(x => keep[x.d]), ro = list.filter(x => x.r).length;
    $("#rgo").innerHTML = `最近 <b>${n === 1 ? "今天" : n + " 天"}</b>・<b>${fmt(list.length)}</b> 人<small>學生名單 ${fmt(ro)}・公開 ${fmt(list.length - ro)}</small>`;
    document.querySelectorAll("#rgseg button").forEach(b => b.classList.toggle("on", Number(b.dataset.g) === n));
    const by = []; list.forEach(x => { const g = by[by.length - 1]; if (g && g.d === x.d) g.a.push(x); else by.push({ d: x.d, a: [x] }); });
    const hm2 = t => { const d = new Date(t); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
    $("#rgbody").innerHTML = by.length ? by.map(g => `<div class="rg-day"><div class="rg-h"><b>${g.d === dayAgo(0) ? "今天" : g.d === dayAgo(1) ? "昨天" : md(g.d)}</b><span>${fmt(g.a.length)} 人</span></div>
      <div class="rg-names">${g.a.map(x => `<span class="rg-n${x.r ? " ro" : ""}" title="${esc(hm2(x.t))} 註冊${x.r ? "・學生名單" : ""}">${esc(x.n)}<small>${esc(hm2(x.t))}</small></span>`).join("")}</div></div>`).join("")
      : `<p class="empty">這段時間沒有新註冊</p>`;
  }
  const dayAgo = i => dayOf(Date.now() - i * 864e5);
  function dayOf(t) { const d = new Date(t); return d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"); }
  /* AI 批改詳細：次數、失敗、被擋下、費用。範圍 AIF_DAYS＝"1"／"7"／"30" 天，或 "m"＝這個月 */
  function aiRange(k) {
    const a = DATA.aiDays || (DATA.days || []).map(d => ({ d: d.d, n: d.ai || {}, fail: d.aiFail || {}, rej: d.aiRej || {}, fb: {}, cost: {} })), t = a.length ? a[a.length - 1].d.slice(0, 6) : "";
    return k === "m" ? a.filter(d => d.d.slice(0, 6) === t) : a.slice(-Number(k));
  }
  const REJ = { quota: "個人額度用完", busy: "系統忙線或全站額度滿", paused: "AI 暫停中", code: "名字或代碼不對", input: "內容空白或格式不對" };
  function drawAif() {
    const ds = aiRange(AIF_DAYS), sum = f => ds.reduce((s, d) => s + (Number(f(d)) || 0), 0), rej = {};
    document.querySelectorAll("#aifseg button").forEach(b => b.classList.toggle("on", b.dataset.f === AIF_DAYS));
    const row = AI.map(([k, nm, c]) => {
      const n = sum(d => d.n[k]), f = sum(d => d.fail[k]); let r = 0;
      ds.forEach(d => { const j = d.rej[k] || {}; Object.keys(j).forEach(w => { const v = Number(j[w]) || 0; r += v; rej[w] = (rej[w] || 0) + v; }); });
      return { nm, c, n, f, r, fb: sum(d => d.fb[k]), $: sum(d => d.cost[k]) };
    });
    const T = row.reduce((a, x) => ({ n: a.n + x.n, f: a.f + x.f, r: a.r + x.r, fb: a.fb + x.fb, $: a.$ + x.$ }), { n: 0, f: 0, r: 0, fb: 0, $: 0 });
    const tr = x => `<td>${fmt(x.n)}</td><td class="${x.f ? "aif-bad" : ""}">${fmt(x.f)}</td><td>${x.n ? pct(x.f, x.n) + "%" : "—"}</td><td>${fmt(x.r)}</td><td class="c-fb">${fmt(x.fb)}</td><td>${nt(x.$)}</td>`;
    const why = Object.keys(rej).sort((a, b) => rej[b] - rej[a]), bad = ds.map(d => ({ d: d.d, f: AI.reduce((s, [k]) => s + (Number(d.fail[k]) || 0), 0) })).filter(x => x.f).reverse();
    const logs = (DATA.ailog || []).filter(l => ds.length && dayOf(l.t) >= ds[0].d);
    $("#aifbody").innerHTML = `<p class="aif-sum">${T.n ? (T.f ? `送到 AI ${fmt(T.n)} 次，失敗 ${fmt(T.f)} 次` : `送到 AI ${fmt(T.n)} 次，全部成功`) : "這段時間沒有人送出 AI 批改"}${T.r ? `；另有 ${fmt(T.r)} 次被擋下` : ""}</p>
      <div class="tscroll"><table class="tbl"><thead><tr><th>種類</th><th>次數</th><th>失敗</th><th>失敗率</th><th>被擋下</th><th class="c-fb">換備用模型</th><th>費用</th></tr></thead>
      <tbody>${row.map(x => `<tr><td><span style="display:inline-flex;align-items:center;gap:7px"><i class="sw" style="background:var(${x.c})"></i>${x.nm}</span></td>${tr(x)}</tr>`).join("")}</tbody><tfoot><tr><td>合計</td>${tr(T)}</tr></tfoot></table></div>
      ${why.length ? `<h3>被擋下的原因</h3><div class="kv">${why.map(w => `<span>${esc(REJ[w] || w)}</span><b>${fmt(rej[w])}</b>`).join("")}</div>` : ""}
      ${AIF_DAYS !== "1" && bad.length ? `<h3>哪幾天有失敗</h3><div class="kv">${bad.map(x => `<span>${md(x.d)}</span><b>${fmt(x.f)}</b>`).join("")}</div>` : ""}
      ${logs.length ? `<h3>最近的錯誤訊息</h3><div class="log">${logs.map(l => `<div><time>${new Date(l.t).toLocaleString("zh-TW", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}</time><span>${esc(l.kind)}${l.name ? "・" + esc(l.name) : ""}</span><code>${esc(l.err)}</code></div>`).join("")}</div>` : ""}`;
  }
  /* 所有回報（2026-12-24）：沒處理的攤開、已處理的收折；直接改狀態、改給學生的回覆 */
  const BUG_DONE = ["已上線", "不要改", "不是問題"];
  const BUG_LAB = { "已收到": ["還沒分流", "idle"], "待確認": ["待確認", "warn"], "同意": ["已核准", "warn"], "修復中": ["修復中", "warn"], "已上線": ["已修好", "ok"], "不要改": ["不修改", "idle"], "不是問題": ["不是問題", "idle"], "功能建議": ["功能建議", "idle"] };
  const BUG_BY = { sys: "系統（自動）", old: "系統（舊的自動回覆）", t: "Allen" };
  const BUG_KIND = { code: "程式", content: "題目內容", misuse: "操作", idea: "建議", invalid: "無效" };
  function bugForget() { BUGS = null; SUBS = null; SUB_OPEN = false; BUG_OPEN = false; Object.assign(BUG_UI, { open: {}, edit: "", draft: {}, busy: "", err: "", imgs: {}, mid: null }); }
  async function bugPost(body) {
    const j = await post(Object.assign({ teacherCode: code() }, body));
    if (!j.ok) {
      if (j.error === "wrong teacher code") { TC_AUTH.clear(); DATA = null; bugForget(); loginView("代碼不對"); }
      throw new Error(j.error || "讀取失敗");
    }
    return j;
  }
  async function bugLoad() {
    try {
      if (DEMO) BUGS = BUGS || demoBugs(); else BUGS = (await bugPost({ action: "buglist" })).bugs || [];
      BUG_UI.err = ""; bugCount();
    } catch (e) { BUG_UI.err = "讀不到回報：" + (e.message || e); }
    drawBugs();
  }
  /* 清單改過之後，卡片上的數字跟著改（算法和後端 Stats.gs 一樣：重複回報不算） */
  function bugCount() {
    const n = { pending: 0, working: 0, fixedWeek: 0, received: 0, ideas: 0 };
    BUGS.forEach(o => { if (o.dupOf) return; const s = o.status;
      if (s === "待確認") n.pending++; else if (s === "同意" || s === "修復中") n.working++; else if (s === "已收到") n.received++; else if (s === "功能建議") n.ideas++;
      else if (s === "已上線" && Date.now() - o.fixedAt < 7 * 864e5) n.fixedWeek++; });
    if (DATA) DATA.bugs = n;
    document.querySelectorAll("[data-bn]").forEach(x => { x.textContent = fmt(n[x.dataset.bn]); });
    document.querySelectorAll(".bug").forEach((x, i) => { if (!i) x.classList.toggle("hot", n.pending > 0); });
  }
  function bugItem(o) {
    const done = BUG_DONE.includes(o.status), open = done ? !!BUG_UI.open[o.id] : BUG_UI.open[o.id] !== false, busy = BUG_UI.busy === o.id, lab = BUG_LAB[o.status] || [o.status, "idle"];
    const day = t => t ? new Date(t).toLocaleString("zh-TW", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }) : "";
    const row = (k, v) => v ? `<dt>${k}</dt><dd>${v}</dd>` : "", files = String(o.images || "").split(",").filter(Boolean);
    const act = (k, t, c) => `<button type="button" class="st-btn ${c || ""}" data-b="${k}"${busy ? " disabled" : ""}>${t}</button>`;
    const body = !open ? "" : `<div class="bg-in"><dl>
        ${row("學生寫的", esc(o.text))}${row("位置", esc([o.qref, o.page].filter(Boolean).join("・")))}
        ${row("截圖", files.map((f, i) => BUG_UI.imgs[f] ? `<img src="${esc(BUG_UI.imgs[f])}" alt="第 ${i + 1} 張截圖">` : `<button type="button" class="st-btn" data-b="img" data-f="${esc(f)}">看第 ${i + 1} 張</button>`).join(" "))}
        ${row("重現步驟", esc(o.steps))}${row("修改建議", esc(o.fix))}${row("已做的修改", esc(o.change))}
        <dt>傳給學生的訊息</dt><dd>${(o.msgs || []).length ? `<ol class="bg-log">${o.msgs.map(m => `<li class="${m.by === "t" ? "me" : ""}"><small>${BUG_BY[m.by] || "系統"}・${day(m.t)}${m.by === "t" ? (m.t <= o.msgSeen ? "・學生已看過" : "・學生還沒看") : ""}</small><span>${esc(m.x)}</span></li>`).join("")}</ol>` : `<span class="bg-none">還沒有傳過訊息</span>`}${BUG_UI.edit === o.id
          ? `<textarea data-draft="${esc(o.id)}" maxlength="500" rows="3" aria-label="要傳給學生的新訊息" placeholder="輸入要傳給 ${esc(o.name)} 的訊息">${esc(BUG_UI.draft[o.id] || "")}</textarea><p class="bg-note">傳出後會留在紀錄裡，不能修改或收回。</p><div class="bg-act">${act("say", "傳送", "go")}${act("cancel", "取消")}</div>`
          : `<div class="bg-act">${act("edit", "寫新訊息")}</div>`}</dd>
        ${o.reply && !(o.msgs || []).some(m => m.x === o.reply) ? `<dt>AI 草稿</dt><dd class="bg-draft">${esc(o.reply)}<small>學生看不到 <button type="button" class="bg-link" data-b="use">帶入新訊息</button></small></dd>` : ""}</dl>
      ${o.diag ? `<details class="bg-diag"><summary>裝置與題目資訊</summary><pre>${esc(o.diag)}</pre></details>` : ""}
      <div class="bg-act">${busy ? `<span class="bg-busy">儲存中…</span>` : `<span class="bg-busy">標記為</span>`}${done ? act("待確認", "待確認")
        : `${act("已上線", "已修好", "go")}${act("不要改", "不修改")}${act("不是問題", "不是問題")}${["同意", "修復中"].includes(o.status) ? act("待確認", "待確認") : act("同意", "核准派工")}`}</div></div>`;
    return `<article class="bg${done ? " done" : ""}" data-id="${esc(o.id)}"><button type="button" class="bg-h${open ? " on" : ""}" data-b="fold" aria-expanded="${open}"><span class="pill ${lab[1]}">${esc(lab[0])}</span>
      <span class="bg-t"><b>${esc(o.summary || String(o.text).slice(0, 50))}</b><small>${esc(o.name || "沒有名字")}・${day(o.createdAt)}${o.category ? "・" + esc(BUG_KIND[o.category] || o.category) : ""}${o.severity === "high" && !done ? "・嚴重" : ""}${o.dupOf ? "・重複回報" : ""}</small></span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${body}</article>`;
  }
  function drawBugs() {
    const el = $("#bugbody"); if (!el) return;
    const err = BUG_UI.err ? `<div class="st-note">${esc(BUG_UI.err)}</div>` : "";
    if (!BUGS) { el.innerHTML = err || `<p class="empty">讀取中…</p>`; return; }
    const todo = BUGS.filter(o => !BUG_DONE.includes(o.status)), done = BUGS.filter(o => BUG_DONE.includes(o.status));
    el.innerHTML = `${err}<h3>還沒處理 <small>${fmt(todo.length)} 則</small></h3>${todo.map(bugItem).join("") || `<p class="empty">全部處理完了</p>`}
      ${done.length ? `<h3>已處理 <small>${fmt(done.length)} 則</small></h3>${done.map(bugItem).join("")}` : ""}`;
  }
  async function bugSave(o, set) {
    BUG_UI.busy = o.id; BUG_UI.err = ""; drawBugs();
    try {
      if (DEMO) { Object.assign(o, set); if (set.status === "已上線") o.fixedAt = Date.now(); } else await bugPost({ action: "bugset", id: o.id, set });
      if (set.status) delete BUG_UI.open[o.id];
      Object.assign(o, set); BUG_UI.busy = ""; await bugLoad();   // 重複回報會一起改，重新讀一次
    } catch (e) { BUG_UI.busy = ""; BUG_UI.err = "沒有存成功：" + (e.message || e); drawBugs(); }
  }
  /* 傳新訊息：加在紀錄最後。mid 存著，網路逾時後再按一次傳送不會變成兩則 */
  async function bugSay(o) {
    const text = (BUG_UI.draft[o.id] || "").trim(); if (!text) { $("#bugbody textarea").focus(); return; }
    if (!BUG_UI.mid || BUG_UI.mid.id !== o.id || BUG_UI.mid.text !== text) BUG_UI.mid = { id: o.id, text, m: Date.now().toString(36) + Math.random().toString(36).slice(2, 8) };
    BUG_UI.busy = o.id; BUG_UI.err = ""; drawBugs();
    try {
      if (DEMO) o.msgs = o.msgs.concat({ t: Date.now(), by: "t", x: text }); else o.msgs = (await bugPost({ action: "bugsay", id: o.id, text, mid: BUG_UI.mid.m })).msgs;
      BUG_UI.open[o.id] = true; BUG_UI.edit = ""; BUG_UI.mid = null; delete BUG_UI.draft[o.id]; BUG_UI.busy = ""; drawBugs();
    } catch (e) { BUG_UI.busy = ""; BUG_UI.err = "訊息沒有傳出去：" + (e.message || e) + "。內容還在，可以再按一次傳送。"; drawBugs(); }
  }
  async function bugClick(e) {
    const b = e.target.closest("[data-b]"), art = b && b.closest("[data-id]"), o = art && (BUGS || []).find(x => x.id === art.dataset.id); if (!o || BUG_UI.busy) return;
    const k = b.dataset.b;
    if (k === "fold") { BUG_UI.open[o.id] = b.getAttribute("aria-expanded") !== "true"; drawBugs(); const h = [...document.querySelectorAll("#bugbody [data-id]")].find(x => x.dataset.id === o.id); if (h) h.querySelector(".bg-h").focus({ preventScroll: true }); }
    else if (k === "edit") { BUG_UI.edit = o.id; drawBugs(); $("#bugbody textarea").focus(); }
    else if (k === "cancel") { BUG_UI.edit = ""; delete BUG_UI.draft[o.id]; drawBugs(); }
    else if (k === "use") { BUG_UI.draft[o.id] = o.reply; BUG_UI.edit = o.id; drawBugs(); $("#bugbody textarea").focus(); }
    else if (k === "say") bugSay(o);
    else if (k === "img") {
      b.disabled = true; b.textContent = "載入中…";
      try { const j = await bugPost({ action: "tbugimg", f: b.dataset.f }); if (!/^image\/(png|jpe?g|webp|gif)$/.test(j.mime)) throw new Error("格式不支援"); BUG_UI.imgs[b.dataset.f] = `data:${j.mime};base64,${j.data}`; drawBugs(); }
      catch (x) { b.disabled = false; b.textContent = "載入失敗，再試一次"; }
    }
    else if (BUG_LAB[k]) {
      if (k === "已上線" && !confirm("標記為已修好？\n\n回報的學生會拿到經驗值，下次打開網站會看到感謝訊息。重複的回報會一起改。")) return;
      if (k === "同意" && !confirm("核准派工？\n\n這則會交給 Claude Duet，派給 Bug fix session 修改。")) return;
      bugSave(o, { status: k });
    }
  }
  function drawRank() {
    const m = (DATA.banks || {})[RANGE] || {}, list = Object.keys(m).map(k => [k, m[k]]).sort((a, b) => b[1] - a[1]);
    const max = Math.max(1, ...list.map(x => x[1]));
    $("#rank").innerHTML = list.length ? list.map(([k, v], i) => `<div class="rk"><span class="n">${i + 1}</span><span class="nm">${esc(k)}</span><span class="bar"><i style="width:${v / max * 100}%"></i></span><span class="v">${fmt(v)}</span></div>`).join("")
      : `<p class="empty">這段時間還沒有人交卷</p>`;
  }
  async function togglePause() {
    const to = !DATA.aiPaused;
    if (!confirm(to ? "確定要暫停學生的 AI 批改嗎？\n\n暫停後學生送出作文、口說、翻譯都不會批改，會看到維護提示；老師代碼照常可用。" : "確定要恢復學生的 AI 批改嗎？")) return;
    if (DEMO) { DATA.aiPaused = to; render(); return; }
    const bt = $("#pausebtn"); bt.disabled = true; bt.textContent = "處理中…";
    try {
      const j = await post({ action: "aipause", teacherCode: code(), paused: to }, 30000);
      if (!j.ok) throw new Error(j.error);
      DATA.aiPaused = j.paused; render();
    } catch (e) { bt.disabled = false; toast("切換失敗：" + (e.message || e)); render(); }
  }
  document.addEventListener("scroll", () => tip.classList.remove("on"), { passive: true });

  /* ===== 示範資料（?demo） ===== */
  function demoSubs() {
    const ts = [["高中學測 英文・自訂練習", 20], ["會考・115 年・閱讀", 43], ["TOEIC 多益・正式模擬卷 1・Listening", 100], ["單字練習・七上 全冊", 11], ["全民英檢 初級・正式模擬卷 2・初試：聽力＋閱讀", 60]], out = []; let t = Date.now() - 6e5;
    for (let i = 0; i < 60; i++) { const d = new Date(t); out.push({ t, d: d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"), x: ts[i % 5][0], n: ts[i % 5][1] }); t -= (i % 7 + 1) * 5e6 + (i === 8 ? 1.7e8 : 0); }
    return out;
  }
  function demoBugs() {
    const t = Date.now(), H = 36e5, mk = (id, status, category, summary, text, h, x) => Object.assign({ id, status, category, summary, text, name: "Student " + id.toUpperCase(), createdAt: t - h * H, qref: "", page: "作答中", images: "", reply: "", fixedAt: 0, dupOf: "", severity: "medium", valid: true, diag: "Safari・375×812", msgSeen: t - h * H, msgs: [{ t: t - h * H, by: "sys", x: category === "idea" ? "我們已收到你的建議，謝謝你的想法。" : "我們已收到你的問題回報，謝謝你告訴我們。" }] }, x);
    return [mk("a", "待確認", "content", "選項 B 和 C 都說得通", "這題 B 和 C 好像都可以", 2, { qref: "gsat:s114-12", severity: "high", fix: "把選項 C 改成過去式", reply: "謝謝你的回報，老師會確認這一題。" }),
      mk("b", "待確認", "code", "手機上按鈕被選單擋住", "下一題按不到", 9, { steps: "用手機開題組，捲到最下面" }), mk("c", "修復中", "code", "聽力播放後沒有聲音", "播放鍵按了沒反應", 20), mk("d", "功能建議", "idea", "希望單字本可以分類", "單字本可以自己分資料夾嗎", 30),
      mk("e", "已上線", "content", "解析的選項字母寫錯", "解析寫 A 但答案是 C", 50, { fixedAt: t - 24 * H, change: "解析字母改成 (C)" }), mk("f", "已上線", "content", "解析的選項字母寫錯", "解析怪怪的", 49, { fixedAt: t - 24 * H, dupOf: "e" }), mk("g", "不是問題", "misuse", "沒按送出就離開", "我的作文不見了", 80), mk("h", "不要改", "code", "開場動畫太長", "動畫可以關掉嗎", 90)];
  }
  function demoData() {
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const t = new Date(Date.now() - i * 86400000), d = t.getFullYear() + String(t.getMonth() + 1).padStart(2, "0") + String(t.getDate()).padStart(2, "0");
      const boost = i <= 0 ? 3.2 : 1, sub = Math.round((8 + rnd() * 18) * boost * (i < 10 ? 1.4 : 1));
      days.push({ d, sub, ppl: Math.round(sub * (.45 + rnd() * .2)), newUsers: Math.round(rnd() * 4 * boost), ai: { essay: Math.round(rnd() * 6 * boost), sent: Math.round(rnd() * 30 * boost), speak: Math.round(rnd() * 40 * boost) }, aiFail: i % 6 ? {} : { essay: 1, speak: 3 }, aiRej: i % 4 ? {} : { sent: { quota: 2 }, speak: { busy: 1, code: 1 } } });
    }
    const aiDays = days.map(d => ({ d: d.d, n: d.ai, fail: d.aiFail, rej: d.aiRej, fb: { speak: 1 }, cost: { essay: d.ai.essay * 1.6, sent: d.ai.sent * .5, speak: d.ai.speak * .3 } }));
    const now = Date.now(), H = 3600000, reset = (Math.floor(now / (12 * H)) + 1) * 12 * H;
    return Promise.resolve({ ok: true, at: now, deploy: 49, trigger: true, notes: [],
      users: { total: 212, newToday: 14, roster: 19, public: 193, signups: (() => { const nm = ["Kevin", "Mia_07", "小安", "Leo.English", "Ivy", "Chen88", "Sunny", "Ray", "Zoe", "Max_12", "Nina", "阿哲", "Ken", "Lily"], out = []; let t = Date.now() - 20 * 60e3; for (let i = 0; i < 70; i++) { t -= Math.round(rnd() * 30 * 36e5); const d = new Date(t); out.push({ n: nm[i % nm.length] + (i > 13 ? i : ""), d: d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"), t, r: i % 9 === 0 }); } return out; })() }, today: { sub: days[29].sub, ppl: days[29].ppl }, days, aiDays,
      banks: { today: { "英檢初級": 31, "會考": 18, "多益": 12, "國中翰林": 9, "托福": 6, "學測": 4, "統測": 2 }, week: { "英檢初級": 120, "會考": 96, "國中翰林": 71, "多益": 54, "學測": 33, "托福": 28, "英檢中級": 19, "統測": 11, "學生專區": 8 }, month: { "英檢初級": 402, "國中翰林": 330, "會考": 280, "多益": 150, "學測": 102, "托福": 97, "英檢中級": 66, "學生專區": 41, "統測": 25 } },
      ai: { essay: { today: { n: days[29].ai.essay, fail: 1, fb: 2, cost: 23.1 }, week: { n: 70, fail: 3, fb: 6 }, monthCost: 182.4, quota: { used: 41, max: 300, hours: 12, resetAt: reset } },
        sent: { today: { n: days[29].ai.sent, fail: 0, fb: 1, cost: 3.9 }, week: { n: 400, fail: 2, fb: 4 }, monthCost: 22.6, quota: { used: 3320, max: 4000, hours: 12, resetAt: reset } },
        speak: { today: { n: days[29].ai.speak, fail: 3, fb: 5, cost: 41.7 }, week: { n: 610, fail: 9, fb: 12 }, monthCost: 251.3, quota: { used: 612, max: 3000, hours: 12, resetAt: reset } } },
      online: { total: 7, roster: [{ name: "Student A", t: now - 60000 }, { name: "Student B", t: now - 150000 }], public: 5 },
      active: { days: days.map(d => ({ d: d.d, act: d.ppl + Math.round(rnd() * 4), ppl: d.ppl })), dau: days[29].ppl + 3, wau: 141, mau: 236 },
      retention: { tot: { d2: [38, 92], d7: [17, 61], w: [33, 61] }, cohorts: days.slice(-21).reverse().map((d, i) => { const n = d.newUsers + 1; return { d: d.d, n, d2: i ? Math.round(n * .4) : null, d7: i > 5 ? Math.round(n * .25) : null, w: i > 5 ? Math.round(n * .5) : null, w0: Math.round(n * .3) }; }) },
      aiPaused: /[?&]paused\b/.test(location.search), bugs: { pending: 2, working: 1, fixedWeek: 5, received: 0, ideas: 3 },
      ailog: [{ t: now - 3 * H, kind: "gemini", name: "", err: "gemini-3.1-pro-preview: 429 RESOURCE_EXHAUSTED, gemini-2.5-pro: 200" }, { t: now - 20 * H, kind: "speak", name: "demo", err: "quota lock timeout (allowed)" }] });
  }

  load();
})();
