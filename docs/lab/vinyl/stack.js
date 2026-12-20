/* 唱片堆版面 */
let ST_I = 0, ST_ART = vnArtId(), ST_VIEW = "browse", ST_UNW = null;
const stQ = s => document.querySelector(s), ST_N = VN_CATS.length;
stQ("#deck").innerHTML = vnDeckHTML("wood", "APX · LIFE");
const ST_DECK = vnDeck(stQ("#deck"));
stQ("#go").innerHTML = VN_ICO.play + "放上唱盤";
function stPile() {
  stQ("#pile").innerHTML = VN_CATS.map((c, k) => `<div class="st-card" data-k="${k}">${vnDisc(c, k, ST_ART)}</div>`).join("");
  stLay();
}
function stLay() {
  const c = VN_CATS[ST_I];
  document.body.style.setProperty("--acc", c.acc); document.body.style.setProperty("--ui", c.ui);
  stQ("#pile").querySelectorAll(".st-card").forEach(el => {
    const o = (+el.dataset.k - ST_I + ST_N) % ST_N;
    el.dataset.o = o; el.classList.toggle("far", o > 3); el.style.transform = ""; el.style.zIndex = "";
    el.setAttribute("aria-hidden", o ? "true" : "false");
  });
  stQ("#info").innerHTML = `<p>No.0${ST_I + 1} / 0${ST_N}</p><h1>${vnEsc(c.en)}</h1><b>${vnEsc(c.zh)}</b><span>${vnEsc(c.desc)}</span>`;
}
/* 最上面那張往旁邊飛走、放到最底下 */
function stNext(dir = 1) {
  if (ST_VIEW !== "browse") return;
  const top = stQ(`.st-card[data-o="0"]`);
  if (vnReduce() || !top) { ST_I = (ST_I + 1) % ST_N; stLay(); return; }
  top.classList.remove("drag");
  top.animate([{ transform: top.style.transform || "none" }, { transform: `translateX(${dir * 120}%) rotate(${dir * 14}deg)`, opacity: 0 }], { duration: 320, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" })
    .onfinish = () => { top.getAnimations().forEach(a => a.cancel()); ST_I = (ST_I + 1) % ST_N; stLay(); };
}
/* 拖曳 */
let stX = null, stDx = 0;
stQ("#pile").addEventListener("pointerdown", e => { const t = e.target.closest('.st-card[data-o="0"]'); if (!t || ST_VIEW !== "browse") return; stX = e.clientX; stDx = 0; t.classList.add("drag"); t.setPointerCapture(e.pointerId); });
stQ("#pile").addEventListener("pointermove", e => { if (stX == null) return; stDx = e.clientX - stX; const t = stQ('.st-card[data-o="0"]'); t.style.transform = `translateX(${stDx}px) rotate(${stDx / 30}deg)`; });
stQ("#pile").addEventListener("pointerup", () => {
  if (stX == null) return; stX = null; const t = stQ('.st-card[data-o="0"]');
  if (Math.abs(stDx) > 70) stNext(Math.sign(stDx)); else { t.classList.remove("drag"); t.style.transform = ""; }
});
function stEnter() {
  if (ST_VIEW !== "browse") return; ST_VIEW = "tracks";
  const c = VN_CATS[ST_I], src = stQ('.st-card[data-o="0"] .vd').getBoundingClientRect();
  stQ("#browse").hidden = true; stQ("#play").hidden = false;
  ST_DECK.set(vnDisc(c, ST_I, ST_ART));
  stQ("#tracks").innerHTML = `<div class="st-th"><h2>${vnEsc(c.en)}</h2><span>${vnEsc(c.zh)}</span><button class="st-back" type="button" id="back">${VN_ICO.back}回唱片堆</button></div>${vnTracksHTML(c)}`;
  ST_UNW = vnWireTracks(stQ("#tracks"), ST_DECK); stQ("#back").onclick = stBack;
  const dst = ST_DECK.slot.getBoundingClientRect();
  if (!vnReduce()) ST_DECK.slot.animate([{ transform: `translate(${src.left - dst.left}px,${src.top - dst.top}px) scale(${src.width / dst.width})`, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], { duration: 650, easing: "cubic-bezier(.3,.75,.2,1)" });
  setTimeout(() => ST_DECK.start(9000), vnReduce() ? 0 : 700);
  scrollTo({ top: 0 });
}
function stBack() {
  ST_UNW && ST_UNW(); ST_DECK.end(() => { });
  stQ("#play").hidden = true; stQ("#browse").hidden = false; ST_VIEW = "browse";
}
stQ("#skip").onclick = () => stNext(1); stQ("#go").onclick = stEnter;
document.addEventListener("keydown", e => {
  if (ST_VIEW !== "browse") { if (e.key === "Escape") stBack(); return; }
  if (e.key === "ArrowRight") stNext(1); else if (e.key === "ArrowLeft") stNext(-1); else if (e.key === "Enter") stEnter();
});
vnArtPicker(stQ("#pick"), ST_ART, id => { ST_ART = id; stPile(); });
stPile();
