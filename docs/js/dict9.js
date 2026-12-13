/* ===== 字典補充 9：全民英檢中級題目用到的字（中文參考 LTTC 中級參考字表） ===== */
const DICT_RAW9 = `
affair|n.|事務、事件
anxious|adj.|焦慮的、不安的；渴望做某事
aquarium|n.|魚缸、水族館
arrival|n.|抵達
barbecue|n./v.|烤肉、烤肉架、烤肉聚會；燒烤
basket|n.|籃子、線上購物籃
bean|n.|豆子、豆莢，豆科植物
behave|v.|表現
belt|n.|腰帶
birth|n.|出生、起源
boat|n.|船
bother|v./n.|打擾、使人煩擾；麻煩、令人煩惱的人(或事物)
bun|n.|小圓麵包
cashier|n.|收銀員、出納員
charity|n.|慈善事業、慈善機構、仁慈
chart|n.|圖表
check-in|n.|辦理登機手續、入住登記
cold|adj./n.|冷的、冷淡的；寒冷、感冒
communicate|v.|交流、溝通
convenience|n.|便利性、便利設施
deck|n.|甲板、(船或巴士的)層
departure|n.|啟程、離開
deserve|v.|值得、應得
dragon|n.|龍
drum|n.|鼓
editor|n.|編輯
embarrass|v.|使尷尬
entertain|v.|娛樂、款待
erase|v.|消除、擦掉
examine|v.|檢查
fashion|n.|流行時尚
fasten|v.|扣緊、使牢固
fond|adj.|喜歡的
forever|adv.|永遠
generous|adj.|慷慨的、大方的
germany|n.|德國
greedy|adj.|貪心的
halfway|adv.|在中途、中途的
heal|v.|癒合、治療
hire|v./n.|僱用；新僱員
injure|v.|受傷、傷害
injury|n.|傷害
intermediate|adj.|中級的、中間的
jealous|adj.|妒忌的
korea|n.|韓國
lady|n.|女士
loosen|v.|鬆開、變鬆
magazine|n.|雜誌
maker|n.|製作者
mayor|n.|市長
mechanic|n.|機械工、修理工
mouth|n.|嘴
national|adj.|全國的、民族的
onion|n.|洋蔥
palace|n.|宮殿
passport|n.|護照
pink|adj./n.|粉紅色的；粉紅色
polish|n./v.|拋光、亮光劑；擦亮、潤飾
popcorn|n.|爆米花
pour|v.|倒(出)、湧現
pretend|v.|假裝、扮作
proof|n.|證據、證實
queen|n.|皇后
quote|v./n.|引用、引述；引語
rainbow|n.|彩虹
realize|v.|瞭解、實現
rocket|n./v.|火箭；快速增長
shock|n./v.|震驚；使驚訝
sir|n.|先生
slippery|adj.|滑的
soda|n.|蘇打、汽水
spite|n.|惡意、怨恨
spoon|n.|湯匙
strawberry|n.|草莓
suitcase|n.|手提箱
sunrise|n.|日出
swift|adj.|迅速的、敏捷的
tag|n./v.|標籤；加標籤、附加
timetable|n./v.|時間表；為…安排時間
treasure|n./v.|寶藏；珍惜
unknown|adj.|未知的、無名的
upper|adj.|上面的、上部的
various|adj.|各式各樣的
vegetarian|adj./n.|素食主義的；素食主義者
vinegar|n.|醋
wander|v./n.|遊蕩、閒逛
wealth|n.|財富、富有、大量
coding|n.|寫程式
dying|adj.|垂死的（die 的 -ing）
longest|adj.|最長的（long 的最高級）
operation|n.|手術；運作
principal|n.|校長；主要的
wave|n./v.|（海）浪、波；揮手
sixteen|num.|十六
satisfied|adj.|滿意的
lay|v.|放置；產（卵）
upset|adj.|難過的、不高興的
aboard|adv./prep.|在（船、飛機、車）上
bagel|n.|貝果
barista|n.|咖啡師
belongings|n.|隨身物品、財物
businesswoman|n.|女企業家
check-up|n.|健康檢查
cosmetics|n.|化妝品
coupon|n.|優惠券
cruise|n./v.|乘船遊覽；巡航
daytime|n.|白天
dental|adj.|牙齒的、牙科的
drank|v.|喝（drink 的過去式）
filter|n./v.|濾紙、過濾器；過濾
gentleman|n.|紳士、先生（複數 gentlemen）
geopark|n.|地質公園
housekeeping|n.|（飯店）房務部
illegally|adv.|違法地
jellyfish|n.|水母
km|n.|公里（kilometer）
lessen|v.|減少、減輕
lever|n.|拉桿、槓桿
lifeguard|n.|救生員
luckily|adv.|幸運地
lying|v.|躺（lie 的 -ing）；說謊
muffin|n.|瑪芬蛋糕
mooncake|n.|月餅
pomelo|n.|柚子
purr|n./v.|（貓）呼嚕聲；發出呼嚕聲
removable|adj.|可移除的
reopen|v.|重新開放
sandbar|n.|沙洲
secondhand|adj.|二手的
self-introduction|n.|自我介紹
someday|adv.|有一天、將來某天
streak|n.|連續紀錄；條紋
stylish|adj.|時髦的
subtitle|n.|字幕
tapioca|n.|樹薯粉（tapioca balls 粉圓）
thrown|v.|丟（throw 的過去分詞）
unhappy|adj.|不快樂的、不滿意的
unwilling|adj.|不願意的
vacuum|n.|吸塵器（vacuum cleaner）；真空
yeah|int.|是啊（口語的 yes）
yoga|n.|瑜伽
zongzi|n.|粽子
english-speaking|adj.|說英語的
language-learning|adj.|語言學習的
short-time|adj.|短時間的
egg-standing|adj.|立蛋的
zongzi-making|adj.|包粽子的
com|n.|（網址）.com
dec|n.|十二月（December 的縮寫）
abby|n.|人名
allen|n.|人名
brian|n.|人名
ellen|n.|人名
jason|n.|人名
kelly|n.|人名
linda|n.|人名
mike|n.|人名
paul|n.|人名
liu|n.|人名（劉）
tsai|n.|人名（蔡）
wei-ting|n.|人名（瑋婷）
jadav|n.|人名
banqiao|n.|板橋（新北市）
hsinchu|n.|新竹
hong|n.|Hong Kong 香港
kong|n.|Hong Kong 香港
jiantan|n.|劍潭（捷運站）
raohe|n.|饒河（夜市）
yangmingshan|n.|陽明山
yehliu|n.|野柳
zhongshan|n.|中山（捷運站）
toronto|n.|多倫多（加拿大城市）
greenwood|n.|（校名）
happytrails|n.|（公司名）
lakeside|n.|湖畔；（飯店名）
coldest|adj.|最冷的（cold 的最高級）
gentlemen|n.|紳士們、先生們（gentleman 的複數）
achievement|n.|成就、成績
anytime|adv.|在任何時候
athlete|n.|運動員、擅長運動的人
attraction|n.|吸引力；景點（tourist attraction）
candy|n.|糖果
cliff|n.|懸崖、峭壁
doze|v./n.|打瞌睡、小睡
elementary|adj.|初級的、基礎的
eve|n.|前夕
failure|n.|失敗、故障
fool|n./v.|傻瓜；欺騙、愚弄
grandson|n.|孫子
master|n./v.|主人；精通
nowadays|adv.|現今
orphanage|n.|孤兒院
pacific|n./adj.|太平洋(的)
peaceful|adj.|和平的、平靜的
praise|v./n.|稱讚
pronunciation|n.|發音
puppy|n.|小狗
rush|v./n.|趕緊；匆忙
scenery|n.|風景
scold|v.|訓斥、責罵
slave|n./v.|奴隸；拚命工作
thanksgiving|n.|感恩節
troublesome|adj.|令人煩惱的
whistle|v./n.|吹哨子；哨子、哨聲
guesthouse|n.|民宿、小旅館
homeroom|n.|（班導師的）班級（homeroom teacher 導師）
omelet|n.|煎蛋捲（oyster omelet 蚵仔煎）
oyster|n.|牡蠣、蚵仔
taitung|n.|台東
taroko|n.|太魯閣
unforgettable|adj.|難忘的
wag|v.|搖（尾巴）
balloon|n.|氣球
booking|n.|預約、預訂
candle|n.|蠟燭
corn|n.|玉米
depart|v.|啟程、離開
dessert|n.|甜點
drama|n.|戲劇
dumpling|n.|餃子
feeling|n.|感覺、感情
ferry|n./v.|渡輪；運送
flashlight|n.|手電筒
forgive|v.|原諒
formula|n.|公式、方程式
frighten|v.|使驚恐
garbage|n.|垃圾
granddaughter|n.|孫女
household|n./adj.|家庭；家庭的
humid|adj.|潮濕的
kite|n.|風箏
latest|adj.|最新的
microwave|n./v.|微波(爐)
nap|n./v.|打盹；小睡
oven|n.|烤箱
pile|v./n.|堆；(一)堆
pineapple|n.|鳳梨
player|n.|運動員、演奏者、玩遊戲的人、播放器
scooter|n.|機車、滑板車
western|adj./n.|西方的；西方人、西部片
bangkok|n.|曼谷
bluesky|n.|（公司名）
bully|v./n.|霸凌；霸凌者
busier|adj.|更忙的（busy 的比較級）
chord|n.|和弦
comfortably|adv.|舒適地
fifth-grade|adj.|五年級的
fuse|n.|保險絲（fuse box 電箱）
kayaking|n.|划獨木舟
mart|n.|商場、賣場
oceancafe|n.|（店名）
podcast|n.|播客、網路廣播節目
problem-solving|adj.|解決問題的
ring-toss|n.|套圈圈
rough|adj.|（海浪）洶湧的；粗糙的
safari|n.|野生動物觀賞之旅
sauna|n.|三溫暖
stall|n.|攤位
takeoff|n.|起飛
tamsui|n.|淡水
tw|n.|（網址）.tw
vancouver|n.|溫哥華
www|n.|（網址）www
pop|adj.|流行的（pop music 流行音樂）
accountant|n.|會計師
alcohol|n.|酒、酒精
annoy|v.|使惱怒、打擾
balcony|n.|陽台、(劇院的)樓座
beginner|n.|初學者、新手
blame|v./n.|責備
castle|n.|城堡、堡壘
casual|adj.|(衣服)休閒的；不在意的、漫不經心的
chess|n.|西洋棋
comedy|n.|喜劇
crab|n.|螃蟹
decoration|n.|裝飾品
delete|v.|刪除
dig|v.|挖
dismiss|v.|解散、解雇、不考慮
employ|v.|雇用
escalator|n.|電扶梯
farewell|n./adj.|告別；告別的
foam|n./v.|泡沫；起泡沫
fold|v./n.|摺疊；褶(痕)
goat|n.|山羊
golden|adj.|金色的
hate|v./n.|厭惡
hesitate|v.|猶豫
incredible|adj.|難以置信的、極好的
jar|n.|(玻璃)罐子、一罐
lantern|n.|燈籠
leak|v./n.|滲漏、走漏；漏洞
lid|n.|蓋子；眼瞼
loaf|n.|一條（塊）包
mall|n.|購物中心
margin|n.|邊緣、差距
messy|adj.|凌亂的
mirror|n.|鏡子
mission|n.|任務、使命、使團
mystery|n.|神秘的事物、謎
personality|n.|個性
pillow|n.|枕頭
poem|n.|詩
pudding|n.|布丁
rapid|adj.|快速的
ribbon|n.|緞帶、絲帶
roll|v./n.|捲；(一)捲
selfish|adj.|自私的
shadow|n./v.|影子；遮蔽、跟蹤
shortage|n.|缺少、不足
sock|n.|襪子
steep|adj.|陡峭的
terrify|v.|使恐懼
thankful|adj.|感謝的
thoughtful|adj.|體貼的、深思熟慮的
threaten|v.|揚言要、威脅
tolerant|adj.|寬容的、忍耐的
traveler|n.|旅行者
waterfall|n.|瀑布
wise|adj.|有智慧的
yogurt|n.|優格
newest|adj.|最新的（new 的最高級）
plain|adj./n.|樸素的、平淡的；平原
flat|adj./n.|扁平的；公寓
tear|v./n.|撕（tear down 拆除）；眼淚
after-school|adj.|課後的
anna|n.|人名
david|n.|人名
sarah|n.|人名
papa|n.|爸爸；（店名）
basil|n.|羅勒、九層塔
bestseller|n.|暢銷商品
black-faced|adj.|黑臉的
spoonbill|n.|琵鷺（black-faced spoonbill 黑面琵鷺）
built-in|adj.|內建的
check-out|n.|退房
conversational|adj.|會話的
donation|n.|捐贈、捐款
fifteen-minute|adj.|十五分鐘的
one-hour|adj.|一小時的
ten-kilometer|adj.|十公里的
seventy-five|num.|七十五
round-trip|adj.|來回的
thank-you|adj.|感謝的（thank-you note 感謝卡）
not-too-sweet|adj.|不會太甜的
handmade|adj.|手工的
happykids|n.|（公司名）
heping|n.|和平（路名）
xinyi|n.|信義（路名）
ita|n.|Ita Thao 伊達邵
thao|n.|Ita Thao 伊達邵
kinmen|n.|金門
taoyuan|n.|桃園
tangyuan|n.|湯圓
illegal|adj.|違法的
kg|n.|公斤（kilogram）
loaves|n.|（麵包）條（loaf 的複數）
overslept|v.|睡過頭（oversleep 的過去式）
pier|n.|碼頭
ramen|n.|拉麵
ramp|n.|斜坡板、坡道
rinse|v.|沖洗
salon|n.|（美髮）沙龍、店
sandcastle|n.|沙堡
saver|n.|節省…的東西
scar|n.|疤痕
scrambled|adj.|炒的（scrambled eggs 炒蛋）
sugary|adj.|含糖的
sushi|n.|壽司
thrilled|adj.|非常興奮的
trustworthy|adj.|值得信賴的
ukulele|n.|烏克麗麗
wheelchair|n.|輪椅
wherever|conj.|無論在哪裡
code|n.|密碼、代碼
crispy|adj.|酥脆的
nursing|adj.|護理的、看護的（nursing home 老人院）
snowman|n.|雪人
rail|n.|鐵軌、鐵路（high-speed rail 高鐵）
skirt|n.|裙子
lightning|n.|閃電
racket|n.|球拍
grader|n.|……年級學生（eighth grader 八年級生）
slice|n.|片、薄片
bush|n.|灌木叢
bathtub|n.|浴缸
storybook|n.|故事書
faraway|adj.|遙遠的
chili|n.|辣椒
mad|adj.|生氣的；瘋狂的
picky|adj.|挑剔的（picky eater 挑食的人）
eater|n.|吃東西的人
stove|n.|爐子、瓦斯爐
pricey|adj.|昂貴的
seventieth|adj.|第七十的
bedtime|n.|就寢時間
non|prefix|非（non-member 非會員）
mat|n.|墊子（yoga mat 瑜珈墊）
lunchbox|n.|便當盒、午餐盒
noisier|adj.|比較吵的（noisy 的比較級）
checkout|n.|結帳櫃台
polka|n.|圓點（polka dots 圓點花紋）
tug|n.|用力拉（tug-of-war 拔河）
pedal|v.|踩踏板、騎（腳踏車）
assist|v.|協助、幫助
auto|adj.|自動的（auto-renew 自動續約）
compliment|n./v.|讚美、恭維
creature|n.|生物、動物
dump|v./n.|傾倒、丟棄；垃圾場
fortunately|adv.|幸運地、幸好
friendlier|adj.|比較友善的（friendly 的比較級）
furthermore|adv.|此外、而且
garment|n.|衣服、服裝
honesty|n.|誠實
husband|n.|丈夫
immigrant|n.|移民（移入的人）
inactivity|n.|不活動、缺乏運動
instruct|v.|指示、教導
intake|n.|攝取量
juicy|adj.|多汁的
maximum|n./adj.|最大量；最大的、最多的
meanwhile|adv.|同時、在此期間
mid|adj.|中間的（mid-June 六月中）
mislead|v.|誤導
motorcycle|n.|機車、摩托車
nighttime|n.|夜間
oppose|v.|反對
playful|adj.|愛玩的、開玩笑的
promotion|n.|促銷活動；升遷
quickest|adj.|最快的（quick 的最高級）
satisfy|v.|使滿意；滿足（條件）
scent|n.|氣味、香味
scoop|n./v.|一勺；用勺子舀
self|n.|自己、自我
sometime|adv.|某個時候
spacious|adj.|寬敞的
splash|v./n.|潑水、濺起；水花
sweetness|n.|甜度、甜味
undergo|v.|經歷、接受（修理、手術等）
uninterested|adj.|不感興趣的
unworn|adj.|沒穿過的
usage|n.|使用量、用法
villager|n.|村民
wasteful|adj.|浪費的
wettest|adj.|最潮濕的（wet 的最高級）
workload|n.|工作量
`;
