// 0.05.95 歷練：戰鬥中與區域卡顯示妖獸圖，首領、血煞用自己的圖和框
const fs=require('fs'),path=require('path'),assert=require('assert');
const js=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),P=()=>els.panel.innerHTML;
S.ul={gather:true,craft:true,combat:true,codex:true};S.realm=3;S.layer=5;S.xp.sword=1e9;S.qi=1e6;S.hp=1e6;
const pos=s=>/background-position:[^"]*/.exec(s)[0],side=()=>/id="mside">(<i class="cx[^>]*>)/.exec(P())[1];
go({tab:'combat'});const cards=P().match(/class="num zf"><i class="cx "[^>]*>/g);assert(cards.length>3&&new Set(cards.map(pos)).size===cards.length,'each open zone shows its own foe');
S.cl={i:{},m:{},p:{}};for(const e of ['mob','boss','rare'])S.cl.m['2'+e]=1;go({tab:'codex'});
const cx=e=>pos(new RegExp('<i class="cx '+e+'"[^>]*></i>(?!？)').exec(P())[0]);const want={mob:cx('mob'),boss:cx('boss'),rare:cx('rare')};assert(new Set(Object.values(want)).size===3);
for(const e of ['mob','boss','rare']){S.act={t:'combat',z:2,prog:0,heat:0};S.cm={e,hp:10};go({tab:'combat'});assert(side().includes('class="cx '+e+'"')&&pos(side())===want[e],e+' in battle matches the codex');}
S.cm=null;go({tab:'codex'});go({tab:'combat'});assert(!P().includes('id="mside"'),'no picture while exploring');
console.log('foepic ok');
