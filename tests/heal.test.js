const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),R=Math.random;
S.ul={gather:true,combat:true};S.realm=1;S.qi=1e9;S.en={q:100,j:100,s:100};
// 青帝印 is only hooked once 治療 is open
Math.random=()=>0;d.start('gather',200);d.advance(4000);assert(!S.hl,'not before 治療');
S.hurt=1;d.advance(4000);assert(S.hl&&S.hl[0]===1&&S.log.some(e=>e.m.includes('青帝印')),'hooked while fishing');d.stop();Math.random=R;
// shown in 修行・治療
go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'治療'});assert(els.panel.innerHTML.includes('青帝印')&&els.panel.innerHTML.includes('回復生命 0.3%'),'card');
// each use: −1 from the highest of 氣精神, +0.3% 生命上限 (no crit at Rank 1 with a high roll)
S.en={q:40,j:90,s:60};S.hp=10;Math.random=()=>0.99;d.start('heal',0);d.advance(3000);Math.random=R;
assert(S.en.j<89.1&&S.en.j>88.9&&S.en.q>=40&&S.en.s>=60,'takes from the highest '+JSON.stringify(S.en));
assert(Math.abs(S.hp-(10+d.maxHp()*0.003))<1e-6,'heals 0.3% '+S.hp);
// crit doubles the heal
S.hp=10;Math.random=()=>0;d.advance(3000);Math.random=R;assert(Math.abs(S.hp-(10+d.maxHp()*0.006))<1e-6,'crit ×2 '+S.hp);
// nothing left to pay: no heal
S.en={q:0.5,j:0.5,s:0.5};S.hp=10;d.advance(3000);assert(S.hp===10,'no 氣精神, no heal');
S.en={q:50,j:50,s:50};S.hp=d.maxHp();d.stop();d.start('heal',0);d.advance(3000);assert(S.act===null&&S.en.j>=50&&S.log.slice(0,3).some(e=>e.m.startsWith('生命已滿')),'stops when full '+JSON.stringify(S.log.slice(0,6)));
go({tab:'char'});assert(els.panel.innerHTML.includes('治療'),'char skills');
console.log('heal ok');
// 歸元術: offered in 坊市 by chance after 治療 opens; bought → learned, offer gone
S.ul.market=true;S.stones=5000;Math.random=()=>0;S.mk={t:0,g:[]};go({tab:'market'});Math.random=R;
assert(S.mk.gl&&els.panel.innerHTML.includes('歸元術'),'offered');go({a:'buygl'});
assert(S.hl[1]===1&&S.stones===2000&&!els.panel.innerHTML.includes('購買功法'),'bought');
// each use: −靈氣 (5× one 修煉 of the realm), +5% 生命上限; 氣精神 untouched; keeps going at full 生命; stops when 靈氣 is short
S.en={q:45,j:90,s:90};S.hp=10;S.qi=1e6;d.stop();d.start('heal',1);const c=5*45*d.QK[S.realm];d.advance(3000);
assert(S.qi<=1e6-c+1&&S.qi>1e6-c-2&&S.en.q>=45&&S.en.j===90&&S.hp>=10+d.maxHp()*0.05-1e-6,'gl heal '+S.qi+' '+S.hp);
S.hp=d.maxHp();const q1=S.qi;d.advance(3000);assert(S.act&&S.qi<q1&&S.hp===d.maxHp(),'keeps training at full');
S.qi=100;d.advance(3000);assert(S.act===null&&S.log.slice(0,3).some(e=>e.m.startsWith('靈氣不足')),'stops on 靈氣');
d.start('heal',1);assert(S.act===null&&S.log[0].m.includes('無法施展歸元術'),'cannot start');
console.log('ganlin ok');
