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
go({tab:'home'});assert(els.panel.innerHTML.includes('剩 5 分')&&els.panel.innerHTML.includes('靈田'));
// grow: move planting time back 11 min
S.farm.p[0].t-=11*60e3;go({tab:'home'});assert(els.panel.innerHTML.includes('可收成'));assert(window.__dbg.moHtml().includes('靈田可收成 1'),'tab badge');
const xp0=S.xp.gather;go({a:'harvest',k:'0'});assert(S.farm.p.length===0&&S.inv.h0>=2+45&&S.inv.h0<=2+55&&S.xp.gather>xp0,'harvest');
// ring full blocks harvest of a new type
S.inv={h0:3};go({a:'plant',i:'0'});S.farm.p[0].t-=11*60e3;
S.inv={};['o0','o1','o2','o3','o4','o5','l0','l1','l2','l3','l4','l5','a1','a2','a3','a4'].forEach(k=>S.inv[k]=1);
go({a:'harvest',k:'0'});assert(S.farm.p.length===1&&S.log[0].m.includes('乾坤袋已滿'),'ring full');
// harvest all
S.inv={h0:9};S.xp.gather=0;S.farm.p=[];go({a:'plant',i:'0'});go({a:'plant',i:'0'});assert(S.farm.p.length===2);
go({a:'plant',i:'0'});assert(S.farm.p.length===2,'no free plot');
S.farm.p.forEach(p=>p.t-=11*60e3);els.fsel={value:'0'};go({a:'harvestAll'});assert(S.farm.p.length===2&&S.farm.p.every(p=>Date.now()-p.t<1000),'harvest all replants');
// buy plots up to 6
S.stones=1e6;for(let i=0;i<6;i++)go({a:'plot'});assert(S.farm.n===6&&S.stones===1e6-0.6*(500+2000+8000+30000),'plots');
// offline summary mentions ready plots
S.inv={h0:3};go({a:'plant',i:'0'});S.farm.p[0].t-=60*60e3;const t=d.newT();t.qi=5;
// 全部種下: fills free plots while seeds last (one log), remembers the herb; 全部收成 takes the ripe ones
S.farm.p=[];S.inv={h0:10};go({tab:'home'});assert(els.panel.innerHTML.includes('全部種下（3）'),'button count');
els.fsel={value:'0'};go({a:'plantAll'});assert(S.farm.p.length===3&&S.inv.h0===1&&S.farm.sel===0&&S.log[0].m.includes('種下靈草'.slice(0,2))&&S.log[0].m.includes('3 塊'),'plant all '+S.log[0].m);
go({tab:'home'});assert(els.panel.innerHTML.includes('全部種下')&&els.panel.innerHTML.includes('剩 '),'rows');
S.farm.p[0].t-=11*60e3;S.farm.p[1].t-=11*60e3;go({a:'harvestAll'});assert(S.farm.p.length===6&&S.farm.p.filter(p=>Date.now()-p.t<1000).length===6,'ripe only, then replant fills free plots '+S.farm.p.length);
// 0.06.32: grow times halved, yield ≈ half of manual gathering over that time (±10%), 洞府擴建 adds 10% per level
assert.deepStrictEqual([0,1,2,3,4,5,6,7,8].map(i=>d.farmBase(i)),[50,100,129,171,225,300,360,491,600],'base yield per tier');
S.dt=0;S.inv={};S.farm.p=[{i:8,t:Date.now()-121*60e3}];go({a:'harvest',k:'0'});assert(S.inv.h8>=540&&S.inv.h8<=660,'top tier '+S.inv.h8);
S.dt=2;S.inv={};S.farm.p=[{i:0,t:Date.now()-6*60e3}];go({a:'harvest',k:'0'});assert(S.inv.h0>=54&&S.inv.h0<=66,'dt bonus '+S.inv.h0);S.dt=0;
// 0.06.34: dropdown stays short (name・持有・time), can't widen the layout; yield goes to the planting log
S.inv={h0:30};go({tab:'home'});assert(els.panel.innerHTML.includes('>靈草・持有 30・5 分</option>')&&!els.panel.innerHTML.includes('收成約 '),'short option');
assert(/<select id="fsel"[^>]*min-width:0;max-width:100%/.test(els.panel.innerHTML),'select cannot overflow');
assert.deepStrictEqual([0,1,2,3,4,5,6,7,8].map(i=>d.fmtGrow(i)),['5 分','10 分','15 分','20 分','30 分','45 分','1 小時','1.5 小時','2 小時']);
S.farm.p=[];go({a:'plant',i:'0'});assert(S.log[0].m.includes('每塊收成約 50'),'plant log yield '+S.log[0].m);S.farm.p=[];
// 0.06.33: 全部收成 replants free plots with the selected herb while seeds last
S.farm.n=6;S.dt=0;S.inv={h0:7};S.farm.p=[{i:0,t:Date.now()-6*60e3},{i:0,t:Date.now()-6*60e3},{i:0,t:Date.now()}];els.fsel={value:'0'};
go({a:'harvestAll'});const h0=S.inv.h0;assert(S.farm.p.length===6&&S.farm.p.filter(p=>Date.now()-p.t<1000).length===6,'replanted all free plots '+S.farm.p.length);
assert(h0>=7+90-15&&h0<=7+110-15,'seeds taken '+h0);
// not enough seeds: plants what it can
S.inv={};S.farm.p=[{i:0,t:Date.now()-6*60e3}];S.farm.n=6;go({a:'harvestAll'});const hv=S.inv.h0;// harvested ~50 → plenty; now force a short supply

S.inv={h0:1};S.farm.p=[{i:1,t:Date.now()-11*60e3}];S.xp.gather=1e9;els.fsel={value:'0'};go({a:'harvestAll'});assert(S.farm.p.length===0,'1 seed: no replant');
// nothing ripe: no replant
S.inv={h0:30};S.farm.p=[{i:0,t:Date.now()}];go({a:'harvestAll'});assert(S.farm.p.length===1&&S.inv.h0===30,'nothing ripe → no replant');
// 0.07.86 用不到的按鈕收起來：種滿時沒有「全部種下」、有空地才出現；開墾到頂沒有「開墾」；設施升滿沒有升級鈕
{const pg=()=>{go({tab:'home'});return els.panel.innerHTML;};S.stones=1e9;S.inv={h0:99};S.farm.n=5;S.farm.p=[];let h=pg();assert(h.includes('data-a="plantAll"')&&h.includes('data-a="plot"'),'free plots: both shown');
S.farm.n=6;S.farm.p=Array.from({length:6},()=>({i:0,t:Date.now()}));h=pg();assert(!h.includes('data-a="plantAll"')&&!h.includes('data-a="plot"')&&h.includes('data-a="harvestAll"')&&h.includes('6 / 6 塊'),'full field: only 採收＆播種');
const n0=(h.match(/data-a="up"/g)||[]).length,up={...S.up};assert(n0===4,'4 facilities '+n0);S.up.qi=10;h=pg();assert((h.match(/data-a="up"/g)||[]).length===3&&h.includes('10 / 10'),'maxed facility has no button');S.dt=1;assert((pg().match(/data-a="up"/g)||[]).length===4,'擴建後上限提高，按鈕回來');S.dt=0;S.up=up;S.farm.p=[];}
// 0.07.87 相同的田併成一行：同靈草、一分鐘內種下或都熟了；空地也併
{const rows=()=>{go({tab:'home'});return els.panel.innerHTML.split('class="frow"').slice(1).map(x=>x.split('</div></div>')[0].replace(/^>/,'').replace(/<[^>]*>/g,'|').split('|').filter(Boolean)[0]);},m=60e3,N=Date.now();
S.farm.n=6;S.farm.p=[{i:0,t:N},{i:0,t:N-1000},{i:0,t:N-3*m},{i:1,t:N}];assert.deepStrictEqual(rows(),['靈草 ×2','靈草','凝露草','空地 ×2'],JSON.stringify(rows()));
S.farm.p=[0,1,2,3,4,5].map(k=>({i:0,t:N-(6+k*9)*m}));assert.deepStrictEqual(rows(),['靈草 ×6'],'all ripe in one row');S.farm.p=[];assert.deepStrictEqual(rows(),['空地 ×6']);}
console.log('farm ok');
// 0.06.61 the button reads 採收＆播種 (always, even with too few seeds to replant); English Harvest & Replant
{const h=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');require('assert')(h.includes("'>採收＆播種'+(ready?")&&!h.includes("'>全部收成'")&&h.includes('"採收＆播種":"Harvest & Replant"'),'harvest button renamed');}
