// 0.05.94 修煉讀條每滿 10 Rank 變快，每小時所得只小幅增加
const assert=require('assert');
const {els,clk}=require('./load');
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),P=()=>els.panel.innerHTML;
const R=Math.random,xpFor=r=>{let lo=0,hi=1e9;while(lo<hi){const m=Math.floor((lo+hi)/2);S.mx.meditate={3:m};if(d.mLv('meditate',3)>=r)hi=m;else lo=m+1;}return lo;};
S.realm=3;S.layer=5;S.xp.meditate=1e6;Math.random=()=>0.999;// 不出雙倍
// 只量一輪：每 10 ms 推進，直到這一輪結算
const one=r=>{S.mx.meditate={3:xpFor(r)};S.gd={};S.qi=0;S.en.s=100;S.act={t:'skill',sk:'meditate',id:3,prog:0};const x0=S.xp.meditate;let t=0;
  while(!S.gd[3]&&t<9000){d.advance(10);t+=10;}return {t,qi:S.qi/t,xp:(S.xp.meditate-x0)/t,gd:S.gd[3]/t};};
const T0=4000*(1-0.003*(d.lv('meditate')-1)),A=one(1);assert(d.lv('meditate')>60&&Math.abs(A.t-T0)<=10,'Rank 1：4 秒再扣主技能等級的加速（0.07.69）');
for(const [r,k] of [[9,0],[10,1],[66,6],[99,9]]){const o=one(r),sp=1-0.002*(r-1);
  assert(Math.abs(o.t-T0*sp*Math.pow(0.85,k))<=10,'Rank '+r+' bar '+o.t);
  for(const f of ['qi','xp','gd'])assert(Math.abs(o[f]/A[f]/((1+k/18)/sp*(f==='xp'?(1+k/100)*(r<90?1:.1):1))-1)<0.03,'Rank '+r+' '+f+' per second ×'+o[f]/A[f]);}
// 派遣用同一套：Rank 高時次數變多，但總量同樣只多那麼多
S.pet={cur:0,h:null,fz:Date.now()+9e6,sy:100,st:Date.now(),am:75,ad:Date.now()};
const dp=r=>{S.realm=0;S.mx.meditate={0:xpFor(r)};S.mx.meditate={0:S.mx.meditate[0]};S.qi=0;S.pet.sy=100;S.pet.st=Date.now();S.pet.dp={t:Date.now()-3*3600e3,k:'med'};const x=S.xp.meditate;go({a:'dpGet'});return S.xp.meditate-x;};
const q=dp(89)/dp(1);assert(q>1.6&&q<2.1,'dispatch ×'+q);{const o=dp(99)/dp(89);assert(o>.09&&o<.13,'過 Rank 90，幫工給主技能的也只剩一成 ×'+o);}
Math.random=R;S.realm=3;S.mx.meditate={3:xpFor(66)};go({tab:'meditate'});go({a:'md',i:'3'});assert(els.panel.innerHTML.includes((T0*0.87*Math.pow(0.85,6)/1000).toFixed(1)+' 秒')&&els.panel.innerHTML.includes('Rank 70 時讀條再快 15%'),'card shows the new time');
console.log('mdspeed ok');
