// 0.08.54 音效：預設關、不建立音訊；打開記得住；離線補算、背景、登入頁不響；同一種 1.2 秒只響一次；關掉就收
const fs=require('fs'),path=require('path'),assert=require('assert'),h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const store={},made=[],on={},els={};const P=()=>({setValueAtTime(v){assert(Number.isFinite(v));},linearRampToValueAtTime(){},exponentialRampToValueAtTime(v){assert(v>0,'指數曲線不能到 0');}});
class AC{constructor(){this.sampleRate=8000;this.currentTime=0;this.state='suspended';this.n=0;made.push(this);const N=()=>({connect(){},gain:P(),frequency:P(),Q:{},start:t=>{assert(t>=this.currentTime);this.n++;},stop(){}});
  for(const k of ['createGain','createBiquadFilter','createBufferSource','createOscillator'])this[k]=N;}createBuffer(c,L){const d=new Float32Array(L);return {getChannelData:()=>d};}
  resume(){this.state='running';return Promise.resolve();}suspend(){this.state='suspended';return Promise.resolve();}close(){this.state='closed';return Promise.resolve();}}
global.window={__TEST:1,addEventListener(){},AudioContext:AC};
global.document={hidden:false,documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},dataset:{},querySelectorAll:()=>[]}),addEventListener:(k,f)=>(on[k]=on[k]||[]).push(f)};
global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v);},removeItem(k){delete store[k];}};global.setInterval=()=>{};(0,eval)(h);
const d=window.__dbg,click=x=>{for(const f of on.click)f({target:{closest:()=>({dataset:x})}});};
(async()=>{if(d.gate)click({a:'gEnter'});click({a:'closeModal'});click({tab:'set'});assert(/data-a="sfx" aria-checked="false"/.test(els.panel.innerHTML)&&!made.length,'預設關');d.sfx('lv');assert(!made.length);
  click({a:'sfx'});await 0;await 0;await 0;const c=made[0];assert(c&&c.state==='running'&&store.ii_sfx==='1'&&c.n===d.SX.layer.length,'打開先響一聲');assert(!d.mu&&store.ii_music===undefined,'不動配樂');
  const cnt=f=>{const a=c.n;f();return c.n-a;};
  for(const k in d.SX){c.currentTime+=5;assert.strictEqual(cnt(()=>d.sfx(k)),d.SX[k].length,k);if(!/^(bolt|pet)/.test(k)){c.currentTime+=.5;assert.strictEqual(cnt(()=>d.sfx(k)),0,k+' 太密');}}
  c.currentTime+=5;for(const [g,k] of [['靈草','herb'],['礦材','mine'],['釣魚','fish'],['養殖','herb']]){c.currentTime+=5;assert.strictEqual(cnt(()=>d.sxDone('gather',{grp:g})),d.SX[k].length,g);}
  c.currentTime+=5;assert.strictEqual(cnt(()=>d.sxDone('craft',{grp:'丹藥'})),d.SX.make.length);assert.strictEqual(cnt(()=>d.sxDone('meditate',{})),0);
  c.currentTime+=5;document.hidden=true;assert.strictEqual(cnt(()=>d.sfx('lv')),0,'背景不響');document.hidden=false;
  click({a:'sfx'});assert(c.state==='closed'&&store.ii_sfx==='0');d.sfx('lv');click({tab:'meditate'});assert.strictEqual(made.length,1);
  for(const x of ['音效','採集、煉製、升級、天雷、突破與摸靈寵時的短音。'])assert(!/[一-鿿]/.test(d.trEN(x)),x);
  console.log('sfx ok');process.exit(0);})().catch(e=>{console.error(e);process.exit(1);});
