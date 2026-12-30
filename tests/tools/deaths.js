const fs=require('fs');const [,,file,zone,realm,layer]=process.argv;
const js=require('../src').read(require('path').resolve(file)).html.split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S;S.ring=6;S.realm=+realm||0;S.layer=+layer||1;
const z=d.ZONES[+zone];for(let x=0;d.lv('sword')<z.lv;x+=50){S.xp.sword=x;S.xp.vit=x;}
S.hp=d.maxHp();let deaths=0;const sw0=S.xp.sword;
for(let s=0;s<360;s++){if(!S.act){deaths++;d.fight(+zone);}d.advance(10e3);}
const xpGain=S.xp.sword-sw0;console.log(file.includes('old')?'old':'new','zone',zone,'deaths/h',deaths,'sword xp/h',xpGain);
