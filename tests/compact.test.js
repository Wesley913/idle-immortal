// 兩欄精簡卡：採集、煉製收合時兩欄；右上 Tier、中間消耗與材料、最下面精通 R 與持有；點名稱展開成整列完整卡；修行不受影響
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true};S.layer=10;S.qi=100;S.inv={h0:23};
go({tab:'gather'});let h=els.panel.innerHTML;
assert(h.includes('<div class="grid cg">'),'gather uses the two-column grid');
const card=h.split('<div class="card cc')[1];assert(card,'compact card');
assert(/<span class="tag num ck">T<span class="tw">ier <\/span>\d+<\/span><button class="go/.test(card),'tier sits top right, before the start button: '+card);
assert(/<p class="ch num"><span class="cr">R\d+<\/span><span>持有 23<\/span><\/p>/.test(card),'rank bottom left, holdings bottom right');
assert(card.includes('持有 23'),'holding count at the bottom: '+card);
assert(!card.includes('×23'),'no ×N badge');

assert(/class="card cc lock"><h3><span class="cn">[^<]+<\/span><span class="tag">Lv \d+<\/span>/.test(h),'next locked item stays compact with its level');
// 點名稱展開：完整卡跨兩欄
const mk=card.match(/data-i="([^"]+)"/)[1];go({a:'md',i:mk});h=els.panel.innerHTML;
assert(/<div class="card (run)? ?(bg )?wide">/.test(h)||/<div class="card (run)? ?( bg)? wide">/.test(h),'open card spans both columns');
assert(h.includes('精通 Rank'),'open card shows full mastery details');
go({a:'md',i:mk});
// 煉製：材料列在卡上，不足標紅
S.xp.craft=1e6;S.inv={};go({tab:'craft'});h=els.panel.innerHTML;
assert(h.includes('<div class="grid cg">'),'craft uses the two-column grid');
assert(/<p class="ci">[^]*?<span class="(?:nw )?short">[^<]+ ×\d+<\/span>/.test(h),'missing materials flagged on compact card');
// 修行頁不變
go({tab:'meditate'});assert(!els.panel.innerHTML.includes('grid cg')&&!els.panel.innerHTML.includes('card cc'),'meditate keeps its cards');
console.log('compact cards ok');
