// 0.05.68 底部行動列：最近行動、一鍵切換與停止、停止原因、舊存檔
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};let clk;global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}}),R=()=>els.run.innerHTML,set=o=>Object.assign(d.S,d.normalize(Object.assign({rv:1,nv:2,ms:{}},o)));
set({xp:{meditate:1e6,gather:1e5,craft:1e5,sword:1e5,vit:0,heal:0,wander:0},realm:2,layer:3,qi:1e5,hp:500,ul:{gather:1,craft:1,combat:1}});
go({tab:'meditate'});assert(R().includes('尚未選擇行動')&&!/data-a="(stop|rcGo)"/.test(R()),'nothing yet: no buttons');
go({a:'start',sk:'gather',id:'0'});assert(/data-a="stop"/.test(R())&&!R().includes('切換'),'one action: stop only');
const g1=d.S.act.id;go({a:'start',sk:'meditate',id:'1'});assert.deepStrictEqual(d.S.rc,['meditate.1','gather.'+g1]);
const sw=()=>/data-a="rcGo" data-i="([^"]+)" aria-label="切換/.exec(R())[1];
assert.strictEqual(sw(),'gather.'+g1);go({a:'rcGo',i:sw()});assert.strictEqual(d.S.act.sk,'gather');assert.strictEqual(sw(),'meditate.1','switch goes back and forth');
go({a:'stop'});assert(!d.S.act&&/aria-label="開始 /.test(R())&&sw()==='meditate.1','stopped: start the same one, or switch');
go({a:'rcGo',i:'gather.'+g1});assert(d.S.act&&d.S.act.sk==='gather');go({a:'rcGo',i:'gather.'+g1});assert(d.S.act,'picking the running one does not stop it');
// 開始不了：原本的行動繼續
d.S.inv={};d.S.rc.push('craft.0');const keep=JSON.stringify(d.S.act);go({a:'rcGo',i:'craft.0'});assert.strictEqual(d.S.act.sk,'gather',keep);
// 歷練、最近清單
go({a:'fight',z:'0'});assert.strictEqual(d.S.rc[0],'combat.0');go({a:'rcList'});assert(R().includes('aria-expanded="true"')&&els.mnL.innerHTML.includes('最近的行動')&&/<small>[^<]*・[^<]*<\/small>/.test(els.mnL.innerHTML));
go({a:'rcGo',i:'meditate.1'});assert(R().includes('aria-expanded="false"'),'list closes after a pick');
// 自己停下來要寫原因
d.stop('重傷撤退');go({tab:'meditate'});assert(R().includes('重傷撤退，已停止'));go({a:'rcGo',i:'meditate.1'});go({a:'stop'});assert(!R().includes('重傷撤退'),'manual stop clears the reason');
// 存檔：舊存檔沒有 rc，用正在做的補一個；壞資料丟掉；鎖住的不列
assert.deepStrictEqual(d.normalize({rv:1,nv:2,ms:{},act:{t:'skill',sk:'gather',id:2,prog:0}}).rc,['gather.2']);
assert.deepStrictEqual(d.normalize({rv:1,nv:2,ms:{},rc:['x"y',3,null,'craft.1']}).rc,['craft.1']);
d.S.rc=['meditate.8','nope.1','combat.8'];d.S.act=null;go({tab:'meditate'});assert(!/data-a="rcGo"/.test(R()),'locked or unknown entries are hidden');
for(let i=0;i<9;i++){d.S.rc.unshift('gather.'+i);}go({a:'start',sk:'meditate',id:'0'});assert.strictEqual(d.S.rc.length,5);assert.strictEqual(d.normalize({rv:1,nv:2,ms:{},rc:[0,1,2,3,4,5,6].map(i=>'gather.'+i)}).rc.length,5,'an old list of 7 is cut');
console.log('runbar ok');
