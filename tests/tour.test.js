// 新手引導：新玩家進洞府才出現，第一步要真的按下開始，看過或跳過就不再自動出現，設定頁可以重看；採集、煉製、歷練開放時各接一段（0.07.60）
const fs=require('fs'),assert=require('assert');const h=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const store={},els={};let clk,key,miss='';const el=()=>({setAttribute(){},closest:()=>null,innerHTML:'',style:{},dataset:{},hidden:false,children:[{style:{}},{style:{}},{style:{},offsetHeight:100}],offsetHeight:100,classList:{add(){},remove(){},toggle(){}},querySelectorAll:()=>[],querySelector:()=>null,getBoundingClientRect:()=>({left:10,top:10,right:60,bottom:60})});
global.window={__TEST:1,addEventListener(){},scrollBy(){}};global.innerWidth=400;global.innerHeight=800;const cl={remove(){},contains:()=>false};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]=el()),querySelector:q=>q===miss?null:el(),querySelectorAll:()=>[],addEventListener:(t,f)=>{if(t==='click')clk=f;if(t==='keydown')key=[...(key||[]),f];}};
global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={TOURS,tourDraw,checkUnlocks,tourN:()=>trN,'));
const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x,classList:cl})}}),n=()=>d.tourN(),tip=()=>els.trT.innerHTML;
const enter=()=>{for(const x of [{a:'gStep',v:'name'},{a:'gSkip'},{a:'gEnter'}])go(x);};
// 說到的地方畫面上真的有
assert(h.includes('<button class="hud"')&&/class="nb mo'\+/.test(h)&&/id="top"/.test(h)&&/class="sig /.test(h));assert.deepStrictEqual(d.TOURS.base.map(t=>t[1]),['開始修行','狀態欄','物品欄','升層']);
assert.strictEqual(d.gate.k,'first');assert.strictEqual(n(),-1);enter();assert.strictEqual(n(),0,'新玩家進洞府就開始');
assert(/開始修行/.test(tip())&&!/trNext/.test(tip())&&/trSkip/.test(tip()),'第一步只能真的按下去或跳過');d.tourDraw();assert.strictEqual(n(),0);
go({a:'start',sk:'meditate',id:'0'});assert(d.S.act);d.tourDraw();assert.strictEqual(n(),1,'按下開始就往下');assert(/狀態欄/.test(tip()));
go({a:'trNext'});assert(/物品欄/.test(tip()));go({a:'trNext'});assert(/升層/.test(tip())&&/知道了/.test(tip())&&!/trSkip/.test(tip()));assert(!store.ii_tour);
go({a:'trNext'});assert.strictEqual(n(),-1);assert(els.tour.hidden&&store.ii_tour==='base');
// 重看：已經在修行，第一步改用「下一步」；沒有的目標跳過；Esc 結束
go({a:'tour'});assert.strictEqual(n(),0);assert(/trNext/.test(tip()));d.tourDraw();assert.strictEqual(n(),0,'重看時不會自己跳過第一步');
miss='#tabs .mo';go({a:'trNext'});go({a:'trNext'});assert(/升層/.test(tip()),'找不到就跳過');miss='';key.forEach(f=>f({key:'Escape',target:{}}));assert.strictEqual(n(),-1);
// 看過之後重新開始、回來的玩家都不再出現
const again=seen=>{store.ii_tour=seen;d.resetToGate();enter();};
again('base');assert.strictEqual(n(),-1);delete store.ii_tour;d.gate={k:'back',li:[],ms:1,was:1,act:''};go({a:'gEnter'});assert.strictEqual(n(),-1,'回來的玩家不出現');
// 後面三段：「新功能開放」的視窗關掉才接上；要真的點過去；第二步可以按、也可以下一步
const open=(r,l)=>{d.S.realm=r;d.S.layer=l;d.checkUnlocks();},tab=k=>go({tab:k});
again('1');open(0,3);assert(els.modal.innerHTML,'先出現新功能開放');d.tourDraw();assert.strictEqual(n(),-1,'視窗還在就等');
go({a:'closeModal'});d.tourDraw();assert.strictEqual(n(),0,'0.07.58 看過前四步的人也會接到');assert(/採集開放了/.test(tip())&&!/trNext/.test(tip())&&/1 \/ 2/.test(tip()));
d.tourDraw();assert.strictEqual(n(),0);tab('gather');d.tourDraw();assert(/開始採集/.test(tip())&&/trNext/.test(tip()));
d.S.qi=1e6;go({a:'start',sk:'gather',id:'0'});d.tourDraw();assert.strictEqual(n(),-1,'按了開始就結束');assert.strictEqual(store.ii_tour,'1 gather');
d.tourDraw();assert.strictEqual(n(),-1,'只出現一次');
open(1,3);go({a:'closeModal'});d.tourDraw();assert(/煉製開放了/.test(tip())&&/1 \/ 4/.test(tip()),'一次開放兩個就連著講');tab('craft');d.tourDraw();go({a:'trNext'});
assert(/歷練開放了/.test(tip()));tab('combat');d.tourDraw();assert(/出戰/.test(tip())&&/知道了/.test(tip()));go({a:'trNext'});assert.strictEqual(store.ii_tour,'1 gather craft combat');
// 按過「跳過」就都不再出現；設定頁重看會帶到已開放的
again('all');assert.strictEqual(n(),-1);open(0,3);go({a:'closeModal'});d.tourDraw();assert.strictEqual(n(),-1);
go({a:'tour'});assert(/1 \/ 6/.test(tip()),'四步加採集兩步');go({a:'trSkip'});assert.strictEqual(n(),-1);
// 三魂輪轉（0.07.66）：第一次開放接一段，真的打開最近的行動、勾兩件、點名稱開始；正在做的那件點了也要開始輪轉
again('base gather craft combat');Object.assign(d.S.ul,{gather:1,craft:1,combat:1,vit:1,home:1,codex:1,market:1,hun:undefined});d.S.rc=['meditate.0','gather.0','craft.0'];d.S.xp.gather=d.S.xp.craft=1e5;d.S.act={t:'skill',sk:'meditate',id:0,prog:0};d.S.qi=1e4;
open(2,3);assert(/三魂輪轉/.test(els.modal.innerHTML)&&/再點勾好的行動就開始/.test(els.modal.innerHTML),'視窗本身就寫怎麼用');go({a:'closeModal'});d.tourDraw();assert(/就在這裡設定/.test(tip())&&!/trNext/.test(tip())&&/1 \/ 4/.test(tip()));
go({a:'rcList'});d.tourDraw();assert(/勾兩件事/.test(tip()),'打開後往下');assert(els.mnL.innerHTML.includes('data-a="hunPick"'),'選單留著');
go({a:'hunPick',i:'meditate.0'});d.tourDraw();assert(/勾兩件事/.test(tip()),'一件還不夠');go({a:'hunPick',i:'gather.0'});assert(d.S.hun.on===1&&d.S.act.sk==='meditate','正在做的也勾了，滿兩件就開始');d.tourDraw();assert(/自動換手/.test(tip())&&/知道了/.test(tip()));go({a:'trNext'});assert.strictEqual(store.ii_tour,'base gather craft combat hun');
d.S.ul.hun=undefined;open(2,3);go({a:'closeModal'});d.tourDraw();assert.strictEqual(n(),-1,'下一世不重複');
// 沒在做勾的那兩件：多一步，點名稱才開始
again('base gather craft combat');d.S.hun={ks:[],on:0,i:0,t:0};d.S.act=null;d.S.rc=['meditate.0','gather.0'];d.S.ul.hun=undefined;open(2,3);go({a:'closeModal'});d.tourDraw();go({a:'rcList'});d.tourDraw();go({a:'hunPick',i:'meditate.0'});go({a:'hunPick',i:'gather.0'});d.tourDraw();assert(/開始輪轉/.test(tip())&&els.mnL.innerHTML.includes('<div class="hr on">')&&!d.S.hun.on);
go({a:'mnGo',i:'meditate.0'});assert.strictEqual(d.S.hun.on,1);d.tourDraw();assert(/自動換手/.test(tip()));go({a:'trNext'});
again('all');d.S.ul.hun=undefined;open(2,3);go({a:'closeModal'});d.tourDraw();assert.strictEqual(n(),-1,'按過跳過就不出現');
console.log('tour ok');
