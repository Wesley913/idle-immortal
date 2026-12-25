// 靈寵可以繼承（0.07.61）：不看境界；親密度照舊、同步率留一半但不低於剛孵化、吃飽了來；小布袋、幫工與蛋不帶；遺忘前程不帶；進洞府前關掉也不丟
const fs=require('fs'),assert=require('assert');const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
function boot(store={}){const els={};let clk;global.window={__TEST:1,addEventListener(){}};
  global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},value:'',querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
  global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};global.setInterval=()=>{};(0,eval)(js.replace('window.__dbg={','window.__dbg={isOpen,petFull,petV,ringCap,dispatch,petWork,checkUnlocks,'));
  const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}});return {d,go,store,$:i=>document.getElementById(i),P:()=>document.getElementById('panel').innerHTML,enter(){for(const x of [{a:'gStep',v:'name'},{a:'gSkip'},{a:'gEnter'}])go(x);},
    pet(cur,sy,am,so=[]){const S=d.S,n=Date.now();S.so=so;S.so0=[];S.mx={};S.pet={cur,h:null,sy,am,st:n,ad:n,fz:n+3600e3,f12:1,bag:{it:{h0:9},qi:5,xp:{},mx:{}},dp:{t:n,k:'med',p:0}};S.ul.pet=true;go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});},reset(v){document.getElementById('rstCode').value='2887';go({a:'reset',v});go({a:'rbGo'});}};}
const RB='wendao_dongfu_v1_rb';
let r=boot();r.enter();const cap=r.d.ringCap();
r.pet(1,80,92.5);assert(/繼承前世<\/button>/.test(r.P())&&/<li>碧水靈狐，親密度照舊，同步率 80% → 41\.3%<\/li>/.test(r.P()),'80 的一半低於剛孵化，用 41.3');
r.pet(1,95,92.5);assert(/95% → 47\.5%/.test(r.P()));
r.reset('keep');assert.strictEqual(r.d.gate.k,'first');r=boot(r.store);r.enter();// 進洞府前關掉重開
let S=r.d.S;assert.deepStrictEqual([S.pet.cur,S.pet.am,S.pet.sy,S.pet.h],[1,92.5,47.5,null]);assert(!S.pet.bag&&!S.pet.dp,'小布袋與幫工不帶');assert(r.d.petFull()>99,'吃飽了來');
assert(r.d.isOpen('pet')&&r.d.petV(1)===10&&r.d.ringCap()===cap+5&&S.realm===0&&S.layer===1,'一開場就跟著、加成照舊');assert(S.cl.p[1]&&S.log.some(e=>e.m==='碧水靈狐跟著你來到這一世'));assert(!(RB in r.store));
r.d.checkUnlocks();assert.strictEqual(r.d.S.mail.pet,0,'跟著轉世的靈寵不寄新功能的信');
r.go({tab:'pet'});assert(/碧水靈狐/.test(r.P()));r.d.dispatch('med');assert.strictEqual(S.pet.dp.k,'med','煉氣期一層就能幫忙修煉');S.pet.dp.t-=3600e3;S.pet.st=Date.now();r.d.petWork();assert(S.pet.bag.qi>0);
r=boot(r.store);assert.strictEqual(r.d.S.pet.cur,1,'存檔重開還在');r.go({a:'gEnter'});
// 遺忘前程、還沒孵化的蛋：不帶
r.pet(0,95,80);r.reset('drop');r.enter();assert(r.d.S.pet.cur==null&&!r.d.isOpen('pet'));
r.d.S.inv.eg2=1;r.go({tab:'set'});r.go({a:'sub',sk:'set',g:'存檔'});assert(/重置遊戲<\/button>/.test(r.P())&&/輸入 2887 再按重置遊戲。/.test(r.P()),'只有蛋：一個按鈕');r.d.S.pet.h={i:2,q:9};r.reset();r.enter();assert(r.d.S.pet.cur==null&&!r.d.S.pet.h&&!r.d.S.inv.eg2);
// 有神通會散：確認視窗寫明靈寵照樣帶走；登入頁也寫
r.pet(2,60,75,['tl']);r.reset('keep');assert(/照樣帶走：青羽靈鶴/.test(r.$('modal').innerHTML));r.go({a:'rstKeepOk'});r.go({a:'rbGo'});r.enter();assert('rb' in r.d.S.mail,'只帶靈寵轉世也收得到「又見面了」');assert(!r.d.S.so.length&&r.d.S.pet.cur===2&&r.d.S.pet.sy===41.3);
r.d.gate={k:'back',li:[],ms:1,was:1,act:'',sh:''};r.go({a:'gSheet',v:'rst'});assert(/帶著轉世：青羽靈鶴/.test(r.$('gate').innerHTML));r.$('grst').value='2887';r.go({a:'gReset'});r.go({a:'rbGo'});r.enter();assert.strictEqual(r.d.S.pet.cur,2);
// 0.07.60 寄的沒有靈寵
r=boot({[RB]:'{"so":["tl"],"wd":null}'});assert(r.d.S.so[0]==='tl'&&r.d.S.pet.cur==null);
assert(!Object.keys(r.d.S.mail).some(k=>/^pt/.test(k)),'沒有靈寵就不寄');
// 靈寵來信（0.08.00）：每一種各一封，只有跟著來的那隻寄；讀過、存檔重開都不會再寄；有英文
const EN=eval('('+js.match(/const EN_DICT=(\{.*\});?/)[1]+')');
for(const [i,n] of [[0,'靈鼠來信'],[1,'靈狐來信'],[2,'靈鶴來信']]){r=boot({});r.pet(i,60,75);r.reset();r.enter();const pt=()=>Object.keys(r.d.S.mail).filter(k=>/^pt\d$/.test(k)).map(k=>k+r.d.S.mail[k]).join();
assert.strictEqual(pt(),'pt'+i+'1',n);r.go({tab:'mail'});assert(r.P().includes(n)&&/我好像又重生了/.test(r.P()));assert.strictEqual(pt(),'pt'+i+'0');r.d.save();r=boot(r.store);r.go({a:'gEnter'});assert.strictEqual(pt(),'pt'+i+'0','重開不再寄');
assert(EN[n],n);}
console.log('pet-keep ok');
