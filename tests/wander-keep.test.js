// 神遊系列的 Rank 可以繼承（0.07.60）：不看境界；帶了 Rank 就開局會用，造夢練過的連進化一起帶（0.08.02）；遺忘前程不帶；進洞府前關掉也不丟
const fs=require('fs'),assert=require('assert');const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
function boot(store={}){const els={};let clk;global.window={__TEST:1,addEventListener(){}};
  global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},value:'',querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
  global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};global.setInterval=()=>{};(0,eval)(js.replace('window.__dbg={','window.__dbg={mLv,learnWander,lvXp,'));
  const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}});return {d,go,store,$:i=>document.getElementById(i),P:()=>document.getElementById('panel').innerHTML,enter(){for(const x of [{a:'gStep',v:'name'},{a:'gSkip'},{a:'gEnter'}])go(x);},
    set(so,a,b){const S=d.S;S.so=so;S.so0=[];S.qg={w:1,z:1};S.mx={wander:{0:d.lvXp[a]+1,1:b?d.lvXp[b]+1:0},gather:{0:9999}};go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});},reset(v){document.getElementById('rstCode').value='2887';go({a:'reset',v});go({a:'rbGo'});}};}
const RB='wendao_dongfu_v1_rb';
// 沒有神通、煉氣期：也要選，選繼承就帶走
let r=boot();r.enter();r.go({tab:'set'});r.go({a:'sub',sk:'set',g:'存檔'});assert(/重置遊戲<\/button>/.test(r.P())&&!/data-v="keep"/.test(r.P()),'沒練過神遊：照舊只有一個按鈕');
r.set([],40,12);assert(/繼承前世<\/button>/.test(r.P())&&/神遊 Rank 40、神遊•造夢 Rank 12，下一世開局就能用/.test(r.P())&&/data-v="drop"/.test(r.P()));
r.reset('keep');assert.strictEqual(r.d.gate.k,'first');r=boot(r.store);r.enter();// 進洞府前關掉重開
let S=r.d.S;assert.deepStrictEqual([r.d.mLv('wander',0),r.d.mLv('wander',1)],[40,12]);assert(!S.mx.gather&&!S.so.length&&S.xp.wander===0,'其他不帶');assert(!(RB in r.store));
assert.deepStrictEqual(S.qg,{w:1,z:1},'開局就會，造夢也在');r.d.advance(500);assert(S.mail.wander===0&&S.mail.dream===0,'早就會了，說明信算讀過');assert(!r.d.learnWander(),'不會再領悟一次');
r.go({a:'mnGo',i:'wander.1'});assert(S.act&&S.act.sk==='wander'&&S.act.id===1,'開局點得動');S.act=null;S.idle=0;r.d.advance(181e3);assert(S.act&&S.act.id===1,'閒置 3 分鐘自動造夢');
r.d.save();r=boot(r.store);assert.deepStrictEqual([r.d.mLv('wander',0),r.d.S.qg],[40,{w:1,z:1}],'存檔重開還在');
// 遺忘前程不帶
r.set([],40,12);r.reset('drop');r.enter();assert.strictEqual(r.d.mLv('wander',0),1);assert.deepStrictEqual(r.d.S.qg,{});
// 造夢沒練過（Rank 1）：只帶神遊；Rank 99 的馬上可以再進化，說明信照寄
r.set([],99,0);r.reset('keep');r.enter();assert.deepStrictEqual(r.d.S.qg,{w:1});r.d.advance(500);assert(r.d.S.mail.wander===0&&r.d.S.mail.dream===1);r.go({a:'evolve'});assert(r.d.S.qg.z);
// 前世沒重新領悟過、只有帶來的 Rank：照樣開局就會
r.set([],40,0);r.d.S.qg={};r.go({tab:'set'});r.reset('keep');r.enter();assert.deepStrictEqual(r.d.S.qg,{w:1});
// 已經重來過、還沒領悟的舊存檔：不動
{const o=JSON.parse(JSON.stringify(r.d.S));o.qg={};assert.deepStrictEqual(r.d.normalize(o).qg,{});}
// 有神通但沒到煉虛期：神通會散，確認視窗寫明 Rank 照樣帶走
r.set(['tl'],99,0);assert(/帶走 0 道神通/.test(r.P())&&/<li>神遊 Rank 99，下一世/.test(r.P()));r.reset('keep');assert(/照樣帶走：神遊 Rank 99/.test(r.$('modal').innerHTML));r.go({a:'rstKeepOk'});r.go({a:'rbGo'});r.enter();assert(!r.d.S.so.length&&r.d.mLv('wander',0)===99);
// 離開太久的登入頁
r.d.gate={k:'back',li:[],ms:1,was:1,act:'',sh:''};r.go({a:'gSheet',v:'rst'});assert(/帶著轉世：神遊 Rank 99/.test(r.$('gate').innerHTML));r.$('grst').value='2887';r.go({a:'gReset'});r.go({a:'rbGo'});r.enter();assert.strictEqual(r.d.mLv('wander',0),99);
// 0.07.59 以前寄的是陣列
r=boot({[RB]:'["tl"]'});assert.deepStrictEqual(r.d.S.so,['tl']);
console.log('wander-keep ok');
