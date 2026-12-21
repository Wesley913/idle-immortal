// 0.06.23 魔氣丹 (Tier 6 pill p5, was 九轉丹): status 魔氣 5 min a pill (上品 10, 極品 30, stacks); each 修行 completion has a 5% crit
// that makes that round's whole 靈氣 ×5, same rules as 魔血. With 魔血 too the chances add (6%), still ×5, one crit a round.
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});const $=i=>document.getElementById(i);
const R=Math.random;let rnd=0.99;Math.random=()=>rnd;const {ITEMS,SK}=d;
assert(ITEMS.p5.n==='魔氣丹'&&ITEMS.p5.buff==='mq'&&!ITEMS.p5.heal,'p5 is 魔氣丹, no healing');
assert(!JSON.stringify(ITEMS).includes('九轉丹'),'九轉丹 is gone');
assert(ITEMS.h5.n==='九轉仙草','九轉仙草 herb stays');
assert(SK.craft.acts.some(a=>a.out==='p5'&&a.n==='魔氣丹'),'still crafted');
assert(SK.vit.acts[5].inp.p5===1,'煉體 still uses it');
const near=(a,b,m)=>assert(Math.abs(a-b)<=Math.max(5,b*1e-6),m+': '+a+' vs '+b);
const run=(r,hurt)=>{S.realm=r;S.qi=0;S.layer=10;S.en={j:100,q:100,s:hurt?0:100};S.cond={q:false,j:false,s:!!hurt};d.start('meditate',0);d.advance(3500);go({a:'stop'});return S.qi;};
S.yq=0;S.hq=0;S.py=0;S.ns=0;S.zh=0;S.xb=0;S.mq=0;
rnd=0.99;const base=run(6);rnd=0.005;const baseLo=run(6);assert(base>0&&baseLo>0,'base 靈氣');// rnd 0.005 also rolls other doubles, so compare like with like
S.inv.p5=2;S.hp=d.maxHp();go({a:'eat',i:'p5'});assert(S.inv.p5===1&&S.mq>Date.now()+4.9*60000&&S.mq<Date.now()+5.1*60000,'eat at full hp: 5 min');
go({a:'eat',i:'p5'});assert(!S.inv.p5&&S.mq>Date.now()+9.9*60000,'stacks');
// 魔氣 alone: 5%
rnd=0.051;assert.strictEqual(run(6),base,'no crit just above 5%');
S.log=[];rnd=0.049;near(run(6),base*5,'crit ×5 just under 5%');
assert(JSON.stringify(S.log).includes('魔氣翻湧')&&!JSON.stringify(S.log).includes('魔血沸騰'),'diary says 魔氣 crit');
assert.strictEqual(run(6,1),0,'none while 神識受損');
// both: 1% + 5% = 6%, still ×5 once
S.xb=Date.now()+60000;
rnd=0.061;assert.strictEqual(run(6),base,'no crit just above 6%');
S.log=[];rnd=0.059;near(run(6),base*5,'crit ×5 under 6% with both, not ×25');
assert(JSON.stringify(S.log).includes('魔氣翻湧'),'roll past 1% reads as 魔氣');
S.log=[];rnd=0.005;near(run(6),baseLo*5,'crit under 1% still ×5');
assert(JSON.stringify(S.log).includes('魔血沸騰')&&!JSON.stringify(S.log).includes('魔氣翻湧'),'roll under 1% reads as 魔血, one line');
S.xb=0;
// with 造化 and 培元: the whole round ×5
S.zh=Date.now()+60000;S.py=Date.now()+60000;const mq=S.mq;S.mq=0;rnd=0.04;const allLo=run(6);S.mq=mq;near(run(6),allLo*5,'buffs and 造化 also ×5');assert(allLo-baseLo>=100000,'造化 still adds 10萬');
S.zh=0;S.py=0;
S.mq=0;S.inv.p5q2=1;go({a:'eat',i:'p5q2'});assert(S.mq>Date.now()+29.9*60000,'極品 adds 30 min');
assert(ITEMS.p5q1.bMs===10*60000,'上品 10 min');
S.cond={q:false,j:false,s:false};rnd=0.99;
go({tab:'char'});assert($('active').innerHTML.includes('data-i="mq"')&&$('active').innerHTML.includes('魔氣 '),'status tag');
go({a:'cond',i:'mq'});assert($('modal').innerHTML.includes('5% 機率爆擊')&&$('modal').innerHTML.includes('相加'),'help: '+$('modal').innerHTML.slice(0,300));
go({a:'cond',i:'xb'});assert($('modal').innerHTML.includes('1% 機率爆擊'),'魔血 help unchanged');
Math.random=R;console.log('moqi ok');
