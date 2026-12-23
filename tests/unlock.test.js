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
// 練氣三層 → 採集 with popup (修行 Lv alone does not open it)
for(let x=0;d.lv('meditate')<12;x+=10)S.xp.meditate=x;S.layer=2;d.advance(500);assert(!S.ul.gather,'not by Lv');
S.layer=3;d.advance(500);
assert(S.ul.gather&&!S.ul.craft&&els.modal.innerHTML.includes('新功能開放')&&els.modal.innerHTML.includes('採集'),'gather open');
go({a:'closeModal'});go({tab:'meditate'});assert(tabs().includes('data-tab="gather"'));
// 練氣 六層 煉製, 九層 坊市
S.layer=6;d.advance(500);assert(S.ul.craft&&!S.ul.market,'craft at 6');go({a:'closeModal'});
S.layer=9;d.advance(500);assert(S.ul.market&&!S.ul.codex&&!S.ul.combat,'market at 9');go({a:'closeModal'});
// 築基 → 圖鑑; 三層 歷練, 六層 煉體, 九層 洞府
S.realm=1;S.layer=1;d.advance(500);assert(S.ul.codex&&!S.ul.combat,'codex at 築基');go({a:'closeModal'});
S.layer=3;d.advance(500);assert(S.ul.combat&&!S.ul.vit,'combat at 築基三層');go({a:'closeModal'});
assert(S.nw.combat&&els.tabs.innerHTML.includes('aria-label="新功能"'),'new-feature dot');go({tab:'combat'});assert(!S.nw.combat&&!/data-tab="combat"[^]*?<\/button>/.exec(els.tabs.innerHTML)[0].includes('ndot'),'dot cleared on visit');
go({tab:'meditate'});assert(!els.panel.innerHTML.includes('>煉體<'),'no 煉體 tab yet');
S.layer=6;d.advance(500);assert(S.ul.vit&&!S.ul.home,'vit at 六層');go({a:'closeModal'});go({tab:'meditate'});
// 系統紅點：看過煉體才熄，採集的養殖也有自己的點
{const dot=t=>(els.tabs.innerHTML.split('data-tab="'+t+'"')[1]||'').split('</button>')[0].includes('ndot');assert(dot('meditate')&&dot('gather')&&dot('craft'),'dots wait for the system, not the tab');
 clk({target:{closest:()=>({dataset:{tab:'meditate'},classList:{contains:()=>true}})}});assert(els.mnL.innerHTML.includes('煉體</span><i class="ndot"')&&!els.mnL.innerHTML.includes('修煉</span><i class="ndot"'),'dot on 煉體 only');
 go({a:'sub',sk:'meditate',g:'煉體'});go({tab:'meditate'});assert(!dot('meditate')&&dot('gather')&&!S.ng['meditate.煉體'],'seen');go({a:'sub',sk:'meditate',g:'修煉'});}
S.layer=9;d.advance(500);assert(S.ul.home,'home at 九層');go({a:'closeModal'});
// 金丹三層 → 三魂輪轉、九層 → 靈田 (home shows farm only then)
go({tab:'home'});assert(!els.panel.innerHTML.includes('靈田'));
S.realm=2;S.layer=1;d.advance(500);assert(!S.ul.farm,'no farm at 金丹一層');S.layer=3;d.advance(500);assert(S.ul.hun&&!S.ul.farm,'hun, not farm, at 金丹三層');go({a:'closeModal'});S.layer=9;d.advance(500);assert(S.ul.farm,'farm at 金丹九層');go({a:'closeModal'});go({tab:'home'});assert(els.panel.innerHTML.includes('靈田'));
// old saves that had 歷練 keep 煉體
{const o=d.normalize({ul:{combat:true},realm:1,layer:1});assert(o.ul.vit===true,'migrate vit');}
// stays open even if the condition is lost
S.realm=0;S.layer=1;S.xp.meditate=0;d.advance(500);go({tab:'meditate'});assert(tabs().includes('data-tab="combat"')&&tabs().includes('data-tab="gather"'),'sticky');
// offline: unlocks listed in the return report, no popup
const t=d.newT();d.setT(t);S.ul={};S.xp.meditate=1e6;S.layer=3;d.advance(500);d.setT(null);assert(t.ul&&t.ul.includes('採集'),'offline list');
// lists show unlocked items + the next locked one only
S.xp={meditate:0,gather:0,craft:0,sword:0,vit:0};S.act=null;S.ul={gather:true,home:true,craft:true,combat:true,farm:true};
go({tab:'gather'});let h=els.panel.innerHTML;assert(h.includes('>靈草<')||h.includes('靈草</span>'),'herb');assert(h.includes('凝露草')&&!h.includes('赤陽花')&&!h.includes('混沌青蓮')&&h.includes('還有 7 個項目未解鎖'),'gather list');
go({tab:'craft'});h=els.panel.innerHTML;assert(h.includes('引氣丹')&&h.includes('築基丹')&&!h.includes('渡厄丹')&&!h.includes('還靈丹'),'craft list');
go({tab:'combat'});h=els.panel.innerHTML;assert(h.includes('後山野林')&&h.includes('幽暗山谷')&&!h.includes('天外戰場')&&!h.includes('天魔')&&h.includes('還有 7 個歷練區域未解鎖'),'zones');
console.log('unlock ok');
assert(els.tabs.innerHTML.includes('aria-current="page"'),'bottom bar marks current page');
// 大境界 breakthrough that opens a feature: the result dialog stays, the unlock waits until it is closed
{const s=d.S;s.ul={gather:true,craft:true,market:true};s.realm=0;s.layer=10;s.qi=1e9;s.xp.meditate=1e9;s.inv={h0:99,o0:99,c0:9};els.modal.innerHTML='';
 const R=Math.random;Math.random=()=>0;go({a:'break'});Math.random=R;assert(s.realm===1&&els.modal.innerHTML.includes('突破成功'),'result shown');
 d.advance(500);assert(s.ul.codex&&els.modal.innerHTML.includes('突破成功')&&!els.modal.innerHTML.includes('新功能開放'),'unlock waits');
 go({a:'closeModal'});assert(els.modal.innerHTML.includes('新功能開放')&&els.modal.innerHTML.includes('圖鑑'),'unlock after close');go({a:'closeModal'});}
