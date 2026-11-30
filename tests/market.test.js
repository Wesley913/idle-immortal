const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true,market:true};
// breakthrough needs resources; consumed on the attempt
S.realm=2;S.layer=10;S.qi=1e12;S.xp.meditate=1e9;S.xp.vit=1e9;S.hp=d.maxHp();S.inv={};
const m=d.breakMat(2);assert(m.h2===20&&m.o2===10&&m.l2===5&&m.b1===1&&m.c2===1,'mats '+JSON.stringify(m));
go({tab:'meditate'});assert(els.panel.innerHTML.includes('突破資源')&&els.panel.innerHTML.includes('元嬰果'));
d.breakthrough();assert(S.realm===2&&S.qi===1e12,'blocked without mats');
d.mats();S.inv.h2=25;const R=Math.random;Math.random=()=>0;d.breakthrough();Math.random=R;
assert(S.realm===3&&S.inv.h2===5&&!S.inv.c2&&!S.inv.b1,'consumed '+JSON.stringify(S.inv));
console.log('break mats ok');
// 坊市: 天材地寶 always in stock; rotating goods
S.inv={};S.stones=1e6;go({tab:'market'});assert(els.panel.innerHTML.includes('化神花')&&els.panel.innerHTML.includes('常備'));
go({a:'buytc'});assert(S.inv.c3===1&&S.stones===1e6-60000,'tc bought');
d.mkCheck();assert(S.mk.g.length===4&&S.mk.t>Date.now());
const g=S.mk.g[0],n0=g.n,st=S.stones;go({a:'buy',i:'0'});assert(g.n===n0-1&&S.inv[g.i]===1&&S.stones<st,'buy');
const old=JSON.stringify(S.mk.g);let changed=false;for(let k=0;k<5&&!changed;k++){go({a:'mkref'});changed=JSON.stringify(S.mk.g)!==old;}assert(changed,'refresh');
console.log('market ok');
// consumables refill 氣精神
S.inv.qx=1;S.en.j=10;go({a:'use',i:'qx'});assert(S.en.j===60&&!S.inv.qx,'qx');
// 靈石輔助: double qi for stones, nothing spent when qi is capped
S.realm=0;S.layer=1;S.qi=0;S.en.s=100;S.cond.s=false;S.act=null;S.stones=100;S.ss=true;
d.start('meditate',0);d.advance(3100);const q1=S.qi;assert(S.stones===96&&q1>=16,'stone qi '+q1+' '+S.stones);
S.layer=10;S.qi=d.qiMax();const s1=S.stones;d.advance(3000);assert(S.stones===s1,'no burn when full');
console.log('stone meditate ok');
