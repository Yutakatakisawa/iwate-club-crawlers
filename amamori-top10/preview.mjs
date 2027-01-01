// 手元で組み立てて見る： node preview.mjs <いまの雨漏りページ> <いまの仙台ページ> <出力先>
import fs from 'node:fs';import * as P from './patch.mjs';
const [,,v,n,o]=process.argv,R=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8'),a={css:R('add/add.css')};
for(const k of ['svc-ima','svc-chosa','svc-kouji','sen-basho','sen-chosa','sen-kouji'])a[k]=R(`add/${k}.html`);
fs.mkdirSync(o+'/img',{recursive:true});fs.cpSync(new URL('img/',import.meta.url),o+'/img/t10',{recursive:true});
fs.writeFileSync(o+'/a.html',P.serviceAdd(fs.readFileSync(v,'utf8'),a));fs.writeFileSync(o+'/sendai-amamori.html',P.sendaiAdd(fs.readFileSync(n,'utf8'),a));
