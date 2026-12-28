// 日本の邸宅ふうの2階建て（12/27 社長の指示：寄棟の大屋根＋寄棟の下屋の2段・軒の出900mm・天窓1か所・重厚な見た目）
// 同日の追加の指示：大手ハウスメーカーの鉄骨2階建てに寄せる → ゆるい勾配・深い軒・彫りの深い壁・明るい石のアクセント壁・黒い枠。軒天の木目はそのまま。外壁の色は、こげ茶のつや消し（3回目の指示）
// 屋根材えらび用：屋根の表面・棟・雨押え・天窓の水切りは roof.js が屋根材ごとに作る
// 大屋根：寄棟 4寸／下屋：寄棟 4寸（南の居間と玄関ポーチから、西へL字に回る。東と北の端も寄棟で納める）
// 外壁：彫りの深い横ボーダーの壁（こげ茶・つや消し）＋玄関まわりは明るい石張り／枠・鼻隠し・雨どいは黒に近いグレー
// 寸法の単位は m。x：東(+)、z：南＝正面(+)、y：上
import { THREE, Builder, planePoly, planeY, quad, concreteTexture, noiseTexture, rng, canvas, tex, stdMat, hsl } from './common.js';
import { buildYard } from './yard.js';

export const P2 = 0.4, P1 = 0.4;                // 大屋根・下屋の勾配（4寸。どの屋根材も葺ける、いちばんゆるい勾配）
export const NOKI = 0.9;                        // 軒の出
export const BX = 6.37, BZ = 3.64;              // 2階建ての本体の壁（外面）：x ±BX、z ±BZ（12/28 社長の指示：横 +2,730mm・縦 +910mm → 12.74m×7.28m）
export const WX = -BX - 1.82, WZ = BZ + 1.82;           // 1階の張り出しの壁（西・南）
export const WE = 1.82, WN = -1.365;            // 南の張り出しの東の端（ポーチの柱）、西の張り出しの北の端
export const PORCH_X = -0.91;                   // ここから東がポーチ（壁なし）
export const YE = 5.95;                         // 大屋根の軒先（屋根の上面）
export const EX = BX + NOKI, EZ = BZ + NOKI;    // 大屋根の軒先の位置 7.27・4.54
export const YR = YE + P2 * EZ;                 // 大棟の高さ 7.766
export const RX = EX - EZ;                      // 大棟の端 2.73
export const Y1E = 3.05;                        // 下屋の軒先
export const XW = WX - NOKI, ZS = WZ + NOKI, XE1 = WE + NOKI, ZN1 = WN - NOKI; // 下屋の軒先の位置 -9.09・6.36・2.72・-2.265
const RUN = ZS - BZ;                            // 下屋の流れ（水平）2.72
export const GEYA_TOP = Y1E + P1 * RUN;         // 下屋が壁に当たる高さ 4.138
const FAS2 = 0.27, FAS1 = 0.25;                 // 鼻隠しの見付け（大屋根・下屋）
const W2 = YE - FAS2, W1 = Y1E - FAS1;          // 壁の上端＝水平の軒天の高さ
const G = 0.5;                                  // 基礎の上端
const FL = 0.44;                                // ポーチ・テラスの床
const DY = G + 0.02;                            // 玄関ドアの下端
const STW = 1.1;                                // 玄関わきの石張りの壁の幅
const BF = 3.02;                                // 2階のバルコニーの床
const BAL = { x0: BX - 2.73, x1: BX, z1: BZ + 1.1, top: 4.12 }; // バルコニー（南東の角）

export const PL = {
  front: { a: YR, bx: 0, bz: -P2 }, back: { a: YR, bx: 0, bz: P2 },
  left: { a: YE + P2 * EX, bx: P2, bz: 0 }, right: { a: YE + P2 * EX, bx: -P2, bz: 0 },
  geS: { a: Y1E + P1 * ZS, bx: 0, bz: -P1 }, geW: { a: Y1E - P1 * XW, bx: P1, bz: 0 },
  geE: { a: Y1E + P1 * XE1, bx: -P1, bz: 0 }, geN: { a: Y1E - P1 * ZN1, bx: 0, bz: P1 },
};
// 天窓（正面の屋根に1か所）：枠の外形。x0〜x1、z0（棟側）〜z1（軒側）
export const SKY = { face: 'front', x0: 0.66, x1: 1.6, z0: 1.2, z1: 2.5, gap: 0.02 };
const SKY_HOLE = [[SKY.x0 - SKY.gap, SKY.z1 + SKY.gap], [SKY.x1 + SKY.gap, SKY.z1 + SKY.gap], [SKY.x1 + SKY.gap, SKY.z0 - SKY.gap], [SKY.x0 - SKY.gap, SKY.z0 - SKY.gap]];
// 屋根の面。edges：[辺の番号, 種類]（辺 i は点 i → 点 i+1。eave＝軒先、wall＝壁際。書いていない辺は隅棟・大棟）
export const FACES = [
  { id: 'front', grp: 'main', part: 'yanemen', pl: PL.front, poly: [[-EX, EZ], [EX, EZ], [RX, 0], [-RX, 0]], holes: [SKY_HOLE], edges: [[0, 'eave']] },
  { id: 'back', grp: 'main', part: 'yanemen', pl: PL.back, poly: [[EX, -EZ], [-EX, -EZ], [-RX, 0], [RX, 0]], edges: [[0, 'eave']] },
  { id: 'left', grp: 'main', part: 'yanemen', pl: PL.left, poly: [[-EX, EZ], [-RX, 0], [-EX, -EZ]], edges: [[2, 'eave']] },
  { id: 'right', grp: 'main', part: 'yanemen', pl: PL.right, poly: [[EX, -EZ], [RX, 0], [EX, EZ]], edges: [[2, 'eave']] },
  { id: 'geS', grp: 'geya', part: 'geya', pl: PL.geS, poly: [[XW, ZS], [XE1, ZS], [XE1 - RUN, BZ], [-BX, BZ]], edges: [[0, 'eave'], [2, 'wall']] },
  { id: 'geW', grp: 'geya', part: 'geya', pl: PL.geW, poly: [[XW, ZN1], [-BX, ZN1 + RUN], [-BX, BZ], [XW, ZS]], edges: [[1, 'wall'], [3, 'eave']] },
  { id: 'geE', grp: 'geya', part: 'geya', pl: PL.geE, poly: [[XE1, ZS], [XE1, BZ], [XE1 - RUN, BZ]], edges: [[0, 'eave'], [1, 'wall']] },
  { id: 'geN', grp: 'geya', part: 'geya', pl: PL.geN, poly: [[XW, ZN1], [-BX, ZN1], [-BX, ZN1 + RUN]], edges: [[0, 'eave'], [1, 'wall']] },
];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const py = (f, x, z) => planeY(f.pl, x, z);

// 棟の線（大棟・隅棟）。谷はない
export const LINES = {
  oomune: [[V(-RX, YR, 0), V(RX, YR, 0)]],
  sumimune: [[V(-EX, YE, EZ), V(-RX, YR, 0)], [V(-EX, YE, -EZ), V(-RX, YR, 0)], [V(EX, YE, -EZ), V(RX, YR, 0)], [V(EX, YE, EZ), V(RX, YR, 0)],
    [V(XW, Y1E, ZS), V(-BX, GEYA_TOP, BZ)], [V(XE1, Y1E, ZS), V(XE1 - RUN, GEYA_TOP, BZ)], [V(XW, Y1E, ZN1), V(-BX, GEYA_TOP, ZN1 + RUN)]],
  tani: [],
};

// ---------------- 質感 ----------------
// 彫りの深い横ボーダーの外壁：1枚の絵＝2m角。高さ100mmの帯を、出・中・引きの3段でまばらに並べる。1mごとに縦の目地
function wallTextures(base = [21, 25, 21], seed = 7) {
  const W = 1024, H = 1024, N = 20, bh = H / N; const R = rng(seed);
  const [c, g] = canvas(W, H), [cb, gb] = canvas(W, H);
  for (let i = 0; i < N; i++) {
    const y = i * bh; let x = 0;
    while (x < W) {
      let w = 130 + R() * 300; if (W - x - w < 110) w = W - x; const lv = (R() * 3) | 0, l = base[2] - 1.6 + lv * 1.5 + (R() - .5) * 1.2;
      g.fillStyle = hsl(base[0], base[1], l); g.fillRect(x, y, w + 1, bh + 1);
      g.fillStyle = `rgba(255,236,214,${.08 + lv * .04})`; g.fillRect(x, y, w, 2.5);                       // 上の角に光
      g.fillStyle = `rgba(14,8,4,${.40 + lv * .16})`; g.fillRect(x, y + bh - 5, w, 5);                // 下に影
      g.fillStyle = 'rgba(14,8,4,.3)'; g.fillRect(x, y, 1.5, bh);
      gb.fillStyle = `rgb(${86 + lv * 52},${86 + lv * 52},${86 + lv * 52})`; gb.fillRect(x, y, w + 1, bh + 1);
      gb.fillStyle = '#303030'; gb.fillRect(x, y + bh - 3, w + 1, 3);
      x += w;
    }
  }
  for (let i = 0; i < 42000; i++) { const a = R() < .5; g.fillStyle = a ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.07)'; const s = .8 + R() * 1.6; g.fillRect(R() * W, R() * H, s, s); }
  for (let i = 0; i < 26000; i++) { gb.fillStyle = R() < .5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.10)'; const s = 1 + R() * 2; gb.fillRect(R() * W, R() * H, s, s); }
  for (const x of [0, W / 2]) for (const [ctx, col] of [[g, 'rgba(16,9,5,.78)'], [gb, '#101010']]) { ctx.fillStyle = col; ctx.fillRect(x - 2.5, 0, 5, H); if (!x) ctx.fillRect(W - 2.5, 0, 2.5, H); }
  return { map: tex(c, { rep: [1 / 2, 1 / 2] }), bump: tex(cb, { color: false, rep: [1 / 2, 1 / 2] }) };
}
// 明るい石のボーダー張り（玄関まわり・門柱。ダークグレーの壁のアクセント）：1枚の絵＝1.2m角。高さ60mmの細長い石を、長さと色をばらして積む
function stoneTextures(seed = 19) {
  const W = 512, H = 512, N = 20, bh = H / N; const R = rng(seed);
  const [c, g] = canvas(W, H), [cb, gb] = canvas(W, H);
  g.fillStyle = '#4b4640'; g.fillRect(0, 0, W, H); gb.fillStyle = '#000'; gb.fillRect(0, 0, W, H);
  for (let i = 0; i < N; i++) {
    const y = i * bh; let x = 0;
    while (x < W) {
      let w = 60 + R() * 150; if (W - x - w < 50) w = W - x; const lv = R(), l = 55 + R() * 17;
      g.fillStyle = hsl(30 + R() * 12, 8 + R() * 9, l); g.fillRect(x + 1, y + 1, w - 2, bh - 2);
      for (let k = 0; k < 9; k++) { g.fillStyle = R() < .5 ? 'rgba(255,246,232,.10)' : 'rgba(60,46,30,.09)'; g.fillRect(x + 1 + R() * (w - 8), y + 1 + R() * (bh - 4), 4 + R() * 26, 1 + R() * 2); }
      g.fillStyle = 'rgba(255,244,228,.13)'; g.fillRect(x + 1, y + 1, w - 2, 1.5);
      const v = 110 + lv * 130; gb.fillStyle = `rgb(${v},${v},${v})`; gb.fillRect(x + 1, y + 1, w - 2, bh - 2);
      x += w;
    }
  }
  for (let i = 0; i < 9000; i++) { gb.fillStyle = R() < .5 ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.14)'; const s = 1 + R() * 2; gb.fillRect(R() * W, R() * H, s, s); }
  return { map: tex(c, { rep: [1 / 1.2, 1 / 1.2] }), bump: tex(cb, { color: false, rep: [1 / 1.2, 1 / 1.2] }) };
}
// 木目（縦）：玄関ドア・軒天・木調の格子
function woodTexture(base, seed, rep) {
  return noiseTexture({ w: 256, h: 512, base, rep, seed, cols: ['rgba(40,22,8,.10)', 'rgba(255,225,190,.07)'], n: 5000,
    draw: (g, w, h, R) => { for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(${50 + R() * 50},${28 + R() * 24},${10 + R() * 14},${.10 + R() * .16})`; g.fillRect(R() * w, 0, 1 + R() * 2.4, h); } for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,220,180,.07)'; g.fillRect(R() * w, 0, 2 + R() * 5, h); } } });
}

function makeMaterials() {
  const wl = wallTextures(), stn = stoneTextures();
  const conc = concreteTexture(1.5, 3, 172);
  const found = noiseTexture({ w: 256, h: 256, base: '#a09d96', rep: [1, 1], cols: ['rgba(0,0,0,.08)', 'rgba(255,255,255,.08)'], n: 9000, seed: 8 });
  const mulch = noiseTexture({ w: 256, h: 256, base: '#4a3324', rep: [1 / 2, 1 / 2], seed: 41, n: 14000, r: 2, cols: ['#5c4030', '#3a281c', '#6b4c38', '#2d1f16'] });
  const asph = noiseTexture({ w: 256, h: 256, base: '#4d4f52', rep: [1 / 3, 1 / 3], seed: 51, n: 20000, cols: ['#5a5c60', '#3f4144', '#66686b'] });
  const gravel = noiseTexture({ w: 512, h: 512, base: '#b3aea4', rep: [1 / 1.2, 1 / 1.2], seed: 71, n: 0,
    draw: (g, w, h, R) => { for (let i = 0; i < 5200; i++) { const l = 52 + R() * 34; g.fillStyle = hsl(30 + R() * 20, 4 + R() * 8, l); g.beginPath(); g.ellipse(R() * w, R() * h, 3 + R() * 5, 2.4 + R() * 3.4, R() * 3.14, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,36,30,.35)'; g.lineWidth = .8; g.stroke(); } } });
  // 玄関までの敷石：600角の石（1枚ごとに濃淡）
  const pav = noiseTexture({ w: 512, h: 512, base: '#a9a398', rep: [1 / 1.2, 1 / 1.2], seed: 73, n: 16000, cols: ['rgba(0,0,0,.05)', 'rgba(255,255,255,.06)', 'rgba(90,80,70,.06)'],
    draw: (g, w, h, R) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = hsl(36, 7 + R() * 5, 58 + R() * 9); g.fillRect(i * w / 2 + 2, j * h / 2 + 2, w / 2 - 4, h / 2 - 4); } g.fillStyle = 'rgba(60,56,50,.75)'; for (const p of [0, w / 2]) { g.fillRect(p - 2, 0, 4, h); g.fillRect(0, p - 2, w, 4); } g.fillRect(w - 2, 0, 2, h); g.fillRect(0, h - 2, w, 2); } });
  // ポーチ・テラスのタイル：300角
  const tile = (base, seed) => noiseTexture({ w: 512, h: 512, base, rep: [1 / 1.2, 1 / 1.2], seed, n: 14000, cols: ['rgba(0,0,0,.06)', 'rgba(255,255,255,.05)'],
    draw: (g, w, h, R) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `rgba(${R() < .5 ? '255,255,255' : '0,0,0'},${R() * .06})`; g.fillRect(i * w / 4, j * h / 4, w / 4, h / 4); } g.fillStyle = 'rgba(20,18,16,.6)'; for (let i = 0; i <= 4; i++) { const p = i * w / 4; g.fillRect(p - 1.5, 0, 3, h); g.fillRect(0, p - 1.5, w, 3); } } });
  const rock = noiseTexture({ w: 256, h: 256, base: '#7d7a74', rep: [1, 1], seed: 77, n: 9000, r: 2.4, cols: ['#6b6862', '#8f8c85', '#5b5853', '#9a968e'] });
  const block = noiseTexture({ w: 256, h: 256, base: '#c7c3ba', rep: [1 / .8, 1 / .8], seed: 79, n: 9000, cols: ['rgba(0,0,0,.05)', 'rgba(255,255,255,.06)'],
    draw: (g, w, h) => { g.fillStyle = 'rgba(70,66,60,.4)'; for (let j = 0; j < 4; j++) { g.fillRect(0, j * h / 4 - 1, w, 2); for (let i = 0; i < 2; i++) g.fillRect(((i + (j % 2) * .5) * w / 2) % w - 1, j * h / 4, 2, h / 4); } } });
  const bk = (g, w, h, R, dark, lite) => { for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h, L = 20 + R() * 60; g.strokeStyle = R() < .6 ? dark : lite; g.lineWidth = 1 + R() * 3; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + (R() - .5) * 12, y + L * .3, x + (R() - .5) * 12, y + L * .6, x + (R() - .5) * 8, y + L); g.stroke(); } };
  const bark = noiseTexture({ w: 256, h: 256, base: '#6a5a49', rep: [1, .7], seed: 61, cols: ['rgba(0,0,0,.12)', 'rgba(255,240,210,.08)'], n: 5000, draw: (g, w, h, R) => bk(g, w, h, R, 'rgba(30,22,15,.5)', 'rgba(170,150,125,.35)') });
  const barkB = noiseTexture({ w: 256, h: 256, base: '#888', rep: [1, .7], seed: 61, color: false, draw: (g, w, h, R) => bk(g, w, h, R, 'rgba(0,0,0,.6)', 'rgba(255,255,255,.4)') });
  const BRONZE = 0x2a2b2e; // 鼻隠し・雨どい：黒に近いグレー
  const m = {
    wall: stdMat(0xffffff, { map: wl.map, bumpMap: wl.bump, bumpScale: 2.6, roughness: 1, metalness: 0, envMapIntensity: 0.25 }), // つや消し
    stone: stdMat(0xffffff, { map: stn.map, bumpMap: stn.bump, bumpScale: 3, roughness: 0.88 }),
    under: stdMat(0x1d1f22, { roughness: 0.9 }),
    sash: stdMat(0x1f2022, { roughness: 0.42, metalness: 0.45 }),
    fascia: stdMat(BRONZE, { roughness: 0.5, metalness: 0.25, side: THREE.DoubleSide }),
    soffit: stdMat(0xffffff, { map: woodTexture('#a98a67', 33, [1 / .9, 1 / 1.8]), roughness: 0.8, side: THREE.DoubleSide }),
    found: stdMat(0xffffff, { map: found, roughness: 0.95 }),
    flashL: stdMat(0x2f3033, { roughness: 0.45, metalness: 0.4 }),
    gutter: stdMat(BRONZE, { roughness: 0.38, metalness: 0.25, side: THREE.DoubleSide }),
    glass: glassMat(),
    skyglass: new THREE.MeshPhysicalMaterial({ color: 0x1a2026, roughness: 0.04, metalness: 0, envMapIntensity: 1.6, ior: 1.9, clearcoat: 1, clearcoatRoughness: 0.02 }),
    skyfr: stdMat(0x4a4e52, { roughness: 0.38, metalness: 0.6 }),
    doorW: stdMat(0xffffff, { map: woodTexture('#6a452b', 35, [1 / .5, 1 / 2.4]), roughness: 0.5 }),
    wood: stdMat(0xffffff, { map: woodTexture('#7d5a3c', 37, [1 / .3, 1 / 2]), roughness: 0.6 }),
    steel: stdMat(0xb9bcbe, { roughness: 0.3, metalness: 0.85 }),
    lamp: stdMat(0x222222, { roughness: 0.5, emissive: new THREE.Color(0xffd9a0), emissiveIntensity: 0.0 }),
    lampG: stdMat(0xf3ead6, { roughness: 0.35, emissive: new THREE.Color(0xffe2b0), emissiveIntensity: 0.25 }),
    ptile: stdMat(0xffffff, { map: tile('#5d5a56', 81), roughness: 0.7 }),
    ttile: stdMat(0xffffff, { map: tile('#aaa59b', 83), roughness: 0.78 }),
    conc: stdMat(0xffffff, { map: conc, roughness: 0.92 }),
    pav: stdMat(0xffffff, { map: pav, roughness: 0.86 }),
    asph: stdMat(0xffffff, { map: asph, roughness: 0.95 }),
    curb: stdMat(0xc9c6bf, { roughness: 0.9 }),
    wline: stdMat(0xe4e2dc, { roughness: 0.9 }),
    mulch: stdMat(0xffffff, { map: mulch, roughness: 1 }),
    gravel: stdMat(0xffffff, { map: gravel, roughness: 1 }),
    rock: stdMat(0xffffff, { map: rock, roughness: 0.95 }),
    block: stdMat(0xffffff, { map: block, roughness: 0.95 }),
    slat: stdMat(0x4a3b2e, { roughness: 0.6, metalness: 0.1 }),
    post: stdMat(0x2b2e31, { roughness: 0.55, metalness: 0.3 }),
    bark: stdMat(0xffffff, { map: bark, bumpMap: barkB, bumpScale: 3, roughness: 0.95 }),
    core: stdMat(0x16200e, { roughness: 1, envMapIntensity: 0.1 }),
    walk: stdMat(0xffffff, { map: concreteTexture(1.5, 3, 166), roughness: 0.95 }),
    farW1: stdMat(0xcfc6b4, { roughness: 1 }), farW2: stdMat(0xa9b2b4, { roughness: 1 }), farR1: stdMat(0x4d443e, { roughness: 1 }), farR2: stdMat(0x3c4147, { roughness: 1 }), farGlass: stdMat(0x2b3640, { roughness: 0.3 }),
  };
  m.glass.userData.noCast = true;
  return m;
}

// 窓：奥にレースのカーテンと暗い部屋、手前に空の写り込み
function glassMat() {
  const [c, g] = canvas(256, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3a4248'); gr.addColorStop(.5, '#22282d'); gr.addColorStop(1, '#15191c'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(214,206,190,.26)'; g.fillRect(0, 0, 256, 18);
  for (const s of [0, 1]) for (let i = 0; i < 9; i++) { const x = s ? 256 - 40 + i * 4.5 : i * 4.5, l = 150 + Math.sin(i * 1.9) * 38; g.fillStyle = `rgba(${l + 14},${l + 8},${l - 6},.55)`; g.fillRect(x, 0, 4.9, 256); }
  const t = tex(c); return new THREE.MeshPhysicalMaterial({ map: t, color: 0xc8ccd0, roughness: 0.06, metalness: 0, envMapIntensity: 1.7, ior: 1.9, clearcoat: 1, clearcoatRoughness: 0.02 });
}

// ---------------- 組み立て ----------------
export function buildHouse({ landscape = true } = {}) {
  const B = new Builder();
  const mats = makeMaterials();

  roofs(B);
  skylight(B);
  walls(B);
  porch(B);
  balcony(B);
  gutters(B);
  let green = null; const extra = new THREE.Group(); if (landscape) green = buildYard(B, extra, { BX, BZ, WX, WZ, WN });

  const { group, meshes } = B.build(mats);
  meshes.forEach(m => { if (['asph', 'conc', 'pav', 'walk', 'curb', 'mulch', 'wline', 'gravel'].includes(m.userData.mk) || m.userData.part === 'far') m.castShadow = false; });
  if (landscape) { group.add(extra); if (green) group.add(green); }
  return { group, meshes, mats };
}

// 屋根の下地・鼻隠し（軒先の厚い帯）・水平の軒天
function roofs(B) {
  for (const f of FACES) {
    B.add(f.part, 'under', planePoly(f.poly, f.pl, { holes: f.holes || [], lift: -0.006 }));
    const F = f.grp === 'main' ? FAS2 : FAS1;
    for (const [i, type] of f.edges) {
      if (type !== 'eave') continue;
      const a = f.poly[i], b = f.poly[(i + 1) % f.poly.length];
      const ya = py(f, a[0], a[1]) - 0.004, yb = py(f, b[0], b[1]) - 0.004;
      B.add('hanakakushi', 'fascia', quad([a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], yb - F, b[1]], [a[0], ya - F, a[1]]));
    }
  }
  // 下屋の東の端：軒先の帯が本体の壁に当たる所をふさぐ
  B.add('nokiten', 'soffit', planePoly([[-EX, EZ], [EX, EZ], [EX, -EZ], [-EX, -EZ]], { a: W2, bx: 0, bz: 0 }, { uv: 'xz' }));
  B.add('nokiten', 'soffit', planePoly([[XW, ZN1], [-BX, ZN1], [-BX, BZ], [XE1, BZ], [XE1, ZS], [XW, ZS]], { a: W1, bx: 0, bz: 0 }, { uv: 'xz' }));
}

// 天窓（開閉式の屋根窓ふう）：枠・ガラス。まわりの水切りは roof.js
function skylight(B) {
  const f = FACES.find(q => q.id === SKY.face), pl = f.pl, k = Math.hypot(1, pl.bx, pl.bz);
  const xc = (SKY.x0 + SKY.x1) / 2, zc = (SKY.z0 + SKY.z1) / 2, w = SKY.x1 - SKY.x0, L = (SKY.z1 - SKY.z0) * k;
  const N = new THREE.Vector3(-pl.bx, 1, -pl.bz).normalize(), X = new THREE.Vector3(1, 0, 0), D = new THREE.Vector3().crossVectors(X, N);
  const M = new THREE.Matrix4().makeBasis(X, N, D); M.setPosition(xc, planeY(pl, xc, zc), zc);
  const bx = (mat, cx, cy, cz, sx, sy, sz) => { const g = new THREE.BoxGeometry(sx, sy, sz); g.translate(cx, cy, cz); B.add('tenmado', mat, g, M); };
  const H = 0.14, fw = 0.07; // 立ち上がりの高さ・枠の見付け（local：x＝横、y＝面から上、z＝軒の方）
  bx('skyfr', -w / 2 + fw / 2, H / 2 - 0.01, 0, fw, H + 0.02, L); bx('skyfr', w / 2 - fw / 2, H / 2 - 0.01, 0, fw, H + 0.02, L);
  bx('skyfr', 0, H / 2 - 0.01, L / 2 - fw / 2, w, H + 0.02, fw);
  bx('skyfr', 0, H / 2, -L / 2 + 0.065, w + 0.02, H + 0.04, 0.13);                   // 上枠（少し大きいかぶせ）
  bx('skyglass', 0, H - 0.028, 0.03, w - 2 * fw + 0.01, 0.012, L - fw - 0.13 + 0.01);
}

// ---------------- 壁 ----------------
// n：外向き、o：s=0 の位置（外面）、shape：(s,y)の多角形、holes：[s0,s1,y0,y1]
function wallFrame(n, o) {
  const N = new THREE.Vector3(n[0], 0, n[1]); const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3().crossVectors(up, N);
  const m = new THREE.Matrix4().makeBasis(dir, up, N); m.setPosition(o[0], 0, o[1]);
  return m;
}
function wall(B, n, o, shape, holes = [], { thick = 0.12, part = 'gaiheki', mat = 'wall' } = {}) {
  const sh = new THREE.Shape(shape.map(p => new THREE.Vector2(p[0], p[1])));
  holes.forEach(h => { const [s0, s1, y0, y1] = h; sh.holes.push(new THREE.Path([new THREE.Vector2(s0, y0), new THREE.Vector2(s1, y0), new THREE.Vector2(s1, y1), new THREE.Vector2(s0, y1)])); });
  const g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -thick);
  const M = wallFrame(n, o);
  B.add(part, mat, g, M);
  return M;
}
const rect = (L, y0, y1) => [[0, y0], [L, y0], [L, y1], [0, y1]];
function wbox(B, M, part, mat, cs, cy, cz, ws, hy, dz) { const g = new THREE.BoxGeometry(ws, hy, dz); g.translate(cs, cy, cz); B.add(part, mat, g, M); }
// 窓（濃いブロンズの細い枠）。type：fix＝はめ殺し、slide2＝引き違い2枚、slide4＝4枚、tate2＝縦すべり2連
function windowAt(B, M, [s0, s1, y0, y1], { type = 'slide2' } = {}) {
  const w = s1 - s0, h = y1 - y0, cs = (s0 + s1) / 2, cy = (y0 + y1) / 2, F = 0.05, D = 0.12, zc = -0.048;
  wbox(B, M, 'sash', 'sash', s0 + F / 2, cy, zc, F, h, D); wbox(B, M, 'sash', 'sash', s1 - F / 2, cy, zc, F, h, D);
  wbox(B, M, 'sash', 'sash', cs, y1 - F / 2, zc, w, F, D); wbox(B, M, 'sash', 'sash', cs, y0 + F / 2, zc, w, F, D);
  wbox(B, M, 'sash', 'glass', cs, cy, -0.088, w - F, h - F, 0.01);
  const st = (s, z = -0.062) => wbox(B, M, 'sash', 'sash', s, cy, z, 0.052, h - 2 * F, 0.036);
  const rail = (sa, sb, z) => { for (const y of [y0 + F + 0.026, y1 - F - 0.02]) wbox(B, M, 'sash', 'sash', (sa + sb) / 2, y, z, sb - sa, y < cy ? 0.052 : 0.04, 0.03); };
  if (type === 'slide2') { st(cs); rail(s0 + F, cs, -0.062); rail(cs, s1 - F, -0.074); }
  if (type === 'slide4') { st(cs); st(s0 + w / 4, -0.074); st(s0 + 3 * w / 4, -0.074); rail(s0 + F, s0 + w / 4, -0.074); rail(s0 + w / 4, s0 + 3 * w / 4, -0.062); rail(s0 + 3 * w / 4, s1 - F, -0.074); }
  if (type === 'tate2') st(cs);
  wbox(B, M, 'sash', 'sash', cs, y0 - 0.014, 0.022, w + 0.07, 0.028, 0.07);   // 下の水切り
}
// 玄関ドア：木目の扉＋縦長のガラスのスリット＋長いバーの取っ手
function door(B, M, [s0, s1, y0, y1]) {
  const w = s1 - s0, h = y1 - y0, cs = (s0 + s1) / 2, cy = (y0 + y1) / 2, F = 0.06;
  wbox(B, M, 'door', 'sash', s0 + F / 2, cy, -0.045, F, h, 0.13); wbox(B, M, 'door', 'sash', s1 - F / 2, cy, -0.045, F, h, 0.13); wbox(B, M, 'door', 'sash', cs, y1 - F / 2, -0.045, w, F, 0.13);
  wbox(B, M, 'door', 'doorW', cs, cy - F / 2, -0.07, w - 2 * F, h - F, 0.05);
  wbox(B, M, 'door', 'glass', s0 + 0.24, cy + 0.05, -0.043, 0.085, h - 0.75, 0.012);
  wbox(B, M, 'door', 'steel', s1 - 0.2, y0 + 1.1, 0.0, 0.03, 1.0, 0.03);
  for (const y of [y0 + 0.72, y0 + 1.48]) wbox(B, M, 'door', 'steel', s1 - 0.2, y, -0.025, 0.024, 0.024, 0.05);
}

function walls(B) {
  const sx = x => x + BX, sz = z => BZ - z; // 本体の南の壁・東の壁での s
  // 本体：南（正面）。ポーチの中に玄関ドアと袖のガラス
  const S2 = [-5.6, -2.75, 0.1].map(x => [sx(x), sx(x + 1.9), 4.58, 5.5]);   // 2階の窓3つ
  let M = wall(B, [0, 1], [-BX, BZ], rect(2 * BX, G, W2), [
    [sx(-0.02), sx(0.98), DY, 2.72], [sx(1.12), sx(1.42), FL + 0.2, 2.72],
    [sx(3.75), sx(5.95), 0.62, 2.72], [sx(4.0), sx(6.0), BF + 0.1, 5.5], ...S2]);
  door(B, M, [sx(-0.02), sx(0.98), DY, 2.72]);
  windowAt(B, M, [sx(1.12), sx(1.42), FL + 0.2, 2.72], { type: 'fix' });
  windowAt(B, M, [sx(3.75), sx(5.95), 0.62, 2.72]); windowAt(B, M, [sx(4.0), sx(6.0), BF + 0.1, 5.5]);
  S2.forEach(h => windowAt(B, M, h));
  // 玄関の灯り（袖のガラスの横）・表札わきの小さな灯り
  wbox(B, M, 'door', 'sash', sx(1.62), 1.95, 0.035, 0.09, 0.34, 0.07); wbox(B, M, 'door', 'lampG', sx(1.62), 1.95, 0.075, 0.05, 0.26, 0.02);
  // 本体：東
  M = wall(B, [1, 0], [BX, BZ], rect(2 * BZ, G, W2), [[0.95, 2.64, 0.62, 2.72], [4.4, 5.6, 1.3, 2.5], [0.95, 2.64, 4.3, 5.5], [4.4, 5.6, 4.3, 5.5]]);
  windowAt(B, M, [0.95, 2.64, 0.62, 2.72]); windowAt(B, M, [4.4, 5.6, 1.3, 2.5]); windowAt(B, M, [0.95, 2.64, 4.3, 5.5]); windowAt(B, M, [4.4, 5.6, 4.3, 5.5]);
  // 本体：北（裏）
  M = wall(B, [0, -1], [BX, -BZ], rect(2 * BX, G, W2), [[1.2, 1.8, 1.6, 2.4], [3.6, 4.8, 1.3, 2.5], [6.9, 7.7, 0.62, 2.55], [9.6, 10.8, 1.3, 2.5], [1.5, 2.7, 4.42, 5.42], [4.4, 5.6, 4.42, 5.42], [9.6, 10.8, 4.42, 5.42]]);
  windowAt(B, M, [1.2, 1.8, 1.6, 2.4], { type: 'fix' }); windowAt(B, M, [3.6, 4.8, 1.3, 2.5]); windowAt(B, M, [6.9, 7.7, 0.62, 2.55], { type: 'fix' }); windowAt(B, M, [9.6, 10.8, 1.3, 2.5]);
  windowAt(B, M, [1.5, 2.7, 4.42, 5.42]); windowAt(B, M, [4.4, 5.6, 4.42, 5.42]); windowAt(B, M, [9.6, 10.8, 4.42, 5.42]);
  B.box('approach', 'conc', BX - 7.3, 0.14, -BZ - 0.415, 1.2, 0.28, 0.7);
  // 本体：西（下屋より上と、北の端が見える）
  M = wall(B, [-1, 0], [-BX, -BZ], rect(2 * BZ, G, W2), [[0.75, 1.35, 1.5, 2.4], [1.5, 2.9, 4.58, 5.5], [4.4, 5.8, 4.58, 5.5]]);
  windowAt(B, M, [0.75, 1.35, 1.5, 2.4], { type: 'fix' }); windowAt(B, M, [1.5, 2.9, 4.58, 5.5]); windowAt(B, M, [4.4, 5.8, 4.58, 5.5]);
  // 1階の張り出し：南（居間の大きな窓）
  const LS = PORCH_X - STW - WX;
  M = wall(B, [0, 1], [WX, WZ], rect(LS, G, W1), [[0.55, 1.75, 1.3, 2.5], [2.2, 5.75, 0.62, 2.72]]);
  windowAt(B, M, [0.55, 1.75, 1.3, 2.5]); windowAt(B, M, [2.2, 5.75, 0.62, 2.72], { type: 'slide4' });
  // 1階の張り出し：西・北
  M = wall(B, [-1, 0], [WX, WN], rect(WZ - WN, G, W1), [[1.1, 2.3, 1.3, 2.5], [4.3, 5.99, 0.62, 2.72]]);
  windowAt(B, M, [1.1, 2.3, 1.3, 2.5]); windowAt(B, M, [4.3, 5.99, 0.62, 2.72]);
  wall(B, [0, -1], [-BX, WN], rect(-BX - WX, G, W1));
  // ポーチ：西の袖壁（石張り）・太い柱（石張り）・垂れ壁
  wall(B, [1, 0], [PORCH_X, WZ + 0.04], rect(WZ + 0.04 - BZ, FL, W1), [], { mat: 'stone', part: 'door', thick: 0.2 });
  wall(B, [0, 1], [PORCH_X - STW, WZ + 0.04], rect(STW, G - 0.06, W1), [], { mat: 'stone', part: 'door', thick: 0.24 });
  wall(B, [-1, 0], [PORCH_X - STW, WZ], rect(0.04, G - 0.06, W1), [], { mat: 'stone', part: 'door', thick: 0.1 });
  const PC = 0.46; B.add('door', 'stone', pillar(WE - PC / 2, WZ - PC / 2, PC, FL, W1 - 0.34));
  B.box('door', 'wall', (PORCH_X + WE) / 2, W1 - 0.17, WZ - 0.11, WE - PORCH_X, 0.34, 0.22); B.box('door', 'wall', WE - 0.11, W1 - 0.17, (BZ + WZ) / 2, 0.22, 0.34, WZ - BZ);
  // 基礎と土台水切り（外周）
  const outline = [[WX, WN], [-BX, WN], [-BX, -BZ], [BX, -BZ], [BX, BZ], [WE + 0.3, BZ], [PORCH_X, BZ], [PORCH_X, WZ], [PORCH_X - STW, WZ], [WX, WZ]];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i], b = outline[(i + 1) % outline.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); const nx = dz / L, nz = -dx / L; // 外向き
    const inPorch = (a[1] === BZ && b[1] === BZ && a[0] < BX) || (a[0] === PORCH_X && b[0] === PORCH_X) || (a[0] === PORCH_X && b[0] === PORCH_X - STW);
    B.beam('kiso', 'found', [a[0] - nx * 0.06 - dx / L * 0.06, G / 2, a[1] - nz * 0.06 - dz / L * 0.06], [b[0] - nx * 0.06 + dx / L * 0.06, G / 2, b[1] - nz * 0.06 + dz / L * 0.06], 0.16, G);
    if (!inPorch) B.beam('mizukiri', 'flashL', [a[0] + nx * 0.012 - dx / L * 0.02, G - 0.005, a[1] + nz * 0.012 - dz / L * 0.02], [b[0] + nx * 0.012 + dx / L * 0.02, G - 0.005, b[1] + nz * 0.012 + dz / L * 0.02], 0.075, 0.05);
  }
}
// 石張りの柱：4面とも (s,y) の UV にして、石の目を回す
function pillar(cx, cz, s, y0, y1) {
  const g = new THREE.BoxGeometry(s, y1 - y0, s); const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const u = Math.abs(n.getX(i)) > .5 ? p.getZ(i) : p.getX(i); uv.setXY(i, u + (Math.abs(n.getX(i)) > .5 ? .37 : 0), p.getY(i)); }
  g.translate(cx, (y0 + y1) / 2, cz); return g;
}

// 玄関ポーチ（下屋の下）：濃いタイルの床と段
function porch(B) {
  const slab = (x0, x1, z0, z1, h, mat = 'ptile', part = 'approach') => { const g = new THREE.BoxGeometry(x1 - x0, h, z1 - z0); const uv = g.attributes.uv.array, p = g.attributes.position.array, nn = g.attributes.normal.array; for (let i = 0; i < p.length / 3; i++) { if (Math.abs(nn[i * 3 + 1]) > .5) { uv[i * 2] = p[i * 3] + (x0 + x1) / 2; uv[i * 2 + 1] = p[i * 3 + 2] + (z0 + z1) / 2; } else { uv[i * 2] = (Math.abs(nn[i * 3]) > .5 ? p[i * 3 + 2] : p[i * 3]) + 3; uv[i * 2 + 1] = p[i * 3 + 1]; } } g.translate((x0 + x1) / 2, h / 2, (z0 + z1) / 2); B.add(part, mat, g); };
  slab(PORCH_X, WE + 0.3, BZ, WZ + 0.35, FL);
  slab(PORCH_X, WE + 0.3, WZ + 0.35, WZ + 0.7, FL * 2 / 3); slab(PORCH_X, WE + 0.3, WZ + 0.7, WZ + 1.05, FL / 3);
  // 居間の前のテラス（明るいタイル）と段
  slab(-6.4, -2.2, WZ, WZ + 2.195, FL - 0.06, 'ttile'); slab(-5.6, -3.0, WZ + 2.195, WZ + 2.545, (FL - 0.06) / 2, 'ttile');
}

// 2階のバルコニー（南東の角）：壁と同じ仕上げの腰壁に、濃い色の笠木。裏は木目
function balcony(B) {
  const { x0, x1, z1, top } = BAL, t = 0.16, y0 = BF - 0.2;
  B.box('gaiheki', 'under', (x0 + x1) / 2, BF - 0.05, (BZ + z1) / 2, x1 - x0 - 0.02, 0.1, z1 - BZ - 0.02);
  B.add('nokiten', 'soffit', planePoly([[x0, BZ], [x1, BZ], [x1, z1], [x0, z1]], { a: y0 - 0.002, bx: 0, bz: 0 }, { uv: 'xz' }));
  wall(B, [0, 1], [x0, z1], rect(x1 - x0, y0, top), [], { thick: t });
  wall(B, [1, 0], [x1, z1], rect(z1 - BZ, y0, top), [], { thick: t });
  wall(B, [-1, 0], [x0, BZ], rect(z1 - BZ, y0, top), [], { thick: t });
  wall(B, [0, -1], [x1 - t, z1 - t], rect(x1 - x0 - 2 * t, BF, top), [], { thick: 0.01 });
  wall(B, [-1, 0], [x1 - t, BZ], rect(z1 - BZ - t, BF, top), [], { thick: 0.01 }); wall(B, [1, 0], [x0 + t, z1 - t], rect(z1 - BZ - t, BF, top), [], { thick: 0.01 });
  // 笠木
  const c = 0.03, o = 0.025;
  B.box('gaiheki', 'fascia', (x0 + x1) / 2, top + c / 2, z1 - t / 2, x1 - x0 + 2 * o, c, t + 2 * o);
  B.box('gaiheki', 'fascia', x0 + t / 2, top + c / 2, (BZ + z1 - t) / 2, t + 2 * o, c, z1 - t - BZ); B.box('gaiheki', 'fascia', x1 - t / 2, top + c / 2, (BZ + z1 - t) / 2, t + 2 * o, c, z1 - t - BZ);
  // 下端の水切り
  B.box('mizukiri', 'flashL', (x0 + x1) / 2, y0 + 0.012, z1 + 0.008, x1 - x0 + 0.02, 0.024, 0.02);
}

// 雨どい（軒樋＝角型、竪樋＝角型、集水器）
const GUTTER_SHAPE = (() => {
  const o = [[0, 0.0], [0, -0.12], [0.11, -0.12], [0.135, -0.07], [0.135, 0.0]];
  const i = [[0.123, -0.004], [0.123, -0.066], [0.103, -0.108], [0.012, -0.108], [0.012, 0.0]];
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
  for (let i = 0; i < pts.length - 1; i++) B.beam('tatedoi', 'gutter', pts[i], pts[i + 1], 0.075, 0.075, Math.abs(pts[i + 1][1] - pts[i][1]) > 0.5 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0));
  for (let i = 1; i < pts.length - 1; i++) B.box('tatedoi', 'gutter', pts[i][0], pts[i][1], pts[i][2], 0.09, 0.09, 0.09);
}
function gutters(B) {
  const y = YE - 0.03, y1 = Y1E - 0.03, e = 0.135;
  gutterRun(B, [-EX - e, EZ], [EX + e, EZ], [0, 1], y); gutterRun(B, [EX, EZ], [EX, -EZ], [1, 0], y);
  gutterRun(B, [EX + e, -EZ], [-EX - e, -EZ], [0, -1], y); gutterRun(B, [-EX, -EZ], [-EX, EZ], [-1, 0], y);
  gutterRun(B, [XW - e, ZS], [XE1 + e, ZS], [0, 1], y1); gutterRun(B, [XE1, ZS], [XE1, BZ + 0.02], [1, 0], y1);
  gutterRun(B, [XW, ZN1], [XW, ZS], [-1, 0], y1); gutterRun(B, [-BX - 0.02, ZN1], [XW - e, ZN1], [0, -1], y1);
  // 集水器と竪樋
  const box = (x, yy, z) => B.box('tatedoi', 'gutter', x, yy, z, 0.19, 0.15, 0.19);
  const w = 0.07; // 壁からの離れ
  for (const z of [-BZ + 0.335]) { box(EX + 0.068, y - 0.18, z); downspout(B, [[EX + 0.068, y - 0.25, z], [EX + 0.068, y - 0.42, z], [BX + w, y - 0.72, z], [BX + w, 0.3, z], [BX + 0.3, 0.1, z]]); }
  for (const x of [-5.5, 0.17]) { box(x, y - 0.18, -EZ - 0.068); downspout(B, [[x, y - 0.25, -EZ - 0.068], [x, y - 0.42, -EZ - 0.068], [x, y - 0.72, -BZ - w], [x, 0.3, -BZ - w], [x, 0.1, -BZ - 0.3]]); }
  box(XW - 0.068, y1 - 0.18, -1.0); downspout(B, [[XW - 0.068, y1 - 0.25, -1.0], [XW - 0.068, y1 - 0.42, -1.0], [WX - w, y1 - 0.72, -1.0], [WX - w, 0.3, -1.0], [WX - 0.3, 0.1, -1.0]]);
  { const x = WX + 0.2; box(x, y1 - 0.18, ZS + 0.068); downspout(B, [[x, y1 - 0.25, ZS + 0.068], [x, y1 - 0.42, ZS + 0.068], [x, y1 - 0.72, WZ + w], [x, 0.3, WZ + w], [x, 0.1, WZ + 0.3]]); }
  box(XE1 + 0.068, y1 - 0.18, BZ + 0.415); downspout(B, [[XE1 + 0.068, y1 - 0.25, BZ + 0.415], [XE1 + 0.068, y1 - 0.42, BZ + 0.415], [XE1 - 0.3, y1 - 0.6, BZ + w], [XE1 - 0.3, 0.3, BZ + w], [XE1 - 0.3, 0.1, BZ + 0.3]]);
}
