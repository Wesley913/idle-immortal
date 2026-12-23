const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
// no 道號: plain title
go({tab:'set'});assert(els.panel.innerHTML.includes('<h1>數值修仙傳</h1>'),'plain');
// set a name (too long is cut to 8; HTML is escaped); first template picked by default
els.nick={value:'  <b>韓立</b>超級長的名字  '};go({a:'nick'});
assert(S.nick==='<b>韓立</b'&&S.ttl===1,'trim/cut '+S.nick);
assert(els.panel.innerHTML.includes('數值修仙傳之&#60;b&#62;韓立')&&!els.panel.innerHTML.includes('<b>韓立'),'escaped '+els.panel.innerHTML.slice(0,120));
// pick another style
els.nick={value:'韓立'};go({a:'nick'});go({a:'ttl',v:'3'});assert(els.panel.innerHTML.includes('>凡人韓立修仙傳</h1>')&&els.panel.innerHTML.includes('aria-pressed="true">凡人韓立修仙傳'),'style 3');
// clearing the name returns to the plain title
els.nick={value:' '};go({a:'nick'});assert(!S.nick&&S.ttl===0&&els.panel.innerHTML.includes('<h1>數值修仙傳</h1>'),'cleared');
console.log('nick ok');
