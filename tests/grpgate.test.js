// sub-tabs whose output needs 歷練／煉體 stay hidden until that system opens
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),H=()=>document.getElementById('panel').innerHTML,tabs=()=>[...H().matchAll(/data-a="sub" data-sk="\w+" data-g="([^"]+)"/g)].map(m=>m[1]).join(',');
S.ul.gather=1;S.ul.craft=1;
go({tab:'gather'});assert.equal(tabs(),'靈草,礦材','gather early');
go({tab:'craft'});assert.equal(tabs(),'丹藥,法寶,靈物','craft early');
go({a:'goTab',v:'craft',sk:'craft',g:'烹飪'});assert.match(H(),/data-g="丹藥" aria-pressed="true"/,'hidden sub falls back');
S.ul.combat=1;go({tab:'craft'});assert.equal(tabs(),'丹藥,武器,法寶,陣圖,烹飪,靈物','craft after 歷練');
go({tab:'gather'});assert.equal(tabs(),'靈草,礦材,釣魚','gather after 歷練');
S.ul.vit=1;go({tab:'gather'});assert.equal(tabs(),'靈草,礦材,養殖,釣魚','gather after 煉體');
console.log('grpgate ok');
