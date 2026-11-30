const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S;S.ul={gather:true,home:true,craft:true,combat:true,farm:true},go=x=>clk({target:{closest:()=>({dataset:x})}});
const strong=()=>{S.realm=6;S.layer=10;S.xp.sword=1e9;S.xp.vit=1e9;S.hp=d.maxHp();S.en={j:100,q:100,s:100};};
// chance grows with kills, shown on the zone card
strong();go({tab:'combat'});assert(els.panel.innerHTML.includes('首領：狼王')&&els.panel.innerHTML.includes('出現率 0.0%'));
const R=Math.random;Math.random=()=>0.999;go({a:'fight',z:'0'});d.advance(60000);Math.random=R;
const k=S.bs[0].k;assert(k>5,'kills counted '+k);go({tab:'combat'});assert(els.panel.innerHTML.includes('出現率 '+(Math.min(25,k*0.5)).toFixed(1)+'%'));
// force a boss: roll 0 spawns it, kill it, get material + first-kill bonus, then cooldown
S.cm=null;Math.random=()=>0;const st0=S.stones;d.advance(200);
assert(S.log.some(e=>e.m.includes('首領「狼王」現身')),'spawned');
Math.random=()=>0.5;for(let t=0;t<120&&!S.bs[0].f;t++)d.advance(500);Math.random=R;
assert(S.inv.b0>=1&&S.log[0].m.includes('首次擊敗狼王'),'boss killed '+JSON.stringify(S.inv)+S.log[0].m);
assert(S.bs[0].f===1&&S.bs[0].cd>0,'cooldown set');
// no boss while resting, even with roll 0
const n0=S.log.filter(e=>e.m.includes('現身')).length;Math.random=()=>0;d.advance(5*60000);Math.random=R;
assert(S.log.filter(e=>e.m.includes('現身')).length===n0,'no boss during cooldown');
assert(S.bs[0].k===0,'no chance build-up while resting '+S.bs[0].k);
go({tab:'combat'});assert(els.panel.innerHTML.includes('休養中'));
// cooldown runs out (also when idle)
go({a:'stop'});d.advance(30*60000);assert(S.bs[0].cd===0,'cooldown over');
// 渡厄丹 recipe uses the 鬼王 material
const a=d.SK.craft.acts.find(x=>x.id===52);assert(a.out==='dj'&&a.inp.b6===1&&a.lv===90);
console.log('boss ok');
