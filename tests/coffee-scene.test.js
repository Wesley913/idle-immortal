// 咖啡的像素場景：煮咖啡進洞府；一輪 3 秒一杯、一次 +1；真的煮出特濃，下一杯演金色特濃；灰階與減少動態時靜止；所有行動都有像素場景
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let RMO=false;const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const cv=()=>({width:0,height:0,style:{},getContext:ctx});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:RMO})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={drawRoom,petScene,ROOMK,ROOM_SPOT,maxHpT:maxHp,get RM(){return RM},setTheme:v=>{theme=v},'));
const d=window.__dbg,S=d.S,F=d.CFW;
S.act={t:'skill',sk:'craft',id:650,prog:0};assert.strictEqual(d.ROOMK[d.petScene()],'coffee');assert(d.ROOM_SPOT.coffee);
// 每個 petScene 都有像素場景，不再落回剪影
for(const k of ['idle','meditate','wander','alch','herb','mine','fish','combat','explore','forge','cook','body','brood','hatch','heal','scribe','coffee'])assert(d.ROOMK[k],'room for '+k);
let now=1e12;Date.now=()=>now;const c={width:384,height:288,style:{},getContext:ctx};
function run(secs){S.act={t:'skill',sk:'craft',id:650,prog:0};let maxP=0,plus=0,seen=new Set(),drips=0,sp=0;
  for(let i=0;i<secs*30;i++){now+=1000/30;assert(d.drawRoom(c,d.petScene())!==false);maxP=Math.max(maxP,F.P.length+F.U.length+F.D.length+F.W.length);drips=Math.max(drips,F.D.length);
    for(const u of F.U)if(!seen.has(u)){seen.add(u);plus++;if(F.sp)sp++;}}
  return {maxP,plus,drips,sp};}
d.setTheme('shan');
let r=run(9.2);assert.strictEqual(d.RM.m,'coffee');assert(r.plus>=3&&r.plus<=4,'one +1 per 3s cup, got '+r.plus);assert(r.drips>0,'coffee drips');assert(!r.sp,'no espresso without a real one');
d.CFEV.n++;r=run(6.2);assert(r.sp===1,'a real 特濃 makes the next cup gold');
r=run(6.2);assert(!r.sp,'only once per 特濃');
d.setTheme('gray');r=run(6);assert(!r.maxP&&!r.plus,'gray still');d.setTheme('shan');
RMO=true;r=run(6);assert(!r.maxP&&!r.plus,'reduced motion still');RMO=false;
console.log('coffee scene ok');
