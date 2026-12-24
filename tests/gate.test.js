const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
// load the game with a given localStorage; returns helpers
function load(store){
  const els={};let clk;global.window={__TEST:1,addEventListener(){}};
  global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
  global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
  global.sessionStorage={getItem:()=>null,setItem(){},removeItem(){}};global.setInterval=()=>{};
  eval(js);const d=window.__dbg;return {d,els,go:x=>clk({target:{closest:()=>({dataset:x})}})};
}
const KEY='wendao_dongfu_v1';
// 1. no save: first gate opens and nothing is saved until 進入洞府
{const st={},{d,els,go}=load(st);
 assert(d.gate&&d.gate.k==='first'&&d.gate.st==='intro','first gate');
 assert(els.gate.innerHTML.includes('踏入仙途')&&els.gate.innerHTML.includes('已有存檔？匯入進度'),'intro screen');
 d.advance(1000);go({tab:'set'});assert(!(KEY in st),'no save while on the first gate');
 go({a:'gStep',v:'name'});assert(els.gate.innerHTML.includes('取個道號')&&els.gate.innerHTML.includes('id="gnick"'),'name step');
 els.gnick={value:'墨塵超級長的名字啊啊'};go({a:'gTtl',v:'3'});assert(d.gate.nick==='墨塵超級長的名字'&&d.gate.ttl===3,'nick cut to 8');
 assert(els.gate.innerHTML.includes('aria-pressed="true" data-raw>凡人墨塵超級長的名字修仙傳'),'chip picked');
 els.gnick={value:'墨塵'};go({a:'gBegin'});assert(d.S.nick==='墨塵'&&d.S.ttl===3&&d.gate.st==='done','begin sets name');
 assert(els.gate.innerHTML.includes('凡人墨塵修仙傳')&&els.gate.innerHTML.includes('進入洞府'),'done screen');
 go({a:'gEnter'});assert(d.gate===null&&els.gate.innerHTML===''&&JSON.parse(st[KEY]).nick==='墨塵','enter saves');}
// 2. skip the name
{const st={},{d,go}=load(st);go({a:'gStep',v:'name'});go({a:'gSkip'});assert(!d.S.nick&&d.gate.st==='done','skip');}
// 3. import: bad text shows an error, good text closes the gate
{const st={},{d,els,go}=load(st);go({a:'gStep',v:'imp'});assert(els.gate.innerHTML.includes('匯入存檔')&&els.gate.innerHTML.includes('id="gimp"'),'import sheet');
 els.gimp={value:'亂打'};go({a:'gImport'});assert(d.gate&&d.gate.err&&els.gate.innerHTML.includes('存檔文字無法辨識'),'bad import');
 const o=JSON.parse(JSON.stringify(d.S));o.xp.meditate=12345;o.nick='韓立';o.ttl=2;o.t=Date.now();
 els.gimp={value:Buffer.from(JSON.stringify(o),'utf8').toString('base64')};go({a:'gImport'});
 assert(d.gate===null&&d.S.nick==='韓立'&&d.S.xp.meditate===12345&&JSON.parse(st[KEY]).nick==='韓立','good import');}
// 4. back after >= 8h: back gate with save summary and gains; under 8h keeps the old modal
const old=n=>{const st={},{d}=load(st);d.S.nick='墨塵';d.S.ttl=1;d.S.t=Date.now()-n;return JSON.stringify(d.S);};
{const st={[KEY]:old(30*3600e3)},{d,els,go}=load(st);
 assert(d.gate&&d.gate.k==='back'&&d.gate.ms>=30*3600e3-1000,'back gate');
 const h=els.gate.innerHTML;assert(h.includes('墨塵</span>，出關了')&&h.includes('你閉關了 1 天 6 小時')&&h.includes('唯一存檔')&&h.includes('數值修仙傳之墨塵傳說'),'summary '+h.slice(0,300));
 assert(h.includes('上次上線')&&h.includes('離線收益最多結算 12 小時，多出的 18 小時 0 分鐘 沒有計入'),'cap note');
 assert(!els.modal||els.modal.innerHTML==='','no old modal');
 go({a:'gSheet',v:'exp'});assert(els.gate.innerHTML.includes('id="gexp"'),'export sheet');
 go({a:'gSheet',v:'rst'});assert(els.gate.innerHTML.includes('刪除存檔，重新開始？')&&els.gate.innerHTML.includes('先匯出存檔'),'reset sheet');
 go({a:'gSheet',v:''});go({a:'gEnter'});assert(d.gate===null&&els.gate.innerHTML==='','enter');}
{const st={[KEY]:old(110*60e3)},{d,els}=load(st);assert(d.gate===null&&els.modal.innerHTML.includes('閉關歸來'),'under 2h keeps modal');}
{const st={[KEY]:old(3*3600e3)},{d,els}=load(st);assert(d.gate&&d.gate.k==='back','2h+ opens the gate');const h=els.gate.innerHTML;
 assert(h.includes('已結算 3 小時 0 分鐘')&&!h.includes('沒有計入'),'3h settled in full '+h.match(/已結算[^<]*/));}
// 4b. no 道號: called 無名天尊 (greeting, title chips, settings); the save keeps no nick
{const st={[KEY]:(()=>{const s2={},{d}=load(s2);d.S.t=Date.now()-5*3600e3;return JSON.stringify(d.S);})()},{d,els,go}=load(st);
 assert(els.gate.innerHTML.includes('無名天尊</span>，出關了')&&!d.S.nick,'no-name greeting');
 go({a:'gEnter'});go({tab:'set'});assert(els.panel.innerHTML.includes('data-raw>無名天尊</span>'),'settings shows 無名天尊');}
{const st={},{els,go}=load(st);go({a:'gStep',v:'name'});assert(els.gate.innerHTML.includes('data-raw>數值修仙傳之無名天尊傳說<'),'chip placeholder');}
// 5. reset from the back gate needs the fixed code 2887, then deletes the save and opens the first gate
{const st={[KEY]:old(10*3600e3)},{d,els,go}=load(st);go({a:'gSheet',v:'rst'});
 assert(els.gate.innerHTML.includes('id="grst"')&&els.gate.innerHTML.includes('輸入 2887 確認刪除'),'code field on the reset sheet');
 go({a:'gReset'});assert(KEY in st&&d.gate.k==='back'&&els.gate.innerHTML.includes('確認碼不對'),'no code: nothing deleted');
 els.grst.value='1234';go({a:'gReset'});assert(KEY in st&&d.gate.k==='back','wrong code: nothing deleted');
 go({a:'gSheet',v:''});go({a:'gSheet',v:'rst'});assert(!els.gate.innerHTML.includes('確認碼不對'),'reopening clears the error');
 els.grst.value=' 2887 ';go({a:'gReset'});
 assert(!(KEY in st)&&d.gate.k==='first'&&!d.S.nick,'reset');}
// 5b. settings 重新開始 needs 2887 typed in, then deletes the save and opens the first gate; nothing saved until 進入洞府
{const st={[KEY]:old(30*60e3)},{d,els,go}=load(st);d.S.nick='墨塵';go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});
 assert(els.panel.innerHTML.includes('id="rstCode"')&&els.panel.innerHTML.includes('輸入 2887，再選下面其中一個。'),'code field in settings');
 go({a:'reset'});assert(KEY in st&&!d.gate&&els.panel.innerHTML.includes('確認碼不對'),'no code: only warns');
 els.rstCode.value='2888';go({a:'reset'});go({a:'reset'});assert(KEY in st&&!d.gate,'wrong code twice: still nothing deleted');
 els.rstCode.value='2887';go({a:'reset'});assert(!(KEY in st)&&d.gate&&d.gate.k==='first'&&d.gate.st==='intro'&&!d.S.nick,'settings reset opens gate');
 go({tab:'set'});assert(!(KEY in st),'no save before 進入洞府');go({a:'gStep',v:'name'});go({a:'gSkip'});go({a:'gEnter'});assert(KEY in st&&d.gate===null,'enter saves');}
// 6. English: gate text translated (the page translates on innerHTML; the fake DOM does not, so call trEN)
{const st={ii_lang:'en'},{d,els}=load(st);const h=d.trEN(els.gate.innerHTML);
 assert(h.includes('<h1>Idle Immortal</h1>')&&h.includes('>Begin<')&&h.includes('Have a save? Import it'),'en '+h.slice(0,400));}
console.log('gate ok');
