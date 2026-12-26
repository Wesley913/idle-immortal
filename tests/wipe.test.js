// 小抹布（0.08.29）：換新畫布、圖片換網址重抓、繪圖迴圈重開；存檔不動
global.Image=function(){this.naturalWidth=0;};const assert=require('assert');const {clk}=require('./load');const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
go({a:'gEnter'});go({a:'closeModal'});let raf=0,off=0,sw=[];global.requestAnimationFrame=()=>++raf;global.cancelAnimationFrame=()=>off++;
for(const i of ['pet','zmc']){const c=document.getElementById(i);c.cloneNode=()=>i+'新';c.replaceWith=n=>sw.push(n);}
const old=d.rmImg('zone0'),s0=JSON.stringify([S.act,S.realm,S.layer,S.stones]);raf=0;go({a:'wipe'});
assert.deepStrictEqual(sw,['pet新','zmc新']);assert(raf===1&&off===1,'先停掉舊迴圈再開一個');assert(d.rmImg('zone0')!==old&&/[?&]c=1$/.test(d.rmImg('zone0').src),d.rmImg('zone0').src);
assert.strictEqual(JSON.stringify([S.act,S.realm,S.layer,S.stones]),s0);console.log('wipe ok');
