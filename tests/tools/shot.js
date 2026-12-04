// Phone-size screenshot of the game with a made-up save.
// usage (playwright lives in ~/tools/pw):
//   NODE_PATH=~/tools/pw/node_modules node tests/tools/shot.js out.png [tab] ['{"realm":7,...save fields}']
const {chromium}=require('playwright'),path=require('path');
(async()=>{
  const [out='/tmp/shot.png',tab='',save='{}']=process.argv.slice(2);
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:412,height:915}});
  const s=Object.assign({rv:1,xp:{meditate:1e8,gather:1e6,craft:1e6,sword:1e6},realm:7,layer:5,qi:4.6e7,stones:5.8e6,
    ul:{gather:true,craft:true,combat:true,market:true,home:true},t:Date.now()},JSON.parse(save));
  // write the save only on the first load, or the game overwrites it when the page closes
  await p.addInitScript(v=>{if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('wendao_dongfu_v1',v);}},JSON.stringify(s));
  await p.goto('file://'+path.resolve(__dirname,'../../index.html'));await p.waitForTimeout(400);
  await p.evaluate(()=>document.getElementById('modal').innerHTML='');
  if(tab){await p.click('[data-tab="'+tab+'"]');await p.waitForTimeout(200);}
  await p.screenshot({path:out});await b.close();
})();
