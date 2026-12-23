const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
// new game: the start is recorded; a breakthrough records the new realm
assert(S.ms&&S.ms[0]>0,'start recorded');S.ms[0]-=3*86400e3+2*3600e3;
S.realm=0;S.layer=10;S.qi=1e12;S.xp.meditate=1e9;S.hp=d.maxHp();{const R=Math.random;Math.random=()=>0;d.mats();d.breakthrough();Math.random=R;}
assert(S.realm===1&&S.ms[1]>0,'築基 recorded');
go({tab:'set'});const h=els.panel.innerHTML;assert(h.includes('里程碑')&&h.includes('踏入築基期')&&h.includes('修仙 3 天 2 小時')&&h.includes('2 / 10'),'card');
// the last layer (渡劫期 十層) is recorded too, and only that one
S.realm=8;S.layer=8;S.qi=1e15;go({a:'layer'});assert(S.layer===9&&S.ms.top==null,'九層 not yet');
S.qi=1e15;go({a:'layer'});assert(S.layer===10&&S.ms.top>0,'圓滿 recorded');
go({tab:'set'});assert(els.panel.innerHTML.includes('渡劫圓滿'),'圓滿 shown');
{const m=d.normalize({realm:8,layer:10,xp:{},ms:{0:5,8:9}}).ms;assert(m.top===0&&m[8]===9,'already at the top');}
assert(d.normalize({realm:8,layer:10,xp:{},ms:{0:5,top:7}}).ms.top===7,'kept on reload');
// old save without 里程碑: realms reached so far show 早於紀錄, later ones are recorded
const o=d.normalize({realm:2,xp:{}});assert(o.ms[0]===0&&o.ms[2]===0&&o.ms[3]==null,'old save');
d.S=o;go({tab:'set'});assert(els.panel.innerHTML.includes('早於紀錄'),'old shown');
// the settings page says 天道版本
assert(els.panel.innerHTML.includes('天道版本'),'label');
console.log('milestone ok');
