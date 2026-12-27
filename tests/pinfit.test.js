// 0.08.46 手機往下捲，動作視窗收成 112 高的窄條：捲多少收多少、收滿就停；寬螢幕不收、渡劫演出不收
const assert=require('assert'),{js}=require('./load'),i=js.indexOf('const PIN_H='),code=js.slice(i,js.indexOf('\nif(window',i));assert(i>0);
let top=0,phone=true;const pk={},cls={},pin={offsetHeight:254,style:{setProperty:(k,v)=>pk[k]=v},getBoundingClientRect:()=>({top})},pet={offsetHeight:221,style:{setProperty(){}}},photo={offsetHeight:248,parentNode:{parentNode:pin},classList:{toggle:(k,on)=>cls[k]=on}};
const fit=new Function('$','matchMedia','getComputedStyle',code+';return pinFit;')(k=>k==='photo'?photo:pet,()=>({matches:phone}),()=>({paddingTop:'0px'})),y=()=>+(pet.style.transform.match(/\d+/)||[0])[0];
fit();assert.strictEqual(pk['--pk'],'142px');assert(!y()&&!cls.mini,'在最上面是原樣');
top=-71;fit();const half=y();assert(half>0&&cls.mini);top=-142;fit();const full=y();assert(full>half&&full<142,'畫面上緣不露白');assert(pet.style.clipPath.includes(full+'px'));top=-400;fit();assert.strictEqual(y(),full,'收滿就停');
phone=false;fit();assert(pk['--pk']==='0px'&&!y()&&!cls.mini,'寬螢幕不收');
assert(/#app\.trib \.pin\{top:0\}/.test(require('fs').readFileSync(__dirname+'/../index.html','utf8')));console.log('pinfit ok');
