// 圖片載入：卡住 8 秒另抓一次、先到的先用；失敗 3 秒後重試；畫面在等的圖超過 2.5 秒才提示，載到就消失
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const a=h.indexOf('const rmT={}'),code=h.slice(a,h.indexOf('\n',h.indexOf('netTip=',a))).replace(/;\/\/.*$/,';');assert(a>0);
let now=0,tm=[],made=[];const navigator={onLine:true};
function Image(){this.naturalWidth=0;made.push(this);}
const mk=new Function('vNow','setTimeout','Image','navigator','HERO','VERSION','rmIm',code+';return {rmT,rmImg,netTip};');
const im={},d=mk(()=>now,(f,ms)=>tm.push([now+ms,f]),Image,navigator,()=>'tz','9',im);
const to=t=>{now=t;tm.filter(x=>x[0]<=now).forEach(x=>{tm.splice(tm.indexOf(x),1);x[1]();});},ok=i=>{i.naturalWidth=9;i.onload();};
const one=d.rmImg('zone3');assert.strictEqual(one.src,'img/zone3.webp');to(2000);d.rmImg('zone3');assert.strictEqual(d.netTip(),'');
to(3000);assert.strictEqual(d.rmImg('zone3'),one);assert.strictEqual(d.netTip(),'［跨界通訊丟失，正在重新連線...］');
to(8000);const two=d.rmImg('zone3');assert(two!==one&&two.src==='img/zone3.webp?r=1');assert.strictEqual(d.netTip(),'連線不穩，圖片重試中…');
ok(one);assert.strictEqual(d.rmImg('zone3'),one,'the first request may still win');assert.strictEqual(d.netTip(),'');
ok(two);two.onerror();to(60000);assert.strictEqual(d.rmImg('zone3'),one,'a late duplicate changes nothing');
const bad=d.rmImg('mob-wolf');bad.onerror();to(63000);const b2=d.rmImg('mob-wolf');assert(b2!==bad&&b2.src==='img/mob-wolf.webp?v=9');assert.strictEqual(d.netTip(),'連線不穩，圖片重試中…');
to(65000);assert.strictEqual(d.netTip(),'','images nobody is waiting for stay quiet');
console.log('imgload ok');
