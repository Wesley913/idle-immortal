const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
const tabs=()=>els.tabs.innerHTML;
// new game: only 修行 (plus 角色/儲物戒/設定)
go({tab:'meditate'});assert(tabs().includes('data-tab="meditate"')&&!tabs().includes('data-tab="gather"')&&!tabs().includes('data-tab="craft"')&&!tabs().includes('data-tab="combat"')&&!tabs().includes('data-tab="home"')&&tabs().includes('data-tab="char"'));
// a locked tab falls back to 修行
go({tab:'craft'});assert(tabs().includes('tab on" role="tab" data-tab="meditate"'),'fallback');
// 修行 Lv 3 → 採集 with popup
for(let x=0;d.lv('meditate')<3;x+=10)S.xp.meditate=x;d.advance(500);
assert(S.ul.gather&&!S.ul.craft&&els.modal.innerHTML.includes('新功能開放')&&els.modal.innerHTML.includes('採集'),'gather open');
go({a:'closeModal'});go({tab:'meditate'});assert(tabs().includes('data-tab="gather"'));
// Lv 8 → 洞府 + 煉製 together in one popup
for(let x=0;d.lv('meditate')<8;x+=10)S.xp.meditate=x;d.advance(500);
assert(S.ul.home&&S.ul.craft&&els.modal.innerHTML.includes('洞府')&&els.modal.innerHTML.includes('煉製'),'two at once');
// 築基 → 歷練, 金丹 → 靈田 (home shows farm only then)
go({tab:'home'});assert(!els.panel.innerHTML.includes('靈田'));
S.realm=1;d.advance(500);assert(S.ul.combat&&!S.ul.farm);S.realm=2;d.advance(500);assert(S.ul.farm);go({tab:'home'});assert(els.panel.innerHTML.includes('靈田'));
// stays open even if the condition is lost
S.realm=0;S.xp.meditate=0;d.advance(500);go({tab:'meditate'});assert(tabs().includes('data-tab="combat"'),'sticky');
// offline: unlocks listed in the return report, no popup
const t=d.newT();d.setT(t);S.ul={};S.xp.meditate=1e6;d.advance(500);d.setT(null);assert(t.ul&&t.ul.includes('採集'),'offline list');
console.log('unlock ok');
