// new-player route: plays a fresh save with a simple greedy plan on the real engine and reports when each
// milestone happens and where it stalls. Not a balance tool — it answers "can a new player get through?".
// node tests/tools/newbie.js [maxHours=48] [targetRealm=2]
const fs=require('fs');
const js=fs.readFileSync(require('path').join(__dirname,'..','..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(js);
const d=window.__dbg,S=()=>d.S,MAXH=+process.argv[2]||48,GOAL=+(process.argv[3]||2);
const REALMS=['煉氣','築基','金丹','元嬰','化神','煉虛','合體','大乘','渡劫'],LV=[1,8,18,30,45,65,75,85,95];
const H=3600e3,STEP=30e3;let t=0;
const log=[],mark=m=>log.push([t,m]);const hm=ms=>{const m=Math.round(ms/60e3);return Math.floor(m/60)+'h'+String(m%60).padStart(2,'0');};
const spent={};let lastAct='';
const inv=k=>S().inv[k]||0, lv=k=>d.lv(k);
const want=()=>{const r=S().realm,m=d.breakMat(r),o={};for(const k in m)if(inv(k)<m[k])o[k]=m[k]-inv(k);return o;};
const doAct=(key,f)=>{if(lastAct!==key){f();lastAct=key;}spent[key.split(':')[0]]=(spent[key.split(':')[0]]||0)+STEP;};
const runSkill=(sk,id)=>{const a=S().act;if(!(a&&a.t==='skill'&&a.sk===sk&&a.id===id&&!S().qb))d.start(sk,id);};
const med=()=>{const a=d.SK.meditate.acts.filter(x=>x.lv<=lv('meditate')&&x.id<=S().realm).pop();runSkill('meditate',a.id);};
// sell things the plan does not need, keeping a stock of the current tier
function sellSpare(){const r=S().realm,keep=new Set(Object.keys(d.breakMat(r)).concat(['h'+r,'o'+r,'ld'+Math.floor(r/3),'lj'+Math.floor(r/3),'p'+Math.max(0,r-1),'p'+r]));
  for(const k of Object.keys(S().inv)){const it=d.ITEMS[k];if(!it||keep.has(k)||(/^h\d$/.test(k)&&S().inv[k]<200)||/^[cb]|^eg|^f|^yq|^qx|^ys/.test(k))continue;d.sell(k,'all');}}
let prevRealm=-1,lastProgress=0,stall=null;const seenUl=new Set();
S().qr=40;  // 靈氣調度: keep 40% for actions
while(t<MAXH*H&&S().realm<GOAL){
  const s=S(),r=s.realm;
  if(r!==prevRealm){mark('踏入'+REALMS[r]);prevRealm=r;lastProgress=t;lastAct='';}
  for(const k in s.ul)if(!seenUl.has(k)){seenUl.add(k);mark('開放 '+k);}
  if(els.modal)els.modal.innerHTML='';
  const need=want(),ready=s.layer>=10&&s.qi>=d.breakCost()*(r>=1?1.35:1)&&s.hp>=d.maxHp()*0.99&&lv('meditate')>=[15,30,45,60,72,82,90,95][r];
  if(ready&&!Object.keys(need).length){const before=s.realm;d.breakthrough();mark(s.realm>before?'突破成功（成功率 '+d.breakChance()+'%）':'突破失敗：'+S().log.slice(0,6).map(e=>e.m).filter(m=>/天劫|突破失敗/.test(m)).join(' / ')+'（生命 '+Math.floor(s.hp)+'/'+d.maxHp()+'）');lastAct='';t+=1000;d.advance(1000);continue;}
  sellSpare();
  const tierOK=k=>lv('gather')>=LV[+k[1]];
  let did=false;
  // 1 herbs / ores of this realm (plus 10 herbs for refining the 天材地寶)
  const hNeed=Math.max(0,(d.breakMat(r)['h'+r]||0)+(need['c'+r]?10:0)-inv('h'+r));
  if(!did&&(hNeed>0||need['o'+r])&&s.ul.gather){
    const id=hNeed>0?r:100+r;const tier=r;
    if(lv('gather')>=LV[tier]){doAct('採集:'+id,()=>runSkill('gather',id));did=true;}
    else{const best=[...Array(9).keys()].filter(i=>LV[i]<=lv('gather')).pop();doAct('採集練級:'+best,()=>runSkill('gather',best));did=true;}}
  // 2 the 天材地寶: buy if affordable, else refine, else gather for 靈露／靈晶 and stones
  if(!did&&need['c'+r]){
    if(s.ul.market&&s.stones>=[200,2000,12000,6e4,3e5,1.2e6,3e6,8e6][r]){d.buyTc();mark('買到天材地寶');}
    else{const g=Math.floor(r/3),a=d.SK.craft.acts.find(x=>x.id===500+r);
      if(s.ul.craft&&lv('craft')>=a.lv&&inv('h'+r)>=10&&inv('ld'+g)>=3&&inv('lj'+g)>=3){doAct('煉天材地寶',()=>runSkill('craft',500+r));did=true;}
      else if(s.ul.craft&&lv('craft')<a.lv&&inv('h'+r)>=2){doAct('煉丹練級',()=>runSkill('craft',r));did=true;}
      else if(s.ul.gather){const id=inv('ld'+g)<3?r:100+r;doAct('採集伴生:'+id,()=>runSkill('gather',lv('gather')>=LV[r]?id:0));did=true;}}}
  // 3 loot / boss material: fight (craft healing pills first)
  if(!did&&(need['l'+r]||need['b'+(r-1)])&&s.ul.combat){
    // loot l_r comes from zone r, the boss material b_(r-1) from zone r-1's boss; train in the best open zone until then
    const want_z=need['l'+r]?r:r-1,open=i=>d.ZONES[i].lv<=lv('sword')&&d.ZONES[i].rl<=r;
    const z=open(want_z)?want_z:[...Array(9).keys()].filter(open).pop();
    const pills=Object.keys(s.inv).filter(k=>d.ITEMS[k]&&d.ITEMS[k].heal).reduce((n,k)=>n+s.inv[k],0);
    if(pills<5&&s.ul.craft&&inv('h'+z)>=2&&lv('craft')>=LV[z]){doAct('煉回春丹',()=>runSkill('craft',z));did=true;}
    else if(pills<5&&inv('h'+z)<2&&lv('gather')>=LV[z]){doAct('採集藥材',()=>runSkill('gather',z));did=true;}
    else{if(!s.pill&&pills)s.pill=Object.keys(s.inv).find(k=>d.ITEMS[k]&&d.ITEMS[k].heal);s.ar=30;
      if(!(s.act&&s.act.t==='combat'&&s.act.z===z)&&!(s.act&&s.act.sk==='meditate'&&s.rz!=null)){if(s.hp<d.maxHp()*0.9)med();else d.fight(z);}
      spent['歷練']=(spent['歷練']||0)+STEP;did=true;lastAct='';}}
  // 4 otherwise cultivate
  if(!did){doAct('修行',med);}
  d.advance(STEP);t+=STEP;
  if(t-lastProgress>12*H&&!stall){stall={t,realm:REALMS[r],layer:s.layer,need:want(),lv:{med:lv('meditate'),gather:lv('gather'),craft:lv('craft'),sword:lv('sword')},stones:s.stones,qi:s.qi,act:s.act};mark('停滯 12 小時');}
}
console.log('== 時間軸');for(const [tt,m] of log)console.log(hm(tt).padStart(7),m);
console.log('== 結束',hm(t),REALMS[S().realm],S().layer+'層','靈石',S().stones,'等級',JSON.stringify({修行:lv('meditate'),採集:lv('gather'),煉製:lv('craft'),劍道:lv('sword')}));
console.log('== 時間分配');for(const k in spent)console.log(k.padEnd(8),hm(spent[k]));
if(stall)console.log('== 停滯狀態',JSON.stringify(stall));
