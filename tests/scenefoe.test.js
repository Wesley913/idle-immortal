// 0.06.17 場景妖獸和圖鑑對齊：歷練場景用圖鑑同一張小圖；圖鑑沒收集到是黑影，打倒收進圖鑑後顯色；首領、稀有首領有冠，顯色後加圖鑑同色框；圖沒載好先用程式黑影
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const log=[];let loaded=true,wide=false;
// 假畫布：記下 drawImage 的來源格子；getImageData 給一塊 20×30 不透明彩色方塊加一圈半透明邊
const ctx=c=>new Proxy({c},{get:(t,k)=>{
  if(k==='drawImage')return (im,...a)=>{if(im&&im.src&&String(im.src).includes('codex'))log.push(a.slice(0,4));};
  if(k==='getImageData')return (x,y,w,hh)=>{const d=new Uint8ClampedArray(w*hh*4);for(let yy=0;yy<hh;yy++)for(let xx=0;xx<w;xx++){const i=(yy*w+xx)*4,inn=wide?yy>=8&&yy<38:xx>=10&&xx<30&&yy>=8&&yy<38,ring=xx>=9&&xx<31&&yy>=7&&yy<39;
    if(inn){d[i]=200;d[i+1]=120;d[i+2]=40;d[i+3]=255;}else if(ring){d[i]=200;d[i+1]=120;d[i+2]=40;d[i+3]=60;}}t.c.px=d;return {data:d};};
  if(k==='putImageData')return (d)=>{t.c.put=d.data;};
  if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});
  return k in t?t[k]:()=>{};},set:(t,k,v)=>{t[k]=v;return true}});
const made=[],cv=()=>{const c={width:0,height:0,style:{}};c.getContext=()=>ctx(c);made.push(c);return c;};
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:false})};global.matchMedia=window.matchMedia;
global.Image=function(){Object.defineProperty(this,'naturalWidth',{get:()=>loaded?320:0});this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={drawBattle,ftAct,FT,FT_PC,FOEG,ftFoe,ftPic,cxN,FOE_CX,FT_HD,FT_SZ,FT_MW,'));
const d=window.__dbg,S=d.S;S.cl={i:{},m:{},p:{}};
// 每區、每種都用圖鑑那一格，大小不超過場景能放的寬度
for(let z=0;z<9;z++)for(const e of ['mob','boss','rare']){log.length=0;let p=d.ftFoe(z,{e});assert(p.hd&&!p.got&&!log.length,'全部妖獸用高清立繪，沒收集到仍是黑影');S.cl.m[z+e]=1;assert(d.ftFoe(z,{e}).got&&d.ftFoe(z,{e})!==p,'收集後換彩色');delete S.cl.m[z+e];
  p=d.ftPic(z,e,false);const n=d.cxN(d.FOE_CX[e]+z);
  assert.deepStrictEqual(log[0],[64*(n%9),64*Math.floor(n/9),64,64],z+e+' uses its codex cell');assert.strictEqual(p.pic,n);
  assert(p.fr.length===2&&p.w<=72&&p.h<=84,z+e+' size '+p.w+'x'+p.h);assert.strictEqual(p.got,false,'not collected yet = shadow');}
assert.notStrictEqual(d.ftFoe(2,{e:'boss'}),d.ftFoe(2,{e:'rare'}),'rare is not the boss picture any more');
assert.strictEqual(d.ftFoe(4,{e:'mob'}),d.ftFoe(4,{e:'mob'}),'cached');
// 黑影：只剩墨黑與邊光兩種顏色，半透明邊切成全有或全無
const put=f=>{for(const k in d.FT_PC)delete d.FT_PC[k];made.length=0;const p=f();return [p,made.find(c=>c.put).put];},[sh,shp]=put(()=>d.ftPic(6,'mob',false)),[col,cop]=put(()=>d.ftPic(6,'mob',true));assert(sh!==col&&col.got);
const cols=px=>{const s=new Set();for(let i=0;i<px.length;i+=4){assert(px[i+3]===0||px[i+3]===255,'hard edge');if(px[i+3])s.add(px[i]+','+px[i+1]+','+px[i+2]);}return s;};
const shc=[...cols(shp)];assert(shc.length===2&&shc.includes('13,11,18'),'shadow is ink black + rim: '+shc);
assert.deepStrictEqual([...cols(cop)],['200,120,40'],'collected keeps the picture colors');
// 收進圖鑑後，同一隻怪換成彩色那張
S.cl.m['3boss']=1;assert(d.ftFoe(3,{e:'boss'}).got&&!d.ftFoe(3,{e:'rare'}).got,'boss collected, rare still shadow');
// 圖還沒載好：先用程式黑影
loaded=false;const f=d.ftFoe(8,{e:'mob'});assert(!f.hd&&!f.pic&&f.fr.length===2,'fallback to drawn shadow');loaded=true;
// 九區照常打得完（drawBattle 不出錯）
let now=1e12;Date.now=()=>now;const c={width:384,height:288,style:{},getContext:()=>ctx({})};
for(let z=0;z<9;z++){S.act={t:'combat',z,prog:0};d.encounter(['mob','boss','rare'][z%3]);for(let i=0;i<90;i++){now+=33;assert(d.drawBattle(c)!==false);}S.cm=null;}
assert(!h.includes('px-foe.webp\'')&&h.includes('FOEG(z,k)'),'program shadow kept only as loading fallback');
// 0.06.41 放大：小怪照原圖 64，首領、稀有首領 72；整格都是圖的首領把寬度壓在 68
assert.deepStrictEqual([d.FT_SZ.mob,d.FT_SZ.boss,d.FT_SZ.rare],[64,72,72]);assert(d.FT_MW.boss===68&&d.FT_MW.rare===68);
{for(const k in d.FT_PC)delete d.FT_PC[k];log.length=0;wide=true;const p=d.ftPic(2,'boss',true);wide=false;
  assert.strictEqual(log.length,2,'too wide: drawn again smaller');assert.strictEqual(p.w,68+4,'boss width capped at 68 + 2 padding each side: '+p.w);
  for(const k in d.FT_PC)delete d.FT_PC[k];log.length=0;wide=true;const m=d.ftPic(2,'mob',true);wide=false;assert.strictEqual(log.length,1,'mob 64 fits, no redraw');assert.strictEqual(m.w,64+4);
  for(const k in d.FT_PC)delete d.FT_PC[k];}
// 站位與鏡頭：最寬的首領也整隻在畫面裡（畫面 128 寬），傷害數字不飄出畫面頂端（58）
assert(/MXT=TX\+58,CXF=TX\+10/.test(h)&&40+58+76<=40+10+128,'widest foe fits in the view');
assert((h.match(/y:Math\.max\(70,GY-fh-/g)||[]).length===2,'hit numbers start inside the view');
// 0.07.34 首領動作圖：首領、血煞首領、小怪都有（山魈小怪重畫中）；黑影與彩色分開、同一隻不重做
{delete S.cl.m['1boss'];const b=d.ftFoe(1,{e:'boss'}),a=d.ftAct(b);assert(a&&a.w===64&&a.src.getContext,'shadow sheet');assert.strictEqual(d.ftAct(b).src,a.src);S.cl.m['1boss']=1;const g=d.ftAct(d.ftFoe(1,{e:'boss'}));assert(!g.src.getContext,'collected draws the picture itself');
  assert(!d.ftAct(d.ftFoe(1,{e:'mob'}))&&d.ftAct(d.ftFoe(0,{e:'mob'}))&&d.ftAct(d.ftFoe(1,{e:'rare'})));loaded=false;assert(!d.ftAct(d.ftFoe(1,{e:'boss'})),'not loaded: idle picture');loaded=true;}
for(let z=0;z<9;z++)for(const e of ['boss','rare','mob'])if(z+e!=='1mob')assert(fs.existsSync(path.join(__dirname,'..','img',d.FT_HD[z+e].replace('-','a-')+'.webp')));
console.log('scenefoe ok');
for(const n of [...Object.values(d.FT_HD),...[0,1,2,3,4,5,6,7,8].flatMap(z=>['zone'+z,'zone'+z+'-near']),'boat','dongfu-hd'])assert(fs.existsSync(path.join(__dirname,'..','img',n+'.webp')),n);
