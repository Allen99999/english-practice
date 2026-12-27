/* ===================== 寫作錯誤的分類與日誌順序（2026-12-27，所有考試共用一份） =====================
   1. errType(e)：這個錯誤算哪一類。後端（Ai.gs 的 AI_ERR_GUIDE）已經照同一份定義分類，這裡再用程式規則檢查一次原文和改正，
      同一種錯不會因為 AI 每次想的不一樣就分到不同類；2026-12-27 以前的舊紀錄也靠它顯示正確的分類（只在顯示時算，存的資料不改、分數不變）。
      規則只處理看得出來的情況（被動、使役、have＋過去分詞、助動詞後面…），看不出來就照 AI 給的分類。
   2. ansAt(att, i)：這一題實際完成的時間。錯誤日誌、弱點統計一律照它排，不照題號（同一份考卷可以先寫後面的題目）。
   只能用在顯示：這支不碰 store，也不改傳進來的物件。 */
const ERR_NAME = { G1: "時態", G2: "主詞動詞一致", G3: "be 動詞和一般動詞混用", G4: "單複數", G5: "冠詞與限定詞", G6: "介系詞", G7: "詞性", G8: "句子不完整、逗號連接兩句", G9: "字的順序", G10: "比較級、最高級",
  G11: "助動詞與問句", G12: "連接詞句型", G13: "被動語態", G14: "關係子句", G15: "動詞變化", G16: "使役動詞與動詞句型", G17: "代名詞",
  V1: "用字不恰當", V2: "中式英文", V3: "拼字", V4: "字的搭配", V5: "語氣、語域", M1: "大小寫", M2: "標點" };
/* 托福（Email、AD）存的是中文名稱：和 Ai.gs 的 AI_CAT 一樣；後面幾個是舊紀錄的名稱 */
const ERR_CAT = { G1: "時態", G2: "主詞動詞一致", G3: "be 動詞混用", G4: "單複數／不可數", G5: "冠詞與限定詞", G6: "介系詞", G7: "詞性", G8: "句子結構", G9: "語序／間接問句", G10: "比較級最高級", G11: "助動詞與問句", G12: "連接詞句型",
  G13: "被動語態", G14: "關係子句", G15: "動詞變化", G16: "使役動詞與動詞句型", G17: "代名詞", V1: "用字不當", V2: "中式英文", V3: "拼字", V4: "用字搭配", V5: "語域語氣" };
const errType = (() => {
  const W = s => new Set(s.split(" ")), P = {}, PP = {}, BASE = new Set(), PAST = new Set(), PART = new Set();
  ("be was been|be were been|become became become|begin began begun|bite bit bitten|blow blew blown|break broke broken|bring brought brought|build built built|burn burnt burnt|buy bought bought|catch caught caught|choose chose chosen|come came come|cost cost cost|cut cut cut|do did done|draw drew drawn|dream dreamt dreamt|drink drank drunk|drive drove driven|eat ate eaten|fall fell fallen|feed fed fed|feel felt felt|fight fought fought|find found found|fly flew flown|forget forgot forgotten|forgive forgave forgiven|freeze froze frozen|get got gotten|get got got|give gave given|go went gone|grow grew grown|hang hung hung|have had had|hear heard heard|hide hid hidden|hit hit hit|hold held held|hurt hurt hurt|keep kept kept|know knew known|lead led led|learn learnt learnt|leave left left|lend lent lent|let let let|lie lay lain|lose lost lost|make made made|mean meant meant|meet met met|pay paid paid|put put put|read read read|ride rode ridden|ring rang rung|rise rose risen|run ran run|say said said|see saw seen|sell sold sold|send sent sent|set set set|shake shook shaken|shine shone shone|shoot shot shot|show showed shown|shut shut shut|sing sang sung|sink sank sunk|sit sat sat|sleep slept slept|speak spoke spoken|spend spent spent|stand stood stood|steal stole stolen|stick stuck stuck|swim swam swum|take took taken|teach taught taught|tell told told|think thought thought|throw threw thrown|understand understood understood|wake woke woken|wear wore worn|win won won|write wrote written")
    .split("|").forEach(l => { const [b, p, q] = l.split(" "); BASE.add(b); PAST.add(p); PART.add(q); (P[p] || (P[p] = [])).push(b); (PP[q] || (PP[q] = [])).push(b); });
  const REG = W("agree answer apologize arrive ask bake believe borrow call carry change chat check clean climb close complete cook copy cry dance decide describe develop discuss drop end enjoy enter exercise explain express finish fix follow help hope improve invite join jump kick laugh like listen live look love move need offer open order pack paint pass plan plant play practice prepare pull push reach receive record relax remember repair reply return save share shop shout smile start stay stop study support talk taste thank touch travel try turn use visit wait walk want wash waste watch work worry yell solve");
  const BE = W("be is are am was were been being"), HAVE = W("have has had having 've haven't hasn't hadn't"), ADV = W("not never always already just ever also still often really recently usually only then easily well quickly carefully soon now all both"),
    MODAL = W("can could will would shall should may might must cannot can't couldn't won't wouldn't shouldn't mustn't do does did don't doesn't didn't 'll"),
    MAKE = W("make makes made making let lets letting"), TELL = W("want wants wanted ask asks asked tell tells told allow allows allowed encourage encouraged encourages teach teaches taught force forces forced help helps helped invite invited"),
    VING = W("enjoy finish keep avoid stop mind practice consider suggest quit imagine"), TOV = W("want decide hope plan need learn agree try expect wish promise refuse like love start begin choose prefer continue"),
    EMO = W("interest excite bore tire surprise embarrass confuse disappoint frighten amaze annoy relax worry satisfy touch move scare please shock puzzle exhaust depress"),
    INTR = W("happen occur appear disappear die arrive exist belong"), PRON = W("i me my mine you your yours he him his she her hers we us our ours they them their theirs myself himself herself themselves ourselves yourself"),
    DET = W("a an the many much few fewer less little least some any lot lots of");
  const VERBISH = W("G1 G3 G6 G7 G8 G11 G12 G13 G15 G16 V1 V2 V4 X");
  /* 可能的原形：stole → steal、studied → study、stopping → stop */
  const lem = w => { const o = new Set([w, ...(P[w] || []), ...(PP[w] || [])]), add = s => { if (s.length < 2) return; o.add(s); o.add(s + "e"); if (/i$/.test(s)) o.add(s.slice(0, -1) + "y"); if (/([b-df-hj-np-tv-z])\1$/.test(s)) o.add(s.slice(0, -1)); };
    if (w === "has") o.add("have"); if (BE.has(w)) o.add("be"); const m = /^(.{2,})(ing|ed|es|s)$/.exec(w); if (m) { add(m[1]); if (m[2] === "ed") o.add(w.slice(0, -1)); } return o; };
  const same = (a, b) => { const A = lem(a); return [...lem(b)].some(x => A.has(x)); };
  const isPP = w => PART.has(w) || /[a-z]{2}ed$/.test(w) && !W("need feed speed seed weed indeed").has(w), isIng = w => /[a-z]{2}ing$/.test(w) && !W("thing king ring sing bring spring string during something anything nothing everything morning evening").has(w);
  const isBase = w => BASE.has(w) || REG.has(w), emo = w => [...lem(w)].some(x => EMO.has(x)), has = (S, w) => [...lem(w)].some(x => S.has(x));
  const cut = s => String(s || "").toLowerCase().replace(/[\u2018\u2019]/g, "'").match(/[a-z]+(?:'[a-z]+)?/g) || [];
  function rule(e, code) {
    const o = String(e.original ?? e.wrong ?? ""), c = String(e.corrected ?? e.right ?? ""), cx = String(e.context || ""), at = cx.indexOf(o);
    if (!o.trim() || !c.trim() || /[\u4e00-\u9fff]/.test(c)) return "";
    const head = at >= 0 ? cut(cx.slice(0, at)) : [], tail = at >= 0 ? cut(cx.slice(at + o.length)) : [], A = [...head, ...cut(o), ...tail], B = [...head, ...cut(c), ...tail];
    let p = 0; while (p < A.length && p < B.length && A[p] === B[p]) p++;
    let s = 0; while (s < A.length - p && s < B.length - p && A[A.length - 1 - s] === B[B.length - 1 - s]) s++;
    const del = A.slice(p, A.length - s), ins = B.slice(p, B.length - s); if (!del.length && !ins.length) return "";
    const back = (L, k) => { while (k >= 0 && ADV.has(L[k])) k--; return k; }, prev = A[back(A, p - 1)] || "";   // 前一個字（跳過 not、always…）
    if (/\b(?:more|most)\s+(?:better|best|worse|worst|[a-z]{2,}(?:er|est|iest))\b/.test(o.toLowerCase()) && !/\bmore\s+(?:other|over|under|after|ever|never|power|water|paper|computer|teacher|customer)/i.test(o)) return "G10";
    if (code === "V3") { return del.length === 1 && ins.length === 1 && badForm(del[0], ins[0]) ? "G15" : ""; }
    if (del.length && ins.length && del.every(w => PRON.has(w)) && ins.every(w => PRON.has(w))) return "G17";
    if (del.concat(ins).every(w => DET.has(w)) && !(del.concat(ins).every(w => w === "of"))) return "G5";
    if (del.length === 1 && ins.length === 1 && (W("is are am").has(del[0]) && W("is are am").has(ins[0]) || W("was were").has(del[0]) && W("was were").has(ins[0]))) return "G2";
    if (del.length === 1 && ins.length === 1 && emo(del[0]) && emo(ins[0]) && same(del[0], ins[0]) && /(ing|ed)$/.test(ins[0]) && (isIng(del[0]) || BE.has(prev) || W("feel feels felt look looked looks so very really too").has(prev))) return "G7";   // exciting／excited：詞性
    if (W("am is are was were").has(del[0]) && W("do does did don't doesn't didn't").has(ins[0]) && isBase(A[p + 1] === "not" ? A[p + 2] : A[p + 1])) return "G3";   // I am not agree
    if (code === "X" && del.length === 1 && ins.length === 1 && del[0].slice(0, 5) === ins[0].slice(0, 5) && del[0].length > 4) return "G7";
    if (!VERBISH.has(code) && code !== "G2") return "";
    // 使役：make／let＋人＋to V（改成什麼都算同一種錯）
    const mk = L => L.findIndex((w, k) => MAKE.has(w) && [2, 3, 4].some(d => L[k + d] === "to" && isVerb(L[k + d + 1]) && !L.slice(k + 1, k + d).some(x => W("sure sense mistake mistakes effort efforts progress money time decision friends it").has(x))));
    if (mk(A) >= 0 && mk(B) < 0) return "G16";
    if (code === "G2") return "";
    // 被動：be＋過去分詞少了 be 或分詞不對
    for (let k = Math.max(0, p - 2); k < B.length - s + 1 && k < B.length; k++) {
      if (!BE.has(B[k])) continue; let j = k + 1; while (ADV.has(B[j])) j++;
      const v = B[j]; if (!v || !isPP(v) || emo(v) || j < p || k >= B.length - s && j >= B.length - s) continue;
      const z = A.findIndex((w, x) => x >= p - 1 && x <= A.length - s + 1 && same(w, v)); if (z < 0) continue;
      const q = back(A, z - 1), ok = BE.has(A[q]) && isPP(A[z]); if (!ok && !isIng(A[z])) return has(INTR, v) || lem(v).has("go") || lem(v).has("come") ? "G15" : "G13";
    }
    if (del.length && BE.has(del[0])) { const v = del[1] || A[p + 1], w = ins[0] || B[p]; if (v && w && same(v, w) && !BE.has(w) && !isIng(v)) return isPP(v) && has(INTR, v) ? "G13" : isPP(v) && !isBase(v) ? "" : "G3"; }
    // have／has／had 後面不是過去分詞
    for (let k = Math.max(0, p - 2); k < A.length - s; k++) { if (!HAVE.has(A[k])) continue; let j = k + 1; while (ADV.has(A[j])) j++; const v = A[j]; if (!v || j < p || j > A.length - s) continue;
      if (!isPP(v) && !isIng(v) && B.slice(Math.max(0, p - 1), B.length - s + 1).some(w => same(w, v) && (isPP(w) || isVerb(v) && PAST.has(w)))) return "G15"; }
    const v0 = del[del.length - 1], v1 = ins[ins.length - 1], one = v0 && v1 && same(v0, v1) && v0 !== v1;
    // 助動詞後面不是原形
    if (MODAL.has(prev)) { if (del.length === 1 && del[0] === "to" && !ins.length) return "G11"; if (one && ins.length === 1 && del.length <= 2 && (isBase(v1) || lem(v0).has(v1))) return "G11"; }
    if (one && ins.length === 1 && del.length <= 2 && !BE.has(v1)) {
      if (del.length === 1 && badForm(v0, v1)) return "G15";
      const near = A.slice(Math.max(0, p - 4), p); if (del.length === 1 && isBase(v1) && near.slice(0, -1).some(w => MAKE.has(w)) && !near.includes("sure")) return "G16";
      if (prev === "to" && isBase(v1)) return "G15";
      if (PAST.has(v0) && !PART.has(v0) && PART.has(v1) || PART.has(v0) && !PAST.has(v0) && PAST.has(v1) && !isBase(v0)) return "G15";
      if (del.length === 1 && (PAST.has(v1) || /ed$/.test(v1)) && !emo(v1) && !BE.has(prev) && !HAVE.has(prev) && ["G7", "G12", "G15", "V1", "V4"].includes(code) && !isIng(v0) && lem(v1).has(v0)) return "G1";
    }
    // 該用 to V、V-ing 的地方
    const toIns = ins.length === 1 && ins[0] === "to" && !del.length && isVerb(B[p + 1]), shape = one && !emo(v1) && (isIng(v1) && ins.length === 1 && del.length <= 2 || ins.length === 2 && ins[0] === "to" && del.length <= 2) && !BE.has(prev);
    if (toIns || shape) { const b = A.slice(Math.max(0, p - 3), p); if (has(VING, prev) || has(TOV, prev) || prev === "to" && b.includes("forward") || (toIns || ins[0] === "to") && b.slice(0, -1).some(w => TELL.has(w))) return "G16"; return toIns && code === "G6" ? "" : "G15"; }
    return "";
  }
  const isVerb = w => !!w && (isBase(w) || PAST.has(w) || PART.has(w) || [...lem(w)].some(x => BASE.has(x) || REG.has(x)));
  const badForm = (a, b) => { const l = [...lem(b)].filter(x => BASE.has(x)); return (PAST.has(b) || PART.has(b)) && !PAST.has(a) && !PART.has(a) && !BASE.has(a) && l.some(x => a === x + "ed" || a === x + "d" || a === x.replace(/y$/, "ied") || a === x + x.slice(-1) + "ed" || a === b + "ed" || a === b + "n" || a === b + "en"); };
  const OLD = { "冠詞": "G5", "句子結構": "G8" }, CODE = Object.assign(Object.fromEntries(Object.entries(ERR_CAT).map(([k, v]) => [v, k])), OLD);
  return e => {
    const raw = String((e || {}).code || ""), cat = e && !raw ? String(e.category || "") : "", code = raw || CODE[cat] || (cat === "其他" || !cat ? "X" : "");
    if (!/^(G\d+|V[1-5]|X)$/.test(code)) return raw || cat || "其他";
    let r = ""; try { r = rule(e, code); } catch (x) { }
    r = r || (code === "X" ? "" : code);
    return cat || !raw ? (r ? ERR_CAT[r] || cat : "其他") : r;
  };
})();
/* 這一題完成的時間（毫秒）。新紀錄存 a.at（學生最後一次改這一題的時間）；舊紀錄用交卷時間減掉「這題之後還考了幾秒」推算，同一份裡的先後順序是對的 */
function ansAt(att, i) {
  const a = ((att || {}).ans || {})[i] || {}, at = Number(a.at) || 0, end = Number(att && att.date) || Date.now();
  if (at > 0 && at <= end + 6e4) return at;
  const dur = Number(att && (att.date ? att.duration : att.elapsed)) || 0, t = Number(a.t) || 0;
  return end - Math.max(0, dur - t) * 1000;
}
/* 錯誤日誌用的作答清單：同一個人、符合 pick(q) 而且有 AI 批改的題目，照完成時間由舊到新 */
function writeHist(who, atts, pick) {
  const list = [], me = who || "未署名";
  const take = att => (att.qs || []).forEach((r, i) => { const a = (att.ans || {})[i], X = a && a.resp && a.resp.ai && getQ(i, att); if (X && pick(X.q)) list.push({ date: ansAt(att, i), n: list.length, q: X.q, a, ai: a.resp.ai }); });
  (atts || store.attempts.filter(x => (x.who || "未署名") === me)).forEach(take);
  if (!atts && S && S.who === who && !store.attempts.some(x => x.id === S.id)) take(S);
  return list.sort((x, y) => x.date - y.date || x.n - y.n);
}
/* 錯誤日誌的表格資料：每一類的次數、最近一次、狀態（連續 3 篇沒再犯＝🟢，照完成時間算） */
function logRows(hist) {
  const cats = {}, N = hist.length, R = { "🔴": 0, "🟡": 1, "🟢": 2 };
  hist.forEach((h, n) => aiErrList(h.ai).forEach(x => { const c = errType(x), o = cats[c] || (cats[c] = { c, n: 0, items: new Set(), last: null, lastN: -1, lastNo: "" }); o.n++; o.items.add(n); o.last = x; o.lastN = n; o.lastNo = h.no || ""; }));
  return Object.values(cats).map(o => ({ ...o, status: N - 1 - o.lastN >= 3 ? "🟢" : (o.items.size > 1 || o.n >= 2) ? "🔴" : "🟡" })).sort((a, b) => R[a.status] - R[b.status] || b.n - a.n);
}
