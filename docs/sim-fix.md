# 模擬工具修正規格：sim.js、newbie.js（sim-fix）

2026-12-30，從 main 83af3c2（v0.08.70）寫。只改 `tests/tools/` 裡的兩支工具和 `tests/README.md` 兩行；**遊戲本體（index.html、data/、i18n-en.js）一個字都不動**，所以不升版本、不加更新紀錄。

## 結論

- 兩支工具都不是遊戲壞了，是工具跟不上遊戲改版。
- 修好後（亂數種子 1）：
  - `sim.js`（只量修為，突破資源直接補齊）：從煉氣到渡劫十層約 **96 小時**。
  - `newbie.js`（真的照規則玩，材料自己湊）：第一世 **212 小時救世**；連跑 8 世，帶著神通一路降到 **162～169 小時**。
- 下面兩支檔案的完整內容已在 Duet 這邊用 main 83af3c2 實際跑過，輸出就是「驗收」一節的數字。mini3 只要照「怎麼套用」把檔案抽出來、跑驗收、推回這個分支。

## 卡住的原因

### sim.js（一直停在煉氣 13 層）
1. **突破要資源**：現在突破要靈草、礦材、戰利品、首領材料、天材地寶，sim.js 只會打坐，資源永遠不夠，`breakthrough()` 直接返回。
2. **築基起有天劫**：靈氣剛好夠付突破就衝，沒留靈氣護體，天劫必倒、掉三層，看起來像卡在化神。
3. **修行手段綁境界**：舊版只看修行等級挑功法，沒看 `id<=境界`。
4. **神識受損時修行沒有靈氣**：突破失敗後要先休息。

### newbie.js（12 小時停在煉氣 1 層）
1. **從來不升層**：遊戲已改成「升層由玩家按」，工具沒呼叫 `layerUp()`，所以永遠煉氣 1 層，採集（煉氣 3 層開）也沒開。這是「缺 h0、o0、c0」的真正原因。
2. **靈氣用完不回去修行**：採集、煉製、歷練都耗靈氣，不夠就自己停下、發呆進入神遊，工具一直重按採集。`S.qr`（靈氣調度）已經不存在。
3. **天材地寶配方過時**：現在是 靈露、靈晶 各 1，工具寫死 3。
4. **歷練開打的判斷用了舊的 S**：`const s=S()` 在迴圈頂端取一次，遊戲中途換掉存檔物件後一直讀到舊的，誤以為還在歷練。
5. **歷練不會自己吃藥、不回血**：要先回血再出發；渡劫期光靠修行回滿要約 36 小時（見下面「發現」）。
6. **品質品不算**：煉製等級高後多數煉出上品／極品（`p4q1`、`p4q2`），只數 `p4` 會永遠覺得不夠、一直煉。
7. **乾坤袋滿了**：練級產物、舊階材料沒賣，袋子滿後新東西進不來，整個卡住。
8. **不會群星之塔**：原本只跑到目標境界，沒有點星、登星、摘星，也沒有轉世。

## 新的做法

### sim.js：純修為下限
- 突破資源用 `d.mats()` 直接補齊，只量「修行有多快」。
- 衝突破前用 `tribPreview()` 看天劫：預計生命損失 < 目前生命 90% 才衝；靈氣滿了還扛不過，就壓境（11～13 層）提高靈氣上限。
- 神識受損時停下休息。固定亂數（第 3 個參數）。
- `tribPreview` 不在 `__dbg` 裡，工具在讀進來的程式字串上，把 `window.__sim={tribPreview};` 插在 `if(window.__TEST){window.__dbg={` 前面帶出來（只在工具裡，不改 index.html）。

### newbie.js：照規則玩到救世，可以多世
用法：`node tests/tools/newbie.js [每世最多小時=48] [目標=2] [亂數種子=1] [幾世=1]`，目標 0～8 是境界，**9 是救世（群星之塔三階）**。

每 30 秒（模擬時間）做一次決定：
- **時鐘**：`Date.now` 換成模擬時鐘，丹藥效果、坊市每小時補貨、救世計時都跟著模擬時間走；`Math.random` 換成固定種子。
- **升層**：一到十層一有靈氣就升；渡劫期只升到群星之塔該階需要的層數（3／6／9）。
- **突破**：十層、材料齊、修行等級夠、天劫扛得過才衝；扛不過就修行或壓境。
- **材料**：通用的 `plan(物品, 數量)` 往回推配方：採集得到的就採（等級不夠先練同類低階）、煉製得到的先湊材料再煉（煉製等級不夠就挑等級夠的最高配方練級）、戰利品和首領材料去對應歷練區（打不過就去能打的最高區練）、天材地寶買得起就在坊市買、不然自己煉、靈露靈晶靠採集伴生。
- **靈氣**：做事的耗費付不起就回去修行補到六成。
- **狀態**：疲憊、恍神，或神識受損又沒靈氣時休息。
- **歷練**：生命八成以上才出發、五成自動撤退；**還沒打輸過不設撤退**（第一次打輸才開放「治療」，坊市才會賣歸元術）。回血順序：歸元術＞青帝印＞吃回血的丹藥料理＞修行。
- **裝備**：乾坤袋裡最好的武器、護甲、法寶自動穿上。
- **洞府**：靈石有餘就升演武場、聚靈陣、靈脈、丹房並擴建（突破還要買天材地寶時先留那筆錢）。
- **賣東西**：這一步計畫用到的、這一境界突破要的、點星還沒獻滿的留著，其餘賣掉；袋子快滿就擴充。
- **神通**：貪狼、巨門一直開；祿存、廉貞、文曲、武曲有顆就取用（廉貞在受傷或狀態不好時、文曲在靈氣低於一半時、武曲在歷練中）。
- **群星之塔**：點星每種湊 33 個（或剩下的）就獻；登星去首領次數最少的區；摘星打無間界層。
- **多世**：一世救世後用 `resetToGate(false)` 轉世、按「進入洞府」，帶著神通、神遊 Rank、靈寵進下一世，最後印「各世對照」表。

輸出每一世都有：時間軸、各境界耗時、群星之塔三階完成時間、救世時間與分數、時間分配、**配方等待**（只是記錄，不是卡點：煉製等級夠了、材料來源還沒開放的配方與等了多久；模擬本身只做突破和群星之塔要的東西）、停滯狀態（24 小時沒升層、突破或完成塔階）。進度每 24 模擬小時印到 stderr。

工具用的、但 `__dbg` 沒有的函式（`tribPreview`、`equip`、`buyRing`、`rtGive`、`zQi`、`UPG`、`BREQ`…），一樣用插字串的方式帶成 `window.__nb`；點擊用遊戲自己的點擊處理（`press({a:'sh'})`、`'pip'`、`'buygl'`、`'gEnter'`）。找不到掛鉤就直接報錯，不會默默跑錯。

## 怎麼套用（mini3）

1. 在 sim-fix 分支（已含這份文件）上，從 repo 根目錄執行，把下面兩個區塊原封不動寫成檔案：

~~~
node -e 'const fs=require("fs"),s=fs.readFileSync("docs/sim-fix.md","utf8");let n=0;for(const m of s.matchAll(/<!-- file: (\S+) -->\n```js\n([\s\S]*?)\n```/g)){fs.writeFileSync(m[1],m[2]+"\n");n++;}console.log("寫了",n,"個檔")'
sha256sum tests/tools/sim.js tests/tools/newbie.js
~~~

   應該寫了 2 個檔，雜湊：
   - `tests/tools/sim.js` `19b103658d30c9ddd1e26e7a8b23eba9d0ec3f82b465ab09e2d12327ed3070c7`
   - `tests/tools/newbie.js` `67c380e54fadad41dc492faf1000a44cbd538450c3de0cab7eb13ffb6c0bd1f3`

2. `tests/README.md` 第 83～84 行改成：

```
node tests/tools/sim.js <聚靈陣等級> <最多小時> [亂數種子]   # 只修行（突破資源直接補齊），模擬每個境界花多久
node tests/tools/newbie.js <每世最多小時> <目標> [亂數種子] [幾世]   # 新手路線：從新存檔照規則自動玩，目標 9＝救世，可連跑多世帶神通
```

3. 跑驗收（下一節），跑 `bash tests/run.sh` 確認 153 支照舊全過（這次沒動遊戲，應該不會變）。
4. commit 推回 **sim-fix**，不要合併 main。commit 訊息：`tools: 修好 sim.js、newbie.js（升層、靈氣、配方推算、群星之塔、多世轉世）`。

## 驗收（亂數種子 1，main 83af3c2）

| 指令 | 預期 |
|---|---|
| `node tests/tools/sim.js 0 3000` | 最後一行「渡劫十層 96.4 小時」左右；築基 1.1、化神 5.9、合體 24.1、渡劫 72.6 |
| `node tests/tools/newbie.js 48 2` | 不到 1 秒；4h01 踏入築基、6h04 踏入金丹 |
| `node tests/tools/newbie.js 1000 9 1 1` | 約 30 秒；`== 救世 模擬 211h58 遊戲結算 211.9 小時 分數 531032` |
| `node tests/tools/newbie.js 1000 9 1 8` | 約 4 分鐘；「各世對照」最後一欄 212.0、209.8、194.8、188.9、190.9、172.0、162.3、168.9 |

同一種子每次輸出一樣。數字對不上先確認 main 是不是 83af3c2；之後遊戲改版數字會變，這張表只用來驗這次的修正。

## 這個玩法的限制（看數字時要記得）

它是「照提示一路做下去」的貪心新手，不是最佳玩法：一次只做一件事（不用三魂輪轉）、不煉體、不種靈田、不養靈寵、不強化法寶、每 30 秒才決定一次。所以救世時間偏慢，適合看**哪裡卡、各世怎麼變**，不適合當玩家實際成績。

## 初步發現（下一步要細看）

- **第一世不缺錢**：這個玩法下靈石一直夠買天材地寶，元嬰期沒有停在缺錢；化神後的洞府擴建也是有錢就升。12/19 盤點的缺錢問題，要等下一步分開「第一世無神通」和「之後幾世」再確認。
- **多世曲線偏平**：8 世從 212 降到 162～169 小時（約 −22%），渡劫期的點星與登星每世都要 110～125 小時，佔大半。神通沒帶來明顯的「高速成長期」，可能是這個玩法沒把神通用到位（例如祿存產錢，但這個玩法本來就不缺錢），也可能是後期內容本身是瓶頸，下一步要拆開看。
- **療傷每世 40～60 小時**：渡劫期修行回血回滿要約 36 小時（化神 3 小時、合體 12 小時、大乘 19 小時）。治療要先打輸一次才開，歸元術要坊市剛好有貨。新手如果一直設撤退、沒打輸過，後期回血會非常慢。
- **煉氣期休息佔 1/3**：煉氣期 4 小時裡約 1.4 小時在等疲憊、恍神恢復。
- **寒鐵甲、赤鰭羹**：這次 8 世都沒等到，煉製等級到 18 時養殖（築基 6 層）早就開了。「配方等待」表只是記錄：模擬只做突破和群星之塔要的東西，不會去做非必要的武器、護甲、料理，所以表上的項目不是卡點、不擋主線。表裡出現的 Lv 1 凡鐵劍、凡鐵甲、烤青鱗，只表示煉製一開就看得到這三個配方，但要戰利品和魚，歷練（築基 3 層）開了才做得出來；玩家不做也不影響進度。專心練煉製的玩家會不會在築基 6 層前就到 Lv 18，下一步另外驗。

## 檔案內容

<!-- file: tests/tools/sim.js -->
```js
// progression sim using the real game engine: node sim.js <聚靈陣Lv> <maxHours> [亂數種子=1]
// 只算修為：突破資源直接補齊（d.mats()），量「純修行」從煉氣到渡劫十層的下限時間。不是新手路線，新手路線看 newbie.js
const SEED=+process.argv[4]||1;
Math.random=(a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;})(SEED);
let js=require('../src').html.split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
js=js.replace('if(window.__TEST){window.__dbg={','if(window.__TEST){window.__sim={tribPreview};window.__dbg={');
(0,eval)(js);
const d=window.__dbg,X=window.__sim,S=()=>d.S,UP=+process.argv[2]||0,MAXH=+process.argv[3]||3000;
S().up.qi=UP;
const REALMS=['煉氣','築基','金丹','元嬰','化神','煉虛','合體','大乘','渡劫'];
const acts=d.SK.meditate.acts,H=3600e3,STEP=60e3;
// 修行手段綁定境界（a.id<=realm）：挑每秒靈氣最高、等級與境界都夠的那招
const best=()=>{let b=null,v=0;for(const a of acts){if(a.lv>d.lv('meditate')||a.id>S().realm||!a.qi)continue;const r=a.qi/a.iv;if(r>v){v=r;b=a;}}return b;};
let t=0,lastRealm=-1,fails=0,a=null;const rows=[];
const go=f=>{if(!S().act||S().act.sk!==f.sk||S().act.id!==f.id)d.start(f.sk,f.id);};
while(t<MAXH*H){
  const s=S();if(els.modal)els.modal.innerHTML='';
  // 神識受損（突破失敗後）修行沒有靈氣：停下來休息，回到 20 才繼續
  if(s.cond.s){if(s.act)d.stop();}
  else{a=best();go({sk:'meditate',id:a.id});}
  d.advance(STEP);t+=STEP;
  for(;;){const L=s.layer;if(L>=10&&!(L<13&&s.qi>=d.layerCost()&&(d.breakChance()<90||s.realm>0&&X.tribPreview().hp>=s.hp*0.9&&s.qi>=d.qiMax()*0.99)))break;d.layerUp();if(s.layer===L)break;}
  if(s.layer>=10&&s.realm<8&&s.qi>=d.breakCost()&&(s.realm===0||X.tribPreview().hp<s.hp*0.9)){
    d.mats();const r=s.realm;d.breakthrough();if(S().realm===r)fails++;}
  if(S().realm!==lastRealm){rows.push([REALMS[S().realm],(t/H).toFixed(1),d.lv('meditate'),a&&a.n,fails]);lastRealm=S().realm;fails=0;}
  if(S().realm===8&&S().layer>=10){rows.push(['渡劫十層',(t/H).toFixed(1),d.lv('meditate'),a.n,fails]);break;}
}
console.log('聚靈陣 Lv',UP,'| 模擬上限',MAXH,'小時（突破資源直接補齊，只量修為）');
console.log('進入境界\t累計小時\t修行Lv\t使用功法\t前一境界突破失敗次數');
rows.forEach(r=>console.log(r.join('\t')));
console.log('結束時：',REALMS[S().realm],S().layer+'層','修行Lv',d.lv('meditate'),'靈氣',Math.floor(S().qi),'累計',(t/H).toFixed(1),'小時');
```

<!-- file: tests/tools/newbie.js -->
```js
// 新手路線：用真的遊戲引擎從全新存檔照一套簡單的貪心玩法玩下去，記下每個里程碑的時間和卡在哪裡。
// 不是最佳玩法，是「新手照提示一路做下去要多久、會不會卡」。（0.08.70 重寫：會升層、靈氣用完回去修行、照配方自動補材料、跑到救世）
// node tests/tools/newbie.js [每世最多小時=48] [目標=2] [亂數種子=1] [幾世=1]
//   目標 0～8：跑到踏入那個境界就停（2＝金丹）；9＝跑完群星之塔三階（救世）
const MAXH=+process.argv[2]||48, GOAL=+(process.argv[3]??2), SEED=+process.argv[4]||1, LIVES=+process.argv[5]||1;
// 固定亂數：同樣的種子每次跑出一樣的結果
Math.random=(a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;})(SEED);
// 模擬時鐘：遊戲裡用 Date.now() 的（丹藥效果、坊市補貨、靈田、救世計時）跟著模擬時間走
let CLK=Date.UTC(2026,11,1,0,0,0);Date.now=()=>CLK;
let js=require('../src').html.split('<script>')[1].split('</script>')[0];
const HOOK='if(window.__TEST){window.__dbg={';if(!js.includes(HOOK))throw new Error('找不到 __dbg 掛鉤');
// 主程式包在區塊裡，這幾個沒放進 __dbg 的函式從這裡帶出來（只在工具裡，不改遊戲）
js=js.replace(HOOK,'if(window.__TEST){window.__nb={UPG,zQi,BREQ,SH_N,RT_CAT,RT_L,WJ,rtGive,rtLeft,rtIds,equip,buyRing,ringCost,ringUsed,ringCap,tribPreview,hlLearned};window.__dbg={');
let clk=null;const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(ty,f)=>{if(ty==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
(0,eval)(js);
const d=window.__dbg,X=window.__nb,S=()=>d.S,press=ds=>clk({target:{closest:()=>({dataset:ds})}});
const REALMS=['煉氣','築基','金丹','元嬰','化神','煉虛','合體','大乘','渡劫'];
const H=3600e3,STEP=30e3;let t=0;
const log=[],mark=m=>log.push([t,m]);const hm=ms=>{const m=Math.round(ms/60e3);return Math.floor(m/60)+'h'+String(m%60).padStart(2,'0');};
const inv=k=>S().inv[k]||0, invQ=k=>inv(k)+inv(k+'q1')+inv(k+'q2'), lv=k=>d.lv(k), ul=k=>!!S().ul[k];
// 誰產出什麼
const GA={},CA={};for(const a of d.SK.gather.acts)if(a.out)GA[a.out]=a;for(const a of d.SK.craft.acts)if(a.out&&!CA[a.out])CA[a.out]=a;
const GRP_UL={靈草:'gather',礦材:'gather',釣魚:'combat',養殖:'vit'};
const zOpen=i=>d.ZONES[i].lv<=lv('sword')&&d.ZONES[i].rl<=S().realm;
const bestZone=()=>[...Array(9).keys()].filter(zOpen).pop();
// ---- 行動：回傳 {k:顯示用的名字, go:()=>開始} 或 {wait:原因}
let cur=null;const spent={};
const run=(sk,id)=>{const a=S().act;if(!(a&&a.t==='skill'&&a.sk===sk&&a.id===id))d.start(sk,id);};
const medAct=()=>d.SK.meditate.acts.filter(x=>x.lv<=lv('meditate')&&x.id<=S().realm&&x.qi).pop();
const MED={k:'修行',go:()=>run('meditate',medAct().id)};
// 回血：歸元術（坊市買）＞青帝印（釣魚得）＞吃回血的丹藥、料理＞修行
const HEAL={k:'療傷',go:()=>{const s=S();
  if(X.hlLearned(1)&&s.qi>d.qiMax()*0.05){run('heal',1);if(s.act&&s.act.sk==='heal')return;}
  if(X.hlLearned(0)){run('heal',0);if(s.act&&s.act.sk==='heal')return;}
  const pill=Object.keys(s.inv).filter(k=>d.ITEMS[k]&&d.ITEMS[k].heal&&s.inv[k]>0).sort((p,q)=>d.ITEMS[q].heal-d.ITEMS[p].heal)[0];
  if(pill&&s.hp+d.ITEMS[pill].heal<=d.maxHp()*1.05){d.eat(pill);return;}
  MED.go();}};
const REST={k:'休息',go:()=>{const a=S().act;if(a&&!(a.sk==='wander'))d.stop();}};
let refill=false,healing=false;// 靈氣不夠做事：回去修行補到六成
const needQi=c=>{if(S().qi<c*3)refill=true;if(refill&&S().qi>=Math.min(d.qiMax()*0.6,Math.max(c*50,1)))refill=false;return refill;};
function gatherAct(a){
  const ulk=GRP_UL[a.grp];if(!ul(ulk))return {wait:a.grp+'尚未開放'};
  if(lv('gather')<a.lv){const b=d.SK.gather.acts.filter(x=>x.grp===a.grp&&x.lv<=lv('gather')).pop();return {k:'採集練級：'+b.n,go:()=>run('gather',b.id),sk:'gather',a:b};}
  return {k:'採集：'+a.n,go:()=>run('gather',a.id),sk:'gather',a};}
function craftAct(a,n,dep){
  if(!ul('craft'))return {wait:'煉製尚未開放'};
  const want=Math.max(1,Math.min(20,n-invQ(a.out)));
  for(const [k,m] of Object.entries(a.inp)){const p=plan(k,m*want,dep+1);if(p)return p;}
  if(lv('craft')<a.lv){// 練級：做等級夠、材料最好湊的丹藥
    // 等級夠的配方裡挑最高的（丹藥、武器、法寶；材料全是採集得到的那些），練出來的成品之後賣掉
    const gat=k=>!!GA[k]&&ul(GRP_UL[GA[k].grp])&&lv('gather')>=GA[k].lv;
    const b=d.SK.craft.acts.filter(x=>['丹藥','武器','法寶'].includes(x.grp)&&x.lv<=lv('craft')&&Object.keys(x.inp).every(gat)).sort((p,q)=>q.lv-p.lv||q.xp-p.xp)[0]
      ||d.SK.craft.acts.find(x=>x.id===0);
    for(const [k,m] of Object.entries(b.inp)){const p=plan(k,m*5,dep+1);if(p)return p;}
    return {k:'煉製練級：'+b.n,go:()=>run('craft',b.id),sk:'craft',a:b};}
  return {k:'煉製：'+a.n,go:()=>run('craft',a.id),sk:'craft',a};}
function fightAct(zi,why){
  if(!ul('combat'))return {wait:'歷練尚未開放'};
  const z=zOpen(zi)?zi:bestZone();if(z==null)return {wait:'沒有能去的歷練區域'};
  return {k:(z===zi?'歷練：':'歷練練級：')+d.ZONES[z].n+(why?'（'+why+'）':''),z};}
// plan(id,n)：要湊到 n 個 id，下一步做什麼；已經夠了回傳 null
const KEEP=new Set();// 這一步的計畫用得到的材料：不賣
function plan(id,n,dep=0){
  KEEP.add(id);KEEP.add(id+'q1');KEEP.add(id+'q2');if(invQ(id)>=n)return null;if(dep>6)return {wait:'配方太深：'+id};
  let m;
  if((m=/^c(\d)$/.exec(id))){const r=+m[1],a=CA[id];
    if(ul('market')&&r===S().realm&&S().stones>=d.tcBuy(r)&&(inv(id)>0||X.ringUsed()<X.ringCap()))return {k:'坊市買天材地寶',go:()=>{d.buyTc();},once:1};
    return craftAct(a,n,dep);}
  if((m=/^l([dj])(\d)$/.exec(id))){const g=+m[2],tier=[0,1,2].map(i=>3*g+i).filter(i=>i<=8&&lv('gather')>=GA[(m[1]==='d'?'h':'o')+i].lv).pop();
    return gatherAct(GA[(m[1]==='d'?'h':'o')+(tier??3*g)]);}
  if((m=/^l(\d)$/.exec(id)))return fightAct(+m[1],'戰利品');
  if((m=/^b(\d)$/.exec(id)))return fightAct(+m[1],'首領材料');
  if(GA[id])return gatherAct(GA[id]);
  if(CA[id])return craftAct(CA[id],n,dep);
  return {wait:'不知道怎麼取得 '+id};}
// ---- 裝備：乾坤袋裡最好的武器、護甲、法寶穿上
const gearTier=k=>{const m=/^[wat](\d)(?:q(\d))?$/.exec(k);return m?+m[1]*3+(+m[2]||0):-1;};
function wearBest(){const s=S();for(const [slot,re] of [['w',/^w\d/],['a',/^a\d/],['t',/^t\d/]]){
  const best=Object.keys(s.inv).filter(k=>re.test(k)&&s.inv[k]>0).sort((p,q)=>gearTier(q)-gearTier(p))[0];
  if(best&&gearTier(best)>gearTier(s.eq[slot]||''))X.equip(best);}}
// ---- 賣掉用不到的：這一步計畫要用的、這境界突破要的、點星還沒獻滿的留著，其餘賣掉換靈石（乾坤袋才不會滿）
function keepN(k){const s=S(),r=s.realm;if(KEEP.has(k))return Infinity;
  if(r<8&&d.breakMat(r)[k])return Infinity;
  const m=/^(h|o|bg|w|a|t|p)(\d)(q\d)?$/.exec(k);
  if(m&&r>=8&&s.rt.n<1)return Math.max(0,X.rtLeft(m[1]+m[2]));// 點星：每種留到還差的數量
  if(/^[ho]\d$/.test(k)&&+k.slice(1)>=r-1)return 200;// 這兩階的靈草礦材留一些當練級材料
  return 0;}
function sellSpare(){const s=S();
  for(const k of Object.keys(s.inv)){const n=s.inv[k]||0,keep=keepN(k);if(n>keep&&d.ITEMS[k])d.sell(k,keep===0?'all':n-keep);}
  while(s.ring<15&&X.ringUsed()>=X.ringCap()-2&&s.stones>=X.ringCost()*2)X.buyRing();}
// ---- 洞府：靈石有餘就升設施（演武場、聚靈陣、靈脈、丹房）和擴建；突破還要買天材地寶的話先留著那筆錢
function homeUp(){const s=S();if(!ul('home'))return;const res=s.realm<8&&inv('c'+s.realm)<1?d.tcBuy(s.realm):0;
  for(const k of ['dojo','qi','gather','craft']){const u=X.UPG.find(x=>x.k===k);if(s.stones-d.upCost(u)>=res)d.buyUp(k);}
  if(s.stones>res)d.expand();}
// ---- 群星之塔
const RT=['點星','登星','摘星'];
function riteGoal(){const s=S(),st=d.rtSt();
  if(st===1){// 每階每種湊 33 個（或剩下的）就獻上，乾坤袋才放得下
    for(const [nm,p] of X.RT_CAT)for(const id of X.rtIds(p)){const left=X.rtLeft(id);if(left<=0)continue;
      const can=invQ(id);if(can>=Math.min(left,33)){X.rtGive([nm,p]);return riteGoal();}
      return plan(id,Math.min(left,33))||{wait:'點星：'+id};}}
  if(st===2){const b=s.rt.b,i=[...Array(9).keys()].filter(i=>(b[i]||0)<99).sort((p,q)=>(b[p]||0)-(b[q]||0))[0];
    return i==null?null:fightAct(i,'登星首領 '+(b[i]||0)+'/99');}
  if(st===3)return {k:'摘星：無間界層 '+s.rt.w+'/49',z:X.WJ};
  return null;}
// ---- 神通：打開就有效的（貪狼、巨門）一直開著；每小時積一顆的（祿存、廉貞、文曲、武曲）有就取用
const SH_ON=['tl','jm'],PIPS=['lz','wq','lc','wk'];
function useStars(){const s=S();for(const k of SH_ON)if((s.so||[]).includes(k)&&!s.sh[k])press({a:'sh',i:k});
  for(const k of PIPS)if((s.so||[]).includes(k)&&(s.sh[k]||0)>0){if(k==='wq'&&s.hp>=d.maxHp()*0.6&&!s.cond.q&&!s.cond.j&&!s.cond.s)continue;
    if(k==='wk'&&!(s.act&&s.act.t==='combat'))continue;if(k==='lc'&&s.qi>d.qiMax()*0.5)continue;press({a:'pip',i:k});}}
// ---- 配方等待（只記錄，不影響玩法）：煉製等級已經夠、材料的來源（養殖、釣魚、歷練）卻還沒開放的時間。
//      模擬只做突破、群星之塔要的東西，這張表只用來看某個配方（例如寒鐵甲、赤鰭羹）在玩家想做時會不會等
const inpOpen=k=>{if(GA[k])return ul(GRP_UL[GA[k].grp]);if(/^l\d|^b\d/.test(k))return ul('combat');return true;};
function rcpTrack(R){for(const a of d.SK.craft.acts){if(!a.inp||R[a.id]&&R[a.id].ok!=null)continue;
  if(lv('craft')>=a.lv&&ul('craft')){const r=R[a.id]||(R[a.id]={n:a.n,lv:a.lv,at:t});if(Object.keys(a.inp).every(inpOpen))r.ok=t;}}}
// ---- 一世：從進洞府玩到目標，回傳這一世的紀錄
const tribOK=()=>S().realm===0||X.tribPreview().hp<S().hp*0.9;
function playLife(no){
  t=0;log.length=0;for(const k in spent)delete spent[k];refill=false;
  let prevRealm=-1,prevStage=0,lastProgress=0,stall=null,lastShown=0;const seenUl=new Set(),realmT=[],stageT=[];
  const so0=(S().so||[]).map(k=>X.SH_N[k]),rcp={};
  const done=()=>GOAL>=9?!!S().rt.end:S().realm>=GOAL;let spin=0;
  while(t<MAXH*H&&!done()){
    const r=S().realm;if(els.modal)els.modal.innerHTML='';
    if(r!==prevRealm){mark('踏入'+REALMS[r]);realmT[r]=t;prevRealm=r;lastProgress=t;}
    if(S().rt.n!==prevStage){mark('群星之塔・'+RT[S().rt.n-1]+'完成');stageT[S().rt.n]=t;prevStage=S().rt.n;lastProgress=t;}
    for(const k in S().ul)if(S().ul[k]&&!seenUl.has(k)){seenUl.add(k);mark('開放 '+k);}
    rcpTrack(rcp);wearBest();useStars();homeUp();KEEP.clear();if(ul('market'))d.mkCheck();if(S().mk&&S().mk.gl&&!X.hlLearned(1)&&S().stones>=3000)press({a:'buygl'});
    // 升層：一到十層一有靈氣就升；渡劫期只升到群星之塔需要的層數
    const cap=r>=8?Math.min(10,X.RT_L[Math.min(2,S().rt.n)]):10;
    for(;;){const L=S().layer;if(L>=cap||S().qi<d.layerCost())break;d.layerUp();if(S().layer===L)break;lastProgress=t;}
    // 決定這一步做什麼
    let act=null;
    const need={};if(r<8)for(const [k,n] of Object.entries(d.breakMat(r)))if(inv(k)<n)need[k]=n;
    if(S().cond.q||S().cond.j||S().cond.s&&S().qi<d.qiMax()*0.3)act=REST;// 疲憊、恍神，或神識受損又沒靈氣：先休息
    if(!act&&r<8&&S().layer>=10){
      const ks=Object.keys(need);
      if(!ks.length){// 材料齊了：靈氣、生命夠就突破，不然修行
        if(S().qi>=d.breakCost()&&tribOK()&&lv("meditate")>=X.BREQ[r]){const b=r;d.breakthrough();
          mark(S().realm>b?'突破成功':'突破失敗（成功率 '+d.breakChance()+'%）');if(++spin<5)continue;}
        // 壓境：靈氣滿了還扛不過天劫，多壓一層提高靈氣上限
        if(S().layer<13&&S().qi>=d.layerCost()&&S().qi>=d.qiMax()*0.99&&!tribOK())d.layerUp();
        act=MED;}
      else for(const k of ks){const p=plan(k,need[k]);if(p&&!p.wait){act=p;break;}if(p&&p.wait&&!act)act={wait:p.wait};}
    }
    if(!act&&r>=8&&S().layer>=X.RT_L[Math.min(2,S().rt.n)])act=riteGoal();
    if(!act||act.wait){if(act&&act.wait&&!stall&&t-lastProgress>12*H)stall={t,why:act.wait};act=MED;}
    // 靈氣：做事的耗費付不起就先修行
    const cost=act.z!=null?0:act.a?d.qiUse(act.sk,act.a):0;
    if(act!==MED&&act!==REST&&cost&&needQi(cost))act=MED;
    if(act.z!=null){// 歷練：生命低於五成自動撤退，回來修行回血；生命八成以上、靈氣夠才出發
      S().ar=S().hurt?50:0;// 第一次打輸才開放「治療」：還沒打輸過就不設撤退
      const z=act.z,here=S().act&&S().act.t==='combat'&&S().act.z===z;
      if(!here&&S().hp<d.maxHp()*0.8)healing=true;
      if(healing&&S().hp>=d.maxHp()*0.98)healing=false;
      if(!here&&healing)act=HEAL;else if(!here&&needQi(X.zQi(z)*4))act=MED;
      else act={k:act.k,go:()=>{if(!here)d.fight(z);}};}
    sellSpare();act.go();if(act.once&&++spin<5)continue;spin=0;
    const key=act.k.split('：')[0];spent[key]=(spent[key]||0)+STEP;cur=act.k;
    d.advance(STEP);t+=STEP;CLK+=STEP;
    if(t-lastShown>=24*H){lastShown=t;console.error('第'+no+'世',hm(t),REALMS[S().realm]+S().layer+'層',cur);}
    if(t-lastProgress>24*H&&!stall)stall={t,why:'24 小時沒有升層、突破或完成塔階'};
    if(stall&&!stall.shown){stall.shown=1;stall.state={realm:REALMS[S().realm],layer:S().layer,doing:cur,need,lv:{修行:lv('meditate'),採集:lv('gather'),煉製:lv('craft'),鬥級:lv('sword')},stones:S().stones,qi:Math.floor(S().qi),qiMax:d.qiMax()};mark('停滯：'+stall.why);}
  }
  if(S().realm!==prevRealm){mark('踏入'+REALMS[S().realm]);realmT[S().realm]=t;}
  if(S().rt.n!==prevStage){mark('群星之塔・'+RT[S().rt.n-1]+'完成');stageT[S().rt.n]=t;}
    return {rcp,no,t,realmT,stageT,so0,so:(S().so||[]).map(k=>X.SH_N[k]),end:S().rt.end,stall,done:done(),log:log.slice(),spent:{...spent},
    fin:{realm:REALMS[S().realm],layer:S().layer,stones:S().stones,lv:{修行:lv('meditate'),採集:lv('gather'),煉製:lv('craft'),鬥級:lv('sword')}}};
}
function report(R){
  console.log('\n######## 第 '+R.no+' 世（帶來的神通：'+(R.so0.join('、')||'無')+'）');
  console.log('== 時間軸');for(const [tt,m] of R.log)console.log(hm(tt).padStart(8),m);
  console.log('== 各境界耗時');for(let r=0;r<9;r++)if(R.realmT[r]!=null){const e=R.realmT[r+1]??(r===8?(R.stageT[3]??null):null);console.log(REALMS[r].padEnd(4),'進入',hm(R.realmT[r]).padStart(8),e!=null?'花了 '+hm(e-R.realmT[r]):'（未完成）');}
  for(let i=1;i<=3;i++)if(R.stageT[i]!=null)console.log('群星之塔・'+RT[i-1],'完成',hm(R.stageT[i]));
  if(R.end)console.log('== 救世','模擬 '+hm(R.t),'遊戲結算 '+R.end.h.toFixed(1)+' 小時','分數 '+R.end.sc);
  console.log('== 結束',hm(R.t),R.fin.realm,R.fin.layer+'層','靈石',R.fin.stones,'等級',JSON.stringify(R.fin.lv),'神通',R.so.join('、')||'無');
  console.log('== 時間分配');for(const k of Object.keys(R.spent).sort((a,b)=>R.spent[b]-R.spent[a]))console.log(k.padEnd(8),hm(R.spent[k]));
  const wait=Object.values(R.rcp).filter(x=>(x.ok??R.t)-x.at>=60e3);
  if(wait.length){console.log('== 配方等待（只是記錄：煉製等級夠了、材料來源還沒開放的配方；模擬不會去做這些，不擋主線）');for(const x of wait)console.log(x.n.padEnd(6),'Lv '+x.lv,'等級夠',hm(x.at),x.ok!=null?'材料開放 '+hm(x.ok)+'，等了 '+hm(x.ok-x.at):'這一世沒開放');}
  if(R.stall)console.log('== 停滯狀態',JSON.stringify(R.stall));}
// ---- 多世：每一世跑完（救世或到目標境界）就轉世，帶著神通、神遊 Rank、靈寵進下一世
const all=[];
for(let no=1;no<=LIVES;no++){const R=playLife(no);all.push(R);report(R);if(!R.done)break;
  if(no<LIVES){d.resetToGate(false);press({a:'gEnter'});}}
if(all.length>1){console.log('\n######## 各世對照（小時）');
  console.log(['世','神通數','築基','金丹','元嬰','化神','煉虛','合體','大乘','渡劫','救世'].join('\t'));
  for(const R of all)console.log([R.no,R.so0.length,...[1,2,3,4,5,6,7,8].map(r=>R.realmT[r]!=null?(R.realmT[r]/H).toFixed(1):'-'),R.end?(R.t/H).toFixed(1):'-'].join('\t'));}
```
