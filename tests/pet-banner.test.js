// 0.05.32 靈寵頁橫幅小景：橫幅裡只有靈寵與對話泡泡（名字、特性在下面的數值卡，不擋靈寵）；三條不寫數字；餵食、幫工、日記、習性四個分頁
const fs=require('fs'),assert=require('assert');
const {els,clk}=require('./load');
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),H=3600e3,P=()=>els.panel.innerHTML;
S.ul={gather:true,home:true,craft:true,combat:true,market:true,pet:true};S.realm=3;S.xp.meditate=1e6;
S.pet={cur:2,h:null,fz:Date.now()+6*H,sy:50,st:Date.now(),am:75,ad:Date.now(),fk:{t:Date.now()+H,k:['pill','herb','food']}};S.inv={p1:3};
go({tab:'pet'});let h=P();
const ban=h.slice(h.indexOf('<div class="pt-ban"'),h.indexOf('<div class="card pt-st"'));
assert(ban.includes('id="pcv"')&&ban.includes('id="psay"'),'banner: canvas and bubble');
assert(!ban.includes('class="tag"')&&!ban.includes('歷練傷害'),'name and effect are not in the banner');
assert(h.includes('<b>青羽靈鶴</b><span class="tag">歷練傷害 +10%</span>'),'name and effect in the stats card');
assert(['今天的雲很適合起飛。',...d.petDay()].some(x=>h.includes(x)),'its own line');
{const st=h.slice(h.indexOf('<div class="pt-b3">'),h.indexOf('role="tablist"')).replace(/aria-label="[^"]*"|style="[^"]*"/g,'');assert(!/\d+\s*%/.test(st),'bars show no numbers');}
assert((h.match(/data-a="ptab"/g)||[]).length===4&&h.includes('>日記<')&&h.includes('>習性<'),'four tabs');
assert(h.includes('data-a="feed" data-i="pill"')&&h.includes('×3')&&!h.includes('data-a="feed" data-i="herb"')&&h.includes('乾坤袋裡沒有'),'feed cards: stocked kinds, empty ones dimmed');
go({a:'feed',i:'pill'});assert(S.inv.p1===2&&P().includes('收到，親密度記上一筆。'),'the pet answers when fed');
go({a:'ptab',i:'log'});assert(P().includes('pt-log')&&P().includes('餵青羽靈鶴吃了'),'diary: the pet lines from the log');
go({a:'ptab',i:'dp'});assert(P().includes('data-a="dispatch" data-i="med"')&&P().includes('選一件事給牠做'),'job cards');
go({tab:'meditate'});go({tab:'pet'});assert(P().includes('data-a="feed" data-i="pill"'),'back to the feed tab after leaving');
go({a:'dispatch',i:'med'});h=P();assert(h.includes('id="psay"')&&['吸氣，吐氣，這口算你的。',...d.PET_WORK[S.pet.cur].med].some(x=>h.includes(x))&&h.includes('data-a="dpGet"'),'at work: the pet stays, with a job line');
S.pet.dp.t=Date.now()-2*H;go({tab:'pet'});assert(P().includes('領取：靈氣 +'),'the button lists the pouch');
go({a:'dpGet'});go({tab:'pet'});
// 摸頭：每 6 小時一次，親密度 +0.1，滿 100 不再加；中間再摸只說話
{const am=S.pet.am;assert(P().includes('可以摸頭了'));go({a:'poke'});go({tab:'pet'});assert(Math.abs(S.pet.am-am-.1)<1e-9&&P().includes('羽毛別弄亂')&&P().includes('後可摸頭'),'pat +0.1');
  go({a:'poke'});go({tab:'pet'});assert(Math.abs(S.pet.am-am-.1)<1e-9&&P().includes('剛摸過了，不過多摸也沒關係。'),'poke');
  S.pet.pt-=6*H;S.pet.am=99.95;assert(d.petPat()&&S.pet.am===100&&!d.petPat(),'capped at 100');S.pet.am=am;}
// 幫工：每 5 分鐘 4 分鐘在外、1 分鐘回小屋；歷練出門時看不到牠也摸不到；餓了回小屋
{const at=(k,m)=>{d.PB.say='';S.pet.dp={t:Date.now(),s:Date.now()-m*60e3,k,p:0};go({tab:'pet'});return P();};let n=0;for(let i=0;i<50;i++){at('herb',i/10);n+=d.petOut();}assert.strictEqual(n,40,'80% out');
  assert(at('herb',1).includes('靈草田')&&at('herb',4.5).includes('靈寵小屋')&&['回來把羽毛理順',...d.petDay()].some(x=>P().includes(x)),'place');
  assert(at('fight',1).includes('外出歷練中')&&P().includes('id="psay" hidden'),'away');S.pet.pt=0;const am=S.pet.am;go({a:'poke'});assert(S.pet.am===am,'no pat while away');
  assert(at('fight',4.5).includes('靈寵小屋')&&!P().includes('id="psay" hidden'),'home from the fight');const z=S.pet.fz;S.pet.fz=0;assert(!d.petOut());S.pet.fz=z;S.pet.pt=Date.now();S.pet.dp=null;}

S.pet.fz=Date.now()+0.5*H;go({tab:'pet'});for(let i=0;i<9&&!(d.PB.pk===0&&i);i++)go({a:'poke'});go({tab:'pet'});assert(P().includes('肚子在打雷，不是天劫。'),'hungry line');
console.log('pet-banner ok');
// 三隻靈寵各一張動作圖，5 欄 5 列、每格 208×184（有損 WebP 帶透明：VP8X 標頭的寬高）
for(const k of [0,1,2]){const b=fs.readFileSync(require('path').join(__dirname,'..','img','pet-'+k+'.webp'));assert(b.toString('latin1',12,16)==='VP8X'&&b.readUIntLE(24,3)+1===1040&&b.readUIntLE(27,3)+1===920,'pet sheet '+k);}
