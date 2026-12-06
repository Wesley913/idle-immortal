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
S.inv.p0=2;S.hp=d.maxHp();go({a:'eat',i:'p0'});assert(S.inv.p0===1&&S.yq>Date.now()+4.9*60000,'eat at full hp '+S.yq);
go({a:'eat',i:'p0'});assert(!S.inv.p0&&S.yq>Date.now()+9.9*60000,'stacks');
{const v=run();assert(v===base+Math.round(20*d.shenMul()),'bonus per 修煉 '+base+' -> '+v);}
go({tab:'char'});assert($('active').innerHTML.includes('data-i="y"')&&$('active').innerHTML.includes('引氣中'),'status tag');
go({a:'cond',i:'y'});assert($('modal').innerHTML.includes('剩餘')&&$('modal').innerHTML.includes('還剩')&&$('modal').innerHTML.includes('20 靈氣'),'info');
S.yq=Date.now()-1;assert(run()===base,'expired');go({tab:'char'});assert(!$('active').innerHTML.includes('引氣中'),'tag gone');
Math.random=R;console.log('yinqi ok');
