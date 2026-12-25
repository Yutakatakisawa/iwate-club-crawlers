// 屋根の基礎知識（2026-12-09）3Dの共通部品
// 描画の準備・質感（キャンバスで生成）・回転操作・名前ラベル・描画ループ
import * as THREE from '../../yz/js/three.module.min.js';
export { THREE };

const mm = q => (typeof matchMedia === 'function' ? matchMedia(q).matches : false); // Worker の中には matchMedia がない
export const isTouch = mm('(pointer: coarse)');
export const reduceMotion = mm('(prefers-reduced-motion: reduce)');

// ---------- 乱数（毎回同じ絵になるよう種つき） ----------
export function rng(seed = 1) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- キャンバスの質感 ----------
export function canvas(w, h) { let c; if (typeof document === 'undefined') c = new OffscreenCanvas(w, h); else { c = document.createElement('canvas'); c.width = w; c.height = h; } return [c, c.getContext('2d', { willReadFrequently: true })]; }
export function tex(c, { color = true, rep = [1, 1] } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
  t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function hsl(h, s, l, a = 1) { return `hsla(${h},${s}%,${l}%,${a})`; }
function noise(g, w, h, n, r, cols, R) { for (let i = 0; i < n; i++) { g.fillStyle = cols[(R() * cols.length) | 0]; const s = r * (0.5 + R()); g.fillRect(R() * w, R() * h, s, s); } }

// ラップサイディング（横張りの板・艶消しのグレー）。1枚の絵＝幅2m×高さ2m、板10枚（働き幅200mm）
export function sidingTextures(base = [205, 7, 56]) {
  // 下見板：1枚15cm。重なりの影は細く、色は板ごとにほんの少しだけ違う
  const W = 512, H = 1024, N = 12, bh = H / N; const R = rng(7);
  const [c, g] = canvas(W, H); const [cb, gb] = canvas(W, H);
  for (let i = 0; i < N; i++) {
    const y = i * bh; const l = base[2] + (R() - 0.5) * 2.2;
    g.fillStyle = hsl(base[0], base[1], l); g.fillRect(0, y, W, bh);
    for (let k = 0; k < 46; k++) { g.fillStyle = hsl(base[0], base[1], l + (R() - 0.5) * 7, 0.16); g.fillRect(R() * W, y + R() * bh, 60 + R() * 240, 1); }
    g.fillStyle = hsl(base[0], base[1], Math.min(96, l + 7), 0.6); g.fillRect(0, y + bh - 9, W, 2);
    const gr = g.createLinearGradient(0, y, 0, y + 13); gr.addColorStop(0, 'rgba(48,38,26,.50)'); gr.addColorStop(.3, 'rgba(48,38,26,.24)'); gr.addColorStop(1, 'rgba(48,38,26,0)');
    g.fillStyle = gr; g.fillRect(0, y, W, 13); g.fillStyle = 'rgba(40,32,24,.42)'; g.fillRect(0, y + bh - 5, W, 5);
    const x = R() * W; g.fillStyle = 'rgba(48,38,26,.30)'; g.fillRect(x, y, 1.6, bh); // 板の継ぎ目
    const gb2 = gb.createLinearGradient(0, y, 0, y + bh); gb2.addColorStop(0, '#404040'); gb2.addColorStop(0.93, '#d0d0d0'); gb2.addColorStop(1, '#404040');
    gb.fillStyle = gb2; gb.fillRect(0, y, W, bh);
  }
  noise(g, W, H, 14000, 0.8, ['rgba(255,255,255,.05)', 'rgba(0,0,0,.05)'], R);
  return { map: tex(c, { rep: [1 / 1.8, 1 / 1.8] }), bump: tex(cb, { color: false, rep: [1 / 1.8, 1 / 1.8] }) };
}

export function noiseTexture({ w = 256, h = 256, base = '#888', cols = [], n = 8000, r = 1.2, rep = [1, 1], seed = 3, color = true, draw = null } = {}) {
  const [c, g] = canvas(w, h); const R = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  if (draw) draw(g, w, h, R);
  if (cols.length) noise(g, w, h, n, r, cols, R);
  return tex(c, { color, rep });
}

export function concreteTexture(joint = 1.5, size = 3, tone = 210) {
  return noiseTexture({ w: 512, h: 512, base: `rgb(${tone},${tone - 3},${tone - 9})`, rep: [1 / size, 1 / size], seed: 5, n: 30000, r: 1,
    cols: ['rgba(0,0,0,.06)', 'rgba(255,255,255,.08)', 'rgba(90,80,70,.07)'],
    draw: (g, w, h) => { g.fillStyle = 'rgba(70,66,60,.5)'; const k = Math.round(size / joint); for (let i = 0; i <= k; i++) { const p = (i / k) * w; g.fillRect(p - 1, 0, 2, h); g.fillRect(0, p - 1, w, 2); } } });
}

// 雪止め・板金などの小物に使う、ふつうの質感
export const mats = {};
export function stdMat(color, o = {}) { return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8, metalness: 0 }, o)); }

// ---------- ジオメトリの道具 ----------
// 複数のジオメトリを1つにまとめる（位置・法線・UV）
export function mergeGeos(list) {
  const arr = list.map(g => (g.index ? g.toNonIndexed() : g));
  let n = 0; for (const g of arr) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of arr) {
    if (!g.attributes.normal) g.computeVertexNormals();
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
    o += g.attributes.position.count;
  }
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  m.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  m.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  m.computeBoundingSphere(); m.computeBoundingBox();
  return m;
}

// 部位ごと・質感ごとに部品を集めて、最後にまとめて1つのメッシュにする
export class Builder {
  constructor() { this.b = new Map(); }
  add(part, mat, geo, matrix) { if (matrix) geo.applyMatrix4(matrix); const k = part + '|' + mat; if (!this.b.has(k)) this.b.set(k, []); this.b.get(k).push(geo); return geo; }
  box(part, mat, cx, cy, cz, sx, sy, sz, rotY = 0) {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    const m = new THREE.Matrix4().makeRotationY(rotY); m.setPosition(cx, cy, cz);
    return this.add(part, mat, g, m);
  }
  // 2点を結ぶ角材（a→b）。up はねじれの基準
  beam(part, mat, a, b, w, h, up = new THREE.Vector3(0, 1, 0)) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const d = B.clone().sub(A); const L = d.length(); d.normalize();
    let side = new THREE.Vector3().crossVectors(up, d); if (side.lengthSq() < 1e-6) side = new THREE.Vector3(1, 0, 0); side.normalize();
    const u = new THREE.Vector3().crossVectors(d, side).normalize();
    const g = new THREE.BoxGeometry(w, h, L);
    const m = new THREE.Matrix4().makeBasis(side, u, d); m.setPosition(A.clone().add(B).multiplyScalar(0.5));
    return this.add(part, mat, g, m);
  }
  build(materials, { cast = true, receive = true } = {}) {
    const group = new THREE.Group(); const meshes = [];
    for (const [k, list] of this.b) {
      const [part, mk] = k.split('|');
      const base = materials[mk]; if (!base) { console.warn('no material', mk); continue; }
      const mat = base.clone(); mat.userData.base = { emissive: mat.emissive ? mat.emissive.clone() : null, ei: mat.emissiveIntensity };
      const mesh = new THREE.Mesh(mergeGeos(list), mat);
      mesh.userData.part = part; mesh.userData.mk = mk;
      mesh.castShadow = cast && !base.userData.noCast; mesh.receiveShadow = receive;
      group.add(mesh); meshes.push(mesh);
    }
    return { group, meshes };
  }
}

// 平面 y = a + bx*x + bz*z 上の多角形（x,z の点列、穴あり）を三角形に分けて立体にする
export function planePoly(poly, pl, { holes = [], uv = 'slope', lift = 0 } = {}) {
  const c = poly.map(p => new THREE.Vector2(p[0], p[1]));
  const hs = holes.map(h => h.map(p => new THREE.Vector2(p[0], p[1])));
  const tris = THREE.ShapeUtils.triangulateShape(c, hs);
  const all = c.concat(...hs);
  const gx = pl.bx, gz = pl.bz; const gl = Math.hypot(gx, gz) || 1; const k = Math.sqrt(1 + gx * gx + gz * gz);
  const ux = gx / gl, uz = gz / gl; // 登り方向（水平）
  const pos = [], uvs = [];
  for (const t of tris) {
    let [a, b, cc] = t.map(i => all[i]);
    // 上向きの面になるよう並びをそろえる
    const cross = (b.x - a.x) * (cc.y - a.y) - (b.y - a.y) * (cc.x - a.x);
    if (cross > 0) { const tmp = b; b = cc; cc = tmp; }
    for (const p of [a, b, cc]) {
      const y = pl.a + gx * p.x + gz * p.y + lift;
      pos.push(p.x, y, p.y);
      if (uv === 'slope') uvs.push(p.x * -uz + p.y * ux, (p.x * ux + p.y * uz) * k);
      else uvs.push(p.x, p.y);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.computeVertexNormals();
  return g;
}
export function planeY(pl, x, z) { return pl.a + pl.bx * x + pl.bz * z; }

// 4点の面（a,b,c,d は [x,y,z]）
export function quad(a, b, c, d, flip = false) {
  const p = flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3));
  const L1 = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L2 = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]);
  const uvq = { a: [0, 0], b: [L1, 0], c: [L1, L2], d: [0, L2] };
  const order = flip ? ['a', 'c', 'b', 'a', 'd', 'c'] : ['a', 'b', 'c', 'a', 'c', 'd'];
  g.setAttribute('uv', new THREE.Float32BufferAttribute(order.map(k => uvq[k]).flat(), 2));
  g.computeVertexNormals();
  return g;
}

export function pointInPoly(x, z, poly) {
  let ins = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
    if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi) + xi)) ins = !ins;
  }
  return ins;
}

