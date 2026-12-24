const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
// 天尊三階段立繪（0.06.95）：化神期少年、大乘期成年；可切換已解鎖的，轉世後留著
const go=x=>clk({target:{closest:()=>({dataset:x})}});
const d=window.__dbg,S=()=>d.S,page=()=>{go({tab:'char'});return els.panel.innerHTML;};
assert.deepStrictEqual([0,1,2,3,4,5,6,7,8].map(d.lkAt),[0,0,0,0,1,1,1,2,2],'stage by realm');
let h=page();assert(h.includes('img/tz-child.webp')&&h.includes('化神期解鎖')&&h.includes('大乘期解鎖'),'child, two silhouettes');
go({a:'look',i:'2'});assert.strictEqual(d.lkNow(),0,'locked look refused');
S().realm=4;h=page();assert(h.includes('img/tz-teen.webp')&&!h.includes('化神期解鎖')&&h.includes('大乘期解鎖'),'teen');
go({a:'look',i:'0'});assert.strictEqual(d.heroImg(),'tz-child','pick an earlier look');go({a:'look',i:'1'});assert.strictEqual(S().look,null,'own stage = follow the realm');
// 舊存檔：依境界補解鎖；亂填的值修掉
const old=(o)=>d.normalize(Object.assign(JSON.parse(JSON.stringify(S())),o));
{const o=JSON.parse(JSON.stringify(S()));delete o.look;delete o.lk;o.realm=7;const n=d.normalize(o);assert(n.look===null&&n.lk===0,'old save');}
assert(old({realm:0,lk:0,look:2}).look===null&&old({realm:0,lk:2,look:2}).look===2&&old({lk:'x',look:9}).lk===0,'bad values');
// 轉世：回到幼年，樣貌仍可選
S().realm=8;S().look=0;d.resetToGate();assert(S().realm===0&&d.lkNow()===0&&d.lkMax()===2,'rebirth keeps unlocks');
go({a:'look',i:'2'});assert.strictEqual(d.heroImg(),'tz-adult','adult after rebirth');
S().hero='xm';assert.strictEqual(d.heroImg(),'xm-adult','xuanming follows the same looks');h=page();assert(h.includes('img/xm-adult.webp')&&h.includes('class="looks xm"')&&h.includes('玄命立繪'),'xm look card');
for(const f of ['tz-child','tz-teen','tz-adult','tz-looks','tz-child-eyes','tz-teen-eyes','tz-adult-eyes','xm-child','xm-teen','xm-adult','xm-looks','xm-child-eyes','xm-teen-eyes','xm-adult-eyes'])assert(fs.existsSync(require('path').join(__dirname,'..','img',f+'.webp')),f);
// 表情：每個有登記的角色都有圖檔，貼的位置在立繪範圍內
assert(Object.keys(d.TZF).length===6);for(const k in d.TZF){const [x,y,w,h]=d.TZF[k];assert(fs.existsSync(require('path').join(__dirname,'..','img',k+'-face.webp'))&&x>=0&&y>=0&&x+w<=864&&y+h<=1152,'face '+k);}
assert(!/(^|})\.tz[ {]/m.test(fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8')),'.tz 樣式只能給 #tz 裡面，不然會套到 .looks.tz');
console.log('portrait ok');
