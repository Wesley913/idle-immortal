// progression sim using the real game engine: node sim.js <聚靈陣Lv> <maxHours> [亂數種子=1]
// 只算修為：突破資源直接補齊（d.mats()），量「純修行」從煉氣到渡劫十層的下限時間。不是新手路線，新手路線看 newbie.js
const SEED=+process.argv[4]||1;
Math.random=(a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;})(SEED);
let js=require('../src').html.split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
js=js.replace('if(window.__TEST){window.__dbg={','if(window.__TEST){window.__sim={tribPreview};window.__dbg={');
(0,eval)(js);
const d=window.__dbg,X=window.__sim,S=()=>d.S,UP=+process.argv[2]||0,MAXH=+process.argv[3]||3000;
S().up.qi=UP;
const REALMS=['煉氣','築基','金丹','元嬰','化神','煉虛','合體','大乘','渡劫'];
const acts=d.SK.meditate.acts,H=3600e3,STEP=60e3;
// 修行手段綁定境界（a.id<=realm）：挑每秒靈氣最高、等級與境界都夠的那招
const best=()=>{let b=null,v=0;for(const a of acts){if(a.lv>d.lv('meditate')||a.id>S().realm||!a.qi)continue;const r=a.qi/a.iv;if(r>v){v=r;b=a;}}return b;};
let t=0,lastRealm=-1,fails=0,a=null;const rows=[];
const go=f=>{if(!S().act||S().act.sk!==f.sk||S().act.id!==f.id)d.start(f.sk,f.id);};
while(t<MAXH*H){
  const s=S();if(els.modal)els.modal.innerHTML='';
  // 神識受損（突破失敗後）修行沒有靈氣：停下來休息，回到 20 才繼續
  if(s.cond.s){if(s.act)d.stop();}
  else{a=best();go({sk:'meditate',id:a.id});}
  d.advance(STEP);t+=STEP;
  for(;;){const L=s.layer;if(L>=10&&!(L<13&&s.qi>=d.layerCost()&&(d.breakChance()<90||s.realm>0&&X.tribPreview().hp>=s.hp*0.9&&s.qi>=d.qiMax()*0.99)))break;d.layerUp();if(s.layer===L)break;}
  if(s.layer>=10&&s.realm<8&&s.qi>=d.breakCost()&&(s.realm===0||X.tribPreview().hp<s.hp*0.9)){
    d.mats();const r=s.realm;d.breakthrough();if(S().realm===r)fails++;}
  if(S().realm!==lastRealm){rows.push([REALMS[S().realm],(t/H).toFixed(1),d.lv('meditate'),a&&a.n,fails]);lastRealm=S().realm;fails=0;}
  if(S().realm===8&&S().layer>=10){rows.push(['渡劫十層',(t/H).toFixed(1),d.lv('meditate'),a.n,fails]);break;}
}
console.log('聚靈陣 Lv',UP,'| 模擬上限',MAXH,'小時（突破資源直接補齊，只量修為）');
console.log('進入境界\t累計小時\t修行Lv\t使用功法\t前一境界突破失敗次數');
rows.forEach(r=>console.log(r.join('\t')));
console.log('結束時：',REALMS[S().realm],S().layer+'層','修行Lv',d.lv('meditate'),'靈氣',Math.floor(S().qi),'累計',(t/H).toFixed(1),'小時');
