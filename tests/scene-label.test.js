// 場景名標籤：動作框右上角顯示地點＋時辰；歷練顯示區域名，洞府裡的行動顯示洞府；子時是 23–1 點
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const cv=()=>({width:0,height:0,style:{},getContext:ctx});
const els={};global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:false})};global.matchMedia=window.matchMedia;
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:cv,getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
assert(h.includes('<span class="loc" id="loc"></span>'),'label element inside the action frame');
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={locName,shichen,locLabel,renderLoc,petScene,ROOMK,ZONES,'));
const d=window.__dbg,S=d.S;
// 時辰
const at=hr=>new Date(2026,11,14,hr,30);
assert.strictEqual(d.shichen(at(23)),'子時');assert.strictEqual(d.shichen(at(0)),'子時');
assert.strictEqual(d.shichen(at(1)),'丑時');assert.strictEqual(d.shichen(at(8)),'辰時');
assert.strictEqual(d.shichen(at(12)),'午時');assert.strictEqual(d.shichen(at(22)),'亥時');
// 地點
S.act=null;assert.strictEqual(d.locName(),'洞府');
S.act={t:'combat',z:3,prog:0};S.cm=null;assert.strictEqual(d.locName(),d.ZONES[3].n);
const want={herb:'靈草田',mine:'礦洞',fish:'湖畔',forge:'煉器房',cook:'灶房',body:'浴室',brood:'養殖園',cult:'洞府',alch:'洞府',roam:'洞府',nap:'洞府',hatch:'洞府',heal:'洞府',array:'洞府',coffee:'洞府'};
for(const [k,r] of Object.entries(d.ROOMK)){if(r==='fight'||r==='trib')continue;// 天劫看第幾次突破，在 trib-leak 測
  assert(want[r],'every room has a place name: '+r);}
// 每個地點與時辰都有英文
const dict=h.split('const EN_DICT=')[1].split('};')[0];
for(const w of [...new Set(Object.values(want)),...d.ZONES.map(z=>z.n),...'子丑寅卯辰巳午未申酉戌亥'.split('').map(c=>c+'時')])assert(dict.includes('"'+w+'":'),'EN for '+w);
// 標籤寫進畫面，時辰沒變就不重寫
S.act=null;d.renderLoc();assert(/^洞府・.時$/.test(els.loc.innerHTML),els.loc.innerHTML);
els.loc.innerHTML='x';d.renderLoc();assert.strictEqual(els.loc.innerHTML,'x','no rewrite while unchanged');
// 0.08.05 歷練時地點上面多一行熱度，跟著變；離開歷練、無間界層都沒有
S.act={t:'combat',z:3,prog:0,heat:10.4};d.renderLoc();assert.strictEqual(els.ht.innerHTML,'熱度 10/100・初級');S.act.heat=50;d.renderLoc();assert.strictEqual(els.ht.innerHTML,'熱度 50/100・中級');
S.act.heat=100;d.renderLoc();assert.strictEqual(els.ht.innerHTML,'熱度 100/100・已滿');S.act.z=d.WJ;d.renderLoc();assert.strictEqual(els.ht.innerHTML,'');S.act.z=3;d.renderLoc();assert(els.ht.innerHTML);S.act=null;d.renderLoc();assert.strictEqual(els.ht.innerHTML,'');
console.log('scene label ok');
