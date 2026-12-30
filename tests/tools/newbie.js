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
