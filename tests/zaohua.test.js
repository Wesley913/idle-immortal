// 0.06.21 造化丹 (Tier 7 pill p6, was 冥蓮丹): status 造化 5 min a pill (上品 10, 極品 30, stacks; 0.06.25, was 3/6/18); each 修行 completion
// gives a flat +10萬 靈氣 on top, the same at every realm and 神識; none while 神識受損. Recipe and id unchanged.
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});const $=i=>document.getElementById(i);
const R=Math.random;Math.random=()=>0.99;const {ITEMS,SK}=d;
assert(ITEMS.p6.n==='造化丹'&&ITEMS.p6.buff==='zh'&&!ITEMS.p6.heal,'p6 is 造化丹, no healing');
assert(!JSON.stringify(ITEMS).includes('冥蓮丹'),'冥蓮丹 is gone');
assert(SK.craft.acts.some(a=>a.out==='p6'&&a.inp.h6===2&&a.n==='造化丹'),'same recipe: 冥河蓮 ×2');
// one 修行 at a realm, 神識 s, 神識受損 flag
const run=(r,s,hurt)=>{S.realm=r;S.qi=0;S.layer=10;S.en={j:100,q:100,s};S.cond={q:false,j:false,s:!!hurt};d.start('meditate',0);d.advance(3500);go({a:'stop'});return S.qi;};
S.yq=0;S.hq=0;S.py=0;S.ns=0;S.zh=0;
const off={};for(const [r,s] of [[6,100],[8,100],[8,20]])off[r+'/'+s]=run(r,s);
S.inv.p6=2;S.hp=d.maxHp();go({a:'eat',i:'p6'});assert(S.inv.p6===1&&S.zh>Date.now()+4.9*60000&&S.zh<Date.now()+5.1*60000,'eat at full hp: 5 min');
go({a:'eat',i:'p6'});assert(!S.inv.p6&&S.zh>Date.now()+9.9*60000,'stacks');
for(const [r,s] of [[6,100],[8,100],[8,20]]){const v=run(r,s);assert.strictEqual(v-off[r+'/'+s],100000,'realm '+r+' 神識 '+s+': +10萬 flat');}
assert.strictEqual(run(8,0,1),0,'none while 神識受損');
S.inv.p6q2=1;go({a:'eat',i:'p6q2'});assert(S.zh>Date.now()+39.9*60000,'極品 adds 30 min');
S.cond={q:false,j:false,s:false};
go({tab:'char'});assert($('active').innerHTML.includes('data-i="zh"')&&$('active').innerHTML.includes('造化 '),'status tag');
go({a:'cond',i:'zh'});assert($('modal').innerHTML.includes('10萬')&&$('modal').innerHTML.includes('不隨境界變動'),'help says 10萬, fixed: '+$('modal').innerHTML.slice(0,300));
Math.random=R;console.log('zaohua ok');
