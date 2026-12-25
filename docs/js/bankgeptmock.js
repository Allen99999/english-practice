/* ===== 全民英檢 初級：正式考模擬卷（原創，題型、題數、順序照正式考試）
   初試＝聽力 30 題（約 20 分鐘）＋閱讀 30 題（35 分鐘）；複試寫作＝單句寫作 15 題＋段落寫作 1 題（40 分鐘）；
   複試口說＝複誦 5＋朗讀句子與短文 6（5 句＋1 篇短文）＋回答問題 7，共 18 題、約 10 分鐘（照官方流程自動進行，見 geptspeak.js）
   每份是固定的一整卷（fixed），聽讀部分用正式考模式（blind：不顯示對錯、聽力只播一遍） ===== */
const GEPT_MOCK_TAGS = {
  l1: "聽力一・看圖辨義", l2: "聽力二・問答", l3: "聽力三・簡短對話", l4: "聽力四・短文聽解",
  r1: "閱讀一・詞彙", r2: "閱讀二・段落填空", r3: "閱讀三・閱讀理解",
  w1: "寫作一・句子改寫", w2: "寫作一・句子合併", w3: "寫作一・重組", w4: "寫作二・段落寫作",
  s1: "口說一・複誦", s2: "口說二・朗讀句子與短文", s3: "口說三・回答問題"
};
function geptMock(n, items, o = {}) {
  const LR = ["l1", "l2", "l3", "l4", "r1", "r2", "r3"], W = ["w1", "w2", "w3", "w4"], SP = ["s1", "s2", "s3"];
  const b = {
    id: "gept-m" + n, grade: 11, fixed: true, blind: LR.concat(W),   // 寫作單句題也交卷後才公布（2026-12-13）
    hidden: true,   // 不單獨列在首頁：在「全民英檢 初級」的模擬段考裡選
    title: "全民英檢初級・模擬卷 " + n,
    range: "初試 聽力 30＋閱讀 30・複試 寫作 16＋口說 18",
    added: "2026-10-17",
    note: "",
    exams: [{ name: "初試：聽力＋閱讀（55 分鐘）", tags: LR }, { name: "複試：寫作（40 分鐘）", tags: W }, { name: "複試：口說（約 10 分鐘）", tags: SP }],
    timeLimits: [[["l1", "l2", "l3", "l4"], 20], [["r1", "r2", "r3"], 35], [W, 40]],
    partNotes: ["聽力 30 題（看圖辨義、問答、簡短對話、短文聽解）＋閱讀 30 題，照正式考試順序計時 55 分鐘。", "單句寫作 15 題（改寫、合併、重組）＋段落寫作 1 題，計時 40 分鐘。", "複誦 5 題、朗讀句子與短文 6 題、回答問題 7 題，照正式考試流程一路自動進行（題目播兩次、嗶聲後錄音、不能重聽或重錄），由 AI 批改，錄音評完就刪除、不會保留。"],
    tags: GEPT_MOCK_TAGS,
    items
  };
  if (o.lrOnly) {   // 只有初試（聽力＋閱讀）的卷子（卷 4，2026-12-13）
    b.exams = b.exams.slice(0, 1); b.timeLimits = b.timeLimits.slice(0, 2); b.partNotes = b.partNotes.slice(0, 1); b.blind = LR; b.range = "初試 聽力 30＋閱讀 30";
  }
  Object.assign(b, o.extra || {});
  BANKS.push(b);
  listenImages(b);
  b.items.forEach(it => { if (it.type === "essay" && it.scenes) it.img = `img/${b.id}-${it.id}.png`; });
}

/* 「全民英檢 初級」選模擬段考時，可以選這四份正式考卷 */
bank("gept-e").mockPapers = ["gept-m1", "gept-m2", "gept-m3", "gept-m4"];
bank("gept-e").mockNames = ["正式模擬卷 1", "正式模擬卷 2", "正式模擬卷 3", "正式模擬卷 4（A2 進階・初試）"];
bank("gept-e").officialLinks = [["GEPT i學網（官方題庫，免費註冊）", "https://www.lttc.ntu.edu.tw/tw/gept_iprep"], ["官網初級練習題", "https://www.gept.org.tw/2022/geptpracticee.htm"]];

/* ================================ 模擬卷 1 ================================ */
geptMock(1, [
/* 聽力一・看圖辨義 */
L("l01","l1",1,["What is the woman doing?"],["She is painting a picture.","She is taking a photo.","She is writing a letter."],0,"","女士站在畫架前畫畫。","A woman is painting a picture on an easel in a park."),
L("l02","l1",1,["Where are the books?"],["They are on the chair.","They are on the shelf.","They are in the bag."],1,"","書排在書架上。","Several books standing on a bookshelf. An empty chair and a closed bag are next to the shelf."),
L("l03","l1",1,["What is the boy wearing?"],["A T-shirt and shorts.","A sweater and jeans.","A raincoat and boots."],2,"","男孩穿雨衣和雨靴。","A boy wearing a raincoat and rain boots is standing in the rain."),
L("l04","l1",1,["What are the people doing?"],["They are having dinner.","They are watching a movie.","They are singing songs."],0,"","一家人圍著餐桌吃晚餐。","A family of four is having dinner together at a dining table."),
L("l05","l1",1,["How does the girl go to school?"],["She walks.","She rides a bike.","She takes a taxi."],1,"","女孩騎腳踏車上學。","A girl with a backpack is riding a bicycle toward a school building."),
/* 聽力二・問答 */
L("l06","l2",2,["M: What's your favorite subject?"],["I like science best.","I'm in the eighth grade.","My teacher is Mr. Lin."],0,"","問最喜歡的科目。"),
L("l07","l2",2,["W: Can you come to my party on Friday?"],["I'd love to. What time?","It was a great party.","Yes, I came on Friday."],0,"","接受邀請並問時間。"),
L("l08","l2",2,["M: Whose turn is it to clean the classroom?"],["It's Leo's turn today.","The classroom is clean.","I turned left."],0,"","問輪到誰。"),
L("l09","l2",2,["W: How was the weather in Hualien?"],["It was sunny and warm.","I went there by train.","It's in eastern Taiwan."],0,"","問天氣。"),
L("l10","l2",2,["M: Excuse me, you dropped your wallet."],["Oh, thank you so much!","No, it's not expensive.","You're welcome."],0,"","別人提醒你掉了東西 → 道謝。"),
L("l11","l2",2,["W: How many people are there in your family?"],["There are five.","They are very kind.","We live in Taoyuan."],0,"","How many 問數量。"),
L("l12","l2",2,["M: Shall we take a taxi or the bus?"],["Let's take the bus. It's cheaper.","Yes, we shall.","The taxi is yellow."],0,"","二選一的問題。"),
L("l13","l2",2,["W: I can't find my pencil case."],["Here, you can use my pen.","It's a nice pencil case.","Yes, I can find it."],0,"","找不到鉛筆盒 → 借她筆。"),
L("l14","l2",2,["M: What did you have for breakfast?"],["A sandwich and some milk.","At seven o'clock.","I'm not hungry now."],0,"","問早餐吃什麼。"),
L("l15","l2",2,["W: The test was so hard."],["I agree. I didn't finish it.","Yes, it's very easy.","I'll take the test."],0,"","附和對方。"),
/* 聽力三・簡短對話 */
L("l16","l3",3,["W: Are you going to the bookstore after school?","M: No, I'm going to the dentist. I have a toothache.","Where is the man going after school?"],["To the dentist.","To the bookstore.","To school."],0,"","He's going to the dentist."),
L("l17","l3",3,["M: These shoes are nice. How much are they?","W: They're nine hundred dollars, but today everything is twenty percent off.","M: Great. I'll take them.","Why will the man buy the shoes today?"],["They are cheaper today.","They are his favorite color.","His old shoes are broken."],0,"","今天打八折。"),
L("l18","l3",3,["W: Did you watch the baseball game last night?","M: No, I had to study for my English test. Who won?","W: Taiwan won, five to three.","What did the man do last night?"],["He studied.","He watched a game.","He played baseball."],0,"","他昨晚要讀英文。"),
L("l19","l3",3,["M: What would you like, ma'am?","W: A cup of hot coffee and a piece of chocolate cake, please.","M: Anything else?","W: No, that's all.","What does the woman order?"],["Coffee and cake.","Tea and cake.","Coffee and cookies."],0,"","hot coffee and chocolate cake。"),
L("l20","l3",3,["W: Hurry up, Tim! The movie starts at two.","M: It's only one fifteen. We have forty-five minutes.","What time is it now?"],["One fifteen.","Two o'clock.","One forty-five."],0,"","It's only one fifteen."),
L("l21","l3",3,["M: My little brother broke my model airplane.","W: Oh no. Can you fix it?","M: I'll try, but I think I need a new one.","What happened to the man's model airplane?"],["His brother broke it.","He lost it.","He gave it away."],0,"","弟弟弄壞了。"),
L("l22","l3",3,["W: Excuse me. Where can I find the restroom?","M: Go up to the second floor. It's next to the elevator.","Where is the restroom?"],["On the second floor.","On the first floor.","Next to the stairs."],0,"","二樓電梯旁。"),
L("l23","l3",3,["M: You look different today, Amy.","W: I had my hair cut yesterday. Do you like it?","M: Yes, it looks great.","What did Amy do yesterday?"],["She got a haircut.","She bought new glasses.","She went shopping."],0,"","I had my hair cut.（剪頭髮）"),
L("l24","l3",3,["W: How often do you visit your grandparents?","M: Once a month. They live in Pingtung, so it takes a long time to get there.","How often does the man visit his grandparents?"],["Once a month.","Once a week.","Every day."],0,"","Once a month."),
L("l25","l3",3,["M: I'm calling to ask about the bike I left at your shop.","W: It's ready. You can come and get it after three o'clock.","What will the man probably do this afternoon?"],["Pick up his bike.","Buy a new bike.","Ride to school."],0,"","腳踏車修好了，三點後去拿。"),
/* 聽力四・短文聽解 */
L("l26","l4",4,["Jason loves animals. He has a dog and two cats at home. Next year, he wants to get a turtle, too.","What pet does Jason want to get next year?"],["一隻烏龜","一隻狗","一隻貓"],0,"","明年想養烏龜 → (A)。","Panel A: a turtle. Panel B: a dog. Panel C: a cat."),
L("l27","l4",4,["Good afternoon, shoppers. Today only, all fruit is half price. Come to the fruit area near the door and get some fresh apples and bananas!","Where can you hear this?"],["學校教室","超市","醫院"],1,"","shoppers、水果半價 → 超市 (B)。","Panel A: a school classroom with desks and a blackboard. Panel B: a supermarket with fruit shelves and shopping carts. Panel C: a hospital room with a bed and a nurse."),
L("l28","l4",4,["Every Sunday, my family cleans the house together. My father washes the windows, my mother cleans the kitchen, and I take out the trash.","What does the speaker do on Sundays?"],["擦窗戶","打掃廚房","倒垃圾"],2,"","我負責倒垃圾 → (C)。","Panel A: a man washing windows. Panel B: a woman cleaning a kitchen counter. Panel C: a child carrying a trash bag out of the house."),
L("l29","l4",4,["This morning it was sunny, so I wore shorts and a T-shirt. But in the afternoon it suddenly got cold and windy. I wished I had a jacket.","What did the speaker want in the afternoon?"],["外套","短褲","帽子"],0,"","I wished I had a jacket → (A)。","Panel A: a jacket. Panel B: a pair of shorts. Panel C: a cap."),
L("l30","l4",4,["Hello, everyone. Our school band will play in the school hall this Friday evening at seven. Come and enjoy the music with your family!","What will happen this Friday evening?"],["籃球比賽","樂團表演","電影欣賞"],1,"","學校樂團演奏 → (B)。","Panel A: students playing a basketball game in a gym. Panel B: a school band playing instruments on a stage. Panel C: an audience watching a movie on a big screen."),
/* 閱讀一・詞彙 */
M("r01","r1","My mom asked me to ___ the dishes after dinner.",["wash","cook","eat","buy"],0,"","wash the dishes = 洗碗。"),
M("r02","r1","It's raining. Take an ___ with you.",["umbrella","eraser","orange","example"],0,"","下雨帶雨傘。"),
M("r03","r1","Tina is very ___. She always helps her classmates.",["kind","lazy","shy","angry"],0,"","總是幫助同學 → kind。"),
M("r04","r1","We need to ___, or we'll miss the train.",["hurry","wait","rest","sleep"],0,"","hurry = 趕快。後半句說不然會錯過火車，所以要趕快。"),
M("r05","r1","Excuse me. Is there a bank ___ here?",["near","far","between","under"],0,"","near here = 這附近。"),
M("r06","r1","I ___ my homework already. Can I watch TV now?",["have finished","finish","will finish","am finishing"],0,"","already → 現在完成式。"),
M("r07","r1","The store opens ___ 9 a.m. every day.",["at","on","in","for"],0,"","時刻用 at。"),
M("r08","r1","This bag is ___ than that one. I'll buy this one.",["cheaper","cheap","cheapest","the cheaper"],0,"","than → 比較級。"),
M("r09","r1","Ben: Do you mind if I open the window?\nAmy: ___",["No, go ahead.","Yes, please open it.","Sure, I mind.","Thank you very much."],0,"","Do you mind ...? 表示不介意要回答 No。"),
M("r10","r1","Mr. Lin usually ___ to work by car, but today he is taking the MRT.",["drives","drove","is driving","will drive"],0,"","usually（通常）表示習慣 → 現在簡單式；後半句 today he is taking 是現在，所以不用過去式 drove。"),
/* 閱讀二・段落填空 */
G("r11","r2","cloze","A Rainy Saturday",[
  "Last Saturday, I planned to go hiking with my friends. But when I woke up, it was raining [[1]]. We had to change our plan. We went to Andy's house [[2]]. We played board games and made pizza together. [[3]] Andy's mom said our pizza looked funny, but it tasted great. It was a rainy day, but we [[4]] a lot of fun."
],[["board game","桌遊"]],[
  B("r11a",1,["hard","hardly","high","heavy"],0,"","rain hard = 雨下得很大（副詞）。"),
  B("r11b",2,["instead","too","either","again"],0,"","改去 Andy 家 → instead（反而、改為）。"),
  B("r11c",3,["None of us had made pizza before.","Andy's house is far from mine.","The weather was sunny and hot.","We didn't eat anything."],0,"","接著說披薩看起來很好笑 → 我們都沒做過披薩，最連貫。"),
  B("r11d",4,["had","made","took","got to"],0,"","have fun = 玩得開心。")
]),
G("r12","r2","cloze","Our Class Pet",[
  "Our class has a pet fish. His name is Bubbles. Every day, one student [[1]] care of him. We feed him twice a day and clean his tank [[2]] Friday. Last week, Bubbles didn't eat anything for two days, and we were very [[3]]. Our teacher took him to an animal doctor. [[4]] Now he is healthy and happy again."
],[["tank","魚缸"],["feed","餵"]],[
  B("r12a",1,["takes","take","took","taking"],0,"","one student 第三人稱單數 → takes。"),
  B("r12b",2,["every","each other","all","both"],0,"","every Friday = 每週五。"),
  B("r12c",3,["worried","excited","bored","proud"],0,"","魚兩天不吃東西 → 擔心。"),
  B("r12d",4,["The doctor gave him some medicine.","The doctor didn't like fish.","Bubbles swam away.","We bought a new pet dog."],0,"","看醫生 → 醫生給藥，後面才會恢復健康。")
]),
/* 閱讀三・閱讀理解 */
G("r13","r3","notice","Sunny Day Water Park",[
  "Open: June 1 – September 30, 9:00 a.m. – 6:00 p.m.",
  "Tickets: Adults $500 / Children (3–12) $300 / Under 3: Free",
  "Family ticket (2 adults + 2 children): $1,400",
  "• No food from outside.",
  "• Everyone must wear a swimsuit in the water."
],[["swimsuit","泳衣"]],[
  Object.assign(Q("r13a","Mr. and Mrs. Wang want to go with their two kids, ages 6 and 9. How much will they save with a family ticket?",["$0.","$100.","$200.","$300."],2,"","分開買：500×2 + 300×2 = 1,600；家庭票 1,400 → 省 200。"), { fixedOrder: true }),   // 金額照大小排，不做選項平衡
  Q("r13b","When can people NOT go to the water park?",["In December.","In July.","On a Sunday in August.","At 10 a.m. in June."],0,"","只在 6 月 1 日到 9 月 30 日開放。"),
  Q("r13c","Which is NOT allowed at the water park?",["Bringing your own lunch.","Wearing a swimsuit.","Bringing a two-year-old child.","Swimming in the afternoon."],0,"","No food from outside → 不能帶自己的午餐。")
]),
G("r14","r3","article","Helping at the Animal Shelter",[
  "Every Saturday morning, fourteen-year-old Ella goes to an animal shelter near her home. The shelter takes care of dogs and cats that don't have homes.",
  "Ella feeds the animals, cleans their cages, and takes the dogs for walks. \"The work is tiring, but I love it,\" she says. Her favorite dog is Lucky, a big black dog with only three legs. Lucky was hit by a car two years ago.",
  "Last month, a family came and took Lucky home. Ella cried a little, but she was happy for him. \"Every animal should have a family,\" she says."
],[["cage","籠子"],["tiring","累人的"]],[   // shelter 不放註解：第 52 題就是問 shelter 是什麼
  Q("r14a","What is an animal shelter?",["A place for animals without homes.","A shop that sells pets.","A hospital for people.","A zoo for wild animals."],0,"","takes care of dogs and cats that don't have homes。"),
  Q("r14b","What do we know about Lucky?",["He has three legs.","He is a small white dog.","He belongs to Ella.","He was born at the shelter."],0,"","a big black dog with only three legs。"),
  Q("r14c","How did Ella feel when Lucky left?",["Both sad and happy.","Only angry.","Very bored.","Not interested."],0,"","哭了一下，但替他開心。")
]),
G("r15","r3","article","Two Notes on the Fridge",[
  "【Note 1】 Kids, I went to the hospital to visit Aunt Mei. I'll be back at 8. Dinner is in the fridge. Please feed the cat. — Mom",
  "【Note 2】 Mom, we ate dinner and fed the cat. Jim is at his piano lesson until 9. I'm at the library to return some books. I won't be home until 8:30. — Kate"
],[["return","歸還"]],[
  Q("r15a","Why did Mom go out?",["To see Aunt Mei in the hospital.","To buy dinner.","To take Jim to his piano lesson.","To go to the library."],0,"","便條 1 寫 I went to the hospital to visit Aunt Mei.（我去醫院探望 Mei 阿姨）。"),
  Q("r15b","Who wrote Note 2?",["Kate.","Mom.","Jim.","Aunt Mei."],0,"","署名 Kate。"),
  Q("r15c","When Mom gets home at 8, who will be at home?",["Nobody.","Kate.","Jim.","Kate and Jim."],0,"","Jim 的鋼琴課上到 9 點，Kate 8:30 才回家 → 8 點時沒有人在家。")
]),
G("r16","r3","dialogue","Planning a Trip",[
  "Joy: Let's go to Tainan during the holiday!",
  "Max: Good idea. Should we take the high-speed train?",
  "Joy: It's fast, but it's expensive. The bus takes four hours, but it's only $400.",
  "Max: Four hours is too long. How about the regular train? It takes about three hours and costs $600.",
  "Joy: OK. Let's take the regular train, then."
],[["high-speed train","高鐵"],["regular train","台鐵火車"]],[
  Q("r16a","How will Joy and Max go to Tainan?",["By regular train.","By high-speed train.","By bus.","By car."],0,"","最後決定搭台鐵。"),
  Q("r16b","Why didn't Max want to take the bus?",["It takes too long.","It's too expensive.","He gets carsick.","There are no buses."],0,"","Four hours is too long."),
  Q("r16c","How much will one regular train ticket cost?",["$600.","$400.","$1,000.","$300."],0,"","costs $600。")
]),
/* 寫作一・句子改寫 */
RW("w01","w1","Nancy is cooking dinner in the kitchen.","改成疑問句","Is Nancy",["Is Nancy cooking dinner in the kitchen?"],"","be 動詞移到句首。"),
RW("w02","w1","My brother plays the guitar.","改成否定句","My brother",["My brother {doesn't|does not} play the guitar."],"","doesn't + 原形動詞。"),
RW("w03","w1","We go to the beach every summer.","把 every summer 改成 last summer","We",["We went to the beach last summer."],"","go → went。"),
RW("w04","w1","The children planted the trees.","改成被動語態","The trees",["The trees were planted by the children."],"","be + p.p. + by ...。"),
RW("w05","w1","Paul has lived here for ten years.","針對 for ten years 改成疑問句","How long",["How long has Paul lived here?"],"","問「多久」→ How long has Paul lived here?"),
/* 寫作一・句子合併 */
RW("w06","w2",["I called you.","You were taking a shower."],"用 when 合併","I called you",["I called you when you were taking a shower."],"","When + 過去進行式。"),
RW("w07","w2",["Jane is smart.","Jane is beautiful."],"用 not only ... but also ... 合併","Jane is",["Jane is not only smart but also beautiful.","Jane is not only beautiful but also smart."],"","not only A but also B。"),
RW("w08","w2",["The pen is mine.","The pen is on the desk."],"用 that 合併","The pen",["The pen {that|which} is on the desk is mine.","The pen {that|which} is mine is on the desk."],"","that 子句修飾 the pen。"),
RW("w09","w2",["Do you know?","When will the concert start?"],"合併成一句（間接問句）","Do you know",["Do you know when the concert will start?"],"","疑問詞 + 主詞 + 動詞。"),
RW("w10","w2",["It was very late.","We still didn't go to bed."],"用 Although 合併","Although",["Although it was very late, we {still |}{didn't|did not} go to bed."],"","Although 不和 but 一起用。"),
/* 寫作一・重組 */
R("w11","w3","",["Could you","show me","how","to use","this machine?"],"","how to + 原形動詞。","Could you show me how to use this machine?"),
R("w12","w3","",["There","are","many","people","in the park today."],"","There are + 複數名詞。","There are many people in the park today."),
R("w13","w3","",["He","is","good at","playing","basketball."],"","be good at + V-ing。","He is good at playing basketball."),
R("w14","w3","",["I","didn't","know","what","to say."],"","what to say。","I didn't know what to say."),
R("w15","w3","",["My sister","has","been","sick","since last Friday."],"","現在完成式 + since。","My sister has been sick since last Friday."),
/* 寫作二・段落寫作 */
ES("w16","w4","請根據下面三格提示，寫一篇約 50 字的短文，描述 Andy 上週末發生了什麼事。",
  ["Andy and his dad go fishing at a lake.","Andy catches a very big fish.","Andy and his family eat the fish for dinner."],
  ["go fishing","catch","big fish","dinner"],
  "Last weekend, Andy and his dad went fishing at a lake. They waited for a long time, but nothing happened. Suddenly, Andy felt something pulling his line. He pulled hard and caught a very big fish! His dad was surprised. In the evening, Andy's mom cooked the fish, and the whole family ate it for dinner. It was delicious.",
  "照 1→2→3 的順序寫，用過去式。","重點：過去式（went, caught, ate）、用 Suddenly / In the evening 讓故事更生動。")
]);

/* ================================ 模擬卷 2 ================================ */
geptMock(2, [
/* 聽力一・看圖辨義 */
L("l01","l1",1,["What is the man doing?"],["He is fixing a car.","He is washing a car.","He is driving a car."],2,"","男子坐在駕駛座開車。","A man is driving a car on a road, seen through the side window."),
L("l02","l1",1,["Where is the boy?"],["He is in the library.","He is in the kitchen.","He is at the zoo."],0,"","男孩坐在圖書館書架旁看書。","A boy is reading a book at a table in a library with tall bookshelves."),
L("l03","l1",1,["What is on the table?"],["Some cups.","A cake.","A cat."],1,"","桌上放著一個蛋糕。","A round birthday cake with candles sitting on a table. Nothing else is on the table."),
L("l04","l1",1,["What are the girls doing?"],["They are dancing.","They are running.","They are reading."],2,"","兩個女孩坐在長椅上看書。","Two girls are sitting on a park bench reading books."),
L("l05","l1",1,["What's the weather like?"],["It's windy.","It's sunny.","It's snowy."],0,"","風很大，樹被吹彎、帽子被吹走。","A windy day: trees are bending in the wind and a man's hat is flying off his head."),
/* 聽力二・問答 */
L("l06","l2",2,["W: What time do you usually get up?"],["At six thirty.","For eight hours.","In my bedroom."],0,"","What time 問時間點。"),
L("l07","l2",2,["M: Do you need any help with those bags?"],["Yes, please. They're heavy.","No, they're my bags.","I bought them yesterday."],0,"","對方主動幫忙。"),
L("l08","l2",2,["W: Where's the nearest MRT station?"],["Go straight two blocks. You'll see it.","It's very fast.","I take it every day."],0,"","問路。"),
L("l09","l2",2,["M: I passed the math test!"],["That's great! Congratulations!","Don't worry. You'll do better.","It's a hard test."],0,"","對方有好消息。"),
L("l10","l2",2,["W: Can I try on this dress?"],["Sure. The fitting room is over there.","It costs five hundred dollars.","It's a red dress."],0,"","在服飾店試穿。"),
L("l11","l2",2,["M: How about going to the night market tonight?"],["Good idea. I want to eat stinky tofu.","I went there by bus.","It opens at five."],0,"","對方提議。"),
L("l12","l2",2,["W: Have you ever been to Japan?"],["Yes, I went there last year.","Yes, I'm going next week.","No, it's far."],0,"","Have you ever ...? 問經驗。"),
L("l13","l2",2,["M: What's wrong with your leg?"],["I fell off my bike.","I like my bike.","It's my left leg."],0,"","問受傷原因。"),
L("l14","l2",2,["W: Would you like to leave a message?"],["Yes. Please tell him to call me.","No, I'm not here.","I'll leave tomorrow."],0,"","電話留言。"),
L("l15","l2",2,["M: Thanks for lending me your notebook."],["No problem.","Yes, it's my notebook.","Here you are."],0,"","被道謝。"),
/* 聽力三・簡短對話（2026-12-13 調到初級難度：4～5 句、有干擾資訊） */
L("l16","l3",3,["W: Mark, have you seen my phone? I thought I left it on the sofa.","M: I didn't see it there. Did you check your jacket pocket?","W: Yes, it isn't there either. Oh, wait. I used it to take photos of the cake in the kitchen.","M: Look! It's next to the rice cooker.","Where was the woman's phone?"],["In the kitchen.","On the sofa.","In her jacket pocket."],0,"","她在廚房拍蛋糕，手機在電鍋旁邊；沙發、外套口袋都找過了。"),
L("l17","l3",3,["W: Two tickets for the five-thirty show, please.","M: Sorry, it's sold out. We still have seats at seven and at nine-fifteen.","W: Nine-fifteen is too late for my son. We'll take the seven o'clock show.","M: OK. That's four hundred and eighty dollars.","Which show will the woman see?"],["The seven o'clock show.","The five-thirty show.","The nine-fifteen show."],0,"","5:30 賣完、9:15 對兒子太晚 → 7 點。"),
L("l18","l3",3,["M: Any plans for the summer vacation, Tina?","W: I wanted to go to Japan with my family, but my dad is too busy. So I'll take a swimming class instead. How about you?","M: I'll work at my uncle's restaurant in July and visit my grandparents in August.","What will the woman do this summer?"],["Take a swimming class.","Travel to Japan.","Work at a restaurant."],0,"","原本想去日本但爸爸太忙，改上游泳課；在餐廳打工的是男生。"),
L("l19","l3",3,["W: You've been coughing all morning. Are you OK?","M: I think I caught a cold. I went jogging in the rain yesterday.","W: You should see a doctor. The clinic near the station is open until eight.","M: Thanks. I'll go after work.","When will the man see a doctor?"],["After work.","Before work.","Tomorrow morning."],0,"","I'll go after work；八點是診所關門時間。"),
L("l20","l3",3,["M: How much is a large milk tea?","W: Sixty dollars. A small one is forty-five. And today, if you buy two large ones, you get ten dollars off.","M: Then I'll take two large ones, one for me and one for my sister.","How much will the man pay?"],["One hundred and ten dollars.","One hundred and twenty dollars.","Ninety dollars."],0,"","兩杯大杯 60×2＝120，再折 10 元 → 110。"),
L("l21","l3",3,["W: Why weren't you at the club meeting yesterday? We waited for you.","M: Sorry. I thought it was on Thursday. Nobody told me it moved to Wednesday.","W: Oh, I sent a message to the group last week.","M: I left that group by mistake. Please add me again.","Why did the man miss the meeting?"],["He didn't know the day had changed.","He was sick that day.","He was busy at work."],0,"","他以為是星期四，不知道改到星期三（他不小心退出了群組）。"),
L("l22","l3",3,["M: Let's meet at the museum at ten on Saturday.","W: The museum has three doors. How about the main gate?","M: The main gate is always crowded. Let's meet at the coffee shop across from it.","W: Good idea. See you there.","Where will they meet?"],["At a coffee shop.","At the main gate.","Inside the museum."],0,"","正門太擠，改在對面的咖啡店。"),
L("l23","l3",3,["W: Dad, can I go to Lily's house to watch a movie?","M: Did you finish your homework?","W: Yes, I finished it an hour ago.","M: Good. But your room is still a mess. Clean it up first, and be home before six.","What must the girl do before she goes?"],["Clean her room.","Finish her homework.","Call Lily's parents."],0,"","功課早就寫完了，爸爸要她先整理房間。"),
L("l24","l3",3,["M: Excuse me, does this bus go to the train station?","W: No, this is Bus 15. It goes to the airport. You need Bus 5.","M: Where can I catch it?","W: At the stop across the street. It comes every twenty minutes.","What should the man do?"],["Cross the street and take Bus 5.","Take Bus 15 to the station.","Take this bus to the airport."],0,"","要搭 5 號公車，站牌在對面。"),
L("l25","l3",3,["W: Your English is so good. Did you live abroad?","M: No, I've never been abroad. I took classes at a cram school for a while, but I didn't like them.","W: Then how did you learn?","M: I watch American TV shows in English every night.","How did the man improve his English?"],["By watching TV shows.","By living abroad.","By going to a cram school."],0,"","沒出過國、補習班不喜歡，靠每天看美國影集。"),
/* 聽力四・短文聽解（45～70 字；作答時只顯示圖，選項是圖的英文描述） */
L("l26","l4",4,["My sister Jenny loves sports. At school, she is on the volleyball team, and she practices three times a week. On weekends, she goes jogging with our dad. She also likes swimming in summer. But if you ask her about her favorite sport, she will tell you it's tennis. She watches tennis on TV every night.","What is Jenny's favorite sport?"],["A girl hitting a volleyball.","A girl playing tennis with a racket.","A girl jogging in a park."],1,"排球、慢跑、游泳都有提到，注意 favorite。","她最喜歡網球 → (B)。","Panel A: a girl hitting a volleyball. Panel B: a girl playing tennis with a racket. Panel C: a girl jogging in a park."),
L("l27","l4",4,["Attention, passengers. The ten-fifteen train to Kaohsiung will arrive twenty minutes late because of the heavy rain. It will now stop at Platform 2, not Platform 4. Passengers to Tainan, please take the next train. We are sorry for the delay. Thank you.","Where are the listeners?"],["An airport with airplanes and a waiting area.","People waiting at a bus stop.","People waiting on a train platform."],2,"","train、Platform、passengers → 火車站月台 (C)。","Panel A: an airport with airplanes and a waiting area. Panel B: people waiting at a bus stop with a bus. Panel C: people waiting on a train platform with a train."),
L("l28","l4",4,["Last night I had a strange dream. I was sitting in the classroom, and suddenly I could fly. I flew out of the window and over my school like a bird. I saw my friends playing basketball in the gym, but I didn't stop. Then I landed on the roof and woke up.","What did the speaker dream about?"],["A boy flying above a school like a bird.","A boy playing basketball in a gym.","A boy eating lunch on a school roof."],0,"","夢見像鳥一樣飛過學校 → (A)；打籃球的是朋友，屋頂只是降落的地方。","Panel A: a boy flying in the sky above a school building like a bird. Panel B: a boy playing basketball in a gym. Panel C: a boy eating lunch on a school roof."),
L("l29","l4",4,["I usually have toast and a glass of milk for breakfast. But this morning, my little brother ate the last piece of bread, and there was no milk left. My mom was too busy to cook, so I just had a bowl of rice and an egg. I'll buy some bread on my way home.","What did the speaker have for breakfast this morning?"],["Two slices of toast.","A bowl of rice and a fried egg.","A glass of milk."],1,"","吐司被弟弟吃完、牛奶也沒了，吃了一碗飯和一顆蛋 → (B)。","Panel A: two slices of toast on a plate. Panel B: a bowl of rice and a fried egg. Panel C: a glass of milk."),
L("l30","l4",4,["Welcome to our English class. Before we start, here are some rules. Please turn off your phones and put them in your bags. Don't bring snacks into the classroom. You can eat them outside during the break. You may drink water, but please don't bring other drinks.","What can students do in the class?"],["A student talking on a phone.","A student eating a sandwich at a desk.","A student drinking water at a desk."],2,"","手機要關、點心要到外面吃，可以喝水 → (C)。","Panel A: a student talking on a phone in a classroom. Panel B: a student eating a sandwich at a desk. Panel C: a student drinking a bottle of water at a desk."),
/* 閱讀一・詞彙 */
M("r01","r1","I didn't drink anything all afternoon, so I was really ___.",["thirsty","hungry","sleepy","nervous"],0,"重點是 didn't drink。","一整個下午沒喝東西 → thirsty（口渴）。hungry 是餓。"),
M("r02","r1","Excuse me. Could you ___ me how to get to the post office?",["tell","say","speak","talk"],0,"空格後面直接接人（me）。","tell + 人 + how to…；say、speak、talk 後面都不能直接接人再接 how to。"),
M("r03","r1","Please be ___ when you cross the street. The cars here go very fast.",["careful","polite","quiet","honest"],0,"","車子開很快，過馬路要小心 → careful。"),
M("r04","r1","The bakery is ___ the bank and the post office.",["between","among","next","across"],0,"注意後面的 ... and ...。","between A and B＝在 A 和 B 之間；among 用在三個以上；next 要加 to、across 要加 from。"),
M("r05","r1","Ken: Who ___ this picture?\nMia: My little brother did.",["drew","draws","is drawing","will draw"],0,"","回答用 did → 過去式。"),
M("r06","r1","Don't ___ your time on video games. Start your homework now.",["waste","pass","take","save"],0,"","waste time on ...＝把時間浪費在……。"),
M("r07","r1","We ___ in this town since I was born.",["have lived","lived","live","are living"],0,"注意 since。","since + 過去的時間點 → 現在完成式 have lived。"),
M("r08","r1","I have two pens. One is black, and ___ is red.",["the other","another","other","others"],0,"","兩個中的另一個 → the other。"),
M("r09","r1","You'll miss the bus ___ you hurry. It leaves in three minutes.",["unless","if","because","when"],0,"想想「不趕快就會錯過」。","unless＝除非；不趕快就會錯過公車。if you hurry 意思相反。"),
M("r10","r1","Of all the students in our class, Peter runs ___.",["the fastest","faster","fast","the most fast"],0,"Of all ... 是在全部人裡比。","三者以上比較用最高級；fast 的最高級是 fastest，不是 most fast。"),
/* 閱讀二・段落填空（100～150 字，每篇一題句子插入） */
G("r11","r2","cloze","Learning to Ride",[
  "When I was seven, my father decided to teach me to ride a bike. At first, I was afraid [[1]] falling, so I asked him not to let go. He held the back of the seat and ran beside me every evening after dinner. After a week, I could ride a short way [[2]] myself. One day, I was going too fast down a small hill, and I fell into some bushes. My knee hurt a lot, [[3]] I didn't want to give up. [[4]] Soon I could ride around the whole park without stopping. Now I ride my bike to school every day, and I still remember those evenings with my father."
],[["bush","灌木叢"],["knee","膝蓋"],["give up","放棄"]],[
  B("r11a",1,["of","to","for","with"],0,"","be afraid of + V-ing＝害怕……。"),
  B("r11b",2,["by","with","for","on"],0,"","by myself＝靠自己。"),
  B("r11c",3,["but","so","because","or"],0,"","膝蓋很痛「但是」不想放棄 → but。"),
  B("r11d",4,["The next day, I got back on the bike and tried again.","After that, I was too scared to ride for the rest of the year.","My father decided to sell my bike to a neighbor.","My mother told me never to ride a bike again."],0,"空格後面說很快就能繞整個公園。","不想放棄 → 第二天又騎上去練習，後面才接得上「很快就能繞公園一圈」。其他三句都和後面矛盾。")
]),
G("r12","r2","cloze","A Message from the School Nurse",[
  "Dear students, Next Tuesday, doctors from City Hospital will come to our school [[1]] a health check. Every student will have their height, weight, and eyes checked. Please do not eat breakfast that morning [[2]] the doctors also need to check your blood. Don't worry. It only takes a few minutes. [[3]] After the check, you can have free bread and milk in the gym. If you are absent that day, please come to the health center [[4]] Friday to make another appointment. Thank you! — Ms. Liao, School Nurse"
],[["health check","健康檢查"],["absent","缺席的"],["appointment","預約"]],[
  B("r12a",1,["for","on","at","of"],0,"","come ... for a health check＝來做健康檢查。"),
  B("r12b",2,["because","so","but","if"],0,"","不要吃早餐的原因是要驗血 → because。"),
  B("r12c",3,["You will only feel a small pain, like a mosquito bite.","The check will take about three hours.","Please eat a big breakfast before you come.","Only the teachers need to have their blood checked."],0,"前一句是 Don't worry. It only takes a few minutes.","接著安慰學生：只會有一點點痛。其他三句都和信裡說的矛盾（幾分鐘、不要吃早餐、每個學生都要檢查）。"),
  B("r12d",4,["by","until","since","at"],0,"","by Friday＝星期五以前（期限）。")
]),
/* 閱讀三・閱讀理解 */
G("r13","r3","notice","Green Mountain Hiking Club",[
  "Join us for a hike on Sunday, November 9!",
  "Meeting place: Green Mountain MRT Station, Exit 2, at 7:45 a.m. The group will leave at 8:00 sharp, and we will not wait for people who are late.",
  "Route: We will walk about six kilometers to the top of the mountain and have lunch there. It takes about three hours to get to the top, and we will be back at the station around 3:00 p.m.",
  "Bring: water, lunch, a hat, and a raincoat. There are no stores on the mountain.",
  "Cost: Members free / Non-members $150 each (a club T-shirt is included). Children under 12 must come with an adult.",
  "Sign up: Call Mr. Hsu at 2345-6789 before November 6. If it rains heavily, the hike will move to Sunday, November 16."
],[["hike","健行"],["member","會員"],["sharp","（時間）準時"],["include","包含"]],[
  Q("r13a","When should hikers get to the station?",["By 7:45 a.m.","At about 3:00 p.m.","At noon.","By 9:00 a.m."],0,"","集合時間 7:45，8 點準時出發。"),
  Q("r13b","Lisa and her ten-year-old brother are not members. What is TRUE?",["They will pay $300 and get two T-shirts.","Her brother can join for free.","Her brother can go without an adult.","They can buy lunch on the mountain."],0,"","非會員每人 $150（含 T 恤）→ 兩人 $300；12 歲以下要有大人陪；山上沒有商店。"),
  Q("r13c","Why might the hike take place on November 16?",["Because of heavy rain on November 9.","Because not enough people sign up.","Because Mr. Hsu is busy.","Because the MRT station is closed."],0,"","If it rains heavily, the hike will move to Sunday, November 16。")
]),
G("r14","r3","article","The Smallest Restaurant",[
  "In a small town in southern Taiwan, there is a very special restaurant. It has only one table and four chairs, and it is open just three days a week. The owner, Mrs. Kao, is seventy years old, and she cooks everything by herself.",
  "There is no menu. Every morning, Mrs. Kao goes to the market and decides what to cook by looking at what is fresh that day. Guests cannot choose their food, but nobody complains. You must call at least a week before you go, and because there is only one table, people often wait two or three months.",
  "Why do people wait so long for a meal? \"Her food tastes like my grandmother's cooking,\" one visitor said. \"Eating here makes me feel at home.\" Mrs. Kao has no plans to open a bigger restaurant. \"If I had ten tables, I couldn't talk to my guests,\" she said with a smile."
],[["owner","老闆"],["menu","菜單"],["complain","抱怨"],["feel at home","覺得像在家一樣自在"]],[
  Q("r14a","Why do people often wait months to eat at the restaurant?",["It can serve only a few guests at a time.","It is open only at night.","Mrs. Kao is often sick.","The food is very cheap."],0,"","只有一張桌子、一週只開三天 → 一次只能招待很少客人。"),
  Q("r14b","How does Mrs. Kao decide what to cook?",["She looks at what is fresh at the market.","Guests choose from a menu.","She cooks the same dishes every day.","Guests tell her a week before they come."],0,"","每天早上去市場，看什麼新鮮就煮什麼；客人不能點菜。"),
  Q("r14c","Why doesn't Mrs. Kao want a bigger restaurant?",["She enjoys talking with her guests.","She is too old to cook.","She doesn't have enough money.","Her guests don't like big restaurants."],0,"","If I had ten tables, I couldn't talk to my guests。")
]),
G("r15","r3","article","An Ad and an Email",[
  "【Ad】 Room for Rent — One bedroom with its own bathroom, a five-minute walk from Taichung Station. $8,000 a month (water and electricity are not included). The room has a bed, a desk, and a closet. No pets. No smoking. Available from March 1. Call Mr. Chen at 0933-111-222 after 6 p.m.",
  "【Email】 Hi Mom, Good news! I found a room near the station. It's $8,000 a month, and it's only a ten-minute walk to my new office, so I won't need to take the bus. I'll move in on March 1, the same day I start my new job. The only problem is Mimi. I can't take her to the new place. Could she stay with you until I find a place that allows pets? She eats only once a day, and she's very quiet. Love, Annie"
],[["rent","出租；租金"],["electricity","電"],["allow","允許"]],[
  Q("r15a","Why is Annie moving to Taichung?",["She is starting a new job.","She wants to live near her mother.","Her old room was too expensive.","She wants to study at a school there."],0,"","新工作 3 月 1 日開始，同一天搬進去。"),
  Q("r15b","Who is Mimi most likely?",["Annie's pet.","Annie's roommate.","Mr. Chen's daughter.","Annie's younger sister."],0,"對照廣告的 No pets。","房子不能養寵物、Mimi 不能帶去 → 寵物。"),
  Q("r15c","According to the ad, what is NOT included in the $8,000 rent?",["Water and electricity.","A bed.","A desk.","A bathroom."],0,"","water and electricity are not included。")
]),
G("r16","r3","dialogue","After the Test",[
  "Leo: How did you do on the history test, Ivy?",
  "Ivy: Not very well. I got a 65. I studied Chapters 3 and 4, but the test was on Chapters 5 and 6!",
  "Leo: Oh no. Didn't you hear Ms. Lin say that last Friday?",
  "Ivy: I was absent on Friday because I had a fever. Nobody told me.",
  "Leo: Well, there's some good news. Ms. Lin said anyone who got under 70 can take the test again next Tuesday.",
  "Ivy: Really? Then I'll study hard this weekend. Can you help me? You got a good grade, right?",
  "Leo: I got an 82. Sure, I'll help. But I have a piano lesson on Saturday morning. Let's meet at the library on Saturday afternoon.",
  "Ivy: Great. I'll bring some snacks."
],[["chapter","章節"],["absent","缺席的"],["under","低於"]],[
  Q("r16a","Why didn't Ivy do well on the test?",["She studied the wrong chapters.","She had a fever on the test day.","She didn't study at all.","She was late for the test."],0,"","讀了第 3、4 章，考的是第 5、6 章；發燒是上週五，不是考試那天。"),
  Q("r16b","Who can take the test again?",["Only Ivy.","Only Leo.","Both of them.","Neither of them."],0,"","低於 70 分才能重考：Ivy 65 可以，Leo 82 不行。"),
  Q("r16c","When will they study together?",["On Saturday afternoon.","On Saturday morning.","Next Tuesday.","On Friday."],0,"","星期六早上 Leo 有鋼琴課 → 下午在圖書館。")
]),
/* 寫作一・句子改寫 */
RW("w01","w1","Your sister likes ice cream.","改成疑問句","Does your sister",["Does your sister like ice cream?"],"","Does + 主詞 + 原形動詞？"),
RW("w02","w1","I was at home last night.","改成否定句","I",["I {wasn't|was not} at home last night."],"","was + not。"),
RW("w03","w1","Mark is going to buy a new computer.","針對 a new computer 改成疑問句","What",["What is Mark going to buy?"],"","What + is + 主詞 + going to + 原形動詞？"),
RW("w04","w1","People speak English in Canada.","改成被動語態","English",["English is spoken in Canada{ by people|}.","English is spoken by people in Canada."],"","be + p.p.：speak-spoke-spoken。"),
RW("w05","w1","This question is easier than that question.","用 not as ... as 改寫，意思不變","That question is not",["That question is not as easy as this {question|one}."],"","這題比那題簡單 = 那題沒有這題簡單。"),
/* 寫作一・句子合併 */
RW("w06","w2",["Ann wants to buy a gift.","Ann doesn't have enough money."],"用 but 合併","Ann wants to buy a gift",["Ann wants to buy a gift{,|} but {she|Ann} {doesn't|does not} have enough money.","Ann wants to buy a gift{,|} but {doesn't|does not} have enough money."],"","相反的事用 but。"),
RW("w07","w2",["I know the boy.","The boy won the race."],"用 who 合併","I know the boy",["I know the boy {who|that} won the race."],"","who 代替 the boy。"),
RW("w08","w2",["Can you tell me?","How much is this watch?"],"合併成一句（間接問句）","Can you tell me",["Can you tell me how much this watch is?"],"","疑問詞 + 主詞 + 動詞。"),
RW("w09","w2",["Mr. Wang is old.","Mr. Wang can't climb the mountain."],"用 too ... to ... 合併","Mr. Wang is",["Mr. Wang is too old to climb the mountain."],"","too + 形容詞 + to V。"),
RW("w10","w2",["You can come to my house.","You can call me."],"用 either ... or ... 合併","You can either",["You can either come to my house or call me."],"","either A or B。"),
/* 寫作一・重組 */
R("w11","w3","",["It","took","me","an hour","to finish the report."],"","It takes + 人 + 時間 + to V。","It took me an hour to finish the report."),
R("w12","w3","",["What","a","beautiful","day","it is!"],"","What + a + 形容詞 + 名詞 + 主詞 + 動詞！","What a beautiful day it is!"),
R("w13","w3","",["She","asked","me","to","close the door."],"","ask + 人 + to V。","She asked me to close the door."),
R("w14","w3","",["Which","season","do you","like","best?"],"","Which + 名詞 + do you like best?","Which season do you like best?"),
R("w15","w3","",["The book","is","more interesting","than","the movie."],"","more + 形容詞 + than。","The book is more interesting than the movie."),
/* 寫作二・段落寫作 */
ES("w16","w4","請根據下面三格提示，寫一篇約 50 字的短文，描述 Lily 發生了什麼事。",
  ["Lily sees an old man leave his bag on the bus.","Lily picks up the bag and runs after the old man.","The old man thanks Lily with a big smile."],
  ["leave","pick up","run after","thank"],
  "Yesterday, Lily was taking the bus home. She saw an old man get off the bus, but he left his bag on the seat. Lily quickly picked up the bag and ran after him. \"Excuse me! This is your bag!\" she shouted. The old man was very surprised. He thanked Lily with a big smile. Lily felt very happy.",
  "照 1→2→3 的順序寫，用過去式。","重點：過去式（saw, left, picked, ran, thanked）、加入一句對話或心情會更生動。")
]);

/* ================================ 模擬卷 3 ================================ */
geptMock(3, [
/* 聽力一・看圖辨義 */
L("l01","l1",1,["What is the girl doing?"],["She is cooking noodles.","She is playing the piano.","She is drawing a picture."],1,"","女孩在彈鋼琴。","A girl is playing the piano in a living room."),
L("l02","l1",1,["Where is the dog?"],["It's in front of the house.","It's behind the house.","It's next to the car."],2,"","狗坐在車子旁邊。","A dog is sitting next to a parked car. A house is in the background."),
L("l03","l1",1,["What is the boy holding?"],["An umbrella.","A basketball.","A book."],0,"","男孩手上拿著雨傘。","A boy is holding a closed umbrella in his hand, standing on a sidewalk."),
L("l04","l1",1,["What are the people doing?"],["They are waiting for the bus.","They are getting off the train.","They are buying tickets."],0,"","大家在公車站排隊等公車。","Several people are standing in a line at a bus stop, waiting for a bus."),
L("l05","l1",1,["How does the man feel?"],["He feels happy.","He feels angry.","He feels sleepy."],2,"","男子打哈欠、揉眼睛，很睏。","A man is yawning and rubbing his eyes at his desk, looking very sleepy."),
/* 聽力二・問答 */
L("l06","l2",2,["M: When is your birthday?"],["It's on March tenth.","I'm thirteen years old.","I had a party."],0,"","When 問日期。"),
L("l07","l2",2,["W: Is it OK if I sit here?"],["Of course. Go ahead.","Yes, I'm sitting.","It's a big chair."],0,"","詢問是否可以坐。"),
L("l08","l2",2,["M: How far is it from here to the park?"],["About five hundred meters.","It's a beautiful park.","At four o'clock."],0,"","How far 問距離。"),
L("l09","l2",2,["W: What do you usually do on weekends?"],["I often go hiking with my family.","I went to a movie last weekend.","I'll stay home this weekend."],0,"","usually → 現在簡單式。"),
L("l10","l2",2,["M: I'm sorry. I broke your cup."],["That's all right. It was an old one.","You're welcome.","Yes, it's my cup."],0,"","對方道歉。"),
L("l11","l2",2,["W: Which bus should I take to the zoo?"],["Take Bus 66.","It takes thirty minutes.","The zoo opens at nine."],0,"","Which bus 問哪一班。"),
L("l12","l2",2,["M: Would you mind closing the door?"],["Not at all.","Yes, the door is closed.","I closed it yesterday."],0,"","Would you mind ...? 表示願意 → Not at all。"),
L("l13","l2",2,["W: How long will you stay in Tokyo?"],["For about a week.","I'll go there by plane.","Next month."],0,"","How long 問多久。"),
L("l14","l2",2,["M: Do you want some cookies?"],["Yes, please. They look delicious.","I baked them.","No, they're cookies."],0,"","有人請你吃東西。"),
L("l15","l2",2,["W: What happened to your bike?"],["Someone took the bell.","I ride it to school.","It's a new bike."],0,"","What happened 問發生什麼事。"),
/* 聽力三・簡短對話（2026-12-13 調到初級難度：4～5 句、有干擾資訊） */
L("l16","l3",3,["W: Where are you going, Dad?","M: To the post office. I need to send a birthday present to your uncle in Japan.","W: Can you buy some stamps for me? I want to send postcards to my friends.","M: Sure. How many do you need?","W: Five, please.","What will the man buy for the girl?"],["Some stamps.","A birthday present.","Some postcards."],0,"","女兒請爸爸幫買郵票；禮物是要寄給叔叔的。"),
L("l17","l3",3,["M: Mom, can we get a dog? Peter's family has three, and they're so cute.","W: A dog needs a lot of care. Who will walk it every day?","M: I will. I'll get up early and walk it before school.","W: Hmm. Let me talk to your dad tonight. Then we'll decide.","What will the woman do tonight?"],["Talk to the boy's father.","Buy a dog for the boy.","Visit Peter's family."],0,"","Let me talk to your dad tonight。"),
L("l18","l3",3,["W: How was your science project? Did you and Sam finish it?","M: Sam was sick all last week, so I did everything by myself.","W: That must have been hard.","M: It was, but the teacher gave me an A. Sam is going to help me show it to the class on Monday.","Who did the science project?"],["The man did it alone.","The man and Sam did it together.","Sam did it alone."],0,"","Sam 生病，全部自己做；Sam 只是星期一幫忙上台報告。"),
L("l19","l3",3,["M: Do you want to go to the beach on Saturday?","W: I'd love to, but the weather report says it will rain all weekend.","M: Really? Then how about going to the aquarium instead? It's indoors.","W: Good idea. Let's go to the beach next month.","Where will they probably go on Saturday?"],["To the aquarium.","To the beach.","To the mountains."],0,"","週末會下雨，改去室內的水族館；海邊下個月再去。"),
L("l20","l3",3,["W: Excuse me. How much is it to send this letter to the U.S.?","M: By airmail, it's thirty-five dollars, and it takes about seven days. By express mail, it's two hundred dollars, but it only takes three days.","W: I'm not in a hurry. I'll send it by airmail.","How long will it take for the letter to arrive?"],["About seven days.","About three days.","About thirty-five days."],0,"","不急，選航空信 → 大約七天；三天是快捷。"),
L("l21","l3",3,["M: I'm going to the supermarket. Do we need anything?","W: We need eggs and some bananas. Oh, and we're out of milk.","M: What about bread?","W: No, I bought some yesterday. But could you get some apples for your lunch box?","What does the woman NOT ask the man to buy?"],["Bread.","Milk.","Apples."],0,"","麵包昨天買了；她要蛋、香蕉、牛奶和蘋果。"),
L("l22","l3",3,["W: Hi, Ray. Why is your arm in a cast?","M: I broke it last week.","W: Playing basketball again?","M: No, this time I fell down the stairs at the MRT station. I was running to catch a train.","How did Ray break his arm?"],["He fell down the stairs.","He was playing basketball.","He fell off his bike."],0,"","這次不是打籃球，是趕車時在捷運站樓梯跌倒。"),
L("l23","l3",3,["M: Can I help you find something?","W: Yes. I'm looking for a cookbook for my mom. She wants to learn to make Japanese food.","M: Cookbooks are on the third floor, next to the travel books. Cooking magazines are on the second floor.","W: Thanks. I'll go upstairs.","Where is the conversation most likely taking place?"],["In a bookstore.","In a restaurant.","In a kitchen."],0,"","女子要找食譜；食譜和旅遊書在三樓，雜誌在二樓 → 書店。"),
L("l24","l3",3,["W: Let's take a photo in front of the fountain.","M: OK, but my phone is dead. I forgot to charge it last night.","W: No problem. Mine is old, but the camera still works fine. Let's use it.","Whose phone will they use?"],["The woman's.","The man's.","A stranger's."],0,"","男生手機沒電，用女生的舊手機。"),
L("l25","l3",3,["M: What time does the English class start today?","W: It usually starts at nine, but today it starts an hour later because Mr. Hill has a meeting.","M: So we have time for breakfast. It's only eight thirty now.","When does the English class start today?"],["At ten.","At nine.","At eight thirty."],0,"","平常九點，今天晚一小時 → 十點。"),
/* 聽力四・短文聽解（45～70 字；作答時只顯示圖，選項是圖的英文描述） */
L("l26","l4",4,["My grandmother is seventy-five years old, but she is healthier than many young people. She used to go jogging every morning, but now her knees hurt, so she stopped. She doesn't like riding a bike, either. Instead, every morning at six, she does tai chi in the park with her friends. After that, they have breakfast together.","What does the grandmother do every morning now?"],["An old woman jogging.","An old woman riding a bike.","Old people doing tai chi in a park."],2,"注意 used to 是以前、now 是現在。","以前慢跑、不喜歡騎車，現在每天早上打太極拳 → (C)。","Panel A: an old woman jogging. Panel B: an old woman riding a bicycle. Panel C: a group of old people doing tai chi in a park."),
L("l27","l4",4,["Hi, Kelly. This is Amy. I think I left something at your house yesterday. It's not my jacket. I found that in my bag. It's my math textbook. I need it for the test on Friday. Can you bring it to school tomorrow? And don't worry about my phone. My mom has it. Thanks!","What did Amy leave at Kelly's house?"],["A textbook.","A mobile phone.","A jacket."],0,"","外套在自己包包裡、手機在媽媽那裡，留在 Kelly 家的是數學課本 → (A)。","Panel A: a textbook. Panel B: a mobile phone. Panel C: a jacket."),
L("l28","l4",4,["Good morning, class. I'm Mr. Jones, your new P.E. teacher. In my class, you must wear sports shoes and bring a water bottle. We usually run on the track first, but it's raining today, so we can't go outside. Instead, we'll play badminton in the gym. Next week, if the weather is good, we'll play soccer.","What will the students do today?"],["Students running on a track.","Students playing badminton in a gym.","Students playing soccer on a field."],1,"","下雨不能跑步，今天在體育館打羽毛球；足球是下週 → (B)。","Panel A: students running on a running track. Panel B: students playing badminton in a gym. Panel C: students playing soccer on a field."),
L("l29","l4",4,["Our town has a new park near the train station. It has a big playground for kids and a small lake with ducks. Many people want to swim there, but there is no swimming pool. The city planted some trees, but they died last summer, so there aren't any trees now. New ones will be planted next spring.","Which picture shows the new park?"],["A park with a playground and a duck pond, but no trees.","A park with many tall trees.","A park with a swimming pool."],0,"","有遊樂場和鴨子湖，沒有游泳池，現在也沒有樹 → (A)。","Panel A: a park with a playground and a small pond with ducks, and no trees at all. Panel B: a park with many tall trees and a bench. Panel C: a park with a swimming pool."),
L("l30","l4",4,["Hello, this is Happy Taxi. Thank you for calling. Your taxi will arrive at your hotel in about ten minutes. Please note that it isn't a yellow taxi. It's a white car without a taxi sign on the roof, and the license plate number is 5678. The driver's name is Mr. Lin.","What will the taxi look like?"],["A taxi with a sign on its roof.","A plain white car.","A black bus."],1,"","白色、車頂沒有計程車燈 → (B)。","Panel A: a taxi with a taxi sign light on its roof and a checkered stripe along its side. Panel B: a plain white car with nothing on the roof. Panel C: a dark black bus."),
/* 閱讀一・詞彙 */
M("r01","r1","It's too far to walk. Let's ___ a taxi.",["take","make","ride","drive"],0,"","take a taxi＝搭計程車，是固定說法；ride 多用在騎車、騎馬，drive 是自己開車。"),
M("r02","r1","The weather report says it will be ___ tomorrow, so remember to bring your umbrella.",["rainy","sunny","windy","cloudy"],0,"注意 umbrella。","要帶傘 → rainy。cloudy 只是多雲，不一定下雨。"),
M("r03","r1","We should ___ water. Don't leave the tap running.",["save","waste","spend","keep"],0,"","save water＝節約用水。"),
M("r04","r1","My dad ___ smokes. He stopped ten years ago.",["never","always","often","sometimes"],0,"","十年前戒菸 → 現在從不抽。"),
M("r05","r1","The movie was so ___ that I fell asleep halfway through.",["boring","bored","exciting","tired"],0,"形容電影本身用 -ing。","電影本身「令人無聊」→ boring；bored 是人覺得無聊。"),
M("r06","r1","I'm looking forward to ___ you again.",["seeing","see","saw","seen"],0,"","look forward to + V-ing。"),
M("r07","r1","Mr. Wu ___ to Canada three times.",["has been","has gone","goes","was"],0,"","去過三次（人已經回來）→ has been to。"),
M("r08","r1","Ann: Can I borrow your bike?\nBen: Sure. ___",["Here's the key.","No, you can't.","It's mine.","I'm sorry."],0,"","答應借車 → 給鑰匙。"),
M("r09","r1","The children are playing ___ in the yard.",["happily","happy","happiness","happier"],0,"","修飾動詞 → 副詞 happily。"),
M("r10","r1","We had a party to ___ my grandpa's 80th birthday.",["celebrate","invite","forget","finish"],0,"","celebrate＝慶祝。"),
/* 閱讀二・段落填空（100～150 字，每篇一題句子插入） */
G("r11","r2","cloze","Our School Garden",[
  "Last spring, our class started a small garden behind the school. Each student was responsible [[1]] one kind of vegetable. I chose tomatoes because they are my favorite. Every morning before class, I checked my plants and pulled out the weeds. In April, there was no rain for three weeks, and some of the plants almost died. [[2]] Thanks to our hard work, the garden was full of vegetables by June. We picked them and gave them to the school kitchen. The cook used them to make soup [[3]] the whole school. It was the [[4]] soup I have ever had."
],[["responsible","負責的"],["weed","雜草"]],[
  B("r11a",1,["for","of","to","with"],0,"","be responsible for＝負責……。"),
  B("r11b",2,["So we carried water from the classroom to the garden every day.","So we decided to stop taking care of the garden.","Luckily, the heavy rain helped the tomatoes grow fast.","So our teacher bought vegetables at the market instead."],0,"前一句說三週沒下雨、植物快死了，後一句說靠大家努力。","沒下雨 → 每天提水去澆，後面才接「多虧大家努力，六月滿園蔬菜」。其他三句都和前後矛盾。"),
  B("r11c",3,["for","to","at","with"],0,"","make soup for the whole school＝替全校煮湯。"),
  B("r11d",4,["best","better","good","well"],0,"注意後面的 I have ever had。","the + 最高級 + I have ever had＝我喝過最好喝的。")
]),
G("r12","r2","cloze","Saving Water",[
  "Taiwan gets a lot of rain every year, but sometimes we still don't have [[1]] water. Most of the rain falls in summer, and much of it runs quickly into the sea. That's why everyone should save water. Luckily, there are many easy ways to do it. For example, turn off the tap [[2]] you brush your teeth. Take a short shower instead of a bath. [[3]] You can also use the water from washing vegetables [[4]] water the plants. If every family does these small things, we will save a lot of water."
],[["tap","水龍頭"],["shower","淋浴"],["bath","泡澡"]],[
  B("r12a",1,["enough","many","a few","none"],0,"","enough water＝足夠的水；water 不可數，不能用 many、a few。"),
  B("r12b",2,["while","until","because","unless"],0,"","刷牙的「同時」關水龍頭 → while。"),
  B("r12c",3,["A five-minute shower uses much less water than a full bathtub.","Taking a bath is a good way to save water.","It never rains in Taiwan in summer.","Plants grow better without any water."],0,"前一句是 Take a short shower instead of a bath.","說明為什麼淋浴比泡澡省水。其他三句都和文章矛盾。"),
  B("r12d",4,["to","for","and","of"],0,"","表示目的：to water the plants。")
]),
/* 閱讀三・閱讀理解 */
G("r13","r3","notice","Bright Star English Speech Contest",[
  "Who can join: Junior high school students who live or study in Taichung. Students who won first prize last year cannot join again.",
  "When: Saturday, December 6, 1:00–5:00 p.m.",
  "Where: City Hall, Room 301 (Please arrive 30 minutes early.)",
  "Topic: \"My Hero\" — Talk about a person you look up to. Each speech should be 3 to 4 minutes long. Speakers who go over 4 minutes will lose points.",
  "Prizes: 1st place $3,000 / 2nd place $2,000 / 3rd place $1,000. Every speaker gets a free English storybook.",
  "How to sign up: Fill out the form on our website by November 20. Each school can send up to three students."
],[["speech contest","演講比賽"],["look up to","尊敬、崇拜"],["prize","獎金、獎品"]],[
  Q("r13a","Which student CANNOT join the contest?",["A student who won first prize last year.","A student who lives in Changhua but studies in Taichung.","A Taichung student who won third prize last year.","A ninth grader at a school in Taichung."],0,"","去年第一名不能再參加；住彰化但在台中讀書可以。"),
  Q("r13b","What time should speakers arrive at City Hall?",["By 12:30 p.m.","At 1:00 p.m.","At 5:00 p.m.","By 11:30 a.m."],0,"","1 點開始，要提早 30 分鐘到 → 12:30。"),
  Q("r13c","What will happen if a speech is five minutes long?",["The speaker will lose points.","The speaker cannot get a storybook.","The speaker must give the speech again.","The speaker's school cannot send other students."],0,"","超過 4 分鐘會扣分。")
]),
G("r14","r3","article","A Special Birthday",[
  "Most people get presents on their birthdays, but fourteen-year-old Owen gives them away. Every year on his birthday, he and his parents buy books and take them to a children's hospital in their city.",
  "Owen started doing this six years ago. That year, he was very sick and stayed in the hospital for a whole month. He couldn't go to school or play with his friends, and he felt bored and lonely. One day, a nurse brought him a pile of storybooks. \"Those books took me to faraway places,\" Owen says. \"They made the days go faster.\"",
  "Now Owen is healthy, and he wants other sick kids to feel the same way. This year, his classmates heard about his idea. Instead of buying him presents, they each brought a book to his party. Owen took more than sixty books to the hospital."
],[["present","禮物"],["lonely","寂寞的"],["pile","一疊"]],[
  Q("r14a","What does Owen do on his birthday?",["He gives books to sick children.","He visits the nurse who helped him.","He has a party at the hospital.","He buys books for himself."],0,"","買書送到兒童醫院。"),
  Q("r14b","How old was Owen when he stayed in the hospital?",["Eight.","Six.","Fourteen.","Ten."],0,"他現在 14 歲，六年前開始。","14 − 6 ＝ 8 歲。"),
  Q("r14c","What did Owen's classmates do this year?",["They brought books instead of presents.","They visited the hospital with Owen.","They bought him many presents.","They wrote storybooks for sick kids."],0,"","Instead of buying him presents, they each brought a book。")
]),
G("r15","r3","article","Two Messages",[
  "【Message 1 — Coach Lee to all club members】 This week, badminton practice will be on Wednesday from 4:00 to 6:00 p.m., not on Thursday, because the gym will be used for a parents' meeting on Thursday. Please remember: the tournament is on Saturday, so everyone on the team must come to this practice. If you can't come, please tell me as soon as possible.",
  "【Message 2 — Wendy to Coach Lee】 Hi Coach Lee, I'm sorry, but I have a dentist appointment at 4:30 on Wednesday. My tooth has hurt for a week, and I couldn't change the time. Could I practice with the high school team on Friday instead? I really want to play on Saturday. — Wendy"
],[["appointment","預約"],["tournament","錦標賽、比賽"],["as soon as possible","盡快"]],[
  Q("r15a","Why did the practice day change?",["The gym is needed for a parents' meeting.","The coach is busy on Thursday.","The tournament was moved.","Wendy can't come on Thursday."],0,"","星期四體育館要開家長會。"),
  Q("r15b","What does Wendy want to do?",["Practice on Friday instead.","Miss the tournament.","Change her dentist appointment.","Practice on Thursday."],0,"","Could I practice with the high school team on Friday instead?"),
  Q("r15c","What do we know about Saturday?",["There is a badminton tournament.","There is a parents' meeting.","Wendy will see the dentist.","The gym will be closed."],0,"","the tournament is on Saturday。")
]),
G("r16","r3","dialogue","At the Restaurant",[
  "Waiter: Good evening. Are you ready to order?",
  "Mia: Yes. I'd like the beef noodle soup, please. Is it very spicy?",
  "Waiter: It's a little spicy, but I can ask the cook to make it without chili.",
  "Mia: Yes, please. I can't eat spicy food. And a glass of iced lemon tea.",
  "Waiter: I'm sorry, we've run out of lemon tea today. We have green tea and black tea.",
  "Mia: Then green tea, please. No sugar.",
  "Waiter: Sure. Would you like any dessert? Our mango pudding is very popular.",
  "Mia: Maybe later. Oh, and could I have a small bowl for my son? He'll share my noodles.",
  "Waiter: No problem."
],[["spicy","辣的"],["run out of","用完"],["chili","辣椒"]],[
  Q("r16a","What will Mia drink?",["Green tea.","Lemon tea.","Black tea.","Milk tea."],0,"","檸檬茶賣完了，所以改點綠茶。"),
  Q("r16b","Why does Mia ask about the soup?",["She can't eat spicy food.","She wants it very spicy.","She wants a bigger bowl.","She doesn't like beef."],0,"","I can't eat spicy food。"),
  Q("r16c","Which is TRUE?",["Mia's son will eat some of her noodles.","Mia orders mango pudding now.","The restaurant has no green tea.","Mia wants sugar in her drink."],0,"","小碗是給兒子分著吃的；甜點 maybe later、綠茶不加糖。")
]),
/* 寫作一・句子改寫 */
RW("w01","w1","They have finished the project.","改成疑問句","Have they",["Have they finished the project{ yet|}?"],"","Have 移到句首。"),
RW("w02","w1","Linda can ride a horse.","改成否定句","Linda",["Linda {can't|cannot|can not} ride a horse."],"","can + not。"),
RW("w03","w1","I am watching a movie now.","把 now 改成 at eight last night","I",["I was watching a movie at eight last night."],"","過去某時間點正在做 → 過去進行式。"),
RW("w04","w1","Jack's mother made the cake.","改成被動語態","The cake",["The cake was made by Jack's mother."],"","be + p.p. + by ...。"),
RW("w05","w1","Kevin goes to the gym three times a week.","針對 three times a week 改成疑問句","How often",["How often does Kevin go to the gym?"],"","問頻率 → How often。"),
/* 寫作一・句子合併 */
RW("w06","w2",["My dog is sick.","I'm taking it to the vet."],"用 so 合併","My dog is sick",["My dog is sick{,|} so I'm taking it to the vet.","My dog is sick{,|} so I am taking it to the vet."],"","原因 + so + 結果。"),
RW("w07","w2",["This is the house.","My grandparents live in the house."],"用 where 合併","This is the house",["This is the house where my grandparents live."],"","where 代替 in the house。"),
RW("w08","w2",["Do you know?","Who is that man?"],"合併成一句（間接問句）","Do you know",["Do you know who that man is?"],"","疑問詞 + 主詞 + 動詞。"),
RW("w09","w2",["Eric didn't study.","Eric didn't pass the test."],"用 because 合併","Eric didn't pass the test",["Eric {didn't|did not} pass the test because he {didn't|did not} study.","Eric {didn't|did not} pass the test because Eric {didn't|did not} study."],"","結果 + because + 原因。"),
RW("w10","w2",["You eat dinner.","Wash your hands first."],"用 Before 合併","Before",["Before you eat dinner, wash your hands{ first|}.","Before eating dinner, wash your hands{ first|}."],"","Before + 子句, 祈使句。"),
/* 寫作一・重組 */
R("w11","w3","",["I","am","not","sure","if he will come."],"","be not sure if + 子句＝不確定是否……。","I am not sure if he will come."),
R("w12","w3","",["Thank you","for","inviting","me","to your party."],"","Thank you for + V-ing。","Thank you for inviting me to your party."),
R("w13","w3","",["She","has","never","eaten","stinky tofu."],"","has never + p.p.。","She has never eaten stinky tofu."),
R("w14","w3","",["Where","did","you","buy","those shoes?"],"","Where + did + 主詞 + 原形動詞？","Where did you buy those shoes?"),
R("w15","w3","",["It","is","important","to eat","breakfast every day."],"","It is + 形容詞 + to V。","It is important to eat breakfast every day."),
/* 寫作二・段落寫作 */
ES("w16","w4","請根據下面三格提示，寫一篇約 50 字的短文，描述 Ben 和 Amy 發生了什麼事。",
  ["Ben and Amy have a picnic in the park on a sunny day.","Suddenly it starts to rain heavily.","They run to a small shelter, laughing, and eat their sandwiches there."],
  ["picnic","suddenly","rain","shelter"],
  "Last Sunday, Ben and Amy had a picnic in the park. The weather was sunny, and they brought sandwiches and juice. Suddenly, dark clouds came and it started to rain heavily. They picked up their food and ran to a small shelter. They were wet, but they laughed and ate their sandwiches there. It was a fun day.",
  "照 1→2→3 的順序寫，用過去式。","重點：過去式（had, started, ran, ate）、用 Suddenly / but 表現轉折。")
]);

/* ================= 複試口說（三份模擬卷，各 18 題：複誦 5＋朗讀 5 句與短文＋回答問題 7） ================= */
bank("gept-m1").items.push(
GS1("sr01","s1","Excuse me, is this the way to the zoo?"),
GS1("sr02","s1","My cousin works at a bank in Taipei."),
GS1("sr03","s1","Please don't park your scooter here."),
GS1("sr04","s1","We usually have dinner at around seven."),
GS1("sr05","s1","How was your trip to Kenting?"),
GS2("sa01","s2",["Where can I buy a bus ticket?","Is your brother good at playing the guitar?","The store is open from 10 a.m. to 9 p.m.","Please hand in your report by Friday.","What a wonderful idea!"],
  "Jack has a part-time job at a fruit shop. He works there every Saturday and Sunday. He helps the owner carry boxes and sell fruit to customers. The job is hard, and his arms are often sore at night. But Jack is happy because he is saving money to buy a new bike.",
  "a.m.、p.m. 逐字母唸；guitar 重音在第二音節（gui-TAR）；customers 重音在第一音節。"),
GS3("sq01","s3","Where do you live? Do you like your neighborhood?","I live in Banqiao, New Taipei City. Yes, I like it because there are many shops and a big park near my home."),
GS3("sq02","s3","Who cooks dinner in your family?","My mother usually cooks dinner. On weekends, my father sometimes cooks noodles for us."),
GS3("sq03","s3","What do you usually do on Sunday mornings?","I usually sleep late on Sunday mornings. After breakfast, I play basketball with my friends."),
GS3("sq04","s3","What is your favorite holiday? Why?","My favorite holiday is the Moon Festival because my family has a barbecue and we eat moon cakes together."),
GS3("sq05","s3","How often do you exercise?","I exercise three times a week. I usually go jogging in the park after school."),
GS3("sq06","s3","What did you do yesterday evening?","Yesterday evening I did my homework and watched TV with my family. I went to bed at ten thirty."),
GS3("sq07","s3","Your classmate wants to borrow your notebook, but you need it tonight. What would you say?","Sorry, I need my notebook tonight because I have to study for the test. I can lend it to you tomorrow morning.")
);
bank("gept-m2").items.push(
GS1("sr01","s1","Could you speak a little more slowly, please?"),
GS1("sr02","s1","There's a big supermarket across from my school."),
GS1("sr03","s1","My sister is afraid of big dogs."),
GS1("sr04","s1","Let's take a taxi. We're going to be late."),
GS1("sr05","s1","What did you buy for your mother?"),
GS2("sa01","s2",["Why didn't you answer my phone call?","Can you show me how to use this machine?","There are 365 days in a year.","Put the milk in the fridge, please.","How cute your little cat is!"],
  "Sandy loves taking pictures. She got her first camera when she was ten years old. Now she takes pictures of flowers, birds, and people in the street. Last month, one of her pictures won first prize in a city contest. Sandy hopes to become a famous photographer one day.",
  "365 唸 three hundred (and) sixty-five；machine 重音在第二音節（ma-CHINE）；photographer 重音在第二音節（pho-TOG-ra-pher）。"),
GS3("sq01","s3","How do you usually get to school?","I usually walk to school with my neighbor. It takes about fifteen minutes."),
GS3("sq02","s3","What do you like to do with your friends?","I like to play video games and go to the movies with my friends. We also like to eat at the night market."),
GS3("sq03","s3","What is your favorite place in your city? Why?","My favorite place is the riverside park. I can ride my bike there and watch the sunset."),
GS3("sq04","s3","What kind of TV programs do you like to watch?","I like to watch cooking shows because I can learn how to make delicious food."),
GS3("sq05","s3","When was the last time you went to a restaurant? What did you eat?","I went to a Japanese restaurant last Friday with my family. I ate sushi and some hot soup."),
GS3("sq06","s3","What do you want to do during your next vacation?","During my next vacation, I want to go camping in the mountains with my family."),
GS3("sq07","s3","You are at a restaurant, and your soup is cold. What would you say to the waiter?","Excuse me. My soup is cold. Could you please heat it up for me? Thank you.")
);
bank("gept-m3").items.push(
GS1("sr01","s1","Do you know when the library opens?"),
GS1("sr02","s1","I've lost my wallet. I can't find it anywhere."),
GS1("sr03","s1","It's too hot to play outside today."),
GS1("sr04","s1","My grandfather walks in the park every morning."),
GS1("sr05","s1","Can you tell me the way to City Hall?"),
GS2("sa01","s2",["How much does this backpack cost?","Have you seen my blue jacket?","The meeting will start at 2:30 this afternoon.","Please turn down the music.","What a long line!"],
  "Every year, many people visit Sun Moon Lake in central Taiwan. Some visitors ride bikes around the lake, and others take a boat across the water. Near the lake, there are many small shops that sell tea and local food. In the evening, people like to watch the sunset over the mountains.",
  "2:30 唸 two thirty；Sun Moon Lake 三個字都要清楚；visitors 重音在第一音節。"),
GS3("sq01","s3","What is your best friend like?","My best friend is very funny and friendly. She always makes me laugh when I'm sad."),
GS3("sq02","s3","What do you usually do when you have free time?","When I have free time, I usually read comic books or listen to music in my room."),
GS3("sq03","s3","Do you like rainy days? Why or why not?","No, I don't. On rainy days I can't play outside, and my shoes always get wet."),
GS3("sq04","s3","What is something you are good at?","I'm good at drawing. I often draw pictures of animals, and my teacher says they look real."),
GS3("sq05","s3","What do you usually do on your birthday?","On my birthday, my family eats a big cake with me, and my parents usually give me a gift."),
GS3("sq06","s3","Where would you like to travel in the future? Why?","I would like to travel to Korea because I love Korean food and Korean dramas."),
GS3("sq07","s3","Your friend is sad because he did badly on a test. What would you say to him?","Don't be sad. It's just one test. Let's study together next time, and I'm sure you'll do better.")
);

/* ================================ 模擬卷 4（2026-12-13，A2 難度、只有初試） ================================
   網站檢查報告指出卷 1～3 偏 A1（聽力一兩句就給答案、閱讀文章 40～110 字），卷 1～3 不改（舊成績要能對照），另出這份：
   聽力對話 4～5 句、有干擾資訊；短文聽解 50～70 字、三格圖選項用英文描述；閱讀文章 110～190 字；
   段落填空每篇有一題「句子插入」（選整句），閱讀理解有兩組多篇文本（海報＋電子郵件、公告＋訊息）。全部原創。 */
geptMock(4, [
/* 聽力一・看圖辨義（答案順序固定，自己分散） */
L("l01","l1",1,["What is the man doing?"],["He is riding a bike with a girl.","He is fixing a bike for a girl.","He is selling a bike to a girl."],1,"","男子蹲在腳踏車旁拿工具修鏈條，女孩拿著安全帽在旁邊等。","A man kneeling beside a bicycle, repairing its chain with a small tool. A girl stands next to him holding a bike helmet and watching."),
L("l02","l1",1,["Where is the cat?"],["It's sleeping under the table.","It's sitting on the sofa next to the lamp.","It's lying on the bed by the window."],2,"","貓躺在窗邊的床上；桌子底下和沙發上都沒有貓。","A bedroom with a bed next to a window. A cat is lying on the bed. In the same room there is a small table and a sofa with a floor lamp beside it, and nothing is under the table or on the sofa."),
L("l03","l1",1,["What is the weather like?"],["It's snowing, and some children are making a snowman.","It's windy, and a boy is flying a kite.","It's raining, and people are holding umbrellas."],0,"","下雪，孩子們在堆雪人。","A snowy park. Snow is falling. Three children in coats, hats and scarves are building a snowman together."),
L("l04","l1",1,["What are the students doing?"],["They are taking a test quietly.","They are watching a video about animals.","They are cleaning the classroom together."],2,"","學生在掃地、擦窗戶、搬椅子 → 一起打掃教室。","A classroom after school. One student is sweeping the floor, one is wiping a window with a cloth, and two students are carrying chairs to put on the desks."),
L("l05","l1",1,["What is the girl doing?"],["She is brushing her teeth.","She is washing her face.","She is combing her hair."],1,"","女孩在洗手台前用水洗臉；牙刷放在杯子裡。","A girl in pajamas bending over a bathroom sink, washing her face with water. A toothbrush stands in a cup and a comb lies on the shelf next to the sink."),
/* 聽力二・問答 */
L("l06","l2",2,["W: Do you know when the next bus to the train station leaves?"],["It should be here in ten minutes.","I took the train yesterday.","The station is very crowded."],0,"","問下一班公車什麼時候開 → 回答多久會到。"),
L("l07","l2",2,["M: I'm sorry I'm late. The traffic was terrible."],["That's OK. The meeting hasn't started yet.","I'm sorry. I don't drive.","Yes, it was a wonderful trip."],0,"","對方為遲到道歉 → 告訴他沒關係。"),
L("l08","l2",2,["W: Would you mind turning down the music? I'm trying to study."],["Oh, sorry. I didn't know you were studying.","Yes, I'd love to study with you.","Sure, I'll turn it up for you."],0,"","請對方把音樂關小聲 → 道歉。turn it up 是開大聲。"),
L("l09","l2",2,["M: How long have you lived in Kaohsiung?"],["Since I was five years old.","It's about two hours by high-speed rail.","I'll move there next year."],0,"","How long have you lived 問住了多久 → since 加時間點。"),
L("l10","l2",2,["W: What do you think of the new science teacher?"],["She explains things very clearly.","I think about science every day.","He'll be here next Monday."],0,"","問對新老師的看法。"),
L("l11","l2",2,["M: Can I borrow your dictionary for a minute?"],["Sorry, Jenny is using it right now.","Yes, it's a very thick book.","I bought it a minute ago."],0,"","借東西 → 間接拒絕：別人正在用。"),
L("l12","l2",2,["W: Which do you prefer, the mountains or the beach?"],["The beach. I love swimming in the sea.","Yes, I prefer them very much.","We went there by car."],0,"","二選一的問題要選一個，不能回答 Yes。"),
L("l13","l2",2,["M: This soup tastes a little strange."],["Maybe the milk in it has gone bad.","Thank you. I made it myself.","I'd like some soup, too."],0,"","湯味道怪 → 推測原因。"),
L("l14","l2",2,["W: Have you ever been to Japan?"],["Not yet, but I'm going there this winter.","I'll stay there for a week.","Japanese food is very popular."],0,"","Have you ever been 問有沒有去過。"),
L("l15","l2",2,["M: I'm going to the convenience store. Do you need anything?"],["Could you get me a bottle of water?","Yes, I need to go to school.","It's next to the bank."],0,"","對方要去便利商店，問要不要帶東西 → 請他幫買。"),
/* 聽力三・簡短對話 */
L("l16","l3",3,["W: Hi, Mark. Are you coming to the basketball game after school?","M: I wanted to, but my mom just called. My grandma is coming to visit, so I have to go home early.","W: That's too bad. The game might be really exciting.","M: I know. Could you send me the score tonight?","Why can't Mark go to the basketball game?"],["His grandmother is visiting.","He has to study for a test.","He doesn't like basketball."],0,"","My grandma is coming to visit, so I have to go home early."),
L("l17","l3",3,["M: Good morning. I'd like two tickets for the ten o'clock movie, please.","W: I'm sorry, the ten o'clock show is sold out. There are still seats for the eleven thirty show.","M: Hmm. My son has a piano lesson at two. How long is the movie?","W: It's about an hour and a half.","M: OK, that's fine. Two tickets for eleven thirty, then.","What time will the man watch the movie?"],["At eleven thirty.","At ten o'clock.","At two o'clock."],0,"","十點場賣完了，改買十一點半；兩點是兒子的鋼琴課。"),
L("l18","l3",3,["W: Excuse me. I bought this sweater here yesterday, but it's too small.","M: Would you like a larger size or your money back?","W: I really like the color, so I'd like to change it for a larger one.","M: No problem. Let me get one for you.","What does the woman want to do?"],["Get the same sweater in a bigger size.","Get her money back.","Buy a sweater in a different color."],0,"","喜歡這個顏色，要換大一號。"),
L("l19","l3",3,["M: Lisa, are you free on Saturday? Let's go to the night market.","W: I'm busy on Saturday. I have to help my parents at their restaurant. How about Sunday?","M: I'm playing baseball on Sunday morning, but I'm free in the evening.","W: Great. Let's meet at the MRT station at six.","When will they go to the night market?"],["On Sunday evening.","On Saturday evening.","On Sunday morning."],0,"","星期六她要幫忙、星期天早上他要打棒球 → 星期天晚上。"),
L("l20","l3",3,["W: Dad, can you drive me to school today? It's raining hard.","M: Sorry, honey. My car is at the repair shop.","W: Then I'll take the bus. But the bus stop is far, and I can't find my umbrella.","M: Take mine. It's next to the door. I have to take a taxi to the airport now.","How will the girl go to school?"],["By bus.","By car.","By taxi."],0,"","爸爸的車在修，她說 I'll take the bus；搭計程車的是爸爸。"),
L("l21","l3",3,["M: Mrs. Chen, I'm sorry, but I didn't finish my report.","W: It was due today, Kevin. What happened?","M: My computer broke last night, and I lost everything I wrote.","W: I see. You can give it to me on Friday, but please save your work more carefully next time.","What does the teacher tell Kevin to do?"],["Hand in the report on Friday.","Buy a new computer.","Write the report again today."],0,"","You can give it to me on Friday（星期五再交）。"),
L("l22","l3",3,["W: These apples look fresh. How much are they?","M: They're thirty dollars each, or one hundred dollars for four.","W: I'll take four, then. And do you have any bananas?","M: Sorry, we sold the last ones an hour ago.","How much will the woman pay?"],["One hundred dollars.","One hundred and twenty dollars.","Thirty dollars."],0,"","四顆一百元，香蕉賣完了沒買到。"),
L("l23","l3",3,["M: Did you hear that Amy is moving to Canada?","W: Really? When?","M: Next month. Her father got a new job in Vancouver.","W: We should have a goodbye party for her. Let's ask the others in our class.","What will the speakers probably do next?"],["Talk to their classmates about a party.","Help Amy's father find a job.","Buy plane tickets to Canada."],0,"","Let's ask the others in our class → 去問同學辦歡送會。"),
L("l24","l3",3,["W: Welcome to Green Hotel. How can I help you?","M: Hi. I have a room for two nights under the name David Wu.","W: Yes, Mr. Wu. Your room is on the eighth floor. Breakfast is served on the second floor from seven to ten.","M: Thank you. Is there a place to swim?","W: Yes, the pool is on the top floor.","Where can the man eat breakfast?"],["On the second floor.","On the eighth floor.","On the top floor."],0,"","房間在八樓、游泳池在頂樓，早餐在二樓。"),
L("l25","l3",3,["M: Excuse me. Is this the right bus to the City Museum?","W: No, this bus goes to the train station. You need bus number twelve.","M: Where can I take it?","W: Cross the street. The bus stop is in front of the bank.","What should the man do?"],["Take a different bus from the stop across the street.","Stay on this bus to the museum.","Walk to the train station."],0,"","要搭 12 號公車，過馬路在銀行前面搭。"),
/* 聽力四・短文聽解（三格圖選項；答案順序固定，自己分散；選項是圖的英文描述，作答時只顯示圖 A/B/C） */
L("l26","l4",4,["Attention, please. Because of the heavy rain, today's sports day will not be held on the playground. All students should go to the gym at nine o'clock. The running races are canceled, but the other games will still take place. Please bring your water bottles, and don't forget to wear your sports shoes.","Where will the students go at nine o'clock?"],["A playground with a running track.","A classroom with desks and a blackboard.","An indoor gym with students in sports clothes."],2,"注意 Because of the heavy rain 後面說活動改到哪裡。","運動會不在操場辦，九點到體育館 → (C)。","Panel A: an empty outdoor school playground with a running track. Panel B: a classroom with desks and a blackboard. Panel C: a large indoor gym with students in sports clothes standing in lines."),
L("l27","l4",4,["Hi, I'm Jenny. Last weekend, I went shopping with my mother. I wanted to buy a pink dress, but it was too expensive. My mother found a nice white skirt for me, but I didn't like the color. In the end, I bought a blue T-shirt with a cat on it. I'm going to wear it to school on Friday.","What did Jenny buy?"],["A T-shirt with a cat on it.","A long dress.","A skirt."],0,"In the end 後面才是答案。","洋裝太貴、裙子顏色不喜歡，最後買了印著貓的 T 恤 → (A)。","Panel A: a T-shirt with a cute cat printed on the front. Panel B: a long dress on a hanger. Panel C: a skirt on a hanger."),
L("l28","l4",4,["Good evening. Here is the weather for tomorrow. In the morning, it will be cloudy and cool in the north. In the afternoon, there will be thunderstorms, so please stay inside if you can. On Sunday, the sun will come out again, and it will be a great day for a picnic.","What will the weather be like tomorrow afternoon?"],["Clouds over the city.","A storm with lightning and heavy rain.","A sunny day with people having a picnic."],1,"分清楚 morning、afternoon、Sunday 各是什麼天氣。","明天下午有雷雨 → (B)；早上多雲、星期天才出太陽。","Panel A: a city under a cloudy gray sky. Panel B: a thunderstorm with lightning and heavy rain over houses. Panel C: a sunny park with a family having a picnic on a blanket."),
L("l29","l4",4,["Welcome to Happy Farm. Please listen carefully before we start our tour. You can feed the goats, but please use only the food we give you. Don't give them bread or candy. You can take photos of the cows, but don't touch them. They may get scared. And please wash your hands after you visit the animals.","What are visitors NOT allowed to do?"],["Feeding a goat with food from a cup.","Taking a photo of cows.","Touching a cow."],2,"注意每一個 can 和 don't。","可以餵羊（用農場的飼料）、可以拍牛，但不能摸牛 → (C)。","Panel A: a girl feeding a goat with food from a small paper cup. Panel B: a boy taking a photo of cows with a camera from behind a fence. Panel C: a man touching a cow's head with his hand."),
L("l30","l4",4,["My brother Tom is crazy about sports. He plays basketball every Monday and Wednesday after school. On Tuesdays and Thursdays, he plays badminton at the sports center. On weekends, he usually plays tennis with our dad in the park. Today is Thursday, and he just left home with his racket.","What is Tom doing today?"],["A boy playing badminton in a sports center.","A boy playing basketball on a court.","A boy playing tennis with a man in a park."],0,"先找出今天星期幾，再對照那一天的運動。","今天星期四，星期二、四打羽球 → (A)。網球也用球拍，但那是週末。","Panel A: a boy playing badminton indoors in a sports center. Panel B: a boy shooting a basketball on an outdoor court. Panel C: a boy and a man playing tennis in a park."),
/* 閱讀一・詞彙 */
M("r01","r1","The museum is ___ on Mondays, so we'll have to visit it another day.",["closed","modern","famous","free"],0,"注意後半句 we'll have to visit it another day。","星期一沒開，只好改天去 → closed（沒開放）。modern 現代的、famous 有名、free 免費，都不是要改天再去的理由。"),
M("r02","r1","Jack was so ___ after the long hike that he fell asleep on the bus.",["tired","bored","nervous","careful"],0,"so ... that 前後是因果。","走了很久的山路，在公車上睡著 → tired（累）。"),
M("r03","r1","If it ___ tomorrow, we will have the barbecue indoors.",["rains","rained","will rain","raining"],0,"If 子句講未來。","表示條件的 if 子句用現在簡單式代替未來式 → rains；raining 前面少了 be 動詞，不能單獨當動詞。"),
M("r04","r1","Mia has played the violin ___ she was six years old.",["since","for","when","until"],0,"主要子句是現在完成式。","has played ... since + 過去的時間點（從六歲到現在）。for 後面接一段時間。"),
M("r05","r1","Please remember ___ the lights when you leave the classroom.",["to turn off","turning off","turn off","turned off"],0,"remember + to V 和 remember + V-ing 意思不同。","remember to V＝記得（還沒做的事）去做；remember V-ing＝記得做過。這裡是提醒離開時要關燈 → to turn off。"),
M("r06","r1","The old bridge ___ by a strong typhoon last year, so people can't use it now.",["was damaged","damaged","has damaged","is damaging"],0,"橋是「被」颱風破壞。","by a strong typhoon、last year → 過去式被動 was damaged。"),
M("r07","r1","My sister is good at ___. She can speak English, Japanese, and Korean.",["languages","sports","numbers","machines"],0,"看第二句她會什麼。","會說三種語言 → 擅長語言 languages。"),
M("r08","r1","This is the restaurant ___ my parents had their first date.",["where","which","who","what"],0,"空格後面的句子是完整的（主詞＋動詞＋受詞）。","後面子句完整、先行詞是地點 → 關係副詞 where。which 後面要缺主詞或受詞。"),
M("r09","r1","I don't have ___ money left, so I can't buy that comic book.",["any","some","many","few"],0,"否定句，而且 money 不可數。","否定句用 any；many、few 接可數名詞。"),
M("r10","r1","Kevin: I'm thinking of joining the school band.\nAmy: ___ You play the drums really well.",["Go for it!","Never mind.","Same to you.","Take care."],0,"Amy 後面稱讚 Kevin 鼓打得好。","鼓勵對方去做 → Go for it!（去做吧！）Never mind 是「沒關係」、Same to you 是「你也一樣」、Take care 是「保重」。"),
/* 閱讀二・段落填空（每篇有一題句子插入） */
G("r11","r2","cloze","A Note from the Library",[
  "Dear students,",
  "Our school library will be closed from May 3 to May 10 [[1]] we are getting new bookshelves and computers. During this time, you can still [[2]] books by email. Just write the name of the book and your class number, and we will bring the book to your classroom. [[3]] Books that are due during these days can be returned on May 11 without any late fee. We are sorry for the trouble, and we hope you will enjoy the new library when it opens [[4]].",
  "Ms. Huang, School Librarian"
],[["late fee","逾期罰款"]],[
  B("r11a",1,["because","so","but","although"],0,"前面說關閉，後面說原因。","關閉的原因是要換新書架和電腦 → because。"),
  B("r11b",2,["borrow","lend","sell","copy"],0,"學生向圖書館拿書回去看。","向別人借進來是 borrow；lend 是借出去給別人。"),
  B("r11c",3,["Please don't worry about returning your books late.","Please return all your books before May 3.","You cannot borrow any books during this time.","You can also borrow books from the city library."],0,"空格後面那句講的是「這幾天到期的書可以晚一點還」。","下一句說這幾天到期的書可以 5 月 11 日再還、不罰錢 → 先說「別擔心晚還書」最連貫。(B) 要大家 5 月 3 日前還書，和下一句矛盾；(C) 說這段時間不能借書，和前面「還是可以用 email 借書」矛盾；(D) 講去市立圖書館借書，和下一句的還書接不起來。"),
  B("r11d",4,["again","before","ago","already"],0,"圖書館是重新開放。","when it opens again＝再次開放的時候。")
]),
G("r12","r2","cloze","My First Job",[
  "Last summer, I worked at my uncle's breakfast shop for two months. I had to get up at five every morning, which was really hard for me [[1]] first. My job was to take orders and serve food to the customers. On my first day, I made a lot of mistakes. I gave a customer milk tea when he [[2]] for black coffee. [[3]] He just smiled and said, \"Everyone makes mistakes.\" After a few weeks, I [[4]] remember what our regular customers liked to order. This job taught me that hard work and a friendly smile are both important."
],[["regular customer","常客"]],[
  B("r12a",1,["at","in","on","for"],0,"「一開始」的片語。","at first＝起初、一開始。"),
  B("r12b",2,["asked","asks","will ask","asking"],0,"整段都在講去年夏天的事。","過去的事 → asked for（點了、要了）。"),
  B("r12c",3,["Luckily, he wasn't angry at all.","He ordered a sandwich, too.","My uncle opened the shop ten years ago.","Black coffee is very popular in Taiwan."],0,"空格後面說客人只是笑一笑。","送錯飲料後客人笑著說人都會犯錯 → 前面接「幸好他一點也沒生氣」。"),
  B("r12d",4,["began to","forgot to","refused to","pretended to"],0,"幾週後越來越熟練。","幾個星期後開始記得常客愛點什麼 → began to。")
]),
/* 閱讀三・閱讀理解（r13、r15 是多篇文本） */
G("r13","r3","notice","Summer Classes",[
  "【Text 1: Poster】 Riverside Community Center — Summer Classes (July 7 – August 15)",
  "• Cooking for Kids (ages 10–14): Tuesdays & Thursdays, 2:00–4:00 p.m., $2,400",
  "• Beginner Guitar (ages 12 and up): Mondays & Wednesdays, 6:30–8:00 p.m., $3,000",
  "• Art and Drawing (ages 8–15): Saturdays, 10:00 a.m.–12:00 p.m., $1,600",
  "Sign up before June 30 and get $200 off any class. Students who take two classes get another $300 off.",
  "【Text 2: Email】 To: Grace / From: Kelly / Subject: Summer classes",
  "Hi Grace, I saw the poster for the summer classes at the community center. I really want to learn to play the guitar, but my mom says the evening class is too late for me to go alone. Could you take it with me? We could ride our bikes there together. I'm also thinking about the cooking class, but I already have English lessons on Tuesday afternoons. Let me know what you think! — Kelly"
],[["community center","社區活動中心"]],[
  Q("r13a","Why does Kelly want Grace to take the guitar class with her?",["Her mother doesn't want her to go alone in the evening.","She can't pay for the class by herself.","Grace is very good at playing the guitar.","The class is only for groups of two people."],0,"看 Kelly 信裡的 but my mom says ...。","媽媽說晚上的課太晚、不能一個人去 → 找 Grace 一起。"),
  Q("r13b","Why can't Kelly take the cooking class?",["She has English lessons at the same time.","She is too old for the class.","The cooking class is too expensive.","The class is only on weekends."],0,"對照海報上烹飪課的時間和 Kelly 的行程。","烹飪課在星期二、四下午，Kelly 星期二下午有英文課。"),
  Object.assign(Q("r13c","If Kelly signs up for only the guitar class on June 20, how much will she pay?",["$2,500.","$2,600.","$2,800.","$3,000."],2,"注意報名日期和優惠條件。","吉他課 $3,000，6 月 30 日前報名折 $200 → $2,800；只上一門課，沒有再折 $300。"), { fixedOrder: true })   // 金額照大小排
]),
G("r14","r3","article","The Boy Who Planted Trees",[
  "When Lin Jun-hao was in the fifth grade, he saw a TV program about how hot cities are getting. \"Trees can make a street cooler,\" the reporter said. Jun-hao looked at the busy road outside his apartment. There was not a single tree on it.",
  "The next week, he asked his neighbors to help him plant trees along the road. Many of them laughed. \"Trees grow too slowly,\" one man said. \"It's a waste of time.\" But Jun-hao did not give up. He wrote a letter to the city government and asked for help. To his surprise, the city sent workers and twenty young trees a month later.",
  "Every weekend after that, Jun-hao watered the trees with his little sister. Some of the neighbors who had laughed at him started to help, too. Today, five years later, the trees are taller than the street lights, and people like to walk under them on summer afternoons. \"I learned that one person can start a big change,\" says Jun-hao."
],[["government","政府"]],[
  Q("r14a","Why did Jun-hao want to plant trees?",["He learned that trees can make a street cooler.","His teacher asked him to do a school project.","His neighbors wanted a more beautiful road.","The city government gave him some money."],0,"看第一段他看了什麼節目。","電視節目說樹可以讓街道變涼。"),
  Q("r14b","What does \"give up\" mean in the second paragraph?",["stop trying","get angry","feel tired","go away"],0,"看 But 後面他接著做了什麼。","鄰居笑他，但他沒有 give up，還寫信給市政府 → 沒有放棄（stop trying）。"),
  Q("r14c","Which is true about the neighbors?",["Some of them later helped take care of the trees.","All of them liked Jun-hao's idea at first.","They wrote a letter to the city government.","They planted twenty trees by themselves."],0,"看第三段 Some of the neighbors ...。","有些笑過他的鄰居後來也來幫忙澆水。一開始很多人笑他；寫信的是 Jun-hao；樹是市政府派人種的。")
]),
G("r15","r3","notice","Lost and Found",[
  "【Text 1: Sign】 Lost and Found — Central Train Station",
  "Open 8:00 a.m. – 9:00 p.m. every day. Lost items are kept for 30 days.",
  "To get your item back, you must show a photo ID (ID card, health card, or student card) and tell us what the item looks like.",
  "【Text 2: Messages】",
  "Leo (7:45 p.m.): Mom, I think I left my backpack on the train! My wallet and my math notebook are in it.",
  "Mom (7:48 p.m.): Don't worry. Go to the Lost and Found at the station and ask. Do you have your student card with you?",
  "Leo (7:50 p.m.): It's in my wallet... in the backpack.",
  "Mom (7:52 p.m.): Then wait for me there. I'll bring your health card and meet you at 8:30. Remember, your backpack is blue with a small bear on it."
],[["photo ID","附照片的證件"]],[
  Q("r15a","Where did Leo leave his backpack?",["On the train.","At school.","At home.","At the Lost and Found."],0,"看 Leo 的第一則訊息。","I left my backpack on the train。"),
  Q("r15b","Why can't Leo get his backpack back by himself right now?",["His student card is inside the backpack.","The Lost and Found is already closed.","He doesn't know what his backpack looks like.","He has to wait for thirty days."],0,"對照告示上要帶什麼，和 Leo 的第二則訊息。","領回要出示附照片的證件，但他的學生證在背包裡的皮夾。服務處開到九點，還沒關。"),
  Q("r15c","What will most likely happen at 8:30?",["Leo's mother will meet him at the station.","The Lost and Found will close.","Leo will take the train home.","Leo will buy a new backpack."],0,"看媽媽最後一則訊息。","媽媽帶健保卡 8:30 到車站和他會合；服務處 9 點才關。")
]),
G("r16","r3","article","No Phone Day",[
  "Last Friday, Sunshine Junior High held its first \"No Phone Day.\" From 7:30 a.m. to 4:30 p.m., all students put their phones in a box in the teachers' office.",
  "At first, many students were unhappy. \"I felt like something was missing,\" said Tina, an eighth grader. \"I kept reaching into my pocket.\" But by lunchtime, things started to change. Students talked to each other more, and some of them played chess or basketball during the break instead of looking at their screens.",
  "Not everyone liked the idea, though. Some parents worried because they could not reach their children during the day. The school says it will give parents the office phone number next time.",
  "In a survey after the event, 65% of the students said they enjoyed the day. The school plans to hold No Phone Day once a month."
],[["survey","問卷調查"],["chess","西洋棋"]],[
  Q("r16a","What is the article mainly about?",["A school day when students did not use their phones.","A new phone that students can use at school.","A chess and basketball contest at a school.","A survey about how students use phones at home."],0,"看第一段和整篇在談什麼活動。","整篇都在說學校的「無手機日」。"),
  Q("r16b","Why were some parents worried?",["They could not contact their children.","Their children played too much basketball.","The school did not give the phones back.","Their children didn't want to go to school."],0,"看第三段。","they could not reach their children（聯絡不到孩子）。"),
  Q("r16c","What will the school do next time?",["Give parents the office phone number.","Stop holding No Phone Day.","Let students keep their phones in their pockets.","Hold the event every Friday."],0,"看第三段最後一句和最後一段。","下次會給家長辦公室電話；活動是每個月一次，不是每週五。")
])
], { lrOnly: true, extra: { added: "2026-12-13", title: "全民英檢初級・模擬卷 4（A2 進階）" } });

