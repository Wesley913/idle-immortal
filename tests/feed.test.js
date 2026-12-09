const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
const H=3600e3,full=()=>Math.max(0,Math.min(100,((S.pet.fz||0)-Date.now())/(6*H)*100)),near=(a,b)=>Math.abs(a-b)<0.5;
S.ul={gather:true,home:true,craft:true,combat:true,farm:true,market:true,fate:true,pet:true};S.realm=3;
// an old save's pet has no 飽食度 yet: starts hungry
S.pet={cur:0,h:null};S.inv={h1:3,p1:1,w1:1};assert(full()===0,'starts at 0');
go({a:'feed',i:'h1'});assert(near(full(),5)&&S.inv.h1===2,'herb +5');
go({a:'feed',i:'p1'});assert(near(full(),25)&&!S.inv.p1,'pill +20');
go({a:'feed',i:'w1'});assert(near(full(),25)&&S.inv.w1===1,'weapons are not food');
// 100 → 0 takes 6 h: half left after 3 h is 50
S.pet.fz=Date.now()+3*H;assert(near(full(),50),'6 h from full to empty');
// full: feeding does nothing
S.pet.fz=Date.now()+6*H;go({a:'feed',i:'h1'});assert(S.inv.h1===2,'full pet will not eat');
// feeding never goes over 100
S.pet.fz=Date.now()+5.9*H;S.inv.p1=1;go({a:'feed',i:'p1'});assert(near(full(),100),'capped at 100');
// pet page: paw icon, 飽食度 and feed buttons
S.pet.fz=Date.now()+H;go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'靈寵'});const h=els.panel.innerHTML;
assert(h.includes('#i-pet')&&h.includes('飽食度')&&h.includes('data-a="feed" data-i="h1"')&&!h.includes('data-i="w1"'),'pet page');
console.log('pass feed.test.js');
