// 外構：門柱・敷石のアプローチ・駐車場・植え込み・景石・目隠しの格子フェンス・遠くの木立と山並み（日本の邸宅の庭）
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

export function buildYard(B, group, { BX, BZ, WX, WZ, WN }) {
  const R = rng(99), G = new Green();
  // ---- 地面 ----
  const lawn = new THREE.CircleGeometry(420, 72); lawn.rotateX(-Math.PI / 2);
  { const p = lawn.attributes.position, u = lawn.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getZ(i)); }
  const lm = new THREE.Mesh(lawn, lawnMat()); lm.receiveShadow = true; lm.name = 'lawn'; group.add(lm);
  const solid = []; // 芝の葉先を生やさない所 [x0,x1,z0,z1]
  // 箱：UV を m 単位にそろえる（上面＝x,z／側面＝横,高さ）
  const ubox = (part, mat, x0, x1, y0, y1, z0, z1) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); const uv = g.attributes.uv.array, p = g.attributes.position.array, nn = g.attributes.normal.array; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
    for (let i = 0; i < p.length / 3; i++) { if (Math.abs(nn[i * 3 + 1]) > .5) { uv[i * 2] = p[i * 3] + cx; uv[i * 2 + 1] = p[i * 3 + 2] + cz; } else { uv[i * 2] = (Math.abs(nn[i * 3]) > .5 ? p[i * 3 + 2] + cz : p[i * 3] + cx); uv[i * 2 + 1] = p[i * 3 + 1] + cy; } } g.translate(cx, cy, cz); B.add(part, mat, g); return g; };
  const slab = (part, mat, x0, x1, z0, z1, y = 0.02) => { ubox(part, mat, x0, x1, 0, y, z0, z1); solid.push([x0, x1, z0, z1]); };
  solid.push([WX - .07, BX + .065, -BZ - .065, BZ + .065], [WX - .07, 2.2, BZ, WZ + 1.1], [-6.4, -2.2, WZ, WZ + 2.6]);   // 家・ポーチ・テラス
  // 駐車場（2台）：土間コンクリートを目地で割る。目地は砂利
  slab('chusha', 'gravel', 3.7, 9.7, 6.4, 12.6, 0.02);
  for (const [x0, x1] of [[3.7, 6.64], [6.76, 9.7]]) for (const [z0, z1] of [[6.4, 8.4], [8.52, 10.5], [10.62, 12.6]]) ubox('chusha', 'conc', x0, x1, 0, 0.035, z0, z1);
  // 玄関までのアプローチ（600角の敷石）と、わきの砂利
  slab('approach', 'pav', -0.2, 1.6, WZ + 1.05, 12.6, 0.03);
  slab('approach', 'gravel', -0.5, -0.2, WZ + 1.05, 11.0, 0.02); slab('approach', 'gravel', 1.6, 1.9, WZ + 1.05, 12.3, 0.02);
  // 犬走り（家のまわりのコンクリート）
  { const p = (x0, x1, z0, z1) => slab('approach', 'conc', x0, x1, z0, z1, 0.03), a = .065, b = .595;
    p(-BX - b, BX + b, -BZ - b + .03, -BZ - a); p(BX + a, BX + b, -BZ - a, BZ + a); p(WX - .575, WX - .075, WN - .535, WZ + a); p(WX - .575, -BX - a, WN - .565, WN - a); p(-BX - b, -BX - a, -BZ - a, WN - .565); }
  // 道（歩道・縁石・車道・白い外側線）
  slab('approach', 'walk', -190, 190, 12.6, 14.1, 0.05);
  slab('approach', 'curb', -190, 190, 14.1, 14.3, 0.12);
  slab('approach', 'asph', -190, 190, 14.3, 24, 0.01);
  slab('approach', 'wline', -190, 190, 14.75, 14.9, 0.014); slab('approach', 'wline', -190, 190, 23.3, 23.45, 0.014);
  // 植え込みの土
  const bed = (x0, x1, z0, z1, mat = 'mulch') => slab('shokusai', mat, x0, x1, z0, z1, 0.05);
  const round = (x, z, r) => { const g = new THREE.CylinderGeometry(r, r * 1.06, 0.05, 28); g.translate(x, 0.02, z); const uv = g.attributes.uv.array, p = g.attributes.position.array; for (let i = 0; i < p.length / 3; i++) { uv[i * 2] = p[i * 3]; uv[i * 2 + 1] = p[i * 3 + 2]; } B.add('shokusai', 'mulch', g); solid.push([x - r, x + r, z - r, z + r]); };
  bed(2.3, 9.7, BZ + .165, 6.4); bed(1.9, 3.7, 6.4, 12.3); bed(9.7, 11.85, 6.4, 12.3); bed(-3.6, -0.5, 8.2, 11.0); bed(-11.8, -3.6, 10.9, 11.95); bed(-11.8, -10.4, 5.2, 10.9); bed(-2.2, -0.95, WZ + .095, WZ + 1.595);

  // ---- 低い植え込み ----
  const core = (x, y, z, rx, ry, rz = rx) => { const g = new THREE.SphereGeometry(1, 12, 8); g.scale(rx, ry, rz); g.translate(x, y, z); B.add('shokusai', 'core', g); };
  const n = k => Math.max(6, Math.round(k * (.35 + .65 * Q)));
  // 玉仕立ての低木（ツゲ・サツキ）
  const boxwood = (x, z, s, col = [.95, 1, .8]) => { core(x, s * .8, z, s * .74, s * .74); G.puff(K.small, x, s * .84, z, s, s * .95, s, n(150), s * .62, col, { bottom: -.8, dark: .45 }); };
  const hydrangea = (x, z, s, col) => { core(x, s * .55, z, s * .7, s * .5); G.puff(K.leafA, x, s * .6, z, s, s * .74, s, n(110), s * .62, [.95, 1.05, .8], { bottom: -.6 });
    for (let i = 0; i < 13; i++) { const a = i * 2.4 + R(), e = .12 + .95 * Math.sqrt((i + .5) / 13), r = s * .98; const hx = x + Math.cos(a) * Math.sin(e) * r, hy = s * .66 + Math.cos(e) * r * .74, hz = z + Math.sin(a) * Math.sin(e) * r; G.puff(K.hydra, hx, hy, hz, s * .2, s * .17, s * .2, n(9), s * .36, col, { bottom: -.1, dark: .22, vary: .1 }); } };
  const thuja = (x, z, h) => { const g = new THREE.ConeGeometry(h * .16, h * .92, 10); g.translate(x, h * .48, z); B.add('shokusai', 'core', g);
    const N = n(300 * h / 2.5); for (let i = 0; i < N; i++) { const t = Math.pow(R(), .8), a = R() * 6.283, y = .06 * h + t * h * .93, r = h * .21 * Math.pow(1 - t, .72) * (.86 + R() * .24) + .02; const dx = Math.cos(a), dz = Math.sin(a), v = .62 + R() * .5; const s = h * (.13 + .05 * R()); G.card(K.needle, [x + dx * r * .72, y, z + dz * r * .72], [dx, .25 + R() * .3, dz], [dx * .28, 1, dz * .28], s * .95, s * 1.35, [dx * .88, .42, dz * .88], [.92 * v, 1.0 * v, .82 * v]); } };
  // 刈り込んだ生け垣（a→b、高さ h、厚み w）
  const hedge = (a, b, h, w) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L; const g = new THREE.BoxGeometry(L - .1, h * .86, w * .72); g.rotateY(Math.atan2(-uz, ux)); g.translate((a[0] + b[0]) / 2, h * .46, (a[1] + b[1]) / 2); B.add('shokusai', 'core', g);
    const N = Math.round(L / (w * .62)); for (let i = 0; i <= N; i++) { const t = i / N, x = a[0] + dx * t, z = a[1] + dz * t; G.puff(K.small, x, h * .56, z, w * .62, h * .52, w * .62, n(120), w * .5, [.9 + R() * .1, 1, .78 + R() * .08], { bottom: -.85, dark: .45 }); } };
  const W = [1.0, .98, .92], BL = [.50, .62, 1.05], PK = [1.02, .60, .78];
  // 下草（斑入りの葉・白い小花）
  const row = (x0, x1, z0, z1, cnt, pick) => { for (let i = 0; i < cnt; i++) { const x = x0 + (x1 - x0) * R(), zz = z0 + (z1 - z0) * R(), a = R() * 3.14; for (const o of [0, 1.5]) G.card(K.bed, [x, .04, zz], [Math.cos(a + o), .18, Math.sin(a + o)], [0, 1, 0], .26, .25, [0, 1, .15], pick(i), 1); } };
  const tuft = (x, z, s, col = [.9, 1.05, .7]) => { for (let i = 0; i < 7; i++) { const a = i * .9 + R(); G.card(K.fern, [x + Math.cos(a) * .05, .03, z + Math.sin(a) * .05], [Math.cos(a + 1.57), 0, Math.sin(a + 1.57)], [Math.cos(a) * .55, .85, Math.sin(a) * .55], s, s * .9, [Math.cos(a) * .4, .85, Math.sin(a) * .4], col, 1); } };
  // 景石（少しいびつな石）
  const rock = (x, z, s, sy = .55, seed = 1) => { const g = new THREE.IcosahedronGeometry(1, 2); const p = g.attributes.position; const Rr = rng(seed * 977 + 13); const k1 = Rr() * 6, k2 = Rr() * 6, k3 = Rr() * 6;
    for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); const d = 1 + .16 * Math.sin(X * 2.3 + k1) * Math.cos(Z * 2.1 + k2) + .11 * Math.sin(Y * 3.4 + k3 + X * 1.7) + .06 * Math.sin(Z * 5.1 + k1 * 2); p.setXYZ(i, X * d * s, Math.max(-.35, Y * d) * s * sy, Z * d * s * (.78 + Rr() * .0)); }
    g.rotateY(Rr() * 6.283); g.translate(x, s * sy * .3, z); g.computeVertexNormals(); B.add('shokusai', 'rock', g); solid.push([x - s, x + s, z - s, z + s]); };
  // 飛び石
  const stone = (x, z, r, seed) => { const g = new THREE.CylinderGeometry(r, r * 1.05, 0.05, 9); const p = g.attributes.position, Rr = rng(seed * 31 + 5), k = Rr() * 6; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), d = 1 + .13 * Math.sin(Math.atan2(Z, X) * 3 + k); p.setX(i, X * d * 1.2); p.setZ(i, Z * d * .9); } g.rotateY(Rr() * 3); g.translate(x, 0.03, z); g.computeVertexNormals(); B.add('approach', 'rock', g); solid.push([x - r, x + r, z - r, z + r]); };

  // ---- 木 ----
  const tube = (a, b, r0, r1, seg = 8) => { const d = new THREE.Vector3().subVectors(b, a), L = d.length(); const g = new THREE.CylinderGeometry(r1, r0, L, seg, 1, true); g.translate(0, L / 2, 0); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.applyQuaternion(q); g.translate(a.x, a.y, a.z); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * L); B.add('shokusai', 'bark', g); };
  const tree = (x, z, H, Rc, dens = 1, col = [1, 1, 1], ring = true) => {
    const base = new THREE.Vector3(x, 0, z), top = new THREE.Vector3(x + (R() - .5) * .3, H * .36, z + (R() - .5) * .3), r = H * .034;
    tube(base, base.clone().lerp(top, .12), r * 1.7, r * 1.1, 12); tube(base.clone().lerp(top, .12), top, r * 1.1, r * .84, 12);
    const crown = [x, H * .66, z], tips = [];
    for (let i = 0; i < 5; i++) { const a = i * 1.2566 + R() * .5, e = .55 + R() * .5; const m = top.clone().add(new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(H * (.2 + R() * .05))); tube(top, m, r * .6, r * .34);
      for (let j = 0; j < 3; j++) { const b = a + (j - 1) * .75 + (R() - .5) * .3, f = .35 + R() * .7; const t = m.clone().add(new THREE.Vector3(Math.cos(b) * Math.cos(f), Math.sin(f), Math.sin(b) * Math.cos(f)).multiplyScalar(H * (.16 + R() * .07))); tube(m, t, r * .32, r * .12, 6); tips.push(t); } }
    const lead = new THREE.Vector3(x, H * .8, z); tube(top, lead, r * .6, r * .2); tips.push(lead);
    for (let i = 0; i < 9; i++) { const a = i * .698 + R(), h = .02 + R() * .3; tips.push(new THREE.Vector3(x + Math.cos(a) * Rc * .82, H * (.52 + h), z + Math.sin(a) * Rc * .82)); }
    for (const t of tips) { const s = Rc * (.34 + R() * .16); G.puff(R() < .5 ? K.leafA : K.leafB, t.x, t.y, t.z, s * 1.12, s * .82, s * 1.12, n(95 * dens), H * .085, col.map(v => v * (.88 + R() * .2)), { crown, bottom: -.75, dark: .58 }); }
    if (ring) round(x, z, H * .12);
  };
  // 株立ちの庭木（細い幹が根元から数本）：葉は軽く、幹が透けて見える
  const kabu = (x, z, H, col = [1, 1.06, .82], k = 4) => {
    const crown = [x, H * .68, z];
    for (let i = 0; i < k; i++) { const a = i * 6.283 / k + R() * .9, lean = .1 + R() * .12, h = H * (.74 + R() * .26), r = H * .011 * (1 + R() * .5);
      const b0 = new THREE.Vector3(x + Math.cos(a) * .07, 0, z + Math.sin(a) * .07), m1 = new THREE.Vector3(x + Math.cos(a) * lean * h * .45, h * .45, z + Math.sin(a) * lean * h * .45), t1 = new THREE.Vector3(x + Math.cos(a + .3) * lean * h * 1.1, h, z + Math.sin(a + .3) * lean * h * 1.1);
      tube(b0, m1, r * 1.5, r, 6); tube(m1, t1, r, r * .3, 6);
      for (let j = 0; j < 5; j++) { const t = .42 + .58 * (j + R() * .6) / 5, q = m1.clone().lerp(t1, Math.min(1, (t - .45) / .55 + .0)); const b = a + (R() - .5) * 2.6, L = H * (.13 + R() * .12); const e = q.clone().add(new THREE.Vector3(Math.cos(b) * L, L * (.15 + R() * .5), Math.sin(b) * L)); tube(q, e, r * .4, r * .12, 5);
        const s = H * (.075 + R() * .04); G.puff(R() < .5 ? K.leafA : K.leafB, e.x, e.y, e.z, s * 1.5, s * .8, s * 1.5, n(40), H * .05, col.map(v => v * (.9 + R() * .2)), { crown, bottom: -.6, dark: .4 }); } }
  };

  // ---- 門まわり ----
  // 門柱（石張りの壁）：表札・ポスト・インターホン・灯り
  ubox('fence', 'stone', -2.6, -0.5, 0, 1.5, 11.0, 11.26); ubox('fence', 'post', -2.63, -0.47, 1.5, 1.53, 10.97, 11.29);
  B.box('fence', 'steel', -1.0, 1.2, 11.265, 0.3, 0.085, 0.012); B.box('fence', 'post', -1.75, 1.02, 11.265, 0.4, 0.1, 0.014); B.box('fence', 'steel', -1.75, 1.02, 11.274, 0.34, 0.022, 0.006);
  B.box('fence', 'post', -1.0, 0.98, 11.265, 0.1, 0.16, 0.02); B.box('fence', 'lampG', -2.25, 1.2, 11.27, 0.07, 0.2, 0.03);
  // 木調の角柱（門柱のとなりに5本）
  for (let i = 0; i < 5; i++) ubox('fence', 'wood', -3.5 + i * .2, -3.41 + i * .2, 0, 1.75 - (i % 2) * .0, 11.05, 11.14);
  // 道ぎわの低い塀（化粧ブロック）と、その内側の生け垣
  ubox('fence', 'block', -12.1, -3.7, 0, 0.42, 12.05, 12.25); ubox('fence', 'curb', -12.12, -3.68, 0.42, 0.46, 12.03, 12.27); solid.push([-12.1, -3.7, 12.0, 12.3]);
  ubox('fence', 'block', 9.8, 12.1, 0, 0.42, 12.05, 12.25); ubox('fence', 'curb', 9.78, 12.12, 0.42, 0.46, 12.03, 12.27);
  hedge([-11.5, 11.42], [-3.95, 11.42], 0.95, 0.72);
  // 目隠しの格子フェンス（ブロックの上に、濃い色の横格子）
  const fence = ([a, b], top = 1.7) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L; const alongX = Math.abs(ux) > .5;
    if (alongX) ubox('fence', 'block', Math.min(a[0], b[0]), Math.max(a[0], b[0]), 0, 0.42, a[1] - .075, a[1] + .075); else ubox('fence', 'block', a[0] - .075, a[0] + .075, 0, 0.42, Math.min(a[1], b[1]), Math.max(a[1], b[1]));
    const N = Math.max(1, Math.round(L / 2)); for (let i = 0; i <= N; i++) { const s = L * i / N; B.box('fence', 'post', a[0] + ux * s, (0.42 + top) / 2, a[1] + uz * s, 0.06, top - 0.42, 0.06); }
    for (let y = 0.52; y < top - 0.02; y += 0.115) B.beam('fence', 'slat', [a[0], y + .04, a[1]], [b[0], y + .04, b[1]], 0.02, 0.085); };
  fence([[-12, 12.15], [-12, -9]]); fence([[-12, -9], [12, -9]]); fence([[12, -9], [12, 12.15]]);

  // ---- 植栽 ----
  // 玄関の東：庭木と景石、玉仕立ての低木
  kabu(8.6, 4.75, 3.9, [1, 1.08, .8], 4); boxwood(3.5, 4.9, .46); rock(4.6, 5.45, .52, .6, 3); rock(5.3, 5.0, .3, .55, 4); boxwood(2.95, 4.45, .34); boxwood(5.9, 5.1, .42); boxwood(6.85, 4.75, .36); boxwood(7.7, 5.4, .46); hydrangea(7.75, 4.45, .46, W);
  tuft(4.1, 5.9, .5); tuft(5.6, 5.7, .46); tuft(2.7, 5.4, .44); tuft(7.0, 5.6, .5); row(2.5, 9.5, 5.9, 6.3, n(46), i => (i % 6 ? [.9, 1, .75] : W));
  // アプローチと駐車場のあいだ
  boxwood(2.8, 7.2, .4); boxwood(2.85, 8.2, .34); hydrangea(2.8, 9.6, .44, W); boxwood(2.75, 10.9, .4); hydrangea(2.8, 11.8, .42, BL); rock(2.35, 8.9, .26, .5, 7); tuft(2.3, 7.7, .42); tuft(3.2, 10.2, .46); tuft(2.3, 11.3, .4);
  row(2.0, 3.6, 6.5, 12.2, n(44), i => (i % 5 ? [.9, 1, .75] : W));
  // 門柱のうしろ：シンボルツリーと景石
  kabu(-2.35, 9.75, 4.3, [1, 1.07, .8], 4); rock(-0.95, 10.5, .36, .6, 11); rock(-1.5, 9.1, .46, .5, 12); boxwood(-3.1, 10.4, .36); boxwood(-0.9, 8.75, .3); tuft(-2.1, 10.6, .5); tuft(-1.2, 9.2, .44); tuft(-3.1, 8.6, .42);
  row(-3.5, -0.6, 8.3, 10.9, n(40), i => (i % 5 ? [.9, 1, .75] : W));
  // 玄関わき（石張りの壁の前）
  boxwood(-1.55, WZ + .745, .36); tuft(-1.0, WZ + 1.195, .42); tuft(-2.0, WZ + 1.295, .4);
  // 飛び石（アプローチからテラスへ）
  { let i = 0; for (const [x, z] of [[-0.85, 7.55], [-1.45, 7.8], [-2.1, 7.95]]) stone(x, z, .26, ++i); }
  // 西の庭：庭木と低木の帯
  kabu(-11.0, 9.3, 5.0, [1, 1.05, .78], 4); boxwood(-11.1, 7.6, .46); boxwood(-11.15, 6.5, .4); hydrangea(-11.05, 5.6, .46, W); rock(-10.7, 8.4, .34, .55, 21); tuft(-10.6, 10.1, .46); tuft(-10.7, 7.0, .42);
  // 駐車場の東
  thuja(10.9, 7.0, 2.5); boxwood(10.8, 8.3, .42); kabu(10.85, 9.9, 4.2, [1, 1.06, .8], 3); boxwood(10.8, 11.5, .4); tuft(10.3, 9.0, .44); tuft(10.3, 10.9, .44);
  // 敷地の外・奥の大きな木
  tree(14.6, -5.2, 9.5, 3.6, 1); tree(-15.5, -6.5, 9, 3.6, 1); tree(-21, .5, 8.5, 3.5, .6, [.9, 1, .95]); tree(21.5, -1.5, 8, 3.3, .6, [.95, 1, .9]); tree(-4, -16.5, 9.5, 3.8, .7, [.9, .98, .92]);
  tree(-9.3, -6.2, 6.2, 2.5, 1, [1, 1.03, .86]);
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
    for (let i = 0; i < N; i++) { const x = -11.8 + R() * 23.6, z = -8.8 + R() * 20.8; if (free(x, z)) put(x, z, .05 + R() * .05); }
    // 縁石や道のきわは少し長い
    for (const s of solid) { if (s[1] - s[0] > 60) continue; const per = 2 * (s[1] - s[0] + s[3] - s[2]), M = Math.round(per * (isTouch ? 4 : 9)); for (let i = 0; i < M; i++) { let d = R() * per, x, z; const w = s[1] - s[0], l = s[3] - s[2]; if (d < w) { x = s[0] + d; z = s[2] - .07; } else if ((d -= w) < l) { x = s[1] + .07; z = s[2] + d; } else if ((d -= l) < w) { x = s[0] + d; z = s[3] + .07; } else { d -= w; x = s[0] - .07; z = s[2] + d; } if (Math.abs(x) < 11.9 && z > -8.9 && z < 12.5 && free(x, z)) put(x, z, .08 + R() * .07); } } }

  // ---- 小物 ----
  // 足元の灯り（アプローチ）
  for (const [x, z] of [[1.75, 7.3], [-0.35, 9.0], [1.75, 10.6]]) { const g = new THREE.CylinderGeometry(.035, .035, .55, 12); g.translate(x, .275, z); B.add('approach', 'post', g); const g2 = new THREE.CylinderGeometry(.045, .045, .12, 12); g2.translate(x, .5, z); B.add('approach', 'lampG', g2); const g3 = new THREE.CylinderGeometry(.06, .06, .02, 12); g3.translate(x, .57, z); B.add('approach', 'post', g3); }
  // 給湯器と室外機（裏手）
  B.box('approach', 'curb', BX + .325, 0.95, -2.2, 0.42, 1.8, 0.62); B.box('approach', 'curb', BX + .395, 0.4, -0.9, 0.3, 0.6, 0.8); B.box('approach', 'post', BX + .55, 0.42, -0.9, 0.01, 0.42, 0.5);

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
