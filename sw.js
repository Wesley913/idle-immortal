// 離線遊玩：平常一律走網路（更新照樣馬上看得到），順手存一份；斷網、伺服器出錯或等超過 3 秒才拿存的那份。
// 遊戲在背景補圖用 no-store，自己存，這裡不插手（index.html 的 offWarm）
const C='idle-immortal';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.origin!==self.location.origin||q.cache==='no-store')return;
  const key=u.origin+u.pathname.replace(/index\.html$/,''),net=fetch(q);// 去掉 ?v= 之類，一個檔只存一份
  e.waitUntil(net.then(async r=>{if(r.status===200){const copy=r.clone();await (await caches.open(C)).put(key,copy);}}).catch(()=>{}));
  e.respondWith(Promise.race([net,new Promise(ok=>setTimeout(ok,3000))]).catch(()=>{}).then(async r=>r&&r.status<500?r:await caches.match(key)||net));
});
