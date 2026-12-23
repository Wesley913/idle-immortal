// 0.06.16 立繪備用圖（不支援 WebGL 才看得到）：玄命和天尊一樣有山水光環背景，兩張同尺寸
const fs=require('fs'),path=require('path'),assert=require('assert');
const js=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}});
// webp 檔頭讀寬高（VP8、VP8L、VP8X 三種）
function dims(f){const b=fs.readFileSync(path.join(__dirname,'..','img',f+'.webp'));assert.strictEqual(b.toString('ascii',0,4)+b.toString('ascii',8,12),'RIFFWEBP',f+' is webp');
  const c=b.toString('ascii',12,16);
  if(c==='VP8 ')return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];
  if(c==='VP8L'){const v=b.readUInt32LE(21);return [(v&0x3fff)+1,((v>>14)&0x3fff)+1];}
  if(c==='VP8X')return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1];
  throw Error(f+' unknown chunk '+c);}
const a=dims('portrait'),b=dims('portrait-xm');
assert.deepStrictEqual(b,a,'both fallback pictures are the same size, so object-position frames them alike');
assert.deepStrictEqual(a,[768,1152],'portrait size');
// 素色漸層壓起來只有一百出頭 KB；有山水、光環、雲霧的背景和天尊那張差不多大
const sz=f=>fs.statSync(path.join(__dirname,'..','img',f+'.webp')).size,r=sz('portrait-xm')/sz('portrait');
assert(r>0.8&&r<1.3,'xm fallback carries a scenic background like tianzun ('+r.toFixed(2)+')');
// 角色頁照主角換備用圖
d.S.hero='xm';go({tab:'char'});assert(/<div id="tz" class="portrait"><img src="img\/portrait-xm\.webp"/.test(els.panel.innerHTML),'xm fallback');
d.S.hero='tz';go({tab:'char'});assert(els.panel.innerHTML.includes('<div id="tz" class="portrait full"><img src="img/tz-child.webp"'),'tz shows the growth picture');
console.log('portrait-bg ok');
