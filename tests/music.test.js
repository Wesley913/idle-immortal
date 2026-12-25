// 0.07.96 古琴配樂：預設關、不建立音訊；開關記得住；重新開啟後要玩家點一下才響；切走停、回來續；關掉就收。編出來的音都在五聲音階裡、不排到過去
const fs=require('fs'),path=require('path'),assert=require('assert'),h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
assert(!/new Audio\(|\.(mp3|ogg|wav|m4a)\b/.test(h),'不用音檔');
const boot=(store,ac)=>{const els={},on={},made=[],iv=[];
  const P=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},setValueCurveAtTime(c,t,d){assert(c.every(v=>v>.8&&v<1.3)&&d>0,'滑音幅度');}}),N=()=>({connect(){},gain:P(),frequency:P(),playbackRate:P()});
  class AC{constructor(){this.sampleRate=8000;this.currentTime=0;this.state='suspended';this.destination={};this.notes=[];made.push(this);}resume(){this.state='running';return Promise.resolve();}suspend(){this.state='suspended';return Promise.resolve();}close(){this.state='closed';return Promise.resolve();}
    createGain(){return N();}createBiquadFilter(){return N();}createConvolver(){return N();}createBuffer(c,L){const d=[new Float32Array(L),new Float32Array(L)];return {length:L,getChannelData:i=>d[i]};}createBufferSource(){const s=N(),c=this;s.start=t=>{assert(t>=c.currentTime,'不排到過去');c.notes.push([t,s.buffer]);};return s;}}
  global.window={__TEST:1,addEventListener:(k,f)=>on[k]=f};if(ac)window.AudioContext=AC;
  global.document={hidden:false,documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(k,f)=>(on[k]=on[k]||[]).push?on[k].push(f):0};
  global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v);},removeItem(k){delete store[k];}};global.setInterval=f=>{iv.push(f);return iv.length;};global.clearInterval=i=>{iv[i-1]=()=>{};};const st=global.setTimeout;global.setTimeout=f=>{f();return 0;};
  (0,eval)(h.replace('window.__dbg={','window.__dbg={muM,get mu(){return mu},'));global.setTimeout=st;
  return {els,made,iv,click:x=>{global.setTimeout=f=>{f();return 0;};for(const f of on.click)f({target:{closest:()=>({dataset:x})}});global.setTimeout=st;},vis:v=>{document.hidden=v;for(const f of on.visibilitychange)f();},d:window.__dbg};};
// 沒有音訊功能的瀏覽器：不顯示開關、不出錯
{const g=boot({},false);g.click({tab:'set'});assert(!g.els.panel.innerHTML.includes('data-a="music"'));}
const store={};{const g=boot(store,true);g.click({tab:'set'});assert(/data-a="music" aria-checked="false"/.test(g.els.panel.innerHTML)&&!g.made.length,'預設關');
  g.click({a:'music'});const c=g.made[0];assert(c&&c.state==='running'&&store.ii_music==='1'&&c.notes.length,'打開就彈');assert(/data-a="music" aria-checked="true"/.test(g.els.panel.innerHTML));
  g.vis(true);assert(c.state==='suspended','切走停');const n=c.notes.length;for(let i=0;i<50;i++)g.iv.forEach((f,k)=>k===g.d.mu.iv-1&&f());assert.strictEqual(c.notes.length,n,'停著的時候不會一直排');g.vis(false);assert(c.state==='running','回來續');
  // 彈十分鐘：音都在五聲裡、句子之間有空、記憶不會一直長
  const tick=g.iv[g.d.mu.iv-1];for(let s=0;s<600;s+=.5){c.currentTime=s;tick();}
  const ids=Object.keys(g.d.mu.b);assert(ids.every(i=>[0,2,5,7,9].includes(+i.split('/')[0]%12))&&ids.length<=30,'五聲 '+ids);const t=c.notes.map(x=>x[0]).sort((a,b)=>a-b);assert(t.length>200&&t.length<700,'疏密 '+t.length);assert(Math.max(...t.map((x,i)=>i?x-t[i-1]:0))<10,'沒有長時間沒聲音');
  g.click({a:'music'});assert(c.state==='closed'&&!g.d.mu&&store.ii_music==='0','關掉就收');g.click({tab:'meditate'});assert.strictEqual(g.made.length,1,'關了點別的不響');g.click({tab:'set'});g.click({a:'music'});}
{const g=boot(store,true);assert(!g.made.length,'重新開啟先不出聲');g.click({tab:'meditate'});assert(g.made.length===1&&g.made[0].state==='running','點一下就接著彈');}
console.log('music ok');process.exit(0);
