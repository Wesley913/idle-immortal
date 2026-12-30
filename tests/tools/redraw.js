// Browser check of the in-place redraw (setH/morph): run after changing render code.
//   NODE_PATH=~/tools/pw/node_modules node tests/tools/redraw.js [index.html]
const {chromium,devices}=require('playwright'),path=require('path'),assert=require('assert');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../../index.html')),n=Date.now();
const save=x=>JSON.stringify(Object.assign({rv:1,realm:3,layer:5,qi:1e6,stones:1e6,hp:1e6,t:Date.now(),xp:{meditate:1e6,gather:1e6,craft:1e6,sword:1e6,vit:1e6},ul:{gather:true,craft:true,combat:true,market:true,home:true,pet:true,vit:true},
  act:{t:'skill',sk:'gather',id:0,prog:0},inv:{h0:50,h1:50,o0:50},farm:{n:2,p:[]},pet:{cur:2,h:null,fz:n+3e7,f12:1,sy:90,st:n,am:75,ad:n,dp:{t:n,k:'ore',p:0}}},x));
const PAGES=['meditate','gather','craft','combat','char','codex','bag','home','pet','market'];
(async()=>{const b=await chromium.launch(),errs=[];
  // the tab opens the action menu, so the first click only closes it
  const fight=p=>p.evaluate(()=>{for(let i=0;i<2&&!window.__dbg.S.act;i++)document.querySelector('#panel [data-a="fight"]').click();if(!window.__dbg.S.act)throw Error('fight did not start');});
  // 新手引導（ii_tour）一律當作看過：引導的遮罩會蓋住頁面，真的按下去會按到遮罩
  const open=async(x,lang)=>{const c=await b.newContext({...devices['Pixel 7']}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
    await p.addInitScript(([v,l])=>{window.__TEST=1;if(l)Object.defineProperty(navigator,'language',{get:()=>l});if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('wendao_dongfu_v1',v);localStorage.setItem('ii_tour','all');}},[save(x),lang]);
    await p.goto('file://'+file);await p.waitForSelector('#tabs button',{state:'attached'});await p.evaluate(()=>document.getElementById('modal').innerHTML='');return p;};
  // 角色、圖鑑、乾坤袋、洞府、靈寵、坊市收在底部「更多」裡（0.07.64 起）：先按「更多」，再按裡面的功能鈕，跟玩家一樣
  const tab=(p,t)=>p.evaluate(t=>{let e=document.querySelector('#tabs [data-tab="'+t+'"]');if(!e){const m=document.querySelector('#tabs [data-a="moList"]');if(m)m.click();e=document.querySelector('#mnL [data-tab="'+t+'"]');}
    if(!e)return false;e.click();return window.__dbg.S&&!!document.querySelector('#panel').firstChild;},t);
  const jobs=[
  // 1. any page patched into any other page ends up identical to a fresh build
  async()=>{const p=await open({}),H=[];for(const t of PAGES)if(await tab(p,t))H.push(await p.evaluate(()=>document.getElementById('panel').innerHTML));assert(H.length>=8,'pages '+H.length);
    const bad=await p.evaluate(H=>{const N=s=>s.replace(/animation-delay:\s*-?\d+ms/g,''),bad=[];for(let i=0;i<H.length;i++)for(let j=0;j<H.length;j++){const a=document.createElement('div'),f=document.createElement('div');a.innerHTML=H[i];f.innerHTML=H[j];const T=a.querySelector('#tz'),F=f.querySelector('#tz');if(T)T.remove();if(F)F.remove();const want=f.innerHTML;window.__dbg.setH(a,want);
      const k=document.createElement('div');k.innerHTML=want;if(!a.isEqualNode(k)&&N(a.innerHTML)!==N(want))bad.push(i+'>'+j);}return bad;},H);assert(!bad.length,'patched ≠ fresh: '+bad);return 'patch = fresh build, '+H.length**2+' page pairs';},
  // 2. buttons stay the same elements while the action bar keeps finishing
  ...PAGES.map(t=>async()=>{const p=await open(t==='combat'?{act:null}:{});if(!await tab(p,t))return t+' closed';if(t==='combat')await fight(p);
    const r=await p.evaluate(async()=>{const q=s=>[...document.querySelectorAll(s)],B=q('#panel button,#tabs button,#active button,#log li'),n0=window.__dbg.S.xp.gather;let k=0;const o=new MutationObserver(()=>k++);o.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true});await new Promise(r=>setTimeout(r,7000));return {all:B.length,gone:B.filter(e=>!e.isConnected).map(e=>e.outerHTML.slice(0,90)),k,xp:window.__dbg.S.xp.gather-n0};});
    if(t!=='combat')assert(r.xp>0,t+': the action never finished');assert(r.k>0);return t+': '+(r.all-r.gone.length)+' / '+r.all+' elements kept'+(r.gone.length?' — replaced: '+r.gone.slice(0,3).join(' | '):'');}),
  // 3. real 120 ms presses on the pet page never miss
  async()=>{const p=await open({});assert(await tab(p,'pet'),'pet page did not open');let lost=0;for(let i=0;i<40;i++){const k=i%2?'ore':'herb',s='.pt-it[data-a="dispatch"][data-i="'+k+'"]';const at=await p.evaluate(s=>{const e=document.querySelector(s);e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];},s);
    await p.mouse.move(...at);await p.mouse.down();await p.waitForTimeout(120);await p.mouse.up();if(await p.evaluate(()=>window.__dbg.S.pet.dp.k)!==k){lost++;await p.evaluate(s=>document.querySelector(s).click(),s);}await p.waitForTimeout(37);}assert(lost===0,'lost presses '+lost);return 'presses: 0 / 40 lost';},
  // 4. fight (血條和連擊改畫在場景畫布上): a weak hero needs several blows per foe, a strong one chains kills; the scene canvas and the panel buttons stay the same elements meanwhile
  ...[['weak',{realm:0,layer:9,xp:{meditate:1e4,gather:0,craft:0,sword:0,vit:1e5}}],['strong',{}]].map(([k,x])=>async()=>{const p=await open(Object.assign({act:null},x));assert(await tab(p,'combat'),'combat page did not open');await fight(p);
    const r=await p.evaluate(async weak=>{const d=window.__dbg,S=d.S,cv=document.getElementById('pet'),B=[...document.querySelectorAll('#panel button')],k0=d.BEV.n,H=new Map();let foe=null,last;const t0=Date.now();
      while(Date.now()-t0<90000&&(weak?Math.max(0,...H.values())<4:d.BEV.n-k0<3)){if(S.cm&&S.cm!==foe){foe=S.cm;H.set(foe,0);last=undefined;}if(S.cm){if(S.cm.hp!==last)H.set(foe,H.get(foe)+1);last=S.cm.hp;}await new Promise(requestAnimationFrame);}
      return {blows:Math.max(0,...H.values()),foes:H.size,kills:d.BEV.n-k0,canvas:cv===document.getElementById('pet')&&cv.isConnected,gone:B.filter(e=>!e.isConnected).length,all:B.length};},k==='weak');
    assert(r.canvas,'scene canvas replaced');assert(!r.gone,'panel buttons replaced '+r.gone+' / '+r.all);
    if(k==='weak')assert(r.blows>=4,'foe went down too fast '+JSON.stringify(r));else assert(r.kills>=3,'no kill chain '+JSON.stringify(r));
    return 'fight, '+k+': '+(k==='weak'?r.blows+' foe hp values on one foe':r.kills+' kills in a row')+', canvas and '+r.all+' buttons kept';}),
  async()=>{const p=await open({});const r=await p.evaluate(()=>{const d=document.createElement('div');document.body.append(d);const S=window.__dbg.setH,h=(ms,w)=>'<b class="full" style="animation-delay:-'+ms+'ms">'+w+'</b><details><summary>a</summary></details>';S(d,h(100,1));const e=d.firstChild;d.querySelector('details').open=true;S(d,h(900,2));return [e===d.firstChild,e.style.animationDelay,e.textContent,d.querySelector('details').open];});assert.deepStrictEqual(r,[true,'-100ms','2',true]);return 'glow beat and open details kept';},
  ];
  let fail=0;const out=await Promise.allSettled(jobs.map(j=>j()));for(const o of out){if(o.status==='rejected')fail=1;console.log(o.status==='fulfilled'?'ok   '+o.value:'FAIL '+String(o.reason.message).slice(0,400));}
  if(errs.length){fail=1;console.log('page errors',[...new Set(errs)]);}await b.close();process.exit(fail);})();
