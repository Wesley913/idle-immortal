// 靜室（0.07.74）：連點動作視窗兩下進去；閒聊、用道具、取用神通、看信、換樣貌都在裡面做；視同閉關——手上的事照做、不跳訊息，待滿一分鐘離開時一次列出收穫；台詞兩位主角都齊、都有英文
const fs=require('fs'),path=require('path'),assert=require('assert');const {js,els,clk}=require('./load');
const d=window.__dbg,S=d.S,go=(x,e)=>clk({target:{closest:()=>({dataset:x})},...e}),say=()=>els.hrq1.textContent,body=()=>els.hrb.innerHTML,G=id=>document.getElementById(id);
let now=1e12;Date.now=()=>now;G('hr').hidden=true;
if(d.gate)go({a:'gEnter'});Object.assign(S,{realm:3,layer:4,so:['tl','lc'],sa:1});S.sh.lc=2;for(const k of ['gather','craft','combat','market'])S.ul[k]=true;S.mail={};S.hp=d.maxHp();d.render();go({a:'closeModal'});
// 進場：點一下不會進去，連點兩下才進去；那封介紹信算讀過
assert.strictEqual(S.mail.hr,1,'有介紹信');go({a:'hrTap'});assert(!d.hr);go({a:'hrTap'});assert(d.hr&&!els.hr.hidden&&els.app.inert,'連點兩下進去');assert.strictEqual(S.mail.hr,0);
assert(d.HRL.tz[0].hi.includes(say())&&els.hr.innerHTML.includes('天尊')&&els.hrh.innerHTML.includes('元嬰期')&&/聊聊[^]*近況/.test(body())&&!/修行|往事|閒聊|靈寵/.test(body()));
// 閒聊：近況看正在做的事與傷勢，往事看境界，修行說還缺什麼；閒聊不連續說同一句
go({a:'hrChat',i:'now'});assert.strictEqual(say(),d.HRL.tz[0].do.idle);
// 有負面狀態時（v0.07.98）：招呼、近況、閒聊、點立繪改說那個狀態的話，同時有幾種混著說，帶傷又三樣見底說 x；往事、修行照舊；好了就恢復
{const B=d.HRL.tz[0].bad,M=d.maxHp(),OK={q:false,j:false,s:false},r=G('hrt').getBoundingClientRect;G('hrt').getBoundingClientRect=()=>({left:0,top:0,width:880,height:1180});
const hear=(hp,c)=>{S.hp=hp;S.cond={...OK,...c};const o=new Set();for(let i=0;i<60;i++){const l=say();go(i%3===2?{a:'hrPoke'}:{a:'hrChat',i:i%3?'say':'now'},{clientX:470,clientY:100});assert(say()!==l,'不連續說同一句');o.add(say());}return [...o].sort().join();},want=(...a)=>a.flat().sort().join();
assert.strictEqual(hear(M*.4,{}),want(B.h));assert.strictEqual(hear(M*.2,{}),want(B.H));assert.strictEqual(hear(1,{}),want(B.H));for(const k of ['q','j','s'])assert.strictEqual(hear(M,{[k]:true}),want(B[k]));
assert.strictEqual(hear(M,{q:true,s:true}),want(B.q,B.s));assert.strictEqual(hear(M*.4,{j:true}),want(B.h,B.j));assert.strictEqual(hear(M*.3,{q:true,j:true,s:true}),want(B.x));assert.strictEqual(hear(M,{q:true,j:true,s:true}),want(B.q,B.j,B.s));
go({a:'hrChat',i:'old'});assert(d.HRL.tz[0].old.includes(say()));const en=S.en;S.en={q:1,j:1,s:1};d.hrClose(1);d.hrOpen();assert([...B.q,...B.j,...B.s].includes(say()),'一進門就說');
S.cond=OK;S.en=en;S.hp=M;go({a:'hrChat',i:'now'});assert.strictEqual(say(),d.HRL.tz[0].do.idle,'好了就恢復');go({a:'hrPoke'},{clientX:470,clientY:100});assert(d.HRL.tz[0].tap[0].includes(say()));G('hrt').getBoundingClientRect=r;}
S.act={t:'combat',z:0,prog:0};go({a:'hrChat',i:'now'});assert.strictEqual(say(),d.HRL.tz[0].do.combat);d.start('meditate',0);go({a:'hrChat',i:'now'});assert.strictEqual(say(),d.HRL.tz[0].do.meditate);
go({a:'hrChat',i:'old'});assert.strictEqual(say(),d.HRL.tz[0].old[3]);S.qi=0;go({a:'hrChat',i:'aim'});assert(/^還差一點。我會弄好的，你別嘆氣。（靈氣差 /.test(say()),say());S.qi=1e15;go({a:'hrChat',i:'aim'});assert.strictEqual(say(),d.HRL.tz[0].aim[2]);S.qi=0;
for(let i=0,l='';i<40;i++){go({a:'hrChat',i:'say'});assert(say()!==l&&d.HRL.tz[0].say.includes(say()));l=say();}
// 點立繪：頭、臉、衣袖反應不同；點在人外面沒反應（幼年天尊：中線 470、眼睛 176、脖子 285）
G('hrt').getBoundingClientRect=()=>({left:0,top:0,width:880,height:1180});S.look=0;const at=(x,y)=>go({a:'hrPoke'},{clientX:x+8,clientY:y+14});
at(470,100);assert(d.HRL.tz[0].tap[0].includes(say()));at(470,230);assert(d.HRL.tz[0].tap[1].includes(say()));at(300,600);assert(d.HRL.tz[0].tap[2].includes(say()));{const l=say();at(820,600);assert.strictEqual(say(),l);}S.look=null;
// 道具：只列能用的，用了會少、她會說話；用完就從清單消失
Object.assign(S.inv,{h0:5,w0:1,p1:1});S.hp=10;go({a:'hrTab',i:'bag'});assert(body().includes('data-a="eat" data-i="p1"')&&!/data-i="(h0|w0)"/.test(body()));go({a:'eat',i:'p1'});assert(S.hp>10&&!S.inv.p1&&say()===d.HRL.tz[0].use[0]&&!body().includes('data-i="p1"'));
// 神通：開關與取用（按一次用一顆）都在這裡
go({a:'hrTab',i:'sh'});assert(/文曲[^]*貪狼/.test(body())&&!body().includes('破軍'));go({a:'sh',i:'tl'});assert(S.sh.tl===1&&say()===d.HRL.tz[0].star[0]);go({a:'sh',i:'tl'});assert.strictEqual(say(),d.HRL.tz[0].star[1]);
S.qi=0;go({a:'pip',i:'lc'});assert(S.sh.lc===1&&S.qi>0&&say()===d.HRL.tz[0].star[2]);
// 信：打開就讀過；同一顆鈕再按一次回到閒聊；樣貌只有一列縮圖
S.realm=4;d.render();assert(S.mail.b4===1&&/<em/.test(els.hrsr.innerHTML));go({a:'hrTab',i:'mail'});assert(body().includes('化神公告')&&S.mail.b4===0&&!body().includes('data-i="hr"'));go({a:'hrTab',i:'mail'});assert.strictEqual(d.hr.m,'talk');go({a:'hrTab',i:'look'});assert(/class="looks/.test(body())&&!/id="tz"/.test(body()));go({a:'look',i:'0'});assert(S.look===0&&say()===d.HRL.tz[0].look);S.look=null;S.realm=3;
// 0.07.82 開著頁面時，點頁面外（立繪、✕）先收起那一頁，不摸頭也不離開；頁面裡、圓鈕、視窗照常。說明視窗點外面＝按它的關閉鈕
{const out=x=>clk({target:{closest:q=>/#hrp/.test(q)?null:{dataset:x}},clientX:478,clientY:114});go({a:'hrTab',i:'sh'});const l=say();out({a:'hrPoke'});assert(d.hr.m==='talk'&&say()===l,'先收頁面、不說話');
 go({a:'hrTab',i:'bag'});assert(els.hrh.innerHTML.includes('收起這一頁'));out({a:'hrX'});assert(d.hr&&d.hr.m==='talk'&&els.hrh.innerHTML.includes('離開靜室'),'✕ 先收頁面');
 let n=0;const m={id:'modal',querySelector:()=>({click(){n++;}})};clk({target:m});assert.strictEqual(n,1,'點視窗外');clk({target:{id:'modal',querySelector:()=>null}});}
// 閉關：收穫記進這次的帳，離開時一次列出；不到一分鐘不列
S.qi=0;S.log.length=0;d.setT(d.hr.t);d.advance(120000);d.setT(null);assert(d.hr.t.qi>0);now+=125000;go({a:'hrX'});assert(!d.hr&&els.hr.hidden&&!els.app.inert);assert(/閉關歸來[^]*靜室閉關 2 分鐘/.test(els.modal.innerHTML)&&!els.modal.innerHTML.includes('最多結算'),els.modal.innerHTML.slice(0,300));go({a:'closeModal'});
go({a:'hrTap'});now+=1000;go({a:'hrTap'});if(!d.hr)go({a:'hrTap'});assert(d.hr);now+=5000;go({a:'hrX'});assert(!els.modal.innerHTML,'不到一分鐘不列');
// 立繪會動：說話、被點時只換表情；用神通時連同起風、浮起來；過三秒多回到平常
const sim=(o,t)=>{for(let i=0;i<t*30;i++)d.tzSim(o,1/30);return o.s;},mk=soft=>({hero:'tz-child',s:{wind:0,lift:0,yaw:0,pitch:0,lid:0,glow:0,nod:0,mood:0},T:0,cast:0,look:9,bl:99,nx:2,face:0,fc:1,soft,m:[]});
// 0.08.18 表情留到整句說完：hold 秒內不變回平常臉
{const o=mk(1);o.nx=0;o.hold=6;assert(sim(o,5).mood>.9,'還在說');assert(sim(o,2.5).mood<.1,'說完收起');}
// 0.08.17 閉眼圖是平常臉的眉眼：驚訝、不悅時不眨眼，微笑照眨
for(const [f,on] of [[0,1],[1,0],[2,0],[3,0],[4,0],[5,0],[6,0]]){const o=mk(1);o.nx=f;sim(o,1);o.bl=o.T;const l=sim(o,.1).lid;assert(on?l>.6:l<.05,'眨眼 '+f+' '+l);}
{const a=mk(true),b=mk(false);sim(a,1);sim(b,1);assert(a.T>.9&&a.face===2&&a.s.mood>.9&&a.s.lift<.01&&a.s.wind<.01,'只換表情');assert(b.s.mood>.9&&b.s.lift>20&&b.s.wind>.5,'起風');sim(a,4);assert(a.s.mood<.05);}
// 0.08.33 靜室的靈動：沒互動滿 20 秒才做行為，圖沒讀完不做，一說話就停、睜眼；四種都跑得完且數字正常
{const hp0=S.hp;S.hp=d.maxHp();d.hrOpen();const run=(h,fc,pc)=>{const o=Object.assign(mk(1),{hero:h,on:true,fc,pc,V:d.tzV(),z:0,vh:1300,cy:640,cast:99,hold:1,tx:0,ty:0});const seen=new Set(),mut=new Set();let first=0,top=0;d.hrSay('安',null);d.hrQ=0;for(let i=1;i<30*3000;i++){d.tzSim(o,1/30);d.tzLive(o,1/30);if(say()!=='安'){first=first||i/30;if(d.TZM[S.hero][d.lkNow()].includes(say()))mut.add(say());}if(o.V.act){if(o.V.act.k==='doze'&&o.V.act.t>2&&o.V.act.t<6)assert(o.s.lid>.9,'打盹閉眼');first=first||i/30;seen.add(o.V.act.k);}assert(o.V.pf>=0&&o.V.pf<=(pc&&d.TZP[h]?d.TZP[h].n:0),'手臂');top=Math.max(top,o.V.pf);for(const k of ['roll','lean','hip','p1','p2'])assert(Number.isFinite(o.V[k])&&Math.abs(o.V[k])<90,k+o.V[k]);}return {o,seen,first,mut,top};};
 const a=run('tz-child',1),he=S.hero;S.hero='xm';const b=run('xm-child',1);S.hero=he;assert(a.first>=20&&a.first<27,'第一次 '+a.first);assert(a.seen.size===4&&b.seen.size===4);assert(a.mut.size===6&&b.mut.size===6&&![...b.mut].some(x=>a.mut.has(x)),'兩位主角自言自語六句都輪得到');d.hr.m='bag';assert(!run('tz-child',1).mut.size,'開著別頁不說');d.hr.m='talk';S.hp=1;assert(!run('tz-child',1).mut.size,'重傷不說');S.hp=d.maxHp();
 const mu=[...d.TZM.tz,...d.TZM.xm].flat();for(const x of mu)assert(d.TKE[x]&&!/[一-鿿]/.test(d.TKE[x])&&x.length<=34,x);assert.strictEqual(new Set(mu).size,36);assert.strictEqual(run('tz-child',0).seen.size,0,'圖沒讀完');
 // 0.08.34 要姿勢圖的動作：圖讀完才做，只給對的樣貌；圖檔都在
 for(const [h,k] of [['tz-child','rub'],['tz-teen','tea'],['tz-adult','comb'],['xm-child','yawn'],['xm-teen','veil'],['xm-adult','muse']]){const r=run(h,1,1);assert(r.seen.has(k)&&r.seen.size===5&&r.top===d.TZP[h].n,k);{const b=fs.readFileSync(path.join(__dirname,'..','img',h+'-arm.webp'));assert.strictEqual(b.readUIntLE(24,3)+1,d.TZP[h].n*d.TZP[h].P[2],'格數');}assert.strictEqual(run(h,1).seen.size,4,'姿勢圖沒讀完');}
 assert.deepStrictEqual(Object.keys(d.TZP),['tz-child','tz-teen','tz-adult','xm-child','xm-teen','xm-adult']);for(const k in d.TZP)assert(d.TZP[k].n*d.TZP[k].P[2]<=4096,'手機貼圖上限');
 // 0.08.37 看狀況：說的話對得上、一輪內不重複、行為權重
 {const w0=[S.act,S.realm,S.layer,S.cond],ks=Object.keys(d.TZWc),c0={...d.TZWc},all=[];for(const h of ['tz','xm'])for(const x of d.TZW[h]){assert.deepStrictEqual(Object.keys(x),ks);for(const k of ks){assert.strictEqual(x[k].length,2);all.push(...x[k]);}}
  assert.strictEqual(new Set(all).size,60);for(const x of all)assert(d.TKE[x]&&!/[一-鿿]/.test(d.TKE[x])&&x.length<=34,x);for(const h of ['tz','xm'])for(const i of [0,1])for(const x of Object.values(d.TZW[h][i]).flat())assert(!/想你|喜歡你|心動|臉頰/.test(x),x);
  const L=d.TZW[S.hero][d.lkNow()],M=d.TZM[S.hero][d.lkNow()];for(const k of ks){for(const j of ks)d.TZWc[j]=()=>j===k;d.mutQ.clear();const g=[];for(let i=0;i<40;i++){g.push(d.hrMut());d.hrSay(g[i],null);}assert(g.every(x=>L[k].includes(x)||M.includes(x))&&g.some(x=>L[k].includes(x)),k);}
  for(const j of ks)d.TZWc[j]=()=>false;d.mutQ.clear();const g=[0,1,2,3,4,5].map(()=>d.hrMut());assert.strictEqual(new Set(g).size,6,'一輪內不重複');Object.assign(d.TZWc,c0);
  S.act={t:'skill',sk:'craft',id:0};assert(d.TZWc.craft());S.act={sk:'meditate'};assert(!d.TZWc.craft()&&d.tziW('breath')===2);S.act=null;assert(d.tziW('breath')===1&&!d.TZWc.craft());S.cond={q:true,j:false,s:false};assert(d.tziW('doze')===3);assert(d.late(23)&&d.late(2)&&!d.late(12));[S.act,S.realm,S.layer,S.cond]=w0;}
 const o=a.o;d.hrQ=99;o.V=d.tzV();o.cast=99;d.hr.m='bag';for(let i=0;i<60;i++)d.tzLive(o,1/30);d.hr.m='talk';assert(o.V.act,'正在做');go({a:'hrChat',i:'say'});assert(d.hrQ===0);d.tzLive(o,1/30);assert(!o.V.act&&!o.shut,'一說話就停');
 go({a:'hrNear'});assert(d.hr.near&&/data-a="hrNear" aria-pressed="true"/.test(els.hrsr.innerHTML));for(let i=0;i<90;i++)d.tzLive(o,1/30);o.V=d.tzV();const c=d.tzCam(o,560,757),f=d.tzCam({...o,z:0},560,757);assert(c[0]/f[0]>1.7&&c[2]-757/2/c[0]<30,'近看：放大、頭頂沒切掉');go({a:'hrNear'});assert(!d.hr.near);d.hrClose(1);S.hp=hp0;}
for(const h of ['tz','xm'])for(const a of ['child','teen','adult'])assert(fs.existsSync(path.join(__dirname,'..','img',h+'-'+a+'-w.webp')),h+a);
// 0.08.36 專屬招呼：離開滿三天、突破成功，第一次進靜室說一次；狀態不好先說傷勢、留到下次；壞存檔的值清掉
{const k0={hero:S.hero,look:S.look,lk:S.lk,realm:S.realm,hp:S.hp,hg:S.hg},all=[];S.lk=2;S.realm=8;
 for(const h of ['tz','xm'])for(const l of [0,1,2]){Object.assign(S,{hero:h,look:l});S.hp=d.maxHp();const L=d.HGL[h][l],hi=d.HRL[h][l].hi;for(const k of ['away','up']){assert.strictEqual(L[k].length,3);all.push(...L[k]);S.hg=k;d.hrOpen();assert(L[k].includes(say())&&!S.hg,h+l+k);d.hrClose(1);d.hrOpen();assert(hi.includes(say()),'只說一次');d.hrClose(1);}
  // 0.08.42 分心：半小時最多一次；別的專屬招呼、恍神優先；修行中、沒在做事不說
  {const N=Date.now,a0=S.act,j0=S.en.j,c0=S.cond,D=()=>{d.hrOpen();const x=say();d.hrClose(1);return x;};let t=N();Date.now=()=>t;assert.strictEqual(L.dis.length,3);all.push(...L.dis);S.en.j=30;S.act={t:'combat',z:0};t+=36e5*(l+1+(h==='xm'?9:1));
   S.hg='up';assert(L.up.includes(D()));assert(L.dis.includes(D()),'分心');assert(hi.includes(D()));t+=30*6e4;S.act={t:'skill',sk:'meditate',id:0};assert(hi.includes(D()));S.act=null;assert(hi.includes(D()));S.act={t:'combat',z:0};S.en.j=60;assert(hi.includes(D()));S.en.j=30;S.cond={...c0,j:true};assert(!L.dis.includes(D()));S.cond=c0;assert(L.dis.includes(D()));Date.now=N;S.act=a0;S.en.j=j0;}}
 for(const x of all)assert(d.TKE[x]&&!/[一-鿿]/.test(d.TKE[x])&&x.length<=34,x);assert.strictEqual(new Set(all).size,54);
 S.hg='up';S.hp=1;d.hrOpen();assert(!all.includes(say())&&S.hg==='up','先說傷勢');d.hrClose(1);S.hp=d.maxHp();
 for(const [ms,g] of [[d.HG_AWAY-1,''],[d.HG_AWAY,'away']]){S.hg='';d.awayDone({qi:0,xp:{},inv:{},log:[]},ms,null,null);assert.strictEqual(S.hg,g);d.gate=null;}
 for(const [v,g] of [['x',''],[undefined,''],['up','up']])assert.strictEqual(d.normalize({...S,hg:v}).hg,g);Object.assign(S,k0);}
// 時鐘那一圈：在靜室時把帳接進來，離開太久也不另外跳閉關歸來
assert(/const H=hr&&hr\.t;/.test(js)&&js.includes('T=H||newT()')&&js.includes('if(!H)awayDone(')&&js.includes('else{T=H;advance(dt);T=null;}'));
// 從信裡過去；在信裡按別的「去看看」會先離開靜室
go({tab:'mail'});go({a:'mailGo',i:'hr'});assert(d.hr);go({a:'mailGo',i:'sh'});assert(!d.hr&&els.panel.innerHTML.includes('北斗七星'));
// 六套台詞（兩位主角 × 幼年、少年、成年）一樣齊，不重複，每一句都有英文、沒有漏掉的中文字
const fl=o=>typeof o==='string'?[o]:Object.values(o).flatMap(fl),sh=o=>typeof o==='string'?1:Array.isArray(o)?o.length:Object.keys(o).join(),all=[...d.HRL.tz,...d.HRL.xm];
assert.strictEqual(all.length,6);all.forEach((L,i)=>{assert.strictEqual(L.old.length,[4,3,2][i%3]);assert.strictEqual(L.hi.length,4);assert.strictEqual(L.tap.map(sh).join(),'3,3,3');assert.strictEqual(Object.entries(L.bad).map(([k,v])=>k+v.length).join(),'h3,H3,q3,j3,s3,x3');
 for(const k in all[0])if(k!=='say'&&k!=='old')assert.deepStrictEqual(sh(L[k]),sh(all[0][k]),i+k);for(const x of fl(L))assert(!/[一-鿿]/.test(d.trEN(x)),x+' → '+d.trEN(x));});
assert.strictEqual(new Set(fl(all)).size,fl(all).length,'沒有重複');
// 台詞跟著目前的樣貌：升到化神、大乘自動換；手動換回幼年就說幼年的話，往事取那個階段最接近的一句
{const at=(h,r,l)=>{Object.assign(S,{hero:h,realm:r,look:l});S.hp=d.maxHp();d.hrOpen();const a=say();go({a:'hrChat',i:'old'});const b=say();d.hrClose(1);return [a,b];};S.lk=2;
for(const h of ['tz','xm'])for(const [r,l,st,o] of [[0,null,0,0],[3,null,0,3],[4,null,1,0],[6,null,1,2],[7,null,2,0],[8,null,2,1],[8,0,0,3],[0,2,2,0],[8,1,1,2]]){const [a,b]=at(h,r,l);assert(d.HRL[h][st].hi.includes(a),h+r+l+a);assert.strictEqual(b,d.HRL[h][st].old[o]);}
S.look=null;S.realm=4;}
S.hero='xm';d.hrOpen();assert(d.HRL.xm[1].hi.includes(say())&&els.hr.innerHTML.includes('玄命'));d.hrClose(1);
// 0.08.15 只剩兩顆：聊聊輪流 提問→閒聊→往事→靈寵（沒帶靈寵就跳過），近況輪流 手上的事→升層還缺什麼
{const cur=S.pet.cur,L=d.HRL.tz[0],hit=i=>{go({a:'hrChat',i});return say();};Object.assign(S,{hero:'tz',look:0,realm:3,layer:4,tk:{},act:null,cond:{q:0,j:0,s:0},en:{q:1e9,j:1e9,s:1e9},qi:0});S.hp=d.maxHp();
 for(const p of [null,0]){S.pet.cur=p;S.tk={};d.hrOpen();for(let k=0;k<2;k++){hit('talk');assert.strictEqual(d.hr.m,'ask');go({a:'hrAns',i:'0'});assert(L.say.includes(hit('talk')),'閒聊');assert(L.old.includes(hit('talk')),'往事');if(p===0)assert(hit('talk').endsWith(L.pet),'靈寵');
  assert.strictEqual(hit('st'),L.do.idle);assert(hit('st').startsWith(L.aim[0]),'還缺什麼');}d.hrClose(1);}S.pet.cur=cur;}
// 0.08.08 聊聊：角色問、玩家選、角色回；由淺到深、問完一輪才重複；連聊五題無話可說，歇三十分鐘再聊；不動任何數值；收起題目不算問過
{const TK=d.TKL,q=()=>TK[S.hero][S.look].q,opts=()=>[...body().matchAll(/data-a="hrAns" data-i="(\d)">([^<]+)</g)].map(m=>m[2]);const keep=()=>{const {tk,log,t,...o}=S;return JSON.stringify(o);};
 assert.deepStrictEqual(['tz','xm'].map(h=>TK[h].map(x=>x.q.length)),[[12,12,20],[12,12,20]],'題庫');
 const all=['tz','xm'].flatMap(h=>TK[h]),tx=x=>[...x.q.flatMap(t=>[t[0],...t.slice(1).flatMap(o=>o.slice(0,2))]),...x.no];
 for(const x of all){assert.strictEqual(x.no.length,6);for(const t of x.q){assert(t.length>=3&&t.length<=4,t[0]);for(const o of t.slice(1))assert(o[0].length>=4&&[undefined,0,1,2,...(d.TKL.tz.includes(x)?[3,4]:[])].includes(o[2]),o[0]);}for(const l of tx(x))assert(d.TKE[l]&&!/[一-鿿]/.test(d.TKE[l]),l+' → '+d.TKE[l]);}
 for(const h of ['tz','xm'])for(const i of [0,1])for(const l of tx(TK[h][i]))assert(!/吃醋|想你|想起你|心動|喜歡你|心上|臉頰|暖手|撒嬌|好看|同行/.test(l),'幼年、少年不寫曖昧：'+l);
 for(const h of ['tz','xm'])for(const l of [0,1,2]){Object.assign(S,{hero:h,realm:8,look:l,lk:2,tk:{}});S.hp=d.maxHp();d.hrOpen();const Q=q(),seen=[],b=keep();
  for(let i=0;i<Q.length;i++){now+=i%5?1000:d.TK_CD;go({a:'hrChat',i:'ask'});const k=Q.findIndex(t=>t[0]===say());assert(k>=0&&d.hr.m==='ask','問一題');assert(!seen.includes(k),'一輪內不重複');assert(k<=i+3,'由淺到深 '+[i,k]);assert.deepStrictEqual(opts(),Q[k].slice(1).map(o=>o[0]));
   if(i===1){go({a:'hrX'});clk({target:{closest:s=>/#hrp/.test(s)?null:{dataset:{a:'hrX'}}}});if(!d.hr)d.hrOpen();assert(d.hr.m==='talk'&&!S.tk[h+l].includes(k),'收起來不算');go({a:'hrChat',i:'ask'});}
   const k2=Q.findIndex(t=>t[0]===say()),o=i%(Q[k2].length-1);seen.push(k2);go({a:'hrAns',i:''+o});assert(say()===Q[k2][o+1][1]&&d.hr.m==='talk'&&/近況/.test(body()),'回話');}
  assert.strictEqual(new Set(seen).size,Q.length,'全部問過');now+=d.TK_CD;go({a:'hrChat',i:'ask'});assert(Q.slice(0,4).some(t=>t[0]===say()),'下一輪從頭');assert.strictEqual(keep(),b,'數值不動');d.hrClose(1);}
 Object.assign(S,{hero:'xm',look:2,tk:{}});d.hrOpen();for(let i=0;i<5;i++){go({a:'hrChat',i:'ask'});go({a:'hrAns',i:'0'});}let l='';for(let i=0;i<20;i++){go({a:'hrChat',i:'ask'});assert(d.hr.m==='talk'&&TK.xm[2].no.includes(say())&&say()!==l,'無話可說，輪流');l=say();}
 now+=d.TK_CD-1000;go({a:'hrChat',i:'ask'});assert.strictEqual(d.hr.m,'talk','還沒歇夠');now+=1000;go({a:'hrChat',i:'ask'});assert.strictEqual(d.hr.m,'ask','歇夠了');d.hrClose(1);
 S.tk={n:9,t:now+1e9};d.hrOpen();go({a:'hrChat',i:'ask'});assert.strictEqual(d.hr.m,'ask','時鐘往回撥不會卡住');d.hrClose(1);S.tk={xm2:'x'};d.hrOpen();go({a:'hrChat',i:'ask'});go({a:'hrAns',i:'1'});assert(S.tk.xm2.length===2,'壞存檔不當掉');d.hrClose(1);
 Object.assign(S,{hero:'tz',look:null,realm:3,tk:{}});}
// 0.08.04 靜室裡直接求仙緣：開放後閒聊那排多一顆；花的因果、結果都和坊市同一套，求完換她說一句；因果不夠不扣
{Object.assign(S,{hero:'tz',look:0,realm:4,yg:0});delete S.ul.fate;d.hrOpen();assert(!body().includes('data-i="fate"'),'還沒開放');S.ul.fate=true;d.render();assert(body().includes('data-a="hrTab" data-i="fate"'));
 const F=d.HRL.tz[0];go({a:'hrTab',i:'fate'});assert(d.hr.m==='fate'&&say()===F.open.fate&&/消耗因果/.test(body())&&body().includes('因果 0')&&(body().match(/aria-disabled/g)||[]).length===2);
 go({a:'draw',n:'1'});assert(S.yg===0&&!body().includes('<li>'),'不夠不扣');S.yg=520;d.render();const n=S.log.length;
 go({a:'draw',n:'1'});assert(S.yg===470&&F.fate.includes(say())&&(body().match(/<li>/g)||[]).length===1);const l=say();go({a:'draw',n:'10'});assert(S.yg===20&&F.fate.includes(say())&&say()!==l&&(body().match(/<li>/g)||[]).length===10,'十連');
 const got=body().match(/<ul>.*<\/ul>/)[0].replace(/<\/?ul>/g,'');clk({target:{closest:q=>/#hrp/.test(q)?null:{dataset:{a:'hrX'}}}});assert(d.hr.m==='talk'&&body().includes('近況'),'✕ 先回閒聊');d.hrClose(1);
 S.ul.market=true;go({tab:'market'});go({a:'sub',sk:'market',g:'仙緣'});assert(els.panel.innerHTML.includes(got)&&els.panel.innerHTML.includes('因果 20'),'坊市看到同一份結果');S.look=null;}
console.log('room ok');
