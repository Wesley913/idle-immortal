// 每個採集、煉製分組都要有對應的剪影，且每個剪影都有圖檔與特效
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={SK,GRP_SIL,SILFX,SILSRC,ROCK,CUP,FOEPT,FOEBIG,petScene,ROOMK,ROOM_SPOT,'));
const {SK,GRP_SIL,SILFX,SILSRC,ROCK,CUP,FOEPT,FOEBIG,petScene,ROOMK,ROOM_SPOT,S}=window.__dbg,setAct=a=>{S.act=a;};
for(const sk of ['gather','craft'])for(const a of SK[sk].acts){assert(GRP_SIL[a.grp],a.n+' '+a.grp);setAct({t:'skill',sk,id:a.id});assert(SILFX[petScene()],a.n);}
for(const a of [null,{t:'combat',z:0},{t:'hatch'},{t:'skill',sk:'meditate',id:0},{t:'skill',sk:'vit',id:0},{t:'skill',sk:'heal',id:0},{t:'skill',sk:'wander',id:0}]){setAct(a);assert(SILFX[petScene()],JSON.stringify(a));}
const img=k=>assert(fs.existsSync(path.join(__dirname,'..','img','sil-'+k+'.webp')),k+' image');
img('ghost');setAct({t:'combat',z:0});for(const k in SILFX)img(SILSRC[k]||k);
for(let z=0;z<9;z++){img('foe'+z);assert(FOEPT[z].length===16&&FOEPT[z].every(p=>p.length===4)&&FOEBIG[z]>1,'boss '+z);}// 每區都有妖獸圖與首領裝飾位置
setAct({t:'combat',z:0});S.cm=null;assert.strictEqual(petScene(),'explore');S.cm={hp:1,e:'mob',g:[0,0]};assert.strictEqual(petScene(),'combat');S.cm=null;
assert(ROCK.length===16&&CUP.length===16,'one point per frame');
for(const [a,k] of [[{t:'hatch'},'hatch'],[{t:'skill',sk:'vit',id:0},'body'],[{t:'skill',sk:'heal',id:1},'heal'],[{t:'skill',sk:'wander',id:0},'wander'],[{t:'skill',sk:'craft',id:650},'coffee'],[{t:'skill',sk:'craft',id:600},'cook']]){setAct(a);assert.strictEqual(petScene(),k);}
// 洞府像素場景：每個對應的場景都有剪影可退回、有站位，圖檔在，站位不出房間（320 格寬、天尊 69 格）
for(const k in ROOMK){assert(SILFX[k],k+' fx');const x=ROOM_SPOT[ROOMK[k]];assert(x>=0&&x+69<=320,k+' spot');}
for(const n of ['room-dongfu','px-tz','herb-field','mine-cave','lake-side','px-zone','px-foe','forge-room','cook-room','bath-room','px-tz-bath','brood-garden'])assert(fs.existsSync(path.join(__dirname,'..','img',n+'.webp')),n+' image');
setAct(null);assert(ROOMK[petScene()]);setAct({t:'skill',sk:'meditate',id:0});assert.strictEqual(ROOMK[petScene()],'cult');
const herb=SK.gather.acts.find(a=>a.grp==='靈草');setAct({t:'skill',sk:'gather',id:herb.id});assert.strictEqual(ROOMK[petScene()],'herb');// 採靈草改用像素靈草田
const ore=SK.gather.acts.find(a=>a.grp==='礦材');setAct({t:'skill',sk:'gather',id:ore.id});assert.strictEqual(ROOMK[petScene()],'mine');// 挖礦改用像素礦洞
const fi=SK.gather.acts.find(a=>a.grp==='釣魚');setAct({t:'skill',sk:'gather',id:fi.id});assert.strictEqual(ROOMK[petScene()],'fish');// 釣魚改用像素湖剖面
for(const a of [{t:'combat',z:3}]){setAct(a);S.cm=null;assert.strictEqual(ROOMK[petScene()],'fight');S.cm={hp:1,e:'mob',g:[0,0]};assert.strictEqual(ROOMK[petScene()],'fight');S.cm=null;}// 探索、遇敵同一個像素戰場
console.log('silhouette ok');
