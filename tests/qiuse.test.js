const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true};const R=Math.random;
// with enough 靈氣: each gather costs it and succeeds (layer 10 so qi is not spent on layers)
S.layer=10;S.qi=100;S.en={j:100,q:100,s:100};Math.random=()=>0.99;d.start('gather',0);d.advance(3100);
assert(S.qi===95&&S.inv.h0===1,'paid '+S.qi+' '+JSON.stringify(S.inv));
// short of 靈氣: stops (no output, nothing paid) and cannot start; crafting keeps its materials
S.qi=4;d.advance(3000);assert(S.act===null&&S.inv.h0===1&&S.qi===4&&S.log.slice(0,3).some(e=>e.m.startsWith('靈氣不足')),'stops '+JSON.stringify(S.act));
d.start('gather',0);assert(S.act===null&&S.log[0].m==='靈氣不足，無法採集','cannot start '+S.log[0].m);
S.xp.craft=1e6;S.inv={h0:2};S.qi=0;d.start('craft',0);assert(S.act===null&&S.inv.h0===2,'craft refused, inputs kept');
S.qi=4;S.act={t:'skill',sk:'craft',id:0,prog:0};d.advance(3100);assert(S.act===null&&S.inv.h0===2&&!S.inv.p0,'craft stops, inputs kept '+JSON.stringify(S.inv));
// card shows the cost and the shortage
go({tab:'gather'});assert(els.panel.innerHTML.includes('靈氣 −5')&&els.panel.innerHTML.includes('靈氣 −5 不足'),'compact card flags missing qi');
// meditation is free
S.qi=0;d.start('meditate',0);d.advance(3100);assert(S.qi>0,'meditate gives');
console.log('qi use ok');
// 歷練: each swing and each blow taken costs 靈氣; without it you hit half as hard and take 1.5×
{go({a:'stop'});S.realm=1;S.layer=10;S.xp.sword=1e4;S.xp.vit=0;S.hp=d.maxHp();S.ar=0;S.pill=null;
 S.act={t:'combat',z:3,prog:0,mp:0,rp:0,heat:0};d.encounter('mob');S.cm.hp=1e9;
 S.qi=1000;Math.random=()=>0.5;d.advance(2000);const paid=1000-S.qi;
 assert(paid>=2&&paid%1===0,'combat pays '+paid);
 // short of 靈氣 for the next strike: pull out of 歷練 at once; cannot set out either
 S.qi=1;S.act.prog=0;d.advance(1000);Math.random=R;assert(S.act===null&&S.log[0].m==='靈氣不足，撤出歷練'&&S.qi===1,'retreat '+JSON.stringify(S.act));
 S.qi=0;d.fight(0);assert(S.act===null&&S.log[0].m==='靈氣不足，無法歷練','cannot set out');
 go({tab:'combat'});assert(els.panel.innerHTML.includes('耗靈氣'));}
// 探索 with no monster also costs 靈氣; short of it, pull out
{S.hp=d.maxHp();S.act={t:'combat',z:0,prog:0,mp:0,rp:0,heat:0};S.cm=null;S.qi=1000;Math.random=()=>0.99;d.advance(3000);
 assert(S.qi<1000,'explore pays '+S.qi);S.cm=null;S.act.rp=0;S.qi=0;d.advance(3000);Math.random=R;
 assert(S.act===null&&S.log[0].m==='靈氣不足，撤出歷練','explore retreat '+JSON.stringify(S.act));}
console.log('combat qi ok');
// 靈氣調度 removed: short of qi an action is refused (never switched to 修行); qi alone never raises a layer
{go({a:'stop'});S.realm=0;S.layer=3;S.en={j:100,q:100,s:100};S.cond={q:false,j:false,s:false};S.inv={};S.xp.meditate=0;
 S.qi=1e9;d.advance(100);assert(S.layer===3,'no auto layer');
 S.qi=0;d.start('gather',0);d.advance(3100);assert(S.act===null,'refused, not switched to 修行');}
// 釣魚 is special: no 靈氣, so it starts and keeps going at 0
{const a=d.SK.gather.acts.find(x=>x.id===200);assert(d.qiUse('gather',a)===0,'fishing free');
 go({a:'stop'});S.qi=0;S.en={j:100,q:100,s:100};d.start('gather',200);d.advance(9000);assert(S.act&&S.act.id===200&&S.qi>=0,'fishing at 0 qi');go({a:'stop'});}
// a cast with no bite still trains mastery (Rank) and gives exactly 1 採集 xp
{go({a:'stop'});S.en={j:100,q:100,s:100};S.mx.gather={};const x0=S.xp.gather;Math.random=()=>0.99;
 d.start('gather',200);d.advance(4000);Math.random=R;go({a:'stop'});
 assert(S.mx.gather[200]>0&&S.xp.gather===x0+1,'miss mastery '+JSON.stringify(S.mx.gather)+' xp '+S.xp.gather+'/'+x0);}
console.log('no reserve ok');
