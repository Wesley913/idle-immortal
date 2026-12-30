# redraw-fix：讓 tests/tools/redraw.js 跟上現在的介面（不升版、遊戲本體不動）

開自 main de2e00c（v0.08.73）。只改 `tests/tools/redraw.js` 與 `tests/README.md`。

## 為什麼 4 項一直失敗（已在 Duet 用 playwright + chromium 158 重現，與 mini3 先前結果相同）

| 失敗訊息 | 原因 |
|---|---|
| `pages 4` | 0.07.64 起角色、圖鑑、乾坤袋、洞府、靈寵、坊市收進底部「更多」，`#tabs` 只剩四個主分頁的 `[data-tab]`，工具找不到另外六頁（第 2 項那六頁也只印 `closed`，等於沒測） |
| `Cannot read properties of null (reading 'scrollIntoView')` | 同上，靈寵頁沒打開。打開後還有兩個問題：餵食卡和幫工卡都用 `data-i="herb/ore"`，要指定幫工卡；第一次開靈寵頁會跑新手引導，遮罩（`.tsh`）蓋住頁面，真的按下去全按到遮罩（40/40 落空） |
| `foe bar never moved 0`、`combo reused` | 戰鬥的妖獸血條 `#mhb` 與連擊 `.combo` 已不在 DOM，改由場景畫布 `drawBattle` 畫 |

## 修法

1. `tab()`：主分頁照舊按 `#tabs [data-tab]`；找不到就先按 `#tabs [data-a="moList"]`（更多），再按 `#mnL [data-tab]`，跟玩家一樣。
2. `open()`：存檔寫入時一併 `localStorage.ii_tour='all'`，新手引導當作看過。
3. 靈寵連按：選擇器改 `.pt-it[data-a="dispatch"][data-i=…]`，打不開靈寵頁直接失敗。
4. 戰鬥：改看戰鬥本身與畫面不被換掉——弱者同一隻妖獸 `S.cm.hp` 至少出現 4 個值（挨了好幾下），強者 90 秒內 `__dbg.BEV.n` 連殺 3 隻；兩種都檢查場景畫布 `#pet` 與 `#panel` 按鈕仍是原本的節點。
5. README 該行說明更新。

## mini3 執行步驟

```bash
git fetch origin
git worktree add ../idle-immortal-redrawfix origin/redraw-fix -b redraw-fix
cd ../idle-immortal-redrawfix
# 下方 patch 存成 /tmp/redraw.patch（從本檔 ```diff 區塊原樣取出）
python3 -c "import re;t=open('docs/redraw-fix.md',encoding='utf8').read();open('/tmp/redraw.patch','w',encoding='utf8').write(re.search(r'```diff\n(.*?)```',t,re.S).group(1))"
git apply /tmp/redraw.patch
sha256sum tests/tools/redraw.js tests/README.md
#   0083dd8559cba6a4490378e1575def623f81e1719f19d684e2b915ac35ae31b8  tests/tools/redraw.js
#   c881f538ee11729e3aac3359e2b1787fd225afcd2576232c1d4411330b160495  tests/README.md
bash tests/run.sh                                         # 153 支全過
NODE_PATH=~/tools/pw/node_modules node tests/tools/redraw.js; echo rc=$?   # 15 行都是 ok，rc=0
git add tests/tools/redraw.js tests/README.md
git commit -m "redraw.js 跟上現在的介面：更多裡的六頁、新手引導遮罩、靈寵幫工卡、戰鬥改看場景畫布（不升版）"
git push origin redraw-fix
```

不合併 main、不推 itch；合併等 Wesley 說「合併上線」。

## Duet 這邊的結果（chromium 158，連跑兩次相同）

```
ok   patch = fresh build, 100 page pairs
ok   meditate: 21 / 21 elements kept
ok   gather: 24 / 24 elements kept
ok   craft: 28 / 28 elements kept
ok   combat: 25 / 25 elements kept
ok   char: 21 / 21 elements kept
ok   codex: 21 / 21 elements kept
ok   bag: 19 / 19 elements kept
ok   home: 19 / 19 elements kept
ok   pet: 24 / 24 elements kept
ok   market: 34 / 34 elements kept
ok   presses: 0 / 40 lost
ok   fight, weak: 4 foe hp values on one foe, canvas and 4 buttons kept
ok   fight, strong: 3 kills in a row, canvas and 14 buttons kept
ok   glow beat and open details kept
```

## patch

```diff
diff --git a/tests/README.md b/tests/README.md
index 4bbecec..692024f 100644
--- a/tests/README.md
+++ b/tests/README.md
@@ -91,7 +91,7 @@ node tests/tools/deaths.js index.html <區域> <境界> <層>  # 某區剛解鎖
 |---|---|
 | enscan.js | 列出英文模式仍顯示中文的文字：`node tests/tools/enscan.js [最少中文字數]` |
 | shot.js | 手機尺寸（412×915）截圖，可指定分頁與存檔欄位：`NODE_PATH=~/tools/pw/node_modules node tests/tools/shot.js out.png craft '{"realm":3}'` |
-| redraw.js | 瀏覽器檢查「只更新有變的節點」（setH／morph）：各頁按鈕不被換掉、點按不落空、戰鬥血條與連擊；改重畫相關程式後要跑：`NODE_PATH=~/tools/pw/node_modules node tests/tools/redraw.js` |
+| redraw.js | 瀏覽器檢查「只更新有變的節點」（setH／morph）：十頁互相修補等於重建（收在「更多」裡的六頁照玩家的按法打開）、各頁按鈕不被換掉、靈寵幫工真的按下去不落空、戰鬥時場景畫布與按鈕不被換掉（弱者一隻妖獸要打好幾下、強者連殺）；新手引導一律當作看過。改重畫相關程式後要跑：`NODE_PATH=~/tools/pw/node_modules node tests/tools/redraw.js` |
 | trace_icon.py | 黑白圖示 PNG → 遊戲用的單一 SVG path（自動裁留白）；整張多圖示先切格再逐格描 |
 | hatch-sing | 孵化時唱歌：每拍一個音符、停拍蛋回一聲、人跟拍子晃 1 格、天尊與玄命嘴的位置、灰階與減少動態時靜止 |
 | sim.js / deaths.js / newbie.js | 平衡模擬（境界耗時、各區陣亡、新手區） |
diff --git a/tests/tools/redraw.js b/tests/tools/redraw.js
index 2e617fb..309610b 100644
--- a/tests/tools/redraw.js
+++ b/tests/tools/redraw.js
@@ -8,10 +8,13 @@ const PAGES=['meditate','gather','craft','combat','char','codex','bag','home','p
 (async()=>{const b=await chromium.launch(),errs=[];
   // the tab opens the action menu, so the first click only closes it
   const fight=p=>p.evaluate(()=>{for(let i=0;i<2&&!window.__dbg.S.act;i++)document.querySelector('#panel [data-a="fight"]').click();if(!window.__dbg.S.act)throw Error('fight did not start');});
+  // 新手引導（ii_tour）一律當作看過：引導的遮罩會蓋住頁面，真的按下去會按到遮罩
   const open=async(x,lang)=>{const c=await b.newContext({...devices['Pixel 7']}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
-    await p.addInitScript(([v,l])=>{window.__TEST=1;if(l)Object.defineProperty(navigator,'language',{get:()=>l});if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('wendao_dongfu_v1',v);}},[save(x),lang]);
+    await p.addInitScript(([v,l])=>{window.__TEST=1;if(l)Object.defineProperty(navigator,'language',{get:()=>l});if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('wendao_dongfu_v1',v);localStorage.setItem('ii_tour','all');}},[save(x),lang]);
     await p.goto('file://'+file);await p.waitForSelector('#tabs button',{state:'attached'});await p.evaluate(()=>document.getElementById('modal').innerHTML='');return p;};
-  const tab=(p,t)=>p.evaluate(t=>{const e=document.querySelector('[data-tab="'+t+'"]');if(!e)return false;e.click();return !!document.querySelector('#panel').firstChild;},t);
+  // 角色、圖鑑、乾坤袋、洞府、靈寵、坊市收在底部「更多」裡（0.07.64 起）：先按「更多」，再按裡面的功能鈕，跟玩家一樣
+  const tab=(p,t)=>p.evaluate(t=>{let e=document.querySelector('#tabs [data-tab="'+t+'"]');if(!e){const m=document.querySelector('#tabs [data-a="moList"]');if(m)m.click();e=document.querySelector('#mnL [data-tab="'+t+'"]');}
+    if(!e)return false;e.click();return window.__dbg.S&&!!document.querySelector('#panel').firstChild;},t);
   const jobs=[
   // 1. any page patched into any other page ends up identical to a fresh build
   async()=>{const p=await open({}),H=[];for(const t of PAGES)if(await tab(p,t))H.push(await p.evaluate(()=>document.getElementById('panel').innerHTML));assert(H.length>=8,'pages '+H.length);
@@ -22,12 +25,16 @@ const PAGES=['meditate','gather','craft','combat','char','codex','bag','home','p
     const r=await p.evaluate(async()=>{const q=s=>[...document.querySelectorAll(s)],B=q('#panel button,#tabs button,#active button,#log li'),n0=window.__dbg.S.xp.gather;let k=0;const o=new MutationObserver(()=>k++);o.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true});await new Promise(r=>setTimeout(r,7000));return {all:B.length,gone:B.filter(e=>!e.isConnected).map(e=>e.outerHTML.slice(0,90)),k,xp:window.__dbg.S.xp.gather-n0};});
     if(t!=='combat')assert(r.xp>0,t+': the action never finished');assert(r.k>0);return t+': '+(r.all-r.gone.length)+' / '+r.all+' elements kept'+(r.gone.length?' — replaced: '+r.gone.slice(0,3).join(' | '):'');}),
   // 3. real 120 ms presses on the pet page never miss
-  async()=>{const p=await open({});await tab(p,'pet');let lost=0;for(let i=0;i<40;i++){const k=i%2?'ore':'herb',s='.pt-it[data-i="'+k+'"]';const at=await p.evaluate(s=>{const e=document.querySelector(s);e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];},s);
+  async()=>{const p=await open({});assert(await tab(p,'pet'),'pet page did not open');let lost=0;for(let i=0;i<40;i++){const k=i%2?'ore':'herb',s='.pt-it[data-a="dispatch"][data-i="'+k+'"]';const at=await p.evaluate(s=>{const e=document.querySelector(s);e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];},s);
     await p.mouse.move(...at);await p.mouse.down();await p.waitForTimeout(120);await p.mouse.up();if(await p.evaluate(()=>window.__dbg.S.pet.dp.k)!==k){lost++;await p.evaluate(s=>document.querySelector(s).click(),s);}await p.waitForTimeout(37);}assert(lost===0,'lost presses '+lost);return 'presses: 0 / 40 lost';},
-  // 4. fight: a weak hero takes several blows per foe (bar widths), a strong one chains kills (combo marks are rebuilt, so each one plays)
-  ...[['weak',{realm:0,layer:9,xp:{meditate:1e4,gather:0,craft:0,sword:0,vit:1e5}}],['strong',{}]].map(([k,x])=>async()=>{const p=await open(Object.assign({act:null},x));await tab(p,'combat');await fight(p);
-    const r=await p.evaluate(async weak=>{const W=new Set(),C=new Set();let last=null,seen=0;const t0=Date.now();while(Date.now()-t0<90000&&(weak?W.size<4:C.size<3)){const m=document.getElementById('mhb'),c=document.querySelector('#panel .combo');if(m)W.add(m.style.width);if(c&&c!==last){last=c;seen++;C.add(c.textContent);}await new Promise(requestAnimationFrame);}return {w:W.size,seen,c:C.size};},k==='weak');
-    if(k==='weak')assert(r.w>3,'foe bar never moved '+r.w);else assert(r.c>2&&r.seen>=r.c,'combo reused '+JSON.stringify(r));return 'fight, '+k+': '+r.w+' bar widths, '+r.seen+' combo marks for '+r.c+' values';}),
+  // 4. fight (血條和連擊改畫在場景畫布上): a weak hero needs several blows per foe, a strong one chains kills; the scene canvas and the panel buttons stay the same elements meanwhile
+  ...[['weak',{realm:0,layer:9,xp:{meditate:1e4,gather:0,craft:0,sword:0,vit:1e5}}],['strong',{}]].map(([k,x])=>async()=>{const p=await open(Object.assign({act:null},x));assert(await tab(p,'combat'),'combat page did not open');await fight(p);
+    const r=await p.evaluate(async weak=>{const d=window.__dbg,S=d.S,cv=document.getElementById('pet'),B=[...document.querySelectorAll('#panel button')],k0=d.BEV.n,H=new Map();let foe=null,last;const t0=Date.now();
+      while(Date.now()-t0<90000&&(weak?Math.max(0,...H.values())<4:d.BEV.n-k0<3)){if(S.cm&&S.cm!==foe){foe=S.cm;H.set(foe,0);last=undefined;}if(S.cm){if(S.cm.hp!==last)H.set(foe,H.get(foe)+1);last=S.cm.hp;}await new Promise(requestAnimationFrame);}
+      return {blows:Math.max(0,...H.values()),foes:H.size,kills:d.BEV.n-k0,canvas:cv===document.getElementById('pet')&&cv.isConnected,gone:B.filter(e=>!e.isConnected).length,all:B.length};},k==='weak');
+    assert(r.canvas,'scene canvas replaced');assert(!r.gone,'panel buttons replaced '+r.gone+' / '+r.all);
+    if(k==='weak')assert(r.blows>=4,'foe went down too fast '+JSON.stringify(r));else assert(r.kills>=3,'no kill chain '+JSON.stringify(r));
+    return 'fight, '+k+': '+(k==='weak'?r.blows+' foe hp values on one foe':r.kills+' kills in a row')+', canvas and '+r.all+' buttons kept';}),
   async()=>{const p=await open({});const r=await p.evaluate(()=>{const d=document.createElement('div');document.body.append(d);const S=window.__dbg.setH,h=(ms,w)=>'<b class="full" style="animation-delay:-'+ms+'ms">'+w+'</b><details><summary>a</summary></details>';S(d,h(100,1));const e=d.firstChild;d.querySelector('details').open=true;S(d,h(900,2));return [e===d.firstChild,e.style.animationDelay,e.textContent,d.querySelector('details').open];});assert.deepStrictEqual(r,[true,'-100ms','2',true]);return 'glow beat and open details kept';},
   ];
   let fail=0;const out=await Promise.allSettled(jobs.map(j=>j()));for(const o of out){if(o.status==='rejected')fail=1;console.log(o.status==='fulfilled'?'ok   '+o.value:'FAIL '+String(o.reason.message).slice(0,400));}
```
