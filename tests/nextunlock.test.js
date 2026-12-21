// 0.05.43 修行頁「下一解鎖」：開場文字寫煉氣三層開放採集；同境界寫還差多少靈氣，跨境界只寫要到哪
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
assert(js.includes('開始修行。煉氣三層開放採集')&&!js.includes('開始修行。修行 Lv 3'),'intro text');
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});const P=()=>document.getElementById('panel').innerHTML;
S.realm=0;S.layer=1;S.qi=0;S.ul={};go({tab:'meditate'});
const m=P().match(/下一解鎖：採集（煉氣期三層），還差 ([^ ]+) 靈氣/);assert(m,'gather line: '+(P().match(/下一解鎖[^<]*/)||[])[0]);
S.qi=1e9;go({tab:'meditate'});assert(P().includes('下一解鎖：採集（煉氣期三層），靈氣已夠'),'enough qi');
S.ul={gather:true,craft:true,market:true};S.layer=10;go({tab:'meditate'});assert(/下一解鎖：圖鑑（築基期一層）<\/p>/.test(P()),'next realm: '+(P().match(/下一解鎖[^<]*/)||[])[0]);
['gather','craft','market','codex','combat','vit','home','farm','pet','hun'].forEach(k=>S.ul[k]=true);go({tab:'meditate'});assert(!P().includes('下一解鎖'),'all open');
console.log('ok nextunlock');
