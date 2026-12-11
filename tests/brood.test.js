// 養殖與孵化的像素場景：九種靈蟲都進花園蟲箱，每輪 6 秒一個 +1；孵化換成洞府守蛋，三種蛋都畫得出來，天尊閉眼；灰階與減少動態時靜止
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let RMO=false;const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const cv=()=>({width:0,height:0,style:{},getContext:ctx});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:RMO})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={drawRoom,petScene,ROOMK,ROOM_SPOT,get RM(){return RM},setTheme:v=>{theme=v},'));
const d=window.__dbg,S=d.S,F=d.BR,H=d.HT;
assert(fs.existsSync(path.join(__dirname,'..','img','brood-garden.webp')),'brood-garden');
const brood=d.SK.gather.acts.filter(a=>a.grp==='養殖');assert.strictEqual(brood.length,9);
for(const a of brood){S.act={t:'skill',sk:'gather',id:a.id,prog:0};assert.strictEqual(d.ROOMK[d.petScene()],'brood',a.n);}
S.act={t:'hatch',prog:0};assert.strictEqual(d.ROOMK[d.petScene()],'hatch');
assert(d.ROOM_SPOT.brood&&d.ROOM_SPOT.hatch);
let now=1e12;Date.now=()=>now;const c={width:384,height:288,style:{},getContext:ctx};
function run(secs,act){S.act=act;let plus=0,maxP=0,seen=new Set();
  for(let i=0;i<secs*30;i++){now+=1000/30;assert(d.drawRoom(c,d.petScene())!==false);for(const u of F.U)if(!seen.has(u)){seen.add(u);plus++;}maxP=Math.max(maxP,act.t==="hatch"?H.M.length+H.X.length+H.W.length:F.D.length+F.U.length);}
  return {plus,maxP};}
d.setTheme('shan');
for(const a of brood){const r=run(30,{t:'skill',sk:'gather',id:a.id,prog:0});assert(r.plus>=4&&r.plus<=6,a.n+' one +1 per 6s cycle, got '+r.plus);assert.strictEqual(d.RM.m,'brood');assert.strictEqual(d.RM.spr.sx,0);}
S.pet=S.pet||{};
for(let i=0;i<3;i++)for(const q of [.2,.6,.95]){S.pet.h={i,q:q*30000};const r=run(8,{t:'hatch',prog:0});assert(r.maxP>0,'egg '+i+' moves');assert.strictEqual(d.RM.m,'hatch');assert.strictEqual(d.RM.spr.sx,69,'eyes closed');assert.strictEqual(r.plus,0);}
// 靈氣光點只從右邊和上方的空中出發，不從天尊身上（x 146–215、y ≥ 76 之下）出來
S.pet.h={i:1,q:15000};run(5,{t:'hatch',prog:0});for(const m of H.M)assert(m.y<76||m.x>=200,'mote starts off her body '+m.x+','+m.y);
d.setTheme('gray');let r=run(10,{t:'skill',sk:'gather',id:300,prog:0});assert(!r.maxP&&!r.plus,'gray still');r=run(10,{t:'hatch',prog:0});assert(!r.maxP,'gray hatch still');d.setTheme('shan');
RMO=true;r=run(10,{t:'skill',sk:'gather',id:301,prog:0});assert(!r.maxP&&!r.plus,'reduced motion still');RMO=false;
console.log('brood ok');
