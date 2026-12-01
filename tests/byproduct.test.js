const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
d.QI_USE.fill(0); // 靈氣 cost is covered by qiuse.test.js
S.ul={gather:true,home:true,craft:true,combat:true,farm:true,market:true};
const R=Math.random;
// roll 0: herb gives 靈露, ore gives 靈晶 and loose stones (graded by tier)
S.en={j:100,q:100,s:100};Math.random=()=>0;d.start('gather',0);d.advance(3100);d.start('gather',0);
assert(S.inv.ld0>=1&&S.inv.h0>=1,'herb byp '+JSON.stringify(S.inv));
S.xp.gather=1e9;d.start('gather',104);d.advance(4100);d.start('gather',104);Math.random=R;
assert(S.inv.lj1>=1&&S.stones>0,'ore byp '+JSON.stringify(S.inv)+' '+S.stones);
// roll .99: nothing extra
S.inv={};S.stones=0;Math.random=()=>0.99;d.start('gather',100);d.advance(3100);d.start('gather',100);Math.random=R;
assert(!S.inv.lj0&&S.stones===0,'no byp');
go({tab:'gather'});assert(els.panel.innerHTML.includes('伴生'));
// 靈物: refine 天材地寶 from herbs + 靈露 + 靈晶
S.inv={h0:10,ld0:3,lj0:3};S.xp.craft=1e9;Math.random=()=>0.99;d.start('craft',500);d.advance(8100);Math.random=R;
assert(S.inv.c0===1&&!(S.inv.ld0>0),'tc crafted '+JSON.stringify(S.inv));
console.log('byproduct ok');
