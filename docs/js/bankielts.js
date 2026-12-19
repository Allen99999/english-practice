/* ===== 雅思 IELTS Academic（電腦考，2026-12-20 加入）
   規格與出題規則在本機「雅思 Academic 題型規格與出題計畫.md」；評分在「雅思 Academic 寫作口說 評分與回饋系統.md」（兩份都 gitignore）。
   聽力一個 Part、閱讀一篇文章＝一個題組，整組一頁（畫面在 ielts.js）。題組裡分成幾段「set」（Questions 1–6 填空、7–10 選擇…），
   set 的寫法（純 JSON，產線直接轉）：
     { t: "gap",   instr, form: "notes|form|table|flow|summary|sentence|short", title, lines: ["Name: [[]]", "a | b | [[]]"], ans: ["答案 / 另一種寫法", ...], exp: [...] }
       答案寫法照官方答案卷：「 / 」（前後有空格）分隔可接受的寫法，( ) 裡是可寫可不寫的字，例如 "summer school(s) / summer course(s)"、"(the) harbour / (the) harbor"。
       數字自動接受阿拉伯數字和英文（0～100）、千位逗號可有可無；大小寫不計；超過字數限制就不給分（答案本身就不會超過）。
     { t: "mc",    instr, items: [{ stem, opts, ans, exp }] }                     單選（A/B/C 或 A–D），照寫的順序顯示
     { t: "pick",  instr, stem, opts, ans: [i, j], exp }                          Choose TWO（或 THREE：ans 三個）letters：選幾個算幾題，每選對一個 1 分（IN EITHER ORDER）
     { t: "wlist", instr, form, title, lines, box, opts, ans: [選項序號...], exp }   從字詞清單選的 summary／notes／flow-chart：lines 裡的 [[]] 變成下拉選單（A、B、C…）
     gap、wlist 都可以加 img（閱讀 diagram label、聽力設備圖：圖在題目上方）
     { t: "match", instr, box, opts, items: [{ stem, ans, exp }] }                 配對（Matching features / information / sentence endings）：選項只列一次，每題點字母 A、B、C…
     { t: "head",  instr, box: "List of Headings", opts, items: [{ stem: "Paragraph B", ans, exp }] }   段落標題：選項標 i、ii、iii…（opts 不要自己寫編號）
     { t: "map",   instr, img, n, items: [{ stem, ans, exp }] }                    地圖／平面圖標示：圖上 A–H，每題點字母
     { t: "tfng" | "ynng", instr, items: [{ stem, ans: 0|1|2, exp }] }            TRUE/FALSE/NOT GIVEN、YES/NO/NOT GIVEN
   新題目一律加在最後，已存在的題目不要改 id 或移動位置 ===== */
const IELTS_TAGS = {
  l1: "聽力 Part 1・日常對話", l2: "聽力 Part 2・日常獨白", l3: "聽力 Part 3・學術討論", l4: "聽力 Part 4・學術講課",
  r1: "閱讀 Passage 1", r2: "閱讀 Passage 2", r3: "閱讀 Passage 3",
  w1: "寫作 Task 1・圖表描述", w2: "寫作 Task 2・議論文",
  s1: "口說 Part 1・訪談", s2: "口說 Part 2・個人陳述", s3: "口說 Part 3・延伸討論"
};
const IE_L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const IE_ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii"];
const IE_NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const IE_TENS = { 30: "thirty", 40: "forty", 50: "fifty", 60: "sixty", 70: "seventy", 80: "eighty", 90: "ninety", 100: "a hundred" };
/* 官方答案卷寫法 → 所有可接受的寫法 */
function ieAlts(spec) {
  const out = new Set();
  const paren = s => { const m = /\(([^()]*)\)/.exec(s); if (!m) return [s];
    return paren(s.slice(0, m.index) + m[1] + s.slice(m.index + m[0].length)).concat(paren(s.slice(0, m.index) + s.slice(m.index + m[0].length))); };
  String(spec).split(/\s+\/\s+|\s*■\s*/).forEach(a => paren(a).forEach(v => {
    v = v.replace(/\s+/g, " ").trim(); if (!v) return; out.add(v);
    if (/\d,\d{3}/.test(v)) out.add(v.replace(/(\d),(\d{3})/g, "$1$2"));          // 1,500 ＝ 1500
    if (/^\d{4,}$/.test(v)) out.add(v.replace(/\B(?=(\d{3})+$)/g, ","));
    const n = +v; if (/^\d+$/.test(v)) { if (n <= 20) out.add(IE_NUM[n]); else if (IE_TENS[n]) out.add(IE_TENS[n]);
      else if (n < 100) { const t = IE_TENS[n - n % 10], o = IE_NUM[n % 10]; out.add(t + "-" + o); out.add(t + " " + o); } }
    const w = IE_NUM.indexOf(v.toLowerCase()); if (w >= 0) out.add(String(w));
  }));
  return [...out];
}
/* 字數限制（從作答說明讀出來）：words＝最多幾個字（不含數字），num＝可以再加一個數字 */
function ieLimit(instr) {
  const s = String(instr || "").toUpperCase(), W = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4 };
  const m = /(?:NO MORE THAN )?(ONE|TWO|THREE|FOUR) WORDS?(?: ONLY)?( AND\/OR A NUMBER)?/.exec(s);
  if (/A NUMBER ONLY|ONE NUMBER/.test(s) && !m) return { words: 0, num: true };
  return m ? { words: W[m[1]], num: !!m[2] } : null;
}
/* 每一格的上下文（解析頁用）：那一行，自己的格子畫成 ______，其他格子 ___ */
function ieCtx(lines) {
  const ctx = [];
  lines.forEach(l => { const n = (l.match(/\[\[\]\]/g) || []).length; for (let x = 0; x < n; x++) { let c = 0; ctx.push(l.replace(/^(#+|-|\*)\s+/, "").replace(/\s*\|\s*/g, " | ").replace(/\[\[\]\]/g, () => c++ === x ? "______" : "___")); } });
  return ctx;
}
/* 一組（聽力一個 Part／閱讀一篇）→ 網站的題組：每個 set 拆成小題，id＝題組 id-第幾題 */
function ieSets(gid, sets) {
  const qs = []; let k = 0;
  sets.forEach((s, si) => {
    const base = { set: si, ielts: true };
    if (s.t === "gap") {
      const lim = ieLimit(s.instr), ctx = ieCtx(s.lines);
      s.ans.forEach((a, j) => qs.push(Object.assign({ id: `${gid}-${++k}`, type: "gap", strict: true, pts: 1, stem: ctx[j] || s.title || "", instr: s.instr, gapNo: j,
        ans: ieAlts(a), key: a, lim, exp: (s.exp || [])[j] || "" }, base)));
    } else if (s.t === "pick") {
      const n = s.ans.length;   // Choose TWO／THREE：選幾個就算幾題
      qs.push(Object.assign({ id: `${gid}-${++k}`, type: "msel", pts: n, pick: n, stem: s.stem, opts: s.opts, ans: s.ans.slice().sort((x, y) => x - y), exp: s.exp || "", span: n }, base)); k += n - 1;
    } else if (s.t === "tfng" || s.t === "ynng") {
      const o = s.t === "tfng" ? ["TRUE", "FALSE", "NOT GIVEN"] : ["YES", "NO", "NOT GIVEN"];
      s.items.forEach(it => qs.push(Object.assign({ id: `${gid}-${++k}`, type: "mc", stem: it.stem, opts: o.slice(), ans: it.ans, exp: it.exp || "", fixedOrder: true, tf: true }, base)));
    } else if (s.t === "wlist") {
      s.ctx = ieCtx(s.lines);   // 從字詞清單選的 summary／notes／flow-chart：每格選一個字母
      s.ans.forEach((a, j) => qs.push(Object.assign({ id: `${gid}-${++k}`, type: "mc", stem: (s.ctx || [])[j] || "", opts: s.opts.slice(), ans: a, exp: (s.exp || [])[j] || "", fixedOrder: true, letters: true, lab: IE_L.split("").slice(0, s.opts.length), gapNo: j }, base)));
    } else if (s.t === "match" || s.t === "map" || s.t === "head") {
      const opts = s.t === "map" ? IE_L.slice(0, s.n).split("") : s.opts, lab = s.t === "head" ? IE_ROMAN : IE_L.split("");
      s.items.forEach(it => qs.push(Object.assign({ id: `${gid}-${++k}`, type: "mc", stem: it.stem, opts: opts.slice(), ans: it.ans, exp: it.exp || "", fixedOrder: true, letters: true, lab: lab.slice(0, opts.length) }, base)));
    } else s.items.forEach(it => qs.push(Object.assign({ id: `${gid}-${++k}`, type: "mc", stem: it.stem, opts: it.opts, ans: it.ans, exp: it.exp || "", fixedOrder: true }, base)));
  });
  return qs;
}
/* 聽力一個 Part：script 每行一句，W/M 美國、WB/MB 英國、WA/MA 澳洲、WC/MC 加拿大、N 旁白（念 "Part 1. You will hear…"） */
function iePauses(script) {   // 錄音稿裡單獨一行 "[pause 30]"＝前一句說完停 30 秒（讀題、檢查答案的時間，和正式錄音一樣錄在音檔裡）
  const passage = [], pauses = {};
  script.forEach(l => { const m = /^\[pause (\d+)\]$/.exec(String(l).trim()); if (m) { if (passage.length) pauses[passage.length - 1] = +m[1]; } else passage.push(l); });
  return { passage, pauses };
}
const IEL = (id, tag, title, script, sets, x) => Object.assign({ id, type: "group", tag, kind: "listening", ielts: true, title, sets, qs: ieSets(id, sets) }, iePauses(script), x || {});
/* 閱讀一篇：paras 每段一個字串（段落字母題會自動標 A、B、C…，x.lettered＝true） */
const IER = (id, tag, title, paras, sets, x) => Object.assign({ id, type: "group", tag, kind: "article", ielts: true, title, passage: paras, sets, qs: ieSets(id, sets) }, x || {});
/* 寫作：Task 1 圖表（img＋data：給 AI 核對數據用）、Task 2 議論文。model＝參考範文（約 Band 8，不是官方範文） */
const IE_CK1 = ["有一段概述（Overview），點出整體趨勢或最明顯的特徵", "挑出重點並用圖表上的數據支持，不是每個數字都寫", "有做比較（最高／最低、增加／減少、差距）", "只描述圖表，沒有加入自己的意見或原因", "至少 150 字，分段清楚"];
const IE_CK2 = ["題目的每一部分都回答到了（例如兩種看法都討論、問題和解決方法都寫）", "立場從開頭到結尾一致、清楚", "每段有一個中心論點，並用理由或例子展開", "段落之間、句子之間的連接自然，不是只靠 Firstly／Secondly", "至少 250 字，有開頭和結論"];
const IW1 = (id, tag, prompt, img, data, model, exp) => ({ id, type: "essay", tag, ielts: true, part: "t1", label: "Writing Task 1", minWords: 150, mins: 20,
  prompt, stem: prompt, img, data, model, exp, check: IE_CK1 });
const IW2 = (id, tag, prompt, model, exp) => ({ id, type: "essay", tag, ielts: true, part: "t2", label: "Writing Task 2", minWords: 250, mins: 40, prompt, stem: prompt, model, exp, check: IE_CK2 });
/* 口說：考官（英國腔）念題目一次。Part 1 每題答約 30 秒、Part 3 約 60 秒；Part 2 題卡準備 1 分鐘、說 2 分鐘 */
const IS1 = (id, tag, topic, question, model, exp) => ({ id, type: "speak", mode: "ie-p1", ielts: true, label: "Part 1", tag, topic, script: ["MB: " + question], text: question, model, exp, secs: 30 });
const IS2 = (id, tag, card, model, exp, follow) => ({ id, type: "speak", mode: "ie-p2", ielts: true, label: "Part 2", tag, card, qlist: card, text: card.join(" "), model, exp, prep: 60, secs: 120,
  script: ["MB: Now, I'm going to give you a topic and I'd like you to talk about it for one to two minutes. Before you talk, you'll have one minute to think about what you're going to say. You can make some notes if you wish."], follow });
const IS2R = (id, tag, question, model, exp) => ({ id, type: "speak", mode: "ie-p2r", ielts: true, label: "Part 2 追問", tag, script: ["MB: " + question], text: question, model, exp, secs: 20 });   // 題卡說完後的 rounding-off 問題
const IS3 = (id, tag, theme, question, model, exp) => ({ id, type: "speak", mode: "ie-p3", ielts: true, label: "Part 3", tag, theme, script: ["MB: " + question], text: question, model, exp, secs: 60 });

BANKS.push({
  id: "ielts", grade: 20, tagIsType: true,
  title: "雅思 IELTS",
  range: "IELTS Academic 學術組（電腦考）聽說讀寫",
  added: "2026-12-20",
  note: "照 IELTS 官方規格（電腦考）：聽力 4 個 Part 共 40 題、閱讀 3 篇共 40 題、寫作 Task 1 圖表＋Task 2 議論文、口說三部分。選「正式模擬卷」可以考完整一回；分數換算成 0～9 Band。",
  exams: [
    { name: "聽力", tags: ["l1", "l2", "l3", "l4"] },
    { name: "閱讀", tags: ["r1", "r2", "r3"] },
    { name: "寫作", tags: ["w1", "w2"] },
    { name: "口說", tags: ["s1", "s2", "s3"] }
  ],
  tags: IELTS_TAGS,
  officialLinks: [["IELTS 官方範例題", "https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test"], ["IELTS 評分標準", "https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail"]],
  items: [
/*TEST-BEGIN*/
IEL("tl1","l1","Part 1: Booking a kayak tour",["N: Part 1. You will hear a woman phoning a tour company. First, you have some time to look at questions 1 to 4.","[pause 4]","WB: Hello, I'd like to book the kayak tour for Saturday.","MB: Certainly. Can I take your surname?","WB: It's Hartley. H-A-R-T-L-E-Y.","MB: And how many people?","WB: Three adults. We'd like to meet at the harbour, if possible.","MB: The harbour start is fine. The tour costs 45 pounds each.","WB: Will we see seals?","MB: Usually, yes. Bring a waterproof jacket."],
 [{t:"gap",instr:"Complete the form below.\nWrite ONE WORD AND/OR A NUMBER for each answer.",form:"form",title:"Kayak Tour Booking",lines:["Surname: [[]]","Number of adults: [[]]","Meeting point: the [[]]","Price per person: £[[]]"],ans:["Hartley","3 / three","harbour / harbor","45"],exp:["拼字","數字","英美拼法都可","價格"]},
  {t:"mc",instr:"Choose the correct letter, A, B or C.",items:[{stem:"What should the woman bring?",opts:["a waterproof jacket","a camera","some food"],ans:0,exp:"說要帶防水外套"}]},
  {t:"pick",instr:"Choose TWO letters, A–E.",stem:"Which TWO facts are mentioned?",opts:["seals are usually seen","the tour is on Saturday","lunch is included","children go free","parking is free"],ans:[0,1],exp:"seals、Saturday"}]),
IER("tr1","r1","The history of glass",["Glass was first made in Mesopotamia around 3500 BC.","Glassblowing was invented in the first century BC, making glass cheaper.","Today, most glass is recycled in Europe."],
 [{t:"tfng",instr:"Do the following statements agree with the information given in Reading Passage 1?\nWrite TRUE, FALSE or NOT GIVEN.",items:[{stem:"Glass was first made in Egypt.",ans:1,exp:"Mesopotamia"},{stem:"Glassblowing reduced the cost of glass.",ans:0,exp:"cheaper"},{stem:"Glass recycling began in 1970.",ans:2,exp:"沒說"}]},
  {t:"head",instr:"Reading Passage 1 has three paragraphs, A–C.\nChoose the correct heading for each paragraph from the list of headings below.",box:"List of Headings",opts:["The origins of glass","A cheaper process","Glass in the modern era","Problems with glass"],items:[{stem:"Paragraph A",ans:0},{stem:"Paragraph B",ans:1}]},
  {t:"gap",instr:"Complete the summary below.\nChoose NO MORE THAN TWO WORDS from the passage for each answer.",form:"summary",lines:["Glass first appeared in [[]] about 5,500 years ago. A new technique called [[]] later made it less expensive."],ans:["Mesopotamia","glassblowing"]}],{lettered:true}),
IW1("tw1","w1","The chart below shows the number of visitors to three museums between 2010 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.","","{}","Model answer.","說明"),
IW2("tw2","w2","Some people believe that university education should be free for everyone. To what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words.","Model answer.","說明"),
IS1("ts1","s1","Hometown","Let's talk about your hometown. Where is your hometown?","I come from Taichung.","說明"),
IS2("ts2","s2",["Describe a book you enjoyed reading.","what the book was","when you read it","what it was about","and explain why you enjoyed it."],"I'd like to talk about...","說明"),
IS3("ts3","s3","Reading","Do you think people read less than they did in the past?","I think...","說明"),
IER("tr2","r2","Bees",["Bees pollinate crops.","They communicate by dancing."],
 [{t:"wlist",instr:"Complete the summary using the list of words, A–F, below.",form:"summary",box:"",opts:["crops","dancing","singing","honey","flowers","wind"],lines:["Bees help [[]] grow and share information by [[]]."],ans:[0,1]},
  {t:"pick",instr:"Choose THREE letters, A–G.",stem:"Which THREE are mentioned?",opts:["crops","dance","honey","wax","stings","queens","flowers"],ans:[0,1,6]}]),
IS2R("ts2r","s2","Do you often read books?","Yes, quite often.","說明"),
/*TEST-END*/
  ]
});
