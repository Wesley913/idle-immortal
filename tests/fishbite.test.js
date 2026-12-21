// 釣魚上鉤率隨該魚的精通 Rank 提高：Rank 1 為 10%，每升一級 +0.2%，最高 30%（v0.06.14，原本固定 3%）
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,R=Math.random,a=d.SK.gather.acts.find(x=>x.out==='fi0'),b=d.SK.gather.acts.find(x=>x.out==='fi3'),FEV=d.FEV;
const near=(x,y)=>Math.abs(x-y)<1e-9;
const setRank=(act,r)=>{(S.mx.gather||(S.mx.gather={}))[act.id]=d.lvXp[r];assert.strictEqual(d.mLv('gather',act.id),r,'rank '+r);};
// Rank 1：10%
S.mx.gather={};assert.strictEqual(d.mLv('gather',a.id),1);assert(near(d.biteP(a),0.1),'rank 1 '+d.biteP(a));
// 每升一級 +0.2%
setRank(a,11);assert(near(d.biteP(a),0.12),'rank 11 '+d.biteP(a));
setRank(a,51);assert(near(d.biteP(a),0.2),'rank 51 '+d.biteP(a));
setRank(a,99);assert(near(d.biteP(a),0.296),'rank 99 '+d.biteP(a));
// 封頂 30%（就算經驗再多也一樣）
S.mx.gather[a.id]=1e15;assert(d.biteP(a)<=0.3+1e-12,'cap '+d.biteP(a));
// 每種魚各算各的 Rank
assert(near(d.biteP(b),0.1),'other fish still rank 1 '+d.biteP(b));
// 真的照上鉤率擲骰：Rank 1 擲 0.11 沒上鉤，Rank 11 擲 0.11 上鉤
S.hurt=0;S.en={j:100,q:100,s:100};S.inv={};
setRank(a,1);Math.random=()=>0.11;let n=FEV.n;d.complete('gather',a);Math.random=R;assert.strictEqual(FEV.n,n+1);assert.notStrictEqual(FEV.r,'fish','rank 1 miss at .11');assert(!S.inv.fi0);
setRank(a,11);Math.random=()=>0.11;d.complete('gather',a);Math.random=R;assert.strictEqual(FEV.r,'fish','rank 11 bites at .11');assert(S.inv.fi0>=1,JSON.stringify(S.inv));
// 機率大約對：Rank 1 約 10%，Rank 99 約 30%（Rank 固定住，不讓精通在途中升級）
const rate=r=>{let fi=0;for(let i=0;i<20000;i++){setRank(a,r);S.inv={};d.complete('gather',a);if(FEV.r==='fish')fi++;}return fi/20000;};
const r1=rate(1),r99=rate(99);assert(r1>0.085&&r1<0.115,'rank 1 rate '+r1);assert(r99>0.275&&r99<0.315,'rank 99 rate '+r99);
// 沒上鉤時其他東西的機率不變：Rank 99 時垃圾約佔沒上鉤竿數的 0.98×0.9×0.1
{let miss=0,jk=0;for(let i=0;i<20000;i++){setRank(a,99);S.inv={};d.complete('gather',a);if(FEV.r!=='fish'){miss++;if(FEV.r==='junk')jk++;}}
 const p=jk/miss;assert(p>0.075&&p<0.1,'junk per miss '+p);}
console.log('fishbite ok');
