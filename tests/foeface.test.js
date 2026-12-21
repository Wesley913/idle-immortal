// 0.06.48 妖獸一律臉朝主角：codex.webp 裡臉朝右的格子（CX_FLIP）在圖鑑、區域卡、戰鬥小圖用 scaleX(-1)，歷練場景縮放時就左右翻；其他格子不動
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const tf=[];let last=null;
const ctx=c=>new Proxy({c},{get:(t,k)=>{
  if(k==='setTransform')return (...a)=>{last=a;};
  if(k==='drawImage')return (im,...a)=>{if(im&&im.src&&String(im.src).includes('codex'))tf.push(!!(last&&last[0]===-1));};
  if(k==='getImageData')return (x,y,w,hh)=>{const d=new Uint8ClampedArray(w*hh*4);for(let i=0;i<w*hh;i++){const xx=i%w,yy=(i/w)|0;if(xx>=10&&xx<30&&yy>=8&&yy<38){d[i*4]=200;d[i*4+3]=255;}}return {data:d};};
  if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});
  return k in t?t[k]:()=>{};},set:(t,k,v)=>{t[k]=v;return true}});
const cv=()=>{const c={width:0,height:0,style:{}};c.getContext=()=>ctx(c);return c;};
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:false})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={ftPic,cxIc,CX_FLIP,FOE_CX,'));
const d=window.__dbg,S=d.S;S.cl={i:{},m:{},p:{}};
const WANT=['fb0','fr0','foe1','fb4','fr4'];
assert.deepStrictEqual([...d.CX_FLIP].sort(),WANT.slice().sort(),'the five right-facing cells are listed');
for(let z=0;z<9;z++)for(const e of ['mob','boss','rare']){const id=d.FOE_CX[e]+z,fl=WANT.includes(id);
  const ic=d.cxIc(id,e);assert.strictEqual(ic.includes('scaleX(-1)'),fl,id+' small picture flip');
  tf.length=0;last=null;const p=d.ftPic(z,e,true);assert(p&&tf.length>0,id+' drawn from codex');
  assert.strictEqual(p.fl,fl,id+' scene flag');assert(tf.every(x=>x===fl),id+' scene drawn '+(fl?'mirrored':'as is'));}
// 其他小圖（道具、丹藥、靈寵）不翻
for(const id of ['h0','o3','p1','p1q2','pt0','fb1','fr8'])assert(!d.cxIc(id).includes('scaleX'),id+' not flipped');
console.log('foeface ok');
