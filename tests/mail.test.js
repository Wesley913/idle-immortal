// 信箱（0.07.68）：開放新功能寄信不跳視窗；只在日誌閃過的功能也有信；離線開放的收得到；舊存檔已開放的算讀過；每封信都到得了地方
const assert=require('assert');const {js,els,clk}=require('./load');const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}}),P=()=>els.panel.innerHTML,M=()=>d.moHtml();
const MAIL=new Function('S','isOpen','hlLearned','qgRk','QG_RK','TOP','RT_L','return '+js.match(/const MAIL=(\{[\s\S]*?\n.*\]\});/)[1]),names=Object.keys(MAIL({}));
// 境界開放的每一項都有信
const UN=[...js.match(/const UNLOCK=\[[\s\S]*?\]\];|const UNLOCK=[\s\S]*?\n\/\//)[0].matchAll(/\['([a-z]+)','/g)].map(m=>m[1]);assert.strictEqual(UN.length,11);for(const k of UN)assert(names.includes(k),k+' 沒有信');
go({tab:'mail'});assert(P().includes('天意未至')&&P().includes('天道信箱')&&P().includes('天意如此這般'));assert(els.mlb.hidden);assert(M().includes('data-tab="mail"'));
// 開放：信封出現、「更多」有數字，打開就讀過、標「新」，離開再回來就不標
go({tab:'meditate'});d.S.layer=3;d.advance(500);go({tab:'meditate'});assert(!(els.modal||{}).innerHTML,'不跳視窗');assert(!els.mlb.hidden&&/>1<\/em>/.test(els.mlb.innerHTML));assert(/未讀 1/.test(M())&&els.tabs.innerHTML.includes('有新消息'));
go({tab:'mail'});assert(els.mlb.hidden&&/採集<\/span><span class="tag hi">新/.test(P())&&!/未讀/.test(M()));go({tab:'mail'});assert(/>新</.test(P()),'還在這頁就留著');go({tab:'meditate'});go({tab:'mail'});assert(P().includes('靈草、礦材都從這裡來')&&!/>新</.test(P()));
// 離線時開放的（因果滿了、領悟神遊、重傷）回來也收得到；新的在上面
const S=d.S;go({tab:'meditate'});d.setT(d.newT());S.yg=60;S.hurt=1;S.qg={w:1};S.hl={0:1};d.advance(500);d.setT(null);go({tab:'meditate'});for(const k of ['fate','heal','qd','wander'])assert.strictEqual(S.mail[k],1,k);
S.hl[1]=1;go({tab:'mail'});assert(P().indexOf('歸元術')<P().indexOf('仙緣')&&P().indexOf('仙緣')<P().indexOf('靈草、礦材'),'新的在上面');
// 全部的信：按了都到得了那一頁，沒有引導的那些也不會壞
Object.assign(S,{realm:8,layer:10,sa:1,so:['tl']});S.mx.wander={0:2e7};d.advance(500);go({tab:'mail'});for(const k of names)assert.strictEqual(S.mail[k],0,k);
for(const [k,t,g] of [['market','data-a="buyMk"|貨架'],['vit','data-g="煉體"'],['heal','data-g="治療"'],['wander','data-g="奇功"'],['sh','data-g="神通"'],['farm','靈田|種下'],['codex','完成度'],['rt','羅天大醮'],['pet','靈寵']]){go({tab:'mail'});go({a:'mailGo',i:k});assert(new RegExp(t).test(P())&&!P().includes('data-a="mailGo"'),k);}
// 存檔：收過的不再寄；沒有信箱的舊存檔，已開放的算讀過、之後的照寄；壞資料不會壞
let o=d.normalize(JSON.parse(JSON.stringify(S)));assert.deepStrictEqual(o.mail,S.mail);
o=d.normalize({ul:{gather:true,craft:true,market:true,codex:true,combat:true,vit:true},realm:1,layer:7,xp:{meditate:1e4}});assert.strictEqual(o.mail.vit,0);assert(o.mail.home===undefined);
for(const bad of [[],'x',5,null])assert(d.normalize({ul:{gather:true},realm:0,layer:4,mail:bad}).mail.gather===0);
console.log('mail ok');
