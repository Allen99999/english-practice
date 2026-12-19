/* 液態玻璃版面 */
let GL_SW = Promise.resolve(), GL_I = 0, GL_ART = vnArtId(), GL_VIEW = "browse", GL_UNW = null;
const glQ = s => document.querySelector(s);
glQ("#deck").innerHTML = vnDeckHTML("glass", "APX · LIFE");
const GL_DECK = vnDeck(glQ("#deck"));
function glInfo() {
  const c = VN_CATS[GL_I];
  document.body.style.setProperty("--cat", c.ui);
  glQ("#info").innerHTML = `<span class="gl-no">No.0${GL_I + 1} / 0${VN_CATS.length}</span><h1 class="gl-en" style="--fs:${Math.min(58, 430 / c.en.length).toFixed(0)}px">${vnEsc(c.en)}</h1><div class="gl-zh">${vnEsc(c.zh)}</div><i class="gl-swatch"></i>
    <p class="gl-desc">${vnEsc(c.desc)}</p><div class="gl-lv">${VN_LV.map(l => `<span><b>${l[0]}</b>${l[1]}・${l[2]}</span>`).join("")}</div>
    <button class="gl-go" type="button" id="go">${VN_ICO.play}放下唱針・開始</button>`;
  glQ("#go").onclick = glEnter;
  glQ("#dock").querySelectorAll(".gl-chip").forEach((b, k) => b.setAttribute("aria-selected", k === GL_I ? "true" : "false"));
}
function glDock() {
  glQ("#dock").innerHTML = VN_CATS.map((c, k) => `<button class="gl-chip" type="button" data-k="${k}" aria-label="${vnEsc(c.zh)}"><i class="gl-mini">${vnDisc(c, k, GL_ART)}</i><span>${vnEsc(c.zh)}</span></button>`).join("");
  glQ("#dock").querySelectorAll(".gl-chip").forEach(b => b.onclick = () => glPick(+b.dataset.k));
}
function glPick(k) {
  if (GL_VIEW !== "browse" || k === GL_I) return;
  const dir = k > GL_I ? 1 : -1; GL_I = k; glInfo();
  GL_SW = vnSwap(GL_DECK.slot, dir, () => GL_DECK.set(vnDisc(VN_CATS[k], k, GL_ART)));
}
function glEnter() {
  if (GL_VIEW !== "browse") return; GL_VIEW = "tracks";
  GL_SW.then(() => {
    GL_DECK.start(9000); glQ("#dock").classList.add("away");
    setTimeout(() => {
      const c = VN_CATS[GL_I], t = glQ("#tracks");
      t.innerHTML = `<div class="gl-th"><h2>${vnEsc(c.en)}</h2><span>${vnEsc(c.zh)}</span><button class="gl-back" type="button" id="back">${VN_ICO.back}換唱片</button></div>${vnTracksHTML(c)}`;
      glQ("#info").hidden = true; t.hidden = false;
      GL_UNW = vnWireTracks(t, GL_DECK); glQ("#back").onclick = glBack;
    }, vnReduce() ? 0 : 900);
  });
}
function glBack() {
  GL_UNW && GL_UNW(); GL_DECK.end();
  glQ("#tracks").hidden = true; glQ("#info").hidden = false; glQ("#dock").classList.remove("away"); GL_VIEW = "browse";
}
glQ("#theme").onclick = () => { const d = document.documentElement, dark = d.dataset.theme === "dark"; d.dataset.theme = dark ? "light" : "dark"; glQ("#theme").textContent = dark ? "深色" : "淺色"; };
document.addEventListener("keydown", e => {
  if (GL_VIEW !== "browse") { if (e.key === "Escape") glBack(); return; }
  if (e.key === "ArrowRight") glPick((GL_I + 1) % VN_CATS.length); else if (e.key === "ArrowLeft") glPick((GL_I + VN_CATS.length - 1) % VN_CATS.length); else if (e.key === "Enter") glEnter();
});
vnArtPicker(glQ("#pick"), GL_ART, id => { GL_ART = id; GL_DECK.set(vnDisc(VN_CATS[GL_I], GL_I, id)); glDock(); glInfo(); });
glDock(); glInfo(); GL_DECK.set(vnDisc(VN_CATS[0], 0, GL_ART));
