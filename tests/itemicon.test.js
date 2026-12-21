// 0.06.15 物品本身只用水墨小圖，分類與功能才用 SVG 圖示；同一個畫面不畫兩種
const fs=require('fs'),path=require('path'),assert=require('assert');
const js=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),P=()=>els.panel.innerHTML,M=()=>els.modal.innerHTML;
const kSvg=h=>(h.match(/href="#k-/g)||[]).length,pics=h=>(h.match(/<i class="cx[ "]/g)||[]).length;
S.ul={gather:true,craft:true,combat:true,market:true,codex:true};
// 每一樣道具都有自己的小圖，所以說明視窗只畫小圖、標題前不再放分類圖示
const ids=Object.keys(d.ITEMS);
for(const id of ids){S.inv={[id]:2};go({a:'info',i:id});const h=M();
  assert.strictEqual(pics(h),1,id+': one picture in the info dialog');
  assert.strictEqual(kSvg(h),0,id+': no category icon next to the picture');
  assert(!/<h3 class="hd"><svg/.test(h),id+': title starts with the name, not an icon');}
// 儲物戒：格子裡是小圖；分頁按鈕照舊是 SVG 分類圖示
S.inv={o1:3,h0:2,l0:1,p2:4,w0:1,eg0:1,junk1:1};go({tab:'bag'});go({a:'sub',sk:'bag',g:'all'});let g=P();
const tiles=(g.match(/<div class="tile [^>]*data-a="info"[\s\S]*?<\/div>/g)||[]);
assert.strictEqual(tiles.length,7,'seven item tiles');
for(const t of tiles){assert.strictEqual(pics(t),1,'tile has its picture');assert.strictEqual(kSvg(t),0,'tile has no category icon');}
const subs=g.split('class="wide subs"')[1].split('</div>')[0];
assert(kSvg(subs)>=4,'bag tabs keep their category icons');
assert.strictEqual(pics(subs),0,'bag tabs carry no item pictures');
// 採集卡：產物用小圖，開始鈕是功能圖示（i-），不畫物品的分類圖示
S.xp.gather=1e9;go({tab:'gather'});go({a:'sub',sk:'gather',g:'靈草'});g=P();
const cards=g.match(/<div class="card cc[\s\S]*?<\/p><\/div>/g)||[];
assert.strictEqual(cards.length,9,'nine herb cards');
for(const c of cards){assert.strictEqual(pics(c),1,'herb card has its picture');assert.strictEqual(kSvg(c),0,'herb card has no item category icon');assert(/class="go[^"]*"[\s\S]*?href="#i-/.test(c),'start button keeps its action icon');}
console.log('itemicon ok');
