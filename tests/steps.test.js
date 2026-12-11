const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
// v1 save meditating 天人合一 (id 6) with mastery on ids 0 and 6
const old={v:1,realm:8,xp:{meditate:1e9,gather:0,craft:0,sword:0,vit:0},mx:{meditate:{0:50,6:900}},act:{t:'skill',sk:'meditate',id:6,prog:100},t:Date.now()};
const store={wendao_dongfu_v1:JSON.stringify(old)};global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};global.setInterval=()=>{};eval(js);
const S=window.__dbg.S;
assert(S.v===2&&S.mx.meditate[0]===50&&S.mx.meditate[8]===900&&!(6 in S.mx.meditate),'mastery moved '+JSON.stringify(S.mx.meditate));
assert(S.act.id===8,'act moved');
console.log('steps migration ok');
// 修行 steps are bound to the realm; 採集／煉製 above the realm cost ×2 per realm of gap
{const D=window.__dbg;D.S.realm=0;D.S.xp.meditate=1e9;D.S.act=null;D.start('meditate',1);assert(!D.S.act,'液化淬體 needs 築基');
 D.start('meditate',0);assert(D.S.act&&D.S.act.id===0);D.S.realm=1;D.start('meditate',1);assert(D.S.act.id===1,'築基 ok');
 D.S.realm=0;const a=D.SK.gather.acts.find(x=>x.id===2);assert(D.qiUse('gather',a)===D.QI_USE[2]*5*1.7,'越境 ×1.7');
 D.S.realm=2;assert(D.qiUse('gather',a)===D.QI_USE[2]*D.QK[2]*5,'same realm ×1 (in this realm\'s 靈氣 unit)');D.S.realm=5;assert(D.qiUse('gather',a)===D.QI_USE[2]*D.QK[5]*5,'lower tier ×1');}
console.log('realm-bound steps ok');
