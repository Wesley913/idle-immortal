// 手機手感的底線：hover 只給滑鼠、輸入框 16px 以上、不禁止縮放、安全區要有 viewport-fit=cover
const fs=require('fs'),assert=require('assert');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8'),css=html.split('<style>')[1].split('</style>')[0];
const vp=html.match(/<meta name="viewport" content="([^"]*)"/)[1];assert(vp.includes('viewport-fit=cover')&&!/user-scalable|maximum-scale/.test(vp),'viewport '+vp);
assert(!css.replace(/@media\(hover:hover\) and \(pointer:fine\)\{[^{}]*\{[^}]*\}\}/g,'').includes(':hover'),'ungated :hover');
for(const m of html.matchAll(/<(?:input|select)\b[^>]*style="[^"]*font:inherit;(?!font-size:(?:1[6-9]|[2-9]\d)px)[^>]*>/g))assert.fail('field under 16px: '+m[0].slice(0,80));
for(const m of css.matchAll(/(?:^|[}\n])([^{}]*\b(?:input|textarea|select)\b[^{}]*)\{([^}]*)\}/g)){const z=m[2].match(/font-size:([\d.]+)px/);if(z)assert(+z[1]>=16,m[1].trim()+' '+z[0]);}
console.log('mobile ok');
