// 分享遊戲（0.08.51）：設定→關於有 QR 與網址，圖形內嵌、不連外部服務；其他分頁沒有
const assert=require('assert');const {els,clk}=require('./load');
const fs=require('fs'),js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
assert(js.includes("QR_URL='https://wesley913.github.io/idle-immortal/'"));
const q=js.match(/,QR='(<svg.*?<\/svg>)';/)[1];assert(/fill="#fff"/.test(q)&&!/href|url\(/.test(q));
const d=window.__dbg;if(d.gate)clk({target:{closest:()=>({dataset:{a:'gEnter'}})}});
assert(d.setPanel,'setPanel');d.sub.set='關於';let h=d.setPanel();assert(h.includes(q)&&h.includes('>https://wesley913.github.io/idle-immortal/</p>'));
d.sub.set='一般';assert(!d.setPanel().includes(q));
for(const x of ['分享遊戲','讓朋友用手機掃一下，就能直接開始玩。','遊戲網址 QR 碼'])assert(!/[一-鿿]/.test(d.trEN(x)),x);
console.log('shareqr ok');
// 分享卡（0.08.53）：設定與回憶大圖都有鈕；圖沒載到時顯示重試說明而不是卡住
d.sub.set='關於';assert(d.setPanel().includes('data-a="shCard"'));
d.S.mm={9:0};const go=x=>clk({target:{closest:()=>({dataset:x})}});go({a:'mem',i:'9'});assert(/data-a="shCard" data-i="9"/.test(els.modal.innerHTML));
global.Image=class{set src(v){this.s=v;setImmediate(()=>this.onerror(new Error('x')))}};
go({a:'shCard',i:'9'});assert(els.modal.innerHTML.includes('製作中'));
setTimeout(()=>{assert(els.shB.innerHTML.includes('再試一次'));for(const x of ['做一張境界分享卡','做成分享卡','分享卡','製作中……','分享','長按圖片也能存到手機。','掃一下開始修仙','分享卡做不出來，請確認網路後再試一次。'])assert(!/[一-鿿]/.test(d.trEN(x)),x);console.log('sharecard ok');},50);
