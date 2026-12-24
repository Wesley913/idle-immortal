const fs=require('fs');let js=fs.readFileSync(require('path').join(__dirname,'..','..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const EXP='globalThis.X={DT_COST,dtCost,upCost,UPG,upMat,ringCost,RING_MAX,PLOT_COST,HOME_M,tcBuy,enhCost,mkRef,mkPrice,ZONES,ITEMS,SK,qiUse,USEIT,T_MAX,LZ_R:typeof LZ_R!=="undefined"?LZ_R:0};';js=js.replace('if(window.__TEST){window.__dbg=',EXP+'if(window.__TEST){window.__dbg=');
const els={};global.window={__TEST:1,addEventListener(){}};global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,f=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(1)+'k':Math.round(n)+'';
const R=['煉氣','築基','金丹','元嬰','化神','煉虛','合體','大乘','渡劫'];
console.log('境界 | 採集賣藥/h | 採集賣礦/h | 歷練每殺靈石 | 洞府擴建 | 四設施升5級 | 天材地寶 | 法寶強化1級 | 坊市刷新 | 坊市一般貨');
for(let r=0;r<9;r++){S.realm=r;
  const g=id=>{const a=X.SK.gather.acts.find(x=>x.id===id);return a?X.ITEMS[a.out].p*3600e3/a.iv:0;};
  // upgrades band for this realm: levels 5r..5r+4 (dt r)
  let up=0;for(const u of X.UPG){for(let l=5*r;l<5*r+5&&l<50;l++){S.up[u.k]=l;up+=X.upCost(u);}S.up[u.k]=0;}
  const z=X.ZONES[r];S.eq.t='t'+r;let enh='-';if(X.ITEMS['t'+r]){S.tl={};enh=f(X.enhCost('t'+r).st);}S.eq.t=null;
  console.log([R[r],f(g(r)),f(g(100+r)),z?z.st.join('~'):'-',r<8?f(X.dtCost(r)):'(滿)',f(up),r<8?f(X.tcBuy(r)):'-',enh,f(X.mkRef()),f(X.ITEMS['p'+r]?X.mkPrice('p'+r):0)].join(' | '));}
let ring=0;for(S.ring=0;S.ring<X.RING_MAX;S.ring++)ring+=X.ringCost();
console.log('乾坤袋全擴總價',f(ring),'；靈田全開',f(X.PLOT_COST.reduce((a,b)=>a+b,0)*X.HOME_M));
