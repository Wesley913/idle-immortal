// 新手引導：新玩家進洞府才出現，第一步要真的按下開始，看過或跳過就不再自動出現，設定頁可以重看；採集、煉製、歷練、三魂從信裡的「帶我做一次」開始（0.07.68）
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
miss='#tabs .mo';go({a:'trNext'});go({a:'trNext'});assert(/升層/.test(tip()),'找不到就跳過');miss='';key.forEach(f=>f({key:'Escape',target:{},preventDefault(){}}));assert.strictEqual(n(),-1);
// 看過之後重新開始、回來的玩家都不再出現
const again=seen=>{store.ii_tour=seen;d.resetToGate();enter();assert(d.hr,'新的一世先在靜室說話');d.tourDraw();assert.strictEqual(n(),-1,'靜室開著不引導');go({a:'hrX'});};
again('base');assert.strictEqual(n(),-1);delete store.ii_tour;d.gate={k:'back',li:[],ms:1,was:1,act:''};go({a:'gEnter'});assert.strictEqual(n(),-1,'回來的玩家不出現');
// 0.07.68：開放新功能改寄信。第一次收到信時指出信箱在哪，點開就結束；之後的信只亮信封
const open=(r,l)=>{d.S.realm=r;d.S.layer=l;d.checkUnlocks();go({a:'closeModal'});d.tourDraw();},tab=k=>{go({tab:k});d.tourDraw();},letter=k=>{go({tab:'mail'});assert(els.panel.innerHTML.includes('data-a="mailGo" data-i="'+k+'">帶我做一次'),k+' 的信');go({a:'mailGo',i:k});};
again('1');open(0,3);assert(!els.modal.innerHTML,'不跳視窗');assert.strictEqual(n(),0,'0.07.58 看過前四步的人也會接到');assert(/天道信箱/.test(tip())&&/點開看看/.test(tip()));
tab('mail');assert.strictEqual(n(),-1,'點開就結束');assert.strictEqual(store.ii_tour,'1 mail');d.tourDraw();assert.strictEqual(n(),-1,'只出現一次');
// 信裡的「帶我做一次」：要真的點過去；第二步可以按、也可以下一步
letter('gather');assert(/採集開放了/.test(tip())&&!/trNext/.test(tip())&&/1 \/ 2/.test(tip()));d.tourDraw();assert.strictEqual(n(),0);tab('gather');assert(/開始採集/.test(tip())&&/trNext/.test(tip()));
d.S.qi=1e6;go({a:'start',sk:'gather',id:'0'});d.tourDraw();assert.strictEqual(n(),-1,'按了開始就結束');assert.strictEqual(store.ii_tour,'1 mail gather');
open(1,3);assert.strictEqual(n(),-1,'之後的信不再打斷');letter('craft');assert(/煉製開放了/.test(tip())&&/1 \/ 2/.test(tip()));tab('craft');go({a:'trNext'});
letter('combat');assert(/歷練開放了/.test(tip()));tab('combat');assert(/出戰/.test(tip())&&/知道了/.test(tip()));go({a:'trNext'});assert.strictEqual(store.ii_tour,'1 mail gather craft combat');
letter('gather');assert.strictEqual(n(),0,'看過也能再做一次');go({a:'trSkip'});
// 按過「跳過」就不再自動出現；設定頁重看會帶到已開放的
again('all');assert.strictEqual(n(),-1);open(0,3);assert.strictEqual(n(),-1);
go({a:'tour'});assert(/1 \/ 6/.test(tip()),'四步加採集兩步');go({a:'trSkip'});assert.strictEqual(n(),-1);
// 三魂輪轉（0.07.66；0.07.68 起從信裡開始）：真的打開最近的行動、勾兩件、點名稱開始；正在做的那件點了也要開始輪轉
again('base mail gather craft combat');Object.assign(d.S.ul,{gather:1,craft:1,combat:1,vit:1,home:1,codex:1,market:1,hun:undefined});d.S.rc=['meditate.0','gather.0','craft.0'];d.S.xp.gather=d.S.xp.craft=1e5;d.S.act={t:'skill',sk:'meditate',id:0,prog:0};d.S.qi=1e4;
open(2,3);letter('hun');assert(/按「＋」勾好就開始/.test(els.panel.innerHTML),'信本身就寫怎麼用');assert(/就在這裡設定/.test(tip())&&!/trNext/.test(tip())&&/1 \/ 4/.test(tip()));
go({a:'rcList'});d.tourDraw();assert(/勾兩件事/.test(tip()),'打開後往下');assert(els.mnL.innerHTML.includes('data-a="hunPick"'),'選單留著');
go({a:'hunPick',i:'meditate.0'});d.tourDraw();assert(/勾兩件事/.test(tip()),'一件還不夠');go({a:'hunPick',i:'gather.0'});assert(d.S.hun.on===1&&d.S.act.sk==='meditate','正在做的也勾了，滿兩件就開始');d.tourDraw();assert(/自動換手/.test(tip())&&/知道了/.test(tip()));go({a:'trNext'});assert.strictEqual(store.ii_tour,'base mail gather craft combat hun');
// 沒在做勾的那兩件：多一步，點名稱才開始
again('base mail gather craft combat');d.S.hun={ks:[],on:0,i:0,t:0};d.S.act=null;d.S.rc=['meditate.0','gather.0'];d.S.ul.hun=undefined;open(2,3);letter('hun');go({a:'rcList'});d.tourDraw();go({a:'hunPick',i:'meditate.0'});go({a:'hunPick',i:'gather.0'});d.tourDraw();assert(/開始輪轉/.test(tip())&&els.mnL.innerHTML.includes('<div class="hr on">')&&!d.S.hun.on);
go({a:'mnGo',i:'meditate.0'});assert.strictEqual(d.S.hun.on,1);d.tourDraw();assert(/自動換手/.test(tip()));go({a:'trNext'});
console.log('tour ok');
