// 進靜室的提醒（0.08.50）：靈寵餓、靈田熟、洞府付得起，依序一次一件，半小時內不重複；專屬招呼與傷勢優先
const assert=require('assert');const {els,clk}=require('./load');const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
if(d.gate)go({a:'gEnter'});go({a:'closeModal'});let now=Date.now()+1e6;Date.now=()=>now;const H=36e5,say=()=>{d.hrOpen();const x=els.hrq1.textContent;d.hrClose(1);return x;};
Object.assign(S,{realm:8,layer:3,stones:0,act:null});Object.assign(S.ul,{home:true,farm:true,pet:true});S.pet={cur:0,h:null,am:50,sy:60,fz:now+12*H,ad:now,st:now};S.farm={n:2,p:[]};S.lk=2;S.hp=d.maxHp();
for(const h of ['tz','xm'])for(const l of [0,1,2]){now+=H;Object.assign(S,{hero:h,look:l,stones:0,hg:''});S.hp=d.maxHp();S.pet.fz=now+12*H;S.farm.p=[];
  const R=d.RMD[h][l],hi=d.HRL[h][l].hi;assert(hi.includes(say()),'沒事照常招呼');
  S.pet.fz=now+H;S.farm.p=[{i:0,t:now-1e9}];S.stones=1e15;for(let i=0;i<9;i++)for(const k of ['h','o','l'])S.inv[k+i]=1e6;S.hp=d.maxHp();
  S.hg='up';assert(d.HGL[h][l].up.includes(say()),'突破優先');
  assert(R.pet.includes(say()));assert(R.farm.includes(say()));assert(R.home.includes(say()));assert(hi.includes(say()),'說過就停');
  now+=30*6e4;S.pet.fz=now+H;S.hp=1;assert(d.HRL[h][l].bad.H.includes(say()),'傷勢優先');S.hp=d.maxHp();assert(R.pet.includes(say()),'半小時後再說');}
const all=Object.values(d.RMD).flat().flatMap(x=>Object.values(x).flat());assert.strictEqual(new Set(all).size,54);
for(const x of all)assert(d.TKE[x]&&!/[一-鿿]/.test(d.TKE[x])&&x.length<=34,x);
for(const h of ['tz','xm'])for(const i of [0,1])for(const x of Object.values(d.RMD[h][i]).flat())assert(!/想你|喜歡你|心動/.test(x),x);
console.log('remind ok');
