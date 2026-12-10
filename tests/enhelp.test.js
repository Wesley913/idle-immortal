// long descriptions translate with no Chinese left; lower MIN as each translation batch lands
const fs=require('fs'),assert=require('assert'),{scan}=require('./tools/enscan.js');
const MIN=18,bad=scan(fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8'),MIN);
assert(!bad.length,'untranslated text:\n'+bad.join('\n'));
// sub-tab keys must survive translation, or the tabs stop switching in English
const src=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8'),pick=re=>src.match(re)[0];
const trEN=new Function(pick(/const EN_DICT=\{.*?\};/)+pick(/const EN_PUNC=.*?let enRe=null;/)+pick(/function trEN\(h\)\{[\s\S]*?\n.*?\}/)+'return trEN;')();
assert.strictEqual(trEN('<button data-g="煉體">煉體</button>'),'<button data-g="煉體">Body Tempering</button>');
console.log('enhelp ok');
