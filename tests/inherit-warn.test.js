// 0.06.12 繼承寫清楚：重新開始那張卡寫帶走幾道（0.07.61 起按鈕叫「繼承前世」）；煉虛期前有這一世新醒的神通時，按下先跳確認（列出散掉的神通、離煉虛期還差幾次突破），確定才重新開始；煉虛期以上照舊直接轉世（0.06.43 起由大乘期改為煉虛期）
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={},store={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},value:'',querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};global.sessionStorage={getItem:()=>null,setItem(){},removeItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}}),$=i=>document.getElementById(i);
const P=()=>$('panel').innerHTML,M=()=>$('modal').innerHTML;
const setup=(realm,so,so0)=>{if(d.gate)go({a:'gEnter'});const S=d.S;S.realm=realm;S.layer=1;S.so=so;S.so0=so0;S.stones=777;$('modal').innerHTML='';go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});};
// 1. 化神期一層、只有這一世新醒的「貪狼」：寫帶走 0 道；按下先確認，還沒重置
setup(4,['tl'],[]);assert(P().includes('帶走 0 道神通'),'button shows 0');
$('rstCode').value='2887';go({a:'reset',v:'keep'});go({a:'rbGo'});
assert(d.S.realm===4&&d.S.stones===777&&!d.gate,'not reset yet');
assert(M().includes('繼承前世？')&&M().includes('會散去：「貪狼」')&&M().includes('一道都帶不走')&&M().includes('化神期 一層')&&M().includes('尚未修到煉虛期')&&/還差 <span class="num">1<\/span> 次大境界突破/.test(M()),'dialog names lost art and the gap: '+M());
assert(M().includes('data-a="closeModal"')&&M().includes('data-a="rstKeepOk"'),'cancel and confirm');
// 取消：存檔不動
go({a:'closeModal'});assert(M()===''&&d.S.realm===4&&d.S.stones===777,'cancel keeps the save');
// 再按、確定：重新開始，一道都沒帶
$('rstCode').value='2887';go({a:'reset',v:'keep'});go({a:'rbGo'});go({a:'rstKeepOk'});go({a:'rbGo'});
assert(d.S.realm===0&&d.S.stones===0&&!d.S.so.length&&d.gate&&M()==='','confirmed: reset with nothing kept');
// 2. 前世帶來「貪狼」、這一世新醒「祿存」，金丹期：帶走 1 道，確認寫出帶走與散掉的各是哪道、還差 3 次
setup(2,['tl','lz'],['tl']);assert(P().includes('帶走 1 道神通'),'button shows 1');
$('rstCode').value='2887';go({a:'reset',v:'keep'});go({a:'rbGo'});
assert(M().includes('會散去：「祿存」')&&M().includes('可帶走：「貪狼」')&&M().includes('還差 <span class="num">3</span>'),'lists kept and lost');
go({a:'rstKeepOk'});go({a:'rbGo'});assert.deepStrictEqual(d.S.so,['tl'],'past-life art kept');
// 3. 確認碼不對：不跳確認
setup(4,['tl'],[]);$('rstCode').value='1111';go({a:'reset',v:'keep'});go({a:'rbGo'});assert(M()===''&&d.S.realm===4,'wrong code: no dialog');
// 4. 只有前世帶來的、沒有會散的：不跳確認，直接重新開始
setup(2,['tl'],['tl']);$('rstCode').value='2887';go({a:'reset',v:'keep'});go({a:'rbGo'});assert(M()===''&&d.S.realm===0&&d.S.so[0]==='tl','nothing lost: no dialog');
// 5. 煉虛期以上：不跳確認，全部帶走
setup(5,['tl','lz'],['tl']);assert(P().includes('帶走 2 道神通'),'button shows 2');
$('rstCode').value='2887';go({a:'reset',v:'keep'});go({a:'rbGo'});assert(M()===''&&d.S.realm===0,'煉虛: no dialog');assert.deepStrictEqual(d.S.so,['tl','lz'],'煉虛 keeps all');
// 6. 遺忘前程不跳這個確認
setup(4,['tl'],[]);$('rstCode').value='2887';go({a:'reset',v:'drop'});go({a:'rbGo'});assert(M()===''&&d.S.realm===0&&!d.S.so.length,'forget: no dialog');
console.log('ok inherit-warn');
