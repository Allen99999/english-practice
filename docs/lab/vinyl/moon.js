/* 半月版面：沒有唱片機，唱片自己轉 */
let MN_I = 0, MN_ART = vnArtId(), MN_VIEW = "browse", MN_SW = Promise.resolve(), MN_UNW = null;
const mnQ = s => document.querySelector(s), MN_N = VN_CATS.length;
const MN_SP = vnSpinner(() => mnQ("#disc .vd-rot"));
/* 給 vnWireTracks 用的「假唱片機」 */
const MN_DECK = {
  band(n) { const d = mnQ("#disc .vd"); if (!d) return; if (n) d.dataset.band = n; else delete d.dataset.band; },
  arm() { },
  play(level, ms) { MN_DECK.band(level); MN_SP.spin(ms); }
};
mnQ("#pv").innerHTML = VN_ICO.prev; mnQ("#nx").innerHTML = VN_ICO.next; mnQ("#go").innerHTML = VN_ICO.play + "開始播放";
function mnType() {
  const c = VN_CATS[MN_I], b = document.body.style;
  b.setProperty("--bg", c.bg); b.setProperty("--ink", c.ink); b.setProperty("--acc", c.acc);
  mnQ("#type").innerHTML = `<p>No.0${MN_I + 1} / 0${MN_N}</p><h1 style="--fs:${Math.min(16, 96 / c.en.length).toFixed(1)}vw">${vnEsc(c.en)}</h1><div><b>${vnEsc(c.zh)}</b><span>${vnEsc(c.desc)}</span></div>`;
}
function mnPick(k) {
  if (MN_VIEW !== "browse") return;
  const dir = k > MN_I || (MN_I === MN_N - 1 && k === 0) ? 1 : -1; MN_I = (k + MN_N) % MN_N; mnType();
  MN_SW = vnSwap(mnQ("#disc"), dir, () => mnQ("#disc").innerHTML = vnDisc(VN_CATS[MN_I], MN_I, MN_ART), { dx: 40, dy: 0 });
}
function mnEnter() {
  if (MN_VIEW !== "browse") return; MN_VIEW = "tracks";
  MN_SW.then(() => {
    document.body.classList.add("play");
    setTimeout(() => MN_SP.spin(9000), vnReduce() ? 0 : 700);
    const c = VN_CATS[MN_I], t = mnQ("#tracks");
    t.innerHTML = `<div class="mn-th"><h2>${vnEsc(c.en)}</h2><span>${vnEsc(c.zh)}</span><button class="mn-back" type="button" id="back">${VN_ICO.back}換唱片</button></div>${vnTracksHTML(c)}`;
    t.hidden = false; MN_UNW = vnWireTracks(t, MN_DECK); mnQ("#back").onclick = mnBack;
  });
}
function mnBack() {
  MN_UNW && MN_UNW(); MN_DECK.band(0);
  mnQ("#tracks").hidden = true;
  MN_SP.stop(true, () => { });
  document.body.classList.remove("play"); MN_VIEW = "browse";
}
mnQ("#pv").onclick = () => mnPick(MN_I - 1); mnQ("#nx").onclick = () => mnPick(MN_I + 1); mnQ("#go").onclick = mnEnter;
document.addEventListener("keydown", e => {
  if (MN_VIEW !== "browse") { if (e.key === "Escape") mnBack(); return; }
  if (e.key === "ArrowRight") mnPick(MN_I + 1); else if (e.key === "ArrowLeft") mnPick(MN_I - 1); else if (e.key === "Enter") mnEnter();
});
vnArtPicker(mnQ("#pick"), MN_ART, id => { MN_ART = id; mnQ("#disc").innerHTML = vnDisc(VN_CATS[MN_I], MN_I, id); });
mnType(); mnQ("#disc").innerHTML = vnDisc(VN_CATS[0], 0, MN_ART);
