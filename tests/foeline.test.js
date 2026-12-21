// 0.06.35 場景妖獸描邊：收進圖鑑的小怪描 1 像素墨色邊（和主角同款）；整隻偏黑的提亮並描淡色邊；首領照舊金框、紫框；沒收集的黑影不描
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let col=[200,120,40];const fills=[];
const ctx=c=>new Proxy({c},{get:(t,k)=>{
  if(k==='getImageData')return (x,y,w,hh)=>{const d=new Uint8ClampedArray(w*hh*4);for(let yy=0;yy<hh;yy++)for(let xx=0;xx<w;xx++){const i=(yy*w+xx)*4;if(xx>=10&&xx<30&&yy>=8&&yy<38){d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255;}}return {data:d};};
  if(k==='putImageData')return (d)=>{t.c.put=d.data;};
  if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});
  return k in t?t[k]:()=>{};},set:(t,k,v)=>{if(k==='fillStyle')fills.push(v);t[k]=v;return true}});
const made=[],cv=()=>{const c={width:0,height:0,style:{}};c.getContext=()=>ctx(c);made.push(c);return c;};
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:false})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={ftPic,FT_PC,'));
const d=window.__dbg,run=(z,e,got)=>{for(const k in d.FT_PC)delete d.FT_PC[k];fills.length=0;made.length=0;const p=d.ftPic(z,e,got);return [p,made.find(c=>c.put).put];};
run(3,'mob',true);assert(fills.includes('#1d1a22'),'collected mob gets an ink outline');
run(3,'mob',false);assert(!fills.includes('#1d1a22')&&!fills.includes('#e8e2d6'),'shadow gets no outline');
run(3,'boss',true);assert(fills.includes('#d99a1c')&&!fills.includes('#1d1a22'),'boss keeps its gold frame');
col=[20,18,24];const [,px]=run(8,'mob',true);assert(fills.includes('#e8e2d6'),'dark monster gets a light outline');
const i=px.findIndex((v,j)=>j%4===3&&v===255)-3;assert.deepStrictEqual([px[i],px[i+1],px[i+2]],[32,29,38],'dark monster is lifted');
col=[200,120,40];
console.log('foeline ok');
