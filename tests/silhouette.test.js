// 每個採集、煉製分組都要有對應的剪影，且每個剪影都有圖檔與特效
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={SK,GRP_SIL,SILFX,SILSRC,ROCK,CUP,FOEPT,FOEBIG,petScene,PXSIL,'));
const {SK,GRP_SIL,SILFX,SILSRC,ROCK,CUP,FOEPT,FOEBIG,petScene,PXSIL,S}=window.__dbg,setAct=a=>{S.act=a;};
for(const sk of ['gather','craft'])for(const a of SK[sk].acts){assert(GRP_SIL[a.grp],a.n+' '+a.grp);setAct({t:'skill',sk,id:a.id});assert(SILFX[petScene()],a.n);}
for(const a of [null,{t:'combat',z:0},{t:'hatch'},{t:'skill',sk:'meditate',id:0},{t:'skill',sk:'vit',id:0},{t:'skill',sk:'heal',id:0},{t:'skill',sk:'wander',id:0}]){setAct(a);assert(SILFX[petScene()],JSON.stringify(a));}
const img=k=>assert(fs.existsSync(path.join(__dirname,'..','img','sil-'+k+'.webp')),k+' image');
img('ghost');setAct({t:'combat',z:0});for(const k in SILFX)img(SILSRC[k]||k);
for(let z=0;z<9;z++){img('foe'+z);assert(FOEPT[z].length===16&&FOEPT[z].every(p=>p.length===4)&&FOEBIG[z]>1,'boss '+z);}// 每區都有妖獸圖與首領裝飾位置
setAct({t:'combat',z:0});S.cm=null;assert.strictEqual(petScene(),'explore');S.cm={hp:1,e:'mob',g:[0,0]};assert.strictEqual(petScene(),'combat');S.cm=null;
assert(ROCK.length===16&&CUP.length===16,'one point per frame');
for(const [a,k] of [[{t:'hatch'},'hatch'],[{t:'skill',sk:'vit',id:0},'body'],[{t:'skill',sk:'heal',id:1},'heal'],[{t:'skill',sk:'wander',id:0},'wander'],[{t:'skill',sk:'craft',id:650},'coffee'],[{t:'skill',sk:'craft',id:600},'cook']]){setAct(a);assert.strictEqual(petScene(),k);}
// 像素主角：圖在、格數對、起點對齊 3 的倍數（手機上才不糊）、放大後不超出畫框
for(const k in PXSIL){const P=PXSIL[k];assert(SILFX[k],k+' fx');assert(fs.existsSync(path.join(__dirname,'..','img','px-'+k+'.webp')),k+' pixel image');
  assert(P.x%3===0&&P.y%3===0&&P.x+69*3<=384&&P.y+69*3<=288,k+' pixel position');assert(P.seq.every(n=>n>=0&&n<P.n),k+' pixel frames');}
console.log('silhouette ok');
