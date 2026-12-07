const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S;S.ul={gather:true,home:true,craft:true,combat:true,farm:true},go=x=>clk({target:{closest:()=>({dataset:x})}});
d.QI_USE.fill(0); // 靈氣 cost is covered by qiuse.test.js
// crafting: locked below alch 15, then makes 1 pill from 6+3 herbs
S.inv={h0:12,h1:6};go({a:'start',sk:'craft',id:'50'});assert(!S.act,'locked');
for(let x=0;d.lv('craft')<15;x+=500)S.xp.craft=x;go({a:'start',sk:'craft',id:'50'});assert(S.act&&S.act.id===50);
d.advance(6000);assert(S.inv.zj>=1&&S.inv.h0===6&&S.inv.h1===3,'crafted '+JSON.stringify(S.inv));
d.advance(6000);assert(S.inv.zj>=2&&!(S.inv.h1>0));d.advance(6000);assert(!S.act&&S.log[0].m.includes('材料不足'));
// chance: realm0 req15, meditate lv15 -> 50%; pill on -> 70%
S.realm=0;S.layer=10;for(let x=0;d.lv('meditate')<15;x+=50)S.xp.meditate=x;S.inv.p1=2;go({tab:'meditate'});
go({a:'brk'});// open 境界突破 details
assert(els.panel.innerHTML.includes('成功率 50%')&&els.panel.innerHTML.includes('服用築基丹（持有 2）'));
go({a:'bp'});go({tab:'meditate'});assert(S.bp&&els.panel.innerHTML.includes('成功率 70%'),'pill +20');
// fail consumes a pill (roll .99)
const R=Math.random;S.qi=1e9;Math.random=()=>0.99;(d.mats(),d.breakthrough());assert(S.realm===0&&S.inv.p1===1,'fail consumes');
// success with a roll that only passes thanks to the pill (0.65 < 0.70) consumes the last pill
Math.random=()=>0.65;(d.mats(),d.breakthrough());Math.random=R;assert(S.realm===1&&!('p1' in S.inv),'success with pill');
// pill toggle on but none owned -> no bonus
S.layer=10;for(let x=0;d.lv('meditate')<30;x+=50)S.xp.meditate=x;go({tab:'meditate'});assert(els.panel.innerHTML.includes('成功率 50%'),'no pill no bonus');
// cap 100
S.inv.p1=1;S.xp.meditate=1e9;go({tab:'meditate'});assert(els.panel.innerHTML.includes('成功率 100%'),'cap 100');
// never used as a healing pill: bag shows no auto-use button for it
go({a:'info',i:'p1'});assert(els.modal.innerHTML.includes('築基丹')&&!els.modal.innerHTML.includes('設為自動服用'),'no auto-use');go({a:'closeModal'});
console.log('pill ok');
// per-realm pill: 0–2 築基丹, 3–5 破境丹, 6–7 none
const bcard=()=>{go({tab:'meditate'});return els.panel.innerHTML;};
S.bp=true;S.layer=10;S.xp.meditate=1e9;S.qi=1e12;
S.inv={p1:5,pj:5};
for(const [r,k,name] of [[0,'p1','築基丹'],[2,'p1','築基丹'],[3,'pj','破境丹'],[5,'pj','破境丹']]){
  S.realm=r;S.layer=10;S.xp.vit=1e9;S.hp=d.maxHp();const h=bcard();assert(h.includes('服用'+name),'realm '+r+' shows '+name);
  const before=S.inv[k],other=S.inv[k==='p1'?'pj':'p1'];const R=Math.random;Math.random=()=>0.99;(d.mats(),d.breakthrough());Math.random=R;
  assert(S.inv[k]===before-1&&S.inv[k==='p1'?'pj':'p1']===other,'realm '+r+' consumes '+name);}
// 破境丹 does nothing in early realms, 築基丹 nothing in mid realms
S.inv={pj:3};S.realm=1;S.layer=10;assert(bcard().includes('服用築基丹（持有 0）'),'early needs 築基丹');
S.inv={p1:3};S.realm=4;S.layer=10;const hh=bcard();assert(hh.includes('服用破境丹（持有 0）'),'mid needs 破境丹');
// late realms: no pill button, nothing consumed
S.inv={p1:3,pj:3,dj:2};for(const r of [6,7]){S.realm=r;S.layer=10;assert(bcard().includes('服用渡厄丹'),'dj r'+r);const R=Math.random;Math.random=()=>0.99;(d.mats(),d.breakthrough());Math.random=R;assert(S.inv.p1===3&&S.inv.pj===3,'only dj used r'+r);}
assert(!('dj' in S.inv),'two dj consumed');
// 破境丹 recipe: alch Lv 45, 雪蓮×6 + 千年靈芝×3
S.inv={h3:6,h4:3};S.xp.craft=0;go({a:'start',sk:'craft',id:'51'});assert(!S.act||S.act.id!==51,'locked below 45');
for(let x=0;d.lv('craft')<45;x+=2000)S.xp.craft=x;S.en={j:100,q:100,s:100};go({a:'start',sk:'craft',id:'51'});d.advance(8000);assert(S.inv.pj>=1&&!(S.inv.h3>0),'pj crafted '+JSON.stringify(S.inv));
console.log('pill tiers ok');
// 丹藥 list in unlock order, Tier from unlock level (還靈丹 sits with Tier 2, not at the end as Tier 10)
{const P=d.SK.craft.acts.filter(a=>a.grp==='丹藥'),T=n=>P.find(a=>a.n===n).t+1;
 assert(P.every((a,i)=>!i||P[i-1].lv<=a.lv),'sorted by lv');
 assert(T('還靈丹')===2&&T('凝神丹')===3&&T('破境丹')===5&&T('渡厄丹')===8&&T('混沌丹')===9,'tiers');}
console.log('pill order ok');
