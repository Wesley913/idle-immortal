const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
// 十格層數條: one cell per layer, filled up to the current one
S.layer=3;go({tab:'meditate'});{const m=els.panel.innerHTML.match(/<div class="lseg"[^>]*>(.*?)<\/div>/);assert(m&&m[1].split('<i').length-1===10&&m[1].split('class="on"').length-1===3&&m[1].split('class="cur"').length-1===1,'seg');}
// 名號: none yet → no card; boss first kill and 功底 show as badges
go({tab:'char'});assert(!els.panel.innerHTML.includes('名號'),'no badges yet');
S.ul.combat=true;S.realm=1;S.bs={0:{f:1}};S.gd={0:81*9};go({tab:'char'});
assert(els.panel.innerHTML.includes('狼王剋星')&&els.panel.innerHTML.includes('吐納引氣圓滿'),'badges');
// risk: a strong player finds zone 0 easy; a weak one finds it risky; 天劫 tag on the break card
S.xp.sword=1e9;S.xp.vit=1e9;S.realm=4;go({tab:'combat'});assert(/card rk0[^]*?輕鬆/.test(els.panel.innerHTML),'easy');
S.xp.sword=0;S.xp.vit=0;S.realm=1;S.layer=1;go({tab:'combat'});assert(els.panel.innerHTML.includes('危險')||els.panel.innerHTML.includes('適中'),'harder');
S.act=null;S.qi=0;go({tab:"combat"});assert(/data-a="fight" data-z="0" aria-disabled="true" data-why="靈氣不足/.test(els.panel.innerHTML),"no-qi hint");S.qi=1e9;go({tab:"combat"});assert(!els.panel.innerHTML.includes("data-why=\"靈氣不足"),"hint gone");
S.layer=10;S.hp=1;go({tab:'meditate'});assert(els.panel.innerHTML.includes('天劫・危險'),'trib risk');
console.log('badge ok');
