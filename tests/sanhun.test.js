// 三魂輪轉（0.06.47，Wesley 2026-12-21；金丹期九層開放）：從最近的行動勾 1～3 個照順序輪流；耗靈氣的做到靈氣不夠、耗材料的做到材料用完就換；
// 修煉做到靈氣滿才換；排在修煉前面的耗氣格補滿後先輪到它；整輪都進不去才三魂歸位並寫日記；換格不動最近的行動；
// 自己點別的行動就暫停；按停止整個停；存檔帶得回來；介面有勾選鈕、行動列的格號與「下一魂」
const fs=require('fs'),assert=require('assert'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=html.split('<script>')[1].split('</script>')[0];
const els={};let now=1e12;const realNow=Date.now;Date.now=()=>now;
global.window={__TEST:1,addEventListener(){},innerHeight:900};global.requestAnimationFrame=()=>{};
const mk=i=>({id:i,innerHTML:'',textContent:'',style:{},dataset:{},classList:{toggle(){},add(){},remove(){}},querySelectorAll:()=>[],querySelector:()=>null,getBoundingClientRect:()=>({width:0})});
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]=mk(i)),addEventListener(){},body:{appendChild(){}},createElement:()=>({style:{},setAttribute(){}})};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};global.setTimeout=()=>{};eval(js);
const d=window.__dbg;let S=d.S;
const MD='meditate.0',HB='gather.0',PL='craft.0',key=()=>S.act?(S.act.t==='combat'?'combat.'+S.act.z:S.act.sk+'.'+S.act.id):'';
const run=(ms,f)=>{const seen=new Set();for(let t=0;t<ms;t+=5000){d.advance(5000);now+=5000;seen.add(key());if(f)f();}return seen;};
const logHas=s=>S.log.some(l=>l.m.includes(s));

// 金丹期三層才開放：之前面板沒有勾選鈕，點行動也不會啟動
S.rc=[MD];d.mnOpen='rc';d.renderMenu();assert(!/hunPick/.test(els.mnL.innerHTML),'locked: no tick buttons');
S.hun.ks=[MD];d.start('meditate',0);assert(S.hun.on===0,'locked: no auto start');d.stop();S.hun.ks=[];
S.realm=2;S.layer=3;d.checkUnlocks(true);assert(S.ul.hun&&S.log.some(l=>l.m==='【新功能】開放：三魂輪轉'),'opens at 金丹期三層 with a diary line');
S.realm=0;S.layer=1;
// 開局：靈氣 0，採集、煉製都進不去，從修煉開始
S.rc=[PL,HB,MD];
d.hunPick(MD);d.hunPick(HB);d.hunPick(PL);assert.deepStrictEqual(S.hun.ks,[MD,HB,PL],'picks keep the tap order');
assert.strictEqual(d.hunWhy(HB),'靈氣不足','gather needs Qi for '+d.HUN_N+' runs');
d.hunGo();assert.strictEqual(S.hun.on,1);assert.strictEqual(key(),MD,'starts on the first slot that can run');
assert(logHas('三魂輪轉：①吐納引氣 → ②靈草 → ③引氣丹'),'diary lists the three');
// 跑一段：三格都要輪到，最近的行動不被打亂
const seen=run(6*3600e3);
assert(seen.has(MD)&&seen.has(HB)&&seen.has(PL),'all three slots ran: '+[...seen]);
assert.deepStrictEqual(S.rc,[PL,HB,MD],'switching slots leaves recent actions alone');
assert(logHas('三魂換手：吐納引氣（靈氣已滿） → 靈草'),'修煉 hands over at full Qi');
assert(S.log.some(l=>/三魂換手：(靈草|引氣丹)（(靈氣|材料)不足） →/.test(l.m)),'consumers hand over when they run out');
assert.strictEqual(S.hun.on,1,'still cycling');assert(!logHas('已停止'),'never stopped');

// 修煉在前、耗氣格在後也輪得到（被跳過的耗氣格補滿靈氣後先回去）
S.hun.ks=[MD,HB];S.hun.i=0;S.act={t:'skill',sk:'meditate',id:0,prog:0};S.qi=0;S.hun.w='';
const seen2=run(3*3600e3);assert(seen2.has(HB)&&seen2.has(MD),'two slots alternate');

// 自己點沒勾的行動：暫停
S.act={t:'skill',sk:'meditate',id:0,prog:0};S.hun.i=0;S.qi=d.qiMax();S.inv.h0=50;d.start('craft',0);assert(key()===PL&&S.hun.on===0&&logHas('三魂輪轉暫停'),'unticked action pauses');assert.deepStrictEqual(S.hun.ks,[MD,HB],'picks kept');
// 點勾選中的行動：自動開始輪轉，從那格輪起（不用按開始鈕）
S.log.length=0;d.start('gather',0);assert(key()===HB&&S.hun.on===1&&S.hun.i===1,'ticked action starts the cycle at that slot');assert(logHas('三魂輪轉：①吐納引氣 → ②靈草'),'diary says it started');
// 輪轉中點另一個勾選中的：照樣輪轉，換到那格
d.start('meditate',0);assert(key()===MD&&S.hun.on===1&&S.hun.i===0,'ticked action while cycling moves to that slot');
// 取消勾選後再點：只做那件
d.hunPick(HB);d.start('gather',0);assert(key()===HB&&S.hun.on===0,'untick first to run it alone');d.hunPick(HB);d.stop();
// 按停止：整個停
d.hunGo();assert(S.hun.on);d.stop();assert(S.hun.on===0);d.hunGo();assert(S.hun.on);d.stop();assert(S.hun.on===0&&!S.act,'stop ends the cycle');

// 整輪都進不去：三魂歸位，寫原因
S.hun.ks=[HB,PL];S.qi=0;for(const k in S.inv)delete S.inv[k];
d.hunGo();assert(S.hun.on===0&&!S.act,'nothing can run: stop at once');
assert(S.log[0].m.startsWith('三魂歸位：靈草 靈氣不足・引氣丹 ')&&S.log[0].c==='bad','diary says why: '+S.log[0].m);
assert.strictEqual(d.stopWhy,'三魂歸位');
// 只剩修煉（靈氣已滿）時不停，繼續修煉
S.hun.ks=[MD,PL];S.qi=d.qiMax();d.hunGo();assert(S.hun.on===0&&!S.act,'full Qi + nothing else (0.06.64): 三魂歸位');
// 下一魂：別格進不去就不換、不停
S.hun.ks=[MD,PL];S.qi=0;d.hunGo();assert(S.hun.on&&key()===MD);d.hunSkip();assert(S.hun.on&&key()===MD);

// 最多三格，取消後順序往前補
S.hun.on=0;S.hun.ks=[];d.hunPick(MD);d.hunPick(HB);d.hunPick(PL);d.hunPick('combat.0');assert.strictEqual(S.hun.ks.length,3,'three at most');
d.hunPick(HB);assert.deepStrictEqual(S.hun.ks,[MD,PL],'untick drops it');

// 存檔
const o=JSON.parse(JSON.stringify(S));o.hun={ks:[MD,'bad key',MD,PL,HB,'craft.1'],on:1,i:9,t:5,w:PL};o.act={t:'skill',sk:'meditate',id:0,prog:0};
const n=d.normalize(o);assert.deepStrictEqual(n.hun.ks,[MD,PL,HB],'bad and repeated keys dropped, max 3');assert(n.hun.on===1&&n.hun.i===2&&n.hun.w===PL);
o.act=null;assert.strictEqual(d.normalize(o).hun.on,0,'no action: not cycling');delete o.hun;assert.deepStrictEqual(d.normalize(o).hun,{ks:[],on:0,i:0,t:0},'old save');

// 介面
S.hun={ks:[MD,PL],on:0,i:0,t:0};S.rc=[HB,MD];d.mnOpen='rc';d.renderMenu();let h=els.mnL.innerHTML;
assert(/data-a="hunPick" data-i="meditate\.0"[^>]*>①</.test(h)&&/data-a="hunPick" data-i="gather\.0"[^>]*>＋</.test(h),'tick buttons');
assert(/data-a="hunPick" data-i="craft\.0"/.test(h),'a ticked action not in recent still shows');
assert(!/data-a="hunGo"/.test(h)&&h.includes('要停就按行動列的停止'),'0.06.59 no big start button; the hint says how to start and stop');
S.qi=0;d.hunGo();d.renderRun();h=els.run.innerHTML;
assert(/<b class="hn">①<\/b>/.test(h)&&/data-a="hunSkip"[^>]*>下一魂<small>引氣丹<\/small>/.test(h),'run bar: slot number and Next Soul: '+h);
d.mnOpen='rc';d.renderMenu();assert(!/data-a="hunGo"/.test(els.mnL.innerHTML),'0.06.59 no big stop button while running (the action bar has Stop)');

// 勾的全是修煉（0.06.64，Wesley 2026-12-22）：靈氣滿就三魂歸位
{d.stop();S.hun.ks=[MD];S.qi=0;S.log.length=0;d.hunGo();assert(S.hun.on&&key()===MD,'single 修煉 slot starts');
 S.qi=d.qiMax()-1;run(60e3);assert(S.hun.on===0&&!S.act,'single 修煉 slot stops at full Qi');
 assert(S.log.some(l=>/三魂歸位：.*靈氣已滿/.test(l.m))&&d.stopWhy==='三魂歸位','diary says 靈氣已滿');}
{const xp0=S.xp.meditate,r0=S.realm;S.realm=2;S.xp.meditate=1e6;S.rc=['meditate.1',MD];S.hun.ks=[MD,'meditate.1'];S.qi=0;S.log.length=0;d.hunGo();assert(S.hun.on&&S.hun.ks.length===2,'two 修煉 slots start');
 S.qi=d.qiMax()-1;run(60e3);assert(S.hun.on===0&&!S.act&&S.log.some(l=>/三魂歸位：.*靈氣已滿/.test(l.m)),'two 修煉 slots stop at full Qi');S.xp.meditate=xp0;S.realm=r0;}
// 兩格修煉加一格別的：靈氣滿跳過另一格修煉，換到第三格
{const xp0=S.xp.meditate,r0=S.realm;S.realm=2;S.xp.meditate=1e6;S.rc=['meditate.1',MD,HB];S.hun.ks=[MD,'meditate.1',HB];S.qi=0;d.hunGo();assert(S.hun.on&&key()===MD&&S.hun.ks.length===3);
 S.qi=d.qiMax()-1;d.advance(5000);now+=5000;assert(S.hun.on&&key()===HB,'full Qi skips the other 修煉 slot: '+key());S.xp.meditate=xp0;S.realm=r0;d.stop();}
Date.now=realNow;// 0.07.67（使用者回報：材料不足就停下來、變成神遊）：正在做的也勾了，滿兩件就直接開始；材料用完換採集，靈氣用完回修煉
{const AR=d.SK.craft.acts.find(a=>a.n==='青銅甲').id,OR=d.SK.gather.acts.find(a=>a.n==='青銅礦').id,W='craft.'+AR,O='gather.'+OR,M='meditate.2';
 S.realm=2;S.layer=3;Object.assign(S.xp,{meditate:1e6,gather:1e5,craft:1e5});S.qg={w:1};S.idle=0;S.inv={o1:25};S.qi=9e4;S.en={j:100,q:100,s:100};S.hun={ks:[],on:0,i:0,t:0};S.act=null;S.log.length=0;d.start('craft',AR);
 d.hunPick(M);assert(!S.hun.on,'one tick is not a cycle');d.hunPick(W);assert(S.hun.on===1&&S.hun.i===1&&key()===W,'second tick starts it on the running action');d.hunPick(O);
 S.hun.on=0;d.mnOpen='rc';d.renderMenu();assert(els.mnL.innerHTML.includes('三魂還沒開始輪轉'),'menu says it is off');S.hun.on=1;d.renderMenu();assert(els.mnL.innerHTML.includes('三魂輪轉中'),'menu says it is on');
 d.advance(120e3);assert(key()===O&&logHas('三魂換手：青銅甲（材料不足） → 青銅礦'),'out of materials: next slot, not a stop '+key());S.inv={};S.qi=1;d.advance(20e3);
 assert(key()===M&&!S.log.some(l=>/已停止/.test(l.m)),'out of Qi: back to 修煉 '+key());
 // 做的是沒勾的：勾兩件不會自己搶走
 S.hun={ks:[],on:0,i:0,t:0};d.start('meditate',0);d.hunPick(M);d.hunPick(O);assert(!S.hun.on&&key()==='meditate.0','ticking others leaves the current action alone');}
console.log('sanhun ok');
