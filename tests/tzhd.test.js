// 天尊兩倍細緻度小人：圖的格數要跟 HD 表一致，玄命照舊用原圖
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),b=fs.readFileSync(path.join(__dirname,'..','img','tz-hd.webp'));
assert.strictEqual(b.toString('latin1',12,16),'VP8L');const n=b.readUInt32LE(21),W=(n&0x3fff)+1,H=((n>>>14)&0x3fff)+1;
const HD=eval('('+h.match(/const HD=(\{[^}]*\})/)[1]+')'),v=Object.values(HD);
assert.strictEqual(H,160);assert.strictEqual(W,208*v.length);assert.deepStrictEqual([...v].sort((a,b)=>a-b),v.map((_,i)=>i));
for(const m of h.matchAll(/hdPut\(\w+,'(\w+)'/g))assert(m[1] in HD,m[1]);
assert(/hdOn=\(\)=>HERO\(\)==='tz'/.test(h));assert(!/RM\.off\.width=320/.test(h),'every scene uses the 2x canvas');
// 動作視窗的畫布要跟場景輸出（SILW×SILH）一樣大，不然只看得到左上角
const sw=h.match(/const SILW=(\d+),SILH=(\d+)/);assert(h.includes('<canvas id="pet" width="'+sw[1]+'" height="'+sw[2]+'"'),'#pet canvas matches SILW×SILH');
console.log('tzhd ok');
