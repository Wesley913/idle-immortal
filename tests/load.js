// 在 Node 裡開遊戲：假 DOM、沒有存檔。用法：const {js,els,clk}=require('./load'); 之後用 window.__dbg
// js＝遊戲程式碼、els＝以 id 取得的假元素、clk＝遊戲的點擊處理。要自己的存檔或畫布的測試各自寫載入段
const js=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};let clk;global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};(0,eval)(js);
module.exports={js,els,clk};
