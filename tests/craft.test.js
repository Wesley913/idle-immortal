const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
// old save: alch 5000 xp, forge 9000 xp, mastery on both, forging armor id 6 in progress
const old={xp:{meditate:0,gather:0,alch:5000,forge:9000,sword:0,vit:0},mx:{alch:{0:100,50:7},forge:{3:40,15:8}},up:{qi:0,gather:0,craft:2,dojo:0},stones:10,act:{t:'skill',sk:'forge',id:6,prog:500},t:Date.now()};
const store={wendao_dongfu_v1:JSON.stringify(old)};global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
assert(S.xp.craft===9000&&!('alch' in S.xp)&&!('forge' in S.xp),'xp max');
assert(S.mx.craft[0]===100&&S.mx.craft[50]===7&&S.mx.craft[203]===40&&S.mx.craft[215]===8&&!S.mx.alch&&!S.mx.forge,'mastery '+JSON.stringify(S.mx));
assert(S.act.sk==='craft'&&S.act.id===206&&d.SK.craft.acts.find(a=>a.id===206).out==='a0','act moved to armor');
assert(S.log[0].m.includes('合併為「煉製」')&&S.up.craft===2);
// one tab, two groups, no id collisions
assert(els.tabs.innerHTML.includes('data-tab="craft"')&&!els.tabs.innerHTML.includes('煉丹')&&!els.tabs.innerHTML.includes('煉器'));
S.ul.combat=true;go({tab:'craft'});const h=els.panel.innerHTML;assert(h.includes('data-a="mnT" data-g="武器"')&&h.includes('data-id="206"')&&!h.includes('data-id="50"'),'groups');
const ids=d.SK.craft.acts.map(a=>a.id);assert(new Set(ids).size===ids.length&&ids.length===9+3+18+9+8+9+1,'unique ids');
console.log('craft ok');
// 釣魚 → 烹飪: fish cook into a healing dish that works as combat supply
{const g=d.SK.gather.acts.filter(a=>a.grp==='釣魚'),c=d.SK.craft.acts.filter(a=>a.grp==='烹飪'&&!a.rcp);assert(g.length===9&&c.length===9&&c[0].inp.fi0===1&&c[0].inp.h0===2&&c[0].out==='fd0','fish/cook acts');
 const R=Math.random;d.S.inv={};d.S.xp.gather=0;d.S.qi=1e6;d.S.layer=10;d.S.en={j:50,q:50,s:50};go({a:'start',sk:'gather',id:'200'});// layer 10: no auto 升層 eating qi
 Math.random=()=>0.5;d.advance(3700);assert(!d.S.inv.fi0&&d.S.xp.gather===1&&d.S.en.s===50&&d.S.qi===1e6,'miss costs nothing '+JSON.stringify([d.S.inv,d.S.xp.gather,d.S.en,d.S.qi]));
 {const q=[0.5];Math.random=()=>q.length?q.shift():0.1;}d.advance(3700);// first roll misses the bite (10%+ since v0.06.14)assert(!d.S.inv.fi0&&d.S.en.s>50&&d.S.en.j>50,'miss may restore 神 and 精');
 {const q=[0.5];Math.random=()=>q.length?q.shift():0.05;}{const j=d.S.en.j,x=d.S.xp.gather;d.advance(3700);assert(d.S.inv.h0===1&&!d.S.inv.fi0&&d.S.en.j===j&&d.S.xp.gather===x+1,'snag: same-tier herb, no 精 cost, 1 xp');}
 Math.random=()=>0.01;const j=d.S.en.j;d.advance(3700);Math.random=R;assert(d.S.inv.fi0>=1&&d.S.en.j>=j+4&&d.S.xp.gather>0,'bite: fish, big 精 restore, xp');go({a:'stop'});
 d.S.inv={fi0:1,h0:2};d.S.qi=1e6;go({a:'start',sk:'craft',id:'600'});d.advance(3500);assert(d.S.inv.fd0>=1&&!d.S.inv.fi0&&!d.S.inv.h0,'cooked');go({a:'stop'});}
// 養殖: colony grows by one per tend and the harvest grows with it
{const g=d.SK.gather.acts.filter(a=>a.grp==='養殖');assert(g.length===9&&g[0].out==='bg0','brood acts');
 const R=Math.random;Math.random=()=>0.99;d.S.inv={};d.S.col={300:19};d.S.qi=1e6;go({a:'start',sk:'gather',id:'300'});d.advance(4600);Math.random=R;go({a:'stop'});
 assert(d.S.col[300]===20&&d.S.inv.bg0===3,'colony 20 → 3 per tend '+JSON.stringify([d.S.col,d.S.inv]));
 d.S.col={300:50};d.S.inv={};Math.random=()=>0.99;go({a:'start',sk:'gather',id:'300'});d.advance(4600);Math.random=R;go({a:'stop'});assert(d.S.col[300]===50&&d.S.inv.bg0===6,'cap 50 → 6');}
// 煉體: under 修行, uses a pill and brood goods, trains 體魄
{d.S.ul.combat=true;d.S.ul.vit=true;d.S.hp=d.maxHp();d.S.inv={p0:2,bg0:4};d.S.xp.vit=0;d.S.act=null;go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'煉體'});
 assert(els.panel.innerHTML.includes('鐵布衫')&&els.panel.innerHTML.includes('data-sk="vit"'),'煉體 tab');
 go({a:'start',sk:'vit',id:'0'});d.advance(60000);go({a:'stop'});assert(d.S.xp.vit>0&&d.S.inv.p0===1&&d.S.inv.bg0===2,'tempered '+JSON.stringify(d.S.inv));
 go({a:'sub',sk:'meditate',g:'奇功'});assert(els.panel.innerHTML.includes('尚未領悟任何奇功'),'奇功 not learned yet');go({a:'sub',sk:'meditate',g:'修煉'});}
// 咖啡: a missed cast may hook a bean; the 坊市 recipe (needs a bean) unlocks 煮咖啡; a cup restores 3 精, drinkable back to back
{const R=Math.random;d.S.ul.market=true;d.S.rcp={};d.S.inv={};d.S.qi=1e6;go({a:'start',sk:'gather',id:'200'});Math.random=()=>0.01;
 // 0.01: below the bite chance (10%+) would catch a fish, so use a miss roll then a coffee roll
 {const q=[0.5,0.5,0.005];Math.random=()=>q.length?q.shift():0.5;d.advance(3700);}Math.random=R;go({a:'stop'});assert(d.S.inv.cb===1,'bean '+JSON.stringify(d.S.inv));
 go({tab:'craft'});go({a:'sub',sk:'craft',g:'烹飪'});assert(!els.panel.innerHTML.includes('煮咖啡'),'hidden before recipe');
 d.S.stones=1000;go({tab:'market'});go({a:'sub',sk:'market',g:'購買'});assert(els.panel.innerHTML.includes('食譜：咖啡'),'recipe on sale');go({a:'buyrcp'});assert(d.S.rcp.coffee&&d.S.stones===0,'bought');
 go({tab:'craft'});go({a:'sub',sk:'craft',g:'烹飪'});assert(els.panel.innerHTML.includes('煮咖啡'),'brew shown');
 d.S.inv={cb:4};{const R2=Math.random;Math.random=()=>0.99;go({a:'start',sk:'craft',id:'650'});d.advance(6200);Math.random=R2;}go({a:'stop'});// 0.99: no double outputassert(d.S.inv.cf===2&&!d.S.inv.cb,'brewed '+JSON.stringify(d.S.inv));
 d.S.en.j=50;go({a:'use',i:'cf'});go({a:'use',i:'cf'});assert(d.S.en.j===56&&!d.S.inv.cf,'drank two');}
{const R=Math.random;d.S.rcp={coffee:1};d.S.inv={cb:2};Math.random=()=>0.05;go({a:'start',sk:'craft',id:'650'});d.advance(3100);Math.random=R;go({a:'stop'});
 assert(d.S.inv.cfx===1&&!d.S.inv.cf,'strong '+JSON.stringify(d.S.inv));d.S.en.j=10;go({a:'use',i:'cfx'});assert(d.S.en.j===40,'30 精');}
// 提神（0.08.61）：咖啡後 4 小時內精的消耗減半，特濃咖啡是提神plus、剩 20% 且優先（0.08.62），氣與神照舊；再喝重新算 4 小時不累加；快樂水沒有；過期、離線、冬眠都對
{const H=3600e3,S=d.S,N=Date.now;let now=N();Date.now=()=>now;const drain=()=>{S.cond={};S.qi=1e15;S.en={j:80,q:100,s:100};S.inv={};S.act={t:'skill',sk:'gather',id:0,prog:0};S.fx={k:'gather.0',ms:0};d.advance(500);S.fx.ms=1e9;S.en={j:80,q:100,s:100};S.qi=1e15;d.advance(60e3);return [80-S.en.j,100-S.en.q];};
 S.ts=S.tp=0;S.inv={cola:1};d.useIt('cola');assert(!d.bLeft('ts')&&!d.bLeft('tp'),'cola has none');const [j0,q0]=drain();assert(j0>.5,'drains '+j0);
 for(const [c,b,m] of [['cf','ts',.5],['cfx','tp',.2]]){S.ts=S.tp=0;S.inv={[c]:2};d.useIt(c);assert(d.bLeft(b)===4*H&&!d.bLeft(b==='ts'?'tp':'ts'),c);now+=H;d.useIt(c);assert(d.bLeft(b)===4*H,'resets, no stacking');const [j1,q1]=drain();assert(Math.abs(j1-j0*m)<1e-6&&Math.abs(q1-q0)<.3,c+' '+j1+' of '+j0+' 氣 '+q1+' '+q0);}
 S.inv={cf:1};now+=H;d.useIt('cf');assert(Math.abs(drain()[0]-j0*.2)<1e-6,'plus wins over a later coffee');now+=3*H;assert(!d.bLeft('tp')&&Math.abs(drain()[0]-j0/2)<1e-6,'then the plain one');
 S.tp=now+H;go({a:'cond',i:'tp'});assert(/提神plus[^]*只剩 20%/.test(els.modal.innerHTML)&&!/undefined|NaN/.test(els.modal.innerHTML),'plus help');go({a:'closeModal'});S.tp=0;S.ts=now+H;
 go({a:'cond',i:'ts'});assert(/提神[^]*精神（精）的消耗減半[^]*重新從 4 小時算起/.test(els.modal.innerHTML)&&!/undefined|NaN/.test(els.modal.innerHTML),'status help');go({a:'closeModal'});
 const left=S.ts;assert(d.normalize(JSON.parse(JSON.stringify(S))).ts===left,'saved');now+=4*H;assert(!d.bLeft('ts')&&Math.abs(drain()[0]-j0)<1e-6,'wears off');
 S.ts=0;S.act=null;S.fx=null;Date.now=N;}
// 飲品 sit in the 食物 tab, not 丹藥; their info (and 咖啡豆's) says where they come from
{d.S.inv={cf:1,cfx:1,cola:1,yq:1};const ids=t=>d.bagIds(t).join();assert(ids('food')==='cf,cfx,cola'&&ids('pill')==='yq','drinks tab '+ids('food')+' | '+ids('pill'));
 d.S.inv.cb=1;for(const i of ['cf','cfx','cola','cb']){go({a:'info',i});const h=els.modal.innerHTML;assert(h.includes('取得')&&!/undefined|NaN/.test(h),i+' info '+h);assert(h.includes('飲用')===(i!=='cb'),i+' button');go({a:'closeModal'});}}
// 肥宅快樂水: a missed cast may hook one; it restores 氣, 精, 神 by 1 each
{const R=Math.random;d.S.inv={};d.S.layer=10;d.S.xp.gather=1e9;go({a:'start',sk:'gather',id:'204'});
 {const q=[0.5,0.5,0.5,0.005];Math.random=()=>q.length?q.shift():0.5;d.advance(5500);}Math.random=R;go({a:'stop'});assert(d.S.inv.cola===1,'cola '+JSON.stringify(d.S.inv));
 d.S.en={j:10,q:10,s:10};go({a:'use',i:'cola'});assert(d.S.en.j===11&&d.S.en.q===11&&d.S.en.s===11,'all +1');
 go({a:'info',i:'ys'});assert(els.modal.innerHTML.includes('神'),'single-energy item text still works');go({a:'closeModal'});}
