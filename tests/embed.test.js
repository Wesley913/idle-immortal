// 0.05.36 內嵌捲動：在 iframe（itch.io）裡由 body 自己捲，GitHub 直接開不受影響
const fs=require('fs'),assert=require('assert');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const css=html.split('<style>')[1].split('</style>')[0],js=html.split('<script>')[1].split('</script>')[0];
assert(css.includes('html[data-embed]{height:100%;overflow:hidden}'),'embed: root viewport does not scroll');
assert(/html\[data-embed\] body\{height:100%;overflow-y:auto/.test(css),'embed: body is the scroll container');
assert(/@media\(max-height:600px\)\{html\[data-embed\] \.pin\{position:static\}\}/.test(css),'embed: short frame unpins the top');
assert(css.includes('html[data-embed] .active canvas{width:min(clamp(154px,58vw,270px),calc(100vw - 176px))}'),'embed: portrait gives way in a narrow frame');
assert(css.includes('html[data-embed] .id .grow{min-width:108px}')&&css.includes('html[data-embed] .vr{white-space:nowrap}'),'embed: right column keeps room, version stays on one line');
assert(/\.active canvas\{display:block;width:clamp\(154px,58vw,270px\)/.test(css),'plain page portrait size unchanged');
assert(css.includes('html[data-embed] .card.cc .ck .tw{display:none}')&&css.includes('html[data-embed] .card.cc .cn{min-width:2.2em}'),'embed: compact card tier shortens to T1, name keeps room');
assert(!/\.card\.cc \.ck \.tw\{display:none/.test(css.replace(/html\[data-embed\] \.card\.cc \.ck \.tw/g,'')),'plain page keeps full Tier label');
assert(!/^html,body\{[^}]*overflow/m.test(css),'plain page keeps normal document scroll');
function run(top){
  const els={};const self={};global.window={__TEST:1,addEventListener(){},self,top:top?{}:self};
  const de={dataset:{}};
  global.document={documentElement:de,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
  global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);return de.dataset.embed;
}
assert.strictEqual(run(true),'1','inside an iframe → data-embed');
assert.strictEqual(run(false),undefined,'top-level page → no data-embed');
console.log('embed ok');
