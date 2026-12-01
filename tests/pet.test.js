const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true,market:true,fate:true};const R=Math.random;
// before 金丹期: no egg, no pet section
S.realm=1;Math.random=()=>0;let m=d.fateEvent();Math.random=R;assert(!m.includes('靈獸蛋')&&!S.inv.eg0,'no egg before 金丹');
go({tab:'home'});assert(!els.panel.innerHTML.includes('靈寵'),'hidden');
// 金丹期: roll under 5% gives an egg of a missing kind
S.realm=2;Math.random=()=>0;m=d.fateEvent();Math.random=R;assert(m.includes('靈鼠蛋')&&S.inv.eg0===1,m);
go({tab:'home'});assert(els.panel.innerHTML.includes('開始孵化')&&els.panel.innerHTML.includes('仙緣中可能遇到靈獸蛋'));
// hatch: pour 靈氣 until 30000
const cap0=d.ringCap(),gt=d.SK.gather.acts[0];
go({a:'hatch',i:'0'});assert(S.pet.h&&S.pet.h.i===0&&!S.inv.eg0,'hatching');
S.qi=20000;go({a:'pour'});assert(S.qi===0&&S.pet.h.q===20000,'partial');
S.qi=50000;go({a:'pour'});assert(S.qi===40000&&!S.pet.h&&S.pet.own[0],'hatched');
assert(d.ringCap()===cap0+5,'ring +5');assert(S.log.some(e=>e.m.includes('尋寶靈鼠')&&e.m.includes('破殼')));
// owned kinds never drop again; effects: 靈鶴 +10% damage
Math.random=()=>0;for(let i=0;i<3;i++)d.fateEvent();Math.random=R;assert(!S.inv.eg0,'no duplicate egg');
const h0=d.maxHit();S.pet.own[2]=1;assert(Math.abs(d.maxHit()-h0*1.1)<1e-9,'crane');
go({tab:'home'});assert(els.panel.innerHTML.includes('尋寶靈鼠')&&els.panel.innerHTML.includes('採集耗時 −10%'));
console.log('pet ok');
