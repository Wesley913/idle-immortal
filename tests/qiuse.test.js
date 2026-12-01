const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true};const R=Math.random;
// with enough 靈氣: each gather costs it and succeeds (layer 10 so qi is not spent on layers)
S.layer=10;S.qi=100;S.en={j:100,q:100,s:100};Math.random=()=>0.99;d.start('gather',0);d.advance(3100);
assert(S.qi===98&&S.inv.h0===1,'paid '+S.qi+' '+JSON.stringify(S.inv));
// short of 靈氣: roll under 70% fails — no output, half xp, warning once
S.qi=0;const x0=S.xp.gather;Math.random=()=>0.1;d.advance(3000);d.advance(3000);
assert(S.inv.h0===1&&S.xp.gather>x0&&S.log.filter(e=>e.m.startsWith('靈氣不足')).length===1,'fails');
// roll over 70% still succeeds without paying
Math.random=()=>0.99;d.advance(3000);assert(S.inv.h0===2&&S.qi===0,'lucky');
// craft without 靈氣 still eats the materials on a failure
go({a:'stop'});S.xp.craft=1e6;S.inv={h0:2};Math.random=()=>0.1;d.start('craft',0);d.advance(3100);Math.random=R;
assert(!S.inv.h0&&!S.inv.p0,'craft fail eats inputs '+JSON.stringify(S.inv));
// card shows the cost and the shortage
go({tab:'gather'});assert(els.panel.innerHTML.includes('靈氣 −2')&&els.panel.innerHTML.includes('失敗率 70%'));
// meditation is free
S.qi=0;d.start('meditate',0);d.advance(3100);assert(S.qi>0,'meditate gives');
console.log('qi use ok');
