const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;const on={};
global.document={getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f;(on[t]=on[t]||[]).push(f)}};
const store={wendao_dongfu_v1:JSON.stringify({xp:{herb:0},t:Date.now()})};// old save without ring
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.setInterval=()=>{};eval(js);
const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}}),S=()=>d.S;
d.QI_USE.fill(0); // 靈氣 cost is covered by qiuse.test.js
const fill=n=>{S().inv={};['o0','o1','o2','o3','o4','o5','l0','l1','l2','l3','l4','l5','a1','a2','a3','a4','a5'].slice(0,n).forEach(k=>S().inv[k]=1);};
go({tab:'bag'});assert(els.panel.innerHTML.includes('0 / 16 格'),'old save keeps >= old 15 slots');
// 1 full ring blocks a new output type at start
fill(16);go({a:'start',sk:'gather',id:'0'});assert(!S().act,'start blocked');assert(S().log[0].m.includes('乾坤袋已滿'));
// 2 existing type still ok
S().inv.o0=1;S().xp.gather=0;go({a:'start',sk:'gather',id:'100'});assert(S().act,'existing type ok');d.advance(3000);assert(S().inv.o0>=2);go({a:'stop'});
// 3 crafting that uses up the last input frees the slot
fill(15);S().inv.h0=2;go({a:'start',sk:'craft',id:'0'});assert(S().act,'craft allowed');{const R=Math.random;Math.random=()=>0.99;d.advance(3000);Math.random=R;}assert(S().inv.p0===1&&!(S().inv.h0>0),'pill made');
// 4 mid-action fill stops with message
fill(16);S().act={t:'skill',sk:'gather',id:0,prog:0};d.advance(3000);assert(!S().act&&S().log[0].m.startsWith('乾坤袋已滿，已停止'));
// 5 combat drops lost when full
fill(16);const R=Math.random;Math.random=()=>0.25;S().xp.sword=1e7;S().realm=1;S().qi=1e9;S().hp=999;go({a:'fight',z:'0'});d.encounter('mob');d.advance(20000);Math.random=R;
assert(!(S().inv.h0>0),'drop not stored');assert(S().log.some(e=>e.m.includes('歷練掉落無法收取')),S().log[0].m);go({a:'stop'});
// 6 unequip blocked when full
fill(16);S().eq.w='w0';go({a:'unequip',s:'w'});assert(S().eq.w==='w0'&&S().log[0].m.includes('無法卸下'));
// 7 buy ring
S().stones=250;go({a:'ring'});assert(S().ring===2&&S().stones===0);go({tab:'bag'});assert(els.panel.innerHTML.includes('/ 24 格'));
S().stones=1e9;for(let i=0;i<20;i++)go({a:'ring'});assert(S().ring===15);go({tab:'bag'});assert(els.panel.innerHTML.includes('128 格')&&els.panel.innerHTML.includes('已達上限'));
// 7b 0.07.79 擴充鈕固定在標題列：靈石不夠是灰的；剩不到一成格子變主要色；寫價錢
{const keep=S().ring,st=S().stones,R=()=>/<button class="([^"]*)" data-a="ring" ([^>]*)>/.exec(els.panel.innerHTML);S().ring=2;S().inv={};S().stones=0;go({tab:'bag'});assert(R()[2].includes('aria-disabled'),'too poor');S().stones=1e9;go({tab:'meditate'});go({tab:'bag'});assert(R()[1]==='btn'&&!R()[2].trim(),'plain while there is room');
 S().ring=1;fill(15);go({tab:'bag'});assert(R()[1].includes('pri'),'nearly full: stands out');S().ring=15;go({tab:'meditate'});go({tab:'bag'});assert(!R(),'maxed: no button');S().ring=keep;S().stones=st;S().inv={};}
// 8 char panel
// 0.07.83 角色頁分四頁：總覽有立繪、裝備三格、重點數字；點裝備直接打開乾坤袋那一格，空格去裝備清單；還沒開放的（煉製、歷練）四頁都不提
const chr=()=>{go({tab:'char'});return ['屬性','技能','狀態','總覽'].map(g=>{go({a:'sub',sk:'char',g});return els.panel.innerHTML;}).join('');};
d.S.ul={};{const h0=chr();['採集','煉製','鬥級','戰鬥屬性','兵器'].forEach(k=>assert(!h0.includes(k),'hidden '+k));}
d.S.ul={gather:true,home:true,craft:true,combat:true,farm:true};const h=chr();['修行','採集','煉製','鬥級','體魄','戰鬥屬性','兵器'].forEach(k=>assert(h.includes(k),k));
// 裝備格：空格去乾坤袋的裝備清單；有裝備的寫名稱與數字，點了直接選到那一格
{const s=S(),ke=s.eq,ki=s.inv;s.eq={w:'w0',a:null,t:null};s.inv={a0:1};go({tab:'char'});const p=els.panel.innerHTML;assert(/data-v="bag"[^>]*data-g="all" data-i="eq:w"[^]*攻擊 \+/.test(p)&&/data-g="gear" data-i=""[^]*護甲<\/small><b>空/.test(p)&&/class="dn"[^]*傷害[^]*防禦[^]*身法/.test(p)&&/id="tz"/.test(p),'裝備三格與數字');
 go({a:'goTab',v:'bag',sk:'bag',g:'all',i:'eq:w'});assert(/class="bdk/.test(els.panel.innerHTML)&&els.panel.innerHTML.includes('data-i="eq:w"'),'直接選到');go({tab:'char'});go({a:'goTab',v:'bag',sk:'bag',g:'gear',i:''});assert(!/class="bdk/.test(els.panel.innerHTML));s.inv={};go({tab:'char'});assert(!els.panel.innerHTML.includes('data-g="gear"'),'袋裡沒裝備就看全部');go({a:'sub',sk:'bag',g:'all'});s.eq=ke;s.inv=ki;}
assert(window.__dbg.moHtml().includes('#i-char')&&!els.tabs.innerHTML.includes('data-tab="char"')&&window.__dbg.moHtml().includes('data-tab="bag"'));
{const s=S();const keep=s.inv,kr=s.ring;s.ring=0;s.inv={};go({tab:'meditate'});assert(!window.__dbg.moHtml().includes('乾坤袋，已滿'));fill(15);go({tab:'meditate'});assert(window.__dbg.moHtml().includes('乾坤袋，已滿'),'full badge');s.inv=keep;s.ring=kr;}
console.log('ring/char ok');
// tiles, tabs, badges, dialog actions, lock and 整批賣出 with protection
{const s=S();s.realm=1;s.ring=6;s.inv={h1:30,o1:10,va0:5,vb0:1,l0:3,p0:4,p1:2};s.lock={};s.ul.market=true;
 go({tab:'bag'});s.inv={h1:30,o1:10,va0:5,vb0:1,l0:3,p0:4,p1:2};go({a:'sub',sk:'bag',g:'all'});let h=els.panel.innerHTML;assert(h.includes('class="tile')&&h.includes('class="cx ')&&h.includes('財物 <span class="num">2</span>'),'tiles and tabs');
 assert(h.includes('<b>突</b>')&&!h.includes('<b>服</b>'),'badges');
 go({a:'sub',sk:'bag',g:'val'});h=els.panel.innerHTML;assert(h.includes('狼皮')&&!h.includes('凝露草'),'財物 tab');
 // dialog: lock, then sell actions refresh it
 go({a:'info',i:'va0'});assert(els.modal.innerHTML.includes('全售')&&els.modal.innerHTML.includes('鎖定'));
 go({a:'lock',i:'va0'});assert(s.lock.va0&&els.modal.innerHTML.includes('解鎖'),'locked');go({a:'closeModal'});
 // 三個全部賣出都要按住 2 秒：點一下只提示；按滿才賣，賣掉之後放開那一下不算；鎖定與突破材料略過
 let tm=null,mv=null;const keepST=global.setTimeout,keepCT=global.clearTimeout;global.setTimeout=(f,ms)=>{if(ms===2000)tm=f;return 1;};global.clearTimeout=()=>{tm=null;};document.elementFromPoint=()=>mv;
 const cls=new Set(),btn=ds=>{const b={dataset:ds,isConnected:true,classList:{add:x=>cls.add(x),remove:x=>cls.delete(x)},closest:q=>q==='[data-hold]'&&!('hold' in ds)?null:b,contains:x=>x===b,click:()=>clk({target:b})};return b;},fire=(t,e)=>(on[t]||[]).forEach(f=>f(Object.assign({type:t,preventDefault(){}},e)));
 go({a:'sub',sk:'bag',g:'all'});assert(/data-a="sellTab" data-hold /.test(els.panel.innerHTML));go({a:'info',i:'l0'});assert(/data-n="all" data-hold>長按全售/.test(els.modal.innerHTML));go({a:'closeModal'});
 for(const m of js.matchAll(/data-n="all"[^>]*>|data-a="sellTab"[^>]*>/g))assert(m[0].includes('data-hold'),'needs a hold: '+m[0]);
 const st=s.stones,b=btn({a:'sellTab',hold:''}),same=()=>assert(s.stones===st&&s.inv.vb0===1);
 clk({target:b});same();
 fire('pointerdown',{target:b});assert(tm&&cls.has('hold'));fire('pointerup',{target:b});assert(!tm&&!cls.has('hold'),'let go early');clk({target:b});same();
 fire('pointerdown',{target:b});mv=b;fire('pointermove',{});assert(tm);mv=null;fire('pointermove',{});assert(!tm,'slid off');
 fire('pointerdown',{target:b});fire('pointercancel',{});assert(!tm,'scrolled');
 fire('pointerdown',{target:btn({a:'sellTab',hold:'',why:'x'})});assert(!tm,'disabled');fire('pointerdown',{target:btn({a:'lock'})});assert(!tm,'other buttons');
 fire('keydown',{target:b,key:'Enter'});assert(tm);fire('keydown',{target:b,key:'Enter',repeat:true});assert(tm,'key repeat keeps going');fire('keyup',{});assert(!tm);same();
 fire('pointerdown',{target:b});{const f=tm;f();}
 assert(s.inv.va0===5&&s.inv.h1===30&&s.inv.o1===10&&s.inv.p1===2&&!s.inv.vb0&&!s.inv.l0&&s.stones>st,'protected '+JSON.stringify(s.inv));
 s.inv.l2=1;fire('pointerup',{target:b});clk({target:b});assert(s.inv.l2===1,'lifting the finger does nothing');
 fire('pointerdown',{target:btn({a:'lock'})});go({a:'lock',i:'va0'});assert(!s.lock.va0,'next tap works');
 global.setTimeout=keepST;global.clearTimeout=keepCT;}
// 0.07.80 儲物戒改名乾坤袋：畫面文字不留舊名（更新紀錄除外），舊日誌一起改
{assert(!js.split('const XP_SCALE=')[1].replace(/^.*r\.log\.forEach.*$/m,'').includes('儲物戒'),'old name gone');
 const q=JSON.parse(JSON.stringify(S()));q.log=[{m:'儲物戒已滿',t:1}];assert(d.normalize(q).log.some(e=>e.m==='乾坤袋已滿'),'old log renamed');}
console.log('ring tiles ok');
