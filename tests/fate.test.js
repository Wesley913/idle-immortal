const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true,market:true};
// kills earn 因果
S.realm=1;S.layer=1;S.xp.sword=1e9;S.xp.vit=1e9;S.hp=d.maxHp();S.bs[0]={k:0,cd:1e12};S.yg=0;
go({a:'fight',z:'0'});d.encounter('elite');d.advance(60000);assert(S.yg>0,'yg '+S.yg);
// 仙緣 opens at 50 因果
go({a:'stop'});S.yg=60;d.advance(500);assert(S.ul.fate,'unlocked');go({a:'closeModal'});
go({tab:'fate'});assert(els.panel.innerHTML.includes('求緣一次'));
// one draw costs 50 and records an event
go({a:'stop'});go({a:'draw',n:'1'});assert(S.yg===10&&S.log[0].m.startsWith('仙緣・'),'draw '+S.log[0].m);
go({a:'draw',n:'1'});assert(S.yg===10,'not enough');
// each event kind: rolls 0→頓悟, .3→靈石, .97→功法
const R=Math.random,seq=v=>{Math.random=()=>v;};
seq(0);const q0=S.qi;let m=d.fateEvent();assert(m.startsWith('頓悟'),m);
seq(0.3);const st=S.stones;m=d.fateEvent();assert(m.includes('靈石')&&S.stones>st,m);
seq(0.97);S.gf={};m=d.fateEvent();assert(m.includes('功法')&&Object.values(S.gf)[0]===1,m);
// 功法 effect: 長春功 raises max hp, max 5 重 then converts to stones
Math.random=R;S.gf={};S.gfOn=['hp'];const h0=d.maxHp();S.gf.hp=5;assert(d.maxHp()>h0&&d.gfV('hp')===20,'hp');
S.gf={hp:5,qi:5,gather:5,craft:5,atk:5,def:5,trib:5,luck:5};seq(0.97);const s2=S.stones;m=d.fateEvent();Math.random=R;assert(m.includes('圓滿')&&S.stones>s2,m);
// 十連
S.yg=450;go({a:'draw',n:'10'});assert(S.yg===0&&S.log.slice(0,30).filter(e=>e.m.startsWith('仙緣・')).length>=10);
go({tab:'fate'});assert(els.panel.innerHTML.includes('此番機緣')&&els.panel.innerHTML.includes('第 5 / 5 重'));
console.log('fate ok');
// 角色頁 lists 功法 and their part in the formulas
S.gf={hp:2,atk:1};S.gfOn=['hp','atk'];go({tab:'char'});const ch=els.panel.innerHTML;
assert(ch.includes('長春功')&&ch.includes('第 2 / 5 重')&&ch.includes('× 長春功 +8%')&&ch.includes('× 破軍劍訣 +5%'),'char gf');
S.gf={};go({tab:'char'});assert(!els.panel.innerHTML.includes('長春功'),'hidden when none');
console.log('char gf ok');
// 運轉 slots = realm + 1; extras idle; toggling
S.realm=1;S.gf={hp:1,atk:1,def:1};S.gfOn=['hp','atk','def'];assert(d.gfV('hp')===4&&d.gfV('atk')===5&&d.gfV('def')===0,'third idle');
go({tab:'char'});assert(els.panel.innerHTML.includes('運轉 2 / 2')&&els.panel.innerHTML.includes('（未運轉）'));
go({a:'gf',k:'def'});assert(d.gfV('def')===0,'full: cannot add');
go({a:'gf',k:'atk'});go({a:'gf',k:'def'});assert(d.gfV('atk')===0&&d.gfV('def')===5,'swap');
S.realm=2;assert(d.gfV('hp')&&d.gfV('def'));
// new 功法 auto-runs only when a slot is free
S.realm=0;S.gf={};S.gfOn=[];Math.random=()=>0.97;d.fateEvent();const k1=Object.keys(S.gf)[0];assert(S.gfOn.includes(k1),'auto on');
{const q=[0.97,0.1];Math.random=()=>q.shift();d.fateEvent();}Math.random=R;const k2=Object.keys(S.gf).find(k=>k!==k1);assert(k2&&!d.gfAct().includes(k2),'no slot '+k2);
console.log('gf slots ok');
