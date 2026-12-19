const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S;S.ul={gather:true,home:true,craft:true,combat:true,farm:true},go=x=>clk({target:{closest:()=>({dataset:x})}});
d.QI_USE.fill(0); // 靈氣 cost is covered by qiuse.test.js
// craft groups; 陣圖 is off since 0.05.71
clk({target:{closest:()=>({dataset:{tab:'craft'},classList:{contains:()=>true}})}});const h=els.mnL.innerHTML;['丹藥','武器','法寶'].forEach(g=>assert(h.includes('<span>'+g+'</span>'),g));assert(!h.includes('陣圖'));
go({tab:'combat'});assert(!els.panel.innerHTML.includes('陣圖'),'no 陣圖 card unless you own one');
assert.strictEqual(d.normalize({rv:1,nv:2,ms:{},act:{t:'skill',sk:'craft',id:400,prog:0}}).act,null,'a save drawing one stops');
S.ul.codex=true;go({tab:'codex'});assert(els.panel.innerHTML.includes('>法寶<')&&!els.panel.innerHTML.includes('>陣圖<'),'codex skips them');S.cl={i:{f0:1}};go({tab:'craft'});go({tab:'codex'});assert(/>陣圖<\/b>　<span class="num">1 \/ 1</.test(els.panel.innerHTML),'codex keeps the ones obtained');
// 法寶: craft from loot + ore, equip raises every attribute
S.inv={lj0:3,o0:4};S.en={j:100,q:100,s:100};go({a:'start',sk:'craft',id:'300'});{const R=Math.random;Math.random=()=>0.99;d.advance(5000);Math.random=R;}assert(S.inv.t0>=1&&!(S.inv.lj0>0),'crafted '+JSON.stringify(S.inv));
// 法寶 adds 攻擊／防禦 (20% of same-tier weapon / armor), not attributes
go({tab:'char'});const base=+els.panel.innerHTML.match(/根骨・[^<]*<\/small><b class="num">(\d+)/)[1];const hp0=d.maxHp(),mh0=d.maxHit();
go({a:'equip',i:'t0'});assert(S.eq.t==='t0','equipped');const I=d.ITEMS.t0;assert(I.ta===14&&I.td===10,'t0 '+I.ta+'/'+I.td);
go({tab:'char'});const after=+els.panel.innerHTML.match(/根骨・[^<]*<\/small><b class="num">(\d+)/)[1];
assert(after===base&&d.maxHp()===hp0,'attr unchanged '+base+'→'+after);assert(d.maxHit()>mh0,'atk up');assert(els.panel.innerHTML.includes('攻擊 +14')&&els.panel.innerHTML.includes('防禦 +10'),'char shows');
go({a:'unequip',s:'t'});assert(!S.eq.t&&S.inv.t0>=1);
// 陣圖: 殺伐 +30% damage, ticks only in combat, one at a time
S.inv.f0=1;S.inv.f1=1;S.stones=0;S.bs[0]={k:0,cd:1e12};
go({tab:'combat'});go({a:'md',i:'fm'});assert(els.panel.innerHTML.includes('布殺伐陣圖'));
const hit0=+els.panel.innerHTML.match(/最大傷害<\/small><b class="num">([\d.]+)/)[1];
go({a:'fm',i:'f0'});assert(S.fm.i==='f0'&&!S.inv.f0);go({tab:'combat'});
const hit1=+els.panel.innerHTML.match(/最大傷害<\/small><b class="num">([\d.]+)/)[1];assert(Math.abs(hit1-hit0*1.3)<0.11,hit0+'→'+hit1);
d.advance(60000);assert(S.fm.left===600000,'idle does not tick');
S.hp=1e9;S.qi=1e15;go({a:'fight',z:'0'});d.advance(60000);assert(S.fm&&S.fm.left<=570000,'combat ticks '+S.fm.left);
go({a:'fm',i:'f1'});assert(S.fm.i==='f1'&&S.fm.left===600000,'replaced');
S.hp=1e9;S.bs[0]={k:0,cd:1e12};{const n0=S.log.length;let seen=false;for(let i=0;i<22;i++){d.advance(30000);if(S.log.slice(0,8).some(e=>e.m.includes('效力已盡')))seen=true;}assert(!S.fm&&seen,'expires');}
console.log('treasure ok');
