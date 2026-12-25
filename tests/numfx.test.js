// 0.05.02 數字爽感：錢包滾動、跨萬億兆蓋印、裝備顯示實際加成、傷害跳字與暴擊、連斬、閉關歸來靈氣放大；灰階與減少動態不動
const fs=require('fs'),assert=require('assert'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=html.split('<script>')[1].split('</script>')[0];
const els={},made=[];let now=1e12;const realNow=Date.now;Date.now=()=>now;
global.window={__TEST:1,addEventListener(){},innerHeight:900,requestAnimationFrame(){}};
const rect={left:100,top:300,right:300,bottom:340,width:200,height:40};
const mk=i=>({id:i,innerHTML:'',textContent:'',style:{},dataset:{},parentNode:null,classList:{c:new Set(),toggle(){},add(k){this.c.add(k)},remove(k){this.c.delete(k)}},querySelectorAll:()=>[],getBoundingClientRect:()=>rect});
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]=mk(i)),addEventListener(){},
  body:{appendChild:e=>made.push(e)},createElement:()=>{const e={style:{},className:'',innerHTML:'',textContent:'',attrs:{},setAttribute(k,v){this.attrs[k]=v},remove(){e.gone=1}};return e;}};
global.requestAnimationFrame=()=>{};global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};global.setTimeout=()=>{};eval(js);
const d=window.__dbg;let S=d.S;

// 2 錢包滾動：增加時滾上去，減少直接跳
S.realm=4;S.layer=5;S.qi=1000;d.WR.qi.v=null;d.wv('qi');
S.qi=1100;assert.strictEqual(d.wv('qi'),1000,'starts from the old value');assert.strictEqual(d.WR.qi.ms,600,'small gain: 0.6 s');
now+=300;const mid=d.wv('qi');assert(mid>1000&&mid<1100,'rolls in between '+mid);
assert(/^<span class="scr">1,\d{3}<\/span>$/.test(d.wHtml('qi')),'0.05.05 terminal: tail digits decode while rolling '+d.wHtml('qi'));
now+=400;assert.strictEqual(d.wv('qi'),1100,'lands on the real value');assert.strictEqual(d.wHtml('qi'),'1,100','settles exactly');
S.qi=2000;d.wv('qi');assert.strictEqual(d.WR.qi.ms,1100,'big gain (≥15%): 1.1 s');now+=2000;d.wv('qi');
S.qi=500;assert.strictEqual(d.wv('qi'),500,'decrease jumps');

// 3 跨單位蓋印：載入時只記下現在的單位，不蓋印；之後第一次破萬才蓋印與記一筆
S.nu=null;S.qi=5e5;d.WR.qi.v=null;let h=d.wHtml('qi');assert(!/seal/.test(h)&&S.nu.qi===1,'first load: no stamp '+h);
S.qi=2e8;d.WR.qi.v=null;h=d.wHtml('qi');
assert(/<i class="u seal"[^>]*>億<\/i>/.test(h)&&S.nu.qi===2,'億 stamped '+h);
assert(d.toasts.some(t=>/靈氣破億，天道記上一筆/.test(t.m||t.t||t.text||JSON.stringify(t))),'toast once: '+JSON.stringify(d.toasts.slice(-1)));
const nT=d.toasts.length;now+=5000;h=d.wHtml('qi');assert(!/seal/.test(h)&&d.toasts.length===nT,'stamp fades, no second toast');
S.stones=12;d.WR.stones.v=null;assert.strictEqual(d.wHtml('stones'),'12','plain number below 萬');

// 5 裝備：顯示乘上境界倍率；角色頁另附基礎值；戰鬥公式不變
S.realm=2;S.layer=1;assert.strictEqual(d.gx(70),d.fmt(Math.round(70*d.realmM())),'gx = base × 境界倍率');assert(d.realmM()>=16);
assert(js.includes("'攻擊 +'+gx(w.atk)")&&js.includes("' × 0.6 + 兵器 '+(w?w.atk:0)"),'角色頁：總覽寫乘過境界的，屬性頁的算式寫基礎值');
assert(/itStat=id=>[^\n]*'攻擊 \+'\+gx\(it\.atk\)/.test(js)&&/extra=' · 攻擊 \+'\+gx\(ITEMS\[a\.out\]\.atk\)/.test(js),'equipped card and craft list scaled');
assert(/const maxHit=\(\)=>\(3\+attr\('ling'\)\*0\.6\+lv\('sword'\)\*0\.6\+\(S\.eq\.w\?ITEMS\[S\.eq\.w\]\.atk:0\)\+tSt\('ta'\)\)\*realmM\(\)/.test(js),'maxHit still uses raw base × 境界倍率');

// 6 傷害跳字：暴擊大字、抖一下、破萬閃金光；挨打紅字；灰階不動
els.mhb={parentNode:mk('bar')};made.length=0;d.dmgFx('mside',23456,true);
const big=made.find(e=>/dfx/.test(e.className));assert(big&&/crit/.test(big.className)&&/ h4/.test(big.className)&&big.innerHTML==='<em>暴擊</em>−'+d.fmt(23456),'crit float '+JSON.stringify(big));
assert(els.mside.classList.c.has('shk'),'shakes');assert(made.some(e=>e.className==='dflash'),'gold flash ≥ 萬');
made.length=0;d.dmgFx('pside',40,false,true);assert(made.length===1&&/take/.test(made[0].className)&&!/crit/.test(made[0].className),'taken: red, no crit');
document.documentElement.dataset.theme='gray';d.dbgTheme&&d.dbgTheme('gray');
assert(/className='dfx'\+\(c\?' crit':''\)\+\(take\?' take':''\)\+hitSz\(h\)\+\(st\?' still':''\)/.test(js)&&/\.dfx\.still\{animation:none/.test(html),'gray / reduced motion: still');
assert(/if\(c&&!st\)/.test(js),'no shake or flash when still');

// 7 連斬：擊殺累加，100 蓋印記日誌，停下、換區歸零
S=d.S=d.S;S.realm=1;S.layer=3;S.xp.sword=1e5;S.hp=d.maxHp();S.qi=Math.round(d.qiMax()/2);S.cb=0;
S.act={t:'combat',z:0,prog:0,mp:0,rp:0,heat:0};d.encounter('mob');S.cm.hp=1;
for(let i=0;i<20&&S.cm;i++)d.advance(500);assert.strictEqual(S.cb,1,'one kill → 連斬 1');
assert.strictEqual(d.cbHtml(),'','no badge at 1');S.cb=12;assert(/class="combo t2"[^>]*>連斬 ×12</.test(d.cbHtml()),'×12 t2');S.cb=60;assert(/combo t3/.test(d.cbHtml()),'≥50 t3');
S.cb=99;S.hp=d.maxHp();d.encounter('mob');S.cm.hp=1;made.length=0;for(let i=0;i<20&&S.cm;i++)d.advance(500);
assert.strictEqual(S.cb,100);assert(made.some(e=>e.className==='mile'&&e.innerHTML==='百斬'),'百斬 stamp');
assert(S.log.some(l=>/連斬百隻，妖獸開始繞路走/.test(JSON.stringify(l))),'logged');
d.stop();assert.strictEqual(S.cb,0,'stop resets');S.cb=5;d.fight(0);assert.strictEqual(S.cb,0,'new zone resets');d.stop();

// 4 閉關歸來：靈氣放大置頂、從零滾上去、清單裡不重複；點一下跳到結果
const t={qi:123456,hp:0};const li=d.offLines(t,true);assert(!li.some(x=>/靈氣 \+/.test(x)),'no 靈氣 line when shown big');assert(d.offLines(t).some(x=>/靈氣 \+/.test(x)),'plain list keeps it');
document.documentElement.dataset.theme='';d.qh={v:123456,t0:now,n:2};
let hh=d.qhHero();assert(/class="qhero" data-a="qhSkip"/.test(hh)&&d.qhVal()===0&&/id="qhv">\+\d<i class="cur"><\/i><\/b>/.test(hh),'starts at 0 (last digit decoding) with a cursor '+hh);
now+=650;const v1=d.qhVal();assert(v1>0&&v1<123456,'rolling '+v1);
assert(/animation-delay:/.test(d.qhList(['a','b'],'gli'))&&/class="gli qin"/.test(d.qhList(['a','b'],'gli')),'lines come in one by one');
d.qh.t0=0;assert.strictEqual(d.qhVal(),123456,'skip → final');assert(/qin done/.test(d.qhList(['a'],'')),'skip → list shown');
S.realm=1;S.layer=1;d.showOffline({qi:5000},3*3600e3);assert(/qhero/.test(els.modal.innerHTML)&&/閉關歸來/.test(els.modal.innerHTML),'dialog has the hero');
assert(/if\(d\.a==='qhSkip'\)/.test(js),'tap handler');
// 0.05.05 終端機風：系統訊息 > 開頭逐字打出、重畫接回進度；破單位掃描線；閉關視窗掃描紋；等寬字
els.toasts=mk('toasts');d.toast('測試訊息');now+=200;d.toast('第二則');assert(/<div class="toast"><span class="tt" style="animation-delay:-200ms">測試訊息<\/span><\/div>/.test(els.toasts.innerHTML),'toast types out and keeps its place on redraw '+els.toasts.innerHTML);
// 0.07.97 坊市的提示貼著靈石條上緣；場景捲走時停在視窗最上面；打字動畫不切到中文字上緣
{const v={};els.wl=mk('wl');els.toasts.style={setProperty:(k,x)=>v[k]=x};els.wl.getBoundingClientRect=()=>({top:223.4});d.toast('第三則');assert.strictEqual(v['--tt'],'223px');els.wl.getBoundingClientRect=()=>({top:-80});d.toast('第四則');assert.strictEqual(v['--tt'],'6px');els.toasts.style={};}
assert(/html:has\(\.mks \[data-sk=market\]\) #toasts\{[^}]*top:var\(--tt/.test(html)&&/@keyframes ttype\{from\{clip-path:inset\(-/.test(html),'market toast sits on the wallet strip');
made.length=0;els.qi.parentNode=mk('qicell');d.S.nu={qi:1};document.documentElement.dataset.theme='';d.S.qi=3e8;d.WR.qi.v=null;d.wHtml('qi');assert(made.some(e=>e.className==='wscan'&&e.style.width==='208px'),'scan line across the wallet cell');
assert(/class="dlg qback"/.test(els.modal.innerHTML),'offline dialog gets the scan texture');
assert(/\.toast::before\{content:'> '/.test(html)&&/\.wallet b,\.wallet #qim,\.qfx,\.dfx,\.combo,\.qhero b,\.qin li \.num,\.toast\{font-family:var\(--mono\)/.test(html),'mono numbers, > prompt');
assert(/\.dfx\.crit em::before\{content:'\['\}/.test(html)&&/\.mile::before\{content:'\[ '\}/.test(html),'[暴擊] and [ 百斬 ]');
assert(/html\[data-theme=gray\] \.qfx,html\[data-theme=gray\] \.wallet b \.u\.seal,html\[data-theme=gray\] \.toast \.tt/.test(html)&&/prefers-reduced-motion:reduce\)\{\.qfx,\.wallet b \.u\.seal,\.toast \.tt,\.dfx\.crit,\.combo,\.mile,\.qhero b \.cur\{animation:none\}\.wscan\{display:none\}/.test(html),'gray / reduced motion: still');
Date.now=realNow;console.log('numfx ok');
