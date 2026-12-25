const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={},root={dataset:{}};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:root,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
// a saved theme that no longer exists (地城) falls back to 山水
const store={ii_theme:'dnd'};global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=()=>d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
assert(root.dataset.theme==='shan'&&(go({tab:'set'}),els.panel.innerHTML.includes('<span class="tag">山水</span>')),'dnd falls back');
go({a:'theme'});assert(root.dataset.theme==='cyber'&&(go({tab:'set'}),els.panel.innerHTML.includes('<span class="tag">賽博</span>')),'->cyber');go({a:'theme'});assert(root.dataset.theme==='gray'&&store.ii_theme==='gray'&&(go({tab:'set'}),els.panel.innerHTML.includes('<span class="tag">灰階</span>')),'->gray');
go({a:'theme'});assert(root.dataset.theme==='shan'&&(go({tab:'set'}),els.panel.innerHTML.includes('<span class="tag">山水</span>')));go({a:'theme'});assert(root.dataset.theme==='cyber');
// reset keeps theme
els.rstCode={value:'2887'};go({a:'reset'});go({a:'rbGo'});assert(d.gate&&d.gate.k==='first','reset happened');assert(store.ii_theme==='cyber'&&root.dataset.theme==='cyber','reset keeps theme');
// css has blocks for every theme
const css=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');['cyber','gray'].forEach(t=>assert(css.includes('html[data-theme='+t+']')));assert(!css.includes('data-theme=fairy'),'童話 removed');
// a saved 童話 theme falls back to 山水 on load
{const st={ii_theme:'fairy'},r2={dataset:{}};const ls=global.localStorage,dd=global.document,w=global.window;
 global.localStorage={getItem:k=>st[k]||null,setItem:(k,v)=>st[k]=v};global.document={...dd,documentElement:r2,addEventListener(){}};global.window={__TEST:1,addEventListener(){}};
 eval(js);assert(r2.dataset.theme==='shan','fairy falls back');global.localStorage=ls;global.document=dd;global.window=w;}
// realms 化神 -> 煉虛 -> ... 渡劫
S().realm=4;S().layer=10;S().qi=1e12;S().xp.meditate=1e9;const R=Math.random;Math.random=()=>0;
for(let r=4;r<8;r++){S().layer=10;S().xp.vit=1e9;S().hp=d.maxHp();(d.mats(),d.breakthrough());assert(S().realm===r+1,'to '+(r+1));}
S().layer=10;S().hp=d.maxHp();(d.mats(),d.breakthrough());assert(S().realm===8,'no beyond 渡劫');Math.random=R;
go({tab:'char'});assert(els.seal.innerHTML.includes('渡劫期'));
console.log('theme/realm9 ok');
// English: longest term first, prefixes keep a space, punctuation converted
{const t=d.trEN;assert(t('大乘期 十三層')==='Mahayana L13'&&t('上品回春丹、凡鐵劍（持有 3）')==='Fine Rejuvenation Pill, Iron Sword (have 3)'&&t('山魈王心')==='King Heart','trEN '+t('上品回春丹、凡鐵劍（持有 3）'));
 go({tab:'set'});assert(els.panel.innerHTML.includes('data-a="lang"'),'language switch');}
go({a:'theme',v:'gray'});assert(root.dataset.theme==='gray'&&(go({tab:'set'}),/data-a="theme" data-v="gray" aria-pressed="true"/.test(els.panel.innerHTML)),'direct pick from settings');console.log('theme direct ok');
