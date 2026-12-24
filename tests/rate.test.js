// 0.05.58 每小時收支：估算要跟引擎實際跑出來的接近；不適用的行動不顯示
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
let seed=7;Math.random=()=>(seed=(seed*16807)%2147483647)/2147483647;// fixed dice: same result every run
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
const line=t=>{go({tab:t==='craft'?'gather':'craft'});go({tab:t});return (els.panel.innerHTML.match(/<p class="wide nxu rate num">(.*?)<\/p>/)||[])[1]||'';};
const num=(s,re)=>{const m=s.match(re);return +m[1].replace(/,/g,'')*({'萬':1e4,'億':1e8}[m[2]]||1);};
const near=(a,b,m,tol=0.12)=>assert(Math.abs(a-b)<=Math.max(3,b*tol),m+': shown '+a+', engine '+b);
S.ul={gather:true,craft:true,combat:true,market:true};S.realm=1;S.layer=9;
assert.equal(line('gather'),'','idle shows nothing');
const mins=s=>{const m=s.match(/(?:(\d+) 小時 )?(\d+) 分/);return (+m[1]||0)*60+ +m[2];};
// 採集: rate, output and the time the 靈氣 lasts
S.qi=d.qiMax();d.start('gather',0);let s=line('gather'),q0=S.qi,h0=S.inv.h0||0;
const shown=num(s,/靈氣 −([\d.,]+)\s*([萬億]?)/),herb=num(s,/ \+([\d.,]+)\s*([萬億]?)/);assert(/靈氣約可撐/.test(s),s);
d.advance(600e3);near(shown/6,q0-S.qi,'gather qi');
near(herb/6,['h0','h0q1','h0q2'].reduce((n,k)=>n+(S.inv[k]||0),0)-h0,'herbs',0.3);// doubles are random and Rank grows
S.qi=d.qiUse('gather',d.SK.gather.acts[0])*40;s=line('gather');let left=mins(s),t=0;while(S.act&&t<3600){d.advance(1000);t++;}
assert(Math.abs(t/60-left)<=1.2,'runs out when told: '+left+' vs '+t/60);
// 煉製: the scarcer of 靈氣 and 材料 is named
S.qi=d.qiMax();S.inv.h0=20;d.start('craft',0);assert(/材料約可撐/.test(line('craft')),'materials run out first');d.stop();
// 修行頁不再寫每小時那兩行；膠囊第二行（#rni）寫多久後滿、每次多少，時間要和引擎接近
S.qi=0;Object.assign(S.en,{q:100,j:100,s:100});d.start('meditate',0);assert.equal(line('meditate'),'','no rate line on 修行');s=els.rni.innerHTML;assert(/後滿・每次 \+/.test(s),s);left=mins(s);q0=S.qi;d.advance(60e3);near((d.qiMax()-q0)/left,S.qi-q0,'time to full');
S.qi=d.qiMax();line('meditate');assert(/靈氣已滿/.test(els.rni.innerHTML),'full');
assert.equal(line('gather'),'','only on the running skill page');
d.start('gather',d.SK.gather.acts.find(a=>a.grp==='釣魚').id);assert.equal(line('gather'),'','fishing has none');
S.qi=1e12;d.start('gather',0);assert(/靈氣約可撐 24 小時以上/.test(line('gather')),'long times are capped');
console.log('rate ok');
