// 子分頁圖示：修行、採集、煉製、儲物戒的每個子分頁都有圖示，且圖示都畫在圖庫裡
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:false})};global.matchMedia=window.matchMedia;
global.Image=function(){};
global.document={documentElement:{dataset:{}},createElement:()=>({width:0,height:0,style:{},getContext:ctx}),getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={SK,SUB_IC,subIc,BAG_TABS,skillPanel,'));
const d=window.__dbg;
const syms=new Set([...h.matchAll(/<symbol id="([a-z0-9-]+)"/g)].map(m=>m[1]));
const need=['修煉','煉體','奇功','治療','神通','靈寵'];
for(const k in d.SK)for(const a of d.SK[k].acts)if(a.grp)need.push(a.grp);
for(const t of d.BAG_TABS)need.push(t[0]);
for(const x of new Set(need)){assert(d.SUB_IC[x],'icon for sub-tab '+x);assert(syms.has(d.SUB_IC[x]),'symbol drawn for '+x+' ('+d.SUB_IC[x]+')');}
assert(d.subIc('靈草').startsWith('<svg class="ic" aria-hidden="true">'),'decorative icon');
assert.strictEqual(d.subIc('不存在'),'','unknown tabs get no icon');
// 實際畫面：採集頁的子分頁按鈕裡有圖示
const html=d.skillPanel('gather');
assert(/data-g="靈草"[^>]*><svg class="ic"[^>]*><use href="#k-herb"\/><\/svg><b>靈草<\/b>/.test(html),'current system shows its icon');
console.log('sub icon ok');
