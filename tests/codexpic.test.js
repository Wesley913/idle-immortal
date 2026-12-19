// 0.05.59 圖鑑小圖：每張圖對到自己的格子、品質版共用、未收集不洩漏名稱
const fs=require('fs'),path=require('path'),assert=require('assert');
const js=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),P=()=>els.panel.innerHTML;
assert(fs.existsSync(path.join(__dirname,'..','img','codex.webp')),'sprite shipped');
S.ul={gather:true,craft:true,combat:true,market:true,codex:true};S.cl={i:{o1:1,h4:1},m:{'2boss':1},p:{}};
go({tab:'codex'});const h=P();
assert.strictEqual((h.match(/class="cxt/g)||[]).length,9+9+27,'herbs, ores and 27 beasts');
assert(/data-i="o1"><i class="cx " aria-hidden="true" style="background-position:-64px -64px"><\/i>青銅礦/.test(h),'bronze ore cell');
assert(/<i class="cx boss"[^>]*background-position:-128px -128px"><\/i>(?!？)/.test(h),'tiger boss cell');
assert(/<i class="cx no" aria-hidden="true"><\/i>千年靈芝/.test(h),'no picture yet: plain box');
assert(!h.includes('凡鐵礦')&&!h.includes('野狼'),'unseen names stay hidden');
go({a:'info',i:'w0q1'});assert(/background-position:-256px -192px/.test(els.modal.innerHTML),'quality shares the picture');
go({a:'info',i:'p8'});assert(!/class="cx/.test(els.modal.innerHTML),'no picture: dialog unchanged');
// 0.05.60 儲物戒、採集卡：只有整類畫齊的（礦材）用小圖
S.inv={o1:3,h0:2};go({tab:'bag'});const g=P();
assert(/data-i="o1"[^>]*>(?:(?!<\/div>).)*<i class="cx " aria-hidden="true" style="background-position:-64px -64px">/.test(g),'ore tile');
assert.strictEqual((g.match(/class="cx/g)||[]).length,1,'herb tile keeps its line icon');
S.xp.gather=1e9;go({tab:'gather'});go({a:'sub',sk:'gather',g:'礦材'});const og=P();
assert.strictEqual((og.match(/class="cx /g)||[]).length,9,'every ore card');
go({a:'sub',sk:'gather',g:'靈草'});assert(!/class="cx/.test(P()),'herb cards wait');
console.log('codexpic ok');
