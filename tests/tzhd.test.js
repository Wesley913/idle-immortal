// 天尊四倍細緻度小人：圖的格數要跟 HD 表一致，玄命（xm-h*、xm-w）格名與分張相同
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),im=i=>fs.readFileSync(path.join(__dirname,'..','img','tz-h'+i+'.webp'));
const HDS=h.match(/const HDS=(\[.*?\])\.map/)[1].match(/'[^']+'/g).map(s=>s.slice(1,-1).split(' ')),HD={};HDS.forEach((a,i)=>a.forEach((k,j)=>{assert(!(k in HD),'twice '+k);HD[k]=i*16+j;}));for(let i=0;i<16;i++)HD['w'+i]=999+i;
// 一個場景一張：每張圖的大小要跟表上的格數一致（一排 4 格、每格 416×320）
HDS.forEach((a,i)=>{assert(a.length<=16);const b=im(i);assert.strictEqual(b.toString('latin1',12,16),'VP8X');assert.deepStrictEqual([b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1],[1664,320*Math.ceil(a.length/4)],'tz-h'+i);});assert(!fs.existsSync(path.join(__dirname,'..','img','tz-h'+HDS.length+'.webp')),'no leftover sheet');
// 玄命：每張都要有、大小同分張；走路 8 格
const xmSz=n=>{const b=fs.readFileSync(path.join(__dirname,'..','img',n+'.webp')),t=b.toString('latin1',12,16);return t==='VP8X'?[b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1]:t==='VP8L'?[(b.readUInt32LE(21)&0x3fff)+1,(b.readUInt32LE(21)>>>14&0x3fff)+1]:null;};
for(const p of ['xm','xm1','xm2']){HDS.forEach((a,i)=>assert.deepStrictEqual(xmSz(p+'-h'+i),[1664,320*Math.ceil(a.length/4)],p+'-h'+i));assert.deepStrictEqual(xmSz(p+'-w'),[1664,640]);assert.deepStrictEqual(xmSz(p+'-slash'),[750,104]);}
// 程式裡寫到的格名都要在表上
{const PRE=eval('('+h.match(/const HD_PRE=(\{[^}]*\})/)[1]+')');for(const k of Object.values(PRE).flat())assert(k in HD,'preload '+k);const T=h.match(/function tbPose[\s\S]*?\n(?=\S)/)[0];for(const m of T.matchAll(/'([a-z]\w*)'/g))if(!/^(ok|trib|fail)$/.test(m[1]))assert(m[1] in HD,'trib '+m[1]);
const sk=h.match(/sitK=\(\)=>[^\[]*\[([^\]]*)\]/)[1]+','+h.match(/const stirK=[^\n]*?\[([^\]]*)\]/)[1];for(const k of sk.split(','))assert(k.slice(1,-1) in HD,k);}
for(const m of h.matchAll(/hdPut\(\w+,'(\w+)'/g))assert(m[1] in HD,m[1]);
assert(/hdNm=\(\)=>\(HERO\(\)==='xm'\?\['xm','xm1','xm2'\]:/.test(h));assert(!/'m0'\]/.test(h.match(/function mineSwing[\s\S]*?\n(?=\/\/ 掄鎚)/)[0]),'m0 grips with the other hand');assert(!/RM\.off\.width=(320|640)|RM\.off,c?x\*2|RM\.off,CX\*2|[^s]o\.setTransform\(2,/.test(h),'every scene uses the 4x canvas');
// 動作視窗的畫布要跟場景輸出（SILW×SILH）一樣大，不然只看得到左上角
const sw=h.match(/const SILW=(\d+),SILH=(\d+)/);assert(h.includes('<canvas id="pet" width="'+sw[1]+'" height="'+sw[2]+'"'),'#pet canvas matches SILW×SILH');
// 光影：歷練九區、三種洞府底圖都有光色；有天尊的場景都要有一筆，格式正確
const lit=n=>eval('('+h.match(new RegExp('\\b'+n+'=(\\{[^}]*\\}|\\[\\[.*?\\]\\])'))[1]+')'),LIT=lit('LIT'),RMs=lit('LIT_RM'),Z=lit('LIT_Z');assert.strictEqual(Z.length,9);assert.strictEqual(RMs.length,3);
for(const k of ['herb','mine','fish','forge','cook','body','brood'])assert(LIT[k],k+' has light');
for(const L of [...Object.values(LIT),...RMs,...Z])assert(/^#[0-9a-f]{6}$/.test(L[0])&&/^#[0-9a-f]{6}$/.test(L[1])&&Math.abs(L[2])===1&&L[3]>0&&L[3]<.5,JSON.stringify(L));
// 挖礦節奏：角度連續（每 1/60 秒變化不大）、敲到那一刻換成落下格、敲完三下站好
const swing=eval('('+h.match(/function mineSwing[\s\S]*?\n(?=\/\/ 掄鎚)/)[0]+')');let pr=0;
for(let q=0,n=0;q<3.4;q+=1/60){if(n<3&&q>.8+n*.8)n++;const [k,a]=swing(q,n);assert(k in HD&&Math.abs(a)<=.17,k+a);assert(Math.abs(a-pr)<.12,'jump at '+q);pr=a;}
assert.strictEqual(swing(.81,1)[0],'m5');assert.strictEqual(swing(.6,0)[0],'m3');assert.deepStrictEqual(swing(3.3,3),['stand',0]);
// 走路減格：一圈只用 8 格、間隔平均、一圈時間不變
{const st=eval('(()=>{'+h.match(/const HD_W=16,WALK_N=8,hdStep=[^\n]*?(?=,stepUp)/)[0]+';return hdStep;})()'),ks=[];for(let i=0;i<920;i+=5){const k=st(i+.5);if(ks[ks.length-1]!==k)ks.push(k);}assert.deepStrictEqual(ks,['w0','w2','w4','w6','w8','w10','w12','w14']);assert.strictEqual(st(920.5),'w0');}
// 掄鎚：每 0.6 秒的第 0.45 秒換成落下格，角度連續（快揮那 0.1 秒除外）；採藥、釣魚的前傾不跳動
const cst=eval('(()=>{'+h.match(/const CAST_T=[^;]+;/)[0]+'return castStep;})()');assert.strictEqual(cst(.22),'b5');assert.strictEqual(cst(.6),'b0');for(let q=0;q<.7;q+=.01)assert(cst(q) in HD,'cast '+q);
const fsw=eval('('+h.match(/function forgeSwing[\s\S]*?\n(?=\/\/ 採藥)/)[0]+')');pr=0;for(let q=0;q<2.4;q+=1/60){const [k,a]=fsw(q);assert(k in HD&&Math.abs(a)<.37);assert(Math.abs(a-pr)<.2,'forge jump at '+q);pr=a;}
for(let n=0;n<4;n++){assert.strictEqual(fsw(n*.6+.44)[0],'h4');assert.strictEqual(fsw(n*.6+.46)[0],'hammerDn');}
const [fl,...KS]=eval('(()=>{'+h.match(/const pickK=[\s\S]*?;\n(?=\/\/ 戰鬥)/)[0]+h.match(/const HURT_T=.*;/)[0]+'const theme="gray",rmStill=()=>true;return [fishLean,ctlK,drinkK,joyK,hurtK,pickK];})()');
for(const f of KS)for(let q=0;q<2;q+=.01)assert((f(q,.3,1,1.6)||'stand') in HD,f+q);assert.strictEqual(KS[4](2.2),null);
// 動作接得順（0.07.53）：施法、採藥、挖礦裡每個姿勢至少停 0.1 秒，不會閃一格；停步先站穩再跪下、舉鎬；咖啡頭尾相接不站直
{const runs=(f,a,b)=>{const o=[];for(let q=a;q<b;q+=1/200){const k=f(q);if(o.length&&o[o.length-1][0]===k)o[o.length-1][1]+=1/200;else o.push([k,1/200]);}return o;},ctl=KS[0],ok=(n,r)=>r.forEach(([k,s])=>assert(s>=.095,n+': '+k+' only '+s.toFixed(3)+'s'));
const args=[...h.matchAll(/ctlK\(p,([-\d.]+)(?:,([\d.]+),([\d.]+))?\)/g)].map(m=>m.slice(1).map(x=>x===undefined?undefined:+x));assert(args.length>=6);
for(const [s,g,e] of args)if(g)ok('ctlK '+[s,g,e],runs(p=>ctl(p,s,g,e),Math.max(0,s),e));
ok('forge',runs(p=>p<2.8?ctl(p,0):ctl(p,5.2),0,2.8));ok('forge out',runs(p=>ctl(p,5.2),5.2,6.4));ok('cook',runs(p=>ctl(p,0),0,2));
ok('pick',runs(p=>KS[4](p)||'stand',0,2.4));assert.strictEqual(KS[4](.05),null);assert.strictEqual(KS[4](.2),'pick');assert.strictEqual(swing(.05,0)[0],'stand');assert.strictEqual(swing(.18,0)[0],'m7');
const cf=args.find(a=>a[1]===2.4);assert.strictEqual(ctl(2.99,...cf),'b1');assert.strictEqual(ctl(0,...cf),'b1');}
// 轉身：開頭接舊方向（中線 32）、結尾接新方向（中線 37），中途不縮成一條線，寬度與中線都連續
{const fq=eval(h.match(/flipQ=(q=>\[.*?\]);/)[1]);let p=[-1,32];for(let q=0;q<=1;q+=.02){const [s,c]=fq(q);assert(Math.abs(s)>=.5&&Math.abs(Math.abs(s)-Math.abs(p[0]))<.04&&Math.abs(c-p[1])<.2,'turn '+q);assert(s>0===q>=.5);p=[s,c];}assert(Math.abs(p[0]-1)<.04&&Math.abs(p[1]-37)<.2);}
// 打坐、煉丹攪湯從坐下、拿起勺子那刻開始演；換場景等圖時留著舊畫面，不清成空白
assert(/Math\.floor\(poseMs\('sit'\)\/320\)/.test(h)&&/stirK\(poseMs\('stir'\)\)/.test(h)&&/if\(ROOMK\[k\]&&!rm&&pk\)\{PT\.k=pk;PT\.t0=0;return;\}/.test(h));
pr=0;for(let p=0;p<.65;p+=1/60){const a=fl('cast',p,0,false);assert(Math.abs(a-pr)<.03,'cast jump at '+p);pr=a;}assert.strictEqual(fl('wait',1,0,false),0);
// 人物不可消失：存好的小畫布拿出來要再檢查，抄不出來要重載，最後還有舊小圖頂著
assert(!/if\(LITC\.c\[n\]\)return LITC\.c\[n\]/.test(h),'cached frames are re-checked');assert(/litFail=k=>/.test(h)&&/s\.hd=null;o\.drawImage\(rmImg\(s\.img/.test(h),'falls back to the small sprite');
console.log('tzhd ok');
