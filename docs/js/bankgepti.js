/* ===== 全民英檢 中級（原創模擬題；規格見本機「全民英檢中級 題型規格與出題計畫.md」）
   2021 新制：聽力 35 題（看圖辨義 5、問答 10、簡短對話 10、簡短談話 10，約 30 分鐘，四選一、每題只播一遍）；
   閱讀 35 題（詞彙 10、段落填空 10＝2 篇 × 5、閱讀理解 15＝5 組，45 分鐘）；
   寫作 2 題（中譯英 40%、英文作文 60%，40 分鐘）；口說 13 題（朗讀短文 2、回答問題 10、看圖敘述 1，約 15 分鐘）。
   新題目一律加在最後，已存在的題目不要改 id 或移動位置 ===== */
BANKS.push({
  id: "gept-i", grade: 10.5, tagIsType: true,
  title: "全民英檢 中級",
  range: "GEPT Intermediate 聽力＋閱讀",
  added: "2026-11-01",
  note: "依 2021 年起的新題型自編練習題（CEFR B1）：聽力＝看圖辨義、問答、簡短對話、簡短談話；閱讀＝詞彙、段落填空、閱讀理解（含多文本）。選「正式模擬卷」可以考照正式考試題數和時間出的完整考卷。",
  exams: [
    { name: "聽力測驗", tags: ["l1", "l2", "l3", "l4"] },
    { name: "閱讀測驗", tags: ["r1", "r2", "r3"] }
  ],
  timeLimits: [[["l1", "l2", "l3", "l4"], 30], [["r1", "r2", "r3"], 45]],
  mock: [["l1", 5], ["l2", 10], ["l3", 10], ["l4", 10], ["r1", 10], ["r2", 2], ["r3", 5]],
  tags: {
    l1: "聽力一・看圖辨義",
    l2: "聽力二・問答",
    l3: "聽力三・簡短對話",
    l4: "聽力四・簡短談話",
    r1: "閱讀一・詞彙",
    r2: "閱讀二・段落填空",
    r3: "閱讀三・閱讀理解"
  },
  items: [
  /* ---------- 閱讀一・詞彙 ---------- */
  M("v01","r1","The concert was ___ because of the typhoon, so we got our money back.",["canceled","delivered","repeated","included"],0,"颱風 → 演唱會怎麼了？錢退回來了。","cancel = 取消。deliver 運送、repeat 重複、include 包含。"),
  M("v02","r1","Kevin is very ___. He always tells the truth, even when it gets him into trouble.",["honest","curious","jealous","nervous"],0,"總是說實話。","honest = 誠實的。curious 好奇的、jealous 嫉妒的、nervous 緊張的。"),
  M("v03","r1","Please ___ the form and hand it to the nurse at the front desk.",["fill out","give up","take off","turn down"],0,"表格要怎麼處理？","fill out a form = 填表格。give up 放棄、take off 脫下／起飛、turn down 拒絕／調小聲。"),
  M("v04","r1","The museum has a large ___ of old Chinese paintings.",["collection","direction","condition","position"],0,"博物館「收藏」了很多古畫。","collection = 收藏品。direction 方向、condition 狀況、position 位置。"),
  M("v05","r1","My grandfather is 85, but he is still in good ___. He walks for an hour every morning.",["health","wealth","method","habit"],0,"in good ___ 身體很好。","in good health = 身體健康。wealth 財富、method 方法、habit 習慣。"),
  M("v06","r1","We ran ___ of milk, so I went to the convenience store to buy some.",["out","away","over","off"],0,"牛奶「用完了」。","run out of = 用完。"),
  M("v07","r1","The new train line will ___ the travel time between the two cities from three hours to one.",["reduce","refuse","replace","remind"],0,"三小時變一小時。","reduce = 減少。refuse 拒絕、replace 取代、remind 提醒。"),
  M("v08","r1","Students must show their ID cards to ___ the library after 9 p.m.",["enter","explain","expect","exchange"],0,"晚上九點後要出示證件才能「進入」。","enter = 進入。"),
  M("v09","r1","I didn't recognize Amy at first. Her ___ has changed a lot since she cut her hair.",["appearance","attention","agreement","audience"],0,"剪了頭髮後，什麼改變了？","appearance = 外表。attention 注意力、agreement 同意、audience 觀眾。"),
  M("v10","r1","This medicine may make you feel sleepy, so don't drive after you ___ it.",["take","eat","drink","make"],0,"吃藥用哪個動詞？","take medicine = 吃藥（固定搭配）。"),
  M("v11","r1","The hotel room was clean and ___, with a big window facing the sea.",["comfortable","available","responsible","possible"],0,"形容房間：乾淨又…","comfortable = 舒適的。available 可取得的、responsible 負責的。"),
  M("v12","r1","Mr. Lin was ___ to manager last month because of his excellent work.",["promoted","produced","protected","provided"],0,"表現好 → 被「升職」。","be promoted to + 職位 = 升為…。"),
  M("v13","r1","It's ___ to swim in this river. The water is deep and moves very fast.",["dangerous","delicious","convenient","generous"],0,"水深又急。","dangerous = 危險的。generous 慷慨的。"),
  M("v14","r1","The company will ___ ten new workers to help with the busy season.",["hire","fire","retire","admire"],0,"旺季要多「僱用」人。","hire = 僱用；fire 開除、retire 退休、admire 欽佩。"),
  M("v15","r1","Our teacher asked us to ___ our ideas in groups before writing the report.",["discuss","dislike","discover","disappear"],0,"分組「討論」想法。","discuss = 討論（不加 about）。"),
  M("v16","r1","The price of vegetables usually goes up after a strong typhoon because many farms are ___.",["damaged","decorated","delivered","developed"],0,"颱風後農田「受損」。","damage = 損壞。decorate 裝飾、develop 發展。"),
  M("v17","r1","I'm sorry, but this seat is ___. My friend will be back in a minute.",["taken","broken","spoken","stolen"],0,"這位子有人坐了。","The seat is taken. = 這位子有人。"),
  M("v18","r1","Jenny is ___ about her trip to Japan. She can't wait to go!",["excited","tired","bored","worried"],0,"她等不及要出發了（can't wait）。","be excited about = 對…很興奮。"),
  M("v19","r1","You need a ___ to drive a car in Taiwan.",["license","lesson","lecture","letter"],0,"開車要有什麼？","driver's license = 駕照。lecture 演講。"),
  M("v20","r1","The ___ said that there would be heavy rain in northern Taiwan this weekend.",["weather forecast","price tag","traffic jam","shopping list"],0,"誰會預報下雨？","weather forecast = 氣象預報。"),
  M("v21","r1","Many people ___ their jobs in the city and move to the countryside for a quieter life.",["quit","quote","quiz","quiet"],0,"辭掉工作、搬到鄉下。","quit a job = 辭職。quiet 是形容詞「安靜的」。"),
  M("v22","r1","He ___ his leg while playing basketball and had to stay in the hospital for a week.",["injured","invited","invented","included"],0,"打球時腿怎麼了？","injure = 使受傷。invent 發明。"),
  M("v23","r1","Please keep your ___ until the end of the trip. You will need it to get off the bus.",["ticket","tissue","towel","tool"],0,"下車時需要什麼？","ticket = 票。"),
  M("v24","r1","Because of the heavy traffic, we arrived at the airport just ___ time for our flight.",["in","on","at","by"],0,"「及時」趕上。","in time = 及時（趕得上）；on time = 準時。"),
  M("v25","r1","Sam is a ___ of the school basketball team. He practices every day after class.",["member","master","mayor","major"],0,"籃球隊的「成員」。","member = 成員。"),
  M("v26","r1","The teacher ___ the students not to use their phones during the test.",["warned","wondered","wandered","waved"],0,"___ + 人 + not to V。","warn sb. not to V = 警告某人不要…。wander 閒逛、wave 揮手。"),
  M("v27","r1","My sister and I ___ different hobbies. She likes reading, but I love sports.",["have","make","take","do"],0,"擁有不同的興趣。","have hobbies = 有嗜好。"),
  M("v28","r1","I can't ___ which dress to buy. They are both beautiful.",["decide","describe","deserve","design"],0,"兩件都很漂亮，無法…","decide = 決定。describe 描述、deserve 應得、design 設計。"),
  M("v29","r1","The little boy was ___ of the big dog and hid behind his mother.",["afraid","proud","careful","fond"],0,"躲到媽媽後面。","be afraid of = 害怕。be proud of 以…為傲、be fond of 喜歡。"),
  M("v30","r1","This bag is too heavy. Can you give me a ___?",["hand","head","heart","hint"],0,"請幫個忙。","give sb. a hand = 幫某人一把。"),
  M("v31","r1","The science ___ will be held in the school hall, and parents are welcome to visit.",["fair","fare","fear","fire"],0,"科學「展覽會」。","science fair = 科展。fare 是車資。"),
  M("v32","r1","The movie was so ___ that I fell asleep halfway through it.",["boring","shocking","touching","amazing"],0,"看到一半睡著了。","boring = 無聊的。"),
  M("v33","r1","We should ___ energy by turning off the lights when we leave a room.",["save","spend","waste","send"],0,"離開時關燈 → 節省能源。","save energy = 節省能源；waste 浪費。"),
  M("v34","r1","The store will give you a full ___ if you return the shoes within seven days.",["refund","reward","record","report"],0,"退貨 → 全額「退款」。","refund = 退款。reward 獎賞。"),
  M("v35","r1","It took the workers two years to ___ the new bridge over the river.",["build","bring","break","borrow"],0,"花兩年「蓋」橋。","build a bridge = 建橋。"),
  M("v36","r1","My little brother ___ his homework until the last minute every week.",["puts off","puts on","puts up","puts away"],0,"拖到最後一刻。","put off = 拖延。put on 穿上、put away 收好、put up 張貼／搭起。"),
  M("v37","r1","Lisa ___ her mother. They both have curly hair and big brown eyes.",["takes after","looks after","runs after","goes after"],0,"長得像媽媽。","take after = （外貌、個性）像父母。look after = 照顧。"),
  M("v38","r1","Please speak more ___. The baby is sleeping in the next room.",["quietly","loudly","quickly","clearly"],0,"寶寶在睡覺。","quietly = 安靜地、小聲地。"),
  M("v39","r1","The police are trying to find out the ___ of the fire.",["cause","case","cost","course"],0,"找出火災的「原因」。","cause = 原因。case 案件、cost 花費、course 課程。"),
  M("v40","r1","I don't have enough money to buy a new phone, so I'll buy a ___ one instead.",["used","useful","useless","user"],0,"錢不夠 → 買「二手」的。","used = 用過的、二手的；useful 有用的。"),
  M("v41","r1","The two brothers look so ___ that even their teachers can't tell them apart.",["similar","familiar","popular","regular"],0,"老師都分不出來。","similar = 相似的。familiar 熟悉的、regular 規律的。"),
  M("v42","r1","After the long walk, we were tired and ___, so we drank a lot of water.",["thirsty","hungry","sleepy","lucky"],0,"喝了很多水。","thirsty = 口渴的。"),
  M("v43","r1","The ___ of this apartment is NT$15,000 a month, including water and electricity.",["rent","rest","rule","rate"],0,"公寓每個月的「租金」。","rent = 租金。rate 比率。"),
  M("v44","r1","Our flight was ___ for two hours because of the bad weather.",["delayed","decided","defended","delivered"],0,"天候不佳，班機「延誤」。","delay = 延誤。defend 防守。"),
  M("v45","r1","The restaurant is very popular. You'd better make a ___ before you go.",["reservation","conversation","situation","population"],0,"去之前要先「訂位」。","make a reservation = 訂位。population 人口。"),
  M("v46","r1","Jason is ___ in history. He reads history books in his free time.",["interested","interesting","interest","interestingly"],0,"人對…感興趣。","be interested in = 對…有興趣（人用 -ed）。"),
  M("v47","r1","Tina ___ to call me back, but she forgot.",["promised","practiced","prepared","prevented"],0,"答應要回電，但忘了。","promise to V = 答應要…。prevent 阻止。"),
  M("v48","r1","Smoking is not ___ anywhere in the hospital.",["allowed","allowing","allows","allow"],0,"被動：不被允許。","be allowed = 被允許。"),
  M("v49","r1","My parents ___ me to study abroad. They think it will be a great experience.",["encourage","embarrass","entertain","examine"],0,"___ + 人 + to V；父母覺得是很好的經驗。","encourage sb. to V = 鼓勵某人…。embarrass 使尷尬、examine 檢查。"),
  M("v50","r1","The village is ___ for its hot springs. Thousands of visitors come every winter.",["famous","serious","various","anxious"],0,"be ___ for = 以…出名。","be famous for = 以…聞名。anxious 焦慮的。"),
  M("v51","r1","Could you ___ my plants while I'm on vacation?",["water","fly","hand","wear"],0,"出遠門時幫忙「澆」植物。","water 當動詞 = 澆水。"),
  M("v52","r1","I'm ___ that you passed the exam. All your hard work paid off.",["glad","sorry","afraid","upset"],0,"考試通過了。","be glad that... = 很高興…。"),
  M("v53","r1","Online shopping is ___ because you can buy things at any time without leaving home.",["convenient","confident","comfortable","complete"],0,"不用出門就能買。","convenient = 方便的。confident 有自信的。"),
  M("v54","r1","The bus driver told us to hold on ___ because the road was bumpy.",["tightly","lightly","nearly","hardly"],0,"路很顛簸 → 抓「緊」。","hold on tightly = 抓緊。hardly 幾乎不。"),
  M("v55","r1","The factory has been ___ chemicals into the river, so the fish are dying.",["pouring","pointing","polishing","printing"],0,"把化學物質「倒」進河裡。","pour = 倒、灌。polish 擦亮。"),
  M("v56","r1","Mia is ___ for planning the class party. Please talk to her if you have any ideas.",["responsible","reasonable","remarkable","removable"],0,"負責籌劃派對。","be responsible for = 負責…。reasonable 合理的、remarkable 出色的。"),
  M("v57","r1","Sorry, I didn't ___ to step on your foot.",["mean","need","seem","dream"],0,"「不是故意」踩到你。","didn't mean to V = 不是故意…。"),
  M("v58","r1","The library will be ___ for two weeks while new computers are installed.",["closed","crowded","cleared","covered"],0,"安裝電腦期間「關閉」。","closed = 關閉的。crowded 擁擠的。"),
  M("v59","r1","There is a ___ between the two plans. One costs more, but the other takes more time.",["difference","distance","decision","discount"],0,"兩個計畫的「差異」。","difference = 差別。distance 距離、discount 折扣。"),
  M("v60","r1","Remember to ___ your seat belt before the plane takes off.",["fasten","loosen","lessen","listen"],0,"起飛前「繫好」安全帶。","fasten = 繫緊。loosen 鬆開。"),
  M("v61","r1","The old man lives ___ in a small house in the mountains. His children all work in the city.",["alone","along","aloud","alive"],0,"孩子都在城市工作。","live alone = 獨自生活。along 沿著、aloud 大聲地、alive 活著的。"),
  M("v62","r1","Many students feel a lot of ___ before the big exam.",["pressure","pleasure","treasure","measure"],0,"大考前的「壓力」。","pressure = 壓力。pleasure 樂趣、treasure 寶藏、measure 措施。"),
  M("v63","r1","This T-shirt is made ___ cotton, so it is soft and cool.",["of","by","at","for"],0,"由什麼材質做成（看得出原料）。","be made of + 材料（看得出來）；be made from 看不出原料。"),
  M("v64","r1","We need to ___ the problem before it gets worse.",["deal with","depend on","pick up","show off"],0,"在變糟之前「處理」問題。","deal with = 處理。depend on 依靠、show off 炫耀。"),
  M("v65","r1","Ivy finally ___ to finish the marathon, though her legs hurt badly.",["managed","failed","stopped","refused"],0,"雖然腿很痛，最後還是…","manage to V = 設法做到。fail to V 沒能做到。"),
  M("v66","r1","Please turn off your phone. The movie is about to ___.",["begin","belong","behave","believe"],0,"電影「即將開始」。","be about to V = 即將…。behave 守規矩、belong 屬於。"),
  M("v67","r1","Thanks to the doctor's quick ___, the patient got well soon.",["treatment","equipment","argument","department"],0,"醫生的「治療」。","treatment = 治療。equipment 設備、argument 爭論、department 部門。"),
  M("v68","r1","The store is offering a 30% ___ on all winter clothes this week.",["discount","account","amount","count"],0,"冬衣打七折。","discount = 折扣。account 帳戶、amount 數量。"),
  M("v69","r1","It is ___ that he will come to the party. He has been sick in bed for days.",["unlikely","unable","unhappy","unwilling"],0,"病了好幾天 → 他「不太可能」來。","It is unlikely that... = 不太可能…。"),
  M("v70","r1","Tom ___ a lot of weight after he started jogging every day.",["lost","missed","reduced","left"],0,"每天慢跑後「瘦了」很多。","lose weight = 變瘦、減重；「瘦了很多」固定說 lose a lot of weight，不說 reduce a lot of weight。"),

  /* ---------- 閱讀二・段落填空（每篇 5 空，至少 1 題選一整句） ---------- */
  G("c01","r2","cloze","Learning to Say No",[
    "Many people find it hard to say no. When a friend asks for help, they agree even if they are already very busy. They are afraid that the friend will be [[1]] with them. However, saying yes all the time can make you tired and stressed. [[2]], you may not have enough time to do your own work well.",
    "Experts say that it is fine to [[3]] a request politely. You can say, \"I'd love to help, but I can't this week.\" It is also a good idea to [[4]] another way to help, such as introducing someone else who has time. [[5]] Real friends will understand that you have your own life, too."
  ],[["stressed","有壓力的"],["expert","專家"],["request","請求"],["politely","有禮貌地"]],[
    B("c01a",1,["angry","pleased","familiar","satisfied"],0,"怕朋友會對他們怎樣？","be angry with sb. = 對某人生氣。"),
    B("c01b",2,["As a result","By the way","On the other hand","In the beginning"],0,"太累 → 結果沒時間把自己的事做好。","As a result = 結果（因果）。"),
    B("c01c",3,["turn down","turn on","take up","look up"],0,"有禮貌地「拒絕」請求。","turn down a request = 拒絕請求。"),
    B("c01d",4,["suggest","complain","pretend","forget"],0,"「建議」別的幫忙方式。","suggest + 名詞 = 建議…。"),
    B("c01e",5,["Saying no does not mean you are a bad friend.","Your friends will probably stop talking to you.","Introducing someone else is a very stressful job.","You should always agree to help if you have time."],0,"空格前建議可以介紹別人幫忙，空格後說「真正的朋友會體諒你也有自己的生活」。","(A) 拒絕不代表你是壞朋友，合理接續後文「真正的朋友會體諒」。(B) 朋友可能將不再和你說話，與後文「朋友會體諒」完全矛盾。(C) 介紹別人是很有壓力的事，過度聚焦細節，無法銜接後文的結論。(D) 如果有空就應該答應幫忙，與本段「學會拒絕」的主旨不符。")
  ]),
  G("c02","r2","cloze","The Night Market Tour",[
    "Last weekend, our English club took a group of exchange students from Canada to Raohe Night Market. Most of them had never [[1]] a night market before, so they were surprised by the crowds and the smells. We let them try stinky tofu first. At first they didn't want to eat it, [[2]] after one bite, two of them asked for more!",
    "[[3]] The students took a lot of photos of the colorful lights and the long lines in front of the famous pepper bun stand. One of them said the night market was the most [[4]] part of his trip because it showed him how Taiwanese people really live. Before we said goodbye, they [[5]] us to visit them in Toronto someday."
  ],[["exchange student","交換學生"],["crowd","人群"],["stinky tofu","臭豆腐"],["bite","一口"],["pepper bun","胡椒餅"],["stand","攤子"]],[
    B("c02a",1,["been to","gone","come from","heard"],0,"從沒「去過」夜市。","have been to = 曾經去過。have gone to 是已經去了（人不在這裡）。"),
    B("c02b",2,["but","so","because","or"],0,"一開始不想吃，「但」咬一口之後…","前後語意相反 → but。"),
    B("c02c",3,["The food was not the only thing they enjoyed.","We then took them to a famous restaurant for dinner.","The pepper bun stand was closed for the weekend.","The exchange students will leave Taiwan next month."],0,"空格前提到交換學生吃了臭豆腐還想再吃，空格後提到他們拍了燈光和胡椒餅攤位大排長龍的照片。","(A) 食物不是他們唯一喜歡的東西，完美承接前後文，將焦點從食物轉移到夜市的其他事物。(B) 接著帶他們去知名餐廳吃晚餐，與後文繼續逛夜市攤位拍照的行程矛盾。(C) 胡椒餅攤位週末沒營業，與後文「胡椒餅攤前大排長龍」矛盾。(D) 交換學生下個月將離開台灣，跳脫了正在描述的夜市行程，使語意中斷。"),
    B("c02d",4,["memorable","terrible","comfortable","responsible"],0,"旅程中最「難忘」的部分。","memorable = 難忘的。"),
    B("c02e",5,["invited","refused","reminded of","complained"],0,"___ + 人 + to V。","invite sb. to V = 邀請某人…。")
  ]),
  G("c03","r2","cloze","Notice to All Residents",[
    "Dear Residents,",
    "The water in our building will be [[1]] off from 9 a.m. to 3 p.m. next Tuesday, May 14, because workers need to replace some old pipes. Please [[2]] enough water before Tuesday morning for cooking and washing. [[3]] The elevator on the east side will also be out of service during the repairs, so please use the west elevator [[4]].",
    "We are sorry for the trouble this may cause. If you have any questions, please [[5]] the management office at 2345-6789.",
    "Management Office, Green Garden Apartments"
  ],[["resident","住戶"],["replace","更換"],["pipe","水管"],["out of service","停止使用"],["management office","管理室"]],[
    B("c03a",1,["turned","taken","given","put"],0,"大樓要停水，想想「關掉」水、電的動詞片語怎麼說。","be turned off = 被關掉。"),
    B("c03b",2,["store","spend","waste","order"],0,"事先「儲存」足夠的水。","store water = 儲水。"),
    B("c03c",3,["Remember to keep your taps closed until the work is finished.","The water will be back on by noon on Tuesday.","The workers will start replacing the pipes next Wednesday.","Please do not use the west elevator during this time."],0,"空格前提醒住戶儲水，空格後提到東側電梯將停用，請改搭西側電梯。這是一篇大樓施工公告。","(A) 提醒施工結束前水龍頭要關好，符合停水公告的實用注意事項。(B) 水在星期二中午前就會恢復，與前文「停水到下午三點」矛盾。(C) 工人下週三才開始換水管，和前文「下週二施工、停水」的日期矛盾。(D) 請勿在此期間使用西側電梯，與後文「請改搭西側電梯」完全衝突。"),
    B("c03d",4,["instead","either","already","yet"],0,"東側電梯停用 → 「改」搭西側。","instead = 改用、作為替代。"),
    B("c03e",5,["contact","connect","collect","correct"],0,"有問題請「聯絡」管理室。","contact sb. = 聯絡某人（不加 to）。")
  ]),
  G("c04","r2","cloze","Why Do Cats Purr?",[
    "Most cat owners know the soft sound their cats make when they are being petted. This sound, called purring, usually [[1]] that a cat is happy and relaxed. [[2]], scientists have found that cats also purr when they are hurt, sick, or giving birth.",
    "Some scientists believe that purring may help cats [[3]]. The sound waves of purring have a frequency that can help bones and muscles heal faster. [[4]] The healing power of purring may be why cats can recover from falls better than many other animals. So the next time your cat purrs, it may be [[5]] more than just saying \"I love you.\""
  ],[["purr","（貓）呼嚕"],["pet","撫摸"],["give birth","生產"],["sound wave","聲波"],["frequency","頻率"],["muscle","肌肉"],["heal","癒合"],["recover","復原"]],[
    B("c04a",1,["means","meant","meaning","to mean"],0,"主詞 This sound 是單數、現在的事實。","現在簡單式第三人稱單數 → means。"),
    B("c04b",2,["However","Therefore","For instance","In other words"],0,"前面說快樂才呼嚕，後面說受傷也會 → 轉折。","However = 然而。"),
    B("c04c",3,["heal themselves","catch more mice","sleep longer","find their owners"],0,"下一句說聲波能幫助骨頭、肌肉癒合。","purring 可能幫貓「自我療癒」。"),
    B("c04d",4,["In fact, doctors use similar sound waves to treat some injuries in people.","However, these sound waves can make a sick cat feel worse.","Some cats purr so softly that their owners can hardly hear them.","You should take your cat to the vet if it stops purring."],0,"空格前說明呼嚕聲的聲波能幫助貓咪骨頭和肌肉加速癒合，空格後說這可能是貓咪從高處落下後復原能力較好的原因。","(A) 醫生也用類似的聲波治療人類的傷，補充說明聲波的療效，使後文的推論更具說服力。(B) 這些聲波會讓生病的貓感覺更糟，與前一句「幫助癒合」矛盾。(C) 有些貓呼嚕得很小聲，主人幾乎聽不到，與前後文談的「癒合效果」無關。(D) 如果貓停止呼嚕應帶去看獸醫，偏離了本段探討呼嚕聲「生理療效」的科學解釋。"),
    B("c04e",5,["doing","making","taking","having"],0,"may be ___ more than... = 可能在做的不只是…","be doing more than just V-ing = 不只是在…。")
  ]),
  G("c05","r2","cloze","A Message to Coach Wang",[
    "Dear Coach Wang,",
    "I'm writing to let you know that I won't be able to [[1]] the practice this Saturday. My grandmother is having an operation, and my family will be at the hospital with her. I know the game against Sunrise High is only two weeks [[2]], and I feel bad about missing practice.",
    "[[3]] I will run every morning and practice shooting at the park near my home. If there are any new plays, could you please [[4]] them to me? I'll study them carefully so that I won't [[5]] behind the others.",
    "Thank you for understanding,",
    "Kevin Chen"
  ],[["coach","教練"],["operation","手術"],["play","（球賽）戰術"]],[
    B("c05a",1,["attend","attack","attach","attract"],0,"「參加」練習。","attend = 出席、參加。"),
    B("c05b",2,["away","ago","far","later"],0,"比賽「再過」兩週。","two weeks away = 還有兩週。ago 用在過去。"),
    B("c05c",3,["But I promise I'll keep training on my own.","I hope my grandmother can come to watch our game.","The park near my home is too small for a basketball game.","I will ask the coach of Sunrise High for some advice."],0,"空格前作者對錯過賽前練習感到抱歉，空格後說他每天早上會跑步並在家附近的公園練習投籃。","(A) 但我保證會自己持續訓練，合理連接前文的抱歉與後文的自主練習計畫。(B) 我希望祖母能來看我們的比賽，雖然符合情境，但無法與下一句「每天早上會去跑步和練投籃」產生邏輯連貫。(C) 我家附近的公園太小不能打籃球，與後文「會在公園練習投籃」的語意衝突。(D) 我會去向對手學校的教練請教，寫信給自己的教練卻說要去請教對手，不合邏輯。"),
    B("c05d",4,["send","say","speak","talk"],0,"___ them to me = 把戰術「傳給」我。","send sth. to sb. = 寄／傳給某人。"),
    B("c05e",5,["fall","stay","leave","keep"],0,"___ behind the others = 落後其他人。","fall behind = 落後（不及物）。leave sb. behind 要有受詞。")
  ]),
  G("c06","r2","cloze","Plastic in the Ocean",[
    "Every year, millions of tons of plastic end up in the ocean. Much of it comes from things we use only once, [[1]] straws, bags, and bottles. Plastic does not break down easily. It can stay in the sea for hundreds of years, [[2]] into smaller and smaller pieces.",
    "Sea animals often mistake these pieces for food. A sea turtle, for example, may eat a plastic bag because it looks [[3]] a jellyfish. [[4]] Some countries have already banned plastic bags in stores. We can also help by carrying our own cups and shopping bags. Small changes, if made by [[5]] people, can make a big difference."
  ],[["end up","最後落得"],["straw","吸管"],["break down","分解"],["mistake A for B","把 A 誤認為 B"],["sea turtle","海龜"],["jellyfish","水母"],["ban","禁止"]],[
    B("c06a",1,["such as","as well","so that","instead of"],0,"後面是舉例。","such as = 例如。"),
    B("c06b",2,["breaking","broke","broken","to break"],0,"分詞構句：同時一邊碎成更小片。","..., breaking into smaller pieces（主動、同時發生 → V-ing）。"),
    B("c06c",3,["like","as","alike","likely"],0,"look ___ + 名詞 = 看起來像…","look like + 名詞。alike 是形容詞，不接名詞。"),
    B("c06d",4,["This kind of mistake can make the animals sick or even kill them.","Jellyfish are actually a very common food for sea turtles.","Fortunately, these bags will break down before the animals eat them.","The stores usually give out plastic bags for free."],0,"空格前提到海洋動物會誤食塑膠，空格後提到國家禁止商店提供塑膠袋，空格處應說明誤食造成的嚴重影響。","(A) 說明誤食會導致動物生病或死亡，合理連接後文的禁塑政策。(B) 僅補充海龜的飲食習慣，未點出塑膠的危害；(C) 說塑膠袋會先分解，與第一段「塑膠不易分解」矛盾；(D) 說明商店免費提供塑膠袋，打斷了「動物誤食」與「政府禁塑」的因果邏輯。"),
    B("c06e",5,["millions of","a little","few","each"],0,"小改變如果「很多人」做…","millions of people = 數百萬人；呼應文中 millions of tons。")
  ]),
  G("c07","r2","cloze","My First Part-Time Job",[
    "Last summer, I got my first part-time job at a breakfast shop near my school. I had to get up at five every morning, which was really hard for me [[1]]. My job was to take orders and make drinks. On my first day, I made so many [[2]] that I wanted to quit. I gave one customer milk tea [[3]] black tea, and I forgot to give another his change.",
    "Luckily, the owner, Mrs. Lee, was very patient. She showed me how to write down orders clearly. [[4]] By the end of the summer, I could remember the orders of most regular customers. The job taught me that every skill takes time to [[5]], and that making mistakes is part of learning."
  ],[["part-time","兼職的"],["take orders","幫客人點餐"],["customer","顧客"],["change","零錢"],["owner","老闆"],["regular customer","常客"]],[
    B("c07a",1,["at first","at last","at once","at least"],0,"一開始很難（後來習慣）。","at first = 起初。at last 最後、at once 立刻。"),
    B("c07b",2,["mistakes","friends","promises","decisions"],0,"第一天犯了很多…，想辭職。","make mistakes = 犯錯。"),
    B("c07c",3,["instead of","because of","in front of","out of"],0,"給了奶茶「而不是」紅茶。","instead of = 而不是。"),
    B("c07d",4,["After a few weeks, I became much faster and more careful.","Mrs. Lee asked me to take orders by myself on the first day.","Most of the regular customers ordered milk tea for breakfast.","I decided to quit the job because it was too difficult."],0,"空格前說老闆教我怎麼寫點單，空格後說暑假結束時我已經能記住常客的點單，代表中間有一段進步的過程。","(A) 說明幾週後變得更快更細心，連接前後文的進步過程。(B) 時間點跳回第一天，與前後文的時間順序不符；(C) 描述客人的餐點內容，偏離了作者學習與進步的主題；(D) 說決定辭職，與下一句「暑假結束時」還在工作並學到經驗的結局矛盾。"),
    B("c07e",5,["develop","destroy","delay","deliver"],0,"每種技能都需要時間來「培養」。","develop a skill = 培養技能。")
  ]),
  G("c08","r2","cloze","Sunny Hill Library: New Rules",[
    "Starting from March 1, Sunny Hill Library will [[1]] some new rules. First, each member can borrow up to eight books at a time, instead of six. Second, books can be returned at any of the city's twelve libraries, [[2]] where you borrowed them.",
    "However, there will be a small change to late fees. Books returned late will cost NT$5 per day, [[3]] NT$2 before. [[4]] Members can now renew books online up to two times, as long as no one else has [[5]] them. For more information, please visit our website or ask at the front desk."
  ],[["member","會員"],["up to","最多到"],["late fee","逾期費"],["renew","續借"],["as long as","只要"]],[
    B("c08a",1,["introduce","interrupt","imagine","improve"],0,"圖書館要「推行」新規定。","introduce rules = 推出、實施規定。"),
    B("c08b",2,["no matter","no longer","not only","none of"],0,"「不論」在哪裡借的。","no matter where = 不論在哪裡。"),
    B("c08c",3,["compared with","thanks to","as well as","in spite of"],0,"每天五元，「相較於」以前兩元。","compared with = 和…相比。"),
    B("c08d",4,["To help members avoid these fees, we are also making renewing easier.","You can pay the late fees at any of our twelve libraries.","The library will use the extra money to buy more new books.","Therefore, books can no longer be renewed online."],0,"空格前提到逾期費調漲，空格後提到現在可以「線上續借」兩次，空格處應是連接這兩件事的橋樑。","(A) 點出為了幫會員避免逾期費，所以讓續借更方便，完美銜接前後文。(B) 說明繳費地點，無法引導出下一句的續借功能；(C) 說明罰款的用途，與後文的線上續借無關；(D) 說不能再線上續借，直接與下一句「現在可以線上續借」矛盾。"),
    B("c08e",5,["reserved","returned","repaired","repeated"],0,"只要沒有別人「預約」。","reserve = 預約、預訂。")
  ]),
  G("c09","r2","cloze","The Boy Who Planted Trees",[
    "When Jadav was sixteen, a big flood washed many snakes onto a sandbar near his village in India. The snakes died in the hot sun because there were no trees to [[1]] them. Jadav was so sad that he decided to do something. He started planting small trees on the sandbar by [[2]].",
    "People laughed at him at first. [[3]] He kept planting and watering the trees every day for more than thirty years. Today, the sandbar has become a forest [[4]] than 500 soccer fields. Elephants, tigers, and many kinds of birds now live there. Jadav's story shows that one person's effort can really [[5]] the world."
  ],[["flood","洪水"],["sandbar","沙洲"],["effort","努力"]],[
    B("c09a",1,["protect","produce","punish","publish"],0,"沒有樹「保護」牠們免於烈日。","protect = 保護。publish 出版。"),
    B("c09b",2,["himself","itself","yourself","themselves"],0,"by + 反身代名詞 = 獨自。","by himself = 獨自一人。"),
    B("c09c",3,["But he did not give up.","He was so angry that he left the village.","Therefore, the villagers decided to plant trees with him.","The snakes finally found a safe place to hide."],0,"前一句說人們一開始嘲笑他，下一句說他持續種樹三十年，代表他沒有受到別人影響。","(A) 「但他沒有放棄」表達強烈對比，完美連接他被嘲笑卻堅持三十年的行動。(B) 說他生氣離開村莊，與下一句持續種樹矛盾；(C) 說村民決定和他一起種，與前一句「嘲笑他」不符；(D) 說蛇終於找到地方躲，但當時樹苗才剛種下，不符合時間邏輯。"),
    B("c09d",4,["larger","more large","largest","as large"],0,"後面有 than。","比較級 larger than。"),
    B("c09e",5,["change","charge","chase","check"],0,"一個人的努力能「改變」世界。","change the world = 改變世界。")
  ]),
  G("c10","r2","cloze","Email: Room Booking",[
    "Dear Ms. Wu,",
    "Thank you for choosing Ocean View Hotel. This email is to [[1]] your booking of a double room for two nights, from July 20 to 22. Breakfast is included and will be served from 6:30 to 10:00 a.m. in the restaurant on the second floor.",
    "Check-in time is 3 p.m. [[2]] you arrive earlier, you are welcome to leave your bags at the front desk. [[3]] If you need a ride from the train station, please let us know your arrival time at least one day [[4]]. We look forward to [[5]] you soon.",
    "Best regards,",
    "Allen Huang, Front Desk Manager"
  ],[["booking","預訂"],["double room","雙人房"],["include","包含"],["serve","供應"],["ride","接送"],["arrival","抵達"]],[
    B("c10a",1,["confirm","consider","contain","continue"],0,"這封信是要「確認」你的訂房。","confirm a booking = 確認預訂。"),
    B("c10b",2,["If","Unless","Although","Because"],0,"「如果」你提早到。","If = 如果；unless 是除非。"),
    B("c10c",3,["Our hotel also offers a free shuttle bus service.","You can also enjoy your breakfast in the restaurant.","The front desk will be closed after 3 p.m. every day.","However, we do not provide any transportation services."],0,"下一句提到「如果您需要從火車站接送」，代表這句應該先提到飯店有提供相關的交通服務。","(A) 先說明飯店有提供免費接駁車，下一句再請客人提供抵達時間，邏輯連貫。(B) 早餐資訊在第一段已說明，放在此處會打斷抵達與交通的主題；(C) 說櫃台下午三點後關閉，與三點可入住的資訊矛盾；(D) 說不提供交通服務，與下一句可以安排火車站接送完全矛盾。"),
    B("c10d",4,["in advance","in person","in time","in fact"],0,"至少一天「前」告知。","in advance = 事先。"),
    B("c10e",5,["seeing","see","saw","be seen"],0,"look forward to 的 to 是不定詞還是介系詞？後面的動詞要用什麼形式？","to 是介系詞 → seeing。")
  ]),

  /* ---------- 閱讀三・閱讀理解（每組 3 題；含多文本） ---------- */
  G("r01","r3","notice","Rainbow Fitness Center",[
      "【Text 1: Notice】",
      "Summer Special at Rainbow Fitness Center!",
      "Are you ready to get in shape this summer? Join us before June 30 to enjoy our special offers!",
      "- Monthly Membership: NT$1,200 per month. (Note: You must sign up for at least six months.)",
      "- Annual Membership: NT$11,000 per year. If you choose this option, you will receive two complimentary sessions with our professional fitness coaches.",
      "- Student Discount: Show us a valid student ID card and get 20% off any of the plans above.",
      "Operating Hours:",
      "Monday to Friday: 6:00 a.m. - 11:00 p.m.",
      "Saturday and Sunday: 8:00 a.m. - 8:00 p.m.",
      "All members can use our shower towels and storage lockers for free. Please note that the indoor swimming pool is currently undergoing maintenance and will not be available until July 15. We apologize for the inconvenience.",
      "【Text 2: Email】",
      "To: service@rainbowfitness.com",
      "From: joe.chen@mail.com",
      "Date: June 25",
      "Subject: Question about the annual membership",
      "Dear Rainbow Fitness Team,",
      "My name is Joe, and I am currently a university student. I saw your summer promotion online and I am very interested in joining your gym. I would like to sign up for the annual membership. However, I noticed that the swimming pool is closed right now. Since swimming is my main exercise, I am wondering if my membership can start on July 15 instead of today, but still get the student discount and the free coaching sessions from the summer special.",
      "Thank you for your time.",
      "Best regards,",
      "Joe Chen"
    ],[["complimentary","免費贈送的"],["maintenance","維修"]],[
      Q("r01a","Based on the notice, how much does Joe have to pay for the membership he wants?",["NT$8,800","NT$11,000","NT$9,600","NT$14,400"],0,"Joe 是大學生，想報名年度會員，請計算折扣後的價格。","正確答案是 (A)。根據 Text 2，Joe 是大學生（university student）且想報名年度會員（annual membership）。Text 1 指出年度會員是 11,000 元，憑學生證可享八折（20% off），因此 11,000 × 0.8 = 8,800。(B) 是未打折的年費。(C) 是月費 1,200 乘以 8 個月的錯誤計算。(D) 是月費 1,200 乘以 12 個月的價格。"),
      Q("r01b","Which is TRUE about the fitness center?",["People who work out there are provided with items to dry themselves.","The gym is open for the same amount of time every day of the week.","Customers are allowed to buy a membership for just thirty days.","The water facility will be ready for use at the beginning of June."],0,"請根據 Text 1 的內容逐一核對選項。","正確答案是 (A)。Text 1 提到「All members can use our shower towels... for free」，表示健身房會提供毛巾讓顧客擦乾身體。(B) 錯誤，平日營業 17 小時，週末僅 12 小時。(C) 錯誤，月費方案最少需報名六個月（at least six months）。(D) 錯誤，游泳池要到 7 月 15 日才會重新開放，而非六月初。"),
      Q("r01c","What is the main purpose of Joe's email?",["To ask if he can delay the start date of his plan while keeping the special offers.","To complain about the poor condition of the swimming pool at the gym.","To apply for a job as a professional fitness coach for the summer.","To request a larger discount because he is a university student."],0,"閱讀 Text 2 的後半段，了解 Joe 寫信的主要訴求。","正確答案是 (A)。Joe 在信中提到因為游泳池關閉，他希望會員資格能從 7 月 15 日才開始，但同時保留夏季促銷的學生折扣與免費教練課。(B) 錯誤，他只是提到泳池關閉，並沒有抱怨泳池狀況差。(C) 錯誤，他是想報名當會員，不是應徵教練。(D) 錯誤，他只想確認是否能享有公告上的八折優惠，並沒有要求更大的折扣。")
    ]),
  G("r02","r3","article","Sleeping with Your Phone",[
      "Many modern teenagers have a habit of keeping their smartphones right next to their pillows when they go to bed. Some young people claim that this practice actually helps them relax and drift off to sleep, as they enjoy listening to soft music or watching short, entertaining videos before closing their eyes. However, medical experts strongly warn that sleeping with a phone so close can have serious negative effects on a person's health.",
      "The primary issue is the artificial blue light produced by smartphone screens. This specific type of light tricks our brains into believing that the sun is still up. Consequently, our bodies reduce the production of melatonin, an important chemical that makes us feel tired. When this happens, it naturally takes much longer for individuals to fall asleep. Furthermore, even if you manage to fall asleep, incoming text messages, app updates, and other notifications can cause your phone to light up or make noises. These sudden interruptions can easily wake you up in the middle of the night, sometimes without you even fully realizing it, which lowers your overall sleep quality.",
      "To solve this problem, doctors highly recommend leaving your mobile devices in a completely different room at least half an hour before you plan to sleep. For those who argue that they need their phones to wake them up in the morning, experts suggest a simple alternative: purchase an inexpensive, old-fashioned alarm clock. By making this small change to your nighttime routine, you might be pleasantly surprised by how much more energetic and refreshed you feel the next day."
    ],[["artificial","人造的"],["melatonin","褪黑激素"],["alternative","替代方案"]],[
      Q("r02a","What is the main idea of the article?",["Having mobile devices close by at night can negatively affect how well we rest.","Teenagers should spend more time watching educational videos before bed.","The blue light from screens is necessary for producing sleep chemicals.","Old-fashioned alarm clocks are becoming more expensive in modern times."],0,"文章整體在探討睡前把手機放床邊會帶來什麼影響？","正確答案是 (A)。文章首段點出睡覺時把手機放旁邊對健康有負面影響，第二段解釋藍光和通知如何干擾睡眠，第三段提出解決方案，因此主旨是手機放床邊會影響睡眠品質。(B) 錯誤，文章並未鼓勵睡前看教育影片。(C) 錯誤，藍光會「減少」睡眠化學物質的產生，而非必要。(D) 錯誤，文章建議買「便宜的」（inexpensive）傳統鬧鐘，並未說它們變貴。"),
      Q("r02b","According to the article, what is the effect of the light from phone screens?",["It misleads the mind into thinking that it is not yet nighttime.","It helps the body produce a chemical that makes people feel tired.","It prevents the phone from receiving sudden messages or updates.","It damages the eyes of young people who watch too many videos."],0,"定位到第二段關於 blue light 的描述。","正確答案是 (A)。第二段提到藍光會欺騙大腦，讓大腦以為太陽還沒下山（tricks our brains into believing that the sun is still up），即誤導大腦以為還不是晚上。(B) 錯誤，藍光會「減少」（reduce）讓人感覺疲倦的化學物質。(C) 錯誤，藍光與阻擋訊息無關。(D) 錯誤，文章探討的是睡眠問題，並未提及藍光會損害視力。"),
      Q("r02c","In the second paragraph, what does the word 'interruptions' refer to?",["The sounds and flashes from the phone that disturb sleep.","The soft music that teenagers listen to before falling asleep.","The medical experts who warn people about bad nighttime habits.","The inexpensive alarm clocks that wake people up in the morning."],0,"查看第二段 'interruptions' 前面一句話提到了什麼事物。","正確答案是 (A)。'interruptions'（干擾）的前一句提到，手機收到訊息或通知時會發光或發出聲音（cause your phone to light up or make noises），這些突如其來的干擾會把人吵醒，因此指的是手機發出的聲光。(B) 錯誤，輕音樂是第一段提到的放鬆方式。(C) 錯誤，醫學專家是提出警告的人，不是干擾。(D) 錯誤，便宜的鬧鐘是第三段提出的解決方案。")
    ]),
  G("r03","r3","article","Two Messages",[
      "【Text 1: Email】",
      "From: Emma",
      "To: Kelly",
      "Subject: Movie and Dinner Tomorrow!",
      "Date: Friday, October 15, 6:10 p.m.",
      "Hi Kelly,",
      "Are we still on for our movie date at Star Cinema tomorrow? I tried to buy tickets online for the 2:30 p.m. showing of \"Ocean Hero,\" but it seems that all the seats have been taken. Because of that, I went ahead and reserved two tickets for the next showing, which begins at 4:10 p.m. I hope that works for you! Let's meet by the ticket office at 3:50 p.m. so we can go inside together.",
      "Also, I heard there is a new hot pot restaurant right next to the theater. My sister went there last week and said the food was amazing. Would you like to have dinner there after the movie? Let me know what you think!",
      "Best,",
      "Emma",
      "【Text 2: Email】",
      "From: Kelly",
      "To: Emma",
      "Subject: Re: Movie and Dinner Tomorrow!",
      "Date: Friday, October 15, 9:45 p.m.",
      "Hi Emma,",
      "Sorry for the late reply! I just finished my homework and saw your email. The 4:10 p.m. showing is actually much better for me. I have a piano class that doesn't end until 3:30 p.m., and taking the bus to the cinema usually requires at least half an hour. I will head straight to the theater after my class, but I might not make it by 3:50. Could you pick up my ticket first and wait for me in the lobby? I promise to give you the money when I see you.",
      "As for dinner, hot pot sounds wonderful! However, as you know, I stopped eating meat a few months ago. Could you check if they offer a vegetarian soup base? If they do, I would love to try it.",
      "See you tomorrow,",
      "Kelly"
    ],[["reserve","預訂"],["lobby","大廳"],["vegetarian","素食的"]],[
      Q("r03a","Why did Emma book the 4:10 show?",["The earlier screening was completely full.","Kelly requested a later time for the movie.","The tickets for the afternoon were cheaper.","She had to attend a music class until 3:30."],0,"請看第一封電子郵件的第一段。","正解為 (A)。第一封信提到 2:30 的場次「all the seats have been taken」（座位全滿），因此改訂 4:10 的場次，(A) 符合文意。(B) Kelly 事前並未要求改時間；(C) 信中未提及票價；(D) 上音樂課的人是 Kelly，不是 Emma。"),
      Q("r03b","What time will Kelly probably arrive at the cinema?",["Sometime around four o'clock.","Before three thirty in the afternoon.","Exactly at three fifty.","Right after the movie starts."],0,"請看第二封電子郵件的第一段，計算下課時間與搭車時間。","正解為 (A)。第二封信中 Kelly 提到她的鋼琴課 3:30 結束，且搭公車需要至少半小時（requires at least half an hour），因此到達電影院的時間大約是 4:00，(A) 最合理。(B) 3:30 才剛下課；(C) 她信中明說可能無法在 3:50 趕到；(D) 電影 4:10 開始，她會在這之前抵達。"),
      Q("r03c","What can we learn about Kelly?",["She requires a meal without any meat.","She has already paid for her movie ticket.","She dislikes the taste of hot pot restaurants.","She plans to drive her car to the theater."],0,"請看第二封電子郵件的第二段。","正解為 (A)。第二封信中 Kelly 提到自己幾個月前不吃肉了（stopped eating meat），並詢問是否有素食湯底，故 (A) 正確。(B) 她請 Emma 先取票，見面再給錢；(C) 她覺得吃火鍋聽起來很棒（sounds wonderful）；(D) 她將搭公車（taking the bus）前往。")
    ]),
  G("r04","r3","notice","City Marathon — Information for Runners",[
      "【Text 1: Notice】",
      "City Marathon — Information for Runners",
      "Date: Sunday, December 8",
      "Start Location: City Hall Square",
      "Event Details:",
      "• Full Marathon (42 km): The race begins at 5:30 a.m. Runners must complete the course within 6 hours.",
      "• Half Marathon (21 km): The race begins at 6:00 a.m. The time limit to finish is 3 hours.",
      "• Fun Run (5 km): The race begins at 7:30 a.m. There is no strict time limit for this event. However, any children under the age of 12 must be accompanied by an adult throughout the entire run.",
      "Important Rules:",
      "• Runner Packages: All participants must pick up their runner number and event T-shirt at City Hall Square on December 6 or 7, between 10:00 a.m. and 7:00 p.m. Please note that these items will NOT be distributed on the morning of the race.",
      "• Traffic Control: To ensure the safety of all runners, the roads surrounding City Hall will be completely closed to cars and motorcycles from 4:00 a.m. until 1:00 p.m. on December 8. We strongly advise everyone to take the MRT to the event.",
      "【Text 2: Email】",
      "From: Event Organizer",
      "To: Registered Runners",
      "Subject: Weather Update for Race Day",
      "Dear Runners,",
      "We are looking forward to seeing you this Sunday! According to the weather report, it might rain lightly in the morning. The race will still take place unless there is a heavy storm. Please remember to bring dry clothes to change into after you finish running. Good luck!"
    ],[["accompany","陪伴"],["distribute","發放"]],[
      Q("r04a","By what time must half marathon runners finish the race?",["By nine o'clock in the morning.","By eight thirty in the morning.","By eleven thirty in the morning.","By one o'clock in the afternoon."],0,"請看第一篇公告中關於半程馬拉松（Half Marathon）的起跑時間與時間限制。","正解為 (A)。半程馬拉松於 6:00 a.m. 起跑，時間限制為 3 小時，因此必須在 9:00 a.m. 前完賽，(A) 正確。(B)(C)(D) 的時間計算皆不符合。"),
      Q("r04b","What is the main purpose of the first text?",["To provide important details and rules for an upcoming running event.","To encourage more citizens to exercise in the morning.","To explain why the roads near City Hall will be closed.","To advertise a new type of sports clothing for runners."],0,"請綜合第一篇公告的標題與各項內容來判斷。","正解為 (A)。第一篇公告列出了各項賽事的起跑時間、限制，以及領取號碼布與交通管制的規定，目的是提供跑者參賽的詳細資訊與規則。(B) 文章並未呼籲市民多運動；(C) 封路只是其中一項規定，非整篇文章的主旨；(D) 文中僅提到發放活動 T 恤，並非廣告運動服飾。"),
      Q("r04c","Mr. Lin wants to join a race with his 8-year-old daughter. Which is TRUE based on the texts?",["They are allowed to participate in the shortest race together.","The girl is old enough to run the half marathon by herself.","They must pick up their runner numbers on the day of the event.","The race will be canceled if there is light rain in the morning."],0,"請看第一篇公告的「Fun Run」規定，以及其他相關規則。","正解為 (A)。公告指出 5 公里的 Fun Run（最短的賽程）規定 12 歲以下兒童必須有大人陪跑，因此林先生可以和 8 歲女兒一起參加，(A) 正確。(B) 8 歲不符合單獨跑半馬的條件；(C) 號碼布必須在 12 月 6 日或 7 日領取，比賽當天不發放；(D) 第二篇信件提到若只是小雨比賽仍會照常舉行（unless there is a heavy storm）。")
    ]),
  G("r05","r3","article","The Man Who Returned the Money",[
      "Last month, a local taxi driver in Tainan made headlines for his kind actions. Mr. Huang, who has been driving a taxi for over twenty years, discovered a leather bag on the back seat of his vehicle at the end of his shift. Inside the bag, he was shocked to find a camera, a German passport, and NT$200,000 in cash. He quickly realized the items belonged to a foreign passenger he had dropped off near the high-speed rail station earlier that afternoon.",
      "Without a second thought, Mr. Huang drove his taxi directly to the nearest police station. He handed the bag over to the officers, hoping they could locate the owner. Fortunately, the police discovered a hotel key card and a business card inside the bag. They immediately contacted the hotel and managed to reach the owner, Ms. Schneider. She was a business executive from Germany traveling to Taipei for a conference. Surprisingly, she had been so busy preparing for her presentation that she had not even realized her bag was missing until the police called.",
      "Ms. Schneider was deeply moved by Mr. Huang's honesty. When she returned to Tainan to collect her belongings, she offered him a reward of NT$20,000 to express her gratitude. However, Mr. Huang politely declined the money. He simply stated that returning lost items is a basic duty and he could not accept payment for doing the right thing. Touched by his response, Ms. Schneider later wrote an email to a local English newspaper, praising the driver and stating that his actions made her business trip to Taiwan truly unforgettable."
    ],[["headline","頭條新聞"],["executive","高階主管"],["gratitude","感激"]],[
      Q("r05a","Why didn't Ms. Schneider report the lost bag to the police?",["She was unaware that she had left it behind.","She was already on a train to Taipei.","She could not speak the local language well.","She thought someone had stolen it at the hotel."],0,"第二段最後一句。","正確答案是 (A)。文章提到她太忙於準備簡報，直到警察打電話來才發現包包不見了（she had not even realized her bag was missing until the police called）。(B) 她已經在去台北的火車上、(C) 她不太會說當地語言、(D) 她以為包包在飯店被偷了，皆非她沒報警的真正原因。"),
      Q("r05b","What is the main purpose of this article?",["To share a heartwarming story about an honest driver.","To warn foreign travelers to be careful with their bags.","To explain how the police help people find lost items.","To encourage taxi drivers to learn foreign languages."],0,"整篇文章的主軸是什麼？","正確答案是 (A)。本文主要講述計程車司機撿到鉅款並物歸原主，且拒收報酬的溫馨故事。(B) 警告外國旅客小心隨身物品、(C) 解釋警察如何幫忙找遺失物、(D) 鼓勵司機學外語，皆非文章主旨。"),
      Q("r05c","What can be inferred about Mr. Huang from the passage?",["He believes doing the right thing is its own reward.","He often finds lost money in his taxi.","He needed the reward money to fix his vehicle.","He has traveled to Germany several times before."],0,"第三段黃先生拒絕報酬時說了什麼？","正確答案是 (A)。黃先生拒絕了兩萬元的報酬，並表示歸還遺失物是基本責任，不能因為做對的事而收錢，可推論他認為「做對的事情本身就是一種回報」。(B) 他常在車上撿到錢、(C) 他需要這筆錢修車、(D) 他去過德國幾次，文章皆未提及。")
    ]),
  G("r06","r3","notice","Instructions: Coffee Maker CM-200",[
      "【Text 1: Notice】",
      "Instructions: Coffee Maker CM-200",
      "Thank you for purchasing the CM-200. Please read the following steps carefully before your first use.",
      "1. Fill the water tank with cold water. Do not exceed the MAX line.",
      "2. Place a paper filter into the basket. Add one scoop of ground coffee for every cup of water.",
      "3. Press the POWER button. A solid red light will appear, indicating the machine is heating up.",
      "4. When the light changes to green (usually after 4 to 5 minutes), the brewing process is complete.",
      "Warning: Never open the top cover while the red light is on, as boiling water may splash out and cause burns.",
      "Maintenance: To keep your coffee tasting fresh, clean the machine with a mixture of water and white vinegar once a month. The machine features an auto-off function and will shut down automatically after 40 minutes of inactivity.",
      "【Text 2: Email】",
      "To: Customer Service <support@cmcoffee.com>",
      "From: David Lin <d.lin@email.com>",
      "Subject: Issue with my CM-200",
      "Hello,",
      "I bought the CM-200 last week. The coffee tasted great at first, but now I am having a small problem. After I press the POWER button, the red light comes on, but it no longer turns green. I waited for over fifteen minutes yesterday, and the coffee never started brewing. I made sure the water was below the MAX line and used cold water as instructed. Could you please let me know if my machine is broken, or if I am doing something wrong?",
      "Thank you,",
      "David"
    ],[["exceed","超過"],["brew","沖泡"],["maintenance","保養"]],[
      Q("r06a","Why did David Lin write the email?",["To ask for help with a machine that is not working properly.","To complain about the bad taste of the coffee.","To order a new part for his coffee maker.","To share a new way to clean the machine."],0,"Text 2 信件的主要目的為何？","正確答案是 (A)。David 寫信提到按下電源後紅燈一直亮著，等了15分鐘都沒變綠燈也沒煮咖啡，因此是寫信尋求故障排除的協助。(B) 抱怨咖啡難喝（信中說一開始 tasted great）、(C) 訂購新零件、(D) 分享清潔機器的新方法，皆與信件內容不符。"),
      Q("r06b","According to the instructions, what is the purpose of using white vinegar?",["It helps maintain the machine in good condition.","It makes the coffee brew much faster.","It prevents the machine from becoming too hot.","It turns off the power after forty minutes."],0,"Text 1 的 Maintenance 部分。","正確答案是 (A)。說明書提到每個月用白醋加水清洗機器一次，可以保持咖啡的風味，即維持機器的良好狀態。(B) 讓咖啡煮得更快、(C) 防止機器過熱、(D) 在四十分鐘後關閉電源，皆非使用白醋的目的。"),
      Q("r06c","Based on the two texts, what is most likely true about David's situation?",["His coffee maker is probably damaged.","He added too much water to the tank.","He opened the top cover during the brewing process.","He used hot water instead of cold water."],0,"綜合 Text 1 的指示與 Text 2 中 David 的描述。","正確答案是 (A)。David 在信中表示他有遵守加冷水且不超過滿水線的規定，但機器仍無法正常運作，推論機器可能壞了。(B) 他加了太多水（信中說低於 MAX 線）、(C) 他在沖泡時打開上蓋（未提及）、(D) 他用了熱水（信中說用冷水），皆與信件描述不符。")
    ]),
  G("r07","r3","article","A Letter to the Editor",[
      "【Text 1: News Article】 City to Build New Parking Lot in Riverside Park",
      "The city government has recently announced a new project to turn a section of Riverside Park into a large parking lot. According to the city's transportation department, the neighborhood surrounding the park has experienced a severe shortage of parking spaces over the past few years. Because of this, drivers frequently leave their cars on narrow streets, which blocks traffic and causes safety problems. The new parking facility is expected to provide spaces for up to 300 vehicles. Construction is scheduled to begin in early October and will take about six months to complete. Officials believe this project will greatly improve traffic flow in the area.",
      "【Text 2: Letter to the Editor】",
      "Dear Editor,",
      "I was deeply disappointed to read about the city's plan to destroy part of Riverside Park for a new parking lot. As a local resident who walks her dog there every morning, I know how important this park is to our community. It is one of the very few green spaces left in our busy neighborhood where people can relax and enjoy nature.",
      "Building a parking facility will only encourage more people to drive, leading to heavier traffic and worse air quality in the area. Instead of wasting money on this project, the government should focus on improving public transportation. If they provide more frequent bus services and create safer paths for bicycles, fewer people will need to drive. I hope the city reconsiders this terrible plan before construction begins.",
      "Sincerely,",
      "Grace Liu"
    ],[["facility","設施"],["reconsider","重新考慮"]],[
      Q("r07a","According to the news article, what is the main reason for the new construction project?",["To solve the problem of cars blocking the local streets.","To create a safer environment for people walking their dogs.","To use the money that the transportation department saved.","To attract more visitors to the neighborhood's green spaces."],0,"請參考第一篇文章（Text 1）的內容。","文章提到駕駛常把車停在狹窄街道上，阻礙交通並造成安全問題，因此建停車場是為了解決此問題，故選 (A)。(B) 是 Grace 寫信提到的遛狗，與建停車場無關；(C) 未提及使用省下的錢；(D) 建停車場會破壞綠地，而非吸引遊客來綠地。"),
      Q("r07b","What is Grace Liu's attitude toward the city's new plan?",["She strongly opposes it because it will damage the environment.","She fully supports it as it will improve traffic safety.","She is worried that the construction will take too long.","She is surprised that the city did not ask for her opinion."],0,"請閱讀第二篇文章（Text 2）中 Grace 表達的情緒與看法。","Grace 在信中表示對此計畫感到失望，認為會破壞綠地、帶來更多車流與空氣汙染，因此她強烈反對，故選 (A)。(B) 她並不支持這項計畫；(C) 她並未提到擔心施工期太長；(D) 她沒有提到對於市府未徵詢意見感到驚訝。"),
      Q("r07c","What does Grace Liu believe the city government should do instead?",["Make it easier for people to travel without using private cars.","Build the parking facility in a different part of the city.","Charge drivers more money for parking on narrow streets.","Plant more trees and flowers around the new parking lot."],0,"請看第二篇文章（Text 2）的第二段。","Grace 建議政府應專注於改善大眾運輸，提供更頻繁的公車服務和安全的自行車道，也就是讓不開車的出行更便利，故選 (A)。(B) 她沒有建議把停車場蓋在別處；(C) 未提及對違停收更多錢；(D) 她反對建停車場，並非建議在停車場周圍種樹。")
    ]),
  G("r08","r3","article","The History of Bubble Tea",[
      "Bubble tea has become a famous drink all over the globe, but its story began in Taiwan during the 1980s. While there are a few different stories about who actually invented this sweet treat, one of the most well-known stories comes from a tea shop in Taichung. According to this story, a product development manager was attending a boring staff meeting. Just for fun, she decided to drop some sweet tapioca balls, which she had bought from a nearby market, into her glass of iced Assam milk tea. She drank it and thought it was surprisingly delicious. After she shared it with her coworkers, everyone agreed it was a fantastic combination. The shop soon added the creative drink to its menu, and it quickly became their best-selling item.",
      "During the 1990s, the popularity of bubble tea began to grow beyond Taiwan's borders. It first reached neighboring places like Hong Kong and Japan, as well as several countries in Southeast Asia. A few years later, Taiwanese immigrants and students who moved abroad started opening their own tea shops in major cities across the United States and Europe. Today, you can easily find a bubble tea shop in more than seventy countries.",
      "Even though this beverage is tasty and fun to drink, health professionals have raised concerns about it. A large cup of bubble tea can contain a huge amount of sugar, sometimes even more than two cans of soda. Therefore, nutrition experts strongly advise consumers to ask for less sugar when ordering and to treat the drink as a special dessert rather than an everyday habit."
    ],[["tapioca ball","粉圓"],["immigrant","移民"],["beverage","飲料"]],[
      Q("r08a","According to the Taichung tea shop's story, how was bubble tea created?",["An employee mixed two different things together out of boredom.","A manager spent months developing a new recipe for the shop.","A customer brought a special ingredient and asked the shop to use it.","A worker made a mistake while preparing a drink for a meeting."],0,"請參考第一段中關於發明珍珠奶茶的過程。","第一段提到一位經理在無聊的會議中，覺得好玩而把粉圓加進冰奶茶裡，因此是員工因為無聊而將兩者混合，故選 (A)。(B) 並非花費數月研發；(C) 不是顧客帶來的；(D) 是故意加進去的，不是準備飲料時犯的錯。"),
      Q("r08b","What is the main idea of the second paragraph?",["How the drink successfully expanded to international markets.","Why Taiwanese immigrants chose to open businesses abroad.","Which countries have the highest number of bubble tea shops.","What ingredients are needed to make the drink in other countries."],0,"請歸納第二段落的重點。","第二段主要講述珍珠奶茶如何從台灣傳播到香港、日本、東南亞，再由移民和學生帶到歐美，最終在七十多國都能找到，也就是該飲料如何成功擴展到國際市場，故選 (A)。(B) 未說明移民在國外開店的原因；(C) 未比較哪國店數最多；(D) 未提及在國外製作的原料。"),
      Q("r08c","What do health professionals suggest people do regarding bubble tea?",["Consume it only occasionally and reduce its sweetness.","Avoid drinking it completely because it is bad for the body.","Choose soda over bubble tea to lower sugar intake.","Make the drink at home using fresh and natural ingredients."],0,"請參考最後一段中營養專家的建議。","最後一段提到，營養專家強烈建議點餐時要求少糖（ask for less sugar），並將其視為特別的甜點而非日常習慣（treat the drink as a special dessert rather than an everyday habit），故選 (A)。(B) 專家並未要求完全不喝；(C) 文章說珍奶糖分可能比汽水多，但並未建議改喝汽水；(D) 未建議在家自己用天然原料做。")
    ]),
  G("r09","r3","notice","Job Opening: Part-Time Tour Guide",[
      "【Text 1: Notice】",
      "Happy Trails Travel is seeking enthusiastic part-time English-speaking tour guides to lead our popular weekend city walking tours.",
      "Requirements:",
      "• Must be 20 years of age or older.",
      "• Strong English communication skills (GEPT Intermediate or higher required).",
      "• Outgoing personality, comfortable managing groups of up to 25 tourists.",
      "• Previous guiding experience is highly valued but not strictly required.",
      "Pay & Benefits:",
      "• NT$1,500 per guided tour (each tour lasts approximately 5 hours).",
      "• Guides keep 100% of the tips they receive from guests.",
      "• Free mandatory training sessions will be held in mid-August.",
      "How to Apply:",
      "Please email your résumé and a brief self-introduction video (spoken in English, maximum 2 minutes) to jobs@happytrails.com no later than July 31.",
      "【Text 2: Email】",
      "From: Kevin Lin",
      "To: jobs@happytrails.com",
      "Date: July 28",
      "Subject: Application for Part-Time Tour Guide",
      "Dear Hiring Manager,",
      "I am writing to apply for the part-time tour guide position. I am a 22-year-old university student majoring in tourism. Although I have never worked as a professional guide before, I have often shown foreign exchange students around the city, which helped me improve my English speaking skills. I passed the GEPT High-Intermediate test last year. Attached to this email are my résumé and a short video introducing myself. I am available to work every Saturday and Sunday. I look forward to hearing from you.",
      "Best regards,",
      "Kevin Lin"
    ],[["requirement","條件"],["mandatory","強制的"],["brief","簡短的"],["attach","附加"]],[
      Q("r09a","Based on the reading, what is true about Kevin Lin's application?",["He satisfies all the basic requirements for the job.","He has to pass another English test to be accepted.","He is rejected because he has never been a guide.","He sent his application after the company's deadline."],0,"比對 Text 1 的條件與 Text 2 中 Kevin 的個人資料。","Kevin 22歲（符合大於20歲）、通過中高級（符合中級以上）、無經驗（經驗是加分但非必要）、7月28日寄出（符合7月31日前），因此他完全具備應徵資格，(A) 正確。(B) 他已通過中高級，不需重考。(C) 經驗並非必要條件。(D) 他在截止日期前就寄出了。"),
      Q("r09b","What is the main purpose of Kevin's email?",["To provide the required materials for a job opening.","To ask for more details about the training sessions.","To invite foreign exchange students to a city tour.","To complain about the difficulty of the application."],0,"看 Text 2 的主旨與內容。","Text 2 是 Kevin 寄給旅行社的求職信，信中附上了履歷和自我介紹影片，目的是為了應徵兼職導遊並提供公司要求的資料，(A) 正確。(B) 他沒有詢問訓練細節。(C) 他提到帶外籍生逛城市是為了證明自己的能力，而非邀請他們。(D) 信中沒有抱怨申請過程困難。"),
      Q("r09c","What can be inferred about the payment for this job?",["The final amount earned per tour might vary due to guest tips.","The workers have to pay for the training classes in August.","The travel agency offers extra money for working on weekends.","The guides are paid an hourly rate of NT$1,500 for their time."],0,"看 Text 1 的 Pay & Benefits 區塊。","Text 1 提到薪水是每趟 1,500 元加上小費（Guides keep 100% of the tips），代表導遊的總收入會因為客人給的小費多寡而有所不同，(A) 正確。(B) 訓練是免費的（Free mandatory training）。(C) 週末是正常工作時間，未提及額外獎金。(D) 1,500 元是「每趟」的薪水，不是「每小時」。")
    ]),
  G("r10","r3","article","An Email to a Pen Pal",[
      "Hi Daniel,",
      "Thank you so much for your last email and the beautiful photos of the snow in Toronto! It never snows where I live in southern Taiwan, so I was incredibly envious when I saw your pictures. Here in Kaohsiung, it is already November, but the temperature is still around 28 degrees Celsius during the day. I am still wearing T-shirts and shorts most of the time!",
      "In your message, you asked me about the Mid-Autumn Festival. It is certainly one of the most significant traditional holidays in our culture. Traditionally, family members travel from all over the country to gather together. We spend the evening eating sweet mooncakes and juicy pomelos while admiring the bright full moon. However, in recent decades, having an outdoor barbecue has become an essential part of the celebration as well. If you walk down the street on the night of the festival, the delicious smell of grilled meat and vegetables fills the air almost everywhere! It is a wonderful time to bond with relatives and friends.",
      "By the way, my parents and I are currently planning a family vacation to Canada next winter. Since we have never experienced such cold weather, could you give me some advice on what kind of winter clothing I should prepare? Also, since we will be staying near your city for about a week, are there any local attractions or special activities you think we absolutely shouldn't miss? I would really appreciate your suggestions.",
      "I look forward to hearing from you soon.",
      "Best wishes,",
      "Wei-ting"
    ],[["envious","羨慕的"],["significant","重要的"],["bond","建立關係"],["attraction","景點"]],[
      Q("r10a","Why did Wei-ting feel envious of Daniel?",["Daniel gets to experience winter weather that Wei-ting never sees.","Daniel recently went on a fun family vacation to southern Taiwan.","Daniel received a lot of delicious traditional food from his friends.","Daniel did not have to wear heavy winter clothes in November."],0,"看第一段中 Wei-ting 提到 envious 的原因。","第一段 Wei-ting 提到她的家鄉從不下雪，所以看到 Daniel 寄來的多倫多雪景照片感到很羨慕，(A) 正確。(B) Daniel 住在加拿大，沒有去南台灣。(C) 是 Wei-ting 介紹傳統食物，不是 Daniel 收到。(D) Wei-ting 11月還穿短袖，Daniel 那邊已經下雪，需要穿冬裝。"),
      Q("r10b","What is the main purpose of the second paragraph?",["To describe how a specific cultural event is typically celebrated.","To explain the long history behind a traditional Taiwanese food.","To invite a foreign friend to join a family barbecue party.","To compare the major weather differences between two countries."],0,"看第二段的主題句與整體內容。","第二段主要在回答 Daniel 的問題，向他介紹台灣的中秋節（Mid-Autumn Festival）以及人們通常會做什麼（吃月餅、賞月、烤肉等），(A) 正確。(B) 只有提到食物，沒有解釋其歷史。(C) 沒有邀請 Daniel 來參加烤肉。(D) 比較天氣是在第一段和第三段。"),
      Q("r10c","What does Wei-ting hope Daniel will do in his next reply?",["Recommend some interesting places to visit during a future trip.","Send more pictures of the beautiful winter scenery in Toronto.","Explain how people in Canada celebrate their traditional holidays.","Help her buy some heavy winter jackets for her family members."],0,"看第三段 Wei-ting 提出的問題。","第三段 Wei-ting 提到全家明年冬天要去加拿大，詢問 Daniel 該準備什麼冬裝，以及有沒有不容錯過的景點（local attractions），希望他給予旅遊建議，(A) 正確。(B) 她感謝之前的照片，但沒有要求再寄。(C) 沒有問加拿大的節日。(D) 她問該帶什麼衣服，沒有請他幫忙買。")
    ]),
  G("r11","r3","notice","Kids' Summer Science Camp",[
      "【Text 1: Notice】",
      "Kids' Summer Science Camp",
      "Join our exciting summer program designed for children aged 9 to 12! The camp runs from July 7 to July 18, Monday through Friday, between 9:00 a.m. and 4:00 p.m.",
      "- Week 1 (July 7-11): Robots & Coding. Students will build simple machines and learn basic computer programming.",
      "- Week 2 (July 14-18): Space & Rockets. Campers will discover the secrets of the universe and design their own flying models.",
      "Pricing:",
      "The regular price is NT$6,000 per week, or NT$11,000 for the full two-week program. This covers daily lunches, snacks, and all necessary equipment.",
      "Special Offers:",
      "- Early Bird: Register before May 31 to receive a discount of NT$500 per week.",
      "- Family Deal: If you sign up more than one child, the second child gets 10% off the total price.",
      "Important Rule:",
      "All children must be picked up by 4:15 p.m. Our staff members need to go home, so a late charge of NT$200 will be added for every 15 minutes after 4:15 p.m.",
      "【Text 2: Email】",
      "To: Science Camp Office",
      "From: Lisa Wang",
      "Date: May 20",
      "Subject: Registration for my son",
      "Hello,",
      "I would like to register my ten-year-old son, Kevin, for the first week of your summer camp. He is very interested in computers, so the first week's topic is perfect for him. I will pay the fee online today.",
      "Also, I have a question about the pickup time. I usually finish work at 4:00 p.m., but traffic can be bad. If I arrive at 4:30 p.m. on some days, do I still need to pay the extra money? Please let me know.",
      "Thank you,",
      "Lisa Wang"
    ],[["equipment","裝備"],["discount","折扣"],["register","報名"]],[
      Q("r11a","What is one purpose of Lisa Wang's email?",["To ask about the rule for arriving late to get her child.","To request a special discount for her ten-year-old son.","To complain about the heavy traffic near the camp area.","To change her son's registration from the first to the second week."],0,"Text 2 的第二段。","信件第二段提到她通常四點下班但交通可能壅塞，詢問若 4:30 才到是否仍需付額外費用，故選 (A)。(B) 她沒有要求特別折扣；(C) 她只是提到交通可能不好，並非為了抱怨而寫信；(D) 她沒有要更改報名的週次。"),
      Q("r11b","Based on the notice and the email, how much will Lisa Wang pay for her son's registration?",["NT$5,500","NT$6,000","NT$5,400","NT$11,000"],0,"注意報名日期與參加週數。","Lisa 在 5 月 20 日報名（符合 5 月 31 日前的早鳥優惠），且只報名第一週。單週原價為 6,000 元，扣除早鳥優惠 500 元，因此需付 5,500 元，故選 (A)。(B) 是未扣除早鳥優惠的單週原價；(C) 是打九折的價錢，但那是給第二個小孩的優惠；(D) 是兩週合報的原價。"),
      Q("r11c","What will the camp office most likely tell Lisa Wang in their reply?",["She will be charged extra money if she shows up at 4:30 p.m.","She can pick up Kevin at 4:30 p.m. for free due to the traffic.","She should sign up her second child to get a lower price.","She needs to prepare daily lunches and snacks for her son."],0,"Text 1 的 Important Rule。","公告指出，家長必須在 4:15 p.m. 前接走小孩，否則每 15 分鐘會加收 200 元。Lisa 詢問 4:30 p.m. 到是否要付費，營隊最可能的回答是「需要」，故選 (A)。(B) 公告並未說交通阻塞可免除費用；(C) Lisa 信中只提到一個兒子，並未說有第二個小孩；(D) 公告提到費用已包含午餐和點心，不需家長準備。")
    ]),
  G("r12","r3","article","Robots in the Kitchen",[
      "In a small but busy restaurant in Taipei, the noodles are not prepared by an experienced chef. Instead, they are cooked by a large robot arm. Customers simply choose their meals on a tablet at their table. Once the order is sent, the robot boils the noodles, adds the hot soup, and carefully places the bowl on a moving belt. A delicious bowl of noodles is ready to be served in just about ninety seconds.",
      "The restaurant owner, Mr. Chang, says that using the robot saves him a lot of money in the long run. The machine does not need to take breaks, and it never calls in sick. \"It has become very difficult to find young people who are willing to work in a hot and noisy kitchen all day,\" he explains. However, the restaurant still needs human workers. Two staff members are hired to clean the machine, prepare fresh vegetables and meat, and assist older customers who might have trouble using the ordering tablets.",
      "Not everyone is completely happy about having robot cooks. Some regular customers feel that while the food tastes exactly the same as before, the restaurant environment feels much colder and less welcoming. They miss the days when the chef would greet them from the kitchen. Hearing this feedback, Mr. Chang plans to keep the robot but make some changes. He wants to add a small counter near the entrance where customers can chat with a real person, hoping to bring back the warm feeling of his restaurant."
    ],[["experienced","經驗豐富的"],["feedback","回饋意見"],["welcoming","熱情好客的"]],[
      Q("r12a","What is the main idea of the article?",["A restaurant uses a machine to cook, bringing both benefits and challenges.","Robots will soon replace all human workers in Taiwan's food industry.","A restaurant owner lost his business because customers disliked robot chefs.","Cooking noodles with a robot arm is much safer than traditional methods."],0,"綜合整篇文章的重點。","文章介紹了一家餐廳使用機器手臂煮麵，提到這解決了缺工問題（好處），但也讓部分顧客覺得缺乏人情味（挑戰），故選 (A)。(B) 文章只提到一家餐廳，未提及將取代整個餐飲業的員工；(C) 老闆的生意並沒有失敗，他只是打算做些改變；(D) 文章未探討機器煮麵是否比傳統方法更安全。"),
      Q("r12b","According to the article, why are human employees still necessary in Mr. Chang's restaurant?",["To get the ingredients ready and guide people who cannot use the tablets.","To fix the robot arm whenever it stops working during busy hours.","To taste the noodles and make sure the soup is hot enough.","To carry the bowls of noodles from the kitchen to the customers' tables."],0,"第二段結尾。","第二段提到，仍需要人類員工來清潔機器、準備食材（prepare fresh vegetables and meat），以及協助不熟悉平板的年長顧客，故選 (A)。(B) 文中未提到員工需要修理機器；(C) 未提到員工需要試吃或檢查湯的溫度；(D) 麵條是透過輸送帶（moving belt）送出，而非由員工端上桌。"),
      Q("r12c","How does Mr. Chang feel about the complaints from his regular customers?",["He cares about their feelings and plans to make the place friendlier.","He is angry that they do not appreciate his expensive new machine.","He ignores their opinions because the robot saves him a lot of money.","He decides to sell the robot and hire a traditional chef again."],0,"第三段結尾。","第三段指出，聽到顧客覺得餐廳變得冷漠後，張先生計畫在入口處增加一個櫃檯，讓顧客能與真人聊天，希望能找回溫暖的感覺。這表示他很在乎顧客的感受並願意改善，故選 (A)。(B) 他並沒有生氣；(C) 他沒有忽視顧客的意見；(D) 他計畫保留機器人（keep the robot），而非賣掉它。")
    ]),
  G("r13","r3","notice","Weekend Weather — Northern Taiwan",[
      "【Text 1: Weather Forecast】",
      "Saturday: Mostly cloudy in the morning, with a few showers expected in the late afternoon. Temperatures: 19°C–24°C. Chance of rain: 70%.",
      "Sunday: A strong cold front will arrive early in the morning. Expect heavy rain throughout the day and powerful winds along the coast. Temperatures will drop to 14°C–18°C. Chance of rain: 90%.",
      "Monday: The rain will stop, leaving clear but cool weather. Temperatures: 13°C–20°C. Chance of rain: 10%.",
      "Advice: Mountain roads and trails may become extremely slippery on Sunday due to the heavy rain. Hikers are strongly advised to put off their trips. Also, remember to wear warm clothes on Monday morning, as it will be the coldest morning this autumn so far.",
      "【Text 2: Email】",
      "To: Sarah",
      "From: John",
      "Subject: Our hiking trip this Sunday",
      "Hi Sarah,",
      "Did you see the weather forecast for this weekend? I was really looking forward to our hiking trip on Sunday, but it seems like a terrible idea now. The report says a cold front is coming, and it will rain heavily all day. The trails will probably be too dangerous for us to walk on.",
      "Instead of going to the mountains, why don't we just meet up for lunch on Saturday before the rain starts? We could go to that new Italian restaurant downtown. Let me know what you think.",
      "Best,",
      "John"
    ],[["shower","陣雨"],["cold front","冷鋒"],["trail","步道"],["slippery","滑的"]],[
      Q("r13a","What is the main purpose of John's email?",["To suggest changing their plans for the weekend.","To invite Sarah to go hiking on Monday instead.","To complain about the food at a new Italian restaurant.","To ask Sarah to bring warm clothes for their trip."],0,"John 寫這封信的主要目的為何？","John 在信中提到週日天氣不好，步道危險，因此提議取消爬山，改在週六中午一起吃午餐，故 (A) 正確。(B) 他沒有邀請週一去爬山；(C) 他是提議去新餐廳，不是抱怨食物；(D) 他沒有請 Sarah 帶保暖衣物。"),
      Q("r13b","Why does the weather report advise people not to go hiking on Sunday?",["The walking paths could be wet and unsafe.","The mountains will be closed for a special event.","The temperatures will be too high for outdoor activities.","There will be a heavy snowstorm in the morning."],0,"預報中的 Advice 提到什麼原因？","預報中的 Advice 提到「Mountain roads and trails may become extremely slippery on Sunday due to the heavy rain.」，意即山路和步道會因為大雨變得非常濕滑危險，故選 (A)。(B) 未提及封山；(C) 氣溫是下降而非過高；(D) 未提及暴風雪。"),
      Q("r13c","What can be inferred from the weather forecast?",["The temperature has not dropped below 13°C in the mornings this autumn.","People should bring an umbrella if they go out on Monday afternoon.","Saturday will be the coldest and wettest day of the whole week.","The wind will be much stronger in the mountains than on the coast."],0,"從預報中關於週一早晨的描述可以推論出什麼？","預報提到週一早晨氣溫為 13°C，且是「the coldest morning this autumn so far」（今年秋天目前為止最冷的早晨），這表示今年秋天之前的早晨氣溫都沒有低於 13°C，故 (A) 正確。(B) 週一降雨機率僅 10%，不需帶傘；(C) 週日比週六冷且濕；(D) 強風是出現在海岸（along the coast），而非山區。")
    ]),
  G("r14","r3","article","Two Reviews of Lakeside Hotel",[
      "【Review 1 — ★★★★★ by Linda】",
      "My husband and I stayed at the Lakeside Hotel for three nights last week with our two young kids. We had a wonderful time! The family room was huge, and the view of the lake from our balcony was absolutely amazing. The staff were incredibly friendly and even gave the children free ice cream every afternoon, which made them very happy. The only minor problem we experienced was that the Wi-Fi connection was quite slow in our room. However, since we were on a family vacation and wanted to spend quality time together, we didn't really mind being offline. We would definitely love to come back next year!",
      "【Review 2 — ★★☆☆☆ by Mark】",
      "I recently stayed here for a two-day business trip. I chose this hotel because it looked quiet and comfortable. Unfortunately, I had a very frustrating experience. I needed to work on my laptop in my room, but the Wi-Fi kept disconnecting. Because of this, I actually missed an important online meeting with my boss. When I complained to the front desk, the receptionist simply told me that only the lobby has a strong internet connection. The breakfast was quite delicious, and the bed was comfortable, but paying NT$4,800 a night is way too expensive for a hotel that cannot even provide a basic service like stable Wi-Fi. I won't be staying here again."
    ],[["balcony","陽台"],["frustrating","令人沮喪的"],["receptionist","接待員"]],[
      Q("r14a","What do both reviewers agree on regarding the Lakeside Hotel?",["The internet service in the guest rooms was poor.","The price of the hotel rooms was much too high.","The hotel staff were very helpful and polite.","The food served at breakfast was quite tasty."],0,"兩篇評論都提到了飯店的哪一個缺點？","Linda 提到「the Wi-Fi connection was quite slow in our room」，Mark 提到「the Wi-Fi kept disconnecting」，兩人都認為客房內的網路服務不佳，故 (A) 正確。(B)(D) 只有 Mark 提到價格太高和早餐好吃；(C) 只有 Linda 稱讚員工友善。"),
      Q("r14b","Why didn't the internet issue bother Linda during her stay?",["She was there for a holiday and didn't need to use it much.","She spent most of her time using the internet in the lobby.","She brought her own computer and didn't need the hotel's Wi-Fi.","She was given free ice cream to make up for the problem."],0,"Linda 在評論末段解釋了為什麼她不在意網路很慢的原因。","Linda 提到「since we were on a family vacation and wanted to spend quality time together, we didn't really mind being offline」，表示她是在度假，想和家人共度時光，所以不在意無法上網，故 (A) 正確。(B)(C) 未提及；(D) 免費冰淇淋是給小孩的，並非用來補償網路問題。"),
      Q("r14c","Which of the following people would most likely be unhappy staying at this hotel?",["A person who has to do remote work on their computer.","A family looking for a spacious room for their children.","A tourist who wants to enjoy beautiful natural scenery.","A traveler who enjoys eating a good meal in the morning."],0,"根據兩篇評論，這家飯店最致命的缺點會影響到哪一種旅客？","由於飯店房間內的 Wi-Fi 訊號微弱且不穩定（Mark 因此錯過線上會議），因此最不適合需要在房間內用電腦遠距工作的人，故 (A) 正確。(B) 飯店有大房間適合家庭；(C) 飯店有美麗的湖景；(D) 飯店的早餐很好吃，這些旅客都會滿意。")
    ]),
  G("r15","r3","article","Learning a Language with Games",[
      "Twenty years ago, the idea of mastering a foreign language by playing mobile games seemed impossible. Today, however, language-learning applications are incredibly popular, with hundreds of millions of active users worldwide. The secret to their success lies in turning education into entertainment. Users earn virtual coins for giving correct answers, unlock special rewards, and try to maintain a daily habit to protect their learning record. This playful design makes studying feel much less like a chore.",
      "According to recent studies, these digital tools are highly effective for memorizing new vocabulary and understanding basic grammar rules. The reward system also does a great job of keeping learners interested over time. Nevertheless, they have a major weakness: they cannot teach you how to speak naturally. \"Tapping the correct word on your phone does not prepare you for a real-world chat,\" explains Dr. Ellen Moore, a university language instructor. She advises her students to limit their app usage to about fifteen minutes daily. After that, she strongly recommends finding actual humans to talk to, perhaps by attending local language exchange events or joining online discussion groups.",
      "To address this missing piece, several tech companies have recently introduced artificial intelligence features. These smart programs act as virtual partners, allowing users to practice speaking out loud. While this technology sounds promising, experts like Dr. Moore remain careful. It is still too early to tell if chatting with a computer can truly replace the experience of talking with a real person."
    ],[["chore","苦差事"],["promising","有希望的"]],[
      Q("r15a","What is mentioned as a major benefit of using these mobile programs?",["They assist users in remembering new words.","They offer excellent practice for natural speaking.","They completely replace traditional classroom teachers.","They help improve a person's handwriting skills."],0,"請看第二段第一句關於研究指出的優點。","正解為 (A)。第二段指出這些工具對於記憶新單字（memorizing new vocabulary）非常有效，(A) 為換句話說。(B) 與文章相反，文章說它們無法教你自然說話；(C) 和 (D) 文章並未提及。"),
      Q("r15b","What does Dr. Ellen Moore recommend language learners do?",["Combine short digital practice with real human conversations.","Spend several hours a day studying on their smartphones.","Delete all learning software and only read physical books.","Rely entirely on artificial intelligence to practice speaking."],0,"請看第二段後半部 Moore 博士給學生的建議。","正解為 (A)。Moore 博士建議每天用 App 約 15 分鐘，之後去找真人交談（finding actual humans to talk to）。(B) 錯在時間太長；(C) 錯在她並沒有說要刪除軟體；(D) 錯在她是建議找真人，而非完全依賴 AI。"),
      Q("r15c","How does the author feel about the new artificial intelligence features?",["Doubtful about whether they can fully replace human interaction.","Confident that they are much better than talking to real people.","Upset that technology is taking away jobs from human teachers.","Uninterested because the programs are too difficult to use."],0,"請看最後一段最後一句，作者對 AI 的看法。","正解為 (A)。文章最後一句提到，現在要說電腦聊天能否真正取代與真人交談的經驗還「言之過早」（too early to tell），代表作者持保留、懷疑的態度。(B) 錯在並非充滿信心；(C) 和 (D) 未在文中提及。")
    ]),
  G("r16","r3","notice","Train Timetable & Notice",[
      "【Text 1: Train Timetable】",
      "Express Trains from Taipei to Hualien (Daily Service)",
      "Train 402: Departs 07:10, Arrives 09:25 (Ticket: NT$440)",
      "Train 408: Departs 08:30, Arrives 10:35 (Ticket: NT$440)",
      "Train 412: Departs 10:05, Arrives 12:40 (Ticket: NT$440)",
      "Train 416: Departs 12:20, Arrives 14:30 (Ticket: NT$440)",
      "【Text 2: Station Notice】",
      "Attention all passengers traveling to the east coast: Due to emergency track maintenance, Train 408 will not operate on the weekend of October 12 and 13. We apologize for the inconvenience. Travelers who have already purchased seats for this specific service may exchange their tickets for any other available train on the same date at no extra cost. Alternatively, you may request a full refund at the station counter before your original departure time.",
      "【Text 3: Email】",
      "From: Amy Lin",
      "To: Ben Chen",
      "Subject: Hualien Trip this Weekend!",
      "Hi Ben,",
      "I just saw the station announcement! I have a ticket for Train 408 this Saturday (Oct. 12). Since our hotel check-in isn't until 3:00 p.m., I don't want to arrive too early and wait around with my heavy bags. I think I'll change my ticket to the latest morning train instead.",
      "By the way, I know you are going on Sunday (Oct. 13) and you need to meet your client in Hualien before 11:00 a.m. Make sure you check your train schedule!",
      "See you in Hualien,",
      "Amy"
    ],[["maintenance","維修"],["refund","退款"]],[
      Q("r16a","Based on the timetable, which train has the longest travel time?",["Train 412.","Train 402.","Train 408.","Train 416."],0,"請計算 Text 1 中各班列車的出發與抵達時間差。","正解為 (A)。412 次列車從 10:05 行駛至 12:40，總共花費 2 小時 35 分鐘，為四班車中最久的。(B) 為 2 小時 15 分鐘；(C) 為 2 小時 5 分鐘；(D) 為 2 小時 10 分鐘。"),
      Q("r16b","According to the texts, which train will Amy most likely take on Saturday?",["Train 412.","Train 402.","Train 408.","Train 416."],0,"綜合 Text 2 的停駛公告與 Text 3 中 Amy 想換乘的班次條件。","正解為 (A)。Amy 原本搭乘的 408 次列車在週六停駛，她在信中提到不想太早到，所以要換成「早上最晚出發的列車」（the latest morning train）。早上出發的列車有 402、408、412，扣除停駛的 408 後，最晚的早班車是 10:05 出發的 412 次。(B) 太早；(C) 已停駛；(D) 是下午的車。"),
      Q("r16c","What must Ben do to arrive in time for his Sunday meeting?",["Catch the earliest train available that morning.","Take Train 408 as he originally planned to do.","Change his meeting to the afternoon and take Train 416.","Ask Amy to pick him up at the station at noon."],0,"確認 Ben 週日必須抵達的時間，並對照 Text 1 與 Text 2。","正解為 (A)。Ben 必須在週日早上 11:00 前抵達花蓮。原本 10:35 抵達的 408 次列車在週日停駛，因此他只能改搭更早的 402 次列車（09:25 抵達），也就是當天最早的班車。(B) 錯在 408 已停駛；(C) 和 (D) 不符合信中提到他必須在 11:00 前見客戶的條件。")
    ]),
  G("r17","r3","article","Why I Stopped Buying Fast Fashion",[
      "A few years ago, my weekends usually involved a trip to the mall. I would buy new outfits almost every week because the clothes were inexpensive and trendy. I never thought twice about adding another shirt to my collection. However, my perspective shifted completely during a spring cleaning session. Deep inside my closet, I discovered over twenty garments that I had hardly ever worn, and some still had their original price tags attached. Seeing that mountain of barely used clothing made me feel extremely guilty about my wasteful behavior.",
      "Determined to understand the impact of my shopping habits, I started reading about the clothing industry. The facts I found were shocking. I learned that producing a single cotton T-shirt requires thousands of liters of water. Furthermore, the factories that produce these cheap garments often dump harmful chemicals into local rivers. I also discovered that the people making these clothes work long hours in unsafe conditions for very little pay.",
      "Knowing this, I decided to completely change my approach to fashion. Instead of buying cheap items constantly, I now purchase only a few high-quality pieces each season. I make sure these items can be easily mixed and matched. When I want something different, I visit secondhand stores or organize clothing exchange parties with my friends.",
      "This new lifestyle has brought several unexpected benefits. Not only have I saved a significant amount of money, but my mornings are also much less stressful. With fewer clothes to choose from, getting dressed takes only a few minutes. Most importantly, I feel proud that my choices are no longer harming the planet."
    ],[["trendy","流行的"],["garment","衣服"],["chemical","化學物質"]],[
      Q("r17a","What is the main idea of the article?",["To explain how the author developed a more responsible way of shopping.","To introduce the best secondhand clothing stores in the author's city.","To teach readers how to organize their closets and save space.","To discuss the history and development of the modern fashion industry."],0,"整篇文章的主軸。","文章主要講述作者從愛買快時尚，到發現其對環境與勞工的危害，進而改變購物習慣的過程。因此 (A) 解釋作者如何養成更負責任的購物方式為正解。(B) 介紹二手店、(C) 教導整理衣櫃、(D) 討論時尚產業歷史皆非文章主旨。"),
      Q("r17b","What can we infer about the author's past shopping habits?",["She paid more attention to low prices and styles than to clothing quality.","She only bought clothes when her old ones were completely worn out.","She preferred to shop at local markets rather than large shopping malls.","She spent a lot of time researching the materials used in her clothes."],0,"第一段。","第一段提到作者以前每週買新衣，因為便宜又流行（inexpensive and trendy），且從未多想。由此可推論她以前購物較看重價格與款式，而非品質。(B) 衣服穿破才買、(C) 偏好去當地市場、(D) 花很多時間研究衣服材質，皆與第一段描述的過去習慣不符。"),
      Q("r17c","According to the passage, what is one positive result of the author's new lifestyle?",["She experiences less difficulty picking out what to wear each day.","She has learned how to make her own clothes using cheap materials.","She is able to sell her old clothes for a higher price online.","She has received many compliments from friends on her new style."],0,"最後一段。","最後一段提到「With fewer clothes to choose from, getting dressed takes only a few minutes.」（衣服變少，穿衣服只需幾分鐘），也就是每天挑選衣服的困難度降低了。(B) 學會自己做衣服、(C) 在網路上高價賣出舊衣、(D) 得到朋友對她新造型的讚美，文章皆未提及。")
    ]),
  G("r18","r3","notice","Dragon Boat Festival Events at Riverside",[
      "【Text 1: Notice】",
      "Join Us for the Riverside Dragon Boat Festival!",
      "Date: Saturday, June 21",
      "Location: Riverside Park",
      "Celebrate this traditional holiday with a day full of exciting activities for the whole family.",
      "Event Schedule:",
      "09:00 - 12:00: Dragon Boat Races. Watch local teams compete on the river. The championship race begins at 11:30.",
      "10:00 - 16:00: Zongzi-Making Workshop. Learn how to wrap sticky rice dumplings. The fee is NT$150 per person. Please register at the blue tent near the main stage.",
      "13:00 - 15:00: Egg-Standing Challenge. Test your balance skills! It is completely free to enter. Anyone who successfully balances an egg on its end for one full minute will receive a special holiday gift.",
      "Transportation & Rules:",
      "Free shuttle buses will depart every 20 minutes from Central MRT Station, Exit 3. To protect the environment, we will not sell any bottled water. Please bring your own reusable cups. Water stations will be provided throughout the park.",
      "【Text 2: Email】",
      "From: Kevin",
      "To: Sarah",
      "Subject: Dragon Boat Festival this Saturday!",
      "Hi Sarah,",
      "Are you free this Saturday? I was thinking we could check out the festival at Riverside Park. My brother is actually competing in the boat races, and his team made it to the final round! I really want to be there to cheer him on at 11:30.",
      "After that, we could grab some lunch and then try the egg-standing activity. I heard the prize is pretty cool this year. I know you love cooking, so we could also join the dumpling class if you don't mind paying the small fee.",
      "Let me know if you want to go. We can meet at the MRT station at 10:30 and take the free bus together. Don't forget to bring something to drink from!",
      "Best,",
      "Kevin"
    ],[["championship","冠軍賽"],["sticky rice dumpling","粽子"],["balance","使平衡"]],[
      Q("r18a","Based on the email, what time does Kevin most likely want to arrive at Riverside Park?",["Before 11:30.","Exactly at 10:30.","Around 13:00.","After 16:00."],0,"Text 2 第一段與最後一段。","Kevin 在信中提到他想在 11:30 看哥哥的決賽（cheer him on at 11:30），並提議 10:30 在捷運站碰面搭接駁車。因此他最可能希望在 11:30 之前抵達公園。(B) 10:30 是在捷運站碰面的時間、(C) 13:00 是立蛋活動時間、(D) 16:00 活動已結束。"),
      Q("r18b","What must visitors do if they want to get a special holiday gift?",["Keep an egg standing upright for sixty seconds.","Win the final round of the boat race on the river.","Pay NT$150 at the blue tent near the main stage.","Bring their own reusable cups to the water stations."],0,"Text 1 的活動時刻表。","公告中的 Egg-Standing Challenge 提到「Anyone who successfully balances an egg on its end for one full minute will receive a special holiday gift.」（成功讓蛋直立一分鐘的人可獲贈特別節日禮物），sixty seconds 即為 one full minute 的換句話說。(B) 贏得划船決賽、(C) 付費參加包粽子課程、(D) 自備環保杯，皆無法獲得該禮物。"),
      Q("r18c","Why does Kevin tell Sarah \"Don't forget to bring something to drink from\"?",["Because no plastic water bottles will be available for purchase at the park.","Because the weather on Saturday is expected to be extremely hot.","Because they will need to use the cups for the dumpling-making class.","Because drinks are not allowed on the free shuttle buses."],0,"對照 Text 1 的 Transportation & Rules 與 Text 2 的結尾。","公告的最後一段提到「To protect the environment, we will not sell any bottled water. Please bring your own reusable cups.」（為保護環境，不販售瓶裝水，請自備環保杯）。Kevin 提醒 Sarah 帶裝水容器，正是因為現場買不到瓶裝水。(B) 天氣很熱、(C) 課程需要用到杯子、(D) 接駁車上禁止飲食，皆非文章提及的原因。")
    ]),
  G("r19","r3","article","The Four-Day Work Week",[
      "In 2025, a software company in Taichung decided to run a six-month experiment to test a four-day work week. During this period, employees only worked from Monday to Thursday, but they still received their full salaries. The main goal of this trial was to find out whether the staff could maintain their usual productivity while spending fewer hours at the office. The management believed that a shorter work week might reduce stress and improve the overall well-being of their workers.",
      "When the six months were over, the results surprised everyone. Instead of a drop in performance, the total number of tasks completed actually increased by about five percent. Furthermore, the human resources department reported that employees took fewer sick days, and the number of people quitting their jobs reached an all-time low. In a survey, many workers mentioned that having an extra day off allowed them to exercise more often, spend quality time with their families, or even learn new skills.",
      "Despite these positive outcomes, the new system was not perfect for every department. For example, the customer service team faced a major challenge because clients still expected support on Fridays. To solve this issue, the team members had to create a rotating schedule so that someone was always available to answer phone calls and reply to emails. After reviewing the entire experiment, the company announced that the four-day work week would become permanent. However, each department manager will be given the freedom to design a schedule that best fits their specific needs."
    ],[["productivity","生產力"],["well-being","健康與幸福"],["human resources","人力資源"],["rotating","輪流的"],["permanent","永久的"]],[
      Q("r19a","What is the main purpose of this article?",["To report the results of a new working schedule.","To explain why people should work fewer hours.","To advertise a software company in Taichung.","To complain about the heavy workload at work."],0,"文章整體在探討一間公司實施週休三日的實驗與結果。","文章首段介紹實驗目的，第二段說明成效，第三段探討遇到的挑戰與最終決定，因此主旨為報導這項新工時制度的結果。(B) 不是為了說明為何人們「應該」減少工時；(C) 並非廣告；(D) 沒有抱怨工作量大，故選 (A)。"),
      Q("r19b","According to the article, what was one positive effect of the experiment?",["The staff were less likely to call in sick.","The company hired more talented workers.","The employees received a higher salary.","The customer service team got more clients."],0,"請看第二段關於人力資源部門的報告。","第二段提到「employees took fewer sick days」（員工請病假的天數減少），與 (A) 的「less likely to call in sick」意思相符。(B) 未提及招募新員工；(C) 第一段提到薪水維持不變（full salaries），並未增加；(D) 未提及客服團隊獲得更多客戶。"),
      Q("r19c","What can be inferred about the customer service team?",["They cannot all take Fridays off at the same time.","They failed to complete their tasks during the trial.","They were forced to work longer hours than others.","They refused to participate in the six-month experiment."],0,"請看第三段對於客服團隊面臨的挑戰與解決方案。","第三段提到客戶在週五仍需要協助，因此團隊必須建立輪班表（rotating schedule），這暗示他們無法所有人都在週五休假，故選 (A)。(B) 文章說整體工作量完成度上升，並未說他們任務失敗；(C) 未提及他們工時比別人長；(D) 他們有參與實驗，只是需要輪班。")
    ]),
  G("r20","r3","notice","Lost & Found — Greenwood Senior High",[
      "【Text 1: Notice】\nLost & Found Updates — Greenwood Senior High\nHere is a list of items found on campus this week. If you believe any of these belong to you, please visit the Student Affairs Office (Room 105) between 7:30 a.m. and 5:00 p.m. on weekdays.\n• A black umbrella with a wooden handle — found near the gym entrance on Monday.\n• A blue water bottle with a sticker of a cat — found in the library reading area on Tuesday.\n• A pair of reading glasses in a brown leather case — found in Classroom 302 on Wednesday.\n• A student ID card belonging to someone in Class 2-5 — found on the school bus on Thursday.\nPlease note that any items not collected within 30 days will be donated to a local charity. To claim your property, you must provide a detailed description or show some proof of ownership.",
      "【Text 2: Email】\nTo: Student Affairs Office\nFrom: Jay Lin (Class 2-5)\nDate: Friday, October 15\nSubject: Missing Item\n\nDear Sir/Madam,\nI am writing to ask about something I lost earlier this week. I think I left it on the school bus on my way home on Thursday afternoon. It is very important to me because I need it to enter the school library and borrow books. I saw the latest Lost & Found notice on the school website, and I believe the item listed on Thursday is mine. I have a class until 4:00 p.m. today, so I will come to your office right after that to pick it up.\n\nThank you for your help.\nBest regards,\nJay Lin"
    ],[["campus","校園"],["leather","皮革"],["donate","捐贈"],["ownership","所有權"]],[
      Q("r20a","Why did Jay Lin write the email?",["To get back something he left behind.","To report a problem with the school bus.","To ask for permission to use the library.","To complain about the Lost & Found rules."],0,"閱讀 Text 2 的第一段，了解寫信的目的。","Jay 在信中提到「I am writing to ask about something I lost earlier this week... so I will come to your office right after that to pick it up.」，表示他寫信是為了拿回遺失的物品，故選 (A)。(B) 不是要報告校車的問題；(C) 不是要申請圖書館使用權限；(D) 沒有抱怨失物招領的規定。"),
      Q("r20b","Based on the two texts, which item does Jay Lin most likely want to claim?",["The student ID card.","The blue water bottle.","The black umbrella.","The reading glasses."],0,"比對 Text 2 中 Jay 遺失物品的地點、時間與用途，再看 Text 1 的清單。","Jay 在信中說物品是在「週四」於「校車」上遺失的，且他需要用它來「進入圖書館借書」，加上他是 2-5 班的學生。對照 Text 1，週四在校車上找到的是「A student ID card belonging to someone in Class 2-5」（屬於 2-5 班某人的學生證），完全符合條件，故選 (A)。"),
      Q("r20c","In the notice, what does the word \"donated\" mean?",["Given away for free to help others.","Thrown into the trash can directly.","Sold to students at a low price.","Kept in the office for a long time."],0,"根據 Text 1 倒數第二句的上下文推測字義。","Text 1 提到「any items not collected within 30 days will be donated to a local charity」（30 天內未領取的物品將被 donated 給當地慈善機構）。捐給慈善機構即是免費贈送以幫助他人，故選 (A)。(B) 丟進垃圾桶、(C) 低價賣給學生、(D) 長期保管於辦公室，皆不符合語境。")
    ]),
  G("r21","r3","article","Message Board: Should Students Wear School Uniforms?",[
      "【Text 1: Post by Jason, 16】 I strongly believe that school uniforms are a great idea for everyone. When we all dress the same, no one feels bad about not having the newest or most expensive clothes. It helps stop bullying based on what people wear. Besides, it saves me a lot of time every morning. I never have to stand in front of my closet and worry about matching my shirt and pants.",
      "【Text 2: Post by Abby, 15】 I completely disagree with Jason. First of all, uniforms cost a lot of money. My parents had to pay over NT$5,000 for my winter and summer sets, which is a big burden. Also, the material is usually terrible. During the hot summer months, wearing them makes me sweat all day. I think teenagers should be allowed to show their own style through their clothing choices, as long as they look clean and appropriate for school.",
      "【Text 3: Post by Ms. Tsai, teacher】 Both students have shared very good points. At our junior high school, we recently changed our rules to find a balance. Now, students are required to wear their formal uniforms only on Mondays and during special events like the school anniversary. On other days, they can choose to wear the school sports outfits or their own clothes. Since we started this new policy, students seem much happier, and parents are spending less money on buying multiple sets of uniforms."
    ],[["burden","負擔"],["appropriate","合適的"],["formal","正式的"]],[
      Q("r21a","Why does Jason think school uniforms save him time?",["He does not need to make daily decisions about his outfits.","He can wake up later because he sleeps in his uniform.","His parents prepare his clothes for him every morning.","He only has one set of clothes in his closet."],0,"請看 Jason 的貼文。","正解是 (A)，Jason 提到他不用站在衣櫥前煩惱如何搭配衣服，換言之就是省去每天決定穿著的麻煩。(B) 他沒有說穿著制服睡覺，(C) 文章沒提到父母幫他準備，(D) 他沒有說衣櫥裡只有一套衣服。"),
      Q("r21b","What can we infer about Abby's opinion on school uniforms?",["They are unpleasant to wear during the warmer seasons.","They are too cheap and break easily.","They look too similar to the school sports outfits.","They make students feel bad about their families."],0,"請看 Abby 的貼文。","正解是 (A)，Abby 提到在炎熱的夏天穿制服會讓她整天流汗，即溫暖季節穿起來不舒服。(B) 她認為制服很貴而非太便宜，(C) 她沒有將制服與運動服比較，(D) 覺得因衣服而自卑是 Jason 提到的觀點。"),
      Q("r21c","What is the result of the new policy at Ms. Tsai's school?",["It provides a flexible dress code that pleases both students and parents.","It forces students to buy more clothes for special events.","It completely stops students from wearing their own clothes.","It requires teachers to wear uniforms on Mondays as well."],0,"請看 Ms. Tsai 的貼文。","正解是 (A)，Ms. Tsai 提到新政策讓學生只在週一和特別活動穿制服，其他天可穿便服，結果學生更開心且家長省錢，這是一種有彈性的服裝規定。(B) 新政策反而讓家長省錢，(C) 學生其他天可以穿便服，(D) 文章只提到學生的服裝規定，沒提到老師。")
    ]),
  G("r22","r3","article","The Secret Life of Ants",[
      "Although ants are tiny insects, they live in some of the most highly organized societies on Earth. A single ant colony can contain millions of members, and every individual has a specific role to play. The queen's only job is to produce eggs to grow the population. Meanwhile, the worker ants take on all the difficult tasks. They go out to search for food, care for the young insects, and defend their home from danger.",
      "Because ants cannot speak, they communicate with each other primarily through their sense of smell. When a worker ant discovers a good source of food, it leaves a special chemical trail on the ground as it walks back to the nest. Other ants can easily follow this scent to reach the meal. As more ants travel along the same path, they add their own chemicals, making the invisible line even stronger. However, once all the food has been collected, the ants stop releasing the scent, and the trail naturally fades away.",
      "Interestingly, scientists have studied these tiny creatures to solve complex human problems. For instance, delivery companies often struggle to figure out the quickest ways to send packages to different cities. By copying the exact method ants use to find the shortest path to their food, engineers have created smart computer programs. These programs help truck drivers save gas and time, proving that we can still learn a lot from nature."
    ],[["colony","群體；蟻群"],["primarily","主要地"],["release","釋放"],["complex","複雜的"]],[
      Q("r22a","According to paragraph 1, which of the following is NOT a duty of the worker ants?",["Increasing the number of ants in the nest.","Looking for things to eat outside.","Keeping their home safe from attacks.","Looking after the baby insects."],0,"請看第一段關於分工的描述。","正解是 (A)，第一段提到產卵增加數量 (produce eggs to grow the population) 是蟻后 (queen) 的工作，不是工蟻的。(B) 對應 search for food，(C) 對應 defend their home，(D) 對應 care for the young insects。"),
      Q("r22b","In paragraph 2, what does the phrase \"fades away\" mean?",["Slowly disappears.","Changes its color.","Smells much worse.","Becomes totally straight."],0,"請根據第二段最後一句的上下文推敲。","正解是 (A)。第二段提到當食物搬完後，螞蟻不再釋放氣味，因此路徑會自然「fades away」，也就是慢慢消失。(B) 改變顏色、(C) 氣味變糟、(D) 變直，皆不符合上下文邏輯。"),
      Q("r22c","What is the main purpose of the last paragraph?",["To show how ant behavior has helped improve human technology.","To explain why delivery trucks are bad for the environment.","To prove that computers are finally smarter than insects.","To warn people about ants getting into our packages."],0,"請看最後一段的重點。","正解是 (A)，最後一段說明科學家模仿螞蟻找食物的最短路徑來設計電腦程式，幫助物流公司節省時間與燃料，即螞蟻行為如何幫助改善人類科技。(B) 未提及貨車對環境不好，(C) 並非證明電腦比昆蟲聰明，(D) 沒有警告螞蟻會爬進包裹。")
    ])
  ]
});
