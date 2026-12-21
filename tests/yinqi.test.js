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
go({tab:'char'});assert($('active').innerHTML.includes('data-i="yq"')&&$('active').innerHTML.includes('引氣 '),'status tag');
go({a:'cond',i:'yq'});assert($('modal').innerHTML.includes('剩餘')&&$('modal').innerHTML.includes('還剩')&&$('modal').innerHTML.includes('20 靈氣'),'info');
S.yq=Date.now()-1;assert(run()===base,'expired');go({tab:'char'});assert(!$('active').innerHTML.includes('引氣 '),'tag gone');
// quality adds more time: 上品 10 min, 極品 30 min
S.yq=0;S.inv.p0q1=1;S.inv.p0q2=1;go({a:'eat',i:'p0q1'});const t1=S.yq-Date.now();go({a:'eat',i:'p0q2'});const t2=S.yq-Date.now();
assert(t1>9.9*60000&&t1<=10*60000&&t2>39.9*60000&&t2<=40*60000,'quality time '+t1+' '+t2);
// 築基丹 (Tier 2): +60 生命 and +60 靈氣 at once, even at full 生命
S.inv.p1=1;S.hp=d.maxHp();S.qi=0;S.realm=8;go({a:'eat',i:'p1'});assert(!S.inv.p1&&S.qi===Math.round(60*d.QK[8]*d.shenMul()),'zj qi '+S.qi);S.realm=0;
// 還靈丹: its own 5 min timer, +90 per 修煉 (0.06.46, was 40), works together with 引氣
S.yq=0;S.hq=0;S.inv.zj=1;go({a:'eat',i:'zj'});assert(S.hq>Date.now()+4.9*60000&&S.hq<Date.now()+5.1*60000,'hq time (0.06.25: 5 min)');
{const v=run();assert(v===base+Math.round(90*d.shenMul()),'hq bonus '+v);}
S.inv.p0=1;go({a:'eat',i:'p0'});{const v=run();assert(v===base+Math.round(90*d.shenMul())+Math.round(20*d.shenMul()),'both '+v);}
go({tab:'char'});assert($('active').innerHTML.includes('還靈 ')&&$('active').innerHTML.includes('引氣 '),'both tags');
S.yq=0;S.hq=0;
Math.random=R;console.log('yinqi ok');
// offline: 引氣 left when you leave keeps working for 修煉 replayed while away, and runs out on time
{const away=(yqMin)=>{const s=JSON.parse(JSON.stringify(d.S)),now=Date.now();
   Object.assign(s,{t:now-20*60000,qi:0,realm:8,layer:10,yq:now-20*60000+yqMin*60000,en:{j:100,q:100,s:100},cond:{q:false,j:false,s:false},act:{t:'skill',sk:'meditate',id:0,prog:0}});
   Math.random=()=>0.99;d.boot(s);Math.random=R;return d.S.qi;};
 const none=away(0),five=away(5);
 assert(five>none,'offline bonus '+none+' -> '+five);
 const yqEnd=d.S.yq,full=away(20);assert(five-none<(full-none)/3,'only the first 5 of 20 min '+(five-none)+' / '+(full-none));d.S.yq=yqEnd;
 assert(d.S.yq<Date.now(),'ran out while away');}
console.log('yinqi offline ok');
