/* ===== 全民英檢 初級：練習題擴充（聽力＋閱讀＋寫作，原創模擬題）
   接在 bankgept.js 的「gept-e」題庫後面；新題目一律加在最後，已存在的題目不要改 id 或移動位置 ===== */
(() => {
const b = bank("gept-e");
b.range = "GEPT Elementary 聽力＋閱讀＋寫作（不含口說）";
b.note = "依 2021 年起的新題型自編練習題：聽力＝看圖辨義、問答、簡短對話、短文聽解；閱讀＝詞彙、段落填空、閱讀理解；寫作＝句子改寫、句子合併、重組、段落寫作。選「正式模擬卷」可以考四份照正式考試題數和時間出的完整考卷。";
b.tags = Object.assign({ l1: "聽力一・看圖辨義", l2: "聽力二・問答", l3: "聽力三・簡短對話", l4: "聽力四・短文聽解" }, b.tags);
b.exams.unshift({ name: "聽力測驗", tags: ["l1", "l2", "l3", "l4"] });
b.timeLimits.unshift([["l1", "l2", "l3", "l4"], 20]);
b.mock.unshift(["l1", 5], ["l2", 10], ["l3", 10], ["l4", 5]);
b.items.push(

/* ---------- 聽力一・看圖辨義（看圖，聽題目和三個選項） ---------- */
L("l101","l1",1,["What is TRUE about the picture?"],["The dog is sleeping under the bench.","The man on the bench is reading a book.","The woman is eating a sandwich."],0,"注意聽每個人或動物正在做什麼動作。","圖中小狗在長椅下睡覺，故選項 (A) 正確。選項 (B) 錯誤，看書的是女人；選項 (C) 錯誤，吃三明治的是男人。","A woman and a man are sitting on a park bench. The woman is reading a book. The man is eating a sandwich. A dog is sleeping on the ground under the bench."),
L("l102","l1",1,["What is the girl on the sofa doing?"],["She is playing a video game.","She is talking on the phone.","She is looking out the window."],1,"先在圖中找到坐在沙發上的女孩，再聽她正在做什麼。","圖中坐在沙發上的女孩正在講電話，故選項 (B) 正確。選項 (A) 是坐在地板上的男孩在做的事；選項 (C) 是站在窗邊的貓在做的事。","A living room. A boy is sitting on the floor playing a video game. A girl is sitting on the sofa talking on a mobile phone. A cat is standing by the window looking outside."),
L("l103","l1",1,["What is on the table?"],["Three plates and two cups.","One bowl and three plates.","Two plates and three cups."],2,"仔細聽物品的數量與名稱是否與圖中相符。","圖中的桌上有三個杯子、兩個盤子和一個碗。選項 (C) 的「兩個盤子和三個杯子」數量正確。選項 (A) 和B的盤子數量皆錯誤。","A kitchen table. On the table, there are exactly three cups, two plates, and one bowl."),
L("l104","l1",1,["What is the police officer doing?"],["He is standing next to a car.","He is walking a dog.","He is riding a bicycle."],0,"找出警察的位置，並注意聽其他選項是誰在做的動作。","圖中的警察正站在一輛汽車旁邊，故選項 (A) 正確。選項 (B) 是男孩在做的事；選項 (C) 是女人在做的事。","A street scene. A male police officer in uniform is standing next to a parked car. A woman is riding a bicycle on the street. A boy is walking a dog on the sidewalk."),
L("l105","l1",1,["What is TRUE about the people in the classroom?"],["The teacher is raising his hand.","The girl in the front is raising her hand.","The boy in the back is writing on the board."],1,"注意聽每個人的位置與動作是否配對正確。","圖中坐在前排的女孩正舉著手，故選項 (B) 正確。選項 (A) 錯誤，舉手的是女孩；選項 (C) 錯誤，在黑板上寫字的是老師；坐在左前方的男孩正在睡覺。","A classroom. A male teacher is writing on the blackboard. A girl sitting in the front row is raising her hand. A boy sitting in the back row has his head on his desk, sleeping."),
L("l106","l1",1,["What is the man doing?"],["He is putting apples on the shelf.","He is pushing a shopping cart.","He is holding a basket."],2,"區分圖中三個人的動作，特別注意男子的手裡拿著什麼。","圖中的男子手裡提著購物籃，故選項 (C) 正確。選項 (A) 是店員在做的事；選項 (B) 是女人在做的事。","A supermarket aisle. A man is standing and holding a shopping basket. A woman is pushing a shopping cart. A supermarket worker is putting apples on a fruit shelf."),
L("l107","l1",1,["Where are the shoes?"],["They are next to the chair.","They are on the bed.","They are on the desk."],0,"仔細聽介系詞以及物品所在的位置。","圖中的鞋子放在椅子旁邊的地上，故選項 (A) 正確。選項 (B) 的床上放的是外套；選項 (C) 的書桌上放的是帽子。","A bedroom. A jacket is lying on the bed. A pair of shoes is on the floor under a chair. A hat is resting on a desk."),
L("l108","l1",1,["What is TRUE about the picture?"],["The man is reading on the sofa.","The cat is resting on the floor.","The woman is cleaning the window."],1,"注意聽每個人或動物正在做什麼動作。","圖中貓咪在地上睡覺，選項 (B) 說貓在地上休息，符合圖意。選項 (A) 錯誤，在沙發上看書的是女人；選項 (C) 錯誤，擦窗戶的是男人。","A living room. A woman is sitting on a sofa reading a book. A man is standing next to a large window, wiping it with a cloth. A cat is sleeping on the floor near the sofa."),
L("l109","l1",1,["What is the girl doing?"],["She is riding a bicycle.","She is running with a dog.","She is giving food to the birds."],2,"看清楚女孩（girl）的動作，不要和男孩（boy）或狗搞混。","圖中女孩正在餵鳥，選項 (C) 的 giving food to the birds（給鳥食物）是正確的換句話說。選項 (A) 是男孩在做的事；選項 (B) 則是狗在腳踏車後面跑。","A park. A boy is riding a bicycle on a path. A dog is running behind the bicycle. A girl is standing on the grass, throwing food to some birds on the ground."),
L("l110","l1",1,["What is TRUE about the woman?"],["She is sitting at the table.","She is washing the dishes.","She is eating an apple."],0,"找出圖中女人的位置與動作。","女人正坐在餐桌旁喝咖啡，所以選項 (A) 正確。選項 (B) 錯誤，洗碗的是男人；選項 (C) 錯誤，蘋果只是放在桌上，她並沒有在吃蘋果。","A kitchen. A man is standing at the sink washing dishes. A woman is sitting at a dining table drinking from a coffee cup. There are two apples on the table."),
L("l111","l1",1,["What is the man at the door doing?"],["He is waving to the girl.","He is handing a box to the woman.","He is opening the box."],1,"看門口那位男子手上在做什麼。","送貨員把箱子交給女士 → (B)。在揮手的是女孩，箱子也還沒打開。","The front door of a house. A delivery man standing at the open door is handing a cardboard box to a woman. Behind the woman, a little girl is waving at the delivery man. The box is closed."),
L("l112","l1",1,["What is TRUE about the picture?"],["The man is driving the car.","The bus is at the bus stop.","The car is next to a tree."],2,"仔細看圖中車子、公車和男人的相對位置與狀態。","圖中汽車停在樹旁邊，因此選項 (C) 正確。選項 (A) 錯誤，男人在公車站牌等車，沒有在開車；選項 (B) 錯誤，公車還在路上行駛，沒有停在站牌。","A street scene. A car is parked under a large tree. A bus is driving on the road. A man is standing at a bus stop waiting."),

/* ---------- 聽力二・問答（聽一句話，選出最適合的回應） ---------- */
L("l201","l2",2,["W: How often do you go swimming?"],["Twice a week.","For two hours.","At the pool."],0,"How often 問頻率。","How often → 次數：Twice a week.（一週兩次）"),
L("l202","l2",2,["M: Whose jacket is this?"],["It's Amy's.","It's very warm.","It's on the chair."],0,"Whose 問「誰的」。","Whose → 回答所有格：It's Amy's."),
L("l203","l2",2,["W: Would you like some more rice?"],["No, thanks. I'm full.","Yes, I like rice.","It's in the kitchen."],0,"有人請你再吃一點。","Would you like ...? 邀請 → No, thanks. I'm full.（我飽了）"),
L("l204","l2",2,["M: What's the matter? You look tired."],["I stayed up late last night.","You're welcome.","It's ten o'clock."],0,"對方問你怎麼了。","說明累的原因：昨晚熬夜。"),
L("l205","l2",2,["W: How much is this T-shirt?"],["It's two hundred dollars.","It's too small.","It's blue."],0,"How much 問價錢。","How much → 回答價錢。"),
L("l206","l2",2,["M: Can I borrow your eraser?"],["Sure. Here you are.","Yes, I can.","It's my eraser."],0,"借東西時怎麼回答。","答應借別人東西：Sure. Here you are."),
L("l207","l2",2,["W: Where did you go last weekend?"],["I went to the beach with my family.","I'm going to the beach.","I go to the beach every week."],0,"last weekend 用過去式。","問過去的事 → 用過去式 went。"),
L("l208","l2",2,["M: Happy birthday! This is for you."],["Thank you. How nice!","You're welcome.","Happy birthday to you, too."],0,"收到禮物怎麼回應。","收到生日禮物 → 道謝。"),
L("l209","l2",2,["W: Excuse me. Is there a post office near here?"],["Yes. It's next to the bank.","No, I don't like it.","It opens at nine."],0,"問地點。","問附近有沒有郵局 → 說明位置。"),
L("l210","l2",2,["M: What time does the movie start?"],["At seven thirty.","For two hours.","It's a funny movie."],0,"What time 問時間點。","What time → At seven thirty."),
L("l211","l2",2,["W: I'm sorry I'm late."],["That's OK. Come in.","You're welcome.","Yes, you are."],0,"對方道歉時怎麼回答。","接受道歉：That's OK."),
L("l212","l2",2,["M: How was your trip to Japan?"],["It was great. I had a lot of fun.","I went there by plane.","I'll go next month."],0,"How was ...? 問感覺。","How was your trip? → 說旅行好不好玩。"),
L("l213","l2",2,["W: Do you want to go hiking this Sunday?"],["Sounds good. What time?","I went hiking last Sunday.","No, I don't have a bike."],0,"對方邀約。","接受邀約並問時間最自然。"),
L("l214","l2",2,["M: Which one do you want, the red one or the green one?"],["The green one, please.","Yes, I want one.","I want two."],0,"Which 二選一。","Which ... A or B? → 選其中一個。"),
L("l215","l2",2,["W: Could you turn down the music? The baby is sleeping."],["Oh, sorry. I'll do it now.","Yes, the music is loud.","The baby is cute."],0,"對方請你把音樂關小聲。","道歉並照做。"),
L("l216","l2",2,["M: Who is the girl with long hair?"],["She's my cousin, Nina.","She's twelve years old.","She's very tall."],0,"Who 問身分。","Who → 說明她是誰。"),
L("l217","l2",2,["W: How do you usually get to school?"],["I take the MRT.","At seven o'clock.","With my sister."],0,"How 問方式。","How do you get to ...? → 交通方式。"),
L("l218","l2",2,["M: Hello, may I speak to Kevin?"],["Sorry, he's not home right now.","Yes, I'm speaking English.","This is Kevin's book."],0,"電話用語。","找人時，對方不在 → Sorry, he's not home."),
L("l219","l2",2,["W: Have you finished your homework?"],["Not yet. I'm still doing it.","Yes, I'll finish it.","I like homework."],0,"Have you ...? 問完成了沒。","還沒寫完 → Not yet."),
L("l220","l2",2,["M: Why were you absent yesterday?"],["Because I had a fever.","I was at school.","Yes, I was."],0,"Why 問原因。","Why → Because ...。"),
L("l221","l2",2,["W: What would you like to drink?"],["Some orange juice, please.","I'd like a hamburger.","I'm not hungry."],0,"問要喝什麼。","問飲料 → 回答飲料。漢堡不是飲料。"),
L("l222","l2",2,["M: Let's take a break. I'm tired."],["OK. Let's sit down over there.","I took it home.","Yes, it's broken."],0,"對方提議休息。","同意休息最自然。break 是休息，不是壞掉。"),
L("l223","l2",2,["W: How long have you lived in Taichung?"],["For about five years.","Five years ago.","It's very long."],0,"How long have you ...? 問多久。","現在完成式問持續多久 → For five years."),
L("l224","l2",2,["M: Don't forget to bring your umbrella."],["Thanks. I won't.","No, I don't.","It's not my umbrella."],0,"對方提醒你帶傘。","被提醒 → Thanks. I won't (forget)."),
L("l225","l2",2,["W: Is this seat taken?"],["No, please sit down.","Yes, I'm taking it home.","It's a nice seat."],0,"問這個位子有沒有人坐。","沒人坐 → No, please sit down."),
L("l226","l2",2,["M: What does your father do?"],["He's a bus driver.","He's watching TV.","He does his homework."],0,"問職業。","What does your father do? = 他的職業是什麼。"),
L("l227","l2",2,["W: Congratulations! You won first prize."],["Thank you. I'm so happy.","I'm sorry to hear that.","It's my pleasure."],0,"被恭喜時怎麼回答。","被恭喜 → 道謝、表達開心。"),
L("l228","l2",2,["M: May I take your order?"],["Yes, I'd like a chicken sandwich.","No, I don't have any money.","The menu is on the table."],0,"在餐廳點餐。","服務生問要點什麼 → 說出想點的餐點。"),

/* ---------- 聽力三・簡短對話（聽對話和問題） ---------- */
L("l301","l3",3,["M: Are we having beef noodles for dinner tonight?","W: I actually had that with my coworkers for lunch. How about we order some Italian food?","M: Sounds good. A large cheese pizza would be perfect.","W: Great, I'll call the restaurant now.","What are the speakers going to have for dinner?"],["Food from an Italian restaurant.","A bowl of hot noodles.","Some fried rice."],0,"注意聽女生午餐吃了什麼，以及他們最後決定點什麼。","男生提議吃牛肉麵，但女生午餐吃過了，改提議義大利食物，男生同意點披薩。正確選項將義大利食物與披薩改寫為「來自義大利餐廳的食物」。"),
L("l302","l3",3,["M: Excuse me, is there a bookstore near here? I need to buy a notebook.","W: Yes. Go straight and turn right at the bank.","M: So it's right next to the bank?","W: No, it's actually on the other side of the street, facing the park.","Where is the bookstore?"],["Opposite the park.","Beside the bank.","Inside the park."],0,"注意聽女生最後糾正男生時所說的確切位置。","男生以為書店在銀行旁邊（next to the bank），但女生糾正說是在街道另一邊、面向公園（facing the park），也就是公園對面（opposite the park）。"),
L("l303","l3",3,["W: Hey, David. Can we meet on Saturday morning to talk about our science report?","M: I have to visit my grandmother then. But I'll be back after lunch.","W: Okay, let's meet at the library at 2 p.m.","M: See you then!","When will the boy and girl work on their report?"],["On Saturday afternoon.","On Saturday morning.","On Sunday afternoon."],0,"注意聽男生什麼時候有空，以及他們最後約定的時間。","女生提議星期六早上，但男生要去拜訪奶奶，並表示午餐後才會回來，最後兩人約在下午兩點，也就是星期六下午（Saturday afternoon）。"),
L("l304","l3",3,["M: Honey, have you seen my black jacket? I can't find it in the bedroom closet.","W: Did you leave it on the sofa in the living room?","M: I checked there already. It's not there.","W: Oh, wait! You left it on the back seat when we got home last night.","Where is the man's jacket?"],["Inside their car.","In the bedroom closet.","On the living room sofa."],0,"注意聽女生最後想起來外套放在哪裡。","男生找過衣櫥，女生先猜沙發，但最後想起來男生昨晚把外套留在「車子的後座（back seat）」，故答案為車內。"),
L("l305","l3",3,["W: Excuse me, how much are these notebooks?","M: They are forty dollars for one. But we have a special price today: three for a hundred.","W: Great! I'll get three. Here's a hundred-dollar bill.","M: Thank you.","How much do three notebooks cost on sale?"],["One hundred dollars.","One hundred and twenty dollars.","Forty dollars."],0,"注意聽單買與特價的差別，以及女生買了幾本。","一本筆記本40元，但今天特價三本100元（three for a hundred），女生買了三本，因此總共花了一百元。"),
L("l306","l3",3,["M: You look really excited, Sarah. Did you get a new smartphone for your birthday?","W: No, my birthday is next month. I just found out I passed my driving test!","M: Wow, congratulations! That's not an easy test.","W: Thanks! I practiced for weeks.","Why is Sarah feeling great today?"],["She successfully got her driver's license.","She received a new phone as a gift.","She is going to celebrate her birthday."],0,"注意聽女生否認了什麼，並說出真正讓她開心的原因。","男生猜測她是因為生日收到新手機而開心，但女生澄清生日是下個月，真正的原因是她通過了駕照考試（passed my driving test）。"),
L("l307","l3",3,["W: I want to go to the beach tomorrow. What does the weather report say?","M: Well, it's going to be cloudy with strong winds in the afternoon.","W: That doesn't sound good for swimming. What about the morning?","M: The sun will be out, so that's a better time to go.","What will the weather be like tomorrow morning?"],["It will be sunny.","It will be very windy.","It will be cloudy."],0,"區分早上與下午的天氣狀況。","男生提到下午會多雲且風大（cloudy with strong winds），但早上太陽會出來（The sun will be out），因此早上是晴天（sunny）。"),
L("l308","l3",3,["M: Hi, I need to send these books to Japan.","W: Let me put them on the scale first. Do you want to send them by air or by sea?","M: By sea, please. I'm not in a hurry.","W: No problem. That will be three hundred dollars.","Where are the two speakers?"],["At a post office.","At a bookstore.","At a train station."],0,"男子要寄書到日本，女子幫忙秤重。","男子要寄書（send these books），女子提到秤重（put them on the scale）以及海運或空運，可知地點在郵局。干擾選項「書店」是因為聽到 books，但他們不是在買書。"),
L("l309","l3",3,["W: Hurry up! The movie starts at half past seven.","M: Wait, I thought it started at eight?","W: No, that's the time for the baseball game. We need to leave now.","M: Okay, let me grab my jacket.","When will the movie begin?"],["At 7:30.","At 7:20.","At 8:00."],0,"注意聽電影開始的時間。","女子明確說電影在七點半（half past seven）開始。八點（eight）是棒球比賽的時間，不是電影的時間。"),
L("l310","l3",3,["W: How are the black pants? Do they look good on you?","M: The color is nice, but I can't even button them up.","W: Let me ask if they have a larger size.","M: Don't worry about it. I'll just look for something else.","Why doesn't the man buy the pants?"],["They are not big enough.","They are too dark.","They cost too much."],0,"男子說他連釦子都扣不上。","男子說釦子扣不上（can't even button them up），且女子提議找大一點的尺寸，代表褲子太小（not big enough）。他覺得顏色不錯，所以不是顏色太深。"),
L("l311","l3",3,["M: Have you seen Mom? I thought she was in the kitchen.","W: She was, but she left a few minutes ago.","M: Oh, did she go to the supermarket?","W: No, she went to the bank to get some money.","Where is the speakers' mother now?"],["At the bank.","In the kitchen.","At the supermarket."],0,"注意聽女子最後說媽媽去了哪裡。","女子說媽媽剛剛離開廚房，男子猜她去超市，但女子澄清她是去銀行（went to the bank），因此答案為銀行。"),
L("l312","l3",3,["W: Are you going to the beach with us this afternoon?","M: I really want to, but I have a math test tomorrow.","W: That's too bad. Maybe next time.","M: Yeah, I need to stay in the library and go over my notes.","What is the man going to do this afternoon?"],["Prepare for a test.","Go to the beach.","Clean the library."],0,"注意聽男子為什麼不能去海灘。","男子說明天有數學考試（math test），所以下午必須留在圖書館複習筆記（go over my notes），換句話說就是要準備考試（Prepare for a test）。去海灘是女子的提議，但他拒絕了。"),
L("l313","l3",3,["M: Did you remember to bring the map?","W: Oh no! I left it on the dining table.","M: We can't find the hotel without it. Should we ask someone for help?","W: Wait, I can just use my smartphone to find the way.","What will the woman do next?"],["Check her phone.","Go back home.","Ask a police officer."],0,"女子最後決定怎麼找路。","女子忘了帶地圖，男子提議問人，但女子說可以用智慧型手機找路（use my smartphone to find the way），即查看手機（Check her phone）。"),
L("l314","l3",3,["W: Did you enjoy the food at the new Italian restaurant?","M: The pizza was delicious, but the waiter was quite rude.","W: Really? My sister went there last week and said the service was great.","M: Well, maybe I just went on a bad day.","What did the man think of the restaurant?"],["The food was good.","The service was excellent.","The pizza was too expensive."],0,"男子對披薩和服務生的評價是什麼。","男子說披薩很好吃（delicious），但服務生很沒禮貌（rude）。選項中只有「食物很好吃」符合他的評價。服務很好是女子妹妹的經驗，不是男子的。"),
L("l315","l3",3,["W: Should I feed the dog twice a day?","M: He is still a puppy. Give him food in the morning, afternoon, and evening.","W: Oh, I see. What about water?","M: Just keep his water bowl full all the time.","How often should the woman feed the dog?"],["Three times a day.","Two times a day.","Every few hours."],0,"注意聽男子說一天之中哪些時候要餵狗。","男子說早上、下午和晚上都要餵狗，換句話說就是一天三次（three times a day）。女子一開始問的 twice a day 是干擾資訊。"),
L("l316","l3",3,["M: Are you taking the MRT to the airport tomorrow?","W: I wanted to, but my bags are too heavy.","M: Then you should probably call a taxi.","W: My brother is actually going to drive me there.","How will the woman get to the airport?"],["In her brother's car.","By taxi.","On the MRT."],0,"注意女子最後說誰要載她去。","女子最後提到哥哥會開車載她去（drive me there），也就是搭哥哥的車（In her brother's car）。捷運和計程車都是討論中提到的干擾資訊。"),
L("l317","l3",3,["W: The weather will be great this weekend. Let's go hiking in the mountains.","M: I'm too tired for that. How about a movie?","W: But we just saw one yesterday. Let's ride bikes by the river instead.","M: Okay, that sounds fun and relaxing.","What will the speakers do this weekend?"],["Go cycling.","Watch a movie.","Go mountain climbing."],0,"注意兩人最後同意做什麼活動。","女子提議去河邊騎腳踏車（ride bikes），男子同意了，換句話說就是去騎車（Go cycling）。爬山和看電影都是被拒絕的提議。"),
L("l318","l3",3,["M: Hi, is Kevin in the office? I need to ask him a question.","W: He was here a minute ago, but now he's having his lunch in the park.","M: Oh, I'll call him on his cell phone then.","What is Kevin doing right now?"],["Eating a meal.","Working in the office.","Talking on the phone."],0,"注意女子說 Kevin 現在在哪裡做什麼。","女子說 Kevin 正在公園吃午餐（having his lunch），換句話說就是正在用餐（Eating a meal）。辦公室和講電話是干擾資訊。"),
L("l319","l3",3,["W: You missed the beginning of the meeting. Did you wake up late again?","M: No, I left my house early. But there was a car accident on the bridge.","W: Oh, that's terrible. I hope everyone is safe.","Why was the man late?"],["The traffic was bad.","He got up late.","He had a car accident."],0,"男子說橋上發生了什麼事導致他遲到。","男子說橋上發生了車禍（car accident），這會導致交通阻塞（The traffic was bad）。他並沒有晚起，也不是他自己發生車禍。"),
L("l320","l3",3,["M: Are you going to join the guitar club this semester?","W: I thought about it, but I really want to learn how to play the piano.","M: That's cool. My sister plays the violin, and it's very hard.","What instrument does the woman want to learn?"],["The piano.","The guitar.","The violin."],0,"注意女子說她真正想學的是什麼。","女子明確表示她想學彈鋼琴（play the piano）。吉他是男子問的社團，小提琴是男子的妹妹在彈的，皆為干擾資訊。"),
L("l321","l3",3,["W: Do you have everything for the picnic?","M: Yes, I brought the sandwiches and the drinks.","W: Great. Did you bring the blanket to sit on?","M: Oh no! I left it on the sofa in the living room.","What did the man forget to bring?"],["Something to sit on.","The food and drinks.","A picnic basket."],0,"注意男子最後說把什麼東西留在沙發上了。","女子問有沒有帶可以坐的毯子（blanket to sit on），男子說把它忘在沙發上了，換句話說就是忘了帶可以用來坐的東西（Something to sit on）。食物和飲料他有帶。"),
L("l322","l3",3,["M: Do you want to go biking with us this afternoon?","W: I'd love to, but I can't. I fell off my bike yesterday.","M: Oh no! Do you need to see a doctor?","W: My knee still hurts a lot, so I should just stay home.","Why is the woman staying home?"],["She has a sore leg.","She is waiting for a doctor.","She is afraid of riding bikes."],0,"注意女子拒絕邀請的原因，以及她身體哪裡不舒服。","女子說她昨天從腳踏車上摔下來，且膝蓋（knee）還很痛，所以必須待在家。選項 (A)（她的腿很痛）為同義改寫。選項 (B) 和 (C) 雖然與對話內容的單字有關，但並非她待在家的真正原因。"),
L("l323","l3",3,["W: Have you tried the new bakery on Market Street?","M: Yes! I thought it would be pricey, but it's actually quite cheap.","W: What about the taste? My sister said the cakes were too sweet.","M: Not at all. Everything I bought was wonderful.","What does the man think of the bakery?"],["It sells great food at low prices.","Its cakes cost too much money.","The food there is a bit too sweet."],0,"注意男子對這家店的價格與味道的評價。","男子提到這家店很便宜（quite cheap），且他買的東西都很棒（wonderful），因此選項 (A)（用低價賣很棒的食物）是正確的改寫。選項 (B) 的太貴與選項 (C) 的太甜都是對話中用來對比的干擾資訊。"),
L("l324","l3",3,["M: Are we meeting to discuss the science report this Thursday?","W: I have a piano class then. Can we do it next Monday instead?","M: Let me check... Yes, that works for me.","W: Great. Let's meet at the library after school.","When will they talk about their report?"],["The following week.","On Thursday.","Right after the piano class."],0,"注意兩人最後同意見面的時間。","男子原本提議這個星期四（this Thursday），但女子因為有鋼琴課，改提議下星期一（next Monday），男子也同意了。選項 (A)（下週）為 next Monday 的換句話說。選項 (B) 和 (C) 皆為干擾資訊。"),
L("l325","l3",3,["W: Where should we put this new plant? In the kitchen?","M: It needs more sunlight. How about the balcony?","W: But it's too hot outside. Let's just place it near the sofa.","M: Good idea. I'll move it right now.","Where will the plant be?"],["Inside the living room.","In the kitchen.","Out on the balcony."],0,"注意兩人最後決定把植物放在哪裡。","女子先提議廚房，男子提議陽台（balcony），但女子覺得外面太熱，最後決定放在沙發附近（near the sofa）。沙發通常在客廳，因此選項 (A)（在客廳裡）為正確答案。選項 (B) 和 (C) 都是被否決的提議。"),
L("l326","l3",3,["M: Do you still work at the bookstore on weekends?","W: Not anymore. I need the weekends to study for my exams now.","M: So when do you work?","W: Only on Tuesday and Thursday evenings.","When does the woman work at the bookstore?"],["Two nights a week.","Every weekend.","Tuesday and Thursday mornings."],0,"注意女子現在打工的星期與時段。","女子說她週末要讀書，現在只在星期二和星期四的晚上（Tuesday and Thursday evenings）工作，也就是一週兩個晚上。選項 (A) 為正確的同義改寫。選項 (B) 是她以前的時間，選項 (C) 的時段（早上）錯誤。"),
L("l327","l3",3,["W: I can't find my car keys. Are they on the dining table?","M: I just checked. They aren't there. Did you leave them in your bag?","W: No, I took them out... Oh, wait! They're in my coat pocket!","M: You always forget where you put them.","Where did the woman find her keys?"],["In her coat.","On the table.","In her bag."],0,"留意女子最後說鑰匙在哪裡。","女子一開始問是否在餐桌上，男子猜測在包包裡，但最後女子發現鑰匙在她的外套口袋裡（coat pocket）。所以選 (A)（在她的外套裡）。選項 (B) 和 (C) 都是尋找過程中的猜測。"),
L("l328","l3",3,["M: I'm booking movie tickets for us. How many should I get?","W: Well, there are ten of us from the tennis club.","M: What about your brother and his girlfriend? Are they coming?","W: Yes, so add two more to the list.","How many tickets will the man buy?"],["A dozen.","Ten.","Two."],0,"注意計算總人數（網球俱樂部的人加上哥哥與女友）。","網球俱樂部有 10 個人，加上女子的哥哥和女友 2 個人，總共是 12 個人。選項 (A)（一打，即 12 個）為正確答案。選項 (B) 和 (C) 都只是部分人數，為干擾選項。"),

/* ---------- 聽力四・短文聽解（聽短文和問題，選出符合的圖） ---------- */
L("l401","l4",4,["Hi, I'm Kevin. Every Saturday morning, my dad and I go to the park. We used to play basketball there, but not anymore. And it's usually not windy enough to fly a kite. So, we just ride our bikes around the lake together.","What do Kevin and his dad do on Saturday mornings?"],["男孩和爸爸打籃球","男孩和爸爸在湖邊騎腳踏車","男孩在放風箏"],1,"注意聽 Kevin 和爸爸「現在」做什麼，以及 used to（過去習慣）的用法。","Kevin 說他們以前會打籃球（A），但現在不打了；風通常不夠大，不能放風箏（C）；所以他們一起繞著湖騎腳踏車，故選 (B)。","Panel A: a boy and his father playing basketball. Panel B: a boy and his father riding bicycles beside a lake. Panel C: a boy flying a kite in a grassy field."),
L("l402","l4",4,["Good morning. Here is today's weather report. It's bright and sunny right now, but it won't last long. Dark clouds will cover the sky by noon. In the afternoon, we will have heavy rain, so remember to take your umbrella with you.","What will the weather be like this afternoon?"],["晴天","陰天","下雨"],2,"仔細聽下午（In the afternoon）的天氣變化。","播報員提到現在是晴天（A），中午會有烏雲（B），但下午會下大雨，所以要帶傘，故選 (C)。","Panel A: a bright sun in a clear sky over a house. Panel B: dark clouds covering the sky over a house, no rain. Panel C: rain falling and a person holding an umbrella."),
L("l403","l4",4,["Lisa wanted to get a nice birthday present for her mother. She looked at a warm hat and a beautiful scarf. However, her mother already has too many of those. Finally, she decided on a pair of winter gloves.","What did Lisa buy for her mother?"],["一雙手套","一條圍巾","一頂帽子"],0,"留意轉折詞 However 和 Finally 後面的決定。","麗莎看了帽子（C）和圍巾（B），但因為媽媽已經有很多了，最後決定買一雙冬天的手套，故選 (A)。","Panel A: a pair of winter gloves. Panel B: a long knitted scarf. Panel C: a knitted winter hat."),
L("l404","l4",4,["Attention, everyone. We will close in ten minutes. Please bring the books you want to borrow to the front desk now. Also, please remember that eating food or playing loud games is only allowed in the sports center next door. Thank you.","Where can you hear this announcement?"],["餐廳","運動中心","圖書館"],2,"聽關鍵字 books、borrow 和 front desk。","廣播提到要把想借的書（the books you want to borrow）拿到櫃檯（front desk），並提醒吃東西和玩遊戲只能在隔壁的運動中心，可知這是在圖書館的廣播，故選 (C)。","Panel A: people eating at tables in a restaurant. Panel B: people playing table tennis in a sports center. Panel C: a library with bookshelves and a front desk."),
L("l405","l4",4,["Welcome to my room! It's a bit small. I have a desk near the window, and my clothes are on the floor next to the door. I don't have enough space, so I just leave my guitar on my bed all the time.","Where does the speaker keep his guitar?"],["吉他放在床上","吉他靠在書桌旁","吉他放在門邊的地上"],0,"仔細聽吉他（guitar）最後被放在哪裡。","說話者提到書桌在窗邊（B），衣服丟在門邊的地上（C），而吉他則是一直放在床上，故選 (A)。","Panel A: a guitar lying on a bed. Panel B: a guitar lying on a desk. Panel C: a guitar standing on the floor next to a door."),
L("l406","l4",4,["Mr. Lin is a very busy businessman. His office is too far away, so he can't walk there. He doesn't like driving a car because the traffic is bad. Instead, he takes the bus every morning and reads the newspaper on his way.","How does Mr. Lin go to work?"],["開車","搭公車","走路"],1,"留意 can't 和 doesn't like 後面接的交通方式。","短文提到林先生的公司太遠不能走路（C），他也不喜歡開車（A），他每天早上是搭公車並在車上看報紙，故選 (B)。","Panel A: a man driving a car. Panel B: a man sitting on a bus reading a newspaper. Panel C: a man walking on a sidewalk with a briefcase."),
L("l407","l4",4,["Thank you for calling Happy Pizza! We have a special sale. Last week, we gave away free ice cream. This week, if you order a large pizza and a hamburger, you will get a large bottle of cola for free! Order now!","What can you get for free?"],["冰淇淋","漢堡","一瓶可樂"],2,"注意聽 for free（免費）前面接的食物飲料是什麼。","語音提到免費冰淇淋（A）是上週的活動；這週點大披薩和漢堡（B），會免費送一大瓶可樂，故選 (C)。","Panel A: an ice cream cone. Panel B: a hamburger. Panel C: a large bottle of cola."),
L("l408","l4",4,["Amy's family wanted to get a new pet this weekend. Her brother asked for a cute cat, and her dad really liked colorful birds. However, they finally got a small white animal with long ears. It loves eating fresh carrots from the garden.","What is Amy's new pet?"],["白色的兔子","貓","小鳥"],0,"注意 they finally got 後面接的動物特徵。","短文提到哥哥想要貓，爸爸喜歡鳥，但他們最後養了一隻有長耳朵、愛吃紅蘿蔔的白色小動物，也就是兔子，故選 (A)。","Panel A: a small white rabbit with long ears eating a carrot. Panel B: a cat sitting on a cushion. Panel C: a small bird in a cage."),
L("l409","l4",4,["Last night, Tom stayed up late to watch an exciting baseball game on TV. Because of this, he woke up very late this morning. He missed the yellow school bus, so he had to run all the way to his school without having breakfast.","What did Tom do this morning?"],["搭公車上學","跑步去學校","在家看電視"],1,"題目問的是 Tom 「今天早上」做了什麼。","短文提到 Tom 昨晚看電視看得很晚，導致今天早上錯過公車，必須一路跑到學校，因此答案是 (B)。看電視是昨晚的事，而他沒有搭到公車。","Panel A: a boy getting on a school bus. Panel B: a boy with a backpack running along a street toward a school. Panel C: a boy sitting on a sofa watching TV."),
L("l410","l4",4,["Welcome to Green Hill Zoo. You can take beautiful pictures of the animals, and you may eat your lunch on the park benches. However, please remember that you cannot give any food to the monkeys or other animals here. It might make them sick.","What can't visitors do at the zoo?"],["拍動物的照片","餵猴子吃東西","坐在長椅上吃午餐"],1,"注意聽轉折詞 However 和 cannot 後面的動作。","廣播提到遊客可以拍照，也可以在長椅上吃午餐，但不可以餵食猴子或其他動物，故選 (B)。","Panel A: a girl taking a photo of an elephant with a camera. Panel B: a boy giving food to a monkey through a fence. Panel C: a family eating lunch on a park bench."),
L("l411","l4",4,["Next Friday is Grandma's seventieth birthday. My mom is going to bake a big chocolate cake, and my dad will buy some beautiful flowers for her. As for my sister and me, we are going to make a special birthday card for her.","What will the speaker do for Grandma's birthday?"],["做蛋糕","買花","做卡片"],2,"注意聽 As for my sister and me（至於我和妹妹）後面接的動作。","說話者提到媽媽會烤蛋糕，爸爸會買花，而說話者和妹妹（my sister and me）則是要做生日卡片，故選 (C)。","Panel A: a woman baking a big cake in a kitchen. Panel B: a man buying flowers at a flower shop. Panel C: two children drawing and making a greeting card at a table."),
L("l412","l4",4,["I usually go jogging in the park or walk my dog after dinner. But it is raining very hard tonight, so I cannot go out. Instead, I am sitting on the comfortable sofa and reading a book, and my dog is sleeping quietly beside me.","What is the speaker doing tonight?"],["在家看書，狗睡在旁邊","在雨中遛狗","在公園跑步"],0,"注意聽轉折詞 But 以及 tonight 的活動。","說話者平時會去公園跑步或遛狗，但今晚下大雨無法出門，所以待在沙發上看書，狗睡在旁邊，故選 (A)。","Panel A: a person reading a book on a sofa with a dog sleeping next to them. Panel B: a person walking a dog in the rain with an umbrella. Panel C: a person jogging in a park."),

/* ---------- 閱讀一・詞彙 ---------- */
M("v31","g1","It's very cold outside. Put on your ___ before you go out.",["coat","shorts","sandals","glasses"],0,"天氣冷要穿什麼？","coat = 外套。"),
M("v32","g1","Mr. Wu is a ___. He works at a hospital and takes care of sick people.",["doctor","farmer","cook","pilot"],0,"在醫院照顧病人。","doctor = 醫生。"),
M("v33","g1","I can't ___ the box. It's too heavy.",["carry","drop","open","sell"],0,"箱子太重，沒辦法…","carry = 搬、提。"),
M("v34","g1","Please speak more ___. The baby is sleeping.",["quietly","loudly","quickly","badly"],0,"寶寶在睡覺。","quietly = 安靜地。"),
M("v35","g1","Kevin ___ his keys, so he couldn't open the door.",["lost","won","found","kept"],0,"打不開門的原因。","lose（遺失）的過去式 lost。"),
M("v36","g1","The ___ in this restaurant is great. Everything tastes delicious.",["food","floor","farm","fire"],0,"東西都好吃。","food = 食物。"),
M("v37","g1","We have ___ milk left. Can you buy some on your way home?",["little","many","a few","few"],0,"milk 不可數，剩很少。","little + 不可數名詞 = 幾乎沒有；many / few 接可數名詞。"),
M("v38","g1","Ken is ___ in music. He goes to concerts every month.",["interested","interesting","bored","tired"],0,"be ___ in = 對…有興趣。","be interested in（人對事物感興趣）；interesting 形容事物。"),
M("v39","g1","My grandmother lives in the ___. There are many trees and farms there.",["countryside","city","office","station"],0,"有很多樹和農田。","countryside = 鄉下。"),
M("v40","g1","Don't ___ the street when the light is red.",["cross","close","climb","count"],0,"紅燈時不要…馬路。","cross the street = 過馬路。"),
M("v41","g1","Ben: Excuse me. Can I sit here?\nAmy: ___ My friend is coming back in a minute.",["Sorry, it's taken.","Sure, go ahead.","Yes, I can.","No, thank you."],0,"注意 Amy 後面那句。","朋友馬上回來 → 位子有人了：Sorry, it's taken。Sure, go ahead 是答應，和後一句矛盾。"),
M("v42","g1","I ___ my wallet at home, so I couldn't pay for lunch.",["left","spent","bought","held"],0,"後面有 at home（地點）。","把東西忘在某個地方，用 leave（left）＋東西＋地點。"),
M("v43","g1","I'm ___ at math. I often get low grades on math tests.",["poor","good","strong","smart"],0,"常常考低分。","be poor at＝不擅長。"),
M("v44","g1","Jenny always ___ her teeth after meals.",["brushes","washes","cuts","combs"],0,"刷牙。","brush one's teeth = 刷牙。"),
M("v45","g1","How ___ does it take to walk to the MRT station?",["long","much","many","far"],0,"How ___ does it take? 問花多少時間。","How long does it take ...? 問需要多久。"),
M("v46","g1","I'm ___ for my glasses. Have you seen them?",["looking","finding","watching","seeing"],0,"正在找。","look for = 尋找（過程）；find 是找到（結果）。"),
M("v47","g1","There is a big ___ in the weather between Taipei and Kaohsiung this week. It's cold in the north and hot in the south.",["difference","distance","dream","danger"],0,"北冷南熱。","difference = 差別。"),
M("v48","g1","Sam ___ goes to bed late. He sleeps at ten every night.",["never","always","often","usually"],0,"每晚十點就睡。","never = 從不。每天十點睡，所以從不晚睡。"),
M("v49","g1","Please ___ your name on the paper before you start the test.",["write","read","draw","speak"],0,"考試前要先寫名字。","write your name = 寫上你的名字。"),
M("v50","g1","There is a ___ on the corner. You can buy stamps and send letters there.",["post office","bakery","hospital","gym"],0,"買郵票、寄信。","post office＝郵局。"),
M("v51","g1","The weather is nice. ___ go for a walk.",["Let's","Let","Shall","Why"],0,"___ + 原形動詞（提議）。","Let's + 原形動詞 = 我們…吧。"),
M("v52","g1","My mom ___ me to clean my room before dinner.",["told","said","spoke","talked"],0,"空格後面直接接人（me）再接 to V。","tell + 人 + to V＝叫某人做某事；say、speak、talk 都不能這樣用。"),
M("v53","g1","The bus was so ___ that we had to stand all the way.",["crowded","empty","fast","clean"],0,"只能一路站著。","人太多、沒位子坐 → crowded（擁擠的）。"),
M("v54","g1","Could you ___ me your eraser? I forgot to bring mine.",["lend","borrow","keep","return"],0,"是請對方「借出」給我。","lend 人 東西＝借給某人；borrow 是向別人借進來。"),
M("v55","g1","We'll go on a picnic tomorrow ___ it rains.",["unless","if","because","so"],0,"想想「下雨就不去」。","unless＝除非；除非下雨，否則明天去野餐。if 意思相反。"),
M("v56","g1","Mia: ___ is your birthday?\nKen: It's on June 5th.",["When","Where","Who","How"],0,"回答是日期。","When 問時間。"),
M("v57","g1","Please ___ the window. It's getting cold in here.",["close","open","clean","break"],0,"變冷了。","變冷 → 把窗戶關上。"),
M("v58","g1","Peter and I are in the same class. We are ___.",["classmates","cousins","neighbors","teachers"],0,"同班。","classmates = 同班同學。"),
M("v59","g1","You can't play here. It's ___ dangerous.",["very","many","much","a lot of"],0,"修飾形容詞 dangerous。","very + 形容詞；many / a lot of 後面接名詞，much 不能直接修飾原級形容詞。"),
M("v60","g1","I didn't have breakfast this morning, so I'm very ___ now.",["hungry","full","thirsty","sleepy"],0,"沒吃早餐。","hungry = 餓的。"),

/* ---------- 閱讀二・段落填空 ---------- */
G("c07","g2","cloze","My New Neighbor",[
  "A new family moved into the house next door last weekend. They have a son named Leo. He is exactly [[1]] age as me, so we are going to study at the same junior high school. Leo comes from Canada, and he can speak both English and French very fluently. His father works for a computer company here. He doesn't speak Chinese [[2]], but he is taking classes and learning fast. Yesterday afternoon, I [[3]] him around our neighborhood. We went to the park, the library, and the supermarket near our houses. Leo took a lot of photos because everything was new to him. I also introduced him to some of my friends. [[4]] We are planning to play basketball together this Saturday. I am really happy to have a great new neighbor and friend."
],[["fluently","流利地"],["neighborhood","社區、鄰近地區"]],[
  B("c07a",1,["the same","different","older","similar"],0,"___ age as me＝和我同年紀。","the same age as me 表示「跟我同年紀」。similar 後面通常接 to，不會用 as。"),
  B("c07b",2,["well","good","better","clear"],0,"修飾動詞 speak 需要用副詞。","speak Chinese well（副詞）表示「中文說得好」。good 是形容詞，不能直接修飾動詞。"),
  B("c07c",3,["showed","told","brought","played"],0,"空格＋him around＝帶他到處看看。","show him around 表示「帶他到處看看、認識環境」。"),
  B("c07d",4,["He said he liked the park and wanted to go there again.","He stayed in Canada and didn't want to come with us.","I didn't know how to speak English, so we couldn't talk.","The supermarket was closed, so we bought some food there."],0,"帶他逛完之後的反應。","前面提到帶他去公園等地，所以「他說他喜歡公園並想再去」最連貫。說他留在加拿大，和他已經搬來矛盾；說不會講英文所以沒辦法交談，和前文一起出門、介紹朋友給他矛盾；說超市關門卻在那裡買食物，不合邏輯。")
]),
G("c08","g2","cloze","A Message from the Class Leader",[
  "Hi, everyone. This is a quick reminder about our class trip on Friday. Please [[1]] at the school gate at 7:30 a.m. The bus will leave at 7:45 sharp, so please don't be late. We have a long drive ahead of us. The trip to the farm takes about two hours. You need to bring your own lunch and enough water [[2]] we won't stop at any restaurants on the way. Also, the weather report says it might be cloudy. If it [[3]] heavily, we will go to the aquarium instead of the farm. [[4]] You can also bring some snacks to share with others on the bus. Remember to wear comfortable shoes because we will walk a lot. If you have any questions, please let me know tomorrow.",
  "— Grace"
],[["reminder","提醒"],["sharp","準時地"],["just in case","以防萬一"]],[
  B("c08a",1,["meet","meets","meeting","to meet"],0,"Please + 原形動詞。","祈使句 Please 後面要接原形動詞 meet。"),
  B("c08b",2,["because","but","although","so"],0,"帶午餐的原因。","because 表示原因，「因為我們路上不會停靠餐廳」，所以要自己帶午餐。"),
  B("c08c",3,["rains","will rain","rained","raining"],0,"If 子句用現在式表示未來。","在 If 引導的條件句中，要用現在簡單式（rains）來代替未來式。"),
  B("c08d",4,["Don't forget to bring an umbrella just in case.","The aquarium is closed on Fridays.","We will have lunch at a famous restaurant.","Please leave your umbrellas at school."],0,"承接前面提到的天氣狀況。","前一句提到可能會下雨，因此提醒大家「帶傘以防萬一」最合理。水族館如果星期五不開，就不會拿來當備案；到有名的餐廳吃午餐，和前文「路上不會停靠餐廳」矛盾；把傘留在學校，和可能下雨的情況矛盾。")
]),
G("c09","g2","cloze","Grandpa's Garden",[
  "My grandpa has a beautiful garden behind his house. He spends a lot of time there every day. He grows tomatoes, carrots, and many kinds of colorful flowers. Every morning, he gets up very early [[1]] water the plants before the sun gets too hot. He loves his garden, but last summer was terrible. It [[2]] for a long time, and the weather was extremely hot. Because of this, many of his favorite plants died, and Grandpa felt very sad. [[3]] He wanted to make sure his plants would always have enough water. So, this year he put a big bucket under the edge of the roof to collect rainwater. Whenever it rains, the bucket fills up quickly. He uses this water for his vegetables and flowers. Now his garden is [[4]] than before, and he is happy again."
],[["bucket","水桶"],["collect","收集"],["rainwater","雨水"],["extremely","極度地"]],[
  B("c09a",1,["to","for","and","so"],0,"表示目的：為了去澆水。","get up early to water表示「早起去澆水」，不定詞 to + 原形動詞用來表示目的。選項(B) for 後面必須接名詞或 V-ing；(C)和(D)語意不通。"),
  B("c09b",2,["didn't rain","rained hard","was raining","has rained"],0,"後面提到植物死了，且天氣很熱。","因為很久「沒有下雨」(didn't rain)，植物才會枯死。選項(B)下大雨、(C)正在下雨皆與植物缺水枯死矛盾；(D)時態錯誤，描述去年夏天的事應使用過去式。"),
  B("c09c",3,["He decided to do something different to fix the problem.","He stopped growing vegetables and only planted flowers.","He asked my dad to buy him some new plants.","He moved all his plants inside the house."],0,"這句話要連接「爺爺很傷心」和「他今年放水桶收集雨水」的情節。","空格前提到爺爺因為植物枯死很傷心，後面提到他今年放水桶收集雨水。選項(A)「他決定做些改變來解決問題」完美連接前後文。(B)「停止種菜只種花」與後文澆菜矛盾。(C)「叫爸爸買新植物」與收集雨水無關。(D)「把植物移到屋內」與在屋簷下放水桶的情境不符。"),
  B("c09d",4,["greener","green","the greenest","more green"],0,"看到 than 就要選比較級。","句中有 than（比...），必須使用形容詞比較級。green 的比較級是直接字尾加 er 變成 greener，不需要加 more。")
]),
G("c10","g2","cloze","The Lost Wallet",[
  "On my way home from school yesterday, I found a small black wallet on the sidewalk. I picked it up and looked inside. There was some money and a student card [[1]] it. I checked the card and saw that it belonged to a girl from my school. I [[2]] keep the money because I knew the girl would be very worried about losing it. So, I took the wallet to the school office this morning and gave it to the secretary. [[3]] I went back to my classroom and didn't think about it anymore. However, the girl came to my classroom at lunch. She smiled happily and gave me a big box of chocolate cookies. She said, \"Thank you for [[4]] my wallet! I was looking for it everywhere.\" I felt really great about helping someone."
],[["wallet","錢包"],["sidewalk","人行道"],["secretary","秘書"],["promise","答應／承諾"]],[
  B("c10a",1,["in","on","at","under"],0,"想一想：錢和學生證放在錢包的什麼位置？","錢和學生證是放在錢包「裡面」，因此介系詞要用 in。"),
  B("c10b",2,["didn't want to","wanted to","had to","forgot to"],0,"看後面主角怎麼處理這個錢包，再想他對這些錢的態度。","因為主角把錢包交給辦公室，表示他「不想」(didn't want to) 把錢留著。(B)想要、(C)必須、(D)忘記，皆與後續歸還錢包的行為不符。"),
  B("c10c",3,["She promised to find the girl and return the wallet to her.","The secretary told me to keep the money for myself.","She said the girl had already bought a new wallet.","I waited in the office until the girl arrived."],0,"這句話要連接「把錢包交給秘書」和「我回到教室」。","空格前提到主角把錢包交給辦公室秘書，後面提到主角回教室。選項(A)「她答應會找到那個女孩並把錢包還給她」符合邏輯。(B)「秘書叫我自己把錢留著」與交還錢包的行為矛盾。(C)「她說女孩已經買了新錢包」不合理，且無法解釋女孩為何後來會來道謝。(D)「我在辦公室等到女孩出現」與下一句「我回到教室」矛盾。"),
  B("c10d",4,["returning","return","returned","to return"],0,"介系詞 for 後面遇到動詞的變化。","for 是介系詞，後面的動詞必須加上 -ing 變成動名詞，因此選 returning。")
]),

/* ---------- 閱讀三・閱讀理解 ---------- */
G("r09","g3","notice","Lost Dog",[
  "LOST DOG — Please help us find Coco!",
  "Coco is a small, three-year-old female dog. She has brown hair, but the end of her tail is white. She is wearing a red collar with a small silver bell on it. Coco is very shy, so please do not run after her if you see her.",
  "She got lost near the lake in Sunshine Park on Sunday afternoon, October 12. We were having a picnic, and she ran after a bird.",
  "If you find Coco, please call Mrs. Huang at 0912-345-678. We miss her very much. There is a $2,000 reward for the person who brings her back safely.",
  "--------------------------------------------------",
  "To: huang123@email.com",
  "From: kevin.lin@email.com",
  "Date: October 14",
  "Subject: About your lost dog",
  "Dear Mrs. Huang,",
  "I saw a poster about your lost dog at the supermarket today. I think I saw her yesterday morning. I was jogging in Sunshine Park, near the public restrooms. I saw a small brown dog with a red collar. The dog looked very hungry and scared. I tried to give her some bread, but she ran away quickly into the trees. I didn't see if her tail was white. I hope this information helps you find Coco."
],[["tail","尾巴"],["collar","項圈"],["reward","懸賞金"]],[
  Q("r09a","What does Coco look like?",["She is a brown animal with a white part on her body.","She is a white dog wearing a silver collar.","She is a big black dog that likes to run after birds.","She is a shy dog with a blue collar."],0,"尋找關於狗狗外表的描述。","海報中提到 Coco 有棕色的毛（brown hair），尾巴末端是白色的（the end of her tail is white），故選 (A)。"),
  Q("r09b","Where did Coco get lost?",["At an outdoor place for people to relax.","Inside a supermarket near the lake.","At a pet shop in the city.","In Mrs. Huang's garden."],0,"尋找走失地點的相關線索。","海報中提到 Coco 是在陽光公園（Sunshine Park）走失的，這是一個供人休閒的戶外場所，故選 (A)。(B) 是 Kevin 看到海報的地方。"),
  Q("r09c","What do we know from Kevin's email?",["The dog he saw didn't want to get close to him.","He caught the dog and got two thousand dollars.","He saw the dog on the same day Coco got lost.","He is sure the dog he saw was Coco."],0,"根據信件內容推論 Kevin 遇到狗的情況。","Kevin 在信中說他試著給狗麵包，但狗很快就跑進樹林裡（ran away quickly），表示狗不想靠近他，故選 (A)。(C) 錯誤，狗是 10 月 12 日走失，Kevin 是 13 日（yesterday morning）看到的。(D) 錯誤，他沒看清尾巴，所以不確定是不是 Coco。")
]),
G("r10","g3","article","A Day without Screens",[
  "Last month, Mr. Wilson's class tried a new activity called \"No Screen Day.\" For one whole day, from morning until they went to bed, the twenty-five students could not use their smartphones, computers, or TVs.",
  "Before the activity began, many students felt worried. Jack said, \"I always play mobile games on my way to school, and I watch videos while eating dinner. I don't know how I will pass the time!\" However, they soon found other interesting things to do. Some students played sports outside, and others helped their parents cook dinner. Nina spent two hours playing chess with her grandfather. \"We usually just watch TV together in the living room. It was nice to actually chat with him,\" she said.",
  "The next day, the students shared their feelings. Most of them agreed that the first few hours were terrible, but it got easier later. Because the activity was so successful, Mr. Wilson decided to have \"No Screen Day\" on the first Friday of every month."
],[["screen","螢幕"],["mobile game","手機遊戲"],["chess","西洋棋"]],[
  Q("r10a","What was the rule for \"No Screen Day\"?",["The students had to stay away from things like phones and computers.","The students could only use their phones to call their parents.","The students had to play chess with their family members.","The students could not use computers, but TVs were fine."],0,"閱讀第一段關於活動規則的說明。","文章第一段提到學生整天都不能使用智慧型手機、電腦或電視，也就是要遠離這些設備，故選 (A)。"),
  Q("r10b","Why was Jack worried about the activity?",["He was used to looking at his phone or watching things every day.","He didn't know how to play chess with his grandfather.","He needed to use his computer to do his homework.","He had to help his parents cook dinner."],0,"尋找 Jack 擔心這個活動的原因。","Jack 說他上學途中總是玩手遊，吃晚餐時也會看影片，代表他每天都習慣盯著螢幕，故選 (A)。"),
  Q("r10c","What can we learn from the reading?",["The students will have this activity twelve times a year.","Nina and her grandfather often play chess in the living room.","Everyone in the class felt the activity was easy from the beginning.","Mr. Wilson asked the students to stay at school until bedtime."],0,"綜合文章最後一段的結論進行推算。","文章最後一句提到老師決定每個月的第一個星期五都要舉辦這個活動，一年有 12 個月，因此一年會舉辦 12 次，故選 (A)。(B) 錯誤，他們通常是一起看電視；(C) 錯誤，多數學生覺得前幾個小時很痛苦（terrible）。")
]),
G("r11","g3","notice","Sunnyville Community Center: Winter Fun Programs",[
  "Welcome to our winter programs! We have great activities for everyone in the family. Please read the information below carefully before you join us.",
  "Little Chefs (Ages 6–8): Learn to make simple cookies and sandwiches. Every Saturday, 9:00 a.m. – 11:00 a.m. Price: $400 for 4 weeks. (Materials included)",
  "Digital Photography (Ages 13–16): Use your smartphone to take beautiful pictures. Every Sunday, 2:00 p.m. – 4:00 p.m. Price: $600 for 4 weeks. (Bring your own phone)",
  "Family Yoga (All ages): Relax and exercise with your parents or kids. Every Sunday, 10:00 a.m. – 11:00 a.m. Free for members, $100 per family for non-members.",
  "Notes:",
  "1. Register online or visit our office on the second floor before December 20.",
  "2. If you sign up for two classes, you can get a 10% discount.",
  "3. Maximum 12 people per class."
],[["register","報名、註冊"],["discount","折扣"],["maximum","最多、最大量"]],[
  Q("r11a","A 14-year-old boy wants to learn how to take better photos. Which program should he choose?",["Digital Photography.","Little Chefs.","Family Yoga.","Both Little Chefs and Family Yoga."],0,"注意男孩的年齡和想學的技能。","男孩14歲且想學拍照，符合 Digital Photography 的年齡限制（13-16歲）與課程內容。"),
  Q("r11b","How can a family join the morning exercise class without paying?",["They need to be members of the center.","They have to register before December 10.","They must bring their own yoga mats.","They should sign up for two classes."],0,"尋找關於早晨運動課程（Family Yoga）免費的條件。","文章提到 Family Yoga 是 Free for members（會員免費），因此他們必須是中心的會員才不用付錢。"),
  Q("r11c","What do we know from the notice?",["You can sign up for the classes on the internet.","The cooking class is held on Sunday afternoons.","The center will give a smartphone to every student.","You can find the office on the first floor."],0,"逐項比對文章結尾的注意事項（Notes）。","注意事項第一點提到 Register online（上網報名），換句話說就是可以在網路上報名（on the internet）。烹飪課是在週六早上；攝影課要自備手機；辦公室在二樓。")
]),
G("r12","g3","article","Three Messages",[
  "【Message 1】 From: Mr. Davis — To: Class 8B — Monday, 9:00 a.m.",
  "Dear students, our school trip to the City Museum is this Friday. Please remember to bring your lunch because the museum restaurant is closed for repairs. Also, the bus will leave at 8:30 a.m. Don't be late! We will be back at school by 3:30 p.m.",
  "【Message 2】 From: Kevin — To: Mom — Thursday, 7:00 p.m.",
  "Mom, I just remembered I need to bring lunch for tomorrow's museum trip. Mr. Davis said we can't buy food there. Can we go to the supermarket now to get some bread and fruit? Also, I need $150 for the museum ticket. I will pay you back from my pocket money.",
  "【Message 3】 From: Mom — To: Kevin — Thursday, 7:15 p.m.",
  "I'm still at the office and won't be home until 8:30 p.m. The supermarket will be closed then. Don't worry, I will make some beef sandwiches for you tomorrow morning. I will leave the ticket money on the kitchen table. Go to bed early!"
],[["repair","修理"],["pocket money","零用錢"]],[
  Q("r12a","Why did Mr. Davis write the first message?",["To tell the students what they need to know about the trip.","To ask the students to pay for the museum ticket.","To tell the students the museum is closed this Friday.","To ask the parents to make lunch for the students."],0,"閱讀第一則訊息，了解老師發布訊息的目的。","Mr. Davis 提醒學生要自己帶午餐、巴士出發時間等，這些都是校外教學前要知道的事（what they need to know）。"),
  Q("r12b","Why can't Kevin buy food at the museum?",["The place that sells food there is not open.","He does not have enough pocket money.","The teacher wants everyone to eat on the bus.","The food at the museum is too expensive."],0,"對照第一則與第二則訊息中關於食物的描述。","第一則訊息提到 the museum restaurant is closed for repairs（博物館餐廳關閉整修），因此賣食物的地方沒有營業。"),
  Q("r12c","What will Kevin's mom do for him?",["She will prepare food for his trip.","She will take him to the supermarket.","She will drive him to the museum.","She will buy a new lunchbox for him."],0,"閱讀第三則訊息，看媽媽最後答應幫 Kevin 解決什麼問題。","媽媽在訊息中說 I will make some beef sandwiches for you tomorrow morning，表示她會幫 Kevin 準備校外教學的食物。")
]),
G("r13","g3","notice","Movie Times — Star Cinema",[
  "Welcome to Star Cinema! We are happy to show the best movies in town. Please see our movie schedule for this month.",
  "Movie Schedule:",
  "- Happy Panda (Cartoon, 1 hour 30 minutes): 1:00 p.m. / 3:30 p.m.",
  "- Space Heroes (Action, 2 hours 10 minutes): 4:00 p.m. / 7:30 p.m.",
  "- Lost in Paris (Love story, 1 hour 45 minutes): 6:00 p.m. / 9:00 p.m.",
  "Ticket Prices:",
  "- Regular ticket: $280",
  "- Student ticket: Show your student card to save $30.",
  "- Wednesday Special: Everyone pays only $200! (Note: You cannot use your student card for a lower price on Wednesdays.)",
  "Snack Bar:",
  "Don't forget to visit our new snack bar before your movie starts! We sell hot dogs, popcorn, and drinks. If you buy two regular tickets, you can get a free large popcorn. Please remember that bringing your own food or drinks into the movie theater is not allowed. Enjoy your movie!"
],[["cartoon","卡通"],["action","動作片"],["regular","一般的"],["allowed","被允許的"]],[
  Q("r13a","Amy watches Space Heroes at 7:30 p.m. When will she leave the theater?",["At 9:40 p.m.","At 9:30 p.m.","At 9:10 p.m.","At 10:00 p.m."],0,"計算電影結束時間。","Amy 看 7:30 的 Space Heroes，片長 2 小時 10 分鐘，7:30 加上 2 小時 10 分鐘等於 9:40。"),
  Q("r13b","A boy wants to watch a movie on Thursday. He has a student card. How much does he have to pay?",["$250.","$280.","$200.","$170."],0,"計算星期四的學生票價。","一般票價是 280 元，學生出示學生證可折抵 30 元。星期四沒有特價，所以是 280 - 30 = 250 元。"),
  Q("r13c","Which movie takes the least amount of time to finish?",["Happy Panda.","Space Heroes.","Lost in Paris.","They all take the same time."],0,"比較三部電影的片長。","Happy Panda 片長 1 小時 30 分鐘（90分鐘），是三部電影中最短的。")
]),
G("r14","g3","article","My Favorite Place",[
  "When I was a little boy, my favorite place in the world was my Uncle Bob's fruit farm in Taitung. Every summer vacation, my parents drove me there, and I usually stayed for two wonderful weeks.",
  "Life on the farm was very different from my life in Taipei. I woke up early every morning to help Uncle Bob. We picked sweet mangoes from the trees and fed the hungry chickens. Sometimes, we even rode bicycles to a nearby river to catch fish. In the evening, my uncle and I sat outside the house. We listened to the bugs singing and looked at the beautiful stars. In the noisy city, the sky was never that dark, so I could never see so many stars.",
  "Now I am a junior high school student. I have a lot of homework and tests, so I don't have enough free time to visit the farm every summer. However, I still miss the delicious fruit and the quiet nights. I hope I can take a trip there again next year."
],[["farm","農場"],["mango","芒果"],["nearby","附近的"]],[
  Q("r14a","What is the writer mainly talking about in this reading?",["A great place he often visited in the past.","How to grow fruit in the country.","His busy life as a junior high school student.","Why he wants to move to Taipei."],0,"判斷文章主旨。","整篇文章都在回憶作者小時候最喜歡去的地方（叔叔的農場），因此選 (A)。"),
  Q("r14b","Which of the following activities did the writer NOT do with his uncle?",["Swim in the river.","Get fruit from the trees.","Give food to the animals.","Enjoy the night sky."],0,"找出文章中沒有提到的活動。","文章提到去河邊抓魚（catch fish），但沒有提到游泳。選項 (B)、(C)、(D) 分別對應文中的採芒果、餵雞和看星星。"),
  Q("r14c","Why did the writer stop visiting his uncle every summer?",["His schoolwork keeps him too busy.","His uncle's farm is no longer open.","He moved to a different city with his parents.","He got tired of eating the same fruit."],0,"尋找作者現在不去農場的原因。","第三段提到作者現在是國中生，有很多功課和考試，沒有足夠的空閒時間，故選 (A)。")
]),
G("r15","g3","dialogue","At the Train Station",[
  "David: Excuse me. I need to get to Hsinchu this morning. When is the next train?",
  "Clerk: Let me check. The next one is a local train leaving at 10:35. It stops at every station, so it takes about two hours and fifteen minutes.",
  "David: Oh, that's a bit too slow. I have a meeting at 12:30, and I want to have some time for lunch before that. Are there any faster trains?",
  "Clerk: Yes, we have an express train. It leaves at 10:45. It only stops at major stations, so the ride is just an hour and ten minutes.",
  "David: That sounds perfect. I'll have enough time to eat. I'll take the express train, please. One ticket.",
  "Clerk: Alright. That will be $180 for a single trip.",
  "David: Here's a $500 bill.",
  "Clerk: Here is your ticket and $320 change. The train will depart from Platform 3. Please hurry, you only have about 15 minutes before it leaves.",
  "David: Thank you very much!"
],[["local train","區間車"],["express train","自強號（快車）"],["platform","月台"]],[
  Q("r15a","Which train does the man decide to catch?",["The one that departs at a quarter to eleven.","The one that leaves at ten thirty-five.","The one that takes more than two hours.","The one that stops at every station."],0,"他選了哪一班車。","男子覺得 10:35 的普通車太慢，選了 10:45 出發的快車（a quarter to eleven）。"),
  Q("r15b","When will the man get to Hsinchu?",["Right before twelve o'clock.","At half past twelve.","At twenty past twelve.","A little after one o'clock."],0,"10:45 加上車程時間。","快車 10:45 出發，車程一小時十分鐘，抵達時間為 11:55，接近十二點（Right before twelve o'clock）。"),
  Q("r15c","What do we know from the conversation?",["The man will get on his train at Platform 3.","The man has to pay $320 for his train ticket.","The man plans to have lunch with the clerk.","The man has plenty of time to catch his train."],0,"對話最後提到的乘車資訊。","售票員提到火車將從第三月台（Platform 3）發車；車票是 $180（找零 $320）；男子只有約 15 分鐘可以趕車，時間不多。")
]),
G("r16","g3","article","Two Ads",[
  "【Ad 1】 Happy Bikes",
  "Do you want to enjoy the beautiful river views? Come to Happy Bikes! We have many kinds of bicycles for you.",
  "Prices: $50 for one hour, $200 for a whole day.",
  "Special offer: Rent a bike for a day, and you can get a free bottle of water!",
  "Business hours: 8:00 a.m. - 6:00 p.m.",
  "Note: Helmets are free to use. Please return the bikes before we close.",
  "【Ad 2】 Riverside Bikes",
  "Enjoy a wonderful weekend with your family! Riverside Bikes is your best choice.",
  "Prices: $40 for one hour, $250 for a full day.",
  "Business hours: 7:00 a.m. - 8:00 p.m.",
  "Note: Safety is important! Helmets are $20 each. If you rent our bikes for more than three hours, you don't need to pay for the helmets.",
  "【Scenario】",
  "Kelly and her brother want to ride bikes along the river this Saturday evening. They plan to start riding at 5:30 p.m. and finish at 7:30 p.m. They both need helmets for safety. They only have $200 with them, so they need to find a shop that fits their budget and time."
],[["rent","租"],["helmet","安全帽"],["budget","預算"]],[
  Q("r16a","Which bike shop will Kelly and her brother choose, and why?",["Riverside Bikes, because the other shop will be closed before they finish.","Happy Bikes, because they don't have enough money for Riverside Bikes.","Happy Bikes, because they can get free bottles of water there.","Riverside Bikes, because they can get free helmets for their trip."],0,"注意他們騎車的時間。","他們預計騎到晚上 7:30，但 Happy Bikes 下午 6:00 就關門了，所以只能選營業到晚上 8:00 的 Riverside Bikes。"),
  Q("r16b","How much money will they spend at the shop they choose?",["Exactly all the money they have.","Less than one hundred and fifty dollars.","More money than they bring with them.","One hundred and sixty dollars."],0,"計算 Riverside Bikes 兩台腳踏車兩小時加上兩頂安全帽的費用。","Riverside Bikes 一小時 $40，兩人騎兩小時共 $160；安全帽一頂 $20，兩頂共 $40（未滿三小時需付費）。總計 $200，剛好是他們帶的全部金額（$200）。"),
  Q("r16c","What can we learn about Happy Bikes from the reading?",["People don't have to pay extra money to protect their heads.","It is a better choice for people who want to ride at night.","It costs two hundred and fifty dollars to rent a bike for a day.","Everyone who rents a bike there can get a free drink."],0,"看第一則廣告的安全帽規定。","Happy Bikes 的安全帽是免費提供的（Helmets are free to use），也就是不需要額外付費保護頭部。(D) 只有租一整天（for a day）才有免費的水。")
]),
G("r17","g3","article","An Email from Japan",[
  "Hi Wendy,",
  "How are you doing in Taiwan? I have been in Osaka for ten days now. The weather here is a bit colder than in Taipei, but I really love it. My host family is very sweet and helpful. The father works at a restaurant, so he is great at cooking. Every night, he makes different kinds of delicious meals for us. My favorite is okonomiyaki, which is a yummy Japanese pancake with meat and vegetables inside.",
  "Because my Japanese is still not very good, I often have to use my hands to make people understand me. Yesterday afternoon, I wanted to take a train to visit a famous museum. However, I didn't know how to buy a ticket from the machine. Luckily, a high school girl saw me and showed me what to do. People in this city are so nice!",
  "I will fly back home next Sunday, October 20. I bought a cute cup for you. We can have coffee together soon!",
  "Best,",
  "Ruby"
],[["host family","寄宿家庭"],["machine","機器"]],[
  Q("r17a","What do we know about Wendy?",["She lives in Taiwan.","She works at a restaurant in Osaka.","She is a high school student.","She is traveling in Japan with Ruby."],0,"從信件開頭的問候語推論。","Ruby 在信件開頭問候「How are you doing in Taiwan?」，並在結尾說回國後要一起喝咖啡，可推論 Wendy 住在台灣。"),
  Q("r17b","What does the host father do for a living?",["He makes food for people.","He sells train tickets.","He teaches Japanese.","He works at a museum."],0,"尋找關於 host father 職業的描述。","文章提到「The father works at a restaurant, so he is great at cooking.」，在餐廳工作且擅長烹飪，也就是為人們製作食物。"),
  Q("r17c","How did Ruby get her train ticket yesterday?",["Someone helped her use the machine.","She bought it at the museum.","Her host family got it for her.","She used her hands to ask a clerk."],0,"尋找 Yesterday afternoon 發生的事。","Ruby 不知道怎麼操作售票機，幸好有一位女高中生看到並教她怎麼做（a high school girl saw me and showed me what to do），故選有人幫她操作機器。")
]),
G("r18","g3","notice","School Notice: Clean-up Day",[
  "【Text 1】",
  "Dear Students,",
  "Next Wednesday, May 14, is our school's Spring Clean-up Day. We want to make our school a beautiful place before the school anniversary celebration on Friday. There will be no regular classes in the afternoon.",
  "1:00–2:30 p.m.: Everyone must clean their own classrooms and the hallways outside.",
  "2:30–3:30 p.m.: Grade 7 students will work in the school garden. Grade 8 and 9 students will pick up trash on the sports field.",
  "Please bring your own rags and wear old clothes. Do not wear your school uniforms because they might get dirty. Students who finish all their work can leave school at 3:30 p.m.",
  "【Text 2】",
  "Hi Class,",
  "Remember to follow the school notice for tomorrow's Clean-up Day. After we finish cleaning our classroom at 2:30 p.m., we will meet outside the gym. From there, we will walk to our next cleaning area together. Also, don't forget to bring some water. It will be a hot afternoon!",
  "Mr. Davis (Grade 8 Teacher)"
],[["anniversary","週年紀念"],["regular","正規的"],["hallway","走廊"],["rag","抹布"],["uniform","制服"]],[
  Q("r18a","Why are the students cleaning the school on May 14?",["Because a special school event is coming.","Because the school is having a birthday party that day.","Because they don't want to have regular classes.","Because the teachers asked them to wear old clothes."],0,"閱讀 Text 1 第一段的說明。","公告提到「We want to make our school a beautiful place before the school anniversary celebration on Friday.」，是為了週五的校慶（特別活動）做準備。校慶並非在打掃當天（週三）。"),
  Q("r18b","Where will Mr. Davis's students be at 3:00 p.m.?",["On the sports field.","In the school garden.","Inside the gym.","In their classroom."],0,"結合 Text 1 和 Text 2 的時間與年級資訊推論。","Mr. Davis 是八年級老師，根據 Text 1，八年級學生在 2:30–3:30 p.m. 要在運動場（sports field）撿垃圾。3:00 p.m. 介於這個時段內。"),
  Q("r18c","What should the students in Mr. Davis's class wear tomorrow afternoon?",["Clothes they don't mind getting dirty.","Their school uniforms.","Sports clothes for the gym.","Beautiful clothes for a party."],0,"閱讀 Text 1 最後一段關於服裝的規定。","公告要求學生「wear old clothes. Do not wear your school uniforms because they might get dirty」，換句話說就是要穿不怕弄髒的舊衣服。")
]),
G("r19","g3","article","The Kind Bus Driver",[
  "Every morning, Mr. Tsai drives the No. 18 bus from the train station to City High School. He starts his work at 6:00 a.m. and finishes at 2:00 p.m. Many students and office workers take his bus. He always greets them with a warm smile and a cheerful \"Good morning!\"",
  "Last Tuesday, it was raining heavily. An old man got on the bus at 7:30 a.m. He looked very cold and was shaking because he didn't have an umbrella. Mr. Tsai stopped the bus safely, took off his own jacket, and gave it to the old man. A high school student saw this, took a picture, and shared it on a popular website.",
  "By Friday, more than fifty thousand people had seen the picture online, and on that day a local reporter came to interview him. However, Mr. Tsai didn't think he was a hero. He just smiled and said, \"I only helped someone in need. It's not a big deal.\""
],[["greet","打招呼"],["interview","採訪"],["hero","英雄"]],[
  Q("r19a","What did Mr. Tsai do for the old man?",["He shared his warm clothing with him.","He bought a new umbrella for him.","He took a picture of him on the bus.","He drove him to the hospital safely."],0,"閱讀第二段，注意司機看到老先生發抖時做了什麼。","文章提到司機脫下自己的外套（jacket）給老先生，選項(A)「與他分享保暖衣物」是換句話說，故選(A)。(B) 買傘、(D) 載去醫院，文章都沒有提到；(C) 拍照的是一位高中生，不是蔡先生。"),
  Q("r19b","When did the reporter go to ask Mr. Tsai questions?",["Three days after he helped the old man.","On the day it rained heavily.","Before the student shared the picture.","Right after he finished work on Tuesday."],0,"找出老先生搭車的星期幾，以及記者來採訪的星期幾，計算相隔天數。","文章提到老先生是在上週二（Last Tuesday）搭車，而記者是在週五（Friday）來採訪，中間相隔三天，故選(A)。"),
  Q("r19c","What can we learn about Mr. Tsai from the reading?",["He doesn't think he did anything special.","He hopes to become famous on the Internet.","He only helps people he knows very well.","He enjoys being interviewed by reporters."],0,"閱讀文章最後一段司機說的話。","司機最後說「我只是幫助需要幫助的人。這沒什麼大不了的（It's not a big deal.）」，代表他不覺得自己做了什麼特別的事，故選(A)。")
]),

/* ---------- 寫作一・句子改寫 ---------- */
RW("w16","g4","Jenny can swim very well.","改成疑問句","Can Jenny",["Can Jenny swim very well?"],"助動詞移到句首。","Can + 主詞 + 原形動詞？"),
RW("w17","g4","They are playing volleyball in the gym.","改成否定句","They",["They {are not|aren't} playing volleyball in the gym."],"be 動詞後加 not。","They are not (aren't) playing volleyball in the gym."),
RW("w18","g4","Kevin washes his father's car every Sunday.","把 every Sunday 改成 last Sunday","Kevin",["Kevin washed his father's car last Sunday."],"last Sunday → 過去式。","washes → washed。"),
RW("w19","g4","I will visit my grandparents this weekend.","用 be going to 改寫","I",["I am going to visit my grandparents this weekend.","I'm going to visit my grandparents this weekend."],"will = be going to。","I am going to visit ...。"),
RW("w20","g4","My mother bought a new bike.","針對劃線部分（a new bike）改成疑問句","What",["What did {your|my} mother buy?"],"What + did + 主詞 + 原形動詞？","問「買了什麼」→ What did your mother buy?（my 改成 your）"),
RW("w21","g4","The story is very interesting.","改成感嘆句","What",["What an interesting story {it is|this is|}!"],"What + a/an + 形容詞 + 名詞 + 主詞 + 動詞！","What an interesting story (it is)!"),
RW("w22","g4","Tom is 160 cm tall. Ben is 160 cm tall, too.","用 as ... as 改寫成一句","Tom",["Tom is as tall as Ben{ is|}."],"as + 原級 + as。","兩人一樣高 → Tom is as tall as Ben."),
RW("w23","g4","Somebody stole my bike.","改成被動語態","My bike",["My bike {was|got} stolen{ by somebody| by someone|}."],"be + p.p.（steal-stole-stolen）","My bike was stolen (by somebody)."),
RW("w24","g4","Please close the window.","改成否定的祈使句","Please",["Please {don't|do not} close the window."],"Don't + 原形動詞。","Please don't close the window."),
RW("w25","g4","Lisa has two brothers.","改成疑問句","Does Lisa",["Does Lisa have two brothers?"],"has 變回原形 have。","Does Lisa have two brothers?"),
RW("w26","g4","He finished his homework.","加上 already 改成現在完成式","He",["He has already finished his homework.","He's already finished his homework.","He {has |'s }finished his homework already."],"has + already + p.p.","He has already finished his homework."),
RW("w27","g4","It is cold today.","改成附加問句","It is cold today,",["It is cold today, isn't it?"],"肯定句 → 否定的附加問句。","It is cold today, isn't it?"),

/* ---------- 寫作一・句子合併 ---------- */
RW("m13","g5",["I was tired.","I went to bed early."],"用 because 合併","I went to bed early",["I went to bed early because I was tired."],"結果 + because + 原因。","I went to bed early because I was tired."),
RW("m14","g5",["Sam likes math.","Sam doesn't like English."],"用 but 合併","Sam likes math",["Sam likes math{,|} but {he|Sam} {doesn't|does not} like English.","Sam likes math{,|} but {doesn't like|does not like|not} English."],"相反的事用 but。","Sam likes math, but he doesn't like English."),
RW("m15","g5",["The girl is my sister.","The girl is singing on the stage."],"用 who 合併","The girl",["The girl {who|that} is singing on the stage is my sister.","The girl {who|that} is my sister is singing on the stage."],"關係代名詞 who 修飾 the girl。","The girl who is singing on the stage is my sister."),
RW("m16","g5",["I got home.","My dog ran to me."],"用 When 合併","When",["When I got home, my dog ran to me."],"When + 子句, 主要子句。","When I got home, my dog ran to me."),
RW("m17","g5",["You can drink tea.","You can drink coffee."],"用 or 合併","You can drink",["You can drink {either |}tea or coffee.","You can drink {either |}coffee or tea."],"二選一用 or。","You can drink tea or coffee."),
RW("m18","g5",["This is the book.","I bought the book yesterday."],"用 that 合併","This is the book",["This is the book {that|which} I bought yesterday.","This is the book I bought yesterday."],"that 代替 the book。","This is the book that I bought yesterday."),
RW("m19","g5",["Mary didn't go to the party.","Joe didn't go to the party."],"用 Neither ... nor ... 合併","Neither",["Neither Mary nor Joe went to the party.","Neither Joe nor Mary went to the party."],"Neither A nor B + 肯定動詞。","Neither Mary nor Joe went to the party.（went 是肯定形）"),
RW("m20","g5",["The box is very heavy.","I can't carry it."],"用 too ... to ... 合併","The box is",["The box is too heavy for me to carry.","The box is too heavy to carry."],"too + 形容詞 + to + 動詞。","The box is too heavy (for me) to carry."),
RW("m21","g5",["Do you know?","Where does Andy live?"],"合併成一句（間接問句）","Do you know",["Do you know where Andy lives?"],"疑問詞 + 主詞 + 動詞。","間接問句：Do you know where Andy lives?（does 去掉，live 加 s）"),
RW("m22","g5",["Finish your homework.","Then you can watch TV."],"用 after 合併","You can watch TV",["You can watch TV after you {finish|have finished} your homework.","You can watch TV after finishing your homework."],"after + 子句。","You can watch TV after you finish your homework."),
RW("m23","g5",["It is fun.","We play cards with friends."],"用 It is ... to ... 合併","It is fun",["It is fun {for us |}to play cards with {our |}friends."],"It is + 形容詞 + to + 原形動詞。","It is fun to play cards with friends."),
RW("m24","g5",["Linda studied hard.","Linda passed the test."],"用 so 合併","Linda studied hard",["Linda studied hard{,|} so she passed the test.","Linda studied hard{,|} so Linda passed the test."],"原因 + so + 結果。","Linda studied hard, so she passed the test."),

/* ---------- 寫作一・重組 ---------- */
R("o13","g6","",["I","have never","been","to","Japan."],"have never been to = 從沒去過。","I have never been to Japan."),
R("o14","g6","",["Would you","like","something","to drink?"],"something + to V。","Would you like something to drink?"),
R("o15","g6","",["It","is","dangerous","to swim","in the river."],"It is + 形容詞 + to V。","It is dangerous to swim in the river."),
R("o16","g6","",["What","were you","doing","at nine","last night?"],"過去進行式疑問句。","What were you doing at nine last night?"),
R("o17","g6","",["My father","is","the tallest","person","in my family."],"the + 最高級 + in ...","My father is the tallest person in my family."),
R("o18","g6","",["Do you","know","when","the train","leaves?"],"間接問句：when + 主詞 + 動詞。","Do you know when the train leaves?"),
R("o19","g6","",["She","spends","two hours","practicing","the piano every day."],"spend + 時間 + V-ing。","She spends two hours practicing the piano every day."),
R("o20","g6","",["The man","who","lives","next door","is a police officer."],"關係代名詞子句放在 the man 後面。","The man who lives next door is a police officer."),
R("o21","g6","",["Remember","to bring","your","umbrella","tomorrow."],"Remember to V = 記得去做。","Remember to bring your umbrella tomorrow."),
R("o22","g6","",["How many","students","are there","in","your class?"],"How many + 複數名詞 + are there ...?","How many students are there in your class?"),
R("o23","g6","",["We","were","watching TV","when","the phone rang."],"過去進行式 + when + 過去式。","We were watching TV when the phone rang."),
R("o24","g6","",["This","is","the most","beautiful","beach I have ever seen."],"the most + 形容詞 + 名詞 + I have ever seen。","This is the most beautiful beach I have ever seen."),

/* ---------- 寫作二・段落寫作 ---------- */
ES("e05","g7","請根據下面三格提示，寫一篇約 50 字的短文，描述 Kevin 發生了什麼事。",
  ["Kevin plays soccer in the park and kicks the ball too hard.","The ball breaks a window of a house.","Kevin says sorry to the owner and helps clean up."],
  ["kick","break","window","say sorry"],
  "Last Saturday, Kevin played soccer with his friends in the park. He kicked the ball too hard, and it flew into a house. It broke a window! Kevin was very scared, but he knocked on the door and said sorry to the owner. Then he helped clean up the broken glass. The owner was happy that Kevin was honest.",
  "照 1→2→3 的順序寫，用過去式。","重點：過去式（kicked, broke, said, helped）、用 and / but / then 連接；結尾可以寫心情或結果。"),
ES("e06","g7","請根據下面三格提示，寫一篇約 50 字的短文，描述 Lisa 和好朋友 Mia 之間發生的事。",
    ["During P.E. class, Lisa falls down and hurts her leg.","Her best friend Mia helps her walk to the nurse's office.","The next day, Lisa gives Mia a thank-you card."],
    ["fell down","hurt","nurse's office","thank-you card"],
    "Last Monday, Lisa fell down during P.E. class and hurt her leg. It was very painful, and she couldn't walk well. Her best friend Mia helped her walk to the nurse's office. The next day, Lisa made a thank-you card and gave it to Mia. Mia was very happy. They are really good friends.",
    "照 1→2→3 的順序寫，故事發生在過去。","重點：用過去式（fell, hurt, helped, gave）；用 The next day 交代時間，最後一句可以寫感想。"),
ES("e07","g7","請根據下面三格提示，寫一篇約 50 字的短文，描述 Mia 參加歌唱比賽的經過。",
  ["Mia sees a poster about a singing contest at school.","Mia practices singing at home every night.","Mia wins first prize at the contest and holds a trophy."],
  ["poster","contest","practice","win"],
  "One day, Mia saw a poster about a singing contest at school. She loves singing, so she decided to join it. Every night after dinner, she practiced singing at home for an hour. Her family listened and gave her advice. On the day of the contest, Mia sang very well. In the end, she won first prize. She was so happy!",
  "照圖的順序寫，故事用過去式。","重點：過去式（saw, practiced, sang, won）、用 so / In the end 把故事串起來。"),
ES("e08","g7","請根據下面三格提示，寫一篇約 50 字的短文，描述 Kevin 一家人的花蓮之旅。",
    ["Kevin and his parents take the train to Hualien.","They ride bikes along the beach and look at the blue sea.","Suddenly it starts to rain, so they go into a small cafe and drink hot chocolate."],
    ["take the train","ride bikes","suddenly","hot chocolate"],
    "Last summer, Kevin and his parents took the train to Hualien. They rode bikes along the beach and looked at the beautiful blue sea. Suddenly, it started to rain, so they went into a small cafe and drank hot chocolate there. Kevin thought the trip was fun, and he wants to go to Hualien again.",
    "照 1→2→3 的順序寫，用 suddenly / so 把事情接起來。","重點：用過去式（took, rode, started, drank）；第三格用 Suddenly 和 so 交代「下雨所以進咖啡店」的因果。"),

/* ---------- 2026-10-24 新增：聽力一・看圖辨義（依官方題型：一張圖，題目與三個選項都用聽的；加入時鐘、標誌、數量、位置比較等生活應用題） ---------- */
L("l113","l1",1,["Where is the clock?"],["It is above the sofa.","It is above the TV.","It is next to the lamp."],1,"注意聽 above、next to。","時鐘掛在電視上方 → (B)；沙發上方掛的是一幅畫，檯燈旁邊沒有時鐘。","A living room wall. A round clock hangs on the wall above a TV. A framed picture of mountains hangs on the wall above a sofa. A tall floor lamp stands next to the sofa. Only one clock in the picture."),
L("l114","l1",1,["How many boxes of milk are in the cart?"],["There are three.","There is only one.","There are four."],0,"數一數推車「裡面」牛奶的數量。","推車裡剛好有三盒牛奶，所以選項 (A) 正確。選項 (B) 錯誤，推車裡只有一個的是那袋麵包，不是牛奶；選項 (C) 數量不符。","A supermarket aisle. A woman is pushing a shopping cart with both hands. Inside the shopping cart, there are exactly three boxes of milk standing in a row and one bag of sliced bread."),
L("l115","l1",1,["What are the two boys doing?"],["They are building something with sand.","They are buying ice cream.","They are reading on a towel."],0,"先找到兩個男孩。","兩個男孩在堆沙堡 → (A)。在看書的是躺在毛巾上的女孩，賣冰淇淋的攤子前沒有人在買。","A sunny beach. Two boys in T-shirts and shorts are kneeling on the sand building a sand castle together. Nearby, a girl in a T-shirt is lying on a beach towel reading a book. Farther away, a man is selling ice cream from a small cart. Nobody is in the water."),
L("l116","l1",1,["What is TRUE about the picture?"],["The cat is sleeping on the sofa.","The dog is resting on the sofa.","The boy is playing with the animals."],1,"仔細聽每隻動物和人的位置。","圖中狗在沙發上休息，故 (B) 正確。貓趴在桌子底下，不在沙發上，也沒有在睡覺，故 (A) 錯誤；男孩在看電視，沒有和動物玩，故 (C) 錯誤。","A living room. A boy is sitting on a chair watching TV. A dog is sleeping on a sofa. A cat is hiding under a small table."),
L("l117","l1",1,["What is the man doing?"],["He is cooking dinner.","He is drying the plates.","He is cleaning the dishes."],2,"觀察男人和女孩分別在做什麼動作。","男人在水槽洗碗（cleaning the dishes），故 (C) 正確。女人在煮飯，故 (A) 錯誤；女孩在擦乾盤子，故 (B) 錯誤。","A kitchen. A man is standing at the sink washing dishes. A young girl next to him is drying a plate with a towel. A woman is cooking at the stove behind them."),
L("l118","l1",1,["What is TRUE about the picture?"],["The people are waiting in the rain.","The woman is wearing a raincoat.","Both people are holding umbrellas."],0,"注意看兩人的裝備和天氣狀況。","圖中正在下雨，兩人在等車，故 (A) 正確。穿雨衣的是男人，女人撐傘，故 (B) 錯誤；只有女人撐傘，故 (C) 錯誤。","A bus stop. It is raining. Two people are standing there. A woman is holding an open umbrella. A man next to her is wearing a raincoat but has no umbrella. A bus is arriving from the right side."),
L("l119","l1",1,["What is the woman at the counter doing?"],["She is writing on an envelope.","She is holding a box in line.","She is paying the clerk."],2,"注意 at the counter。","櫃台前的女士正在付錢給職員 → (C)。拿箱子排隊的是她後面的男子，在信封上寫字的是旁邊的老先生。","Inside a post office. A woman standing at the counter is handing money to a clerk behind the counter. Behind her, a man is waiting in line holding a box. At a small table on the side, an old man is writing on an envelope."),
L("l120","l1",1,["Where is the trash can?"],["It is next to the computer.","It is on the chair.","It is on the floor under the desk."],2,"仔細看垃圾桶的位置。","垃圾桶放在書桌底下的地板上，故 (C) 正確。電腦旁邊是杯子，故 (A) 錯誤；椅子上沒有東西，故 (B) 錯誤。","An office desk. A computer and a coffee cup are on the desk. An empty chair is in front of the desk. A trash can is on the floor under the desk."),
L("l121","l1",1,["What is the woman doing?"],["She is bringing some drinks.","She is deciding what to eat.","She is eating her meal."],1,"觀察女人手上的東西和動作。","女人正在看菜單，也就是在決定要吃什麼，故 (B) 正確。拿飲料過來的是服務生，故 (A) 錯誤；正在吃東西的是對面的男人，故 (C) 錯誤。","A restaurant table. A woman is sitting and reading a menu. A man across from her is eating a bowl of noodles. A waiter is walking toward them carrying two glasses of water."),
L("l122","l1",1,["What is TRUE about the picture?"],["The glass is full of juice.","There is a bottle of juice on the table.","Someone has finished the cake."],1,"仔細看桌上杯子、瓶子和蛋糕的狀態。","圖中桌上有一瓶果汁，因此 (B) 正確。(A) 錯在玻璃杯是空的，果汁在瓶子裡；(C) 錯在蛋糕只少了一塊，並未吃完。","A kitchen table. On the table, there is an empty glass, a bottle full of juice, and a plate with a half-eaten cake."),
L("l123","l1",1,["What is TRUE about the picture?"],["The boy is looking at his watch.","The woman is sitting on a suitcase.","The boy is eating a banana."],2,"把人和動作對好。","男孩坐在行李箱上吃香蕉 → (C)。看手錶的是女士，坐在行李箱上的是男孩。","A train station platform. A train is arriving on the left. A woman is standing and looking at her wristwatch. A boy is sitting on a suitcase eating a banana. There is no text on the train or the platform."),
L("l124","l1",1,["What is the girl doing?"],["She is drawing a picture on the floor.","She is reading a newspaper on the sofa.","She is watching TV with her father."],0,"注意女孩的位置和她手上的動作。","圖中女孩坐在沙發前面的地板上畫畫，因此 (A) 正確。(B) 錯在坐在沙發上看報紙的是爸爸；(C) 錯在電視是關著的，兩人都沒有在看電視。","A living room. A father is sitting on the sofa reading a newspaper. In front of the sofa, a young girl is sitting on the floor drawing on a piece of paper. The TV in the room is turned off."),
L("l125","l1",1,["What is TRUE about the picture?"],["The man is buying some milk.","There is some fruit in the shopping cart.","The woman is pushing the shopping cart."],1,"觀察男人和女人分別在做什麼，以及購物車裡有什麼。","圖中男人的購物車裡裝著蘋果和香蕉，因此 (B) 正確。(A) 錯在拿牛奶的是女人；(C) 錯在推購物車的是男人。","A supermarket scene. A man is pushing a shopping cart that contains some apples and bananas. Nearby, a woman is standing in front of a shelf holding a bottle of milk."),

/* ---------- 2026-10-24 新增：聽力四・短文聽解（依官方題型：聽一段公告或短文，從三張圖選一張；加入廣播、通知等生活情境） ---------- */
L("l413","l4",4,["Attention, all passengers. Flight 302 to Tokyo is now boarding at Gate 12. Please have your passport and ticket ready in your hand. You can enjoy movies and snacks during the flight. Thank you.","Where would you probably hear this?"],["火車站","機場","電影院"],1,"聽關鍵字 Flight（班機）、Gate（登機門）和 passport（護照）。","廣播提到了 Flight（班機）、Gate（登機門）和 passport（護照），這些都是搭飛機時會聽到的詞彙，故場景最可能在機場 (B)。雖然提到看電影，但那是在飛機上可以做的事。","Panel A: a train station platform with a train. Panel B: an airport departure gate with an airplane visible through a big window. Panel C: rows of seats facing a big screen in a movie theater."),
L("l414","l4",4,["Good afternoon, shoppers. Today only, all of our summer T-shirts are half price. You can easily find them on the second floor. They are right next to the sports shoes, and across from the hats. Do not miss this great deal before we close!","What is on sale today?"],["T 恤","鞋子","帽子"],0,"注意聽 half price（半價）和 on sale（特價）對應的商品。","廣播提到今天所有的 T 恤都半價（half price），也就是特價中，故選 (A)。鞋子和帽子只是用來標示 T 恤所在的位置。","Panel A: T-shirts folded on a store shelf. Panel B: pairs of shoes on a store shelf. Panel C: caps and hats hanging on a store wall."),
L("l415","l4",4,["Good morning! Here is the weather report for the weekend. On Saturday, it will be bright and sunny, a perfect day for the beach. However, things will change on Sunday. We won't see any snow, but please stay inside because of the heavy rain and strong wind.","What will the weather be like on Sunday?"],["晴朗炎熱","颳大風、下大雨","下雪"],1,"注意聽星期六和星期日天氣的不同，並留意轉折詞 However。","廣播提到星期六是豔陽天（A），星期日不會下雪（C），而是會有大雨和強風，故選 (B)。","Panel A: a bright sun over a beach. Panel B: strong wind and heavy rain bending a tree. Panel C: snow falling on a snowy street."),
L("l416","l4",4,["Attention, students. Tomorrow is our trip to the science museum. The museum provides food, so you don't need a lunch box. Also, please leave your cameras at home. Just remember to pack a notebook and a pen to write down what you learn.","What must the students bring for the field trip?"],["便當","筆記本和筆","相機"],1,"注意聽 don't need, leave... at home 和 remember to pack 等關鍵字。","老師提醒博物館會提供食物，不需要帶便當（A），相機要留在家裡（C），只需要帶筆記本和筆，故選 (B)。","Panel A: a lunch box with rice and vegetables. Panel B: a notebook and a pen. Panel C: a camera."),
L("l417","l4",4,["Hello, I am Jenny. Many of my friends have only three or four people in their families, but my home is much noisier. I live with my parents, my two brothers, and my dear grandmother. We always have a great time eating dinner together.","Which picture shows Jenny's family?"],["六個人的家庭","四個人的家庭","三個人的家庭"],0,"仔細聽講者提到自己的家庭成員有哪些人，並計算總人數。","Jenny 說朋友多半是三或四人家庭（B、C），但她和父母、兩個兄弟及奶奶同住，加上她自己總共是六個人，故選 (A)。","Panel A: a family of six standing together: a father, a mother, two boys, a grandmother and a girl. Panel B: a family of four: a father, a mother, a boy and a girl. Panel C: a family of three: a father, a mother and a girl."),
L("l418","l4",4,["Welcome to the sports center. We are sorry to tell you that the swimming pool is closed for cleaning this morning. Also, the tennis courts are full right now. However, the gym is still open, and everyone can use the machines there.","What can people do at the sports center right now?"],["游泳","打網球","在健身房運動"],2,"留意 closed（關閉）和 full（客滿）等字眼，找出目前仍然開放的設施。","廣播提到游泳池正在打掃（A），網球場目前客滿（B），只有健身房的器材仍開放使用，故選 (C)。","Panel A: people swimming in a pool. Panel B: two people playing tennis. Panel C: people exercising on machines in a gym."),
L("l419","l4",4,["My grandfather is very active. He doesn't like to sit around playing chess, and he thinks fishing by the river is too boring. Instead, he goes to the park every morning to practice tai chi with a group of his old friends.","What does the speaker's grandfather do in the morning?"],["打太極拳","下棋","釣魚"],0,"注意聽 doesn't like 和 too boring 等反面表述，找出爺爺真正從事的活動。","講者提到爺爺不喜歡坐著下棋（B），也覺得釣魚太無聊（C），他每天早上會去公園和朋友一起打太極拳，故選 (A)。","Panel A: a group of old men doing tai chi together in a park. Panel B: two old men playing chess at a table. Panel C: an old man fishing alone by a river."),
L("l420","l4",4,["Good evening. Thank you for shopping at City Market. If you still need school supplies, or fruit for a friend in the hospital, please get them now. We are closing in ten minutes. Please bring your shopping carts to the checkout now.","Where is this announcement being made?"],["學校","醫院","超市"],2,"聽關鍵字 shopping carts（購物車）和 checkout（結帳櫃台）。","廣播中雖然提到學校用品（A）和住院的朋友（B），但這是提醒顧客趕快買齊物品。關鍵字「購物車」和「結帳櫃台」顯示這是在超市，故選 (C)。","Panel A: a classroom with students and a teacher. Panel B: a hospital hallway with a nurse and a patient in a wheelchair. Panel C: a supermarket checkout with a shopping cart."),
L("l421","l4",4,["Last weekend, my friends and I visited the beach. We wanted to go swimming, but the water was too cold. We didn't know how to surf, either. So, we decided to rent some bicycles and ride along the beautiful coast instead.","What did the speaker and his friends do?"],["游泳","沿著海岸騎腳踏車","衝浪"],1,"注意聽轉折詞 but 和 instead，找出他們最後決定的活動。","講者提到原本想游泳但水太冷（A），也不會衝浪（C），最後決定租腳踏車沿著海岸騎，故選 (B)。","Panel A: young people swimming in the sea. Panel B: young people riding bicycles on a road along the coast. Panel C: a person surfing on a big wave."),
L("l422","l4",4,["Hi, Mom. I finished all my homework at home earlier today. I didn't go to play basketball at school. Instead, I'm at Amy's house right now. We are busy making a cake for our teacher's birthday tomorrow. I'll be back by six.","What is the speaker doing now?"],["和朋友一起做蛋糕","在家寫功課","在學校打球"],0,"注意聽轉折詞 Instead 以及 right now 後面的動作。","說話者提到她已經寫完功課（homework），也沒有去學校打籃球（play basketball），現在（right now）正在 Amy 家一起做蛋糕（making a cake），故選 (A)。","Panel A: two girls making a cake together in a kitchen. Panel B: a girl doing homework alone at her desk at home. Panel C: students playing basketball at school."),
L("l423","l4",4,["Good evening, everyone. The weather report says a strong typhoon is coming. Therefore, there will be no classes tomorrow. You cannot go to school or play at the beach. Please stay inside your house and keep the windows closed to stay safe.","What will the students do tomorrow?"],["去上學","去海邊","待在家"],2,"先聽明天會不會上課，再聽最後一句要大家怎麼做。","廣播提到因為颱風明天停課（no classes），不能去學校或海邊，並要求大家待在室內（stay inside your house），故選 (C)。","Panel A: students walking into a school gate. Panel B: children playing at the beach. Panel C: a child at home looking out of a window at a storm with heavy rain and wind."),
L("l424","l4",4,["Excuse me, I'm looking for my umbrella. I didn't bring my small folding umbrella today, and it's not the one with polka dots. Mine is a long, black umbrella with a white handle. I think I left it on the bus this morning.","Which is the speaker's umbrella?"],["白色的短傘","有圓點的雨傘","黑色長傘、白色把手"],2,"注意聽說話者用否定詞排除的特徵，以及最後確認的雨傘樣式。","說話者表示今天沒帶折疊傘（small folding umbrella），也不是圓點的（polka dots），她的是長型、黑色且有白色把手（long, black umbrella with a white handle），故選 (C)。","Panel A: a small folded umbrella. Panel B: an open umbrella covered with polka dots. Panel C: a long closed umbrella that is dark black with a white curved handle."),
L("l425","l4",4,["Welcome to our school's sports day! We have many fun games today. In the morning, you can watch the running races and the long jump. Then, in the afternoon, we will have the big tug-of-war game between the classes. Don't miss it!","What will the students do in the afternoon?"],["賽跑","跳遠","拔河"],2,"仔細區分上午（in the morning）和下午（in the afternoon）分別有哪些活動。","廣播中提到上午有賽跑（running races）和跳遠（long jump），而下午的活動是班際拔河比賽（tug-of-war），故選 (C)。","Panel A: students running a race on a school track. Panel B: a student doing the long jump into a sand pit. Panel C: two teams of students pulling a long rope in a tug-of-war."),

);
listenImages(b);
/* 新的看圖寫作題插圖 */
Object.assign(GEPT_IMAGES, { e05: "img/gept-e05.png", e06: "img/gept-e06.png", e07: "img/gept-e07.png", e08: "img/gept-e08.png" });
b.items.forEach(it => { if (GEPT_IMAGES[it.id]) it.img = GEPT_IMAGES[it.id]; });
})();

/* ===== 全民英檢 初級：口說練習（原創，照 LTTC 官方題型；作答畫面在 geptspeak.js）
   口說一・複誦（播兩次後跟著唸）、口說二・朗讀句子與短文（5 句＋短文＝6 題，看 1 分鐘、唸 1 分鐘）、口說三・回答問題（播兩次、答 15 秒） ===== */
(() => {
const b = bank("gept-e");
b.range = "GEPT Elementary 聽力＋閱讀＋寫作＋口說";
b.note = "依 2021 年起的新題型自編練習題：聽力＝看圖辨義、問答、簡短對話、短文聽解；閱讀＝詞彙、段落填空、閱讀理解；寫作＝句子改寫、句子合併、重組、段落寫作；口說＝複誦、朗讀句子與短文、回答問題。選「正式模擬卷」可以考四份照正式考試題數和時間出的完整考卷。";
Object.assign(b.tags, { s1: "口說一・複誦", s2: "口說二・朗讀句子與短文", s3: "口說三・回答問題" });
b.exams.push({ name: "口說測驗", tags: ["s1", "s2", "s3"] });
b.mock.push(["s1", 5], ["s2", 1], ["s3", 7]);
b.items.push(

/* ---------- 口說一・複誦 ---------- */
GS1("sr01","s1","Could you tell me where the post office is?"),
GS1("sr02","s1","I usually take the bus to school."),
GS1("sr03","s1","Don't forget to bring your umbrella tomorrow."),
GS1("sr04","s1","My brother is two years older than me."),
GS1("sr05","s1","What time does the next train leave?"),
GS1("sr06","s1","We had a great time at the beach last weekend."),
GS1("sr07","s1","Please turn off the lights when you leave."),
GS1("sr08","s1","How much are these red apples?"),
GS1("sr09","s1","She has been learning the piano since she was six."),
GS1("sr10","s1","It's going to rain this afternoon."),
GS1("sr11","s1","Would you like to come to my birthday party?"),
GS1("sr12","s1","The library is closed on Mondays."),
GS1("sr13","s1","I'm sorry, but I can't hear you very well."),
GS1("sr14","s1","Mr. Chen teaches math at our school."),
GS1("sr15","s1","Let's meet in front of the museum at ten."),
GS1("sr16","s1","Is there a convenience store near your house?"),
GS1("sr17","s1","My favorite season is fall because it's cool."),
GS1("sr18","s1","You should drink more water when it's hot."),
GS1("sr19","s1","How long have you lived in Kaohsiung?"),
GS1("sr20","s1","The movie was so funny that we laughed a lot."),
GS1("sr21","s1","Can I try on this jacket, please?"),
GS1("sr22","s1","Turn right at the corner, and you'll see the bank."),
GS1("sr23","s1","We're going to visit our grandparents this Sunday."),
GS1("sr24","s1","Which do you like better, tea or coffee?"),
GS1("sr25","s1","Remember to wash your hands before dinner."),

/* ---------- 口說二・朗讀句子與短文（疑問句、數字與時間、祈使句、感嘆句＋約 50 字短文） ---------- */
GS2("sa01","s2",["Where did you put my keys?","Is this seat taken?","The concert starts at 7:30 tonight.","Please write your name on the first line.","What a beautiful day it is!"],
  "Kevin lives with his parents and his little sister in Taichung. Every Saturday morning, the whole family goes to the market near their home. Kevin's father buys fruit and vegetables, and his mother buys fresh fish. Kevin and his sister like to buy hot soy milk. After that, they all walk home together.",
  "Wh- 問句句尾語調下降，Yes/No 問句上揚；時間 7:30 唸 seven thirty；感嘆句要唸出語氣。短文注意 Saturday、vegetables 的重音。"),
GS2("sa02","s2",["How many students are there in your class?","Do you know when the store opens?","This shirt costs 350 dollars.","Turn left at the second traffic light.","Don't be late for the meeting."],
  "Lisa wanted to give her mother a special gift for Mother's Day. She did not have much money, so she decided to make a card by herself. She drew some flowers on it and wrote a short letter inside. When her mother read the card, she smiled and gave Lisa a big hug.",
  "350 唸 three hundred (and) fifty；Do you know when... 是 Yes/No 問句，句尾上揚。短文的過去式 -ed（wanted、decided、smiled）要唸清楚。"),
GS2("sa03","s2",["Who is the tall boy next to the door?","Can you help me carry these boxes?","There are 30 days in September.","Take this medicine three times a day.","What an interesting story!"],
  "Last Sunday, Tom and his friends went hiking on a mountain near the city. The weather was sunny in the morning, but it started to rain after lunch. Luckily, Tom had brought a raincoat. They waited in a small tea house until the rain stopped. Then they walked down the mountain happily.",
  "medicine 重音在第一音節（MED-i-cine）；interesting 唸 IN-ter-est-ing。短文 but 前後語氣要有轉折。"),
GS2("sa04","s2",["Why are you still awake?","Have you ever been to Japan?","The museum is open from 9 a.m. to 5 p.m.","Please keep quiet in the library.","How fast that dog runs!"],
  "Ms. Wang is a nurse at a hospital in Tainan. She works very hard and often has to work at night. She takes care of sick people and always talks to them kindly. Sometimes she feels tired, but she loves her job because she can help others every day.",
  "a.m.、p.m. 一個字母一個字母唸；museum 重音在第二音節（mu-SE-um）。短文 has to 唸 /hæs tə/。"),
GS2("sa05","s2",["When is your sister's birthday?","Would you like some more tea?","My school is about 2 kilometers from my home.","Close the window before you go out.","What a big surprise!"],
  "Andy's family has a dog named Lucky. Lucky is three years old and loves to play with a ball. Every evening after dinner, Andy takes Lucky for a walk in the park. Lucky always runs to the other dogs and wants to make friends with them. Andy thinks Lucky is the best dog in the world.",
  "Would you 常連音成 /wʊdʒu/；kilometers 重音可在第一或第二音節。短文 named 的 -ed 唸 /d/。"),
GS2("sa06","s2",["Which bus goes to the train station?","Is it going to snow tonight?","The tickets are 250 dollars each.","Wait for me at the bus stop.","How kind you are!"],
  "There is a new bookstore near Mia's school. It is small, but it has many interesting books and a little coffee shop inside. Students can read books there for free after school. Mia often goes there with her best friend on Fridays. They like to read comic books and drink hot chocolate.",
  "250 唸 two hundred (and) fifty；chocolate 通常唸兩個音節 /ˈtʃɔklət/。"),
GS2("sa07","s2",["How often do you go swimming?","Did you finish your homework?","The train to Hualien leaves at 8:40.","Please put your bag under the seat.","What a delicious cake!"],
  "Every summer, the students at Green Hill Junior High School clean the beach near their school. They pick up bottles, plastic bags, and other trash. Last year, they collected more than two hundred bags of trash in one morning. The students feel proud because they can help keep the beach clean and beautiful.",
  "8:40 唸 eight forty；delicious 重音在第二音節（de-LI-cious）。列舉 bottles, plastic bags, and other trash 時前面上揚、最後下降。"),
GS2("sa08","s2",["Whose umbrella is this?","Are you free this Saturday afternoon?","Our English class begins on September 1.","Don't touch the paintings, please.","How lucky we are!"],
  "Ben is learning how to cook. Last weekend, he made fried rice for his family for the first time. He used eggs, ham, and some vegetables. The fried rice was a little too salty, but his family ate it all. His father said it was a good start. Now Ben wants to try making noodles.",
  "日期 September 1 唸 September first；umbrella 重音在第二音節（um-BREL-la）。"),
GS2("sa09","s2",["What are you going to do this summer?","Can I borrow your dictionary for a minute?","The temperature today is 33 degrees.","Please call me when you get home.","What a terrible mistake!"],
  "Grace moved to a new city last month. At first, she felt lonely because she didn't know anyone. Then she joined the basketball team at her new school. The other players were friendly and helped her a lot. Now Grace has many new friends, and she likes her new life very much.",
  "temperature 唸 /ˈtɛmprətʃɚ/；33 唸 thirty-three。短文 moved、joined 的 -ed 唸 /d/，helped 唸 /t/。"),
GS2("sa10","s2",["How long does it take to get to the airport?","Does this bus stop at City Hall?","I was born on May 12, 2012.","Be careful when you cross the street.","How tall that building is!"],
  "Mr. and Mrs. Lin opened a small breakfast shop ten years ago. They get up at four every morning to make sandwiches, egg pancakes, and soy milk. Many students and workers stop by on their way to school or work. The shop is always busy, but Mr. and Mrs. Lin never stop smiling.",
  "May 12, 2012 唸 May twelfth, twenty twelve（或 two thousand twelve）。breakfast 唸 /ˈbrɛkfəst/。"),

/* ---------- 口說三・回答問題（自己與家人、學校、休閒、購物飲食與問路、天氣旅遊與節日；每主題最後一題是情境題） ---------- */
GS3("sq01","s3","Please tell me something about yourself.","My name is Amy Lin, and I'm fourteen years old. I'm a junior high school student. I like reading and playing badminton.","說名字、年齡、身分，再加一個興趣，15 秒就夠了。"),
GS3("sq02","s3","How many people are there in your family?","There are four people in my family: my parents, my younger brother, and me. My father is an engineer, and my mother is a teacher.","先說人數，再補充是誰、做什麼工作。"),
GS3("sq03","s3","Who do you look more like, your father or your mother?","I look more like my mother. We both have big eyes and short black hair.","look like 長得像；用 We both... 說出相同的地方。"),
GS3("sq04","s3","What do you usually do after school?","I usually go to cram school after school. When I get home, I have dinner and do my homework.","usually 搭配現在簡單式；可以用 When I get home... 多說一句。"),
GS3("sq05","s3","What time do you usually go to bed? Why?","I usually go to bed at about eleven. I have a lot of homework, so I can't go to bed earlier.","問 Why 時要說理由：because／so。"),
GS3("sq06","s3","Do you help with the housework at home? What do you do?","Yes, I do. I wash the dishes after dinner and take out the trash every day.","先回答 Yes／No，再說做哪些家事。"),
GS3("sq07","s3","Your classmate is sick and can't come to school today. What would you say to him on the phone?","Hi, Tom. I'm sorry to hear you're sick. Take some medicine and get some rest. I'll bring you the homework later.","情境題：直接說出你會講的話（I'm sorry to hear...、Take care...）。"),
GS3("sq08","s3","How do you go to school every day?","I go to school by bus. It takes about twenty minutes.","by bus／on foot；可以補充花多少時間（It takes...）。"),
GS3("sq09","s3","What's your favorite subject? Why?","My favorite subject is English because I like watching American movies. My English teacher is also very funny.","說科目＋because 理由。"),
GS3("sq10","s3","Tell me about your best friend at school.","My best friend is Jenny. She is kind and funny, and she always helps me with math.","說名字、個性（kind、funny），再舉一件事。"),
GS3("sq11","s3","What do you usually eat for lunch at school?","I usually eat a homemade lunch. My mother cooks rice, vegetables, and some meat for me.","用現在簡單式說習慣。"),
GS3("sq12","s3","Are you in any school clubs? Which club are you in?","Yes. I'm in the basketball club. We practice twice a week after school.","說社團名稱和活動時間（twice a week）。"),
GS3("sq13","s3","What do you want to be in the future? Why?","I want to be a doctor in the future because I want to help sick people.","I want to be a/an + 職業 + because...。"),
GS3("sq14","s3","You forgot to bring your textbook to class. What would you say to your teacher?","I'm sorry, Ms. Lee. I forgot to bring my textbook today. Can I share with my classmate?","先道歉，再說明並提出解決方法。"),
GS3("sq15","s3","What do you like to do on weekends?","I like to go hiking with my family on weekends. Sometimes I stay home and watch movies.","like to + 動詞原形；用 Sometimes... 多說一個活動。"),
GS3("sq16","s3","What kind of music do you like?","I like pop music. My favorite singer is Jay Chou, and I often listen to his songs on the way to school.","說喜歡的類型，再說歌手或什麼時候聽。"),
GS3("sq17","s3","Do you like sports? What sport do you play?","Yes, I love sports. I play badminton with my friends every Sunday morning.","play + 球類運動（不加 the）。"),
GS3("sq18","s3","What was the last movie you saw? Did you like it?","The last movie I saw was a cartoon about a brave little fish. I liked it very much because it was funny and touching.","問過去的事要用過去式（saw、liked、was）。"),
GS3("sq19","s3","Which do you like better, cats or dogs? Why?","I like dogs better because they are friendly and they love to play with people.","二選一：I like ... better because...。"),
GS3("sq20","s3","How do you usually spend your summer vacation?","I usually visit my grandparents in the countryside. I also go swimming and read some books.","spend + 時間；說兩三件事。"),
GS3("sq21","s3","Your friend invites you to go to the movies, but you have to study. What would you say?","Thanks for asking, but I'm sorry I can't. I have a test tomorrow, so I have to study. How about next Saturday?","婉拒：道謝＋抱歉＋理由，最好再提另一個時間。"),
GS3("sq22","s3","Where do you usually go shopping?","I usually go shopping at the night market near my home. The clothes there are cheap and nice.","說地點，再說為什麼去那裡。"),
GS3("sq23","s3","What's your favorite food?","My favorite food is beef noodles. My father makes very delicious beef noodles on weekends.","說食物，再補充一句誰做的或在哪裡吃。"),
GS3("sq24","s3","Is there a park near your home? What do people do there?","Yes, there is. Many people walk their dogs there, and some old people do exercises in the morning.","Is there...? 用 Yes, there is.／No, there isn't. 回答。"),
GS3("sq25","s3","A visitor asks you how to get to the train station. What would you say?","Go straight for two blocks and turn left at the bank. The train station is on your right. You can't miss it.","指路：可以用 go straight、turn left/right、It's on your right 等說法。"),
GS3("sq26","s3","What did you have for breakfast this morning?","I had a sandwich and a glass of milk this morning. I ate it at home with my sister.","this morning 已經過去，用過去式 had、ate。"),
GS3("sq27","s3","You want to buy a T-shirt, but it is too big. What would you say to the clerk?","Excuse me, this T-shirt is too big for me. Do you have a smaller one?","購物：Do you have a smaller/bigger one? Can I try it on?"),
GS3("sq28","s3","Do you like to cook? What can you cook?","Yes, I do. I can make fried rice and egg soup. My family says my fried rice is good.","can + 動詞原形。"),
GS3("sq29","s3","What's the weather like today?","It's sunny and hot today. It's about thirty degrees, so I'm wearing a T-shirt.","What's the weather like? 用 It's + 天氣形容詞回答。"),
GS3("sq30","s3","What's your favorite season? Why?","My favorite season is winter because I can eat hot pot with my family. I also like wearing warm sweaters.","說季節＋because 理由。"),
GS3("sq31","s3","Have you ever traveled to another city or country? Where did you go?","Yes, I have. Last summer I went to Tokyo with my family. We visited many temples and ate sushi.","Have you ever...? 用 Yes, I have. 回答，再用過去式說細節。"),
GS3("sq32","s3","What do you usually do during Chinese New Year?","During Chinese New Year, my family has a big dinner together. I get red envelopes from my grandparents.","節日習慣用現在簡單式；red envelopes 紅包。"),
GS3("sq33","s3","What do you do when you feel sick?","When I feel sick, I go to see a doctor and take some medicine. Then I drink a lot of water and go to bed early.","When I..., I...；說兩三個做法。"),
GS3("sq34","s3","What did you do last weekend?","Last weekend I went to the zoo with my cousins. We saw pandas and took a lot of pictures.","last weekend 用過去式。"),
GS3("sq35","s3","Your friend's birthday is tomorrow. What gift would you like to give your friend? Why?","I'd like to give my friend a storybook because she loves reading. I'll also write her a birthday card.","I'd like to give... because...。"),

/* ---------- 閱讀理解・多文本（2026-12-13 新增） ---------- */
G("r20","g3","article","A New Tutoring Center",[
  "【Text 1: Ad】 Welcome to Smart Mind Learning Center! Do you need help with your junior high schoolwork? We have great teachers for you. English Class: Monday and Wednesday, 6:00 PM to 8:00 PM. Math Class: Tuesday and Thursday, 6:30 PM to 8:30 PM. Price: NT$3,000 for one subject per month. Special offer: Take two subjects and save NT$1,000! Call us at 02-2345-6789.",
  "【Text 2: Email】 To: Smart Mind Learning Center. From: Mrs. Lin. Hello, my son Leo is in the eighth grade. He is doing very well in math and always gets good grades. However, he failed his last English test and feels very sad. He finishes baseball practice at 5:00 PM on Mondays and Wednesdays, so he can join your classes on those days. I want to sign him up. How much should I pay for his classes next month? Thank you."
],[["subject","科目"],["sign up","報名"]],[
  Q("r20a","Why did Mrs. Lin write this email?",["To get a tutor for her son's weak subject.","To ask about the math teacher's background.","To change the time of Leo's baseball practice.","To find a job at the learning center."],0,"看看信中 Leo 哪一科遇到困難，以及 Mrs. Lin 在信的最後想做什麼。","正確答案為(A)。信中表示 Leo 的數學很好，但英文考不及格（failed his last English test），所以想幫他報名補習班，也就是幫他較弱的科目找老師。(B)問數學老師背景、(C)改棒球練習時間、(D)找工作，皆與信件內容不符。"),
  Q("r20b","What do we know about Leo?",["He is not good at English.","He hates playing baseball.","He is a senior high school student.","He takes math classes on Tuesdays."],0,"根據信件內容，Leo 最近一次的英文考試表現如何？","正確答案為(A)。信中提到「he failed his last English test」，代表他英文不好。(B)信中只提他有棒球練習，沒說他討厭；(C)他是八年級（國二）學生，不是高中生；(D)他數學很好，並沒有要報名星期二的數學課。"),
  Q("r20c","How much will Mrs. Lin pay for Leo's classes next month?",["NT$3,000.","NT$2,000.","NT$5,000.","NT$6,000."],0,"對照廣告與信件，Leo 只會報名一科（英文），請問一科每個月多少錢？","正確答案為(A)。根據信件，Leo 只要上星期一和三的課（即英文課），只有報名一個科目。對照廣告「NT$3,000 for one subject per month」，可知費用為 3,000 元。")
]),
G("r21","g3","article","Library Notice and Messages",[
  "【Text 1: Notice】 To all students: The school library will be closed from October 15 to October 25 because we are painting the walls. You cannot read or borrow books inside the library during these days. But don't worry! A special mobile library van will park near the school gate every Tuesday and Thursday afternoon from 1:00 PM to 4:00 PM. You can return your old books or borrow new ones there.",
  "【Text 2: Text Message】 Ken: Hi Lisa, do you have the history book for our group report? Lisa: No, I planned to get it from the school library today, Wednesday, October 16. But I just remembered it's closed! Ken: Oh no. Our report is due next Monday, October 21. What should we do? Lisa: Don't worry. I can get it from the van tomorrow afternoon. Let's work on the report at my house this weekend."
],[["mobile","移動的"],["van","箱型車"],["due","（報告、作業）該交的"]],[
  Q("r21a","What is happening to the school library?",["It is getting a new look.","It is moving to a new school.","It is buying more history books.","It is looking for new workers."],0,"公告中提到圖書館關閉的原因是什麼？","正確答案為(A)。公告第一句提到圖書館關閉是因為「we are painting the walls」（我們正在粉刷牆壁），換句話說就是讓圖書館有新的樣貌（getting a new look）。(B)搬到新學校、(C)買更多歷史書、(D)找新員工，皆未提及。"),
  Q("r21b","What does Lisa mean by \"I can get it from the van tomorrow\"?",["She will borrow the book from the mobile library on Thursday.","She will buy the book from a bookstore on Wednesday.","She will ask the driver to help with her report.","She will return her old books at the school gate."],0,"對話發生在星期三，明天是星期幾？van 指的是什麼？","正確答案為(A)。對話發生在星期三，明天即為星期四。公告提到行動圖書館（mobile library van）星期二和四下午會來，因此 Lisa 的意思是她星期四要去行動圖書館借書。(B)去書店買書、(C)請司機幫忙寫報告、(D)只還舊書，皆與文意不符。"),
  Q("r21c","When will Ken and Lisa do their report?",["Between October 17 and October 20.","On October 15.","On October 16.","After October 21."],0,"Lisa 提議什麼時候一起做報告？對照日期推算。","正確答案為(A)。Lisa 說「Let's work on the report at my house this weekend.」（這週末來我家做報告）。對話當天是 10 月 16 日星期三，週末會落在 10 月 19 日與 20 日，符合「在 10 月 17 日到 10 月 20 日之間」。")
]),
G("r22","g3","article","Renting Bikes",[
  "【Text 1: Price List】 Happy River Bike Rental. Open: 8:00 AM - 6:00 PM (Closed on Mondays). Prices: City Bike: NT$50 per hour. Mountain Bike: NT$80 per hour. Electric Bike: NT$150 per hour. Group Discount: Rent 4 bikes or more together, and everyone pays NT$10 less per hour. Note: Please bring a student ID card or health card to rent bikes.",
  "【Text 2: Chat Message】 Tom: Hey guys, let's go biking at Happy River this Saturday morning! Kevin: Great idea. I want to ride fast, so a mountain bike is perfect for me. Amy: I'll just take a city bike. What about you, Tom? Tom: A city bike for me too. Sam: I am too lazy to pedal hard. I will definitely get an electric bike! Tom: Awesome. That makes four of us. We can ride for two hours. I will collect the money and pay for all of us on Saturday."
],[["rental","出租"],["discount","折扣"],["pedal","踩踏板"]],[
  Q("r22a","Why does Sam want an electric bike?",["He doesn't want to use too much energy.","He wants to ride faster than Kevin.","He thinks it is the cheapest choice.","He does not know how to ride a city bike."],0,"Sam 在訊息裡說了什麼理由讓他想選電動腳踏車？","正確答案為(A)。Sam 在訊息中說「I am too lazy to pedal hard.」（我太懶了不想用力踩），意思是他不想花費太多體力（use too much energy）。(B)想騎得比 Kevin 快、(C)覺得最便宜、(D)不會騎城市車，皆非他的理由。"),
  Q("r22b","What must Tom bring on Saturday?",["A card that shows who he is.","His own mountain bike.","Food and drinks for his friends.","A map of the river."],0,"根據價目表下方的 Note，租借腳踏車需要帶什麼？","正確答案為(A)。價目表下方註明「Please bring a student ID card or health card to rent bikes.」（請攜帶學生證或健保卡來租車），這類卡片就是用來證明身分的證件（a card that shows who he is）。(B)自備越野車、(C)食物飲料、(D)地圖，皆未提及。"),
  Q("r22c","How much will Tom pay in total for the bike rental?",["NT$580.","NT$660.","NT$290.","NT$330."],0,"計算四人一小時的費用，扣掉團體折扣後，再乘以他們騎乘的時數。","正確答案為(A)。四人租了兩台城市車(50x2)、一台越野車(80)、一台電動車(150)，原價一小時共 330 元。因為租了四台，符合團體折扣每人每小時減 10 元，所以四人一小時共減 40 元，折扣後一小時 290 元。他們騎兩小時，所以總共是 290 x 2 = 580 元。")
]),
G("r23","g3","article","School Talent Show",[
  "【Text 1: Poster】 Star of the Year! Can you sing, dance, or do magic? Join our school talent show! Date: Friday, December 20. Place: School Gym. First Prize: NT$2,000 and a trophy. Second Prize: NT$1,000. Sign up at the student office before December 10. You can perform alone or in a group of up to 5 people.",
  "【Text 2: Diary】 Dear Diary, I saw the poster for the talent show today. I really want to join, but I am too shy to sing on stage by myself. I asked my best friends, Peter and John, to play the guitar while I sing. They said yes! We will practice every day after school. We need to go to the office to put our names on the list next Monday, December 9. I hope we can win the first prize!"
],[["talent show","才藝表演"],["trophy","獎盃"],["stage","舞台"]],[
  Q("r23a","How does the writer feel about performing alone?",["Scared and uncomfortable.","Excited and happy.","Angry and sad.","Bored and tired."],0,"日記中作者提到自己單獨上台唱歌的感覺是什麼？","正確答案為(A)。日記中作者寫到「I am too shy to sing on stage by myself.」（我太害羞了，不敢自己一個人在台上唱歌），表示他對於獨自表演感到害怕與不自在（Scared and uncomfortable）。"),
  Q("r23b","What do we know about the talent show?",["Students can perform with their classmates.","The show will take place in a music classroom.","Only singers and dancers can join the show.","The winner will get three thousand dollars."],0,"海報最後一句提到表演人數的規定為何？","正確答案為(A)。海報中說明「You can perform alone or in a group of up to 5 people.」（你可以單獨表演，或是最多5人一組），代表學生可以和同學一起表演。(B)地點在體育館(School Gym)；(C)會變魔術(do magic)等也可以參加；(D)第一名獎金是兩千元。"),
  Q("r23c","What will the writer do on December 9?",["Sign up for the talent show.","Have the first practice with Peter and John.","Perform on the stage in the gym.","Get the first prize and a trophy."],0,"日記中提到 12 月 9 日要去辦公室做什麼？這對應海報上的什麼動作？","正確答案為(A)。日記中寫道「We need to go to the office to put our names on the list next Monday, December 9.」（我們下週一 12 月 9 日要去辦公室把名字寫在名單上），這就是去報名（Sign up）的意思。(B)不是第一次練習；(C)表演日期是 12 月 20 日；(D)還沒比賽，無法確定得獎。")
])

);
})();
