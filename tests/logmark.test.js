// 日誌記號：升層▲、解鎖★、壞事!、收穫✓、其他›，放在時辰前面
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:false})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:()=>({width:0,height:0,style:{},getContext:ctx}),getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={L,renderLog,logMark,'));
const d=window.__dbg,S=d.S;
const want={up:'▲',unlock:'★',unlk:'★',bad:'!',good:'✓','':'›'};
for(const [c,m] of Object.entries(want))assert(d.logMark(c).includes('>'+m+'</span>'),c+' → '+m);
assert(d.logMark('').includes('mk n'),'plain entries use the quiet mark');
// 每個用到的日誌種類都有記號
const js=h.split('<script>')[1].split('</script>')[0];
for(const [,c] of js.matchAll(/\bL\([^;]*?,'([a-z]+)'\)/g))assert(want[c],'mark for log kind '+c);
S.log.length=0;d.L('採集升到 Lv 23','up');d.renderLog();
assert(/<li class="up"><span class="mk"[^>]*>▲<\/span><span class="lt">/.test(els.log.innerHTML),'mark comes before the time tag: '+els.log.innerHTML);
console.log('log mark ok');
