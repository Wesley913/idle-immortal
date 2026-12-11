// 煉器的像素場景：武器、護甲、法寶都換成煉器房；煉出極品會記下給場景演；三種器物都能畫且跑不出錯，每輪敲四下各飄一個 +1（灰階與減少動態時靜止）
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let RMO=false;const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const cv=()=>({width:0,height:0,style:{},getContext:ctx});let clk;
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:RMO})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={drawForge,drawRoom,petScene,ROOMK,ROOM_SPOT,setTheme:v=>{theme=v},'));
const d=window.__dbg,S=d.S,F=d.FG,go=x=>clk({target:{closest:()=>({dataset:x})}});S.ul={gather:true,home:true,craft:true,combat:true,farm:true};
assert(fs.existsSync(path.join(__dirname,'..','img','forge-room.webp')));
const acts=d.SK.craft.acts,idOf=p=>acts.find(a=>a.out&&a.out[0]===p&&a.out.length===2).id;
const kinds={w:'sword',a:'arm',t:'bell'};
for(const p in kinds){S.act={t:'skill',sk:'craft',id:idOf(p),prog:0};assert.strictEqual(d.ROOMK[d.petScene()],'forge',p);assert.strictEqual(d.fgKind(),kinds[p]);}
assert(d.ROOM_SPOT.forge);
// 丹藥不算煉器
const pill=acts.find(a=>a.grp==='丹藥');S.act={t:'skill',sk:'craft',id:pill.id,prog:0};assert.notStrictEqual(d.ROOMK[d.petScene()],'forge');
// 煉出極品：CEV 記一筆；煉丹不記
d.QI_USE.fill(0);const R=Math.random;
const craft=(id,inv,r)=>{S.inv=inv;S.en={j:100,q:100,s:100};S.act=null;go({a:'start',sk:'craft',id:String(id)});Math.random=()=>r;d.advance(6000);Math.random=R;};
let n0=d.CEV.n,g0=d.CEV.g;craft(200,{o0:6},0);assert(d.CEV.n>n0&&d.CEV.q===2&&d.CEV.g>g0,'極品 '+JSON.stringify(d.CEV));
n0=d.CEV.n;g0=d.CEV.g;craft(200,{o0:6},.99);assert(d.CEV.n>n0&&d.CEV.q===0&&d.CEV.g===g0,'normal');
// 跑場景：每種器物 30 秒，每輪 4 下 +1；遊戲裡煉出極品後，下一輪發金光
let now=1e12;Date.now=()=>now;const c={width:384,height:288,style:{},getContext:ctx};
function run(p,secs,top){S.act={t:'skill',sk:'craft',id:idOf(p),prog:0};let plus=0,gold=0,tops=0,last=0,maxS=0;
  for(let i=0;i<secs*30;i++){now+=1000/30;if(top&&i===30)d.CEV.g++;
    assert(d.drawForge(c)!==false);if(F.U.length>last)plus+=F.U.length-last;for(const u of F.U)if(u.g&&u.t0===now/1000)gold++;last=F.U.length;if(F.top)tops=1;maxS=Math.max(maxS,F.S.length);}
  return {plus,gold,tops,maxS};}
for(const p in kinds){d.setTheme('shan');const r=run(p,29);assert(r.plus>=11&&r.plus<=13,p+' plus '+r.plus);assert(!r.tops&&r.maxS>0,p);assert.strictEqual(F.k,kinds[p]);}
let r=run('w',20,true);assert(r.tops&&r.gold>=1,'極品 gold '+JSON.stringify(r));
d.setTheme('gray');r=run('t',10);assert(!r.plus&&!r.maxS,'gray still');d.setTheme('shan');
RMO=true;r=run('a',10);assert(!r.plus&&!r.maxS,'reduced motion still');RMO=false;
// 換場景再回來不重播舊的極品
S.act={t:'skill',sk:'craft',id:idOf('w'),prog:0};d.CEV.g++;d.drawRoom(c,'meditate');d.drawForge(c);assert(!F.top);
console.log('forge ok');
