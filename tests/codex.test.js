const assert=require('assert');
const {js,els,clk}=require('./load');
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true,codex:true};d.QI_USE.fill(0);
// fresh: nothing recorded; the page hides names
assert(d.clPct()===0);go({tab:'codex'});assert(els.panel.innerHTML.includes('？？？')&&els.panel.innerHTML.includes('完成度 0.0%'));
// gathering records the item
const R=Math.random;Math.random=()=>0.99;d.start('gather',0);d.advance(3100);Math.random=R;assert(S.cl.i.h0&&d.clN().i===1,'item seen');
// a kill records the monster kind
S.realm=1;S.xp.sword=1e5;S.hp=d.maxHp();S.qi=1e9;S.act={t:'combat',z:0,prog:0,mp:0,rp:0,heat:0};d.encounter('mob');for(let i=0;i<120&&S.cm;i++)d.advance(500);
assert(S.cl.m['0mob'],'monster seen '+JSON.stringify(S.cl.m));
go({tab:'codex'});assert(!els.panel.innerHTML.includes('野狼')&&els.panel.innerHTML.includes('收集加成'),'opens on 總覽');go({a:'sub',sk:'codex',g:'foe'});assert(els.panel.innerHTML.includes('野狼')&&!els.panel.innerHTML.includes('收集加成'));go({a:'sub',sk:'codex',g:'mat'});assert(els.panel.innerHTML.includes('靈草'));
// 0.07.81 分段鈕：寫各段收集數，道具六類加起來等於全部
{const N=Object.fromEntries([...els.panel.innerHTML.matchAll(/data-sk="codex" data-g="(\w+)"[^]*?<\/button>/g)].map(m=>[m[1],(m[0].match(/(\d+)\/(\d+)<\/span>/)||[]).slice(1).map(Number)])),n=d.clN(),t=d.clT(),K=['mat','pill','food','gear','val','etc'],sum=i=>K.reduce((a,k)=>a+N[k][i],0);
 assert.strictEqual(Object.keys(N).length,10);assert(sum(0)===n.i&&sum(1)===t.i&&N.foe[0]===n.m&&N.foe[1]===t.m&&N.pet[1]===t.p,JSON.stringify(N));}
go({a:'sub',sk:'codex',g:'sum'});
// milestones: crossing 25% through a real pickup logs it and turns the bonus on
const t=d.clT(),all=t.i+t.m+t.p,ids=Object.keys(d.ITEMS),need=Math.ceil(all*0.25);
S.cl={i:{},m:{},p:{}};ids.slice(0,need-1).forEach(k=>S.cl.i[k]=1);S.inv={};d.addItem(ids[need-1],1);
assert(d.clV('xp')===5&&d.clV('luck')===0&&S.log.some(e=>e.m.startsWith('圖鑑完成度達 25%')),'25% '+d.clPct());
const cap0=d.ringCap();
// full completion
S.cl={i:Object.fromEntries(ids.map(k=>[k,1])),m:{},p:{0:1,1:1,2:1}};d.ZONES.forEach((z,i)=>['mob','boss','rare'].forEach(e=>S.cl.m[i+e]=1));
d.S=JSON.parse(JSON.stringify(S));// entries were written directly; a new save object drops the cached completion
assert(Math.abs(d.clPct()-100)<1e-9,'100% '+d.clPct());assert(d.clV('xp')===5&&d.clV('luck')===10&&d.clV('attr')===5&&d.clV('ring')===10&&d.ringCap()===cap0+10);
// old save: what it holds counts
const o=JSON.parse(JSON.stringify(S));delete o.cl;o.inv={o3:2};o.eq={w:'w1',a:null,t:null};o.bs={2:{f:1}};o.pet={cur:1,h:null};
const n=d.normalize(o);assert(n.cl.i.o3&&n.cl.i.w1&&n.cl.m['2boss']&&n.cl.p[1],'migrate '+JSON.stringify(n.cl));
// 小階層開放（0.07.62）：照階層排、開放了才寫名字與說明、不影響完成度；UL_AT 要跟 UNLOCK 的條件對得上
let clk2;document.addEventListener=(t,f)=>{if(t==='click')clk2=f;};(0,eval)(js.replace('window.__dbg={','window.__dbg={UNLOCK,UL_AT,'));
{const d=window.__dbg,S=d.S,card=()=>els.panel.innerHTML.split('小階層開放')[1].split('大境界</span>')[0],rows=()=>card().split('class="mrow"').slice(1);
 assert.deepStrictEqual(d.UNLOCK.map(u=>u[0]).filter(k=>!d.UL_AT[k]),['fate'],'只有仙緣不看階層');
 for(const u of d.UNLOCK){const a=d.UL_AT[u[0]];if(!a)continue;[S.realm,S.layer]=a;assert(u[3](),u[0]+' 到了要開放');if(a[1]>1)S.layer--;else{S.realm--;S.layer=10;}assert(!u[3](),u[0]+' 前一層還沒開放');}
 S.realm=1;S.layer=3;S.ul={gather:true,craft:true,market:true,codex:true,combat:true};const p0=d.clPct();if(d.gate)d.gate=null;d.render();clk2({target:{closest:()=>({dataset:{tab:'codex'}})}});
 assert(card().includes('>5 / 13<'));assert.strictEqual(rows().length,13);assert(/採集<.*煉氣期三層/.test(rows()[0])&&/歷練<.*築基期三層/.test(rows()[4]));
 assert(/？？？/.test(rows()[5])&&/築基期六層/.test(rows()[5])&&!/煉體/.test(card()),'還沒開放的不寫名字');assert.strictEqual(d.clPct(),p0);
 S.realm=8;S.layer=6;S.rt.n=1;d.render();assert(/點星<.*渡劫期三層/.test(rows()[10])&&/登星<.*渡劫期六層/.test(rows()[11])&&/？？？.*渡劫期九層/.test(rows()[12]));}
console.log('codex ok');
