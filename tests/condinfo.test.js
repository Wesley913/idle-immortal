// 狀態 tags are buttons; tapping one opens its cause, effect and cure
const assert=require('assert');
const {els,clk}=require('./load');
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
S.en.q=0;S.hp=1;d.advance(100);go({tab:'char'});
const h=els.st.innerHTML;assert(h.includes('data-a="cond" data-i="q"')&&h.includes('data-i="h"'),'tags are buttons');
for(const k of ['q','j','s','d','h']){document.getElementById('modal').innerHTML='';go({a:'cond',i:k});const m=els.modal.innerHTML;
  assert(m.includes('成因')&&m.includes('效果')&&m.includes('解除')&&m.includes('closeModal'),'modal '+k);}
console.log('cond info ok');
