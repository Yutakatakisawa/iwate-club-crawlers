// 屋根材えらびの3D（2026-12-25 作り直し）
// 動かしているときは軽く描き、止まると光を少しずつ変えながら何十回も描き重ねて、写真のようななめらかな影に仕上げる
import { THREE, isTouch, reduceMotion, stdMat } from './common.js';
import { patchShaders, LIGHTS, sunDir, makeSky, NSKY, TONE } from './light.js';
import { buildHouse } from './house.js';
import { BUILD } from './roof.js';
import { Cam } from './cam.js';

export const VIEWS = {
  over: { t: [-0.7, 3.3, 2.2], r: 18.56, th: 30, ph: 84, sh: .1 }, // 最初の画面。家の正面を、目の高さに近いところから大きく見る（4回目の指示）
  roof: { t: [-0.7, 6.3, 1.4], r: 17.5, th: 24, ph: 56 },
  close: { t: [0.5, 6.8, 2.3], r: 6.6, th: -22, ph: 62 },
  top: { t: [-0.9, 3, 1.2], r: 35, th: 8, ph: 9 },
  solar: { t: [-0.4, 4.8, 1.6], r: 25, th: 14, ph: 60, sh: .03 },
  sw: { t: [-2.6, 6.9, 2.0], r: 3.3, th: 0, ph: 42 },
};
// くらべる用の「葺き替え前」
export const OLD = { oldslate: { id: 'old', hex: '#75736a', cap: '#8a5a44' }, totan: { id: 'old', hex: '#7a4d42', cap: '#6f463b' } };
const C = h => new THREE.Color(h);

// ---------- Worker ----------
let W = null, wn = 0, wready = null; const wait = new Map();
function startWorker() {
  if (wready) return wready;
  wready = new Promise(res => {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return res(false);
    const t = setTimeout(() => res(false), 9000);
    try {
      W = new Worker(new URL('./rw.js', import.meta.url), { type: 'module' });
      W.onmessage = e => { const d = e.data; if (d.hello) { clearTimeout(t); return res(true); } const p = wait.get(d.n); if (!p) return; wait.delete(d.n); d.err ? p[1](new Error(d.err)) : p[0](d.r); };
      W.onerror = () => { clearTimeout(t); res(false); for (const p of wait.values()) p[1](new Error('worker')); wait.clear(); W = null; };
    } catch (_) { clearTimeout(t); res(false); }
  });
  return wready;
}
async function job(k, id, color) {
  if (await startWorker() && W) { try { return await new Promise((a, b) => { const n = ++wn; wait.set(n, [a, b]); W.postMessage({ n, k, id, color: color && JSON.parse(JSON.stringify(color)) }); }); } catch (_) {} }
  const m = await import('./roof.js'); await new Promise(r => setTimeout(r, 0)); return k === 'geo' ? m.makeGeo(id) : m.makeTex(id, color);
}
// ---------- 控え（新しい順に少しだけ持つ。画面に出ている物は捨てない） ----------
class Keep {
  constructor(max, drop) { this.m = new Map(); this.max = max; this.drop = drop; }
  get(k, mk) { let v = this.m.get(k); if (v) { this.m.delete(k); this.m.set(k, v); return v; } v = mk().catch(e => { this.m.delete(k); throw e; }); this.m.set(k, v); return v; }
  trim(used) { for (const [k, v] of [...this.m]) { if (this.m.size <= this.max) break; if (used.has(k)) continue; this.m.delete(k); v.then(this.drop, () => {}); } }
}
function toGeo(a) { const g = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2], ['aL', 1]]) g.setAttribute(k, new THREE.BufferAttribute(a[k], s)); g.computeBoundingSphere(); return g; }
const loader = new THREE.TextureLoader();
async function toTex(d) {
  let t;
  if (d.file) { t = await loader.loadAsync(new URL('../tex/' + d.file, import.meta.url).href); }
  else { t = new THREE.DataTexture(new Uint8Array(d.data), d.w, d.h, THREE.RGBAFormat); t.flipY = true; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; }
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(d.rx, d.ry); t.anisotropy = isTouch ? 8 : 16; if (d.color) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
const geos = new Keep(isTouch ? 4 : 8, g => { for (const k in g) if (g[k] && g[k].dispose) g[k].dispose(); });
const texs = new Keep(isTouch ? 5 : 12, t => { for (const k in t) if (t[k] && t[k].dispose) t[k].dispose(); });
const getGeo = id => geos.get(id, async () => { const r = await job('geo', id), o = {}; for (const k of ['top', 'side', 'caps', 'valleys', 'flash', 'drip', 'solar']) o[k] = r[k] ? toGeo(r[k]) : null; return o; });
const getTex = (id, c) => texs.get(id + '|' + c.id, async () => { const r = await job('tex', id, c), o = { bumpScale: r.bumpScale || 1 }; for (const [k, s] of [['map', 'map'], ['bump', 'bump'], ['map', 'mapFile'], ['bump', 'bumpFile'], ['panel', 'panel']]) if (r[s]) o[k] = await toTex(r[s]); if (o.panel) { o.panel.wrapT = THREE.ClampToEdgeWrapping; } return o; });

// ---------- 屋根の質感：葺き上がる動き＋面ごとのゆるいむら ----------
const V_DEF = 'attribute float aL; uniform float uP, uDir, uH; varying float vF; varying vec3 vWp; varying float vUc;';
const V_MOVE = /* glsl */`
	vUc = uv.x;
	float ybq = clamp( ( uP - aL * .78 ) / .22, 0., 1. ); vF = 1.;
	if ( uDir > .5 ) { float k = 1. - ybq; transformed.y += uH * k * k * k; vF = ybq <= 0. ? 0. : min( 1., ybq * 4. ); }
	else if ( uDir < -.5 ) { transformed.y += uH * .7 * ybq * ybq; vF = 1. - ybq; }
	if ( vF <= 0. ) transformed = vec3( 0., -60., 0. );
	vWp = transformed;`;
const F_DEF = /* glsl */`uniform float uVar, uWave, uSeg, uTn; uniform vec3 uT[4]; varying float vF; varying vec3 vWp; varying float vUc;
float yh( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float yn( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( yh( i ), yh( i + vec2( 1, 0 ) ), f.x ), mix( yh( i + vec2( 0, 1 ) ), yh( i + 1. ), f.x ), f.y ); }`;
const F_FADE = 'if ( vF < .999 && fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( .06711056, .00583715 ) ) ) ) > vF ) discard;';
function dress(m, U, wave = 0, seg = 0, vary = null, tones = null) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uWave: { value: wave }, uSeg: { value: seg }, uTn: { value: tones ? tones.length : 0 }, uT: { value: [0, 1, 2, 3].map(i => tones && tones.length ? tones[i % tones.length] : new THREE.Color()) } }); if (vary !== null) s.uniforms.uVar = { value: vary };
    s.vertexShader = V_DEF + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + V_MOVE);
    s.fragmentShader = F_DEF + '\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + F_FADE)
      .replace('#include <map_fragment>', '#include <map_fragment>\n float ybv = yn( vWp.xz * .55 + 3. ) * .6 + yn( vWp.xz * 2.1 + vWp.y ) * .4; diffuseColor.rgb *= 1. + ( ybv - .5 ) * uVar; if ( uSeg > 0. ) { float ybn = yh( vec2( floor( vUc / uSeg ), 7. ) ); if ( uTn > 0. ) { float ybt = floor( yh( vec2( floor( vUc / uSeg ), 3. ) ) * uTn ); vec3 tc = ybt < .5 ? uT[0] : ybt < 1.5 ? uT[1] : ybt < 2.5 ? uT[2] : uT[3]; diffuseColor.rgb = mix( diffuseColor.rgb, tc, .78 ); } diffuseColor.rgb *= 1. + ( ybn - .5 ) * .22; diffuseColor.rgb *= 1. + ( yn( vWp.xz * 9. + vWp.y * 7. ) - .5 ) * .16 + ( yn( vWp.xz * 46. + vWp.y * 31. ) - .5 ) * .10; }')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor *= 1. + ( ybv - .5 ) * .35 * step( .001, uWave );')
      // 鋼板のわずかなたわみ：写り込みがゆらぐ
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if ( uWave > 0. ) { vec2 q = vWp.xz * 2.6 + vWp.y; float e = .12; vec2 dn = vec2( yn( q + vec2( e, 0. ) ) - yn( q - vec2( e, 0. ) ), yn( q + vec2( 0., e ) ) - yn( q - vec2( 0., e ) ) ); normal = normalize( normal + ( viewMatrix * vec4( dn.x, 0., dn.y, 0. ) ).xyz * uWave ); }');
  };
  return m;
}
function depthMat(U) { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = V_DEF + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + V_MOVE); }; return d; }

const ALB = .86; // 日なたで見本の色より明るく見えすぎないように
const METAL = new Set(['yoko', 'teishaku', 'tate', 'kawarabo', 'yokodan', 'tafron', 'solar', 'totan']);
async function makeRoof(id, color) {
  const b = BUILD[id]; if (!b) throw new Error('屋根材がありません: ' + id);
  const [G, T] = await Promise.all([getGeo(id), getTex(id, color)]);
  const U = { uP: { value: 1 }, uDir: { value: 0 }, uH: { value: .5 }, uVar: { value: b.vary ?? .1 } };
  const rough = typeof b.mat.roughness === 'function' ? b.mat.roughness(color) : b.mat.roughness, metal = b.mat.metalness, wave = METAL.has(id) ? (b.wave ?? .05) : 0;
  const mats = [], own = []; const mat = (col, o, w = 0, sg = 0, vr = null, tn = null) => { const m = dress(stdMat(col, o), U, w, sg, vr, tn); m.color.multiplyScalar(ALB); mats.push(m); return m; };
  const g = new THREE.Group(); g.name = 'roof'; const dm = depthMat(U); mats.push(dm);
  const add = (k, m, cast = true) => { if (!G[k]) return; const me = new THREE.Mesh(G[k], m); me.name = k; me.castShadow = cast; me.receiveShadow = true; me.customDepthMaterial = dm; me.frustumCulled = false; g.add(me); };
  const env = b.mat.env ?? .9;
  add('top', mat(T.map ? 0xffffff : color.hex, { map: T.map || null, bumpMap: T.bump || null, bumpScale: T.bumpScale, roughness: rough, metalness: metal, envMapIntensity: env }, wave));
  add('side', mat(C(color.hex).multiplyScalar(.6), { roughness: Math.min(1, rough + .1), metalness: metal, side: THREE.DoubleSide }));
  const self = b.cap === 'shingle' || b.cap === 'stone';
  const cap = mat(self && T.map ? 0xeeeeee : C(color.cap || color.hex), { roughness: rough, metalness: metal, side: THREE.DoubleSide, envMapIntensity: env }, 0, b.cap === 'round' ? b.capSeg : 0, null, b.cap === 'round' && color.tones && color.tones.length ? color.tones.map(t => C(t).multiplyScalar(ALB)) : null); // 丸い冠瓦は、1本ごとに瓦の色（濃淡）を変える
  if (self && T.map) { const r = T.map.clone(); r.rotation = Math.PI / 2; r.repeat.set(T.map.repeat.y, T.map.repeat.x); r.needsUpdate = true; own.push(r); cap.map = r; } if (self && T.bump) { cap.bumpMap = T.bump; cap.bumpScale = T.bumpScale; }
  add('caps', cap);
  const dark = C(color.hex).getHSL({}).l < .3, mc = b.cap === 'metal' || b.cap === 'sashi', fh = mc ? (color.cap || color.hex) : dark ? 0x33363a : 0x4d5054;
  const fl = mat(C(fh).multiplyScalar(.95), { roughness: .42, metalness: .3, side: THREE.DoubleSide }); add('valleys', fl, false); add('flash', fl);
  add('drip', mat(C(fh).multiplyScalar(.92), { roughness: .45, metalness: .3, side: THREE.DoubleSide }));
  if (G.solar && T.panel) add('solar', mat(0xffffff, { map: T.panel, roughness: color.glassRough ?? .1, metalness: color.glassMetal ?? .1, envMapIntensity: 1.3 }));
  g.userData = { id, color: color.id, U, mats, own, keys: [id, id + '|' + color.id] };
  return g;
}
function dropRoof(g) { if (!g) return; g.removeFromParent(); g.userData.mats.forEach(m => m.dispose()); g.userData.own.forEach(t => t.dispose()); }

// ---------- 本体 ----------
export function createViewer(canvas, { colorOf, on = {}, still = false } = {}) {
  patchShaders();
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  let dpr = still ? 1 : Math.min(devicePixelRatio || 1, isTouch ? 3 : 2);
  R.setPixelRatio(dpr); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.CustomToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(33, 1.6, .5, 700);
  scene.fog = new THREE.FogExp2(0xffffff, .006);
  const cam = new Cam(camera, canvas); cam.set(VIEWS.over);

  // 光：1本目が太陽、残りが空
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(hemi);
  const mk = (size, range) => { const l = new THREE.DirectionalLight(0xffffff, 1); l.castShadow = true; l.target.position.set(-.8, 2.5, 1.5); const s = l.shadow; s.mapSize.set(size, size); s.autoUpdate = false; s.needsUpdate = true; Object.assign(s.camera, { left: -range, right: range, top: range, bottom: -range, near: 5, far: 95 }); scene.add(l, l.target); return l; };
  const big = R.capabilities.maxTextureSize >= 4096;
  const sun = mk(isTouch ? 1536 : big ? 3072 : 2048, 16.5); sun.shadow.bias = -.0006; sun.shadow.normalBias = .018;
  const sky = []; for (let i = 0; i < NSKY; i++) { const l = mk(isTouch ? 512 : 1024, 16); l.shadow.bias = -.0025; l.shadow.normalBias = .06; sky.push(l); }
  const lights = [sun, ...sky];
  const aim = (l, d) => l.position.copy(l.target.position).addScaledVector(d, 48);
  const dir = (az, el) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  // 影の絵は2組：動かしているとき用（決まった向き）と、仕上げ用（毎回向きを変える）
  const sets = { live: lights.map(() => ({ map: null, m: new THREE.Matrix4() })), fine: lights.map(() => ({ map: null, m: new THREE.Matrix4() })) }; let curSet = 'live';
  const useSet = k => { if (k === curSet) return; lights.forEach((l, i) => { const a = sets[curSet][i]; a.map = l.shadow.map; a.m.copy(l.shadow.matrix); const b = sets[k][i]; l.shadow.map = b.map; l.shadow.matrix.copy(b.m); }); curSet = k; };
  let L = LIGHTS.sunny, SUN = sunDir(L), skyTex = null, lname = '';
  const skies = {};
  const SKYDIR = [[.7, 33], [2.3, 52], [3.9, 30], [5.5, 48]].map(([a, e]) => dir(a, e * Math.PI / 180));
  const sumSin = SKYDIR.reduce((s, d) => s + d.y, 0);
  function liveLights() {
    useSet('live'); aim(sun, SUN); sun.shadow.radius = 1.4 + L.soft * .5;
    sky.forEach((l, i) => { aim(l, SKYDIR[i]); l.shadow.radius = isTouch ? 9 : 18; l.intensity = L.sky / sumSin; });
  }
  const dirtyShadows = all => { useSet('live'); sun.shadow.needsUpdate = true; if (all) sky.forEach(l => { l.shadow.needsUpdate = true; }); };
  function setLight(n) {
    if (n === lname || !LIGHTS[n]) return; lname = n; L = LIGHTS[n]; SUN = sunDir(L);
    if (!skies[n]) skies[n] = makeSky(R, L); skyTex = skies[n];
    scene.background = skyTex.bg.texture; scene.environment = skyTex.env.texture; scene.environmentIntensity = L.envI; scene.fog.color.set(L.fog); scene.fog.density = L.fogD;
    sun.color.setRGB(...L.sunCol); sun.intensity = L.sun; sky.forEach(l => l.color.setRGB(...L.skyCol)); hemi.color.setRGB(...L.skyCol).multiplyScalar(.12); hemi.groundColor.setRGB(...L.bounceCol); hemi.intensity = L.bounce; R.toneMappingExposure = L.exp;
    const f = C(L.fog); scene.traverse(o => { if (o.name === 'ridge') { o.userData.c = o.userData.c || o.material.color.clone(); o.material.color.copy(o.userData.c).lerp(f, n === 'sunny' ? .30 : .62); } });
    liveLights(); dirtyShadows(true); touch();
  }

  const house = buildHouse({ landscape: true }); scene.add(house.group);

  // ---------- 屋根 ----------
  let now = null, old = null, other = null, split = -1, anim = null, seq = 0;
  const used = () => { const s = new Set(); for (const g of [now, old, other]) if (g) g.userData.keys.forEach(k => s.add(k)); return s; };
  const trim = () => { const u = used(); geos.trim(u); texs.trim(u); };
  function endAnim() { if (!anim) return; anim = null; if (old) { dropRoof(old); old = null; } now.userData.U.uP.value = 1; now.userData.U.uDir.value = 0; dirtyShadows(true); trim(); if (on.laid) on.laid(); }
  // 画面に出す前に、描く準備（シェーダー）を裏で済ませる
  async function ready(g) { if (still) return; try { const a = R.compileAsync(g, camera, scene); if (rtS) { R.setRenderTarget(rtS); const b = R.compileAsync(g, camera, scene); R.setRenderTarget(null); await b; } await a; } catch (_) {} }
  async function set(id, colorId, { quick = false } = {}) {
    const color = colorOf(id, colorId); if (!color) return false; const my = ++seq;
    if (now && now.userData.id === id && now.userData.color === color.id) return true;
    const t = setTimeout(() => { if (my === seq && on.busy) on.busy(true); }, 160);
    let g; try { g = await makeRoof(id, color); if (now) await ready(g); } finally { clearTimeout(t); if (my === seq && on.busy) on.busy(false); }
    if (my !== seq) { dropRoof(g); return false; }
    endAnim(); const same = now && now.userData.id === id; scene.add(g);
    if (!now || quick || reduceMotion || still) { dropRoof(now); now = g; dirtyShadows(true); trim(); touch(); return true; }
    old = now; now = g; const a = old.userData.U, b = now.userData.U; a.uDir.value = -1; a.uP.value = 0; b.uDir.value = 1; b.uP.value = 0; a.uH.value = same ? .1 : .8; b.uH.value = same ? .14 : .75;
    anim = { t: 0, dur: same ? .95 : 1.9, same }; touch(); return true;
  }
  function stepAnim(dt) {
    if (!anim) return false; anim.t += dt; const p = Math.min(1, anim.t / anim.dur), a = old.userData.U, b = now.userData.U;
    if (anim.same) { a.uP.value = p; b.uP.value = p; } else { a.uP.value = Math.min(1, p / .42); b.uP.value = Math.max(0, (p - .2) / .8); }
    sun.shadow.needsUpdate = true; if (p >= 1) endAnim(); return true;
  }
  let oseq = 0; async function setOther(id, color) { const my = ++oseq, g = await makeRoof(id, color); await ready(g); if (my !== oseq) { dropRoof(g); return; } dropRoof(other); other = g; other.visible = false; scene.add(g); touch(); }
  function setSplit(v) { split = v; touch(); }
  function clearOther() { oseq++; split = -1; dropRoof(other); other = null; trim(); touch(); }

  // ---------- 描く ----------
  let w = 1, h = 1, rtB = null, rtS = null, rtA = null, fine = true;
  const quadS = new THREE.Scene(), quadC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; quadS.add(quad);
  const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const mAdd = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 vUv;uniform sampler2D t;uniform float a;void main(){gl_FragColor=vec4(min(texture2D(t,vUv).rgb,vec3(24.)),a);}', uniforms: { t: { value: null }, a: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  const mOut = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: `varying vec2 vUv;uniform sampler2D t,b;uniform float k,sd;void main(){gl_FragColor=vec4(mix(texture2D(b,vUv).rgb,texture2D(t,vUv).rgb,k),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;}`, uniforms: { t: { value: null }, b: { value: null }, k: { value: 0 } }, depthTest: false, depthWrite: false });
  const NF = still ? 72 : isTouch ? 36 : 56;
  function size() {
    const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw || !ch) return false; R.setPixelRatio(dpr); R.setSize(cw, ch, false); const v = R.getDrawingBufferSize(new THREE.Vector2()); w = v.x; h = v.y;
    camera.aspect = cw / ch; cam.aspect = camera.aspect; camera.updateProjectionMatrix(); for (const t of [rtB, rtS, rtA]) if (t) t.setSize(w, h); touch(); return true;
  }
  function makeRT() { if (rtB) return; const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }; rtB = new THREE.WebGLRenderTarget(w, h, { ...o, samples: 4 }); rtS = new THREE.WebGLRenderTarget(w, h, o); rtA = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: false }); }
  const jit = (jx, jy) => camera.setViewOffset(w, h, jx, jy - (cam.s.sh - (camera.aspect < 1.25 ? .035 : 0)) * h, w, h);
  function draw(rt) {
    R.setRenderTarget(rt);
    if (split < 0 || !other) { R.render(scene, camera); return; }
    const x = Math.round(w * split), sc = (a, b) => { if (rt) { rt.scissor.set(a, 0, b, h); rt.scissorTest = true; R.setRenderTarget(rt); } else { R.setScissorTest(true); R.setScissor(a / dpr, 0, b / dpr, h / dpr); } };
    now.visible = true; other.visible = false; sc(x, w - x); R.render(scene, camera);
    now.visible = false; if (old) old.visible = false; other.visible = true; sc(0, x); if (x > 0) R.render(scene, camera);
    now.visible = true; if (old) old.visible = true; other.visible = false; if (rt) { rt.scissorTest = false; rt.scissor.set(0, 0, w, h); } else R.setScissorTest(false); R.setRenderTarget(null);
  }
  const blit = (m, rt) => { quad.material = m; R.setRenderTarget(rt); const ac = R.autoClear; R.autoClear = false; R.render(quadS, quadC); R.autoClear = ac; };
  const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  let n = 0, sk = 1;
  function fineStep() { // 仕上げ：1回ぶん描き重ねる
    makeRT(); if (n === 0) { liveLights(); jit(0, 0); draw(rtB); R.setRenderTarget(rtA); R.clear(); sk = 1 + ((performance.now() * 7) % 997 | 0); if (still) sk = 1; }
    useSet('fine');
    const u = hal(n + 1, 2) * 6.2832, q = Math.sqrt(hal(n + 1, 3)) * L.soft * .6 * Math.PI / 180, e1 = new THREE.Vector3(0, 1, 0).cross(SUN).normalize(), e2 = SUN.clone().cross(e1);
    aim(sun, SUN.clone().addScaledVector(e1, Math.cos(u) * q).addScaledVector(e2, Math.sin(u) * q).normalize()); sun.shadow.radius = 1; sun.shadow.needsUpdate = true;
    sky.forEach((l, i) => { const k = sk + n * NSKY + i, y = .06 + .94 * hal(k, 2), a = hal(k, 3) * 6.2832, c = Math.sqrt(1 - y * y); aim(l, new THREE.Vector3(Math.cos(a) * c, y, Math.sin(a) * c)); l.intensity = 2 * L.sky / NSKY * .98; l.shadow.radius = 2; l.shadow.needsUpdate = true; });
    jit(hal(n + 1, 2) - .5, hal(n + 1, 3) - .5); draw(rtS); n++;
    mAdd.uniforms.t.value = rtS.texture; mAdd.uniforms.a.value = 1 / n; blit(mAdd, rtA);
    mOut.uniforms.t.value = rtA.texture; mOut.uniforms.b.value = rtB.texture; const k = Math.min(1, Math.max(0, (n - 5) / 17)); mOut.uniforms.k.value = still ? 1 : k * k * (3 - 2 * k); blit(mOut, null);
    if (n >= NF) { liveLights(); }
  }
  let raf = 0, vis = false, last = 0, moving = true, rest = 0, slow = 0, cnt = 0, dead = still || canvas.dataset.hold === '1', heavy = 0, skip = false; // 止め絵づくりのときは自動で描かない
  function touch() { n = 0; moving = true; rest = 0; kick(); }
  function kick() { if (!raf && vis && !document.hidden && !dead) raf = requestAnimationFrame(frame); }
  function frame(t) {
    raf = 0; const raw = last ? t - last : 16; last = t; const dt = Math.min(.05, raw / 1000);
    const a = stepAnim(dt), c = cam.update(dt);
    if (a || c || moving) {
      if (n) { n = 0; } moving = false; liveLights(); jit(0, 0); draw(null); if (on.frame) on.frame(camera);
      // 重い端末では細かさを1段落とす
      if ((a || c) && raw < 400) { cnt++; slow += raw; if (cnt >= 40) { const av = slow / cnt; cnt = slow = 0; if (av > 38 && dpr > 1.1) { dpr = Math.max(1, dpr * .78); if (dpr < 1.4) fine = !isTouch; size(); } } }
      rest = 0; kick(); return;
    }
    rest += raw; if (!fine) { last = 0; return; } if (rest < 130) return kick();
    if (n >= NF) { last = 0; return; }
    if (isTouch && (skip = !skip)) return kick(); // スマホは1コマおきに描いて、ページの動きを重くしない
    if (n > 1 && raw > 85 && ++heavy > 4) { fine = false; n = NF; moving = true; return kick(); } // 重い端末では仕上げをやめて、軽い絵のまま止める
    fineStep(); kick();
  }
  const io = new IntersectionObserver(es => { vis = es.some(e => e.isIntersecting); if (vis) { last = 0; kick(); } }); io.observe(canvas);
  const ro = new ResizeObserver(() => size()); ro.observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = 0; touch(); } });
  cam.on.user = () => { if (on.user) on.user(); touch(); };
  for (const e of ['pointermove', 'pointerup']) canvas.addEventListener(e, () => kick(), { passive: true });
  // 2回続けて押した所に寄る
  const ray = new THREE.Raycaster();
  cam.on.tap2 = e => { const r = canvas.getBoundingClientRect(); jit(0, 0); camera.updateMatrixWorld(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); const hit = ray.intersectObjects([...now.children, ...house.group.children], true).filter(q => q.object.name !== 'lawn' && q.object.name !== 'ridge')[0]; const v = cam.view(); if (!hit || cam.s.r < 9) { view('over'); if (on.view) on.view('over'); return; } cam.to({ t: hit.point.toArray(), r: 7, th: v.th, ph: Math.min(66, v.ph) }, 1.1); if (on.view) on.view(''); touch(); };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; if (on.lost) on.lost(); });

  function view(name, dur) { const v = VIEWS[name]; if (!v) return; if (still) cam.set(v); else cam.to(v, dur); touch(); }
  setLight('sunny'); size();
  return {
    set, view, setLight, async testAnim(id, p) { const g = await makeRoof(id, colorOf(id)); old = now; now = g; scene.add(g); const a = old.userData.U, b = g.userData.U; a.uDir.value = -1; b.uDir.value = 1; a.uH.value = .8; b.uH.value = .75; a.uP.value = Math.min(1, p / .42); b.uP.value = Math.max(0, (p - .2) / .8); return this.live(); }, setOther, setSplit, clearOther, cam, scene, camera, R, touch,
    zoom(f) { cam.zoom(f); touch(); }, freeze(b = true) { dead = b; if (!b) { last = 0; touch(); } },
    get busy() { return !!anim; },
    // 最初の1回だけ、少し回して見せる
    hello(name = 'over') { if (reduceMotion || still) return; const v = VIEWS[name]; cam.set({ ...v, th: v.th - 24, r: v.r * 1.08 }); cam.to(v, 2.6); touch(); },
    // 最初の1枚を出すまで（影と仕上げの計算の準備も済ませる）
    async first() { size(); liveLights(); jit(0, 0); await R.compileAsync(scene, camera); draw(null); },
    warm() { makeRT(); R.setRenderTarget(rtS); const p = R.compileAsync(scene, camera); R.setRenderTarget(null); return p; },
    prep(id, cid) { const c = colorOf(id, cid); getGeo(id).catch(() => {}); if (c) getTex(id, c).catch(() => {}); },
    // 止め絵：仕上げまで描いて画像にする
    async shot(name, steps = NF, type = 'image/webp', q = .88) { if (name) cam.set(typeof name === 'string' ? VIEWS[name] : name); size(); cam.apply(); n = 0; for (let i = 0; i < steps; i++) fineStep(); const u = canvas.toDataURL(type, q); n = NF; return u; },
    live() { cam.apply(); liveLights(); dirtyShadows(true); jit(0, 0); draw(null); return canvas.toDataURL('image/png'); },
    info() { return { calls: R.info.render.calls, tris: R.info.render.triangles, dpr, n, w, h, split, id: now && now.userData.id, color: now && now.userData.color, view: cam.view() }; },
  };
}
