// 加到主畫面與離線遊玩：安裝資訊齊全、圖片清單沒漏、sw.js 平常走網路、斷網／伺服器出錯／太慢才拿存的，設定頁依情況顯示不同說明
const fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(root,f),'utf8');
assert.deepStrictEqual(JSON.parse(rd('img/list.json')),require('./tools/img-list.js'),'img/ 有增減，要跑 node tests/tools/img-list.js');
const m=JSON.parse(rd('manifest.webmanifest'));assert(m.name&&m.start_url==='./'&&m.display==='standalone');
const png=f=>{const b=fs.readFileSync(path.join(root,f));return b.readUInt32BE(16)+'x'+b.readUInt32BE(20);};for(const i of m.icons)assert.strictEqual(png(i.src),i.sizes,i.src);assert(['192x192','512x512'].every(z=>m.icons.some(i=>i.sizes===z&&!i.purpose)));
const h=rd('index.html');assert(h.includes('<link rel="manifest" href="manifest.webmanifest">')&&png(h.match(/apple-touch-icon" href="([^"]+)"/)[1])==='180x180');
(async()=>{
  // sw.js：假的快取與網路
  const O='https://x.io',on={},store=new Map(),res=(t,s=200)=>({status:s,t,clone(){return this;}});let net;
  const caches={open:async()=>({put:async(k,r)=>{store.set(k,r);}}),match:async k=>store.get(k)};
  new Function('self','caches','fetch','setTimeout',rd('sw.js'))({addEventListener:(n,f)=>on[n]=f,location:{origin:O}},caches,()=>net(),f=>setTimeout(f,30));
  const get=async(u,o={})=>{let out,w;on.fetch({request:{method:'GET',cache:'default',url:O+u,...o},respondWith:p=>out=p,waitUntil:p=>w=p});if(!out)return 'skip';const r=await out;await w;return r.t;};
  net=async()=>res('v1');assert.strictEqual(await get('/g/index.html?a=1'),'v1');assert.deepStrictEqual([...store.keys()],[O+'/g/']);
  net=async()=>res('v2');assert.strictEqual(await get('/g/'),'v2','有網路就拿新的');
  net=async()=>{throw 1;};assert.strictEqual(await get('/g/'),'v2','斷網拿存的');await assert.rejects(get('/g/none.webp'),'沒存過又斷網');
  net=async()=>res('err',503);assert.strictEqual(await get('/g/'),'v2','伺服器出錯拿存的');assert.strictEqual(store.get(O+'/g/').t,'v2','錯誤頁不存');
  net=()=>new Promise(r=>setTimeout(()=>r(res('late')),90));assert.strictEqual(await get('/g/'),'v2','太慢先拿存的');assert.strictEqual(store.get(O+'/g/').t,'late','晚到的留給下次');
  assert.strictEqual(await get('/g/img/a.webp'),'late','沒存過就等');
  for(const o of [{method:'POST'},{cache:'no-store'},{url:'https://fonts.googleapis.com/x'}])assert.strictEqual(await get('/g/',o),'skip');
  // 設定頁：電腦或 Android、可直接安裝、iPhone、已從主畫面開啟、itch 內嵌
  const {els,clk}=require('./load'),de=document.documentElement;const page=nav=>{Object.defineProperty(global,'navigator',{value:nav,configurable:true});const p=els.panel;if(p)p.innerHTML='';clk({target:{closest:()=>({dataset:{tab:'char'}})}});clk({target:{closest:()=>({dataset:{tab:'set'}})}});return Object.values(els).map(e=>e.innerHTML).join('');};
  let t=page({});assert(/加到主畫面/.test(t)&&/打開瀏覽器選單/.test(t)&&!/複製存檔」/.test(t));
  t=page({standalone:false});assert(/Safari 用了 7 天/.test(t)&&/data-a="copy">複製存檔/.test(t));
  t=page({standalone:true});assert(/主畫面版/.test(t)&&/id="offn"/.test(t)&&!/加到主畫面<\/span>/.test(t));
  de.dataset.embed='1';t=page({standalone:false});assert(!/加到主畫面|主畫面版/.test(t),'itch 內嵌不顯示');delete de.dataset.embed;
  console.log('offline ok');
})().catch(e=>{console.error(e);process.exit(1);});
