/* 3D 字標實驗：把 brand.js 的向量字標（填色＋線條）轉成外框，擠出厚度、加圓角，套不同材質與燈光。
   網址參數：?s=1～4 風格、?shot 隱藏按鈕（截圖用）、?yaw=度 ?pitch=度 視角、?en=0 只要 APX */
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const Q = new URLSearchParams(location.search);
if (Q.has("shot")) document.body.classList.add("shot");
const SC = 100;   // Clipper 用整數，座標放大 100 倍

/* ---------- 字標 → 每個部件的 THREE.Shape ---------- */
function partShapes(svgText) {
  const data = new SVGLoader().parse(svgText), polys = [];
  for (const p of data.paths) {
    const st = p.userData.style, m = p.userData.node && p.userData.node.closest("[transform]");
    if (st.fill && st.fill !== "none") {
      for (const sh of SVGLoader.createShapes(p)) {
        polys.push(sh.getPoints(24).map(v => ({ X: Math.round(v.x * SC), Y: Math.round(v.y * SC) })));
        sh.holes.forEach(h => polys.push(h.getPoints(24).map(v => ({ X: Math.round(v.x * SC), Y: Math.round(v.y * SC) })).reverse()));
      }
    }
    if (st.stroke && st.stroke !== "none") {
      const co = new ClipperLib.ClipperOffset(4, 0.25), out = new ClipperLib.Paths();
      for (const sp of p.subPaths) {
        const pts = sp.getPoints(32), path = [];
        pts.forEach(v => { const q = { X: Math.round(v.x * SC), Y: Math.round(v.y * SC) }; const l = path[path.length - 1]; if (!l || l.X !== q.X || l.Y !== q.Y) path.push(q); });
        co.AddPath(path, ClipperLib.JoinType.jtMiter, ClipperLib.EndType.etOpenButt);
      }
      co.Execute(out, st.strokeWidth * p.userData.scale * SC / 2);
      out.forEach(o => polys.push(o));
    }
  }
  // 聯集
  const c = new ClipperLib.Clipper(), tree = new ClipperLib.PolyTree();
  c.AddPaths(polys, ClipperLib.PolyType.ptSubject, true);
  c.Execute(ClipperLib.ClipType.ctUnion, tree, ClipperLib.PolyFillType.pftNonZero, ClipperLib.PolyFillType.pftNonZero);
  const shapes = [], v2 = p => p.map(q => new THREE.Vector2(q.X / SC, -q.Y / SC));
  const walk = n => { for (const ch of n.Childs()) { if (!ch.IsHole()) { const s = new THREE.Shape(v2(ch.Contour())); ch.Childs().forEach(h => { s.holes.push(new THREE.Path(v2(h.Contour()))); walk(h); }); shapes.push(s); } } };
  walk(tree);
  return shapes;
}
// 把字標拆成部件（A、點、P、X、English 每個字母），各自一個 svg，保留原本的 transform
function logoParts(english) {
  const doc = new DOMParser().parseFromString(APX_BRAND.logo({ english }), "image/svg+xml"), root = doc.documentElement, parts = [];
  const wrap = (el, pre = "") => `<svg xmlns="http://www.w3.org/2000/svg">${pre}${el.outerHTML}</svg>`;
  for (const el of root.children) {
    const cls = el.getAttribute("class") || "";
    if (cls === "b-en") {
      const t = el.getAttribute("transform");
      for (const l of el.querySelectorAll(".b-l")) parts.push({ id: "en", svg: `<svg xmlns="http://www.w3.org/2000/svg"><g transform="${t}" fill="none" stroke="#000" stroke-width="12">${l.outerHTML.replace(/currentColor/g, "#000")}</g></svg>` });
    } else parts.push({ id: cls.replace("b-", ""), svg: wrap(el).replace(/currentColor/g, "#000"), el });
  }
  return parts;
}
// SVGLoader 不會記線條的縮放；自己從 transform 讀
const _parse = SVGLoader.prototype.parse;
SVGLoader.prototype.parse = function (t) {
  const r = _parse.call(this, t);
  r.paths.forEach(p => { const n = p.userData.node; let s = 1, e = n; while (e && e.getAttribute) { const m = /scale\(([\d.]+)/.exec(e.getAttribute("transform") || ""); if (m) s *= +m[1]; e = e.parentNode; } p.userData.scale = s; });
  return r;
};

/* ---------- 場景 ---------- */
const canvas = document.getElementById("c");
const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: Q.has("alpha") });
R.setPixelRatio(Q.has("shot") ? 1 : Math.min(devicePixelRatio, 2));
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 1, 6000);
// 攝影棚反射環境：暗房間＋幾片柔光箱（金屬才有黑白分明的反光）
function studio() {
  const e = new THREE.Scene(), box = new THREE.Mesh(new THREE.BoxGeometry(100, 60, 100), new THREE.MeshBasicMaterial({ color: "#151517", side: THREE.BackSide }));
  e.add(box);
  const panel = (w, h, x, y, z, ry, rx, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); e.add(m); };
  panel(60, 14, 0, 29, 0, 0, Math.PI / 2, 6);        // 頂燈
  panel(8, 40, -45, 5, 15, Math.PI / 2, 0, 5);      // 左長條
  panel(8, 40, 45, 5, -10, -Math.PI / 2, 0, 3);     // 右長條
  panel(70, 26, 0, 6, 49, Math.PI, 0, 3.5);         // 正面大柔光
  return new THREE.PMREMGenerator(R).fromScene(e, .02).texture;
}
const env = studio();
// 漸層背景（給玻璃折射用）
function gradTex() { const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d");
  g.fillStyle = "#0c0d14"; g.fillRect(0, 0, 1024, 512);
  [["#4f7cff", 330, 250, 230], ["#ff5fb7", 690, 230, 230], ["#38f2c8", 510, 330, 170], ["#ffd36b", 860, 330, 120]].forEach(([c0, x, y, r]) => { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, c0); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.globalAlpha = .85; g.fillRect(0, 0, 1024, 512); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const ctl = new OrbitControls(cam, canvas); ctl.enableDamping = true;
const logo = new THREE.Group(); scene.add(logo);

const STYLES = {
  1: { name: "霧面黑・白攝影棚", bg: "#eceef1", floor: "#eceef1", mat: () => new THREE.MeshPhysicalMaterial({ color: "#0e0e0e", roughness: .6, metalness: 0, clearcoat: .5, clearcoatRoughness: .35 }), dot: null, env: .45, light: 2.2, depth: 30, rim: true },
  2: { name: "鉻銀・黑底", bg: "#09090b", floor: "#09090b", mat: () => new THREE.MeshPhysicalMaterial({ color: "#f2f2f4", roughness: .08, metalness: 1 }), dot: () => new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#fff", emissiveIntensity: 1.6 }), env: 1.6, light: .6, depth: 30 },
  3: { name: "毛玻璃・彩色漸層", bg: "#0c0d14", floor: "#0c0d14", mat: () => new THREE.MeshPhysicalMaterial({ color: "#fff", roughness: .18, transmission: 1, thickness: 40, ior: 1.5, clearcoat: 1, clearcoatRoughness: .1, dispersion: 3 }), dot: () => new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#ffffff", emissiveIntensity: 2.2 }), env: 1.2, light: .8, depth: 30, backdrop: true },
  4: { name: "白色陶瓷・黑點", bg: "#c9ced5", floor: "#c9ced5", mat: () => new THREE.MeshPhysicalMaterial({ color: "#f4f4f4", roughness: .5, clearcoat: .8, clearcoatRoughness: .25 }), dot: () => new THREE.MeshPhysicalMaterial({ color: "#0d0d0d", roughness: .15, clearcoat: 1 }), env: .55, light: 3.2, depth: 34 },
};
let S = STYLES[Q.get("s")] ? +Q.get("s") : 1;
const english = Q.get("en") !== "0";

let floor, lights = [];
function build() {
  const st = STYLES[S];
  logo.clear(); lights.forEach(l => scene.remove(l)); lights = []; if (floor) scene.remove(floor);
  scene.background = Q.has("alpha") ? null : new THREE.Color(st.bg);
  scene.environment = env; scene.environmentIntensity = st.env;
  const mat = st.mat(), dotMat = st.dot ? st.dot() : mat;
  const bevel = { depth: st.depth, bevelEnabled: true, bevelThickness: 4, bevelSize: 3, bevelSegments: 8, curveSegments: 24 };
  for (const part of logoParts(english)) {
    if (part.id === "dot") {
      const m = new THREE.Mesh(new THREE.SphereGeometry(10.5, 48, 32), dotMat);
      m.position.set(75, 18, st.depth / 2); m.castShadow = true; logo.add(m); continue;
    }
    const isEn = part.id === "en";
    const g = new THREE.ExtrudeGeometry(partShapes(part.svg), isEn ? { ...bevel, depth: st.depth * .55, bevelThickness: 1.6, bevelSize: 1.3, bevelSegments: 4 } : bevel);
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true;
    if (isEn) m.position.z = st.depth * .22;
    logo.add(m);
  }
  const box = new THREE.Box3().setFromObject(logo), ctr = box.getCenter(new THREE.Vector3());
  logo.children.forEach(c => c.position.sub(new THREE.Vector3(ctr.x, ctr.y, 0)));
  logo.position.y = (box.max.y - box.min.y) / 2 - ctr.y + ctr.y; logo.position.set(0, 0, 0);
  const h = box.max.y - box.min.y, w = box.max.x - box.min.x;
  // 地板（只收影子）
  floor = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), new THREE.ShadowMaterial({ opacity: st.bg < "#5" ? .55 : .16 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -h / 2 - 3.5; floor.receiveShadow = true;
  // 字標站在地上：繞 x 轉回直立（字已經是直立的 xy 平面），地板在下
  scene.add(floor);
  if (st.backdrop) { const bd = new THREE.Mesh(new THREE.PlaneGeometry(w * 3, w * 1.5), new THREE.MeshBasicMaterial({ map: gradTex() })); bd.position.set(0, 0, -180); logo.add(bd); scene.background = new THREE.Color("#0c0d14"); }
  const key = new THREE.DirectionalLight("#fff", st.light); key.position.set(-w * .35, h * 4, 600); key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -w, right: w, top: w, bottom: -w, near: 10, far: 3000 }); key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -.0004; key.shadow.normalBias = .6;
  lights.push(key);
  if (st.rim) { const r1 = new THREE.DirectionalLight("#fff", 3); r1.position.set(w, h, -400); lights.push(r1); }
  if (st.color) {
    [["#7aa2ff", -w * .6], ["#ff7ad1", w * .6], ["#7dffd8", 0]].forEach(([c, x], i) => { const p = new THREE.PointLight(c, 90000, 0, 1.6); p.position.set(x, i === 2 ? -h * 1.5 : h * 1.2, i === 2 ? 120 : -160); lights.push(p); });
  }
  lights.forEach(l => scene.add(l));
  aim(w, h);
}
function aim(w, h) {
  const yaw = THREE.MathUtils.degToRad(+(Q.get("yaw") ?? -16)), pitch = THREE.MathUtils.degToRad(+(Q.get("pitch") ?? 9));
  const asp = innerWidth / innerHeight, t = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
  const d = Math.max(w * 1.02 / (2 * t * asp), h * 2.6 / (2 * t));
  cam.position.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d);
  ctl.target.set(0, 0, 0); cam.lookAt(ctl.target); cam.updateMatrixWorld();
  // 依畫面上的外框置中並調整距離（透視會讓近的一端變大），疊代幾次
  const bb = new THREE.Box3(); logo.children.forEach(c => { if (c.geometry && c.geometry.type !== "PlaneGeometry") bb.expandByObject(c); });
  const corners = []; for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) corners.push(new THREE.Vector3(x, y, z));
  const want = asp < 1 ? 1.84 : 1.6;   // 字標寬佔畫面 80%（直式 92%）
  for (let it = 0; it < 8; it++) {
    cam.updateMatrixWorld(); const p = corners.map(v => v.clone().project(cam));
    const x0 = Math.min(...p.map(q => q.x)), x1 = Math.max(...p.map(q => q.x)), y0 = Math.min(...p.map(q => q.y)), y1 = Math.max(...p.map(q => q.y));
    const dist = cam.position.distanceTo(ctl.target), half = dist * t;
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
    const sh = right.multiplyScalar((x0 + x1) / 2 * half * cam.aspect).add(up.multiplyScalar((y0 + y1) / 2 * half));
    cam.position.add(sh); ctl.target.add(sh);
    const dir = cam.position.clone().sub(ctl.target).multiplyScalar((x1 - x0) / want);
    cam.position.copy(ctl.target).add(dir); cam.lookAt(ctl.target);
  }
}
function size() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener("resize", () => { size(); build(); });

// 按鈕
const bar = document.getElementById("bar");
bar.innerHTML = Object.entries(STYLES).map(([k, v]) => `<button data-s="${k}">${k} ${v.name}</button>`).join("");
const mark = () => bar.querySelectorAll("button").forEach(b => b.classList.toggle("on", +b.dataset.s === S));
bar.onclick = e => { const b = e.target.closest("button"); if (!b) return; S = +b.dataset.s; mark(); build(); };
mark();

size(); build();
// 只在拖曳時渲染，靜止 2 秒就停
let last = performance.now();
ctl.addEventListener("change", () => last = performance.now());
(function loop() { ctl.update(); if (performance.now() - last < 2000 || (window.__drawn || 0) < 40) { R.render(scene, cam); window.__drawn = (window.__drawn || 0) + 1; } requestAnimationFrame(loop); })();
