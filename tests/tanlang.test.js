// 神通・貪狼: toggle only; every 10 min +1% 靈石, stops once 靈石 reaches 靈氣上限; works offline
const assert=require('assert');
const {els,clk}=require('./load');
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});const $=i=>document.getElementById(i);
S.so=['tl','lz','wq','sf','jm','lc','wk'];// 0.05.26 起新局沒有神通；這裡測的是七道神通本身
go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'神通'});assert($('main').innerHTML.includes('貪狼')||Object.values(els).some(e=>e.innerHTML.includes('貪狼')),'tab shows 貪狼');
const cap=d.qiMax();S.stones=Math.floor(cap/2);
d.advance(600000);assert(S.stones===Math.floor(cap/2),'off: no gain');
go({a:'sh',i:'tl'});assert(S.sh.tl===1,'on');
let s0=S.stones;d.advance(599000);assert(S.stones===s0,'not yet');d.advance(1000);assert(S.stones===s0+Math.floor(s0*0.01),'+1% '+s0+' -> '+S.stones);
S.stones=cap-1;d.advance(600000);assert(S.stones===cap,'clamped to cap '+S.stones);
S.stones=cap*3;d.advance(600000);assert(S.stones===cap*3,'above cap: no gain');
go({a:'sh',i:'tl'});assert(S.sh.tl===0,'off');
// offline: 60 min away = 6 settlements
{const s=JSON.parse(JSON.stringify(d.S)),now=Date.now();Object.assign(s,{t:now-3600000,stones:500,realm:3,sh:{tl:1,ms:0},act:null});
 d.boot(s);let e=500;assert(d.qiMax()>600,"cap "+d.qiMax());for(let i=0;i<6;i++)e+=Math.min(Math.floor(e*0.01),d.qiMax()-e);assert(d.S.stones===e,'offline '+d.S.stones+' vs '+e);}
// 巨門 (Tier 2): +20 因果 per 10 min, can only be turned on once 坊市 is open
{const S=d.S,R=Math.random;Math.random=()=>0.999;S.act=null;S.ul={};S.realm=0;S.sh.tl=0;S.yg=0;go({a:'sh',i:'jm'});
 assert(!S.sh.jm,'closed market blocks');S.ul.market=1;go({a:'sh',i:'jm'});
 assert(S.sh.jm===1,'jm on');d.advance(600000);assert(S.yg===20,'yg '+S.yg);go({a:'sh',i:'jm'});d.advance(600000);assert(S.yg===20&&!S.sh.jm,'off');Math.random=R;}
console.log('tanlang ok');
// 文曲 (Tier 4, key lc): one charge per hour (max 7, offline too); tapping uses one for 25% of the 靈氣 cap
{const S=d.S;S.sh.lc=0;S.sh.lcs=0;d.advance(3600000);assert(S.sh.lc===1,'1 charge');
 S.qi=0;go({a:'pip',i:'lc'});assert(S.sh.lc===0&&S.qi===Math.floor(d.qiMax()*0.25),'use gives 25% '+S.qi);
 S.sh.lc=1;S.qi=d.qiMax()-5;go({a:'pip',i:'lc'});assert(S.sh.lc===0&&S.qi===d.qiMax(),'never past cap');
 go({a:'pip',i:'lc'});assert(S.sh.lc===0,'no charge, no use');
 d.advance(9*3600000);assert(S.sh.lc===7,'max 7 '+S.sh.lc);
 go({a:'pip',i:'lc'});assert(S.sh.lc===7,'qi full: kept');
 S.qi=0;go({a:'pip',i:'lc'});assert(S.sh.lc===6&&S.sh.lcs===0,'timer restarts from full');
 const s=JSON.parse(JSON.stringify(S));Object.assign(s,{t:Date.now()-3*3600000,sh:Object.assign(s.sh,{lc:2,lcs:0}),act:null});d.boot(s);assert(d.S.sh.lc===5,'offline '+d.S.sh.lc);
 console.log('wenqu (lc) ok');}
// 廉貞 (Tier 5, key wq): same meter, refills 生命 and 氣精神
{const S=d.S;S.act=null;S.sh.wq=0;S.sh.wqs=0;d.advance(3600000);assert(S.sh.wq===1,'wq 1');
 S.hp=1;S.en={j:0,q:5,s:0}; go({a:'pip',i:'wq'});assert(S.sh.wq===0&&S.hp===d.maxHp()&&S.en.j===100&&S.en.q===100&&S.en.s===100,'wq fills');
 d.advance(3600000);go({a:'pip',i:'wq'});assert(S.sh.wq===1,'all full: kept');
 console.log('lianzhen (wq) ok');}
// 祿存 (Tier 3, key lz): gives 靈石 = 20% of the 乾坤袋's total price (items stay), at most 靈氣上限 per use
{const S=d.S;S.act=null;S.sh.lz=1;S.inv={};go({a:'pip',i:'lz'});assert(S.sh.lz===1,'empty ring: kept');
 S.inv={p0:3,h0:5};const v=Math.floor((d.ITEMS.p0.p*3+d.ITEMS.h0.p*5)*0.2),s0=S.stones;assert(v>0,'v '+v);
 go({a:'pip',i:'lz'});
 assert(S.sh.lz===0&&S.stones===s0+v&&S.inv.p0===3&&S.inv.h0===5,'lz gives '+(S.stones-s0)+' vs '+v);
 S.sh.lz=1;S.inv={p0:1e9};const s1=S.stones;go({a:'pip',i:'lz'});assert(S.stones===s1+d.qiMax(),'capped at qi cap');S.inv={};
 console.log('lucun (lz) ok');}
// 武曲 (Tier 6)：0.08.57 起算次數，每顆 7 次；每次探索必遇首領（熱度滿是稀有首領），遇一次少一次，不隨時間減少
{const S=d.S,R=Math.random;S.act=null;S.sh.wk=0;S.sh.wks=0;S.wy=0;S.ul.combat=0;d.advance(3600000);assert(S.sh.wk===1,'wk 1');
 go({a:'pip',i:'wk'});assert(S.sh.wk===1&&!d.bLeft('wy'),'combat closed: kept');
 S.ul.combat=1;go({a:'pip',i:'wk'});assert(S.sh.wk===0&&S.wy===7,'一顆 7 次');
 S.sh.wk=1;go({a:'pip',i:'wk'});assert(S.sh.wk===0&&S.wy===14,'第二顆累加');
 go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'神通'});assert(Object.values(els).some(e=>/data-i="wy"[^>]*>(<span class="bk">)?武運昌隆 14 次/.test(e.innerHTML)),'shown in the 狀態 row');
 S.qi=1e9;S.hp=d.maxHp();S.cm=null;S.act={t:'combat',z:0,prog:0,mp:0,rp:0,heat:0};
 Math.random=()=>0.999;d.explore();assert(S.cm&&S.cm.e==='boss','boss at low heat '+(S.cm&&S.cm.e));
 S.cm=null;d.explore();assert(S.cm&&S.cm.e==='boss','still boss on the next 探索');
 S.cm=null;S.act.heat=100;d.explore();assert(S.cm&&S.cm.e==='rare','rare at full heat');
 assert(S.wy===11);S.cm=null;S.act=null;d.advance(3600e3);assert(S.wy===11,'放著不會少');S.wy=7;S.act={t:'combat',z:0,prog:0,mp:0,rp:0,heat:0};for(let i=0;i<7;i++){assert(S.wy===7-i);S.cm=null;d.explore();assert(S.cm.e!=='mob','第 '+(i+1)+' 隻');}assert(S.wy===0&&S.log.some(l=>l.m==='武運昌隆效力已盡'),'七次用完');S.cm=null;
 S.act={t:'combat',z:0,prog:0,mp:0,rp:0,heat:0};d.explore();assert(!S.cm||S.cm.e==='mob','back to normal');Math.random=R;S.cm=null;S.act=null;
 {const s=JSON.parse(JSON.stringify(S));s.sh.wkp=120000;s.t=Date.now();d.boot(s);assert(d.S.wy===7&&!('wkp' in d.S.sh),'0.04.50 call becomes 武運昌隆');d.S.wy=0;const w=(wy,x)=>d.normalize({...s,sh:{},wy,...x}).wy,n=s.t;assert.deepStrictEqual([w(n+4*60e3),w(n+6*60e3),w(n-1),w(5),w('x'),w(n+6*60e3,{zz:n-60e3,t:n+864e5})],[7,14,0,5,0,14],'舊的到期時刻換成次數');}
 console.log('wuqu ok');}
// 破軍 (Tier 7): 殺伐 switch — 戰鬥傷害 ×1.4, 暴擊率 +15% (cap 50%), 歷練 靈氣 per strike ×2; needs 歷練 open
{const S=d.S;S.act=null;S.sh.sf=0;S.ul.combat=0;go({a:'sh',i:'sf'});assert(!S.sh.sf,'combat closed blocks');
 S.ul.combat=1;const h0=d.maxHit(),c0=d.crit();S.act={t:'combat',z:0,prog:0,mp:0,rp:0,heat:0};const q0=d.cQi();
 const ms=S.sh.jms;go({a:'sh',i:'sf'});assert(S.sh.sf===1,'sf on');assert(S.sh.jms===ms,'jm timer untouched');
 assert(Math.abs(d.maxHit()-h0*1.4)<1e-9,'hit x1.4');assert(Math.abs(d.crit()-Math.min(0.5,c0+0.15))<1e-9,'crit +15%');assert(d.cQi()===q0*2,'qi x2');
 go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'神通'});assert(Object.values(els).some(e=>/破軍 <span class="tag num">Tier 7/.test(e.innerHTML)&&e.innerHTML.includes('武曲')),'card shown');
 go({a:'sh',i:'sf'});assert(S.sh.sf===0&&d.maxHit()===h0&&d.cQi()===q0,'sf off');S.act=null;
 console.log('pojun ok');}
// 0.07.82 一星一列：想用再取用的一組在前（常按）、打開就有效的一組在後，組內照 Tier；取用按一次就用一顆並跳出結果；說明點星名才展開
{go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'神通'});const h=Object.values(els).map(e=>e.innerHTML).find(x=>x.includes('破軍 <span'));
 const at=n=>h.indexOf(n+' <span class="tag num">Tier ');const o=['祿存','文曲','廉貞','武曲','貪狼','巨門','破軍'].map(at);
 assert(o.every((x,i)=>x>=0&&(!i||x>o[i-1])),'tier order '+o);
 assert(d.PIP.lz.n==='祿存'&&d.PIP.lc.n==='文曲'&&d.PIP.wq.n==='廉貞','stars re-matched');
 const S=d.S;assert((h.match(/role="switch"/g)||[]).length===3&&(h.match(/data-a="pip"/g)||[]).length===4,'3 switches, 4 use buttons');
 assert(h.indexOf('想用再取用')<at('祿存')&&at('武曲')<h.indexOf('打開就有效')&&h.indexOf('打開就有效')<at('貪狼'),'two groups');
 assert(h.includes('因果 +20')&&h.includes('靈氣 +25% 上限')&&h.includes('歷練傷害 +40%・暴擊率 +15%')&&h.includes('耗靈氣 ×2'),'effect numbers shown');
 assert(!h.includes('文曲星主文采'),'說明先收著');go({a:'md',i:'shlc'});assert($('panel').innerHTML.includes('文曲星主文采'),'點星名展開');go({a:'md',i:'shlc'});
 S.sh.lc=2;S.qi=0;go({a:'pip',i:'lc'});assert(S.sh.lc===1&&/取用文曲，靈氣 \+/.test($('toasts').innerHTML),'結果跳出來');
 S.qi=d.qiMax();d.render();assert(/data-i="lc" aria-label="取用文曲" aria-disabled="true" data-why="靈氣已滿"/.test($('panel').innerHTML)&&$('panel').innerHTML.includes('・靈氣已滿'),'滿了按不動並寫原因');
 console.log('order ok');}
