/* 唱片流版面 */
let FL_I = 0, FL_ART = vnArtId(), FL_VIEW = "browse", FL_UNW = null;
const flQ = s => document.querySelector(s), FL_N = VN_CATS.length;
flQ("#deck").innerHTML = vnDeckHTML("dark");
const FL_DECK = vnDeck(flQ("#deck"));
flQ("#pv").innerHTML = VN_ICO.prev; flQ("#nx").innerHTML = VN_ICO.next; flQ("#go").innerHTML = VN_ICO.play + "放下唱針・開始";
function flRow() {
  flQ("#row").innerHTML = VN_CATS.map((c, k) => `<button class="fl-it" type="button" data-k="${k}" aria-label="${vnEsc(c.zh)}">${vnDisc(c, k, FL_ART)}</button>`).join("");
  flQ("#row").querySelectorAll(".fl-it").forEach(b => b.onclick = () => { const k = +b.dataset.k; if (k === FL_I) flEnter(); else flPick(k); });
  flQ("#dots").innerHTML = VN_CATS.map(() => "<i></i>").join("");
  flLay();
}
function flLay() {
  const c = VN_CATS[FL_I];
  document.body.style.setProperty("--bgc", c.bg); document.body.style.setProperty("--ui", c.ui);
  flQ("#no").textContent = `No.0${FL_I + 1} / 0${FL_N}・${c.desc}`;
  flQ("#en").textContent = c.en; flQ("#zh").textContent = c.zh;
  flQ("#row").querySelectorAll(".fl-it").forEach(b => {
    const k = +b.dataset.k; let o = (k - FL_I + FL_N) % FL_N; if (o > FL_N / 2) o -= FL_N;
    const a = Math.abs(o), s = Math.sign(o);
    b.dataset.o = o;
    b.style.zIndex = 20 - a;
    b.style.opacity = a > 3 ? 0 : 1;
    b.style.transform = o === 0 ? "translateZ(60px)" : `translateX(${s * (62 + (a - 1) * 26)}%) translateZ(${-160 - a * 60}px) rotateY(${-s * 62}deg)`;
  });
  flQ("#dots").querySelectorAll("i").forEach((d, k) => d.classList.toggle("on", k === FL_I));
}
function flPick(k) { if (FL_VIEW !== "browse") return; FL_I = (k + FL_N) % FL_N; flLay(); }
function flEnter() {
  if (FL_VIEW !== "browse") return; FL_VIEW = "tracks";
  const c = VN_CATS[FL_I];
  FL_DECK.set(vnDisc(c, FL_I, FL_ART));
  flQ("#browse").classList.add("out");
  setTimeout(() => {
    flQ("#browse").hidden = true;
    const p = flQ("#play"); p.hidden = false; p.classList.remove("in"); void p.offsetWidth; p.classList.add("in");
    flQ("#tracks").innerHTML = `<div class="fl-th"><h2>${vnEsc(c.en)}</h2><span>${vnEsc(c.zh)}</span><button class="fl-back" type="button" id="back">${VN_ICO.back}換唱片</button></div>${vnTracksHTML(c)}`;
    FL_UNW = vnWireTracks(flQ("#tracks"), FL_DECK); flQ("#back").onclick = flBack;
    setTimeout(() => FL_DECK.start(9000), vnReduce() ? 0 : 650);
    scrollTo({ top: 0 });
  }, vnReduce() ? 0 : 420);
}
function flBack() {
  FL_UNW && FL_UNW();
  FL_DECK.end(() => { });
  flQ("#play").hidden = true; const b = flQ("#browse"); b.hidden = false; void b.offsetWidth; b.classList.remove("out"); FL_VIEW = "browse";
}
flQ("#pv").onclick = () => flPick(FL_I - 1); flQ("#nx").onclick = () => flPick(FL_I + 1); flQ("#go").onclick = flEnter;
document.addEventListener("keydown", e => {
  if (FL_VIEW !== "browse") { if (e.key === "Escape") flBack(); return; }
  if (e.key === "ArrowRight") flPick(FL_I + 1); else if (e.key === "ArrowLeft") flPick(FL_I - 1); else if (e.key === "Enter") flEnter();
});
/* 手機左右滑 */
let flX = null;
flQ("#row").addEventListener("pointerdown", e => { flX = e.clientX; });
flQ("#row").addEventListener("pointerup", e => { if (flX == null) return; const d = e.clientX - flX; flX = null; if (Math.abs(d) > 40) { flPick(FL_I + (d < 0 ? 1 : -1)); } });
vnArtPicker(flQ("#pick"), FL_ART, id => { FL_ART = id; flRow(); });
flRow();
