// 煉體的像素場景：煉體行動換成浴房藥浴；每輪藥力發作三次（各一個 +1）、倒三顆丹藥；升層金身描的是泡澡的天尊；灰階與減少動態時靜止
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let RMO=false;const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const cv=()=>({width:0,height:0,style:{},getContext:ctx});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:RMO})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={fgLerpT:fgLerp,drawBody,drawRoom,petScene,ROOMK,ROOM_SPOT,get RM(){return RM},setTheme:v=>{theme=v},'));
const d=window.__dbg,S=d.S,F=d.BD;
for(const n of ['bath-room','px-tz-bath'])assert(fs.existsSync(path.join(__dirname,'..','img',n+'.webp')),n);
for(const a of d.SK.vit.acts){S.act={t:'skill',sk:'vit',id:a.id,prog:0};assert.strictEqual(d.ROOMK[d.petScene()],'body',a.n);}
assert(d.ROOM_SPOT.body);
let now=1e12;Date.now=()=>now;const c={width:384,height:288,style:{},getContext:ctx};
function run(secs){S.act={t:'skill',sk:'vit',id:0,prog:0};let plus=0,maxP=0,seen=new Set();
  for(let i=0;i<secs*30;i++){now+=1000/30;assert(d.drawRoom(c,d.petScene())!==false);for(const u of F.U)if(!seen.has(u)){seen.add(u);plus++;}maxP=Math.max(maxP,F.P.length+F.D.length+F.M.length+F.W.length+F.R.length);}
  return {plus,maxP};}
d.setTheme('shan');let r=run(30);assert(r.plus>=13&&r.plus<=16,'three +1 per 6s cycle, got '+r.plus);assert(r.maxP>0);
assert.strictEqual(d.RM.spr.img,'px-tz-bath','gold body traces the bathing sprite');
d.setTheme('gray');r=run(10);assert(!r.maxP&&!r.plus,'gray still');d.setTheme('shan');
RMO=true;r=run(10);assert(!r.maxP&&!r.plus,'reduced motion still');RMO=false;

assert.strictEqual(window.__dbg.fgLerpT('rgb(10,20,30)','#ffffff',0),'rgb(10,20,30)','lerp accepts rgb() input');
console.log('body ok');
