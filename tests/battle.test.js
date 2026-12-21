// 戰鬥與探索的像素場景：大數字縮短、打倒妖獸會記下掉落給場景演、九區都能畫且照真實攻防跑不出錯（灰階與減少動態時靜止）
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let RMO=false;const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const cv=()=>({width:0,height:0,style:{},getContext:ctx});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:RMO})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={drawBattle,FT,FOEG,ftFoe,hit,round,petScene,ROOMK,setTheme:v=>{theme=v},'));
const d=window.__dbg,S=d.S,F=d.FT;
assert.strictEqual(d.ftNum(0),'0');assert.strictEqual(d.ftNum(9999),'9999');assert.strictEqual(d.ftNum(12345),'12K');assert.strictEqual(d.ftNum(5678),'5678');assert.strictEqual(d.ftNum(56789012),'56M');assert.strictEqual(d.ftNum(1250000),'1.2M');
assert.strictEqual(d.ftNum(3.2e9),'3.2B');assert.strictEqual(d.ftNum(4.5e13),'45T');assert(d.ftNum(1e20).length<=5);
for(let z=0;z<9;z++)for(let i=0;i<5;i++){const f=d.FOEG(z,i);assert(f.fr.length===2&&f.w>4&&f.h>4&&f.w<=(i===4?58:50)&&f.h<=(i===4?66:52),'foe size '+z+'/'+i+' '+f.w+'x'+f.h);assert(d.FOEG(z,i)===f,'foe cached');}
{const m={e:'mob'},b={e:'boss'};const k=d.ftFoe(3,m).k;assert(k&&d.ftFoe(3,m).k===k,'mob picture fixed per fight');assert(d.ftFoe(3,b).k!==k,'boss has its own picture');}// 0.06.17 起場景用圖鑑小圖，細節見 scenefoe.test.js
assert(fs.existsSync(path.join(__dirname,'..','img','px-zone.webp')));
S.act={t:'combat',z:0,prog:0};S.cm=null;assert.strictEqual(d.ROOMK[d.petScene()],'fight');d.encounter('mob');assert.strictEqual(d.ROOMK[d.petScene()],'fight');
// 打倒妖獸：BEV 記一筆
const b0=d.BEV.n;S.cm.hp=1;S.hp=1e12;S.qi=1e12;d.hit();assert.strictEqual(S.cm,null);assert.strictEqual(d.BEV.n,b0+1);
let now=1e12;Date.now=()=>now;const c={width:384,height:288,style:{},getContext:ctx};
function run(z,secs){S.act={t:'combat',z,prog:0};S.cm=null;let enc=now+2000,tn=0,kills=0;const ph={};
  for(let i=0;i<secs*30;i++){now+=1000/30;
    if(!S.cm&&now>enc){d.encounter(['mob','boss','rare'][kills%3]);tn=now+1500;}
    if(S.cm&&now>tn){tn=now+600;if(Math.random()<.6){S.cm.k=(S.cm.k||0)+1;if(S.cm.k>=4)S.cm.hp=1;d.hit();if(!S.cm){kills++;enc=now+2000;}}else d.round();}
    assert(d.drawBattle(c)!==false);ph[F.ph]=1;assert(F.SW.length<=4);}
  return {ph,kills};}
for(let z=0;z<9;z++){const r=run(z,40);assert(r.kills>=3,'kills '+z);for(const k of ['walk','spot','fight','win'])assert(r.ph[k],z+' '+k);}
d.setTheme('gray');let r=run(3,20);assert(!r.ph.spot&&!r.ph.win&&!F.SW.length,'gray still');d.setTheme('shan');
RMO=true;r=run(4,20);assert(!r.ph.spot&&!r.ph.win&&!F.N.length,'reduced motion still');
console.log('battle ok');
