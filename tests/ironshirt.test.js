const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S;
S.ul={gather:true,combat:true};S.realm=1;S.qi=1e9;S.en={q:100,j:100,s:100};S.inv={p0:99,bg0:99};
// 鐵布衫: 0.0185% of max 生命 at Rank 1 (≈6 h of 4 s uses), 1% less per Rank, +1 根骨 per Rank above 1
const mh=d.maxHp(),g0=d.attr('gen');S.hp=mh;d.start('vit',0);d.advance(4100);
assert(Math.abs((mh-S.hp)-mh*0.000185)<1e-6,'cost '+(mh-S.hp));
S.mx.vit={0:1e9};assert(d.attr('gen')-g0>=90,'+gen per Rank '+(d.attr('gen')-g0));
const c=mh*0.000185*(101-99)/100;S.hp=mh;d.stop();d.start('vit',0);d.advance(4100);assert((mh-S.hp)<mh*0.000185*0.05,'Rank 99 cost tiny');
// not enough 生命: stops
S.mx.vit={0:0};S.hp=0.01;d.stop();d.start('vit',0);d.advance(4100);assert(S.act===null,'stops when 生命 is short');
console.log('ironshirt ok');
