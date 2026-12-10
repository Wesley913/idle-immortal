// long descriptions translate with no Chinese left; lower MIN as each translation batch lands
const fs=require('fs'),assert=require('assert'),{scan}=require('./tools/enscan.js');
const MIN=18,bad=scan(fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8'),MIN);
assert(!bad.length,'untranslated text:\n'+bad.join('\n'));
console.log('enhelp ok');
