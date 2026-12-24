// 洞府鈕的靈寵提醒：飽食度低於 25「餓」、布袋放不進乾坤袋「滿」
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
const H=3600e3,store={wendao_dongfu_v1:JSON.stringify({xp:{meditate:0},t:Date.now()})};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.setInterval=()=>{};eval(js);
const S=window.__dbg.S,bar=()=>{clk({target:{closest:()=>({dataset:{tab:'char'}})}});return window.__dbg.moHtml();};
S.ul={gather:true,home:true,craft:true,combat:true,farm:true,pet:true};
const hungry='靈寵餓了',full='靈寵的小布袋還有東西';
assert(!bar().includes(hungry),'no pet, no alert');
Object.assign(S.pet,{cur:0,fz:Date.now()+12*H,f12:1,am:75,ad:Date.now(),sy:41,st:Date.now()});assert(!bar().includes(hungry),'fed');
S.pet.fz=Date.now()+2.9*H;assert(bar().includes(hungry),'below 25');
S.pet.dp={t:Date.now(),k:'med',p:0};assert(bar().includes(hungry),'hungry at work too');
S.pet.fz=Date.now()+12*H;S.pet.bag={it:{h1:3},qi:0,xp:{},mx:{}};assert(!bar().includes(full),'a pouch that fits is no alert');
for(const i of Object.keys(window.__dbg.ITEMS).filter(i=>i!=='h1').slice(0,200))S.inv[i]=1;assert(bar().includes(full),'ring full');
console.log('petalert ok');
