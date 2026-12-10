const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
const H=3600e3;
S.ul={gather:true,home:true,craft:true,combat:true,market:true,pet:true};S.realm=3;S.xp.meditate=1e6;
S.pet={cur:1,h:null,fz:Date.now()+6*H,sy:50,st:Date.now(),am:75,ad:Date.now()};
// pet page shows the dispatch card
go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'靈寵'});assert(els.panel.innerHTML.includes('data-a="dispatch"'),'dispatch button');
go({a:'dispatch',i:'med'});assert(S.pet.dp&&S.pet.dp.k==='med','dispatched');go({a:'dispatch',i:'vit'});assert(S.pet.dp.k==='med','one at a time');
// 2 h away: rewards = rounds × 同步率; hi = highest Rank act (qi, 修行 xp), lo = lowest Rank act (精通)
S.mx.meditate={0:1e5,1:0,2:0,3:0};S.qi=0;const x0=S.xp.meditate;S.pet.dp.t=Date.now()-2*H;
go({a:'dpGet'});assert(!S.pet.dp,'collected and back');
const n=Math.floor(2*H/3000);assert(S.qi>0&&S.xp.meditate>x0,'qi and 修行 xp');
assert(S.mx.meditate[0]===1e5&&S.mx.meditate[1]+S.mx.meditate[2]+S.mx.meditate[3]>0,'精通 goes to a lowest-Rank act');
// capped at 8 h: 20 h away earns the same as 8 h
const run=h=>{S.mx.meditate={0:1e5};S.qi=0;S.pet.dp={t:Date.now()-h*H,k:'med'};go({a:'dpGet'});return S.qi;};
const r4=run(4),r8=run(8),r20=run(20);assert(r20===r8&&r8>r4&&r8<d.qiMax(),'8 h cap '+[r4,r8,r20,d.qiMax()]);
// 同步率 0 → nothing
S.pet.sy=0;S.pet.st=Date.now();assert(run(3)===0,'scaled by 同步率');
// 煉體: no materials used, 體魄 xp and the lowest-Rank 精通
S.pet.sy=50;S.ul.vit=true;S.xp.vit=1e6;S.inv={};S.mx.vit={0:1e5};go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'靈寵'});
assert(els.panel.innerHTML.includes('data-i="vit"'),'煉體 button');go({a:'dispatch',i:'vit'});S.pet.dp.t=Date.now()-H;const v0=S.xp.vit,q=S.qi;
go({a:'dpGet'});assert(S.xp.vit>v0&&S.mx.vit[0]===1e5&&Object.keys(S.mx.vit).some(i=>i!=='0'&&S.mx.vit[i]>0)&&S.qi===q&&!Object.keys(S.inv).length,'煉體 dispatch');
// 採集・靈草: 採集 xp + herbs of the highest Rank, 精通 to the lowest Rank
S.xp.gather=1e6;S.mx.gather={1:1e5};S.inv={};go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'靈寵'});assert(els.panel.innerHTML.includes('data-i="herb"'),'靈草 button');
go({a:'dispatch',i:'herb'});S.pet.dp.t=Date.now()-H;const g0=S.xp.gather;go({a:'dpGet'});
assert(S.xp.gather>g0&&S.inv.h1>0&&Object.keys(S.inv).length===1&&S.mx.gather[1]===1e5&&S.mx.gather[0]>0,'herb dispatch '+JSON.stringify(S.inv));
// 礦材 and 養殖 work like 靈草
for(const [k,o,lo] of [['ore','o',100],['bug','bg',300]]){S.inv={};S.mx.gather={};S.mx.gather[lo+1]=1e5;go({tab:'meditate'});assert(els.panel.innerHTML.includes('data-i="'+k+'"'),k+' button');
  go({a:'dispatch',i:k});S.pet.dp.t=Date.now()-H;go({a:'dpGet'});assert(S.inv[o+'1']>0&&Object.keys(S.inv).length===1&&S.mx.gather[lo]>0,k+' dispatch '+JSON.stringify(S.inv));}
// no feeding while away (西北風 too); back home it eats again
S.pet.fz=Date.now()+H;S.pet.fl=false;S.pet.fk={t:Date.now()+H,k:['herb','ore','pill']};S.inv={h1:2};go({a:'dispatch',i:'med'});go({a:'feed',i:'herb'});assert(S.inv.h1===2,'no feeding while away');
S.inv={};const qw=S.qi=1000;go({a:'wind'});assert(S.qi===qw,'no wind while away');go({tab:'meditate'});assert(els.panel.innerHTML.includes('派遣中，回來才能餵'),'says why');
go({a:'dpGet'});S.inv={h1:2};go({a:'feed',i:'herb'});assert(S.inv.h1===1,'eats after coming back');
// early recall: <50% −25%, <80% −10%; 100% 同步率 = doing it yourself
S.pet.sy=100;S.pet.st=Date.now();const xp=h=>{S.mx.meditate={0:1e5};S.pet.dp={t:Date.now()-h*H,k:'med'};const x=S.xp.meditate;go({a:'dpGet'});return S.xp.meditate-x;};
const per=h=>xp(h)/h;{const a=per(3),b=per(6),c=per(7),e=per(8);assert(Math.abs(a/e-0.75)<0.01&&Math.abs(b/e-0.9)<0.01&&Math.abs(c/e-1)<0.01,'early recall cut '+[a,b,c,e]);}
go({a:'dispatch',i:'med'});S.pet.dp.t=Date.now()-H;go({tab:'meditate'});assert(els.panel.innerHTML.includes('現在召回收穫 −25%'),'warns');go({a:'dpGet'});
// 飽食度 0: will not go out
S.pet.dp=null;S.pet.fz=Date.now()-1;go({a:'dispatch',i:'med'});assert(!S.pet.dp,'hungry pet stays home');go({tab:'meditate'});assert(els.panel.innerHTML.includes('餓肚子了，餵飽才肯出門'),'says why');
S.pet.fz=Date.now()+H;go({a:'dispatch',i:'med'});assert(S.pet.dp,'fed pet goes');
// 歷練: 體魄 xp + one of 靈草/礦材/戰利品 of the highest open zone each round
S.pet.dp=null;S.pet.sy=100;S.pet.fz=Date.now()+H;S.ul.combat=true;S.xp.sword=1e6;S.realm=3;S.inv={};go({tab:'meditate'});assert(els.panel.innerHTML.includes('data-i="fight"'),'歷練 button');
go({a:'dispatch',i:'fight'});S.pet.dp.t=Date.now()-8*H;const b0=S.xp.vit;go({a:'dpGet'});
const ks=Object.keys(S.inv);assert(S.xp.vit>b0&&ks.length===3&&ks.every(k=>/^[hol]\d$/.test(k))&&new Set(ks.map(k=>k[1])).size===1,'fight dispatch '+JSON.stringify(S.inv));
// 精通 follows the realm's Tier, goes to the lowest Rank act, and a long trip can raise it by many levels
for(const [k,sk,lo,base] of [['med','meditate',0,0],['vit','vit',0,0],['herb','gather',0,0],['ore','gather',100,100],['bug','gather',300,300]]){let last=0;
  for(const r of [0,1,3,8]){S.realm=r;S.xp[sk]=0;S.mx[sk]={};S.inv={};S.pet.sy=100;S.pet.st=Date.now();S.pet.dp={t:Date.now()-8*H,k};go({a:'dpGet'});
    const m=S.mx[sk][lo];
    assert(d.mLv(sk,lo)>10,k+' more than one level');assert(JSON.stringify(S.log).includes('(Rank 1 → '+d.mLv(sk,lo)+')'),k+' log shows the Rank change');assert(m>=last,k+' grows with the realm');last=m;}}
console.log('pass dispatch.test.js');
