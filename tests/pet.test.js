const assert=require('assert');
const {els,clk}=require('./load');
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true,market:true,fate:true};const R=Math.random;
// before 金丹期: no egg, no pet section
S.realm=1;Math.random=()=>0;let m=d.fateEvent();Math.random=R;assert(!m.includes('靈獸蛋')&&!S.inv.eg0,'no egg before 金丹');
go({tab:'pet'});assert(!els.panel.innerHTML.includes('靈寵'),'hidden');
// 金丹三層: still closed; 六層 opens 靈寵
S.realm=2;S.layer=3;d.advance(500);assert(!S.ul.pet,'closed at 金丹三層');Math.random=()=>0;m=d.fateEvent();Math.random=R;assert(!S.inv.eg0,'no egg at 金丹三層');
S.layer=6;d.advance(500);assert(S.ul.pet,'pet at 金丹六層');go({a:'closeModal'});
// 金丹六層: roll under 5% gives an egg; the shell, not the pet, is named
S.realm=2;{const q=[0,0];Math.random=()=>q.length?q.shift():0.5;m=d.fateEvent();}Math.random=R;assert(m.includes('赭殼靈蛋')&&S.inv.eg0===1&&!m.includes('靈鼠'),m);
go({tab:'pet'});assert(els.panel.innerHTML.includes('開始孵化')&&els.panel.innerHTML.includes('看蛋殼'));
// hatch: the sign hints at the pet; pour 靈氣 until 30000
const cap0=d.ringCap();
go({a:'hatch',i:'0'});assert(S.pet.h&&S.pet.h.i===0&&!S.inv.eg0&&S.log[0].m.includes('扒土'),'hatching');
// hatching is a timed action: 84 靈氣 every 10 s, 360 times (~1 h)
assert(S.act&&S.act.t==='hatch','hatching starts as an action');
// the egg counts 84 a pour; the pour costs that × the realm's 靈氣 unit (金丹 ×4.8 → 404)
S.qi=1e5;d.advance(1800e3);assert(d.hatchQi()===404&&S.pet.h&&S.pet.h.q===180*84&&S.qi===1e5-180*404,'half way '+(S.pet.h&&S.pet.h.q)+' '+S.qi);
// the card's 剩約 matches the real clock: 14880 / 84 → 178 pours × 10 s
go({tab:'set'});go({tab:'pet'});{const m=els.panel.innerHTML.match(/剩約 ([^<]+)</);assert(m&&/^(29 分|30 分)/.test(m[1]),'time left '+(m&&m[1]));}
go({a:'incub'});assert(!S.act,'stop pauses');d.advance(60e3);assert(S.pet.h.q===180*84,'no progress while paused');
go({a:'incub'});S.qi=500;d.advance(30e3);assert(!S.act&&S.pet.h.q===181*84&&S.log[0].m.includes('孵化暫停'),'low qi stops');
S.qi=1e5;go({a:'incub'});d.advance(1800e3);
// 0.08.31 孵滿不會自己破殼：停下、提醒，等玩家敲三下；敲破前不說是誰，中途關掉可以重來
assert(S.pet.h&&S.pet.h.q===30000&&S.pet.cur==null&&!S.act,'waits for the player');assert(!S.log.some(e=>e.m.includes('尋寶靈鼠')),'no spoiler');
go({tab:'set'});go({tab:'pet'});assert(els.panel.innerHTML.includes('敲開蛋殼')&&!els.panel.innerHTML.includes('尋寶靈鼠'));d.advance(3600e3);assert(S.pet.h.q===30000&&S.pet.cur==null,'keeps waiting');
{const I=global.Image,sT=global.setTimeout;let w=0,q=[];global.Image=function(){Object.defineProperty(this,'naturalWidth',{get:()=>w});};global.setTimeout=(f,ms)=>{q.push([f,ms]);return 1;};
go({a:'incub'});assert(els.modal.innerHTML.includes('敲三下')&&!els.modal.innerHTML.includes('靈鼠'));go({a:'eggTap'});assert(d.EG.n===0,'圖沒讀到先不算');w=9;go({a:'eggTap'});go({a:'eggTap'});assert(d.EG.n===2&&S.pet.cur==null);
go({a:'closeModal'});go({a:'incub'});assert(d.EG.n===0,'關掉重來');q=[];for(let i=0;i<5;i++)go({a:'eggTap'});assert(d.EG.n===3&&q.filter(x=>x[1]===600).length===1&&S.pet.cur==null,'炸開前還沒算');
q.filter(x=>x[1]===600)[0][0]();d.eggOut();go({a:'closeModal'});global.Image=I;global.setTimeout=sT;}
assert(!S.pet.h&&S.pet.cur===0&&S.log.filter(e=>e.m.includes('破殼而出')).length===1,'hatched once');
assert(d.ringCap()===cap0+5,'ring +5');assert(S.log.some(e=>e.m.includes('尋寶靈鼠')&&e.m.includes('破殼')));
// one pet at a time: a second egg cannot hatch while the pet is kept
S.inv.eg2=1;go({a:'hatch',i:'2'});assert(!S.pet.h,'one pet');
go({tab:'pet'});assert(els.panel.innerHTML.includes('先遺棄牠')&&!els.panel.innerHTML.includes('修行・靈寵')&&!els.panel.innerHTML.includes('遺棄靈寵'));
// 0.05.31 the pet page lives in 洞府 now: dispatch, feeding and the pet card, no 修行 sub-tab; 0.05.32 the rules sit in the 習性 tab
assert(!els.panel.innerHTML.includes('要遺棄請到「設定」'),'rules hidden by default');go({a:'ptab',i:'rule'});assert(els.panel.innerHTML.includes('要遺棄請到「設定」')&&els.panel.innerHTML.includes('同步率')&&els.panel.innerHTML.includes('>餵食<'),'pet page in 洞府');
go({tab:'meditate'});assert(!els.panel.innerHTML.includes('data-g="靈寵"'),'no 靈寵 sub-tab');
go({a:'sub',sk:'meditate',g:'靈寵'});assert(!els.panel.innerHTML.includes('要遺棄請到「設定」')&&els.panel.innerHTML.includes('data-g="修煉"'),'an old 靈寵 sub falls back to 修煉');
// holding an egg: the market only buys it back, no eggs on sale
go({tab:'market'});go({a:'sub',sk:'market',g:'出售'});let mk=els.panel.innerHTML;assert(mk.includes('收購・持有 1')&&mk.includes('data-i="eg2"')&&!mk.includes('data-a="buyegg"')&&!mk.includes('出售靈寵'),'egg buy-back only');
S.stones=1e6;go({a:'buyegg',i:'1'});assert(!S.inv.eg1,'cannot buy with a pet');
{const st=S.stones;go({a:'sell',i:'eg2',n:'1'});assert(!S.inv.eg2&&S.stones===st+15000,'egg sold 15000');}
// abandon: two presses, the pet is gone and 靈氣 drops to 0
S.qi=5000;go({tab:'pet'});assert(!els.panel.innerHTML.includes('data-a="abandon"'),'not on the pet page');go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});go({a:'abandon'});assert(S.pet.cur===0&&S.qi===5000,'first press arms');assert(els.panel.innerHTML.includes('再按一次確認遺棄'),'armed label');
go({a:'sub',sk:'set',g:'一般'});go({a:'sub',sk:'set',g:'存檔'});assert(!els.panel.innerHTML.includes('再按一次確認遺棄'),'segment change disarms');go({a:'abandon'});
go({tab:'pet'});go({a:'abandon'});assert(S.pet.cur===0,'tab change disarms');go({a:'abandon'});assert(S.pet.cur===0&&S.qi===5000&&els.modal.innerHTML.includes('確定遺棄'),'second press asks once more');go({a:'closeModal'});assert(S.pet.cur===0,'cancel keeps the pet');go({a:'abandon'});go({a:'abandon'});go({a:'abandonOk'});assert(S.pet.cur===null&&S.qi===0&&d.ringCap()===cap0,'abandoned');
go({tab:'pet'});assert(!els.panel.innerHTML.includes('同步率')&&!els.panel.innerHTML.includes('遺棄靈寵'),'no pet page after abandoning');
go({tab:'set'});assert(els.panel.innerHTML.includes('id="rstCode"')&&!els.panel.innerHTML.includes('遺棄靈寵'),'no abandon in settings without a pet');
// no pet, no egg: eggs on sale; buying one stops further eggs (market and 仙緣)
go({tab:'market'});S.mk.eg=1;go({a:'sub',sk:'market',g:'購買'});assert((els.panel.innerHTML.match(/data-a="buyegg"/g)||[]).length===1&&els.panel.innerHTML.includes('data-a="buyegg" data-i="1"'),'one colour on sale');
S.stones=12e4;go({a:'buyegg',i:'0'});assert(!S.inv.eg0,'colour not on sale');go({a:'buyegg',i:'1'});assert(S.inv.eg1===1&&S.stones===6e4,'bought');
go({a:'buyegg',i:'2'});assert(!S.inv.eg2&&S.stones===6e4,'one egg max');
Math.random=()=>0;m=d.fateEvent();Math.random=R;assert(S.inv.eg1===1&&!S.inv.eg0&&!S.inv.eg2,'仙緣 no second egg '+m);
go({a:'hatch',i:'1'});S.qi=2e5;d.advance(7300e3);assert(d.eggUp());d.eggOut();assert(S.pet.cur===1,'hatched again');
S.inv.eg2=1;go({a:'hatch',i:'2'});S.inv={};S.pet.cur=2;
const h0=(S.pet.cur=null,d.maxHit());S.pet.cur=2;assert(Math.abs(d.maxHit()-h0*1.1)<1e-9,'crane +10%');
// each restock: an egg is on sale only 5% of the time
{const R3=Math.random;S.mk.t=0;Math.random=()=>0.04;d.mkCheck();assert(S.mk.eg>=0,'egg on sale');S.mk.t=0;Math.random=()=>0.06;d.mkCheck();Math.random=R3;assert(S.mk.eg===-1,'no egg');}
// can't abandon the pet if the ring would overflow
S.ring=0;S.inv={};['h','o','l'].forEach(k=>{for(let i=0;i<6;i++)S.inv[k+i]=1;});go({a:'abandon'});go({a:'abandon'});assert(S.pet.cur===2&&S.log[0].m.includes('乾坤袋放不下'),'ring guard');
// old save with several pets keeps one and returns the others as eggs
const o=JSON.parse(JSON.stringify(S));o.pet={own:{0:1,2:1},h:null};o.inv={};const n=d.normalize(o);assert(n.pet.cur===0&&n.inv.eg2===1,'migrate');
// 0.06.94: the turtle became the fox: same slot, old diary lines are renamed
{const q=JSON.parse(JSON.stringify(S));q.pet={cur:1,h:null};q.log=[{m:'碧水靈龜吃飽了',t:1}];const m=d.normalize(q);assert(m.pet.cur===1&&m.log.some(e=>e.m==='碧水靈狐吃飽了'),'turtle to fox');}
console.log('pet ok');
