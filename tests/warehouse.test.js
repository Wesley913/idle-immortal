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
console.log('warehouse ok');
