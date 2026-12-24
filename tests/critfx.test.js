// 0.06.28 魔血／魔氣爆擊特效：靈氣浮字放大、藍綠（0.06.30，原本紫紅）、抖一下並標 ×5；修行畫面主角身上藍綠靈氣變亮（0.06.29 拿掉紫紅光圈）、光點多噴一批且只往上；灰階與減少動態只留浮字放大（灰階不上色）；離線不播；倍數照舊
const fs=require('fs'),assert=require('assert'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),js=html.split('<script>')[1].split('</script>')[0];
const els={},made=[];let RMO=false,clk;global.window={__TEST:1,addEventListener(){},innerHeight:900,matchMedia:()=>({matches:RMO})};global.matchMedia=window.matchMedia;
let rec=[];const ctx=()=>{const st={};return new Proxy(st,{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop:(o,c)=>rec.push(['g',c])}):k==='fillRect'?()=>rec.push(['f',t.fillStyle]):k==='stroke'?()=>rec.push(['s',t.strokeStyle]):()=>{},set:(t,k,v)=>{t[k]=v;return true}});};
const mk=i=>({innerHTML:'',style:{},dataset:{},classList:{toggle(){}},querySelectorAll:()=>[],getBoundingClientRect:()=>i==='qi'?{left:30,top:100,right:90,bottom:116,width:60,height:16}:{width:0}});
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]=mk(i)),addEventListener:(t,f)=>{if(t==='click')clk=f},
  body:{appendChild:e=>made.push(e)},createElement:tag=>{const e={style:{},className:'',innerHTML:'',textContent:'',attrs:{},width:320,height:180,getContext:ctx,setAttribute(k,v){this.attrs[k]=v},remove(){e.gone=1}};return e;}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};global.setTimeout=()=>{};
eval(js.replace('window.__dbg={','window.__dbg={setTheme:v=>{theme=v},drawRoom,RM,'));
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
const R=Math.random;let rnd=.99;Math.random=()=>rnd;
S.yq=0;S.hq=0;S.py=0;S.ns=0;S.zh=0;S.xb=0;S.mq=0;
const run=()=>{S.realm=3;S.qi=0;S.layer=10;S.en={j:100,q:100,s:100};S.cond={q:false,j:false,s:false};d.start('meditate',0);d.advance(3500);go({a:'stop'});return S.qi;};
// 沒爆擊：不標
S.mq=Date.now()+600000;d.CRIT.t0=0;rnd=.99;const base=run();assert.strictEqual(d.qiFxX,0,'no crit: no flag');assert.strictEqual(d.CRIT.t0,0,'no crit: no scene fx');
d.qiFxT=0;d.qiFloat();let f=made[made.length-1];assert(f&&!/crit/.test(f.className)&&!/×/.test(f.textContent+f.innerHTML),'plain float '+f.className);
// 爆擊：浮字標記 ×5、場景計時
S.mq=0;rnd=.01;const lo=run();assert.strictEqual(d.qiFxX,0,'no buff: no crit');made.length=0;d.qiFx=0;S.mq=Date.now()+600000;const q=run();assert(Math.abs(q-lo*5)<=Math.max(5,base*1e-6),'still ×5 '+[q,lo]);
assert.strictEqual(d.qiFxX,5,'crit flagged ×5');assert(d.CRIT.t0>0&&d.CRIT.burst===1,'scene fx armed');
d.qiFxT=0;d.qiFloat();f=made[made.length-1];
assert(/^qfx crit$/.test(f.className),'crit class '+f.className);assert(/^\+[\d.,]+(萬|億|兆)?<i>×5<\/i>$/.test(f.innerHTML),'number then ×5 '+f.innerHTML);
assert.strictEqual(d.qiFxX,0,'flag cleared after the float');
// CSS：藍綠、放大、抖動；灰階黑字不動；減少動態不動
assert(/\.qfx\.crit\{font-size:22px;[^}]*color:#0b8a7e[^}]*animation:qfxC 1s/.test(html)&&/html\[data-theme=cyber\] \.qfx\.crit\{color:var\(--act-b\)\}/.test(html)&&!/b5176f|ff5cc4/.test(html),'crit css: blue-green, no purple');
assert(/@keyframes qfxC\{0%\{[^}]*\}10%\{opacity:1;transform:translate\(-2px,0\) scale\(1\.3\)/.test(html),'shakes');
assert(/html\[data-theme=gray\] \.qfx\.crit\{color:#000;[^}]*animation:none\}/.test(html),'gray: black, still');
assert(/prefers-reduced-motion:reduce\)\{\.qfx\.crit\{animation:none/.test(html),'reduced motion: still');
// 灰階／減少動態：浮字照樣放大標 ×5，但 still
d.setTheme('gray');d.qiCrit(5);d.qiFx=1000;d.qiFxT=0;d.qiFloat();f=made[made.length-1];assert(/crit/.test(f.className)&&/ still$/.test(f.className)&&/×5/.test(f.innerHTML),'gray float '+f.className);
d.setTheme('shan');RMO=true;d.qiCrit(5);d.qiFx=1000;d.qiFxT=0;d.qiFloat();f=made[made.length-1];assert(/crit still$/.test(f.className),'reduced float '+f.className);RMO=false;
// 離線結算不播
assert(/if\(xc>1&&!T\)qiCrit\(xc\);/.test(js),'offline crits skip the fx');
// 場景：修行站定時爆擊 → 身上藍綠靈氣變亮、多噴光點，全部往上
const cv={width:384,height:288,getContext:ctx},scene=()=>{rec=[];d.drawRoom(cv,'meditate');return rec;};
S.act={t:'skill',sk:'meditate',id:0,prog:0};d.RM.tx=d.RM.goal=125;d.RM.m='cult';d.RM.P=[];d.CRIT.t0=0;
const lit=r=>r.some(([k,c])=>k==='g'&&/^rgba\((110,240,210|200,248,255|190,255,236),0\.[1-9]/.test(c)),purple=r=>r.some(([k,c])=>/e04aa8|ff9ad6|214,52,150/.test(c));
let r=scene();assert(!lit(r),'no bright glow without a crit');
d.qiCrit(5);r=scene();d.CRIT.t0=Date.now()-200;r=scene();
assert(lit(r),'the blue-green 靈氣 brightens');assert(!purple(r),'no purple ring any more (0.06.29)');
assert(d.RM.P.filter(p=>p.k===5).length===10&&d.RM.P.filter(p=>p.k===2).length>=14,'burst of motes '+d.RM.P.length);
assert(d.RM.P.filter(p=>p.k!==0).every(p=>p.vy<0&&p.vx===0),'every mote rises straight up');/* k 0 是香爐的煙，本來就會飄 */assert.strictEqual(d.CRIT.burst,0,'burst once');
assert(/p\.k===5\)\{[^}]*'#f2fffc':'#c8fbff'/.test(js),'burst motes are bright white-teal, not purple');
r=scene();assert(d.RM.P.filter(p=>p.k===5).length<=10,'no second burst');
// 不到 1 秒就散
d.CRIT.t0=Date.now()-950;r=scene();assert(!lit(r),'glow gone after 0.9 s');assert.strictEqual(d.CRIT.t0,0,'timer cleared');
// 灰階與減少動態：不加亮、不多噴
for(const [th,rm] of [['gray',false],['shan',true]]){d.setTheme(th);RMO=rm;d.RM.P=[];d.qiCrit(5);r=scene();
  assert(!lit(r),th+(rm?' reduced':'')+': no glow');assert(!d.RM.P.some(p=>p.k===5),th+': no burst');}
d.setTheme('shan');RMO=false;
Math.random=R;// 0.06.40 賽博的爆擊浮字用主題亮青，不和一般浮字（--good 薄荷綠）同色
assert(/html\[data-theme=cyber\]\{[^}]*--act-b:#7af6ff[^}]*--good:#3dffa8/.test(html),'cyber crit is bright cyan, normal is mint');
console.log('critfx ok');
