// 0.06.31 極品丹藥：金色雲霧換成靜態的水平光環（土星環），丹藥本色、外圈漸淡；上品照舊白雲；只有丹藥有
const fs=require('fs'),path=require('path'),assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),js=html.split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),P=()=>els.panel.innerHTML;
// 圖檔：4 色 × 2 排（一般／賽博），每格 96，WebP
const img=fs.readFileSync(path.join(__dirname,'..','img','pill-ring.webp'));
assert.strictEqual(img.slice(0,4).toString(),'RIFF','webp');assert.strictEqual(img.slice(8,12).toString(),'WEBP','webp');
// CSS：極品用光環、不晃；上品照舊白雲會晃
assert(/\.cx\.pq2::after\{inset:-16px;background:url\(img\/pill-ring\.webp(\?v=\d+)?\) 0 0\/384px 192px no-repeat;animation:none\}/.test(html),'ring css, still');
for(const [c,x] of [['b',96],['p',192],['r',288]])assert(html.includes('.cx.pq2.pr-'+c+'::after{background-position:-'+x+'px 0}'),c+' cell');
assert(html.includes('html[data-theme=cyber] .cx.pq2::after{background-position-y:-96px}'),'cyber row');
assert(/\.cx\.pq1::after,\.cx\.pq2::after\{[^}]*pill-cloud\.webp[^}]*animation:pqc/.test(html),'上品 cloud unchanged');
assert(!html.includes('.cx.pq2::after{background-position:-80px 0}'),'gold cloud gone');
assert(/html\[data-theme=gray\] \.cx\{filter:grayscale\(1\)\}/.test(html),'gray still turns it gray');
// 每顆丹藥的極品都拿到自己的顏色；上品、普通、兵器沒有光環
const want={p0:'g',p1:'b',p2:'b',p3:'p',p4:'g',p5:'p',p6:'g',p7:'r',p8:'r'};
for(const [id,c] of Object.entries(want)){go({a:'info',i:id+'q2'});assert(els.modal.innerHTML.includes('<i class="cx pq2 pr-'+c+'"'),id+'q2 ring '+c);
  go({a:'info',i:id+'q1'});assert(els.modal.innerHTML.includes('<i class="cx pq1"'),id+'q1 cloud');
  go({a:'info',i:id});assert(!/pq\d|pr-/.test(els.modal.innerHTML.match(/<i class="cx[^"]*"/)[0]),id+' plain');}
for(const i of ['w3q2','a5q2','t1q2']){go({a:'info',i});const m=els.modal.innerHTML.match(/<i class="cx[^"]*"/);assert(!m||!/pq|pr-/.test(m[0]),i+' no ring');}
// 乾坤袋格子也一樣
S.ul={gather:true,craft:true,combat:true,market:true,codex:true};S.inv={p6q2:1,p8q1:1,p2:1};go({tab:'bag'});const g=P();
assert(/data-i="p6q2"[^>]*>(?:(?!<\/div>).)*<i class="cx pq2 pr-g"/.test(g),'bag ring');
assert(/data-i="p8q1"[^>]*>(?:(?!<\/div>).)*<i class="cx pq1"/.test(g),'bag cloud');
console.log('pillring ok');
