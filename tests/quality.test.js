const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});S.ul={gather:true,home:true,craft:true,combat:true,farm:true};
d.QI_USE.fill(0); // 靈氣 cost is covered by qiuse.test.js
const I=d.ITEMS,R=Math.random;
// quality variants exist for weapons, armor, 法寶, healing pills — not for elixirs or materials
assert(I.w0q1.n==='上品凡鐵劍'&&I.w0q2.atk===Math.round(I.w0.atk*1.6)&&I.a3q1.def===Math.round(I.a3.def*1.3)&&I.t2q2.at===Math.round(I.t2.at*1.6)&&I.p0q1.heal===Math.round(I.p0.heal*1.3));
assert(!I.zjq1&&!I.h0q1&&!I.l0q1&&!I.f0q1,'no quality for others');
// roll 0 → 極品, mid roll → 上品, high roll → normal
const craft=r=>{S.inv={o0:6};S.en={j:100,q:100,s:100};S.act=null;go({a:'start',sk:'craft',id:'200'});Math.random=()=>r;d.advance(4100);Math.random=R;};
craft(0);assert(S.inv.w0q2>=1&&S.log.some(e=>e.m.includes('煉出極品：極品凡鐵劍')),'極品 '+JSON.stringify(S.inv));
craft(0.045);assert(S.inv.w0q1===1,'上品 '+JSON.stringify(S.inv));
craft(0.5);assert(S.inv.w0===1,'normal '+JSON.stringify(S.inv));
// distracted → never quality
S.en.j=0;S.inv={o0:6};S.act=null;go({a:'start',sk:'craft',id:'200'});Math.random=()=>0;d.advance(4100);Math.random=R;assert(S.inv.w0>=1&&!S.inv.w0q2,'distracted plain');
// equip and auto-pill work with quality ids; names are colored
S.inv={w0q2:1,p0q1:3};S.cond={q:false,j:false,s:false};go({a:'equip',i:'w0q2'});assert(S.eq.w==='w0q2');
go({tab:'char'});assert(els.panel.innerHTML.includes('<span class="q2">極品凡鐵劍</span>')&&els.panel.innerHTML.includes('攻擊 +'+I.w0q2.atk));
go({a:'pill',i:'p0q1'});assert(S.pill==='p0q1');go({tab:'bag'});assert(els.panel.innerHTML.includes('class="q1">上品回春丹'));
// craft card shows chances; item info explains source
go({tab:'craft'});go({a:'sub',sk:'craft',g:'武器'});(els.panel.innerHTML.match(/data-i="craft[^"]*"/g)||[]).forEach(m=>go({a:'md',i:m.slice(8,-1)}));assert(els.panel.innerHTML.includes('品質機率')&&els.panel.innerHTML.includes('5.2%'),'card chance');
go({a:'info',i:'w0q2'});assert(els.modal.innerHTML.includes('時有機率煉出極品'),'info');
console.log('quality ok');
