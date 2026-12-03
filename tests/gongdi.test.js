const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
// each 修行 completion adds 1; 9 = one 周天
go({a:'start',sk:'meditate',id:'0'});d.advance(3000*9+100);assert(S.gd[0]===9,'count '+S.gd[0]);
go({tab:'meditate'});assert(!els.panel.innerHTML.includes('功底 1 / 81 周天')&&els.panel.innerHTML.includes('data-a="md"'),'folded');go({a:'md',i:'0'});assert(els.panel.innerHTML.includes('功底 1 / 81 周天'),'card');
// stages: 49 小成 40%, 72 大成 70%, 81 圓滿 100% (生命上限 step)
const hp0=d.maxHp();S.gd[1]=48*9;assert(d.maxHp()===hp0);S.gd[1]=49*9;const hp1=d.maxHp();assert(hp1===Math.floor(hp0/1*1.06)||Math.abs(hp1-hp0*1.06)<=1,'小成 +6% '+hp0+'→'+hp1);
S.gd[1]=72*9;assert(Math.abs(d.maxHp()-hp0*1.105)<=1,'大成');S.gd[1]=81*9;assert(Math.abs(d.maxHp()-hp0*1.15)<=1,'圓滿');
// milestone log when crossing 81 周天 on a real completion
S.gd[0]=81*9-1;S.en={j:100,q:100,s:100};d.advance(3100);assert(S.log.some(e=>e.m.includes('吐納引氣 功底圓滿')),'log');
// 修行 page: best first, only the next locked step, then a count line
S.realm=2;for(let x=0;d.lv('meditate')<30;x+=500)S.xp.meditate=x;go({tab:'meditate'});const h=els.panel.innerHTML;
const iNext=h.indexOf('凝練元神'),iBest=h.indexOf('固化靈力'),iLow=h.indexOf('吐納引氣');
assert(iNext>0&&iNext<iBest&&iBest<iLow&&!h.includes('感悟天地')&&h.includes('還有 5 個修行手段未解鎖'),'order');
// char page lists only the steps already reached
go({tab:'char'});{const c=els.panel.innerHTML;assert(c.includes('固化靈力')&&!c.includes('凝練元神')&&!c.includes('融合規則')&&c.includes('還有 6 個修行手段尚未領悟')&&c.includes('圓滿 2 / 3'),'char 功底 only known');}
console.log('功底 ok');
