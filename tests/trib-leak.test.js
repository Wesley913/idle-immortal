// 突破演出不先說出結果（0.07.72）：播放中血條、靈氣只走到演到的那一雷；金光與訊息等關掉結果視窗才出來；開場標題不分成敗
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const els={},anim=[];let clk,q=[],now=1e6;global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:false})};global.matchMedia=window.matchMedia;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[],animate:(k,o)=>anim.push([i,o])}),querySelectorAll:()=>[],addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};global.requestAnimationFrame=()=>1;Date.now=()=>now;Object.defineProperty(global,'performance',{value:{now:()=>now},configurable:true});
global.setTimeout=(f,ms)=>{q.push({f,t:now+(ms||0)});return q.length;};global.clearTimeout=i=>{if(q[i-1])q[i-1].f=null;};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={UP,live,petScene,get bk(){return bk},get bkPlaying(){return bkPlaying},'));
const d=window.__dbg,S=d.S,R=Math.random,go=x=>clk({target:{closest:()=>({dataset:x})}}),run=ms=>{const e=now+ms;for(;;){const n=q.filter(x=>x.f&&x.t<=e).sort((a,b)=>a.t-b.t)[0];if(!n)break;now=n.t;const f=n.f;n.f=null;f();}now=e;};
if(d.gate)go({a:'gEnter'});
const start=(r,rnd)=>{Object.assign(S,{realm:r,layer:10,bp:false});S.xp.meditate=1e12;S.xp.vit=1e9;S.eq.t='t8';S.en={j:100,q:100,s:100};S.hp=d.maxHp();S.qi=d.breakCost()*1.4;d.mats();S.act=null;go({tab:'meditate'});window.__TEST=0;d.UP.t0=0;anim.length=0;
  const seq=typeof rnd==='function'?rnd:()=>rnd;Math.random=seq;go({a:'break'});Math.random=R;};
const hp=()=>parseFloat(els.enh.style.width),title=()=>els.modal.innerHTML.match(/<h3>(.*?)<\/h3>/)[1];
// 成功：一雷一雷往下掉，結果出來前沒有金光、沒有訊息，境界牌還是舊的
start(3,0);const b=d.bk;assert(b.res==='ok'&&S.realm===4&&b.strikes.length===7&&S.qi!==b.before.qi);
const hold=k=>{const s=k?b.strikes[k-1]:b.before;d.live();d.render();assert(Math.abs(hp()-s.hp/b.before.mh*100)<.01,'血 '+k);assert.strictEqual(els.qi.innerHTML.replace(/<[^>]+>/g,''),d.fmt(s.qi),'靈氣 '+k);
  assert(d.bkPlaying&&!d.UP.t0&&els.toasts.innerHTML===''&&!els.seal.innerHTML.includes('化神')&&d.petScene()==='meditate','還沒說出結果 '+k);};
hold(0);run(3000);hold(0);run(1200);for(let k=1;k<=7;k++){hold(k);assert.strictEqual(anim.filter(a=>a[1].pseudoElement).length,k,'每一雷閃一次');if(k<7)run(1300);}
assert.strictEqual(anim.filter(a=>!a[1].pseudoElement).length,b.strikes.filter(s=>!s.sh).length,'擋不住的才晃');
run(1400);assert(title().includes('突破成功')&&!d.bkPlaying&&!d.UP.t0&&els.toasts.innerHTML==='','結果視窗開著：金光和訊息還在等');assert(els.seal.innerHTML.includes('化神'));
go({a:'closeModal'});assert(d.UP.t0>0&&els.toasts.innerHTML.includes('突破成功'),'關掉才放金光、跳訊息');d.UP.t0=0;go({a:'closeModal'});assert(!d.UP.t0,'只放一次');
// 沒過：不放金光；略過直接看結果，再關掉
{let i=0;start(4,()=>i++<9?0:.999);}assert(d.bk.res==='roll'&&title()==='天劫降臨');run(3000);go({a:'bkSkip'});assert(title().includes('突破失敗'));go({a:'closeModal'});assert(!d.UP.t0);
// 煉氣升築基：成功和失敗開場一模一樣
start(0,0);const t1=els.modal.innerHTML;assert(d.bk.res==='ok');run(9000);assert(title().includes('突破成功'));go({a:'closeModal'});start(0,.999);assert(d.bk.res==='roll');assert.strictEqual(els.modal.innerHTML,t1);
console.log('trib-leak ok');
