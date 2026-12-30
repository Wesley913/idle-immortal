// 0.07.52 更新紀錄：遊戲只留最近幾十版，更早的在 docs/changelog.html；兩邊接起來一版不缺、不重複，設定頁有連結
const fs=require('fs'),path=require('path'),assert=require('assert');
const rd=f=>fs.readFileSync(path.join(__dirname,'..',...f),'utf8'),h=require('./src').html;
const notes=s=>{const a=s.indexOf('const PATCH_NOTES=[');return eval(s.slice(a+18,s.indexOf('];\nconst ',a)+1));};
const g=notes(h),old=notes(rd(['docs','changelog.html'])),all=g.concat(old);
assert(g.length<=60,'遊戲裡有 '+g.length+' 版，請跑 node tests/tools/trim-notes.js');
assert(all.every(n=>/^0\.\d\d\.\d\d$/.test(n[0])&&/^2\d{3}-\d\d-\d\d$/.test(n[1])&&n[2].length>0),'every entry has version, date, lines');
all.forEach((n,i)=>assert(!i||n[0]<all[i-1][0],'newest first, no repeats: '+n[0]));
assert.strictEqual(g[0][0],h.match(/const VERSION='([^']+)'/)[1],'latest note is this version');assert.strictEqual(all[all.length-1][0],'0.01.01','goes back to the first version');
const js=h.split('<script>')[1].split('</script>')[0],els={};let clk;global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const go=x=>clk({target:{closest:()=>({dataset:x})}}),L='href="https://wesley913.github.io/idle-immortal/docs/changelog.html" target="_blank" rel="noopener"';
go({tab:'set'});go({a:'sub',sk:'set',g:'關於'});assert(els.panel.innerHTML.includes(L),'link while folded');
go({a:'notes'});const p=els.panel.innerHTML;assert(p.includes('v'+g[g.length-1][0])&&p.indexOf(L)>p.lastIndexOf('v'+g[g.length-1][0]),'opened: link comes after the last note');
console.log('notes ok');
