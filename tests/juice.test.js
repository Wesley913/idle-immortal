const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true};
// skill level-ups toast; the same skill's toast is replaced, not stacked
d.start('meditate',0);d.advance(30000);
const t1=d.toasts;assert(t1.length>=1&&t1.filter(x=>x.m.startsWith('修行 升至')).length===1,'one 修行 toast '+JSON.stringify(t1));
assert(els.toasts.innerHTML.includes('class="toast"'),'drawn');
// at most 3, oldest dropped
['a','b','c','d'].forEach(m=>d.toast('事件'+m));assert(d.toasts.length===3&&d.toasts[0].m==='事件b','max 3');
// 'good' lines do not toast, 'up' lines do
const n=d.toasts.map(x=>x.n).join();S.stones=1e6;go({a:'ring'});assert(d.toasts.some(x=>x.m.includes('儲物戒擴充')),'up toasts');
// combat: each swing records the damage, crits flagged
S.realm=1;S.xp.sword=1e4;S.hp=d.maxHp();S.qi=1e9;S.act={t:'combat',z:0,prog:0,mp:0,rp:0,heat:0};d.encounter('mob');S.cm.hp=1e9;
const R=Math.random;Math.random=()=>0;d.advance(3000);Math.random=R;assert(d.lastHit&&d.lastHit.c&&d.lastHit.v>0,'crit hit '+JSON.stringify(d.lastHit));
go({tab:'combat'});assert(els.panel.innerHTML.includes('id="dmg"')&&els.panel.innerHTML.includes('id="pdmg"'),'both sides show damage');
// 境界壓制: only 大境界 count; 玄冰淵 foes are 金丹
{const r0=S.realm;S.realm=2;assert(d.rgHit(4)===1&&d.rgTake(4)===1,'same realm');S.realm=3;const cl=(a,b)=>Math.abs(a-b)<1e-9;assert(cl(d.rgHit(4)*d.rMul(1),2.4)&&cl(d.rgTake(4),0.6*Math.pow(4/1.6,2)),'one up: with the ×4 realm step, net ×2.4 dealt as before');S.realm=1;assert(cl(d.rgHit(4)/d.rMul(1),1/2.4),'one down');S.realm=r0;}
// 玄冰淵 tweak (ZADJ) lands after FOE: its 小怪 hits harder relative to its 首領 than in other zones
{const Z=d.ZONES,q=i=>Z[i].enc.mob.atk/Z[i].boss.atk;assert(q(4)>q(5)*1.3&&Z[4].atk===Z[4].enc.mob.atk,'玄冰淵 mob atk '+q(4)+' vs '+q(5));}
// end-game text no longer promises 飛升
S.realm=8;S.layer=10;go({tab:'meditate'});assert(!els.panel.innerHTML.includes('飛升'));
console.log('juice ok');
