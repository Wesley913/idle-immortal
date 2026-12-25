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
 go({a:'gReset'});go({a:'rbGo'});assert(KEY in st&&d.gate.k==='back'&&els.gate.innerHTML.includes('確認碼不對'),'no code: nothing deleted');
 els.grst.value='1234';go({a:'gReset'});go({a:'rbGo'});assert(KEY in st&&d.gate.k==='back','wrong code: nothing deleted');
 go({a:'gSheet',v:''});go({a:'gSheet',v:'rst'});assert(!els.gate.innerHTML.includes('確認碼不對'),'reopening clears the error');
 els.grst.value=' 2887 ';go({a:'gReset'});go({a:'rbGo'});
 assert(!(KEY in st)&&d.gate.k==='first'&&!d.S.nick,'reset');}
// 5b. settings 重新開始 needs 2887 typed in, then deletes the save and opens the first gate; nothing saved until 進入洞府
{const st={[KEY]:old(30*60e3)},{d,els,go}=load(st);d.S.nick='墨塵';go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});
 assert(els.panel.innerHTML.includes('id="rstCode"')&&els.panel.innerHTML.includes('輸入 2887，再選下面其中一個。'),'code field in settings');
 go({a:'reset'});go({a:'rbGo'});assert(KEY in st&&!d.gate&&els.panel.innerHTML.includes('確認碼不對'),'no code: only warns');
 els.rstCode.value='2888';go({a:'reset'});go({a:'rbGo'});go({a:'reset'});go({a:'rbGo'});assert(KEY in st&&!d.gate,'wrong code twice: still nothing deleted');
 els.rstCode.value='2887';go({a:'reset'});go({a:'rbGo'});assert(!(KEY in st)&&d.gate&&d.gate.k==='first'&&d.gate.st==='intro'&&!d.S.nick,'settings reset opens gate');
 go({tab:'set'});assert(!(KEY in st),'no save before 進入洞府');go({a:'gStep',v:'name'});go({a:'gSkip'});go({a:'gEnter'});assert(KEY in st&&d.gate===null,'enter saves');}
// 5c. 重新開始前的對話（v0.07.99）：確認碼對了先聽角色說一句，存檔不動；取消回到原處，按「重新來過」才重來。設定頁和開場頁都要問；照目前樣貌、有沒有東西可帶走說不同的話
{for(const hero of ['tz','xm'])for(const [r,l] of [[0,0],[5,1],[8,2]])for(const keep of [0,1])for(const gate of [0,1]){const st={ii_tour:'all',[KEY]:old(30*60e3)};let g=load(st);const {d,els,go}=g,S=d.S,ask=()=>{if(gate){d.gate={k:'back',li:[],ms:1,was:1,act:'',sh:'rst'};els.grst={value:'2887'};go({a:'gReset'});}else{go({tab:'set'});go({a:'sub',sk:'set',g:'存檔'});els.rstCode={value:'2887'};go({a:'reset'});}};
  if(d.gate)go({a:'gEnter'});go({a:'closeModal'});Object.assign(S,{hero:hero==='xm'?'xm':undefined,realm:r,look:null,so:[],so0:[],mx:{}});if(keep)Object.assign(S.pet,{cur:0,am:50,sy:60,ad:Date.now(),st:Date.now()});const tag=[hero,r,keep,gate].join();
  ask();assert(d.hr&&d.hr.rb&&KEY in st&&S.realm===r,'先問 '+tag);assert(d.RCL[hero][l][keep].includes(d.hr.raw),tag+d.hr.raw);assert(/data-a="hrX">再想想[^]*data-a="rbGo">重新來過/.test(els.hrb.innerHTML)&&!(els.hrsl||{}).innerHTML,'只有兩個選擇');
  go({a:'hrX'});assert(!d.hr&&KEY in st&&d.S.realm===r&&!!d.gate===!!gate,'取消什麼都沒變 '+tag);ask();assert(d.backStep()&&!d.hr&&KEY in st,'返回鍵也是取消');go({a:'rbGo'});assert(KEY in st&&d.S.realm===r,'沒在對話裡按不算');
  if(!gate){const t=st[KEY+'_tab'];ask();st[KEY+'_tab']='別的分頁';go({a:'rbGo'});assert(!d.hr&&KEY in st&&d.S.realm===r&&d.gate.k==='other','別的分頁接手了就不能動存檔');st[KEY+'_tab']=t;d.gate=null;}
  ask();go({a:'rbGo'});assert(!d.hr&&!(KEY in st)&&d.gate.k==='first'&&d.S.realm===0,'確認才重來 '+tag);}
 const {d}=load({}),all=[d.RCL.tz,d.RCL.xm].flat(3);assert.strictEqual(all.length,24);assert.strictEqual(new Set(all).size,24);for(const x of all)assert(!/[一-鿿]/.test(d.trEN(x)),x);}
// 6. English: gate text translated (the page translates on innerHTML; the fake DOM does not, so call trEN)
{const st={ii_lang:'en'},{d,els}=load(st);const h=d.trEN(els.gate.innerHTML);
 assert(h.includes('<h1>Idle Immortal</h1>')&&h.includes('>Begin<')&&h.includes('Have a save? Import it'),'en '+h.slice(0,400));}
// 新的一世（v0.07.99）：重新開始後進洞府，角色在靜室說一段；第一次玩、讀舊存檔都不說。沒帶東西來說第 0 組，有繼承就看前世最高到過幼年、少年、成年
{const start=g=>{g.go({a:'gStep',v:'name'});g.go({a:'gSkip'});g.go({a:'gEnter'});return g.d.hr?g.d.hr.raw:null;},TK={ii_tour:'all'};
 assert.strictEqual(start(load({...TK})),null,'第一次玩不說');{const g=load({});start(g);assert(!g.d.hr,'第一次玩先走引導');}
 for(const hero of ['tz','xm'])for(const [r,keep,n] of [[0,0,0],[8,0,0],[1,1,1],[5,1,2],[7,1,3]])for(const reload of [0,1]){const st={...TK};let g=load(st);start(g);const S=g.d.S;S.realm=r;S.layer=1;if(keep)S.pet=Object.assign(S.pet,{cur:0,am:50,sy:60,ad:Date.now(),st:Date.now()});
  g.d.resetToGate(!keep);if(reload)g=load(st);g.d.S.hero=hero;const t=start(g);assert(g.d.RBL[hero][n].includes(t),[hero,r,keep,reload,t].join());assert.strictEqual(g.d.S.realm,0);
  assert(new RegExp(hero==='xm'?'快按上面的 ✕':'先按上面的 ✕').test(g.els.hrb.innerHTML),'提醒關掉才開始');g.d.hrClose(1);assert(!g.d.hr);g.d.hrOpen();assert(!/上面的 ✕/.test(g.els.hrb.innerHTML),'之後自己進來就沒有');g.d.hrClose(1);const g2=load(st);g2.go({a:'gEnter'});assert(!g2.d.hr,'只在那一刻說一次');}
 const {d}=load({}),all=[...d.RBL.tz,...d.RBL.xm].flat();assert.strictEqual(all.length,24);assert.strictEqual(new Set(all).size,24);for(const x of all)assert(!/[一-鿿]/.test(d.trEN(x)),x);}
// 帶來的神通是關著的：重來後「修行」、選單和靜室的神通入口亮紅點，從哪裡點開都會熄；重來前停在神通頁也一樣；沒帶神通不亮（0.08.00）
for(const [so,g,how] of [[['tl'],'修煉','hr'],[['tl'],'神通','page'],[[],'修煉','']]){const st={ii_tour:'all'},{d,els,go}=load(st),K='meditate.神通',nav=()=>els.tabs.innerHTML.split('</button>')[0].includes('ndot');go({a:'gEnter'});
 d.S.so=so.slice();d.S.so0=so.slice();d.S.xp.meditate=1e6;if(so.length){go({tab:'meditate'});go({a:'sub',sk:'meditate',g});}go({tab:'set'});go({a:'rstKeepOk'});go({a:'rbGo'});for(const x of [{a:'gStep',v:'name'},{a:'gSkip'},{a:'gEnter'}])go(x);
 assert(d.hr);d.render();assert.strictEqual(!!(d.S.ng||{})[K],!!so.length,'亮紅點');assert.strictEqual(/data-i="sh"[^]*?ndot/.test(els.hrsl.innerHTML),!!so.length,'靜室');
 if(how==='hr'){go({a:'hrTab',i:'sh'});assert(!d.S.ng[K]&&!/ndot/.test(els.hrsl.innerHTML),'靜室點開就熄');d.hrClose(1);d.render();assert(!nav());continue;}
 d.hrClose(1);d.render();assert.strictEqual(nav(),!!so.length,'修行');assert(/data-g="修煉"/.test(els.panel.innerHTML),'落在修煉');
 if(how==='page'){go({a:'mnPg'});d.render();assert(!d.S.ng[K]&&!nav(),'點開神通頁就熄');}}
// 巨門要坊市、破軍要歷練開放才開得了：開放那一刻紅點再亮，點開就熄；沒帶那一道、或開放的是別的功能就不亮（0.08.01）
for(const [so,k,on] of [[['tl','jm'],'market',1],[['tl','sf'],'combat',1],[['tl'],'market',0],[['tl'],'combat',0],[['jm'],'combat',0],[['sf'],'market',0]]){const {d,els,go}=load({ii_tour:'all'}),S=d.S,K='meditate.神通';go({a:'gEnter'});
 Object.assign(S,{realm:3,layer:9,so:so.slice(),so0:so.slice(),sa:1,ng:{}});for(const u of ['gather','craft','market','codex','combat','vit','home','fate','hun','pet','farm'])S.ul[u]=true;delete S.ul[k];go({tab:'meditate'});d.advance(500);d.render();
 assert(S.ul[k],k+' 開放了');assert.strictEqual(!!S.ng[K],!!on,so+' '+k);d.advance(500);if(on){go({a:'mnPg'});d.render();assert(!S.ng[K],'點開就熄');d.advance(500);assert(!S.ng[K],'只亮一次');}}
console.log('gate ok');
