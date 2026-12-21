// 引氣丹 (Tier 1 pill): each 修煉 completion within 5 real minutes gives +20 靈氣; eating more stacks time
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});const $=i=>document.getElementById(i);
const R=Math.random;Math.random=()=>0.99;
const run=()=>{S.qi=0;S.layer=10;S.en={j:100,q:100,s:100};S.cond={q:false,j:false,s:false};d.start('meditate',0);d.advance(3500);go({a:'stop'});return S.qi;};
const base=run();
// 培元丹 (Tier 5 pill p4): no healing, +200 靈氣 per 修煉 for 5 min a pill (stacks; 0.06.25: 5/10/30), status tag 培元
S.yq=0;S.hq=0;S.py=0;const base2=run();
S.inv.p4=2;S.hp=d.maxHp();go({a:'eat',i:'p4'});assert(S.inv.p4===1&&S.py>Date.now()+4.9*60000&&S.py<Date.now()+5.1*60000,'eat 培元丹 at full hp');
go({a:'eat',i:'p4'});assert(!S.inv.p4&&S.py>Date.now()+9.9*60000,'stacks');
{const v=run();assert(v===base2+Math.round(200*d.shenMul()),'培元 bonus '+base2+' -> '+v);}
go({tab:'char'});assert($('active').innerHTML.includes('data-i="py"')&&$('active').innerHTML.includes('培元 '),'status tag');
S.inv.p4q2=1;go({a:'eat',i:'p4q2'});assert(S.py>Date.now()+39.9*60000,'極品 adds 30 min');
// 凝神丹 (p2): 5 min a pill (0.06.25, was 15), 歷練 explore heat +2 on top of +1
S.inv.p2=2;go({a:'eat',i:'p2'});go({a:'eat',i:'p2'});assert(!S.inv.p2&&S.ns>Date.now()+9.9*60000&&S.ns<Date.now()+10.1*60000,'凝神 stacks');
go({tab:'char'});assert($('active').innerHTML.includes('凝神 '),'凝神 tag');
{S.realm=4;S.xp.sword=1e9;S.qi=1e9;S.hp=d.maxHp();Math.random=()=>0.99;d.fight(0);d.advance(3000*5+100);assert(S.act.heat===15,'heat +3 an explore '+S.act.heat);
 go({a:'stop'});S.ns=0;d.fight(0);d.advance(3000*5+100);assert(S.act.heat===5,'heat +1 without '+S.act.heat);go({a:'stop'});}
Math.random=R;console.log('peiyuan ok');
