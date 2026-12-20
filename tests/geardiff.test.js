// 0.05.86 儲物戒標示裝備換上後的增減
const fs=require('fs'),path=require('path'),assert=require('assert');
const js=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),P=()=>els.panel.innerHTML;
S.ul={gather:true,craft:true,combat:true};S.realm=0;S.layer=1;
const t=id=>{go({tab:'bag'});const m=new RegExp('data-i="'+id+'"(.*?)</div>').exec(P());return [...m[1].matchAll(/class="df num([^"]*)">([^<]*)</g)].map(x=>x[1].trim()+':'+x[2]);};
S.inv={w0:1,w2:1,a0:1,t2:1,h0:1};S.eq={w:null,a:null,t:null};
assert.deepStrictEqual([t('w2'),t('a0'),t('h0')],[['up:攻擊 ▲78'],['up:防禦 ▲48'],[]],'nothing equipped: the full value');
S.eq={w:'w2',a:'a1',t:'t1'};
assert.deepStrictEqual([t('w0'),t('w2'),t('a0')],[['dn:攻擊 ▼8'],[':攻擊 ＝'],['dn:防禦 ▼10']]);
assert.deepStrictEqual(t('t2'),['up:攻擊 ▲1','up:防禦 ▲1']);
S.tl={t1:3};assert.deepStrictEqual(t('t2'),['dn:攻擊 ▼4','dn:防禦 ▼3'],'強化 of the worn treasure counts');
S.inv={w0:1};S.eq.w='w2';go({a:'info',i:'w0'});assert(/換上後<\/b>　<span class="df num dn">攻擊 ▼8/.test(els.modal.innerHTML),'dialog');
S.inv={h0:1};go({tab:'bag'});assert(!P().includes('▲▼'),'no note without gear');
console.log('geardiff ok');
