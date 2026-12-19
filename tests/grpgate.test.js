// systems whose output needs 歷練／煉體 stay locked until that system opens
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),H=()=>document.getElementById('panel').innerHTML,L=()=>document.getElementById('mnL').innerHTML,open=t=>{go({tab:'set'});clk({target:{closest:()=>({dataset:{tab:t},classList:{contains:()=>true}})}});return [...L().matchAll(/<summary[^>]*><svg.*?<\/svg><span>([^<]+)/g)].map(m=>m[1]).join(',');};
S.ul.gather=1;S.ul.craft=1;
assert.equal(open('gather'),'靈草,礦材','gather early');assert(L().includes('養殖：需要')||L().includes('釣魚：需要'));
assert.equal(open('craft'),'丹藥,法寶,靈物','craft early');
go({a:'goTab',v:'craft',sk:'craft',g:'烹飪'});assert.match(H(),/data-a="mnT" data-g="丹藥"/,'hidden sub falls back');
S.ul.combat=1;assert.equal(open('craft'),'丹藥,武器,法寶,烹飪,靈物','craft after 歷練');
assert.equal(open('gather'),'靈草,礦材,釣魚','gather after 歷練');
S.ul.vit=1;assert.equal(open('gather'),'靈草,礦材,養殖,釣魚','gather after 煉體');
console.log('grpgate ok');
