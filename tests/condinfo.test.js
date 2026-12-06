// 狀態 tags are buttons; tapping one opens its cause, effect and cure
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.en.q=0;S.hp=1;d.advance(100);go({tab:'char'});
const h=els.active.innerHTML;assert(h.includes('data-a="cond" data-i="q"')&&h.includes('data-i="h"'),'tags are buttons');
for(const k of ['q','j','s','d','h']){document.getElementById('modal').innerHTML='';go({a:'cond',i:k});const m=els.modal.innerHTML;
  assert(m.includes('成因')&&m.includes('效果')&&m.includes('解除')&&m.includes('closeModal'),'modal '+k);}
console.log('cond info ok');
