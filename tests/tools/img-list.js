// 重寫 img/list.json（主畫面版要在背景下載的圖）。img/ 有增減時跑一次：node tests/tools/img-list.js
const fs=require('fs'),dir=require('path').join(__dirname,'..','..','img');
const list=fs.readdirSync(dir).filter(f=>/\.(webp|png)$/.test(f)&&!f.startsWith('icon-')).sort();
if(require.main===module)fs.writeFileSync(dir+'/list.json',JSON.stringify(list)+'\n');
module.exports=list;
