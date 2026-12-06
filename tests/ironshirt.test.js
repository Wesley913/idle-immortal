const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S;
S.ul={gather:true,combat:true};S.realm=1;S.qi=1e9;S.en={q:100,j:100,s:100};S.inv={p0:99,bg0:99};
// 鐵布衫: 30 min and 3% of max 生命 at Rank 1 → 10 min and 1% at Rank 99; +1 根骨 per Rank above 1
const mh=d.maxHp(),g0=d.attr('gen');S.hp=mh;d.start('vit',0);d.advance(1801000);
assert(Math.abs((mh-S.hp)-mh*0.03)<1e-6,'cost '+(mh-S.hp));
S.mx.vit={0:1e9};assert(d.attr('gen')-g0>=90,'+gen per Rank '+(d.attr('gen')-g0));
const m2=d.maxHp();S.hp=m2;d.stop();d.start('vit',0);d.advance(601000);assert(Math.abs((m2-S.hp)-m2*0.01)<m2*0.0005,'Rank 99: 10 min, 1% '+(m2-S.hp)/m2);
// not enough 生命: stops
S.mx.vit={0:0};S.hp=0.01;d.stop();d.start('vit',0);d.advance(1801000);assert(S.act===null,'stops when 生命 is short');
console.log('ironshirt ok');
// 銅筋鐵骨: same rules, pays 10 青銅礦 instead of a pill and brood goods
{S.mx.vit={0:0,1:0};S.hp=d.maxHp();S.inv={o1:25,p1:5,bg1:5};S.act=null;d.start('vit',1);d.advance(1801000);
 assert(S.inv.o1===15&&S.inv.p1===5&&S.inv.bg1===5,'pays ore only '+JSON.stringify(S.inv));
 S.inv={};S.act=null;d.start('vit',1);d.advance(1801000);assert(S.act===null||!S.act,'no ore, no run');
 S.mx.vit={0:0,1:1e9};assert(d.attr('gen')>0);console.log('ironshirt2 ok');}
// 銅筋鐵骨 gives +1.2 根骨 per Rank, kept as a fraction until the final attr() rounding
{S.mx.vit={0:0,1:0};const g=d.attr('gen');S.mx.vit={0:0,1:1e9};assert(d.attr('gen')-g===Math.round(117.6)||d.attr('gen')-g===118,'+1.2/Rank '+(d.attr('gen')-g));console.log('ironshirt3 ok');}
