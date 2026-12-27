// 三魂圖示（0.08.49）：沒開放不顯示；開放後灰色靜止，輪轉中才加 on，停了就拿掉
const assert=require('assert');const {els,clk}=require('./load');const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
if(d.gate)go({a:'gEnter'});document.getElementById('hnr');d.render();assert.strictEqual(els.hnr.hidden,true);
S.realm=3;S.ul.hun=true;d.render();assert(els.hnr.hidden===false&&els.hnr.className==='hnr');
S.hun.on=1;d.render();assert.strictEqual(els.hnr.className,'hnr on');S.hun.on=0;d.render();assert.strictEqual(els.hnr.className,'hnr');
console.log('hunicon ok');
