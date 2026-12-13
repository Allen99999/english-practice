/* 正向心理學專屬測驗（2026-12-14，Allen 的正向心理學期末報告課堂演示）
   - 首頁「考試範圍」最上面一列（ppRowHTML），點了開全螢幕覆蓋層，不進作答紀錄、不上傳（之後可能改成上傳，見 ppSave）
   - 演示點：難度調整 bar（心流）、Combo＋經驗值（拓展建構）、結果頁的難度軌跡（自我效能）
   - 規則：從 Lv3 開始，連對 2 題升一級、錯 1 題降一級，共 10 題
   - 題目全部原創；選項的第一個是正解，出題時打亂 */
const PP_N = 10, PP_START = 3;
const PP_LV = [null,
  { name: "Lv1", lab: "國中基礎", short: "基礎" },
  { name: "Lv2", lab: "國中會考", short: "會考" },
  { name: "Lv3", lab: "英檢初級", short: "初級" },
  { name: "Lv4", lab: "學測・英檢中級", short: "中級" },
  { name: "Lv5", lab: "托福", short: "托福" }];
const PP_BANK = {
  1: [
    ["I ___ a student at this school.", ["am", "is", "are", "be"], "主詞 I 搭配 be 動詞 am。"],
    ["There ___ two cats under the table.", ["are", "is", "be", "am"], "two cats 是複數，用 There are。"],
    ["My mother is a ___. She helps sick people in the hospital.", ["nurse", "farmer", "driver", "singer"], "在醫院照顧病人的是護理師 nurse。"],
    ["A: ___ do you go to school?\nB: By bus.", ["How", "What", "Where", "Who"], "回答「搭公車」是方式，問句用 How。"],
    ["It's cold in here. Please close the ___.", ["window", "pencil", "lunch", "music"], "覺得冷，要關的是窗戶 window。"],
    ["Tom ___ TV every evening.", ["watches", "watch", "watching", "to watch"], "主詞 Tom 是第三人稱單數，現在式動詞加 -es。"],
    ["Monday, Tuesday, ___, Thursday.", ["Wednesday", "Sunday", "Friday", "Saturday"], "星期二和星期四之間是星期三 Wednesday。"],
    ["A: Thank you for your help!\nB: ___", ["You're welcome.", "Yes, I do.", "Me too.", "Good idea."], "回應道謝用 You're welcome.（不客氣）。"]
  ],
  2: [
    ["I have never ___ to Japan, but I hope to go next year.", ["been", "gone", "went", "go"], "have been to＝去過某地；have gone to 是「去了還沒回來」。"],
    ["The movie was so ___ that I fell asleep.", ["boring", "bored", "exciting", "excited"], "電影「令人無聊」用 -ing 形容詞 boring；看到睡著，不會是 exciting。"],
    ["If it ___ tomorrow, we will stay home.", ["rains", "will rain", "rained", "raining"], "if 條件句表未來時，if 子句用現在式。"],
    ["Jenny is good at ___ the piano.", ["playing", "play", "played", "plays"], "介系詞 at 後面接動名詞 V-ing。"],
    ["My brother is two years older ___ me.", ["than", "as", "to", "of"], "比較級 older 後面接 than。"],
    ["Sorry, I can't hear you. Could you speak a little ___?", ["louder", "lower", "later", "less"], "聽不到，所以請對方說大聲一點 louder。"],
    ["Amy forgot her umbrella, ___ she got wet on the way home.", ["so", "but", "because", "or"], "忘了帶傘（原因）→ 淋濕（結果），用 so。"],
    ["Sign: \"Wet Floor — Please Walk Carefully.\"\nWhere would you most likely see this sign?", ["In a hallway that was just mopped", "On a bus ticket", "On a restaurant menu", "On a library book"], "Wet Floor 是地板剛拖過、還是濕的提醒，最常出現在走廊。"]
  ],
  3: [
    ["The museum, ___ was built in 1920, is now closed for repairs.", ["which", "who", "what", "where"], "先行詞 museum 是物，非限定關係子句用 which。"],
    ["I'm looking forward to ___ you next week.", ["seeing", "see", "saw", "be seen"], "look forward to 的 to 是介系詞，後面接 V-ing。"],
    ["She ___ in Taipei since 2019.", ["has lived", "lives", "lived", "is living"], "since＋過去時間點，表示一直持續到現在，用現在完成式。"],
    ["Please ___ your phone before the test begins.", ["turn off", "turn up", "take after", "look into"], "考試前把手機關機 turn off。"],
    ["The teacher made us ___ the essay again.", ["write", "to write", "writing", "written"], "使役動詞 make＋受詞＋原形動詞。"],
    ["Kevin is never late. He is a very ___ person.", ["punctual", "generous", "curious", "nervous"], "從不遲到＝守時 punctual。"],
    ["The box was ___ heavy for me to carry by myself.", ["too", "so", "very", "enough"], "too … to V＝太……而不能……。"],
    ["Notice: \"Our store will close at 6 p.m. this Friday for a staff party. Regular hours return on Saturday.\"\nWhich is true?", ["The store will close early on Friday.", "The store will be closed all weekend.", "The party is for customers.", "The store will open late on Saturday."], "星期五為了員工聚會提早 6 點打烊，星期六恢復正常營業。"]
  ],
  4: [
    ["Not only ___ the exam, but she also got the highest score in her class.", ["did she pass", "she passed", "she did pass", "passed she"], "Not only 放句首要倒裝：助動詞 did＋主詞＋原形動詞。"],
    ["Had I known about the traffic jam, I ___ home earlier.", ["would have left", "will leave", "had left", "would leave"], "與過去事實相反的假設（Had I known = If I had known），主要子句用 would have p.p.。"],
    ["The new policy aims to ___ plastic waste by 30 percent.", ["reduce", "reveal", "retain", "resemble"], "政策要「減少」塑膠垃圾 reduce；其他是揭露、保留、相像。"],
    ["Despite ___ very tired, he finished the report on time.", ["being", "he was", "to be", "was"], "Despite 是介系詞，後面接名詞或 V-ing，不能接子句。"],
    ["It is essential that every student ___ the safety rules in the lab.", ["follow", "follows", "followed", "will follow"], "It is essential that… 子句用原形動詞（省略 should）。"],
    ["The scientist's findings were later ___ by several independent studies.", ["confirmed", "confined", "conformed", "conferred"], "研究結果被其他研究「證實」confirmed；其他三個字形相近但意思不同。"],
    ["The speaker was so ___ that the audience hung on her every word.", ["captivating", "tedious", "reluctant", "fragile"], "觀眾聽得入迷（hang on every word），講者很迷人 captivating。"],
    ["\"Although the café's coffee is pricey, its quiet atmosphere attracts students who need a place to concentrate.\"\nWhy do students go to the café?", ["To focus on their studies", "To buy cheap coffee", "To meet new friends", "To listen to live music"], "need a place to concentrate＝需要能專心的地方；咖啡其實很貴 pricey。"]
  ],
  5: [
    ["The theory was initially dismissed, but subsequent evidence ___ its validity.", ["corroborated", "undermined", "obscured", "dispersed"], "but 表轉折：一開始被否定，後來的證據「證實」了它 corroborated。"],
    ["Coral reefs are highly ___ to rising water temperatures; a rise of just 1°C can trigger bleaching.", ["vulnerable", "immune", "indifferent", "adjacent"], "升溫 1°C 就會白化，表示珊瑚礁「很脆弱」vulnerable to。"],
    ["\"Smartphones have become ubiquitous in modern life.\"\nThe word \"ubiquitous\" is closest in meaning to:", ["found everywhere", "very expensive", "unnecessary", "dangerous"], "ubiquitous＝無所不在。"],
    ["___ the region's limited rainfall, early farmers developed sophisticated irrigation systems.", ["Given", "Unless", "Whereas", "Although"], "Given＋名詞＝考慮到／由於；Unless、Whereas、Although 後面要接子句。"],
    ["Rarely ___ such a rapid shift in public opinion.", ["have historians observed", "historians have observed", "historians observed", "did observe historians"], "否定副詞 Rarely 放句首要倒裝：助動詞＋主詞＋動詞。"],
    ["The argument seemed convincing at first, but it collapsed under closer scrutiny. It was ___.", ["specious", "rigorous", "candid", "prolific"], "表面看似有理、其實經不起檢驗＝specious（似是而非的）。"],
    ["\"Early printing presses made books much cheaper, yet literacy rates rose only gradually, since few people had access to schooling.\"\nWhat does the author imply?", ["Cheaper books alone were not enough to spread reading.", "Printing presses caused literacy to fall.", "Schools tried to stop the printing of books.", "Books soon became expensive again."], "書變便宜，識字率卻只慢慢上升，原因是很少人能上學 → 光是書便宜還不夠。"],
    ["A: Did you finish the lab report already?\nB: ___", ["I'm still waiting on the data from my partner.", "Yes, the lab is on the second floor.", "I reported the problem to the lab.", "No, that's not my report card."], "間接回答：還在等夥伴的數據＝還沒寫完。其他選項只是重複 lab、report 等字的陷阱。"]
  ]
};
const PP_THEORY = {
  flow: { name: "心流理論", who: "Csikszentmihalyi, 1990", what: "挑戰和能力相當時最投入：太難會焦慮、太簡單會無聊。系統依你的表現即時調整難度，讓你一直待在「有點難但做得到」的區間。" },
  broaden: { name: "拓展建構理論", who: "Fredrickson, 2001", what: "正向情緒會擴展注意力與行動意願。連續答對的 Combo 與經驗值動畫，讓「做對」的感覺被看見。" },
  efficacy: { name: "自我效能", who: "Bandura, 1977", what: "親身的成功經驗（精熟經驗）是建立信心最有力的來源。難度軌跡讓你看到自己爬到多高、在哪一級答對。" }
};
let PP = null;

function ppEsc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function ppShuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function ppTag(k) { const t = PP_THEORY[k]; return `<span class="pp-tag pp-tag-${k}">${ppEsc(t.name)}<i>${ppEsc(t.who)}</i></span>`; }

/* 首頁入口：考試範圍最上面一列 */
function ppRowHTML() {
  const best = ppBest();
  return `<div class="pp-row card" data-pp="open" role="button" tabindex="0" aria-label="正向心理學專屬測驗：開始">
    <div class="pp-row-flow" aria-hidden="true"></div>
    <div class="pp-row-in"><span class="pp-row-badge">課堂演示</span>
      <span class="pp-row-title">正向心理學專屬測驗</span>
      <span class="pp-row-sub">10 題・約 3 分鐘・難度會跟著你的表現即時調整${best ? `・你的最高紀錄 ${PP_LV[best].name}` : ""}</span></div>
    <span class="btn primary pp-row-go">開始</span></div>`;
}
function ppBest() { try { const h = JSON.parse(localStorage.getItem("pp-demo") || "[]"); return h.reduce((m, r) => Math.max(m, r.peak || 0), 0); } catch (e) { return 0; } }

function ppOpen() {
  PP = { lv: PP_START, streak: 0, combo: 0, maxCombo: 0, xp: 0, i: 0, used: {}, log: [], cur: null, answered: false, peak: PP_START };
  let el = document.getElementById("pp");
  if (!el) { el = document.createElement("div"); el.id = "pp"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "正向心理學專屬測驗"); document.body.appendChild(el); }
  document.documentElement.classList.add("pp-on");
  history.pushState({ apex: 1, v: "home", arg: null, pp: 1 }, "");
  ppIntro();
}
function ppClose(fromPop) {
  const el = document.getElementById("pp"); if (el) el.remove();
  document.documentElement.classList.remove("pp-on");
  PP = null;
  if (!fromPop && history.state && history.state.pp) history.back();
}
addEventListener("popstate", () => { if (document.getElementById("pp")) ppClose(true); });

function ppShell(body) {
  const el = document.getElementById("pp"); if (!el) return;
  el.innerHTML = `<div class="pp-wrap"><div class="pp-top"><div class="pp-brand">正向心理學專屬測驗</div><button class="icon-btn pp-x" data-pp="close" aria-label="離開測驗">✕</button></div>${body}</div>`;
  el.scrollTop = 0;
}

function ppIntro() {
  ppShell(`<div class="pp-card pp-intro">
    <h2>英文小測驗・10 題</h2>
    <p>這份測驗用來演示 APX English 怎麼把正向心理學放進學習設計。作答時請留意畫面上標示的三個設計：</p>
    <ul class="pp-list">
      <li>${ppTag("flow")}<span>上方的「難度調整」bar：連對 2 題升一級、答錯 1 題降一級。</span></li>
      <li>${ppTag("broaden")}<span>連續答對時的 Combo 與經驗值。</span></li>
      <li>${ppTag("efficacy")}<span>結束後的難度軌跡，看你爬到多高。</span></li>
    </ul>
    <p class="pp-muted">從 ${PP_LV[PP_START].name}（${PP_LV[PP_START].lab}）開始，最高 ${PP_LV[5].name}（${PP_LV[5].lab}）。結果只存在這台裝置，不會上傳。</p>
    <button class="btn primary big pp-go" data-pp="start">開始作答</button></div>`);
}

function ppBarHTML() {
  const lv = PP.lv;
  return `<div class="pp-bar-box" id="pp-bar">
    <div class="pp-bar-head"><span class="pp-bar-title">難度調整</span>${ppTag("flow")}</div>
    <div class="pp-bar" style="--lv:${lv}">
      <div class="pp-bar-fill" id="pp-fill" style="transform:scaleX(${lv / 5})"></div>
      ${[1, 2, 3, 4, 5].map(k => `<div class="pp-seg ${k === lv ? "cur" : ""}" data-k="${k}"><b>${PP_LV[k].name}</b><span>${PP_LV[k].short}</span></div>`).join("")}
    </div>
    <div class="pp-streak" id="pp-streak">${ppStreakHTML()}</div>
    <div class="pp-shift" id="pp-shift" aria-live="polite"></div></div>`;
}
function ppStreakHTML() {
  if (PP.lv === 5) return `<span class="pp-dots">${[0, 1].map(k => `<i class="${k < PP.streak ? "on" : ""}"></i>`).join("")}</span>已在最高難度：答錯 1 題會降一級`;
  return `<span class="pp-dots">${[0, 1].map(k => `<i class="${k < PP.streak ? "on" : ""}"></i>`).join("")}</span>${PP.streak ? "再答對 1 題就升級" : "連對 2 題升一級・答錯 1 題降一級"}`;
}

function ppNext() {
  if (PP.i >= PP_N) return ppResult();
  const pool = PP_BANK[PP.lv].map((q, k) => k).filter(k => !PP.used[PP.lv + "-" + k]);
  const k = pool.length ? pool[Math.floor(Math.random() * pool.length)] : Math.floor(Math.random() * 8);
  PP.used[PP.lv + "-" + k] = 1;
  const [stem, opts, exp] = PP_BANK[PP.lv][k];
  PP.cur = { lv: PP.lv, stem, exp, ans: opts[0], opts: ppShuffle(opts) };
  PP.answered = false;
  ppShell(`${ppBarHTML()}
    <div class="pp-hud"><span class="tnum">第 ${PP.i + 1} / ${PP_N} 題</span><span class="pp-lvchip">${PP_LV[PP.lv].name}・${PP_LV[PP.lv].lab}</span><span class="pp-xp tnum" id="pp-xp">${PP.xp} XP</span></div>
    <div class="pp-card pp-q">
      <div class="pp-stem">${ppEsc(PP.cur.stem).replace(/\n/g, "<br>")}</div>
      <div class="pp-opts">${PP.cur.opts.map((o, j) => `<button class="pp-opt" data-pp="ans" data-j="${j}"><span class="pp-key">${"ABCD"[j]}</span><span>${ppEsc(o)}</span></button>`).join("")}</div>
      <div class="pp-fb" id="pp-fb"></div>
    </div>`);
}

function ppAnswer(j) {
  if (PP.answered) return; PP.answered = true;
  const q = PP.cur, pick = q.opts[j], ok = pick === q.ans;
  document.querySelectorAll(".pp-opt").forEach((b, k) => { b.disabled = true; if (q.opts[k] === q.ans) b.classList.add("good"); else if (k === j) b.classList.add("bad"); });
  const before = PP.lv;
  let gain = 0;
  if (ok) {
    PP.combo++; PP.maxCombo = Math.max(PP.maxCombo, PP.combo); PP.streak++;
    gain = 10 * q.lv + (PP.combo >= 2 ? 5 * (PP.combo - 1) : 0); PP.xp += gain;
    if (PP.streak >= 2) { PP.streak = 0; if (PP.lv < 5) PP.lv++; }
    if (typeof sfxGood === "function") try { sfxGood(PP.combo); } catch (e) {}
  } else {
    PP.combo = 0; PP.streak = 0; if (PP.lv > 1) PP.lv--;
    if (typeof sfxBad === "function") try { sfxBad(); } catch (e) {}
  }
  PP.peak = Math.max(PP.peak, PP.lv);
  PP.log.push({ lv: q.lv, ok, stem: q.stem, ans: q.ans, pick, exp: q.exp, after: PP.lv });
  PP.i++;
  ppReward(ok, gain);
  ppShift(before, PP.lv, ok);
  const fb = document.getElementById("pp-fb");
  if (fb) fb.innerHTML = `<div class="pp-fb-in ${ok ? "ok" : "no"}"><b>${ok ? "答對了" : "正確答案：" + ppEsc(q.ans)}</b><div>${ppEsc(q.exp)}</div></div>
    <button class="btn primary big pp-go" data-pp="next">${PP.i >= PP_N ? "看結果" : "下一題"}</button>`;
  const nb = document.querySelector('[data-pp="next"]'); if (nb) setTimeout(() => nb.scrollIntoView({ block: "nearest", behavior: "smooth" }), 60);
}

/* 難度 bar：位移＋說明文字（只動 transform／opacity，動畫有結束時間） */
function ppShift(from, to, ok) {
  const fill = document.getElementById("pp-fill"), box = document.getElementById("pp-bar"), sh = document.getElementById("pp-shift"), st = document.getElementById("pp-streak");
  if (st) st.innerHTML = ppStreakHTML();
  if (!box) return;
  box.querySelectorAll(".pp-seg").forEach(s => s.classList.toggle("cur", +s.dataset.k === to));
  if (fill) fill.style.transform = `scaleX(${to / 5})`;
  let msg = "", cls = "";
  if (to > from) { cls = "up"; msg = `<b>▲ 難度提升 ${PP_LV[from].name} → ${PP_LV[to].name}</b><span>你連續答對 2 題，能力跟上了，挑戰也跟著提高——避免太簡單而無聊。</span>`; }
  else if (to < from) { cls = "down"; msg = `<b>▼ 難度調降 ${PP_LV[from].name} → ${PP_LV[to].name}</b><span>這題沒答對，先回到做得到的難度——避免太難而焦慮。</span>`; }
  else if (ok && to === 5 && from === 5 && PP.streak === 0) { cls = "keep"; msg = `<b>● 維持最高難度 ${PP_LV[5].name}</b><span>你已經在最高的挑戰區了。</span>`; }
  else if (!ok && from === 1) { cls = "keep"; msg = `<b>● 維持 ${PP_LV[1].name}</b><span>已經是最基礎的難度，慢慢來。</span>`; }
  else if (ok) { cls = "keep"; msg = `<b>● 難度維持 ${PP_LV[to].name}</b><span>答對 1 題，再對 1 題就升級。</span>`; }
  if (!sh) return;
  sh.className = "pp-shift " + cls; sh.innerHTML = msg;
  box.classList.remove("pulse-up", "pulse-down"); void box.offsetWidth;
  if (cls === "up" || cls === "down") box.classList.add("pulse-" + cls);
}

/* 正向情緒：Combo 與經驗值（飄字 1.2 秒後自己移除） */
function ppReward(ok, gain) {
  const xp = document.getElementById("pp-xp"); if (xp) xp.textContent = PP.xp + " XP";
  if (!ok) return;
  const wrap = document.querySelector(".pp-q"); if (!wrap) return;
  const f = document.createElement("div"); f.className = "pp-float";
  f.innerHTML = `${PP.combo >= 2 ? `<span class="pp-combo">COMBO ×${PP.combo}</span>` : ""}<span class="pp-gain">+${gain} XP</span>${ppTag("broaden")}`;
  wrap.appendChild(f); setTimeout(() => f.remove(), 1700);
  if (xp) { xp.classList.remove("bump"); void xp.offsetWidth; xp.classList.add("bump"); }
}

function ppSave(r) {   // 目前只存這台裝置（A 方案）；之後要上傳時從這裡送
  try { const h = JSON.parse(localStorage.getItem("pp-demo") || "[]"); h.unshift(r); localStorage.setItem("pp-demo", JSON.stringify(h.slice(0, 20))); } catch (e) {}
}

function ppChart() {
  const L = PP.log, W = 320, H = 170, px = 34, py = 18, iw = W - px - 12, ih = H - py - 26;
  const x = i => px + (L.length <= 1 ? iw / 2 : i * iw / (L.length - 1)), y = lv => py + (5 - lv) * ih / 4;
  const pts = L.map((r, i) => [x(i), y(r.lv)]);
  let d = ""; pts.forEach(([a, b], i) => d += i ? ` H${a.toFixed(1)} V${b.toFixed(1)}` : `M${a.toFixed(1)} ${b.toFixed(1)}`);
  return `<svg class="pp-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="每一題的難度變化">
    ${[1, 2, 3, 4, 5].map(k => `<line x1="${px}" x2="${W - 12}" y1="${y(k)}" y2="${y(k)}" class="pp-grid"/><text x="${px - 6}" y="${y(k) + 4}" text-anchor="end" class="pp-ax">Lv${k}</text>`).join("")}
    ${L.map((r, i) => `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" class="pp-ax">${i + 1}</text>`).join("")}
    <path d="${d}" class="pp-line" pathLength="1"/>
    ${pts.map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="6" class="${L[i].ok ? "ok" : "no"}" style="animation-delay:${(0.15 + i * 0.09).toFixed(2)}s"/>`).join("")}
  </svg>`;
}

function ppResult() {
  const L = PP.log, right = L.filter(r => r.ok).length, hi = L.filter(r => r.ok && r.lv >= 4).length;
  const peakRight = L.filter(r => r.ok).reduce((m, r) => Math.max(m, r.lv), 0);
  ppSave({ t: Date.now(), right, n: L.length, peak: peakRight || 0, end: PP.lv, xp: PP.xp, combo: PP.maxCombo });
  const lvRight = [1, 2, 3, 4, 5].map(k => [k, L.filter(r => r.lv === k).length, L.filter(r => r.lv === k && r.ok).length]).filter(a => a[1]);
  ppShell(`<div class="pp-card pp-res">
    <h2>你的結果</h2>
    <div class="pp-stats">
      <div><b class="tnum">${right}/${L.length}</b><span>答對</span></div>
      <div><b>${peakRight ? PP_LV[peakRight].name : "—"}</b><span>答對過的最高難度</span></div>
      <div><b class="tnum">×${PP.maxCombo}</b><span>最高 Combo</span></div>
      <div><b class="tnum">${PP.xp}</b><span>經驗值</span></div>
    </div>
    <div class="pp-sec"><div class="pp-sec-h"><h3>難度軌跡</h3>${ppTag("efficacy")}</div>
      ${ppChart()}
      <div class="pp-legend"><span><i class="ok"></i>答對</span><span><i class="no"></i>答錯</span></div>
      <p class="pp-note">你從 ${PP_LV[PP_START].name} 出發${peakRight > PP_START ? `，一路爬到 <b>${PP_LV[peakRight].name}（${PP_LV[peakRight].lab}）</b>也答對過` : peakRight ? `，答對過的最高難度是 <b>${PP_LV[peakRight].name}（${PP_LV[peakRight].lab}）</b>` : ""}${hi ? `；Lv4 以上答對 ${hi} 題` : ""}。${lvRight.map(([k, n, ok]) => `${PP_LV[k].name} ${ok}/${n}`).join("・")}</p>
      <p class="pp-muted">每一個點都是你自己做到的——這種「親身成功經驗」是自我效能最有力的來源。</p></div>
    <div class="pp-sec"><h3>你剛剛體驗到的三個設計</h3>
      ${["flow", "broaden", "efficacy"].map(k => `<div class="pp-th">${ppTag(k)}<p>${ppEsc(PP_THEORY[k].what)}</p></div>`).join("")}
      <p class="pp-muted">APX English 網站裡對應的功能：托福／英檢正式模擬卷的兩階段適應性測驗（心流）、作答 Combo 與每日任務經驗值（拓展建構）、分數趨勢與聽說讀寫進度條（自我效能）。</p></div>
    <details class="pp-sec pp-review"><summary>看每一題的解析</summary>
      ${L.map((r, i) => `<div class="pp-rv ${r.ok ? "ok" : "no"}"><div class="pp-rv-h"><span>${i + 1}. ${PP_LV[r.lv].name}</span><span>${r.ok ? "答對" : "答錯"}</span></div><div class="pp-stem sm">${ppEsc(r.stem).replace(/\n/g, "<br>")}</div><div>正解：<b>${ppEsc(r.ans)}</b>${r.ok ? "" : `（你選 ${ppEsc(r.pick)}）`}</div><div class="pp-muted">${ppEsc(r.exp)}</div></div>`).join("")}
    </details>
    <div class="pp-actions"><button class="btn ghost big" data-pp="close">回首頁</button><button class="btn primary big" data-pp="start">再玩一次</button></div>
  </div>`);
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-pp]"); if (!t) return;
  const a = t.dataset.pp;
  if (a === "open") { e.preventDefault(); e.stopPropagation(); ppOpen(); }
  else if (a === "close") ppClose();
  else if (a === "start") { PP = { lv: PP_START, streak: 0, combo: 0, maxCombo: 0, xp: 0, i: 0, used: {}, log: [], cur: null, answered: false, peak: PP_START }; ppNext(); }
  else if (a === "ans") ppAnswer(+t.dataset.j);
  else if (a === "next") ppNext();
});
document.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") { const r = e.target.closest && e.target.closest('.pp-row[data-pp="open"]'); if (r) { e.preventDefault(); ppOpen(); } }
  if (!document.getElementById("pp")) return;
  if (e.key === "Escape") ppClose();
  if (PP && PP.cur && !PP.answered && /^[1-4a-dA-D]$/.test(e.key)) { const j = /\d/.test(e.key) ? +e.key - 1 : "abcd".indexOf(e.key.toLowerCase()); if (j >= 0 && j < 4) ppAnswer(j); }
});
/* 網址帶 ?pp（課堂 QR code）：網站準備好、開場動畫收起後直接打開測驗 */
if (/[?&]pp(=|&|$)/.test(location.search)) addEventListener("apex-ready", () => {
  const t0 = Date.now();
  const tryOpen = () => {
    const intro = document.getElementById("intro");
    const busy = intro && intro.isConnected && getComputedStyle(intro).display !== "none" && getComputedStyle(intro).visibility !== "hidden" && +getComputedStyle(intro).opacity > 0.05;
    if (busy && Date.now() - t0 < 7000) return setTimeout(tryOpen, 200);
    if (!document.getElementById("pp")) ppOpen();
  };
  tryOpen();
}, { once: true });
