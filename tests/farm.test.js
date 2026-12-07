const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
// old save without farm, came back after 2 h
const store={wendao_dongfu_v1:JSON.stringify({xp:{meditate:0},t:Date.now()})};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S;S.ul={gather:true,home:true,craft:true,combat:true,farm:true},go=x=>clk({target:{closest:()=>({dataset:x})}});
assert(S.farm.n===2&&S.farm.p.length===0,'old save gets farm');
// plant needs 3 herbs and gather level
S.inv={h0:5};go({a:'plant',i:'0'});assert(S.farm.p.length===1&&S.inv.h0===2,'planted');
go({a:'plant',i:'0'});assert(S.farm.p.length===1,'not enough seeds');
S.inv.h1=10;go({a:'plant',i:'1'});assert(S.farm.p.length===1,'tier1 locked by gather lv');
// not ready -> harvest does nothing
go({a:'harvest',k:'0'});assert(S.farm.p.length===1);
go({tab:'home'});assert(els.panel.innerHTML.includes('剩 10 分')&&els.panel.innerHTML.includes('靈田'));
// grow: move planting time back 11 min
S.farm.p[0].t-=11*60e3;go({tab:'home'});assert(els.panel.innerHTML.includes('可收成'));assert(els.active.innerHTML.includes('靈田可收成 1'),'tab badge');
const xp0=S.xp.gather;go({a:'harvest',k:'0'});assert(S.farm.p.length===0&&S.inv.h0>=12&&S.inv.h0<=16&&S.xp.gather>xp0,'harvest');
// ring full blocks harvest of a new type
S.inv={h0:3};go({a:'plant',i:'0'});S.farm.p[0].t-=11*60e3;
S.inv={};['o0','o1','o2','o3','o4','o5','l0','l1','l2','l3','l4','l5','a1','a2','a3','a4'].forEach(k=>S.inv[k]=1);
go({a:'harvest',k:'0'});assert(S.farm.p.length===1&&S.log[0].m.includes('儲物戒已滿'),'ring full');
// harvest all
S.inv={h0:9};S.xp.gather=0;S.farm.p=[];go({a:'plant',i:'0'});go({a:'plant',i:'0'});assert(S.farm.p.length===2);
go({a:'plant',i:'0'});assert(S.farm.p.length===2,'no free plot');
S.farm.p.forEach(p=>p.t-=11*60e3);go({a:'harvestAll'});assert(S.farm.p.length===0,'harvest all');
// buy plots up to 6
S.stones=1e6;for(let i=0;i<6;i++)go({a:'plot'});assert(S.farm.n===6&&S.stones===1e6-0.6*(500+2000+8000+30000),'plots');
// offline summary mentions ready plots
S.inv={h0:3};go({a:'plant',i:'0'});S.farm.p[0].t-=60*60e3;const t=d.newT();t.qi=5;
// 全部種下: fills free plots while seeds last (one log), remembers the herb; 全部收成 takes the ripe ones
S.farm.p=[];S.inv={h0:10};go({tab:'home'});assert(els.panel.innerHTML.includes('全部種下（3）'),'button count');
els.fsel={value:'0'};go({a:'plantAll'});assert(S.farm.p.length===3&&S.inv.h0===1&&S.farm.sel===0&&S.log[0].m.includes('種下靈草'.slice(0,2))&&S.log[0].m.includes('3 塊'),'plant all '+S.log[0].m);
go({tab:'home'});assert(els.panel.innerHTML.includes('全部種下')&&els.panel.innerHTML.includes('剩 '),'rows');
S.farm.p[0].t-=11*60e3;S.farm.p[1].t-=11*60e3;go({a:'harvestAll'});assert(S.farm.p.length===1,'ripe only '+S.farm.p.length);
console.log('farm ok');
