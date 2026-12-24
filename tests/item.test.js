const assert=require('assert');
const {els,clk}=require('./load');
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.inv={h0:5,zj:1,l0:2,l1:2,w0:1};go({tab:'bag'});
assert(els.panel.innerHTML.includes('data-a="bsel" data-i="h0"')&&!els.panel.innerHTML.includes('class="bdk"'),'bag tile clickable');
// 0.07.79 小卡：點一格出現、再點收起；能用的直接用；用完或離開乾坤袋就收掉
{const P=()=>els.panel.innerHTML,card=()=>(P().split('class="bdk"')[1]||'');go({a:'bsel',i:'h0'});assert(card().includes('data-a="info" data-i="h0"')&&card().includes('data-n="all" data-hold')&&!card().includes('data-a="eat"'),'card '+card());
 go({a:'bsel',i:'h0'});assert(!card(),'tap again to close');go({a:'bsel',i:'zj'});assert(card().includes('data-a="eat" data-i="zj"')&&!card().includes('data-n="all"'),'pill used from the card');go({a:'eat',i:'zj'});assert(!S.inv.zj&&!card(),'last one used: card gone');S.inv.zj=1;
 go({a:'bsel',i:'w0'});go({a:'equip',i:'w0'});assert(!card()&&P().includes('data-i="eq:w"'),'worn gear shows first');go({a:'bsel',i:'eq:w'});assert(card().includes('data-a="unequip" data-s="w"')&&!card().includes('data-a="sell"'),'worn: take off only');go({a:'unequip',s:'w'});assert(!card()&&S.inv.w0===1);
 go({a:'bsel',i:'h0'});go({a:'sub',sk:'bag',g:'gear'});assert(!card(),'filtered out');go({a:'sub',sk:'bag',g:'all'});go({a:'bsel',i:'h0'});go({tab:'meditate'});go({tab:'bag'});assert(!card(),'leaving closes it');}
// 0.07.81 料理可以直接吃：回生命，滿血時不能按也不會吃掉
{const card=()=>(els.panel.innerHTML.split('class="bdk"')[1]||''),d=window.__dbg;S.inv.fd0=3;S.hp=1;go({a:'bsel',i:'fd0'});assert(/data-a="eat" data-i="fd0" >食用</.test(card()),card());go({a:'eat',i:'fd0'});
 assert(S.inv.fd0===2&&S.hp===Math.min(d.maxHp(),1+d.ITEMS.fd0.heal)&&S.log[0].m.startsWith('吃下'),'eaten');S.hp=d.maxHp();d.render();assert(/data-i="fd0" [^>]*生命已滿/.test(card()),'full: greyed '+card());go({a:'eat',i:'fd0'});assert(S.inv.fd0===2);delete S.inv.fd0;go({a:'bsel',i:'fd0'});}
const info=id=>{go({a:'info',i:id});return els.modal.innerHTML;};
let h=info('h0');assert(h.includes('分類</b>　靈草')&&h.includes('煉製「')&&h.includes('還靈丹」需 ×6')&&h.includes('後山野林')&&h.includes('靈田收成'),'herb '+h);
h=info('p1');assert(h.includes('煉氣期 及更高境界突破')&&!h.includes('築基期')&&h.includes('煉製 Lv 8')&&h.includes('成功率 +20%')&&h.includes('靈氣 60'),'zj pill '+h);
h=info('zj');assert(h.includes('還靈丹')&&h.includes('+90 靈氣')&&h.includes('煉製 Lv 15'),'hq pill '+h);
h=info('pj');assert(h.includes('適用</b>　更高境界突破')&&!h.includes('元嬰'),'pj hidden');S.realm=5;h=info('pj');assert(h.includes('元嬰期、化神期、煉虛期突破'),'pj reached');S.realm=0;
h=info('l1');assert(h.includes('煉製法寶')&&h.includes('青銅鈴」需 ×3'),'loot '+h);
h=info('l0');assert(!h.includes('陣圖'),'陣圖 is off the recipes '+h);
h=info('w0');assert(h.includes('攻擊 +')&&h.includes('煉製 Lv 1'),'weapon '+h);
go({a:'closeModal'});assert(els.modal.innerHTML==='');
// settings: patch notes collapsed until asked
go({tab:'set'});go({a:'sub',sk:'set',g:'關於'});assert(els.panel.innerHTML.includes('展開更新紀錄')&&!els.panel.innerHTML.includes('<li data-raw>'),'notes collapsed');
go({a:'notes'});assert(els.panel.innerHTML.includes('<li data-raw>')&&els.panel.innerHTML.includes('收起'),'notes open');go({a:'notes'});
// breakthrough card names only this realm's pill
S.layer=10;go({a:'brk'});go({tab:'meditate'});assert(els.panel.innerHTML.includes('服用築基丹再 +20%')&&!els.panel.innerHTML.includes('渡厄丹')&&!els.panel.innerHTML.includes('破境丹'),'card pills');
console.log('item ok');
