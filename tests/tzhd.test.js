// 天尊四倍細緻度小人：圖的格數要跟 HD 表一致，玄命照舊用原圖
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),im=i=>fs.readFileSync(path.join(__dirname,'..','img','tz-h'+i+'.webp'));
const HD=eval('('+h.match(/const HD=(\{[^}]*\})/)[1]+')'),W12=+h.match(/const HD_W=(\d+)/)[1];for(let i=0;i<W12;i++)HD['w'+i]=17+i;for(let i=0;i<7;i++)HD['m'+i]=33+i;for(let i=0;i<8;i++)HD['b'+i]=40+i;['h0','h1','h2','h4','h6','h7','f2','f4','f5','s1','s2','s3','s4','s5','p6','p7','m7','u1','u2','u4','u5','c1','c2','c3','c5','c6','d0','d1','d2','d3','d4','d5','d6','j2','j3','j4','j5','j6','t1','t2','t3','t4','t5','t6','t7','i4'].concat(h.match(/'t7','i4',\n([^\]]*)\]/)[1].split(',').map(s=>s.trim().slice(1,-1))).forEach((k,i)=>HD[k]=48+i);const v=Object.values(HD);
assert.strictEqual(Math.ceil(v.length/16),8);for(let i=0;i<8;i++){const b=im(i);assert.strictEqual(b.toString('latin1',12,16),'VP8X');assert.deepStrictEqual([b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1],[1664,1280]);}assert.deepStrictEqual([...v].sort((a,b)=>a-b),v.map((_,i)=>i));
for(const m of h.matchAll(/hdPut\(\w+,'(\w+)'/g))assert(m[1] in HD,m[1]);
assert(/hdOn=\(\)=>HERO\(\)==='tz'/.test(h));assert(!/RM\.off\.width=(320|640)|RM\.off,c?x\*2|RM\.off,CX\*2|[^s]o\.setTransform\(2,/.test(h),'every scene uses the 4x canvas');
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
const cst=eval('(()=>{'+h.match(/const CAST_T=[^;]+;/)[0]+'return castStep;})()');assert.strictEqual(cst(.22),'b5');assert.strictEqual(cst(.6),'b0');for(let q=0;q<.7;q+=.01)assert(cst(q) in HD);
const fsw=eval('('+h.match(/function forgeSwing[\s\S]*?\n(?=\/\/ 採藥)/)[0]+')');pr=0;for(let q=0;q<2.4;q+=1/60){const [k,a]=fsw(q);assert(k in HD&&Math.abs(a)<.37);assert(Math.abs(a-pr)<.2,'forge jump at '+q);pr=a;}
for(let n=0;n<4;n++){assert.strictEqual(fsw(n*.6+.44)[0],'h4');assert.strictEqual(fsw(n*.6+.46)[0],'hammerDn');}
const [fl,...KS]=eval('(()=>{'+h.match(/const pickK=[\s\S]*?;\n(?=\/\/ 戰鬥)/)[0]+h.match(/const HURT_T=.*;/)[0]+'const theme="gray",rmStill=()=>true;return [fishLean,ctlK,drinkK,joyK,hurtK,pickK];})()');
for(const f of KS)for(let q=0;q<2;q+=.01)assert(f(q,.3,1,1.6) in HD,f+q);assert.strictEqual(KS[4](2.2),null);
pr=0;for(let p=0;p<.65;p+=1/60){const a=fl('cast',p,0,false);assert(Math.abs(a-pr)<.03,'cast jump at '+p);pr=a;}assert.strictEqual(fl('wait',1,0,false),0);
// 人物不可消失：存好的小畫布拿出來要再檢查，抄不出來要重載，最後還有舊小圖頂著
assert(!/if\(LITC\.c\[n\]\)return LITC\.c\[n\]/.test(h),'cached frames are re-checked');assert(/litFail=k=>/.test(h)&&/s\.hd=null;o\.drawImage\(rmImg\(s\.img/.test(h),'falls back to the small sprite');
console.log('tzhd ok');
