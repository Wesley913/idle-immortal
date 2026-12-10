const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
// 動態立繪: without WebGL (as here) the page still shows the still picture, and both textures ship with the game
const go=x=>clk({target:{closest:()=>({dataset:x})}});
go({tab:'char'});assert(/<div id="tz" class="portrait"><img src="img\/portrait\.webp"/.test(els.panel.innerHTML),'fallback picture');
for(const f of ['tz','tz-eyes','portrait'])assert(fs.existsSync(require('path').join(__dirname,'..','img',f+'.webp')),f);
console.log('portrait ok');
