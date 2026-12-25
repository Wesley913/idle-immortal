// 0.06.19 字級收斂成 6 級、拿掉沒載入的 Inter；0.07.90 圓角一律 0 或 2px，只有進度條（.bar）與開關（.sw）例外
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),css=h.split('<style>')[1].split('</style>')[0],rest=h.replace(css,'');
const FS=[11,12.5,14,17,22,32];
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
const rd=[];for(const [t,isCss] of [[css,1],[rest,0]])for(const m of t.matchAll(/border-radius:([^;}"']+)/g)){const s=isCss?sel(t,m.index):'inline';if(/^\.(bar|sw)\b/.test(s)||/ndot|dflash/.test(s))continue;for(const v of m[1].trim().split(/\s+/))if(![0,2].includes(parseFloat(v))||v.endsWith('%'))rd.push(s+' '+v);}
assert(!rd.length,'radii: '+rd);
// 0.07.90 平貼：不用模糊投影（進度條與掃描線的發光、開關圓鈕、突破印章的發光動畫除外）；靈石條的顏色只取主題變數
const sh=[...css.matchAll(/box-shadow:([^;}]+)/g)].filter(m=>/(^|,)\s*0 -?\d+(px)? [1-9]\d*px /.test(m[1])&&!/^html\[data-theme=cyber\] \.bar|\.sw::after|^\.wscan|^\d+%/.test(sel(css,m.index))).map(m=>sel(css,m.index));
assert(!sh.length,'blurred shadows: '+sh);
assert(/\.wallet\{[^}]*background:var\(--card\);color:var\(--ink\)\}/.test(css),'wallet uses theme colors');
assert(!/\bInter\b/.test(css),'Inter (never loaded) is gone from the font stack');
// 0.07.93 朱砂規則（山水）：朱砂只給印章和突破牌，牌子亮著時印章退成墨色；警示是赭色，血條另用 --hp；紙紋只有山水
const root=css.match(/:root\{[\s\S]*?\n\}/)[0],hue=x=>{const [r,g,b]=[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));return 60*(g-b)/(r-Math.min(g,b));};
assert(hue(root.match(/--warn:(#\w{6})/)[1])>=18,'--warn is ochre, not red');
const seals=[...new Set([...css.matchAll(/var\(--seal-bg\)/g)].map(m=>sel(css,m.index)))].filter(x=>!/^(\.realm|\.wallet b \.u\.seal|\.mile|\.gseal|\d+%)$/.test(x));assert(!seals.length,'cinnabar is only for seals: '+seals);
assert(/html\[data-theme=shan\]:has\(#top \.sig\.bk\):has\(#gate:empty\)\{--seal-bg:var\(--ink\)\}/.test(css),'one cinnabar spot per screen');
assert(/\.bar\.hp>i\{[^}]*var\(--hp\)/.test(css)&&/--hp:#9f3923/.test(root),'HP bar keeps its red');
assert((css.match(/--paper:url/g)||[]).length===1&&/html\[data-theme=shan\]\{--paper:url/.test(css),'paper texture is shan only');
// 0.07.51 外部字型不能擋住畫面：連不上 Google 時先用內建字型
for(const l of h.match(/<link[^>]*rel="stylesheet"[^>]*>/g)||[])assert(/media="print" onload=/.test(l),'web font must not block the first paint: '+l);
console.log('typescale ok');
