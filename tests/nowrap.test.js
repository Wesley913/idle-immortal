// 0.06.20 手機版面：數字和名稱、單位不拆行；儲物戒數量畫在圖示上面
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),css=h.split('<style>')[1].split('</style>')[0];
assert(/(^|\n)\.nw\{white-space:nowrap\}/.test(css),'.nw keeps a number with its label');
assert(h.includes("ci.push('<span class=\"nw\">伴生 '"),'gather card: 伴生 + chance stay together');
assert(h.includes("'<span class=\"nw'+(have(k)>=a.inp[k]?'':' short')+'\">'+ITEMS[k].n+' ×'"),'craft card: material name + count stay together, short still marks missing');
assert(h.includes("'<span class=\"nw\">擴充 +8 格　</span><span class=\"nw\">'+fmt(c)+' 靈石</span>'"),'ring expand: price and 靈石 stay together, EN key 擴充 +8 格　 still matches');
assert(/\.tile \.tc\{[^}]*z-index:1[^}]*text-shadow:[^}]*var\(--card\)/.test(css),'ring tile count sits above the item picture with a halo');
console.log('nowrap ok');
