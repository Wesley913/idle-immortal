const fs=require('fs'),path=require('path'),assert=require('assert');
global.Image=function(){this.naturalWidth=0;};require('./load');
const d=window.__dbg;
// 晚上七點到早上五點才換夜景；賽博、灰階不換
assert.deepStrictEqual([0,4,5,12,18,19,23].map(h=>d.isNight(h)),[true,true,false,false,false,true,true]);
for(const t of ['cyber','gray']){d.setTheme(t);assert.strictEqual(d.isNight(23),false,t);}
// 每張夜景都有對應的白天圖，沒漏檔
// 歷練：露天的七區遠景、近景都有夜景；地底的赤炎洞、九幽冥河沒有。底圖要先除掉整層夜色，所以兩者必須同時換
for(let z=0;z<9;z++)for(const s of ['','-near'])assert.strictEqual(d.NIGHT_BG.includes('zone'+z+s),![3,6].includes(z),'zone'+z+s);assert(d.NIGHT_BG.includes('mine-cave'));
for(const n of d.NIGHT_BG)for(const s of ['','-n'])assert(fs.existsSync(path.join(__dirname,'..','img',n+s+'.webp')),n+s);
// 0.08.45 夜裡只載夜景；等太久才載白天圖頂替；白天圖已經有了就先用
d.setTheme('shan');let now=Date.now()+1e6,hr=22;Date.now=()=>now;Date.prototype.getHours=()=>hr;const load=i=>{i.naturalWidth=9;i.onload();};
const a=d.bgIm('zone0');assert(/zone0-n\.webp/.test(a.src)&&!d.rmIm.zone0,'只載夜景');load(a);assert.strictEqual(d.bgIm('zone0'),a);
d.bgIm('zone1');now+=3000;assert(/zone1\.webp/.test(d.bgIm('zone1').src),'等太久改載白天圖');load(d.rmIm['zone1-n']);assert(/zone1-n/.test(d.bgIm('zone1').src));
hr=12;const c=d.bgIm('zone2');load(c);hr=19;assert.strictEqual(d.bgIm('zone2'),c,'入夜時先用著白天圖');load(d.rmIm['zone2-n']);assert(/zone2-n/.test(d.bgIm('zone2').src));
console.log('night ok');
