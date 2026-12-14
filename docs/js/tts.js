/* ===== 朗讀：優先播放預先產生的 MP3；只有沒有 MP3 的字（托福 dict7／dict8 的單字）才用瀏覽器語音 ===== */
let AUDIO_SET = null;
fetch("audio/manifest.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : []).then(a => { AUDIO_SET = new Set(a); }).catch(() => { AUDIO_SET = new Set(); });
const PLAYER = new Audio(); PLAYER.preload = "auto";
let playToken = 0;
function audioRate() { const r = store.settings.rate || 0.9; return r <= 0.7 ? 0.8 : r >= 1.1 ? 1.15 : 1; }
function fallbackSpeak(text, done) {
  // 瀏覽器語音偶爾不回報播完（iPhone 尤其常見），設一個保險時間，不能讓聽力卡在「播放中」
  let fin = false; const end = () => { if (fin) return; fin = true; clearTimeout(t); done(); };
  const t = setTimeout(end, 3000 + String(text).split(/\s+/).length * 600);
  try {
    const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = store.settings.rate || 0.9;
    u.onend = end; u.onerror = end; speechSynthesis.speak(u);
  } catch (e) { end(); }
}
/* items: [{text, voice, el?, gap?}] 依序播放；gap = 播完這句後停幾毫秒 */
function playItems(items, onEnd) {
  const token = ++playToken;
  try { speechSynthesis.cancel(); } catch (e) { }
  PLAYER.pause();
  let i = 0;
  let prevGap = 0, waited = 0;
  const next = () => {
    if (token !== playToken) return;
    if (prevGap) { const g = prevGap; prevGap = 0; setTimeout(next, g); return; }
    if (!AUDIO_SET && waited++ < 25) { setTimeout(next, 200); return; }   // MP3 清單還沒載入：最多等 5 秒，不要先用瀏覽器語音
    document.querySelectorAll(".speaking").forEach(x => x.classList.remove("speaking"));
    if (i >= items.length) { onEnd && onEnd(); return; }
    const it = items[i++]; prevGap = it.gap || 0;
    if (it.el && it.el.isConnected) it.el.classList.add("speaking");
    const name = ttsName(it.voice, it.text);
    if (AUDIO_SET && AUDIO_SET.has(name)) {
      PLAYER.src = "audio/" + name + ".mp3";
      const nx = items[i]; if (nx) { const nn = ttsName(nx.voice, nx.text); if (AUDIO_SET.has(nn)) { const pre = new Audio(); pre.preload = "auto"; pre.src = "audio/" + nn + ".mp3"; } }   // 預先載入下一句，減少停頓
      PLAYER.playbackRate = audioRate();
      // 有 MP3 的句子一律只播 MP3：載入或播放失敗就重試一次，還是不行就跳過，不改用瀏覽器語音（聲音太怪）
      // 每次嘗試各自只處理一次失敗（onerror 和 play() 失敗可能同時發生）；第二次也失敗就跳過這句
      const attempt = k => {
        let done = false;
        const fail = () => { if (done || token !== playToken) return; done = true; if (k) { next(); return; } setTimeout(() => { if (token !== playToken) return; PLAYER.src = "audio/" + name + ".mp3?r=" + Date.now(); attempt(1); }, 400); };
        PLAYER.onended = next; PLAYER.onerror = fail; PLAYER.play().catch(fail);
      };
      attempt(0);
    } else fallbackSpeak(it.text, next);
  };
  next();
}
/* 播放一個音檔（失敗重試一次，還是不行就結束，不卡住考試） */
function playFile(src, onEnd) {
  const token = ++playToken;
  try { speechSynthesis.cancel(); } catch (e) { }
  PLAYER.pause(); PLAYER.playbackRate = 1;
  const done = () => { if (token === playToken) onEnd && onEnd(); };
  const attempt = k => {
    let fin = false;
    const fail = () => { if (fin || token !== playToken) return; fin = true; if (k) { done(); return; } setTimeout(() => { if (token !== playToken) return; PLAYER.src = src + "?r=" + Date.now(); attempt(1); }, 400); };
    PLAYER.onended = done; PLAYER.onerror = fail; PLAYER.play().catch(fail);
  };
  PLAYER.src = src; attempt(0);
}
function stopReading() {
  playToken++; LPLAYING = false;   // 播放中換題：舊的播放不會再回報播完，要在這裡清掉，否則下一題會一直卡在「播放中」
  try { speechSynthesis.cancel(); } catch (e) { }
  try { PLAYER.pause(); } catch (e) { }
  reading = null;
  document.querySelectorAll(".speaking").forEach(x => x.classList.remove("speaking"));
  document.querySelectorAll('[data-act="read-all"]').forEach(b => b.innerHTML = `${I.speaker}<span>朗讀全文</span>`);
}
function speak(w) { playItems([{ text: ttsClean(w), voice: SITE_CONFIG.TTS.word }]); }
function readPassage() {
  if (reading) { stopReading(); return; }
  const X = S && getQ(S.idx); if (!X || !X.group) return;
  const els = [...document.querySelectorAll(".passage .ptext > p, .passage .ptext > .dl")];
  const items = passageSpeech(X.group).map((it, k) => Object.assign({ el: els[k] }, it)).filter(it => /[A-Za-z]/.test(it.text));
  if (!items.length) return;
  reading = { n: items.length };
  document.querySelectorAll('[data-act="read-all"]').forEach(b => b.innerHTML = `${I.stop}<span>停止</span>`);
  playItems(items, () => stopReading());
}
function readQuestion() {
  const X = S && getQ(S.idx); if (!X) return;
  const items = questionSpeech(X.q);
  if (!items.length) { toast("這題沒有英文可以念"); return; }
  playItems(items);
}
/* 聽力題：整段播放，句子之間停頓；正式考每題只能播一次。播完記 w.heard（托福正式模擬卷聽完才顯示題目） */
let LPLAYING = false;
function playListen() {
  const X = S && getQ(S.idx); if (!X || (X.q.type !== "listen" && !X.q.dictation)) return;
  const w = work(S.idx);
  if (S.blind && w.played && !(X.bank && X.bank.relisten) && !X.q.dictation) return;   // relisten 的考卷和聽寫題：正式考模式也能重聽
  if (X.q.audio) {   // 官方音檔（會考聽力）：整題一個檔，檔案裡已經念兩次
    w.played = (w.played || 0) + 1; save(true);
    const b = document.querySelector('[data-act="listen-play"]');
    if (b) { b.disabled = true; b.innerHTML = `${I.speaker}<span>播放中…</span>`; }
    LPLAYING = true; playFile(X.q.audio, () => { LPLAYING = false; w.heard = true; save(true); if (view === "quiz") rerenderKeep(); });
    return;
  }
  const items = questionSpeech(X.q).map((it, k, arr) => Object.assign({ gap: k === arr.length - 1 ? 0 : (X.q.part === 1 && k > 0 ? 900 : 600) }, it));
  w.played = (w.played || 0) + 1; save(true);
  const b = document.querySelector('[data-act="listen-play"]');
  if (b) { b.disabled = true; b.innerHTML = `${I.speaker}<span>播放中…</span>`; }
  LPLAYING = true; playItems(items, () => { LPLAYING = false; w.heard = true; save(true); if (view === "quiz") rerenderKeep(); });
}
document.addEventListener("click", e => { const b = e.target.closest('[data-act="listen-play"]'); if (b && !b.disabled) playListen(); });

/* 英檢正式模擬卷聽力：照正式考試自動連播（2026-12-14 I7）。回到前面的題目可以改答案，但不再播放（見 app.js 的 geptListenLeave）。
   進到題目 1 秒後自動播放 → 播完開始作答倒數（題目旁的小圖示）→ 時間到自動跳下一題。學生也可以自己先按「下一題」。 */
const LAUTO = { key: "", end: 0, wait: 0 };
const LAUTO_SECS = { 1: 10, 2: 8, 3: 12, 4: 12 };
function lAutoOn(X) { return !!(S && S.mock && S.blind && X && X.q.type === "listen" && !X.q.audio && /^gept/.test((X.bank && X.bank.id) || "")); }
function lAutoTick() {
  if (!S || view !== "quiz") { LAUTO.key = ""; return; }
  const i = S.idx, X = getQ(i); if (!lAutoOn(X)) { LAUTO.key = ""; return; }
  const w = work(i), key = S.id + ":" + i, now = Date.now();
  if (LAUTO.key !== key) { LAUTO.key = key; LAUTO.end = 0; LAUTO.wait = now + 1000; }
  let el = document.querySelector(".qhead .lcount");
  if (!el) { const hd = document.querySelector(".qhead"); if (!hd) return; el = document.createElement("span"); el.className = "lcount"; el.setAttribute("aria-live", "off"); hd.appendChild(el); }
  if (S.lMax == null) S.lMax = -1;
  if (i < S.lMax || w.lDone) {   // 回到前面的題目：可以改答案，但錄音不再播、不倒數、不自動跳
    el.classList.remove("low"); el.innerHTML = `${I.speaker}<b>${w.played ? "錄音已播過" : "錄音已跳過"}</b>`; return;
  }
  if (i > S.lMax) { S.lMax = i; save(true); }
  if (!w.played && !LPLAYING) { if (now >= LAUTO.wait) playListen(); el.innerHTML = `${I.speaker}<b>準備播放</b>`; return; }
  if (!w.heard) { el.innerHTML = `${I.speaker}<b>播放中</b>`; return; }
  const secs = LAUTO_SECS[X.q.part] + (/^gept-i/.test(X.bank.id) ? 2 : 0);
  if (!LAUTO.end) LAUTO.end = now + secs * 1000;
  const left = Math.max(0, Math.ceil((LAUTO.end - now) / 1000));
  el.classList.toggle("low", left <= 3);
  el.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9v4l2.5 2M9 2h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><b class="tnum">${left}</b>秒`;
  el.title = "作答時間，倒數完自動到下一題";
  if (left <= 0 && ctSpan(i)[1] + 1 < S.qs.length) { LAUTO.key = ""; gotoQ(i + 1, true); }
}
setInterval(lAutoTick, 250);
