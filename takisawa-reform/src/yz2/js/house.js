// アメリカの郊外の2階建て（外壁はベージュのラップサイディング・役物は濃いベージュ。12/12 社長の指示）
// カリフォルニア風の2階建て（延床 約40坪）の3Dモデル（屋根材えらび用：屋根の表面は roof.js が葺く）
// もとは kiso-3d-1209/src/js/house.js。天窓と雪止めは外し、屋根の表面・棟・谷・雨押えは屋根材ごとに作り直す
// 大屋根：寄棟 6寸（正面に切妻の張り出し・ドーマ・東面に天窓）／下屋：3寸（玄関ポーチから西の平屋へL字）
// 屋根：アスファルトシングル（チャコール）／外壁：ラップサイディング（艶消しグレー）／白い枠
// 寸法の単位は m。x：東(+)、z：南＝正面(+)、y：上
import { THREE, Builder, planePoly, planeY, quad, sidingTextures, concreteTexture, noiseTexture, rng, canvas, tex, stdMat } from './common.js';
import { buildYard } from './yard.js';

export const P2 = 0.6, P1 = 0.3;               // 6寸・3寸
export const YE = 5.87;                                // 大屋根の軒先（屋根の上面）
export const EX = 5.15, EZ = 3.785;                    // 大屋根の軒先の位置
export const YR = YE + P2 * EZ;                        // 大棟の高さ 8.141
export const RX = EX - EZ;                             // 大棟の端 1.365
const T2 = 0.22, T1 = 0.2, TD = 0.15;           // 屋根の厚み（大屋根・下屋・ドーマ）
const W2 = 6.05;                                // 2階の壁の上端
const G = 0.45;                                 // 基礎の上端
export const Y1E = 3.02;                               // 下屋の軒先
export const GEYA_TOP = Y1E + P1 * 3.33;        // 下屋が壁に当たる高さ 4.019

export const PL = {
  front: { a: YR, bx: 0, bz: -P2 }, back: { a: YR, bx: 0, bz: P2 },
  left: { a: YE + P2 * EX, bx: P2, bz: 0 }, right: { a: YE + P2 * EX, bx: -P2, bz: 0 },
  bayL: { a: YE - P2 * 0.31, bx: P2, bz: 0 }, bayR: { a: YE + P2 * 4.24, bx: -P2, bz: 0 },
  dorL: { a: 7.25 + P2 * 2.45, bx: P2, bz: 0 }, dorR: { a: 7.25 - P2 * 0.75, bx: -P2, bz: 0 },
  geW: { a: Y1E + P1 * 7.88, bx: P1, bz: 0 }, geS: { a: Y1E + P1 * 6.515, bx: 0, bz: -P1 },
};
const DORMER_HOLE = [[-2.25, 3.0], [-0.95, 3.0], [-0.95, 1.485], [-0.75, 1.485], [-1.6, 0.635], [-2.45, 1.485], [-2.25, 1.485]];
// 屋根の面（雨・雪の計算にも使う）。edges：[辺の番号, 種類]（辺 i は点 i → 点 i+1）
export const FACES = [
  { id: 'front', grp: 'main', part: 'yanemen', pl: PL.front, T: T2, poly: [[-5.15, 3.785], [0.31, 3.785], [2.275, 1.82], [4.24, 3.785], [5.15, 3.785], [1.365, 0], [-1.365, 0]], holes: [DORMER_HOLE], edges: [[0, 'eave'], [3, 'eave']] },
  { id: 'back', grp: 'main', part: 'yanemen', pl: PL.back, T: T2, poly: [[5.15, -3.785], [-5.15, -3.785], [-1.365, 0], [1.365, 0]], edges: [[0, 'eave']] },
  { id: 'left', grp: 'main', part: 'yanemen', pl: PL.left, T: T2, poly: [[-5.15, 3.785], [-1.365, 0], [-5.15, -3.785]], edges: [[2, 'eave']] },
  { id: 'right', grp: 'main', part: 'yanemen', pl: PL.right, T: T2, poly: [[5.15, -3.785], [1.365, 0], [5.15, 3.785]], edges: [[2, 'eave']] },
  { id: 'bayL', grp: 'main', part: 'yanemen', pl: PL.bayL, T: T2, poly: [[0.31, 4.545], [0.31, 3.785], [2.275, 1.82], [2.275, 4.545]], edges: [[0, 'eave'], [3, 'rake']] },
  { id: 'bayR', grp: 'main', part: 'yanemen', pl: PL.bayR, T: T2, poly: [[2.275, 4.545], [2.275, 1.82], [4.24, 3.785], [4.24, 4.545]], edges: [[2, 'eave'], [3, 'rake']] },
  { id: 'dorL', grp: 'main', part: 'dormer', pl: PL.dorL, T: TD, poly: [[-2.45, 3.2], [-2.45, 1.485], [-1.6, 0.635], [-1.6, 3.2]], edges: [[0, 'eave'], [3, 'rake']] },
  { id: 'dorR', grp: 'main', part: 'dormer', pl: PL.dorR, T: TD, poly: [[-1.6, 3.2], [-1.6, 0.635], [-0.75, 1.485], [-0.75, 3.2]], edges: [[2, 'eave'], [3, 'rake']] },
  { id: 'geW', grp: 'geya', part: 'geya', pl: PL.geW, T: T1, poly: [[-7.88, -3.10], [-4.55, -3.10], [-4.55, 3.185], [-7.88, 6.515]], edges: [[0, 'rake'], [1, 'wall'], [3, 'eave']] },
  { id: 'geS', grp: 'geya', part: 'geya', pl: PL.geS, T: T1, poly: [[-7.88, 6.515], [-4.55, 3.185], [0.55, 3.185], [0.55, 6.515]], edges: [[1, 'wall'], [2, 'rake'], [3, 'eave']] },
];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const py = (f, x, z) => planeY(f.pl, x, z);

// 部位を強調するときの線（大棟・隅棟・谷・軒先・ケラバ・壁際）
export const LINES = {
  oomune: [[V(-RX, YR, 0), V(RX, YR, 0)], [V(2.275, 7.049, 1.82), V(2.275, 7.049, 4.545)], [V(-1.6, 7.76, 0.635), V(-1.6, 7.76, 3.2)]],
  sumimune: [[V(-EX, YE, EZ), V(-RX, YR, 0)], [V(-EX, YE, -EZ), V(-RX, YR, 0)], [V(EX, YE, -EZ), V(RX, YR, 0)], [V(EX, YE, EZ), V(RX, YR, 0)], [V(-7.88, Y1E, 6.515), V(-4.55, GEYA_TOP, 3.185)]],
  tani: [[V(0.31, YE, 3.785), V(2.275, 7.049, 1.82)], [V(4.24, YE, 3.785), V(2.275, 7.049, 1.82)], [V(-2.45, 7.25, 1.485), V(-1.6, 7.76, 0.635)], [V(-0.75, 7.25, 1.485), V(-1.6, 7.76, 0.635)]],
  nokisaki: [[V(-EX, YE, EZ), V(0.31, YE, EZ)], [V(0.31, YE, EZ), V(0.31, YE, 4.545)], [V(4.24, YE, 4.545), V(4.24, YE, EZ)], [V(4.24, YE, EZ), V(EX, YE, EZ)], [V(EX, YE, EZ), V(EX, YE, -EZ)], [V(EX, YE, -EZ), V(-EX, YE, -EZ)], [V(-EX, YE, -EZ), V(-EX, YE, EZ)], [V(-7.88, Y1E, -3.10), V(-7.88, Y1E, 6.515)], [V(-7.88, Y1E, 6.515), V(0.55, Y1E, 6.515)]],
  keraba: [[V(0.31, YE, 4.545), V(2.275, 7.049, 4.545)], [V(2.275, 7.049, 4.545), V(4.24, YE, 4.545)], [V(-2.45, 7.25, 3.2), V(-1.6, 7.76, 3.2)], [V(-1.6, 7.76, 3.2), V(-0.75, 7.25, 3.2)], [V(-7.88, Y1E, -3.10), V(-4.55, GEYA_TOP, -3.10)], [V(0.55, Y1E, 6.515), V(0.55, GEYA_TOP, 3.185)]],
  kabegiwa: [[V(-4.55, GEYA_TOP, -3.10), V(-4.55, GEYA_TOP, 3.185)], [V(-4.55, GEYA_TOP, 3.185), V(0.55, GEYA_TOP, 3.185)], [V(-2.25, 6.341, 3.0), V(-2.25, 7.25, 1.485)], [V(-0.95, 6.341, 3.0), V(-0.95, 7.25, 1.485)]],
};

// 名前ラベルの位置
export const ANCHORS = {
  oomune: [0, YR + 0.25, 0], sumimune: [3.9, 6.62, 2.53], tani: [1.05, 6.42, 3.05], nokisaki: [-0.4, YE - 0.05, EZ + 0.12],
  keraba: [1.3, 6.6, 4.6], hafu: [3.6, 6.1, 4.62], hanakakushi: [EX + 0.05, YE - 0.12, 1.6], nokiten: [EX - 0.25, YE - 0.3, -1.6],
  yanemen: [-3.2, 7.1, -1.6], tenmado: [3.55, 7.05, 0], dormer: [-1.6, 7.95, 3.25], yukidome: [-3.7, 6.08, 3.42],
  geya: [-6.3, 3.7, 1.4], kabegiwa: [-3.2, 4.2, 3.2], gaiheki: [4.6, 2.2, -0.4], sash: [2.27, 1.75, 4.15], door: [-1.95, 1.6, 3.22],
  mizukiri: [4.0, 0.45, 3.2], kiso: [4.6, 0.22, -2.0], nokidoi: [EX + 0.1, YE - 0.1, -2.4], tatedoi: [4.75, 2.6, 3.0],
  chusha: [7.5, 0.05, 7.5], approach: [-1.95, 0.05, 9.6], fence: [11.9, 1.5, -5.5], shokusai: [-9.6, 2.6, 8.2],
};

// 部位ごとのカメラの位置（t：見る点、r：距離、th：左右の角度、ph：上からの角度）
export const VIEWS = {
  overview: { t: [-1.2, 3.5, 1.6], r: 28, th: 30, ph: 67 },
  oomune: { t: [0, 7.8, 0.4], r: 14, th: 24, ph: 52 }, sumimune: { t: [-3.0, 6.9, 1.6], r: 14, th: -38, ph: 56 },
  tani: { t: [1.6, 6.4, 2.9], r: 10.5, th: 16, ph: 50 }, nokisaki: { t: [-2.4, 5.6, 3.8], r: 12, th: -12, ph: 74 },
  keraba: { t: [2.27, 6.4, 4.5], r: 9.5, th: 14, ph: 72 }, hafu: { t: [3.0, 6.2, 4.5], r: 8, th: 34, ph: 80 },
  hanakakushi: { t: [EX, 5.7, 1.4], r: 9, th: 72, ph: 80 }, nokiten: { t: [4.9, 5.4, -0.6], r: 8, th: 80, ph: 96 },
  yanemen: { t: [0, 7, 0.6], r: 19, th: 26, ph: 46 }, tenmado: { t: [3.6, 6.8, 0], r: 8.5, th: 84, ph: 44 },
  dormer: { t: [-1.6, 7.1, 2.8], r: 9, th: -12, ph: 70 }, yukidome: { t: [-2.2, 6.1, 3.4], r: 9, th: -6, ph: 58 },
  geya: { t: [-4.2, 3.4, 3.0], r: 15, th: -42, ph: 57 }, kabegiwa: { t: [-3.2, 4.2, 3.0], r: 8.5, th: -32, ph: 62 },
  gaiheki: { t: [3.0, 3.0, 2.5], r: 13, th: 46, ph: 80 }, sash: { t: [2.27, 2.6, 4.1], r: 8, th: 14, ph: 82 },
  door: { t: [-1.95, 1.5, 3.4], r: 7, th: -6, ph: 84 }, mizukiri: { t: [3.8, 0.6, 4.2], r: 4.6, th: 28, ph: 78 },
  kiso: { t: [4.6, 0.4, -1.0], r: 6, th: 62, ph: 80 }, nokidoi: { t: [EX, 5.7, -1.4], r: 8, th: 64, ph: 72 },
  tatedoi: { t: [4.7, 3.0, 3.1], r: 10, th: 52, ph: 82 }, chusha: { t: [7.4, 0, 5.5], r: 19, th: 34, ph: 52 },
  approach: { t: [-1.95, 0.4, 8.6], r: 14, th: 6, ph: 58 }, fence: { t: [9.5, 1, -4.5], r: 15, th: 66, ph: 64 },
  shokusai: { t: [-6.5, 1.5, 7.5], r: 16, th: -34, ph: 62 },
};

// ---------------- 質感 ----------------
function makeMaterials() {
  const sid = sidingTextures([39, 36, 80]);
  const conc = concreteTexture(1.5, 3, 190);
  const found = noiseTexture({ w: 256, h: 256, base: '#a8a59e', rep: [1, 1], cols: ['rgba(0,0,0,.08)', 'rgba(255,255,255,.08)'], n: 9000, seed: 8 });
  const deck = noiseTexture({ w: 512, h: 512, base: '#8a6a4c', rep: [1 / 2, 1 / 2], seed: 12, cols: ['rgba(0,0,0,.08)', 'rgba(255,230,200,.06)'], n: 14000,
    draw: (g, w, h, R) => { for (let i = 0; i < 14; i++) { const y = i * h / 14; g.fillStyle = `hsl(28,${28 + R() * 8}%,${34 + R() * 6}%)`; g.fillRect(0, y, w, h / 14 - 2); g.fillStyle = 'rgba(30,20,10,.55)'; g.fillRect(0, y + h / 14 - 2, w, 2); } } });
  const cedar = noiseTexture({ w: 256, h: 256, base: '#9a6b45', rep: [1, 1], seed: 31, cols: ['rgba(60,30,10,.12)', 'rgba(255,220,180,.08)'], n: 6000,
    draw: (g, w, h, R) => { for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${80 + R() * 40},${45 + R() * 20},${20},.18)`; g.fillRect(0, R() * h, w, 1 + R() * 2); } } });
  const mulch = noiseTexture({ w: 256, h: 256, base: '#4a3324', rep: [1 / 2, 1 / 2], seed: 41, n: 14000, r: 2, cols: ['#5c4030', '#3a281c', '#6b4c38', '#2d1f16'] });
  const asph = noiseTexture({ w: 256, h: 256, base: '#4d4f52', rep: [1 / 3, 1 / 3], seed: 51, n: 20000, cols: ['#5a5c60', '#3f4144', '#66686b'] });
  const pav = concreteTexture(0.6, 1.2, 176);
  const walk = concreteTexture(1.5, 3, 184);
  const bk = (g, w, h, R, dark, lite) => { for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h, L = 20 + R() * 60; g.strokeStyle = R() < .6 ? dark : lite; g.lineWidth = 1 + R() * 3; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + (R() - .5) * 12, y + L * .3, x + (R() - .5) * 12, y + L * .6, x + (R() - .5) * 8, y + L); g.stroke(); } };
  const bark = noiseTexture({ w: 256, h: 256, base: '#6a5a49', rep: [1, .7], seed: 61, cols: ['rgba(0,0,0,.12)', 'rgba(255,240,210,.08)'], n: 5000, draw: (g, w, h, R) => bk(g, w, h, R, 'rgba(30,22,15,.5)', 'rgba(170,150,125,.35)') });
  const barkB = noiseTexture({ w: 256, h: 256, base: '#888', rep: [1, .7], seed: 61, color: false, draw: (g, w, h, R) => bk(g, w, h, R, 'rgba(0,0,0,.6)', 'rgba(255,255,255,.4)') });
  const glass = glassMat();
  const m = {
    siding: stdMat(0xffffff, { map: sid.map, bumpMap: sid.bump, bumpScale: 1.1, roughness: 0.93 }),
    under: stdMat(0x1d1f22, { roughness: 0.9 }),
    trimW: stdMat(0xb89b72, { roughness: 0.6 }),
    fascia: stdMat(0xb89b72, { roughness: 0.55, side: THREE.DoubleSide }),
    soffit: stdMat(0xdccdb0, { roughness: 0.8, side: THREE.DoubleSide }),
    found: stdMat(0xffffff, { map: found, roughness: 0.95 }),
    flash: stdMat(0x5d6267, { roughness: 0.42, metalness: 0.55 }),
    flashL: stdMat(0xb7bcc0, { roughness: 0.38, metalness: 0.6 }),
    valley: stdMat(0x9da4aa, { roughness: 0.3, metalness: 0.75 }),
    sg: stdMat(0xc6cbcf, { roughness: 0.3, metalness: 0.8 }),
    gutter: stdMat(0xb89b72, { roughness: 0.35, side: THREE.DoubleSide }),
    glass,
    frame: stdMat(0x2f3337, { roughness: 0.4, metalness: 0.4 }),
    door: stdMat(0xb0141c, { roughness: 0.32 }),
    brass: stdMat(0xc9a14a, { roughness: 0.25, metalness: 0.9 }),
    lamp: stdMat(0x222222, { roughness: 0.5, emissive: new THREE.Color(0xffd9a0), emissiveIntensity: 0.0 }),
    deck: stdMat(0xffffff, { map: deck, roughness: 0.8 }),
    conc: stdMat(0xffffff, { map: conc, roughness: 0.92 }),
    pav: stdMat(0xffffff, { map: pav, roughness: 0.92 }),
    asph: stdMat(0xffffff, { map: asph, roughness: 0.95 }),
    curb: stdMat(0xc9c6bf, { roughness: 0.9 }),
    mulch: stdMat(0xffffff, { map: mulch, roughness: 1 }),
    cedar: stdMat(0xffffff, { map: cedar, roughness: 0.85 }),
    post: stdMat(0x2b2e31, { roughness: 0.55, metalness: 0.3 }),
    bark: stdMat(0xffffff, { map: bark, bumpMap: barkB, bumpScale: 3, roughness: 0.95 }),
    core: stdMat(0x16200e, { roughness: 1, envMapIntensity: 0.1 }),
    mailbox: stdMat(0x2b2e31, { roughness: 0.5, metalness: 0.3 }),
    picket: stdMat(0xe9e7df, { roughness: 0.6 }),
    pot: stdMat(0x8f4b31, { roughness: 0.85 }),
    hydrant: stdMat(0xa81b16, { roughness: 0.45 }),
    yline: stdMat(0xc79c22, { roughness: 0.9 }),
    walk: stdMat(0xffffff, { map: walk, roughness: 0.95 }),
    flag: stdMat(0xffffff, { map: flagTexture(), roughness: 0.85, side: THREE.DoubleSide }),
    farW1: stdMat(0xcfc6b4, { roughness: 1 }), farW2: stdMat(0xa9b2b4, { roughness: 1 }), farR1: stdMat(0x4d443e, { roughness: 1 }), farR2: stdMat(0x3c4147, { roughness: 1 }), farGlass: stdMat(0x2b3640, { roughness: 0.3 }),
  };
  m.glass.userData.noCast = true;
  return m;
}

// 窓：奥にレースのカーテンと暗い部屋、手前に空の写り込み
function glassMat() {
  const [c, g] = canvas(256, 256); const R = rng(17);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3a4248'); gr.addColorStop(.5, '#22282d'); gr.addColorStop(1, '#15191c'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(214,206,190,.30)'; g.fillRect(0, 0, 256, 26);
  for (const s of [0, 1]) for (let i = 0; i < 13; i++) { const x = s ? 256 - 62 + i * 5 : i * 5, l = 150 + Math.sin(i * 1.9) * 38; g.fillStyle = `rgba(${l + 14},${l + 8},${l - 6},.62)`; g.fillRect(x, 0, 5.4, 256); }
  const t = tex(c); return new THREE.MeshPhysicalMaterial({ map: t, color: 0xc8ccd0, roughness: 0.06, metalness: 0, envMapIntensity: 1.7, ior: 1.9, clearcoat: 1, clearcoatRoughness: 0.02 });
}

function flagTexture() {
  const [c, g] = canvas(380, 200);
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#f4f2ec' : '#b5202c'; g.fillRect(0, i * 200 / 13, 380, 200 / 13 + 1); }
  g.fillStyle = '#28356b'; g.fillRect(0, 0, 152, 200 * 7 / 13);
  g.fillStyle = '#f4f2ec';
  for (let r = 0; r < 9; r++) { const n = r % 2 ? 5 : 6; for (let k = 0; k < n; k++) { const x = (r % 2 ? 25.3 : 12.7) + k * 25.3, y = 11 + r * 10.7; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 1.9 : 4.6; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// ---------------- 組み立て ----------------
export function buildHouse({ landscape = true } = {}) {
  const B = new Builder();
  const mats = makeMaterials();

  roofs(B);
  walls(B);
  porch(B);
  gutters(B);
  let green = null; const extra = new THREE.Group(); if (landscape) green = buildYard(B, extra);

  const { group, meshes } = B.build(mats);
  meshes.forEach(m => { if (['asph', 'conc', 'pav', 'walk', 'curb', 'mulch', 'yline'].includes(m.userData.mk) || m.userData.part === 'far') m.castShadow = false; });
  if (landscape) { group.add(extra); if (green) group.add(green); }
  return { group, meshes, mats };
}

// 屋根の面・下の面（軒天）・端の板（鼻隠し・破風板）
function roofs(B) {
  for (const f of FACES) {
    B.add(f.part, 'under', planePoly(f.poly, f.pl, { holes: f.holes || [], lift: -0.006 }));
    B.add('nokiten', 'soffit', planePoly(f.poly, f.pl, { holes: f.holes || [], lift: -f.T, uv: 'xz' }));
    for (const [i, type] of f.edges) {
      if (type === 'wall') continue;
      const a = f.poly[i], b = f.poly[(i + 1) % f.poly.length];
      const ya = py(f, a[0], a[1]), yb = py(f, b[0], b[1]);
      const drop = type === 'eave' ? f.T + 0.04 : f.T + 0.02;
      const g = quad([a[0], ya - 0.004, a[1]], [b[0], yb - 0.004, b[1]], [b[0], yb - drop, b[1]], [a[0], ya - drop, a[1]]);
      B.add(type === 'eave' ? 'hanakakushi' : 'hafu', 'fascia', g);
    }
  }
}

// ---------------- 壁 ----------------
// n：外向き、o：s=0 の位置（外面）、L：長さ、shape：(s,y)の多角形、holes：[s0,s1,y0,y1]
function wallFrame(n, o) {
  const N = new THREE.Vector3(n[0], 0, n[1]); const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3().crossVectors(up, N);
  const m = new THREE.Matrix4().makeBasis(dir, up, N); m.setPosition(o[0], 0, o[1]);
  return m;
}
function wall(B, n, o, shape, holes = [], thick = 0.12, part = 'gaiheki') {
  const sh = new THREE.Shape(shape.map(p => new THREE.Vector2(p[0], p[1])));
  holes.forEach(h => { const [s0, s1, y0, y1] = h; sh.holes.push(new THREE.Path([new THREE.Vector2(s0, y0), new THREE.Vector2(s1, y0), new THREE.Vector2(s1, y1), new THREE.Vector2(s0, y1)])); });
  const g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -thick);
  const M = wallFrame(n, o);
  B.add(part, 'siding', g, M);
  return M;
}
function wbox(B, M, part, mat, cs, cy, cz, ws, hy, dz) { const g = new THREE.BoxGeometry(ws, hy, dz); g.translate(cs, cy, cz); B.add(part, mat, g, M); }
// 窓（白い枠・2枚の障子・ガラス）
function windowAt(B, M, [s0, s1, y0, y1], { type = 'dh', grid = 0 } = {}) {
  const w = s1 - s0, h = y1 - y0, cs = (s0 + s1) / 2, cy = (y0 + y1) / 2;
  wbox(B, M, 'sash', 'trimW', s0 - 0.05, cy, 0.014, 0.1, h + 0.04, 0.03);
  wbox(B, M, 'sash', 'trimW', s1 + 0.05, cy, 0.014, 0.1, h + 0.04, 0.03);
  wbox(B, M, 'sash', 'trimW', cs, y1 + 0.075, 0.02, w + 0.28, 0.15, 0.04);
  wbox(B, M, 'sash', 'trimW', cs, y0 - 0.03, 0.035, w + 0.22, 0.05, 0.08);
  // 枠の内側
  wbox(B, M, 'sash', 'trimW', s0 + 0.012, cy, -0.06, 0.024, h, 0.12); wbox(B, M, 'sash', 'trimW', s1 - 0.012, cy, -0.06, 0.024, h, 0.12);
  wbox(B, M, 'sash', 'trimW', cs, y1 - 0.012, -0.06, w, 0.024, 0.12); wbox(B, M, 'sash', 'trimW', cs, y0 + 0.012, -0.06, w, 0.024, 0.12);
  wbox(B, M, 'sash', 'glass', cs, cy, -0.075, w - 0.04, h - 0.04, 0.01);
  const fr = 0.05;
  wbox(B, M, 'sash', 'trimW', s0 + 0.04, cy, -0.05, fr, h - 0.04, 0.035); wbox(B, M, 'sash', 'trimW', s1 - 0.04, cy, -0.05, fr, h - 0.04, 0.035);
  wbox(B, M, 'sash', 'trimW', cs, y1 - 0.04, -0.05, w - 0.06, fr, 0.035); wbox(B, M, 'sash', 'trimW', cs, y0 + 0.04, -0.05, w - 0.06, fr, 0.035);
  if (type === 'dh') wbox(B, M, 'sash', 'trimW', cs, cy, -0.045, w - 0.06, 0.06, 0.045);
  if (type === 'slider') wbox(B, M, 'sash', 'trimW', cs, cy, -0.045, 0.06, h - 0.06, 0.045);
  if (type === 'pic3') { wbox(B, M, 'sash', 'trimW', s0 + w / 3, cy, -0.045, 0.06, h - 0.06, 0.045); wbox(B, M, 'sash', 'trimW', s0 + 2 * w / 3, cy, -0.045, 0.06, h - 0.06, 0.045); }
  if (grid) { // 上の障子の格子
    const top0 = type === 'dh' ? cy : y0;
    for (let i = 1; i < grid; i++) wbox(B, M, 'sash', 'trimW', s0 + (w * i) / grid, (top0 + y1) / 2, -0.06, 0.022, y1 - top0 - 0.06, 0.02);
  }
}
function corner(B, x, z, sx, sz, y0, y1) { B.box('gaiheki', 'trimW', x + sx * 0.035, (y0 + y1) / 2, z + sz * 0.035, 0.15, y1 - y0, 0.15); }

function walls(B) {
  const H2 = [[0, G], [9.1, G], [9.1, W2], [0, W2]];
  // 本体：正面
  let M = wall(B, [0, 1], [-4.55, 3.185], H2, [[0.45, 1.65, 1.0, 2.45], [2.15, 3.1, 0.47, 2.55], [3.7, 4.9, 1.0, 2.45], [0.6, 1.7, 4.35, 5.55], [3.25, 4.35, 4.35, 5.55]]);
  windowAt(B, M, [0.45, 1.65, 1.0, 2.45], { grid: 3 }); windowAt(B, M, [3.7, 4.9, 1.0, 2.45], { grid: 3 });
  windowAt(B, M, [0.6, 1.7, 4.35, 5.55], { grid: 3 }); windowAt(B, M, [3.25, 4.35, 4.35, 5.55], { grid: 3 });
  door(B, M, [2.15, 3.1, 0.47, 2.55]);
  // 玄関の灯り
  wbox(B, M, 'door', 'lamp', 1.88, 1.95, 0.08, 0.14, 0.26, 0.14); wbox(B, M, 'door', 'lamp', 3.37, 1.95, 0.08, 0.14, 0.26, 0.14);
  wbox(B, M, 'door', 'brass', 3.62, 1.75, 0.02, 0.22, 0.1, 0.02);
  // 本体：裏
  M = wall(B, [0, -1], [4.55, -3.185], H2, [[1.95, 3.15, 1.0, 2.45], [4.95, 6.95, 0.47, 2.55], [7.55, 8.55, 1.15, 2.35], [0.95, 2.05, 4.35, 5.55], [3.95, 5.15, 4.35, 5.55], [7.05, 8.15, 4.35, 5.55]]);
  windowAt(B, M, [1.95, 3.15, 1.0, 2.45]); windowAt(B, M, [4.95, 6.95, 0.47, 2.55], { type: 'slider' }); windowAt(B, M, [7.55, 8.55, 1.15, 2.35]);
  windowAt(B, M, [0.95, 2.05, 4.35, 5.55]); windowAt(B, M, [3.95, 5.15, 4.35, 5.55]); windowAt(B, M, [7.05, 8.15, 4.35, 5.55]);
  B.box('approach', 'conc', -1.4, 0.12, -3.55, 2.4, 0.24, 0.7);
  // 本体：東
  M = wall(B, [1, 0], [4.55, 3.185], [[0, G], [6.37, G], [6.37, W2], [0, W2]], [[1.585, 2.785, 1.0, 2.45], [4.285, 5.485, 1.0, 2.45], [1.685, 2.685, 4.35, 5.55], [4.485, 5.485, 4.35, 5.55]]);
  windowAt(B, M, [1.585, 2.785, 1.0, 2.45], { grid: 3 }); windowAt(B, M, [4.285, 5.485, 1.0, 2.45], { grid: 3 });
  windowAt(B, M, [1.685, 2.685, 4.35, 5.55], { grid: 2 }); windowAt(B, M, [4.485, 5.485, 4.35, 5.55], { grid: 2 });
  // 本体：西（下屋より上が見える）
  M = wall(B, [-1, 0], [-4.55, -3.185], [[0, G], [6.37, G], [6.37, W2], [0, W2]], [[1.585, 2.685, 4.4, 5.5], [4.2, 5.0, 4.45, 5.4]]);
  windowAt(B, M, [1.585, 2.685, 4.4, 5.5], { grid: 2 }); windowAt(B, M, [4.2, 5.0, 4.45, 5.4]);
  // 張り出し（ベイ）
  M = wall(B, [0, 1], [0.91, 4.095], [[0, G], [2.73, G], [2.73, W2], [1.365, W2 + P2 * 1.365], [0, W2]], [[0.42, 2.31, 1.0, 2.5], [0.69, 2.04, 4.3, 5.6], [1.14, 1.59, 6.12, 6.5]]);
  windowAt(B, M, [0.42, 2.31, 1.0, 2.5], { type: 'pic3' }); windowAt(B, M, [0.69, 2.04, 4.3, 5.6], { grid: 3 });
  // 妻の換気口（ガラリ）
  wbox(B, M, 'gaiheki', 'trimW', 1.365, 6.31, 0.01, 0.6, 0.5, 0.03);
  for (let i = 0; i < 6; i++) wbox(B, M, 'gaiheki', 'frame', 1.365, 6.15 + i * 0.065, 0.02, 0.44, 0.025, 0.02);
  wall(B, [-1, 0], [0.91, 3.185], [[0, G], [0.91, G], [0.91, W2], [0, W2]]);
  wall(B, [1, 0], [3.64, 4.095], [[0, G], [0.91, G], [0.91, W2], [0, W2]]);
  // 西の平屋（下屋の下）
  M = wall(B, [-1, 0], [-7.28, -2.73], [[0, G], [5.915, G], [5.915, 3.04], [0, 3.04]], [[0.83, 2.03, 1.0, 2.4], [3.23, 4.43, 1.0, 2.4]]);
  windowAt(B, M, [0.83, 2.03, 1.0, 2.4], { grid: 3 }); windowAt(B, M, [3.23, 4.43, 1.0, 2.4], { grid: 3 });
  M = wall(B, [0, -1], [-4.55, -2.73], [[0, G], [2.73, G], [2.73, 3.02], [0, 3.839]], [[0.95, 1.75, 1.4, 2.2]]);
  windowAt(B, M, [0.95, 1.75, 1.4, 2.2]);
  M = wall(B, [0, 1], [-7.28, 3.185], [[0, G], [2.73, G], [2.73, 3.839], [0, 3.02]], [[0.78, 1.98, 1.0, 2.4]]);
  windowAt(B, M, [0.78, 1.98, 1.0, 2.4], { grid: 3 });
  // ドーマの壁と窓
  M = wall(B, [0, 1], [-2.25, 3.0], [[0, 6.30], [1.3, 6.30], [1.3, 7.25], [0.65, 7.64], [0, 7.25]], [[0.3, 1.0, 6.52, 7.08]], 0.1, 'dormer');
  windowAt(B, M, [0.3, 1.0, 6.52, 7.08], { type: 'pic', grid: 2 });
  wall(B, [-1, 0], [-2.25, 1.485], [[1.515, 6.30], [1.515, 7.25], [-0.07, 7.25]], [], 0.1, 'dormer');
  wall(B, [1, 0], [-0.95, 3.0], [[0, 6.30], [0, 7.25], [1.585, 7.25]], [], 0.1, 'dormer');
  B.box('dormer', 'trimW', -2.25 - 0.03, 6.8, 3.0 + 0.03, 0.1, 0.92, 0.1); B.box('dormer', 'trimW', -0.95 + 0.03, 6.8, 3.0 + 0.03, 0.1, 0.92, 0.1);
  // 角の白い板
  corner(B, 4.55, 3.185, 1, 1, G, W2); corner(B, 4.55, -3.185, 1, -1, G, W2); corner(B, -4.55, -3.185, -1, -1, G, W2);
  corner(B, -4.55, 3.185, -1, 1, GEYA_TOP + 0.1, W2); corner(B, -4.55, 3.185, -1, 1, G, 3.75);
  corner(B, 0.91, 4.095, -1, 1, G, W2); corner(B, 3.64, 4.095, 1, 1, G, W2);
  corner(B, -7.28, -2.73, -1, -1, G, 3.0); corner(B, -7.28, 3.185, -1, 1, G, 3.0);
  // 2階の床の高さの帯（ベリーバンド）
  const bb = (x0, z0, x1, z1, nx, nz) => B.beam('gaiheki', 'trimW', [x0 + nx * 0.02, 3.36, z0 + nz * 0.02], [x1 + nx * 0.02, 3.36, z1 + nz * 0.02], 0.05, 0.16);
  bb(4.55, 3.185, 4.55, -3.185, 1, 0); bb(4.55, -3.185, -4.55, -3.185, 0, -1); bb(0.91, 4.095, 3.64, 4.095, 0, 1);
  bb(0.91, 3.185, 0.91, 4.095, -1, 0); bb(3.64, 4.095, 3.64, 3.185, 1, 0); bb(3.64, 3.185, 4.55, 3.185, 0, 1);
  // 基礎と土台水切り（外周）
  const outline = [[-7.28, -2.73], [-4.55, -2.73], [-4.55, -3.185], [4.55, -3.185], [4.55, 3.185], [3.64, 3.185], [3.64, 4.095], [0.91, 4.095], [0.91, 3.185], [-7.28, 3.185]];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i], b = outline[(i + 1) % outline.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); const nx = dz / L, nz = -dx / L; // 外向き（時計回り）
    const front = a[1] === 3.185 && b[1] === 3.185 && a[0] < 0.91 && b[0] <= 0.91; // ポーチの下は床で隠れる
    B.beam('kiso', 'found', [a[0] - nx * 0.06 - dx / L * 0.06, G / 2, a[1] - nz * 0.06 - dz / L * 0.06], [b[0] - nx * 0.06 + dx / L * 0.06, G / 2, b[1] - nz * 0.06 + dz / L * 0.06], 0.16, G);
    if (!front) B.beam('mizukiri', 'flashL', [a[0] + nx * 0.01 - dx / L * 0.02, G - 0.005, a[1] + nz * 0.01 - dz / L * 0.02], [b[0] + nx * 0.01 + dx / L * 0.02, G - 0.005, b[1] + nz * 0.01 + dz / L * 0.02], 0.07, 0.045);
  }
}
function door(B, M, [s0, s1, y0, y1]) {
  const w = s1 - s0, h = y1 - y0, cs = (s0 + s1) / 2, cy = (y0 + y1) / 2;
  wbox(B, M, 'door', 'trimW', s0 - 0.06, cy + 0.03, 0.016, 0.12, h + 0.06, 0.034); wbox(B, M, 'door', 'trimW', s1 + 0.06, cy + 0.03, 0.016, 0.12, h + 0.06, 0.034);
  wbox(B, M, 'door', 'trimW', cs, y1 + 0.09, 0.022, w + 0.32, 0.17, 0.045);
  wbox(B, M, 'door', 'trimW', s0 + 0.015, cy, -0.06, 0.03, h, 0.12); wbox(B, M, 'door', 'trimW', s1 - 0.015, cy, -0.06, 0.03, h, 0.12); wbox(B, M, 'door', 'trimW', cs, y1 - 0.015, -0.06, w, 0.03, 0.12);
  wbox(B, M, 'door', 'door', cs, cy, -0.07, w - 0.06, h - 0.03, 0.05);
  // 鏡板（下2枚）とガラス（上）
  wbox(B, M, 'door', 'door', cs - 0.19, y0 + 0.55, -0.04, 0.3, 0.8, 0.02); wbox(B, M, 'door', 'door', cs + 0.19, y0 + 0.55, -0.04, 0.3, 0.8, 0.02);
  wbox(B, M, 'door', 'glass', cs, y0 + 1.6, -0.042, 0.62, 0.62, 0.012);
  wbox(B, M, 'door', 'door', cs, y0 + 1.6, -0.038, 0.035, 0.62, 0.02); wbox(B, M, 'door', 'door', cs, y0 + 1.6, -0.038, 0.62, 0.035, 0.02);
  wbox(B, M, 'door', 'brass', s1 - 0.14, y0 + 1.0, -0.02, 0.05, 0.2, 0.05);
}

// 玄関ポーチ（下屋の下）
function porch(B) {
  B.box('approach', 'deck', -3.365, 0.455, 4.57, 7.83, 0.03, 2.77);
  B.box('kiso', 'found', -3.365, 0.22, 4.57, 7.85, 0.44, 2.78);
  B.box('approach', 'conc', -1.95, 0.3, 6.12, 1.4, 0.16, 0.38); B.box('approach', 'conc', -1.95, 0.15, 6.45, 1.4, 0.16, 0.36);
  B.box('approach', 'conc', -1.95, 0.07, 6.78, 1.4, 0.14, 0.34);
  const cols = [-7.13, -4.9, -2.75, -1.15, 0.35];
  for (const x of cols) {
    B.box('geya', 'trimW', x, 1.62, 5.8, 0.2, 2.3, 0.2);
    B.box('geya', 'trimW', x, 0.56, 5.8, 0.3, 0.18, 0.3);
    B.box('geya', 'trimW', x, 2.8, 5.8, 0.28, 0.08, 0.28);
  }
  B.box('geya', 'trimW', -7.13, 1.62, 3.45, 0.2, 2.3, 0.2); B.box('geya', 'trimW', -7.13, 0.56, 3.45, 0.3, 0.18, 0.3);
  // 梁
  B.box('geya', 'trimW', -3.39, 2.92, 5.8, 7.9, 0.2, 0.24);
  B.box('geya', 'trimW', -7.13, 2.92, 4.5, 0.24, 0.2, 2.7);
}

// 雨どい（軒樋＝K型、竪樋＝角型、集水器）
const GUTTER_SHAPE = (() => {
  const o = [[0, 0.0], [0, -0.115], [0.1, -0.115], [0.128, -0.062], [0.118, -0.045], [0.132, 0.0]];
  const i = [[0.118, -0.004], [0.106, -0.045], [0.114, -0.062], [0.092, -0.103], [0.012, -0.103], [0.012, 0.0]];
  return new THREE.Shape(o.concat(i).map(p => new THREE.Vector2(p[0], p[1])));
})();
function gutterRun(B, a, b, out, y) {
  // a,b：軒先の線の端（x,z）、out：外向き [ox,oz]
  const A = new THREE.Vector3(a[0], y, a[1]), Bv = new THREE.Vector3(b[0], y, b[1]);
  const O = new THREE.Vector3(out[0], 0, out[1]); const up = new THREE.Vector3(0, 1, 0);
  let along = new THREE.Vector3().crossVectors(O, up); // O×up の向きに伸ばす
  let s = A, e = Bv; if (e.clone().sub(s).dot(along) < 0) { s = Bv; e = A; }
  const L = e.distanceTo(s);
  const g = new THREE.ExtrudeGeometry(GUTTER_SHAPE, { depth: L, bevelEnabled: false, curveSegments: 1 });
  const m = new THREE.Matrix4().makeBasis(O, up, along.normalize()); m.setPosition(s);
  B.add('nokidoi', 'gutter', g, m);
}
function downspout(B, pts) {
  for (let i = 0; i < pts.length - 1; i++) B.beam('tatedoi', 'gutter', pts[i], pts[i + 1], 0.085, 0.075, Math.abs(pts[i + 1][1] - pts[i][1]) > 0.5 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0));
  for (let i = 1; i < pts.length - 1; i++) B.box('tatedoi', 'gutter', pts[i][0], pts[i][1], pts[i][2], 0.1, 0.1, 0.1);
}
function gutters(B) {
  const y = YE - 0.035, y1 = Y1E - 0.03;
  gutterRun(B, [-EX - 0.13, EZ], [0.31, EZ], [0, 1], y); gutterRun(B, [0.31, EZ], [0.31, 4.545], [-1, 0], y);
  gutterRun(B, [4.24, 4.545], [4.24, EZ], [1, 0], y); gutterRun(B, [4.24, EZ], [EX, EZ], [0, 1], y);
  gutterRun(B, [EX, EZ + 0.13], [EX, -EZ - 0.13], [1, 0], y); gutterRun(B, [EX + 0.13, -EZ], [-EX - 0.13, -EZ], [0, -1], y);
  gutterRun(B, [-EX, -EZ], [-EX, EZ + 0.13], [-1, 0], y);
  gutterRun(B, [-7.88, -3.10], [-7.88, 6.515 + 0.13], [-1, 0], y1); gutterRun(B, [-7.88 - 0.13, 6.515], [0.55, 6.515], [0, 1], y1);
  // 集水器と竪樋
  const box = (x, yy, z) => B.box('tatedoi', 'gutter', x, yy, z, 0.2, 0.16, 0.2);
  box(EX + 0.065, y - 0.17, 2.9); downspout(B, [[EX + 0.065, y - 0.25, 2.9], [EX + 0.065, y - 0.5, 2.9], [4.63, y - 0.85, 2.9], [4.63, 0.28, 2.9], [4.9, 0.08, 2.9]]);
  box(EX + 0.065, y - 0.17, -2.9); downspout(B, [[EX + 0.065, y - 0.25, -2.9], [EX + 0.065, y - 0.5, -2.9], [4.63, y - 0.85, -2.9], [4.63, 0.28, -2.9], [4.9, 0.08, -2.9]]);
  box(-4.3, y - 0.17, -EZ - 0.065); downspout(B, [[-4.3, y - 0.25, -EZ - 0.065], [-4.3, y - 0.5, -EZ - 0.065], [-4.3, y - 0.85, -3.25], [-4.3, 0.28, -3.25], [-4.3, 0.08, -3.55]]);
  box(-7.945, y1 - 0.17, -2.55); downspout(B, [[-7.945, y1 - 0.25, -2.55], [-7.945, y1 - 0.45, -2.55], [-7.34, y1 - 0.75, -2.55], [-7.34, 0.28, -2.55], [-7.6, 0.08, -2.55]]);
  box(-7.945, y1 - 0.17, 6.2); downspout(B, [[-7.945, y1 - 0.25, 6.2], [-7.945, y1 - 0.45, 6.2], [-7.32, y1 - 0.8, 5.8], [-7.32, 0.3, 5.8], [-7.55, 0.08, 6.0]]);
  box(0.2, y1 - 0.17, 6.58); downspout(B, [[0.2, y1 - 0.25, 6.58], [0.2, y1 - 0.45, 6.58], [0.55, y1 - 0.8, 5.95], [0.55, 0.3, 5.95], [0.75, 0.08, 6.2]]);
}

