// 0.05.59 圖鑑小圖：每張圖對到自己的格子、品質版共用、未收集不洩漏名稱
const fs=require('fs'),path=require('path'),assert=require('assert');
const js=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),P=()=>els.panel.innerHTML;
assert(fs.existsSync(path.join(__dirname,'..','img','codex.webp')),'sprite shipped');
S.ul={gather:true,craft:true,combat:true,market:true,codex:true};S.cl={i:{o1:1,h4:1},m:{'2boss':1},p:{}};
go({tab:'codex'});const h=P();
assert.strictEqual((h.match(/class="cxt/g)||[]).length,9+9+7+2+9+3+9+3+3+9+27+8+9+9+28+27+27+18+3+27+3,'herbs, ores, 伴生, 靈丹, 戰利品, 靈獸蛋, 首領材料, 飲品, 消耗品, 魚獲, 法寶 (3 qualities), 天材地寶, 蟲產, 料理, 丹藥 (3 qualities + 還靈丹), 兵器, 護甲, 財物, 垃圾, 27 beasts and 3 pets');
assert(/data-i="o1"><i class="cx " aria-hidden="true" style="background-position:-64px -64px"><\/i>青銅礦/.test(h),'bronze ore cell');
assert(/<i class="cx boss"[^>]*background-position:-512px -1088px"><\/i>(?!？)/.test(h),'tiger boss cell');
assert(/<i class="cx " aria-hidden="true" style="background-position:-256px 0px"><\/i>千年靈芝/.test(h.replace(/-0px/g,'0px')),'靈芝 has its picture');
go({a:'info',i:'junk2'});assert(/background-position:-128px -320px/.test(els.modal.innerHTML),'last picture: row 6');
assert(!h.includes('凡鐵礦')&&!h.includes('野狼'),'unseen names stay hidden');
go({a:'info',i:'w0q1'});assert(/background-position:-256px -192px/.test(els.modal.innerHTML),'quality shares the picture');
for(const i of ['w8','a0','a8q2','va1','vb8','f2','zj','bg8','fd8','c7']){go({a:'info',i});assert(/class="cx "[^>]*background-position/.test(els.modal.innerHTML),i+' has its picture');}
assert(!h.includes('class="chips"')&&!h.includes('class="cx no'),'everything listed is drawn');
// 0.05.60 儲物戒、採集卡：只有整類畫齊的用小圖
S.inv={o1:3,h0:2,l0:1};go({tab:'bag'});const g=P();
assert(/data-i="o1"[^>]*>(?:(?!<\/div>).)*<i class="cx " aria-hidden="true" style="background-position:-64px -64px">/.test(g),'ore tile');
assert.strictEqual((g.match(/class="cx/g)||[]).length,3,'狼牙 has its picture now that every loot is drawn');
S.xp.gather=1e9;go({tab:'gather'});go({a:'sub',sk:'gather',g:'礦材'});const og=P();
assert.strictEqual((og.match(/class="cx /g)||[]).length,9,'every ore card');
go({a:'sub',sk:'gather',g:'靈草'});assert.strictEqual((P().match(/class="cx /g)||[]).length,9,'every herb card');
// 0.05.98 上品、極品丹藥外面有雲氣，一般丹藥與其他品質物品沒有
assert(fs.existsSync(path.join(__dirname,'..','img','pill-cloud.webp')),'cloud shipped');
for(const [i,c] of [['p2',''],['p2q1','pq1'],['p8q2','pq2 pr-r'],['p6q2','pq2 pr-g'],['w0q1','']]){go({a:'info',i});assert(els.modal.innerHTML.includes('<i class="cx '+c+'"'),i+' cloud/ring');}
console.log('codexpic ok');
// 0.06.49 炎蜥丹、蛟龍珠重畫（不再有像品質標記的金環與白雲）：圖庫換版號，舊快取不會留著舊圖
{const v=+/img\/codex\.webp\?v=(\d+)/.exec(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'))[1];assert(v>=106,'codex cache version bumped');}
// 0.06.51 圖鑑靈寵換回和洞府橫幅同一張的彩色像素圖：圖庫再換版號
{const v=+/img\/codex\.webp\?v=(\d+)/.exec(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'))[1];assert(v>=107,'codex cache version bumped for the pet pictures');}
// 0.06.52 回氣丹、養神丹改成霧面圓丸（和其他丹同輪廓、同描邊）：圖庫再換版號
{const v=+/img\/codex\.webp\?v=(\d+)/.exec(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'))[1];assert(v>=108,'codex cache version bumped for 回氣丹、養神丹');}
// 0.06.55 九把劍加劍穗：圖庫再換版號
{const v=+/img\/codex\.webp\?v=(\d+)/.exec(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'))[1];assert(v>=109,'codex cache version bumped for the sword tassels');}
// 0.06.56 九件護甲換成中式甲冑：圖庫再換版號
{const v=+/img\/codex\.webp\?v=(\d+)/.exec(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'))[1];assert(v>=110,'codex cache version bumped for the armor pictures');}
{const v=+/img\/codex\.webp\?v=(\d+)/.exec(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'))[1];assert(v>=111,'codex cache version bumped for the cola bottle');}
