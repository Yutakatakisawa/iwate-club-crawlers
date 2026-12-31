// Vercel のビルドで動く。公開中の takisawa-top の元（base.part1〜3 = source.tgz）をほどき、patch.mjs を head.html と soudan.html に当てて public/ に出す。
import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { createHash } from 'node:crypto';
const sha = b => createHash('sha1').update(b).digest('hex');
const BASE = { 'head.html': 'c017ca4878e9cbceaa2ef32af753022d60dbce13', 'soudan.html': '9766aa1bcfa532dd411678e2b2b102e6d86dfc35' };
fs.mkdirSync('base', { recursive: true }); execSync('cat base.part1 base.part2 base.part3 | tar xz -C base');
const walk = (d, o = []) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); f.isDirectory() ? walk(p, o) : o.push(p); } return o; };
const find = n => { const h = walk('base').filter(p => path.basename(p) === n && sha(fs.readFileSync(p)) === BASE[n]); if (h.length !== 1) throw Error(`${n}: 公開中と同じ元が ${h.length} 個`); return h[0]; };
const root = path.dirname(find('head.html')); if (path.dirname(find('soudan.html')) !== root) throw Error('置き場所が違う');
console.log('ROOT', root, 'FILES', walk('base').length, 'TOP', fs.readdirSync('base').slice(0, 60).join(' '));
for (const f of walk('base').filter(p => /vercel\.json$|\.vercelignore$|package\.json$/.test(p) || /(^|\/)api\//.test(p))) console.log('CONF', f, fs.readFileSync(f, 'utf8').slice(0, 6000));
const P = await import('./patch.mjs');
fs.cpSync(root, 'public', { recursive: true }); for (const f of ['vercel.json', '.vercelignore', '.gitignore']) fs.rmSync('public/' + f, { force: true }); fs.rmSync('public/.vercel', { recursive: true, force: true });
for (const [n, f] of [['head.html', P.head], ['soudan.html', P.soudan]]) { const t = f(fs.readFileSync('public/' + n, 'utf8')); fs.writeFileSync('public/' + n, t); console.log('OUT', n, sha(Buffer.from(t))); }
console.log('PUBLIC', walk('public').length);
