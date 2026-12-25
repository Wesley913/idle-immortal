// 作者測試碼：重新開始時輸入，進洞府就有全部神通、6 萬靈石、三魂輪轉；一般確認碼不受影響
const fs=require('fs'),assert=require('assert');const src=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8'),js=src.split('<script>')[1].split('</script>')[0],GM=src.match(/GM_CODE='(\d+)'/)[1];
const ALL=['tl','lz','wq','sf','jm','lc','wk'];
function boot(store={},sess={}){const els={};let clk;global.window={__TEST:1,addEventListener(){}};
  global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},value:'',querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
  const st=o=>({getItem:k=>o[k]??null,setItem:(k,v)=>{o[k]=String(v);},removeItem:k=>{delete o[k];}});global.localStorage=st(store);global.sessionStorage=st(sess);global.location={reload(){}};global.setInterval=()=>{};(0,eval)(js);
  const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}});return {d,go,$:i=>document.getElementById(i),store,sess,enter(){for(const x of [{a:'gStep',v:'name'},{a:'gSkip'},{a:'gEnter'}])go(x);}};}
const got=d=>{assert.deepStrictEqual(d.S.so,ALL);assert.strictEqual(d.S.stones,60000);assert(d.S.ul.hun);assert.strictEqual(d.S.realm,0);assert.strictEqual(d.S.layer,1);},none=d=>{assert.deepStrictEqual(d.S.so,[]);assert.strictEqual(d.S.stones,0);assert(!d.S.ul.hun);};
assert(src.match(/placeholder="2887"/g).length===2&&src.match(/maxlength="7" autocomplete="off" placeholder="2887"/g).length===2&&GM.length===7,'輸入框放得下');
// 設定頁：有會散掉的神通時也不再多問；進洞府才給；存檔重開還在，下次重新開始照樣帶得走
let r=boot();r.enter();none(r.d);r.d.S.realm=3;r.d.S.so=['tl'];r.d.S.stones=5;r.go({tab:'set'});r.$('rstCode').value=' '+GM+' ';r.go({a:'reset',v:'keep'});r.go({a:'rbGo'});assert(r.d.gate&&r.d.gate.k==='first');r.enter();got(r.d);assert(/三魂/.test(r.d.S.log[0].m));
r=boot(r.store);got(r.d);
// 進洞府前切換語言會重新載入，不會弄丟
r.go({tab:'set'});r.$('rstCode').value=GM;r.go({a:'reset',v:'drop'});r.go({a:'rbGo'});r.go({a:'gLang',v:'en'});assert(JSON.parse(r.sess.ii_gate).gm);r=boot(r.store,r.sess);r.enter();got(r.d);
// 離開太久的登入頁
r.d.gate={k:'back',li:[],ms:1,was:1,act:'',sh:'rst'};r.$('grst').value=GM;r.go({a:'gReset'});r.go({a:'rbGo'});r.enter();got(r.d);
// 一般確認碼、錯的碼
r=boot();r.enter();r.go({tab:'set'});r.$('rstCode').value=GM.slice(0,6);r.go({a:'reset'});r.go({a:'rbGo'});assert(!r.d.gate,'少一碼不算');r.$('rstCode').value='2887';r.go({a:'reset'});r.go({a:'rbGo'});r.enter();none(r.d);
console.log('gmcode ok');
