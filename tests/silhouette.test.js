// 0.06.10 起拿掉舊剪影：每個行動都對到像素場景，灰階轉灰、山水色票拉開
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
const js=h.split('<script>')[1].split('</script>')[0];
eval(js.replace('window.__dbg={','window.__dbg={SK,GRP_SIL,petScene,ROOMK,ROOM_SPOT,'));
const {SK,GRP_SIL,petScene,ROOMK,ROOM_SPOT,S}=window.__dbg,setAct=a=>{S.act=a;};
assert(!fs.readdirSync(path.join(__dirname,'..','img')).some(f=>f.startsWith('sil-')),'img/sil-* removed');
for(const w of ['drawSil','SILFX','SIL_CUR','silImg',"'img/sil-'"])assert(!js.includes(w),w+' still in code');
const code=h.split('const PATCH_NOTES=[')[0]+h.split('const XP_SCALE')[1];assert(!code.includes('墨鏡'),'no sunglasses outside patch notes');
for(const sk of ['gather','craft'])for(const a of SK[sk].acts){assert(GRP_SIL[a.grp],a.n+' '+a.grp);setAct({t:'skill',sk,id:a.id});assert(ROOMK[petScene()],a.n);}
for(const a of [null,{t:'combat',z:0},{t:'hatch'},{t:'skill',sk:'meditate',id:0},{t:'skill',sk:'vit',id:0},{t:'skill',sk:'heal',id:0},{t:'skill',sk:'wander',id:0}]){setAct(a);assert(ROOMK[petScene()],JSON.stringify(a));}
setAct({t:'combat',z:0});S.cm=null;assert.strictEqual(petScene(),'explore');S.cm={hp:1,e:'mob',g:[0,0]};assert.strictEqual(petScene(),'combat');S.cm=null;
for(const [a,k] of [[{t:'hatch'},'hatch'],[{t:'skill',sk:'vit',id:0},'body'],[{t:'skill',sk:'heal',id:1},'heal'],[{t:'skill',sk:'wander',id:0},'wander'],[{t:'skill',sk:'craft',id:650},'coffee'],[{t:'skill',sk:'craft',id:600},'cook']]){setAct(a);assert.strictEqual(petScene(),k);}
// 洞府像素場景：有站位、圖檔在，站位不出房間（320 格寬、天尊 69 格）
for(const k in ROOMK){const x=ROOM_SPOT[ROOMK[k]];assert(x>=0&&x+69<=320,k+' spot');}
for(const n of ['room-dongfu','px-tz','herb-field','mine-cave','lake-side','px-zone','forge-room','cook-room','bath-room','px-tz-bath','brood-garden'])assert(fs.existsSync(path.join(__dirname,'..','img',n+'.webp')),n+' image');
setAct(null);assert(ROOMK[petScene()]);setAct({t:'skill',sk:'meditate',id:0});assert.strictEqual(ROOMK[petScene()],'cult');
const herb=SK.gather.acts.find(a=>a.grp==='靈草');setAct({t:'skill',sk:'gather',id:herb.id});assert.strictEqual(ROOMK[petScene()],'herb');// 採靈草改用像素靈草田
const ore=SK.gather.acts.find(a=>a.grp==='礦材');setAct({t:'skill',sk:'gather',id:ore.id});assert.strictEqual(ROOMK[petScene()],'mine');// 挖礦改用像素礦洞
const fi=SK.gather.acts.find(a=>a.grp==='釣魚');setAct({t:'skill',sk:'gather',id:fi.id});assert.strictEqual(ROOMK[petScene()],'fish');// 釣魚改用像素湖剖面
for(const a of [{t:'combat',z:3}]){setAct(a);S.cm=null;assert.strictEqual(ROOMK[petScene()],'fight');S.cm={hp:1,e:'mob',g:[0,0]};assert.strictEqual(ROOMK[petScene()],'fight');S.cm=null;}// 探索、遇敵同一個像素戰場
// 灰階：頂部場景、天劫、開場頁小人都要轉灰
assert(h.includes('html[data-theme=gray] #pet,html[data-theme=gray] .tbcv,html[data-theme=gray] .gsil,html[data-theme=gray] #gsil2{filter:grayscale(1)}'),'gray filter css');
// 山水（:root）色票：成功色與強調色、印章與警示色的 Lab 色差 > 15
const root=h.split(':root{')[1].split('}')[0],cv=n=>root.match(new RegExp('--'+n+':\\s*(#[0-9a-fA-F]{6})'))[1];
const lab=hex=>{const c=[1,3,5].map(i=>parseInt(hex.substr(i,2),16)/255).map(u=>u<=.04045?u/12.92:((u+.055)/1.055)**2.4),
  [X,Y,Z]=[[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]].map(r=>r[0]*c[0]+r[1]*c[1]+r[2]*c[2]),f=u=>u>.008856?Math.cbrt(u):7.787*u+16/116,[fx,fy,fz]=[X/.95047,Y,Z/1.08883].map(f);return[116*fy-16,500*(fx-fy),200*(fy-fz)];};
const dE=(a,b)=>Math.hypot(...lab(cv(a)).map((n,i)=>n-lab(cv(b))[i]));
assert(dE('good','accent')>15,'good vs accent '+dE('good','accent'));assert(dE('seal-bg','warn')>15,'seal-bg vs warn '+dE('seal-bg','warn'));
console.log('silhouette ok');
