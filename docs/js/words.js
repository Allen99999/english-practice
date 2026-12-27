/* ===== 單字的解釋、例句、單字練習的干擾選項（2026-12-27） =====
   1. 同一個字只有一份解釋：單字本和紀錄裡存的是當時的字典，顯示和出題一律換成現在的字典；變化形（kept）歸到原形（keep）。
   2. 單字練習的選項：詞性相同、中文意思不能相近；括號裡的英文例子拿掉（會洩漏答案）。
   3. 從選項加進來的字沒有句子：正確答案用填好答案的題目，其他的從題庫找一句有這個字的例句。 */

/* 這個字現在的解釋；字典沒有的照原本存的 */
function wordNow(w) {
  if (w.ph || PHR[w.k]) return PHR[w.k] ? Object.assign({}, w, { ph: true, pos: "phr.", zh: PHR[w.k].zh }) : w;
  const r = lookup(String(w.k || "")), e = r && r.entry;
  return e ? Object.assign({}, w, { k: e.w, pos: e.pos, zh: e.zh }) : w;
}
/* 一批生字：換成現在的解釋，kept 和 keep 這種合成一筆 */
function foldWords(list) {
  const m = new Map();
  list.forEach(w0 => {
    const w = wordNow(w0), o = m.get(w.k); if (!o) { m.set(w.k, w); return; }
    const c = [].concat(o.ctx || [], w.ctx || []).filter((x, i, a) => x && a.indexOf(x) === i);
    o.ctx = Array.isArray(o.ctx) || Array.isArray(w.ctx) ? c.slice(0, 3) : c[0] || "";
    ["n", "ok", "miss"].forEach(k => { if (o[k] != null || w[k] != null) o[k] = (o[k] || 0) + (w[k] || 0); });
    if (w.last || o.last) o.last = Math.max(o.last || 0, w.last || 0);
    if (w.first && o.first) o.first = Math.min(o.first, w.first);
  });
  return [...m.values()];
}
/* 某個人的單字本；舊的變化形順便併回原形 */
function vocabBook(who) {
  const VB = store.vocab[who]; if (!VB) return {};
  if (Object.keys(VB).some(k => { const v = VB[k]; return v && wordNow(v).k !== k; })) { const l = foldWords(Object.values(VB)); Object.keys(VB).forEach(k => delete VB[k]); l.forEach(w => VB[w.k] = w); if (typeof wmFold === "function") wmFold(who); }
  return VB;
}

/* ---------- 例句 ---------- */
let EXS = null;
function exIndex() {
  if (EXS) return EXS;
  EXS = Object.create(null);
  const add = t => {
    (String(t).match(/[^.!?]+[.!?]+["”’]?/g) || []).forEach(s => {
      s = s.replace(/^\s*(?:[-•*]|[A-Z][A-Za-z. ]{0,18}:)\s*/, "").replace(/__/g, "").trim(); const n = s.split(/\s+/).length;
      if (n < 5 || n > 22 || !/^["“]?[A-Z]/.test(s) || /[\[\]|#_*<>【】]|[\u3000-\u9fff]/.test(s)) return;
      (s.match(/[A-Za-z][A-Za-z'-]*[A-Za-z]/g) || []).forEach(w => { w = w.toLowerCase(); if (!EXS[w]) EXS[w] = s; });
    });
  };
  const txt = x => typeof x === "string" ? [x] : Array.isArray(x) ? x.filter(y => typeof y === "string") : [];
  BANKS.forEach(b => {
    if (b.hidden || b.fixed || b.student) return;   // 正式卷、學生專區的句子不拿出來用
    b.items.forEach(it => {
      if (it.type === "group") txt(it.passage).forEach(p => add(p.replace(/\[\[(\d+)\]\]/g, (m, n) => { const q = (it.qs || []).find(x => +x.blank === +n); return q && q.opts && q.opts[q.ans] ? q.opts[q.ans] : "___"; })));
      else if (it.type === "mc" && it.opts) txt(it.stem).forEach(p => add((p.match(/___/g) || []).length === 1 ? p.replace("___", () => it.opts[it.ans]) : p));
      else if (it.type === "listen") txt(it.script).forEach(add);
    });
  });
  return EXS;
}
/* 題庫裡有這個字（或它的變化形）的句子；找不到回傳 "" */
function exampleOf(k) {
  const X = exIndex(), w = String(k).toLowerCase(), e = w.replace(/e$/, ""), y = w.replace(/y$/, "i"), d = w + w.slice(-1);
  const f = [w, w + "s", w + "es", w + "ed", e + "ed", e + "ing", w + "ing", y + "es", y + "ed", d + "ed", d + "ing"].concat(Object.keys(IRREG).filter(x => IRREG[x] === w));
  const hit = f.find(x => X[x] && (x === w || (lookup(x) || {}).key === w)); return hit ? X[hit] : "";
}
/* 句子裡是這個字的哪一個寫法（keep → kept） */
function formIn(k, ctx) { return (String(ctx || "").match(/[A-Za-z][A-Za-z'’-]*[A-Za-z]|[A-Za-z]/g) || []).find(t => t.toLowerCase() === String(k).toLowerCase() || (lookup(t) || {}).key === k) || ""; }
/* 點選項加進來的字：是正確答案才能填進題目；填進錯的選項會變成錯的句子 */
function optionCtx(w, sess) {
  const X0 = getQ(w.q, sess); if (!X0) return "";
  const js = [w.q].concat(X0.group ? sess.qs.map((_, j) => j).filter(j => { const Y = j !== w.q && getQ(j, sess); return Y && Y.group === X0.group; }) : []);   // 文意選填：同一批選項，找正確答案是這個字的那一格
  for (const j of js) {
    const X = getQ(j, sess), q = X.q; if (!q.opts || !(q.ans in q.opts)) continue;
    const a = String(q.opts[q.ans]); if (!formIn(w.k, a)) continue;
    if (a.split(/\s+/).length >= 4 && isSent(a)) return a.slice(0, 180);
    let t = [].concat(q.stem || []).join(" ");
    if (X.group && q.blank) t = [].concat(X.group.passage || []).filter(p => typeof p === "string").flatMap(p => p.match(/[^.!?]+[.!?]*["”]?/g) || []).find(s => s.includes(`[[${q.blank}]]`)) || "";
    t = t.replace(`[[${q.blank}]]`, "___").replace(/\[\[\d+\]\]/g, "…").replace(/__(?!_)([^_]+)__/g, "$1").trim();
    if ((t.match(/_{3,}/g) || []).length === 1 && !/[\u3400-\u9fff]/.test(t)) return t.replace(/_{3,}/, () => a).slice(0, 180);
  }
  return "";
}

/* ---------- 干擾選項 ---------- */
/* 練習裡顯示的中文：拿掉有英文的括號（「床（go to bed 上床睡覺）」會洩漏答案） */
function zhPlain(zh) { return String(zh).replace(/（[^（）]*[A-Za-z][^（）]*）/g, "").replace(/^[；、\s]+|[；、\s]+$/g, "").trim() || String(zh); }
const zhParts = zh => zhPlain(zh).replace(/（[^（）]*）/g, "").split(/[；;、，,／/\s]+/).map(x => x.replace(/^(?:使|被|把|令人|感到)(?=.{2})/, "").replace(/(?:的|地|於|…)+$/, "")).filter(Boolean);
/* 意思一樣、字不一樣的中文（字面比對抓不到的） */
const ZH_SYN = `高興 快樂 開心 愉快 欣喜 喜悅|難過 傷心 悲傷 悲痛 沮喪|生氣 憤怒 惱火 發怒 氣憤|害怕 恐懼 驚恐 驚嚇 畏懼|漂亮 美麗 好看 優美 美|聰明 智慧 明智 機靈|立刻 馬上 立即 即刻 迅速 快速 很快|開始 著手 展開 發起 啟動|結束 終止 停止 完成 中止 中斷|幫助 協助 援助 支援 支持 輔助|重要 關鍵 必要 不可或缺 主要 至關重要 首要|巨大 龐大 大 廣大 宏偉 大量|小 微小 細小 迷你|增加 上升 提高 提升 增長 成長 加強 增強|減少 降低 下降 縮小 縮減 衰退 減輕|選擇 挑選 選拔 選|困難 艱難 棘手 艱辛 艱鉅|簡單 容易 輕鬆|工作 職業 職位 任務 差事|老師 教師 講師 教授|小孩 孩子 兒童 嬰兒|看 看見 觀看 注視 凝視 觀察|說 說話 談話 告訴 講 表達 陳述 敘述|想 認為 思考 考慮 相信 以為|買 購買 採購|得到 獲得 取得 收到 接收 贏得|給 提供 供應 給予 授予|修理 修復 維修 修補|破壞 損壞 毀壞 摧毀 損害 傷害|保護 防護 保衛 保存 保留 保持 維持 維護 持續 繼續|改變 變化 轉變 改造 調整 修改 更改|危險 風險 冒險 威脅|安全 保全 安穩|奇怪 怪異 古怪 陌生 不尋常|著名 有名 知名 傑出 卓越|便宜 平價 廉價|昂貴 貴 高價|錯誤 失誤 過失 缺點 缺陷|正確 準確 精確 精準|目標 目的 意圖 宗旨|結果 後果 成果 效果 影響|原因 理由 緣故|方法 方式 辦法 途徑 手段|地方 地點 場所 位置 場地|房子 住宅 家 住所 房屋|商店 店 店鋪 商場|公司 企業 商行|顧客 客人 客戶 旅客 遊客|旅行 旅程 旅遊 行程 航行|路 道路 街道 公路 大街|生病 疾病 疾患 病 不適|醫生 醫師|藥 藥物 藥品|城市 都市 城鎮|朋友 夥伴 同伴 伙伴|拒絕 婉拒 否認 回絕|同意 贊成 贊同 批准 允許 准許 許可|禁止 阻止 防止 妨礙 阻礙|討厭 厭惡 憎恨 恨|喜歡 喜愛 愛 熱愛 偏好|平靜 冷靜 安靜 寧靜|疲累 疲倦 筋疲力盡 累|有趣 好玩 好笑 滑稽 幽默|仔細 小心 謹慎|明顯 清楚 清晰 顯著|通常 經常 常常 時常 往往 一般|偶爾 有時候 有時|幾乎 差不多 將近 大約|可能 也許 或許 大概|丟 投擲 扔 拋|拿 帶 攜帶 帶來 搬運 運送|連接 連結 結合 聯合 合併|分開 分離 區分 隔離|調查 研究 檢查 審查 探索 探究|建造 建設 建立 創立 創建|製造 生產 產生 創造|垃圾 廢棄物 廢物|金錢 錢 資金 現金|費用 價格 花費 成本 開銷|會議 集會 聚會|比賽 競賽 競爭|打 擊 敲 撞 打擊|推 拉|出現 露面 浮現|消失 不見 滅絕|勇敢 大膽 英勇|誠實 坦白 真誠 誠懇|嚴格 嚴厲 嚴肅 嚴重|古老 老舊 古代 老 舊|豐富 充足 充沛 足夠|缺乏 不足 短缺 稀少 罕見|討論 爭論 辯論 商量|抱怨 投訴 申訴|道歉 抱歉 對不起|記得 記住 回憶 想起|教 教導 指導 訓練 培訓|容器 箱子 盒子|船 小船 輪船|男子 男人 男生|女子 女人 女生`.split("|").map(g => new Set(g.split(" ")));
const ZH_COMMON = "不人大小上下一有無心力物品者員家地方學生子出來去到成為個";
function zhNear(a, b) {
  const A = zhParts(a), B = zhParts(b);
  return A.some(x => B.some(y => {
    if (x === y || x.includes(y) || y.includes(x)) return true;
    for (let i = 0; i + 1 < x.length; i++) if (y.includes(x.slice(i, i + 2))) return true;
    if (x.length < 3 && y.length < 3 && [...x].some(c => y.includes(c) && !ZH_COMMON.includes(c))) return true;
    return ZH_SYN.some(g => g.has(x) && g.has(y));
  }));
}
const posSet = p => String(p || "").split(/[/、]/).map(x => x.trim().replace(/\.$/, "")).filter(Boolean);
/* 先從同一份考卷／同一批生字（pool）挑，不夠再從字典挑；同開頭字母的優先（不然開頭字母一看就知道答案）。詞性一定要相同、意思不能相近 */
let DIS_L = null;   // 可以當選項的字：人名、地名、縮寫、錯誤拼法、中文裡有英文的不用
function distractors(k, field, n, ph, pool) {
  const me = ph ? PHR[k] : DICT[k], P = posSet(ph ? "phr." : me && me.pos), zh0 = me ? me.zh : "";
  if (!DIS_L) { const ok = e => e.pos && e.pos !== "×" && !/人名|地名|城市）|國家）|縮寫/.test(e.zh) && !/[A-Za-z]/.test(zhPlain(e.zh)), mk = e => ({ w: e.w, zh: e.zh, pos: e.pos, P: posSet(e.pos) });
    DIS_L = { w: Object.values(DICT).filter(e => e.w.length > 2 && e.w[0] >= "a" && ok(e)).map(mk), p: PHRASES.map(e => mk({ w: e.k, zh: e.zh, pos: "phr." })) }; }
  const inPool = new Set(ph ? [] : (pool || []).map(w => (lookup(w) || {}).key)), all = shuffle(DIS_L[ph ? "p" : "w"]), mine = all.filter(e => inPool.has(e.w));
  const same = e => e.P[0] === P[0] || !P.length, L = e => e.w[0] === k[0];
  const order = [mine, all].flatMap(A => { const s = A.filter(same); return [s.filter(L), s.filter(e => !L(e))]; }).concat(all.filter(e => e.P.some(x => P.includes(x))), all).flat();   // 介系詞、連接詞這種字少的才會用到最後兩組
  const out = [], zhs = [zh0], seen = new Set([k]);
  for (const e of order) { if (out.length >= n) break; if (seen.has(e.w) || zhs.some(z => z && zhNear(z, e.zh))) continue; seen.add(e.w); zhs.push(e.zh); out.push({ w: e.w, zh: zhPlain(e.zh), pos: e.pos }); }
  return out;
}
