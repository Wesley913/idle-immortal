const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
const store={wendao_dongfu_v1:JSON.stringify({xp:{meditate:0},t:Date.now()})};// old save without en
global.localStorage={getItem:k=>store[k]||null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
d.QI_USE.fill(0); // 靈氣 cost is covered by qiuse.test.js
assert(S.en.j===100&&S.en.q===100&&S.en.s===100,'old save starts full');
// 氣: everything but 修行 spends it; at 0 → 疲憊 (slower, keeps running)
S.ring=6;go({a:'start',sk:'gather',id:'0'});d.advance(30e3);
assert(S.en.q<100&&S.en.j===100&&S.en.s===100,'gather uses 氣 '+JSON.stringify(S.en));
S.en.q=0;go({tab:'gather'});assert(els.st.innerHTML.includes('疲憊'),'tired tag');
const n0=S.inv.h0||0;d.advance(45e3);const slow=(S.inv.h0||0)-n0;S.en.q=100;const n1=S.inv.h0;d.advance(45e3);const fast=S.inv.h0-n1;
assert(S.act&&slow>0&&fast>slow,'slower when tired: '+slow+' vs '+fast);
// 煉製 spends 氣 + a little 神; combat 氣 only
S.en={j:100,q:100,s:100};S.inv={h0:99};S.xp.craft=0;go({a:'start',sk:'craft',id:'0'});d.advance(30e3);assert(S.en.q<100&&S.en.s<100&&S.en.s>99&&S.en.j===100,'craft '+JSON.stringify(S.en));
// start in a fight below the cap and check right after a swing, so 氣 regen cannot hide the spend
S.en={j:100,q:50,s:100};S.xp.sword=1e9;S.xp.vit=1e9;S.realm=1;S.qi=1e9;S.hp=d.maxHp();go({a:'fight',z:'0'});d.encounter('mob');d.advance(20000);assert(S.en.q<50+20/60*2-0.2&&S.en.j===100&&S.en.s===100,'combat '+JSON.stringify(S.en));// 20 s of regen is +0.67; any swing (-0.25) shows below that
// 精: same skill > 10 min drains it; switching resets the clock; 修行 restores
S.en={j:100,q:100,s:100};S.hp=1e9;d.advance(9*60e3);assert(S.en.j===100,'no drain under 10 min');
S.hp=1e9;d.advance(5*60e3);assert(S.en.j<100,'drains after 10 min '+S.en.j);
const j1=S.en.j;S.inv={h0:999};S.ring=6;go({a:'start',sk:'gather',id:'0'});d.advance(5*60e3);assert(Math.abs(S.en.j-j1)<0.01,'switch resets clock');
// low 精 → 分心: half xp on average, shown on the action bar
S.en.j=60;assert(d.distractP()===0);S.en.j=30;assert(Math.abs(d.distractP()-0.5)<1e-9);S.en.j=0;assert(d.distractP()===1);
go({tab:'gather'});assert(els.st.innerHTML.includes('恍神')&&!els.st.innerHTML.includes('分心 100%'),'恍神 tag');
S.en.q=100;const R=Math.random;Math.random=()=>0.99;const x0=S.xp.gather;d.advance(3000);const xd=S.xp.gather-x0;
S.en.j=100;S.fx=null;const x1=S.xp.gather;d.advance(3000);const xn=S.xp.gather-x1;Math.random=R;assert(xd>0&&Math.abs(xd*2-xn)<=1,'half xp '+xd+' vs '+xn);
// 修行 restores 氣 and 精, 神 only by chance; no natural 神 regen
S.en={j:10,q:10,s:10};go({a:'stop'});d.advance(60e3);assert(S.en.s>10&&S.en.q>10&&S.en.j>10,'idle restores all '+JSON.stringify(S.en));
go({a:'start',sk:'meditate',id:'0'});const before={...S.en};Math.random=()=>0.1;d.advance(60e3);Math.random=R;
assert(S.en.j-before.j>15&&S.en.s>before.s,'meditate restores '+JSON.stringify(S.en));
// 神 scales qi cap and gain
S.en.s=100;const c100=d.qiMax();S.en.s=0;const c0=d.qiMax();assert(Math.abs(c100/c0-1.5)<0.01,'cap ×1.2 vs ×0.8');
// 狀態: 神識受損 at 0 → 修行 gives no qi; lifts only at 20
S.qi=0;S.en={j:100,q:100,s:0};go({a:'stop'});go({a:'start',sk:'meditate',id:'0'});assert(S.act&&S.act.sk==='meditate');go({tab:'meditate'});
assert(S.cond.s&&els.st.innerHTML.includes('神識受損')&&els.panel.innerHTML.includes('靈氣 +0（神識受損）'),'damaged');
d.advance(30e3);assert(S.qi===0,'no qi while damaged '+S.qi);
S.en.s=10;d.advance(500);assert(S.cond.s,'still damaged below 20');S.en.s=20;d.advance(500);assert(!S.cond.s&&S.log.some(e=>e.m.includes('「神識受損」解除')),'lifted');
const l0=S.layer;d.advance(30e3);assert(S.qi>0||S.layer>l0,'qi again '+JSON.stringify({qi:S.qi,l:S.layer,act:S.act,c:S.cond,en:S.en,max:d.qiMax()}));
// normal state shows 正常
S.en={j:100,q:100,s:100};go({tab:'char'});assert(!els.st.innerHTML,'no status row when all is well');
// UI: 生命 label, char page card
go({tab:'char'});go({a:'sub',sk:'char',g:'狀態'});assert(els.panel.innerHTML.includes('氣精神')&&!els.panel.innerHTML.includes('氣血'));go({a:'sub',sk:'char',g:'總覽'});assert(els.panel.innerHTML.includes('生命')&&!els.panel.innerHTML.includes('氣血'));
console.log('en ok');
