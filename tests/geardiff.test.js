// 0.05.86 乾坤袋標示裝備換上後的增減
const assert=require('assert');
const {els,clk}=require('./load');
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),P=()=>els.panel.innerHTML;
S.ul={gather:true,craft:true,combat:true};S.realm=0;S.layer=1;
const t=id=>{go({tab:'meditate'});go({tab:'bag'});go({a:'bsel',i:id});return [...P().split('class="bdk"')[1].matchAll(/class="df num([^"]*)">([^<]*)</g)].map(x=>x[1].trim()+':'+x[2]);};
S.inv={w0:1,w2:1,a0:1,t2:1,h0:1};S.eq={w:null,a:null,t:null};
assert.deepStrictEqual([t('w2'),t('a0'),t('h0')],[['up:攻擊 ▲78'],['up:防禦 ▲48'],[]],'nothing equipped: the full value');
S.eq={w:'w2',a:'a1',t:'t1'};
assert.deepStrictEqual([t('w0'),t('w2'),t('a0')],[['dn:攻擊 ▼8'],[':攻擊 ＝'],['dn:防禦 ▼10']]);
assert.deepStrictEqual(t('t2'),['up:攻擊 ▲1','up:防禦 ▲1']);
S.tl={t1:3};assert.deepStrictEqual(t('t2'),['dn:攻擊 ▼4','dn:防禦 ▼3'],'強化 of the worn treasure counts');
S.inv={w0:1};S.eq.w='w2';go({a:'info',i:'w0'});assert(/換上後<\/b>　<span class="df num dn">攻擊 ▼8/.test(els.modal.innerHTML),'dialog');
// 格子上只標▲：換上會變強的才有
S.inv={w0:1,w3:1,h0:1};go({tab:'meditate'});go({tab:'bag'});const up=id=>new RegExp('data-i="'+id+'"[^>]*><span class="bd">(?:<b[^>]*>.</b>)*<b class="up">▲').test(P());assert(up('w3')&&!up('w0')&&!up('h0'),'▲ only on better gear');
console.log('geardiff ok');
