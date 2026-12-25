const assert=require('assert');
const {js,els,clk}=require('./load');
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
const H=3600e3,home=t=>{go({tab:'pet'});go({a:'ptab',i:t});};// 0.05.32 the pet page has tabs
S.ul={gather:true,home:true,craft:true,combat:true,market:true,pet:true};S.realm=3;S.xp.meditate=1e6;
S.pet={cur:1,h:null,fz:Date.now()+6*H,sy:50,st:Date.now(),am:75,ad:Date.now()};
const work=(k,h)=>{S.pet.dp={t:Date.now()-h*H,k,p:0};go({a:'dpGet'});},sync=v=>{S.pet.sy=v;S.pet.st=Date.now();};
// pet page: pick a job, the pet stays and reads a bar; picking another switches
home('dp');assert(els.panel.innerHTML.includes('data-a="dispatch"'),'job cards');
go({a:'dispatch',i:'med'});assert(S.pet.dp&&S.pet.dp.k==='med','started');home('dp');assert(els.panel.innerHTML.includes('id="dpb"')&&els.panel.innerHTML.includes('小布袋還是空的'),'bar, empty pouch');
// 2 h: hi = highest Rank act (qi, 修行 xp), lo = lowest Rank act (精通); collecting keeps the pet at work
S.mx.meditate={0:1e5,1:0,2:0,3:0};S.qi=0;const x0=S.xp.meditate;work('med',2);
assert(S.pet.dp&&S.pet.dp.k==='med'&&!S.pet.bag,'collected, still working');assert(S.qi>0&&S.xp.meditate>x0,'qi and 修行 xp');
assert(S.mx.meditate[0]===1e5&&S.mx.meditate[1]+S.mx.meditate[2]+S.mx.meditate[3]>0,'精通 goes to a lowest-Rank act');
// speed × 同步率, no early cut, no 3 h cap
const xp=h=>{S.mx.meditate={0:1e5};S.qi=0;const x=S.xp.meditate=x0;/* 主技能等級會影響讀條，每次從同一級量 */work('med',h);return S.xp.meditate-x;},near=(a,b,m)=>assert(Math.abs(a/b-1)<0.01,m+' '+[a,b]);
{const a=xp(1);near(xp(5),a*5,'5 h = 5 × 1 h');sync(100);near(xp(1),a*2,'同步率 100 is twice 50');sync(0);assert(xp(3)===0,'同步率 0 makes nothing');sync(50);}
// one long absence = many short looks (fractions carry over)
{S.pet.bag=null;S.pet.dp={t:Date.now()-H,k:'vit',p:0};S.ul.vit=true;S.xp.vit=1e6;home('dp');const one=S.pet.bag.xp.vit;S.pet.bag=null;S.pet.dp.p=0;for(let i=0;i<3600;i++){S.pet.dp.t=Date.now()-1000;home('dp');}near(S.pet.bag.xp.vit,one,'1 s steps');S.pet.bag=null;}
// hungry: stops at the moment 飽食度 hit 0, feeding resumes without paying for the hungry hours
{S.mx.meditate={0:1e5};S.pet.dp={t:Date.now()-5*H,k:'med',p:0};S.pet.fz=Date.now()-4*H;home('dp');const h1=S.pet.bag.xp.meditate;assert(els.panel.innerHTML.includes('停工中'),'says stopped');
 S.pet.fl=false;S.pet.fk={t:Date.now()+H,k:['herb','ore','pill']};S.inv={h1:2};go({a:'feed',i:'herb'});assert(S.inv.h1===1&&S.pet.fz>Date.now(),'eats while working');home('dp');near(S.pet.bag.xp.meditate,h1,'hungry hours earn nothing');
 S.pet.bag=null;S.pet.fz=Date.now()+6*H;near(xp(1),Math.round(xp(1)),'works again');}
// 煉體: no materials used, 體魄 xp and the lowest-Rank 精通
S.inv={};S.mx.vit={0:1e5};home('dp');assert(els.panel.innerHTML.includes('data-i="vit"'),'煉體 button');
{const v0=S.xp.vit,q=S.qi;work('vit',1);assert(S.xp.vit>v0&&S.mx.vit[0]===1e5&&Object.keys(S.mx.vit).some(i=>i!=='0'&&S.mx.vit[i]>0)&&S.qi===q&&!Object.keys(S.inv).length,'煉體');}
// 採集: 採集 xp + materials of the highest Rank, 精通 to the lowest Rank
// 0.06.13: the pet works the highest-Tier act it can do, not the highest-Rank one (採集 maxed so the top Tier stays put while xp comes in)
const top=g=>{const A=d.SK.gather.acts.filter(a=>a.grp===g&&a.lv<=d.lv('gather'));return A[A.length-1];};
S.xp.gather=1e12;const HT=top('靈草').out;for(const [k,g,lo] of [['herb','靈草',0],['ore','礦材',100],['bug','養殖',300]]){const T=top(g);assert(T.id>lo+1,g+' has a higher Tier than the trained one');S.inv={};S.mx.gather={[lo+1]:1e5};home('dp');assert(els.panel.innerHTML.includes('data-i="'+k+'"'),k+' button');const g0=S.xp.gather;work(k,1);
  assert(S.xp.gather>g0&&S.inv[T.out]>0&&Object.keys(S.inv).length===1&&S.mx.gather[lo+1]===1e5&&S.mx.gather[lo]>0,k+' '+JSON.stringify(S.inv));}
// a chosen target is gathered instead of the highest Rank one; 精通 still goes to the lowest Rank; time before the change counts for the old target
{const pick=v=>{go({a:'dpTg'});assert(els.panel.innerHTML.includes('data-a="dpAim" data-i="2"'),'list open');assert(/持有 \d/.test(els.panel.innerHTML)&&els.panel.innerHTML.includes('・持有 '),'0.06.67 held counts');home('dp');assert(els.panel.innerHTML.includes('data-a="dpAim" data-i="2"'),'a redraw keeps it open');go({a:'dpAim',i:v});assert(!els.panel.innerHTML.includes('data-a="dpAim"'),'closed after choosing');};S.inv={};S.mx.gather={1:1e5,2:10};S.pet.dp={t:Date.now()-H,k:'herb',p:0};home('dp');assert(els.panel.innerHTML.includes('data-a="dpTg"'),'target button');
 pick('2');assert(S.pet.dp.a===2&&S.pet.bag.it[HT]>0&&!S.pet.bag.it.h2,'old hour stays the highest Tier herb');S.pet.dp.t-=H;go({a:'dpGet'});assert(S.inv.h2>0&&S.mx.gather[0]>0&&S.mx.gather[2]===10&&S.mx.gather[1]===1e5,'chosen herb, lowest Rank 精通');
 pick('');assert(!('a' in S.pet.dp),'back to automatic');}
// 0.08.06 持有最少的: tops up whatever is owned least (pouch included), picks again after every share, offline = online, no time lost
{const A=d.SK.gather.acts.filter(a=>a.grp==='靈草'&&a.lv<=d.lv('gather'));S.xp.gather=1e12;S.mx.gather={};
 const start=()=>{S.inv={};A.forEach((a,i)=>S.inv[a.out]=i===1?0:20);S.mx.gather={};S.pet.bag=null;S.pet.dp={t:Date.now(),k:'herb',p:0,a:'min'};};
 start();S.pet.dp.t-=60e3;home('dp');assert(Object.keys(S.pet.bag.it).join()===A[1].out&&S.pet.bag.it[A[1].out]>5,'only the scarcest at first '+JSON.stringify(S.pet.bag.it));assert(els.panel.innerHTML.includes('採集目標：持有最少的')&&els.panel.innerHTML.includes('做「'+A[1].n+'」'),'says which');
 go({a:'dpTg'});assert(els.panel.innerHTML.includes('data-a="dpAim" data-i="min">持有最少的<small')&&/btn pri" aria-pressed="true" data-a="dpAim" data-i="min"/.test(els.panel.innerHTML),'in the list, marked');go({a:'dpTg'});
 start();S.pet.dp.t-=6*H;home('dp');const one={...S.pet.bag.it},tot=A.map(a=>(S.inv[a.out]||0)+(one[a.out]||0));assert(Math.max(...tot)-Math.min(...tot)<=1,'evened out '+tot);
 const used=A.reduce((x,a)=>x+(one[a.out]||0)*a.iv,0);start();S.pet.dp.a=0;S.pet.dp.t-=6*H;home('dp');const all=S.pet.bag.it.h0*A[0].iv;assert(Math.abs(used/all-1)<0.002,'no time lost '+used/all);
 start();for(let i=0;i<6*60;i++){S.pet.dp.t=Date.now()-60e3;home('dp');}for(const a of A)assert(Math.abs((S.pet.bag.it[a.out]||0)-(one[a.out]||0))<=1,'1 min steps = one long absence');
 go({a:'dpTg'});go({a:'dpAim',i:'0'});assert(S.pet.dp.a===0);go({a:'dpAim',i:'min'});assert(S.pet.dp.a==='min','chosen by tapping');
 assert(/\.btn\.pri small\{color:inherit\}/.test(require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8')),'small print on a dark button is readable');S.pet.dp=null;S.pet.bag=null;S.inv={};}
// 親密度 80+: about 5% more shares, none below
{const R0=Math.random,w=am=>{S.pet.am=am;S.pet.ad=Date.now();S.inv={};S.mx.gather={1:1e5};work('herb',1);return S.inv[HT];};const lo=w(79);let i=0;Math.random=()=>i++%20/20;const hi=w(80);Math.random=R0;assert(hi>lo&&Math.abs(hi/lo-1.05)<0.01,'gift '+[lo,hi]);assert(S.log[0].m.includes('份是牠多做的'),'says so');S.pet.am=75;}
// switching jobs keeps the pouch; a full ring leaves materials there and loses nothing
{S.inv={};S.mx.gather={1:1e5};S.pet.dp={t:Date.now()-H,k:'herb',p:0};go({a:'dispatch',i:'med'});const n=S.pet.bag.it[HT];assert(S.pet.dp.k==='med'&&n>0,'kept on switching');
 const ids=Object.keys(d.ITEMS).filter(i=>i!==HT);for(let i=0;i<200&&i<ids.length;i++)S.inv[ids[i]]=1;const g=S.xp.gather;go({a:'dpGet'});assert(S.xp.gather>g&&S.pet.bag.it[HT]===n&&!S.pet.bag.xp.gather&&!S.inv[HT],'ring full: xp in, herbs stay');
 const g2=S.xp.gather;go({a:'dpGet'});assert(S.xp.gather===g2&&S.pet.bag.it[HT]===n,'nothing twice');S.inv={};go({a:'dpGet'});assert(S.inv[HT]===n&&!S.pet.bag,'collected once there is room');}
// 停止: work done so far stays in the pouch, nothing more is added, and it can still be collected
{S.inv={};S.mx.gather={1:1e5};S.pet.dp={t:Date.now()-H,k:'herb',p:0};home('dp');assert(els.panel.innerHTML.includes('data-a="dpStop"'),'stop button');go({a:'dpStop'});const n=S.pet.bag.it[HT];
 assert(!S.pet.dp&&n>0,'stopped, pouch kept');home('dp');assert(S.pet.bag.it[HT]===n&&els.panel.innerHTML.includes('data-a="dpGet"')&&!els.panel.innerHTML.includes('data-a="dpStop"'),'pouch card without a job');go({a:'dpGet'});assert(S.inv[HT]===n&&!S.pet.bag,'collected after stopping');}
// 飽食度 0: will not start
S.pet.dp=null;S.pet.fz=Date.now()-1;go({a:'dispatch',i:'med'});assert(!S.pet.dp,'hungry pet stays idle');home('dp');assert(els.panel.innerHTML.includes('餓肚子了，餵飽才肯上工'),'says why');S.pet.fz=Date.now()+6*H;
// a dispatch from before 0.06.01 (no p): at most 3 h, no cut, into the pouch
{S.mx.meditate={0:1e5};const old=h=>{S.pet.bag=null;S.pet.dp={t:Date.now()-h*H,k:'med'};home('dp');return S.pet.bag.xp.meditate;};near(old(20),old(3),'old save capped');near(old(3),old(1)*3,'no early cut');S.pet.bag=null;}
// 歷練: 體魄 xp + one of 靈草/礦材/戰利品 of the highest open zone each round
sync(100);S.ul.combat=true;S.xp.sword=1e6;S.realm=3;S.inv={};home('dp');assert(els.panel.innerHTML.includes('data-i="fight"'),'歷練 button');
const b0=S.xp.vit,s0=S.xp.sword;S.mx.vit={};work('fight',3);assert.strictEqual(S.xp.sword-s0,S.xp.vit-b0,'0.06.66 fight gives 鬥級 XP equal to 體魄 XP（沒有煉體 Rank 加成時，0.07.69）');
const ks=Object.keys(S.inv);assert(S.xp.vit>b0&&ks.length===3&&ks.every(k=>/^[hol]\d$/.test(k))&&new Set(ks.map(k=>k[1])).size===1,'fight '+JSON.stringify(S.inv));
// 0.06.13: after an Ascension the pet moves to the new act even though its Rank is still 0; a chosen gather target still wins; the pouch keeps what was done before
{sync(100);S.realm=3;S.xp.meditate=1e6;S.mx.meditate={0:1e9,1:1e9,2:1e9,3:0};S.pet.bag=null;S.pet.dp={t:Date.now()-H,k:'med',p:0};home('dp');
 assert(els.panel.innerHTML.includes('做「'+d.SK.meditate.acts[3].n+'」'),'works the new Tier 3 act, not the trained ones');const x1=S.pet.bag.xp.meditate,q1=S.pet.bag.qi;
 S.realm=4;S.mx.meditate[4]=0;S.pet.dp.t=Date.now()-H;home('dp');assert(els.panel.innerHTML.includes('做「'+d.SK.meditate.acts[4].n+'」'),'switches to Tier 4 right after the Ascension');
 assert(S.pet.bag.xp.meditate>x1*2&&S.pet.bag.qi>q1*2,'the earlier hour stays and the new hour is worth more '+[x1,S.pet.bag.xp.meditate]);S.pet.bag=null;
 S.inv={};S.mx.gather={0:1e9};S.pet.dp={t:Date.now()-H,k:'herb',p:0};go({a:'dpGet'});assert(S.inv[HT]>0&&Object.keys(S.inv).length===1,'herb: highest Tier even when 靈草 0 has a huge Rank');
 S.inv={};S.pet.dp={t:Date.now()-H,k:'herb',p:0,a:0};go({a:'dpGet'});assert(S.inv.h0>0&&Object.keys(S.inv).length===1,'a chosen target is still gathered');home('dp');assert(els.panel.innerHTML.includes('採集目標：'+d.SK.gather.acts[0].n),'shows the chosen target');
 S.pet.dp={t:Date.now(),k:'herb',p:0};home('dp');assert(els.panel.innerHTML.includes('採集目標：境界最高的'),'automatic target is labelled 境界最高的');
 S.inv={};S.pet.dp=null;S.pet.bag=null;S.realm=3;sync(50);}
// 精通 follows the realm's Tier, goes to the lowest Rank act, and a long run can raise it by many levels
for(const [k,sk,lo] of [['med','meditate',0],['vit','vit',0],['herb','gather',0],['ore','gather',100],['bug','gather',300]]){let last=0;
  for(const r of [0,1,3,8]){S.realm=r;S.xp[sk]=0;S.mx[sk]={};S.inv={};sync(100);work(k,3);
    const m=S.mx[sk][lo];
    assert(d.mLv(sk,lo)>10,k+' more than one level');assert(JSON.stringify(S.log).includes('(Rank 1 → '+d.mLv(sk,lo)+')'),k+' log shows the Rank change');assert(m>=last,k+' grows with the realm');last=m;}}
console.log('pass dispatch.test.js');
