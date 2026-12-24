// 0.06.19 字級與圓角收斂：字級 6 級、圓角 4 級（只改數值不動排版）、拿掉沒載入的 Inter
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),css=h.split('<style>')[1].split('</style>')[0],rest=h.replace(css,'');
const FS=[11,12.5,14,17,22,32],RD=[0,2,8,12,999];
const sel=(t,i)=>{const o=t.lastIndexOf('{',i),c=Math.max(t.lastIndexOf('}',o-1),t.lastIndexOf('{',o-1));return t.slice(c+1,o).trim();};
// 英文版為了塞進固定大小的印章、地點標籤、日誌時間而縮小的字，是唯一例外
const EN_FIT=['html[lang=en] .photo .realm','html[lang=en] .photo .loc','html[lang=en] .tile .tn','html[lang=en] .log li .lt','html[lang=en] .gph .realm'];
const sizes=new Set();
for(const [t,isCss] of [[css,1],[rest,0]]){
  for(const m of t.matchAll(/font-size:([0-9.]+)px/g)){if(isCss&&EN_FIT.includes(sel(t,m.index)))continue;sizes.add(+m[1]);}
  for(const m of t.matchAll(/\bfont:[^;}{"']*?\b([0-9.]+)px/g))sizes.add(+m[1]);}
assert([...sizes].every(v=>FS.includes(v)),'font sizes: '+[...sizes].sort((a,b)=>a-b));
assert(sizes.size<=6&&sizes.has(14),'six levels, body 14');
assert(/html,body\{[^}]*font-size:14px/.test(css),'body text 14px');
assert(/textarea\{[^}]*font-size:17px/.test(css),'textarea stays at 16px or more so iPhone does not zoom');
const rd=new Set();for(const t of [css,rest])for(const m of t.matchAll(/border-radius:([^;}"']+)/g))for(const v of m[1].trim().split(/\s+/)){if(v.endsWith('%'))continue;rd.add(parseFloat(v));}
assert([...rd].every(v=>RD.includes(v)),'radii: '+[...rd].sort((a,b)=>a-b));
assert(!/\bInter\b/.test(css),'Inter (never loaded) is gone from the font stack');
// 0.07.51 外部字型不能擋住畫面：連不上 Google 時先用內建字型
for(const l of h.match(/<link[^>]*rel="stylesheet"[^>]*>/g)||[])assert(/media="print" onload=/.test(l),'web font must not block the first paint: '+l);
console.log('typescale ok');
