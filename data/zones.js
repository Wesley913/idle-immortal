// 區域表（0.08.68 從 index.html 拆出來）：歷練九區、妖獸、首領、財物、熱度。index.html 在主程式前載入。
// ZONES：區名、小怪、生命、攻擊、經驗、靈石、解鎖鬥級、境界；hp／atk 是基準，index.html 會再乘跨界倍率，並補上掉落與首領（z.drop、z.boss、z.enc）。
// ZFR／ZFL：各區小怪的境界與層數（index.html 再加上無間界層那一筆）；ZADJ：各區微調（hp、atk、ma＝小怪額外攻擊）；
// MOB_M／BOSS_M／RARE_M：小怪、首領、稀有首領倍率；WJ_M／WJ_UP：無間界層天魔分身的倍率與越打越強的上限；BN／BM：首領名與首領材料；VAL：各區一般與稀有財物。
const ZFR=[1,1,1,1,2,3,4,5,6], ZFL=[1,3,6,9,3,3,3,3,3];
const ZONES=[
 {n:'後山野林',m:'野狼',hp:25,atk:3,xp:8,st:[3,8],lv:1,rl:0},
 {n:'幽暗山谷',m:'山魈',hp:84,atk:7.2,xp:20,st:[10,22],lv:8,rl:0},
 {n:'妖獸森林',m:'妖虎',hp:166,atk:12,xp:45,st:[25,50],lv:20,rl:0},
 {n:'赤炎洞',m:'火蜥',hp:330,atk:21,xp:90,st:[60,110],lv:32,rl:1},
 {n:'玄冰淵',m:'冰蛟',hp:715,atk:34,xp:170,st:[120,220],lv:45,rl:2},
 {n:'魔域邊境',m:'魔將',hp:1310,atk:50,xp:320,st:[250,450],lv:60,rl:3},
 {n:'九幽冥河',m:'鬼將',hp:2370,atk:64,xp:550,st:[450,800],lv:75,rl:4},
 {n:'雷澤',m:'雷鵬',hp:4005,atk:75,xp:900,st:[800,1400],lv:85,rl:5},
 {n:'天外戰場',m:'天魔',hp:6500,atk:85,xp:1500,st:[1400,2400],lv:95,rl:6}];
// 財物: monsters drop valuables instead of 靈石 — a common one (60%) and a rare one (6%) per zone, sold by hand.
// Prices keep about the old stone income: common 1.5×, rare 12× the zone's average 靈石.
const VAL=[['狼皮','銀紋狼皮'],['山魈毛皮','山魈靈果'],['斑斕虎皮','虎魄'],['火蜥皮','赤炎晶'],['冰蛟鱗甲','寒玉髓'],['魔將殘甲','魔晶'],['鬼將殘幡','幽冥玉'],['雷鵬翎','雷擊木'],['天魔殘鎧','天魔血玉']];
// 歷練 熱度: every 探索 step (EXPLORE_MS) raises heat; low heat = small monsters or nothing, from HEAT_MID a 首領 may show,
// at full heat a 稀有首領 may show (meeting it cools heat to 0). Leaving 歷練 for any reason loses the heat.
const EXPLORE_MS=3000, HEAT_MAX=100, HEAT_MID=50, HEAT_STEP=1, HEAT_KILL=2, MOB_P=0.6, BOSS_P=0.04, RARE_P=0.05;
const BN=['狼王','山魈王','白額虎王','炎蜥王','冰蛟龍','魔帥','鬼王','雷鵬王','天魔尊'], BM=['狼王牙','山魈王心','白虎魂','炎蜥丹','蛟龍珠','魔帥印','鬼王旗','雷鵬精魄','天魔元神'];
const ZADJ={0:{hp:1,atk:3.93,ma:1},1:{hp:1.2,atk:3.51,ma:1},2:{hp:1.44,atk:3.33,ma:1},3:{hp:1.728,atk:2.26,ma:1},4:{hp:0.8,atk:3.96,ma:1.5},5:{hp:1,atk:5.26,ma:1},6:{hp:1,atk:5.89,ma:1},7:{hp:1,atk:6.89,ma:1},8:{hp:1,atk:8.91,ma:1}};
const MOB_M={hp:1,atk:0.125}, BOSS_M={hp:2,atk:0.19}, RARE_M={hp:3,atk:0.35};
const WJ_M={hp:3,atk:2.4};
const WJ_UP={hp:2,atk:1};
