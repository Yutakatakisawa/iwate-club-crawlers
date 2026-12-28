// 屋根材の形と絵を、画面とは別の場所（Worker）で作る。作っている間も3Dが止まらない
import { makeGeo, makeTex } from './roof.js';
onmessage = e => {
  const { n, k, id, color } = e.data;
  try {
    const r = k === 'geo' ? makeGeo(id) : makeTex(id, color), tr = [];
    for (const v of Object.values(r)) if (v) { if (v.data) tr.push(v.data); else if (v.position) for (const a of Object.values(v)) tr.push(a.buffer); }
    postMessage({ n, r }, tr);
  } catch (err) { postMessage({ n, err: String(err && err.message || err) }); }
};
postMessage({ hello: 1 });
