// 0.05.47 重新開始：有神通必選繼承或遺忘；未到煉虛期（0.06.43 前是大乘期）只帶走前世的
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={},store={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},value:'',querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}});const P=()=>document.getElementById('panel').innerHTML;
const setup=(realm)=>{const S=d.S;S.realm=realm;S.layer=10;S.so=['tl','lz','wq'];go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});};
setup(8);assert(P().includes('data-v="keep"')&&P().includes('data-v="drop"'),'two choices at 渡劫');
document.getElementById('rstCode').value='2887';go({a:'reset',v:'drop'});go({a:'rbGo'});assert.deepStrictEqual(d.S.so,[],'drop clears');
setup(8);document.getElementById('rstCode').value='2887';go({a:'reset',v:'keep'});go({a:'rbGo'});assert.deepStrictEqual(d.S.so,['tl','lz','wq'],'keep carries');
// below 煉虛: 繼承 keeps only what came from past lives
setup(3);d.S.so0=['tl'];go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});assert(P().includes('data-v="keep"')&&P().includes('data-v="drop"'),'choice also below 煉虛');
document.getElementById('rstCode').value='2887';go({a:'reset',v:'keep'});go({a:'rbGo'});assert.deepStrictEqual(d.S.so,['tl','lz','wq'],'asks first (0.06.12)');go({a:'rstKeepOk'});go({a:'rbGo'});assert.deepStrictEqual(d.S.so,['tl'],'only past-life arts kept');assert.deepStrictEqual(d.S.so0,['tl'],'so0 set');
d.S.so=[];go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});assert(!P().includes('data-v="keep"'),'no 神通: single reset button');
console.log('ok rbchoice');
