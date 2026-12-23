// 0.06.18 終端元素清單：數字等寬、地點與狀態用 > 提示符、狀態標籤加方括號、浮字逐格跳；三個主題共用（規則不掛在主題底下）
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),css=h.split('<style>')[1].split('</style>')[0];
const js=h.split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
// ① 數字等寬，中文退回內文字型
assert(/\n\.num,\.stats b[^{]*\{font-family:var\(--mono\),var\(--font-b\)/.test(css),'numbers use the mono stack, Chinese falls back to the body font');
assert(!h.includes('class="num" style="font-family:var(--font-b)'),'no number span forced back to the proportional font');
// ② 地點標籤、狀態列標題以 > 開頭
assert(/\.photo \.loc::before\{content:'> '/.test(css),'location tag');assert(/\.stl small::before\{content:'> '/.test(css),'status row title');
// ③ 狀態標籤加方括號：可點的狀態都包在 .bk 裡
assert(/\.stl \.bk::before\{content:'\['\}\.stl \.bk::after\{content:'\]'\}/.test(css),'brackets');
S.en.q=0;S.en.s=0;S.cond.q=1;S.cond.s=1;go({tab:'char'});
const html=Object.values(els).map(e=>e.innerHTML).join('');const tags=html.match(/data-a="cond"[^>]*>[^<]*(<span class="bk">)?/g)||[];
assert(tags.length>=2&&tags.every(t=>t.endsWith('<span class="bk">')),'every status tag is bracketed: '+tags.length);
// ④ 一般傷害浮字逐格；主題區塊外，三個主題都吃得到
assert(/\.dfx:not\(\.crit\)\{animation-timing-function:steps\(9,end\)\}/.test(css),'damage float steps');
assert(!/html\[data-theme=[a-z]+\] \.num\{font-family/.test(css),'not tied to one theme');
{const st=h=>h.indexOf('id="top"')<h.indexOf('id="st"')&&h.indexOf('id="st"')<h.indexOf('id="active"');const src=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');assert(st(src)&&src.includes("setH($('st'),stLine())"),'狀態標籤在動作視窗的突破印章底下');}
console.log('terminal ok');
