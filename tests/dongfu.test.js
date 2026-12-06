const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true,market:true};
// tier 0: cap 10, build-up below 80% cannot expand
go({tab:'home'});assert(els.panel.innerHTML.includes('荒山洞府')&&els.panel.innerHTML.includes('0 / 10')&&els.panel.innerHTML.includes('建設度未達 80%'));
S.stones=1e12;S.up={qi:8,gather:8,craft:8,dojo:7};go({a:'expand'});assert(!S.dt,'31/40 < 80%');
S.up.dojo=8;const qm=d.qiMax(),st=S.stones;go({a:'expand'});
assert(S.dt===1&&S.stones===st-5000&&d.upMax()===15&&d.qiMax()>qm,'expanded');
go({tab:'home'});assert(els.panel.innerHTML.includes('青竹小築')&&els.panel.innerHTML.includes('/ 15'));
// facilities go past 10; cost keeps rising; speed never hits 0
S.inv.o1=1e3;S.inv.o2=1e3;const c10=d.upCost({k:'gather',base:120});// no building the same facility twice in a row: blocked (with a reason) until something else is built
go({a:'up',k:'gather'});const g1=S.up.gather;go({a:'up',k:'gather'});assert(S.up.gather===g1,'same twice blocked');
go({tab:'home'});assert(els.panel.innerHTML.includes('剛建設過，先建設其他設施'),'reason shown');
const cr=S.up.craft;go({a:'up',k:'craft'});go({a:'up',k:'gather'});go({a:'up',k:'craft'});go({a:'up',k:'gather'});
assert(S.up.gather===11&&S.up.craft===cr+2&&d.upCost({k:'gather',base:120})>c10,'past 10 '+S.up.gather+' '+S.lastUp);
// every other facility maxed: the last one can go on alone
{const sv=JSON.stringify(S.up);S.up={qi:99,gather:99,craft:5,dojo:99};S.lastUp='craft';go({a:'up',k:'craft'});assert(S.up.craft===6,'alone ok');S.up=JSON.parse(sv);S.lastUp=null;}
{S.up.qi=0;S.inv={o0:30};S.stones=1e9;go({a:'up',k:'qi'});assert(S.up.qi===1&&S.inv.o0===20,'ore used');S.inv={};S.lastUp=null;go({a:'up',k:'qi'});assert(S.up.qi===1,'no ore blocks');go({tab:'home'});assert(els.panel.innerHTML.includes('凡鐵礦 差 20'),'ore reason');}
S.dt=8;S.up.gather=50;const a=d.SK.gather.acts[0];S.act=null;d.start('gather',0);assert(S.act,'start');
// 修行 qi +10% per tier
S.dt=0;S.act=null;S.realm=8;S.layer=10;S.qi=0;S.up.qi=0;S.en={j:100,q:100,s:100};S.cond={q:false,j:false,s:false};S.gf={};
const R=Math.random;Math.random=()=>0.99;d.start('meditate',0);d.advance(3000);const q0=S.qi;
S.dt=5;S.qi=0;d.advance(3000);Math.random=R;assert(S.qi>=q0*1.35,'tier qi '+q0+' → '+S.qi);
// top tier cannot expand further
S.dt=8;S.up={qi:50,gather:50,craft:50,dojo:50};go({a:'expand'});assert(S.dt===8);go({tab:'home'});assert(els.panel.innerHTML.includes('已是最高一階'));
console.log('dongfu ok');
