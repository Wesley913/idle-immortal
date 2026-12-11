// 烹飪的像素場景：魚料理換成灶房（咖啡不算）；烤、炙用烤架，其他用一口鍋；兩種都能畫且跑不出錯，每輪剁三下（灰階與減少動態時靜止）
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let RMO=false;const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const cv=()=>({width:0,height:0,style:{},getContext:ctx});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:RMO})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={drawCook,drawRoom,petScene,ROOMK,ROOM_SPOT,setTheme:v=>{theme=v},'));
const d=window.__dbg,S=d.S,F=d.CK;
assert(fs.existsSync(path.join(__dirname,'..','img','cook-room.webp')));
for(let i=0;i<9;i++){S.act={t:'skill',sk:'craft',id:600+i,prog:0};assert.strictEqual(d.ROOMK[d.petScene()],'cook',i);assert.strictEqual(d.ckKind(),i===0||i===5?'grill':'soup',i);}
S.act={t:'skill',sk:'craft',id:650,prog:0};assert.notStrictEqual(d.ROOMK[d.petScene()],'cook','coffee has its own scene');
assert(d.ROOM_SPOT.cook);
let now=1e12;Date.now=()=>now;const c={width:384,height:288,style:{},getContext:ctx};
function run(id,secs){S.act={t:'skill',sk:'craft',id,prog:0};let chops=0,last=-9,bites=0,maxP=0;
  for(let i=0;i<secs*30;i++){now+=1000/30;assert(d.drawCook(c)!==false);if(F.flash!==last){if(last!==-9||F.flash!==-9)chops++;last=F.flash;}if(F.bite)bites=1;maxP=Math.max(maxP,F.S.length+F.E.length+F.B.length+F.W.length);}
  return {chops,bites,maxP};}
for(const [id,k] of [[601,'soup'],[600,'grill']]){d.setTheme('shan');const r=run(id,36);assert(r.chops>=13&&r.chops<=16,k+' chops '+r.chops);assert(r.maxP>0);assert.strictEqual(F.k,k);}
let bit=0;for(let i=0;i<40&&!bit;i++){F.t0=0;run(605,.1);bit=F.bite;}assert(bit,'sometimes sneaks a bite');
d.setTheme('gray');let r=run(602,10);assert(!r.maxP,'gray still');d.setTheme('shan');
RMO=true;r=run(600,10);assert(!r.maxP,'reduced motion still');RMO=false;
console.log('cook ok');
