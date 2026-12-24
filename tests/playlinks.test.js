// 0.05.35 設定頁「其他遊玩管道」：回報問題下方，GitHub 版與 itch.io 版各開新分頁，註明存檔各自獨立
const assert=require('assert');
const {els,clk}=require('./load');
const go=x=>clk({target:{closest:()=>({dataset:x})}});
go({tab:'set'});go({a:'sub',sk:'set',g:'關於'});const h=els.panel.innerHTML;
const at=h.indexOf('其他遊玩管道');
assert(at>h.indexOf('<span>回報問題</span>')&&at<h.indexOf('<span>更新紀錄</span>'),'card sits between 回報問題 and 更新紀錄');
const card=h.slice(at,h.indexOf('</div></div>',at));
assert(card.includes('href="https://wesley913.github.io/idle-immortal/" target="_blank" rel="noopener"'),'GitHub link, new tab');
assert(card.includes('href="https://agscorp.itch.io/idle-immortal" target="_blank" rel="noopener"'),'itch link, new tab');
assert(card.includes('存檔各自獨立'),'saves are separate note');
console.log('playlinks ok');
