const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S;
// 底圖：荒山～靈泉是石窟，雲霧山莊起換成雅緻居所，太虛洞天起換成仙宮
for(let t=0;t<9;t++){S.dt=t;assert.strictEqual(d.rmBase().n,t<3?'room-dongfu':t<6?'room-dongfu2':'room-dongfu3','base '+t);}
assert(fs.existsSync(require('path').join(__dirname,'..','img','room-dongfu3.webp')),'stage 3 image');
assert(fs.existsSync(require('path').join(__dirname,'..','img','room-dongfu2.webp')),'stage 2 image');
assert(fs.existsSync(require('path').join(__dirname,'..','img','dongfu-props.webp')),'props atlas');
// 擺件：各階不同，雲霧山莊只換底圖
const P=t=>{S.dt=t;return d.dfProps().join();};
assert.strictEqual(P(0),'bowl');assert.strictEqual(P(1),'bamboo');assert.strictEqual(P(2),'bamboo,spring');assert.strictEqual(P(3),'');
assert.strictEqual(P(4),'crystal');assert.strictEqual(P(5),'crystal,crane');
assert.strictEqual(P(6),'');assert.strictEqual(P(7),'armil');assert.strictEqual(P(8),'armil,lotus');
for(const n of ['bowl','bamboo','spring','crystal','crane','rack','sword','armil','lotus'])assert(d.DFP[n]&&d.DFP[n][2]>0,'sprite '+n);
for(const n in d.DFP_AT)assert(d.DFP[n],'placed sprite exists '+n);
// 擺件落在鏡頭看得到的地板帶（y 58–154 之間落地）
for(const n in d.DFP_AT){const [x,b]=d.DFP_AT[n];assert(b>100&&b<=156&&x>=0&&x+d.DFP[n][2]<=320,'in frame '+n);}
// 劍：演武場等級 0 沒有，有等級 1 把，四成 2 把，八成 3 把
S.dt=0;const sw=v=>{S.up.dojo=v;return d.dfSwords();};
assert.strictEqual(sw(0),0);assert.strictEqual(sw(1),1);assert.strictEqual(sw(4),2);assert.strictEqual(sw(8),3);assert.strictEqual(sw(10),3);
console.log('dongfu-look ok');
