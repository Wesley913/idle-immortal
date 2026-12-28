// 存檔載入失敗復原（0.06.65，Wesley 2026-12-22 朋友回報）：未知 ID／型別錯不整頁白屏，載入時剔除並寫日記；
// 畫面或結算出錯改開復原頁（載入自動備份、匯出原始存檔、重置），不寫存檔；舊版存檔靈氣只放大一次，匯出再匯入不重複放大
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
global.atob=s=>Buffer.from(s,'base64').toString('binary');global.btoa=s=>Buffer.from(s,'binary').toString('base64');
function load(store){const els={};let clk;global.window={__TEST:1,addEventListener(){},innerHeight:900};global.requestAnimationFrame=()=>{};
  const mk=i=>({id:i,innerHTML:'',textContent:'',value:'',style:{},dataset:{},classList:{toggle(){},add(){},remove(){},contains:()=>false},querySelectorAll:()=>[],querySelector:()=>null,getBoundingClientRect:()=>({width:0}),setAttribute(){},appendChild(){}});
  global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]=mk(i)),addEventListener:(t,f)=>{if(t==='click')clk=f},body:{appendChild(){}},createElement:()=>mk('x')};
  global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
  global.sessionStorage={getItem:()=>null,setItem(){},removeItem(){}};global.setInterval=()=>{};global.setTimeout=()=>{};global.console.error=()=>{};
  eval(js);const d=window.__dbg;return {d,els,go:x=>clk({target:{closest:()=>({dataset:x})}})};}
const KEY='wendao_dongfu_v1',BK=KEY+'_bak',BAD=KEY+'_bad';
const st0={};let {d,go}=load(st0);go({a:'gStep',v:'name'});go({a:'gSkip'});go({a:'gEnter'});d.S.qi=5000;d.S.realm=3;d.S.layer=5;d.save();
const base=JSON.parse(st0[KEY]);const mut=f=>{const o=JSON.parse(JSON.stringify(base));f(o);return JSON.stringify(o);};

// 1. 壞欄位：照常進遊戲、剔除壞資料、日記寫明幾項
const cases={unkSk:o=>{o.act={t:'skill',sk:'nosuch',id:0,prog:0};},unkZone:o=>{o.act={t:'combat',z:42,prog:0};},unkAct:o=>{o.act={t:'skill',sk:'meditate',id:99,prog:0};},
  logBad:o=>{o.log='x';},realmHigh:o=>{o.realm=99;},layerStr:o=>{o.layer='x';},unkInv:o=>{o.inv={zz999:5,h0:3};},eqBad:o=>{o.eq={w:'zz1',a:null,t:null};},invNull:o=>{o.inv=null;},qiNaN:o=>{o.qi='abc';}};
for(const [n,f] of Object.entries(cases)){const st={[KEY]:mut(f)},r=load(st);
  assert(!r.d.gate,n+': no gate');assert(r.d.S.realm>=0&&r.d.S.realm<=8&&r.d.S.layer>=1&&r.d.S.layer<=13&&Array.isArray(r.d.S.log)&&isFinite(r.d.S.qi),n+': fields fixed');
  for(const t of ['meditate','gather','craft','combat','bag','set'])r.go({tab:t});r.d.advance(60000);
  if(!['unkAct','invNull'].includes(n))assert(r.d.S.log.some(l=>/項資料對不上這個版本/.test(l.m)),n+': diary line');assert(!(BAD in st),n+': not treated as broken');}
{const st={[KEY]:mut(o=>{o.inv={zz999:5,h0:3};})},r=load(st);assert(r.d.S.inv.h0===3&&!('zz999' in r.d.S.inv),'unknown item dropped, known kept');}
{const st={[KEY]:JSON.stringify(base)},r=load(st);assert(!r.d.S.log.some(l=>/項資料對不上/.test(l.m)),'clean save: no diary line');}

// 2. 畫面出錯：開復原頁，三個選項，不寫存檔；載入備份可接著玩
{const st={[KEY]:JSON.stringify(base),[BK]:JSON.stringify([{t:Date.now()-5e3,w:'auto',r:JSON.stringify(base)}])},r=load(st);
 const keep=st[KEY];r.d.crash(new Error('boom'));assert(r.d.gate&&r.d.gate.k==='bad','crash opens the recovery page');
 const h=r.els.gate.innerHTML;assert(h.includes('載入自動備份')&&h.includes('data-a="gBak"')&&h.includes('匯出原始存檔')&&h.includes('重置，另開新局')&&h.includes('boom'),'three options and the error');
 r.d.S.qi=1;r.d.save();assert(st[KEY]===keep&&st[BAD]===keep,'no save while on the page; raw kept');
 r.go({a:'gBak',i:'0'});assert(r.d.gate===null&&r.d.S.qi===5000,'loaded the backup');}
// render 丟例外也走復原頁，不往外拋
{const st={[KEY]:JSON.stringify(base)},r=load(st);const was=r.d.S.log;r.d.S.log=null;let threw=false;try{r.d.render();}catch(e){threw=true;}
 assert(!threw&&r.d.gate&&r.d.gate.k==='bad','render error caught');}

// 3. 遷移：舊版（沒有 nv）存檔靈氣放大一次；之後存檔、匯出再匯入都不再放大
{const old=mut(o=>{delete o.nv;o.qi=1000;o.realm=3;});const st={[KEY]:old},r=load(st);const want=Math.round(1000*r.d.QK[3]);
 assert.notStrictEqual(r.d.QK[3],1,'test needs a real scale');assert.strictEqual(r.d.S.qi,want,'scaled once on load');
 r.d.save();const r2=load(st);assert.strictEqual(r2.d.S.qi,want,'reload: not scaled again');
 const txt=btoa(unescape(encodeURIComponent(st[KEY])));r2.go({tab:'set'});r2.els.imp={value:txt};r2.go({a:'import'});
 assert.strictEqual(r2.d.S.qi,want,'export then import: not scaled again');
 r2.d.save();const r3=load(st);assert.strictEqual(r3.d.S.qi,want,'import then reload: still once');}
// 4. 離線結算到一半出錯、還原備份後：日記照常寫，時鐘照常走（限時丹藥會到期）
{const st={[KEY]:mut(o=>{o.sh=null;o.t=Date.now()-3600e3;}),[BK]:JSON.stringify([{t:Date.now()-5e3,w:'auto',r:JSON.stringify(base)}])},r=load(st);
 assert(r.d.gate&&r.d.gate.k==='bad','settling broke');const i=JSON.parse(st[BK]).findIndex(b=>b.w==='auto');r.go({a:'gBak',i:String(i)});
 assert(r.d.gate===null&&r.d.S.log.some(l=>/已還原備份/.test(l.m)),'diary works again after the restore');
 r.d.S.yq=Date.now()-1000;r.d.advance(500);assert(r.d.bLeft('yq')===0,'timed effects run out on the real clock');}

// 5. 匯入別人的存檔：文字裡的 HTML 一律失效，其他內容照舊
{const st={[KEY]:JSON.stringify(base)},r=load(st),bad='<img src=x onerror="alert(1)">';
 const txt=btoa(unescape(encodeURIComponent(mut(o=>{o.log=[{m:bad+'得到靈草',c:'"'+bad,t:1}];o.nick='墨塵';o.qi=4321;}))));
 r.go({tab:'set'});r.els.imp={value:txt};r.go({a:'import'});
 assert(r.d.S.nick==='墨塵'&&r.d.S.qi===4321&&r.d.S.log.some(l=>/得到靈草/.test(l.m)),'imported');
 assert(!/[<>"]/.test(r.d.S.log.map(l=>l.m+l.c).join('')),'no markup left');}
console.log('savefix ok');
