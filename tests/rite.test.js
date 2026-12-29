// 群星之塔：三階的開放條件、獻上、首領計次、無間界層、總分與救世排行榜
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={},store={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:k=>k in store?store[k]:null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}}),html=()=>els.panel.innerHTML,H=3600e3;
d.gate=null;document.getElementById('modal').innerHTML='';
let S=d.S;S.ul={gather:true,home:true,craft:true,combat:true,farm:true,vit:true,codex:true,market:true,fate:true,pet:true};
const full=()=>{S.hp=d.maxHp();S.en={j:100,q:100,s:100};S.cond={q:false,j:false,s:false};S.qi=1e15;};
S.ring=15;S.xp.sword=S.xp.vit=S.xp.meditate=1e9;
// 大乘期看不到；渡劫期一層看得到但還不能獻
S.realm=7;S.layer=10;go({tab:'combat'});assert(!html().includes('群星之塔'),'hidden before 渡劫期');
S.realm=8;S.layer=2;go({tab:'combat'});assert(html().includes('群星之塔')&&html().includes('需要 渡劫期三層')&&d.rtSt()===0);
S.inv={h0:150};go({a:'rtGive',i:'h'});go({a:'rtGive',i:'h'});assert(S.inv.h0===150,'layer 2 cannot offer');
// 點星：按兩次才獻，每種最多 99，普通品先用、上品補足，鎖定不動
S.layer=3;assert(d.rtSt()===1);
go({a:'rtGive',i:'h'});assert(S.inv.h0===150,'first press only arms');go({a:'rtGive',i:'h'});assert(S.inv.h0===51&&S.rt.g.h0===99,'99 taken');
S.inv={w0:90,w0q1:20,w1:99,w2q2:99};S.lock={w1:1};go({a:'rtGive',i:'w'});go({a:'rtGive',i:'w'});
assert(!S.inv.w0&&S.inv.w0q1===11&&S.inv.w1===99&&!S.inv.w2q2&&S.rt.g.w0===99&&!S.rt.g.w1&&S.rt.g.w2===99,JSON.stringify(S.inv));S.lock={};
// 切到別頁會取消第一次的按下
go({a:'rtGive',i:'w'});go({tab:'bag'});go({tab:'combat'});go({a:'rtGive',i:'w'});assert(S.inv.w1===99,'disarmed by leaving');
S.layer=9;for(const p of ['h','o','bg','w','a','t','p'])for(let i=0;i<9;i++)S.inv[p+i]=99;
assert(d.rtSt()===1,'layer alone does not skip a rite');
for(const p of ['h','o','bg','w','a','t','p']){assert(S.rt.n===0);go({a:'x'});go({a:'rtGive',i:p});go({a:'rtGive',i:p});}
assert(S.rt.n===1&&S.log.some(e=>e.m==='群星之塔・點星已成'),'點星 done');
S.layer=5;assert(d.rtSt()===0,'登星 needs layer 6');
// 登星：真的打倒首領才計次；小怪不算；上限 99；這一世殺過的都算，不必等登星開放、不分境界（0.08.60）
const R=Math.random,beat=(z,e)=>{full();if(!S.act||S.act.z!==z)d.fight(z);d.encounter(e);S.cm.hp=1;for(let t=0;t<200&&S.cm;t++)d.advance(500);full();};
beat(0,'mob');assert(!S.rt.b[0],'mob not counted');beat(0,'boss');S.realm=4;beat(0,'rare');S.realm=8;assert(S.rt.b[0]===2&&S.rt.n===1,'boss and rare, before 登星 opens '+JSON.stringify(S.rt.b));
// 早就殺滿的：升到六層、或六層時點星完成，登星馬上完成；沒滿就不會
{const b=S.rt.b,up=()=>{S.layer=5;S.qi=1e18;d.layerUp();assert(S.layer===6);};S.rt.b={};for(let z=0;z<9;z++)S.rt.b[z]=99;S.rt.b[4]=98;up();assert(S.rt.n===1,'98 is not enough');
 S.rt.b[4]=99;up();assert(S.rt.n===2,'full on opening');
 S.rt.n=0;S.rt.g={};for(const p of ['h','o','bg','w','a','t','p'])for(let i=0;i<9;i++)S.rt.g[p+i]=99;S.rt.g.h0=98;S.inv={h0:1};go({a:'x'});go({a:'rtGive',i:'h'});go({a:'rtGive',i:'h'});assert(S.rt.n===2,'full when 點星 ends '+S.rt.n);S.rt.n=1;S.rt.b=b;}
// 舊存檔只知道有沒有打贏過：至少算那一兩次，已記的次數不變少
{const o=JSON.parse(JSON.stringify(S));o.bs={0:{f:1,rf:1},3:{f:1},5:{}};o.rt.b={0:40};const x=d.normalize(o).rt.b;assert(x[0]===40&&x[3]===1&&!x[5],JSON.stringify(x));}
S.act=null;S.cm=null;S.layer=6;assert(d.rtSt()===2);go({tab:'combat'});assert(html().includes('這一世擊敗的首領都算'));
for(let z=0;z<9;z++)S.rt.b[z]=99;S.rt.b[8]=98;beat(0,'boss');assert(S.rt.b[0]===99&&S.rt.n===1,'capped');
S.act=null;d.fight(d.WJ);assert(!S.act,'無間界層 closed before 摘星');assert(d.rcGet('combat.9')===null);
beat(8,'boss');assert(S.rt.n===2&&S.act,'登星 done, 歷練 goes on');
S.layer=8;assert(d.rtSt()===0);S.layer=9;assert(d.rtSt()===3);
// 摘星：每次探索都遇到同一種怪，熱度不動，圖鑑不多一格
S.act=null;S.cm=null;full();assert(d.mnList('combat')[0].acts.some(a=>a.k==='combat.9'));go({tab:'combat'});assert(html().includes('無間界層'));
const n0=d.clN().m;go({a:'fight',z:'9'});for(const r of [0,0.5,0.99]){S.cm=null;S.act.rp=2999;Math.random=()=>r;d.advance(500);Math.random=R;assert(S.cm&&S.cm.e==='boss'&&S.act.heat===0,'always the same foe');}
assert(d.actLabel().includes('天魔分身'));go({tab:'combat'});go({a:'md',i:'ht'});assert(html().includes('每次探索都會遇到天魔分身')&&!html().includes('undefined')&&!html().includes('NaN'));
d.encounter('boss');beat(9,'boss');assert(S.rt.w===1&&d.clN().m===n0,'counted once, no codex entry');
// 越打越強（0.08.64）：第 1 次 1 倍，第 49 次生命 3 倍、攻擊 2 倍，之後不再加；登場的血量照目前次數
{const w=S.rt.w,Z=d.WJZ,at=n=>{S.rt.w=n;return [Z.boss.hp,Z.boss.atk];},[h0,a0]=at(0),near=(x,y)=>Math.abs(x/y-1)<1e-6;
 for(const [n,h,a] of [[24,2,1.5],[48,3,2],[49,3,2]]){const v=at(n);assert(near(v[0],h0*h)&&near(v[1],a0*a)&&Z.hp===v[0]&&Z.atk===v[1],n+' '+v);}
 at(48);d.encounter('boss');assert(S.cm.hp===Z.boss.hp);S.rt.w=w;S.cm=null;}
// 戰敗只停下，次數保留
full();if(!S.act)d.fight(9);d.encounter('boss');S.hp=1;S.cm.hp=1e30;for(let t=0;t<400&&S.act;t++){S.qi=1e15;d.advance(500);}assert(!S.act&&S.rt.w===1,'defeat keeps the count');
// 存檔來回
S=d.S=d.normalize(JSON.parse(JSON.stringify(S)));assert(S.rt.n===2&&S.rt.w===1&&S.rt.g.h0===99);
{const o=JSON.parse(JSON.stringify(S));delete o.rt;const x=d.normalize(o);assert(x.rt.n===0&&x.rt.w===0&&!x.rt.end,'old save');}
// 完成：總分看花費小時，自動停下，跳結算視窗，寫進排行榜
assert(d.rtScore(0)===1000000&&d.rtScore(240)===500000&&d.rtScore(100)>d.rtScore(101));
S.ms[0]=Date.now()-100*H;S.nick='<b>墨塵';S.rt.w=48;S.act=null;els.modal.innerHTML='';beat(9,'boss');
assert(S.rt.n===3&&!S.act&&Math.abs(S.rt.end.h-100)<0.01&&S.rt.end.sc===d.rtScore(S.rt.end.h),JSON.stringify(S.rt.end));
go({tab:'combat'});assert(els.modal.innerHTML.includes('群星歸位，此界得救')&&els.modal.innerHTML.includes('繼續遊戲')&&els.modal.innerHTML.includes('100.0 小時')&&els.modal.innerHTML.includes('# 1'));
go({a:'rtOk'});assert(els.modal.innerHTML===''&&!S.rt.end.see);go({tab:'combat'});assert(els.modal.innerHTML===''&&html().includes('總分'),'shown once');
d.fight(9);assert(!S.act,'closed after the rite');d.fight(8);assert(S.act&&S.act.z===8,'the game goes on');S.act=null;S.cm=null;
go({tab:'set'});go({a:'sub',sk:'set',g:'紀錄'});assert(html().includes('救世排行榜')&&html().includes('&#60;b&#62;墨塵')&&html().includes('100.0 小時'));
// 同一輪只留最高分；最多 10 名，高分在前；重新開始不清掉
const s0=S.ms[0];d.hallAdd({n:'x',sc:1,h:9e5,t:Date.now(),s:s0});assert(d.hallList().length===1);
for(let i=0;i<14;i++)d.hallAdd({n:'n'+i,sc:1000+i,h:500,t:Date.now(),s:i+1});
const a=d.hallList();assert(a.length===10&&a[0].s===s0&&a.every((x,i)=>!i||a[i-1].sc>=x.sc)&&a[9].sc===1005);
els.rstCode={value:'2887'};go({a:'reset',v:'drop'});go({a:'rbGo'});assert(d.S.rt.n===0&&d.hallList().length===10,'survives a restart');
// 沒有起始時間的舊存檔從第一版那天算；排行榜壞掉不當機
d.gate=null;S=d.S;S.ms={0:0};d.rtEnd();assert(S.rt.end.s===Date.UTC(2026,10,29,16)&&S.rt.end.h>=0);
store.ii_hall='{oops';assert(d.hallList().length===0);go({tab:'set'});go({a:'sub',sk:'set',g:'紀錄'});assert(html().includes('還沒有人登頂群星之塔'));
console.log('rite ok');
