// 公開中の r1/main.html に、3Dの欄（parts/）を差し込んで src/r1/main.html を作る
// 使い方: node make.mjs [元の main.html]（省くと公開中のものを取る。差し込み済みなら、前の欄を外して入れ直す）
import { readFile, writeFile } from 'node:fs/promises'; import { dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)) + '/', src = process.argv[2];
let h = src ? await readFile(src, 'utf8') : await (await fetch('https://takisawa-parts.vercel.app/r1/main.html')).text();
h = h.replace(/<!-- =+ 3Dで見る Roof-1[\s\S]*?<\/section>\n+/, '').replace(/<style id="y3-css">[\s\S]*?<\/style>\n/, '').replace(/<script id="y3-js">[\s\S]*?<\/script>\n/, '');
const part = async n => (await readFile(HERE + 'parts/' + n + '.html', 'utf8')).trimEnd() + '\n';
const put = (mark, text) => { if (h.split(mark).length !== 2) throw new Error('差し込む場所が見つかりません: ' + mark); h = h.replace(mark, () => text + mark); };
put('<!-- ============ 新商品（2026-11-05）', await part('section') + '\n');
put('</body>', '\n' + await part('style') + await part('script'));
await writeFile(HERE + 'src/r1/main.html', h.replace(/\n{2,}(<style id="y3-css">)/, '\n$1')); console.log('できました', h.length);
