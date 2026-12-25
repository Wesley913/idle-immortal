const fs=require('fs'),assert=require('assert'),path=require('path');
const js=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
// 選主角（0.05.11，只換外觀）：開場頁 ‹ › 換人，進入洞府才寫進存檔；舊存檔一律天尊；各場景載的小人照主角換
function load(store){
  const els={};let clk;global.window={__TEST:1,addEventListener(){}};
  global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
  global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
  global.sessionStorage={getItem:()=>null,setItem(){},removeItem(){}};global.setInterval=()=>{};global.Image=function(){};
  eval(js);const d=window.__dbg;return {d,els,go:x=>clk({target:{closest:()=>({dataset:x})}})};
}
const KEY='wendao_dongfu_v1';
// 1. 新遊戲：預設天尊，開場頁有換人箭頭與終端機字
{const st={},{d,els,go}=load(st);
 assert.strictEqual(d.S.hero,'tz','default hero');
 const h=els.gate.innerHTML;
 assert(h.includes('data-a="gHero" data-v="-1"')&&h.includes('data-a="gHero" data-v="1"'),'arrows');
 assert(!h.split('class="gscene"')[1].split('</div>')[0].includes('gHero')&&/class="gnav"><button class="garr"[^>]*>\[ &lt; \]<\/button><p class="gterm"/.test(h),'arrows sit on the terminal line, not over the scene');
 assert(h.includes('觀測對象 01/02')&&h.includes('<b>天尊</b>')&&h.includes(d.HEROES.tz.l),'terminal line');
 go({a:'gHero',v:'1'});assert.strictEqual(d.S.hero,'xm','next hero');
 assert(els.gterm.innerHTML.includes('觀測對象 02/02')&&els.gterm.innerHTML.includes('玄命')&&els.ghl.innerHTML===d.HEROES.xm.l,'updated in place');
 assert(!(KEY in st),'not saved yet');
 go({a:'gHero',v:'1'});assert.strictEqual(d.S.hero,'tz','wraps around');go({a:'gHero',v:'-1'});assert.strictEqual(d.S.hero,'xm','prev wraps');
 go({a:'gStep',v:'name'});go({a:'gSkip'});go({a:'gEnter'});
 assert.strictEqual(JSON.parse(st[KEY]).hero,'xm','saved on enter');
 // 小人與臉上特效座標跟著主角
 assert(d.rmImg('px-tz').src==='img/px-xm.webp'&&d.rmImg('px-tz-bath').src==='img/px-xm-bath.webp'&&d.rmImg('px-tz-act').src==='img/px-xm-act.webp'&&d.rmImg('room-dongfu').src==='img/room-dongfu.webp','sprite swap');
 assert(d.HOF().f===1&&d.HOF().y===2,'face offset');
 go({tab:'char'});assert(els.panel.innerHTML.includes('img/xm-child.webp'),'xm picture');}
// 2. 舊存檔沒有 hero、亂填的 hero：都當天尊
{const {d}=load({});
 const o=JSON.parse(JSON.stringify(d.S));delete o.hero;assert.strictEqual(d.normalize(o).hero,'tz','old save');
 o.hero='zzz';assert.strictEqual(d.normalize(o).hero,'tz','bad hero');o.hero='xm';assert.strictEqual(d.normalize(o).hero,'xm','xm kept');
 d.S.hero='tz';assert(d.rmImg('px-tz').src==='img/px-tz.webp'&&d.HOF().f===0,'tianzun unchanged');}
for(const f of ['px-xm','px-xm-bath','px-tz-act','px-xm-act','xm-child'])assert(fs.existsSync(path.join(__dirname,'..','img',f+'.webp')),f);
console.log('hero ok');
