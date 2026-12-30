# v0.08.73 突破成功視窗＋英文漏翻修正（2026-12-30）

Wesley 2026-12-30 回「修 1 和 2」「可以，開始」：修好試玩 0.08.72 找到的兩個問題。
做完推回分支 **fix-0873**，回報 commit 與測試結果。**不要合併到 main，不要推 itch，等 Wesley 說。**

## 原因
1. **突破成功視窗「靈氣上限 2,400 → 2,400」**：`bk.after` 的數字其實是對的（煉氣十層→築基一層：生命 476→7,088、傷害 86→604、靈氣上限 2,400→9,360）。
   問題在 `cuRoll()` 的逐行跳數字：每一行一開始都把新數字設成舊值，第 2、3 行要等 1.15 秒、1.85 秒才開始跳，所以這段時間畫面（和讀屏、自動化快照）看到的是「舊 → 舊」，像是沒變。
   修法：還沒輪到的行先把新數字藏起來（`.cuq`），輪到時才出現並往上跳；跳法、節奏不變（灰階／減少動態本來就直接顯示結果）。每行另加 `aria-label` 寫明最終數字。
2. **英文漏翻**
   - 「天道版本」在 EN_DICT 原本刻意對到自己（`"天道版本":"天道版本"`），改為 `Heaven's Version`；enscreen 測試的保留清單拿掉它。
   - 擦亮動作視窗／放大動作視窗／狀態（以及新手引導）的 `aria-label` 寫在靜態 HTML，不經過 innerHTML 翻譯。英文模式開機時把所有靜態 `aria-label` 過一次 `trEN`（字典本來就有這幾句）。
   - 「StartBreath Guiding」：`(run?'停止':'開始')+a.n` 這類 aria 拼接在英文沒空格。共 4 處（修行/煉製卡片 2、無間界層 1、歷練區域 1）英文補空格，中文不變。全遊戲掃過只有這 4 類。
   - 「Start Marro…」：底部行動列「開始／切換」鈕固定 66px，名稱單行截斷。只在英文讓名稱可換兩行（11px），按鈕寬度不變，版面影響最小。

## 1. 套用
從 main **b726e19**（v0.08.72）開分支 `fix-0873`（若分支已存在就 checkout 它，這份文件在上面）。把下面第 4 節的腳本存成 repo 外的檔（例如 `/tmp/patch-0873.js`），在 repo 根目錄執行：
```
node /tmp/patch-0873.js .
node tests/tools/trim-notes.js
```
腳本每一筆都要求剛好命中指定次數，不符就整個檔案不寫、直接報錯，報錯就停下回報。
`trim-notes.js` 會把遊戲內更新紀錄超過 30 版的舊紀錄搬到 docs/changelog.html（notes 測試要求，會印「搬走 31 版，遊戲留 30 版」）。

## 2. 驗收
- `bash tests/run.sh` 全過（我這邊 153 支全過；redraw.js 是工具不是測試）。
- 套完後的 sha256（前 16 碼）應為：
  - index.html `a76c0528684f47a8`
  - i18n-en.js `405a575b80120e53`
  - docs/changelog.html `e4f10fa6bf565feb`
  - tests/enscreen.test.js `c55b48b1c8da4019`
  - tests/numbers.test.js `92aab477dac9467a`
- 若 mini3 有瀏覽器可用，請額外看一下（可選）：
  - 中文：突破成功視窗第 2、3 行等待時新數字是空的，輪到才跳；最後數字正確。
  - 英文：頂部顯示 Heaven's Version；底部行動列閒置時「Start／Switch」鈕名稱換兩行沒有截斷、按鈕高度沒有明顯變高。截圖放在回報裡說路徑即可。

## 3. Commit
訊息：`v0.08.73 突破成功視窗不再先顯示舊→舊；英文補翻天道版本與靜態按鈕說明、aria 空格、行動列名稱換行`，推到 origin `fix-0873`。

## 4. 腳本
```js
// v0.08.73 patch, applied literally to index.html, i18n-en.js, tests/numbers.test.js, tests/enscreen.test.js
const fs=require('fs'),R=process.argv[2];
const ed=(f,pairs)=>{let s=fs.readFileSync(R+'/'+f,'utf8');for(const [a,b,want=1] of pairs){const n=s.split(a).length-1;if(n!==want)throw new Error(f+': expected 1 match, got '+n+' for '+a.slice(0,80));s=s.split(a).join(b);}fs.writeFileSync(R+'/'+f,s);};
ed('index.html',[
 // 1 突破成功視窗：還沒輪到的那一行，新數字先藏起來（不再顯示「舊 → 舊」）；整行另附 aria-label 寫明最終數字
 ["const row=(k,v)=>'<li>'+k+'　<b class=\"num\">'+v+'</b></li>';",
  "const row=(k,v,al)=>'<li'+(al?' aria-label=\"'+al+'\"':'')+'>'+k+'　<b class=\"num\">'+v+'</b></li>';"],
 ["row('生命上限',grow(B.mh,A.mh))+row('傷害上限',grow(B.mt,A.mt))+row('靈氣上限',grow(B.qm,A.qm))",
  "row('生命上限',grow(B.mh,A.mh),growAl('生命上限',B.mh,A.mh))+row('傷害上限',grow(B.mt,A.mt),growAl('傷害上限',B.mt,A.mt))+row('靈氣上限',grow(B.qm,A.qm),growAl('靈氣上限',B.qm,A.qm))"],
 ["  const title=b.res==='ok'?'突破成功！踏入'",
  "  const growAl=(k,a,c)=>k+' '+fmt(a)+' → '+fmt(c);\n  const title=b.res==='ok'?'突破成功！踏入'"],
 ["li=el.closest('li'),K=7;li.classList.add('cuw');el.textContent=fmt(a);\n  for(let k=1;k<=K;k++)setTimeout(()=>{el.textContent=fmt(Math.round(a+(c-a)*k/K));if(k===K){li.classList.remove('cuw');li.classList.add('shk');}},450+i*700+k*70);});}",
  "li=el.closest('li'),K=7,t0=450+i*700;li.classList.add('cuw');li.classList.add('cuq');el.textContent=fmt(a);\n  setTimeout(()=>li.classList.remove('cuq'),t0);// 0.08.73：還沒輪到的行，新數字先藏著，不顯示「舊 → 舊」\n  for(let k=1;k<=K;k++)setTimeout(()=>{el.textContent=fmt(Math.round(a+(c-a)*k/K));if(k===K){li.classList.remove('cuw');li.classList.add('shk');}},t0+k*70);});}"],
 [".cuw .gain{visibility:hidden}", ".cuw .gain{visibility:hidden}.cuq [data-cu]{visibility:hidden}"],
 // 2a 英文：靜態 HTML 的 aria-label（擦亮/放大動作視窗、狀態、新手引導…）也過一次翻譯
 ["document.documentElement.lang='en';\n  $('tabs')",
  "document.documentElement.lang='en';\n  if(document.querySelectorAll)document.querySelectorAll('[aria-label]').forEach(e=>e.setAttribute('aria-label',trEN(e.getAttribute('aria-label'))));\n  $('tabs')"],
 // 2b 英文：「開始/停止/出戰/撤退」接名稱的 aria-label 中間補空格（中文不變）
 ["aria-label=\"'+(run?'停止':'開始')+a.n+'\">'", "aria-label=\"'+(run?'停止':'開始')+(LANG==='en'?' ':'')+a.n+'\">'",2],
 ["aria-label=\"'+(run?'撤退':'出戰')+'無間界層\">", "aria-label=\"'+(run?'撤退':'出戰')+(LANG==='en'?' ':'')+'無間界層\">"],
 ["aria-label=\"'+(run?'撤退':'出戰')+z.n+'\">", "aria-label=\"'+(run?'撤退':'出戰')+(LANG==='en'?' ':'')+z.n+'\">"],
 // 2c 英文：底部行動列「開始／切換」鈕的名稱可換成兩行（字小一點），不再截成 Marro…
 ["html[lang=en] .tile .tn{font-size:11px}",
  "html[lang=en] .tile .tn{font-size:11px}\nhtml[lang=en] .rn .btn{padding:1px 4px;line-height:1.2}html[lang=en] .rn .btn small{font-size:11px;line-height:1.15;white-space:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2}"],
 // 版本
 ["const VERSION='0.08.72';","const VERSION='0.08.73';"],
 ['<script src="i18n-en.js?v=0.08.72">','<script src="i18n-en.js?v=0.08.73">'],
 ['<script src="data/stats.js?v=0.08.72">','<script src="data/stats.js?v=0.08.73">'],
 ['<script src="data/realms.js?v=0.08.72">','<script src="data/realms.js?v=0.08.73">'],
 ['<script src="data/items.js?v=0.08.72">','<script src="data/items.js?v=0.08.73">'],
 ['<script src="data/zones.js?v=0.08.72">','<script src="data/zones.js?v=0.08.73">'],
 ["const PATCH_NOTES=[\n","const PATCH_NOTES=[\n  ['0.08.73','2026-12-30',['突破成功視窗：數字逐行跳動時，還沒輪到的那一行不再先顯示「舊 → 舊」，看起來像沒變','英文版：頂部「天道版本」、動作視窗按鈕與狀態鈕的說明補上英文；「開始／停止／出戰／撤退」的按鈕說明補上空格；底部行動列的名稱可換兩行，不再被截斷']],\n"],
]);
ed('i18n-en.js',[['"天道版本":"天道版本"','"天道版本":"Heaven\'s Version"']]);
ed('tests/enscreen.test.js',[
 ["const KEEP=/^(天道版本|語言 Language|","const KEEP=/^(語言 Language|"],
 ["(only the\n// language switch, 天道版本 and the Chinese patch notes stay on purpose)","(only the\n// language switch and the Chinese patch notes stay on purpose)"]]);
ed('tests/numbers.test.js',[
 ["assert(E.every(e=>e.li.c.has('cuw')),'倍率先藏著');Q.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());",
  "assert(E.every(e=>e.li.c.has('cuw')&&e.li.c.has('cuq')),'倍率與還沒輪到的新數字先藏著');Q.sort((a,b)=>a[0]-b[0]);\n Q.filter(q=>q[0]<450+700).forEach(q=>q[1]());assert(!E[0].li.c.has('cuq')&&E[1].li.c.has('cuq'),'第二行輪到前仍藏著');Q.filter(q=>q[0]>=450+700).forEach(q=>q[1]());"],
 ["assert(E.every(e=>!e.li.c.has('cuw')&&e.li.c.has('shk')),'定住');","assert(E.every(e=>!e.li.c.has('cuw')&&!e.li.c.has('cuq')&&e.li.c.has('shk')),'定住');"],
 ["&&h.includes('data-cu=')&&/×\\d/.test(h),'dialog '+h);","&&h.includes('data-cu=')&&/×\\d/.test(h)&&/aria-label=\"靈氣上限 [\\d,.萬億兆]+ → [\\d,.萬億兆]+\"/.test(h),'dialog '+h);"]]);
console.log('patched');
```
