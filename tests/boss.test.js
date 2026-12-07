const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S;S.ul={gather:true,home:true,craft:true,combat:true,farm:true},go=x=>clk({target:{closest:()=>({dataset:x})}});
const strong=()=>{S.realm=6;S.layer=10;S.xp.sword=1e9;S.xp.vit=1e9;S.hp=d.maxHp();S.en={j:100,q:100,s:100};S.qi=1e15;};
const R=Math.random;
// zone card names the boss and when it shows
strong();go({tab:'combat'});go({a:'md',i:'z0'});assert(els.panel.innerHTML.includes('首領：狼王')&&els.panel.innerHTML.includes('熱度 50 起出現'));
// 初級: only small monsters or nothing, never a boss, heat climbs
go({a:'fight',z:'0'});Math.random=()=>0;for(let t=0;t<40;t++)d.advance(500);Math.random=R;
assert(S.act.heat>0&&S.act.heat<50&&!S.log.some(e=>e.m.includes('現身')),'low heat '+S.act.heat);
go({tab:'combat'});assert(els.panel.innerHTML.includes('初級')&&els.panel.innerHTML.includes('熱度 '));
// 中級: roll 0 brings the boss; killing it keeps the heat
S.cm=null;S.act.heat=60;S.act.rp=2999;Math.random=()=>0;d.advance(500);Math.random=R;assert(S.cm&&S.cm.e==='boss','boss at mid '+JSON.stringify(S.cm));
for(let t=0;t<200&&S.cm;t++)d.advance(500);
assert(S.inv.b0>=1&&S.log.some(e=>e.m.includes('首次擊敗狼王'))&&S.bs[0].f===1&&S.act.heat>=60,'boss killed '+S.act.heat);
// 中級 never gives the rare boss
S.cm=null;S.act.heat=90;S.act.rp=2999;Math.random=()=>0;d.advance(500);Math.random=R;assert(S.cm.e==='boss','mid: boss not rare');S.cm=null;
// full heat: rare boss; killing it cools heat to 0
S.act.heat=100;S.act.rp=2999;Math.random=()=>0;d.advance(500);Math.random=R;assert(S.cm&&S.cm.e==='rare','rare at full');
for(let t=0;t<400&&S.cm;t++)d.advance(500);
assert(S.bs[0].rf===1&&S.act.heat<10&&S.log.some(e=>e.m.includes('熱度歸零')),'rare done '+S.act.heat);
// leaving loses the heat
S.act.heat=80;go({a:'stop'});go({a:'fight',z:'0'});assert(S.act.heat===0,'heat reset');
// old save: run fields and old cooldowns are dropped
const o=JSON.parse(JSON.stringify(S));o.bs={0:{k:40,cd:1000,f:1}};o.cm={hp:3,b:true};const n=d.normalize(o);
assert(n.bs[0].f===1&&!('k' in n.bs[0])&&n.cm===null,'migrate');
// 財物: kills give no 靈石, they drop valuables that sell for 靈石
{go({a:'stop'});S.inv={};S.stones=0;S.qi=1e9;S.hp=d.maxHp();S.act={t:'combat',z:0,prog:0,mp:0,rp:0,heat:0};d.encounter('mob');
 const R2=Math.random;Math.random=()=>0.01;for(let t=0;t<40&&S.cm;t++)d.advance(500);Math.random=R2;
 assert(S.stones===0&&S.inv.va0===1&&S.inv.vb0===1,'valuables, no stones '+S.stones+' '+JSON.stringify(S.inv));
 assert(d.ITEMS.va0.n==='狼皮'&&d.ITEMS.va0.k==='val'&&d.ITEMS.vb0.p>d.ITEMS.va0.p*5);
 d.mkCheck();S.mk.b=[];go({a:'sell',i:'vb0',n:'all'});assert(S.stones===d.ITEMS.vb0.p,'sold');
 go({a:'stop'});go({tab:'combat'});assert(els.panel.innerHTML.includes('狼皮')&&!els.panel.innerHTML.includes('靈石 3–8'));}
// 渡厄丹 recipe uses the 鬼王 material
const a=d.SK.craft.acts.find(x=>x.id===52);assert(a.out==='dj'&&a.inp.b6===1&&a.lv===90);
console.log('boss ok');
