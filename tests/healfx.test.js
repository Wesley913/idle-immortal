// 0.05.08 青帝印回血的「+數字」：從動作框頭頂跳出、真的回血量、爆擊金色 [暴擊]、每 0.5 秒最多一個、只在青帝印時、離線不跳、灰階與減少動態不動
const fs=require('fs'),assert=require('assert'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),js=html.split('<script>')[1].split('</script>')[0];
const els={},made=[];let RMO=false;global.window={__TEST:1,addEventListener(){},innerHeight:900,matchMedia:()=>({matches:RMO})};global.matchMedia=window.matchMedia;
const mk=i=>({innerHTML:'',style:{},dataset:{},classList:{toggle(){}},querySelectorAll:()=>[],getBoundingClientRect:()=>i==='pet'?{left:12,top:40,right:238,bottom:209.5,width:226,height:169.5}:{width:0}});
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]=mk(i)),addEventListener(){},
  body:{appendChild:e=>made.push(e)},createElement:()=>{const e={style:{},className:'',innerHTML:'',attrs:{},setAttribute(k,v){this.attrs[k]=v},remove(){e.gone=1}};return e;}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};const to=[];global.setTimeout=(f,ms)=>to.push([f,ms]);eval(js);
const d=window.__dbg,S=d.S;
S.ul={gather:true,combat:true};S.hurt=1;S.hl={0:1};S.realm=1;S.layer=7;S.qi=1e9;S.en={q:100,j:100,s:100};
const mh=d.maxHp();S.hp=mh*.4;d.start('heal',0);d.hlFx=0;
const R=Math.random;Math.random=()=>.99;// 不爆擊
const h0=S.hp;d.advance(3000);const g=S.hp-h0;assert(g>0&&Math.abs(d.hlFx-g)<1e-6,'records the real heal '+[g,d.hlFx]);
d.hlFxT=0;d.hlFloat();assert.strictEqual(made.length,1,'one float');let f=made[0];
assert(f.className==='hfx','plain '+f.className);assert(/^\+[\d.,]+(萬|億)?$/.test(f.innerHTML)&&f.innerHTML.length===('+'+d.fmt(g)).length,'number shape while decoding '+f.innerHTML);
assert(f.style.left==='105px'||Math.abs(parseInt(f.style.left)-(12+226*53/128))<=6,'over 天尊 head x '+f.style.left);assert.strictEqual(f.style.top,Math.round(40+169.5*8/96)+'px');
assert(f.attrs['aria-hidden']==='true');
to.filter(([,ms])=>ms===280).forEach(([fn])=>fn());assert.strictEqual(f.innerHTML,'+'+d.fmt(g),'settles on the real number');
assert(to.some(([,ms])=>ms===1400),'removed after the float');
// 0.5 s throttle, crit is gold with [暴擊]
Math.random=()=>0;S.hp=mh*.4;d.advance(3000);assert(d.hlFxC,'crit flagged');d.hlFloat();assert.strictEqual(made.length,1,'waits 0.5 s');
d.hlFxT=0;d.hlFloat();f=made[1];assert(f.className==='hfx crit'&&f.innerHTML.startsWith('<em>暴擊</em>+'),'crit '+f.className+' '+f.innerHTML);
assert.strictEqual(d.hlFxC,false,'crit cleared');
// full HP: nothing healed, nothing shown
Math.random=()=>.99;S.hp=mh;d.hlFx=0;d.advance(3000);assert.strictEqual(d.hlFx,0,'full hp: no float');
// only while 青帝印 is the action
S.hp=mh*.4;d.advance(3000);S.act={t:'skill',sk:'meditate',id:0,prog:0};d.hlFxT=0;const n=made.length;d.hlFloat();assert(made.length===n&&d.hlFx===0,'other action: dropped');
// offline (T set) goes nowhere
assert(/if\(!T&&S\.hp>h0\)\{hlFx\+=S\.hp-h0;/.test(js),'offline heals skip the float');
// gray / reduced motion: still, no decoding
d.start('heal',0);S.hp=mh*.4;d.advance(3000);RMO=true;d.hlFxT=0;to.length=0;d.hlFloat();f=made[made.length-1];
assert(/ still$/.test(f.className)&&/^\+[\d.,]+(萬|億)?$/.test(f.innerHTML),'reduced motion still '+f.className);assert(!to.some(([,ms])=>ms===70),'no decoding when still');RMO=false;
assert(/html\[data-theme=gray\] \.hfx\{[^}]*animation:none/.test(html)&&/prefers-reduced-motion:reduce\)\{\.hfx\{animation:none/.test(html),'still css');
// 只改畫面：回復量照舊
assert(/S\.hp=Math\.min\(maxHp\(\),S\.hp\+maxHp\(\)\*HL_PCT\*\(cr\?2:1\)\)/.test(js),'heal amount unchanged');
Math.random=R;console.log('healfx ok');
