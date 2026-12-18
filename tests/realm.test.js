const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
const store={wendao_dongfu_v1:JSON.stringify({xp:{meditate:0},realm:1,t:Date.now()})};// old save: 築基, no layer
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=()=>d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
assert(S().layer===1&&els.seal.innerHTML.includes('築基期 一層'),'old save layer 1');
// manual layers: qi alone never raises a layer; each 升層 is a press costing 90% of the base 靈氣上限 (no bonuses)
S().realm=0;S().layer=1;S().qi=0;d.advance(500);assert(S().layer===1,'no auto layer');
for(let i=0;i<9;i++){const l=S().layer;S().qi=d.layerCost();assert(S().qi===Math.round(5000*(0.1+0.03*l)*(l>=3?0.72:0.9)),'90% base (72% from 煉氣 l3) l'+l);go({a:'layer'});}
assert(S().layer===10&&S().qi===0,'pressed to 10, left '+S().qi);
{S().layer=3;const c=d.layerCost();S().dt=2;S().en.s=0;assert(d.layerCost()===c,'bonuses left out');S().en.s=100;
 S().layer=10;S().dt=0;const p=d.layerCost();assert(Math.abs(p/d.qiMax()-0.95)<0.01,'壓境 95%');S().dt=2;assert(Math.abs(d.layerCost()-p)<=1,'壓境 without 洞府');S().dt=0;}
assert(S().log[0].m.endsWith('根骨 +3、靈力 +4、身法 +2、神識 +1，生命、傷害、防禦 ×1.12')&&!S().log[0].m.includes('全屬性'),'milestone log '+S().log[0].m);
S().layer=3;S().qi=0;go({a:'layer'});assert(S().layer===3,'no qi no layer');
// breakthrough gating: needs layer 10 and meditate lv
S().layer=9;S().qi=1e9;(d.mats(),d.breakthrough());assert(S().realm===0,'need layer 10');
S().layer=10;S().xp.meditate=0;(d.mats(),d.breakthrough());assert(S().realm===0,'need meditate lv');
// success (roll 0) and failure (roll .99)
const R=Math.random;S().xp.meditate=1e6;S().qi=1500;Math.random=()=>0;(d.mats(),d.breakthrough());
assert(S().realm===1&&S().layer===1&&S().qi===0,'success');
S().layer=10;S().qi=1e9;const q0=S().qi;Math.random=()=>0.99;S().xp.meditate=0;
// meditate lv25 exact req -> 60%
for(let x=0;d.lv('meditate')<30;x+=100)S().xp.meditate=x;
S().xp.vit=1e9;S().hp=d.maxHp();const hpBefore=d.maxHp();(d.mats(),d.breakthrough());Math.random=R;
assert(S().realm===1&&S().layer===10&&S().qi<=q0-12000&&S().hp<=Math.floor(hpBefore*0.3)+1,'fail');
assert(S().log.slice(0,6).some(e=>e.m.includes('突破失敗')));
// chance formula and cap
S().xp.meditate=0;for(let x=0;d.lv('meditate')<50;x+=100)S().xp.meditate=x;go({tab:'meditate'});assert(els.panel.innerHTML.includes('成功率 70%'),'70%');
S().xp.meditate=1e7;go({tab:'meditate'});assert(els.panel.innerHTML.includes('成功率 90%'),'cap');
// layer bonus applies (+2% hp per layer)
S().realm=0;S().layer=1;const h1=d.maxHp();S().layer=6;assert(d.maxHp()===Math.floor(h1/1*1.1)||d.maxHp()>h1,'hp up');
// 渡劫 at 10: peak, no 壓境
S().realm=8;S().layer=10;S().qi=1e9;d.layerUp();assert(S().layer===10);go({tab:'meditate'});assert(els.panel.innerHTML.includes('渡劫圓滿'));
// layer card: no buttons, says it is automatic
S().realm=0;S().layer=2;S().qi=0;go({tab:'meditate'});let h=els.panel.innerHTML;assert(h.includes('修煉　二層 → 三層')&&!h.includes('data-a="layer"')&&!h.includes('一鍵修煉'),'layer card has no button: the sign does 升層');;
console.log('realm ok');
// 壓境: 10→11→12→13 manual, each 95% of the current 靈氣上限, +5% chance per layer, higher qi cap, no attributes
S().realm=2;S().layer=10;S().xp.meditate=0;for(let x=0;d.lv('meditate')<45;x+=100)S().xp.meditate=x;S().bp=false;
const ch10=d.breakChance(),cap10=d.qiMax(),hp10=d.maxHp(),cost=Math.round(cap10*0.95);
go({tab:'meditate'});h=els.panel.innerHTML;assert(h.includes('壓境 10 / 13')&&h.includes('data-a="layer"')&&!h.includes('data-a="break"')&&h.includes('data-a="brk"'),'folded');go({a:'brk'});assert(els.panel.innerHTML.includes('data-a="break"')&&els.panel.innerHTML.includes('突破資源'),'expanded');
{const q=d.S.qi;d.S.qi=0;go({tab:'meditate'});assert(els.panel.innerHTML.includes('靈氣不足（差'),'reason shown');d.S.qi=q;}
{const q=d.S.qi;d.S.qi=0;go({a:'break'});assert(els.toasts.innerHTML.includes('無法突破：靈氣差'),'miss toast');d.S.qi=q;}
S().qi=cost-1;go({a:'layer'});assert(S().layer===10,'not enough');
S().qi=cost;go({a:'layer'});assert(S().layer===11&&S().qi===0&&d.breakChance()===ch10+5&&d.qiMax()>cap10&&d.maxHp()===hp10,'11');
S().qi=1e9;go({a:'layer'});assert(S().layer===12&&d.breakChance()===ch10+10,'12');go({a:'layer'});assert(S().layer===13&&d.breakChance()===ch10+15,'13');go({a:'layer'});assert(S().layer===13,'max 13');
go({tab:'meditate'});h=els.panel.innerHTML;assert(!h.includes('data-a="layer"'),'no 壓境 at max');assert(els.seal.innerHTML.includes('金丹期 十三層'),'name '+els.seal.innerHTML.match(/金丹期[^<]*/));
assert(d.qiMax()>=d.breakCost());
// breakthrough from 13 lands on layer 1 of next realm, attributes do not drop
S().xp.vit=1e9;S().hp=d.maxHp();const hpPeak=d.maxHp();const R2=Math.random;Math.random=()=>0;(d.mats(),d.breakthrough());Math.random=R2;
assert(S().realm===3&&S().layer===1&&d.maxHp()>hpPeak,'breakthrough from 13');
console.log('壓境 ok');
// 0.01.32: nine 修行 steps, one per realm, unlocked at each realm's starting level
{const a=d.SK.meditate.acts;assert(a.length===9&&a.map(x=>x.lv).join()==='1,15,30,45,60,72,82,90,95'&&a[8].n==='融合規則','nine steps');}
console.log('steps ok');
// 萬進位: 萬、億、兆…, 3 significant digits (4 for 1000–9999 萬)
{const f=d.fmt;assert(f(9999)==='9,999'&&f(12345)==='1.23萬'&&f(999999)==='99.9萬'&&f(58330000)==='5833萬'&&f(1.3e9)==='13億'&&f(1e8)==='1億'&&f(1.234e12)==='1.23兆'&&f(1.66e16)==='1.66京','萬億兆 '+[f(12345),f(999999),f(58330000),f(1.3e9),f(1e8),f(1.234e12),f(1.66e16)]);}
{const s=d.S;s.realm=0;go({tab:'meditate'});assert(/data-a="need" data-why="液化淬體：需要 [^"]*築基期"/.test(els.panel.innerHTML),'locked hint');go({a:'need',why:'液化淬體：需要 築基期'});assert(els.toasts.innerHTML.includes('液化淬體：需要'),'toast');}
