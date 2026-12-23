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
  function logout() { TC_AUTH.clear(); DATA = null; loginView("已登出"); }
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
  let DATA = null, EXTRA = {}, RANGE = "week", ARANGE = 30, REG_OPEN = false, REG_DAYS = 7, AIF_OPEN = false, AIF_DAYS = 1;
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
        if (e === "wrong teacher code" || e === "locked") { if (e === "wrong teacher code") TC_AUTH.clear(); loginView(e === "locked" ? "輸錯太多次，請 15 分鐘後再試" : "代碼不對"); return; }
        throw new Error(e || "讀取失敗");
      }
      DATA = stats; EXTRA = { ping: p, ver: v, pages: g }; $("#logout").hidden = DEMO;
      render();
    } catch (e) {
      if (!DATA) main.innerHTML = `<div class="st-note">讀不到資料：${esc(e.message || e)}。請稍後按「更新」再試。</div>`;
      else toast("更新失敗：" + (e.message || e));
    } finally { btn.classList.remove("spin"); }
  }
  $("#refresh").onclick = () => load(true);
  $("#logout").onclick = logout;
  /* 開著超過 12 小時：切回分頁或每 5 分鐘檢查，過期就回到登入畫面 */
  const expireCheck = () => { if (!DEMO && DATA && !code()) { DATA = null; loginView("登入已超過 12 小時，請重新輸入老師代碼"); } };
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
    const failToday = AI.reduce((s, [k]) => s + (((ai[k] || {}).today || {}).fail || 0), 0);
    const costToday = AI.reduce((s, [k]) => s + (((ai[k] || {}).today || {}).cost || 0), 0), costMonth = AI.reduce((s, [k]) => s + ((ai[k] || {}).monthCost || 0), 0);
    const b = D.bugs || {};
    $("#updated").textContent = (DEMO ? "示範資料・" : "") + "資料時間 " + hm(D.at) + "（後端每 60 秒更新）";

    /* 狀態列 */
    const pg = X.pages, p = X.ping || {};
    const pingPill = !p.ok ? `<span class="pill bad">連不上</span>` : `<span class="pill ${p.ms < 1500 ? "ok" : p.ms < 4000 ? "warn" : "bad"}">${p.ms < 1500 ? "正常" : "偏慢"}</span>`;
    const pgPill = !pg ? `<span class="pill idle">查不到</span>` : pg.status !== "completed" ? `<span class="pill warn">部署中</span>` : pg.concl === "success" ? `<span class="pill ok">成功</span>` : `<span class="pill bad">失敗</span>`;
    const health = `<section class="st-card"><div class="health">
      <div class="hcell"><div class="lab">後端連線</div><div class="v">${pingPill}${p.ok ? fmt(p.ms) + " ms" : ""}</div><small>從這台裝置 ping Apps Script</small></div>
      <div class="hcell"><div class="lab">AI 批改</div><div class="v">${D.aiPaused ? `<span class="pill bad">暫停中</span>` : `<span class="pill ok">運作中</span>`}</div><small>${D.aiPaused ? "學生送 AI 批改會被擋下" : "老師代碼不受暫停影響"}</small></div>
      <div class="hcell"><div class="lab">網站版本</div><div class="v">?v=${esc(X.ver)}</div><small>正式網站 index.html</small></div>
      <div class="hcell"><div class="lab">後端部署</div><div class="v">@${esc(D.deploy)}</div><small>${D.trigger ? "每天 00:05 寫入 daily" : "每日排程還沒建立"}</small></div>
      <div class="hcell"><div class="lab">GitHub Pages 部署</div><div class="v">${pgPill}${pg ? `<a href="${esc(pg.url)}" target="_blank" rel="noopener">${esc(pg.sha)}</a>` : ""}</div><small>${pg ? esc(ago(pg.at)) + "・" + esc(pg.msg.slice(0, 28)) : "GitHub API 沒有回應"}</small></div>
    </div></section>`;

    /* 數字卡 */
    const u = D.users || {}, newSeries = days.map(d => d.newUsers || 0), subSeries = days.map(d => d.sub || 0), aiSeries = days.map(d => (d.ai.essay || 0) + (d.ai.sent || 0) + (d.ai.speak || 0));
    const sum7 = a => a.slice(-7).reduce((s, x) => s + x, 0);
    const SU = u.signups || [], REG_MAX = Math.max(1, Math.min(365, SU.length ? Math.ceil((Date.now() - SU[SU.length - 1].t) / 864e5) + 1 : 30));
    const kpis = `<div class="st-row st-r4">
      <button type="button" id="regbtn" class="st-card kpi kbtn${REG_OPEN ? " on" : ""}" aria-expanded="${REG_OPEN}" aria-controls="reg"><div class="lab">註冊使用者<span class="more">${REG_OPEN ? "收起名單" : "看名單"}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><div class="val">${fmt(u.total)}</div><div class="meta"><span>今天新增 <b>+${fmt(u.newToday)}</b></span><span>7 天 <b>+${fmt(sum7(newSeries))}</b></span></div><div class="spark">${spark(newSeries)}</div></button>
      <section class="st-card kpi"><div class="lab">今天交卷</div><div class="val">${fmt(D.today.sub)}<small>份</small></div><div class="meta"><span><b>${fmt(D.today.ppl)}</b> 人交卷</span><span>7 天 <b>${fmt(sum7(subSeries))}</b> 份</span></div><div class="spark">${spark(subSeries)}</div></section>
      <button type="button" id="aifbtn" class="st-card kpi kbtn${AIF_OPEN ? " on" : ""}" aria-expanded="${AIF_OPEN}" aria-controls="aif"><div class="lab">今天 AI 批改<span class="more">${AIF_OPEN ? "收起" : "看失敗"}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><div class="val">${fmt(aiToday)}<small>次</small></div><div class="meta"><span class="${failToday ? "aif-bad" : ""}">失敗 <b>${fmt(failToday)}</b></span><span>今天 <b>${nt(costToday)}</b></span><span>本月 <b>${nt(costMonth)}</b></span></div><div class="spark">${spark(aiSeries)}</div></button>
      <section class="st-card kpi"><div class="lab">回報問題</div><div class="val">${fmt(b.pending)}<small>待確認</small></div><div class="meta"><span>處理中 <b>${fmt(b.working)}</b></span><span>本週修好 <b>${fmt(b.fixedWeek)}</b></span></div></section>
    </div>
    <section class="st-card reg" id="reg"${REG_OPEN ? "" : " hidden"}><h2>新註冊名單</h2><p class="sub">拉動選最近幾天，最多一年；有外框的是學生名單上的人</p>
      <div class="rg-ctl"><input type="range" id="rgr" min="1" max="${REG_MAX}" step="1" value="${Math.min(REG_DAYS, REG_MAX)}" aria-label="最近幾天"><output id="rgo"></output></div>
      <div class="seg" id="rgseg">${[[1, "今天"], [7, "7 天"], [30, "30 天"], [90, "90 天"], [REG_MAX, "全部"]].filter((x, i, a) => x[0] <= REG_MAX && a.findIndex(y => y[0] === x[0]) === i).map(([k, t]) => `<button type="button" data-g="${k}">${t}</button>`).join("")}</div>
      <div id="rgbody"></div></section>
    <section class="st-card reg" id="aif"${AIF_OPEN ? "" : " hidden"}><h2>AI 批改失敗</h2><p class="sub">失敗＝已送到 AI 但沒有批改結果；被擋下＝還沒送到 AI（從 12/23 開始記），不算失敗</p>
      <div class="seg" id="aifseg">${[[1, "今天"], [7, "7 天"], [30, "30 天"]].map(([k, t]) => `<button type="button" data-f="${k}">${t}</button>`).join("")}</div>
      <div id="aifbody"></div></section>`;

    /* AI 暫停 */
    const pause = `<section class="st-card pause${D.aiPaused ? " on" : ""}"><div class="txt"><b>${D.aiPaused ? "⏸ 學生的 AI 批改已暫停" : "AI 批改開放中"}</b><p>和 LINE 回「暫停AI」「恢復AI」是同一個開關；暫停時學生會看到維護提示，老師代碼照常可用。</p></div>
      <button class="st-btn ${D.aiPaused ? "go" : "danger"}" id="pausebtn" type="button">${D.aiPaused ? "恢復 AI 批改" : "暫停 AI 批改"}</button></section>`;

    /* AI 額度與費用 */
    const meters = AI.map(([k, nm, c]) => {
      const q = (ai[k] || {}).quota || { used: 0, max: 1 }, f = pct(q.used, q.max), cls = f >= 100 ? "bad" : f >= 80 ? "warn" : "";
      return `<div class="meter ${cls}"><div class="nm"><i class="sw" style="background:var(${c})"></i>${nm}</div><div class="bar" role="meter" aria-valuenow="${f}" aria-valuemin="0" aria-valuemax="100" aria-label="${nm} 12 小時額度"><i style="width:${Math.min(100, f)}%"></i></div>
        <div class="fig"><b>${f}%</b> ${cls ? (cls === "bad" ? "・已用完" : "・快滿了") : ""}<small>${fmt(q.used)} / ${fmt(q.max)}・${hm(q.resetAt)} 歸零</small></div></div>`;
    }).join("");
    const rows = AI.map(([k, nm, c]) => {
      const a = ai[k] || {}, t = a.today || {}, w = a.week || {};
      return `<tr><td><span style="display:inline-flex;align-items:center;gap:7px"><i class="sw" style="background:var(${c})"></i>${nm}</span></td><td>${fmt(t.n)}</td>
        <td>${t.n ? pct(t.fail, t.n) + "%" : "—"} <span class="muted">${w.n ? "／" + pct(w.fail, w.n) + "%" : ""}</span></td><td class="c-fb">${fmt(t.fb)}</td><td>${nt(t.cost)}</td><td>${nt(a.monthCost)}</td></tr>`;
    }).join("");
    const aiCard = `<div class="st-row st-r2">
      <section class="st-card"><h2>AI 批改</h2><p class="sub">今天的次數與估算費用；失敗率括號內是 7 天</p>
        <div class="tscroll"><table class="tbl"><thead><tr><th>種類</th><th>今天</th><th>失敗率</th><th class="c-fb">換備用模型</th><th>今天費用</th><th>本月費用</th></tr></thead><tbody>${rows}</tbody>
        <tfoot><tr><td>合計</td><td>${fmt(aiToday)}</td><td></td><td class="c-fb">${fmt(AI.reduce((s, [k]) => s + (((ai[k] || {}).today || {}).fb || 0), 0))}</td><td>${nt(costToday)}</td><td>${nt(costMonth)}</td></tr></tfoot></table></div></section>
      <section class="st-card"><h2>全站 12 小時額度</h2><p class="sub">用到 80% 和用完時 LINE 會通知</p><div class="meters">${meters}</div></section>
    </div>`;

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
        <div class="bugs"><div class="bug ${b.pending ? "hot" : ""}"><div class="lab">${b.pending ? "⚠️" : "✓"} 待確認</div><div class="v">${fmt(b.pending)}</div></div>
        <div class="bug"><div class="lab">🔧 處理中</div><div class="v">${fmt(b.working)}</div></div><div class="bug"><div class="lab">✓ 本週修好</div><div class="v">${fmt(b.fixedWeek)}</div></div></div>
        <div class="kv" style="margin-top:12px"><span>還沒分流</span><b>${fmt(b.received)}</b><span>功能建議</span><b>${fmt(b.ideas)}</b></div></section>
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
    const log = `<details class="st-card"><summary>最近的 AI 錯誤 <small>${(D.ailog || []).length ? "試算表 ailog 最後 " + D.ailog.length + " 筆" : "沒有紀錄"}</small></summary><div class="in"><div class="log">${(D.ailog || []).map(l => `<div><time>${new Date(l.t).toLocaleString("zh-TW", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}</time><span>${esc(l.kind)}${l.name ? "・" + esc(l.name) : ""}</span><code>${esc(l.err)}</code></div>`).join("") || `<p class="empty">沒有錯誤紀錄</p>`}</div></div></details>`;
    const about = `<details class="st-card"><summary>資料說明</summary><div class="in" style="font-size:13.5px;color:var(--ink-2);line-height:1.7">
      <p style="margin-top:0">・交卷、AI 次數在寫入時就累加（Script Properties），每天 00:05 寫進試算表 <b>daily</b> 工作表；AI 次數、失敗、費用從後端 @50 部署那天開始記，之前的日子是 0。</p>
      <p>・費用是估算：每次呼叫乘上 <b>apps-script/Stats.gs 的 STATS_COST</b> 單價表（新台幣），實際以 Google Cloud 帳單為準。</p>
      <p>・「換備用模型」＝主力模型失敗或限流，改用備用模型才成功的次數；失敗率只算真的批改失敗（額度用完、代碼錯不算）。</p>
      <p style="margin-bottom:0">・版本與 Pages 部署直接查正式網站和 GitHub；後端連線是這台裝置量的往返時間（Apps Script 冷啟動常在 1～3 秒）。</p></div></details>`;

    main.innerHTML = (DEMO ? `<div class="st-demo">示範資料：只用來看版面，不是真的數字。</div>` : "") + (D.notes || []).map(n => `<div class="st-note">${esc(n)}</div>`).join("") +
      health + kpis + pause + aiCard + trend + phase2 + people + aiDaily + log + about;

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
    $("#pausebtn").onclick = togglePause;
    $("#regbtn").onclick = () => { REG_OPEN = !REG_OPEN; const b = $("#regbtn"); b.classList.toggle("on", REG_OPEN); b.setAttribute("aria-expanded", REG_OPEN); b.querySelector(".more").firstChild.textContent = REG_OPEN ? "收起名單" : "看名單"; $("#reg").hidden = !REG_OPEN; if (REG_OPEN) { drawReg(); $("#reg").scrollIntoView({ behavior: "smooth", block: "nearest" }); } };
    $("#rgr").oninput = e => { REG_DAYS = Number(e.target.value); drawReg(); };
    document.querySelectorAll("#rgseg button").forEach(bt => bt.onclick = () => { REG_DAYS = Number(bt.dataset.g); $("#rgr").value = REG_DAYS; drawReg(); });
    if (REG_OPEN) drawReg();
    $("#aifbtn").onclick = () => { AIF_OPEN = !AIF_OPEN; const b = $("#aifbtn"); b.classList.toggle("on", AIF_OPEN); b.setAttribute("aria-expanded", AIF_OPEN); b.querySelector(".more").firstChild.textContent = AIF_OPEN ? "收起" : "看失敗"; $("#aif").hidden = !AIF_OPEN; if (AIF_OPEN) { drawAif(); $("#aif").scrollIntoView({ behavior: "smooth", block: "nearest" }); } };
    document.querySelectorAll("#aifseg button").forEach(bt => bt.onclick = () => { AIF_DAYS = Number(bt.dataset.f); drawAif(); });
    if (AIF_OPEN) drawAif();
    document.querySelectorAll("#aseg button").forEach(bt => bt.onclick = () => { ARANGE = Number(bt.dataset.a); document.querySelectorAll("#aseg button").forEach(x => x.classList.toggle("on", x === bt)); drawCharts(); });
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
  function dayAgo(i) { const d = new Date(Date.now() - i * 864e5); return d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"); }
  /* AI 失敗與被擋下：最近 AIF_DAYS 天 */
  const REJ = { quota: "個人額度用完", busy: "系統忙線或全站額度滿", paused: "AI 暫停中", code: "名字或代碼不對", input: "內容空白或格式不對" };
  function drawAif() {
    const ds = (DATA.days || []).slice(-AIF_DAYS), sum = f => ds.reduce((s, d) => s + (Number(f(d)) || 0), 0), rej = {};
    document.querySelectorAll("#aifseg button").forEach(b => b.classList.toggle("on", Number(b.dataset.f) === AIF_DAYS));
    const row = AI.map(([k, nm, c]) => {
      const n = sum(d => d.ai[k]), f = sum(d => (d.aiFail || {})[k]); let r = 0;
      ds.forEach(d => { const j = (d.aiRej || {})[k] || {}; Object.keys(j).forEach(w => { const v = Number(j[w]) || 0; r += v; rej[w] = (rej[w] || 0) + v; }); });
      return { nm, c, n, f, r };
    });
    const T = row.reduce((a, x) => ({ n: a.n + x.n, f: a.f + x.f, r: a.r + x.r }), { n: 0, f: 0, r: 0 });
    const tr = x => `<td>${fmt(x.n)}</td><td>${fmt(x.n - x.f)}</td><td class="${x.f ? "aif-bad" : ""}"><b>${fmt(x.f)}</b></td><td>${x.n ? pct(x.f, x.n) + "%" : "—"}</td><td>${fmt(x.r)}</td>`;
    const why = Object.keys(rej).sort((a, b) => rej[b] - rej[a]), bad = ds.map(d => ({ d: d.d, f: AI.reduce((s, [k]) => s + (Number((d.aiFail || {})[k]) || 0), 0) })).filter(x => x.f).reverse();
    const logs = (DATA.ailog || []).filter(l => l.t >= Date.now() - AIF_DAYS * 864e5);
    $("#aifbody").innerHTML = `<p class="aif-sum">${T.n ? (T.f ? `送到 AI ${fmt(T.n)} 次，失敗 ${fmt(T.f)} 次` : `送到 AI ${fmt(T.n)} 次，全部成功`) : "這段時間沒有人送出 AI 批改"}${T.r ? `；另有 ${fmt(T.r)} 次被擋下` : ""}</p>
      <div class="tscroll"><table class="tbl"><thead><tr><th>種類</th><th>送到 AI</th><th>成功</th><th>失敗</th><th>失敗率</th><th>被擋下</th></tr></thead>
      <tbody>${row.map(x => `<tr><td><span style="display:inline-flex;align-items:center;gap:7px"><i class="sw" style="background:var(${x.c})"></i>${x.nm}</span></td>${tr(x)}</tr>`).join("")}</tbody><tfoot><tr><td>合計</td>${tr(T)}</tr></tfoot></table></div>
      ${why.length ? `<h3>被擋下的原因</h3><div class="kv">${why.map(w => `<span>${esc(REJ[w] || w)}</span><b>${fmt(rej[w])}</b>`).join("")}</div>` : ""}
      ${AIF_DAYS > 1 && bad.length ? `<h3>哪幾天有失敗</h3><div class="kv">${bad.map(x => `<span>${md(x.d)}</span><b>${fmt(x.f)}</b>`).join("")}</div>` : ""}
      ${logs.length ? `<h3>最近的錯誤訊息</h3><div class="log">${logs.map(l => `<div><time>${new Date(l.t).toLocaleString("zh-TW", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}</time><span>${esc(l.kind)}${l.name ? "・" + esc(l.name) : ""}</span><code>${esc(l.err)}</code></div>`).join("")}</div>` : ""}`;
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
  function demoData() {
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const t = new Date(Date.now() - i * 86400000), d = t.getFullYear() + String(t.getMonth() + 1).padStart(2, "0") + String(t.getDate()).padStart(2, "0");
      const boost = i <= 0 ? 3.2 : 1, sub = Math.round((8 + rnd() * 18) * boost * (i < 10 ? 1.4 : 1));
      days.push({ d, sub, ppl: Math.round(sub * (.45 + rnd() * .2)), newUsers: Math.round(rnd() * 4 * boost), ai: { essay: Math.round(rnd() * 6 * boost), sent: Math.round(rnd() * 30 * boost), speak: Math.round(rnd() * 40 * boost) }, aiFail: i % 6 ? {} : { essay: 1, speak: 3 }, aiRej: i % 4 ? {} : { sent: { quota: 2 }, speak: { busy: 1, code: 1 } } });
    }
    const now = Date.now(), H = 3600000, reset = (Math.floor(now / (12 * H)) + 1) * 12 * H;
    return Promise.resolve({ ok: true, at: now, deploy: 49, trigger: true, notes: [],
      users: { total: 212, newToday: 14, roster: 19, public: 193, signups: (() => { const nm = ["Kevin", "Mia_07", "小安", "Leo.English", "Ivy", "Chen88", "Sunny", "Ray", "Zoe", "Max_12", "Nina", "阿哲", "Ken", "Lily"], out = []; let t = Date.now() - 20 * 60e3; for (let i = 0; i < 70; i++) { t -= Math.round(rnd() * 30 * 36e5); const d = new Date(t); out.push({ n: nm[i % nm.length] + (i > 13 ? i : ""), d: d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"), t, r: i % 9 === 0 }); } return out; })() }, today: { sub: days[29].sub, ppl: days[29].ppl }, days,
      banks: { today: { "英檢初級": 31, "會考": 18, "多益": 12, "國中翰林": 9, "托福": 6, "學測": 4, "統測": 2 }, week: { "英檢初級": 120, "會考": 96, "國中翰林": 71, "多益": 54, "學測": 33, "托福": 28, "英檢中級": 19, "統測": 11, "學生專區": 8 }, month: { "英檢初級": 402, "國中翰林": 330, "會考": 280, "多益": 150, "學測": 102, "托福": 97, "英檢中級": 66, "學生專區": 41, "統測": 25 } },
      ai: { essay: { today: { n: days[29].ai.essay, fail: 1, fb: 2, cost: 23.1 }, week: { n: 70, fail: 3, fb: 6 }, monthCost: 182.4, quota: { used: 41, max: 300, hours: 12, resetAt: reset } },
        sent: { today: { n: days[29].ai.sent, fail: 0, fb: 1, cost: 3.9 }, week: { n: 400, fail: 2, fb: 4 }, monthCost: 22.6, quota: { used: 3320, max: 4000, hours: 12, resetAt: reset } },
        speak: { today: { n: days[29].ai.speak, fail: 3, fb: 5, cost: 41.7 }, week: { n: 610, fail: 9, fb: 12 }, monthCost: 251.3, quota: { used: 612, max: 3000, hours: 12, resetAt: reset } } },
      online: { total: 7, roster: [{ name: "Student A", t: now - 60000 }, { name: "Student B", t: now - 150000 }], public: 5 },
      active: { days: days.map(d => ({ d: d.d, act: d.ppl + Math.round(rnd() * 4), ppl: d.ppl })), dau: days[29].ppl + 3, wau: 141, mau: 236 },
      retention: { tot: { d2: [38, 92], d7: [17, 61], w: [33, 61] }, cohorts: days.slice(-21).reverse().map((d, i) => { const n = d.newUsers + 1; return { d: d.d, n, d2: i ? Math.round(n * .4) : null, d7: i > 5 ? Math.round(n * .25) : null, w: i > 5 ? Math.round(n * .5) : null, w0: Math.round(n * .3) }; }) },
      aiPaused: false, bugs: { pending: 2, working: 1, fixedWeek: 5, received: 0, ideas: 3 },
      ailog: [{ t: now - 3 * H, kind: "gemini", name: "", err: "gemini-3.1-pro-preview: 429 RESOURCE_EXHAUSTED, gemini-2.5-pro: 200" }, { t: now - 20 * H, kind: "speak", name: "demo", err: "quota lock timeout (allowed)" }] });
  }

  load();
})();
