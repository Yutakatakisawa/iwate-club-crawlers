// Vercel のビルドで動く。元のページ（base）に、このフォルダの新しい部分だけを差し込んで public/ に出す。
//   node build.mjs <service|rank|sendai> <GitHubのコミット>
// sendai は、元のファイル一式がそのまま置いてあり、sendai-amamori.html にだけ3つの欄を足す（もう入っていれば何もしない）
import fs from 'node:fs';import {execSync} from 'node:child_process';import {createHash} from 'node:crypto';
const [,,kind,commit]=process.argv,raw=`https://raw.githubusercontent.com/yutakatakisawa/iwate-club-crawlers/${commit}/amamori-top10/`;
const sha=b=>createHash('sha1').update(b).digest('hex');
const get=async p=>{for(let i=0;i<4;i++){const r=await fetch(raw+p);if(r.ok)return Buffer.from(await r.arrayBuffer());await new Promise(f=>setTimeout(f,1500))}throw Error('取れない: '+p)};
const M=JSON.parse(await get('manifest.json')),file=async p=>{const b=await get(p);if(sha(b)!==M.files[p])throw Error('中身が違う: '+p);return b};
fs.writeFileSync('patch.mjs',await file('patch.mjs'));const P=await import('./patch.mjs');
const add=async k=>Object.fromEntries(await Promise.all(M.add[k].map(async p=>[p==='add/add.css'?'css':p.slice(4,-5),(await file(p)).toString()])));
if(kind==='sendai'){
 const S='sendai-amamori.html',src=fs.readdirSync('.').filter(f=>!/^(\.|public$|patch\.mjs$|b\.mjs$|vercel\.json$|node_modules$)/.test(f));
 fs.mkdirSync('public/img/t10',{recursive:true});for(const f of src)fs.cpSync(f,'public/'+f,{recursive:true});
 const o=P.sendaiAdd(fs.readFileSync(S,'utf8'),await add('sendai'));fs.writeFileSync('public/'+S,o);
 for(const p of M.sendai)fs.writeFileSync('public/img/t10/'+p.split('/').pop(),await file(p));
 console.log('sendai OK',sha(fs.readFileSync(S)),'->',sha(o),fs.readdirSync('public').length,'files');process.exit(0);
}
fs.mkdirSync('public/img/t10',{recursive:true});
if(kind==='service'){fs.mkdirSync('base');execSync('tar xzf base.tgz -C base')}
const main=kind==='service'?'a.html':'index.html',src=fs.readFileSync('base/'+main);
if(sha(src)!==M.base[main])throw Error('元のページが変わっています: '+sha(src));
fs.cpSync('base','public',{recursive:true});for(const f of ['vercel.json','.vercelignore'])fs.rmSync('public/'+f,{force:true});
const out=kind==='service'?P.serviceAdd(P.service(src.toString(),(await file('ranking.html')).toString()),await add('service')):P.rank(src.toString(),JSON.parse(await file('rank-parts.json')));
fs.writeFileSync('public/'+main,out);
for(const p of M[kind])fs.writeFileSync('public/img/t10/'+p.split('/').pop(),await file(p));
console.log(kind,'OK',main,sha(out),fs.readdirSync('public').join(' '),fs.readdirSync('public/img/t10').length);
