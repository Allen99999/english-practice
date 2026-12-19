/* ===== 雅思 IELTS Academic 正式模擬卷（電腦考，2026-12-20）：照正式考試順序 Listening → Reading → Writing → Speaking =====
   聽力 4 個 Part 共 40 題（錄音只播一遍）、閱讀 3 篇共 40 題（60 分鐘）、寫作 Task 1＋Task 2（60 分鐘）、口說 Part 1～3（約 11～14 分鐘，一路自動考完）。 */
function ieltsMock(n, items) {
  const L = ["l1", "l2", "l3", "l4"], R = ["r1", "r2", "r3"], W = ["w1", "w2"], Sp = ["s1", "s2", "s3"];
  BANKS.push({
    id: "ielts-m" + n, grade: 20.5, fixed: true, hidden: true, blind: L.concat(R),
    title: "IELTS Academic・正式模擬卷 " + n, range: "Listening・Reading・Writing・Speaking", added: "2026-12-20", note: "",
    exams: [
      { name: "Listening（約 30 分鐘）", tags: L }, { name: "Reading（60 分鐘）", tags: R },
      { name: "Writing（60 分鐘）", tags: W }, { name: "Speaking（約 14 分鐘）", tags: Sp },
      { name: "完整一回（約 2 小時 45 分鐘）", tags: L.concat(R, W, Sp) }
    ],
    partNotes: [
      "4 個 Part 共 40 題（和官方相同）。錄音只播一遍，每個 Part 開始前有時間先看題目，邊聽邊直接在畫面上作答；拼字要正確，超過字數限制不給分。交卷後才公布對錯，答對題數依官方換算表換成 Band。",
      "3 篇學術文章共 40 題（和官方相同），計時 60 分鐘，沒有另外的抄寫答案時間。題型有填空、是非（TRUE/FALSE/NOT GIVEN、YES/NO/NOT GIVEN）、配對、段落標題、選擇題。交卷後才公布對錯。",
      "Task 1 圖表描述（至少 150 字，建議 20 分鐘）＋Task 2 議論文（至少 250 字，建議 40 分鐘），共 60 分鐘，兩題可以任意順序寫。Task 2 的分數佔寫作成績的三分之二。",
      "照正式口說測驗：Part 1 訪談（每題約 30 秒）→ Part 2 題卡（準備 1 分鐘、說 1～2 分鐘）→ Part 3 延伸討論（每題約 60 秒）。一路自動考完，不能重聽、重錄。",
      "照正式考試順序：Listening → Reading → Writing → Speaking。聽力、閱讀作答時不顯示對錯，交卷後換算 Band。"
    ],
    timeLimits: [[L, 32], [R, 60], [W, 60], [Sp, 14]],
    tags: IELTS_TAGS,
    items
  });
}

bank("ielts").mockPapers = [];
bank("ielts").mockNames = [];
