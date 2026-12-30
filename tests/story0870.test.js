// 劇情補完（0.08.70）：新公告的收信條件、靈寵救世後只寄當下那隻、救世後的往事、題庫與回憶片數只增不減、英文都有譯、開場頁與結算視窗
const assert=require('assert');const {els,clk}=require('./load');const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}}),S=d.S;
const zh=x=>/[一-鿿]/.test(x),en=x=>{const t=d.TKE[x]||d.trEN(x);assert(!zh(t),'沒翻：'+x);};
// 開場頁：兩行終端機字在 gline 上方；新局的紀錄欄第一句
assert(d.gate,'開場');go({a:'gEnter'});go({a:'closeModal'});
const g=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
assert(g.includes('<p class="gterm gobs">&gt; 連線建立。時間座標：遠古，誤差不明。</p><p class="gterm gobs">&gt; 頻寬僅足以觀測一人。請勿催促對象，對象聽得見。</p><p class="gline">你踏入洞府'));
assert(g.split("L('> 觀測對象已就位。對象不知道自己被觀測。……大概。');").length===4,'三處新局都記');
for(const x of ['連線建立。時間座標：遠古，誤差不明。','頻寬僅足以觀測一人。請勿催促對象，對象聽得見。','觀測對象已就位。對象不知道自己被觀測。……大概。'])en(x);
// 公告：條件
const mk=()=>{S.mail={};S.realm=0;S.layer=1;S.so=[];S.rt={...S.rt,n:0,end:null};S.pet.cur=null;global.localStorage.getItem=()=>null;d.render();return Object.keys(S.mail);};
const has=(k,f)=>{mk();f();d.render();return S.mail[k]!==undefined;};
S.ul.gather=true;assert(has('ob',()=>{}),'採集開放');assert(!has('ob2',()=>{S.realm=3;})&&has('ob2',()=>{S.realm=4;}),'化神');
assert(!has('s7',()=>{S.so=['tl','lz','wq','sf','jm','lc'];})&&has('s7',()=>{S.so=['tl','lz','wq','sf','jm','lc','wk'];}),'七星');
assert(!has('r1',()=>{})&&has('r1',()=>{S.rt.n=1;})&&!has('r2',()=>{S.rt.n=1;})&&has('r2',()=>{S.rt.n=2;}),'點星、登星');
const end={t:5,s:3,h:1,sc:1,see:0};
assert(!has('e2',()=>{S.rt.end=end;}),'只過一次不寄');
assert(has('e2',()=>{S.rt.end=end;global.localStorage.getItem=()=>JSON.stringify([{s:1,sc:1,h:1,t:1},{s:2,sc:1,h:1,t:2}]);}),'過兩次');
for(const i of [0,1,2]){mk();S.rt.end=end;S.pet.cur=i;d.render();assert.deepStrictEqual([0,1,2].filter(j=>S.mail['pe'+j]!==undefined),[i],'只寄當下養的那一隻');}
assert(!has('pe0',()=>{S.pet.cur=0;}),'沒救世不寄');
// 英文：公告、靈寵來信、回憶、塔頁、結算
const html=g.match(/const MAIL=\{[\s\S]*?\n.*\]\};/)[0],mail=[...html.matchAll(/\n  (ob2?|s7|r[12]|e2|pe\d):\['([^']+)','([^']+)'/g)];assert.strictEqual(mail.length,9);
for(const [,k,a,b] of mail){en(a);en(b);}
assert.strictEqual(d.MEM.length,16);for(const m of d.MEM)en(m[1]);
for(const x of ['天地將傾，群星墜落。塔立於此界盡頭，一階一階把星點回去。此塔為第一世兩名修士所立，從未有人登頂。三階登頂時，依這一輪花費的時間打總分。裂縫多開一日，不諳修行的居民便多受波及一日。','天尊把最後一顆星放回原位，回頭去找天外的那道目光。……找到了。','玄命收劍。這一回，他走過的地方，沒有一處塌下。'])en(x);
assert(g.includes('裂縫多開一日，不諳修行的居民便多受波及一日。</p>'));
// 往事：救世後換說新的，其餘照舊；題庫新題有譯文
d.hrOpen();
for(const h of ['tz','xm'])for(const l of [0,1,2]){Object.assign(S,{hero:h,look:l,lk:2});const L=d.HRL[h][l];assert.strictEqual(L.old.length,[4,3,2][l]);en(L.oe);en(L.say[L.say.length-1]);en(L.say[L.say.length-2]);
  S.rt.end=null;go({a:'hrChat',i:'old'});const a=d.hr.raw;S.rt.end=end;let seen=0;for(let i=0;i<8;i++){go({a:'hrChat',i:'old'});if(d.hr.raw===L.oe)seen++;}assert(L.old.includes(a),'沒救世照舊');assert(seen>0,'救世後說新的 '+h+l);
  const q=d.TKL[h][l].q[d.TKL[h][l].q.length-1];en(q[0]);for(const o of q.slice(1)){en(o[0]);en(o[1]);}}
d.hrClose(1);
// 結算視窗
for(const [h,x] of [['tz','天尊把最後一顆星放回原位，回頭去找天外的那道目光。……找到了。'],['xm','玄命收劍。這一回，他走過的地方，沒有一處塌下。']]){S.hero=h;els.modal.innerHTML='';S.rt.end={...end,see:1};d.render();assert(els.modal.innerHTML.includes('<h3>群星歸位，此界得救</h3><p>'+x+'</p><ul>'),'結算 '+h);}
// 0.08.71 英文用詞：再度歸位公告標題、劇情公告不再叫 Endless Layers
assert.strictEqual(d.trEN('再度歸位公告'),'Notice: The Stars Return Again');
{const {EN_DICT,TKE}=new Function(require('fs').readFileSync(require('path').join(__dirname,'..','i18n-en.js'),'utf8')+';return {EN_DICT,TKE}')();// 整本字典都不准再出現舊譯名
for(const [n,D] of [['EN_DICT',EN_DICT],['TKE',TKE]])for(const [k,v] of Object.entries(D))assert(!/Endless Layers/.test(v),n+'：'+k.slice(0,20));}
console.log('story0870 ok');
