const fs=require('fs'),path=require('path'),assert=require('assert');
const js=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg;
// 晚上七點到早上五點才換夜景；賽博、灰階不換
assert.deepStrictEqual([0,4,5,12,18,19,23].map(h=>d.isNight(h)),[true,true,false,false,false,true,true]);
for(const t of ['cyber','gray']){d.setTheme(t);assert.strictEqual(d.isNight(23),false,t);}
// 每張夜景都有對應的白天圖，沒漏檔
for(const n of d.NIGHT_BG)for(const s of ['','-n'])assert(fs.existsSync(path.join(__dirname,'..','img',n+s+'.webp')),n+s);
console.log('night ok');
