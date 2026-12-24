// 孵化時唱歌（搖頭晃腦）：唱六拍停兩拍，每拍從嘴邊冒一個音符、停拍時蛋頂回一個；人跟拍子晃 1 格；天尊與玄命都唱；灰階與減少動態時沒有會動的音符
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let RMO=false;const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const cv=()=>({width:0,height:0,style:{},getContext:ctx});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:RMO})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={drawRoom,petScene,get RM(){return RM},setTheme:v=>{theme=v},'));
const d=window.__dbg,S=d.S,F=d.HT;
let now=1e12;Date.now=()=>now;const c={width:384,height:288,style:{},getContext:ctx};
function run(secs){S.act={t:'hatch',prog:0};F.N=[];const seen=new Map();let sxs=new Set(),maxN=0;
  for(let i=0;i<secs*30;i++){now+=1000/30;assert(d.drawRoom(c,d.petScene())!==false);sxs.add(d.RM.spr.x);maxN=Math.max(maxN,F.N.length);
    for(const n of F.N)if(!seen.has(n))seen.set(n,{x:n.x,y:n.y});}
  const ns=[...seen.keys()];return {ns,mouth:ns.filter(n=>!n.egg),egg:ns.filter(n=>n.egg),sxs,maxN};}
d.setTheme('shan');S.pet.h={i:0,q:12000};
let r=run(0.62*8*3+.1);// 三個樂句
assert.strictEqual(d.RM.m,'hatch');assert.strictEqual(d.RM.spr.sx,69,'eyes closed while singing');
assert(r.mouth.length>=16&&r.mouth.length<=21,'one note per sung beat, got '+r.mouth.length);
assert(r.egg.length>=2&&r.egg.length<=4,'egg answers once per phrase, got '+r.egg.length);
assert(r.sxs.has(124)&&r.sxs.has(126)&&r.sxs.has(125),'sways 1 px each way '+[...r.sxs]);
for(const n of r.mouth)assert(n.x>=125+37+12-1&&n.x<=125+37+12+1,'note starts beside the face '+n.x);
// 玄命：嘴的位置照 HOF 偏右 3 格（高清圖）
S.hero='xm';r=run(5);for(const n of r.mouth)assert(n.x>=125+37+3+12-1&&n.x<=125+37+3+12+1,'玄命 note beside his mouth '+n.x);S.hero='tz';
d.setTheme('gray');r=run(6);assert(!r.maxN&&r.sxs.size===1,'gray still');d.setTheme('shan');
RMO=true;r=run(6);assert(!r.maxN&&r.sxs.size===1,'reduced motion still');RMO=false;
console.log('hatch sing ok');
// 0.07.77 蛋在主角身邊：草窩（寬 26）左緣貼著主角、右下的場景牌子（畫面 73% 起、86% 以下）蓋不到
{const m=h.match(/TX=125,CX=104,EX=(\d+),EY=(\d+)/),nx=+m[1]+8-(125+37);assert(nx>=24&&nx<=32,'egg beside the hero '+nx);assert(+m[2]+25<=141,'nest above the scene label '+m[2]);}
