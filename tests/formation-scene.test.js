// （0.05.71 起陣圖下架，場景程式保留；這裡把配方加回來測）
// 陣圖的像素場景：三種陣圖都進洞府；每輪隨機一盤井字遊戲、一定有人連成一線；畫到一半墨跡變多、亮起時有陣紋；一輪 6 秒飄一次 +1；灰階與減少動態時靜止
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let RMO=false;const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const cv=()=>({width:0,height:0,style:{},getContext:ctx});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:RMO})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','SK.craft.acts.push(...fms);window.__dbg={drawRoom,petScene,ROOMK,ROOM_SPOT,maxHpT:maxHp,get RM(){return RM},setTheme:v=>{theme=v},'));
const d=window.__dbg,S=d.S,F=d.FMW;
for(const id of [400,401,402]){S.act={t:'skill',sk:'craft',id,prog:0};assert.strictEqual(d.ROOMK[d.petScene()],'array',''+id);}
assert(d.ROOM_SPOT.array);
let now=1e12;Date.now=()=>now;const c={width:384,height:288,style:{},getContext:ctx};
function run(secs,id){S.act={t:'skill',sk:'craft',id,prog:0};let maxP=0,plus=0,seen=new Set(),games=new Set(),maxInk=0,lit=false;
  for(let i=0;i<secs*30;i++){now+=1000/30;assert(d.drawRoom(c,d.petScene())!==false);maxP=Math.max(maxP,F.P.length+F.U.length);maxInk=Math.max(maxInk,F.n);if(F.lit)lit=true;
    for(const u of F.U)if(!seen.has(u)){seen.add(u);plus++;}games.add(F.G);}
  return {maxP,plus,games,maxInk,lit};}
d.setTheme('shan');
for(const id of [400,401,402]){const r=run(12.5,id);assert.strictEqual(d.RM.m,'array');assert(r.plus>=2&&r.plus<=3,'one +1 per 6s cycle, got '+r.plus);assert(r.lit,'array line lights');assert(r.maxInk>60,'ink drawn '+r.maxInk);
  assert(r.games.size>=2,'new game each cycle');
  for(const g of r.games){const b=Array(9).fill(0);for(const [c,w] of g.mv)b[c]=w;const W=b[g.w[0]];assert(W&&g.w.every(i=>b[i]===W),'winning line is real');assert(g.mv.length<=7);}}
d.setTheme('gray');let r=run(8,400);assert(!r.maxP&&!r.plus,'gray still');assert(r.maxInk>60,'gray shows the finished sheet');d.setTheme('shan');
RMO=true;r=run(8,401);assert(!r.maxP&&!r.plus,'reduced motion still');RMO=false;
console.log('formation scene ok');
