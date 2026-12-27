/* ===== 單字查詢 ===== */
const DICT = Object.create(null);
(DICT_RAW + "\n" + (typeof DICT_RAW2 === "string" ? DICT_RAW2 : "") + "\n" + (typeof DICT_RAW3 === "string" ? DICT_RAW3 : "") + "\n" + (typeof DICT_RAW4 === "string" ? DICT_RAW4 : "") + "\n" + (typeof DICT_RAW5 === "string" ? DICT_RAW5 : "") + "\n" + (typeof DICT_RAW6 === "string" ? DICT_RAW6 : "") + "\n" + (typeof DICT_RAW7 === "string" ? DICT_RAW7 : "") + "\n" + (typeof DICT_RAW8 === "string" ? DICT_RAW8 : "") + "\n" + (typeof DICT_RAW9 === "string" ? DICT_RAW9 : "") + "\n" + (typeof DICT_RAW10 === "string" ? DICT_RAW10 : "") + "\n" + (typeof DICT_RAW11 === "string" ? DICT_RAW11 : "") + "\n" + (typeof DICT_RAW12 === "string" ? DICT_RAW12 : "") + "\n" + (typeof DICT_RAW13 === "string" ? DICT_RAW13 : "")).trim().split("\n").forEach(l => {
  const [w, pos, zh] = l.split("|");
  if (w && !DICT[w]) DICT[w] = { w, pos, zh };
});

/* 字典只收原形，一個字一份解釋；不規則變化在這裡對回原形（其他的在 data.js 的 IRREG） */
Object.assign(IRREG, { became: "become", meant: "mean", geese: "goose", elves: "elf", bookshelves: "bookshelf", scarves: "scarf", froze: "freeze", frozen: "freeze", drank: "drink", drunk: "drink", threw: "throw", thrown: "throw", gentlemen: "gentleman", loaves: "loaf", overslept: "oversleep", laid: "lay", fled: "flee", midwives: "midwife", overcame: "overcome", overtook: "overtake", overtaken: "overtake", rewrote: "rewrite", rewritten: "rewrite", sped: "speed", withdrew: "withdraw", withdrawn: "withdraw", risen: "rise", dealt: "deal", hung: "hang", calves: "calf", halves: "half", shrank: "shrink", shrunk: "shrink", sank: "sink", sunk: "sink", misled: "mislead", rebuilt: "rebuild", sung: "sing" });

function normWord(s) {
  return s.toLowerCase().replace(/[’]/g, "'").replace(/^[^a-z]+|[^a-z'-]+$/g, "").replace(/'s$/, "").replace(/s'$/, "s");
}

const BR_US = { aluminium: "aluminum", fibre: "fiber", calibre: "caliber", gelatine: "gelatin", sombre: "somber", lustre: "luster", sabre: "saber", judgement: "judgment", sceptic: "skeptic", sceptical: "skeptical", plough: "plow", cosy: "cozy", grey: "gray", tyre: "tire", mould: "mold", mouldy: "moldy", woollen: "woolen", pyjamas: "pajamas", cheque: "check", kerb: "curb", storey: "story", manoeuvre: "maneuver", jewellery: "jewelry", practise: "practice", licence: "license", defence: "defense", offence: "offense", pretence: "pretense", ageing: "aging", enrol: "enroll", fulfil: "fulfill", programme: "program", gaol: "jail" };
function brToUs(t) {
  const out = [];
  if (BR_US[t]) out.push(BR_US[t]);
  const rules = [[/our(s|ed|ing|ite|ful|able|hood|er|ers)?$/, "or$1"], [/our(?=[a-z])/, "or"], [/tre(s)?$/, "ter$1"], [/is(e|es|ed|ing|ation|ations|er|ers)$/, "iz$1"], [/ys(e|es|ed|ing)$/, "yz$1"],
    [/([aeiou])ll(ed|ing|er|ers)$/, "$1l$2"], [/ogue$/, "og"], [/ence$/, "ense"], [/mme(s)?$/, "m$1"]];
  for (const [re, rep] of rules) if (re.test(t)) out.push(t.replace(re, rep));
  return out;
}

/* 回傳 {key, entry, base} 或 null */
function lookup(raw) {
  const w = normWord(raw);
  if (!w || w.length < 2 || STOP.has(w)) return null;
  const tries = [w];
  if (IRREG[w]) tries.push(IRREG[w]);
  const add = x => { if (x && x.length > 1) tries.push(x); };
  if (w.endsWith("ies")) add(w.slice(0, -3) + "y");
  if (w.endsWith("ied")) add(w.slice(0, -3) + "y");
  if (w.endsWith("s")) add(w.slice(0, -1));   // 先去 s 再去 es：fires→fire（不是 fir）
  if (w.endsWith("es")) add(w.slice(0, -2));
  const cvc = x => /(^|[^aeiou])[aeiou][^aeiouwxy]$/.test(x);   // hoped、hoping 是 hope（hop 會寫成 hopped）
  if (w.endsWith("ed")) { if (cvc(w.slice(0, -2))) add(w.slice(0, -1)); add(w.slice(0, -2)); add(w.slice(0, -1)); if (/(.)\1ed$/.test(w)) add(w.slice(0, -3)); }
  if (w.endsWith("ing")) { if (cvc(w.slice(0, -3))) add(w.slice(0, -3) + "e"); add(w.slice(0, -3)); add(w.slice(0, -3) + "e"); if (/(.)\1ing$/.test(w)) add(w.slice(0, -4)); }
  if (w.endsWith("er")) { add(w.slice(0, -2)); [w.slice(0, -1), /(.)\1er$/.test(w) ? w.slice(0, -3) : ""].forEach(x => { if (x && DICT[x] && /^adj/.test(DICT[x].pos)) add(x); }); }   // larger→large、bigger→big（只收形容詞，liver 不能查成 live）
  if (w.endsWith("ly")) add(w.slice(0, -2));
  if (w.endsWith("est")) { add(w.slice(0, -3)); add(w.slice(0, -2)); if (/(.)\1est$/.test(w)) add(w.slice(0, -4)); }
  if (w.endsWith("iest")) add(w.slice(0, -4) + "y");
  if (w.endsWith("ier")) add(w.slice(0, -3) + "y");
  for (const t of tries) if (DICT[t]) return { key: t, entry: DICT[t], surface: w };
  // 英式拼法（雅思）：colour→color、centre→center、organise→organize、traveller→traveler…，找不到才試
  for (const t of tries) for (const u of brToUs(t)) if (DICT[u]) return { key: u, entry: DICT[u], surface: w };
  return { key: w, entry: null, surface: w };
}
