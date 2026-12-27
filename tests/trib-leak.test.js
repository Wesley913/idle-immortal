// 突破演出（0.07.73 起整段在動作視窗裡）不先說出結果：播放中血條、靈氣只走到演到的那一雷，沒有彈出視窗；演完結局 2 秒才跳結果，訊息等關掉才出來；底部那條的字不分成敗；演出時頁面變暗、只有「略過」按得到
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const cls=()=>{const c=new Set();return {toggle:(k,on)=>on?c.add(k):c.delete(k),add:k=>c.add(k),remove:k=>c.delete(k),contains:k=>c.has(k)};};
const els={},anim=[];let clk,q=[],now=1e6;global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:false})};global.matchMedia=window.matchMedia;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},classList:cls(),querySelectorAll:()=>[],animate:(k,o)=>anim.push([i,o])}),querySelectorAll:()=>[],addEventListener:(t,f)=>{if(t==='click')clk=f}};
let W=320;global.Image=function(){Object.defineProperty(this,'naturalWidth',{get:()=>W});this.naturalHeight=180;};global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};global.requestAnimationFrame=()=>1;Date.now=()=>now;Object.defineProperty(global,'performance',{value:{now:()=>now},configurable:true});
global.setTimeout=(f,ms)=>{q.push({f,t:now+(ms||0)});return q.length;};global.clearTimeout=i=>{if(q[i-1])q[i-1].f=null;};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={UP,live,petScene,get bk(){return bk},get bkPlaying(){return bkPlaying},get bkHold(){return bkHold},locName,'));
const d=window.__dbg,S=d.S,R=Math.random,go=x=>clk({target:{closest:q=>q.includes('bkSkip')&&x.a!=='bkSkip'?null:({dataset:x})}}),run=ms=>{const e=now+ms;for(;;){const n=q.filter(x=>x.f&&x.t<=e).sort((a,b)=>a.t-b.t)[0];if(!n)break;now=n.t;const f=n.f;n.f=null;f();}now=e;};
if(d.gate)go({a:'gEnter'});
const start=(r,rnd)=>{Object.assign(S,{realm:r,layer:10,bp:false});S.xp.meditate=1e12;S.xp.vit=1e9;S.eq.t='t8';S.en={j:100,q:100,s:100};S.hp=d.maxHp();S.qi=d.breakCost()*1.4;d.mats();S.act=null;go({tab:'meditate'});window.__TEST=0;d.UP.t0=0;anim.length=0;
  const seq=typeof rnd==='function'?rnd:()=>rnd;Math.random=seq;go({a:'break'});Math.random=R;};
['modal','toasts','run','bkcd','app'].forEach(i=>document.getElementById(i));
const hp=()=>parseFloat(els.enh.style.width),title=()=>(els.modal.innerHTML.match(/<h3>(.*?)<\/h3>/)||[])[1]||'',cap=()=>els.run.innerHTML.replace(/<[^>]+>/g,' '),dark=()=>els.app.classList.contains('trib');
// 成功：一雷一雷往下掉，結果出來前沒有視窗、沒有金光、沒有訊息，境界牌還是舊的
start(3,0);const b=d.bk;assert(b.res==='ok'&&S.realm===4&&b.strikes.length===7&&S.qi!==b.before.qi);
const hold=k=>{const s=k?b.strikes[k-1]:b.before;d.live();d.render();assert(Math.abs(hp()-s.hp/b.before.mh*100)<.01,'血 '+k);assert.strictEqual(els.qi.innerHTML.replace(/<[^>]+>/g,''),d.fmt(s.qi),'靈氣 '+k);
  assert(d.bkPlaying&&dark()&&!d.UP.t0&&!els.modal.innerHTML&&els.toasts.innerHTML===''&&!els.seal.innerHTML.includes('化神')&&d.petScene()==='trib'&&d.locName()==='高山','還沒說出結果 '+k);assert(k?cap().includes('第 '+k+' / 7 道天雷')&&cap().includes('生命 −'):cap().includes('天劫降臨'),'底部那條 '+cap());};
hold(0);assert(els.bkcd.innerHTML.includes('3'));run(3000);assert(!els.bkcd.innerHTML);hold(0);run(1200);for(let k=1;k<=7;k++){hold(k);
  if(k===2){const a=JSON.stringify(S.act),t=els.panel.innerHTML;go({tab:'gather'});go({a:'closeModal'});assert(d.bkHold&&JSON.stringify(S.act)===a&&els.panel.innerHTML===t,'演出中其他按鈕不動');}
  if(k<7)run(1300);}
assert.strictEqual(anim.length,b.strikes.filter(s=>!s.sh).length,'擋不住的才晃');
run(1400);assert(!d.bkPlaying&&d.bkHold&&d.petScene()==='trib'&&!els.modal.innerHTML&&els.seal.innerHTML.includes('化神')&&cap().includes('突破成功'),'先演結局');
run(2200);assert(title().includes('突破成功')&&els.modal.classList.contains('low')&&els.toasts.innerHTML==='','再跳結果，訊息還在等');
go({a:'closeModal'});assert(!d.bkHold&&!dark()&&!els.modal.classList.contains('low')&&els.toasts.innerHTML.includes('突破成功')&&d.petScene()!=='trib','關掉就回洞府');
// 沒過；略過直接看結果，再關掉；略過之後不會再跳一次
{let i=0;start(4,()=>i++<9?0:.999);}assert(d.bk.res==='roll'&&!title()&&cap().includes('天劫降臨'));run(3000);go({a:'bkSkip'});assert(title().includes('突破失敗')&&!d.bkPlaying);go({a:'closeModal'});run(9e4);assert(!title()&&!dark());
// 結局演到一半也能略過
start(4,0);run(3000+1200+1300*8+1400+300);assert(!d.bkPlaying&&!title(),'結局中 '+cap());go({a:'bkSkip'});assert(title().includes('突破成功'));go({a:'closeModal'});run(9e4);assert(!title());
// 場景：前三次原野、中間三次高山、最後兩次空中（Wesley）
for(let r=0;r<8;r++){start(r,0);assert.strictEqual(d.locName(),r<3?'原野':r<6?'高山':'空中','場景 '+r);go({a:'bkSkip'});go({a:'closeModal'});}
// 煉氣升築基：沒有天雷也不倒數，成功和失敗開場一模一樣
start(0,0);const t1=els.run.innerHTML;assert(d.bk.res==='ok'&&!els.bkcd.innerHTML&&cap().includes('衝擊瓶頸'));run(9000);assert(title().includes('突破成功'));go({a:'closeModal'});start(0,.999);assert(d.bk.res==='roll');assert.strictEqual(els.run.innerHTML,t1);
// 0.08.28 圖沒讀齊就一直等、不倒數；讀齊才從三開始數；等不下去可以略過
go({a:'bkSkip'});go({a:'closeModal'});W=0;start(3,0);assert(cap().includes('資源讀取中 0 / ')&&!els.bkcd.innerHTML,'先讀取 '+cap());run(6e4);assert(cap().includes('連線不穩')&&!els.bkcd.innerHTML&&d.bkPlaying,'一直等 '+cap());
W=320;run(150);assert(els.bkcd.innerHTML.includes('3')&&cap().includes('天劫降臨'),'讀齊才倒數');run(2800);assert(els.bkcd.innerHTML.includes('1')&&!cap().includes('道天雷'));run(1500);assert(!els.bkcd.innerHTML&&cap().includes('第 1 / 7'),cap());go({a:'bkSkip'});go({a:'closeModal'});
// 0.08.55 結果頁可直接做分享卡：演出先收乾淨
global.Image=global.Image||class{};start(3,0);run(2e4);assert(els.modal.innerHTML.includes('data-a="shCard"'));go({a:'shCard'});assert(!d.bkHold&&!dark()&&els.modal.innerHTML.includes('分享卡')&&!els.modal.classList.contains('low'));go({a:'closeModal'});
W=0;start(3,0);run(2e4);go({a:'bkSkip'});assert(title().includes('突破成功'));go({a:'closeModal'});W=320;run(9e4);assert(!title()&&!dark());
console.log('trib-leak ok');
