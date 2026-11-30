const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
const R=Math.random;const ready=r=>{S.realm=r;S.layer=10;S.qi=1e12;S.xp.meditate=1e9;S.bp=false;};
// 煉氣→築基: no tribulation
ready(0);S.hp=1;Math.random=()=>0;d.breakthrough();Math.random=R;assert(S.realm===1,'no trib from 煉氣');
// 築基→金丹 with full hp and strong body: survives 3 strikes
ready(1);S.xp.vit=1e9;S.hp=d.maxHp();go({tab:'meditate'});assert(els.panel.innerHTML.includes('天劫：3 道天雷')&&els.panel.innerHTML.includes('預計扛得過'));
Math.random=()=>0;d.breakthrough();Math.random=R;assert(S.realm===2&&S.log[1].m.includes('扛過 3 道天雷'),'survived '+S.log[1].m);
// low hp: falls, loses 3 layers, stays in realm, hp 10%
ready(2);S.xp.vit=0;S.hp=5;go({tab:'meditate'});assert(els.panel.innerHTML.includes('可能扛不過')&&els.panel.innerHTML.includes('5 道天雷'));
Math.random=()=>0;d.breakthrough();Math.random=R;
assert(S.realm===2&&S.layer===7&&S.hp===Math.floor(d.maxHp()*0.1)&&S.log[0].m.includes('修為跌落 3 層'),'fell '+S.layer+' '+S.log[0].m);
// failed chance roll: no tribulation, layers kept
ready(2);S.hp=5;Math.random=()=>0.99;d.breakthrough();Math.random=R;assert(S.layer===10&&!S.log[0].m.includes('天雷'),'chance fail skips trib');
console.log('trib ok');
