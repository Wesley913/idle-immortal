// 日誌時間：每則記下時間，前面顯示時辰標籤；跟上一則同時辰就淡一點；舊存檔沒時間的不顯示
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:false})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:()=>({width:0,height:0,style:{},getContext:ctx}),getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={L,renderLog,logTime,shichen,'));
const d=window.__dbg,S=d.S;
const at=(hr,mi)=>new Date(2026,11,15,hr,mi||0).getTime();
let now=at(7,58);Date.now=()=>now;
S.log.length=0;d.L('第一則');assert.strictEqual(S.log[0].t,now,'entry keeps its time');
now=at(8,10);d.L('第二則');now=at(9,5);d.L('第三則','good');
d.renderLog();const html=els.log.innerHTML,li=html.split('<li').slice(1);
assert.strictEqual(li.length,3);
assert(/<span class="lt">巳時<\/span>第三則/.test(li[0]),li[0]);
assert(/<span class="lt">辰時<\/span>第二則/.test(li[1]),li[1]);
assert(/<span class="lt same">辰時<\/span>第一則/.test(li[2]),'same hour as the entry above is dimmed: '+li[2]);
// 舊存檔沒有時間
S.log.push({m:'舊的',c:''});d.renderLog();assert(/<li class=""><span class="mk n"[^>]*>›<\/span>舊的<\/li>/.test(els.log.innerHTML),'old entries show no time tag');
console.log('log time ok');
