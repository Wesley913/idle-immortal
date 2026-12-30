// 物品表（0.08.68 從 index.html 拆出來）：各類物品名稱、丹藥效果與時效、陣圖、垃圾、天材地寶、消耗品。index.html 在主程式前載入，用這些組出 ITEMS。
// 每張名稱表照 Tier 1–9 排；物品代號（h0、o3、p5…）由 index.html 依位置產生，存檔存的是代號，所以順序不要換、只能往後加。
// HERB 靈草、ORE 礦材、PILL 丹藥、WPN 兵器、ARM 護甲、LOOT 戰利品、BUG／BROOD 養殖的靈蟲與產物、BODY 煉體招式、FISH／DISH 魚與料理、TRS／TRES 法寶與天劫減免％；
// *_MS：限時丹藥每顆加的時間（一般、上品、極品）；BUFF：狀態列的限時效果；QM：上品、極品倍率；KIND_NAME：物品分類名稱。
const YQ_MS=[5,10,30].map(m=>m*60000);// 引氣丹 time added per pill: normal, 上品, 極品
const PY_MS=[5,10,30].map(m=>m*60000);// 培元丹 (Tier 6 pill); 0.06.25 every timed pill is 5/10/30 min (Wesley)
const ZH_MS=[5,10,30].map(m=>m*60000), ZH_QI=1e5;// 0.06.21 造化丹 (Tier 9 pill, was 冥蓮丹, same id p6): a flat 10萬 靈氣 each 修行, not scaled by realm
const XB_MS=[5,10,30].map(m=>m*60000), XB_P=0.01, XB_X=5;// 0.06.22 魔血丹 (Tier 5 pill, was 雪蓮丹, same id p3): 1% a 修行 for ×5 on that round's whole 靈氣 (buffs and 造化 included)
const MQ_MS=[5,10,30].map(m=>m*60000), MQ_P=0.05;// 0.06.23 魔氣丹 (Tier 8 pill, was 九轉丹, same id p5): like 魔血 at 5%; with both the chances add (6%), still ×5 and one crit a round
const NS_MS=[5,10,30].map(m=>m*60000);// 凝神丹 (Tier 4 pill): 歷練 heat
const BUFF={yq:{n:'引氣',pill:'引氣丹',qi:20,add:'引氣丹 5 分鐘、上品 10 分鐘、極品 30 分鐘'},hq:{n:'還靈',pill:'還靈丹',qi:90,add:'還靈丹每顆 5 分鐘'},ns:{n:'凝神',pill:'凝神丹',heat:2,add:'凝神丹 5 分鐘、上品 10 分鐘、極品 30 分鐘'},xb:{n:'魔血',pill:'魔血丹',crit:XB_X,p:XB_P,ct:'修煉每完成一次，有 1% 機率爆擊，這一次得到的靈氣（含其他丹藥與造化的加成）變成 5 倍（神識受損時沒有）。',add:'魔血丹 5 分鐘、上品 10 分鐘、極品 30 分鐘'},py:{n:'培元',pill:'培元丹',qi:200,add:'培元丹 5 分鐘、上品 10 分鐘、極品 30 分鐘'},mq:{n:'魔氣',pill:'魔氣丹',crit:XB_X,p:MQ_P,ct:'修煉每完成一次，有 5% 機率爆擊，這一次得到的靈氣（含其他丹藥與造化的加成）變成 5 倍（神識受損時沒有）。和魔血同時生效時機率相加，同一輪最多爆一次。',add:'魔氣丹 5 分鐘、上品 10 分鐘、極品 30 分鐘'},zh:{n:'造化',pill:'造化丹',flat:ZH_QI,add:'造化丹 5 分鐘、上品 10 分鐘、極品 30 分鐘'},
  // 武曲・點將：唯一算次數的狀態（0.08.57，Wesley：「接下來遭遇七次怪物都是Boss或是稀有boss」），S.wy＝還剩幾次
  wy:{n:'武運昌隆',src:'取用神通「武曲」。',fx:'歷練時每次探索都遇本區首領，熱度滿時為稀有首領。',add:'每次取用武曲 +7 次'},
  // 咖啡・提神（0.08.61，Wesley：「4小時內精神消耗減半」）：精神＝精，神識不受影響；再喝是重新算 4 小時，不累加。特濃咖啡是提神plus（0.08.62，剩 20%），兩個各自倒數，同時有時以 plus 為準
  tp:{n:'提神plus',src:'喝下特濃咖啡。',fx:'精神（精）的消耗只剩 20%，優先於提神。',re:'再喝一杯，重新從 4 小時算起'},
  ts:{n:'提神',src:'喝下咖啡。',fx:'精神（精）的消耗減半；有提神plus時以提神plus為準。',re:'再喝一杯，重新從 4 小時算起'}}, TS_MS=4*3600e3;
// 築基丹 (Tier 2 pill): eaten any time for 生命 and 靈氣 at once; also the 煉氣–金丹 breakthrough pill
const ZJ_QI=60;
const HERB=['靈草','凝露草','赤陽花','雪蓮','千年靈芝','九轉仙草','冥河蓮','紫雷竹','混沌青蓮'];
const ORE=['凡鐵礦','青銅礦','寒鐵礦','赤銅礦','星隕鐵','玄金礦','幽冥石','紫雷晶','混沌神鐵'];
const PILL=['引氣丹','築基丹','凝神丹','魔血丹','培元丹','魔氣丹','造化丹','紫雷丹','混沌丹'];
const WPN=['凡鐵劍','青銅劍','寒鐵劍','赤銅劍','星隕劍','玄金劍','幽冥劍','紫雷劍','混沌劍'];
const ARM=['凡鐵甲','青銅甲','寒鐵甲','赤銅甲','星隕甲','玄金甲','幽冥甲','紫雷甲','混沌甲'];
const LOOT=['狼牙','山魈毛','虎骨','火蜥鱗','冰蛟角','魔核','鬼將令','雷鵬羽','天魔心'];
const KIND_NAME={herb:'靈草',ore:'礦材',fish:'魚獲',brood:'蟲產',food:'料理',pill:'丹藥',elixir:'靈丹',wpn:'兵器',arm:'護甲',trs:'法寶',fm:'陣圖',loot:'戰利品',val:'財物',boss:'首領材料',tc:'天材地寶',use:'消耗品',drink:'飲品',byp:'伴生物品',egg:'靈獸蛋',junk:'垃圾'};
// 養殖 (採集): each tend grows that colony by one (max COL_MAX) and the harvest grows with it: 1 + colony/10 per tend
const BUG=['百花蜂','金絲蠶','赤火蠍','寒冰蠶','噬金蟲','血靈蠱','幽冥蝶','紫雷蜂','混沌蠱'],BROOD=['靈蜜','金蠶絲','蠍尾毒','冰蠶絲','金蟲甲','血蠱精','冥蝶粉','雷蜂蜜','混沌蠱晶'],COL_MAX=50;
const BODY=['鐵布衫','銅筋鐵骨','鍛骨法','易筋經','洗髓功','換血訣','鑄身法','雷體功','混元體'];
// 垃圾：釣魚沒上鉤、原本什麼都沒撈到的那一竿，有 JUNK_P 機會撈起一件（不扣氣、靈氣，不另給經驗；咖啡豆、快樂水、靈草礦材的機率不變）。坊市 1 靈石，沒有別的用處
const JUNK=[['junk0','破草鞋','不知哪位前輩御劍時甩掉的，只有左腳'],['junk1','生鏽空罐','肥宅快樂水的前世，罐底還印著「再來一罐」'],['junk2','水草','纏在魚鉤上的水草，一絲靈氣也沒有']],JUNK_P=0.1;
const FISH=['青鱗魚','銀線鯉','赤鰭魚','寒潭鱘','靈紋鱖','玄背鯤','冥河鮫','雷紋鰻','混沌鰲'],DISH=['烤青鱗','銀鯉湯','赤鰭羹','鱘魚膾','燉靈鱖','鯤背炙','鮫珠粥','雷鰻煲','混沌鰲宴'];
const TRS=['護身玉佩','青銅鈴','寒玉珠','赤焰葫蘆','星辰鏡','玄金印','幽冥幡','紫雷鐘','混沌珠'], TRES=[5,8,12,16,20,25,30,35,40];
const FMS=[{n:'殺伐陣圖',e:'傷害 +30%',lv:1,inp:{l0:2,o0:4}},{n:'金剛陣圖',e:'受到傷害 −30%',lv:25,inp:{l2:2,o2:4}},{n:'聚寶陣圖',e:'掉落與靈石 +50%',lv:40,inp:{l3:2,h3:4}}];
const QM=[1,1.3,1.6];
// 財: 天材地寶 — every breakthrough needs the current realm's one; always stocked in 坊市, bosses drop them rarely
const TC=['洗髓靈乳','凝金玄晶','元嬰果','化神花','虛空石','合道晶','大乘舍利','渡劫雷髓'], TC_P=[200,2000,12000,60000,3e5,1.2e6,3e6,8e6];
// 坊市-only consumables that refill 氣精神 at once: [name, bar, amount, base price (×3 per realm)]
const USEIT={yq:['回氣丹','q',50,30],qx:['清心香','j',50,30],ys:['養神丹','s',20,200],cf:['咖啡','j',3,20],cfx:['特濃咖啡','j',30,200],cola:['肥宅快樂水','all',1,10]};// 'all': 氣、精、神 each
// 伴生物品: gathering sometimes also yields 靈露 (herbs) / 靈晶 (ores), graded by tier (0–2 下品, 3–5 中品, 6–8 上品);
// ore veins also hide loose 靈石. They are refined into 天材地寶 (煉製「靈物」).
const GRADE=['下品','中品','上品'], BYP_P=0.04, BYP_STONE=0.03;
