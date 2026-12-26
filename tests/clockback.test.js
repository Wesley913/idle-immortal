// 手機時間被往回調（自動校時、手動改時間）時：動作照走、提示照常消失、坐下與攪湯的姿勢不會讀到不存在的格子
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const ctx=()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>{t[k]=v;return true}});
const els={};let raf;global.window={__TEST:1,addEventListener(){},matchMedia:()=>({matches:false}),requestAnimationFrame(){}};global.matchMedia=window.matchMedia;global.requestAnimationFrame=f=>{raf=f};
global.Image=function(){this.naturalWidth=320;this.naturalHeight=180;};
global.document={documentElement:{dataset:{}},createElement:()=>({width:0,height:0,style:{},getContext:ctx}),getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener(){}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};
let now=2e12;Date.now=()=>now;
eval(h.split('<script>')[1].split('</script>')[0].replace('window.__dbg={','window.__dbg={frame,HM,HD,sitK,stirK,poseMs,RM,toast,expireToasts,toastN:()=>toasts.length,vNow,'));
const d=window.__dbg,S=d.S,BACK=9*3600e3;d.gate=null;// 登入頁蓋住時本來就不必每格重畫（0.08.44）
// 主畫面迴圈：倒退後每 40 毫秒仍要重畫
els.pet={width:384,height:288,style:{},getContext:ctx};let drawn=0;Object.defineProperty(d.RM,'t',{get(){return this._t||0},set(v){this._t=v;drawn++;}});
S.act={t:'skill',sk:'meditate',id:7,prog:0};const run=n=>{drawn=0;for(let i=0;i<n;i++){now+=40;d.frame();}return drawn;};
assert.strictEqual(run(25),25);d.HM.g='sit';d.HM.t=d.vNow();d.toast('測試');now-=BACK;assert(run(25)>=24,'畫面停住');
// 姿勢：時間不為負，格子都存在
now-=BACK;assert(d.poseMs('sit')>=0);assert(d.sitK() in d.HD,'坐姿 '+d.sitK());assert(d.stirK(d.poseMs('sit')) in d.HD);
// 提示 3.5 秒後照樣消失
now+=4000;d.expireToasts();assert.strictEqual(d.toastN(),0,'提示卡住');
// 新寫的場景也要用 vNow：畫面函式不可直接拿 Date.now() 當動畫時間
assert(!/now=Date\.now\(\),t=now\/1000/.test(h));
console.log('clockback ok');
