// List game text (patch notes excluded) that still shows Chinese in English mode.
// usage: node tests/tools/enscan.js [min Chinese characters]
const fs=require('fs'),path=require('path');
const zh=s=>(s.match(/[一-鿿]/g)||[]).length;
function scan(src,min=1){
  const pick=re=>src.match(re)[0],dict=pick(/const EN_DICT=\{.*?\};/),talk=pick(/const TKE=\{.*?\};/),TKE=new Function(talk+'return TKE;')();// 聊聊整句查 TKE，不經過 trEN
  const trEN=new Function(dict+pick(/const EN_PUNC=.*?let enRe=null;/)+pick(/function trEN\(h\)\{[\s\S]*?\n.*?\}/)+'return trEN;')();
  const main=src.replace(dict,'').replace(talk,'').replace(pick(/const PATCH_NOTES=\[[\s\S]*?\n?\];/),'');
  const a=main.indexOf('<script>'),b=main.lastIndexOf('</script>'),seg=new Set();
  const html=(main.slice(0,a)+main.slice(b)).replace(/<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g,'');
  const lits=[...main.slice(a,b).matchAll(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g)].map(m=>m[0]).filter(s=>s[0]!=='/').map(s=>s.slice(1,-1));
  for(const s of [...lits,html])for(const t of s.split(/<[^>]*>|\$\{[^}]*\}/))if(zh(t)>=min)seg.add(t);
  return [...seg].filter(s=>zh(TKE[s]||trEN(s)));
}
module.exports={scan};
if(require.main===module){const r=scan(fs.readFileSync(path.join(__dirname,'../../index.html'),'utf8'),+process.argv[2]||1);console.log(r.join('\n')+'\n'+r.length+' left');}
