// 境界表（0.08.68 從 index.html 拆出來）：九大境界、突破、屬性成長、功底、天劫。index.html 在主程式前載入。
// REALMS：境界名；OLD_BCOST→BCOST：每個境界一到十層總靈氣（每境 ×12），QK＝新舊比（所有靈氣得失照它縮放）；BREQ：突破需要的修行 Lv；LMAX：最高層數（壓境到 13）；
// RM_STEP／LM_STEP：跨界倍率（每境 ×4、每層 ×1.12），OLD_RM：舊的每境 ×1.6，ZRL：各區算這個舊倍率時用的境界；TRIB_P／TRIB_QI：天劫傷害（生命上限倍數）與耗氣（佔 BCOST 比例）。
const RM_STEP=4, LM_STEP=1.12, OLD_RM=1.6, ZRL=[0,0,0,1,2,3,4,5,6];
const REALMS=['煉氣期','築基期','金丹期','元嬰期','化神期','煉虛期','合體期','大乘期','渡劫期'], TOP=REALMS.length-1;
const OLD_BCOST=[5000,40000,1.5e5,1e6,9e6,4.5e7,1.6e8,2.4e8,6e8], BCOST=OLD_BCOST.map((b,r)=>5000*Math.pow(12,r)), QK=BCOST.map((b,r)=>b/OLD_BCOST[r]), BREQ=[15,30,45,60,72,82,90,95];
const LMAX=13;
// six base attributes, all grown by cultivation: start 10, +2 per layer, +10 per breakthrough
const ATTR=[['gen','根骨','生命、防禦'],['ling','靈力','攻擊'],['shen','身法','出手速度'],['sen','神識','暴擊率'],['wu','悟性','技能經驗'],['fu','福緣','掉落、靈石、雙倍產出']];
// 功底: each 修行 step counts completions; 9 = one 周天. 49 周天 小成 (40%), 72 大成 (70%), 81 圓滿 (100%) of its bonus
const GD=[['氣力回復',50,'%'],['生命上限',15,'%'],['靈氣上限',15,'%'],['修行回復神識機率',100,'%'],['技能經驗',15,'%'],['天劫傷害',-15,'%'],['戰鬥傷害',15,'%'],['突破成功率',10,'%'],['全屬性',10,'%']];
const GD_ST=[[81,'圓滿',1],[72,'大成',0.7],[49,'小成',0.4]];
// attribute growth per 大境界, from the 屬性成長 sheet (columns follow ATTR): AT_LAYER[r] per layer climbed in realm r,
// AT_BREAK[r] on breaking into realm r (row 0 = starting values)
const AT_LAYER=[[3,4,2,1,0,0],[4,2,3,0,1,0],[2,4,3,1,0,0],[0,3,2,4,1,0],[0,2,1,4,3,0],[1,0,2,3,4,0],[4,3,0,2,1,0],[1,3,0,2,4,0],[4,2,0,3,1,0]];
const AT_BREAK=[[10,10,10,10,100,60],[400,200,30,0,10,0],[200,400,30,10,0,0],[0,300,20,40,10,10],[0,200,10,40,30,0],[100,0,20,30,40,10],[400,300,0,20,10,0],[100,300,0,20,40,10],[400,200,0,30,10,0]];
const TRIB_P=1.5, TRIB_QI=0.02;
