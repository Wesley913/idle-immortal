// every literal in journal messages L(...) translates with no Chinese left
const fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const pick=re=>src.match(re)[0];
const trEN=new Function(pick(/const EN_DICT=\{.*?\};/)+pick(/const EN_PUNC=.*?let enRe=null;/)+pick(/function trEN\(h\)\{[\s\S]*?\n.*?\}/)+'return trEN;')();
const js=src.split('<script>')[1].split('</script>')[0];const bad=[];const re=/\bL\(/g;let x;
while((x=re.exec(js))){let d=1,i=x.index+2;for(;i<js.length&&d;i++){if(js[i]=='(')d++;else if(js[i]==')')d--;}
  for(const [,lit] of js.slice(x.index+2,i-1).matchAll(/'([^']*)'/g)){const t=trEN(lit);if(/[一-鿿]/.test(t))bad.push(lit+' => '+t);}}
assert(!bad.length,'untranslated log text:\n'+bad.join('\n'));
assert.strictEqual(trEN('在靈田種下靈草，約 3 分後可收成'),'Planted Spirit Herb, ~3 min until harvest');
console.log('enlog ok');
