const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
// old save: herb 5000 xp, mine 20000 xp, mastery on both, 藥園 2 / 礦脈 4, mining ore 3 in progress
const old={xp:{meditate:0,herb:5000,mine:20000},mx:{herb:{0:100,2:50},mine:{0:300,3:70}},up:{qi:0,herb:2,mine:4,craft:0,dojo:0},stones:10,act:{t:'skill',sk:'mine',id:3,prog:500},t:Date.now()};
const store={wendao_dongfu_v1:JSON.stringify(old)};global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
d.QI_USE.fill(0); // 靈氣 cost is covered by qiuse.test.js
{let l=1,x=0;while(x+Math.floor(l+300*Math.pow(2,l/7))/4<=20000){x+=Math.floor(l+300*Math.pow(2,l/7))/4;l++;}assert(l>30&&d.lv('gather')===l,'0.07.70 換算後等級不變');}
assert(S.xp.gather>=20000&&S.xp.gather<40000&&!('herb' in S.xp)&&!('mine' in S.xp),'xp max');
assert(S.mx.gather[0]===100&&S.mx.gather[2]===50&&S.mx.gather[100]===300&&S.mx.gather[103]===70&&!S.mx.herb&&!S.mx.mine,'mastery '+JSON.stringify(S.mx));
assert(S.up.gather===4&&!('herb' in S.up),'upgrade max');
assert(S.stones===10+120+204,'refund '+S.stones);// 120*1.7^0 + 120*1.7^1
assert(S.act.sk==='gather'&&S.act.id===103,'act moved');
assert(S.log[0].m.includes('合併為「採集」'));
// tab and grouped cards
assert(els.tabs.innerHTML.includes('data-tab="gather"')&&!els.tabs.innerHTML.includes('採礦'));
go({tab:'gather'});let h=els.panel.innerHTML;assert(h.includes('data-a="mnT" data-g="礦材"'),'defaults to running group');
assert(h.includes('data-id="103"'),'ore shown');assert(!h.includes('data-id="0"'),'herbs hidden');
go({a:'sub',sk:'gather',g:'靈草'});h=els.panel.innerHTML;assert(h.includes('data-id="0"')&&!h.includes('data-id="100"'),'switched to herbs');
assert((h.match(/data-sk="gather"/g)||[]).length>=2);
// ore action works and gets 靈脈 speed-up
go({a:'start',sk:'gather',id:'100'});assert(S.act.id===100);const before=S.inv.o0||0;d.advance(10000);assert((S.inv.o0||0)>before,'ore gathered');
// home shows 靈脈 only
go({tab:'home'});assert(els.panel.innerHTML.includes('靈脈')&&!els.panel.innerHTML.includes('藥園'));
// fresh game has gather only
console.log('gather ok');
