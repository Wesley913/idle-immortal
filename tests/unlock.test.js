const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
const tabs=()=>els.tabs.innerHTML+els.active.innerHTML;// char/codex/bag/home live under the sprite
// new game: only 修行 (plus 角色/儲物戒/設定)
go({tab:'meditate'});assert(tabs().includes('data-tab="meditate"')&&!tabs().includes('data-tab="gather"')&&!tabs().includes('data-tab="craft"')&&!tabs().includes('data-tab="combat"')&&!tabs().includes('data-tab="home"')&&tabs().includes('data-tab="char"'));
// a locked tab falls back to 修行
go({tab:'craft'});assert(tabs().includes('nb on" data-tab="meditate"'),'fallback');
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
// lists show unlocked items + the next locked one only
S.xp={meditate:0,gather:0,craft:0,sword:0,vit:0};S.act=null;S.ul={gather:true,home:true,craft:true,combat:true,farm:true};
go({tab:'gather'});let h=els.panel.innerHTML;assert(h.includes('>靈草<')||h.includes('靈草</span>'),'herb');assert(h.includes('凝露草')&&!h.includes('赤陽花')&&!h.includes('混沌青蓮')&&h.includes('還有 7 個項目未解鎖'),'gather list');
go({tab:'craft'});h=els.panel.innerHTML;assert(h.includes('回春丹')&&h.includes('凝露丹')&&!h.includes('渡厄丹')&&!h.includes('築基丹'),'craft list');
go({tab:'combat'});h=els.panel.innerHTML;assert(h.includes('後山野林')&&h.includes('幽暗山谷')&&!h.includes('天外戰場')&&!h.includes('天魔')&&h.includes('還有 7 個歷練區域未解鎖'),'zones');
console.log('unlock ok');
assert(els.tabs.innerHTML.includes('aria-current="page"'),'bottom bar marks current page');
// 大境界 breakthrough that opens a feature: the result dialog stays, the unlock waits until it is closed
{const s=d.S;s.ul={gather:true,home:true,craft:true,codex:true,market:true};s.realm=0;s.layer=10;s.qi=1e9;s.xp.meditate=1e9;s.inv={h0:99,o0:99,c0:9};els.modal.innerHTML='';
 const R=Math.random;Math.random=()=>0;go({a:'break'});Math.random=R;assert(s.realm===1&&els.modal.innerHTML.includes('突破成功'),'result shown');
 d.advance(500);assert(s.ul.combat&&els.modal.innerHTML.includes('突破成功')&&!els.modal.innerHTML.includes('新功能開放'),'unlock waits');
 go({a:'closeModal'});assert(els.modal.innerHTML.includes('新功能開放')&&els.modal.innerHTML.includes('歷練'),'unlock after close');go({a:'closeModal'});}
