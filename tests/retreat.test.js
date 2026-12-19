const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true};S.realm=1;S.qi=1e15;S.xp.sword=1e9;S.bs={0:{k:0,cd:1e12},8:{k:0,cd:1e12}};
// low hp: 出戰 still goes straight to 歷練
S.hp=1;go({a:'fight',z:'0'});assert(S.act.t==='combat'&&S.act.z===0,'fights at low hp');S.hp=d.maxHp();

// normal kills are not logged
const before=S.log.length;d.advance(30e3);assert(!S.log.slice(0,5).some(e=>e.m.startsWith('擊敗野狼，靈石')),'no kill spam');
// death: 生命 1 and stop (idling in 歷練 needs pills)
S.xp.sword=1e9;S.xp.vit=0;S.realm=0;S.act={t:'combat',z:8,prog:0};S.cm=null;S.ul.combat=true;S.hp=5;d.encounter('mob');
for(let i=0;i<20&&S.act&&S.act.t==='combat';i++)d.advance(500);
assert(S.hurt===1&&S.log.some(e=>e.m.endsWith('修行新增分類：治療'))&&S.act===null&&S.hp===1&&S.en.q===1&&S.en.j===1&&S.en.s===1&&S.cond.q&&S.cond.j&&S.cond.s&&S.log.some(e=>e.m.includes('重傷撤退')),'died → 生命 氣精神 1, stopped');
// auto retreat threshold
go({tab:'combat'});go({a:'ar',v:'50'});assert(S.ar===50);
S.realm=1;S.layer=10;S.qi=1e12;S.hp=d.maxHp()*0.6;S.act={t:'combat',z:4,prog:0};S.cm=null;d.encounter('mob');
for(let i=0;i<200&&S.act&&S.act.t==='combat';i++)d.advance(500);
assert(S.act===null&&S.hp>0&&S.log.some(e=>e.m.includes('自動撤退')),'retreat at 50% stops '+S.hp+' '+JSON.stringify(S.act));
console.log('retreat ok');
// 生命 does not come back in 歷練 or other work; 修行 / idle heal; pills heal on demand
S.ar=0;S.realm=1;S.hp=10;S.act={t:'combat',z:0,prog:0,mp:0,rp:0,heat:0};S.cm=null;{const R=Math.random;Math.random=()=>0.99;d.advance(2500);Math.random=R;}
assert(S.hp===10,'no regen in combat '+S.hp);
S.act={t:'skill',sk:'gather',id:0,prog:0};S.inv={};d.advance(1000);assert(S.hp===10,'no regen gathering');
go({a:'stop'});d.advance(1000);assert(S.hp===10,'idle does not heal');go({a:'start',sk:'meditate',id:'0'});const hb=S.hp;d.advance(3000);assert(S.hp===hb+Math.max(1,Math.round(d.hpK())),'Tier 1 修行 heals Tier × (生命 now ÷ old) per completion '+(S.hp-hb));go({a:'stop'});S.hp=10;
S.hp=10;S.inv.p1=2;go({a:'info',i:'p1'});assert(els.modal.innerHTML.includes('data-a="eat"'));go({a:'eat',i:'p1'});assert(els.modal.innerHTML.includes('×1'),'dialog refreshed');assert(S.hp>10&&S.inv.p1===1,'eat '+S.hp);
console.log('heal ok');
// no auto pills: 歷練 never eats from the ring on its own
S.ar=0;S.realm=1;S.xp.vit=0;S.hp=d.maxHp()*0.4;S.inv={p1:1,p2:2};S.act={t:'combat',z:0,prog:0,mp:0,rp:0,heat:0};d.encounter('mob');S.cm.hp=1e12;S.cm.g=[-1e12,0];// only the monster strikes
{const R=Math.random;Math.random=()=>0.5;for(let i=0;i<2;i++)d.advance(500);Math.random=R;}
assert(S.inv.p1===1&&S.inv.p2===2,'no auto pill '+JSON.stringify(S.inv));
go({tab:'combat'});assert(!els.panel.innerHTML.includes('補給丹藥'));
console.log('supply ok');
// 修行・治療 shows after the first defeat
go({tab:'meditate'});assert(S.ng['meditate.治療'],'治療 dot');go({a:'sub',sk:'meditate',g:'治療'});assert(els.panel.innerHTML.includes('data-g="治療"')&&!S.ng['meditate.治療'],'治療 page, dot gone');assert(els.panel.innerHTML.includes('尚未習得任何治療之法'),'治療 empty');
console.log('heal tab ok');
