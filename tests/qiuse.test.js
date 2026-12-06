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
go({tab:'gather'});assert(els.panel.innerHTML.includes('靈氣 −5')&&els.panel.innerHTML.includes('不足，無法進行'));
// meditation is free
S.qi=0;d.start('meditate',0);d.advance(3100);assert(S.qi>0,'meditate gives');
console.log('qi use ok');
// 歷練: each swing and each blow taken costs 靈氣; without it you hit half as hard and take 1.5×
{go({a:'stop'});S.realm=1;S.layer=10;S.xp.sword=1e4;S.xp.vit=0;S.hp=d.maxHp();S.ar=0;S.pill=null;
 S.act={t:'combat',z:3,prog:0,mp:0,rp:0,heat:0};d.encounter('mob');S.cm.hp=1e9;
 S.qi=1000;Math.random=()=>0.5;d.advance(2000);const paid=1000-S.qi;
 assert(paid>=2&&paid%1===0,'combat pays '+paid);
 const swing=q=>{S.qi=q;S.cm.hp=1e9;S.cm.g=[0,-1e12];S.act.prog=0;const a=S.cm.hp;for(let i=0;i<20;i++)d.advance(500);return a-S.cm.hp;};
 const full=swing(1e6),weak=swing(0);assert(Math.abs(weak*2-full)<=full*0.1+20,'half damage '+full+' vs '+weak);
 const blow=q=>{S.qi=q;S.hp=d.maxHp();S.cm.g=[-1e12,0];S.act.prog=0;const a=S.hp;for(let i=0;i<8;i++)d.advance(500);return a-S.hp;};
 const b1=blow(1e6),b2=blow(0);Math.random=R;assert(b2>b1,'hurts more '+b1+' vs '+b2);
 assert(S.log.some(e=>e.m.startsWith('靈氣耗盡')));
 go({tab:'combat'});assert(els.panel.innerHTML.includes('耗靈氣'));}
console.log('combat qi ok');
// 靈氣調度 removed: short of qi an action is refused (never switched to 修行); qi alone never raises a layer
{go({a:'stop'});S.realm=0;S.layer=3;S.en={j:100,q:100,s:100};S.cond={q:false,j:false,s:false};S.inv={};S.xp.meditate=0;
 S.qi=1e9;d.advance(100);assert(S.layer===3,'no auto layer');
 S.qi=0;d.start('gather',0);d.advance(3100);assert(S.act===null,'refused, not switched to 修行');}
console.log('no reserve ok');
