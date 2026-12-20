/* 圖案總覽：每組 8 張唱片（不轉），點了放大（放大的會轉一下再停正，順便看轉起來的樣子） */
const VG_LAYS = [["vinyl-retro.html", "復古點唱機"], ["vinyl-glass.html", "液態玻璃"], ["vinyl-flow.html", "唱片流"], ["vinyl-wall.html", "唱片牆"], ["vinyl-moon.html", "半月"], ["vinyl-stack.html", "唱片堆（手機）"]];
document.getElementById("lays").innerHTML = VG_LAYS.map(([h, n]) => `<a href="${h}">${n}</a>`).join("");
document.getElementById("rows").innerHTML = VN_ART_GROUPS.map(([g]) => Object.entries(VN_ART).filter(([, a]) => a.group === g).map(([id, a]) => `<section class="vg-row">
  <div class="vg-rh"><span class="vg-tag ${g}">${VN_ART_GROUPS.find(x => x[0] === g)[1]}</span><h2>${vnEsc(a.name)}</h2><a href="vinyl-retro.html?art=${id}">用這組看版面</a></div>
  <div class="vg-grid">${VN_CATS.map((c, i) => `<button class="vg-it" type="button" data-a="${id}" data-i="${i}">${vnDisc(c, i, id)}<b>${vnEsc(c.zh)}</b>${VN_CREDIT[id] ? `<small>${vnEsc(VN_CREDIT[id][c.id])}</small>` : ""}</button>`).join("")}</div></section>`).join("")).join("");
const vgZoom = document.getElementById("zoom");
let vgSp = null;
document.querySelectorAll(".vg-it").forEach(b => b.onclick = () => {
  const a = b.dataset.a, i = +b.dataset.i, c = VN_CATS[i];
  document.getElementById("zd").innerHTML = vnDisc(c, i, a);
  document.getElementById("zc").textContent = `${VN_ART[a].name}・${c.zh}${VN_CREDIT[a] ? "・" + VN_CREDIT[a][c.id] : ""}`;
  vgZoom.hidden = false;
  vgSp = vnSpinner(() => document.querySelector("#zd .vd-rot"));
  setTimeout(() => vgSp.spin(2600), 400);
});
const vgClose = () => { vgZoom.hidden = true; vgSp && vgSp.stop(true); };
vgZoom.onclick = e => { if (e.target === vgZoom || e.target.classList.contains("vg-x")) vgClose(); };
document.addEventListener("keydown", e => { if (e.key === "Escape") vgClose(); });
