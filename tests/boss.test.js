const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S;S.ul={gather:true,home:true,craft:true,combat:true,farm:true},go=x=>clk({target:{closest:()=>({dataset:x})}});
const strong=()=>{S.realm=6;S.layer=10;S.xp.sword=1e9;S.xp.vit=1e9;S.hp=d.maxHp();S.en={j:100,q:100,s:100};};
const R=Math.random;
// zone card: run length, final boss, rare chance
strong();go({tab:'combat'});assert(els.panel.innerHTML.includes('一趟 5 分鐘')&&els.panel.innerHTML.includes('終點首領：狼王')&&els.panel.innerHTML.includes('稀有首領出現率 2%'));
// a run: events at 20/40/60/80%, boss at 100%; roll .5 = chest (no fight) and no rare boss
go({a:'fight',z:'0'});Math.random=()=>0.5;d.advance(60000+500);
assert(S.act.ev===1&&!S.cm&&S.log.some(e=>e.m.startsWith('寶箱')),'event 1 '+S.log[0].m);
d.advance(4*60000);assert(S.act.ev===5&&S.cm&&S.cm.e==='boss','boss at the end '+JSON.stringify(S.cm));
for(let t=0;t<200&&S.act.ev;t++)d.advance(500);Math.random=R;
assert(S.inv.b0>=1&&S.log.some(e=>e.m.includes('首次擊敗狼王'))&&S.bs[0].k===1&&S.bs[0].f===1,'boss killed '+JSON.stringify(S.bs[0]));
assert(S.act.t==='combat'&&S.act.rp<5000&&S.act.ev===0,'next run starts');
assert(Math.abs(d.rareChance(0)-0.03)<1e-9,'streak +1%');
// a fight event pauses progress until won
S.act.rp=0;S.act.ev=0;Math.random=()=>0.01;d.advance(60000+500);Math.random=R;assert(S.cm&&S.cm.e==='elite','elite');
const rp=S.act.rp;S.cm.hp=1e12;d.advance(5000);assert(S.act.rp===rp,'paused');S.cm.hp=1;d.advance(3000);assert(!S.cm,'won');
// leaving mid-run: progress gone, streak kept
go({a:'stop'});go({a:'fight',z:'0'});assert(S.act.rp===0&&S.bs[0].k===1,'reset run only');
// rare boss: roll 0 at the end; meeting it resets the streak
S.act.rp=5*60000-100;S.act.ev=4;Math.random=()=>0;d.advance(500);Math.random=R;assert(S.cm&&S.cm.e==='rare','rare');
for(let t=0;t<400&&S.cm;t++)d.advance(500);Math.random=R;
assert(S.bs[0].k===0&&S.bs[0].rf===1&&S.log.some(e=>e.m.includes('稀有首領')),'rare done '+JSON.stringify(S.bs[0]));
// trap can hurt; 寶箱 gives stones
S.act.rp=0;S.act.ev=0;S.cm=null;const h0=S.hp;Math.random=()=>0.9;d.runEvent(1);Math.random=R;assert(S.hp<h0||S.log[0].m.includes('避過'),'trap');
// old save: kill counts and cooldowns do not carry over as streaks
const o=JSON.parse(JSON.stringify(S));o.bs={0:{k:40,cd:1000,f:1}};o.cm={hp:3,b:true};const n=d.normalize?d.normalize(o):null;
if(n)assert(n.bs[0].k===0&&n.bs[0].f===1&&n.cm===null,'migrate');
// 渡厄丹 recipe uses the 鬼王 material
const a=d.SK.craft.acts.find(x=>x.id===52);assert(a.out==='dj'&&a.inp.b6===1&&a.lv===90);
console.log('boss ok');
