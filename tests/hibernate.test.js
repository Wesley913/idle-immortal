// 0.08.56 冬眠：睡幾天都不進不退；關掉重開仍在睡；醒來所有倒數與睡前一樣；這一世的圓滿計時扣掉冬眠；匯入冬眠中的存檔直接醒來
const fs=require('fs'),path=require('path'),assert=require('assert'),h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
let now=1.8e12;Date.now=()=>now;const store={},H=3600e3,DAY=24*H;
global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v);},removeItem(k){delete store[k];}};
const boot=()=>{const els={},iv=[];let clk;global.window={__TEST:1,addEventListener(){}};global.setInterval=f=>{iv.push(f);return iv.length;};
  global.document={hidden:false,documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
  (0,eval)(h.replace('window.__dbg={','window.__dbg={zS:()=>S,bLeft,farmDur,upCdLeft,mkCheck,dpRun,rtEnd,get zg(){return gate},bakUse,'));
  return {els,d:window.__dbg,S:()=>window.__dbg.zS(),go:x=>clk({target:{closest:()=>({dataset:x})}}),tick:ms=>{for(let e=now+ms;now<e;){now=Math.min(e,now+200);iv.forEach(f=>f());}}};};
let g=boot();g.go({a:'gBegin'});g.go({a:'gEnter'});let S=g.S();
Object.assign(S,{realm:3,layer:5,qi:5e4,stones:1e6,nick:'雲遊'});S.xp.meditate=1e7;S.xp.gather=1e7;S.inv={h1:500,o1:50};for(const k in S.ul)S.ul[k]=true;for(const k of ['gather','craft','combat','market','home','pet','farm'])S.ul[k]=true;
S.yq=now+20*60e3;S.upCd={qi:now+9*60e3};S.farm.n=2;S.farm.p=[{i:1,t:now-60e3}];S.pet=Object.assign(S.pet,{cur:0,fz:now+5*H,f12:1,ad:now-H,st:now-H/2,pt:now-H,am:70,sy:50,dp:{t:now-60e3,s:now-60e3,k:'herb',p:0}});
S.act={t:'skill',sk:'meditate',id:0,prog:0};g.d.mkCheck();g.d.render();g.tick(3000);
// 比對用：記時刻的欄位換成「離現在多遠」
const rel=()=>{const S=g.S(),f=g.d;return JSON.stringify([S.qi,S.xp,S.inv,S.stones,S.hp,S.en,S.act,f.bLeft('yq'),f.upCdLeft('qi'),S.farm.p.map(p=>now-p.t),['fz','ad','st','pt'].map(k=>now-S.pet[k]),S.pet.am,S.pet.sy,now-S.pet.dp.t,now-S.pet.dp.s,f.dpRun(),S.mk.t-now,S.mk.g,S.mk.b,S.by&&[S.by.ld,S.by.lj],S.pet.fk&&S.pet.fk.t-now]);};
g.go({tab:'set'});assert(g.els.panel.innerHTML.includes('data-a="zzGo"'));const a=rel(),z0=now;
g.go({a:'zzGo'});assert(g.d.zg.k==='zz'&&g.S().zz===now&&g.els.gate.innerHTML.includes('冬眠中'));
g.tick(5*60e3);g.d.render();now+=3*DAY;g.tick(1000);g.d.render();const raw=JSON.stringify(g.S());
g=boot();assert(g.d.zg.k==='zz'&&g.els.gate.innerHTML.includes('已冬眠 3 天'),'關掉重開仍在睡');now+=2*DAY+17*60e3;g.tick(400);
for(const t of ['pet','market','home'])g.go({tab:t});g.d.render();// 睡著時點到底下的分頁、或叫到重畫，都不能順手結算靈寵、坊市
g.go({a:'gWake'});assert(!g.d.zg&&!g.S().zz);S=g.S();const b=rel();assert.strictEqual(b,a);assert.strictEqual(S.zt,now-z0);
g.tick(10e3);assert(g.S().qi!==5e4&&g.S().t===now,'醒來照常走');assert.strictEqual(S.mk.g.length,4);
// 圓滿計時扣掉冬眠
S.ms[0]=now-S.zt-10*H;S.rt.end=null;g.d.rtEnd();assert(Math.abs(S.rt.end.h-10)<.01,'圓滿用時 '+S.rt.end.h);
// 還原冬眠中的備份：直接醒來，計時不過期
const bk=Object.keys(store).find(k=>/bak/.test(k))||null;const n=g.d.normalize(JSON.parse(raw));assert(n.zz===z0);
assert.strictEqual(g.d.normalize({...JSON.parse(raw),zz:'x',zt:-5}).zz,0);const o=JSON.parse(raw);delete o.zz;delete o.zt;assert(g.d.normalize(o).zt===0,'舊存檔');
for(const l of Object.values(g.d.ZZL).flat().concat(['冬眠','開始冬眠','冬眠中','醒來','冬眠結束，睡了 3 天 2 小時，一切和睡前一樣']))assert(!/[一-鿿]/.test(g.d.trEN(l)),l);
assert(!/[一-鿿]/.test(g.d.trEN('遊戲停在 9。靈寵不會餓，靈田、丹藥時效、冷卻與坊市都不動，也不會有離線收穫。可以放心關掉。已冬眠 ')));
console.log('hibernate ok');process.exit(0);
