// 0.06.50 灰階丹藥角落字：丹藥小圖帶 data-pu（g 氣／b 境／p 魔／r 血），只在灰階主題顯示左上角黑底白字；非丹藥不帶；未收集的不露字；英文用 Q／B／D／H
const fs=require('fs'),path=require('path'),assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),js=html.split('<script>')[1].split('</script>')[0],css=html.split('<style>')[1].split('</style>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,craft:true,combat:true,market:true,codex:true};
S.inv={p0:1,p1:1,p3:1,p7q2:1,o1:3,yq:1};go({tab:'bag'});const g=els.panel.innerHTML;
for(const [id,u] of [['p0','g'],['p1','b'],['p3','p'],['p7q2','r']])assert(new RegExp('data-i="'+id+'"[^]*?<i class="cx[^"]*" data-pu="'+u+'"').test(g),id+' tagged '+u);
assert.strictEqual((g.match(/data-pu=/g)||[]).length,4,'only the four pills are tagged (not ore, not 回氣丹)');
go({a:'info',i:'p8'});assert(els.modal.innerHTML.includes('data-pu="r"'),'info modal tagged');
for(const [u,zh,en] of [['g','氣','Q'],['b','境','B'],['p','魔','D'],['r','血','H']]){
  assert(css.includes("html[data-theme=gray] .cx[data-pu="+u+"]::before{content:'"+zh+"'}"),'gray '+zh);
  assert(css.includes("html[lang=en][data-theme=gray] .cx[data-pu="+u+"]::before{content:'"+en+"'}"),'en '+en);}
assert(!/(^|\})\s*\.cx\[data-pu[^{]*::before\{content:'[^']+'/.test(css.replace(/html\[[^\]]*data-theme=gray\][^{]*\{[^}]*\}/g,'')),'no letter outside the gray theme');
assert(css.includes('.cxt.off .cx[data-pu]::before{display:none}'),'uncollected codex tiles hide the letter');
console.log('graypill ok');
