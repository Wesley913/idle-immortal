// 0.08.43 繪圖迴圈丟例外後照樣繼續；60 秒沒用的圖會放掉，人物大圖 15 秒，歷練中妖獸圖不放
global.Image=function(){this.naturalWidth=0;};const assert=require('assert');const {clk,els}=require('./load'),d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
go({a:'gEnter'});go({a:'closeModal'});
let next=null,now=Date.now();Date.now=()=>now;global.requestAnimationFrame=f=>{next=f;return 1;};global.cancelAnimationFrame=()=>{};console.error=()=>{};
const pet=document.getElementById('pet');pet.cloneNode=()=>pet;document.getElementById('zmc').cloneNode=()=>0;pet.replaceWith=els.zmc.replaceWith=()=>{};go({a:'wipe'});
let n=0;Object.defineProperty(pet,'getContext',{get(){n++;throw Error('no memory');}});
const step=ms=>{now+=ms;const f=next;next=null;f();assert(next,'下一格一定排好');};
step(50);assert.strictEqual(n,1,'畫了一次、出錯');step(50);assert.strictEqual(n,1,'一秒內不重試');step(1100);assert.strictEqual(n,2,'之後自己重畫');
const load=k=>{const i=d.rmImg(k);i.naturalWidth=9;i.onload();};
['zone0','boss-wolf','tz-h3'].forEach(load);S.act=null;now+=20000;d.hdSweep();assert(d.rmIm['zone0']&&d.rmIm['boss-wolf']&&!d.rmIm['tz-h3']);
S.act={t:'combat',z:0,prog:0};now+=30000;d.rmImg('zone0');now+=31000;d.hdSweep();assert(d.rmIm['zone0'],'還在用的不放');assert(d.rmIm['boss-wolf'],'歷練中妖獸圖不放');
S.act=null;now+=61000;d.hdSweep();assert(!d.rmIm['zone0']&&!d.rmIm['boss-wolf']);
console.log('frame ok');
