// 金身在亮場景：山水主題且天尊周圍底色亮時，金身改成深金色金像（深琥珀描邊、露出原本衣服、琥珀色光點）；暗場景、賽博、灰階照舊
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let rec=[],lum=230;
const ctx=()=>{const st={};return new Proxy(st,{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):k==='getImageData'?(x,y,w,hh)=>({data:new Uint8ClampedArray(Math.max(4,w*hh*4)).fill(lum)}):k==='fillRect'?()=>rec.push(t.fillStyle):k==='drawImage'?(...a)=>rec.push('img',a):()=>{},set:(t,k,v)=>{t[k]=v;return true}});};
const cv=()=>({width:384,height:288,style:{},getContext:ctx});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:false})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
let now=1e12;Date.now=()=>now;
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={setTheme:v=>{theme=v},drawUp,upFx,UP,RM,'));
const d=window.__dbg;d.RM.spr={x:146,y:81,face:1,sx:69,img:'px-tz'};d.RM.cx=116;
const run=(th,L)=>{d.setTheme(th);lum=L;d.upFx();rec=[];now+=300;d.drawUp(cv(),true,now);return rec;};
let r=run('shan',230);assert(r.includes('#8a4a00')&&r.includes('#f2a412')&&!r.includes('#fff3c4'),'bright 山水 scene uses the gold statue '+[...new Set(r)]);
r=run('shan',40);assert(r.includes('#fff3c4')&&r.includes('#ffc93c')&&!r.includes('#8a4a00'),'dark scene keeps the pale gold');
r=run('cyber',230);assert(r.includes('#fff3c4')&&!r.includes('#8a4a00'),'cyber unchanged');
// 暗場景、賽博、灰階也要露出本人：四層描邊之後、泛金之前，各蓋一張（共 1 光暈＋4 描邊＋1 本人＋1 泛金＋1 光點）
for(const th of ['shan','cyber','gray'])assert(run(th,40).filter(a=>Array.isArray(a)&&a.length===3&&a[0]===d.UP.o).length===1,th+': the body shows through the outline');
assert(run('gray',40).includes('#808080')&&!run('shan',40).includes('#808080'),'gray: the body stays black and white');
// 時間還是約 1.2 秒
assert(d.UP.t0>0);now+=800;d.drawUp(cv(),true,now);assert(d.UP.t0>0,'still playing at 1.1s');now+=200;d.drawUp(cv(),true,now);assert(d.UP.t0===0,'done by 1.3s');
// 戰鬥動作圖寬 104 格：金光要取整格，並往左多 15 格
d.RM.spr={x:40,y:81,face:1,sx:208,w:104,ox:15,img:'px-tz-act'};d.RM.cx=10;r=run('shan',40);assert(r.some(a=>Array.isArray(a)&&a[1]===208&&a[3]===104&&a[5]===-15),'glow traces the action pose');
// 山水的金色字調深
assert(/--gold-a:#8a6414/.test(h),'山水 gold-a darker');
console.log('gold light ok');
