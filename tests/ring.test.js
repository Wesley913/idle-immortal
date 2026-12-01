const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
const store={wendao_dongfu_v1:JSON.stringify({xp:{herb:0},t:Date.now()})};// old save without ring
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.setInterval=()=>{};eval(js);
const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}}),S=()=>d.S;
d.QI_USE.fill(0); // 靈氣 cost is covered by qiuse.test.js
const fill=n=>{S().inv={};['o0','o1','o2','o3','o4','o5','l0','l1','l2','l3','l4','l5','a1','a2','a3','a4','a5'].slice(0,n).forEach(k=>S().inv[k]=1);};
go({tab:'bag'});assert(els.panel.innerHTML.includes('0 / 15 格'),'old save cap 15');
// 1 full ring blocks a new output type at start
fill(15);go({a:'start',sk:'gather',id:'0'});assert(!S().act,'start blocked');assert(S().log[0].m.includes('儲物戒已滿'));
// 2 existing type still ok
S().inv.o0=1;S().xp.gather=0;go({a:'start',sk:'gather',id:'100'});assert(S().act,'existing type ok');d.advance(3000);assert(S().inv.o0>=2);go({a:'stop'});
// 3 crafting that uses up the last input frees the slot
fill(14);S().inv.h0=2;go({a:'start',sk:'craft',id:'0'});assert(S().act,'craft allowed');{const R=Math.random;Math.random=()=>0.99;d.advance(3000);Math.random=R;}assert(S().inv.p0===1&&!(S().inv.h0>0),'pill made');
// 4 mid-action fill stops with message
fill(15);S().act={t:'skill',sk:'gather',id:0,prog:0};d.advance(3000);assert(!S().act&&S().log[0].m.startsWith('儲物戒已滿，已停止'));
// 5 combat drops lost when full
fill(15);const R=Math.random;Math.random=()=>0.25;S().xp.sword=1e7;S().hp=999;go({a:'fight',z:'0'});d.encounter('mob');d.advance(20000);Math.random=R;
assert(!(S().inv.h0>0),'drop not stored');assert(S().log.some(e=>e.m.includes('歷練掉落無法收取')),S().log[0].m);go({a:'stop'});
// 6 unequip blocked when full
fill(15);S().eq.w='w0';go({a:'unequip',s:'w'});assert(S().eq.w==='w0'&&S().log[0].m.includes('無法卸下'));
// 7 buy ring
S().stones=100;go({a:'ring'});assert(S().ring===1&&S().stones===0);go({tab:'bag'});assert(els.panel.innerHTML.includes('/ 20 格'));
S().stones=1e9;for(let i=0;i<10;i++)go({a:'ring'});assert(S().ring===6);go({tab:'bag'});assert(els.panel.innerHTML.includes('45 格')&&els.panel.innerHTML.includes('已達上限'));
// 8 char panel
d.S.ul={};go({tab:'char'});{const h0=els.panel.innerHTML;['採集','煉製','劍道','戰鬥屬性','裝備'].forEach(k=>assert(!h0.includes(k),'hidden '+k));}
d.S.ul={gather:true,home:true,craft:true,combat:true,farm:true};go({tab:'char'});const h=els.panel.innerHTML;['修行','採集','煉製','劍道','體魄','戰鬥屬性','裝備'].forEach(k=>assert(h.includes(k),k));
assert(els.tabs.innerHTML.includes('#i-char')&&els.tabs.innerHTML.includes('儲物戒'));
console.log('ring/char ok');
