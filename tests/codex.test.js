const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true,codex:true};d.QI_USE.fill(0);
// fresh: nothing recorded; the page hides names
assert(d.clPct()===0);go({tab:'codex'});assert(els.panel.innerHTML.includes('？？？')&&els.panel.innerHTML.includes('完成度 0.0%'));
// gathering records the item
const R=Math.random;Math.random=()=>0.99;d.start('gather',0);d.advance(3100);Math.random=R;assert(S.cl.i.h0&&d.clN().i===1,'item seen');
// a kill records the monster kind
S.realm=1;S.xp.sword=1e5;S.hp=d.maxHp();S.qi=1e9;S.act={t:'combat',z:0,prog:0,mp:0,rp:0,heat:0};d.encounter('mob');for(let i=0;i<120&&S.cm;i++)d.advance(500);
assert(S.cl.m['0mob'],'monster seen '+JSON.stringify(S.cl.m));
go({tab:'codex'});assert(els.panel.innerHTML.includes('野狼')&&els.panel.innerHTML.includes('靈草'));
// milestones: crossing 25% through a real pickup logs it and turns the bonus on
const t=d.clT(),all=t.i+t.m+t.p,ids=Object.keys(d.ITEMS),need=Math.ceil(all*0.25);
S.cl={i:{},m:{},p:{}};ids.slice(0,need-1).forEach(k=>S.cl.i[k]=1);S.inv={};d.addItem(ids[need-1],1);
assert(d.clV('xp')===5&&d.clV('luck')===0&&S.log.some(e=>e.m.startsWith('圖鑑完成度達 25%')),'25% '+d.clPct());
const cap0=d.ringCap();
// full completion
S.cl={i:Object.fromEntries(ids.map(k=>[k,1])),m:{},p:{0:1,1:1,2:1}};d.ZONES.forEach((z,i)=>['mob','boss','rare'].forEach(e=>S.cl.m[i+e]=1));
d.S=JSON.parse(JSON.stringify(S));// entries were written directly; a new save object drops the cached completion
assert(Math.abs(d.clPct()-100)<1e-9,'100% '+d.clPct());assert(d.clV('xp')===5&&d.clV('luck')===10&&d.clV('attr')===5&&d.clV('ring')===10&&d.ringCap()===cap0+10);
// old save: what it holds counts
const o=JSON.parse(JSON.stringify(S));delete o.cl;o.inv={o3:2};o.eq={w:'w1',a:null,t:null};o.bs={2:{f:1}};o.pet={cur:1,h:null};
const n=d.normalize(o);assert(n.cl.i.o3&&n.cl.i.w1&&n.cl.m['2boss']&&n.cl.p[1],'migrate '+JSON.stringify(n.cl));
console.log('codex ok');
