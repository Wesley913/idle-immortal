// 丹藥照 Tier 排（0.08.14）：煉製頁、乾坤袋「種類」、圖鑑、藥效標籤同一個順序；同一種丹依普通、上品、極品
const assert=require('assert');
const {els,clk}=require('./load');
const d=window.__dbg,S=d.S,I=d.ITEMS,go=x=>clk({target:{closest:()=>({dataset:x})}});
const html=()=>Object.values(els).map(e=>String(e.innerHTML)).join('\n');
const want=['p0','p1','zj','p2','p3','p4','pj','p5','p6','p7','dj','p8'],acts=d.SK.craft.acts.filter(a=>a.grp==='丹藥');
assert.deepStrictEqual(acts.map(a=>a.out),want,'craft');
assert.deepStrictEqual(acts.map(a=>a.t+1),[1,2,3,4,5,6,7,8,9,10,11,12],'Tier 1–12, no repeats');
const full=want.flatMap(id=>[id,id+'q1',id+'q2'].filter(x=>I[x]));
S.inv={};for(const id of [...full].reverse())S.inv[id]=1;S.inv.h0=S.inv.yq=1;
d.bagIds('all');S.mk.b=[];// 先讓坊市換好這一批，再清空：收購中的會排最前面，而且是隨機的
assert.deepStrictEqual(d.bagIds('pill'),[...full,'yq'],'bag pill tab');
assert.deepStrictEqual(d.bagIds('all').filter(id=>full.includes(id)),full,'bag all tab');
S.ul={...S.ul,craft:true,codex:true};S.cl={m:{},p:{}};S.cl.i=Object.fromEntries(full.map(id=>[id,1]));
go({tab:'codex'});go({a:'sub',sk:'codex',g:'pill'});
const cx=[...html().matchAll(/data-a="info" data-i="([^"]+)"/g)].map(m=>m[1]).filter(id=>full.includes(id));
assert.deepStrictEqual(cx.filter(id=>I[id].k==='pill'),full.filter(id=>I[id].k==='pill'),'codex');
const bf=want.map(id=>I[id].buff).filter(Boolean);for(const b of bf)S[b]=Date.now()+6e5;
go({tab:'bag'});
const tg=[...html().matchAll(/data-a="cond" data-i="([^"]+)"/g)].map(m=>m[1]).filter(k=>bf.includes(k));
assert.deepStrictEqual([...new Set(tg)],bf,'buff tags');
console.log('pillorder ok');
