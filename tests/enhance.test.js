const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true};S.realm=3;S.layer=10;const R=Math.random;
// equip a 寒玉珠 (tier 2): base 全屬性 +10, 減免 12%
S.inv={t2:1};go({a:'equip',i:'t2'});assert(S.eq.t==='t2'&&d.tSt('ta')===16&&d.tSt('td')===13&&Math.round(d.tribRes()*100)===12);
go({tab:'bag'});assert(els.panel.innerHTML.includes('強化至 +1')&&els.panel.innerHTML.includes('成功率 100%'));
// not enough material: nothing happens
S.stones=1e9;S.qi=1e9;go({a:'enh'});assert(!S.tl.t2,'needs boss material');
// +1..+3 always succeed and cost b2, stones and 靈氣
S.inv.b2=100;const st=S.stones;go({a:'enh'});assert(S.tl.t2===1&&S.inv.b2===99&&S.stones<st&&d.tSt('ta')===18,'+1');
go({a:'enh'});go({a:'enh'});assert(S.tl.t2===3,'+3');
// +4 is 90%: a failed roll keeps the level and eats the cost
let c=d.enhCost('t2');assert(Math.abs(c.ch-0.9)<1e-9&&c.bn===2,'cost at +3 '+JSON.stringify(c));
Math.random=()=>0.95;const b0=S.inv.b2;go({a:'enh'});assert(S.tl.t2===3&&S.inv.b2===b0-2&&S.log[0].m.includes('強化失敗'),'fail');
Math.random=()=>0;for(let i=0;i<10;i++)go({a:'enh'});Math.random=R;assert(S.tl.t2===10,'max +10');
assert(d.tSt('ta')===32&&d.tSt('td')===26&&Math.round(d.tribRes()*100)===24,'×2 at +10 '+d.tSt('ta')+' '+d.tribRes());
go({tab:'bag'});assert(els.panel.innerHTML.includes('已強化到 +10'));
// level stays with the treasure across unequip / equip; cap 75%
go({a:'unequip',s:'t'});assert(d.tSt('ta')===0);go({a:'equip',i:'t2'});assert(d.tSt('ta')===32,'kept');
S.inv.t8q2=1;S.tl.t8q2=10;go({a:'equip',i:'t8q2'});assert(Math.round(d.tribRes()*100)===75,'cap '+d.tribRes());
go({tab:'char'});assert(els.panel.innerHTML.includes('+10'));
console.log('enhance ok');
