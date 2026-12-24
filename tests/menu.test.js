// 0.05.69 滑出選單：三層內容、解鎖條件、選了就開始、鎖住的分類
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={},on={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{on[t]=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>on.click({target:{closest:()=>({dataset:x})}}),nb=t=>on.click({target:{closest:()=>({dataset:{tab:t},classList:{contains:c=>c==='nb'}})}});
const M=()=>els.mnL.innerHTML,T=()=>els.tabs.innerHTML,isOn=t=>new RegExp('data-tab="'+t+'"[^>]*aria-expanded="true"').test(T()),text=h=>h.replace(/<[^>]+>/g,'|').replace(/\|+/g,'|');
// 新遊戲：鎖住的分類看得到條件，但不能進去
go({tab:'meditate'});assert(!isOn('meditate'),'plain tab change does not open');
for(const [n,w] of [['採集','煉氣期三層'],['煉製','煉氣期六層'],['歷練','築基期三層']])assert(T().includes('data-why="'+n+'：需要 '+w+'"'),n);
assert(!T().includes('data-tab="gather"'));
// 坊市、設定在上方快捷鈕，不在下方
assert(!T().includes('坊市')&&!T().includes('data-tab="set"')&&window.__dbg.moHtml().includes('data-tab="set"')&&!window.__dbg.moHtml().includes('data-tab="market"'));
nb('meditate');assert(isOn('meditate'));
const want={煉體:'築基期六層',液化淬體:'修行 Lv 15、築基期',神遊:'閒置累計 10 分鐘'};
for(const n in want)assert(M().includes('data-why="'+n+'：需要 '+want[n]+'"'),n+' '+want[n]);
assert(!M().includes('固化靈力')&&!M().includes('神通')&&M().includes('還有 2 個系統未解鎖'),'only the next locked one');
assert(/data-i="meditate\.0".*?<em[^>]*>靈氣 \+\d/.test(M())&&M().includes('Rank 1'),'key info on the row');
assert(M().includes('<details name="mn" ')&&!/<details[^>]* open>/.test(M()),'every system starts folded');
nb('meditate');assert(!isOn('meditate'),'tap again closes');
// 全開：選行動就開始、換到那個系統、收起
Object.assign(S.xp,{meditate:1e6,gather:1e5,craft:1e5,sword:1e4,vit:1e4});Object.assign(S.ul,{gather:1,craft:1,combat:1,vit:1,market:1,home:1,codex:1,farm:1,pet:1});S.realm=2;S.qi=1e5;S.hp=500;
nb('gather');for(const g of ['靈草','礦材','養殖','釣魚'])assert(text(M()).includes('|'+g+'|'),g);assert(!M().includes('混沌青蓮')&&/還有 \d+ 個項目未解鎖/.test(M()));
const ore=[...M().matchAll(/data-i="(gather\.\d+)"[^>]*><span>([^<]+)/g)].find(m=>m[2]==='凡鐵礦')[1];
go({a:'mnGo',i:ore});assert(S.act&&'gather.'+S.act.id===ore&&!isOn('gather'));assert(/data-a="mnT" data-g="礦材"/.test(els.panel.innerHTML),'page follows the pick');
// 材料不足：不開始、面板不關
S.inv={};nb('craft');go({a:'mnGo',i:'craft.0'});assert(S.act.sk==='gather'&&isOn('craft'),'failed start keeps the panel');
assert(!M().includes('煮咖啡')&&/class="short">[^<]* ×\d/.test(M()),'short materials are marked');
// 展開系統：後面的頁面一起換，存檔記住
on.toggle({target:{dataset:{n:'1'},open:true,offsetTop:0}});go({});assert(S.mo.craft&&els.panel.innerHTML.includes('data-a="mnT" data-g="'+S.mo.craft+'"'));
// 修煉：Tier 高的在上，未解鎖的在最後
nb('market');nb('meditate');assert.deepStrictEqual([...M().matchAll(/data-i="meditate\.(\d+)"/g)].map(m=>+m[1]),[2,1,0]);assert(M().indexOf('凝練元神：需要')>M().indexOf('data-i="meditate.0"'));nb('market');
// 頁面上的目前系統鈕打開同一個面板
go({tab:'craft'});assert(!isOn('craft'));go({a:'mnT',g:'x'});assert(isOn('craft'));assert.deepStrictEqual(d.normalize({rv:1,nv:2,ms:{},ng:'x'}).ng,{});
// 後期的系統在上面，未解鎖的在最後
{const names=()=>[...M().matchAll(/<summary[^>]*><svg.*?<\/svg><span>([^<]+)/g)].map(m=>m[1]).join(',');
 nb('market');nb('craft');assert.equal(names(),'烹飪,武器,靈物,法寶,丹藥');nb('gather');assert.equal(names(),'養殖,釣魚,礦材,靈草');
 nb('meditate');assert.equal(names(),'修煉,煉體,奇功');assert(M().indexOf('治療：需要')>M().indexOf('<span>奇功'));
 nb('combat');const i=n=>M().indexOf('<span>'+n+'<');assert(i('幽暗山谷')>=0&&i('幽暗山谷')<i('後山野林')&&M().indexOf('：需要')>i('後山野林'));nb('market');}
// 歷練只有一個系統，直接列區域；坊市、設定直接換頁
nb('combat');assert(isOn('combat')&&!M().includes('<details')&&M().includes('後山野林')&&/輕鬆|適中|危險/.test(M())&&(M().match(/需要 /g)||[]).length===2&&M().includes('個歷練區域未解鎖'));
nb('market');assert(!/aria-expanded="true"/.test(T()));
// 舊存檔、壞資料
assert.deepStrictEqual(d.normalize({rv:1,nv:2,ms:{}}).mo,{});assert.deepStrictEqual(d.normalize({rv:1,nv:2,ms:{},mo:[1]}).mo,{});
// 0.07.64 七顆功能鈕收進底部「更多」：開關、選了就換頁並收起、停在裡面的頁時「更多」亮著、裡面有事時亮紅點
{const mo=()=>(/<button class="(nb mo[^"]*)" data-a="moList" aria-expanded="(\w+)">([^]*?)<\/button>/.exec(T())),qb=t=>on.click({target:{closest:()=>({dataset:{tab:t},classList:{contains:c=>c==='qb'}})}});
S.nw={};go({tab:'meditate'});assert(mo()&&mo()[2]==='false'&&mo()[1]==='nb mo');
go({a:'moList'});assert.strictEqual(mo()[2],'true');for(const k of ['char','codex','bag','home','pet','market','set'])assert(M().includes('class="qb" data-tab="'+k+'"'),k);
qb('bag');assert(mo()[2]==='false'&&mo()[1]==='nb mo on'&&els.panel.innerHTML.includes('乾坤袋'),'opens the page and closes the panel');
go({a:'moList'});nb('gather');assert(isOn('gather')&&mo()[2]==='false'&&mo()[1]==='nb mo','another menu replaces it');go({a:'moList'});assert(!isOn('gather')&&mo()[2]==='true');go({a:'moList'});assert.strictEqual(mo()[2],'false');
const dot=()=>{go({tab:'meditate'});return mo()[3].includes('ndot');};S.nw={};const was=dot();S.nw={codex:1};assert(dot(),'dot when something inside is new');S.nw={};assert.strictEqual(dot(),was);}
console.log('menu ok');
