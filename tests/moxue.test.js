// 0.06.22 魔血丹 (Tier 4 pill p3, was 雪蓮丹): status 魔血 5 min a pill (上品 10, 極品 30, stacks); each 修行 completion
// has a 1% crit that makes that round's whole 靈氣 ×5 (other pill buffs and 造化's 10萬 included); none while 神識受損. Recipe and id unchanged.
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});const $=i=>document.getElementById(i);
const R=Math.random;let rnd=0.99;Math.random=()=>rnd;const {ITEMS,SK}=d;
assert(ITEMS.p3.n==='魔血丹'&&ITEMS.p3.buff==='xb'&&!ITEMS.p3.heal,'p3 is 魔血丹, no healing');
assert(!JSON.stringify(ITEMS).includes('雪蓮丹'),'雪蓮丹 is gone');
assert(ITEMS.h3.n==='雪蓮','雪蓮 herb stays');
assert(SK.craft.acts.some(a=>a.out==='p3'&&a.n==='魔血丹'),'still crafted');
// one 修行 at a realm; rnd decides the crit roll
const near=(a,b,m)=>assert(Math.abs(a-b)<=Math.max(5,b*1e-6),m+': '+a+' vs '+b);
const run=(r,hurt)=>{S.realm=r;S.qi=0;S.layer=10;S.en={j:100,q:100,s:hurt?0:100};S.cond={q:false,j:false,s:!!hurt};d.start('meditate',0);d.advance(3500);go({a:'stop'});return S.qi;};
S.yq=0;S.hq=0;S.py=0;S.ns=0;S.zh=0;S.xb=0;
rnd=0.99;const base=run(6);rnd=0;const base0=run(6);assert(base>0&&base0>0,'base 靈氣');// rnd 0 also rolls other doubles, so compare like with like
S.inv.p3=2;S.hp=d.maxHp();go({a:'eat',i:'p3'});assert(S.inv.p3===1&&S.xb>Date.now()+4.9*60000&&S.xb<Date.now()+5.1*60000,'eat at full hp: 5 min');
go({a:'eat',i:'p3'});assert(!S.inv.p3&&S.xb>Date.now()+9.9*60000,'stacks');
rnd=0.99;assert.strictEqual(run(6),base,'no crit at 0.99');
S.log=[];rnd=0;near(run(6),base0*5,'crit ×5');
assert(!JSON.stringify(S.log).includes('×5'),'crits stay out of the diary');
assert.strictEqual(run(6,1),0,'none while 神識受損');
// with 造化 and 培元: the whole round ×5
S.zh=Date.now()+60000;S.py=Date.now()+60000;S.xb=0;rnd=0;const all0=run(6);rnd=0.99;const all=run(6);S.xb=Date.now()+60000;assert.strictEqual(run(6),all,'no crit, same');rnd=0;near(run(6),all0*5,'buffs and 造化 also ×5');
assert(all-base>=100000,'造化 still adds 10萬 without crit');
S.zh=0;S.py=0;
S.xb=0;S.inv.p3q2=1;go({a:'eat',i:'p3q2'});assert(S.xb>Date.now()+29.9*60000,'極品 adds 30 min');
assert(ITEMS.p3q1.bMs===10*60000,'上品 10 min');
S.cond={q:false,j:false,s:false};rnd=0.99;
go({tab:'char'});assert($('st').innerHTML.includes('data-i="xb"')&&$('st').innerHTML.includes('魔血 '),'status tag');
go({a:'cond',i:'xb'});assert($('modal').innerHTML.includes('1% 機率爆擊')&&$('modal').innerHTML.includes('5 倍'),'help: '+$('modal').innerHTML.slice(0,300));
Math.random=R;console.log('moxue ok');
