// 靈寵台詞（0.08.48）：三隻 × 五種幫工、早午晚夜各五句，不重複、都有英文；會輪著說，時段對得上
const assert=require('assert');require('./load');const d=window.__dbg,S=d.S,W=d.PET_WORK,D=d.PET_DAY;
const all=[...W.flatMap(x=>Object.values(x).flat()),...D.flat(2)];assert.strictEqual(all.length,135);assert.strictEqual(new Set(all).size,135);
for(const x of all)assert(!/[一-鿿]/.test(d.trEN(x)),x+' → '+d.trEN(x));
for(const p of W){assert.deepStrictEqual(Object.keys(p),['med','vit','herb','ore','bug']);for(const v of Object.values(p))assert.strictEqual(v.length,5);}
for(const p of D){assert.strictEqual(p.length,4);for(const v of p)assert.strictEqual(v.length,5);}
let now=new Date(2026,11,27,9).getTime();Date.now=()=>now;
const hear=n=>{const s=new Set();for(let i=0;i<n;i++){s.add(d.petSayNow());now+=15e3;}return s;};
for(let k=0;k<3;k++){S.pet={cur:k,h:null,fz:now+36e6,am:80,sy:60,ad:now,st:now};
  for(const [h,i] of [[5,0],[10,0],[11,1],[17,1],[18,2],[22,2],[23,3],[4,3]])assert.strictEqual(d.petDay(h),D[k][i]);
  const a=hear(6);assert(d.petDay().every(x=>a.has(x)),'這個時段五句都輪得到');
  for(const j in W[k]){S.pet.dp={k:j,s:now,t:now,p:0};const b=hear(6);assert(W[k][j].every(x=>b.has(x)),k+j);S.pet.dp=null;}}
console.log('petlines ok');
