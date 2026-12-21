// 0.06.53 上方五顆按鈕：新功能紅點和數字標記同一個角（右上角外側），紅點外圍一圈底色
const fs=require('fs'),path=require('path'),assert=require('assert');
const css=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<style>')[1].split('</style>')[0];
const rule=sel=>{const m=new RegExp('(?:^|[}\\s])'+sel.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\{([^}]*)\\}').exec(css);assert(m,sel+' rule');return m[1];};
const em=rule('.qb em'),dot=rule('.qb .ndot'),px=(r,k)=>{const m=new RegExp('(?:^|;)'+k+':(-?[0-9.]+)(px)?').exec(r);return m?+m[1]:NaN;};
assert(px(dot,'top')<0&&px(em,'top')<0,'both sit above the button edge');
assert(Math.abs(px(dot,'right')-px(em,'right'))<=2,'same right corner as the number badge');
assert(/box-shadow:0 0 0 2px var\(--surface\)/.test(dot),'ring in the panel colour');
assert(/background:var\(--warn\)/.test(dot),'colour unchanged');
console.log('dotcorner ok');
