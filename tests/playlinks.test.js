// 0.05.35 設定頁「其他遊玩管道」：回報問題下方，GitHub 版與 itch.io 版各開新分頁，註明存檔各自獨立
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const go=x=>clk({target:{closest:()=>({dataset:x})}});
go({tab:'set'});const h=els.panel.innerHTML;
const at=h.indexOf('其他遊玩管道');
assert(at>h.indexOf('<span>回報問題</span>')&&at<h.indexOf('<span>更新紀錄</span>'),'card sits between 回報問題 and 更新紀錄');
const card=h.slice(at,h.indexOf('</div></div>',at));
assert(card.includes('href="https://wesley913.github.io/idle-immortal/" target="_blank" rel="noopener"'),'GitHub link, new tab');
assert(card.includes('href="https://agscorp.itch.io/idle-immortal" target="_blank" rel="noopener"'),'itch link, new tab');
assert(card.includes('存檔各自獨立'),'saves are separate note');
console.log('playlinks ok');
