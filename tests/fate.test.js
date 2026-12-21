const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.ul={gather:true,home:true,craft:true,combat:true,farm:true,market:true};
// kills earn 因果
S.realm=1;S.layer=1;S.xp.sword=1e9;S.xp.vit=1e9;S.hp=d.maxHp();S.bs[0]={k:0,cd:1e12};S.yg=0;
S.qi=1e15;go({a:'fight',z:'0'});d.encounter('mob');d.advance(60000);assert(S.yg>0,'yg '+S.yg);
// 仙緣 opens at 50 因果
go({a:'stop'});S.yg=60;d.advance(500);assert(S.ul.fate,'unlocked');go({a:'closeModal'});
go({tab:'market'});assert(els.panel.innerHTML.includes('求緣一次'),'仙緣 inside 坊市');
// one draw costs 50 and records an event
go({a:'stop'});go({a:'draw',n:'1'});assert(S.yg===10&&S.log[0].m.startsWith('仙緣・'),'draw '+S.log[0].m);
go({a:'draw',n:'1'});assert(S.yg===10,'not enough');
// each event kind: rolls 0→頓悟, .3→靈石; 功法 removed for now
const R=Math.random,seq=v=>{Math.random=()=>v;};
S.qg={w:1};// 神遊 already learned, so fixed rolls hit the normal events
seq(0);const q0=S.qi;let m=d.fateEvent();assert(m.startsWith('頓悟'),m);
seq(0.3);const st=S.stones;m=d.fateEvent();assert(m.includes('靈石')&&S.stones>st,m);
// 十連
S.yg=450;go({a:'draw',n:'10'});assert(S.yg===0&&S.log.slice(0,30).filter(e=>e.m.startsWith('仙緣・')).length>=10);
go({tab:'market'});assert(els.panel.innerHTML.includes('此番機緣')&&!els.panel.innerHTML.includes('功法'));
console.log('fate ok');
for(let k=0;k<50;k++){const m=d.fateEvent();assert(!m.includes('功法'),m);}assert(d.gfV('hp')===0,'功法 off');
// 奇功: 仙緣 can teach 神遊; 1 h idle in a row also does; rounds bring 因果; 神遊 Rank 99 evolves to 造夢
{S.qg={};Math.random=()=>0;const m=d.fateEvent();Math.random=R;assert(S.qg.w&&m.includes('神遊'),'fate teaches 神遊');
 S.qg={};S.act=null;S.idle=0;d.advance(600e3-1000);assert(!S.qg.w,'not yet');d.advance(2000);assert(S.qg.w,'idle 10 min teaches 神遊');assert(S.act&&S.act.sk==='wander','starts 神遊 at once');go({a:'stop'});
 S.yg=0;S.xp.wander=0;Math.random=()=>0.1;go({a:'start',sk:'wander',id:'0'});d.advance(6100);Math.random=R;go({a:'stop'});assert(S.yg===1&&S.xp.wander>0,'神遊 gives 因果 '+S.yg);
 go({a:'start',sk:'wander',id:'1'});assert(!S.act,'造夢 locked');S.xp.wander=1e9;go({a:'evolve'});assert(!S.qg.z,'奇功 Lv 99 alone no longer evolves');(S.mx.wander||(S.mx.wander={}))[0]=1e9;go({a:'evolve'});assert(S.qg.z,'evolved');
 S.yg=0;Math.random=()=>0.2;go({a:'start',sk:'wander',id:'1'});d.advance(6100);Math.random=R;go({a:'stop'});assert(S.yg===3,'造夢 gives more '+S.yg);}
{S.en={j:80,q:80,s:80};S.fx=null;go({a:'start',sk:'wander',id:'1'});d.advance(30*60000);go({a:'stop'});assert(S.en.j>=80&&S.en.q>=80,'奇功 never tires '+JSON.stringify(S.en));}
{S.act=null;S.idle=0;S.qg={w:1};d.advance(2*60e3);assert(!S.act,'not yet');d.advance(70e3);assert(S.act&&S.act.sk==='wander'&&S.act.id===0,'auto 神遊');
 S.act=null;S.idle=0;S.qg={w:1,z:1};d.advance(3*60e3+1000);assert(S.act&&S.act.id===1,'auto 造夢');go({a:'stop'});
 S.qg={};S.idle=0;d.advance(5*60e3);assert(!S.act,'nothing before learning');}
{S.qg={w:1};S.hp=1;S.en={j:50,q:50,s:50};go({a:'start',sk:'wander',id:'0'});d.advance(60e3);go({a:'stop'});assert(S.hp>1&&S.en.j>50&&S.en.s>50&&S.en.q>50,'神遊 rests '+JSON.stringify(S.en));}
