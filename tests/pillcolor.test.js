// 0.06.24 丹藥照用途分色：綠＝加靈氣、藍＝助突破或凝神、紫＝魔系、紅＝回生命；儲物戒格子底色跟著走，品質版同色
const fs=require('fs'),path=require('path'),assert=require('assert');
const js=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,I=d.ITEMS,go=x=>clk({target:{closest:()=>({dataset:x})}}),P=()=>els.panel.innerHTML;
const want={g:['引氣丹','培元丹','造化丹','還靈丹'],b:['築基丹','凝神丹','破境丹','渡厄丹'],p:['魔血丹','魔氣丹'],r:['紫雷丹','混沌丹']};
for(const [c,ns] of Object.entries(want))for(const n of ns){const id=Object.keys(I).find(k=>I[k].n===n&&!/q\d$/.test(k));assert(id,n+' exists');assert.strictEqual(d.pillUse(id),c,n+' is '+c);}
const all=Object.keys(I).filter(k=>['pill','elixir'].includes(I[k].k));
for(const id of all)assert(d.pillUse(id),I[id].n+' ('+id+') has a color');
assert.strictEqual(Object.keys(d.PILL_USE).length,12,'twelve pills');
// 紅色都回生命
for(const id of Object.keys(d.PILL_USE)){const it=I[id];
  if(d.pillUse(id)==='r')assert(it.heal>0,it.n+' red heals');}
assert.strictEqual(d.pillUse('p6q2'),'g','quality keeps the color');
S.ul={gather:true,craft:true,combat:true,market:true,codex:true};
S.inv={p0:1,p2q1:1,p3:1,p8q2:1,dj:1,h0:1};go({tab:'bag'});const g=P();
for(const [id,c] of [['p0','g'],['p2q1','b'],['p3','p'],['p8q2','r'],['dj','b']])assert(new RegExp('class="tile k-(pill|elixir) pc-'+c+'[^"]*" data-a="info" data-i="'+id+'"').test(g),id+' tile tint');
assert(/class="tile k-herb( t\d)?" data-a="info" data-i="h0"/.test(g),'herbs untouched');
console.log('pillcolor ok');
