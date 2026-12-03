const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true,market:true};
// kills earn 因果
S.realm=1;S.layer=1;S.xp.sword=1e9;S.xp.vit=1e9;S.hp=d.maxHp();S.bs[0]={k:0,cd:1e12};S.yg=0;
go({a:'fight',z:'0'});d.encounter('mob');d.advance(60000);assert(S.yg>0,'yg '+S.yg);
// 仙緣 opens at 50 因果
go({a:'stop'});S.yg=60;d.advance(500);assert(S.ul.fate,'unlocked');go({a:'closeModal'});
go({tab:'market'});assert(els.panel.innerHTML.includes('求緣一次'),'仙緣 inside 坊市');
// one draw costs 50 and records an event
go({a:'stop'});go({a:'draw',n:'1'});assert(S.yg===10&&S.log[0].m.startsWith('仙緣・'),'draw '+S.log[0].m);
go({a:'draw',n:'1'});assert(S.yg===10,'not enough');
// each event kind: rolls 0→頓悟, .3→靈石; 功法 removed for now
const R=Math.random,seq=v=>{Math.random=()=>v;};
seq(0);const q0=S.qi;let m=d.fateEvent();assert(m.startsWith('頓悟'),m);
seq(0.3);const st=S.stones;m=d.fateEvent();assert(m.includes('靈石')&&S.stones>st,m);
// 十連
S.yg=450;go({a:'draw',n:'10'});assert(S.yg===0&&S.log.slice(0,30).filter(e=>e.m.startsWith('仙緣・')).length>=10);
go({tab:'market'});assert(els.panel.innerHTML.includes('此番機緣')&&!els.panel.innerHTML.includes('功法'));
console.log('fate ok');
for(let k=0;k<50;k++){const m=d.fateEvent();assert(!m.includes('功法'),m);}assert(d.gfV('hp')===0,'功法 off');
