// 突破提示框：標題下的框（框和字是圖，img/sg-*.png）。平常灰色「突破／否決」；靈氣夠升層（含壓境）變金色，點一下升層；
// 修煉卡片只剩兩行（方案 B），升層按鈕拿掉；可以突破時紅黑閃爍、兩張圖「突破」「承認」輪流蓋章，點一下打開境界突破卡片（不直接突破）；渡劫圓滿後不顯示；修煉卡片併成一條十段層數條
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:false})};global.matchMedia=window.matchMedia;
global.Image=function(){};
global.document={documentElement:{dataset:{}},createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})}),style:{}}),getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
let clk;global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0]);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
for(const f of ['off','lv','bk1','bk2'])assert(fs.existsSync(path.join(__dirname,'..','img','sg-'+f+'.png')),'image '+f);
const top=()=>{go({tab:'meditate'});return els.top.innerHTML;};
// 一到九層靈氣不夠：寫「升層／還差多少」，點了用提示說明，什麼都不改（0.07.65）
S.realm=0;S.layer=3;S.qi=0;let t=top();assert(/class="sig nx" data-a="lvNeed">.*?<b>升層<\/b><small class="num">還差 \d/.test(t),'next layer');
go({a:'lvNeed'});assert(S.layer===3&&/升到四層還差 .*靈氣，修行就會增加/.test(els.toasts.innerHTML),'says how much is missing '+els.toasts.innerHTML);
// 可升層：金色、點一下升層
S.qi=1e9;t=top();assert(t.includes('class="sig lv" data-a="layer"'),'lv');go({a:'layer'});assert(S.layer===4,'layer up from the box');
// 可升層要閃：金光脈動＋放大＋亮光掃過；灰階與減少動態時改成不動的加強提示
assert(t.includes('<i class="s"></i>'),'sweep layer');
assert(/@keyframes sgLv\{[^}]*\}[^@]*50%\{transform:scale\(1\.0\d\)/.test(h)&&/\.sig\.lv\{[^}]*animation:sgLv 1\.2s/.test(h)&&h.includes('@keyframes sgSw'),'lv flashes');
assert(/html\[data-theme=gray\] \.sig\.lv\{[^}]*outline:2px/.test(h)&&/prefers-reduced-motion:reduce\)\{[^@]*\.sig\.lv\{filter:drop-shadow/.test(h),'static cue in gray / reduced motion');
// 修煉卡片：一條十段，修完 4 段、目前那一段填金色進度，沒有「4 / 10」標籤
S.qi=0;go({tab:'meditate'});let p=els.panel.innerHTML;const m=p.match(/<div class="lseg"[^>]*>(.*?)<\/div>/);
assert(m&&m[1].split('class="on"').length-1===4&&m[1].includes('class="cur"')&&!p.includes('tag num">4 / 10')&&p.includes('修煉　四層 → 五層')&&p.includes('class="card wide lvc"')&&!/class="card wide lvc"(?:(?!<div class="card).)*data-a="layer"/.test(p),'one bar, two rows, no button');
// 十層、條件都夠：紅框閃爍，兩張圖輪流
S.layer=10;S.qi=1e12;S.xp.meditate=1e9;d.mats();t=top();assert(t.includes('class="sig bk" data-a="sgo"')&&t.includes('class="a"')&&t.includes('class="b"'),'bk');
// 點紅框：先跳確認框（成功率、消耗、取消／突破），按取消什麼都不動（他選的）
go({tab:'meditate'});const r=S.realm,l=S.layer,q0=S.qi;go({a:'sgo'});let mo=els.modal.innerHTML;
assert(mo.includes('role="dialog"')&&mo.includes('成功率')&&mo.includes('消耗')&&mo.includes('data-a="closeModal"')&&mo.includes('data-a="sgoOk"')&&S.realm===r&&S.layer===l&&S.qi===q0,'confirm dialog, no break yet');
go({a:'closeModal'});assert(!els.modal.innerHTML&&S.realm===r&&S.layer===l&&S.qi===q0,'cancel does nothing');
// 元嬰期起確認框列出天劫預估
S.realm=3;d.mats();go({a:'sgo'});assert(els.modal.innerHTML.includes('道天雷')&&els.modal.innerHTML.includes('預計損失生命'),'trial preview');go({a:'closeModal'});S.realm=r;d.mats();
// 按「突破」就嘗試突破：資源用掉，跳出突破結果
go({a:'sgo'});go({a:'sgoOk'});assert(S.realm===r+1||S.realm===r&&S.qi<q0,'breaks on confirm');assert(els.modal.innerHTML.includes('role="dialog"')&&!els.modal.innerHTML.includes('data-a="sgoOk"'),'result shown');
go({a:'closeModal'});S.realm=r;S.layer=l;S.qi=q0;d.mats();
// 十層以後只看能否突破：修行不夠、壓境靈氣夠時維持灰色，不亮金色升層（壓境從突破卡按）
S.xp.meditate=0;t=top();assert(t.includes('class="sig off"')&&!t.includes('class="sig lv"'),'over-layer does not light the box');
// 灰色「突破／否決」點了帶到修煉頁的突破卡並展開條件（0.07.65）
assert(t.includes('class="sig off" data-a="brkSee"'),'off box is a button');go({tab:'bag'});go({a:'brkSee',v:'meditate'});assert(els.panel.innerHTML.includes('id="brkcard"')&&els.panel.innerHTML.includes('突破資源'),'opens the break card');go({a:'brk'});
// 十一層、條件都夠：照樣紅黑閃；缺資源：灰色
S.xp.meditate=1e9;S.layer=11;t=top();assert(t.includes('class="sig bk"'),'bk at layer 11');
S.inv={};t=top();assert(t.includes('class="sig off"'),'off when mats missing');d.mats();S.layer=10;
// 渡劫圓滿：不顯示
S.realm=8;S.layer=10;t=top();assert(!t.includes('class="sig'),'hidden at the peak');
// 境界突破卡也縮矮：標題＋成功率一行、靈氣條旁寫數字、壓境收成一行小字加小按鈕
S.realm=0;S.layer=11;S.qi=0;S.xp.meditate=1e9;go({tab:'meditate'});p=els.panel.innerHTML;
assert(p.includes('id="brkcard"')&&p.includes('class="card wide lvc')&&p.includes('突破　煉氣期 → 築基期')&&/<div class="bq">.*?靈氣 0 \/ /.test(p)&&/<div class="bx">.*?壓境 11 \/ 13.*?class="btn sm"[^>]*data-a="layer"/.test(p),'compact break card');
// 十層、靈氣與修行都夠但缺突破資源：卡片收起時也寫「資源不足」，點一下展開
S.realm=3;S.layer=10;S.qi=1e12;S.xp.meditate=1e9;S.inv={};go({tab:'meditate'});p=els.panel.innerHTML;
assert(/<div class="bx">.*?class="nm short lack on" data-a="brk"[^>]*>資源不足 ▸<\/button>/.test(p),'missing mats shown when collapsed');
d.mats();go({tab:'meditate'});assert(!els.panel.innerHTML.includes('>資源不足</button>'),'no hint when mats are there');
S.xp.meditate=0;S.inv={};go({tab:'meditate'});p=els.panel.innerHTML;assert(p.includes('修行 Lv')&&!p.includes('>資源不足</button>'),'Lv shortfall first');
// 突破卡的 .bx 那排不能被別處同名的樣式拉走（v0.07.79～84 被乾坤袋小卡的 ✕ 蓋成 position:absolute，跑出畫面）
assert(!/(^|[},])\s*\.bx\{[^}]*position:absolute/m.test(require('fs').readFileSync(__dirname+'/../index.html','utf8')),'.bx row stays in the card');
console.log('sign box ok');
