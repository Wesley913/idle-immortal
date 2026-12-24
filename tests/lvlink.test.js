// 主技能和招式互相加成（0.07.69）：主技能每級讀條 −0.3%；每招每 10 Rank 主技能經驗 +1%、最多 +100%、不加 Rank；上限 120、100 級起每級 10 倍；1～99 的表不動，舊存檔不掉級；鬥級照舊 99
const assert=require('assert');const {js,els,clk}=require('./load');const {lvXp,interval,rkX,xpN}=(()=>{const m=js.replace('window.__dbg={','window.__dbg={lvXpX:lvXp,intX:interval,rkX,xpNX:xpN,');eval(m);const x=window.__dbg;return {lvXp:x.lvXpX,interval:x.intX,rkX:x.rkX,xpN:x.xpNX,D:x};})();const D=window.__dbg,s=D.S;
// 1～99 跟以前一樣，100 起每級 10 倍
{let acc=0;for(let l=1;l<120;l++){const g=Math.floor(l+300*Math.pow(2,l/7))/4;acc+=l<99?g:g*10;assert.strictEqual(lvXp[l+1],Math.floor(acc),'Lv '+(l+1));}}
assert.strictEqual(lvXp[99],13034431);assert.strictEqual(lvXp.length,121);
const at=(k,x)=>{s.xp[k]=x;return D.lv(k);};
assert.strictEqual(at('meditate',13034431),99);assert(at('meditate',1e8)>99&&at('meditate',1e8)<110,'多練的經驗算數');assert.strictEqual(at('meditate',1e13),120);assert.strictEqual(at('sword',1e13),99,'鬥級照舊');
s.mx.gather={0:1e13};assert.strictEqual(D.mLv('gather',0),99,'Rank 照舊 99');assert.strictEqual(D.mLv('gather',1),1);
// 讀條：只看自己的主技能
const a=D.SK.gather.acts.find(x=>x.id===1);s.en={j:100,q:100,s:100};s.xp.gather=0;const t1=interval('gather',a);s.xp.gather=lvXp[99];assert(Math.abs(interval('gather',a)/t1-(1-0.003*98))<1e-9);s.xp.gather=lvXp[120];assert(Math.abs(interval('gather',a)/t1-(1-0.003*119))<1e-9);
s.xp.craft=0;const c=D.SK.craft.acts[0],c0=interval('craft',c);s.xp.gather=0;assert.strictEqual(interval('craft',c),c0,'別的技能不影響');
// 經驗：每招每 10 Rank +1%，最多 +100%；Rank 拿到的不變
s.mx.gather={0:lvXp[10],1:lvXp[29],2:lvXp[9]};assert(Math.abs(rkX('gather')-0.03)<1e-9);s.mx.gather={};D.SK.gather.acts.forEach(x=>s.mx.gather[x.id]=1e9);assert.strictEqual(rkX('gather'),1);assert.strictEqual(rkX('sword'),0);
s.realm=0;s.layer=3;s.ul.gather=true;s.cond={};s.act={t:'skill',sk:'gather',id:0,prog:0};const R=Math.random;Math.random=()=>0.999;s.qi=1e9;s.xp.gather=0;s.mx.gather[0]=lvXp[50];const m0=s.mx.gather[0];D.advance(3000);Math.random=R;
assert.strictEqual(s.mx.gather[0]-m0,xpN(8),'Rank 經驗不加成');assert.strictEqual(s.xp.gather,2*xpN(8),'主技能經驗加倍');
console.log('lvlink ok');
