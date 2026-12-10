// 每個採集、煉製分組都要有對應的剪影，且每個剪影都有圖檔與特效
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={SK,GRP_SIL,SILFX,petScene,'));
const {SK,GRP_SIL,SILFX,petScene,S}=window.__dbg,setAct=a=>{S.act=a;};
for(const sk of ['gather','craft'])for(const a of SK[sk].acts){assert(GRP_SIL[a.grp],a.n+' '+a.grp);setAct({t:'skill',sk,id:a.id});assert(SILFX[petScene()],a.n);}
for(const a of [null,{t:'combat',z:0},{t:'hatch'},{t:'skill',sk:'meditate',id:0},{t:'skill',sk:'vit',id:0},{t:'skill',sk:'heal',id:0},{t:'skill',sk:'wander',id:0}]){setAct(a);assert(SILFX[petScene()],JSON.stringify(a));}
for(const k in SILFX)assert(fs.existsSync(path.join(__dirname,'..','img','sil-'+k+'.webp')),k+' image');
console.log('silhouette ok');
