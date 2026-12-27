// 回憶碎片（0.08.47）：大境界與四個主技能、體魄、奇功、治療 90 級各一片，四個主技能都 90 級再一片；拾得才看得到圖，看過紅點就熄；繼承前世會帶走
const fs=require('fs'),path=require('path'),assert=require('assert');const {els,clk}=require('./load');
const d=window.__dbg,go=x=>clk({target:{closest:()=>({dataset:x})}});let S=d.S;
if(d.gate)go({a:'gEnter'});go({a:'closeModal'});assert.strictEqual(d.mmN(),0);
for(let i=0;i<d.MEM.length;i++)assert(fs.existsSync(path.join(__dirname,'..','img','mem-'+i+'.webp')));
d.hrOpen();go({a:'hrTab',i:'mem'});let b=els.hrb.innerHTML;assert(!/data-a="mem"/.test(b)&&b.includes('築基期')&&b.includes('採集 Lv 90'));
go({a:'mem',i:'0'});assert(!els.modal.innerHTML,'沒拾得的打不開');
S.realm=2;d.render();assert.deepStrictEqual(S.mm,{0:1,1:1});assert(/data-i="1"/.test(els.hrb.innerHTML));
S.xp.gather=1e15;d.render();assert.strictEqual(S.mm[9],1);assert.strictEqual(d.mmN(),3);
S.xp.meditate=S.xp.craft=1e15;d.render();assert(S.mm[15]===undefined&&/四主技能 Lv 90/.test(els.hrb.innerHTML),'還差鬥級');
S.xp.sword=S.xp.vit=S.xp.wander=S.xp.heal=1e15;d.render();for(const i of [12,13,14,15])assert.strictEqual(S.mm[i],1,'片 '+i);for(const i of [8,10,11,12,13,14,15])delete S.mm[i];for(const k of ['meditate','craft','sword','vit','wander','heal'])S.xp[k]=0;
go({a:'mem',i:'1'});assert(els.modal.innerHTML.includes('img/mem-1.webp')&&S.mm[1]===0&&d.mmNew()===2);go({a:'closeModal'});
d.hrClose(1);const mm={...S.mm};S.realm=0;S.xp.gather=0;S.mm={};d.rbTake({so:[],mm});d.memCheck();assert.deepStrictEqual(S.mm,mm,'帶到下一世');
assert.deepStrictEqual(d.normalize({...S,mm:'x'}).mm,{});const o={...S};delete o.mm;assert.deepStrictEqual(d.normalize(o).mm,{},'舊存檔');
for(const x of Object.values(d.MML).flat())assert(d.TKE[x],x);for(const m of d.MEM)for(const x of [m[0],m[1]])assert(!/[一-鿿]/.test(d.trEN(x)),x);
console.log('memory ok');
