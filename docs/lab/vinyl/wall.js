/* 唱片牆版面 */
let WL_ART = vnArtId(), WL_I = -1, WL_UNW = null;
const wlQ = s => document.querySelector(s);
wlQ("#deck").innerHTML = vnDeckHTML("silver", "APX · LIFE");
const WL_DECK = vnDeck(wlQ("#deck"));
function wlGrid() {
  wlQ("#grid").innerHTML = VN_CATS.map((c, k) => `<button class="wl-it" type="button" data-k="${k}"><i class="wl-pin"></i>${vnDisc(c, k, WL_ART)}<span class="wl-cap"><b>${vnEsc(c.en)}</b><small>${vnEsc(c.zh)}</small></span></button>`).join("");
  wlQ("#grid").querySelectorAll(".wl-it").forEach(b => b.onclick = () => wlOpen(+b.dataset.k));
}
function wlOpen(k) {
  if (WL_I >= 0) return; WL_I = k;
  const c = VN_CATS[k], src = wlQ(`.wl-it[data-k="${k}"] .vd`).getBoundingClientRect();
  document.body.style.setProperty("--acc", c.acc);
  WL_DECK.set(vnDisc(c, k, WL_ART));
  wlQ("#tracks").innerHTML = `<div class="wl-th"><h2>${vnEsc(c.en)}</h2><span>${vnEsc(c.zh)}</span><button class="wl-back" type="button" id="back">${VN_ICO.back}回到牆上</button></div>${vnTracksHTML(c)}`;
  const ov = wlQ("#ov"); ov.classList.remove("out"); ov.hidden = false;
  WL_UNW = vnWireTracks(wlQ("#tracks"), WL_DECK); wlQ("#back").onclick = wlClose;
  /* FLIP：唱片從牆上的位置飛到唱盤 */
  const dst = WL_DECK.slot.getBoundingClientRect();
  if (!vnReduce()) {
    const s = src.width / dst.width;
    WL_DECK.slot.animate([{ transform: `translate(${src.left - dst.left}px,${src.top - dst.top}px) scale(${s})`, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], { duration: 700, easing: "cubic-bezier(.3,.75,.2,1)" });
  }
  setTimeout(() => WL_DECK.start(9000), vnReduce() ? 0 : 750);
}
function wlClose() {
  if (WL_I < 0) return;
  WL_UNW && WL_UNW();
  WL_DECK.end(() => { });
  const ov = wlQ("#ov"); ov.classList.add("out");
  setTimeout(() => { ov.hidden = true; WL_I = -1; }, vnReduce() ? 0 : 300);
}
document.addEventListener("keydown", e => { if (e.key === "Escape") wlClose(); });
vnArtPicker(wlQ("#pick"), WL_ART, id => { WL_ART = id; wlGrid(); });
wlGrid();
