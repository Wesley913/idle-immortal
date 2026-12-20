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
go({a:'brk'});// open 境界突破 details
go({tab:'meditate'});assert(els.panel.innerHTML.includes('突破資源')&&els.panel.innerHTML.includes('元嬰果'));
d.breakthrough();assert(S.realm===2&&S.qi===1e12,'blocked without mats');
d.mats();S.inv.h2=25;const R=Math.random;Math.random=()=>0;d.breakthrough();Math.random=R;
assert(S.realm===3&&S.inv.h2===5&&!S.inv.c2&&!S.inv.b1,'consumed '+JSON.stringify(S.inv));
console.log('break mats ok');
// 坊市: 天材地寶 always in stock; rotating goods
S.inv={};S.stones=1e6;go({tab:'market'});assert(els.panel.innerHTML.includes('化神花')&&els.panel.innerHTML.includes('常備'));
go({a:'buytc'});assert(S.inv.c3===1&&S.stones===1e6-d.tcBuy(3)&&d.tcBuy(3)>60000,'tc bought');
d.mkCheck();assert(S.mk.g.length===4&&S.mk.t>Date.now());
const g=S.mk.g[0],n0=g.n,st=S.stones;go({a:'buy',i:'0'});assert(g.n===n0-1&&S.inv[g.i]===1&&S.stones<st,'buy');
const old=JSON.stringify(S.mk.g);let changed=false;for(let k=0;k<5&&!changed;k++){go({a:'mkref'});changed=JSON.stringify(S.mk.g)!==old;}assert(changed,'refresh');
console.log('market ok');
// consumables refill 氣精神
S.inv.qx=1;S.en.j=10;go({a:'use',i:'qx'});assert(S.en.j===60&&!S.inv.qx,'qx');
// 收購: 3 orders at ×1.5–2.5, limited quantity, sold by hand; shown in the ring
{S.realm=2;S.mk=null;d.mkCheck();const b=S.mk.b;assert(b.length===3&&b.every(x=>x.m>=1.5&&x.m<=2.5&&x.n>=1),'bids '+JSON.stringify(b));
 const o=b[0],n0=o.n;S.inv={[o.i]:n0+5};const st=S.stones;go({a:'bid',k:'0',n:'1'});
 assert(S.inv[o.i]===n0+4&&S.stones===st+Math.round(d.ITEMS[o.i].p*o.m),'sell one '+JSON.stringify([o,S.inv,S.stones-st,S.log[0]]));
 go({a:'bid',k:'0',n:'all'});assert(S.inv[o.i]===5&&o.n===0,'capped by order '+S.inv[o.i]);
 go({a:'bid',k:'0',n:'all'});assert(S.inv[o.i]===5,'order filled');
 go({tab:'market'});assert(els.panel.innerHTML.includes('收購')&&els.panel.innerHTML.includes('已收滿')&&/收購<span[^>]*>(\d+ 小時 )?\d+ 分後換單/.test(els.panel.innerHTML),'bid countdown');
 const o2=b[1];go({tab:'bag'});S.inv[o2.i]=1;go({a:'sub',sk:'bag',g:'all'});assert(els.panel.innerHTML.includes('坊市收購中'),'ring hint');
 // nav dot while an order can be filled; selling from the ring fills the order first
 assert(els.active.innerHTML.includes('aria-label="有可交的收購"'),'market dot');S.inv[o2.i]=o2.n+2;const want=o2.n;go({a:'sell',i:o2.i,n:'all'});assert(o2.n===0&&!S.inv[o2.i]&&S.log[0].m.includes('坊市收購 '+want),'ring sale fills bid '+S.log[0].m);
 // old save without orders gets them
 delete S.mk.b;d.mkCheck();assert(S.mk.b.length===3);}
console.log('bids ok');
// 收購: only tiers realm-1 … realm+1; lower tiers ask for more (×1 / ×2 / ×3)
{const d=window.__dbg,S=d.S,r0=S.realm;S.realm=4;
 for(let k=0;k<300;k++)for(const b of d.bidGen()){const t=+b.i.match(/\d+$/)[0],lo=/^[tf]/.test(b.i)?2:10,hi=/^[tf]/.test(b.i)?6:30,m=6-t;
  assert(t>=3&&t<=5,'tier '+b.i);assert(b.n>=lo*m&&b.n<=hi*m,'qty '+b.i+' '+b.n);}
 S.realm=r0;}
console.log('bid tiers ok');
// 靈獸蛋提醒：這次換貨有蛋、身上沒蛋、沒在孵化、沒養靈寵時，坊市分頁亮點（比照收購提醒）
{const d=window.__dbg,S=d.S;S.realm=4;S.layer=11;S.ul.pet=true;S.pet={cur:null,h:null};S.inv={};S.mk=null;d.mkCheck();S.mk.b=[];
 const dot=()=>{go({tab:'bag'});return els.active.innerHTML.includes('aria-label="坊市有靈獸蛋"');};
 S.mk.eg=-1;assert(!dot(),'no egg on sale, no dot');
 S.mk.eg=1;assert(dot(),'egg on sale, dot');
 S.inv.eg0=1;assert(!dot(),'holding an egg, no dot');delete S.inv.eg0;
 S.pet.h={i:0,q:0};assert(!dot(),'hatching, no dot');S.pet.h=null;
 S.pet.cur=2;assert(!dot(),'pet kept, no dot');S.pet.cur=null;
 S.realm=1;assert(!dot(),'before 金丹, no dot');S.realm=4;
 S.stones=0;assert(dot(),'dot even when short of stones');
 S.stones=1e9;go({tab:'market'});go({a:'buyegg',i:'1'});assert(S.inv.eg1===1&&!dot(),'bought, dot gone');}
console.log('egg dot ok');
