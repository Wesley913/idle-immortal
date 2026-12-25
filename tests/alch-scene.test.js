// 煉丹場景：器具照靈草階級分三種（藥壺、丹爐、寶壺）；每張丹方整輪畫得出來；右邊那盆水等擺件不畫；灰階與減少動態靜止
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let RMO=false,rec=null;const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):k==='drawImage'?(im,...a)=>{for(const v of a)assert(Number.isFinite(v),'NaN');rec&&rec.push([im.src||'',...a].join());}:()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const cv=()=>({width:0,height:0,style:{},getContext:ctx});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:RMO})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={drawRoom,petScene,ROOMK,alTier,AH,setTheme:v=>{theme=v},'));
const d=window.__dbg,S=d.S,c={width:640,height:384,style:{},getContext:ctx},A=d.SK.craft.acts.filter(a=>/^(丹藥|靈物)$/.test(a.grp));let now=1e12;Date.now=()=>now;
const T=id=>d.alTier(A.find(a=>a.id===id));assert.deepStrictEqual([0,1,50,2,4,51,5,8,52,500,502,507].map(T),[0,0,0,1,1,1,2,2,2,0,1,2]);
S.dt=1;for(const hero of ['tz','xm'])for(const a of A){S.hero=hero;S.act={t:'skill',sk:'craft',id:a.id,prog:0};assert.strictEqual(d.ROOMK[d.petScene()],'alch');
  rec=[];for(let i=0;i<100;i++){now+=100;assert(d.drawRoom(c,d.petScene())!==false);}
  const [sx,sy]=d.AH[['pot','furnace','urn'][d.alTier(a)]];assert(rec.some(r=>r.startsWith('img/alch-hd2.webp,'+sx+',')),a.n);assert(!rec.some(r=>r.includes('dongfu-hd')&&r.includes(',124,0,76,53,')),'沒有那盆水');}
const still=()=>{d.drawRoom(c,'alch');rec=[];d.drawRoom(c,'alch');const x=rec.join('|');now+=777;rec=[];d.drawRoom(c,'alch');assert.strictEqual(rec.join('|'),x,'靜止');};
for(const id of [0,2,8]){S.act.id=id;d.setTheme('gray');still();d.setTheme('shan');RMO=true;still();RMO=false;}
console.log('alch-scene ok');
