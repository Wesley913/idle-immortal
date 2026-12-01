const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true};const R=Math.random;
// with enough 靈氣: each gather costs it and succeeds (layer 10 so qi is not spent on layers)
S.layer=10;S.qi=100;S.en={j:100,q:100,s:100};Math.random=()=>0.99;d.start('gather',0);d.advance(3100);
assert(S.qi===99&&S.inv.h0===1,'paid '+S.qi+' '+JSON.stringify(S.inv));
// short of 靈氣: roll under 70% fails — no output, half xp, warning once
S.qi=0;const x0=S.xp.gather;Math.random=()=>0.1;d.advance(3000);d.advance(3000);
assert(S.inv.h0===1&&S.xp.gather>x0&&S.log.filter(e=>e.m.startsWith('靈氣不足')).length===1,'fails');
// roll over 70% still succeeds without paying
Math.random=()=>0.99;d.advance(3000);assert(S.inv.h0===2&&S.qi===0,'lucky');
// craft without 靈氣 still eats the materials on a failure
go({a:'stop'});S.xp.craft=1e6;S.inv={h0:2};Math.random=()=>0.1;d.start('craft',0);d.advance(3100);Math.random=R;
assert(!S.inv.h0&&!S.inv.p0,'craft fail eats inputs '+JSON.stringify(S.inv));
// card shows the cost and the shortage
go({tab:'gather'});assert(els.panel.innerHTML.includes('靈氣 −1')&&els.panel.innerHTML.includes('失敗率 70%'));
// meditation is free
S.qi=0;d.start('meditate',0);d.advance(3100);assert(S.qi>0,'meditate gives');
console.log('qi use ok');
// 歷練: each swing and each blow taken costs 靈氣; without it you hit half as hard and take 1.5×
{go({a:'stop'});S.realm=1;S.layer=10;S.xp.sword=1e4;S.xp.vit=0;S.hp=d.maxHp();S.ar=0;S.pill=null;
 S.act={t:'combat',z:3,prog:0,mp:0,rp:0,heat:0};d.encounter('mob');S.cm.hp=1e9;
 S.qi=1000;Math.random=()=>0.5;d.advance(2000);const paid=1000-S.qi;
 assert(paid>=2&&paid%1===0,'combat pays '+paid);
 const swing=q=>{S.qi=q;S.cm.hp=1e9;S.act.mp=-1e9;S.act.prog=0;const a=S.cm.hp;for(let i=0;i<20;i++)d.advance(500);return a-S.cm.hp;};
 const full=swing(1e6),weak=swing(0);assert(Math.abs(weak*2-full)<=full*0.1+20,'half damage '+full+' vs '+weak);
 const blow=q=>{S.qi=q;S.hp=d.maxHp();S.act.prog=-1e9;S.act.mp=0;const a=S.hp;for(let i=0;i<8;i++)d.advance(500);return a-S.hp;};
 const b1=blow(1e6),b2=blow(0);Math.random=R;assert(b2>b1,'hurts more '+b1+' vs '+b2);
 assert(S.log.some(e=>e.m.startsWith('靈氣耗盡')));
 go({tab:'combat'});assert(els.panel.innerHTML.includes('耗靈氣'));}
console.log('combat qi ok');
// 靈氣調度: reserve is kept from auto 升層; short of qi an action goes to 修行 and comes back at the reserve
{go({a:'stop'});S.realm=0;S.layer=3;S.en={j:100,q:100,s:100};S.cond={q:false,j:false,s:false};S.inv={};S.xp.meditate=0;
 S.qr=40;const res=d.qrAmt();assert(res>0&&res<=d.qiMax()-d.layerCost(),'reserve '+res);
 S.qi=res+d.layerCost()-1;d.advance(100);assert(S.layer===3,'kept for actions');
 S.qi=res+d.layerCost()+5;d.advance(100);assert(S.layer===4&&S.qi>=res,'layer above reserve '+S.layer);
 // reserve never blocks layering forever: capped at cap minus next layer
 S.qr=60;S.layer=9;assert(d.qrAmt()<=d.qiMax()-d.layerCost(),'cap');S.layer=4;S.qr=40;
 // gathering with no qi: switch to 修行, then come back
 S.qi=0;Math.random=()=>0.99;d.start('gather',0);d.advance(3100);
 assert(S.act.sk==='meditate'&&S.qb&&S.qb.sk==='gather'&&!S.inv.h0,'went to meditate');
 go({tab:'meditate'});assert(els.panel.innerHTML.includes('回氣中')&&els.panel.innerHTML.includes('靈氣調度'));
 for(let i=0;i<400&&S.act.sk==='meditate';i++)d.advance(3000);Math.random=R;
 assert(S.act.sk==='gather'&&S.act.id===0&&!S.qb,'back to gather '+JSON.stringify(S.act));
 // manual action cancels; 不保留 keeps the old failure rule
 S.qi=0;d.advance(3100);assert(S.qb);go({a:'stop'});assert(!S.qb);
 go({a:'qr',v:'0'});S.qi=0;d.start('gather',0);Math.random=()=>0.1;d.advance(3100);Math.random=R;assert(S.act.sk==='gather','no reserve: stays and fails');}
console.log('reserve ok');
// regression: at 十層 with 神識受損 the reserve must not be 0 and the game must not bounce every step
{go({a:'stop'});S.realm=3;S.layer=10;S.qr=40;S.qi=0;S.en={j:0,q:0,s:0};S.cond={q:true,j:true,s:true};S.inv={};S.xp.gather=1e9;S.xp.meditate=1e9;
 assert(d.qrAmt()>0,'reserve at 十層 '+d.qrAmt());
 d.start('gather',3);d.advance(8000);assert(S.act.sk==='meditate'&&S.qb,'to meditate '+JSON.stringify(S.act));
 let flips=0,last=S.act.sk;for(let i=0;i<200;i++){d.advance(500);if(S.act.sk!==last){flips++;last=S.act.sk;}}
 assert(flips<=2,'no bouncing '+flips);}
console.log('reserve bounce ok');
