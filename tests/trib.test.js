const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
const R=Math.random;const ready=r=>{S.realm=r;S.layer=10;S.qi=1e12;S.xp.meditate=1e9;S.bp=false;};
// 煉氣→築基: no tribulation
ready(0);S.hp=1;Math.random=()=>0;(d.mats(),d.breakthrough());Math.random=R;assert(S.realm===1,'no trib from 煉氣');
// 築基→金丹 with full hp and strong body: survives 3 strikes
go({a:'brk'});// open 境界突破 details
ready(1);S.xp.vit=1e9;S.hp=d.maxHp();go({tab:'meditate'});assert(els.panel.innerHTML.includes('天劫：3 道天雷')&&els.panel.innerHTML.includes('預計扛得過'));
Math.random=()=>0;(d.mats(),d.breakthrough());Math.random=R;assert(S.realm===2&&S.log[1].m.includes('扛過 3 道天雷'),'survived '+S.log[1].m);
// low hp: falls, loses 3 layers, stays in realm, hp 10%
ready(2);S.xp.vit=0;S.hp=5;go({tab:'meditate'});assert(els.panel.innerHTML.includes('可能扛不過')&&els.panel.innerHTML.includes('5 道天雷'));
Math.random=()=>0;(d.mats(),d.breakthrough());Math.random=R;
assert(S.realm===2&&S.layer===7&&S.hp===Math.floor(d.maxHp()*0.1)&&S.log.slice(0,6).some(e=>e.m.includes('修為跌落 3 層')),'fell '+S.layer);
// tribulation always comes first: survive it, then the chance roll can still fail
ready(2);S.xp.vit=1e9;S.hp=d.maxHp();Math.random=()=>0.99;(d.mats(),d.breakthrough());Math.random=R;
{const l=S.log.slice(0,8).map(e=>e.m),iT=l.findIndex(m=>m.includes('扛過')),iF=l.findIndex(m=>m.includes('突破失敗'));assert(S.realm===2&&S.layer===10&&iT>iF&&iF>=0,'trib then fail '+l.join('|'));}
console.log('trib ok');
// 靈氣上限: grows with layer, gains over the cap are lost, always covers layer cost and breakthrough
ready(1);S.layer=3;S.qi=0;const cap3=d.qiMax();d.addQi(cap3*2);assert(S.qi===cap3,'capped');
S.layer=4;assert(d.qiMax()>cap3,'cap grows with layer');
for(let r=0;r<8;r++){S.realm=r;for(let l=1;l<=10;l++){S.layer=l;assert(d.qiMax()>=(l<10?d.layerCost():d.breakCost()),'cap covers cost r'+r+' l'+l);}}
go({tab:'char'});assert(els.panel.innerHTML.includes('靈氣')&&els.panel.innerHTML.includes('生命'));
console.log('qi cap ok');
// each strike costs 生命 and 靈氣; with qi to spare 生命 damage is halved; 法寶 reduces both
// rich: qi left after breakthrough shields every strike
{ready(3);S.xp.vit=1e9;S.eq.t=null;S.hp=d.maxHp();const n=7,qc=Math.round(1e6*0.02);S.qi=d.breakCost()+qc*n;const h0=S.hp;
 Math.random=()=>0.5;(d.mats(),d.breakthrough());Math.random=R;
 assert(S.log.some(e=>e.m.includes('扛過 7 道天雷')&&e.m.includes('靈氣 −'+d.fmt(qc*n))),'qi drained '+S.log[1].m);}
// 靈氣護體 halves 生命 loss (preview); 法寶 cuts it further
ready(3);S.xp.vit=0;S.eq.t=null;S.qi=d.breakCost();go({tab:'meditate'});const noShield=+els.panel.innerHTML.match(/預計損失生命約 (\d+)/)[1];
S.qi=d.breakCost()+1e9;go({tab:'meditate'});const shield=+els.panel.innerHTML.match(/預計損失生命約 (\d+)/)[1];
assert(Math.abs(shield*2-noShield)<=2,'half '+shield+' vs '+noShield);
S.eq.t='t8';go({tab:'meditate'});const res=+els.panel.innerHTML.match(/預計損失生命約 (\d+)/)[1];assert(els.panel.innerHTML.includes('法寶減免 40%')&&res<shield,'treasure '+res);
console.log('trib qi ok');
// any failed breakthrough empties 氣精神 and starts all three 狀態
ready(2);S.en={j:100,q:100,s:100};S.hp=5;Math.random=()=>0;(d.mats(),d.breakthrough());Math.random=R;
assert(S.en.j===0&&S.en.q===0&&S.en.s===0&&S.cond.q&&S.cond.j&&S.cond.s,'trib fail drains '+JSON.stringify(S.en));
ready(2);S.en={j:100,q:100,s:100};S.xp.vit=1e9;S.hp=d.maxHp();Math.random=()=>0.99;(d.mats(),d.breakthrough());Math.random=R;
assert(S.realm===2&&S.en.s===0&&S.cond.s,'roll fail drains');
ready(2);S.en={j:100,q:100,s:100};S.xp.vit=1e9;S.hp=d.maxHp();Math.random=()=>0;(d.mats(),d.breakthrough());Math.random=R;
assert(S.realm===3&&S.en.q===100,'success keeps 氣');
console.log('fail drain ok');
// breakthrough dialog: success lists before → after, failure shows the fall
ready(2);S.en={j:100,q:100,s:100};S.xp.vit=1e9;S.hp=d.maxHp();S.bp=false;Math.random=()=>0;(d.mats(),go({a:'break'}));Math.random=R;
assert(S.realm===3&&els.modal.innerHTML.includes('突破成功！踏入元嬰期')&&els.modal.innerHTML.includes('生命上限')&&els.modal.innerHTML.includes(' → '),'ok dialog');
go({a:'closeModal'});assert(els.modal.innerHTML==='');
ready(3);S.xp.vit=0;S.hp=5;Math.random=()=>0;(d.mats(),go({a:'break'}));Math.random=R;
assert(els.modal.innerHTML.includes('天劫未過')&&els.modal.innerHTML.includes('十層 → 七層'),'trib dialog '+els.modal.innerHTML);
ready(3);S.xp.vit=1e9;S.hp=d.maxHp();Math.random=()=>0.99;(d.mats(),go({a:'break'}));Math.random=R;
assert(els.modal.innerHTML.includes('突破失敗')&&els.modal.innerHTML.includes('已扛過 7 道'),'roll dialog');
console.log('dialog ok');
// harder 天劫 (0.01.50): damage scales with 生命上限; full 生命 without qi shield falls, with full shield survives
{ready(2);S.xp.vit=1e9;S.eq.t=null;S.hp=d.maxHp();S.qi=d.breakCost();Math.random=()=>0.5;(d.mats(),d.breakthrough());Math.random=R;
 assert(S.realm===2&&S.layer===7,'unshielded falls '+S.layer);}
{ready(2);S.xp.vit=0;S.eq.t=null;S.hp=d.maxHp();const h=S.hp;Math.random=()=>0.5;(d.mats(),d.breakthrough());Math.random=R;
 assert(S.realm===3&&S.log.some(e=>e.m.includes('扛過 5 道天雷')),'shielded survives');}
console.log('trib hard ok');
// 嘗試突破 switches to the highest 修行 available after the result
{S.ul={gather:true,craft:true,combat:true,market:true,home:true};ready(2);S.xp.vit=1e9;S.xp.gather=1e9;S.hp=d.maxHp();S.en={q:100,j:100,s:100};S.cond={q:false,j:false,s:false};
 d.start('gather',0);assert(S.act&&S.act.sk==='gather','gathering');d.mats();
 const R2=Math.random;Math.random=()=>0;go({a:'break'});Math.random=R2;
 assert(S.realm===3&&S.act&&S.act.sk==='meditate'&&S.act.id===3,'auto 修行 '+JSON.stringify(S.act));
 go({a:'closeModal'});ready(3);S.hp=d.maxHp();d.mats();Math.random=()=>0.99;go({a:'break'});Math.random=R2;
 assert(S.realm===3&&S.act&&S.act.sk==='meditate'&&S.act.id===3,'already at top: keeps running '+JSON.stringify(S.act));}
console.log('auto meditate ok');
