// 0.06.45: after a fresh start or a restart, the five top buttons (角色、圖鑑、乾坤袋、洞府、設定) show a dot until tapped once; old saves get none
const fs=require('fs'),assert=require('assert'),path=require('path');
const js=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const OLD=process.env.RB_OLD==='1';
const store=OLD?{wendao_dongfu_v1:JSON.stringify({xp:{meditate:0},inv:{},t:Date.now()})}:{};
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]};global.setInterval=()=>{};eval(js);
const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}});
const FIVE=['char','codex','bag','home','set'],top=()=>window.__dbg.moHtml(),dot=t=>(top().split('data-tab="'+t+'"')[1]||'').split('</button>')[0].includes('ndot');
if(OLD){
  // old save loaded after the update: no dots on any of the five
  go({tab:'meditate'});assert(!FIVE.some(k=>d.S.nw&&d.S.nw[k]),'old save: no dots');
  assert(!dot('char')&&!dot('bag')&&!dot('set'),'old save: none drawn');
  console.log('rbdot old ok');return;
}
// brand-new game: all five marked; the open ones draw a dot
assert(FIVE.every(k=>d.S.nw&&d.S.nw[k]),'new game marks five '+JSON.stringify(d.S.nw));
go({a:'gEnter'});go({tab:'meditate'});
assert(dot('char')&&dot('bag')&&dot('set'),'dots drawn on open buttons');
assert(!(d.S.nw.meditate),'main tabs not marked');
// tap 角色 once: only its dot goes out, and it stays out after leaving
go({tab:'char'});go({tab:'meditate'});
assert(!d.S.nw.char&&!dot('char'),'char dot cleared');assert(dot('bag')&&dot('set'),'others stay');
go({tab:'set'});go({tab:'meditate'});assert(!dot('set')&&dot('bag'),'set cleared, bag stays');
// 洞府/圖鑑 not open yet: the mark waits for them
assert(d.S.nw.home&&d.S.nw.codex,'locked ones keep the mark');
// restart (轉世重修): all five light again
go({tab:'bag'});go({tab:'meditate'});assert(!dot('bag'),'bag cleared');
go({a:'rstKeepOk'});go({a:'rbGo'});go({a:'gEnter'});go({tab:'meditate'});
assert(FIVE.every(k=>d.S.nw[k]),'restart relights all five');assert(dot('char')&&dot('bag')&&dot('set'),'drawn again after restart');
// the old save case runs in its own process
const r=require('child_process').spawnSync(process.execPath,[__filename],{env:Object.assign({},process.env,{RB_OLD:'1'}),encoding:'utf8'});
assert.strictEqual(r.status,0,r.stderr);assert(r.stdout.includes('rbdot old ok'));
console.log('rbdot ok');
