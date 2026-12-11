// 效果 line: cards with a long explanation lead with one short effect line, in both languages (0.04.48)
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
const all=()=>Object.values(els).map(e=>e.innerHTML).join('\n');
const eff=h=>(h.match(/<p class="eff">.*?<\/p>/g)||[]);
const has=(t,why)=>{const e=eff(all()).filter(x=>x.includes(t));assert(e.length,why+': no effect line with '+t);
  for(const x of e)assert(!/[一-鿿]{2,}/.test(d.trEN(x).replace(/<[^>]+>/g,'')),why+' EN: '+d.trEN(x));};
S.ul={gather:true,home:true,craft:true,combat:true,market:true,pet:true};S.realm=3;S.layer=10;S.xp.meditate=1e6;
// 境界突破 (details open)
go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'修煉'});go({a:'brk'});has('成功：進入','突破');
// 法寶強化
S.inv={t2:1};go({a:'equip',i:'t2'});go({tab:'bag'});has('每級：攻擊、防禦、天劫減免','強化');
// 坊市: 歸元術 for sale, 咖啡 recipe once you hold beans
S.hurt=1;S.inv.cb=2;go({tab:'market'});const m=d.S.mk;m.gl=1;go({tab:'market'});has('學會後：咖啡豆','咖啡');
if(all().includes('功法：歸元術'))has('學會後：耗靈氣回生命','歸元術');else console.log('(歸元術 not on sale this hour)');
// 陣圖, with and without one deployed
go({tab:'combat'});go({a:'md',i:'fm'});has('布陣後：歷練增益','陣圖');
S.fm={i:'f0',left:600000};go({tab:'combat'});has(d.ITEMS.f0.fe,'陣圖（已布陣）');S.fm=null;
// 靈寵派遣
S.pet={cur:1,h:null,fz:Date.now()+6*3600e3,sy:50,st:Date.now(),am:75,ad:Date.now()};go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'靈寵'});has('最多 8 小時','派遣');
console.log('effline ok');
