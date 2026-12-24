// 0.05.39 玩家建議：肖像下的快捷鈕再按一次回到原本的主分頁；整列行動卡的開始鈕放大（卡片加上 bg 樣式）
const fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8'),js=src.split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const go=x=>clk({target:{closest:()=>({dataset:x})}}),qb=x=>clk({target:{closest:()=>({dataset:x,classList:{contains:c=>c==='qb'}})}}),A=()=>window.__dbg.moHtml(),P=()=>els.panel.innerHTML;
go({tab:'meditate'});
const q=(A().match(/class="qb[^"]*" data-tab="(\w+)"/)||[])[1];
assert(q,'a quick button exists at the start');
assert(P().includes('data-sk="meditate"'),'starts on 修行');
qb({tab:q});
assert(A().includes('class="qb on" data-tab="'+q+'" aria-pressed="true"'),'quick button shows as pressed');
assert(!P().includes('data-sk="meditate"'),'quick page open');
qb({tab:q});
assert(P().includes('data-sk="meditate"'),'second tap goes back to 修行');
assert(A().includes('class="qb" data-tab="'+q+'" aria-pressed="false"'),'quick button no longer pressed');
// back to the main page the player came from, not always 修行
// 0.05.75 起設定、坊市也是快捷鈕：從設定再開別的，返回的是主分頁
go({tab:'craft'});qb({tab:'set'});assert(P().includes('<span>新手引導</span>'),'設定 opens');qb({tab:q});qb({tab:q});
assert(P().includes('data-a="mnT"')&&!P().includes('<span>新手引導</span>'),'second tap goes back to 煉製');
// switching between two quick pages keeps the first main page as the way back
const qs=[...A().matchAll(/class="qb[^"]*" data-tab="(\w+)"/g)].map(m=>m[1]);
if(qs.length>1){go({tab:'meditate'});qb({tab:qs[0]});qb({tab:qs[1]});qb({tab:qs[1]});assert(P().includes('data-sk="meditate"'),'two quick pages, then back to 修行');}
// other links to the same page (bottom bar, buttons inside a page) just open it, no toggle
qb({tab:q});go({tab:q});assert(A().includes('class="qb on" data-tab="'+q+'"'),'plain link keeps the page open');
// big start button on the full action cards; the card itself is marked bg
go({tab:'meditate'});
assert(/class="card [^"]*\bbg\b[^"]*"><h3><button class="nm"[^]*?<button class="go/.test(P()),'修行 card is a bg card with its go button');
assert(src.includes('.card.bg>h3>.go{position:absolute')&&/\.card\.bg>h3>\.go\{[^}]*width:56px;height:56px/.test(src),'big go button css');
console.log('quicktoggle ok');
