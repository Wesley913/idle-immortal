// 0.04.99 靈氣入帳飄「+數字」：累積、合併、每 0.5 秒最多一個、靈氣滿不飄、閉關結算不飄、灰階不動
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={},made=[];global.window={__TEST:1,addEventListener(){},innerHeight:900};
const mk=i=>({innerHTML:'',style:{},dataset:{},classList:{toggle(){}},querySelectorAll:()=>[],getBoundingClientRect:()=>i==='qi'?{left:200,top:120,right:260,bottom:140,width:60}:i==='loc'?{right:363}:{width:0}});
global.document={documentElement:{dataset:{},clientWidth:393},getElementById:i=>els[i]||(els[i]=mk(i)),addEventListener(){},
  body:{appendChild:e=>made.push(e)},createElement:()=>{const e={style:{},className:'',textContent:'',attrs:{},setAttribute(k,v){this.attrs[k]=v},remove(){e.gone=1}};return e;}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};const to=[];global.setTimeout=(f,ms)=>to.push([f,ms]);eval(js);
const d=window.__dbg,S=d.S;
S.realm=4;S.layer=5;S.qi=0;d.qiFx=0;assert(d.qiMax()>2e4);d.addQi(1234);d.addQi(8766);assert(d.qiFx>=10000&&d.qiFx===S.qi,'gains pile up: the real gain '+d.qiFx);const g1=d.qiFx;
d.qiFxT=0;d.qiFloat();assert(made.length===1&&made[0].textContent==='+'+d.fmt(g1)&&/萬$/.test(made[0].textContent)&&made[0].className==='qfx big','one float (big: gain is most of 靈氣), 萬 format '+JSON.stringify(made[0]));
assert(made[0].style.right==='30px'&&made[0].style.top==='68px'&&made[0].attrs['aria-hidden']==='true','right-aligned, just above the place name');
assert(d.qiFx===0&&to.some(([,ms])=>ms===1100),'cleared, removed after ~1s');
// at most one every 0.5 s
d.addQi(5);const g2=d.qiFx;d.qiFloat();assert(made.length===1&&g2>0&&d.qiFx===g2,'waits');d.qiFxT=0;d.qiFloat();assert(made.length===2&&made[1].textContent==='+'+g2);
// full 靈氣: nothing added, nothing shown
S.qi=d.qiMax();d.addQi(1e6);assert(d.qiFx===0,'full: no float');
// offline (T set inside advance): goes to the report, not the float — simulate by reading the source
assert(/if\(T\)T\.qi\+=g;else if\(g>0\)qiFx\+=g;/.test(js),'offline gains skip the float');
// gray theme: still

assert(/\+\(theme==='gray'\|\|rmStill\(\)\?' still':''\)/.test(js.split('function qiFloat')[1].split('\n')[3]),'gray / reduced motion: still');
assert(/\.qfx\.still\{animation:none/.test(fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8')),'still css');
// 0.05.01 歷練擊敗妖獸不給靈氣
{S.realm=1;S.layer=3;S.xp.sword=1e5;S.hp=d.maxHp();S.qi=Math.round(d.qiMax()/2);d.qiFx=0;S.act={t:'combat',z:0,prog:0,mp:0,rp:0,heat:0};d.encounter('mob');S.cm.hp=1;
 const k0=S.xp.sword;for(let i=0;i<20&&S.cm;i++)d.advance(500);assert(S.xp.sword>k0,'killed one '+[k0,S.xp.sword,!!S.cm]);assert.strictEqual(d.qiFx,0,'a kill adds no 靈氣');}
console.log('qifx ok');
