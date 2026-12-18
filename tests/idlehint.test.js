// 0.05.42 閒置提示：沒在做事時，清單裡現在能開始、等級最高的那一項開始鈕會呼吸發光；開始行動後就停
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});const P=()=>document.getElementById('panel').innerHTML;
const lit=()=>(P().match(/class="go breathe"[^>]*data-sk="(\w+)" data-id="(\d+)"/)||[]).slice(1).join(':');
S.xp.meditate=1e8;S.realm=3;S.qi=1e12;go({tab:'meditate'});
assert.strictEqual((P().match(/go breathe/g)||[]).length,1,'exactly one lit');
assert.strictEqual(lit(),'meditate:3','highest startable 修煉 lit, got '+lit());
d.start('meditate',3);go({tab:'meditate'});assert(!P().includes('go breathe'),'no hint while running');
d.stop();S.ul.gather=true;S.xp.gather=0;go({tab:'gather'});assert(lit().startsWith('gather:'),'gather list lit too: '+lit());
console.log('ok idlehint');
