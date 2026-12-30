// 測試與平衡工具讀遊戲原始碼都走這裡（0.08.67）：index.html 用 <script src="檔名?v=版本"> 先載入的本機 .js
// （英文翻譯、資料表），照順序接回主程式 <script> 的最前面，測試和 sim／econ 讀到的就和瀏覽器跑的是同一份。
// 用法：const html=require('./src').html;（tools/ 裡用 require('../src')）
//   html：接好的整頁（舊測試照常用 split('<script>')[1] 取程式）；raw：index.html 原文；files：載入的檔案（照順序）
//   read(file)：別的 index.html（例如 tests/tools/deaths.js 帶進來的路徑）照同樣方式接好
const fs=require('fs'),path=require('path');
const TAG=/<script src="([^"?]+)\?v=[^"]*"><\/script>\n?/g;
function read(file){
  const raw=fs.readFileSync(file,'utf8'),dir=path.dirname(file),tags=[...raw.matchAll(TAG)];
  const files=tags.map(m=>m[1]),code=files.map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n');
  let html=raw;for(const m of tags)html=html.replace(m[0],()=>'');
  html=html.replace('<script>',()=>'<script>'+code+'\n');
  return {raw,html,files,code};
}
module.exports={read,...read(path.join(__dirname,'..','index.html'))};
