/* 復古點唱機版面 */
let RT_SW = Promise.resolve(), RT_I = 0, RT_ART = vnArtId(), RT_VIEW = "browse", RT_BUSY = false, RT_PT = 0, RT_UNW = null;
const rtQ = s => document.querySelector(s);
rtQ("#deck").innerHTML = vnDeckHTML("wood", "APX · LIFE RECORDS");
const RT_DECK = vnDeck(rtQ("#deck"));
function rtCode(k) { return "AB"[k % 2] + (Math.floor(k / 2) + 1); }
function rtStrips() {
  rtQ("#strips").innerHTML = VN_CATS.map((c, k) => `<button class="rt-strip" type="button" role="option" data-k="${k}" style="--c1:${c.vinyl};--c2:${c.acc2}"><span class="rt-n">${rtCode(k)}</span><span class="rt-t"><b>${vnEsc(c.en)}</b><small>${vnEsc(c.zh)}・9 首</small></span></button>`).join("");
  rtQ("#strips").querySelectorAll(".rt-strip").forEach(b => b.onclick = () => rtPick(+b.dataset.k));
  rtMark();
}
function rtMark() {
  rtQ("#strips").querySelectorAll(".rt-strip").forEach((b, k) => b.setAttribute("aria-selected", k === RT_I ? "true" : "false"));
  rtQ("#code").textContent = rtCode(RT_I);
}
function rtPick(k) {
  if (RT_BUSY || RT_VIEW !== "browse" || k === RT_I) return;
  const dir = k > RT_I ? 1 : -1; RT_I = k; rtMark(); RT_BUSY = true;
  RT_SW = vnSwap(RT_DECK.slot, dir, () => RT_DECK.set(vnDisc(VN_CATS[k], k, RT_ART)), { dx: 0, dy: -40 }).then(() => { RT_BUSY = false; });
}
function rtPlaying(ms) { document.body.classList.add("playing"); clearTimeout(RT_PT); RT_PT = setTimeout(() => document.body.classList.remove("playing"), ms); }
function rtEnter() {
  if (RT_VIEW !== "browse") return; RT_VIEW = "tracks";
  RT_SW.then(rtEnter2);
}
function rtEnter2() {
  RT_BUSY = true;
  RT_DECK.start(9000); rtPlaying(10500);
  setTimeout(() => {
    const c = VN_CATS[RT_I], t = rtQ("#tracks");
    t.innerHTML = `<div class="rt-box-top"><span>${rtCode(RT_I)}・SIDE A & B</span><span>選一首開始</span></div><div class="rt-tin"><div class="rt-th"><h2>${vnEsc(c.en)}</h2><span>${vnEsc(c.zh)}</span><button class="rt-back" type="button" id="back">${VN_ICO.back}換唱片</button></div>${vnTracksHTML(c)}</div>`;
    rtQ("#box").hidden = true; t.hidden = false;
    t.querySelectorAll(".vt-tr").forEach(b => b.addEventListener("click", () => rtPlaying(8800)));
    RT_UNW = vnWireTracks(t, RT_DECK);
    rtQ("#back").onclick = rtBack; RT_BUSY = false;
  }, vnReduce() ? 0 : 1000);
}
function rtBack() {
  RT_UNW && RT_UNW(); RT_DECK.end(); document.body.classList.remove("playing");
  rtQ("#tracks").hidden = true; rtQ("#box").hidden = false; RT_VIEW = "browse";
}
rtQ("#go").onclick = rtEnter;
document.addEventListener("keydown", e => {
  if (RT_VIEW !== "browse") { if (e.key === "Escape") rtBack(); return; }
  if (e.key === "ArrowRight" || e.key === "ArrowDown") rtPick((RT_I + 1) % VN_CATS.length);
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") rtPick((RT_I + VN_CATS.length - 1) % VN_CATS.length);
  else if (e.key === "Enter") rtEnter();
});
vnArtPicker(rtQ("#pick"), RT_ART, id => { RT_ART = id; RT_DECK.set(vnDisc(VN_CATS[RT_I], RT_I, id)); });
rtStrips(); RT_DECK.set(vnDisc(VN_CATS[0], 0, RT_ART));
