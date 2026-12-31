// daisho-logo3d を組み立てる：変えるファイルだけこのリポジトリの版にして、残りは今の公開分をそのまま使う
// どのファイルも中身の指紋（SHA-1）を確かめ、1つでも違えば止まる（公開中のものは変わらない）
import { createHash } from 'node:crypto'; import { mkdir, writeFile } from 'node:fs/promises'; import { dirname } from 'node:path';
const COMMIT = process.env.LOGO_COMMIT || '', SUM = process.env.LOGO_SUM || '';
const LIVE = 'https://daisho-logo3d.vercel.app/', REPO = `https://raw.githubusercontent.com/Yutakatakisawa/iwate-club-crawlers/${COMMIT}/daisho-logo3d/`;
const hash = (a, b) => createHash(a).update(b).digest('hex');
async function get(u) { for (let i = 0; ; i++) { try { const r = await fetch(u); if (!r.ok) throw new Error(r.status + ' ' + u); return Buffer.from(await r.arrayBuffer()); } catch (e) { if (i > 3) throw e; await new Promise(r => setTimeout(r, 700 * 2 ** i)); } } }
const mf = await get(REPO + 'manifest.json'); if (hash('sha256', mf) !== SUM) throw new Error('manifest が違います');
const m = JSON.parse(mf), jobs = [];
for (const [p, s] of Object.entries(m.live)) jobs.push([LIVE + p, p, s]);
for (const [p, s] of Object.entries(m.repo)) jobs.push([REPO + 'public/' + p, p, s]);
// 差し替えるファイルも、元にした公開版から変わっていないことを確かめる（ほかの直しを消さないため）
for (const [p, s] of Object.entries(m.base)) { const now = hash('sha1', await get(LIVE + p)); if (now !== s && now !== m.repo[p]) throw new Error('公開中の版が新しくなっています: ' + p); }
await Promise.all(jobs.map(async ([u, p, s]) => { const b = await get(u); if (hash('sha1', b) !== s) throw new Error('中身が違います: ' + p); await mkdir(dirname('out/' + p), { recursive: true }); await writeFile('out/' + p, b); }));
console.log('ファイル', jobs.length);
