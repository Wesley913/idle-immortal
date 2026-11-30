const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
const store={wendao_dongfu_v1:JSON.stringify({xp:{meditate:0},t:Date.now()})};// old save without en
global.localStorage={getItem:k=>store[k]||null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
assert(S.en.j===100&&S.en.q===100&&S.en.s===100,'old save starts full');
// gathering spends 精 only
S.ring=6;go({a:'start',sk:'gather',id:'0'});d.advance(30e3);
assert(S.en.j<100&&S.en.q===100&&S.en.s===100,'gather uses 精 '+JSON.stringify(S.en));
// drain 精 -> tired: interval ×1.5, label shows 疲憊, action keeps running
S.en.j=0;const a=d.SK.gather.acts[0];go({tab:'gather'});assert(els.active.innerHTML.includes('疲憊'),'tired tag');
const n0=S.inv.h0||0;d.advance(45e3);const slow=(S.inv.h0||0)-n0;S.en.j=100;const n1=S.inv.h0;d.advance(45e3);const fast=S.inv.h0-n1;
assert(S.act&&slow>0&&fast>slow,'slower when tired: '+slow+' vs '+fast);
// meditation restores, idle regen 5/min
go({a:'stop'});S.en={j:10,q:10,s:10};d.advance(60e3);assert(Math.abs(S.en.j-15)<0.01,'idle +5/min '+S.en.j);
go({a:'start',sk:'meditate',id:'0'});const j0=S.en.j;d.advance(60e3);assert(S.en.j-j0>8,'meditate restores '+(S.en.j-j0));
// capped at 100
S.en={j:99.9,q:99.9,s:99.9};d.advance(600e3);assert(S.en.j===100&&S.en.s===100,'cap');
// alchemy spends 氣+神, forge 精+神, combat kill 精+氣
S.en={j:100,q:100,s:100};S.inv={h0:99};S.xp.craft=0;go({a:'start',sk:'craft',id:'0'});d.advance(30e3);assert(S.en.q<100&&S.en.s<100&&S.en.j===100,'alch '+JSON.stringify(S.en));
S.en={j:100,q:100,s:100};S.inv={o0:99};go({a:'start',sk:'craft',id:'200'});d.advance(30e3);assert(S.en.j<100&&S.en.s<100&&S.en.q===100,'forge');
S.en={j:100,q:100,s:100};S.hp=d.maxHp();go({a:'fight',z:'0'});d.advance(60e3);assert(S.en.j<100&&S.en.q<100&&S.en.s===100,'combat '+JSON.stringify(S.en));
// UI: 生命 label, char page card
go({tab:'char'});assert(els.panel.innerHTML.includes('精氣神')&&els.panel.innerHTML.includes('生命')&&!els.panel.innerHTML.includes('氣血'));
console.log('en ok');
