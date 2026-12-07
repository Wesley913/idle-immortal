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
// 金丹三層: still closed; 六層 opens 靈寵
S.realm=2;S.layer=3;d.advance(500);assert(!S.ul.pet,'closed at 金丹三層');Math.random=()=>0;m=d.fateEvent();Math.random=R;assert(!S.inv.eg0,'no egg at 金丹三層');
S.layer=6;d.advance(500);assert(S.ul.pet,'pet at 金丹六層');go({a:'closeModal'});
// 金丹六層: roll under 5% gives an egg; the shell, not the pet, is named
S.realm=2;{const q=[0,0];Math.random=()=>q.length?q.shift():0.5;m=d.fateEvent();}Math.random=R;assert(m.includes('赭殼靈蛋')&&S.inv.eg0===1&&!m.includes('靈鼠'),m);
go({tab:'home'});assert(els.panel.innerHTML.includes('開始孵化')&&els.panel.innerHTML.includes('看蛋殼'));
// hatch: the sign hints at the pet; pour 靈氣 until 30000
const cap0=d.ringCap();
go({a:'hatch',i:'0'});assert(S.pet.h&&S.pet.h.i===0&&!S.inv.eg0&&S.log[0].m.includes('扒土'),'hatching');
S.qi=20000;go({a:'pour'});assert(S.qi===0&&S.pet.h.q===20000,'partial');
S.qi=50000;go({a:'pour'});assert(S.qi===40000&&!S.pet.h&&S.pet.cur===0,'hatched');
assert(d.ringCap()===cap0+5,'ring +5');assert(S.log.some(e=>e.m.includes('尋寶靈鼠')&&e.m.includes('破殼')));
// one pet at a time: a second egg cannot hatch until the pet is sold
S.inv.eg2=1;go({a:'hatch',i:'2'});assert(!S.pet.h,'one pet');
go({tab:'home'});assert(els.panel.innerHTML.includes('先到坊市賣掉'));
go({tab:'market'});assert(els.panel.innerHTML.includes('出售靈寵：尋寶靈鼠')&&!els.panel.innerHTML.includes('data-a="buyegg"'),'no eggs on sale with a pet');
S.stones=1e6;go({a:'buyegg',i:'1'});assert(!S.inv.eg1,'cannot buy with a pet');
const st=S.stones;go({a:'sellpet'});assert(S.pet.cur===null&&S.stones===st+15000&&d.ringCap()===cap0,'sold');
go({a:'hatch',i:'2'});S.qi=1e5;go({a:'pour'});assert(S.pet.cur===2,'crane');
const h0=(S.pet.cur=null,d.maxHit());S.pet.cur=2;assert(Math.abs(d.maxHit()-h0*1.1)<1e-9,'crane +10%');
// buy an egg in the market: only with no pet
S.pet.cur=null;go({tab:'market'});assert(els.panel.innerHTML.includes('data-a="buyegg"'));S.stones=6e4;go({a:'buyegg',i:'1'});S.pet.cur=2;assert(S.inv.eg1===1&&S.stones===0,'bought');
// can't sell the pet if the ring would overflow
S.realm=1;go({tab:'market'});assert(els.panel.innerHTML.includes('出售靈寵'),'sell shows below 金丹 too');S.realm=2;
S.ring=0;S.inv={};['h','o','l'].forEach(k=>{for(let i=0;i<6;i++)S.inv[k+i]=1;});go({a:'sellpet'});assert(S.pet.cur===2&&S.log[0].m.includes('儲物戒放不下'),'ring guard');
// old save with several pets keeps one and returns the others as eggs
const o=JSON.parse(JSON.stringify(S));o.pet={own:{0:1,2:1},h:null};o.inv={};const n=d.normalize(o);assert(n.pet.cur===0&&n.inv.eg2===1,'migrate');
console.log('pet ok');
