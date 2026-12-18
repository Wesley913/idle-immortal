// 0.05.44 修行卡片寫的靈氣 = 實際入帳（同一取整）；錢包滾動不出現亂數尾數
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
assert(!/nh=rl\?'<span class="scr">'\+scr\(/.test(js),'wallet must not scramble digits');
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});const P=()=>document.getElementById('panel').innerHTML;
const R=Math.random;Math.random=()=>0.99;// no double, no 神 gain
for(const s of [100,73,37,0]){S.en={j:100,q:100,s};S.cond={q:false,j:false,s:false};S.qi=0;S.layer=1;go({tab:'meditate'});
  const shown=+(P().match(/靈氣 \+([\d,]+)/)||[])[1].replace(/,/g,'');d.start('meditate',0);d.advance(3500);go({a:'stop'});
  assert.strictEqual(S.qi,shown,'神 '+s+': card +'+shown+' vs gained '+S.qi);}
Math.random=R;console.log('ok qishow');
