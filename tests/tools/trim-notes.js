// 遊戲裡只留最近 KEEP 版更新紀錄，更早的原封不動搬到 docs/changelog.html 最上面。
// usage: node tests/tools/trim-notes.js   （notes 測試超過上限時會提醒你跑）
const fs=require('fs'),path=require('path'),KEEP=30,HEAD='const PATCH_NOTES=[\n';
const root=path.join(__dirname,'..','..'),game=path.join(root,'index.html'),page=path.join(root,'docs','changelog.html');
function open(f){const s=fs.readFileSync(f,'utf8'),a=s.indexOf(HEAD)+HEAD.length,b=s.indexOf('];\nconst ',a);
  if(a<HEAD.length||b<0)throw Error('找不到 PATCH_NOTES：'+f);
  const list=s.slice(a,b).trim().split(/,\n/).filter(Boolean),n=eval('['+list.join(',')+']').length;
  if(n!==list.length)throw Error('每版要剛好一行：'+f);
  return {list,write:l=>fs.writeFileSync(f,s.slice(0,a)+l.join(',\n')+s.slice(b))};}
const g=open(game),p=open(page),old=g.list.slice(KEEP).map(x=>x.trim()).map(x=>'  '+x);
// 先寫新頁再刪遊戲裡的：中途失敗頂多重複，不會遺失
if(old.length){p.write(old.concat(p.list.map(x=>'  '+x.trim())));g.write(g.list.slice(0,KEEP).map(x=>'  '+x.trim()));}
console.log('搬走 '+old.length+' 版，遊戲留 '+Math.min(KEEP,g.list.length)+' 版');
