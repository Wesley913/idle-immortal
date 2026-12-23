// 0.05.32 靈寵頁橫幅小景：橫幅裡只有靈寵與對話泡泡（名字、特性在下面的數值卡，不擋靈寵）；三條不寫數字；餵食、幫工、日記、習性四個分頁
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),H=3600e3,P=()=>els.panel.innerHTML;
S.ul={gather:true,home:true,craft:true,combat:true,market:true,pet:true};S.realm=3;S.xp.meditate=1e6;
S.pet={cur:2,h:null,fz:Date.now()+6*H,sy:50,st:Date.now(),am:75,ad:Date.now(),fk:{t:Date.now()+H,k:['pill','herb','food']}};S.inv={p1:3};
go({tab:'pet'});let h=P();
const ban=h.slice(h.indexOf('<div class="pt-ban"'),h.indexOf('<div class="card pt-st"'));
assert(ban.includes('id="pcv"')&&ban.includes('id="psay"'),'banner: canvas and bubble');
assert(!ban.includes('class="tag"')&&!ban.includes('歷練傷害'),'name and effect are not in the banner');
assert(h.includes('<b>青羽靈鶴</b><span class="tag">歷練傷害 +10%</span>'),'name and effect in the stats card');
assert(h.includes('今天的雲很適合起飛。'),'its own line');
{const st=h.slice(h.indexOf('<div class="pt-b3">'),h.indexOf('role="tablist"')).replace(/aria-label="[^"]*"|style="[^"]*"/g,'');assert(!/\d+\s*%/.test(st),'bars show no numbers');}
assert((h.match(/data-a="ptab"/g)||[]).length===4&&h.includes('>日記<')&&h.includes('>習性<'),'four tabs');
assert(h.includes('data-a="feed" data-i="pill"')&&h.includes('×3')&&!h.includes('data-a="feed" data-i="herb"')&&h.includes('儲物戒裡沒有'),'feed cards: stocked kinds, empty ones dimmed');
go({a:'feed',i:'pill'});assert(S.inv.p1===2&&P().includes('收到，親密度記上一筆。'),'the pet answers when fed');
go({a:'ptab',i:'log'});assert(P().includes('pt-log')&&P().includes('餵青羽靈鶴吃了'),'diary: the pet lines from the log');
go({a:'ptab',i:'dp'});assert(P().includes('data-a="dispatch" data-i="med"')&&P().includes('選一件事給牠做'),'job cards');
go({tab:'meditate'});go({tab:'pet'});assert(P().includes('data-a="feed" data-i="pill"'),'back to the feed tab after leaving');
go({a:'dispatch',i:'med'});h=P();assert(h.includes('id="psay"')&&h.includes('吸氣，吐氣，這口算你的。')&&h.includes('data-a="dpGet"'),'at work: the pet stays, with a job line');
S.pet.dp.t=Date.now()-2*H;go({tab:'pet'});assert(P().includes('領取：靈氣 +'),'the button lists the pouch');
go({a:'dpGet'});go({tab:'pet'});go({a:'poke'});go({tab:'pet'});assert(P().includes('摸頭不加同步率，但可以多摸。'),'poke');
S.pet.fz=Date.now()+0.5*H;go({tab:'pet'});go({a:'poke'});go({a:'poke'});go({tab:'pet'});assert(P().includes('肚子在打雷，不是天劫。'),'hungry line');
console.log('pet-banner ok');
// 三隻靈寵各一張動作圖，5 欄 5 列、每格 208×184（有損 WebP 帶透明：VP8X 標頭的寬高）
for(const k of [0,1,2]){const b=fs.readFileSync(require('path').join(__dirname,'..','img','pet-'+k+'.webp'));assert(b.toString('latin1',12,16)==='VP8X'&&b.readUIntLE(24,3)+1===1040&&b.readUIntLE(27,3)+1===920,'pet sheet '+k);}
