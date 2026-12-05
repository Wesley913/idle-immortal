const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S;S.ul={gather:true,home:true,craft:true,combat:true,farm:true};const go=x=>clk({target:{closest:()=>({dataset:x})}});
// attribute values: start 10, +2/layer, +10/breakthrough
go({tab:'char'});let h=els.panel.innerHTML;['根骨','靈力','身法','神識','悟性','福緣'].forEach(k=>assert(h.includes(k),k));assert(h.includes('境界倍率 ×1')&&h.includes('基礎值 10'));
S.layer=4;go({tab:'char'});assert(els.panel.innerHTML.includes('基礎值 16'),'layers');
S.realm=0;S.layer=10;const hp9=d.maxHp(),a9=d.attr();S.realm=1;S.layer=1;go({tab:'char'});assert(els.panel.innerHTML.includes('基礎值 38')&&els.panel.innerHTML.includes('×1.6'),'realm: 9 layers*2 + 10, ×1.6');
assert(d.maxHp()>hp9*2,'跨界: 築基一層 hp > 2× 煉氣十層 '+hp9+' → '+d.maxHp());
S.realm=8;S.layer=10;go({tab:'char'});assert(els.panel.innerHTML.includes('基礎值 252')&&els.panel.innerHTML.includes('×42.9'),'top = 252 × 1.6^8');
assert(els.panel.innerHTML.includes('出手間隔')&&els.panel.innerHTML.includes('閃避率')&&els.panel.innerHTML.includes('暴擊率')&&els.panel.innerHTML.includes('福緣加成'));
// a fresh character at 煉氣一層 beats the first zone without dying (average over many fights)
S.realm=0;S.layer=1;S.xp.sword=0;S.xp.vit=0;S.eq={w:null,a:null};S.hp=d.maxHp();S.inv={};S.ring=6;
let kill0=0;for(let i=0;i<360;i++){if(!S.act||(S.act.t!=='combat'&&S.rz==null))go({a:'fight',z:'0'});const n=S.log.length&&S.log[0];d.advance(10e3);}
assert(d.lv('sword')>5,'can win in zone 0');console.log('zone0 1h: sword lv',d.lv('sword'),'hp',Math.floor(S.hp)+'/'+d.maxHp());
// player and monster timers are independent: player swings faster with higher 身法
S.en={j:100,q:100,s:100};S.realm=4;S.layer=5;go({tab:'char'});const iv=els.panel.innerHTML.match(/([\d.]+) 秒/);assert(iv&&+iv[1]<1,'faster swings '+(iv&&iv[1]));
// each 大境界 favours its own attributes: 築基 根骨 gets +20 on entry and +3 per layer there
S.realm=1;S.layer=1;S.eq={w:null,a:null,t:null};const base=d.attr();assert(d.attr('gen')===base+20&&d.attr('wu')===base,'築基 entry '+[base,d.attr('gen'),d.attr('wu')]);
S.layer=4;assert(d.attr('gen')-d.attr()===20+9,'築基 layers');assert(d.attr('ling')-d.attr()===27,'煉氣 靈力 kept');
go({tab:'char'});assert(els.panel.innerHTML.includes('本境偏重'),'mark');
console.log('attr ok');
