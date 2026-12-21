// 0.05.45 鎖定項目寫出條件：修行手段全列＋需要；神通分頁標覺醒境界（0.06.43 起元嬰期）；奇功閒置 10 分鐘；儲物戒空時說明
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});const P=()=>document.getElementById('panel').innerHTML;
S.realm=0;S.layer=1;S.so=[];go({tab:'meditate'});
const n=(P().match(/class="card lock"/g)||[]).length,w=(P().match(/class="lkw">需要 /g)||[]).length;
assert(n===1&&w===1,'only the next locked 修行手段, with its need: '+n+'/'+w);assert(!P().includes('個修行手段未解鎖'),'no summary line');
assert(P().includes('data-a="mnT" data-g="修煉"')&&!P().includes('data-g="神通"'),'the page names its current system');
go({a:'sub',sk:'meditate',g:'奇功'});assert(P().includes('閒置累計 10 分鐘'),'奇功 text');
S.idle=0;d.advance(10*60e3+1000);assert((S.qg||{}).w,'learned after 10 min idle');
go({tab:'bag'});assert(P().includes('都收在這裡'),'empty ring hint');
console.log('ok lockinfo');
