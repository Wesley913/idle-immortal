// 返回手勢（0.07.88）：由上往下一次關一層；沒東西可關才提示，提示期間不攔、之後恢復；引導中不關引導
const assert=require('assert');const {els,clk}=require('./load');
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}});
assert(d.gate&&!d.backStep(),'開場畫面沒有東西可關');go({a:'gEnter'});for(const k of ['gather','craft','combat','market','home'])S.ul[k]=true;S.mail={};d.render();go({a:'closeModal'});
assert(!d.backStep(),'洞府沒開東西');
// 視窗：按它自己的關閉鈕；沒有關閉鈕也不離開
let n=0,q='';els.modal.innerHTML='<div>';els.modal.querySelector=s=>(q=s,{click(){n++;els.modal.innerHTML='';}});
d.hrOpen();els.modal.innerHTML='<div>';assert(d.backStep()&&n===1&&d.hr&&/closeModal/.test(q),'先關視窗，靜室還在');
els.modal.innerHTML='<div>';els.modal.querySelector=()=>null;assert(d.backStep()&&els.modal.innerHTML);els.modal.innerHTML='';
// 靜室：先收頁面，再離開
go({a:'hrTab',i:'bag'});assert(d.backStep()&&d.hr.m==='talk');assert(d.backStep()&&!d.hr);assert(!d.backStep());
// 選單、道具小卡
go({a:'moList'});assert(d.backStep()&&!d.backStep(),'更多選單');
S.inv={h0:5};go({tab:'bag'});go({a:'bsel',i:'h0'});assert(els.panel.innerHTML.includes('bdk'));assert(d.backStep()&&!els.panel.innerHTML.includes('bdk')&&!d.backStep(),'道具小卡');
console.log('back ok');
