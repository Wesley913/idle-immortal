const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
const store={wendao_dongfu_v1:JSON.stringify({xp:{herb:0},t:Date.now()})};// old save without wh
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.setInterval=()=>{};eval(js);
const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}}),S=()=>d.S;
d.QI_USE.fill(0); // 靈氣 cost is covered by qiuse.test.js
const s=S();s.ul.home=true;s.inv={h0:5,o0:3};s.stones=0;
assert.deepStrictEqual(s.wh,{l:0,i:{}},'old save gets wh');
// store whole stack, frees the ring slot
go({a:'info',i:'h0'});assert(els.modal.innerHTML.includes('存入倉庫'));go({a:'whIn',i:'h0'});assert(!s.inv.h0&&s.wh.i.h0===5);
s.inv.h0=2;go({a:'whIn',i:'h0'});assert(s.wh.i.h0===7,'stacks merge');
// full warehouse blocks a new type but not an existing one
for(let i=0;i<9;i++)s.wh.i[['o1','o2','o3','o4','l0','l1','l2','l3','l4'][i]]=1;s.inv.h0=1;go({a:'whIn',i:'o0'});assert(s.inv.o0===3,'full blocks');go({a:'whIn',i:'h0'});assert(s.wh.i.h0===8);
// take out; blocked when ring full
go({a:'whOut',i:'h0'});assert(s.inv.h0===8&&!s.wh.i.h0);
s.wh.i.h1=4;s.inv={};for(let i=0;i<15;i++)s.inv[['o0','o1','o2','o3','o4','o5','l0','l1','l2','l3','l4','l5','a1','a2','a3'][i]]=1;go({a:'whOut',i:'h1'});assert(s.wh.i.h1===4&&s.log[0].m.includes('無法取出'));
// upgrade
s.stones=1000;go({a:'wh'});assert(s.wh.l===1&&s.stones===0);go({tab:'home'});assert(els.panel.innerHTML.includes('/ 20 格'));
s.stones=1e9;for(let i=0;i<20;i++)go({a:'wh'});assert(s.wh.l===8);go({tab:'home'});assert(els.panel.innerHTML.includes('90 格')&&els.panel.innerHTML.includes('已達上限'));
// no auto stash; 快速歸庫 moves loot / boss / val only, with a toast
s.wh={l:0,i:{}};s.inv={l0:4,b0:1,va0:2,h0:3};s.act={t:'combat',z:0,prog:0,mp:0,rp:0,heat:0};d.advance(10);go({a:'stop'});d.advance(10);go({tab:'bag'});assert(s.inv.l0===4&&!s.wh.i.l0,'no auto');
assert(els.panel.innerHTML.includes('快速歸庫'));go({a:'stash'});assert(s.wh.i.l0===4&&s.wh.i.b0===1&&s.wh.i.va0===2&&s.inv.h0===3&&!s.inv.l0,'stashed');assert(els.toasts.innerHTML.includes('已歸庫 3 種'),'toast');
// consumption takes ring first, then warehouse
s.inv={h0:1};s.wh.i={h0:5};d.take('h0',3);assert(!s.inv.h0&&s.wh.i.h0===3);
console.log('warehouse ok');
// blocked buttons explain themselves
s.stones=0;s.wh.l=0;go({tab:'home'});assert(els.panel.innerHTML.includes('data-why="靈石差'),'why attr');go({a:'wh',why:'靈石差 1,000'});assert(els.toasts.innerHTML.includes('靈石差 1,000')&&s.wh.l===0,'why toast');
// warehouse tiles live on the ring page, dashed; dialog offers 取出
s.inv={h0:1,h1:1};s.wh.i={o0:3};go({tab:'bag'});{const h=els.panel.innerHTML;assert(!/class="tile[^"]*wh"[^>]*h1/.test(h)&&h.includes('class="tile wh"')&&h.includes('aria-label="倉庫 ')&&h.includes('倉庫</h3>'),'wh tiles');}
go({a:'info',i:'o0'});assert(els.modal.innerHTML.includes('從倉庫取出 3')&&els.modal.innerHTML.includes('倉庫 3'));go({a:'whOut',i:'o0'});assert(s.inv.o0===3&&!s.wh.i.o0);go({a:'closeModal'});
