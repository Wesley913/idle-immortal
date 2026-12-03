const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
// old save with a 倉庫 and 3 ring upgrades (old cap 30): items come back, cap never shrinks
const store={wendao_dongfu_v1:JSON.stringify({xp:{herb:0},ring:3,inv:{h0:2},wh:{l:2,i:{h0:5,l0:4}},t:Date.now()})};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.setInterval=()=>{};eval(js);
const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}}),s=d.S;
assert(s.inv.h0===7&&s.inv.l0===4&&s.wh===undefined&&s.rv===1,'wh merged '+JSON.stringify(s.inv));
assert(s.ring===3&&d.S.ring*8+8>=30,'cap kept');
// tiles: tinted by kind, dashed empties fill up to the cap on 全部 only
s.ul.home=true;s.inv={h0:1,o0:1};s.ring=0;go({tab:'bag'});let h=els.panel.innerHTML;
assert(h.includes('tile k-herb')&&h.includes('tile k-ore'),'kind class');assert(h.split('tile empty').length-1===6,'6 empty of 8');
go({a:'sub',sk:'bag',g:'mat'});h=els.panel.innerHTML;assert(!h.includes('tile empty'),'no empties in a filter');
assert(!h.includes('倉庫')&&!h.includes('快速歸庫'),'warehouse gone');
console.log('ringslots ok');
{s.inv={fi0:1,fd0:1,h0:1};go({tab:'bag'});assert(els.panel.innerHTML.includes('食物 <span class="num">2</span>'),'食物 tab');go({a:'sub',sk:'bag',g:'food'});const h=els.panel.innerHTML;assert(h.includes('k-fish')&&h.includes('k-food')&&!h.includes('k-herb'),'食物 filter');}
