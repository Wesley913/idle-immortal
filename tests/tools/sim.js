// progression sim using the real game engine: node sim.js <qiUpgradeLevel> <maxHours>
const fs=require('fs');
const js=fs.readFileSync(require('path').join(__dirname,'..','..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(js);
const d=window.__dbg,S=d.S,UP=+process.argv[2]||0,MAXH=+process.argv[3]||3000;
S.up.qi=UP;
const REALMS=['煉氣','築基','金丹','元嬰','化神','煉虛','合體','大乘','渡劫'];
const acts=d.SK.meditate.acts;
const best=()=>{let b=null,v=0;for(const a of acts){if(a.lv>d.lv('meditate'))continue;const r=a.qi/a.iv;if(r>v){v=r;b=a;}}return b;};
let t=0,lastRealm=-1,fails=0;const rows=[];const H=3600e3;
while(t<MAXH*H){
  const a=best();if(!S.act||S.act.id!==a.id)d.start('meditate',a.id);
  d.advance(60e3);t+=60e3;
  for(;;){const L=S.layer;d.layerUp();if(S.layer===L)break;}
  if(S.layer>=10){const r=S.realm,q=S.qi;d.breakthrough();if(S.realm===r&&S.qi<q)fails++;}
  if(S.realm!==lastRealm){rows.push([REALMS[S.realm],(t/H).toFixed(1),d.lv('meditate'),a.n,fails]);lastRealm=S.realm;fails=0;}
  if(S.realm===8&&S.layer===10){rows.push(['渡劫十層',(t/H).toFixed(1),d.lv('meditate'),a.n,fails]);break;}
}
console.log('聚靈陣 Lv',UP,'| 模擬上限',MAXH,'小時');
console.log('進入境界\t累計小時\t修行Lv\t使用功法\t前一境界突破失敗次數');
rows.forEach(r=>console.log(r.join('\t')));
console.log('結束時：',REALMS[S.realm],S.layer+'層','修行Lv',d.lv('meditate'),'靈氣',Math.floor(S.qi),'累計',(t/H).toFixed(1),'小時');
