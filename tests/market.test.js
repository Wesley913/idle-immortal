const assert=require('assert');
const {els,clk}=require('./load');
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
S.inv={};S.stones=1e6;go({tab:'market'});go({a:'sub',sk:'market',g:'購買'});assert(els.panel.innerHTML.includes('化神花')&&els.panel.innerHTML.includes('常備'));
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
 go({tab:'market'});go({a:'sub',sk:'market',g:'出售'});assert(els.panel.innerHTML.includes('收購')&&els.panel.innerHTML.includes('已收滿')&&/收購<span[^>]*>(\d+ 小時 )?\d+ 分後換單/.test(els.panel.innerHTML),'bid countdown');
 const o2=b[1];go({tab:'bag'});S.inv[o2.i]=1;go({a:'sub',sk:'bag',g:'all'});assert(els.panel.innerHTML.includes('>收</b>'),'ring badge');go({a:'bsel',i:o2.i});assert(els.panel.innerHTML.includes('坊市收購中：每件 '),'ring hint');
 // nav dot while an order can be filled; selling from the ring fills the order first
 assert(window.__dbg.moHtml().includes('aria-label="有可交的收購"'),'market dot');S.inv[o2.i]=o2.n+2;const want=o2.n;go({a:'sell',i:o2.i,n:'all'});assert(o2.n===0&&!S.inv[o2.i]&&S.log[0].m.includes('坊市收購 '+want),'ring sale fills bid '+S.log[0].m);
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
 const dot=()=>{go({tab:'bag'});return window.__dbg.moHtml().includes('aria-label="坊市有靈獸蛋"');};
 S.mk.eg=-1;assert(!dot(),'no egg on sale, no dot');
 S.mk.eg=1;assert(dot(),'egg on sale, dot');
 S.inv.eg0=1;assert(!dot(),'holding an egg, no dot');delete S.inv.eg0;
 S.pet.h={i:0,q:0};assert(!dot(),'hatching, no dot');S.pet.h=null;
 S.pet.cur=2;assert(!dot(),'pet kept, no dot');S.pet.cur=null;
 S.realm=1;assert(!dot(),'before 金丹, no dot');S.realm=4;
 S.stones=0;assert(dot(),'dot even when short of stones');
 S.stones=1e9;go({tab:'market'});go({a:'buyegg',i:'1'});assert(S.inv.eg1===1&&!dot(),'bought, dot gone');}
console.log('egg dot ok');
// 0.07.75 坊市分購買／出售／仙緣：突破缺的標還缺幾個、一次買多個（長按）、能交的單排最前面、跟著紅點開對頁
{const d=window.__dbg,S=d.S,P=()=>els.panel.innerHTML,on=()=>(P().match(/data-g="([^"]+)" aria-pressed="true"/)||[])[1];
 S.realm=3;S.layer=4;S.pet={cur:2,h:null};S.stones=1e9;S.inv={h3:14,l3:5};S.mk=null;d.mkCheck();S.mk.gl=0;
 S.mk.g=[{i:'h3',n:8},{i:'qx',n:3},{i:'b1',n:1},{i:'o1',n:0}];S.mk.b=[{i:'p4',m:2,n:0},{i:'w4',m:1.5,n:9},{i:'l3',m:2,n:12}];
 go({tab:'bag'});go({tab:'market'});assert.strictEqual(on(),'出售','a fillable order opens the selling page');
 const ks=[...P().matchAll(/class="mkn" data-a="info" data-i="([^"]+)"/g)].map(m=>m[1]);assert.deepStrictEqual(ks,['l3','w4','p4'],'fillable, then missing, then filled');
 assert(P().includes('data-k="2" data-n="all" data-hold')&&P().includes('全交得')&&/data-a="goTab"[^>]*>前往煉製/.test(P()),'sell all by holding, or go and make it');
 assert(/\.mkw\{[^}]*white-space:nowrap;overflow:hidden;text-overflow:ellipsis/.test(require('fs').readFileSync(__dirname+'/../index.html','utf8')),'掌櫃那句固定一行');
 go({tab:'bag'});go({tab:'market'});go({a:'sub',sk:'market',g:'購買'});assert(P().includes('突破還缺 6')&&/data-i="0" data-n="6" data-hold>長按買齊 6/.test(P()),'buy just what the ascension lacks');
 assert(/data-i="1" data-n="3" data-hold>長按買 3/.test(P())&&!P().includes('data-i="3" data-n')&&P().includes('售罄'),'whole stock, nothing when sold out');
 const c=d.ITEMS.h3.p*3,s0=S.stones;go({a:'buy',i:'0',n:'6',hold:''});assert.strictEqual(S.inv.h3,14,'a tap is not enough');
 go({a:'buy',i:'0',n:'6'});assert(S.inv.h3===20&&S.stones===s0-6*c&&S.mk.g[0].n===2&&!P().includes('突破還缺 6'),'six at once');
 S.stones=c*1.5;go({a:'buy',i:'0',n:'99'});assert(S.inv.h3===21&&S.mk.g[0].n===1&&S.stones===c*0.5,'no more than you can pay for');
 for(const n of ['-3','0.5','x'])go({a:'buy',i:'0',n});assert(S.mk.g[0].n>=0&&S.inv.h3===21&&S.stones===c*0.5,'odd amounts do nothing');
 S.stones=1e9;go({a:'goTab',v:'bag'});go({a:'sub',sk:'market',g:'出售'});go({a:'goTab',v:'market'});assert.strictEqual(on(),'購買','jumping here to get an item opens the buying page');}
console.log('market pages ok');
