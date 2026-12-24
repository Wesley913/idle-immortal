const fs=require('fs'),path=require('path'),assert=require('assert');
require('./load');
const d=window.__dbg;
// 晚上七點到早上五點才換夜景；賽博、灰階不換
assert.deepStrictEqual([0,4,5,12,18,19,23].map(h=>d.isNight(h)),[true,true,false,false,false,true,true]);
for(const t of ['cyber','gray']){d.setTheme(t);assert.strictEqual(d.isNight(23),false,t);}
// 每張夜景都有對應的白天圖，沒漏檔
// 歷練：露天的七區遠景、近景都有夜景；地底的赤炎洞、九幽冥河沒有。底圖要先除掉整層夜色，所以兩者必須同時換
for(let z=0;z<9;z++)for(const s of ['','-near'])assert.strictEqual(d.NIGHT_BG.includes('zone'+z+s),![3,6].includes(z),'zone'+z+s);assert(d.NIGHT_BG.includes('mine-cave'));
for(const n of d.NIGHT_BG)for(const s of ['','-n'])assert(fs.existsSync(path.join(__dirname,'..','img',n+s+'.webp')),n+s);
console.log('night ok');
