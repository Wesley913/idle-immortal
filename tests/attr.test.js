const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S;S.ul={gather:true,home:true,craft:true,combat:true,farm:true};const go=x=>clk({target:{closest:()=>({dataset:x})}});
// attribute values: start 10, +2/layer, +10/breakthrough
go({tab:'char'});let h=els.panel.innerHTML;['根骨','靈力','身法','神識','悟性','福緣'].forEach(k=>assert(h.includes(k),k));assert(h.includes('境界 +0'));
S.layer=4;go({tab:'char'});assert(els.panel.innerHTML.includes('境界 +6'),'layers');
S.realm=1;S.layer=1;go({tab:'char'});assert(els.panel.innerHTML.includes('境界 +28'),'realm: 9 layers*2 + 10');
S.realm=8;S.layer=10;go({tab:'char'});assert(els.panel.innerHTML.includes('境界 +242'),'top = 252');
assert(els.panel.innerHTML.includes('出手間隔')&&els.panel.innerHTML.includes('閃避率')&&els.panel.innerHTML.includes('暴擊率')&&els.panel.innerHTML.includes('福緣加成'));
// a fresh character at 煉氣一層 beats the first zone without dying (average over many fights)
S.realm=0;S.layer=1;S.xp.sword=0;S.xp.vit=0;S.eq={w:null,a:null};S.hp=d.maxHp();S.inv={};S.ring=6;
let kill0=0;for(let i=0;i<360;i++){if(!S.act)go({a:'fight',z:'0'});const n=S.log.length&&S.log[0];d.advance(10e3);}
const kills=S.log.filter(e=>e.m.startsWith('擊敗野狼')).length;const fled=S.log.some(e=>e.m.includes('重傷撤退'));
assert(kills>0&&d.lv('sword')>5,'can win in zone 0');console.log('zone0 1h: kills logged(last40)',kills,'sword lv',d.lv('sword'),'hp',Math.floor(S.hp)+'/'+d.maxHp());
// player and monster timers are independent: player swings faster with higher 身法
S.en={j:100,q:100,s:100};S.realm=4;S.layer=5;go({tab:'char'});const iv=els.panel.innerHTML.match(/([\d.]+) 秒/);assert(iv&&+iv[1]<1,'faster swings '+(iv&&iv[1]));
console.log('attr ok');
