const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S;S.ul={gather:true,home:true,craft:true,combat:true,farm:true};const go=x=>clk({target:{closest:()=>({dataset:x})}});
// attribute values: start 10, +2/layer, +10/breakthrough
go({tab:'char'});let h=els.panel.innerHTML;['根骨','靈力','身法','神識','悟性','福緣'].forEach(k=>assert(h.includes(k),k));assert(h.includes('境界倍率 ×1'));assert(!h.includes('NaN'),'no NaN before 奇功 is learned');
// attributes follow the 屬性成長 table: start values, then per layer and per breakthrough by realm
S.eq={w:null,a:null,t:null};S.realm=0;S.layer=1;assert(d.attr('gen')===10&&d.attr('wu')===100&&d.attr('fu')===60,'start');
S.layer=4;assert(d.attr('gen')===19&&d.attr('ling')===22&&d.attr('wu')===100,'煉氣 layers');
S.realm=0;S.layer=10;const hp9=d.maxHp();S.realm=1;S.layer=1;assert(d.attr('gen')===10+27+400&&d.attr('sen')===19,'築基 entry');
go({tab:'char'});assert(els.panel.innerHTML.includes('本境偏重')&&els.panel.innerHTML.includes('×4'),'mark');
assert(d.maxHp()>hp9*2,'跨界: 築基一層 hp > 2× 煉氣十層 '+hp9+' → '+d.maxHp());
S.realm=8;S.layer=10;go({tab:'char'});assert(els.panel.innerHTML.includes('×18.1萬'),'top ×4^8 × 1.12^9');
assert(els.panel.innerHTML.includes('出手速度')&&!els.panel.innerHTML.includes('閃避率')&&els.panel.innerHTML.includes('暴擊率')&&els.panel.innerHTML.includes('福緣加成'));
// when 歷練 opens (築基一層) the first zone is winnable in same-tier gear (~8% 生命 a mob)
S.realm=1;S.layer=1;S.xp.sword=0;S.xp.vit=0;S.eq={w:'w0',a:'a0'};S.hp=d.maxHp();S.inv={};S.ring=6;
S.qi=1e9;go({a:'fight',z:'0'});d.advance(60e3);// 1 min in same-tier gear: still standing (no regen in 歷練)
assert(S.act&&S.act.t==='combat'&&S.hp>d.maxHp()*0.3&&d.lv('sword')>=2,'can win in zone 0 in tier-0 gear '+d.lv('sword')+' '+S.hp+'/'+d.maxHp()+' '+JSON.stringify(S.log.slice(0,3).map(e=>e.m)));console.log('zone0 3min: sword lv',d.lv('sword'),'hp',Math.floor(S.hp)+'/'+d.maxHp());
// 時間條: the faster side strikes more often; overflow carries to the next strike
{S.realm=4;S.layer=5;S.hp=1e12;S.qi=1e12;S.act={t:'combat',z:0,prog:0,rp:0,heat:0};d.encounter('mob');S.cm.hp=1e12;
 const R=Math.random;Math.random=()=>0.99;let mine=0;const h0=S.cm.hp;for(let i=0;i<20;i++){const c=S.cm.hp;d.advance(600);if(S.cm.hp<c)mine++;}Math.random=R;
 assert(mine>=15&&S.cm.g[0]<3000,'fast side strikes most turns '+mine);go({tab:'char'});assert(els.panel.innerHTML.includes('出手速度'));}
// 六角屬性圖: a bare 渡劫期 十層 fills the frame exactly; bonuses go past it, up to 1.25×
{const R=()=>{go({tab:'char'});return [...els.panel.innerHTML.matchAll(/<polygon points="([^"]*)"/g)].map(m=>m[1].split(' ').map(p=>{const [x,y]=p.split(',');return Math.hypot(x-160,y-112);}))[3];};
 S.gd={};S.cl={i:{},m:{},p:{}};S.mx={};S.realm=8;S.layer=10;let r=R();assert(r.length===6&&r.every(q=>Math.abs(q-72)<0.2),'full '+r);
 S.layer=1;S.realm=0;r=R();assert(r.every(q=>q>=5&&q<72),'start '+r);
 S.realm=8;S.layer=10;S.mx={vit:{0:1e12,1:1e12}};r=R();assert(r[0]>73&&r[0]<=5+67*1.25+0.2&&Math.abs(r[1]-72)<0.2,'煉體 pushes 根骨 out '+r);}
console.log('attr ok');
