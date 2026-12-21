// 0.06.25 有持續時間的丹藥統一：一般 5、上品 10、極品 30 分鐘（還靈丹沒有品質，每顆 5 分鐘）；可疊加不變
const fs=require('fs'),path=require('path'),assert=require('assert');
const js=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,I=d.ITEMS,go=x=>clk({target:{closest:()=>({dataset:x})}}),M=60000;
const timed=Object.keys(I).filter(k=>I[k].buff&&!/q\d$/.test(k)&&['pill','elixir'].includes(I[k].k));
assert.deepStrictEqual(timed.map(k=>I[k].n).sort(),['培元丹','凝神丹','引氣丹','造化丹','還靈丹','魔氣丹','魔血丹'].sort(),'seven timed pills');
for(const k of timed){assert.strictEqual(I[k].bMs,5*M,I[k].n+' 5 min');
  if(I[k+'q1']){assert.strictEqual(I[k+'q1'].bMs,10*M,I[k].n+' 上品 10 min');assert.strictEqual(I[k+'q2'].bMs,30*M,I[k].n+' 極品 30 min');}
  else assert.strictEqual(k,'zj','only 還靈丹 has no quality');}
// eating stacks: two normal 造化丹 = 10 min; 凝神 極品 = 30 min
S.ul={gather:true,craft:true,combat:true,market:true,codex:true};S.hp=d.maxHp();
S.zh=0;S.inv.p6=2;go({a:'eat',i:'p6'});go({a:'eat',i:'p6'});assert(S.zh>Date.now()+9.9*M&&S.zh<Date.now()+10.1*M,'造化 stacks to 10 min');
S.ns=0;S.inv.p2q2=1;go({a:'eat',i:'p2q2'});assert(S.ns>Date.now()+29.9*M&&S.ns<Date.now()+30.1*M,'凝神 極品 30 min');
S.py=0;S.inv.p4q1=1;go({a:'eat',i:'p4q1'});assert(S.py>Date.now()+9.9*M&&S.py<Date.now()+10.1*M,'培元 上品 10 min');
// item text shows the new times
go({a:'info',i:'p6'});assert(els.modal.innerHTML.includes('每顆持續 5 分鐘'),'造化 text 5 min');go({a:'info',i:'p2q2'});assert(els.modal.innerHTML.includes('每顆持續 30 分鐘'),'凝神 極品 text 30 min');
console.log('pilltime ok');
