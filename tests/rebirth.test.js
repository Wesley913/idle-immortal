// 神通轉世（0.05.26）：新局沒有神通，神通分頁灰掉；每一世踏入元嬰期（0.06.43 起；原本化神期），依 貪狼→祿存→廉貞→破軍→巨門→文曲→武曲 醒一道；
// 修到煉虛期（0.06.43 起；原本大乘期）再重新開始（輸入 2887），已醒的神通帶著轉世，其餘歸零；還沒到煉虛期就重新開始，神通一併散去（0.05.27）；轉世途中關掉或換語言也不會弄丟；舊存檔七道全有
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const KEY='wendao_dongfu_v1',RB=KEY+'_rb',ORD=['tl','lz','wq','sf','jm','lc','wk'];
function load(store){
  const els={};let clk;global.window={__TEST:1,addEventListener(){}};
  global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
  global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
  global.sessionStorage={getItem:()=>null,setItem(){},removeItem(){}};global.setInterval=()=>{};
  eval(js);const d=window.__dbg;return {d,els,go:x=>clk({target:{closest:()=>({dataset:x})}})};
}
const all=els=>Object.values(els).map(e=>e.innerHTML).join('\n');
// 把存檔推到金丹期十層，突破進元嬰期
function toYuanying(d){const S=d.S;S.realm=2;S.layer=10;S.qi=1e15;S.xp.meditate=1e9;S.xp.vit=1e9;S.hp=d.maxHp();d.mats();
  const R=Math.random;Math.random=()=>0;d.breakthrough();Math.random=R;assert(S.realm===3,'reached 元嬰 '+S.realm);}
// 1. 新局：沒有神通，分頁灰掉、點了只提示；開關與計量表都不動
{const st={},{d,els,go}=load(st),S=d.S;go({a:'gEnter'});
 assert.deepStrictEqual(S.so,[],'new game owns none');
 go({tab:'meditate'});const h=all(els);
 assert(h.includes('data-a="mnT" data-g="修煉"'),'starts on 修煉');
 go({a:'sub',sk:'meditate',g:'神通'});assert(!all(els).includes('data-i="shtl"'),'cannot open the tab');
 S.ul.market=1;S.ul.combat=1;for(const k of ['tl','jm','sf'])go({a:'sh',i:k});assert(!S.sh.tl&&!S.sh.jm&&!S.sh.sf,'switches stay off');
 S.sh.tl=1;S.sh.sf=1;S.stones=1000;d.advance(3*3600000);assert(S.stones===1000&&!S.sh.lc&&!S.sh.wk,'nothing ticks before awakening');
 assert(!d.sfOn||!d.sfOn(),'破軍 not on');S.sh.tl=0;S.sh.sf=0;
 // 2. 煉氣～金丹不覺醒；踏入元嬰期醒「貪狼」，日誌記一筆，只醒一次
 S.realm=1;S.layer=10;S.qi=1e15;S.xp.meditate=1e9;S.hp=d.maxHp();d.mats();{const R=Math.random;Math.random=()=>0;d.breakthrough();Math.random=R;}
 assert(S.realm===2&&!S.so.length,'金丹 no art');
 toYuanying(d);assert.deepStrictEqual(S.so,['tl'],'元嬰 wakes 貪狼');assert(S.sa===1,'this life used');
 assert(S.log.some(e=>e.m==='元嬰初成，北斗應感，神通覺醒：貪狼'),'logged');
 S.realm=2;S.layer=10;toYuanying(d);assert.deepStrictEqual(S.so,['tl'],'only one per life');
 go({tab:'meditate'});go({a:'sub',sk:'meditate',g:'神通'});const p=all(els);
 assert(p.includes('data-i="shtl"')&&!/data-i="sh(jm|lc|sf)"/.test(p),'only 貪狼 shown');
 assert(p.includes('北斗七星')&&/1 \/ 7/.test(p)&&p.includes('此世已醒一星'),'count and next');
 go({a:'sh',i:'tl'});assert(S.sh.tl===1,'貪狼 works');go({a:'sh',i:'tl'});
 assert(p.includes('修到煉虛期再轉世'),'page says 煉虛期');
 // 3. 煉虛期重新開始（2887）＝轉世：神通帶著，其餘歸零；進洞府前關掉也不丟
 go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});assert(all(els).includes('帶走 0 道神通（這一世新醒的 1 道要修到煉虛期'),'settings warns before 煉虛');
 S.realm=5;S.layer=1;S.stones=999;S.xp.meditate=5;go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});assert(all(els).includes('帶走 1 道神通</li>'),'settings says rebirth');
 els.rstCode={value:'2887'};go({a:'reset'});go({a:'rbGo'});
 assert(d.gate&&d.gate.k==='first','back to opening');assert.deepStrictEqual(d.S.so,['tl'],'arts kept');
 assert(d.S.realm===0&&d.S.stones===0&&!d.S.sa&&d.S.xp.meditate===0&&!d.S.ul.market,'rest reset');assert(!(KEY in st)&&JSON.parse(st[RB]).so[0]==='tl','pending kept aside');
 // reload while still on the opening page (closing the app, switching language)
 const r=load(st);assert(r.d.gate&&r.d.gate.k==='first'&&r.d.S.so.join()==='tl','reload keeps arts');
 r.go({a:'gEnter'});assert(JSON.parse(st[KEY]).so.join()==='tl'&&!(RB in st),'saved, pending cleared');
 // 4. 第二世：元嬰期醒「祿存」
 toYuanying(r.d);assert.deepStrictEqual(r.d.S.so,['tl','lz'],'2nd life wakes 祿存');}
// 5. 依序醒滿七道，第七道之後不再醒
{const st={},{d,go}=load(st);go({a:'gEnter'});
 for(let i=0;i<7;i++){toYuanying(d);assert.strictEqual(d.S.so[i],ORD[i],'order '+i);d.S.sa=0;}
 toYuanying(d);assert.strictEqual(d.S.so.length,7,'stops at seven');}
// 6. 舊存檔（沒有 so）七道全有、照常運作；重新開始也帶著七道
{const st={},{d,els,go}=load(st);go({a:'gEnter'});const o=JSON.parse(JSON.stringify(d.S));delete o.so;delete o.sa;o.realm=1;o.t=Date.now();
 st[KEY]=JSON.stringify(o);const r=load(st);r.go({a:'gEnter'});assert.deepStrictEqual(r.d.S.so,ORD,'old save owns all');
 r.go({tab:'meditate'});r.go({a:'sub',sk:'meditate',g:'神通'});const p=all(r.els);assert(p.includes('data-i="shtl"')&&p.includes('data-i="shsf"')&&p.includes('七星俱醒'),'all shown');
 const n=r.d.normalize(Object.assign({},o,{so:['wk','tl','zz']}));assert.deepStrictEqual(n.so,['tl','wk'],'unknown keys dropped');
 r.go({tab:'set'});r.go({a:'sub',sk:'set',g:'存檔'});r.els.rstCode={value:'1234'};r.go({a:'reset'});r.go({a:'rbGo'});assert(r.d.S.realm===1,'wrong code keeps the save');
 r.d.S.realm=5;r.els.rstCode={value:'2887'};r.go({a:'reset'});r.go({a:'rbGo'});assert.deepStrictEqual(r.d.S.so,ORD,'rebirth at 煉虛 keeps all seven');
 assert(JSON.parse(st[KEY+'_bak']).some(b=>b.w==='rst'),'backup before reset');
 // 遺忘前程：神通一併散去，也不留到下一局（前世帶來的繼承規則見 rbchoice.test.js）
 r.go({a:'gEnter'});r.d.S.realm=4;r.d.S.layer=10;r.go({tab:'set'});r.go({a:'sub',sk:'set',g:'存檔'});r.els.rstCode={value:'2887'};r.go({a:'reset',v:'drop'});r.go({a:'rbGo'});
 assert(!r.d.S.so.length&&!(RB in st),'遺忘前程 loses the arts');const q=load(st);assert(!q.d.S.so.length,'still none after reload');}
// 7. 開場頁的刪除視窗寫明轉世；沒有神通時照舊
{const st={},{d,els,go}=load(st);go({a:'gEnter'});d.S.so=['tl','lz'];d.S.realm=5;d.S.sa=1;d.S.t=Date.now()-3*3600e3;st[KEY]=JSON.stringify(d.S);
 const r=load(st);assert(r.d.gate&&r.d.gate.k==='back','back gate');r.go({a:'gSheet',v:'rst'});assert(r.els.gate.innerHTML.includes('已醒的神通（2 / 7）帶著轉世'),'gate sheet says rebirth');
 r.els.grst={value:'2887'};r.go({a:'gReset'});r.go({a:'rbGo'});assert.deepStrictEqual(r.d.S.so,['tl','lz'],'gate reset keeps arts');
 {const st3={},a=load(st3);a.go({a:'gEnter'});a.d.S.so=['tl'];a.d.S.realm=4;a.d.S.sa=1;a.d.S.t=Date.now()-3*3600e3;st3[KEY]=JSON.stringify(a.d.S);const b=load(st3);b.go({a:'gSheet',v:'rst'});
  assert(b.els.gate.innerHTML.includes('尚未修到煉虛期：已醒的神通（1 / 7）會一併散去')&&!b.els.gate.innerHTML.includes('）帶著轉世'),'gate sheet warns before 煉虛');
  b.els.grst={value:'2887'};b.go({a:'gReset'});b.go({a:'rbGo'});assert(!b.d.S.so.length,'gate reset below 煉虛 loses arts');}
 const st2={},a=load(st2);a.go({a:'gEnter'});a.d.S.t=Date.now()-3*3600e3;st2[KEY]=JSON.stringify(a.d.S);const b=load(st2);b.go({a:'gSheet',v:'rst'});
 assert(!b.els.gate.innerHTML.includes('神通（')&&b.els.gate.innerHTML.includes('帶著轉世：神遊 Rank'),'no arts: only 神遊 Rank (0.07.60)');b.els.grst={value:'2887'};b.go({a:'gReset'});b.go({a:'rbGo'});assert(!JSON.parse(st2[RB]).so.length&&!b.d.S.so.length,'no arts carried');}
console.log('rebirth ok');
