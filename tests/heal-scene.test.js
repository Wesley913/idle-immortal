// 治療的像素場景：兩種治療都進洞府；青帝印下淡綠甘霖、真的爆擊後下一輪變金色；歸元術光點只往身上收；血條跟著真的生命；每輪喝一口熱水；灰階與減少動態時靜止
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let RMO=false;const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const cv=()=>({width:0,height:0,style:{},getContext:ctx});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:RMO})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={drawRoom,petScene,ROOMK,ROOM_SPOT,maxHpT:maxHp,get RM(){return RM},setTheme:v=>{theme=v},'));
const d=window.__dbg,S=d.S,F=d.HL;
for(const a of d.SK.heal.acts){S.act={t:'skill',sk:'heal',id:a.id,prog:0};assert.strictEqual(d.ROOMK[d.petScene()],'heal',a.n);}
assert(d.ROOM_SPOT.heal);
let now=1e12;Date.now=()=>now;const c={width:384,height:288,style:{},getContext:ctx};
function run(secs,id){S.act={t:'skill',sk:'heal',id,prog:0};let maxP=0,rain=0,crosses=0,seen=new Set(),gold=false;
  for(let i=0;i<secs*30;i++){now+=1000/30;assert(d.drawRoom(c,d.petScene())!==false);maxP=Math.max(maxP,F.L.length+F.M.length+F.X.length+F.W.length);rain=Math.max(rain,F.L.length);
    for(const x of F.X)if(!x.sp&&!seen.has(x)){seen.add(x);crosses++;}if(F.cr)gold=true;}
  return {maxP,rain,crosses,gold};}
d.setTheme('shan');S.hp=d.maxHpT()*.4;
let r=run(12,0);assert.strictEqual(d.RM.m,'heal');assert(r.rain>5,'青帝印 rains');assert(!r.gold,'no crit, no gold');
assert(Math.abs(F.hv-.4)<.02,'bar follows real hp '+F.hv);
S.hp=d.maxHpT()*.8;run(3,0);assert(F.hv>.7,'bar rises toward new hp');
d.HEV.c++;r=run(13,0);assert(r.gold,'a real crit makes the next cycle gold');
r=run(13,0);assert(!r.gold,'gold only once per crit');
r=run(12,1);assert(!r.rain&&r.crosses>=4&&r.crosses<=6,'歸元術 three crosses per cycle, got '+r.crosses);
d.setTheme('gray');r=run(8,0);assert(!r.maxP,'gray still');d.setTheme('shan');
RMO=true;r=run(8,1);assert(!r.maxP,'reduced motion still');RMO=false;
console.log('heal scene ok');
