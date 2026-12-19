/* ===== 字典補充 8：托福（2026 新制）改版後新題目用到的字 ===== */
["hadn't", "wouldn't", "shouldn't", "couldn't", "it'll", "that'll", "this'll", "he'd", "she'd", "you'd", "we'd", "they'd", "should've", "would've", "could've", "ma", "mb", "wa", "wb", "wc", "mc"].forEach(w => STOP.add(w));
Object.assign(IRREG, { arose: "arise", bred: "breed", spun: "spin", swept: "sweep", hid: "hide", mice: "mouse", fungi: "fungus", foremen: "foreman", withdrawn: "withdraw", disproven: "disprove", forgotten: "forget", misread: "misread", misunderstood: "misunderstand", overlooked: "overlook", brightest: "bright", busiest: "busy", easiest: "easy", farthest: "far", safest: "safe", strongest: "strong", dimmer: "dim", closer: "close", healthier: "healthy", trickier: "tricky", safer: "safe", antennae: "antenna", sought: "seek", lain: "lie", undergone: "undergo", lit: "light", struck: "strike", noisiest: "noisy" });
const DICT_RAW8 = `
abandon|v.|放棄；拋棄
abbott|n.|人名
acceptable|adj.|可接受的
accessibility|n.|無障礙；容易使用
accountability|n.|當責；責任歸屬
accumulate|v.|累積
acid|n.|酸
acidic|adj.|酸性的
acorn|n.|橡實
acre|n.|英畝
actual|adj.|實際的
adams|n.|人名
adjustment|n.|調整
administration|n.|行政部門；校方
admission|n.|入場（費）；入學許可
admit|v.|承認
adopt|v.|採用
adventure|n.|冒險
advertisement|n.|廣告
advise|v.|建議；勸告
afford|v.|負擔得起
affordable|adj.|負擔得起的
african|adj.|非洲的
afterward|adv.|之後
agency|n.|機構；局
agent|n.|代理人；仲介
agreement|n.|協議；合約
agriculture|n.|農業
ah|interj.|啊
aid|n.|補助（financial aid 學費補助）
aisha|n.|人名
aiyana|n.|人名
alex|n.|人名
alga|n.|藻類（複數 algae）
alive|adj.|活著的
alternative|n.|替代方案
alumni|n.|校友（複數）
alvarez|n.|人名
americas|n.|美洲
amos|n.|人名
analysis|n.|分析
analytics|n.|數據分析
anchor|v.|固定；n. 錨；定錨點
anchoring|n.|錨定效應
andes|n.|安地斯山脈
ankle|n.|腳踝
anniversary|n.|週年紀念
antenna|n.|觸角（複數 antennae）
anthropology|n.|人類學
anyway|adv.|無論如何；反正
apart|adv.|分開地；相隔
appearance|n.|外表；外觀
appraisal|n.|估價
appropriate|adj.|適當的
approval|n.|核准
arctic|n.|北極地區
arden|n.|品牌名
arid|adj.|乾旱的
arise|v.|出現；發生
arrange|v.|安排
arrangement|n.|安排
ash|n.|灰；火山灰
assembly|n.|集會；議會
assessment|n.|評量
association|n.|協會；聯盟
assortment|n.|各式各樣的商品
assume|v.|假設；認為
atlantic|n.|大西洋
atmosphere|n.|大氣層；氣氛
attach|v.|附上（attached 附件中的）
attendance|n.|出席人數
attractive|adj.|有吸引力的
authority|n.|權威；當局
automatically|adv.|自動地
average|n.|平均（on average 平均而言）
aware|adj.|意識到的
awareness|n.|意識；察覺
background|n.|背景知識
bakery|n.|麵包店
balance|v.|平衡；兼顧
baltic|adj.|波羅的海的
barcode|n.|條碼
bare|adj.|光禿的；裸露的
barely|adv.|幾乎不
bargain|n.|划算的東西
barrier|n.|障礙物；圍欄
basically|adv.|基本上
bay|n.|海灣
bedrock|n.|基岩
beech|n.|山毛櫸
beforehand|adv.|事先
belief|n.|信念；看法
belly|n.|腹部
bench|n.|長椅
beneath|prep.|在…之下
benjamin|n.|人名
beside|prep.|在…旁邊
best-looking|adj.|外觀最好的
beyond|prep.|超出；在…之外
bill|n.|帳單
bio|n.|生物（課程代號）
bioluminescence|n.|生物發光
birdsong|n.|鳥鳴
bjork|n.|人名
bleaching|n.|白化（coral bleaching 珊瑚白化）
boil|v.|煮沸
bond|v.|結合；黏合
boom|n.|激增
boston|n.|波士頓
botany|n.|植物學
bounce|v.|反彈
bound|adj.|一定會；受限的
boundary|n.|邊界
boycott|n.|抵制
brainstorm|v.|腦力激盪
branch|n.|樹枝；分支
breed|v.|繁殖；培育；n. 品種
briefly|adv.|短暫地
brightness|n.|亮度
brightwater|n.|地名
brine|n.|濃鹽水
bruised|adj.|碰傷的
builder|n.|建造者
burden|n.|負擔
burst|n.|一陣；短時間（in short bursts）
butterfly|n.|蝴蝶
buyer|n.|買家
cabinet|n.|櫃子
calculate|v.|計算
cancellation|n.|取消
canyon|n.|峽谷
capital|n.|首都
carbon|n.|碳（carbon dioxide 二氧化碳）
carbonic|adj.|碳的（carbonic acid 碳酸）
cardholder|n.|持卡人
cardinal|adj.|基本的（cardinal directions 東南西北）
carver|n.|名稱（大樓名）
catalog|n.|目錄
category|n.|類別
causation|n.|因果關係
cavity|n.|空洞
ceiling|n.|天花板
celebration|n.|慶祝活動
cell|n.|細胞
cement|n.|水泥
chain|n.|一連串（text message chain 訊息串）
chang|n.|人名
chapel|n.|禮拜堂
chat|n.|聊天（group chat 群組）
cheer|v.|歡呼
chemical|adj.|化學的；n. 化學物質
china|n.|中國
chooser|n.|做選擇的人
chore|n.|家事
chorus|n.|副歌
chronological|adj.|依時間順序的
circle|n.|圓形
circulate|v.|流通
circulation|n.|流通；（圖書館）借還書
citation|n.|引用；參考文獻
cite|v.|引用
city-born|adj.|在城市出生的
clarify|v.|釐清；說明
classic|adj.|典型的；n. 經典
clay|n.|黏土
client|n.|客戶
closure|n.|關閉
clothing|n.|衣服
clue|n.|線索
coast|n.|海岸
coastal|adj.|沿海的
coastline|n.|海岸線
cognition|n.|認知
cognitive|adj.|認知的
coin|n.|硬幣
collapse|v.|倒塌；崩塌
colleague|n.|同事
comfort|n.|舒適
comfortworks|n.|公司名
commerce|n.|商業；貿易
commitment|n.|承諾；（時間上的）負擔
commuter|n.|通勤者
comparable|adj.|相當的；可比較的
competing|adj.|互相競爭的
competitor|n.|競爭者
complain|v.|抱怨
complaint|n.|抱怨；投訴
compost|n.|堆肥
compound|n.|（有圍牆的）建築群
concept|n.|概念
conclude|v.|下結論
conclusion|n.|結論
condition|n.|條件；狀況
conditioner|n.|（air conditioner 冷氣）
confident|adj.|有信心的；確信的
confirmation|n.|確認（信）
confuse|v.|使困惑
confusing|adj.|令人困惑的
confusion|n.|困惑；混亂
consequence|n.|後果；結果
consequently|adv.|因此
conservation|n.|保育；保護
conservationist|n.|保育人士
conservator|n.|文物修復師
construction|n.|施工；建造
consumer|n.|消費者
content|n.|內容
context|n.|情境；脈絡
continuously|adv.|持續不斷地
contour|n.|輪廓；等高線（contour plowing 等高耕作）
contractor|n.|承包商；施工廠商
contradict|v.|與…矛盾
contribute|v.|促成；貢獻
contribution|n.|貢獻
controversy|n.|爭議
convenient|adj.|方便的
convinced|adj.|被說服的；確信的
convincing|adj.|有說服力的
cooperate|v.|合作
cooperation|n.|合作
coordinate|v.|協調；同步
copier|n.|影印機
copper|n.|銅
core|n.|岩芯樣本；核心
correction|n.|更正
correlation|n.|相關（性）
corroded|adj.|腐蝕的
council|n.|議會
councilmember|n.|議員
countless|adj.|無數的
coursework|n.|課業
cover-collapse|adj.|覆蓋層塌陷型的
coverage|n.|涵蓋範圍
crew|n.|工作人員；施工隊
critical|adj.|批判的；關鍵的
criticize|v.|批評
crowd|n.|人群
crumble|v.|碎裂；崩解
crystalline|adj.|結晶的
cue|n.|提示
culinary|adj.|烹飪的
cultural|adj.|文化的
currency|n.|貨幣
current|adj.|目前的
currently|adv.|目前
curve|n.|曲線；彎道
cushion|n.|墊子；耳罩
customary|adj.|慣常的；習慣的
cycleshare|n.|公司名
cyclist|n.|騎自行車的人
cylinder|n.|圓筒；氣壓棒
dana|n.|人名
darkness|n.|黑暗
daylight|n.|日光
dean|n.|院長
decision|n.|決定
decompose|v.|分解
decomposition|n.|分解
deep-sea|adj.|深海的
deepen|v.|加深
defend|v.|保衛；捍衛
define|v.|定義；界定
deliberate|adj.|刻意的
deliver|v.|運送；做到
delivery|n.|運送；送貨
demand|n.|要求；需求；v. 要求
denver|n.|丹佛（城市）
deny|v.|否認
density|n.|密度
deposit|v.|存放；n. 沉積物
depression|n.|窪地；凹陷
depth|n.|深度
desalination|n.|海水淡化
descend|v.|是…的後代
description|n.|描述；說明
designated|adj.|指定的
desirable|adj.|令人想要的；有益的
destination|n.|目的地
destruction|n.|破壞
detergent|n.|洗衣精
determinism|n.|決定論
diagram|n.|圖解
diary|n.|日記
difficulty|n.|困難
digest|v.|消化
digestive|adj.|消化的
dim|adj.|昏暗的；v. 變暗
dinosaur|n.|恐龍
dioxide|n.|二氧化物（carbon dioxide 二氧化碳）
dip|n.|下降；降低
director|n.|導演；主任
disability|n.|身心障礙
disadvantage|n.|缺點
disaster|n.|災難
discount|n.|折扣
discounted|adj.|打折的
discover|v.|發現
dispose|v.|處理掉（dispose of）
disprove|v.|證明…是錯的
dispute|n.|爭端；糾紛
dissolve|v.|溶解
distribute|v.|分配；分散
district|n.|區域
distrust|v.|不信任
diverge|v.|分歧；分化
dna|n.|DNA（基因）
dome|n.|圓頂
dominance|n.|優勢；支配地位
dominant|adj.|占優勢的；主流的
dominate|v.|支配；主導
donate|v.|捐贈
double|v.|加倍
double-booked|adj.|重複預約的
downside|n.|缺點
downstairs|adv.|在樓下
downstream|adv.|在下游
dozen|n.|一打（dozens of 幾十個）
dr|n.|博士（Doctor 的縮寫）
drift|v.|漂移；逐漸移向
drought|n.|乾旱
dull|adj.|黯淡的；無趣的
durability|n.|耐久性
durable|adj.|耐用的
dutch|adj.|荷蘭的
duty|n.|職責
dwarf|n.|矮星（red dwarf 紅矮星）
dynasty|n.|朝代
e-bike|n.|電動自行車
e-book|n.|電子書
earn|v.|賺取
earth-sized|adj.|地球大小的
earworm|n.|洗腦旋律
echo|n.|回聲
echolocation|n.|回聲定位
ecologist|n.|生態學家
ecology|n.|生態學
econ|n.|經濟學（課程代號）
economic|adj.|經濟的
edition|n.|版本
editorial|n.|社論
education|n.|教育
effectiveness|n.|有效性；效力
efficient|adj.|有效率的
effortful|adj.|費力的
elderly|adj.|年長的
elder|n.|長者
elective|n.|選修課
electric|adj.|電動的
electricity|n.|電；電力
elena|n.|人名
eleventh|adj.|第十一的
eliminate|v.|消除
elinor|n.|人名
ellis|n.|人名
elm|n.|榆樹（Elm Street 榆樹街）
embarrassing|adj.|令人尷尬的
emission|n.|排放（物）
emit|v.|發出
emma|n.|人名
emphasize|v.|強調
empirical|adj.|實證的
employer|n.|雇主
endangered|adj.|瀕臨滅絕的；瀕危的
endless|adj.|無盡的
engage|v.|使用；投入
england|n.|英格蘭
enormous|adj.|巨大的
enter|v.|進入；輸入
ergoflex|n.|產品名
erosion|n.|侵蝕
error|n.|錯誤
erupt|v.|（火山）爆發
espresso|n.|濃縮咖啡
essential|adj.|必要的
estate|n.|地產（real estate 房地產）
everyday|adj.|日常的
exaggerate|v.|誇大
excellent|adj.|極好的
except|prep.|除了
exception|n.|例外
exceptional|adj.|特別的；傑出的
exclude|v.|排除
exclusive|adj.|互斥的（mutually exclusive）；獨有的
exclusively|adv.|專門地；完全地
exhaust|n.|廢氣
expectation|n.|期望；預期
expense|n.|開支；費用
expert|n.|專家
expose|v.|使暴露
facility|n.|設施
factor|n.|因素
factory|n.|工廠
faculty|n.|全體教師（faculty senate 教授評議會）
faint|adj.|微弱的
fairness|n.|公平
fare|n.|車資
favor|v.|偏好；偏袒
feature|n.|特徵；功能
federal|adj.|聯邦的
female|n.|雌性；女性
fiber|n.|纖維
fieldwork|n.|田野調查；實地工作
fifty-two|num.|五十二
filtration|n.|過濾
financial|adj.|財務的（financial aid 助學金）
firm|adj.|堅定的；明確的
firmly|adv.|牢固地
first-time|adj.|第一次的
fischer|n.|人名
flake|v.|剝落（flake off）
flare|n.|閃焰；爆發
flexible|adj.|有彈性的
flight|n.|班機
flood|v.|淹沒
fluid|n.|流體（fluid mechanics 流體力學）
folder|n.|資料夾
follower|n.|追蹤者
force|v.|迫使；擠壓
foreign|adj.|外國的
foreman|n.|工頭
format|n.|形式；格式
formatting|n.|排版
fortune|n.|命運（wheel of fortune 幸運輪盤）
forty-eight|num.|四十八
fossil|n.|化石
fountain|n.|噴泉
four-day|adj.|四天的
fraction|n.|一小部分
fragile|adj.|脆弱的
freedom|n.|自由；免除
frequency|n.|頻率
fresco|n.|濕壁畫
full-day|adj.|全天的
fundamental|adj.|根本的
fundraiser|n.|募款活動
fundraising|n.|募款
fungus|n.|真菌（複數 fungi）
furrow|n.|犁溝
further|adv.|更進一步
gallery|n.|展覽廳
garrett|n.|人名
gasoline|n.|汽油
gasoline-powered|adj.|汽油動力的
gathering|n.|聚會
general|adj.|一般的（in general 一般而言）
generally|adv.|通常；一般而言
generate|v.|產生
gene|n.|基因
genetic|adj.|基因的
genetically|adv.|在基因上
gentle|adj.|和緩的
genuine|adj.|真正的
giornate|n.|（義大利文）一天的工作區塊
glow|n.|微光
gomez|n.|人名
govern|v.|治理
government-issued|adj.|政府發行的
grace|n.|人名
grammar-checking|adj.|檢查文法的
grasp|v.|理解；掌握
grassland|n.|草原
gravestone|n.|墓碑
grocery|n.|雜貨（grocery store 超市）
groundwater|n.|地下水
guarantee|v.|保證
guess|v.|猜
guidebook|n.|旅遊指南
gum|n.|口香糖
gut|n.|腸道
guugu|n.|語言名（Guugu Yimithirr）
habitability|n.|適居性
habitable|adj.|適合居住的
habitual|adj.|習慣性的
hammer|n.|鐵鎚；v. 敲打
hands-on|adj.|實際操作的
handwriting|n.|手寫
hannah|n.|人名
hansen|n.|人名
hanseatic|adj.|漢薩的（Hanseatic League 漢薩同盟）
harbor|n.|港口
hardin|n.|人名
harlow|n.|名稱（博物館名）
harmless|adj.|無害的
hartley|n.|名稱（禮堂名）
harvest|n.|收成
hayes|n.|人名
headphones|n.|耳機
heater|n.|暖氣機
hebrew|n.|希伯來語
hectare|n.|公頃
helen|n.|人名
hemisphere|n.|半球
herder|n.|牧人
hey|interj.|嘿
high-pitched|adj.|高音的
higher-pitched|adj.|音調較高的
highlight|v.|畫重點
highway|n.|公路
hillsdale|n.|地名
hiring|n.|招聘
hist|n.|歷史（課程代號）
hmm|interj.|嗯
holder|n.|持有人
humanities|n.|人文學科
hundredth|n.|百分之一
hybrid|adj.|混合式的（實體＋線上）
hypothesis|n.|假說
id|n.|身分證明（student ID 學生證）
identical|adj.|完全相同的
identify|v.|辨認；找出
ideological|adj.|意識形態的；理念上的
ignore|v.|忽略
illustration|n.|例證；說明
imitate|v.|模仿
immerse|v.|使沉浸
immune|adj.|免疫的；不受影響的
impatient|adj.|不耐煩的
impossible|adj.|不可能的
impressive|adj.|令人印象深刻的
improvement|n.|改善
inappropriate|adj.|不恰當的
income|n.|收入
inconvenient|adj.|不方便的
indefinitely|adv.|無限期地
indirect|adj.|間接的
indoor|adj.|室內的
industry|n.|產業
inferior|adj.|較差的
inflation|n.|通貨膨脹
influence|v.|影響；n. 影響
informal|adj.|非正式的
informative|adj.|有教育意義的；資訊豐富的
infrastructure|n.|基礎設施
ingredient|n.|成分
inherit|v.|遺傳；繼承
initial|adj.|最初的
ink|n.|墨水
insight|n.|洞見
instagram|n.|Instagram（社群平台）
institute|n.|研究所；機構
insufficient|adj.|不足的
intense|adj.|強烈的
interaction|n.|互動；交互作用
interactive|adj.|互動式的
intern|n.|實習生
internal|adj.|內部的
interrupt|v.|打斷
interruption|n.|中斷
introductory|adj.|入門的
investigate|v.|調查；研究
investment|n.|投資
invisible|adj.|看不見的
iron|n.|鐵
irregular|adj.|不規則的
irrelevant|adj.|無關的
irrigation|n.|灌溉
issuer|n.|發行者
italian|adj.|義大利的；n. 義大利文
italy|n.|義大利
jacob|n.|人名
jake|n.|人名
jam|n.|果醬；v. 卡紙
jamie|n.|人名
jordan|n.|人名
journalism|n.|新聞學
judgment|n.|判斷
jupiter|n.|木星
kahneman|n.|人名
karst|n.|喀斯特地形
kenji|n.|人名
kepler|n.|克卜勒（太空望遠鏡名）
keyboard|n.|鍵盤
kill|v.|殺死
kontor|n.|（漢薩同盟的）海外商館
kyoto|n.|京都
label|v.|貼標籤
labor|n.|勞工
laboratory|n.|實驗室
lack|v.|缺乏
lakeview|n.|名稱（社區中心名）
landfill|n.|垃圾掩埋場
landlord|n.|房東
lap|n.|（游泳的）來回一趟（lap swim 來回游）
latecomer|n.|遲到的人
lawn|n.|草坪
leadership|n.|領導
league|n.|聯盟
lean|adj.|貧乏的；歉收的
lease|n.|租約
leasing|n.|租賃（leasing office 租賃辦公室）
leftover|adj.|剩下的
legitimate|adj.|正當的；合理的
lena|n.|人名
lengthen|v.|加長
level|n.|程度；層級
liam|n.|人名
lichen|n.|地衣
lifeline|n.|救命的東西；重要依靠
lift|v.|舉起；捲起
lime|n.|石灰
limestone|n.|石灰岩
limit|n.|限制；v. 限制
limitation|n.|限制；侷限
linguistic|adj.|語言的
liquid|n.|液體
literally|adv.|字面上地；確實地
liter|n.|公升
load|n.|負荷量（course load 修課量）
logo|n.|標誌
london|n.|倫敦
long-distance|adj.|長途的
long-established|adj.|歷史悠久的
long-lasting|adj.|持久的
longer-lasting|adj.|更持久的
loop|n.|循環（feedback loop 回饋循環）
loose|adj.|鬆散的
low|adj.|低的
low-income|adj.|低收入的
lower-income|adj.|收入較低的
lower-pitched|adj.|音調較低的
luck|n.|運氣
lump|n.|塊；團
lunchtime|n.|午餐時間
lyme|n.|萊姆（Lyme disease 萊姆病）
lyrics|n.|歌詞
magnetic|adj.|磁的（magnetic field 磁場）
maintenance|n.|維修
male|n.|雄性；男性
management|n.|管理部門
mangrove|n.|紅樹林
manual|n.|說明書
manufacturer|n.|製造商
maori|n.|毛利語；毛利人
maplewood|n.|地名
marathon|n.|馬拉松
marco|n.|人名
marcus|n.|人名
maria|n.|人名
markedly|adv.|明顯地
marketplace|n.|市集；線上市場
marsh|n.|沼澤（salt marsh 鹽沼）
mast|n.|（樹木的）大量結實（mast year 豐年）
mastery|n.|精通
masting|n.|大量結實現象
mate|n.|配偶
mating|n.|交配
maya|n.|人名
meaningful|adj.|有意義的
meantime|n.|期間（in the meantime 在此期間）
measurement|n.|測量（數據）
mechanics|n.|力學
mechanism|n.|機制
melody|n.|旋律
meltwater|n.|融水
membership|n.|會員資格
membrane|n.|薄膜
memorable|adj.|難忘的
mensah|n.|人名
mentoring|n.|導師指導
mexico|n.|墨西哥
microbe|n.|微生物
microbiome|n.|微生物群
microorganism|n.|微生物
midday|n.|中午
migration|n.|遷徙
mile|n.|英里
military|adj.|軍事的
minority|n.|少數（族群）
misconduct|n.|不當行為；違規
misinformation|n.|錯誤資訊
misread|v.|誤讀
misunderstand|v.|誤解
mixture|n.|混合物
mobility|n.|行動能力（mobility needs 行動不便的需求）
moderate|adj.|溫和的；適中的
modern|adj.|現代的
modest|adj.|有限的；不大的
molecule|n.|分子
momentum|n.|動力；衝勁
monarch|n.|帝王蝶（monarch butterfly）；君主
moore|n.|人名
moreno|n.|人名
moreover|adv.|此外
morgan|n.|人名
morrison|n.|名稱（大樓名）
moss|n.|苔蘚（也是姓氏）
mountaintop|n.|山頂
multiple|adj.|多個的
multiple-choice|adj.|選擇題的
multiply|v.|增加；繁殖
municipal|adj.|市政的
mural|n.|壁畫
muscle|n.|肌肉
musical|adj.|音樂的
mutation|n.|突變
mutually|adv.|互相地
naples|n.|拿坡里
narrow|v.|縮小（範圍）；adj. 狹窄的
natarajan|n.|人名
nation|n.|國家
native|adj.|原生的；母語的
navigate|v.|導航；找路
navy|adj.|海軍藍的（navy-blue）；n. 海軍
neat|adj.|整齊的；漂亮的
negotiate|v.|談判；協商
negotiation|n.|談判
negotiator|n.|談判者
nepal|n.|尼泊爾
nervousness|n.|緊張
nest|n.|巢（language nest 語言巢）
newcomer|n.|新來者
night-side|adj.|夜面的
nineteenth|adj.|第十九的
ninety|num.|九十
ninety-five|num.|九十五
noah|n.|人名
nobel|n.|諾貝爾
northern|adj.|北方的
northwind|n.|公司名
note-taking|n.|做筆記
noticeable|adj.|明顯的
notification|n.|通知
novak|n.|人名
novgorod|n.|諾夫哥羅德（城市）
oak|n.|橡樹
obey|v.|遵守
object|n.|物體
observant|adj.|觀察力敏銳的
observer|n.|觀察者
obstacle|n.|障礙
obvious|adj.|明顯的
obviously|adv.|明顯地
occasionally|adv.|偶爾
oddly|adv.|奇怪地（oddly shaped 形狀怪異的）
offline|adv.|離線地；在現實生活中
okafor|n.|人名
okoye|n.|人名
olivia|n.|人名
onto|prep.|到…上面
opening|n.|職缺；空位
operate|v.|運作
opposed|adj.|反對的
optional|adj.|選擇性的
ordinary|adj.|一般的
organic|adj.|有機的
organism|n.|生物
organization|n.|組織；結構
organizer|n.|主辦人
orientation|n.|新生訓練；方向感
osei|n.|人名
osmosis|n.|滲透（reverse osmosis 逆滲透）
ostrom|n.|人名
otherwise|adv.|否則；不然
ouch|interj.|唉喲
out-of-order|adj.|故障的
outdoor|adj.|戶外的
outline|n.|大綱
output|n.|產量
overall|adv.|整體來說
overestimate|v.|高估
overgrazing|n.|過度放牧
overlap|v.|重疊
overload|n.|超載（choice overload 選擇過載）
overlook|v.|忽略
overwhelm|v.|壓過；淹沒
ownership|n.|所有權
pantheon|n.|萬神殿
paradox|n.|矛盾；悖論
paris|n.|巴黎
partial|adj.|部分的
particle|n.|微粒
partnership|n.|合作關係
patch|n.|一小塊
patel|n.|人名
pathway|n.|路徑
paycheck|n.|薪水
payment|n.|付款
pedestrian|n.|行人
pedestrian-only|adj.|行人專用的
penalty|n.|懲罰
penetrate|v.|穿透
penny|n.|一分錢
pepper|n.|甜椒；胡椒
percentage|n.|百分比
perceive|v.|察覺；感知
performance|n.|表演；表現
permanent|adj.|永久的
permit|n.|許可證；v. 允許
persian|n.|波斯貓
perspective|n.|觀點；角度
petition|n.|請願書
pharmacy|n.|藥局
phenomenon|n.|現象
physician|n.|醫師
pickup|n.|領取
pill|n.|藥丸
placebo|n.|安慰劑
placement|n.|實習；安置
plains|n.|平原（the Great Plains 大平原）
planetarium|n.|天文館
planetary|adj.|行星的
planner|n.|計畫表；規劃工具
plaster|n.|灰泥；v. 抹灰泥
pleasant|adj.|宜人的
plot|n.|一小塊地
plow|v.|犁（田）；開墾
plus|conj.|而且
pollinate|v.|授粉
polluted|adj.|被污染的
portable|adj.|可攜式的
pose|v.|造成（問題）
possibly|adv.|可能
poster|n.|海報
potential|adj.|潛在的
power|v.|供電給
prairie|n.|大草原
pre-lab|adj.|實驗課前的
preceding|adj.|之前的
precipitation|n.|降水（雨、雪）
precise|adj.|精確的
precision|n.|精確
predictable|adj.|可預測的
preference|n.|偏好
preparation|n.|準備
preschool|n.|幼兒園
prescribe|v.|開（藥）
present-day|adj.|現今的
preserve|v.|保存
prevent|v.|防止
prey|n.|獵物
principle|n.|原則
prior|adj.|先前的
priority|n.|優先
priya|n.|人名
privatization|n.|私有化
privatize|v.|私有化
privilege|n.|特權
procrastinate|v.|拖延
prof|n.|教授（Professor 的縮寫）
professional|n.|專業人士
profitable|adj.|有利可圖的
progress|n.|進展（in progress 進行中）
project-based|adj.|以專題為主的
prolonged|adj.|長期的
prompt|n.|題目；提示；v. 促使
property|n.|財產；物品（lost property 失物）
proposed|adj.|提議的
protection|n.|保護
protective|adj.|保護的
psychologist|n.|心理學家
publicity|n.|宣傳
publisher|n.|出版社
pump|v.|抽（水）
punish|v.|懲罰
purple|adj.|紫色的
puzzle|n.|謎題；v. 使困惑
quantity|n.|數量
questionnaire|n.|問卷
quite|adv.|相當；非常
rack|n.|架子
radiation|n.|輻射
range|n.|範圍；種類
rapidly|adv.|迅速地
rational|adj.|理性的
raw|adj.|原始的（raw data 原始資料）
reaction|n.|反應
react|v.|起反應
reader|n.|讀者
realism|n.|真實性
realistic|adj.|實際的
realistically|adv.|實際地
reality|n.|現實
reappear|v.|再次出現
reasonably|adv.|相當地；合理地
reassure|v.|使安心
reassuring|adj.|令人安心的
rebuild|v.|重建
rec|n.|休閒（rec center 休閒中心）
recalculate|v.|重新計算
reconsider|v.|重新考慮
recording|n.|錄音；錄影
recreate|v.|重現
recreation|n.|休閒娛樂
recruit|v.|招募
recruiter|n.|招募人員
reed|n.|人名
refill|v.|再裝滿；儲值
refrigerator|n.|冰箱
refuse|v.|拒絕
registrant|n.|報名者
regret|n.|後悔
reinforce|v.|強化
reject|v.|拒絕；退貨
related|adj.|相關的
relativity|n.|相對論（linguistic relativity 語言相對論）
relearn|v.|重新學習
relevant|adj.|相關的
relief|n.|鬆了一口氣
relieved|adj.|放心的
religion|n.|宗教
remotely|adv.|遠距地
renaissance|n.|文藝復興
renovate|v.|翻修
renovation|n.|翻修工程
rental|n.|出租房屋
repay|v.|償還；賠償
repeated|adj.|一再的
replaceable|adj.|可替換的
replacement|n.|替換品
reproduction|n.|繁殖
reputation|n.|名聲
requirement|n.|要求；必修
reread|v.|重讀
rerun|v.|重新進行
reservoir|n.|蓄水庫；儲存庫
resist|v.|抗拒
respond|v.|回應
responsibility|n.|責任
responsible|adj.|負責的
restore|v.|恢復
retail|n.|零售
retailer|n.|零售商
retire|v.|退休
retrieval|n.|提取（retrieval practice 提取練習）
retrieve|v.|取回；回想
reuse|v.|重複使用
reveal|v.|揭露；顯示
revenue|n.|收入
reverse|adj.|反向的
reviewer|n.|審查者
revival|n.|復興
revive|v.|復興；復活
rewrite|v.|重寫
reyes|n.|人名
rid|v.|擺脫（get rid of）
rider|n.|乘客；騎乘者
rigged|adj.|被動了手腳的
ring-shaped|adj.|環狀的
rival|n.|對手
roast|v.|烘烤
rocky|adj.|岩石構成的
rose|v.|上升（rise 的過去式）；n. 玫瑰
routine|adj.|例行的
routinely|adv.|經常地；例行地
rumble|n.|隆隆聲
rush-hour|adj.|尖峰時段的
russia|n.|俄羅斯
sag|v.|下陷
salary|n.|薪水
salt-tolerant|adj.|耐鹽的
samuel|n.|人名
sand|n.|沙
sara|n.|人名
satiation|n.|飽足（predator satiation 捕食者飽足）
savings|n.|存款
scarce|adj.|稀少的
scattered|adj.|分散的
scholarly|adj.|學術的
scroll|v.|滑（手機）
seasonal|adj.|季節性的
seawater|n.|海水
secco|n.|乾壁畫（fresco secco）
sediment|n.|沉積物
seed-eating|adj.|吃種子的
seep|v.|滲透
self-control|n.|自制力
self-healing|n.|自我修復
seller|n.|賣家
senate|n.|評議會
senior|n.|年長者
separate|adj.|分開的；v. 分開
separately|adv.|分別地
sequence|n.|順序
series|n.|一系列
server|n.|伺服器
settle|v.|解決；決定
severe|adj.|嚴重的
shallow|adj.|淺的；膚淺的
shampoo|n.|洗髮精
shed|n.|小屋；工具棚
sheet|n.|一張（紙）
shift|n.|班；轉變；v. 轉移
shrimp|n.|蝦
shrink|v.|縮小
shutoff|n.|關閉；停水
sichuan|n.|四川
sign-up|n.|報名
silent|adj.|安靜的
simplify|v.|簡化
simulation|n.|模擬
sincerely|adv.|誠摯地（信件結尾）
sinkhole|n.|天坑；地陷
sink|n.|（carbon sink 碳匯）
sistine|n.|西斯汀（禮拜堂）
six-month|adj.|六個月的
skeptical|adj.|懷疑的
slow-growing|adj.|生長緩慢的
small-town|adj.|小鎮的
sneakers|n.|運動鞋
sofia|n.|人名
software|n.|軟體
sophisticated|adj.|精密的；複雜的
sort|v.|分類
southeast|n.|東南
southern|adj.|南方的
span|v.|跨越
spatial|adj.|空間的
specialized|adj.|專門的
specific|adj.|特定的；具體的
spectacular|adj.|壯觀的
spectator|n.|觀眾
spin|v.|旋轉
spot|n.|斑點；地點
spotlight|n.|聚光燈
spotted|adj.|有斑點的
spreadsheet|n.|試算表
square|n.|方塊；正方形
squirrel|n.|松鼠
stabilize|v.|使穩定
stain|n.|污漬
starlight|n.|星光
status|n.|地位
steadily|adv.|穩定地；持續地
steady|adj.|穩定的
stellar|adj.|恆星的
stock|n.|股票（stock exchange 證券交易所）
strand|n.|一根（髮絲）
streetlight|n.|路燈
strength|n.|力量；優勢
stress|n.|壓力
stressful|adj.|有壓力的
stretch|v.|拉伸
strict|adj.|嚴格的
stroller|n.|嬰兒推車
structure|n.|建築物；結構
struggle|v.|掙扎；努力
stuff|n.|東西
subsidy|n.|補助
substance|n.|物質
substantial|adj.|大量的
substitute|n.|替代品
subtropical|adj.|亞熱帶的
succeed|v.|成功
suffer|v.|受損；受苦
sulfur|n.|硫（sulfur dioxide 二氧化硫）
sun-like|adj.|類似太陽的
sunscreen|n.|防曬乳
superficial|adj.|膚淺的
superior|adj.|較好的
supervise|v.|監督；管理
supervision|n.|監督
supplier|n.|供應商
surroundings|n.|環境
susceptible|adj.|易受影響的
swallow|v.|吞沒
swap|n.|交換
sweden|n.|瑞典
sweep|v.|席捲
swiss|adj.|瑞士的
switch|v.|轉換
symptom|n.|症狀
sync|n.|同步
ta|n.|助教（teaching assistant）
tabby|adj.|虎斑的
tangled|adj.|糾結的
targeted|adj.|有針對性的
task|n.|任務
tasty|adj.|美味的
technician|n.|技術人員
teenager|n.|青少年
telephone|n.|電話
telescope|n.|望遠鏡
temple|n.|寺廟
ten-hour|adj.|十小時的
tend|v.|往往會
terminator|n.|明暗界線（terminator zone）
territorial|adj.|領土的
territory|n.|領域；領土
therefore|adv.|因此
thirteenth|adj.|第十三的
thomas|n.|人名
thought|n.|想法
three-quarters|n.|四分之三
tick|n.|蜱（壁蝨）
timesheet|n.|工時表
tire|n.|輪胎
title|n.|書名；標題
tolerate|v.|容忍
toner|n.|碳粉
ton|n.|噸
top-down|adj.|由上而下的
topsoil|n.|表土
torn|adj.|猶豫不決的（torn between）
torres|n.|人名
tough|adj.|困難的
tower|n.|塔
trace|n.|痕跡
tractor|n.|拖拉機
tradition|n.|傳統
trail|n.|步道
trainer|n.|教練
transfer|v.|轉移；（學分）轉換
transition|n.|轉變
transit|n.|大眾運輸；（天文）凌日
treasury|n.|國庫
treatment|n.|治療
trial|n.|試行
trick|n.|訣竅
tricky|adj.|棘手的
trigger|v.|引發
trillion|n.|兆
truck|n.|卡車
tune|n.|曲調
tutor|n.|家教；輔導員
tversky|n.|人名
twelve-year-old|n.|十二歲的孩子
twenty-five|num.|二十五
twenty-four|num.|二十四
twenty-page|adj.|二十頁的
two-hour|adj.|兩小時的
two-minute|adj.|兩分鐘的
tyler|n.|人名
typical|adj.|典型的
ugly|adj.|醜的
unable|adj.|不能的
unaffected|adj.|不受影響的
unambitious|adj.|沒有企圖心的
unattended|adj.|無人看管的
unaware|adj.|沒有察覺的
uncertainty|n.|不確定性
uncomfortable|adj.|不舒服的
uncomfortably|adv.|不舒服地
uncommon|adj.|不常見的
underestimate|v.|低估
undergraduate|n.|大學部學生
underneath|prep.|在…底下
understandable|adj.|可以理解的
understandably|adv.|可以理解地
uneven|adj.|不平的；不均的
unexpected|adj.|意外的
unfair|adj.|不公平的
unfamiliar|adj.|不熟悉的
unfilled|adj.|未補滿的
unhelpful|adj.|沒有幫助的
uninhabitable|adj.|不適合居住的
unique|adj.|獨特的
unit|n.|單位；（公寓）一戶
united|adj.|聯合的（United Nations 聯合國）
unlimited|adj.|無限的
unlock|v.|解鎖
unpleasant|adj.|令人不快的
unrealistic|adj.|不切實際的
unrelated|adj.|無關的
unreliable|adj.|不可靠的
unsafe|adj.|不安全的
unstoppable|adj.|勢不可擋的
unsure|adj.|不確定的
unthinkable|adj.|無法想像的
unwell|adj.|不舒服的
upland|adj.|高地的
upload|v.|上傳
upon|prep.|在…之上
upstairs|adv.|在樓上
upward|adv.|向上
urge|v.|呼籲；力勸
urgent|adj.|緊急的
useless|adj.|無用的
valencia|n.|瓦倫西亞（城市）
valid|adj.|有效的
value|n.|價值；數值
van|n.|廂型車
variation|n.|差異；變化
varnish|n.|亮光漆
vehicle|n.|車輛
vent|n.|通風口
vest|n.|背心
violate|v.|違反
violation|n.|違規
virtual|adj.|虛擬的
visa|n.|簽證
volcanic|adj.|火山的
voyage|n.|航行
wage|n.|工資
ward|n.|人名
warning|n.|警告
water-based|adj.|水性的
weakness|n.|弱點
wearer|n.|穿戴者
weed|v.|除草
weeknight|n.|平日晚上
well-designed|adj.|設計良好的
well-known|adj.|著名的
well-studied|adj.|被大量研究的
westfield|n.|地名
whatever|pron.|不管什麼
wheat|n.|小麥
wheel|n.|輪盤；輪子
whenever|conj.|每當
whiteboard|n.|白板
whitfield|n.|人名
whorf|n.|人名
widen|v.|拓寬
widespread|adj.|普遍的
windbreak|n.|防風林
winner|n.|勝選者；贏家
withdraw|v.|退選；撤回
wobble|v.|搖晃
work-study|n.|工讀（計畫）
worth|adj.|值得的
yimithirr|n.|語言名（Guugu Yimithirr）
york|n.|約克（New York 紐約）
zealand|n.|紐西蘭（New Zealand）
zero|num.|零
firsthand|adv.|親身地；第一手地
five-dollar|adj.|五美元的
glad|adj.|樂意的；高興的
invitation|n.|邀請
noisy|adj.|吵鬧的（最高級 noisiest）
ortega|n.|人名
second-year|adj.|二年級的
semester-long|adj.|為期一學期的
america|n.|美洲；美國
apology|n.|道歉
britain|n.|英國
calendar|n.|曆法；日曆
canadian|adj.|加拿大的
cautious|adj.|謹慎的
citizen|n.|公民（citizen science 公民科學）
classify|v.|分類
congress|n.|（美國）國會
conventional|adj.|傳統的；一般的
creation|n.|創造；建立
crowd-loving|adj.|喜歡群聚的
decorate|v.|裝飾
distort|v.|扭曲
dramatic|adj.|劇烈的
drawback|n.|缺點
eleven-fifteen|n.|十一點十五分
enthusiasm|n.|熱情
exposure|n.|暴露；接觸
galaxy|n.|星系
guideline|n.|規定；準則
impermeable|adj.|不透水的
insulate|v.|隔熱；隔絕
launch|v.|推出；發起
locust|n.|蝗蟲
longest-running|adj.|持續最久的
marta|n.|人名
minimum|adj.|最少的；n. 最小值
overnight|adj.|過夜的
phase|n.|階段；型態
railroad|n.|鐵路
railway|n.|鐵路
rainfall|n.|降雨量
regulate|v.|管制；規範
reinforcement|n.|加強；補強
remedy|n.|解決辦法
rooftop|n.|屋頂
safeguard|n.|保護措施
satellite|n.|衛星
schoolteacher|n.|學校老師
seek|v.|尋找
serotonin|n.|血清素
shield|v.|保護；遮擋
solitary|adj.|獨居的
specifically|adv.|具體來說
split|v.|分攤
strike|v.|（鐘）敲響（過去式 struck）
structural|adj.|結構的
sundial|n.|日晷
sunset|n.|日落
surgery|n.|手術
swarm|n.|（昆蟲）一大群
tar|n.|焦油；柏油
transformation|n.|轉變
transform|v.|轉變
uneasy|adj.|不安的
vapor|n.|蒸氣（water vapor 水蒸氣）
vegetation|n.|植被；植物
wrist|n.|手腕
swirl|n.|漩渦（狀的花紋）
blotched|adj.|有大塊斑紋的
aboriginal|adj.|（澳洲）原住民的
cafe|n.|咖啡廳
entry|n.|入場（entry fee 入場費）
face-to-face|adj.|面對面的
fatigue|n.|疲勞
graduation|n.|畢業
mouse|n.|老鼠（複數 mice）
motivate|v.|激勵；促使
navy-blue|adj.|海軍藍的
nearby|adj.|附近的
oil|n.|油
propose|v.|提議
resume|n.|履歷（résumé）
tomas|n.|人名
acquaintance|n.|點頭之交；熟人
aerodynamic|adj.|空氣動力學的；流線型的
affordability|n.|價格可負擔；便宜
altarpieces|n.|祭壇畫（altarpiece 的複數）
alterations|n.|改變；更動（alteration 的複數）
amber|adj.|琥珀色的；n. 琥珀
amygdala|n.|杏仁核（大腦中與恐懼有關的區域）
anthropologists|n.|人類學家（anthropologist 的複數）
archaeologist|n.|考古學家
archaeologists|n.|考古學家（archaeologist 的複數）
armbands|n.|臂環；臂章（armband 的複數）
artistic|adj.|藝術的
atoms|n.|原子（atom 的複數）
azurite|n.|藍銅礦（藍色礦物顏料）
bladders|n.|（動物的）膀胱（bladder 的複數）
buyback|n.|回收；買回（textbook buyback 二手教科書收購）
calculations|n.|計算（calculation 的複數）
canoe|n.|獨木舟
captive|adj.|圈養的；被捕獲的
clinicians|n.|臨床醫師（clinician 的複數）
closeness|n.|親密；接近
coincides|v.|同時發生（coincide 的第三人稱單數）
collapsible|adj.|可摺疊的；可壓扁的
colonial|adj.|殖民的；殖民時期的
columnar|adj.|柱狀的（columnar jointing 柱狀節理）
columns|n.|柱子；柱狀物（column 的複數）
complementary|adj.|互補的
comprehensive|adj.|全面的；綜合的
conferred|v.|授予；賦予（confer 的過去式、過去分詞）
crumb|n.|（麵包的）內部組織；麵包屑
crushed|adj.|壓碎的；v. 壓碎（crush 的過去式、過去分詞）
cutters|n.|切割機（laser cutter 雷射切割機）（cutter 的複數）
dampers|n.|阻尼器；減震裝置（damper 的複數）
dizzy|adj.|頭暈的
docent|n.|（美術館、博物館的）導覽員
docents|n.|導覽員（docent 的複數）
dorm|n.|宿舍（dormitory 的簡稱）
dough|n.|麵糰
drawers|n.|抽屜（drawer 的複數）
drawings|n.|圖；素描（drawing 的複數）
economized|v.|節省（economize 的過去式、過去分詞）
electronically|adv.|以電子方式
enzyme|n.|酵素
epidemiology|n.|流行病學
exaggeration|n.|誇大；誇張
exhaustion|n.|筋疲力盡；衰竭
eyewitnesses|n.|目擊者（eyewitness 的複數）
fatty|adj.|含脂肪的；油脂的
finest|adj.|最好的；最精細的（fine 的最高級）
flaky|adj.|易剝落的；片狀的
flattering|adj.|討好的；奉承的
froze|v.|僵住不動；結冰（freeze 的過去式）
glazes|n.|（陶瓷的）釉料（glaze 的複數）
granules|n.|顆粒；細粒（granule 的複數）
grayish|adj.|帶灰色的；灰灰的
handout|n.|講義；（發給大家的）資料
hardens|v.|變硬（harden 的第三人稱單數）
hatchlings|n.|剛孵出的幼體（hatchling 的複數）
heap|n.|一堆
heaps|n.|堆（heap 的複數）
hexagons|n.|六邊形（hexagon 的複數）
impractical|adj.|不實際的；不實用的
impurities|n.|雜質（impurity 的複數）
injustice|n.|不公正；不義
inland|adv.|往內陸；adj. 內陸的
interpret|v.|解讀；詮釋
interpreted|v.|解讀；詮釋（interpret 的過去式、過去分詞）
intimidating|adj.|令人畏懼的；令人卻步的
irritating|adj.|令人惱火的
jointing|n.|（岩石的）節理（columnar jointing 柱狀節理）
jolt|v.|猛然一動；震一下
kennel|n.|狗舍；犬籠
knead|v.|揉（麵糰等）；揉捏
laborious|adj.|費力的；辛苦的
lapis|n.|青金石（lapis lazuli）
lava|n.|熔岩
lawyers|n.|律師（lawyer 的複數）
lazuli|n.|青金石（lapis lazuli）
leashes|n.|牽繩（leash 的複數）
literal|adj.|字面上的；實際的
makerspace|n.|創客空間（共用工具的工作室）
meanders|n.|（河流的）曲流；蜿蜒處（meander 的複數）
midden|n.|貝塚；垃圾堆（古代遺址）
middens|n.|貝塚（midden 的複數）
mold|n.|模子；模具
momentary|adj.|片刻的；短暫的
mucus|n.|黏液
musicians|n.|音樂家（musician 的複數）
mussels|n.|淡菜；貽貝（mussel 的複數）
mutualism|n.|互利共生
neuroscientists|n.|神經科學家（neuroscientist 的複數）
neutralizes|v.|中和（neutralize 的第三人稱單數）
nonreligious|adj.|非宗教的
notable|adj.|著名的；值得注意的
noticeably|adv.|明顯地
nozzles|n.|噴嘴（nozzle 的複數）
obligation|n.|義務；責任
obligations|n.|義務（obligation 的複數）
obliged|adj.|有義務的（be obliged to 必須）
obscure|v.|掩蓋；使模糊；adj. 不清楚的
observatory|n.|天文台
occasional|adj.|偶爾的；不常的
overstates|v.|誇大（overstate 的第三人稱單數）
oxbow|n.|牛軛（oxbow lake 牛軛湖）
oxide|n.|氧化物（iron oxide 氧化鐵）
pianoforte|n.|鋼琴（舊稱）
plaza|n.|廣場
plucked|v.|撥（弦）；摘（pluck 的過去式、過去分詞）
plucking|v.|撥（弦）；摘（pluck 的 -ing 形）
poked|v.|戳（poke 的過去式、過去分詞）
prawn|n.|明蝦；大蝦
pre|prefix|預先（pre-approved 事先核准的）
predatory|adj.|掠食性的
prestige|n.|聲望；威望
printmaking|n.|版畫製作
protested|v.|抗議（protest 的過去式、過去分詞）
pyramid|n.|金字塔
pyramids|n.|金字塔（pyramid 的複數）
rarity|n.|稀有；罕見
realign|v.|重新排列；重新對齊
rearranged|v.|重新排列（rearrange 的過去式、過去分詞）
reciprocate|v.|回報；互換
reciprocity|n.|互惠；互相回報
reconsolidation|n.|（記憶的）再鞏固
reddish|adj.|帶紅色的；微紅的
redo|v.|重做
refined|v.|改進；修正（refine 的過去式、過去分詞）
reindeer|n.|馴鹿
rejection|n.|拒絕；排斥
relabel|v.|重新貼標籤
reprint|v.|重印；n. 重印本
reprinting|v.|重印（reprint 的 -ing 形）
reprints|v.|重印（reprint 的第三人稱單數）；n. 重印本
reprogramming|n.|重新設定程式
resealed|v.|重新封好（reseal 的過去式、過去分詞）
restated|v.|重述（restate 的過去式、過去分詞）
riverbank|n.|河岸
robes|n.|長袍（robe 的複數）
rust|n.|鐵鏽；v. 生鏽
saltier|adj.|更鹹的（salty 的比較級）
scholar|n.|學者
seasick|adj.|暈船的
semiprecious|adj.|半寶石的（semiprecious stone 半寶石）
shellfish|n.|貝類；有殼的海鮮
silhouette|n.|輪廓；剪影
skyline|n.|（城市的）天際線
skyscraper|n.|摩天大樓
skyscrapers|n.|摩天大樓（skyscraper 的複數）
sociologist|n.|社會學家
sparse|adj.|稀疏的；簡略的
stale|adj.|（麵包）不新鮮的；變硬的
stickiness|n.|僵固性（price stickiness 價格僵固）；黏性
swings|v.|擺動（swing 的第三人稱單數）
tack|n.|圖釘；平頭釘
tempting|adj.|誘人的；令人想要的
texture|n.|口感；質地
tone|n.|音調；聲音
traumatic|adj.|造成創傷的
tropics|n.|熱帶地區（the tropics）
ultramarine|n.|群青（深藍色顏料）
underlayer|n.|底層
unimpressive|adj.|不起眼的；不令人印象深刻的
unopened|adj.|未開封的
unstable|adj.|不穩定的
unsuitable|adj.|不適合的
upside|n.|上面（upside down 上下顛倒）
upstream|adv.|往上游；adj. 上游的
usefulness|n.|用處；有用
vaccinated|adj.|接種過疫苗的；v. 接種疫苗（vaccinate 的過去式、過去分詞）
vaccination|n.|疫苗接種
vibrate|v.|震動；振動
voluntary|adj.|自願的
weakest|adj.|最弱的（weak 的最高級）
who'd|—|who had／who would 的縮寫
who've|—|who have 的縮寫
woodblock|n.|木刻版（woodblock print 木刻版畫）
worthwhile|adj.|值得的
wrasse|n.|隆頭魚（cleaner wrasse 裂唇魚，會幫其他魚清潔）
zinc|n.|鋅
kula|n.|庫拉交換圈（新幾內亞一帶島嶼間的禮物交換制度）
awkward|adj.|不方便的；笨拙的；尷尬的
reactivated|v.|重新啟動；重新喚起（reactivate 的過去式、過去分詞）
syringe|n.|注射筒；針筒
tin|n.|錫；錫罐
vouch|v.|擔保；證明（vouch for 為…作保）
quill|n.|羽管；羽毛筆（大鍵琴用來撥弦的撥片）
quills|n.|羽管（quill 的複數）
`;
