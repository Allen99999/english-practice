/* ===== 全民英檢 初級（閱讀＋寫作，原創模擬題） ===== */
const RW = (id, tag, src, instr, start, ans, hint, exp) => ({ id, type: "rewrite", tag, src, instr, start, ans: [].concat(ans), hint, exp });
const ES = (id, tag, prompt, scenes, keywords, model, hint, exp) => ({ id, type: "essay", tag, prompt, scenes, keywords, model, hint, exp, gept: true });   // gept：段落寫作用 AI 批改（aigrade.js）
BANKS.push({
  id: "gept-e", grade: 10, tagIsType: true,
  title: "全民英檢 初級",
  range: "GEPT Elementary 閱讀＋寫作（不含聽力、口說）",
  added: "2026-10-17",
  note: "依 2021 年起的新題型自編模擬題：閱讀＝詞彙、段落填空、閱讀理解；寫作＝句子改寫、句子合併、重組、段落寫作（約 50 字）",
  exams: [
    { name: "閱讀測驗", tags: ["g1", "g2", "g3"] },
    { name: "寫作測驗", tags: ["g4", "g5", "g6", "g7"] }
  ],
  timeLimits: [[["g1", "g2", "g3"], 35], [["g4", "g5", "g6", "g7"], 40]],
  mock: [["g1", 10], ["g2", 2], ["g3", 4], ["g4", 5], ["g5", 5], ["g6", 5], ["g7", 1]],
  tags: {
    g1: "閱讀一・詞彙",
    g2: "閱讀二・段落填空",
    g3: "閱讀三・閱讀理解",
    g4: "寫作一・句子改寫",
    g5: "寫作一・句子合併",
    g6: "寫作一・重組",
    g7: "寫作二・段落寫作"
  },
  items: [
  /* ---------- 詞彙 ---------- */
  M("v01","g1","My little sister is afraid of the ___. She always sleeps with the light on.",["dark","dirt","desk","door"],0,"開著燈睡覺 → 怕什麼？","be afraid of the dark = 怕黑。"),
  M("v02","g1","Please ___ your shoes before you come into the house.",["take off","put on","turn on","look at"],0,"進屋前要把鞋子…","take off = 脫掉；put on 是穿上。"),
  M("v03","g1","The bus was late, so I ___ the first class.",["missed","lost","forgot","left"],0,"公車遲到，所以第一堂課…","miss = 錯過。"),
  M("v04","g1","Ken: Would you like some more cake?\nAmy: No, thanks. I'm ___.",["full","hungry","empty","busy"],0,"拒絕再吃。","full = 吃飽的。"),
  M("v05","g1","It's too noisy here. Let's find a ___ place to study.",["quiet","loud","crowded","busy"],0,"這裡太吵了。","quiet = 安靜的，和 noisy 相反。"),
  M("v06","g1","Mr. Chen is very ___. He never gets angry with his students.",["patient","careless","lazy","rude"],0,"從不對學生生氣。","patient = 有耐心的。"),
  M("v07","g1","I'd like to ___ this book. When do I have to bring it back?",["borrow","lend","return","sell"],0,"之後要還回去 → 我要「借入」。","borrow = 借入；lend = 借出。"),
  M("v08","g1","The store is closed today. It will ___ again tomorrow morning.",["open","opens","opening","opened"],0,"will 後面接原形。","will + 原形動詞 → open。"),
  M("v09","g1","Lisa ___ to music when her mother came into the room.",["was listening","listens","is listening","has listened"],0,"媽媽進來的那時候「正在」…","過去某一刻正在進行 → 過去進行式。"),
  M("v10","g1","You look tired. You ___ go to bed early tonight.",["should","must not","don't","aren't"],0,"給建議。","should = 應該（建議）。"),
  M("v11","g1","There are ___ students in the library on Sunday mornings. It's very quiet.",["few","little","a little","much"],0,"students 可數；很安靜 → 人很少。","few + 可數複數 = 很少；little 修飾不可數。"),
  M("v12","g1","This is the ___ movie I have ever seen.",["funniest","funnier","funny","more funny"],0,"the + 最高級 + I have ever seen。","the funniest（最好笑的）。"),
  M("v13","g1","Mom: Where is your father?\nKevin: He's in the garage. He is ___ the car.",["washing","washes","washed","wash"],0,"He is + V-ing。","現在進行式 is washing。"),
  M("v14","g1","We ___ in Taichung since 2018.",["have lived","lived","are living","live"],0,"since 2018 → 一直到現在。","since + 時間點 → 現在完成式。"),
  M("v15","g1","I can't find my keys ___. Did you see them?",["anywhere","somewhere","everywhere","nowhere"],0,"否定句的「任何地方」。","not ... anywhere = 哪裡都（找不到）。"),
  M("v16","g1","Remember to bring an umbrella. It ___ rain this afternoon.",["may","must","should not","can't"],0,"不確定，但有可能。","may = 可能。"),
  M("v17","g1","The soup is too hot. Wait a minute ___ you eat it.",["before","after","because","so"],0,"等一下「再」吃。","wait ... before you eat it = 吃之前先等一下。"),
  M("v18","g1","Jenny is good at ___ pictures. She wants to be an artist.",["drawing","draw","draws","to drawing"],0,"be good at + V-ing。","介系詞 at 後面接 V-ing。"),
  M("v19","g1","Our English teacher ___ us to speak English in class.",["asks","says","tells about","talks"],0,"___ + 人 + to V。","ask + 人 + to V = 要求某人做…。"),
  M("v20","g1","Tom: How ___ is it from your home to school?\nIvy: About one kilometer.",["far","long","much","often"],0,"回答是距離。","How far 問距離。"),
  M("v21","g1","My brother broke his leg, so he has to stay in the ___ for a week.",["hospital","library","station","museum"],0,"腿斷了要待在哪裡？","hospital = 醫院。"),
  M("v22","g1","Everyone was ___ when they heard the good news.",["excited","exciting","excite","excitement"],0,"人的感受。","人感到興奮 → excited。"),
  M("v23","g1","I ___ my homework yet. Can I watch TV later?",["haven't finished","didn't finish","don't finish","am not finish"],0,"句尾有 yet。","yet 搭配現在完成式否定。"),
  M("v24","g1","The ___ says that it will be sunny and warm tomorrow.",["weather report","menu","address","receipt"],0,"誰會說明天的天氣？","weather report = 氣象報告。"),
  M("v25","g1","Please turn ___ the TV. The baby is sleeping.",["off","on","up","in"],0,"寶寶在睡覺。","turn off = 關掉。"),
  M("v26","g1","Sam usually ___ his bike to school, but today he took the bus.",["rides","drives","flies","walks"],0,"腳踏車用哪個動詞？","ride a bike = 騎腳踏車。"),
  M("v27","g1","This box is ___ heavy for me to carry.",["too","so","very","enough"],0,"句子後半有 to carry，想想「太重了，搬不動」。","too + adj. + for 人 + to V = 太…而無法…。"),
  M("v28","g1","Mia, please ___ your little brother while I go to the store, OK?",["take care of","look for","give up","get up"],0,"媽媽出門時要妳做的事。","take care of = 照顧。"),
  M("v29","g1","The shirt is on sale. It's only 200 dollars. It's really ___.",["cheap","expensive","careful","dangerous"],0,"特價、只要 200 元。","cheap = 便宜的。"),
  M("v30","g1","Joe: Thank you for helping me.\nAnn: ___",["You're welcome.","Here you are.","Me, too.","That's too bad."],0,"回應別人的感謝。","You're welcome. = 不客氣。"),

  /* ---------- 段落填空 ---------- */
  G("c01","g2","cloze","A Note to Mom",[
    "Mom,",
    "I'm going to the city library with Amy this afternoon right after school. We have a very important math test this Friday, and we really need a quiet place to prepare for it. The library is perfect because we won't watch television or play with my little brother there. We [[1]] together for at least two hours to make sure we understand everything. Don't worry about the chores at home. I already [[2]] my room, took out the trash, and I fed the cat this morning. He ate a whole can of fish! I also left some money on the kitchen table for my piano lesson tomorrow. I'll be home [[3]] six o'clock, so I can help you wash the vegetables and prepare dinner. [[4]] See you later!",
    "Love, Lily"
  ],[["chore","家事"],["piano lesson","鋼琴課"]],[
    B("c01a",1,["are going to study","studied","have studied","were studying"],0,"描述今天下午即將發生的計畫。","Lily 和朋友下午才要去圖書館，表示未來的計畫，因此使用 are going to study。"),
    B("c01b",2,["cleaned","clean","will clean","am cleaning"],0,"already（已經）搭配過去的動作，且後文的 fed 也是過去式。","動作在早上已經完成，且與後面的 took out、fed 時態需保持一致，故選過去式 cleaned。"),
    B("c01c",3,["before","during","since","between"],0,"表達在六點「以前」到家，以便幫忙準備晚餐。","before six o'clock 意為「六點以前」。during（在...期間）、since（自從）、between（在...之間）皆不符合句意。"),
    B("c01d",4,["Call me if you need me to buy anything.","I am making dinner in the kitchen now.","The cat is still very hungry.","I don't want to go to the library."],0,"便條的結尾，且前一句提到會回家幫忙準備晚餐。","前文提到回家幫忙煮晚餐，(A)「如果需要我買任何東西請打給我」最符合語境。(B) 與前文「回家幫忙」矛盾；(C) 與「貓吃了一整罐魚」矛盾；(D) 與第一段要去圖書館的計畫矛盾。")
  ]),
  G("c02","g2","cloze","Sports Day",[
    "Our school's Sports Day was last Friday. We were worried about the rain, but luckily, the weather was [[1]] in the morning. Because of this, all the races and games were held outside on the sports field. My class joined the 800-meter relay race. I was chosen to be the last runner for our team, and I was very [[2]] before the race started. My hands were shaking. When the runner before me finally gave me the stick, our team was only in third place. I took a deep breath and ran as fast as I [[3]]. I didn't look back at all. I just kept my eyes on the finish line. In the end, I passed the other two runners, and we came in first! [[4]] It was the best day of my life."
  ],[["relay race","接力賽跑"],["stick","接力棒"],["finish line","終點線"]],[
    B("c02a",1,["sunny and cool","rainy and dark","snowy and cold","too wet to play"],0,"後文提到比賽順利在戶外舉行。","因為天氣好才能在戶外比賽，且前文說「幸好（luckily）」，故選 sunny and cool（晴朗涼爽）。"),
    B("c02b",2,["nervous","bored","sleepy","angry"],0,"身為最後一棒，且下一句提到「手在發抖（hands were shaking）」。","手發抖代表心情很緊張，故選 nervous。bored（無聊的）、sleepy（想睡的）、angry（生氣的）皆不符合語境。"),
    B("c02c",3,["could","can","will","should"],0,"as fast as + 主詞 + ___，且整段文章為過去式。","as fast as I could 意為「盡我所能地快」，因為是描述上週五發生的事，助動詞必須用過去式 could。"),
    B("c02d",4,["Everyone in my class jumped up and shouted happily.","Nobody wanted to come to Sports Day.","We were the slowest team in the school.","I went home early because I was sick."],0,"前一句提到「我們得了第一名（came in first）」。","得了第一名後，全班開心跳起來歡呼是最合理的發展。(B) 與舉辦運動會的事實矛盾；(C) 與得第一名矛盾；(D) 與最後一句「這是我人生中最棒的一天」情緒不符。")
  ]),
  G("c03","g2","cloze","Lost Backpack",[
    "Attention, everyone! I am looking for a blue backpack that I left at the town library yesterday afternoon. I was reading on the second floor, and I think I left it under my chair. This bag [[1]] to me since my first year of junior high school. It holds a lot of wonderful memories.",
    "Inside the backpack, there are some important notebooks and a pair of glasses. I am really worried [[2]] my glasses. Without them, I cannot see the words on the blackboard clearly. I have a big test next week, so I really need to find my bag soon. [[3]] I have already asked the library workers, but nobody has turned it in yet.",
    "If anyone finds it, please call me at 0988-123-456. I will give a nice [[4]] to the person who helps me get it back. Thank you very much!"
  ],[["belong to","屬於"],["reward","報答；獎賞"]],[
    B("c03a",1,["has belonged","is belonging","was belonging","belongs"],0,"since + 過去時間點，表示從過去持續到現在的狀態。","since my first year... 須搭配現在完成式，且 belong 通常不用進行式，故選 has belonged。"),
    B("c03b",2,["about","at","by","of"],0,"「擔心...」的固定搭配介系詞。","be worried about... 是固定片語，表示「擔心某事」。"),
    B("c03c",3,["Please help me look for it if you go there.","I plan to buy a new bag this weekend.","The library is a quiet place to study.","I left my books at home yesterday."],0,"承接前文「急需找到包包」並連接後文「已經問過圖書館員」。","空格前提到下週有重要考試，急需找回包包，空格後提到已經問過圖書館員。因此 (A)「如果你去那裡，請幫我找找看」最符合上下文邏輯尋求協助的語氣。(B) 與急需找回包包矛盾，(C)、(D) 語意完全不連貫。"),
    B("c03d",4,["reward","excuse","hobby","menu"],0,"給幫忙找回包包的人什麼回報？","reward (報答；獎賞) 符合句意。excuse (藉口)、hobby (嗜好)、menu (菜單) 皆不合理。")
  ]),
  G("c04","g2","cloze","An Email to a Friend",[
    "Dear Sarah,",
    "How have you been? I am writing to tell you about my new life in Taichung. We moved here two weeks ago, and I finally finished cleaning my room. The weather here is much warmer than in Taipei. It [[1]] me feel great because I really hate the cold winter.",
    "I started going to my new school last Monday. The campus is huge, and there are many beautiful trees. [[2]] They showed me around the school and even invited me to have lunch with them. I was quite nervous on the first day, but now I feel much better.",
    "Even though I like it here, I still [[3]] our old times together. I hope you can come visit me [[4]] the summer vacation. We can go to the famous night markets and eat delicious food. Please write back soon!",
    "Best wishes,",
    "Emily"
  ],[["campus","校園"]],[
    B("c04a",1,["makes","takes","keeps","brings"],0,"使役動詞的用法，讓某人感到...。","make + 受詞 + 原形動詞 (feel)，表示「讓...感到...」。其他選項無此用法或不合句意。"),
    B("c04b",2,["My new classmates are very friendly to me.","The teachers give us too much homework.","I do not know anyone in my class yet.","We have to clean the classroom every day."],0,"後文提到「他們」帶我參觀學校還邀請我共進午餐。","空格後面的 They 指的是前面提到的人，且行為（帶路、邀約午餐）表現出善意，故 (A)「我的新同學對我很友善」最合理。(B)、(D) 與後文的善意行為無關，(C) 說不認識任何人，與後文矛盾。"),
    B("c04c",3,["remember","remembered","was remembering","have remembered"],0,"描述現在的心理狀態。","雖然搬家是過去的事，但「記得、懷念」是現在持續的狀態，故使用現在簡單式 remember。"),
    B("c04d",4,["during","at","since","until"],0,"在暑假「期間」。","during + 特定期間 (the summer vacation)，表示「在...期間」。at 不和 vacation 這樣搭配；until（直到）、since（自從）放進來語意不通。")
  ]),
  G("c05","g2","cloze","Bubble Tea",[
    "Bubble tea is a very popular drink [[1]] Taiwan, and it is also famous in many other parts of the world. It was first made in the 1980s. Back then, people just mixed black tea, milk, sugar, and some chewy tapioca balls together. Today, there are tea shops on almost every street. Now, you can [[2]] it in many different flavors, like green tea or fruit juice. Some stores even put ice cream in it!",
    "Bubble tea is sweet and delicious, but it usually has a lot of sugar in it. [[3]] Because of this, drinking too much of it is not good for your health. It might even make your teeth hurt. Doctors say you should enjoy this yummy drink only [[4]], maybe just one cup a week. You can also ask the store to use less sugar."
  ],[["bubble tea","珍珠奶茶"],["chewy","有嚼勁的"],["tapioca ball","粉圓"],["flavor","口味"],["diet","節食"]],[
    B("c05a",1,["from","for","at","by"],0,"來自台灣的飲料。","a drink from Taiwan 表示「來自台灣的飲料」。用 for, at, by 語意皆不通順。"),
    B("c05b",2,["find","found","finding","to find"],0,"助動詞後接原形動詞。","can 為助動詞，後面必須接原形動詞 find。"),
    B("c05c",3,["In fact, a large cup may have too much sugar.","It is the best drink to have when you are on a diet.","You need to add more sugar to make it taste better.","The tea is usually made with fresh fruit and no sugar."],0,"前一句提到含糖量很高。","前文說珍珠奶茶含有很多糖，因此接(A)「事實上，一大杯可能含有過多的糖」最合理。(B)節食時喝、(C)需要加更多糖、(D)無糖，皆與前後文矛盾。"),
    B("c05d",4,["once in a while","every day","all the time","for breakfast"],0,"醫生建議一週喝一杯就好。","once in a while 意為「偶爾」，符合後文「也許一週一杯就好」的建議。其他選項（每天、一直、當早餐）皆不符合健康建議。")
  ]),
  G("c06","g2","cloze","The Class Trip",[
    "Next Wednesday, our class is going on a trip to the city science museum. We will meet at the school gate at 8:00 a.m. [[1]] The bus will leave at 8:15, so please do not be late. If you miss the bus, you will have to stay at school.",
    "At the museum, you can see tall robots and learn [[2]] the stars in the sky. There is also a special show about dinosaurs at noon. However, lunch is not included in the trip, so please [[3]] your own food and water. We will eat together in the park outside the museum. We will come back to school at about 3:30 p.m. If you have any questions before the trip, [[4]] Ms. Wu in the office."
  ],[["museum","博物館"],["dinosaur","恐龍"],["included","包含在內"]],[
    B("c06a",1,["Please wear your school uniform on that day.","The museum is closed every Wednesday.","We went to the zoo last year.","The bus is very old and slow."],0,"集合時間之後的行前提醒。","此處為校外教學的注意事項，(A)「當天請穿校服」最符合語境。(B)與第一句週三要去博物館矛盾，(C)與(D)皆與上下文的提醒無關。"),
    B("c06b",2,["about","for","of","to"],0,"學習「關於」星星的知識。","learn about... 意為「學習/了解關於...的知識」，是固定的搭配用法。"),
    B("c06c",3,["bring","borrow","sell","forget"],0,"行程不含午餐，所以要自己準備。","前句提到午餐不包含在內，因此要求學生「帶來 (bring)」自己的食物和水。borrow (借)、sell (賣)、forget (忘記) 皆不合邏輯。"),
    B("c06d",4,["please ask","please asks","asking","to ask"],0,"祈使句的用法。","If 條件句後接祈使句給予指示，please 後面必須接原形動詞 ask。")
  ]),

  /* ---------- 閱讀理解 ---------- */
  G("r01","g3","notice","Sunshine Swimming Pool",[
    "Sunshine Swimming Pool",
    "Open Hours:",
    "Tuesday to Sunday: 6:00 a.m. to 9:00 p.m. (Closed on Mondays for cleaning)",
    "Tickets:",
    "Adults: $120 / Students (12 to 18 years old): $80 / Children (under 12): $50",
    "Rules:",
    "1. Swimmers must wear a swimming cap.",
    "2. No food or drinks inside, except plain water.",
    "3. Children under 10 must have a parent or older sibling with them in the water.",
    "*** To: Sunshine Pool | From: Mr. Davis | Subject: Lost items ***",
    "I visited your pool yesterday (Wednesday) afternoon with my 8-year-old daughter and 14-year-old son. We had a great time. However, I think I left my blue towel and my daughter's yellow swimming cap in the locker room. Could you please check if anyone found them? I plan to go swimming again this Friday morning. I can pick them up then."
  ],[["swimming cap","泳帽"],["locker room","更衣室"]],[
    Q("r01a","How much did Mr. Davis pay for the tickets for his family yesterday?",["$250","$200","$280","$120"],0,"計算爸爸、8歲女兒、14歲兒子的總票價。","成人 $120＋未滿 12 歲兒童 $50＋學生 $80＝$250。"),
    Q("r01b","What is TRUE about the pool's rules?",["You can drink juice near the pool.","Swimmers need to cover their hair in the water.","You can swim there on Monday mornings.","Kids who are five years old can swim alone."],1,"比對規定內容與選項。","規定第一點提到必須戴泳帽，選項以「在水中需要遮住頭髮」換句話說。果汁不可帶入，週一休館，未滿十歲要有家長或哥哥姊姊陪同下水，故其他皆錯。"),
    Q("r01c","What does Mr. Davis want the pool workers to do?",["Look for the things he forgot.","Sell him a 10-ticket pass.","Find his lost daughter.","Clean the locker room."],0,"閱讀電子郵件的請求事項。","信中提到他把毛巾和泳帽忘在更衣室，希望工作人員幫忙查看是否有人撿到，也就是尋找他遺忘的物品。")
  ]),
  G("r02","g3","notice","Lucky Breakfast Shop",[
    "Lucky Breakfast Shop",
    "Food: Ham Sandwich $40 / Chicken Burger $55 / Beef Burger $65 / Fruit Salad $45",
    "Drinks: Black Tea (M) $20, (L) $30 / Hot Chocolate $35 / Soy Milk $25",
    "Combos:",
    "Combo A: Any Burger + Hot Chocolate = Save $10",
    "Combo B: Fruit Salad + Soy Milk = Save $15",
    "Hours: Weekdays: 6:00 a.m. to 11:30 a.m. / Weekends: 7:00 a.m. to 12:30 p.m.",
    "*** Review by Sarah ***",
    "I go to Lucky Breakfast Shop almost every Saturday morning with my brother. The place is always busy, but the food is worth the wait. I usually get Combo B because I don't eat meat, and the fruit is always fresh. My brother loves their beef burgers. We also like the friendly workers there. Just remember, they don't have tables inside, so you have to take your food home or eat in the park nearby. One time, we arrived at 1:00 p.m. and they were already closed, so we had to eat somewhere else. Now we always make sure to get there before noon."
  ],[["combo","套餐"],["soy milk","豆漿"]],[
    Q("r02a","How much does Sarah's brother pay if he buys a beef burger and a large black tea?",["$95","$85","$105","$65"],0,"計算牛肉漢堡與大杯紅茶的價格。","牛肉漢堡$65 + 大杯紅茶$30 = $95。這兩樣沒有搭配套餐優惠，所以是原價相加。"),
    Q("r02b","Which is TRUE about Lucky Breakfast Shop?",["It does not offer a place to sit and eat.","It opens earlier on weekends than on weekdays.","Combo B costs more than a beef burger.","You can buy food there at 2:00 p.m. on Sundays."],0,"根據菜單資訊與評論內容進行推論。","評論中提到「裡面沒有桌子，必須帶回家或在公園吃」，符合選項「不提供坐下來吃的地方」。週末七點開門比平日晚；Combo B為$55比牛肉漢堡$65便宜；週日中午12:30就關門了。"),
    Q("r02c","Why did Sarah and her brother fail to get breakfast there one time?",["They got there too late.","The shop was closed for a holiday.","There were too many people waiting.","They wanted to eat meat but it was sold out."],0,"閱讀評論的最後幾句。","Sarah 提到有一次他們下午一點才到，店家已經關門了，意思就是他們太晚抵達。")
  ]),
  G("r03","g3","notice","Green Hill Summer Camp & An Email",[
    "Welcome to Green Hill Summer Camp! Are you looking for a fun way to spend your summer vacation? Join us from July 8 to July 12. We have many exciting activities for students aged 10 to 14.",
    "Here is our schedule for the week: On Monday, we will walk in the mountains and learn about nature. On Tuesday, we will spend the day in the pool. On Wednesday, a famous chef will teach us how to make delicious pizzas and cakes. On Thursday, campers will paint pictures and make beautiful things with paper. Finally, on Friday, everyone can sing, dance, or play music on stage.",
    "Time: 9:00 a.m. to 4:00 p.m. every day. Price: $3,000 per person. This includes a healthy meal at noon. If you sign up and pay before June 30, you only need to pay $2,500!",
    "---",
    "Hi Mark,",
    "I saw this flyer today. I think it is perfect for our son, Leo. He is 11 years old now, so he can join. He loves making food, so he will definitely enjoy the activity on the third day. Today is June 25. Let's register for him tonight to save some money!",
    "Alice"
  ],[["schedule","行程表"],["register","報名；註冊"]],[
    Q("r03a","What will campers do on Wednesday?",["Prepare some meals.","Walk in the mountains.","Swim in the pool.","Create art with paper."],0,"看傳單上關於星期三的活動描述。","文章提到 On Wednesday... make delicious pizzas and cakes，換句話說就是準備餐點（Prepare some meals）。"),
    Q("r03b","Alice is going to sign Leo up tonight (June 25). How much will the camp cost them?",["$2,500","$3,000","$3,500","$500"],0,"注意報名日期與早鳥優惠的條件。","傳單寫6月30日前報名只要 $2,500。Alice 的信中提到今天是6月25日，所以他們能享有優惠價 $2,500。"),
    Q("r03c","Which of the following is TRUE?",["The camp lasts for five days.","Campers must bring their own food.","The children will perform on Monday.","The camp finishes in the morning."],0,"核對營隊的日期、供餐情況與活動時間。","營隊從 July 8 到 July 12，共五天，故(A)正確。(B)錯在費用包含午餐；(C)錯在表演是在週五；(D)錯在下午四點才結束。")
  ]),
  G("r04","g3","article","An Email from Ivy",[
    "Subject: Great news!",
    "Hi Nina,",
    "How have you been? I am writing to share some wonderful news with you. My family is finally moving to Taipei next month! As you know, my dad has been looking for a different job for a long time. Last week, he got an offer from a big computer company in Taipei, so we have to leave Tainan.",
    "Our new apartment is right next to Daan Park. My mom checked the map, and she said it is very close to your place. It will only take me about ten minutes to reach your front door on foot.",
    "To be honest, I feel a bit sad because I have to say goodbye to my classmates and teachers here. However, I am also very happy because you and I can hang out every weekend. Since I do not know the city well, can you be my guide when I arrive? I really want to check out the famous zoo and try some yummy snacks at the night markets.",
    "Write back soon!",
    "Best,",
    "Ivy"
  ],[["offer","錄取通知；提供"],["guide","嚮導"]],[
    Q("r04a","Why is Ivy's family moving?",["Her father will start working at a new place.","Ivy needs to study at a different school.","They want to live closer to the night markets.","Nina invited them to live in her apartment."],0,"看第一段中提到離開台南的原因。","文章寫到爸爸在台北的電腦公司得到新工作（got an offer from a big computer company），所以要搬家。"),
    Q("r04b","How does Ivy feel about moving?",["She is unhappy about leaving but glad to see Nina.","She is only sad to leave her old school.","She is mad at her dad for changing jobs.","She is worried about getting lost in Taipei."],0,"看第三段 Ivy 描述自己的心情。","Ivy 說對於要和同學老師道別感到 sad，但對於週末能和 Nina 出去玩感到 happy，故選(A)。"),
    Q("r04c","Where does Nina probably live?",["In Taipei, not far from Daan Park.","In Tainan, near Ivy's old house.","Close to a big computer company.","In a different country."],0,"看第二段 Ivy 對新家位置的描述，推論 Nina 住在哪裡。","Ivy 的新家在台北大安公園旁邊，且走路十分鐘就能到 Nina 家，可推論 Nina 也住在台北大安公園附近。")
  ]),
  G("r05","g3","article","Taiwan's Black Bears",[
    "The Formosan black bear is the largest land animal in Taiwan. You can easily recognize it by its black hair and the white \"V\" shape on its chest. These bears usually live high in the mountains. They are not picky eaters. They enjoy eating leaves, fruit, nuts, and sometimes small bugs or animals.",
    "Sadly, the number of these beautiful bears is going down. In the past, people cut down too many trees, so the bears lost their homes. Also, some hunters set traps that hurt them. Now, the government has made strict rules to save them. Anyone who catches or hurts a black bear will have to pay a heavy fine.",
    "If you go hiking and meet a black bear, remember not to run away quickly. Bears can run much faster than humans. You should stay calm, keep your eyes on the bear, and walk back slowly. You can also make some noise by talking softly so the bear knows you are leaving."
  ],[["recognize","認出"],["picky","挑食的"],["trap","陷阱"],["strict","嚴格的"],["fine","罰款"]],[
    Q("r05a","What is the reading mainly about?",["The life of Taiwan's black bears and ways to keep them safe.","How to find black bears in the mountains.","The history of Taiwan's national parks.","Why people like to go hiking in Taiwan."],0,"文章三個段落分別介紹了什麼？","第一段介紹黑熊特徵與飲食，第二段說明牠們的危機與保護規定，第三段教導遇到黑熊的應對方式。選項 (A) 最能涵蓋全文重點。"),
    Q("r05b","What does a Formosan black bear look like?",["It has dark hair with a white mark on the front of its body.","It is mostly white with a black V shape.","It is a small brown animal with a long tail.","It has white hair all over its body."],0,"第一段描述了黑熊的外觀。","文章提到「black hair and the white 'V' shape on its chest」，選項 (A) 的 dark hair 和 white mark on the front of its body 是同義改寫。選項 (B) 顏色顛倒了。"),
    Q("r05c","What should you do if you see a black bear?",["Leave the place without moving too fast.","Run down the mountain as fast as you can.","Give the bear some fruit or nuts.","Take a picture of the bear quietly."],0,"最後一段提到遇到黑熊該怎麼做。","文章建議「not to run away quickly」和「walk back slowly」，選項 (A) 的 Leave the place without moving too fast 符合這個意思。選項 (B) 剛好相反。")
  ]),
  G("r06","g3","notice","Greenwood Junior High School: After-School Clubs",[
    "[Notice]",
    "Here is the number of students for each club this semester.",
    "* Basketball Club: 25 students ($500)",
    "* Computer Club: 18 students ($800)",
    "* Cooking Club: 8 students ($1,000)",
    "* Reading Club: 12 students ($300)",
    "",
    "[Email]",
    "To: All students",
    "From: Mr. Davis",
    "Date: September 10",
    "Thank you for choosing your after-school clubs. Please look at the list above. We have a rule for all clubs: a club needs at least 10 students to open. Because of this, the Cooking Club will not open this semester.",
    "If you chose the Cooking Club, you can get your money back next Monday at the school office. Or, you can join the Reading Club because it still has some free spots. The Reading Club is cheaper, so we will give you $700 back. If you want to change to the Reading Club, please come to my office before this Friday. Have a great semester!"
  ],[["semester","學期"],["spot","名額"]],[
    Q("r06a","Which activity is the most popular?",["The club where students play sports.","The club where students make food.","The club where students read books.","The club where students use computers."],0,"看公告中哪個社團的人數最多。","Basketball Club 有 25 人，是人數最多的社團，選項 (A) 是 Basketball Club 的換句話說。"),
    Q("r06b","Why is the Cooking Club closed?",["Not enough people want to join it.","It costs too much money.","Mr. Davis is too busy to teach it.","The school kitchen is not open."],0,"看 Email 第一段提到的開班規定。","信中提到「a club needs at least 10 students to open」，而 Cooking Club 只有 8 人，因此人數不足無法開班。選項 (A) 符合此原因。"),
    Q("r06c","Which of the following is TRUE?",["Students who change from the Cooking Club to the Reading Club can get some money back.","The Computer Club is cheaper than the Reading Club.","Students can get their money back for the Cooking Club this Friday.","More students want to read books than play basketball."],0,"綜合公告的費用與 Email 的退費說明。","Cooking Club 收費 $1,000，Reading Club 收費 $300，信中提到換社團會退還 $700 的差價，因此選項 (A) 正確。Computer Club（$800）比 Reading Club（$300）貴；退費是下週一（next Monday）；想打籃球的人（25）比想看書的人（12）多。")
  ]),
  G("r07","g3","notice","Spring Neighborhood Yard Sale",[
    "Join us for the biggest yard sale in town this weekend! Over 20 families are selling their old things. You can find great deals and help the earth by reusing items.",
    "Date: Saturday, April 15 (If the weather is bad, we will move it to Sunday, April 16.)",
    "Time: 8:30 a.m. to 3:30 p.m.",
    "Place: Green Park (just behind the city library)",
    "What can you find? Children's books: $2 each or 3 for $5. Winter coats and jackets: $15 to $25. Board games and puzzles: $10 each. A used mountain bike: $120.",
    "Important Notes: Please bring your own shopping bags. Sellers will not give out plastic bags. Also, remember to bring small bills and coins. We do not take credit cards or mobile payments. Come early for the best items!"
  ],[["yard sale","庭院拍賣"],["reuse","重複使用"],["board game","桌遊"],["mobile payment","行動支付"]],[
    Q("r07a","What can you buy for $10 at the sale?",["A board game.","A winter coat.","Three children's books.","A mountain bike."],0,"查看商品與價格的列表。","文章提到 Board games and puzzles: $10 each，因此十元可以買到桌遊（board game）。其他選項的價格皆不是十元。"),
    Q("r07b","What will happen if it rains heavily on April 15?",["The event will be held on April 16.","The event will be held the next weekend.","The event will be held on Friday afternoon.","The event will be canceled."],0,"查看關於日期與天氣的說明。","文章提到 If the weather is bad, we will move it to Sunday, April 16.，因此如果4月15日天氣不好（如下大雨），活動會順延到隔天4月16日。"),
    Q("r07c","Which of the following is NOT true about the yard sale?",["Buyers can pay with their smartphones.","The sale is held near the city library.","People need to prepare their own bags.","More than twenty families are joining the sale."],0,"查看 Important Notes 中的付款規定。","文章提到 We do not take credit cards or mobile payments.（我們不收信用卡或行動支付），因此選項(A)說可以用智慧型手機付款是錯誤的。其他三個選項皆符合文章內容。")
  ]),
  G("r08","g3","article","A Special Dinner",[
    "Last Friday was my parents' wedding anniversary. My brother and I wanted to do something special for them. We didn't have enough money to take them to a nice restaurant, so we decided to make a big dinner at home. We found a video online that taught us how to make beef noodles and a chocolate cake.",
    "We started cooking at four o'clock in the afternoon. First, we made the cake. It looked beautiful, but we used salt instead of sugar! It tasted terrible. Then, we tried to cook the beef noodles. My brother left the meat on the stove for too long, and it became too hard to eat.",
    "When our parents got home at six thirty, the kitchen was a mess, and we had no food to serve. We felt very sad. However, my dad just laughed and ordered some pizzas. We spent the rest of the evening eating pizza and playing card games. It wasn't the dinner we planned, but it was still a wonderful night."
  ],[["anniversary","紀念日"],["instead of","代替"],["stove","爐子"],["mess","混亂"]],[
    Q("r08a","Why did the writer and her brother prepare the meal?",["To celebrate their parents' special day.","To practice for a cooking class.","Because their parents were too tired to cook.","Because they wanted to save money for a trip."],0,"看第一段開頭的動機。","文章提到 Last Friday was my parents' wedding anniversary.（上週五是父母的結婚紀念日），他們想為父母做些特別的事，因此是為了慶祝父母的特殊日子。"),
    Q("r08b","What was the problem with the dessert they made?",["They put the wrong thing in it.","They baked it for too long.","They dropped it on the floor.","They forgot to add chocolate."],0,"看第二段製作蛋糕（甜點）的部分。","文章提到 we used salt instead of sugar!（我們用鹽代替了糖），表示他們加錯了調味料，把鹽當成了糖。"),
    Q("r08c","How long did the writer and her brother spend in the kitchen before their parents arrived?",["Two and a half hours.","Four hours.","Six and a half hours.","One hour."],0,"計算他們開始煮飯到父母回家的時間差。","文章提到他們下午四點（four o'clock）開始煮飯，而父母六點半（six thirty）回家，中間經過了兩個半小時（Two and a half hours）。")
  ]),

  /* ---------- 句子改寫 ---------- */
  RW("w01","g4","Tom plays basketball after school.","改成疑問句","Does Tom",["Does Tom play basketball after school?"],"Does + 主詞 + 原形動詞？","第三人稱單數疑問句：Does Tom play...? 動詞 plays 變回原形。"),
  RW("w02","g4","My sister is reading a comic book.","改成否定句","My sister",["My sister is not reading a comic book."],"在 be 動詞後面加 not。","My sister is not (isn't) reading a comic book." ),
  RW("w03","g4","Ann went to the zoo last Sunday.","改成疑問句","Did Ann",["Did Ann go to the zoo last Sunday?"],"Did + 主詞 + 原形動詞？","過去式疑問句用 Did，went 變回原形 go。"),
  RW("w04","g4","The boy broke the window.","改成被動語態","The window",["The window was broken by the boy.","The window was broken."],"be + p.p. + by ...","break-broke-broken → The window was broken by the boy." ),
  RW("w05","g4","I have a lot of homework today.","把 today 改成 yesterday","I",["I had {a lot of|lots of} homework yesterday."],"yesterday → 過去式。","have 的過去式是 had。"),
  RW("w06","g4","Mia is taller than Lisa.","用 shorter 改寫，意思不變","Lisa",["Lisa is shorter than Mia{ is|}."],"主詞換成 Lisa。","Mia 比 Lisa 高 = Lisa 比 Mia 矮。"),
  RW("w07","g4","They will visit their grandparents this weekend.","用 be going to 改寫","They",["They are going to visit their grandparents this weekend."],"be going to + 原形。","will visit = are going to visit。"),
  RW("w08","g4","Kevin can swim very fast.","針對 very fast 提問","How",["How fast can Kevin swim?"],"How + 形容詞／副詞 + 助動詞 + 主詞 + 動詞？","問速度：How fast can Kevin swim?"),
  RW("w09","g4","There are three apples in the box.","針對 three 提問","How many",["How many apples are {there |}in the box?"],"How many + 複數名詞 + are there ...?","How many apples are there in the box?"),
  RW("w10","g4","Please close the door.","改成否定祈使句","Please",["Please don't close the door.","Please do not close the door."],"Please + don't + 原形。","否定祈使句：Please don't close the door." ),
  RW("w11","g4","We have lived here for five years.","針對 for five years 提問","How long",["How long have {you|we} {lived|been living} here?"],"How long + have + 主詞 + p.p.？","問多久 → How long have you lived here?（We 問句中變 you）"),
  RW("w12","g4","Jenny bought a new dress yesterday.","針對 a new dress 提問","What",["What did Jenny buy yesterday?"],"What + did + 主詞 + 原形？","What did Jenny buy yesterday?（bought 變回 buy）"),
  RW("w13","g4","It is fun to learn English.","改成以 Learning 開頭","Learning",["Learning English is fun."],"動名詞當主詞。","Learning English is fun." ),
  RW("w14","g4","My father washes the car every Sunday.","把 every Sunday 改成 last Sunday","My father",["My father washed the car last Sunday."],"last Sunday → 過去式。","washes → washed。"),
  RW("w15","g4","The movie was very interesting.","改成以 What 開頭的感嘆句","What",["What an interesting movie{ it was| that was|}!"],"What + a/an + 形容詞 + 名詞 + 主詞 + 動詞！","What an interesting movie it was!（interesting 母音開頭用 an）"),

  /* ---------- 句子合併 ---------- */
  RW("m01","g5",["Ben is hungry.","Ben wants to eat some noodles."],"用 and 合併成一句","Ben",["Ben is hungry and wants to eat some noodles.","Ben is hungry{,|} and he wants to eat some noodles."],"同一個主詞可以省略。","Ben is hungry and wants to eat some noodles." ),
  RW("m02","g5",["It was raining.","We stayed at home."],"用 so 合併成一句","It was raining",["It was raining{,|} so we stayed {at home|home}."],"原因 + so + 結果。","It was raining, so we stayed at home." ),
  RW("m03","g5",["I like cats.","My brother likes cats, too."],"用 Both ... and ... 合併","Both",["Both my brother and I like cats.","Both I and my brother like cats."],"Both A and B + 複數動詞。","Both my brother and I like cats.（動詞用 like）"),
  RW("m04","g5",["I have a friend.","She can speak Japanese."],"用 who 合併","I have a friend",["I have a friend {who|that} can speak Japanese."],"人 + who + 動詞。","I have a friend who can speak Japanese." ),
  RW("m05","g5",["Tom was tired.","Tom finished his homework."],"用 Although 合併","Although",["Although Tom was tired, he finished his homework.","Although he was tired, Tom finished his homework.","Although Tom was tired{,|} Tom finished his homework."],"Although + 子句, 主要子句（不要再加 but）。","Although Tom was tired, he finished his homework." ),
  RW("m06","g5",["I got home.","My mom was cooking dinner."],"用 When 合併","When",["When I got home, my {mom|mother} was cooking dinner."],"When + 過去式, 過去進行式。","When I got home, my mom was cooking dinner." ),
  RW("m07","g5",["Do you know?","Where does Amy live?"],"合併成一句（間接問句）","Do you know",["Do you know where Amy lives?"],"疑問詞 + 主詞 + 動詞。","Do you know where Amy lives?（does 拿掉，live 加 s）"),
  RW("m08","g5",["This is the bike.","My father bought it for me."],"用 that 合併","This is the bike",["This is the bike {that |which |}my father bought {for |}me."],"that 代替 it。","This is the bike that my father bought for me.（it 要刪掉）"),
  RW("m09","g5",["Ken is 160 cm tall.","Joe is 160 cm tall, too."],"用 as ... as 合併","Ken",["Ken is as tall as Joe{ is|}."],"一樣高 → as + 原級 + as。","Ken is as tall as Joe." ),
  RW("m10","g5",["You should wear a jacket.","It is cold outside."],"用 because 合併","You should wear a jacket",["You should wear a jacket because it is cold outside."],"結果 + because + 原因。","You should wear a jacket because it is cold outside." ),
  RW("m11","g5",["Brush your teeth.","Then go to bed."],"用 before 合併","Brush your teeth",["Brush your teeth before you go to bed.","Brush your teeth before going to bed."],"before + 子句 或 V-ing。","Brush your teeth before you go to bed." ),
  RW("m12","g5",["The box is very heavy.","I can't carry it."],"用 so ... that ... 合併","The box is so heavy",["The box is so heavy that I {cannot|can not} carry it."],"so + adj. + that + 子句。","The box is so heavy that I can't carry it." ),

  /* ---------- 重組 ---------- */
  R("o01","g6","",["Peter","goes to school","by bus","every day."],"主詞 + 動詞 + 方式 + 時間。","Peter goes to school by bus every day." ),
  R("o02","g6","",["How long","does it take","to get","to the airport?"],"How long does it take to ...?","How long does it take to get to the airport?"),
  R("o03","g6","",["Could you","tell me","where","the bookstore","is?"],"間接問句：where + 主詞 + 動詞。","Could you tell me where the bookstore is?"),
  R("o04","g6","",["My mother","made","a cake","for","my birthday."],"make + 物 + for ...","My mother made a cake for my birthday." ),
  R("o05","g6","",["I","have never","been","to","Japan."],"have never been to ...","I have never been to Japan." ),
  R("o06","g6","",["The girl","who","is singing","is","my sister."],"人 + who + 子句 + 主要動詞。","The girl who is singing is my sister." ),
  R("o07","g6","",["It","is","too cold","to go","swimming today."],"too + adj. + to V。","It is too cold to go swimming today." ),
  R("o08","g6","",["What","were you doing","when","the phone rang?"],"What + 過去進行式 + when ...?","What were you doing when the phone rang?"),
  R("o09","g6","",["She","is","the tallest","girl","in her class."],"the + 最高級 + 名詞 + in ...","She is the tallest girl in her class." ),
  R("o10","g6","",["Don't forget","to turn off","the lights","before you leave."],"Don't forget + to V。","Don't forget to turn off the lights before you leave." ),
  R("o11","g6","",["My brother","enjoys","playing","video games."],"enjoy + V-ing。","My brother enjoys playing video games." ),
  R("o12","g6","",["This book","was written","by","a famous writer."],"被動語態。","This book was written by a famous writer." ),

  /* ---------- 段落寫作 ---------- */
  ES("e01","g7","請根據下面三格提示，寫一篇約 50 字的短文，描述 Ben 發生了什麼事。",
    ["8:00 a.m. — Ben wakes up late. His alarm clock didn't ring.","He runs to the bus stop without eating breakfast.","He gets to school, but the gate is closed. Today is Saturday!"],
    ["woke up","alarm clock","in a hurry","bus stop","Saturday"],
    "Last Saturday morning, Ben woke up at 8:00. His alarm clock didn't ring, so he was very worried. He got dressed quickly and ran to the bus stop without eating breakfast. When he got to school, the gate was closed and nobody was there. Then he remembered that it was Saturday! He laughed and went home.",
    "照 1→2→3 的順序寫，故事發生在過去，用過去式。","重點：用過去式（woke, ran, got）、照圖的順序寫、用 so / when / then 把句子連起來。"),
  ES("e02","g7","請根據下面三格提示，寫一篇約 50 字的短文，描述 Amy 一家人怎麼過農曆新年。",
    ["A few days before Lunar New Year, Amy and her family clean the house.","On Lunar New Year's Eve, they eat a big dinner together at Grandma's house.","After dinner, Grandma gives Amy a red envelope, and they watch fireworks."],
    ["clean the house","Lunar New Year's Eve","red envelope","fireworks"],
    "A few days before Lunar New Year, Amy and her family cleaned the house together. On Lunar New Year's Eve, they went to Grandma's house and ate a big dinner. After dinner, Grandma gave Amy a red envelope, and Amy said, \"Thank you!\" Then they went outside and watched beautiful fireworks. Amy had a wonderful New Year.",
    "照 1→2→3 的順序寫；已經發生的事用過去式。","重點：用過去式（cleaned, ate, gave, watched）、照圖的順序寫，用 On Lunar New Year's Eve / After dinner / Then 交代時間。"),
  ES("e03","g7","請根據下面三格提示，寫一篇約 50 字的短文。",
    ["Amy sees an old woman carrying two heavy bags on the street.","Amy helps her carry the bags across the street.","The woman gives Amy an apple and says thank you."],
    ["heavy","help","across the street","thank"],
    "Yesterday afternoon, Amy was walking home from school. She saw an old woman carrying two heavy bags on the street. The woman looked very tired, so Amy went to help her. She carried the bags and walked across the street with her. The woman was very happy. She gave Amy an apple and said, \"Thank you, kind girl!\"",
    "寫出誰、在哪裡、發生什麼事、結果如何。","重點：過去式敘述、用 so 說明 Amy 為什麼幫忙、結尾可以用引號寫出對話。"),
  ES("e04","g7","請根據下面三格提示，寫一篇約 50 字的短文，描述 Tom 上個週末做了哪些事。",
    ["Saturday morning: Tom helps his dad wash the car.","Saturday afternoon: Tom and his friend read books at the library.","Sunday evening: Tom cooks noodles for his family."],
    ["wash the car","library","cook","noodles"],
    "Last weekend, Tom was very busy. On Saturday morning, he helped his dad wash the car. In the afternoon, he went to the library with his friend, and they read some comic books there. On Sunday evening, Tom cooked noodles for his family. Everyone said the noodles were delicious, so Tom was very happy.",
    "三格圖各寫一到兩句，用過去式。","重點：上個週末＝過去式（helped, went, cooked）；用 On Saturday morning / In the afternoon / On Sunday evening 交代時間順序。")
  ]
});

/* 看圖寫作的插圖（docs/img/ 裡的檔案；找不到圖片時網站會自動隱藏） */
const GEPT_IMAGES = { e01: "img/gept-e01.png", e02: "img/gept-e02.png", e03: "img/gept-e03.png", e04: "img/gept-e04.png" };
bank("gept-e").items.forEach(it => { if (GEPT_IMAGES[it.id]) it.img = GEPT_IMAGES[it.id]; });
