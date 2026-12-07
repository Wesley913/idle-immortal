// 儲物戒 sort: 種類 (default) / 價值 (p × n) / 數量 / 最新 (last acquired)
const fs=require('fs'),assert=require('assert');
const js=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const els={};global.window={__TEST:1,addEventListener(){}};let clk;
global.document={documentElement:{dataset:{}},getElementById:i=>els[i]||(els[i]={innerHTML:'',style:{},querySelectorAll:()=>[]}),addEventListener:(t,f)=>{if(t==='click')clk=f}};
global.localStorage={getItem:()=>null,setItem(){}};global.setInterval=()=>{};eval(js);
const d=window.__dbg,S=d.S,go=x=>clk({target:{closest:()=>({dataset:x})}}),I=d.ITEMS;
S.inv={};S.mk={t:Date.now(),g:[],b:[]};
const N=Date.now;let t=1000;Date.now=()=>t;
d.addItem('h0',50);t=2000;d.addItem('p0',1);t=3000;d.addItem('o0',5);Date.now=N;
const kind=d.bagIds('all');assert.deepStrictEqual([...kind].sort(),['h0','o0','p0'],'ids');
go({a:'bo',i:'n'});assert.deepStrictEqual(d.bagIds('all'),['h0','o0','p0'],'by count');
go({a:'bo',i:'t'});assert.deepStrictEqual(d.bagIds('all'),['o0','p0','h0'],'newest');
go({a:'bo',i:'v'});const v=d.bagIds('all'),w=id=>I[id].p*S.inv[id];assert(w(v[0])>=w(v[1])&&w(v[1])>=w(v[2]),'by value '+v);
go({a:'bo',i:'k'});assert(S.bo===undefined&&d.bagIds('all').join()===kind.join(),'back to 種類');
go({tab:'bag'});assert(Object.values(els).some(e=>String(e.innerHTML).includes('data-a="bo"')),'sort buttons shown');
console.log('bagsort ok');
