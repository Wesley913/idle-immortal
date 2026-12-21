// 釣魚沒上鉤時偶爾撈到垃圾（破草鞋、生鏽空罐、水草）：是真的道具、坊市收 1 靈石；場景照真實結果演（FEV）
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,R=Math.random,a=d.SK.gather.acts.find(x=>x.out==='fi0'),FEV=d.FEV;
const seq=q=>{Math.random=()=>q.length?q.shift():0.99;};
assert.strictEqual(d.JUNK.length,3);for(const [id] of d.JUNK){assert.strictEqual(d.ITEMS[id].k,'junk');assert.strictEqual(d.ITEMS[id].p,1);assert(d.ITEMS[id].d);}
S.hurt=0;S.en={j:100,q:100,s:100};
// 沒上鉤、沒撈到咖啡豆快樂水靈草，垃圾那一骰中了：撈到生鏽空罐
let n=FEV.n;seq([.99,.5,.99,.99,.99,.99,.99,0,.5]);d.complete('gather',a);Math.random=R;
assert.strictEqual(S.inv.junk1,1,JSON.stringify(S.inv));assert.strictEqual(FEV.n,n+1);assert.strictEqual(FEV.r,'junk');assert.strictEqual(FEV.j,1);
// 垃圾那一骰沒中：空軍，什麼都沒有
n=FEV.n;seq([.99,.5,.99,.99,.99,.99,.99,.5]);d.complete('gather',a);Math.random=R;
assert.strictEqual(FEV.r,'sk');assert.strictEqual(FEV.n,n+1);assert.strictEqual(S.inv.junk1,1);
// 勾到靈草：照舊是 snag，不會再撈垃圾
seq([.99,0,.99,.99,0]);d.complete('gather',a);Math.random=R;assert.strictEqual(FEV.r,'snag');assert.strictEqual(FEV.k,0);
// 上鉤：FEV 記成魚和階數
seq([0,.99]);d.complete('gather',a);Math.random=R;assert.strictEqual(FEV.r,'fish');assert.strictEqual(FEV.k,0);
// 機率大約：Rank 1 時約 90% 沒上鉤（v0.06.14 起上鉤率隨 Rank 提高，這裡固定在 Rank 1），其中約一成撈到垃圾
let jk=0,fi=0;S.inv={};for(let i=0;i<20000;i++){S.mx.gather[a.id]=0;d.complete('gather',a);if(FEV.r==='junk')jk++;if(FEV.r==='fish')fi++;for(const [id] of d.JUNK)delete S.inv[id];}
assert(fi>1700&&fi<2300,'fish '+fi);assert(jk>1200&&jk<2000,'junk '+jk);
// 賣：坊市收 1 靈石
S.inv={junk0:2};S.stones=0;d.sell('junk0',1);assert.strictEqual(S.stones,1,'sold '+S.stones);assert.strictEqual(S.inv.junk0,1);
console.log('junk ok');
