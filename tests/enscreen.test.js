// English mode on screen: click through every page, menu, button and item, run every action, fight in every zone,
// roll fate events, and check what gets written to the page and the journal. No Chinese may be left (only the
// language switch, 天道版本 and the Chinese patch notes stay on purpose), and no two English words may run together.
const fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8'),pick=re=>src.match(re)[0];
const trEN=new Function(pick(/const EN_DICT=\{.*?\};/)+pick(/const EN_PUNC=.*?let enRe=null;/)+pick(/function trEN\(h\)\{[\s\S]*?\n.*?\}/)+'return trEN;')();
const js=src.split('<script>')[1].split('</script>')[0];
const KEEP=/^(天道版本|語言 Language|Language 語言|中文|切換為中文)$/,GLUE=/[a-z][A-Z][a-z]|[a-z][.,;:][A-Za-z]/;
const bad=new Map();let ctx='boot';
const check=(t,where)=>{const c=t.replace(/data-raw[^>]*>[^<]*/g,'').replace(/<h1[^>]*>[^<]*/g,'').replace(/value="[^"]*"/g,'').replace(/data-g="[^"]*"/g,'');
  for(const m of c.matchAll(/[^<>"]*[一-鿿][^<>"]*/g)){const k=m[0].trim();if(!KEEP.test(k)&&!bad.has(k))bad.set(k,where);}
  for(const m of c.replace(/<[^>]*>/g,'|').matchAll(/[^|]{0,20}(?:[a-z][A-Z][a-z]|[a-z][.,;:][A-Za-z])[^|]{0,10}/g))if(!/itch\.io|\.js|GitHub/.test(m[0])&&!bad.has(m[0]))bad.set(m[0],where+' (words run together)');};
const raw={},mk=id=>{let h='',tc='';return {style:{},dataset:{},classList:{toggle(){},add(){},remove(){},contains(){return false}},
  get innerHTML(){return h},set innerHTML(v){h=raw[id]=String(v);if(/[一-鿿]/.test(h))check(trEN(h),ctx+' #'+id);},
  get textContent(){return tc},set textContent(v){tc=String(v);if(/[一-鿿]/.test(tc))check(trEN(tc),ctx+' #'+id);},
  setAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},appendChild(){},remove(){},focus(){},scrollIntoView(){},closest(){return null},
  getBoundingClientRect(){return {left:0,top:0,width:100,height:100}},offsetWidth:400,clientWidth:400,scrollLeft:0,scrollTop:0};};
const els={};let clk;global.window={__TEST:1,addEventListener(){},innerWidth:412};
global.document={documentElement:{dataset:{}},title:'',body:mk('body'),getElementById:i=>els[i]||(els[i]=mk(i)),querySelector:()=>null,querySelectorAll:()=>[],addEventListener:(t,f)=>{if(t==='click')clk=f},createElement:()=>mk('x')};
const store={ii_lang:'en',wendao_dongfu_v1:JSON.stringify({xp:{meditate:0},t:Date.now(),nick:'Tester'})};
global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]};global.setInterval=global.setTimeout=()=>{};global.Image=function(){this.naturalWidth=9;};
eval(js);
const d=window.__dbg,S=()=>d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
class Log extends Array{unshift(...x){for(const e of x)check(trEN(e.m),ctx+' journal');return super.unshift(...x);}}
const run=(c,f)=>{ctx=c;const s=S();if(!(s.log instanceof Log))s.log=Log.from(s.log||[]);f();};
const rich=()=>{const s=S();s.ul=new Proxy({},{get:()=>true,has:()=>true});Object.keys(d.SK).forEach(k=>s.xp[k]=1e9);s.qi=1e15;s.stones=1e12;s.hp=d.maxHp();for(const k of Object.keys(d.ITEMS))s.inv[k]=3;};
// press every button that is on screen (and the ones in the dialog it opens); skip those that wipe, reload or touch the clipboard
const SKIP=/^(lang|export|copy|import|reset|bakUse|rstKeepOk|sgoOk|abandonOk|badCopy)$/,done=new Set();
const press=tag=>{for(const id in raw)for(const m of raw[id].matchAll(/<[^>]*\bdata-a="([^"]+)"[^>]*>/g)){const ds={};for(const a of m[0].matchAll(/data-([a-z]+)="([^"]*)"/g))ds[a[1]]=a[2];
  const k=tag+JSON.stringify(ds);if(SKIP.test(ds.a)||/^g[A-Z]/.test(ds.a)||id==='modal'&&/^(sell|lock|goTab)$/.test(ds.a)||done.has(k))continue;done.add(k);run(tag+' '+k,()=>go(ds));if(ds.a==='zzGo')go({a:'gWake'});if(id!=='modal'&&raw.modal)press(tag);go({a:'closeModal'});}};
const TABS=['meditate','gather','craft','combat','char','codex','bag','home','pet','market','set'];
const round=tag=>{for(const t of TABS){run(tag+' '+t,()=>go({tab:t}));press(tag+':'+t);}};
run('late game',()=>{rich();S().realm=8;S().layer=5;});round('late');
run('early game',()=>{const s=S();s.realm=0;s.layer=1;s.ul={};s.inv={};s.qi=10;});round('early');
for(const sk of Object.keys(d.SK))d.SK[sk].acts.forEach(a=>run('action '+sk+' '+a.id,()=>{rich();S().realm=8;d.start(sk,a.id);d.advance(60000);go({tab:sk});}));
d.ZONES.forEach((z,i)=>['mob','boss','rare'].forEach(e=>run('zone '+i+' '+e,()=>{rich();S().act={t:'combat',z:i,prog:0,mp:0,rp:0,heat:e==='mob'?0:100};d.encounter(e);for(let j=0;j<80&&S().cm;j++)d.advance(500);go({tab:'combat'});})));
for(let r=0;r<9;r++)run('fate events '+r,()=>{rich();S().realm=r;for(let i=0;i<300;i++){const m=d.fateEvent();if(m)check(trEN(m),ctx);if(i%20==0)S().inv={};}});
for(const i of [0,1,2])run('pet '+i,()=>{rich();S().pet.cur=null;S().pet.h=null;d.hatch(i);d.advance(3700e3);go({tab:'pet'});
  global.setTimeout=f=>{f();};go({a:'incub'});go({a:'eggTap'});go({a:'eggTap'});go({a:'eggTap'});global.setTimeout=()=>{};go({a:'closeModal'});assert(S().pet.cur===i,'egg opened');go({tab:'pet'});press('pet'+i);
  S().pet.fz=Date.now()+9e6;for(const k of ['med','vit','herb','ore','bug','fight']){go({a:'dispatch',i:k});go({a:'ptab',i:'dp'});go({tab:'pet'});}S().pet.pt=0;go({a:'poke'});go({tab:'pet'});go({a:'ptab',i:'rule'});});// 幫工卡、摸頭以前靠運氣才會點到
run('sell and lock',()=>{rich();for(const k of ['h0','p6q2','w3','va4'])for(const a of ['lock','lock','sell'])go({a,i:k,n:'1'});go({a:'sellTab'});go({tab:'bag'});});
run('farm',()=>{rich();go({tab:'home'});go({a:'plantAll'});S().farm.p.forEach(p=>p.t-=999*60e3);go({tab:'home'});go({a:'harvestAll'});});
for(let r=0;r<9;r++)run('ascend '+r,()=>{rich();S().realm=r;S().layer=10;d.mats();go({tab:'meditate'});go({a:'brk'});go({a:'break'});d.advance(10000);go({a:'closeModal'});});
for(const h of ['tz','xm'])run('quiet room '+h,()=>{rich();Object.assign(S(),{hero:h,realm:5,so:['tl','lc'],mail:{sh:1,b1:1}});S().pet.cur=0;d.hrOpen();for(const t of ['bag','sh','mail','look','talk'])go({a:'hrTab',i:t});for(const k of ['now','aim','old','say','pet','talk','st'])go({a:'hrChat',i:k});S().qi=0;go({a:'hrChat',i:'aim'});S().layer=10;go({a:'hrChat',i:'aim'});d.hrClose();});
run('back from the quiet room',()=>{const t=d.newT();t.qi=5;d.showOffline(t,7200e3,1);});
run('back from offline',()=>{const t=d.newT();t.qi=5;d.showOffline(t,7200e3);});
assert(!bad.size,'Chinese or run-together words in English mode:\n'+[...bad].map(([k,v])=>k+'   ['+v.slice(0,100)+']').join('\n'));
// the pieces this test found once
assert.strictEqual(trEN('需要 築基期 六層'),'Req. Foundation L6');
assert.strictEqual(trEN('仙緣・前輩指點：體魄經驗大增'),'Fate: Senior\'s advice: Physique XP up');
console.log('enscreen ok');
