/* ===== 物品目錄（美術 session 維護）：角色、造型、場景、稱號，以及原型階段的紙娃娃零件 =====
   經濟系統（金幣帳本、價格、防作弊，另一個 session 負責）只讀這份目錄，兩邊只靠它溝通。
   - 這份檔案只描述「有哪些東西、圖在哪、建議怎麼拿到」，不判斷誰擁有什麼，也不改現有規則。
   - 現在網站實際的解鎖規則以 card.js 為準：角色、造型全部免費；場景看「最長連續天數」（SCENES 的 need），
     測試期間 card.js 的 UNLOCK_ALL = true 全部開放。now 欄位照抄這個現況；suggest 欄位才是給經濟系統參考的建議。
   - id 一律「種類.代號」，上線後不要改（之後的購買紀錄會用 id 對應）；要下架就加 retired: true，不要刪。
   - 圖檔路徑相對於 docs/；{char} 代表角色代號（造型的圖每個角色各一張）。

   欄位：
     id        唯一代號（kind.key）            kind     char｜outfit｜scene｜title｜part
     key       card.js 裡用的代號              name     顯示名稱             desc  一句說明
     img       主圖（造型用 {char} 樣板）       thumb    縮圖                 face  頭像（只有角色有）
     rarity    common｜rare｜epic｜legendary（RARITY 有顏色與建議價位）
     now       現況：{ free: true } 或 { streak: N }（連續 N 天解鎖）或 { level: N }
     suggest   建議：{ price: 金幣, level: 建議解鎖等級 }，兩者擇一或都給；price 0＝起始就送
     status    live（網站上已在用）｜lab（docs/lab 原型，還沒上線）
   ============================================================================ */
const CATALOG_VERSION = 1;

/* 稀有度：顏色給商店畫框用；band 是建議價位範圍（金幣） */
const RARITY = {
  common:    { name: "普通", color: "#8a8f99", band: [0, 150] },
  rare:      { name: "稀有", color: "#2f6fd1", band: [150, 400] },
  epic:      { name: "史詩", color: "#7b4fd6", band: [400, 900] },
  legendary: { name: "傳說", color: "#c99a3e", band: [900, 2000] }
};

const CATALOG = [
  /* ---------- 角色（手繪 2D，Higgsfield gpt_image_2_5；card.js 的 CHARS） ---------- */
  ...[
    ["kai", "Kai", "東亞・男", 0], ["yuna", "Yuna", "日系・女", 0],
    ["jaylen", "Jaylen", "非裔・男", 300], ["mateo", "Mateo", "拉丁裔・男", 300],
    ["priya", "Priya", "南亞・女", 300], ["freya", "Freya", "北歐・女", 300]
  ].map(([key, name, desc, price]) => ({
    id: "char." + key, kind: "char", key, name, desc,
    img: `img/avatar/${key}-court.webp`, thumb: `img/avatar/${key}-court-s.webp`, face: `img/avatar/${key}-face.webp`,
    rarity: price ? "rare" : "common", now: { free: true }, suggest: { price }, status: "live"
  })),

  /* ---------- 造型（每個角色各一張圖；買一次全部角色都能穿；card.js 的 OUTFITS） ---------- */
  { id: "outfit.court", kind: "outfit", key: "court", name: "球場", desc: "球衣・球鞋・籃球",
    img: "img/avatar/{char}-court.webp", thumb: "img/avatar/{char}-court-s.webp", rarity: "common", now: { free: true }, suggest: { price: 0 }, status: "live" },
  { id: "outfit.campus", kind: "outfit", key: "campus", name: "學院", desc: "制服・書包",
    img: "img/avatar/{char}-campus.webp", thumb: "img/avatar/{char}-campus-s.webp", rarity: "common", now: { free: true }, suggest: { price: 120 }, status: "live" },
  { id: "outfit.street", kind: "outfit", key: "street", name: "街頭", desc: "粉色外套・隨身聽",
    img: "img/avatar/{char}-street.webp", thumb: "img/avatar/{char}-street-s.webp", rarity: "rare", now: { free: true }, suggest: { price: 280 }, status: "live" },
  { id: "outfit.neon", kind: "outfit", key: "neon", name: "夜城", desc: "機能外套・發光耳機",
    img: "img/avatar/{char}-neon.webp", thumb: "img/avatar/{char}-neon-s.webp", rarity: "epic", now: { free: true }, suggest: { price: 600, level: 5 }, status: "live" },

  /* ---------- 場景（名片背景；card.js 的 SCENES，now.streak＝SCENES 的 need） ---------- */
  ...[
    ["court", "黃昏球場", 0, "common"], ["station", "海邊車站", 0, "common"], ["rooftop", "頂樓暮色", 0, "common"], ["sakura", "櫻花河堤", 0, "common"],
    ["neon", "霓虹街頭", 3, "rare"], ["alley", "雨夜巷弄", 7, "rare"], ["lookout", "山頂瞭望台", 14, "epic"], ["camp", "星空營地", 30, "legendary"]
  ].map(([key, name, streak, rarity]) => ({
    id: "scene." + key, kind: "scene", key, name, desc: streak ? `連續練習 ${streak} 天解鎖` : "一開始就能用",
    img: `img/scene/${key}.webp`, thumb: `img/scene/${key}-s.webp`, rarity,
    now: streak ? { streak } : { free: true },
    /* 建議：維持連續天數解鎖（獎勵習慣），另外開放用金幣提早買；稀有度越高越貴 */
    suggest: streak ? { price: { rare: 250, epic: 600, legendary: 1200 }[rarity] } : { price: 0 }, status: "live"
  })),

  /* ---------- 稱號（名片上的頭銜；card.js 的 CARD_TITLES，依等級自動取得，不賣） ---------- */
  ...[
    [1, "新手冒險者", "Rookie Adventurer"], [3, "單字見習生", "Word Apprentice"], [5, "文法騎士", "Grammar Knight"], [8, "閱讀遊俠", "Reading Ranger"],
    [12, "語言術士", "Lingua Mage"], [17, "傳奇講者", "Legendary Orator"], [24, "英語大賢者", "Grand Sage"]
  ].map(([level, name, en], i) => ({
    id: "title.l" + level, kind: "title", key: "l" + level, name, desc: en,
    rarity: ["common", "common", "rare", "rare", "epic", "epic", "legendary"][i], now: { level }, suggest: { level }, status: "live"
  })),

  /* ---------- 原型：SVG 紙娃娃零件（docs/js/avatar.js，2026-12-14 首頁已用，選角編輯器還沒做；slot＝部位，key＝該檔的代號） ---------- */
  ...[
    ["hair", "short", "短髮", 0], ["hair", "spiky", "刺蝟頭", 0], ["hair", "bob", "鮑伯頭", 0], ["hair", "long", "長直髮", 0],
    ["hair", "pony", "馬尾", 60], ["hair", "curly", "捲髮", 60],
    ["top", "tee", "T 恤", 0], ["top", "jersey", "球衣", 0], ["top", "hoodie", "連帽衫", 80], ["top", "blazer", "學院外套", 120],
    ["bottom", "jeans", "長褲", 0], ["bottom", "shorts", "短褲", 0], ["bottom", "skirt", "百褶裙", 60],
    ["shoes", "sneakers", "球鞋", 0], ["shoes", "boots", "短靴", 90],
    ["acc", "glasses", "圓框眼鏡", 50], ["acc", "star", "星星髮夾", 40], ["acc", "cap", "棒球帽", 70], ["acc", "headphones", "發光耳機", 150]
  ].map(([slot, key, name, price]) => ({
    id: `part.${slot}.${key}`, kind: "part", slot, key, name, desc: "紙娃娃零件（顏色可自由換，不另收費）",
    rarity: price >= 150 ? "rare" : "common", now: { lab: true }, suggest: { price }, status: "lab"
  }))
];

/* 查詢工具 */
const catalogItem = id => CATALOG.find(x => x.id === id) || null;
const catalogOf = (kind, opt = {}) => CATALOG.filter(x => x.kind === kind && !x.retired && (opt.lab || x.status === "live"));
/* 造型圖：把 {char} 換成角色代號 */
const catalogImg = (item, charKey, small) => (small ? item.thumb : item.img || "").replace("{char}", charKey || "kai");
