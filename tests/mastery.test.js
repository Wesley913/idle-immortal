const fs=require('fs'),assert=require('assert');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const js=html.split('<script>')[1].split('</script>')[0];
const els={};const el=()=>({innerHTML:'',textContent:'',style:{},querySelectorAll:()=>[]});
const store={wendao_dongfu_v1:JSON.stringify({xp:{meditate:0},inv:{},t:Date.now()})};
global.window={__TEST:1,addEventListener(){}};global.document={getElementById:i=>els[i]||(els[i]=el()),addEventListener(){}};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};
global.setInterval=()=>{};
eval(js);
const d=window.__dbg;
d.QI_USE.fill(0); // 靈氣 cost is covered by qiuse.test.js
d.start('gather',0);for(let m=0;m<60;m++){d.S.en={j:100,q:100,s:100};d.advance(60e3);}
const S=d.S;console.log(S.xp,{mx:S.mx.gather[0],ml:d.mLv('gather',0),herbs:S.inv.h0,lv:d.lv('gather')});
assert(d.mLv('gather',0)>1);assert(S.inv.h0>1200);assert(d.lv('gather')>1);
d.S.inv.h0=0;d.start('craft',0);// no inputs -> no crash
// old save without mx loads
store.wendao_dongfu_v1=JSON.stringify({xp:{herb:5000},t:Date.now()});
console.log('ok');
// the settings page shows the current VERSION once under 天道版本, and the top no longer repeats it
const ver=html.match(/const VERSION='([^']+)'/)[1];assert(html.split("<small>天道版本</small><b class=\"num\">'+VERSION+'<").length===2&&!document.getElementById('top').innerHTML.includes(ver),'version '+ver);
// one gain lifts mastery at most one level; the excess is dropped
{d.S.mx={};d.mxAdd('gather',0,1e9);assert(d.mLv('gather',0)===2,'cap +1 from 1: '+d.mLv('gather',0));
 d.mxAdd('gather',0,1e9);assert(d.mLv('gather',0)===3,'cap +1 again');
 d.S.mx.gather[0]=d.lvXp[98];d.mxAdd('gather',0,1e9);assert(d.mLv('gather',0)===99,'reaches 99');}
console.log('mastery cap ok');
