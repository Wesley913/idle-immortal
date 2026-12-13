// 天劫時動作框變暗：有天劫的突破，上方動作框（#photo）加上 tbdim，關掉結果視窗才拿掉；沒有天劫的突破不變暗
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
const cls=()=>{const c=new Set();return {toggle:(k,on)=>on?c.add(k):c.delete(k),add:k=>c.add(k),remove:k=>c.delete(k),contains:k=>c.has(k)};};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},classList:cls(),querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f},querySelectorAll:()=>[]};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),R=Math.random,dim=()=>els.photo.classList.contains('tbdim');
const ready=r=>{S.realm=r;S.layer=10;S.qi=1e12;S.xp.meditate=1e9;S.xp.vit=1e9;S.bp=false;S.hp=d.maxHp();};
// 築基 → 金丹：有天劫，演出與結果視窗期間都暗著（測試環境直接跳到結果）
ready(1);Math.random=()=>0;d.mats();d.breakthrough();Math.random=R;d.showBreak();
assert(els.modal.innerHTML.includes('tbcv')&&dim(),'dim during 天劫');
go({a:'closeModal'});assert(!dim(),'lit again after closing');
// 天劫未過也一樣暗，關掉才亮
ready(2);S.xp.vit=0;S.hp=5;Math.random=()=>0;d.mats();d.breakthrough();Math.random=R;d.showBreak();
assert(els.modal.innerHTML.includes('天劫未過')&&dim(),'dim on failed 天劫');go({a:'closeModal'});assert(!dim());
// 煉氣 → 築基：沒有天劫，不變暗
ready(0);Math.random=()=>0;d.mats();d.breakthrough();Math.random=R;d.showBreak();assert(!els.modal.innerHTML.includes('tbcv')&&!dim(),'no dim without 天劫');
go({a:'closeModal'});
// 樣式：暗幕蓋在動作框上、不擋點擊；灰階與減少動態不做淡入
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
assert(html.includes('<div class="photo" id="photo">')&&/\.photo\.tbdim::after\{opacity:\.62\}/.test(html)&&html.includes('pointer-events:none}')&&html.includes('html[data-theme=gray] .photo::after{transition:none}'),'css');
console.log('tribdim ok');
