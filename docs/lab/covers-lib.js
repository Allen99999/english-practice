/* 備用封面庫（2026-12-15）：公有領域名畫，已裁成 3:4 放在 img/cover/<art>.webp。
   要用的時候把一筆複製到 js/covers.js 的 COVERS，補上 id、標題與 match 就好（ink＝字色，dark＝深色字，vert＝直排中文放左或右）。
   名稱用 CL_ 開頭（lab 的 js 共用全域變數） */
const CL_LIB = [
  { art: "nocturne", ink: "#eaf3e8", vert: "left", name: "惠斯勒・藍與金夜曲", credit: "James McNeill Whistler, Nocturne: Blue and Gold – Old Battersea Bridge, c. 1872–75" },
  { art: "moon", ink: "#eef0f4", vert: "left", name: "艾瓦佐夫斯基・月夜海", credit: "Ivan Aivazovsky, A Moonlit Night at Sea, 1885" },
  { art: "huysum", ink: "#f3ead8", vert: "left", name: "范霍以森・瓶中花", credit: "Jan van Huysum, Flowers in an Urn, c. 1720–22" },
  { art: "temeraire", ink: "#fbf1dc", vert: "right", name: "透納・戰艦無畏號", credit: "J. M. W. Turner, The Fighting Temeraire, 1839" },
  { art: "parliament", ink: "#fff3e2", vert: "left", name: "莫內・國會大廈夕照", credit: "Claude Monet, The Houses of Parliament, Sunset, 1903" },
  { art: "ice", ink: "#f4f7fb", vert: "left", name: "弗里德里希・冰海（雅思已用）", credit: "Caspar David Friedrich, The Sea of Ice, 1823–24" },
  { art: "wave", ink: "#1f2b45", dark: true, vert: "right", name: "北齋・神奈川沖浪裏", credit: "Katsushika Hokusai, The Great Wave off Kanagawa, c. 1831" },
  { art: "birch", ink: "#fbf4e6", vert: "left", name: "克林姆・白樺林", credit: "Gustav Klimt, Birch Forest, 1903" },
  { art: "wheat", ink: "#1d2b3f", dark: true, vert: "left", name: "梵谷・麥田與絲柏", credit: "Vincent van Gogh, A Wheatfield, with Cypresses, 1889" },
  { art: "sunflowers", ink: "#3a2a10", dark: true, vert: "left", name: "梵谷・向日葵", credit: "Vincent van Gogh, Sunflowers, 1888" },
  { art: "window", ink: "#2b2a2c", dark: true, vert: "right", name: "博斯查特・窗邊花瓶", credit: "Ambrosius Bosschaert the Elder, Vase of Flowers in a Window, c. 1618" },
  { art: "sunrise", ink: "#2b2a2c", dark: true, vert: "left", name: "莫內・印象・日出（會考舊封面）", credit: "Claude Monet, Impression, Sunrise, 1872" }
];
const CL_EN = { id: "lib", en: "TITLE", zh: "標題", zh2: "副標", sub: "Subtitle", foot: "Section · Section", no: "00" };
const CL_ZH = { id: "lib", zhMain: true, en: "English Title", zh: "考試名稱", sub: "Subtitle", foot: "說明・說明", no: "00" };
function clRender() {
  const zh = document.getElementById("zh").checked;
  document.getElementById("grid").innerHTML = CL_LIB.map((c, i) => `<div class="clit"><div class="cvw">${coverHTML({ ...(zh ? CL_ZH : CL_EN), ...c, no: String(i + 1).padStart(2, "0") })}</div>
    <b>${c.name}</b><small>${c.credit}・Public domain<br>art: "${c.art}"</small></div>`).join("");
}
document.getElementById("zh").addEventListener("change", clRender);
clRender();
