// 外構：芝・道・植え込み・大きな木・白い柵・遠くの木立と山並み（アメリカの郊外の家並み）
import { THREE, rng, canvas, tex, stdMat, isTouch } from './common.js';
import { Green, K } from './green.js';

const Q = isTouch ? .5 : 1; // スマホは葉の枚数を減らす
// 芝の濃淡（地面と葉先で同じ計算を使う）
const TINT = /* glsl */`
float gh( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float gn( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( gh( i ), gh( i + vec2( 1, 0 ) ), f.x ), mix( gh( i + vec2( 0, 1 ) ), gh( i + 1. ), f.x ), f.y ); }
vec3 lawnTint( vec2 p ) { float a = gn( p * .16 ) * .6 + gn( p * .55 + 7. ) * .4, b = gn( p * 1.9 + 3. ); float st = smoothstep( .35, .65, abs( fract( ( p.x * .94 + p.y * .34 ) * .42 ) * 2. - 1. ) );
	vec3 c = mix( vec3( .80, .84, .74 ), vec3( 1.12, 1.10, .98 ), a ) * mix( .90, 1.08, b ) * mix( .95, 1.05, st ); return mix( c, c * vec3( 1.16, 1.03, .72 ), smoothstep( .62, .9, gn( p * .3 + 21. ) ) * .55 ); }`;

function lawnMat() {
  const S = isTouch ? 512 : 1024; const [c, g] = canvas(S, S); const R = rng(21); const k = S / 512;
  g.fillStyle = '#4c5b2c'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 26000; i++) { const x = R() * S, y = R() * S, a = R() * 6.283, L = (4 + R() * 9) * k; g.strokeStyle = `hsla(${70 + R() * 24},${26 + R() * 18}%,${22 + R() * 26}%,.75)`; g.lineWidth = (.8 + R() * .9) * k; for (const o of [0, S, -S]) { if (o && x + L > 0 && x - L < S) continue; g.beginPath(); g.moveTo(x + o, y); g.lineTo(x + o + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); } }
  const t = tex(c, { rep: [1 / 1.6, 1 / 1.6] });
  const m = stdMat(0xffffff, { map: t, roughness: 1, envMapIntensity: .15 });
  m.onBeforeCompile = s => { s.vertexShader = 'varying vec2 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position.xz;');
    s.fragmentShader = 'varying vec2 vW;\n' + TINT + '\n' + s.fragmentShader.replace('#include <map_fragment>', `
      vec4 t1 = texture2D( map, vMapUv ), t2 = texture2D( map, vMapUv * .37 + .31 ); float far = smoothstep( 12., 46., length( vW ) );
      diffuseColor.rgb *= mix( mix( t1.rgb, t2.rgb, .4 ), vec3( .150, .185, .066 ), far * .85 ) * lawnTint( vW );`); };
  return m;
}
export function lawnTintPatch(mat) { return mat; }

export function buildYard(B, group) {
  const R = rng(99), G = new Green();
  // ---- 地面 ----
  const lawn = new THREE.CircleGeometry(420, 72); lawn.rotateX(-Math.PI / 2);
  { const p = lawn.attributes.position, u = lawn.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getZ(i)); }
  const lm = new THREE.Mesh(lawn, lawnMat()); lm.receiveShadow = true; lm.name = 'lawn'; group.add(lm);
  const solid = []; // 芝の葉先を生やさない所 [x0,x1,z0,z1]
  const slab = (part, mat, x0, x1, z0, z1, y = 0.02) => { const g = new THREE.BoxGeometry(x1 - x0, y, z1 - z0); const uv = g.attributes.uv.array, p = g.attributes.position.array; for (let i = 0; i < p.length / 3; i++) { uv[i * 2] = p[i * 3] + (x0 + x1) / 2; uv[i * 2 + 1] = p[i * 3 + 2] + (z0 + z1) / 2; } g.translate((x0 + x1) / 2, y / 2, (z0 + z1) / 2); B.add(part, mat, g); solid.push([x0, x1, z0, z1]); };
  solid.push([-7.9, .6, -3.2, 6.5], [-4.6, 4.7, -3.3, 4.2]);
  slab('chusha', 'conc', 5.75, 9.45, -2.4, 12.6, 0.03);
  slab('approach', 'pav', -2.55, -1.35, 6.95, 12.6, 0.025);
  slab('approach', 'pav', -1.35, 5.75, 11.2, 12.25, 0.022);
  slab('approach', 'walk', -190, 190, 12.6, 14.1, 0.05);
  slab('approach', 'curb', -190, 190, 14.1, 14.3, 0.12);
  slab('approach', 'asph', -190, 190, 14.3, 24, 0.01);
  slab('approach', 'yline', -190, 190, 19.0, 19.1, 0.014); slab('approach', 'yline', -190, 190, 19.25, 19.35, 0.014);
  // 植え込みの土（ふちが少し丸い）
  const bed = (x0, x1, z0, z1) => slab('shokusai', 'mulch', x0, x1, z0, z1, 0.05);
  const round = (x, z, r) => { const g = new THREE.CylinderGeometry(r, r * 1.06, 0.05, 28); g.translate(x, 0.02, z); const uv = g.attributes.uv.array, p = g.attributes.position.array; for (let i = 0; i < p.length / 3; i++) { uv[i * 2] = p[i * 3]; uv[i * 2 + 1] = p[i * 3 + 2]; } B.add('shokusai', 'mulch', g); solid.push([x - r, x + r, z - r, z + r]); };
  bed(-7.75, -2.65, 5.95, 7.25); bed(-1.25, 1.0, 5.95, 7.25); bed(0.75, 4.35, 4.15, 5.5); bed(4.6, 5.65, -2.5, 3.9);

  // ---- 低い植え込み ----
  const core = (x, y, z, rx, ry) => { const g = new THREE.SphereGeometry(1, 12, 8); g.scale(rx, ry, rx); g.translate(x, y, z); B.add('shokusai', 'core', g); };
  const n = k => Math.max(6, Math.round(k * (.35 + .65 * Q)));
  const boxwood = (x, z, s) => { core(x, s * .8, z, s * .74, s * .74); G.puff(K.small, x, s * .84, z, s, s * .95, s, n(150), s * .62, [.95, 1, .8], { bottom: -.8, dark: .45 }); };
  const hydrangea = (x, z, s, col) => { core(x, s * .55, z, s * .7, s * .5); G.puff(K.leafA, x, s * .6, z, s, s * .74, s, n(110), s * .62, [.95, 1.05, .8], { bottom: -.6 });
    for (let i = 0; i < 13; i++) { const a = i * 2.4 + R(), e = .12 + .95 * Math.sqrt((i + .5) / 13), r = s * .98; const hx = x + Math.cos(a) * Math.sin(e) * r, hy = s * .66 + Math.cos(e) * r * .74, hz = z + Math.sin(a) * Math.sin(e) * r; G.puff(K.hydra, hx, hy, hz, s * .2, s * .17, s * .2, n(9), s * .36, col, { bottom: -.1, dark: .22, vary: .1 }); } };
  const thuja = (x, z, h) => { const g = new THREE.ConeGeometry(h * .16, h * .92, 10); g.translate(x, h * .48, z); B.add('shokusai', 'core', g);
    const N = n(300 * h / 2.5); for (let i = 0; i < N; i++) { const t = Math.pow(R(), .8), a = R() * 6.283, y = .06 * h + t * h * .93, r = h * .21 * Math.pow(1 - t, .72) * (.86 + R() * .24) + .02; const dx = Math.cos(a), dz = Math.sin(a), v = .62 + R() * .5; const s = h * (.13 + .05 * R()); G.card(K.needle, [x + dx * r * .72, y, z + dz * r * .72], [dx, .25 + R() * .3, dz], [dx * .28, 1, dz * .28], s * .95, s * 1.35, [dx * .88, .42, dz * .88], [.92 * v, 1.0 * v, .82 * v]); } };
  const W = [1.0, .98, .92], BL = [.50, .62, 1.05], PK = [1.02, .60, .78], RD = [.92, .10, .12];
  thuja(-7.3, 6.45, 2.5); thuja(4.0, 4.6, 2.6); thuja(5.12, 3.5, 2.3); thuja(5.12, -2.2, 2.3); thuja(0.62, 6.45, 1.7);
  hydrangea(-6.3, 6.5, 0.54, W); boxwood(-5.35, 6.65, 0.38); hydrangea(-4.4, 6.5, 0.52, BL); boxwood(-3.5, 6.65, 0.38); boxwood(-2.95, 6.3, 0.28);
  boxwood(-0.85, 6.55, 0.36); hydrangea(-0.1, 6.5, 0.44, PK);
  boxwood(1.3, 4.75, 0.4); hydrangea(2.2, 4.8, 0.52, W); boxwood(3.1, 4.75, 0.4);
  for (const z of [-1.3, -0.3, 0.7, 1.7, 2.6]) (z === 0.7 ? hydrangea(5.12, z, 0.46, BL) : boxwood(5.12, z, 0.36));
  const row = (x0, x1, z, cnt, pick) => { for (let i = 0; i < cnt; i++) { const x = x0 + (x1 - x0) * (i + R() * .8) / cnt, zz = z + (R() - .5) * .22, a = R() * 3.14; for (const o of [0, 1.5]) G.card(K.bed, [x, .04, zz], [Math.cos(a + o), .18, Math.sin(a + o)], [0, 1, 0], .26, .25, [0, 1, .15], pick(i), 1); } };
  row(-7.6, -2.75, 7.08, n(60), i => (i % 5 ? RD : W)); row(-1.15, .9, 7.08, n(26), i => (i % 4 ? RD : W)); row(.9, 4.2, 5.33, n(40), i => (i % 5 ? RD : W));

  // ---- 大きな木 ----
  const tube = (a, b, r0, r1, seg = 8) => { const d = new THREE.Vector3().subVectors(b, a), L = d.length(); const g = new THREE.CylinderGeometry(r1, r0, L, seg, 1, true); g.translate(0, L / 2, 0); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.applyQuaternion(q); g.translate(a.x, a.y, a.z); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * L); B.add('shokusai', 'bark', g); };
  const tree = (x, z, H, Rc, dens = 1, col = [1, 1, 1]) => {
    const base = new THREE.Vector3(x, 0, z), top = new THREE.Vector3(x + (R() - .5) * .3, H * .36, z + (R() - .5) * .3), r = H * .034;
    tube(base, base.clone().lerp(top, .12), r * 1.7, r * 1.1, 12); tube(base.clone().lerp(top, .12), top, r * 1.1, r * .84, 12);
    const crown = [x, H * .66, z], tips = [];
    for (let i = 0; i < 5; i++) { const a = i * 1.2566 + R() * .5, e = .55 + R() * .5; const m = top.clone().add(new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(H * (.2 + R() * .05))); tube(top, m, r * .6, r * .34);
      for (let j = 0; j < 3; j++) { const b = a + (j - 1) * .75 + (R() - .5) * .3, f = .35 + R() * .7; const t = m.clone().add(new THREE.Vector3(Math.cos(b) * Math.cos(f), Math.sin(f), Math.sin(b) * Math.cos(f)).multiplyScalar(H * (.16 + R() * .07))); tube(m, t, r * .32, r * .12, 6); tips.push(t); } }
    const lead = new THREE.Vector3(x, H * .8, z); tube(top, lead, r * .6, r * .2); tips.push(lead);
    for (let i = 0; i < 9; i++) { const a = i * .698 + R(), h = .02 + R() * .3; tips.push(new THREE.Vector3(x + Math.cos(a) * Rc * .82, H * (.52 + h), z + Math.sin(a) * Rc * .82)); }
    for (const t of tips) { const s = Rc * (.34 + R() * .16); G.puff(R() < .5 ? K.leafA : K.leafB, t.x, t.y, t.z, s * 1.12, s * .82, s * 1.12, n(95 * dens), H * .085, col.map(v => v * (.88 + R() * .2)), { crown, bottom: -.75, dark: .58 }); }
    round(x, z, H * .12);
  };
  tree(-11.2, 9.4, 7.8, 3.0, 1.15); tree(14.2, -5.2, 9.5, 3.6, 1); tree(-15.5, -6.5, 9, 3.6, 1); tree(-21, .5, 8.5, 3.5, .6, [.9, 1, .95]); tree(21.5, -1.5, 8, 3.3, .6, [.95, 1, .9]); tree(-4, -16.5, 9.5, 3.8, .7, [.9, .98, .92]);
  // 遠くの木立（1本あたりの葉を減らす）
  { const N = Math.round(64 * (.55 + .45 * Q)); for (let i = 0; i < N; i++) { const a = i / N * 6.283 + (R() - .5) * .12, d = 34 + R() * 46; let x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 9 && z < 30) z = z < 19.5 ? 9 - R() * 3 : 30 + R() * 6; if (Math.abs(x) < 17 && z > -12 && z < 14) continue;
      const H = 7 + R() * 7, rc = H * (.3 + R() * .1), c = [.80 + R() * .22, .86 + R() * .16, .78 + R() * .16]; const cr = [x, H * .6, z]; tube(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, H * .5, z), .2, .12, 5);
      if (R() < .26) { for (let k = 0; k < 40; k++) { const t = R(), b = R() * 6.283, r = H * .2 * (1 - t) + .1, dx = Math.cos(b), dz = Math.sin(b), v = .55 + R() * .3; G.card(K.needle, [x + dx * r * .6, H * .1 + t * H * .9, z + dz * r * .6], [dx, .3, dz], [0, 1, 0], 2.4, 2.8, [dx * .8, .5, dz * .8], [v * .8, v * .95, v * .9]); } }
      else for (let k = 0; k < 6; k++) { const b = k * 1.05 + R(), q = k ? rc * .62 : 0; G.puff(k % 2 ? K.leafA : K.leafB, x + Math.cos(b) * q, H * (.5 + R() * .3), z + Math.sin(b) * q, rc * .66, rc * .56, rc * .66, n(15), H * .3, c, { crown: cr, bottom: -.7, dark: .5 }); } } }
  // 塀の向こうの茂み（芝だけの広場に見えないように）
  { const M = Math.round(40 * (.5 + .5 * Q)); for (let i = 0; i < M; i++) { const t = i / M, side = i % 4 === 3, x = side ? 14.5 + R() * 5 : -30 + 62 * t + R() * 2, z = side ? -10 + R() * 11 : -13.5 - R() * 9, s = 1.1 + R() * 1.7; const k = R(); G.puff(k < .5 ? K.leafA : K.leafB, x, s * .7, z, s * 1.25, s, s * 1.15, n(62), 1.05, [.82 + R() * .25, .9 + R() * .16, .74 + R() * .2], { bottom: -.4, dark: .55 }); } }
  // 住宅地の奥の森（野原が見えないように、低い木立を帯にする）
  for (const [N, d0, d1, hh, sz, nn, c0] of [[70, 62, 92, 5, 5.4, 9, [.74, .88, .80]], [96, 100, 150, 7.5, 9, 7, [.64, .82, .84]]]) for (let i = 0; i < Math.round(N * (.7 + .3 * Q)); i++) { const a = i / (N * (.7 + .3 * Q)) * 6.283 + (R() - .5) * .05, d = d0 + R() * (d1 - d0), x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 10 && z < 28) continue; const h = hh * (.8 + R() * .5), v = .85 + R() * .3; G.puff(R() < .5 ? K.leafA : K.leafB, x, h * .5, z, h * .85, h * .62, h * .85, nn, sz, [c0[0] * v, c0[1] * v, c0[2] * v], { bottom: -.5, dark: .4 }); }
  // 芝の葉先（家のまわりだけ）
  { const N = Math.round(9000 * (isTouch ? .3 : 1)); const free = (x, z) => !solid.some(s => x > s[0] - .06 && x < s[1] + .06 && z > s[2] - .06 && z < s[3] + .06);
    const put = (x, z, h) => { const a = R() * 3.1416, v = .84 + R() * .3; G.card(K.grass, [x, -.01, z], [Math.cos(a), 0, Math.sin(a)], [0, 1, 0], .30, h, [0, 1, 0], [.80 * v, .84 * v, .72 * v], 1); };
    for (let i = 0; i < N; i++) { const x = -11.8 + R() * 23.6, z = -8.6 + R() * 21; if (free(x, z)) put(x, z, .05 + R() * .05); }
    // 縁石や道のきわは少し長い
    for (const s of solid) { if (s[1] - s[0] > 60) continue; const per = 2 * (s[1] - s[0] + s[3] - s[2]), M = Math.round(per * (isTouch ? 4 : 11)); for (let i = 0; i < M; i++) { let d = R() * per, x, z; const w = s[1] - s[0], l = s[3] - s[2]; if (d < w) { x = s[0] + d; z = s[2] - .07; } else if ((d -= w) < l) { x = s[1] + .07; z = s[2] + d; } else if ((d -= l) < w) { x = s[0] + d; z = s[3] + .07; } else { d -= w; x = s[0] - .07; z = s[2] + d; } if (free(x, z)) put(x, z, .08 + R() * .07); } } }

  // ---- 小物 ----
  const pot = (x, y, z, s, col) => { const g = new THREE.CylinderGeometry(0.2 * s, 0.14 * s, 0.3 * s, 18); g.translate(x, y + 0.15 * s, z); B.add('approach', 'pot', g); const g2 = new THREE.CylinderGeometry(0.215 * s, 0.215 * s, 0.05 * s, 18); g2.translate(x, y + .29 * s, z); B.add('approach', 'pot', g2); G.puff(K.leafA, x, y + .36 * s, z, .24 * s, .16 * s, .24 * s, n(26), .2 * s, [1, 1.05, .85]); G.puff(K.hydra, x, y + .44 * s, z, .2 * s, .12 * s, .2 * s, n(20), .12 * s, col, { bottom: 0, dark: .2 }); };
  pot(-2.85, 0.0, 6.75, 1.15, RD); pot(-1.05, 0.0, 6.75, 1.15, RD);
  for (const x of [-6.0, -3.85, -0.4]) { B.box('geya', 'post', x, 2.66, 5.8, 0.012, 0.36, 0.012); const g = new THREE.SphereGeometry(.15, 12, 8, 0, 6.3, 1.57, 1.57); g.translate(x, 2.45, 5.8); B.add('geya', 'mulch', g); for (let i = 0; i < 9; i++) { const a = i * .7; G.card(K.fern, [x + Math.cos(a) * .1, 2.36, 5.8 + Math.sin(a) * .1], [Math.cos(a + 1.57), 0, Math.sin(a + 1.57)], [Math.cos(a) * .7, .7, Math.sin(a) * .7], .52, .46, [Math.cos(a) * .4, .85, Math.sin(a) * .4], [.95, 1, .8], 1); } }
  for (const x of [-5.6, -4.6]) { B.box('approach', 'picket', x, 0.9, 4.25, 0.5, 0.05, 0.46); for (let k = 0; k < 5; k++) B.box('approach', 'picket', x - .2 + k * .1, 1.25, 4.03, 0.07, 0.75, 0.03); B.box('approach', 'picket', x, 1.6, 4.02, 0.52, 0.08, 0.04); for (const dx of [-0.25, 0.25]) { B.box('approach', 'picket', x + dx, 0.72, 4.45, 0.04, 0.46, 0.04); B.box('approach', 'picket', x + dx, 0.95, 4.05, 0.04, 0.9, 0.04); B.box('approach', 'picket', x + dx, 1.12, 4.25, 0.06, 0.03, 0.5); B.box('approach', 'picket', x + dx, 0.49, 4.25, 0.04, 0.04, 0.74); } }
  // 星条旗（ポーチの柱から斜めに）
  { const a = new THREE.Vector3(0.35, 2.15, 5.92), d = new THREE.Vector3(0.25, 0.62, 0.74).normalize(), L = 2.1; const b = a.clone().addScaledVector(d, L);
    B.beam('approach', 'post', a.toArray(), b.toArray(), 0.03, 0.03); { const g = new THREE.SphereGeometry(.045, 12, 8); g.translate(b.x, b.y, b.z); B.add('approach', 'brass', g); }
    const Wd = 1.35, Hh = 0.85, nn = 24, mm = 8, pos = [], uv = [], idx = [];
    for (let i = 0; i <= nn; i++) for (let j = 0; j <= mm; j++) { const t = i / nn, v = j / mm, q = b.clone().addScaledVector(d, -0.04 - t * Wd), wv = Math.sin(t * 8 + v * 1.4) * 0.07 * (.25 + v); pos.push(q.x + wv * 0.8 - v * 0.05 * t, q.y - v * Hh, q.z - wv + v * 0.02); uv.push(t, 1 - v); }
    for (let i = 0; i < nn; i++) for (let j = 0; j < mm; j++) { const k = i * (mm + 1) + j; idx.push(k, k + 1, k + mm + 1, k + mm + 1, k + 1, k + mm + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); B.add('approach', 'flag', g); }
  // 白いピケットフェンス（前庭）
  { const sh = new THREE.Shape([[-0.04, 0], [0.04, 0], [0.04, 0.84], [0, 0.93], [-0.04, 0.84]].map(q => new THREE.Vector2(q[0], q[1])));
    const run = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ang = Math.atan2(-uz, ux);
      for (let s2 = 0.07; s2 < L; s2 += 0.13) { const g = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }); g.translate(0, 0.06, -0.01); g.rotateY(ang); g.translate(a[0] + ux * s2, 0, a[1] + uz * s2); B.add('fence', 'picket', g); }
      for (const y of [0.3, 0.72]) B.beam('fence', 'picket', [a[0], y, a[1]], [b[0], y, b[1]], 0.035, 0.07);
      for (let s2 = 0; s2 <= L + 0.01; s2 += Math.min(L, 2.2)) { B.box('fence', 'picket', a[0] + ux * s2, 0.53, a[1] + uz * s2, 0.1, 1.06, 0.1); B.box('fence', 'picket', a[0] + ux * s2, 1.08, a[1] + uz * s2, 0.14, 0.04, 0.14); } };
    run([-12, 12.3], [-2.8, 12.3]); run([-1.1, 12.3], [5.5, 12.3]); run([-12, 3.6], [-12, 12.3]); }
  // 道ぎわの郵便受け
  { const x = -0.55, z = 13.75; B.box('approach', 'cedar', x, 0.55, z, 0.1, 1.1, 0.1); B.box('approach', 'cedar', x, 1.08, z, 0.14, 0.04, 0.5);
    const g = new THREE.CylinderGeometry(0.115, 0.115, 0.5, 20, 1, false, 0, Math.PI); g.rotateZ(Math.PI / 2); g.rotateY(Math.PI / 2); g.translate(x, 1.21, z); B.add('approach', 'mailbox', g);
    B.box('approach', 'mailbox', x, 1.155, z, 0.23, 0.11, 0.5); B.box('approach', 'hydrant', x + 0.125, 1.3, z + 0.1, 0.012, 0.2, 0.035); B.box('approach', 'hydrant', x + 0.125, 1.38, z + 0.14, 0.012, 0.07, 0.1); }
  // 板塀（横張りのシダー）
  const fence = pts => { const [a, b] = pts; const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L; for (let s = 0; s <= L + 0.01; s += 2) B.box('fence', 'cedar', a[0] + ux * s, 0.95, a[1] + uz * s, 0.1, 1.94, 0.1); for (let k = 0; k < 11; k++) { const y = 0.12 + k * 0.16; B.beam('fence', 'cedar', [a[0], y + 0.07, a[1]], [b[0], y + 0.07, b[1]], 0.025, 0.14); } B.beam('fence', 'cedar', [a[0], 1.92, a[1]], [b[0], 1.92, b[1]], 0.13, 0.035); };
  fence([[-12, 3.5], [-12, -9]]); fence([[-12, -9], [12, -9]]); fence([[12, -9], [12, 0.5]]); fence([[-7.4, -1.0], [-12, -1.0]]); fence([[9.6, -2.6], [12, -2.6]]);
  // 足元の灯り
  for (const z of [7.6, 9.2, 10.8]) for (const x of [-2.75, -1.15]) { B.box('approach', 'post', x, 0.25, z, 0.06, 0.5, 0.06); B.box('approach', 'lamp', x, 0.52, z, 0.1, 0.06, 0.1); B.box('approach', 'post', x, 0.565, z, 0.13, 0.03, 0.13); }

  // ---- 近所の家（遠くの景色として、形だけ） ----
  const home = (x, z, w, d, h, ry, wallK, roofK) => { const m = new THREE.Matrix4().makeRotationY(ry); m.setPosition(x, 0, z); const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); B.add('far', wallK, g, m); const p = d / 2 + .45, rh = p * .55; const s = new THREE.Shape([new THREE.Vector2(-p, 0), new THREE.Vector2(p, 0), new THREE.Vector2(0, rh)]); const r = new THREE.ExtrudeGeometry(s, { depth: w + .8, bevelEnabled: false }); r.translate(0, h - .1, -(w + .8) / 2); r.rotateY(Math.PI / 2); B.add('far', roofK, r, m);
    for (const f of [-1, 1]) for (let i = -1; i <= 1; i++) for (const y of (h > 4 ? [1.6, 4.3] : [1.6])) { const q = new THREE.BoxGeometry(1, 1.25, .06); q.translate(i * w * .3, y, f * d / 2); B.add('far', 'farGlass', q, m); } };
  home(-31, -5, 11, 8, 5.4, .08, 'farW1', 'farR1'); home(30, -4, 11, 8, 5.4, -.06, 'farW2', 'farR2'); home(-20, -31, 12, 8, 5.2, .2, 'farW2', 'farR2'); home(8, -34, 12, 8.5, 3.2, -.1, 'farW1', 'farR1'); home(-44, -30, 11, 8, 5.4, .5, 'farW1', 'farR2');
  home(-26, 36, 12, 8, 5.4, 0, 'farW1', 'farR2'); home(2, 37, 13, 8, 5.4, 0, 'farW2', 'farR1'); home(30, 36, 12, 8, 3.2, 0, 'farW1', 'farR1');

  // ---- 遠くの山並み ----
  { const seg = 220, mk = (rad, hf, col) => { const p = [], ix = []; for (let i = 0; i <= seg; i++) { const a = i / seg * 6.28319; p.push(Math.sin(a) * rad, -3, Math.cos(a) * rad, Math.sin(a) * rad * 1.0, hf(a), Math.cos(a) * rad * 1.0); } for (let i = 0; i < seg; i++) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, fog: false })); m.name = 'ridge'; group.add(m); return m; };
    const nz = (a, f, s) => Math.sin(a * f + s) * .5 + Math.sin(a * f * 2.3 + s * 2) * .28 + Math.sin(a * f * 5.1 + s * 3) * .12 + Math.sin(a * f * 11 + s) * .05;
    // 主峰：片側にゆるく長いすそを引く独立峰
    const peak = a => { let d = a - 3.52; d = Math.atan2(Math.sin(d), Math.cos(d)); const s = d < 0 ? .30 : .17; return 36 * Math.pow(Math.max(0, 1 - Math.abs(d) / (s * 2.1)), 1.55) * (1 + .035 * Math.sin(d * 90)); };
    mk(360, a => 13 + 7 * nz(a, 3, 1) + peak(a), 0xa9bccb); mk(300, a => 9 + 5 * nz(a, 5, 4), 0x8fa6ae); }
  return G.build();
}
