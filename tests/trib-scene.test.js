// 天劫像素演出：畫在動作視窗，八次突破三種場景都畫得出來（煉氣突破沒有天劫，演衝擊瓶頸，成敗都有）；每一雷記下有沒有靈氣護體；靈氣不夠擋一雷時不再寫成「靈氣護體」；
// 天劫未過的結局天尊倒地；突破失敗且全程有靈氣護體時畫圈圈眼；灰階、減少動態只畫一格結局
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let rec=[],pth=[];const ctx=()=>{const st={};return new Proxy(st,{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):k==='rotate'?a=>rec.push(['rot',a]):k==='drawImage'?(...a)=>rec.push(['img',...a]):k==='fillRect'?()=>rec.push(['fill',t.fillStyle]):k==='beginPath'?()=>{pth=[];}:k==='moveTo'||k==='lineTo'?(x,y)=>pth.push([x,y]):k==='stroke'?()=>rec.push(['ln',t.strokeStyle,pth]):()=>{},set:(t,k,v)=>{t[k]=v;return true}});};
const cv=()=>({width:320,height:240,style:{},getContext:ctx});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:false})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
let clk;global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={setTheme:v=>{theme=v},get bk(){return bk},petScene,'));
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),R=Math.random;
const ready=r=>{S.realm=r;S.layer=10;S.qi=1e12;S.xp.meditate=1e9;S.bp=false;S.eq.t=null;};
// 煉氣→築基沒有天劫，成功也有衝擊瓶頸的畫面（0.07.72，以前只有失敗才有）
ready(0);S.hp=1;Math.random=()=>0;d.mats();go({a:'break'});Math.random=R;assert(d.petScene()==='trib'&&d.TB.b===d.bk&&!d.bk.strikes.length,'scene without 天劫');go({a:'closeModal'});
// 天劫：動作視窗換成天劫，每一雷記下有沒有護體；結果視窗只有文字
ready(3);S.xp.vit=1e9;S.hp=d.maxHp();Math.random=()=>0;d.mats();go({a:'break'});Math.random=R;
assert(d.petScene()==='trib'&&els.modal.innerHTML.includes('突破成功')&&!els.modal.innerHTML.includes('canvas'),'scene in the action window');
assert(d.bk.strikes.length===7&&d.bk.strikes.every(s=>s.sh===true),'all shielded with plenty of qi');go({a:'closeModal'});
// 靈氣只夠擋 2 雷、第 3 雷剩一點點：第 3 雷不算護體
{ready(3);S.xp.vit=1e9;S.hp=d.maxHp();const qc=Math.round(d.BCOST[3]*0.02);S.qi=d.breakCost()+qc*2+Math.floor(qc/2);Math.random=()=>0.5;d.mats();d.breakthrough();Math.random=R;
 const st=d.bk.strikes;assert(st[0].sh&&st[1].sh&&!st[2].sh&&st[2].qi===0,'partial qi does not shield '+JSON.stringify(st.slice(0,3)));}
// 畫面：每種結局在各個時間點都畫得出來；天劫未過最後倒地（轉 90 度）；突破失敗全程護體才畫圈圈眼
const mk=(res,sh,r=4)=>({before:{realm:r,hp:1000},res,n:5,strikes:Array.from({length:5},(_,i)=>({hp:900-100*i,qi:sh?500-100*i:0,sh:!!sh}))});
for(const th of ['shan','cyber','gray'])for(const res of ['ok','trib','roll'])for(const sh of [0,1]){d.setTheme(th);const b=mk(res,sh);d.TB.FX=[];d.TB.BL=[];d.TB.last=-1;
  for(let t=0;t<d.tbTE(b)+3;t+=1/30){rec=[];assert(d.drawTrib(cv(),b,t,false)===true,'draws '+res+' '+t);}}
for(const res of ['ok','roll'])for(let t=0;t<5;t+=1/30){const b={before:{realm:0,hp:1000},res,n:0,strikes:[]};assert(d.drawTrib(cv(),b,t,false)===true,'no 天劫 '+res+' '+t);}
d.setTheme('shan');
for(let r=0;r<8;r++){rec=[];const n=r<3?'zone0':r<6?'trib-peak':'zone8';assert(d.drawTrib(cv(),mk('ok',1,r),2,false)&&rec.some(e=>e[0]==='img'&&[d.rmImg(n),d.rmImg(n+'-n')].includes(e[1])),'場景 '+r+' '+n);}
const at=(b,t,still)=>{rec=[];d.TB.last=-1;d.drawTrib(cv(),b,t,!!still);return rec;};
const lies=rs=>rs.some(e=>e[0]==='img'&&e[1]===d.rmImg('trib-fall')),rots=rs=>rs.some(e=>e[0]==='rot'&&Math.abs(e[1]+Math.PI/2)<1e-9);
let r=at(mk('trib',0),d.tbTE(mk('trib',0))+1);assert(lies(r)&&!rots(r),'天尊 lies on her side');assert(!lies(at(mk('ok',1),9)),'no fall when it passes');
S.hero='xm';r=at(mk('trib',0),d.tbTE(mk('trib',0))+1);assert(rots(r)&&!lies(r),'玄命 falls over');S.hero='tz';
for(const n of ['zone0','trib-peak','zone8','trib-cloud','trib-fall'])assert(fs.existsSync(path.join(__dirname,'..','img',n+'.webp')),n);
assert(!at(mk('ok',1),9).some(e=>e[0]==='rot'&&e[1]!==0),'stays up when it passes');
const swirl=rs=>rs.some(e=>e[0]==='fill'&&e[1]==='#3a2a48');
assert(swirl(at(mk('roll',1),d.tbTE(mk('roll',1))+1)),'swirl eyes when qi lasted');
assert(!swirl(at(mk('roll',0),d.tbTE(mk('roll',0))+1)),'no swirl eyes without 護體');
assert(!swirl(at(mk('trib',1),d.tbTE(mk('trib',1))+1)),'no swirl eyes on 天劫未過');
// 打坐中突破：全程（含金身）照打坐那一格畫；沒在打坐就照站姿
{const at2=(b,t)=>at(b,t).filter(e=>e[0]==='img'),end=b=>d.tbTE(b)+1,pose=(b,t)=>at2(b,t).filter(e=>e[1].k!=null&&e[2]===-15).map(e=>e[1].k),HDS=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').match(/const HDS=(\[.*?\])\.map/)[1].match(/'[^']+'/g).map(s=>s.slice(1,-1).split(' ')),K=n=>{const i=HDS.findIndex(a=>a.includes(n));assert(i>=0,n);return i*16+HDS[i].indexOf(n);};
 assert.deepStrictEqual(pose({...mk('ok',1),sit:true},end(mk('ok',1))),[K('k4'),K('k4')],'opens her arms, body and glow');
 const si=(r,s,t)=>pose({...mk(r,s),sit:true},t)[0],TS=d.tbTE(mk('ok',1))-1.4;assert.strictEqual(si('ok',1,1.6),K('g4'),'holds the shield');assert.strictEqual(si('ok',0,1.25),K('z1'),'struck');assert.strictEqual(si('trib',0,TS+.2),K('z2'));assert([K('l4'),K('l5')].includes(si('trib',0,TS+3)),'ends lying down');assert.strictEqual(si('roll',1,TS+3),K('sit'),'sits up for the swirl eyes');
 assert.deepStrictEqual(pose(mk('ok',1),end(mk('ok',1))),[0,0],'standing body and glow');
 assert.deepStrictEqual(pose(mk('ok',1),1.6),[K('cast')],'casts behind the shield');assert.deepStrictEqual(pose(mk('ok',0),1.6),[K('hurt')],'hurt when hit directly');
 // 玄命（0.07.42 起有自己的新圖）：打坐與站姿的格名和天尊相同
 const h0=S.hero;S.hero='xm';
 assert.deepStrictEqual(pose({...mk('ok',1),sit:true},end(mk('ok',1))),[K('k4'),K('k4')],'玄命 sitting');assert.deepStrictEqual(pose(mk('ok',1),end(mk('ok',1))),[0,0],'玄命 standing');S.hero=h0;
 for(const res of ['trib','roll'])for(const sh of [0,1])for(let t=0;t<d.tbTE(mk(res,sh))+3;t+=.1)assert(d.drawTrib(cv(),{...mk(res,sh),sit:true},t,false)===true,'sit '+res);
 for(const [a,w] of [[{t:'skill',sk:'meditate',id:0},true],[{t:'skill',sk:'gather',id:100},true],[null,true]]){ready(3);S.hp=d.maxHp();S.act=a;d.mats();d.breakthrough();assert(d.bk.sit===w,'records the pose '+w);}S.act=null;}
// 閃電只在雲層裡流竄，或落在渡劫的人（光罩頂、頭上）身上，不劈別處（0.08.58）
{let run=0,hit=0;for(const res of ['ok','trib','roll'])for(const sh of [0,1])for(let j=0;j<20;j++){const b=mk(res,sh);d.TB.FX=[];d.TB.BL=[];d.TB.last=-1;d.TB.run=null;
  for(let t=-2;t<d.tbTE(b)+2;t+=1/30){rec=[];d.drawTrib(cv(),b,t,false);for(const [k,c,p] of rec)if(k==='ln'&&c==='#fffbe0'){const e=p[p.length-1],low=Math.max(...p.map(q=>q[1]));
    if(low<=70)run++;else{hit++;assert(e[0]===160&&p.every(q=>Math.abs(q[0]-160)<=34),'bolt strays '+JSON.stringify(p));}}}}
 assert(run>100&&hit>100,'both kinds show '+run+' '+hit);}
rec=[];d.drawTrib(cv(),mk('trib',0),0,true);assert(!rec.some(e=>e[0]==='ln'&&e[1]==='#fffbe0'),'still has no lightning');
// 靜止：直接畫結局，不放閃電與火花
d.TB.FX=[];r=at(mk('trib',0),0,true);assert(lies(r)&&!d.TB.FX.length,'still shows the fall');
console.log('trib scene ok');
