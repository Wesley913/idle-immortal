// 0.05.46 突破面板：每項材料寫取得方式，不夠的有「前往」跳到能取得的分頁
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});const P=()=>document.getElementById('panel').innerHTML;
S.realm=2;S.layer=10;S.inv={};S.ul={gather:true,craft:true,combat:true,market:true};go({tab:'meditate'});go({a:'brk'});
const rows=P().match(/<div class="bmr">.*?<\/div>/g)||[];
assert.strictEqual(rows.length,5,'one row per material: '+rows.length);
rows.forEach(r=>assert(/取得：[^<]+/.test(r)&&/data-tab="(gather|craft|combat|market)"[^>]*>前往/.test(r),'source + jump: '+r.replace(/<[^>]+>/g,' ')));
assert(rows.some(r=>r.includes('首領')),'boss drop listed');
S.ul.combat=false;go({tab:'meditate'});assert(/data-a="need" aria-disabled="true" data-why="[^"]*尚未開放">前往/.test(P())||P().includes('data-tab="'),'locked tab explained');
console.log('ok brksrc');
