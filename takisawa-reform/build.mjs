// 屋根リフォームのページを組み立てる：今の公開分（画像・動画など）はそのまま、変えたファイルだけこのリポジトリの版にする
// どのファイルも中身の指紋（SHA-1）を確かめ、1つでも違えば止まる（公開中のページは変わらない）
import { createHash } from 'node:crypto'; import { mkdir, writeFile } from 'node:fs/promises'; import { dirname } from 'node:path';
const COMMIT = process.env.REFORM_COMMIT || '', SUM = process.env.REFORM_SUM || '';
const LIVE = 'https://takisawa-reform.vercel.app/', REPO = `https://raw.githubusercontent.com/Yutakatakisawa/iwate-club-crawlers/${COMMIT}/takisawa-reform/`;
const hash = (a, b) => createHash(a).update(b).digest('hex');
async function get(u) { for (let i = 0; ; i++) { try { const r = await fetch(u); if (!r.ok) throw new Error(r.status + ' ' + u); return Buffer.from(await r.arrayBuffer()); } catch (e) { if (i > 3) throw e; await new Promise(r => setTimeout(r, 700 * 2 ** i)); } } }
const mf = await get(REPO + 'manifest.json'); if (hash('sha256', mf) !== SUM) throw new Error('manifest が違います');
const m = JSON.parse(mf), jobs = []; for (const [p, s] of Object.entries(m.live)) if (!m.repo[p]) jobs.push([LIVE + p, p, s]); for (const [p, s] of Object.entries(m.repo)) jobs.push([REPO + 'src/' + p, p, s]);
const total = jobs.length; await Promise.all(Array.from({ length: 12 }, async () => { for (let j; (j = jobs.shift());) { const [u, p, s] = j, b = await get(u); if (hash('sha1', b) !== s) throw new Error('中身が違います: ' + p); await mkdir(dirname('out/' + p), { recursive: true }); await writeFile('out/' + p, b); } }));
console.log('ファイル', total);
