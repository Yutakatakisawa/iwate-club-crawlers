// 植栽：葉の絵を貼った小さな板をたくさん重ねて、木・生け垣・花・芝の葉先を作る（1枚の絵・1回の描画にまとめる）
import { THREE, rng, canvas, isTouch } from './common.js';

const CELL = isTouch ? 256 : 384, NX = 4, NY = 2;
// 絵の並び：0 広葉A 1 広葉B 2 小葉（ツゲ） 3 針葉（コニファー）／ 4 アジサイ 5 花壇の花 6 シダ 7 芝の葉先
export const K = { leafA: 0, leafB: 1, small: 2, needle: 3, hydra: 4, bed: 5, fern: 6, grass: 7 };

function atlas() {
  const W = CELL * NX, H = CELL * NY; const [c, g] = canvas(W, H); const R = rng(2024); const u = CELL / 256;
  const cell = (i, f) => { g.save(); g.beginPath(); g.rect((i % NX) * CELL, ((i / NX) | 0) * CELL, CELL, CELL); g.clip(); g.translate((i % NX) * CELL, ((i / NX) | 0) * CELL); g.scale(u, u); f(); g.restore(); };
  const leaf = (x, y, a, L, w, l) => { g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = `hsl(${84 + R() * 16},${34 + R() * 14}%,${l}%)`; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .25, -w, L * .7, -w * .9, L, 0); g.bezierCurveTo(L * .7, w * .9, L * .25, w, 0, 0); g.fill();
    g.fillStyle = 'rgba(255,255,220,.13)'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .25, -w, L * .7, -w * .9, L, 0); g.fill();
    g.strokeStyle = 'rgba(20,34,8,.35)'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, 0); g.lineTo(L, 0); g.stroke(); g.restore(); };
  for (const k of [0, 1]) cell(k, () => { // 小枝に葉
    for (let b = 0; b < 7; b++) { const a = b * Math.PI * 2 / 7 + R() * .6, L = 70 + R() * 42; g.strokeStyle = '#4b4027'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(128, 128); const ex = 128 + Math.cos(a) * L, ey = 128 + Math.sin(a) * L; g.lineTo(ex, ey); g.stroke();
      for (let i = 0; i < 11; i++) { const t = .15 + .85 * i / 10; leaf(128 + Math.cos(a) * L * t, 128 + Math.sin(a) * L * t, a + (i % 2 ? 1 : -1) * (.5 + R() * .7), 19 + R() * 13, 5.5 + R() * 3.5, 24 + R() * 22); } } });
  cell(2, () => { for (let i = 0; i < 560; i++) { const r = 116 * Math.sqrt(R()), a = R() * 6.283; const q = 1 - r / 150; g.fillStyle = `hsl(${92 + R() * 16},${30 + R() * 14}%,${17 + R() * 22 + q * 3}%)`; g.beginPath(); g.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 5 + R() * 4, 3 + R() * 2.4, R() * 3.14, 0, 7); g.fill(); } });
  cell(3, () => { for (let k = 0; k < 9; k++) { const a0 = -Math.PI / 2 + (k - 4) * .24, L = 112 - Math.abs(k - 4) * 9; for (let i = 0; i < 30; i++) { const t = i / 30, x = 128 + Math.cos(a0) * L * t * 1.0, y = 236 + Math.sin(a0) * L * t * 1.9; for (const s of [-1, 1]) { g.strokeStyle = `hsl(${100 + R() * 24},${26 + R() * 14}%,${15 + R() * 19}%)`; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); const b = a0 + s * (.6 + R() * .35), q = 15 * (1 - t * .5); g.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); g.stroke(); } } } });
  cell(4, () => { for (let i = 0; i < 150; i++) { const r = 106 * Math.sqrt(R()), a = R() * 6.283, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, l = 66 + R() * 30 - r * .1; g.fillStyle = `hsl(0,0%,${l}%)`; const o = R() * 1.6; for (let p = 0; p < 4; p++) { const b = o + p * 1.571; g.beginPath(); g.ellipse(x + Math.cos(b) * 7, y + Math.sin(b) * 7, 8, 6.4, b, 0, 7); g.fill(); } g.fillStyle = 'rgba(120,130,60,.55)'; g.beginPath(); g.arc(x, y, 1.7, 0, 7); g.fill(); } });
  cell(5, () => { for (let i = 0; i < 26; i++) leaf(128 + (R() - .5) * 90, 170 + (R() - .5) * 90, -1.57 + (R() - .5) * 2.6, 34 + R() * 20, 9, 24 + R() * 14); for (let i = 0; i < 13; i++) { const x = 40 + R() * 176, y = 36 + R() * 130; for (let p = 0; p < 6; p++) { const b = p * 1.047 + i; g.fillStyle = `hsl(0,0%,${78 + R() * 20}%)`; g.beginPath(); g.ellipse(x + Math.cos(b) * 10, y + Math.sin(b) * 10, 11, 7.5, b, 0, 7); g.fill(); } g.fillStyle = '#d8c060'; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); } });
  cell(6, () => { for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .36; let x = 128, y = 226; for (let i = 0; i < 26; i++) { const t = i / 26, b = a + (k - 4) * t * .22; x += Math.cos(b) * 7.4; y += Math.sin(b) * 7.4 + t * 4; for (const s of [-1, 1]) leaf(x, y, b + s * 1.25, 17 * (1 - t * .7), 3.4, 27 + R() * 18); } } });
  cell(7, () => { for (let i = 0; i < 130; i++) { const x = 20 + R() * 216, h = 90 + R() * 150, b = (R() - .5) * 74; g.strokeStyle = `hsl(${76 + R() * 18},${30 + R() * 16}%,${28 + R() * 24}%)`; g.lineWidth = 2.4 + R() * 2; g.beginPath(); g.moveTo(x, 258); g.quadraticCurveTo(x + b * .2, 258 - h * .6, x + b, 258 - h); g.stroke(); } });
  // 透けている所にも緑を入れて、遠くで黒いふちが出ないようにする
  const im = g.getImageData(0, 0, W, H), d = im.data;
  for (let cy = 0; cy < NY; cy++) for (let cx = 0; cx < NX; cx++) {
    let r = 0, gg = 0, b = 0, n = 0; for (let y = 0; y < CELL; y += 2) for (let x = 0; x < CELL; x += 2) { const i = ((cy * CELL + y) * W + cx * CELL + x) * 4; if (d[i + 3] > 200) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; } }
    r = r / n * .8; gg = gg / n * .8; b = b / n * .8;
    for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) { const i = ((cy * CELL + y) * W + cx * CELL + x) * 4; if (d[i + 3] < 250) { const a = d[i + 3] / 255; d[i] = d[i] * a + r * (1 - a); d[i + 1] = d[i + 1] * a + gg * (1 - a); d[i + 2] = d[i + 2] * a + b * (1 - a); } }
  }
  const t = new THREE.DataTexture(new Uint8Array(d.buffer), W, H, THREE.RGBAFormat); t.flipY = true; t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

export class Green {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.R = rng(515); }
  // 板1枚。c＝中心、dir＝板の向き、up＝上、w・h＝大きさ、nn＝明かりを受ける向き、col＝色のかけ合わせ
  card(kind, c, dir, up, w, h, nn, col, base = 0) {
    const cx = kind % NX, cy = NY - 1 - ((kind / NX) | 0), e = .004; const u0 = (cx + e) / NX, u1 = (cx + 1 - e) / NX, v0 = (cy + e) / NY, v1 = (cy + 1 - e) / NY;
    let sx = up[1] * dir[2] - up[2] * dir[1], sy = up[2] * dir[0] - up[0] * dir[2], sz = up[0] * dir[1] - up[1] * dir[0]; const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
    let ux = dir[1] * sz - dir[2] * sy, uy = dir[2] * sx - dir[0] * sz, uz = dir[0] * sy - dir[1] * sx;
    const b0 = base ? 0 : -h / 2, b1 = base ? h : h / 2; const q = [[-w / 2, b0, u0, v0], [w / 2, b0, u1, v0], [w / 2, b1, u1, v1], [-w / 2, b1, u0, v1]];
    for (const i of [0, 1, 2, 0, 2, 3]) { const a = q[i]; this.p.push(c[0] + sx * a[0] + ux * a[1], c[1] + sy * a[0] + uy * a[1], c[2] + sz * a[0] + uz * a[1]); this.n.push(nn[0], nn[1], nn[2]); this.u.push(a[2], a[3]); this.c.push(col[0], col[1], col[2]); }
  }
  // だ円の表面に葉をつける。inner＝中心寄りの暗い葉の割合
  puff(kind, x, y, z, rx, ry, rz, n, s, col, { crown = null, bottom = -.35, dark = .5, vary = .18 } = {}) {
    const R = this.R;
    for (let i = 0; i < n; i++) {
      let a = R() * 6.283, e = bottom + (1 - bottom) * R(); const k = Math.sqrt(Math.max(0, 1 - e * e)); const nx = Math.cos(a) * k, ny = e, nz = Math.sin(a) * k; const f = .62 + .42 * Math.pow(R(), .6);
      const px = x + nx * rx * f, py = y + ny * ry * f, pz = z + nz * rz * f;
      let ox = nx, oy = ny, oz = nz; if (crown) { const qx = px - crown[0], qy = py - crown[1], qz = pz - crown[2], ql = Math.hypot(qx, qy, qz) || 1; ox = nx * .45 + qx / ql * .55; oy = ny * .45 + qy / ql * .55 + .12; oz = nz * .45 + qz / ql * .55; } else oy += .15;
      const ol = Math.hypot(ox, oy, oz) || 1; const nn = [ox / ol, oy / ol, oz / ol];
      const dx = nx + (R() - .5) * 1.3, dy = ny + (R() - .5) * 1.3, dz = nz + (R() - .5) * 1.3, dl = Math.hypot(dx, dy, dz) || 1; const dir = [dx / dl, dy / dl, dz / dl];
      const roll = R() * 6.283; const up = Math.abs(dir[1]) < .9 ? [Math.cos(roll) * .8, Math.sin(roll), Math.sin(roll * 1.7) * .8] : [Math.cos(roll), .1, Math.sin(roll)];
      const occ = (1 - dark) + dark * Math.min(1, Math.max(0, (f - .62) / .36)) * (.72 + .28 * (ny * .5 + .5)); const v = occ * (1 - vary + 2 * vary * R()); const w = s * (.75 + R() * .5);
      this.card(kind, [px, py, pz], dir, up, w, w, nn, [col[0] * v * (1 + (R() - .5) * .16), col[1] * v, col[2] * v]);
    }
  }
  build() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere();
    const m = new THREE.MeshStandardMaterial({ map: atlas(), alphaTest: .42, side: THREE.DoubleSide, roughness: .9, metalness: 0, vertexColors: true, envMapIntensity: .35 });
    m.alphaToCoverage = true;
    m.defines = Object.assign(m.defines || {}, { YB_LEAF: 1 });
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('directLight.color *= ybS;', 'directLight.color *= ybS;\n reflectedLight.directDiffuse += directLight.color * BRDF_Lambert( material.diffuseColor ) * vec3( .55, .62, .25 ) * ( .30 + .9 * pow( saturate( dot( geometryViewDir, - directLight.direction ) ), 3. ) );')); };
    const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true; mesh.name = 'green'; this.p = this.n = this.u = this.c = null; return mesh;
  }
}
