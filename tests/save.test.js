// 存檔保護：讀不出來不開新局蓋檔、自動備份、匯入／重新開始前備份、從備份還原、寫入失敗提示
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
function load(store,opt){
  opt=opt||{};const els={};let clk;global.window={__TEST:1,addEventListener(){}};
  global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
  global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{if(opt.full&&opt.full(k,store))throw new Error('QuotaExceededError');store[k]=String(v)},removeItem:k=>{delete store[k]}};
  global.sessionStorage={getItem:()=>null,setItem(){},removeItem(){}};global.setInterval=()=>{};
  eval(js);const d=window.__dbg;return {d,els,go:x=>clk({target:{closest:()=>({dataset:x})}})};
}
const KEY='wendao_dongfu_v1',BK=KEY+'_bak',BAD=KEY+'_bad';
const bak=st=>JSON.parse(st[BK]||'[]');
// a save in progress (entered the game) and its text
function game(nick,qi){const st={},{d,go}=load(st);go({a:'gStep',v:'name'});d.S.nick=nick;go({a:'gSkip'});d.S.nick=nick;go({a:'gEnter'});d.S.qi=qi;d.save();return st[KEY];}
const A=game('墨塵',111),B=game('韓立',222);

// 1. 版本更新前：舊存檔（沒有 gv）一載入就留一份「版本更新前」備份；自動備份每小時一份
{const old=(o=>{delete o.gv;return JSON.stringify(o);})(JSON.parse(A));assert(JSON.parse(A).gv,'saves carry gv');
 const st={[KEY]:old},{d}=load(st);const b=bak(st);
 assert(b.some(x=>x.w==='ver'&&x.r===old),'ver backup of the save as it was');
 assert(d.S.nick==='墨塵'&&d.S.qi===111,'loaded');
 d.save();assert(JSON.parse(st[KEY]).gv===d.VERSION,'save records the game version');
 assert(bak(st).filter(x=>x.w==='auto').length===1,'first save makes an auto backup');
 d.save();assert(bak(st).filter(x=>x.w==='auto').length===1,'not again within the hour');
 const st2={[KEY]:st[KEY],[BK]:st[BK]};load(st2);assert(!bak(st2).some(x=>x.w==='ver'&&x.r===st[KEY]),'same version: no new ver backup');}

// 2. 主存檔壞掉、有備份：改讀備份，原文另存，不開新局
{const st={[KEY]:'{"xp":{"meditate":1},壞掉',[BK]:JSON.stringify([{t:Date.now()-5e3,w:'auto',r:B}])},{d,els}=load(st);
 assert(!d.gate&&d.S.nick==='韓立'&&d.S.qi===222,'loaded the backup');
 assert(st[BAD]==='{"xp":{"meditate":1},壞掉','bad text kept');
 assert(d.S.log.some(x=>x.m.startsWith('主存檔讀不出來，已改用備份')),'told in the log');}

// 3. 主存檔壞掉、沒有備份：開「存檔讀不出來」頁，存檔不被覆蓋；另開新局後舊原文仍在
{const raw='not json';const st={[KEY]:raw},{d,els,go}=load(st);
 assert(d.gate&&d.gate.k==='bad','bad gate');
 const h=els.gate.innerHTML;assert(h.includes('存檔讀不出來')&&h.includes('複製存檔原文')&&h.includes('另開新局')&&h.includes('not json'),'bad screen');
 d.advance(60e3);d.save();assert(st[KEY]===raw,'save not overwritten while on the bad gate');
 go({a:'gBadNew'});assert(d.gate.k==='first'&&st[KEY]===raw,'new game goes to the first gate, nothing saved yet');
 go({a:'gStep',v:'name'});go({a:'gSkip'});go({a:'gEnter'});
 assert(d.gate===null&&JSON.parse(st[KEY]).xp&&st[BAD]===raw,'entering saves the new game; the old text stays');
 go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});assert(els.panel.innerHTML.includes('讀不出來的舊存檔')&&els.panel.innerHTML.includes('複製舊存檔原文'),'settings offers the old text');}

// 3b. 存檔轉換程式出錯（normalize 丟例外）也算讀不出來
{const raw=JSON.stringify({xp:{},bs:{0:null}});const st={[KEY]:raw},{d}=load(st);// 首領紀錄是 null：舊存檔轉換會丟例外
 assert(d.gate&&d.gate.k==='bad'&&st[KEY]===raw&&st[BAD]===raw,'conversion error counts as unreadable');}

// 4. 設定匯入前留一份備份；設定頁還原要按兩次
{const st={[KEY]:A},{d,els,go}=load(st);go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});
 const o=JSON.parse(B);els.imp={value:Buffer.from(JSON.stringify(o),'utf8').toString('base64')};go({a:'import'});
 assert(d.S.nick==='韓立','imported');const ib=bak(st).find(x=>x.w==='imp');assert(ib&&JSON.parse(ib.r).nick==='墨塵','import backup holds the old game');
 const i=bak(st).findIndex(x=>x.w==='imp');
 go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});assert(els.panel.innerHTML.includes('自動備份')&&els.panel.innerHTML.includes('匯入前'),'backup card');
 go({a:'bakUse',i:String(i)});assert(d.S.nick==='韓立'&&els.panel.innerHTML.includes('再按一次確認還原'),'first press only asks');
 go({a:'bakUse',i:String(i)});assert(d.S.nick==='墨塵'&&JSON.parse(st[KEY]).nick==='墨塵','restored');
 assert(bak(st).some(x=>x.w==='rcv'&&JSON.parse(x.r).nick==='韓立'),'restore keeps a before-restore backup');}

// 5. 重新開始前留備份；開場頁有「從備份還原」，一按就接著玩
{const st={[KEY]:A},{d,els,go}=load(st);go({a:'reset'});go({a:'rbGo'});assert(KEY in st&&!bak(st).some(x=>x.w==='rst'),'no code: no reset');els.rstCode.value='2887';go({a:'reset'});go({a:'rbGo'});
 assert(!(KEY in st)&&d.gate.k==='first','reset');const rb=bak(st).find(x=>x.w==='rst');assert(rb&&JSON.parse(rb.r).nick==='墨塵','reset backup');
 assert(els.gate.innerHTML.includes('從備份還原'),'restore link on the start screen');
 go({a:'gStep',v:'bak'});assert(els.gate.innerHTML.includes('重新開始前')&&els.gate.innerHTML.includes('data-a="gBak"'),'backup sheet');
 const i=bak(st).findIndex(x=>x.w==='rst');go({a:'gBak',i:String(i)});
 assert(d.gate===null&&d.S.nick==='墨塵'&&JSON.parse(st[KEY]).nick==='墨塵','restored from the start screen');}
{const st={},{els}=load(st);assert(!els.gate.innerHTML.includes('從備份還原'),'no link without backups');}

// 6. 備份份數：自動最多 2 份、事前最多 2 份
{const st={[KEY]:A},{d}=load(st);for(let k=0;k<5;k++){d.bakPush('{"xp":{},"n":'+k+'}','auto');d.bakPush('{"xp":{},"m":'+k+'}','imp');}
 const b=bak(st);assert(b.filter(x=>x.w==='auto').length===2&&b.filter(x=>x.w!=='auto').length===2,'kept '+b.map(x=>x.w));}

// 7. 寫入失敗：提示一次；空間不夠時先讓出備份
{const st={[KEY]:A},{d}=load(st,{full:k=>k===KEY});d.save();d.save();
 assert(d.S.log.filter(x=>x.m.startsWith('存檔寫不進這台裝置')).length===1,'warned once');}
{let n=0;const st={[KEY]:A},{d}=load(st,{full:(k,s)=>k===KEY&&BK in s});d.S.qi=999;d.save();
 assert(JSON.parse(st[KEY]).qi===999&&!d.S.log.some(x=>x.m.startsWith('存檔寫不進')),'backups dropped so the save fits');}
// 8. 開兩個分頁：後開的接手，先開的不再存檔並暫停；在舊的那頁按「改在這裡玩」會重新載入接手
{const st={[KEY]:A},a=load(st);a.d.save();assert(!a.d.gate,'one tab: nothing to say');
 const b=load(st);b.d.S.qi=777;b.d.save();assert(!b.d.gate&&JSON.parse(st[KEY]).qi===777,'the newer tab saves');
 a.d.S.qi=5;a.d.save();assert(JSON.parse(st[KEY]).qi===777,'the older tab must not overwrite');
 assert(a.d.gate&&a.d.gate.k==='other','older tab paused');
 b.d.S.qi=778;b.d.save();assert(JSON.parse(st[KEY]).qi===778&&!b.d.gate,'the newer tab keeps saving');}
// 空間滿到連分頁記號都寫不進去：不能誤判成別的分頁
{const st={[KEY]:A,[KEY+'_tab']:'old'},{d}=load(st,{full:k=>k===KEY+'_tab'});d.S.qi=9;d.save();
 assert(!d.gate&&JSON.parse(st[KEY]).qi===9,'no false alarm when the tab mark cannot be written');}
console.log('save ok');
