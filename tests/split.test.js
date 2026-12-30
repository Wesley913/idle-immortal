// 0.08.67 拆檔：英文翻譯（與之後的資料表）放在獨立 .js，index.html 在主程式前用 <script src> 照固定順序載入
// 檢查：順序與檔名、每支都帶 ?v=目前版本（更新後不會新舊混用）、每支自己就能跑（不靠主程式）、名稱不重複也不和主程式撞名、
// 名稱全大寫（不和瀏覽器內建的 window 屬性撞）、測試讀到的（tests/src.js）就是這幾支、主畫面版離線也會存這幾支
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.join(__dirname,'..'),src=require('./src'),raw=src.raw;
const FILES=['i18n-en.js','data/stats.js','data/realms.js','data/items.js','data/zones.js'];
const V=raw.match(/const VERSION='([^']+)'/)[1];
// 順序固定，緊接在主程式 <script> 前面，中間沒有別的東西
const tags=[...raw.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]);
assert.deepStrictEqual(tags.map(t=>t.split('?')[0]),FILES,'載入順序：'+tags.join(' → '));
tags.forEach(t=>assert.strictEqual(t.split('?')[1],'v='+V,t+' 要帶 ?v='+V+'（改 VERSION 時一起改）'));
assert(raw.includes(tags.map(t=>'<script src="'+t+'"></script>').join('\n')+'\n<script>\n(function(){'),'外部檔一支一行、緊接在主程式前');
assert.deepStrictEqual(src.files,FILES,'tests/src.js 接的就是這幾支');
// 每支自己就能跑：只用 JS 內建（不碰 window、document，也不用主程式的函式），照順序在同一個環境執行不出錯
const ctx=vm.createContext({}),names={};
for(const f of FILES){const code=fs.readFileSync(path.join(root,f),'utf8');
  assert(!/^\s*(let|var|function)\s/m.test(code),f+'：資料檔只放 const');
  vm.runInContext(code,ctx,{filename:f});
  for(const m of code.matchAll(/^const ([A-Za-z_$][\w$]*)=|^const [^\n]*?, ?([A-Z_][A-Z0-9_]*)=/gm)){const n=m[1]||m[2];assert(!names[n],n+' 在 '+names[n]+' 和 '+f+' 都有');names[n]=f;}}
const all=Object.keys(names);assert(all.length>=4,'讀到的名稱：'+all.join(','));
for(const n of all){assert(/^[A-Z][A-Z0-9_]*$/.test(n),n+'：外部檔的名稱要全大寫');
  assert(vm.runInContext('typeof '+n,ctx)!=='undefined',n+' 沒有定義');}
// 主程式最外層沒有再宣告同名（不然外部檔改了沒有作用）：在主程式結尾問每個名稱拿到的是不是外部檔那一份（函式裡的區域變數不算）
const main=raw.split('<script>')[1].split('</script>')[0],END='\n})();\n';assert(main.endsWith(END));
const probe=src.code+'\nglobalThis.__DATA={'+all.join(',')+'};\n'+main.slice(0,-END.length)+'\nglobalThis.__SH=['+all.map(n=>JSON.stringify(n)).join(',')+'].filter(n=>eval(n)!==globalThis.__DATA[n]);'+END;
{const els={};global.window={__TEST:1,addEventListener(){}};global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener(){}};
  global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};(0,eval)(probe);}
assert.deepStrictEqual(globalThis.__SH,[],'主程式又宣告了 '+globalThis.__SH);
// 翻譯真的接上了：英文模式的字典裡有東西、聊聊整句也在
assert(Object.keys(vm.runInContext('EN_DICT',ctx)).length>2000&&Object.keys(vm.runInContext('TKE',ctx)).length>500);
// 主畫面版在背景存圖時，也存這幾支（sw.js 用不帶 ?v= 的網址當鑰匙）
assert(/const offJs=\(\)=>\[\.\.\.document\.querySelectorAll\('script\[src\]'\)\]/.test(main)&&main.includes("at('list.json'),...offJs()]"),'offWarm 存外部 .js');
console.log('split ok');
