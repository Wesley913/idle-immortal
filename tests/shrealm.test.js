// 0.06.43 神通覺醒改在元嬰期、這一世新醒的神通修到煉虛期就帶得走（Wesley：「神通覺醒改為元嬰期，帶走新繼承改在 虛期」）
// 舊存檔已在元嬰期以上、這一世還沒覺醒的，載入就醒一道；已醒過的不重複；鎖住的神通分頁標元嬰期；英文跟著改
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const KEY='wendao_dongfu_v1';
function load(store){
  const els={};let clk;global.window={__TEST:1,addEventListener(){}};
  global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},value:'',querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
  global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
  global.sessionStorage={getItem:()=>null,setItem(){},removeItem(){}};global.setInterval=()=>{};
  eval(js);const d=window.__dbg;return {d,els,go:x=>clk({target:{closest:()=>({dataset:x})}})};
}
const save=(st,f)=>{const a=load(st);a.go({a:'gEnter'});f(a.d.S);a.d.S.t=Date.now();st[KEY]=JSON.stringify(a.d.S);return load(st);};
// 1. 鎖住的神通分頁標「元嬰期」
{const st={},{d,go}=load(st);go({a:'gEnter'});d.S.so=[];const g=d.mnList('meditate').find(s=>s.g==='神通');assert.strictEqual(g.need,'元嬰期','locked tab names 元嬰期');}
// 2. 舊存檔：元嬰期、這一世還沒醒（舊規則要到化神期）→ 載入就醒下一道
{const st={},r=save(st,S=>{S.realm=3;S.layer=4;S.so=['tl'];S.so0=['tl'];S.sa=0;});
 assert.deepStrictEqual(r.d.S.so,['tl','lz'],'old save at 元嬰 wakes on load');assert(r.d.S.sa===1,'marked this life');
 assert(r.d.S.log.some(e=>e.m==='元嬰初成，北斗應感，神通覺醒：祿存'),'logged');}
// 3. 舊存檔：化神期、這一世已經醒過 → 不重複；金丹期 → 不醒
{const st={},r=save(st,S=>{S.realm=4;S.so=['tl'];S.so0=[];S.sa=1;});assert.deepStrictEqual(r.d.S.so,['tl'],'already awakened: no second');}
{const st={},r=save(st,S=>{S.realm=2;S.layer=10;S.so=['tl'];S.so0=['tl'];S.sa=0;});assert.deepStrictEqual(r.d.S.so,['tl'],'金丹 not yet');}
// 4. 化神期：這一世新醒的帶不走、還差 1 次；煉虛期一層：全部帶得走
{const st={},{d,els,go}=load(st);go({a:'gEnter'});const S=d.S;S.so=['tl','lz'];S.so0=['tl'];S.realm=4;S.layer=10;go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});
 assert(els.panel.innerHTML.includes('帶走 1 道神通')&&els.panel.innerHTML.includes('要修到煉虛期'),'化神 keeps past only');
 els.rstCode={value:'2887'};go({a:'reset',v:'keep'});assert(els.modal.innerHTML.includes('離煉虛期還差 <span class="num">1</span>'),'one realm away');go({a:'closeModal'});
 S.realm=5;S.layer=1;go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});assert(els.panel.innerHTML.includes('帶走 2 道神通'),'煉虛 keeps all');}
// 5. 神通頁說明與英文
{const st={},{d,els,go}=load(st);go({a:'gEnter'});d.S.so=['tl'];d.S.sa=0;go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'神通'});
 const p=Object.values(els).map(e=>e.innerHTML).join('');assert(p.includes('踏入元嬰期時，北斗再醒一星。')&&p.includes('修到煉虛期再轉世'),'page text');
 const t=d.trEN;assert.strictEqual(t('元嬰初成，北斗應感，神通覺醒：'),'Your Nascent Soul takes form and the Dipper answers. Star Art awakened: ');
 assert.strictEqual(t('修到煉虛期再轉世，已醒的神通方能帶走。'),'Reach Void Refining before rebirth, or your awakened Star Arts are lost.');
 assert.strictEqual(t('踏入元嬰期時，北斗再醒一星。'),'Reach Nascent Soul and another star of the Dipper wakes. ');}
console.log('ok shrealm');
