const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
const R=Math.random,H=3600e3,full=()=>Math.max(0,Math.min(100,((S.pet.fz||0)-Date.now())/(12*H)*100)),near=(a,b)=>Math.abs(a-b)<0.5;
S.ul={gather:true,home:true,craft:true,combat:true,farm:true,market:true,fate:true,pet:true};S.realm=3;
// an old save's pet has no 飽食度 yet: starts hungry
S.pet={cur:0,h:null,fk:{t:Date.now()+H,k:['herb','pill','food']}};S.inv={h1:3,p1:1,w1:1};assert(full()===0,'starts at 0');
go({a:'feed',i:'herb'});assert(near(full(),5)&&S.inv.h1===2,'herb +5');
go({a:'feed',i:'pill'});assert(near(full(),25)&&!S.inv.p1,'pill +20');
// no pill left: nothing happens
go({a:'feed',i:'pill'});assert(near(full(),25),'nothing to eat');
go({a:'feed',i:'wpn'});assert(near(full(),25)&&S.inv.w1===1,'weapons are not food');
// the pet picks one item of the chosen kind at random
S.inv.h2=4;Math.random=()=>0.99;go({a:'feed',i:'herb'});Math.random=R;assert(S.inv.h1+S.inv.h2===5,'ate one herb of either kind');
// 100 → 0 takes 6 h: half left after 3 h is 50
S.pet.fz=Date.now()+6*H;assert(near(full(),50),'12 h from full to empty');
// full: feeding does nothing
S.pet.fz=Date.now()+12*H+6e4;const hb=S.inv.h1;go({a:'feed',i:'herb'});assert(S.inv.h1===hb,'full pet will not eat');
// feeding never goes over 100
S.pet.fz=Date.now()+11.9*H;S.inv.p1=1;go({a:'feed',i:'pill'});assert(near(full(),100),'capped at 100');
// pet page: paw icon, 飽食度 and feed buttons
S.pet.fz=Date.now()+H;go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'靈寵'});const h=els.panel.innerHTML;
assert(h.includes('#i-pet')&&h.includes('飽食度')&&h.includes('data-a="feed" data-i="herb"')&&h.includes('靈草 +5')&&!h.includes('data-i="wpn"'),'pet page');
// only the three kinds on offer can be fed
S.pet.fk={t:Date.now()+H,k:['food','fish','ore']};S.pet.fz=0;S.inv.h1=1;go({a:'feed',i:'herb'});assert(S.inv.h1===1,'herb not on offer');
// on the hour the offer changes, like the market: three different kinds
S.pet.fk.t=Date.now()-1;go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'靈寵'});const k=S.pet.fk.k;
assert(k.length===3&&new Set(k).size===3&&S.pet.fk.t>Date.now()&&S.pet.fk.t%3600e3===0,'new offer on the hour');
// locked items are never eaten; a kind with nothing to eat is hidden
S.pet.fk={t:Date.now()+H,k:['herb','pill','food']};S.pet.fz=0;S.inv={h1:2,p1:1};S.lock={h1:true};go({a:'feed',i:'herb'});assert(S.inv.h1===2,'locked herb kept');
go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'靈寵'});let p=els.panel.innerHTML;assert(!p.includes('data-a="feed" data-i="herb"')&&!p.includes('data-a="feed" data-i="food"')&&p.includes('data-a="feed" data-i="pill"')&&!p.includes('data-a="wind"'),'only kinds with food');
// nothing to eat at all: only 餵西北風, which costs 5% of 靈氣 for +5
S.inv={h1:2};S.qi=10000;go({tab:'meditate'});p=els.panel.innerHTML;assert(p.includes('data-a="wind"')&&!p.includes('data-a="feed"'),'wind only');
go({a:'wind'});assert(S.qi===9500&&near(full(),5),'wind: −5% 靈氣, +5');
S.lock={};S.inv={h1:1};go({a:'wind'});assert(S.qi===9500,'no wind while there is food');
// 親密度: an old pet starts at 75; hungry for 2.5 h → −2; feeding then forgives the partial hour
S.pet={cur:0,h:null,fz:0};go({tab:'meditate'});assert(S.pet.am===75&&els.panel.innerHTML.includes('親密度'),'starts at 75');
S.pet.ad=Date.now()-2.5*H;S.pet.fz=Date.now()-3*H;S.pet.fk={t:Date.now()+H,k:['herb','pill','food']};S.inv={h1:5};go({a:'feed',i:'herb'});
assert(S.pet.am===73.02&&S.inv.h1===4,'−1 per full hungry hour (then +0.02 for the herb)');go({tab:'meditate'});assert(S.pet.am===73.02,'fed: stops dropping');
// never below 0; hours while fed do not count
S.pet.am=1;S.pet.fz=Date.now()-10*H;S.pet.ad=0;go({tab:'meditate'});assert(S.pet.am===0,'floor 0');
S.pet.am=50;S.pet.ad=Date.now()-5*H;S.pet.fz=Date.now()-1.5*H;go({tab:'meditate'});assert(S.pet.am===49,'only hours after 飽食度 hit 0');
// real food raises 親密度 by points/250; 西北風 does not; capped at 100
S.pet.am=50;S.pet.fz=Date.now();S.pet.ad=Date.now();S.pet.fk={t:Date.now()+H,k:['food','pill','herb']};S.inv={p1:1,h1:1};
go({a:'feed',i:'pill'});assert(S.pet.am===50.08,'pill +0.08 '+S.pet.am);go({a:'feed',i:'herb'});assert(S.pet.am===50.1,'herb +0.02 '+S.pet.am);
S.inv={};S.qi=1000;go({a:'wind'});assert(S.pet.am===50.1&&S.qi===950,'wind adds none');
S.pet.am=99.99;S.pet.fz=Date.now();S.inv={p1:1};go({a:'feed',i:'pill'});assert(S.pet.am===100,'cap 100');
go({tab:'meditate'});assert(els.panel.innerHTML.includes('親密度 100%'),'shown as a bar');
// 同步率: shown on the pet card, an old pet starts at 41.3%
delete S.pet.sy;S.pet.am=50;S.pet.fz=Date.now()+H;go({tab:'meditate'});assert(S.pet.sy===41.3&&els.panel.innerHTML.includes('同步率 41%'),'sync 41.3%');
// 同步率 grows each full hour by the 親密度 of that hour
const sy=(am,h,fz)=>{S.pet.am=am;S.pet.sy=41.3;S.pet.st=Date.now()-h*H;S.pet.ad=0;S.pet.fz=fz;go({tab:'meditate'});return S.pet.sy;};
const fed=Date.now()+6*H;
assert(sy(50,3,fed)===41.3,'<60: none');assert(sy(60,3,fed)===41.6,'60: +0.1/h');assert(sy(80,2.5,fed)===41.9,'80: +0.3/h, partial hour waits');assert(sy(95,2,fed)===42.3,'90: +0.5/h');
// offline hunger: 親密度 91 starving since the start drops to 90, 89… so the rate falls with it
assert(sy(91,3,Date.now()-3*H)===42.6&&S.pet.am===88,'rate follows 親密度 hour by hour '+S.pet.sy);
assert(sy(30,2,fed)===40.9,'<40: −0.2/h');assert(sy(10,2,fed)===40.5,'<20: −0.4/h');assert(sy(45,2,fed)===41.3,'40–60: none');
S.pet.am=10;S.pet.sy=0.3;S.pet.st=Date.now()-3*H;S.pet.fz=fed;go({tab:'meditate'});assert(S.pet.sy===0,'floor 0');
S.pet.sy=99.9;S.pet.st=Date.now()-5*H;S.pet.am=95;S.pet.fz=fed;go({tab:'meditate'});assert(S.pet.sy===100,'cap 100');
// the three bars sit under the name: 同步率, 親密度, 飽食度 in that order
{const p=els.panel.innerHTML,a=p.indexOf('>同步率<'),b=p.indexOf('>親密度<'),c=p.indexOf('>飽食度<');assert(a>0&&a<b&&b<c,'order');}
// fed to 100 → no more food until 飽食度 drops below 60
S.pet.fz=Date.now()+11.9*H;S.pet.fl=false;S.pet.fk={t:Date.now()+H,k:['food','pill','herb']};S.inv={p1:3};go({a:'feed',i:'pill'});assert(S.pet.fl&&S.inv.p1===2,'fed full');
S.pet.fz=Date.now()+8*H;go({a:'feed',i:'pill'});assert(S.inv.p1===2,'67: still full');go({tab:'meditate'});assert(els.panel.innerHTML.includes('後可再餵'),'shows when');
S.pet.fz=Date.now()+7*H;go({a:'feed',i:'pill'});assert(S.inv.p1===1&&!S.pet.fl,'below 60: eats again');
// old save (6 h scale): the time left doubles so the % stays the same
{const o=JSON.parse(JSON.stringify(S));o.pet.fz=Date.now()+3*H;delete o.pet.f12;const r=d.normalize(o);assert(Math.abs(r.pet.fz-Date.now()-6*H)<1e3&&r.pet.f12,'migrated');}
console.log('pass feed.test.js');
