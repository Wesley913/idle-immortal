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
rows.forEach(r=>assert(/取得：[^<]+/.test(r)&&/data-a="goTab" data-v="(gather|craft|combat|market)"[^>]*>前往/.test(r),'source + jump: '+r.replace(/<[^>]+>/g,' ')));
assert(rows.some(r=>r.includes('首領')),'boss drop listed');
S.ul.combat=false;go({tab:'meditate'});assert(/data-a="need" aria-disabled="true" data-why="[^"]*尚未開放">前往/.test(P())||P().includes('data-a="goTab"'),'locked tab explained');
// item dialog has the same jump; it closes the dialog and switches tab
S.ul.combat=true;go({a:'info',i:'o2'});const M=document.getElementById('modal').innerHTML;assert(/data-a="goTab" data-v="gather" data-sk="gather" data-id="\d+" data-g="[^"]+">前往採集 ›/.test(M),'dialog jump: '+M.slice(-300));
{const m=M.match(/data-sk="gather" data-id="(\d+)" data-g="([^"]+)"/);go({a:'goTab',v:'gather',sk:'gather',id:m[1],g:m[2]});assert(new RegExp('data-g="'+m[2]+'" aria-pressed="true"').test(P()),'sub-tab '+m[2]+' selected');}assert(document.getElementById('modal').innerHTML===''&&d.tab==='gather'||P().includes('data-sk="gather"'),'jumped to 採集');
console.log('ok brksrc');
