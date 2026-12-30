const assert=require('assert');
require('./load');
const d=window.__dbg,S=d.S;
S.ul={gather:true,combat:true};S.realm=1;S.qi=1e9;S.en={q:100,j:100,s:100};S.inv={p0:99,bg0:99};
// 鐵布衫: start pays one 藥浴 (30 min); while it lasts each 4 s use pays no materials and costs 6%/h of max 生命
const mh=d.maxHp(),g0=d.attr('gen');S.hp=mh;d.start('vit',0);
assert(S.inv.p0===98&&S.inv.bg0===97&&S.tbb[0]===1800e3,'start pays a bath '+JSON.stringify([S.inv,S.tbb]));
d.advance(60e3);assert(S.inv.p0===98&&S.tbb[0]===1740e3,'no materials while bathing, clock runs');
assert(Math.abs((mh-S.hp)-mh*0.06/60)<mh*0.0002,'6%/h '+(mh-S.hp)/mh);
// another bath stacks; the clock stops when not training
d.bath(0);assert(S.tbb[0]===3540e3&&S.inv.p0===97,'stacks');d.stop();d.advance(60e3);assert(S.tbb[0]===3480e3,'real time: runs when idle too');
S.mx.vit={0:1e9};assert(d.attr('gen')-g0>=90,'+gen per Rank '+(d.attr('gen')-g0));
// bath runs out: stops
S.mx.vit={0:0};S.hp=1e12;S.tbb[0]=8000;d.start('vit',0);d.advance(20e3);assert(S.act===null&&S.log.slice(0,3).some(e=>e.m.startsWith('藥浴已結束')),'stops when the bath ends');
// not enough 生命: stops
S.hp=0.0001;S.tbb[0]=60e3;d.start('vit',0);d.advance(5000);assert(S.act===null,'stops when 生命 is short');
console.log('ironshirt ok');
// 銅筋鐵骨: same rules, pays 10 青銅礦 instead of a pill and brood goods
{S.mx.vit={0:0,1:0};S.hp=d.maxHp();S.inv={o1:25,p1:5,bg1:5};S.act=null;d.start('vit',1);d.advance(60e3);
 assert(S.inv.o1===15&&S.inv.p1===5&&S.inv.bg1===5,'pays ore only '+JSON.stringify(S.inv));
 S.inv={};S.tbb[1]=0;S.act=null;d.start('vit',1);assert(!S.act,'no ore, no run');
 S.mx.vit={0:0,1:1e9};assert(d.attr('gen')>0);console.log('ironshirt2 ok');}
// 銅筋鐵骨 gives +1.2 根骨 per Rank, kept as a fraction until the final attr() rounding
{S.mx.vit={0:0,1:0};const g=d.attr('gen');S.mx.vit={0:0,1:1e9};assert(d.attr('gen')-g===Math.round(117.6)||d.attr('gen')-g===118,'+1.2/Rank '+(d.attr('gen')-g));console.log('ironshirt3 ok');}
// 0.08.65：後七招每 Rank 根骨 +0.3；卡片寫出每招的根骨，煉體沒有產物，不寫雙倍
{const mx=S.mx.vit;S.mx.vit={};const g=d.attr('gen');S.mx.vit={2:1e12};assert(Math.abs(d.attr('gen')-g-29.4)<=1,'+0.3/Rank '+(d.attr('gen')-g));
 for(let i=2;i<9;i++)S.mx.vit[i]=1e12;assert(Math.abs(d.attr('gen')-g-205.8)<=1,'seven acts '+(d.attr('gen')-g));const g1=d.attr('gen'),h1=d.maxHit(),f1=d.defense();S.mx.vit={};assert(Math.abs((h1-d.maxHit())/((g1-g)*0.1*d.realmM()*(1+0.05*S.up.dojo))-1)<0.35&&f1>d.defense(),'根骨 adds 攻擊 and 防禦');S.mx.vit=mx;console.log('vit gen ok');}
// 煉體 pays 靈氣, more at higher Rank
{S.mx.vit={0:0};const a=d.SK.vit.acts[0],q1=d.qiUse('vit',a);S.mx.vit={0:1e12};const q99=d.qiUse('vit',a);
 assert(q1>0&&q99>q1*2.7,'qi grows with Rank '+q1+' → '+q99);console.log('vit qi ok');}
// short of 靈氣: cannot start, and stops when it runs out
{S.mx.vit={0:0};S.hp=1e12;S.tbb={0:600e3};S.act=null;S.qi=0;d.start('vit',0);assert(!S.act,'no 靈氣, no start');
 S.qi=1;d.start('vit',0);d.advance(9000);assert(S.act===null&&S.log.slice(0,3).some(e=>e.m.startsWith('靈氣不足')),'stops when 靈氣 runs out');console.log('vit qi stop ok');}
