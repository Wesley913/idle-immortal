// 0.05.51 開場頁可選主題
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={},store={},root={dataset:{}};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:root,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},value:'',querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};global.setInterval=()=>{};eval(js);
const go=x=>clk({target:{closest:()=>({dataset:x})}});const G=()=>document.getElementById('gate').innerHTML;
assert(/data-a="gTheme" data-v="shan" aria-pressed="true"/.test(G())&&G().includes('data-v="cyber"')&&G().includes('data-v="gray"'),'three theme buttons on the opening page');
go({a:'gTheme',v:'cyber'});assert.strictEqual(root.dataset.theme,'cyber','applied');assert.strictEqual(store.ii_theme,'cyber','saved');
assert(/data-v="cyber" aria-pressed="true"/.test(G()),'pressed state follows');
go({a:'gTheme',v:'nope'});assert.strictEqual(root.dataset.theme,'cyber','unknown ignored');
console.log('ok gtheme');
