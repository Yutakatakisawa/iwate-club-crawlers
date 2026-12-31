// いま公開中のサイトの全ファイルを引き継ぎ（sha1で照合）、新しいファイルを足して public/ に出す。
// 使い方: node build.mjs reform|tafron <コミットID>
import {createHash} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';
const [,,kind,sha]=process.argv,RAW=`https://raw.githubusercontent.com/yutakatakisawa/iwate-club-crawlers/${sha}/takisawa/`;
const sha1=b=>createHash('sha1').update(b).digest('hex');
async function get(u){let e;for(let i=0;i<6;i++){try{const r=await fetch(u);if(r.ok)return Buffer.from(await r.arrayBuffer());e=`${r.status}`;if(r.status===404)break}catch(x){e=x.message}await new Promise(r=>setTimeout(r,400*2**i))}throw new Error(`取得できない ${u} (${e})`)}
async function put(p,b){const f='public/'+p;await mkdir(dirname(f),{recursive:true});await writeFile(f,b)}
async function each(list,fn,n=48){let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<list.length)await fn(list[i++])}))}
const M=JSON.parse(await get(`${RAW}deploy/${kind}-files.json`)),N=JSON.parse(await get(`${RAW}deploy/${kind}-new.json`));
const live=await get(M.from+'?b='+Date.now()),X=N.index;
if(sha1(live)!==X.from)throw new Error(`公開中の index.html が想定と違う（ほかで更新された可能性）: ${sha1(live)}`);
let cs=Array.from(live.toString('utf8'));   // 位置は文字数（絵文字も1文字）で数える
for(const [p,d,t] of [...X.ops].reverse())cs=cs.slice(0,p).concat(t,cs.slice(p+d));
const html=cs.join('');
if(sha1(Buffer.from(html))!==X.to)throw new Error('差し込み後の index.html が想定と違う');
await put('index.html',Buffer.from(html));
let ok=0;
await each(Object.entries(M.files),async([p,h])=>{const b=await get(M.from+p.split('/').map(encodeURIComponent).join('/'));if(sha1(b)!==h)throw new Error(`中身が一覧と違う ${p}`);await put(p,b);ok++});
let add=0;
await each(Object.entries(N.files),async([p,h])=>{const b=await get(`${RAW}out/${kind}/${p}`);if(sha1(b)!==h)throw new Error(`新しいファイルが壊れている ${p}`);await put(p,b);add++});
console.log(`${kind}: 引き継ぎ ${ok} / ${Object.keys(M.files).length}  新規 ${add}`);
if(ok!==Object.keys(M.files).length)process.exit(1);
