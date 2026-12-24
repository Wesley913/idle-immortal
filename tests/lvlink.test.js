// 主技能和招式互相加成（0.07.69）：主技能每級讀條 −0.3%；每招每 10 Rank 主技能經驗 +1%、最多 +100%、不加 Rank；上限 120，30／60／90／120 四段，全部招式到 Rank 90 剛好 120；過 Rank 90 給主技能的只剩一成（0.07.70）；舊存檔不掉級；鬥級照舊 99
const assert=require('assert');const {js,els,clk}=require('./load');const {lvXp,LVX,interval,rkX,xpN}=(()=>{const m=js.replace('window.__dbg={','window.__dbg={lvXpX:lvXp,LVX,intX:interval,rkX,xpNX:xpN,');eval(m);const x=window.__dbg;return {lvXp:x.lvXpX,LVX:x.LVX,interval:x.intX,rkX:x.rkX,xpN:x.xpNX,D:x};})();const D=window.__dbg,s=D.S;
// Rank 的表跟以前一樣到 99；主技能四段，每段再乘一次
const G=l=>Math.floor(l+300*Math.pow(2,l/7))/4;{let acc=0;for(let l=1;l<99;l++){acc+=G(l);assert.strictEqual(lvXp[l+1],Math.floor(acc),'Rank '+(l+1));}}assert.strictEqual(lvXp.length,100);
const N={meditate:9,gather:36,craft:57,vit:9,heal:2,wander:2};
for(const k in N){const t=LVX[k],n=N[k];assert.strictEqual(t.length,121);assert(D.SK[k].acts.length>=n,k);for(let l=1;l<120;l++)assert(t[l+1]>t[l]);
  const seg=[30,60,90,120].map((l,i)=>t[l]-(i?t[l-30]:0));for(let i=1;i<4;i++)assert(seg[i]>seg[i-1]*8,k+' 第 '+(i+1)+' 段更難');
  // 一招一招練到 90（Rank 加成最少的順序），剛好 120：多不超過 0.2%
  let T=0;for(let m=0;m<n;m++)for(let q=1;q<90;q++)T+=G(q)*(1+Math.min(1,(9*m+Math.floor(q/10))/100));assert(T>=t[120]&&T<t[120]*1.002,k+' '+T/t[120]);}
const at=(k,x)=>{s.xp[k]=x;return D.lv(k);};
for(const k in N){assert.strictEqual(at(k,LVX[k][60]),60);assert.strictEqual(at(k,LVX[k][60]-1),59);assert.strictEqual(at(k,1e13),120);}assert.strictEqual(at('sword',1e13),99,'鬥級照舊');
s.mx.gather={0:1e13};assert.strictEqual(D.mLv('gather',0),99,'Rank 照舊 99');assert.strictEqual(D.mLv('gather',1),1);
// 讀條：只看自己的主技能
const a=D.SK.gather.acts.find(x=>x.id===1);s.en={j:100,q:100,s:100};s.xp.gather=0;const t1=interval('gather',a);s.xp.gather=LVX.gather[99];assert(Math.abs(interval('gather',a)/t1-(1-0.003*98))<1e-9);s.xp.gather=LVX.gather[120];assert(Math.abs(interval('gather',a)/t1-(1-0.003*119))<1e-9);
s.xp.craft=0;const c=D.SK.craft.acts[0],c0=interval('craft',c);s.xp.gather=0;assert.strictEqual(interval('craft',c),c0,'別的技能不影響');
// 經驗：每招每 10 Rank +1%，最多 +100%；Rank 拿到的不變
s.mx.gather={0:lvXp[10],1:lvXp[29],2:lvXp[9]};assert(Math.abs(rkX('gather')-0.03)<1e-9);s.mx.gather={};D.SK.gather.acts.forEach(x=>s.mx.gather[x.id]=1e9);assert.strictEqual(rkX('gather'),1);assert.strictEqual(rkX('sword'),0);
s.realm=0;s.layer=3;s.ul.gather=true;s.cond={};s.act={t:'skill',sk:'gather',id:0,prog:0};const R=Math.random;Math.random=()=>0.999;s.qi=1e9;s.xp.gather=0;s.mx.gather[0]=lvXp[50];const m0=s.mx.gather[0];D.advance(3000);Math.random=R;
assert.strictEqual(s.mx.gather[0]-m0,xpN(8),'Rank 經驗不加成');assert.strictEqual(s.xp.gather,2*xpN(8),'主技能經驗加倍');
// 過 Rank 90：主技能只剩一成，Rank 照常
s.act={t:'skill',sk:'gather',id:0,prog:0};Math.random=()=>0.999;s.xp.gather=0;s.mx.gather[0]=lvXp[90];const m9=s.mx.gather[0];D.advance(3000);Math.random=R;assert.strictEqual(s.mx.gather[0]-m9,xpN(8));assert.strictEqual(s.xp.gather,2*xpN(0.8),'一成');
// 舊存檔（0.07.69 以前沒有 lvv）：等級不變或更高，進度大致照舊；換算只做一次；新存檔不動
const O=[0,0];{let acc=0;for(let l=1;l<120;l++){acc+=G(l)*(l<99?1:10);O[l+1]=Math.floor(acc);}}const old=x=>{let l=120;while(l>1&&x<O[l])l--;return l;},lvN=(k,x)=>{let l=120;while(l>1&&x<LVX[k][l])l--;return l;};
for(const x of [0,5,83,1e3,13362,13363,2.7e5,2e6,5346332,1.3e7,13034431,5e7,2e8,9e8,1e12]){const o=D.normalize({ul:{},xp:{meditate:x,gather:x,craft:x,sword:x,vit:x,heal:x,wander:x}});for(const k in N){assert(lvN(k,o.xp[k])>=old(x),k+' '+x+' 掉級');assert(o.xp[k]>=x);}assert.strictEqual(o.xp.sword,x);assert.strictEqual(o.lvv,1);const o2=D.normalize(JSON.parse(JSON.stringify(o)));assert.deepStrictEqual(o2.xp,o.xp,'只換一次');}
console.log('lvlink ok');
