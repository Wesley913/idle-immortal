// 0.07.65 點得到、看得懂：整張卡片能點、狀態欄跳說明、底部讀條第二行、坊市紅點看過就熄
const assert=require('assert'),{js,els,clk}=require('./load');
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
// 卡片：收合時點哪裡都展開；展開後只有標題那排會收起；裡面的按鈕照舊走自己的動作
const page=()=>{go({tab:'gather'});return els.panel.innerHTML;};
Object.assign(S.ul,{gather:1,craft:1,combat:1,vit:1,market:1,home:1,codex:1,farm:1,pet:1});S.realm=2;S.qi=1e5;S.xp.gather=1e5;S.xp.craft=1e5;
const h=page(),m=h.match(/<button class="nm[^"]*"([^>]*aria-expanded="false"[^>]*)>/);assert(m,'collapsed card title');
const ds=Object.fromEntries([...m[1].matchAll(/data-(\w+)="([^"]*)"/g)].map(x=>[x[1],x[2]]));assert(ds.a,'title has an action '+m[1]);
const tapCard=(open,onTitle)=>{const nm={dataset:ds,classList:{contains:()=>false},getAttribute:()=>String(open)},card={querySelector:q=>q===':scope>h3>.nm'?nm:null};
 clk({target:{closest:q=>q==='.card'?card:q==='h3'?(onTitle?{}:null):null}});return els.panel.innerHTML;};
const n0=h.split('aria-expanded="true"').length;
let p=tapCard(false,false);assert(p.split('aria-expanded="true"').length===n0+1,'tap anywhere opens');
p=tapCard(true,false);assert(p.split('aria-expanded="true"').length===n0+1,'tapping the open text keeps it open');
p=tapCard(true,true);assert(p.split('aria-expanded="true"').length===n0,'title row closes');
// 狀態欄：是按鈕，點了跳視窗，寫血、氣精神和怎麼回復
S.hp=Math.floor(d.maxHp()/2);go({a:'hud'});let q=els.modal.innerHTML;
assert(q.includes('role="dialog"')&&['血','氣','精','神'].every(x=>q.includes(x))&&q.includes('data-a="closeModal"'),'hud dialog');go({a:'closeModal'});
// 讀條第二行
const info=()=>{const r=els.run.innerHTML.match(/<small class="why" id="rni">(.*?)<\/small>/);return els.rni&&els.rni._t!=null?els.rni.innerHTML:r?r[1]:null;};
S.hp=d.maxHp();S.qi=0;go({a:'start',sk:'meditate',id:'0'});assert(/後滿・每次 \+\d/.test(info()),'meditate '+info());
S.en.s=0;go({tab:'meditate'});assert(/每次 \+0$/.test(info()),'神識受損 gains nothing '+info());S.en.s=100;
S.qi=1e5;go({a:'start',sk:'gather',id:'0'});assert(/^還能做 [\d,.]+[KMB]? 次・持有 \d/.test(info()),'gather '+info());
S.act=null;go({tab:'meditate'});assert(!info(),'nothing while idle '+info());
// 坊市紅點：進去看過就熄；換貨後重來；沒看過的單子另外算
S.mk=null;d.mkCheck();S.mk.eg=-1;const dot=()=>d.moHtml().includes('aria-label="有可交的收購"');
S.inv={};go({tab:'bag'});const [a,b]=S.mk.b.filter((x,i,l)=>l.findIndex(y=>y.i===x.i)===i);S.inv[a.i]=5;assert(dot(),'lights when an order can be filled');
go({tab:'market'});go({tab:'bag'});assert(!dot(),'off after a look');
if(b){S.inv[b.i]=1;assert(dot(),'another order lights it again');}
S.mk.t=0;d.mkCheck();S.inv={};for(const x of S.mk.b)S.inv[x.i]=1;assert(dot(),'new stock lights it again');
// 蛋：看過就熄，換貨又有蛋再亮
S.realm=4;S.inv={};S.pet={cur:null,h:null};S.mk.eg=1;delete S.mk.es;const egg=()=>d.moHtml().includes('aria-label="坊市有靈獸蛋"');
assert(egg(),'egg lights');go({tab:'market'});go({tab:'bag'});assert(!egg(),'egg off after a look');S.mk.t=0;d.mkCheck();S.mk.eg=1;S.inv={};assert(egg(),'egg lights after new stock');
console.log('tap info ok');
