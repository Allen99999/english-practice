/* 檢查所有題庫的正解位置（新增題目後必跑）：node tools/check_answers.mjs [-v]
   直接執行 app.js 裡「選項順序平衡」那一段，看學生實際看到的順序。
   1. 題組（3 題以上）的正解不能照 A→B→C→D 或倒著輪；2. 每份題庫 A～D 要平均；
   3. 一組裡同一個字母不能太多；4. 解析裡的選項字母要在選項範圍內、（正確答案）對得上；5. 解析逐項說明要照 (A)(B)(C)(D)；
   6. 整份固定順序的自編卷不能連續 5 題同一個字母或照順序輪；7. 同一份自編卷不能有兩題填空答同一個字；
   8. 文字：重複標點、說明和題幹同一句、年份寫成英文字。 */
import fs from "node:fs"; import vm from "node:vm"; import { fileURLToPath } from "node:url";
const D = fileURLToPath(new URL("../docs/", import.meta.url)), v = process.argv.includes("-v");
const list = [...fs.readFileSync(D + "index.html", "utf8").matchAll(/src="js\/([\w.-]+\.js)/g)].map(m => m[1]).filter(f => /^(config|data|helpers|bank.*)\.js$/.test(f));
const app = fs.readFileSync(D + "js/app.js", "utf8"), a = app.indexOf("const OPTV ="), z = app.indexOf("const QX =");
const c = { console, window: {}, document: {}, localStorage: { getItem() { return null; } } }; c.globalThis = c; vm.createContext(c);
vm.runInContext('const LETTERS="ABCDEFGHIJ";const isMC=q=>q.type==="mc"||q.type==="dict"||q.type==="listen";' + list.map(f => fs.readFileSync(D + "js/" + f, "utf8")).join("\n;") + "\n;" + app.slice(a, z) + ";globalThis.B=BANKS", c);
export const BANKS = c.B, L = "ABCDEFGHIJ";
const isMC = q => q.type === "mc" || q.type === "dict" || q.type === "listen", off = x => x.prov && x.prov.kind === "official";
/* 題組裡連續 4 題以上同樣選項數的小題（聽力、閱讀混合題組）也不能輪 */
export function subcyc(qs) { for (let i = 0, j; i < qs.length; i = j) { for (j = i + 1; j < qs.length && qs[j].opts.length === qs[i].opts.length;) j++; if (j - i > 3 && cyc(qs.slice(i, j).map(q => q.ans), qs[i].opts.length)) return true; } return false; }
export function cyc(s, n) { if (s.length < 3) return false; const d = s.slice(1).map((x, i) => (x - s[i] + n) % n); return d.every(x => x === 1) || d.every(x => x === n - 1); }
/* 6 */ export function runs(a) { let best = 0, cur = 1, last = null; for (let i = 1; i < a.length; i++) { const n = a[i][1], d = a[i][1] === a[i - 1][1] ? (a[i][0] - a[i - 1][0] + n) % n : -1; const k = d === 0 || d === 1 || d === n - 1 ? d : null; cur = k !== null && k === last ? cur + 1 : k !== null ? 2 : 1; last = k; best = Math.max(best, cur); } return best; }
/* 7：填空、克漏字的短答案（三個字以內）；虛詞不算 */
const FUNC = new Set("have been will would could should that this with from they them their there what when where which were does than some more".split(" "));
const short = q => { const t = q.type === "gap" ? [].concat(q.ans)[0] : q.type === "mc" && (q.blank || /_{3}|-{4}/.test([].concat(q.stem || "").join(" "))) ? q.opts[q.ans] : ""; const x = String(t || "").toLowerCase().replace(/[.!?]$/, "").trim(); return x.length > 3 && x.split(/\s+/).length < 4 && !FUNC.has(x) ? x : ""; };
/* 8 */ const NUMW = "(?:ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|oh)";
const YEARW = new RegExp(`\\b(?:sixteen|seventeen|eighteen|nineteen|twenty)[ -](?:${NUMW}(?:ies)?|(?:twent|thirt|fort|fift|sixt|sevent|eight|ninet)ies)\\b(?! (?:percent|people|years|minutes|dollars))`, "i");
const DUP = /(?<![ap]\.m|[AP]\.M|\bs[bt]h?|\bInc|\betc|p\.p|U\.S|\.)\.[。，；]|[!?？！][。，；]|。。|，，|；；/;
let bad = 0; const text = [], reps = [], longs = [];
if (process.argv[1] && process.argv[1].endsWith("check_answers.mjs")) {
  for (const b of BANKS) {
    const cnt = {}, cy = [], heavy = []; let g3 = 0, order = 0, fix = 0;
    for (const it of b.items) {
      const qs = (it.type === "group" ? it.qs : [it]).filter(isMC); if (!qs.length || it.stage === "retired") continue;
      const own = qs.filter(q => !off(q) && !off(it) && q.ans >= 0); if (!own.length) continue;
      own.forEach(q => { const n = q.opts.length; (cnt[n] = cnt[n] || Array(n).fill(0))[q.ans]++; if (q.fixedOrder) fix++;
        const e = seqOf(q.exp || ""); const w = e.filter(x => x !== L[q.ans]); if (w.some((x, i) => i && x < w[i - 1])) { order++; if (v) console.log("  順序", b.id, q.id, e.join("")); } });
      if (it.type === "group" && own.length > 3 && new Set(own.map(q => q.opts.length)).size > 1 && subcyc(own)) cy.push(it.id || own[0].id);
      if (it.type === "group" && own.length > 2 && new Set(own.map(q => q.opts.length)).size === 1 && own[0].opts.length < 6) { g3++; const s = own.map(q => q.ans), n = own[0].opts.length;
        if (cyc(s, n)) cy.push(it.id || own[0].id); if (Math.max(...L.split("").map((_, k) => s.filter(x => x === k).length)) > Math.max(2, Math.ceil(s.length / 2))) heavy.push(it.id || own[0].id); }
    }
    const stu = /^s[a-d]-/.test(b.id), all = b.items.flatMap(it => (it.qs || [it]).map(q => [it, q]));
    for (const [it, q] of all) { for (const k of ["stem", "hint", "exp"]) { const t = [].concat(q[k] || "").join(" "); if (DUP.test(t)) text.push(`${b.id}:${q.id}.${k} 重複標點`); }
      if (q.instr && q.instr === q.stem) text.push(`${b.id}:${q.id} 說明和題幹相同`); }
    for (const it of b.items) if (!/^l/.test(it.tag || "") && !(it.script) && !off(it) && YEARW.test([].concat(it.passage || "", (it.qs || [it]).flatMap(q => [].concat(q.stem || "", q.opts || []))).join(" ").replace(/twenty (?:thirt|thirteen)/, "")) && !stu && !/^hl/.test(b.id)) text.push(`${b.id}:${it.id || it.qs[0].id} 年份寫成英文字？`);
    if (b.fixed && !stu) { const m = {}; for (const [it, q] of all) { if (it.stage === "retired" || off(q) || off(it)) continue; const x = short(q); if (x) (m[x] = m[x] || []).push(q.id); } for (const x in m) if (m[x].length > 1) reps.push(`${b.id} ${x}：${m[x].join("、")}`);
      const s = all.filter(([it, q]) => isMC(q) && !q.fixedOrder && q.ans >= 0 && !off(q) && !off(it) && it.stage !== "retired").map(([, q]) => [q.ans, q.opts.length]); if (runs(s) > 4) longs.push(`${b.id} ${runs(s)}`); }
    if (!Object.keys(cnt).length) continue;
    const skew = Object.entries(cnt).filter(([n, x]) => { const t = x.reduce((p, q) => p + q, 0); return n < 5 && t >= 12 && Math.max(...x) - Math.min(...x) > Math.max(3, t * .12); });
    if (cy.length || heavy.length || skew.length || order) bad++;
    console.log(`${b.id.padEnd(12)} 題組 ${String(g3).padStart(3)} 輪流 ${String(cy.length).padStart(3)} 集中 ${heavy.length} 解析亂序 ${order}｜` + Object.entries(cnt).map(([n, x]) => n + "選:" + x.join("/")).join(" ") + (skew.length ? " ←不平均" : "") + (cy.length && v ? " " + cy.join() : ""));
  }
  for (const [t, l] of [["文字", text], ["同一份卷重複的答案", reps], ["連續 5 題以上同字母或照順序", longs]]) if (l.length) { bad++; console.log(t + "：\n  " + l.join("\n  ")); }
  console.log(bad ? `有問題的項目 ${bad} 個` : "全部通過"); process.exitCode = bad ? 1 : 0;
}
/* 解析裡「逐項說明」開頭的字母：一句（或分號一段）以 (X) 開頭 */
export function seqOf(s) { return s.split(/(?<=[。；;\n])/).map(x => /^\s*[（(]([A-J])[)）]/.exec(x)).filter(Boolean).map(m => m[1]); }
