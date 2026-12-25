// 0.04.68 數值表現力: 境界 ×4 + 層數 ×1.12, 靈氣 ×12 a realm (QK), 萬億兆 display, old saves rescaled, breakthrough numbers
const fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8'),js=src.split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
const store={};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=v}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=()=>d.S;const R=Math.random;
// multipliers: realm ×4, layers 1–10 ×1.12 each, 壓境 layers add nothing
S().realm=3;S().layer=1;assert.strictEqual(d.realmM(),64);S().layer=10;const m10=d.realmM();S().layer=13;
assert(Math.abs(m10/64-Math.pow(1.12,9))<1e-9&&d.realmM()===m10,'layer step '+m10);
// 靈氣: ×12 a realm, the realm's unit QK = new ÷ old
assert(d.BCOST.every((b,r)=>b===5000*Math.pow(12,r))&&d.QK[0]===1&&Math.abs(d.QK[8]-d.BCOST[8]/6e8)<1e-9,'BCOST/QK');
// 渡劫 十層 with every bonus: 靈氣上限 in 兆, 生命 in 億
S().realm=8;S().layer=10;S().dt=8;S().gd={};for(let i=0;i<9;i++)S().gd[i]=729;
assert(/兆$/.test(d.fmt(d.qiMax())),'top qi cap '+d.fmt(d.qiMax()));S().dt=0;S().gd={};
// an old save (no nv): 靈氣 into the realm's unit, 生命 by new ÷ old multiplier, the fight in progress dropped
{const o=JSON.parse(JSON.stringify(S()));delete o.nv;o.realm=3;o.layer=10;o.qi=1000;o.hp=500;o.cm={hp:5,e:'mob',g:[0,0]};
 const n=d.normalize(o);assert(n.nv===2&&n.qi===Math.round(1000*d.QK[3])&&n.hp===Math.round(500*64*Math.pow(1.12,9)/Math.pow(1.6,3))&&n.cm===null,'migrate '+[n.qi,n.hp]);
 const again=d.normalize(JSON.parse(JSON.stringify(n)));assert(again.qi===n.qi&&again.hp===n.hp,'only once');}
// breakthrough: the 靈氣 left keeps its worth in the new realm's unit; the dialog shows old → new with ×
{S().realm=2;S().layer=10;S().xp.meditate=1e9;S().bp=false;S().hp=d.maxHp();S().qi=d.breakCost()+1000+Math.round(1e6*0.02)*20;d.mats();
 Math.random=()=>0;d.breakthrough();Math.random=R;assert(S().realm===3,'broke through');d.showBreak();
 const h=els.modal.innerHTML;assert(h.includes('生命上限')&&h.includes('傷害上限')&&h.includes('靈氣上限')&&h.includes('data-cu=')&&/×\d/.test(h),'dialog '+h);
 assert(S().qi>=Math.round(1000*d.QK[3]/d.QK[2])&&S().qi%1===0,'qi rescaled '+S().qi);}
// damage numbers grow with size
assert(d.hitSz(9999)===''&&d.hitSz(1e4)===' h4'&&d.hitSz(2e6)===' h6'&&d.hitSz(3e8)===' h8','hit sizes');
// English keeps K/M/B/T
{const store2={ii_lang:'en'};global.localStorage={getItem:k=>store2[k]??null,setItem(k,v){store2[k]=v}};global.Element=undefined;
 const w={__TEST:1,addEventListener(){}};global.window=w;eval(js);const f=w.__dbg.fmt;
 assert(f(12345)==='12.3K'&&f(1.3e9)==='1.3B'&&f(1.66e15)==='1.66Qa','en units '+[f(12345),f(1.3e9),f(1.66e15)]);}
// 0.07.94 突破成功的數字一格一格跳：只停在固定幾格、一路往上、最後是真值；一行接一行，定住時倍率才亮
{const src=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').match(/function cuRoll\(\)[\s\S]*?\n(?=\/\/)/)[0],Q=[],ord=[],mk=cu=>{const c=new Set();const li={classList:{add:k=>c.add(k),remove:k=>c.delete(k)},c};return {dataset:{cu},closest:()=>li,li,seen:[],set textContent(v){this.seen.push(v);ord.push(cu);}};};
 const E=[mk('100,800'),mk('5,12')];new Function('document','fmt','setTimeout',src+'cuRoll();')({querySelectorAll:()=>E},x=>x,(f,ms)=>Q.push([ms,f]));
 assert(E.every(e=>e.li.c.has('cuw')),'倍率先藏著');Q.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
 assert.deepStrictEqual(E[0].seen,[100,200,300,400,500,600,700,800]);assert.deepStrictEqual(E[1].seen,[5,6,7,8,9,10,11,12]);assert(E.every(e=>!e.li.c.has('cuw')&&e.li.c.has('shk')),'定住');
 assert(ord.slice(2).every((c,i)=>c===(i<7?'100,800':'5,12')),'一行一行來 '+ord);}
console.log('numbers ok');
