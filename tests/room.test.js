// 靜室（0.07.74）：連點動作視窗兩下進去；閒聊、用道具、取用神通、看信、換樣貌都在裡面做；視同閉關——手上的事照做、不跳訊息，待滿一分鐘離開時一次列出收穫；台詞兩位主角都齊、都有英文
const assert=require('assert');const {js,els,clk}=require('./load');
const d=window.__dbg,S=d.S,go=(x,e)=>clk({target:{closest:()=>({dataset:x})},...e}),say=()=>els.hrq1.textContent,body=()=>els.hrb.innerHTML,G=id=>document.getElementById(id);
let now=1e12;Date.now=()=>now;G('hr').hidden=true;
if(d.gate)go({a:'gEnter'});Object.assign(S,{realm:3,layer:4,so:['tl','lc'],sa:1});S.sh.lc=2;for(const k of ['gather','craft','combat','market'])S.ul[k]=true;S.mail={};S.hp=d.maxHp();d.render();go({a:'closeModal'});
// 進場：點一下不會進去，連點兩下才進去；那封介紹信算讀過
assert.strictEqual(S.mail.hr,1,'有介紹信');go({a:'hrTap'});assert(!d.hr);go({a:'hrTap'});assert(d.hr&&!els.hr.hidden&&els.app.inert,'連點兩下進去');assert.strictEqual(S.mail.hr,0);
assert(d.HRL.tz.hi.includes(say())&&els.hr.innerHTML.includes('天尊')&&els.hrh.innerHTML.includes('元嬰期')&&/近況[^]*修行[^]*往事[^]*閒聊/.test(body()));
// 閒聊：近況看正在做的事與傷勢，往事看境界，修行說還缺什麼；閒聊不連續說同一句
go({a:'hrChat',i:'now'});assert.strictEqual(say(),d.HRL.tz.do.idle);S.hp=1;go({a:'hrChat',i:'now'});assert.strictEqual(say(),d.HRL.tz.do.hurt);S.hp=d.maxHp();
S.act={t:'combat',z:0,prog:0};go({a:'hrChat',i:'now'});assert.strictEqual(say(),d.HRL.tz.do.combat);d.start('meditate',0);go({a:'hrChat',i:'now'});assert.strictEqual(say(),d.HRL.tz.do.meditate);
go({a:'hrChat',i:'old'});assert.strictEqual(say(),d.HRL.tz.old[3]);S.qi=0;go({a:'hrChat',i:'aim'});assert(/^還差一點。不急。（靈氣差 /.test(say()),say());S.qi=1e15;go({a:'hrChat',i:'aim'});assert.strictEqual(say(),d.HRL.tz.aim[2]);S.qi=0;
for(let i=0,l='';i<40;i++){go({a:'hrChat',i:'say'});assert(say()!==l&&d.HRL.tz.say.includes(say()));l=say();}
// 點立繪：頭、臉、衣袖反應不同；點在人外面沒反應（幼年天尊：中線 470、眼睛 176、脖子 285）
G('hrt').getBoundingClientRect=()=>({left:0,top:0,width:880,height:1180});S.look=0;const at=(x,y)=>go({a:'hrPoke'},{clientX:x+8,clientY:y+14});
at(470,100);assert(d.HRL.tz.tap[0].includes(say()));at(470,230);assert(d.HRL.tz.tap[1].includes(say()));at(300,600);assert(d.HRL.tz.tap[2].includes(say()));{const l=say();at(820,600);assert.strictEqual(say(),l);}S.look=null;
// 道具：只列能用的，用了會少、她會說話；用完就從清單消失
Object.assign(S.inv,{h0:5,w0:1,p1:1});S.hp=10;go({a:'hrTab',i:'bag'});assert(body().includes('data-a="eat" data-i="p1"')&&!/data-i="(h0|w0)"/.test(body()));go({a:'eat',i:'p1'});assert(S.hp>10&&!S.inv.p1&&say()===d.HRL.tz.use[0]&&!body().includes('data-i="p1"'));
// 神通：開關與取用（按一次用一顆）都在這裡
go({a:'hrTab',i:'sh'});assert(/文曲[^]*貪狼/.test(body())&&!body().includes('破軍'));go({a:'sh',i:'tl'});assert(S.sh.tl===1&&say()===d.HRL.tz.star[0]);go({a:'sh',i:'tl'});assert.strictEqual(say(),d.HRL.tz.star[1]);
S.qi=0;go({a:'pip',i:'lc'});assert(S.sh.lc===1&&S.qi>0&&say()===d.HRL.tz.star[2]);
// 信：打開就讀過；同一顆鈕再按一次回到閒聊；樣貌只有一列縮圖
S.realm=4;d.render();assert(S.mail.b4===1&&/<em/.test(els.hrsr.innerHTML));go({a:'hrTab',i:'mail'});assert(body().includes('化神之日')&&S.mail.b4===0&&!body().includes('data-i="hr"'));go({a:'hrTab',i:'mail'});assert.strictEqual(d.hr.m,'talk');go({a:'hrTab',i:'look'});assert(/class="looks/.test(body())&&!/id="tz"/.test(body()));go({a:'look',i:'0'});assert(S.look===0&&say()===d.HRL.tz.look);S.look=null;S.realm=3;
// 0.07.82 開著頁面時，點頁面外（立繪、✕）先收起那一頁，不摸頭也不離開；頁面裡、圓鈕、視窗照常。說明視窗點外面＝按它的關閉鈕
{const out=x=>clk({target:{closest:q=>/#hrp/.test(q)?null:{dataset:x}},clientX:478,clientY:114});go({a:'hrTab',i:'sh'});const l=say();out({a:'hrPoke'});assert(d.hr.m==='talk'&&say()===l,'先收頁面、不說話');
 go({a:'hrTab',i:'bag'});assert(els.hrh.innerHTML.includes('收起這一頁'));out({a:'hrX'});assert(d.hr&&d.hr.m==='talk'&&els.hrh.innerHTML.includes('離開靜室'),'✕ 先收頁面');
 let n=0;const m={id:'modal',querySelector:()=>({click(){n++;}})};clk({target:m});assert.strictEqual(n,1,'點視窗外');clk({target:{id:'modal',querySelector:()=>null}});}
// 閉關：收穫記進這次的帳，離開時一次列出；不到一分鐘不列
S.qi=0;S.log.length=0;d.setT(d.hr.t);d.advance(120000);d.setT(null);assert(d.hr.t.qi>0);now+=125000;go({a:'hrX'});assert(!d.hr&&els.hr.hidden&&!els.app.inert);assert(/閉關歸來[^]*靜室閉關 2 分鐘/.test(els.modal.innerHTML)&&!els.modal.innerHTML.includes('最多結算'),els.modal.innerHTML.slice(0,300));go({a:'closeModal'});
go({a:'hrTap'});now+=1000;go({a:'hrTap'});if(!d.hr)go({a:'hrTap'});assert(d.hr);now+=5000;go({a:'hrX'});assert(!els.modal.innerHTML,'不到一分鐘不列');
// 立繪會動：說話、被點時只換表情；用神通時連同起風、浮起來；過三秒多回到平常
const sim=(o,t)=>{for(let i=0;i<t*30;i++)d.tzSim(o,1/30);return o.s;},mk=soft=>({hero:'tz-child',s:{wind:0,lift:0,yaw:0,pitch:0,lid:0,glow:0,nod:0,mood:0},T:0,cast:0,look:9,bl:99,nx:2,face:0,fc:1,soft,m:[]});
{const a=mk(true),b=mk(false);sim(a,1);sim(b,1);assert(a.T>.9&&a.face===2&&a.s.mood>.9&&a.s.lift<.01&&a.s.wind<.01,'只換表情');assert(b.s.mood>.9&&b.s.lift>20&&b.s.wind>.5,'起風');sim(a,4);assert(a.s.mood<.05);}
// 時鐘那一圈：在靜室時把帳接進來，離開太久也不另外跳閉關歸來
assert(/const H=hr&&hr\.t;/.test(js)&&js.includes('T=H||newT()')&&js.includes('if(!H)awayDone(')&&js.includes('else{T=H;advance(dt);T=null;}'));
// 從信裡過去；在信裡按別的「去看看」會先離開靜室
go({tab:'mail'});go({a:'mailGo',i:'hr'});assert(d.hr);go({a:'mailGo',i:'sh'});assert(!d.hr&&els.panel.innerHTML.includes('北斗七星'));
// 兩位主角的台詞一樣齊，每一句都有英文、沒有漏掉的中文字
const fl=o=>typeof o==='string'?[o]:Object.values(o).flatMap(fl),sh=o=>typeof o==='string'?1:Array.isArray(o)?o.length:Object.keys(o).join();
for(const k in d.HRL.tz)if(k!=='say')assert.deepStrictEqual(sh(d.HRL.tz[k]),sh(d.HRL.xm[k]),k);
for(const h of ['tz','xm']){assert.strictEqual(d.HRL[h].old.length,9);assert.strictEqual(d.HRL[h].hi.length,4);for(const x of fl(d.HRL[h]))assert(!/[一-鿿]/.test(d.trEN(x)),x+' → '+d.trEN(x));}
S.hero='xm';d.hrOpen();assert(d.HRL.xm.hi.includes(say())&&els.hr.innerHTML.includes('玄命'));d.hrClose(1);
console.log('room ok');
