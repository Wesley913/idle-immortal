// 0.06.44: 神遊•造夢 unlocks at 神遊 Rank 99 (its own mastery), not 奇功 Lv 99
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
const R=Math.random,mx=()=>S.mx.wander||(S.mx.wander={}),lvXp=d.lvXp,unlockLogs=()=>S.log.filter(e=>e.m.includes('神遊已達'));
assert(lvXp&&lvXp[99],'lvXp exposed');
S.qg={w:1};S.xp.wander=1e9;mx()[0]=0;
// 奇功 Lv 99 but 神遊 Rank 1: still locked, card asks for 神遊 Rank 99
go({a:'evolve'});assert(!S.qg.z,'奇功 Lv 99 alone does not evolve');
let dream=d.SK.wander.acts[1];assert.strictEqual(d.actNeed('wander',dream),'神遊 Rank 99');
go({tab:'meditate'});
// one 神遊 round from Rank 98 reaches 99: 【新功能】 note in the diary, evolve now allowed
mx()[0]=lvXp[99]-1;S.log=[];Math.random=()=>0.9;go({a:'start',sk:'wander',id:'0'});d.advance(6100);go({a:'stop'});Math.random=R;
assert(d.mLv('wander',0)>=99,'reached Rank 99 '+d.mLv('wander',0));
assert.strictEqual(unlockLogs().length,1,'one reminder');assert(unlockLogs()[0].m.includes('Rank 99')&&unlockLogs()[0].m.startsWith('【新功能】'),unlockLogs()[0].m);
assert.strictEqual(d.actNeed('wander',dream),'到奇功頁進化');
// more rounds at Rank 99 don't repeat the note
go({a:'start',sk:'wander',id:'0'});d.advance(13000);go({a:'stop'});assert.strictEqual(unlockLogs().length,1,'no repeat');
go({a:'evolve'});assert(S.qg.z,'evolved at Rank 99');assert.strictEqual(d.actNeed('wander',dream),'','造夢 open');
go({a:'start',sk:'wander',id:'1'});assert(S.act&&S.act.id===1,'造夢 runs');go({a:'stop'});
// already evolved saves stay evolved even at low Rank and low 奇功 Lv
S.qg={w:1,z:1};mx()[0]=0;S.xp.wander=0;assert.strictEqual(d.actNeed('wander',dream),'');go({a:'start',sk:'wander',id:'1'});assert(S.act&&S.act.id===1,'evolved save keeps 造夢');go({a:'stop'});
// old save already at Rank 99, not evolved: evolve right away (no reminder needed)
S.qg={w:1};mx()[0]=lvXp[99];go({a:'evolve'});assert(S.qg.z,'old Rank 99 save evolves');
// not learned 神遊: nothing
S.qg={};mx()[0]=lvXp[99];go({a:'evolve'});assert(!S.qg.z,'needs 神遊 learned');
console.log('dream ok');
