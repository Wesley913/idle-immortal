// 動作視窗全螢幕（0.08.01）：按放大鏡放大（0.08.40，單點不放大）、點一下或返回縮回；連點兩下照樣進靜室；引導、開場、突破中不放大；放大倍數是整數、放得下、手機直拿轉橫
const assert=require('assert');const {els,clk}=require('./load');const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
let late=[];global.setTimeout=(f,ms)=>{if(ms===300)late.push(f);return 0;};const run=()=>{const l=late;late=[];l.forEach(f=>f());};
const pet=els.pet||document.getElementById('pet'),zmc=document.getElementById('zmc');let n=0;zmc.getContext=()=>({drawImage(a){assert.strictEqual(a,pet);n++;}});
let coarse=true;global.innerWidth=393;global.innerHeight=852;global.devicePixelRatio=3;global.matchMedia=q=>({matches:/orientation/.test(q)&&coarse&&innerHeight>innerWidth&&innerWidth<740});
d.zmSet(true);assert(!d.zm,'開場頁不放大');go({a:'gEnter'});go({a:'closeModal'});
// 單點不放大；放大鏡才放大；放大後點一下縮回；返回也縮回
let t=Date.now();Date.now=()=>t;const tap=()=>{go({a:'hrTap'});};
tap();run();assert(!d.zm&&!d.hr&&n===0,'單點不放大');go({a:'zoom'});assert(d.zm&&els.zm.hidden===false&&n===1&&!d.hr);t+=2000;tap();assert(d.zm,'先等是不是連點');run();assert(!d.zm&&els.zm.hidden===true&&!d.hr);
go({a:'zoom'});assert(d.zm&&d.backStep()&&!d.zm&&!d.hr,'返回縮回');assert(!d.backStep(),'沒有多攔一次');
// 倍數：一格（160×96 格）是實體像素的整數倍、整張放得下、再大一級就放不下；轉橫後靠齊實體像素
const px=v=>parseFloat(v),near=(a,m)=>assert(Math.abs(a-Math.round(a))<1e-6,m+' '+a);
for(const [W,H,D,touch,k,rot] of [[393,852,3,1,12,1],[412,915,2.625,1,11,1],[360,780,3,1,11,1],[852,393,3,1,12,0],[820,1180,2,1,10,0],[1280,800,1,0,8,0],[400,700,1,0,2,0]]){
  innerWidth=W;innerHeight=H;devicePixelRatio=D;coarse=!!touch;d.zmFit();const s=zmc.style,w=px(s.width),h=px(s.height),tag=[W,H,D].join();
  assert.strictEqual(Math.round(w*D/160*1e6)/1e6,k,tag);assert(Math.abs(w/h-5/3)<1e-9);assert.strictEqual(s.transform,rot?'rotate(90deg)':'',tag);
  const cx=px(s.left)+w/2,cy=px(s.top)+h/2,[a,b]=rot?[h,w]:[w,h],L=cx-a/2,T=cy-b/2;assert(L>=-1&&T>=-1&&L+a<=W+1&&T+b<=H+1,tag+' 超出');near(L*D,tag);near(T*D,tag);assert(Math.abs(cx-W/2)<=1&&Math.abs(cy-H/2)<=1,tag+' 置中');
  const [A,B]=rot?[H,W]:[W,H];assert((k+1)*160/D>A||(k+1)*96/D>B,tag+' 還能更大');}
// 連點兩下：放大前、放大後都進靜室，不會先放大
t+=2000;tap();t+=150;tap();run();assert(d.hr&&!d.zm,'連點進靜室');go({a:'hrX'});assert(!d.hr);
d.zmSet(true);t+=2000;tap();t+=150;tap();run();assert(d.hr,'放大時連點也進靜室');d.zmSet(false);go({a:'hrX'});
// 真全螢幕（0.08.20）：放大時要求、縮回時離開；系統先離開就跟著縮回；要求被拒照樣放大；還沒進去就縮回，進去後馬上離開
{const D=document,E=D.documentElement;let q=0,x=0,no=false;D.fullscreenElement=null;E.requestFullscreen=()=>{q++;return no?Promise.reject(new Error('no')):Promise.resolve();};D.exitFullscreen=()=>{x++;return Promise.resolve();};
d.zmSet(true);assert(q===1&&x===0);D.fullscreenElement=E;d.zmSet(false);assert(q===1&&x===1);D.fullscreenElement=null;
d.zmSet(true);d.zmSet(false);assert(q===2&&x===1);no=true;d.zmSet(true);assert(d.zm&&q===3);d.zmSet(false);}
console.log('zoom ok');
