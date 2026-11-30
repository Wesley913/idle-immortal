const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
const store={wendao_dongfu_v1:JSON.stringify({xp:{meditate:0},realm:1,t:Date.now()})};// old save: 築基, no layer
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=()=>d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
assert(S().layer===1&&els.top.innerHTML.includes('築基期 一層'),'old save layer 1');
// layer costs over 9 layers sum to ~BCOST
S().realm=0;S().layer=1;let spent=0;for(let i=0;i<9;i++){S().qi=1e9;const b=S().qi;d.layerUp();spent+=b-S().qi;}
assert(S().layer===10&&Math.abs(spent-5000)<=5,'sum '+spent);d.layerUp();assert(S().layer===10,'capped at 10');
// not enough qi
S().layer=3;S().qi=0;d.layerUp();assert(S().layer===3);
// breakthrough gating: needs layer 10 and meditate lv
S().layer=9;S().qi=1e9;d.breakthrough();assert(S().realm===0,'need layer 10');
S().layer=10;S().xp.meditate=0;d.breakthrough();assert(S().realm===0,'need meditate lv');
// success (roll 0) and failure (roll .99)
const R=Math.random;S().xp.meditate=1e6;S().qi=1500;Math.random=()=>0;d.breakthrough();
assert(S().realm===1&&S().layer===1&&S().qi===0,'success');
S().layer=10;S().qi=1e9;const q0=S().qi;Math.random=()=>0.99;S().xp.meditate=0;
// meditate lv25 exact req -> 60%
for(let x=0;d.lv('meditate')<30;x+=100)S().xp.meditate=x;
S().xp.vit=1e9;S().hp=d.maxHp();const hpBefore=d.maxHp();d.breakthrough();Math.random=R;
assert(S().realm===1&&S().layer===10&&S().qi===q0-12000&&S().hp<=Math.floor(hpBefore*0.3)+1,'fail');
assert(S().log[0].m.includes('突破失敗'));
// chance formula and cap
S().xp.meditate=0;for(let x=0;d.lv('meditate')<50;x+=100)S().xp.meditate=x;go({tab:'meditate'});assert(els.panel.innerHTML.includes('成功率 70%'),'70%');
S().xp.meditate=1e7;go({tab:'meditate'});assert(els.panel.innerHTML.includes('成功率 90%'),'cap');
// layer bonus applies (+2% hp per layer)
S().realm=0;S().layer=1;const h1=d.maxHp();S().layer=6;assert(d.maxHp()===Math.floor(h1/1*1.1)||d.maxHp()>h1,'hp up');
// 化神 can layer, peak at 10
S().realm=8;S().layer=9;S().qi=1e9;d.layerUp();assert(S().layer===10);go({tab:'meditate'});assert(els.panel.innerHTML.includes('渡劫圓滿'));
// UI layer card and click
S().realm=0;S().layer=2;S().qi=1e9;go({tab:'meditate'});assert(els.panel.innerHTML.includes('修煉：煉氣期 二層 → 三層'));go({a:'layer'});assert(S().layer===3);
console.log('realm ok');
// one-click cultivation: spends qi on as many layers as affordable, one log line
S().realm=0;S().layer=1;S().qi=200;d.layerMax();assert(S().layer>1&&S().layer<10,'partial '+S().layer);assert(S().log[0].m.startsWith('一口氣修煉'));
S().layer=1;S().qi=1e9;d.layerMax();assert(S().layer===10,'full');const q=S().qi;d.layerMax();assert(S().qi===q,'no-op at 10');
go({tab:'meditate'});S().layer=3;S().qi=1e9;go({tab:'meditate'});assert(els.panel.innerHTML.includes('一鍵修煉'));go({a:'layerMax'});assert(S().layer===10);
console.log('layerMax ok');
// 0.01.32: nine 修行 steps, one per realm, unlocked at each realm's starting level
{const a=d.SK.meditate.acts;assert(a.length===9&&a.map(x=>x.lv).join()==='1,15,30,45,60,72,82,90,95'&&a[8].n==='融合規則','nine steps');}
console.log('steps ok');
