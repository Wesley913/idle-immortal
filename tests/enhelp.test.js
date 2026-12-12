// every text of 3+ Chinese characters translates with no Chinese left; KEEP never reaches the screen in English (切換為中文 and 天道版本 stay on purpose)
const fs=require('fs'),assert=require('assert'),{scan}=require('./tools/enscan.js');
const KEEP=/^(一二三四五六七八九十|天劫降臨|切換為中文|天道版本|.*\{n\}.*)$/;
const bad=scan(fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8'),3).filter(x=>!KEEP.test(x));
assert(!bad.length,'untranslated text:\n'+bad.join('\n'));
// sub-tab keys must survive translation, or the tabs stop switching in English
const src=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8'),pick=re=>src.match(re)[0];
const trEN=new Function(pick(/const EN_DICT=\{.*?\};/)+pick(/const EN_PUNC=.*?let enRe=null;/)+pick(/function trEN\(h\)\{[\s\S]*?\n.*?\}/)+'return trEN;')();
assert.strictEqual(trEN('<button data-g="煉體">煉體</button>'),'<button data-g="煉體">Body Tempering</button>');
// the player's 道號 stays as typed, above all in the input that saves it
for(const h of ['<input value="靈氣">','<h1 class="long">靈氣</h1>','<span data-raw>靈氣</span>'])assert.strictEqual(trEN(h),h);
console.log('enhelp ok');
