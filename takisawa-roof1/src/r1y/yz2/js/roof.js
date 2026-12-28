// 屋根材ごとに、屋根の表面・棟・谷・雨押えを作る
import { THREE, planeY, quad, rng, stdMat, pointInPoly, canvas } from './common.js';
import { FACES, PL, LINES, SKY } from './house.js';
import { faceFrame, gridLines, reliefFace, mergeSimple, insetEdges } from './relief.js';

export const FRAMES = FACES.map(faceFrame);
const FR = {}; FRAMES.forEach(f => { FR[f.id] = f; });
// 谷に当たる辺は、屋根材を VIN だけ切り下げて谷板金を見せる
const VIN = 0.075;
{
  const near = (p, q) => Math.abs(p[0] - q.x) < 1e-3 && Math.abs(p[1] - q.z) < 1e-3;
  const isValley = (a, b) => LINES.tani.some(([p, q]) => (near(a, p) && near(b, q)) || (near(a, q) && near(b, p)));
  for (const fr of FRAMES) {
    const f = fr.face;
    const dOf = ring => ring.map((a, i) => (isValley(a, ring[(i + 1) % ring.length]) ? VIN : 0));
    const d0 = dOf(f.poly); if (d0.some(Boolean)) fr.rpoly = insetEdges(fr.poly, d0, false);
    fr.rholes = fr.holes.map((hh, k) => { const d = dOf(f.holes[k]); return d.some(Boolean) ? insetEdges(hh, d, true) : hh; });
  }
}

// ---------------- 形（面からの高さ） ----------------
const BASE = 0.003;
// 段ぶき（横葺き・シングル・板もの）：葺き足 g、段差 t
function lapProf({ g, t, d = 0.004, tilt = 1 }) {
  return {
    maxH: BASE + t, g,
    grid(fr) { return { us: [fr.umin, fr.umax], vs: gridLines(fr.vmin, fr.vmax, fr.v0, g, [0, d]) }; },
    h(u, v, fr) { let f = (v - fr.v0) / g; f = (f - Math.floor(f)) * g; return BASE + (f < d ? t * f / d : t * (1 - tilt * (f - d) / (g - d))); },
  };
}
// 縦葺き（立平・瓦棒）：働き幅 p、ハゼ（瓦棒）の幅 w・高さ hr
function seamProf({ p, w, hr, d = 0.003 }) {
  const offs = [-w / 2 - d, -w / 2, w / 2, w / 2 + d];
  const org = fr => fr.uc + p / 2;
  return {
    maxH: BASE + hr, p, w, hr, org,
    grid(fr) { return { us: gridLines(fr.umin, fr.umax, org(fr), p, offs), vs: [fr.vmin, fr.vmax] }; },
    h(u, v, fr) { let x = (u - org(fr)) / p; x = (x - Math.round(x)) * p; const a = Math.abs(x); return BASE + (a <= w / 2 ? hr : a < w / 2 + d ? hr * (1 - (a - w / 2) / d) : 0); },
  };
}
// オメガ10（Edilians Réf.104）：日本の標準施工ガイド Ver.2.1 の図どおり。全長495×全幅305mm、働き幅 W（220〜245）×働き長さ g（390〜400）
// 1枚＝左に平らな谷、右に大きな半丸の山。山の幅は軒側 w0＝約183mm → 棟側 w1＝約155mm の先細り、山の高さ A＝谷の面から約50mm
// 山の鼻は、谷の鼻より nose＝約20mm 前に出る。葺き方は筋葺き（山が軒から棟まで一直線）
function omegaProf({ W, g, A, w0 = 0.183, w1 = 0.155, tM = 0.018, tP = 0.014, nose = 0.02, d = 0.006 }) {
  const c = W - w0 / 2; // 山の芯（1枚の右寄り）
  const cut = [0, 0.03, c - w0 / 2, c - (w0 + w1) / 4, c - w1 / 2];
  for (const a of [150, 130, 112, 90, 68, 50, 30]) cut.push(c + (w1 / 2) * Math.cos(a * Math.PI / 180) * 0.96);
  cut.push(c + w1 / 2, c + (w0 + w1) / 4);
  const lapOf = (f, t) => (f < d ? t * f / d : t * (1 - 0.85 * (f - d) / (g - d)));
  return {
    maxH: BASE + A + tM, g, W,
    grid(fr) { return { us: gridLines(fr.umin, fr.umax, fr.uc, W, cut), vs: gridLines(fr.vmin, fr.vmax, fr.v0, g, [0, d, nose, nose + d, g * 0.5]) }; },
    h(u, v, fr) {
      let x = (u - fr.uc) / W; x = (x - Math.floor(x)) * W;
      let f = (v - fr.v0) / g; f = (f - Math.floor(f)) * g;
      const w = w0 - (w0 - w1) * f / g, dd = Math.abs(x - c);
      if (dd < w / 2) { const q = 2 * dd / w; return BASE + tP + lapOf(f, tM) + A * Math.pow(1 - q * q, 0.55); }
      let fp = f - nose; if (fp < 0) fp += g;
      return BASE + lapOf(fp, tP);
    },
  };
}
// 平板の瓦（スーパートライ110 など）：働き幅 W、葺き足 g、小口の厚み t、千鳥
function flatTileProf({ W, g, t, gw = 0.006, gd = 0.006, stagger = true, d = 0.005 }) {
  const offs = [-gw / 2 - 0.002, -gw / 2, gw / 2, gw / 2 + 0.002];
  const all = stagger ? offs.concat(offs.map(o => o + W / 2)) : offs;
  return {
    maxH: BASE + t + 0.002, g, W,
    grid(fr) { return { us: gridLines(fr.umin, fr.umax, fr.uc, W, all), vs: gridLines(fr.vmin, fr.vmax, fr.v0, g, [0, d]) }; },
    h(u, v, fr) {
      const row = Math.floor((v - fr.v0) / g); let f = (v - fr.v0) - row * g;
      const ph = stagger && (row & 1) ? W / 2 : 0;
      let x = (u - fr.uc - ph) / W; x = (x - Math.round(x)) * W; const a = Math.abs(x);
      const groove = a <= gw / 2 ? gd : a < gw / 2 + 0.002 ? gd * (1 - (a - gw / 2) / 0.002) : 0;
      const lap = f < d ? t * f / d : t * (1 - 0.8 * (f - d) / (g - d));
      return BASE + 0.002 + Math.max(0, lap - groove * (f < d ? f / d : 1));
    },
  };
}
// スーパートライ110 タイプⅠ（鶴弥 F1桟瓦）：鶴弥公式 CAD（f1_代表図面・DXF）の断面どおり
// 幅：働き 306mm ＝ 斜面 → まん中の一段くぼんだ平らな面（幅 約201mm・深さ14mm）→ 斜面 → 高い帯（約51mm。隣の瓦との合わせ目が通る）
// 流れ：働き 280mm。瓦は屋根より 6.17度 寝ているので、鼻で約30mm 高く、尻で0。鼻の上の角は丸い（高い面 R88・くぼんだ面 R105）。千鳥（153mm ずらし）
const TRI_SEC = [[0, 14], [4.4, 14], [9.2, 12.2], [18, 4.8], [22, 2.2], [26.5, 0.6], [31.2, 0], [232.4, 0], [237.1, 0.6], [241.6, 2.2], [245.6, 4.8], [254.4, 12.2], [259.2, 14], [306, 14]];
function tri110Prof({ W = 0.306, g = 0.28, rise = 0.030, d = 0.002 }) {
  const cuts = [0, 9.2, 18, 31.2, 232.4, 245.6, 259.2].map(x => x / 1000), all = cuts.concat(cuts.map(c => c + W / 2));
  const sec = xm => { for (let i = 1; i < TRI_SEC.length; i++) if (xm <= TRI_SEC[i][0]) { const a = TRI_SEC[i - 1], b = TRI_SEC[i]; return a[1] + (b[1] - a[1]) * (xm - a[0]) / (b[0] - a[0]); } return 14; };
  const drop = (fm, R, span) => (fm >= span ? 0 : R - Math.sqrt(R * R - (span - fm) * (span - fm)));
  return {
    maxH: BASE + rise + 0.016, g, W,
    grid(fr) { return { us: gridLines(fr.umin, fr.umax, fr.uc, W, all), vs: gridLines(fr.vmin, fr.vmax, fr.v0, g, [0, d, 0.02, 0.055]) }; },
    h(u, v, fr) {
      const row = Math.floor((v - fr.v0) / g), f = (v - fr.v0) - row * g;
      let x = (u - fr.uc - ((row & 1) ? W / 2 : 0)) / W; x = (x - Math.floor(x)) * W;
      const s = sec(x * 1000) / 14, fm = f * 1000; // s：0＝くぼんだ面、1＝高い面
      const y = s * (14 - drop(fm, 87.8, 55)) - (1 - s) * drop(fm, 105, 35) + 6; // 6mm：鼻でくぼんだ面が下がる分の下駄
      const top = BASE + rise * (1 - f / g) + y / 1000;
      return f < d ? BASE + (top - BASE) * f / d : top;
    },
  };
}
// 石粒付き鋼板などの型押し：働き幅 W ごとの山（高さ A）、葺き足 g、段差 t。flat＝山の頂が平ら（シェイク調）
function stampProf({ W, g, A, t, flat = 0, d = 0.008, n = 6 }) {
  const cut = []; for (let i = 0; i < n; i++) cut.push(i / n);
  const sec = x => { const s = Math.sin(Math.PI * x); return A * (flat ? Math.min(1, s * (1 + flat * 3)) : s); };
  return {
    maxH: BASE + A + t, g, W,
    grid(fr) { return { us: gridLines(fr.umin, fr.umax, fr.uc, W, cut.map(c => c * W)), vs: gridLines(fr.vmin, fr.vmax, fr.v0, g, [0, d, g * 0.55]) }; },
    h(u, v, fr) {
      let x = (u - fr.uc) / W; x -= Math.floor(x);
      let f = (v - fr.v0) / g; f = (f - Math.floor(f)) * g;
      const k = f < d ? f / d : 1 - 0.9 * (f - d) / (g - d);
      return BASE + (t + sec(x)) * k;
    },
  };
}

// 鋼板のS形（ディーズ ローマン）：1山の幅 W（丸い山 約6割＋平らな谷）、葺き足 g、山の高さ A、段の鼻 t
function steelSProf({ W, g, A, t, d = 0.012, top = 0.6 }) {
  const cut = [0, .05, .11, .18, .25, .30, .35, .42, .49, .55, .60, .64, .97];
  const sec = x => (x < top ? A * Math.pow(Math.sin(Math.PI * x / top), 0.8) : 0);
  return {
    maxH: BASE + A + t, g, W,
    grid(fr) { return { us: gridLines(fr.umin, fr.umax, fr.uc, W, cut.map(c => c * W)), vs: gridLines(fr.vmin, fr.vmax, fr.v0, g, [0, d, g * 0.5]) }; },
    h(u, v, fr) {
      let x = (u - fr.uc) / W; x -= Math.floor(x);
      let f = (v - fr.v0) / g; f = (f - Math.floor(f)) * g;
      const k = f < d ? f / d : 1;
      const lap = f < d ? t * f / d : t * (1 - 0.92 * (f - d) / (g - d));
      return BASE + sec(x) * k + lap;
    },
  };
}
// 鋼板の低い台形の波（ディーズ クラシックタイル）：1山の幅 W＝平らな谷→斜面→リブの頂（中央に浅いV溝）→斜面
function ribProf({ W, g, A, t, d = 0.010, v = 0.003 }) {
  const P = [0, .317, .556, .658, .761];
  const sec = x => (x < .317 ? 0 : x < .556 ? A * (x - .317) / .239 : x < .658 ? A - v * (x - .556) / .102 : x < .761 ? A - v * (.761 - x) / .103 : A * (1 - x) / .239);
  return {
    maxH: BASE + A + t, g, W,
    grid(fr) { return { us: gridLines(fr.umin, fr.umax, fr.uc, W, P.map(c => c * W)), vs: gridLines(fr.vmin, fr.vmax, fr.v0, g, [0, d, g * 0.5]) }; },
    h(u, vv, fr) {
      let x = (u - fr.uc) / W; x -= Math.floor(x);
      let f = (vv - fr.v0) / g; f = (f - Math.floor(f)) * g;
      const k = f < d ? f / d : 1;
      const lap = f < d ? t * f / d : t * (1 - 0.92 * (f - d) / (g - d));
      return BASE + sec(x) * k + lap;
    },
  };
}

// 石割り模様の平らな板（スカイメタルルーフ Slate）：1枚＝働き 1280×363mm に、石の区画が5つ（図面から 264／238／285／227／261mm）
// 区画のあいだは細い溝。段ごとに 1/3 枚ずつずらす（メーカーの決まり：100mm以上ずらす）。鼻の立ち下がり t
const SLATE_W = 1.28, SLATE_BLOCKS = [264, 238, 285, 227, 261].map(x => x * 1.28 / 1275), SLATE_SHIFT = [0, 1.28 / 3, 2.56 / 3];
const SLATE_JOINTS = (() => { const o = []; let a = 0; for (const b of SLATE_BLOCKS) { o.push(a); a += b; } return o; })();
function slateProf({ g, t, gw = 0.012, gd = 0.004, d = 0.006 }) {
  const e = 0.004, offs = []; // 溝：底の幅 gw、両側に e の斜面
  for (const sh of SLATE_SHIFT) for (const j of SLATE_JOINTS) for (const o of [-gw / 2 - e, -gw / 2, gw / 2, gw / 2 + e]) offs.push(((j + sh + o) % SLATE_W + SLATE_W) % SLATE_W);
  return {
    maxH: BASE + t + gd, g, W: SLATE_W,
    grid(fr) { return { us: gridLines(fr.umin, fr.umax, fr.uc, SLATE_W, offs), vs: gridLines(fr.vmin, fr.vmax, fr.v0, g, [0, d]) }; },
    h(u, v, fr) {
      const row = Math.floor((v - fr.v0) / g), f = (v - fr.v0) - row * g;
      let x = (u - fr.uc - SLATE_SHIFT[((row % 3) + 3) % 3]) / SLATE_W; x = (x - Math.floor(x)) * SLATE_W;
      let groove = 0;
      for (const j of SLATE_JOINTS) { let a = Math.abs(x - j); a = Math.min(a, SLATE_W - a); if (a < gw / 2 + e) { groove = a <= gw / 2 ? gd : gd * (1 - (a - gw / 2) / e); break; } }
      const lap = f < d ? t * f / d : t * (1 - 0.9 * (f - d) / (g - d));
      return BASE + gd + lap - groove * (f < d ? f / d : 1);
    },
  };
}

// ---------------- 色の道具 ----------------
const C = h => new THREE.Color(h);
function shade(hex, dl = 0, ds = 0, dh = 0) { const c = C(hex), o = {}; c.getHSL(o); c.setHSL((o.h + dh + 1) % 1, Math.min(1, Math.max(0, o.s + ds)), Math.min(1, Math.max(0, o.l + dl))); return '#' + c.getHexString(); }
function mix(a, b, t) { return '#' + C(a).lerp(C(b), t).getHexString(); }
function rgba(hex, a) { const c = C(hex); return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`; }
const cvs = canvas;
// 絵は生の画素で返す（Worker から本体へ渡すため）。本体側で texOf() が貼れる形にする
function tex(c, repX, repY, color = true) { const x = c.getContext('2d'); return { raw: 1, w: c.width, h: c.height, data: x.getImageData(0, 0, c.width, c.height).data.buffer, rx: repX, ry: repY, color }; }
function speck(g, w, h, n, r, cols, R) { for (let i = 0; i < n; i++) { g.fillStyle = cols[(R() * cols.length) | 0]; const s = r * (0.5 + R()); g.fillRect(R() * w, R() * h, s, s); } }

// ---------------- 質感（キャンバスで描く） ----------------
// 塗装した鋼板の段ぶき。rows 段ぶんを1枚に。joints：{L:板の長さ(m)} で縦の継ぎ目（千鳥）
function texMetalLap(hex, { g, rows = 2, span = 2, joints = null, shadow = 0.34 }) {
  const W = 1024, CH = 96, H = CH * rows; const [c, x] = cvs(W, H); const R = rng(5);
  x.fillStyle = hex; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { x.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.03)'; x.fillRect(R() * W, R() * H, 30 + R() * 200, 1); }
  for (let r = 0; r < rows; r++) {
    const yb = H - r * CH; // この段の下の端（キャンバスは上が棟側）
    const gr = x.createLinearGradient(0, yb - CH * 0.2, 0, yb); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${shadow * 0.45})`);
    x.fillStyle = gr; x.fillRect(0, yb - CH * 0.2, W, CH * 0.2);
    x.fillStyle = `rgba(0,0,0,${shadow})`; x.fillRect(0, yb - 3, W, 3);
    x.fillStyle = 'rgba(255,255,255,.10)'; x.fillRect(0, yb - CH + 1, W, 1.5); // 段の上の端（重なりのきわ）に光
    if (joints) { const ph = (r % 2) * 0.5; for (let k = 0; k < Math.ceil(span / joints.L) + 1; k++) { const px = ((k + ph) * joints.L / span) * W; x.fillStyle = 'rgba(0,0,0,.42)'; x.fillRect(px % W, yb - CH, 2, CH); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect((px + 2) % W, yb - CH, 1, CH); } }
  }
  return { map: tex(c, 1 / span, 1 / (g * rows)) };
}
// 塗装した鋼板の縦葺き（立平・瓦棒）。横 1枚＝働き幅 p。ハゼ（幅 w）は絵のまん中に来る
function texMetalSeam(hex, { p, w, row = 0 }) {
  const W = 512, H = 256; const [c, x] = cvs(W, H); const R = rng(9);
  x.fillStyle = hex; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) { x.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.02)' : 'rgba(0,0,0,.025)'; x.fillRect(R() * W, R() * H, 1, 40 + R() * 200); }
  const rw = Math.max(3, w / p * W), cx = W / 2, sw = Math.max(10, 0.03 / p * W);
  for (const s of [-1, 1]) { const x0 = cx + s * rw / 2, x1 = x0 + s * sw; const gr = x.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(Math.min(x0, x1), 0, sw, H); }
  x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(cx - rw / 2, 0, rw, H);
  if (row) { x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, H - 3, W, 3); x.fillStyle = 'rgba(255,255,255,.13)'; x.fillRect(0, H - 5, W, 2); }
  return { map: tex(c, 1 / p, 1 / (row || 2)) };
}
// ちぢみ塗装（横暖ルーフ）：細かいしわ
function texChijimi(hex, { g, span = 1.2, joints = null }) {
  const base = texMetalLap(hex, { g, rows: 2, span, shadow: 0.3, joints });
  const W = 512, H = 512; const [cb, b] = cvs(W, H); const R = rng(31);
  b.fillStyle = '#808080'; b.fillRect(0, 0, W, H);
  for (let i = 0; i < 5200; i++) { b.strokeStyle = R() < 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.5)'; b.lineWidth = 1; b.beginPath(); const px = R() * W, py = R() * H; b.moveTo(px, py); b.quadraticCurveTo(px + (R() - .5) * 14, py + (R() - .5) * 14, px + (R() - .5) * 18, py + (R() - .5) * 18); b.stroke(); }
  base.bump = tex(cb, 1 / 0.5, 1 / 0.5, false); base.bumpScale = 0.6;
  return base;
}
// 石粒付き鋼板：石粒のざらざら。W・g に合わせて、段の影を入れる
function texStone(hex, { g, span = 1.2, tones = [], seed = 21 }) {
  const Wp = 1024, rows = 3, CH = 256, H = CH * rows; const [c, x] = cvs(Wp, H); const [cb, b] = cvs(512, 512); const R = rng(seed);
  x.fillStyle = hex; x.fillRect(0, 0, Wp, H);
  const pal = [rgba(shade(hex, 0.1), .55), rgba(shade(hex, -0.1), .6), rgba(shade(hex, 0.05, -0.05), .5), rgba(shade(hex, -0.16), .45), ...tones.map(t => rgba(t, .6))];
  speck(x, Wp, H, 150000, 1.5, pal, R);
  for (let r = 0; r < rows; r++) { const yb = H - r * CH; const gr = x.createLinearGradient(0, yb - CH * 0.12, 0, yb); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.34)'); x.fillStyle = gr; x.fillRect(0, yb - CH * 0.12, Wp, CH * 0.12); }
  b.fillStyle = '#808080'; b.fillRect(0, 0, 512, 512); speck(b, 512, 512, 60000, 1.6, ['rgba(255,255,255,.35)', 'rgba(0,0,0,.35)'], R);
  return { map: tex(c, 1 / span, 1 / (g * rows)), bump: tex(cb, 1 / 0.35, 1 / 0.35, false), bumpScale: 1.2 };
}
// スカイメタルルーフ Slate：石粒の上に、区画ごとの割れ肌（斜めに走る段）を描く。横＝1枚（1280mm）、縦＝3段（ずらしの1巡）
function texSlateStone(hex, { g, tones = [], seed = 23 }) {
  const Wp = 2048, CH = 512, H = CH * 3; const [c, x] = cvs(Wp, H); const [cb, b] = cvs(Wp, H); const R = rng(seed);
  x.fillStyle = hex; x.fillRect(0, 0, Wp, H);
  const pal = [rgba(shade(hex, 0.1), .55), rgba(shade(hex, -0.1), .6), rgba(shade(hex, 0.05, -0.05), .5), rgba(shade(hex, -0.16), .45), ...tones.map(t => rgba(t, .6))];
  speck(x, Wp, H, 420000, 1.5, pal, R);
  b.fillStyle = '#808080'; b.fillRect(0, 0, Wp, H); speck(b, Wp, H, 260000, 1.6, ['rgba(255,255,255,.22)', 'rgba(0,0,0,.22)'], R);
  const k = Wp / SLATE_W;
  for (let r = 0; r < 3; r++) {
    const yb = H - r * CH, yt = yb - CH; // この段の下端・上端（キャンバスは上が棟側）
    for (let i = 0; i < 5; i++) {
      const x0 = ((SLATE_JOINTS[i] + SLATE_SHIFT[r]) % SLATE_W) * k, bw = SLATE_BLOCKS[i] * k;
      for (const dx of [0, -Wp]) { // 絵の端をまたぐ区画は2回描く
        const L = x0 + dx + 10, Rr = x0 + dx + bw - 10; if (Rr < 0 || L > Wp) continue;
        const n = 3 + ((R() * 3) | 0);
        for (let q = 0; q < n; q++) { // 割れ肌：折れ線の片側が一段低い
          let px = L + R() * (Rr - L) * 0.3, py = yt + 30 + R() * (CH - 70); const pts = [[px, py]];
          const steps = 3 + ((R() * 4) | 0); for (let m = 0; m < steps; m++) { px += (Rr - L) * (0.12 + R() * 0.22); py += (R() - 0.5) * CH * 0.34; pts.push([Math.min(Rr, px), Math.max(yt + 14, Math.min(yb - 22, py))]); }
          for (const [ctx, lo, hi] of [[x, 'rgba(0,0,0,.30)', 'rgba(255,255,255,.10)'], [b, 'rgba(0,0,0,.55)', 'rgba(255,255,255,.5)']]) {
            ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = lo; ctx.beginPath(); pts.forEach((p, m) => (m ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
            ctx.lineWidth = 2; ctx.strokeStyle = hi; ctx.beginPath(); pts.forEach((p, m) => (m ? ctx.lineTo(p[0], p[1] - 3) : ctx.moveTo(p[0], p[1] - 3))); ctx.stroke();
          }
        }
      }
    }
    const gr = x.createLinearGradient(0, yb - CH * 0.1, 0, yb); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.34)'); x.fillStyle = gr; x.fillRect(0, yb - CH * 0.1, Wp, CH * 0.1);
  }
  return { map: tex(c, 1 / SLATE_W, 1 / (g * 3)), bump: tex(cb, 1 / SLATE_W, 1 / (g * 3), false), bumpScale: 1.6 };
}
// 粘土瓦：1枚ごとの濃淡。cols×rows 枚を1枚の絵に
function texClay(hex, { W, g, vary = 0.05, hueVary = 0.012, tones = [], seed = 41, wave = true, mixP = 0.3, smoke = 0 }) {
  const cols = 8, rows = 6, TW = 128, TH = 128; const [c, x] = cvs(cols * TW, rows * TH); const R = rng(seed);
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const t = tones.length && R() < mixP ? mix(hex, tones[(R() * tones.length) | 0], 0.75) : hex;
    x.fillStyle = shade(t, (R() - 0.5) * 2 * vary, 0, (R() - 0.5) * 2 * hueVary * (vary / 0.05)); x.fillRect(k * TW, r * TH, TW, TH);
    // 焼きむら
    for (let i = 0; i < 5; i++) { x.fillStyle = R() < 0.5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.045)'; x.beginPath(); x.ellipse(k * TW + R() * TW, r * TH + R() * TH, 12 + R() * 34, 8 + R() * 22, R() * 3, 0, 7); x.fill(); }
    // いぶしの焦げ（黒い筋が流れ方向に走る）：1枚の中に収める
    if (smoke && R() < smoke) { x.save(); x.beginPath(); x.rect(k * TW, r * TH, TW, TH); x.clip(); const n = 14 + ((R() * 18) | 0), cx = 0.35 + R() * 0.5, cy = R(); for (let i = 0; i < n; i++) { x.fillStyle = `rgba(40,34,30,${0.05 + R() * 0.12})`; x.beginPath(); x.ellipse(k * TW + TW * (cx + (R() - 0.5) * 0.4), r * TH + TH * (cy + (R() - 0.5) * 0.6), TW * (0.008 + R() * 0.03), TH * (0.02 + R() * 0.07), (R() - 0.5) * 0.9, 0, 7); x.fill(); } x.restore(); }
    const gr = x.createLinearGradient(0, (r + 1) * TH - TH * 0.1, 0, (r + 1) * TH); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.3)');
    x.fillStyle = gr; x.fillRect(k * TW, (r + 1) * TH - TH * 0.1, TW, TH * 0.1);
    if (wave) { // 山（左 44%）に光、谷（右）に影
      const g2 = x.createLinearGradient(k * TW, 0, (k + 1) * TW, 0);
      // 谷（左 約25%）に影、山（右）のまん中に光
      g2.addColorStop(0, 'rgba(0,0,0,.24)'); g2.addColorStop(0.22, 'rgba(0,0,0,.26)'); g2.addColorStop(0.3, 'rgba(0,0,0,.06)'); g2.addColorStop(0.55, 'rgba(255,255,255,.08)'); g2.addColorStop(0.8, 'rgba(0,0,0,.04)'); g2.addColorStop(0.97, 'rgba(0,0,0,.16)'); g2.addColorStop(1, 'rgba(0,0,0,.24)');
      x.fillStyle = g2; x.fillRect(k * TW, r * TH, TW, TH);
    }
  }
  speck(x, cols * TW, rows * TH, 26000, 1.3, ['rgba(0,0,0,.05)', 'rgba(255,255,255,.04)'], R);
  return { map: tex(c, 1 / (W * cols), 1 / (g * rows)) };
}
// オメガ10 の色：日本公式の色見本の写真（research/omega10/photos）に合わせて、色ごとに描き分ける
// 1枚ごとに土の色を選び、その上に「吹き付け」（すすの黒・刷毛の筋・白いかすれ・灰色のくすみ）を霧吹きのように重ねる
const OMEGA_STYLE = {
  // ヴュートワ：クリーム・灰茶・赤茶が混ざり、黒いすすの吹き付けが斜めに走る
  vieuxtoits: { pal: [['#c9bda6', 2], ['#b8a184', 3], ['#948275', 3], ['#a65a3e', 2.6], ['#a88a74', 2], ['#7f6c60', 2]], rim: '#8d5038', soot: { p: 0.62, a: 0.11, n: [1, 3] }, wash: { p: 0.4, col: '#e3dac8', a: 0.12 } },
  // ミストラル：桃色〜肌色〜赤茶。ところどころに小さな黒いすす
  mistral: { pal: [['#cc9c7a', 3], ['#bd8763', 3], ['#d6bca0', 2], ['#b07052', 2], ['#c4a28c', 2]], rim: '#a35f43', soot: { p: 0.28, a: 0.09, n: [1, 1] } },
  // ニュアンセ パイーュ：麦わら色に、橙の刷毛の筋と白っぽいかすれ
  paille: { pal: [['#e2b565', 4], ['#dba856', 3], ['#e9c47c', 2]], rim: '#b5673a', brush: { p: 0.95, col: '#cc8a45', a: 0.2, n: [4, 8] }, wash: { p: 0.8, col: '#f3dfae', a: 0.16 } },
  // テールダデマール：黄土〜オリーブに、白い粉を吹いたような細かいかすれ。橙の瓦が混ざる
  adhemar: { pal: [['#b3905c', 4], ['#bf9c66', 3], ['#c98a63', 2], ['#a88a58', 2]], rim: '#a8603c', stipple: { p: 0.9, col: '#dccba2', a: 0.5 } },
  // ヴィエイィ ニュアンセ：橙の地に、灰茶のくすみが大きく広がる
  vieilli: { pal: [['#c96a30', 4], ['#d07a3a', 3], ['#b85c2a', 2]], rim: '#b4572a', cloud: { p: 0.92, col: '#80694f', a: 0.085, n: [2, 3] }, brush: { p: 0.5, col: '#e08a45', a: 0.18, n: [2, 5] } },
};
function texOmega(color, { W, g, seed = 41 }) {
  const st = OMEGA_STYLE[color.id] || OMEGA_STYLE.vieuxtoits;
  const cols = 8, rows = 6, TW = 192, TH = 256; const [c, x] = cvs(cols * TW, rows * TH); const R = rng(seed);
  const tot = st.pal.reduce((a, p) => a + p[1], 0);
  // 色は決めた割合どおりに必ず混ぜる（同じ色が隣り合いにくいように配る）
  const bag = []; for (const [col, w] of st.pal) for (let i = Math.round(w / tot * cols * rows * 1.05) + 1; i > 0; i--) bag.push(col);
  const RB = rng(seed + 5), last = []; const pick = () => { let i = (RB() * bag.length) | 0; for (let k = 0; k < 6 && (bag[i] === last[last.length - 1] || bag[i] === last[last.length - cols]); k++) i = (RB() * bag.length) | 0; const v = bag.splice(i, 1)[0]; last.push(v); return v; };
  const G = () => (R() + R() + R() - 1.5) / 1.5; // ほぼ正規分布（-1〜1）
  // 霧吹き：中心のまわりに、やわらかい点をたくさん打つ（rot は流れ方向からの傾き）
  const spray = (cx, cy, rx, ry, rot, col, a, n, dot) => { const cs = Math.cos(rot), sn = Math.sin(rot); for (let i = 0; i < n; i++) { const u = G() * rx, v = G() * ry, px = cx + u * cs - v * sn, py = cy + u * sn + v * cs, r = dot * (0.5 + R()); const gr = x.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, rgba(col, a * (0.4 + R() * 0.6))); gr.addColorStop(1, rgba(col, 0)); x.fillStyle = gr; x.fillRect(px - r, py - r, 2 * r, 2 * r); } };
  const rnd = ([a, b]) => a + ((R() * (b - a + 1)) | 0);
  // 吹き付け：傾いただ円の中に細かい粒を打つ。芯ほど粒が多く、ふちはまばらに消える
  const mist = (cx, cy, rx, ry, rot, col, a, n, r0, r1) => { const cs = Math.cos(rot), sn = Math.sin(rot); for (let i = 0; i < n; i++) { const u = R() * 2 - 1, v = R() * 2 - 1, d = u * u + v * v; if (d > 1 || R() > Math.pow(1 - d, 1.3)) continue; const r = r0 + R() * (r1 - r0); x.fillStyle = rgba(col, a * (0.5 + R() * 0.5)); x.beginPath(); x.arc(cx + u * rx * cs - v * ry * sn, cy + u * rx * sn + v * ry * cs, r, 0, 7); x.fill(); } };
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const X0 = k * TW, Y0 = r * TH, base = pick();
    x.save(); x.beginPath(); x.rect(X0, Y0, TW, TH); x.clip();
    x.fillStyle = shade(base, (R() - 0.5) * 0.05, 0, (R() - 0.5) * 0.01); x.fillRect(X0, Y0, TW, TH);
    // 焼きむら（1枚の中のゆるい濃淡）
    for (let i = 0; i < 4; i++) spray(X0 + R() * TW, Y0 + R() * TH, TW * 0.3, TH * 0.3, 0, R() < 0.5 ? '#000000' : '#ffffff', 0.05, 10, TW * 0.3);
    if (st.wash && R() < st.wash.p) for (let i = 0; i < 3; i++) mist(X0 + TW * (0.3 + R() * 0.7), Y0 + R() * TH, TW * 0.22, TH * 0.24, (R() - 0.5), st.wash.col, st.wash.a, 700, 2, 5);
    if (st.cloud && R() < st.cloud.p) for (let i = rnd(st.cloud.n); i > 0; i--) { const cx = X0 + TW * (0.3 + R() * 0.7), cy = Y0 + R() * TH, rot = (R() - 0.5) * 1.4; for (let q = 0; q < 3; q++) mist(cx + (R() - 0.5) * TW * 0.25, cy + (R() - 0.5) * TH * 0.25, TW * (0.16 + R() * 0.2), TH * (0.1 + R() * 0.18), rot, st.cloud.col, st.cloud.a, 1500, 2, 5); }
    if (st.brush && R() < st.brush.p) for (let i = rnd(st.brush.n); i > 0; i--) mist(X0 + TW * (0.28 + R() * 0.72), Y0 + R() * TH, TW * (0.02 + R() * 0.03), TH * (0.1 + R() * 0.2), (R() - 0.5) * 0.3, st.brush.col, st.brush.a, 500, 1.2, 3);
    if (st.stipple && R() < st.stipple.p) { const n = 500 + ((R() * 900) | 0), cy = R(); for (let i = 0; i < n; i++) { const py = Y0 + TH * (cy + G() * 0.6), px = X0 + R() * TW, w = 1 + R() * 2.4; x.fillStyle = rgba(st.stipple.col, st.stipple.a * (0.3 + R() * 0.7)); x.fillRect(px, py, w, w * (1 + R() * 2)); } }
    // すすの吹き付け：斜めに流れる細長い煙。芯は黒く、ふちは粒になって消える
    if (st.soot && R() < st.soot.p) { const rot = -0.5 + (R() - 0.5) * 0.7;
      for (let i = rnd(st.soot.n); i > 0; i--) { const cx = X0 + TW * (0.35 + R() * 0.55), cy = Y0 + TH * (0.12 + R() * 0.76), ry = TH * (0.16 + R() * 0.2), rx = TW * (0.08 + R() * 0.09), a = st.soot.a * (0.7 + R() * 0.6);
        mist(cx, cy, rx * 2.8, ry * 1.7, rot, '#4a4038', a * 0.62, 2200, 2, 6);
        for (let q = 0; q < 3; q++) { const o = (R() - 0.5) * ry * 1.2; mist(cx + Math.sin(-rot) * o + (R() - 0.5) * rx, cy + Math.cos(rot) * o, rx * (0.6 + R() * 0.7), ry * (0.35 + R() * 0.4), rot + (R() - 0.5) * 0.5, '#2a231d', a * 0.72, 1100, 1.4, 4.2); } } }
    // 谷（左 約25%）に影、山のまん中に光、右のすそに影
    const g2 = x.createLinearGradient(X0, 0, X0 + TW, 0);
    g2.addColorStop(0, 'rgba(0,0,0,.22)'); g2.addColorStop(0.22, 'rgba(0,0,0,.26)'); g2.addColorStop(0.3, 'rgba(0,0,0,.06)'); g2.addColorStop(0.55, 'rgba(255,255,255,.07)'); g2.addColorStop(0.8, 'rgba(0,0,0,.04)'); g2.addColorStop(0.97, 'rgba(0,0,0,.16)'); g2.addColorStop(1, 'rgba(0,0,0,.24)');
    x.fillStyle = g2; x.fillRect(X0, Y0, TW, TH);
    // 鼻（下端）：吹き付けがのらない赤い素地が細く見える。その上にごく薄い影
    x.fillStyle = rgba(st.rim, 0.85); x.fillRect(X0, Y0 + TH - 7, TW, 7);
    const gr = x.createLinearGradient(0, Y0 + TH * 0.9, 0, Y0 + TH); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = gr; x.fillRect(X0, Y0 + TH * 0.9, TW, TH * 0.1);
    x.restore();
  }
  speck(x, cols * TW, rows * TH, 90000, 1.4, ['rgba(0,0,0,.06)', 'rgba(255,255,255,.05)', 'rgba(60,40,30,.06)'], R);
  return { map: tex(c, 1 / (W * cols), 1 / (g * rows)) };
}
// 平板瓦：千鳥に合わせて、段ごとに半枚ずらして濃淡をつける
function texFlatTile(hex, { W, g, vary = 0.006, seed = 43, band = 0, groove = 0 }) {
  const cols = 6, rows = 6, TW = 160, TH = 128; const [c, x] = cvs(cols * TW, rows * TH); const R = rng(seed);
  x.fillStyle = hex; x.fillRect(0, 0, cols * TW, rows * TH);
  for (let r = 0; r < rows; r++) {
    const yT = (rows - 1 - r) * TH, ph = (r & 1) ? TW / 2 : 0;
    for (let k = -1; k < cols; k++) { x.fillStyle = shade(hex, (R() - 0.5) * 2 * vary); x.fillRect(k * TW + ph, yT, TW, TH); }
    const gr = x.createLinearGradient(0, yT + TH * 0.88, 0, yT + TH); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.32)');
    x.fillStyle = gr; x.fillRect(0, yT + TH * 0.88, cols * TW, TH * 0.12);
    x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(0, yT + 1, cols * TW, 2);
    if (band) for (let k = -1; k <= cols; k++) { const x0 = k * TW + ph; x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(x0 - 1, yT, 2, TH); x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(x0 + groove * TW - 1, yT, 2, TH); }
  }
  speck(x, cols * TW, rows * TH, 16000, 1.2, ['rgba(0,0,0,.035)', 'rgba(255,255,255,.035)'], R);
  return { map: tex(c, 1 / (W * cols), 1 / (g * rows)) };
}
// 太陽光ルーフ（Roof-1）の発電部。メーカーの正面図どおり：発電部 1830×350mm に、セル 2列×22段（1枚 約159×80mm）
// 絵の横＝流れ方向（1830mm）、縦＝幅（350mm）。line：セルの区切りの濃さ（ブラックはほぼ見えない、シルバーははっきり）
function texSolar(glass = '#0c0f15', line = 0.16) {
  const W = 2048, H = 392; const [c, x] = cvs(W, H);
  x.fillStyle = glass; x.fillRect(0, 0, W, H);
  const mx = W * 6 / 1830, my = H * 10 / 350, cw = (W - 2 * mx) / 22, chh = (H - 2 * my) / 2; // ふちの余白：流れ6mm・幅10mm
  const gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, 'rgba(70,95,150,.10)'); gr.addColorStop(1, 'rgba(10,20,50,0)'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 22; i++) for (let j = 0; j < 2; j++) {
    const px = mx + i * cw, py = my + j * chh;
    x.fillStyle = `rgba(150,170,215,${line * 0.22})`; x.fillRect(px + 1, py + 1.5, cw - 2, chh - 3);
    x.strokeStyle = `rgba(190,205,235,${line})`; x.lineWidth = 1.5; x.strokeRect(px + 0.75, py + 1.5, cw - 1.5, chh - 3);
    x.strokeStyle = `rgba(200,212,235,${line * 0.45})`; x.lineWidth = 1; // セルの中の細い線（幅方向に走る配線）
    for (let k = 1; k < 10; k++) { const yy = py + k * chh / 10; x.beginPath(); x.moveTo(px + 1, yy); x.lineTo(px + cw - 1, yy); x.stroke(); }
  }
  return tex(c, 1, 1);
}

// 葺き替え前の屋根（くらべる用）：色あせてコケの出たコロニアル
function texOldSlate(c, { W = 0.91, g = 0.182, seed = 61 }) {
  const cols = 4, rows = 12, TW = 256, TH = 96; const [cv, x] = cvs(cols * TW, rows * TH); const R = rng(seed); const w = cols * TW, h = rows * TH;
  for (let r = 0; r < rows; r++) { const y = (rows - 1 - r) * TH, ph = (r & 1) ? TW / 2 : 0;
    for (let k = -1; k < cols; k++) { const v = (R() - .5) * .10; const xs = k * TW + ph; const col = shade(R() < .18 ? '#8b8a7e' : R() < .3 ? '#7b7468' : c.hex, v); for (const o of [0, w]) { x.fillStyle = col; x.fillRect(xs + o, y, TW, TH); } if (R() < .10) { const px = xs + R() * TW * .7, pw = 14 + R() * 44; x.fillStyle = 'rgba(214,210,200,.55)'; x.beginPath(); x.moveTo(px, y + TH); x.lineTo(px + pw * .3, y + TH - 10 - R() * 12); x.lineTo(px + pw, y + TH); x.fill(); } } }
  // 塗膜が落ちて白っぽくなった所と、雨のすじ
  for (let i = 0; i < 260; i++) { const px = R() * w, py = R() * h, L = 40 + R() * 200, ww = 5 + R() * 26; const gr = x.createLinearGradient(0, py, 0, py + L); const d = R() < .55; gr.addColorStop(0, d ? 'rgba(200,196,184,0)' : 'rgba(36,34,30,0)'); gr.addColorStop(.4, d ? 'rgba(200,196,184,.11)' : 'rgba(36,34,30,.10)'); gr.addColorStop(1, 'rgba(120,116,104,0)'); x.fillStyle = gr; x.fillRect(px, py, ww, L); }
  // コケ：板の重なりのきわに多い
  for (let i = 0; i < 5200; i++) { const r = (R() * rows) | 0, y = (rows - 1 - r) * TH; const cx = (((R() * 9) | 0) / 9 + (R() + R() - 1) * .09) * w; const py = y + TH - Math.pow(R(), 2.2) * TH * .8; x.fillStyle = `hsla(${70 + R() * 26},${22 + R() * 18}%,${24 + R() * 20}%,${.18 + R() * .3})`; x.beginPath(); x.arc(cx, py, 1.2 + R() * 4.2, 0, 7); x.fill(); }
  for (let r = 0; r < rows; r++) { const y = (rows - 1 - r) * TH, ph = (r & 1) ? TW / 2 : 0; const gr = x.createLinearGradient(0, y + TH - 9, 0, y + TH); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.42)'); x.fillStyle = gr; x.fillRect(0, y + TH - 9, w, 9); x.fillStyle = 'rgba(0,0,0,.45)'; for (let k = 0; k <= cols; k++) x.fillRect(k * TW + ph - 1, y, 2, TH); }
  speck(x, w, h, 90000, 1.8, ['rgba(255,255,255,.07)', 'rgba(0,0,0,.08)', 'rgba(90,96,60,.07)'], R);
  return { map: tex(cv, 1 / (W * cols), 1 / (g * rows)) };
}
// 葺き替え前の屋根（くらべる用）：塗装がはげて錆びたトタン（瓦棒）
function texRust(c, { p = 0.455, seed = 67 }) {
  const cols = 6, TW = 150, w = cols * TW, h = 1024; const [cv, x] = cvs(w, h); const R = rng(seed); x.fillStyle = c.hex; x.fillRect(0, 0, w, h);
  for (let k = 0; k < cols; k++) { x.fillStyle = shade(c.hex, (R() - .5) * .07); x.fillRect(k * TW, 0, TW, h); }
  for (let i = 0; i < 90; i++) { const px = R() * w, py = R() * h, L = 100 + R() * 420, ww = 8 + R() * 40; const gr = x.createLinearGradient(0, py, 0, py + L); gr.addColorStop(0, 'rgba(210,190,175,0)'); gr.addColorStop(.4, 'rgba(210,190,175,.13)'); gr.addColorStop(1, 'rgba(210,190,175,0)'); x.fillStyle = gr; x.fillRect(px, py, ww, L); }
  const RU = ['#8a4a22', '#a35a28', '#6b3619', '#b56e35'];
  for (let i = 0; i < 74; i++) { const edge = R() < .6, k = (R() * cols) | 0, cx = edge ? k * TW + (R() < .5 ? 10 : TW - 12) + (R() - .5) * 16 : R() * w, cy = R() * h, s = 8 + Math.pow(R(), 2.4) * 60;
    for (let q = 0; q < s * 9; q++) { const a = R() * 6.283, d = Math.sqrt(R()) * s * (.6 + .4 * Math.sin(a * 3 + i)); const px = cx + Math.cos(a) * d * .55, py = cy + Math.sin(a) * d * 1.3; for (const o of [0, h, -h]) { x.fillStyle = rgba(RU[(R() * 4) | 0], .16 + R() * .3); x.beginPath(); x.arc(px, py + o, 1 + R() * 4.5, 0, 7); x.fill(); } }
    const L = s * (2 + R() * 5); const gr = x.createLinearGradient(0, cy, 0, cy + L); gr.addColorStop(0, 'rgba(122,62,26,.42)'); gr.addColorStop(1, 'rgba(122,62,26,0)'); x.fillStyle = gr; x.fillRect(cx - s * .22, cy, s * .44, L); }
  speck(x, w, h, 40000, 1.6, ['rgba(255,255,255,.05)', 'rgba(0,0,0,.07)', 'rgba(120,60,25,.10)'], R);
  return { map: tex(cv, 1 / (p * cols), 1 / 3.4) };
}

// ---------------- 画像ファイルの質感 ----------------
const fileTex = (name, rx, ry, color = true) => ({ file: name, rx, ry, color });
// 石粒のざらざら（凹凸だけ）
function granuleBump() {
  const [cb, b] = cvs(512, 512); const R = rng(77);
  b.fillStyle = '#808080'; b.fillRect(0, 0, 512, 512); speck(b, 512, 512, 60000, 1.6, ['rgba(255,255,255,.35)', 'rgba(0,0,0,.35)'], R);
  return tex(cb, 1 / 0.3, 1 / 0.3, false);
}

// ---------------- 屋根材の作り方（形・質感・役物） ----------------
// cap：棟の役物の種類（metal＝棟包み板金／shingle＝棟用シングル／round＝丸い冠瓦／stone＝石粒付きの棟カバー）
// tex(c) の戻り：{ map, bump, bumpScale, mapFile, bumpFile }（mapFile・bumpFile は画像ファイルの約束）
export const BUILD = {
  // くらべる用（葺き替え前の屋根）
  oldslate: { prof: () => lapProf({ g: 0.182, t: 0.006 }), tex: c => texOldSlate(c, {}), mat: { roughness: 0.98, metalness: 0 }, cap: 'metal', piece: 0.91, stagger: 1, vary: .22 },
  totan: { prof: () => seamProf({ p: 0.455, w: 0.045, hr: 0.034 }), tex: c => texRust(c, {}), mat: { roughness: 0.78, metalness: 0.08, env: .7 }, cap: 'metal', vary: .2, wave: .09 },
  // オークリッジ スーパー：働き143mm。質感は色見本から起こした画像（横1968×縦1001mm）
  oak: { prof: () => lapProf({ g: 0.143, t: 0.007 }), tex: c => ({ mapFile: fileTex('oak_' + c.id + '.jpg', 1 / 1.968, 1 / 1.001), bump: granuleBump(), bumpScale: 1.4 }), mat: { roughness: 0.96, metalness: 0 }, cap: 'shingle', piece: 0.985, stagger: 1 },
  // 横葺き 長尺（AT2段式）：働き340mm（12/11 社長の指定）＝170＋170mm の2段。段の高さ約8.5mm は納まり図 YT08 を計測。横の継ぎ目なし
  yoko: { prof: () => lapProf({ g: 0.17, t: 0.0085 }), tex: c => texMetalLap(c.hex, { g: 0.17, span: 2 }), mat: { roughness: 0.42, metalness: 0.32, env: 1.2 }, cap: 'metal' },
  // 横葺き 定尺：働き 横3600×葺き足225mm・段18mm・千鳥
  teishaku: { prof: () => lapProf({ g: 0.225, t: 0.018 }), tex: c => texMetalLap(c.hex, { g: 0.225, span: 3.6, joints: { L: 3.6 } }), mat: { roughness: 0.42, metalness: 0.32, env: 1.2 }, cap: 'metal', piece: 3.6, stagger: 1 },
  // 立平葺き：働き333mm・ハゼ高さ25mm
  tate: { prof: () => seamProf({ p: 0.333, w: 0.012, hr: 0.025 }), tex: c => texMetalSeam(c.hex, { p: 0.333, w: 0.012 }), mat: { roughness: 0.4, metalness: 0.34, env: 1.25 }, cap: 'metal' },
  // 瓦棒葺き：455mmピッチ
  kawarabo: { prof: () => seamProf({ p: 0.455, w: 0.045, hr: 0.034 }), tex: c => texMetalSeam(c.hex, { p: 0.455, w: 0.045 }), mat: { roughness: 0.42, metalness: 0.32, env: 1.25 }, cap: 'metal' },
  // オメガ10：働き幅245×働き長さ400mm（日本の割付図の寸法）。棟は半丸の冠瓦 Réf.702（幅245mm・働き400mm）
  omega: { prof: () => omegaProf({ W: 0.245, g: 0.4, A: 0.05 }), tex: c => texOmega(c, { W: 0.245, g: 0.4 }), mat: { roughness: 0.86, metalness: 0 }, cap: 'round', capR: 0.1225, capSeg: 0.4 },
  // ウッドピース タフロン30：有効 220×1075mm・段差15mm・木目の型押し
  tafron: { prof: () => lapProf({ g: 0.22, t: 0.015 }), tex: c => Object.assign(texMetalLap(c.hex, { g: 0.22, span: 2.15, joints: { L: 1.075 }, shadow: 0.4 }), { bumpFile: fileTex('wood_bump.jpg', 1 / 1.952, 1 / 0.464, false), bumpScale: 0.45 }), mat: { roughness: 0.52, metalness: 0.22 }, cap: 'sashi', piece: 1.075, stagger: 1 },
  // 横暖ルーフ：働き幅260mm・ちぢみ塗装
  yokodan: { prof: () => lapProf({ g: 0.26, t: 0.015 }), tex: c => texChijimi(c.hex, { g: 0.26, span: 2.96, joints: { L: 2.96 } }), mat: { roughness: 0.6, metalness: 0.18 }, cap: 'metal', piece: 2.96, stagger: 1 },
  // スーパートライ110 タイプⅠ：働き幅306×働き長さ280mm・千鳥。棟は三角冠（F1冠瓦：外形 幅270×高さ117mm・頂上の平ら 約18mm・すその立ち下がり 約47mm・働き302mm）
  tri110: { prof: () => tri110Prof({}), tex: c => texFlatTile(c.hex, { W: 0.306, g: 0.28, vary: c.vary ?? 0.006, band: 259.2 / 306, groove: 280.6 / 306 }), mat: { roughness: c => c.gloss ?? 0.38, metalness: 0.05 }, cap: 'kanmuri', capSeg2: 0.302, stagger: 1 },
  // LIXIL T・ルーフ クラシックR（施工マニュアル RT5100）：働き 1260×355mm・1枚に7山（1山180mm）・鼻の立ち下がり20mm。山の高さは図から約20mm
  // 棟は通し棟包み（斜面103mm）
  troof: { prof: () => ribProf({ W: 0.18, g: 0.355, A: 0.02, t: 0.02 }), tex: c => texStone(c.hex, { g: 0.355, tones: c.tones || [] }), mat: { roughness: 0.97, metalness: 0 }, cap: 'stone', capW: 0.103, piece: 1.26 },
  // 伊藤忠建材 スカイメタルルーフ Slate（施工説明書）：働き 1280×363mm・石割り模様の区画が5つ・鼻の立ち下がり 約10mm。同質棟カバーは斜面105mm
  sky: { prof: () => slateProf({ g: 0.363, t: 0.01 }), tex: c => texSlateStone(c.hex, { g: 0.363, tones: c.tones || [] }), mat: { roughness: 0.97, metalness: 0 }, cap: 'stone', capW: 0.105, piece: 1.28, stagger: 1 },
  // ディーズルーフィング クラシックタイル（カタログ 2025.03）：働き 1260×368mm・1枚に7山（1山180mm＝谷底約56・斜面約43・頂約37）・高さ約16mm・鼻 20〜24mm。同質棟カバーは斜面105mm
  classic: { prof: () => ribProf({ W: 0.18, g: 0.368, A: 0.016, t: 0.022 }), tex: c => texStone(c.hex, { g: 0.368, tones: c.tones || [], seed: 27 }), mat: { roughness: 0.97, metalness: 0 }, cap: 'stone', capW: 0.105, piece: 1.26 },
  // ディーズルーフィング ローマン（カタログ 2025.03）：働き 1265×395mm・1枚に5山（1山253mm＝丸い山 約145＋平らな谷 約100）・山の高さ約26mm
  // 棟は丸トリム（裾150mm・高さ92〜95mm・働き395mm）
  roman: { prof: () => steelSProf({ W: 0.253, g: 0.395, A: 0.026, t: 0.026, top: 0.573 }), tex: c => texStone(c.hex, { g: 0.395, tones: c.tones || [], seed: 29 }), mat: { roughness: 0.97, metalness: 0 }, cap: 'round', capR: 0.075, capSeg: 0.395, piece: 1.265 },
  // 太陽光ルーフ（Roof-1）：メーカーの仕様書・納まり図どおり。働き 386×1880mm（ハーフ 985）・縦ハゼキャップ 幅18.6×高さ30mm・発電部 350×1830mm（ハーフ 935）
  // 発電部のまわりの鋼板：左右 17.5mm、軒側 約20mm・棟側 約30mm（横の継ぎ目に約50mmの帯が通しで見える）。ガラス＋鋼板 t=3.6mm
  solar: { prof: () => seamProf({ p: 0.386, w: 0.0186, hr: 0.03 }), tex: c => texMetalSeam(c.hex, { p: 0.386, w: 0.0186, row: 1.88 }), mat: { roughness: 0.4, metalness: 0.4, env: 1.25 }, cap: 'metal', solar: { faces: ['front', 'right', 'left'], len: 1.88, half: 0.985, gw: 0.35, e0: 0.02, e1: 0.03 } },
};

// ---------------- 役物（棟・谷・雨押え） ----------------
function inPlaneDir(pl, a, b, inside) {
  const n = new THREE.Vector3(-pl.bx, 1, -pl.bz).normalize();
  const L = b.clone().sub(a).normalize();
  const d = new THREE.Vector3().crossVectors(n, L).normalize();
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const ins = new THREE.Vector3(inside[0], planeY(pl, inside[0], inside[1]), inside[1]);
  if (d.dot(ins.sub(mid)) < 0) d.negate();
  return { d, n };
}
const Q = (a, b, c, d) => quad(a.toArray(), b.toArray(), c.toArray(), d.toArray());
// 山形の役物（棟包み・棟用シングル）：線 a→b に、両側の面へ幅 w でかぶせる。lift＝屋根材の高さ
function ridgeBands(out, a, b, plA, inA, plB, inB, { w = 0.14, lift = 0.01, rise = 0.03, lip = true, ext = 0, lipH = 0.008, flat = 0 }) {
  const A = inPlaneDir(plA, a, b, inA), Bd = inPlaneDir(plB, a, b, inB);
  const up = A.n.clone().add(Bd.n).normalize();
  const dir = b.clone().sub(a).normalize();
  const a2 = a.clone().addScaledVector(dir, -ext), b2 = b.clone().addScaledVector(dir, ext);
  const c0 = a2.clone().addScaledVector(up, lift + rise), c1 = b2.clone().addScaledVector(up, lift + rise);
  for (const s of [A, Bd]) {
    const top0 = c0.clone().addScaledVector(s.d, flat / 2), top1 = c1.clone().addScaledVector(s.d, flat / 2);
    if (flat) out.push(fixUp(Q(c0, c1, top1, top0), up));
    const e0 = a2.clone().addScaledVector(s.d, w).addScaledVector(s.n, lift + 0.004), e1 = b2.clone().addScaledVector(s.d, w).addScaledVector(s.n, lift + 0.004);
    out.push(fixUp(Q(top0, top1, e1, e0), s.n));
    if (lip) { const f0 = a2.clone().addScaledVector(s.d, w).addScaledVector(s.n, lift + 0.004 - lipH), f1 = b2.clone().addScaledVector(s.d, w).addScaledVector(s.n, lift + 0.004 - lipH); out.push(fixUp(Q(e0, e1, f1, f0), s.d)); }
  }
}
// 三角1枚
const T3 = (a, b, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a.toArray(), ...b.toArray(), ...c.toArray()], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2)); g.computeVertexNormals(); return g; };
// 箱形の棟包み・換気棟：貫板にかぶせた板金。線 a→b、片側の幅 w、立ち上がり hgt。両端は板金でふさぐ
function ridgeBox(out, a, b, plA, inA, plB, inB, { w = 0.11, lift = 0.01, hgt = 0.02, rise = 0.035, ext = 0, ends = [1, 1] }) {
  ridgeBands(out, a, b, plA, inA, plB, inB, { w, lift: lift + hgt, rise, lip: true, lipH: hgt + 0.004 + lift * .5, ext });
  const A = inPlaneDir(plA, a, b, inA), Bd = inPlaneDir(plB, a, b, inB), up = A.n.clone().add(Bd.n).normalize(), dir = b.clone().sub(a).normalize();
  [[a.clone().addScaledVector(dir, -ext), -1], [b.clone().addScaledVector(dir, ext), 1]].forEach(([p, sg], i) => {
    if (!ends[i]) return; const want = dir.clone().multiplyScalar(sg), c = p.clone().addScaledVector(up, lift + hgt + rise);
    for (const s of [A, Bd]) { const e = p.clone().addScaledVector(s.d, w).addScaledVector(s.n, lift + hgt + 0.004), f = p.clone().addScaledVector(s.d, w).addScaledVector(s.n, 0); out.push(fixUp(T3(c, e, f), want)); out.push(fixUp(T3(c, f, p.clone()), want)); }
  });
}
// 差し棟（捨板＋剣先）：隅棟に棟包みをかぶせず、屋根材の段ごとに、山折りの板金（剣先・差し舟）を1枚ずつ差し込む
// 以前に作ったタフロン30の3D（施工の動画）と同じ納め。a＝軒先側、b＝棟側。g＝葺き足、t＝段差
function hipKensaki(out, a, b, plA, inA, plB, inB, { g, t, lift, w = 0.062, tip = 0.04, back = 0.028 }) {
  const A = inPlaneDir(plA, a, b, inA), Bd = inPlaneDir(plB, a, b, inB), up = A.n.clone().add(Bd.n).normalize();
  const dir = b.clone().sub(a), L = dir.length(); dir.normalize();
  const sl = Math.hypot(plA.bx, plA.bz), ds = g * (sl / Math.hypot(1, sl)) / dir.y;          // 隅棟の線の上での、1段の長さ
  const e = 0.006, P = s => a.clone().addScaledVector(dir, Math.min(s, L));
  for (let k = 0; k * ds < L - 0.02; k++) {
    const s0 = k * ds, s1 = Math.min(L, s0 + ds), h0 = lift + e, h1 = lift - t + e;        // 軒側は屋根材の段の上、棟側は次の段の下へもぐる
    for (const sd of [A, Bd]) {
      const cu = up.dot(sd.n), C0 = P(s0 - tip).addScaledVector(up, (h0 + 0.004) / cu), C1 = P(s1).addScaledVector(up, (h1 + 0.004) / cu);
      const E0 = P(s0 + back).addScaledVector(sd.d, w).addScaledVector(sd.n, h0), E1 = P(s1 + back).addScaledVector(sd.d, w).addScaledVector(sd.n, h1);
      out.push(fixUp(Q(C0, C1, E1, E0), sd.n));
      out.push(fixUp(Q(E0, E1, E1.clone().addScaledVector(sd.n, -e - 0.004), E0.clone().addScaledVector(sd.n, -e - 0.004)), sd.d));            // 外の端の折り下げ
      out.push(fixUp(Q(C0, E0, E0.clone().addScaledVector(sd.n, -t - e), C0.clone().addScaledVector(up, -(t + e) / cu)), dir.clone().negate())); // 剣先の小口（段差）
    }
  }
}
// 面の向きを want の向きにそろえる
function fixUp(g, want) {
  const p = g.attributes.position.array; const a = new THREE.Vector3(p[0], p[1], p[2]), b = new THREE.Vector3(p[3], p[4], p[5]), c = new THREE.Vector3(p[6], p[7], p[8]);
  const n = b.sub(a).cross(c.sub(a));
  if (n.dot(want) < 0) { for (let i = 0; i < p.length; i += 9) { for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; } } const u = g.attributes.uv.array; for (let i = 0; i < u.length; i += 6) { for (let k = 0; k < 2; k++) { const t = u[i + 2 + k]; u[i + 2 + k] = u[i + 4 + k]; u[i + 4 + k] = t; } } g.computeVertexNormals(); }
  return g;
}
// 丸い冠瓦：線 a→b に、半円の瓦を1本ずつ重ねて並べる
function ridgeRound(out, a, b, plA, inA, plB, inB, { r = 0.095, lift = 0.05, seg = 0.34, sink = 0.035 }) {
  const A = inPlaneDir(plA, a, b, inA), Bd = inPlaneDir(plB, a, b, inB);
  const up = A.n.clone().add(Bd.n).normalize();
  const dir = b.clone().sub(a); const L = dir.length(); dir.normalize();
  const side = new THREE.Vector3().crossVectors(dir, up).normalize();
  const n = Math.max(1, Math.round(L / seg)), sl = L / n, K = 9, off = Math.floor(Math.abs(a.x * 7 + a.z * 13 + b.x * 3)) % 97; // off：棟ごとに色の並びをずらす
  const pos = [], nor = [], uv = [];
  const ring = (t, rr) => { const c = a.clone().addScaledVector(dir, t).addScaledVector(up, lift - sink); const pts = []; for (let i = 0; i <= K; i++) { const th = -0.25 + (Math.PI + 0.5) * i / K; const cs = Math.cos(th), sn = Math.sin(th); pts.push([c.clone().addScaledVector(side, cs * rr).addScaledVector(up, sn * rr), side.clone().multiplyScalar(cs).addScaledVector(up, sn)]); } return pts; };
  for (let s = 0; s < n; s++) {
    const r0 = ring(s * sl, r * 1.07), r1 = ring((s + 1) * sl + 0.012, r * 0.95);
    for (let i = 0; i < K; i++) {
      const v = [[r0[i], 0, i / K], [r1[i], 1, i / K], [r1[i + 1], 1, (i + 1) / K], [r0[i], 0, i / K], [r1[i + 1], 1, (i + 1) / K], [r0[i + 1], 0, (i + 1) / K]];
      for (const [[p, nn], uu, vv] of v) { pos.push(p.x, p.y, p.z); nor.push(nn.x, nn.y, nn.z); uv.push((off + s + uu * 0.996 + 0.002) * seg, vv * 0.3); }
    }
    // 重なりの小口
    for (let i = 0; i < K; i++) { const c0 = a.clone().addScaledVector(dir, s * sl).addScaledVector(up, lift - sink); const v = [r0[i][0], r0[i + 1][0], c0]; for (const p of v) { pos.push(p.x, p.y, p.z); nor.push(-dir.x, -dir.y, -dir.z); uv.push(0, 0); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  out.push(g);
}
function valleyOn(out, a, b, plA, inA, plB, inB, w, lift) {
  for (const [pl, ins] of [[plA, inA], [plB, inB]]) {
    const { d, n } = inPlaneDir(pl, a, b, ins);
    const p0 = a.clone().addScaledVector(n, lift), p1 = b.clone().addScaledVector(n, lift);
    out.push(fixUp(Q(p0, p1, p1.clone().addScaledVector(d, w), p0.clone().addScaledVector(d, w)), n));
  }
}
const RIDGES = [ // [線, 面A, 面Aの中の点, 面B, 面Bの中の点, 種類]
  [LINES.oomune[0], PL.front, [0, 2], PL.back, [0, -2], 'main'],
  [LINES.sumimune[0], PL.front, [-2, 3], PL.left, [-5, 0], 'hip'],
  [LINES.sumimune[1], PL.back, [-2, -3], PL.left, [-5, 0], 'hip'],
  [LINES.sumimune[2], PL.back, [2, -3], PL.right, [5, 0], 'hip'],
  [LINES.sumimune[3], PL.front, [2, 3], PL.right, [5, 0], 'hip'],
  [LINES.sumimune[4], PL.geW, [-8.5, 2], PL.geS, [-3, 5], 'hip'],
  [LINES.sumimune[5], PL.geS, [-1, 5], PL.geE, [2.4, 4], 'hip'],
  [LINES.sumimune[6], PL.geW, [-8.5, 2], PL.geN, [-7, -1.8], 'hip'],
];
const VALLEYS = [];
// 壁際の雨押え（下屋が2階の壁に当たる所）と、天窓まわりの水切り。lift＝屋根材の高さ
function flashing(out, lift) {
  const L = lift, q = (a, b, c, d) => out.push(quad(a, b, c, d));
  for (const f of FACES) {
    const cx = f.poly.reduce((s, p) => s + p[0], 0) / f.poly.length, cz = f.poly.reduce((s, p) => s + p[1], 0) / f.poly.length;
    for (const [i, type] of f.edges) {
      if (type !== 'wall') continue;
      const a = f.poly[i], b = f.poly[(i + 1) % f.poly.length];
      let ix = b[1] - a[1], iz = -(b[0] - a[0]); const len = Math.hypot(ix, iz); ix /= len; iz /= len;   // 面の内側（壁から離れる向き）
      if (ix * (cx - (a[0] + b[0]) / 2) + iz * (cz - (a[1] + b[1]) / 2) < 0) { ix = -ix; iz = -iz; }
      const Y = (p, o) => planeY(f.pl, p[0] + ix * o, p[1] + iz * o) + L + 0.012, w = 0.17, o = 0.014;
      q([a[0], Y(a, 0), a[1]], [b[0], Y(b, 0), b[1]], [b[0] + ix * w, Y(b, w), b[1] + iz * w], [a[0] + ix * w, Y(a, w), a[1] + iz * w]);
      q([a[0] + ix * w, Y(a, w), a[1] + iz * w], [b[0] + ix * w, Y(b, w), b[1] + iz * w], [b[0] + ix * w, Y(b, w) - 0.012 - L * .5, b[1] + iz * w], [a[0] + ix * w, Y(a, w) - 0.012 - L * .5, a[1] + iz * w]);
      const ya = planeY(f.pl, a[0], a[1]), yb = planeY(f.pl, b[0], b[1]);
      q([a[0] + ix * o, ya, a[1] + iz * o], [b[0] + ix * o, yb, b[1] + iz * o], [b[0] + ix * o, yb + 0.2 + L, b[1] + iz * o], [a[0] + ix * o, ya + 0.2 + L, a[1] + iz * o]);
    }
  }
  // 天窓：左右と上は幅110mm、軒側は幅170mmのエプロン。屋根材の上にかぶせ、外の端は屋根材の高さの半分まで折り下げる
  const pl = PL[SKY.face], yy = (x, z, e) => planeY(pl, x, z) + L + e;
  const x0 = SKY.x0 - SKY.gap, x1 = SKY.x1 + SKY.gap, z0 = SKY.z0 - SKY.gap, z1 = SKY.z1 + SKY.gap, s = 0.11, ap = 0.17, e = 0.014, t = 0.085;
  const band = (ax, az, bx, bz, cx2, cz2, dx, dz) => q([ax, yy(ax, az, e), az], [bx, yy(bx, bz, e), bz], [cx2, yy(cx2, cz2, e), cz2], [dx, yy(dx, dz, e), dz]);
  band(x0 - s, z1 + ap, x1 + s, z1 + ap, x1 + s, z1, x0 - s, z1);            // 軒側のエプロン
  band(x0 - s, z0, x1 + s, z0, x1 + s, z0 - s, x0 - s, z0 - s);              // 棟側
  band(x0 - s, z1, x0, z1, x0, z0, x0 - s, z0); band(x1, z1, x1 + s, z1, x1 + s, z0, x1, z0);
  // 立ち上がり（枠に沿って屋根材より上へ）と、外の端の折り下げ
  const up = (ax, az, bx, bz) => q([ax, yy(ax, az, 0) - L, az], [bx, yy(bx, bz, 0) - L, bz], [bx, yy(bx, bz, t), bz], [ax, yy(ax, az, t), az]);
  up(x0, z1, x1, z1); up(x1, z1, x1, z0); up(x1, z0, x0, z0); up(x0, z0, x0, z1);
  const dn = (ax, az, bx, bz) => q([ax, yy(ax, az, e), az], [bx, yy(bx, bz, e), bz], [bx, yy(bx, bz, e) - e - L * .5, bz], [ax, yy(ax, az, e) - e - L * .5, az]);
  dn(x0 - s, z1 + ap, x1 + s, z1 + ap); dn(x1 + s, z1 + ap, x1 + s, z0 - s); dn(x1 + s, z0 - s, x0 - s, z0 - s); dn(x0 - s, z0 - s, x0 - s, z1 + ap);
}

// 軒先・ケラバの水切り（唐草）：鼻隠し・破風板の上にかぶせる
function dripEdges(out) {
  for (const f of FACES) {
    const cx = f.poly.reduce((s, p) => s + p[0], 0) / f.poly.length, cz = f.poly.reduce((s, p) => s + p[1], 0) / f.poly.length;
    for (const [i, type] of f.edges) {
      if (type === 'wall') continue;
      const a = f.poly[i], b = f.poly[(i + 1) % f.poly.length];
      let ox = b[1] - a[1], oz = -(b[0] - a[0]); const L = Math.hypot(ox, oz); ox /= L; oz /= L;
      if (ox * ((a[0] + b[0]) / 2 - cx) + oz * ((a[1] + b[1]) / 2 - cz) < 0) { ox = -ox; oz = -oz; }
      const ya = planeY(f.pl, a[0], a[1]), yb = planeY(f.pl, b[0], b[1]);
      const o = 0.016, t = 0.004, dp = 0.042;
      const A0 = [a[0], ya + t, a[1]], B0 = [b[0], yb + t, b[1]], A1 = [a[0] + ox * o, ya + t - 0.003, a[1] + oz * o], B1 = [b[0] + ox * o, yb + t - 0.003, b[1] + oz * o];
      const A2 = [A1[0], A1[1] - dp, A1[2]], B2 = [B1[0], B1[1] - dp, B1[2]];
      out.push(quad(A0, B0, B1, A1)); out.push(quad(A1, B1, B2, A2));
    }
  }
}

// ---------------- 太陽光ルーフ：パネルを、板の割り付け（働き幅×定尺）どおりに並べる ----------------
function inFace(fr, u, v, mh = 0) {
  if (!pointInPoly(u, v, fr.rpoly)) return false;
  for (const hh of fr.holes) {
    let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity;
    for (const q of hh) { a = Math.min(a, q[0]); b = Math.max(b, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[1]); }
    if (u > a - mh && u < b + mh && v > c - mh && v < d + mh) return false;
  }
  return true;
}
function solarModules(fr, prof, { len = 1.88, half = 0.985, gw = 0.35, e0 = 0.02, e1 = 0.03, m = 0.13, mh = 0.32 }) {
  const mods = []; const p = prof.p, org = prof.org(fr); let full = 0, halves = 0;
  const n0 = Math.floor((fr.umin - org) / p) - 1, n1 = Math.ceil((fr.umax - org) / p) + 1;
  const fits = (ua, ub, va, vb) => { for (let i = 0; i <= 2; i++) for (let j = 0; j <= 10; j++) if (!inFace(fr, ua + (ub - ua) * i / 2, va + (vb - va) * j / 10, mh)) return false; return true; };
  const P = new THREE.Vector3();
  const box = (u0, u1, v0, v1, h0, h1, vr) => {
    const g = new THREE.BoxGeometry(v1 - v0, h1 - h0, u1 - u0); // 箱の x＝流れ方向、z＝横
    const uvs = g.attributes.uv; for (let i = 0; i < uvs.count; i++) uvs.setX(i, uvs.getX(i) * vr);
    const mt = new THREE.Matrix4().makeBasis(fr.V, fr.N, fr.U); fr.toXYZ((u0 + u1) / 2, (v0 + v1) / 2, (h0 + h1) / 2, P); mt.setPosition(P);
    g.applyMatrix4(mt); return g;
  };
  for (let n = n0; n <= n1; n++) {
    const ua = org + n * p, ub = ua + p, uc = (ua + ub) / 2;
    for (let j = 0; fr.v0 + j * len < fr.vmax; j++) {
      const va = fr.v0 + j * len; let L = 0;
      if (fits(ua - m, ub + m, va + 0.03, va + len + m)) { L = len; full++; }
      else if (fits(ua - m, ub + m, va + 0.03, va + half + m)) { L = half; halves++; }
      if (!L) continue;
      mods.push(box(uc - gw / 2, uc + gw / 2, va + e0, va + L - e1, BASE + 0.0004, BASE + 0.0036, Math.round(22 * (L - e0 - e1) / (len - e0 - e1)) / 22));
    }
  }
  return { mods, full, halves };
}

// ---------------- 葺く順番（0＝最初、1＝最後） ----------------
// 段ぶき・瓦＝軒先から棟へ1段ずつ、段の中は左から右へ1枚ずつ。縦葺き＝左の端から1枚ずつ。どれも実際の葺き方と同じ向き
const SPAN = 4.9; // いちばん長い流れ（m）
export function orderOf(id, prof) {
  const b = BUILD[id];
  if (prof.p) return (u, v, fr) => { const n = Math.floor((u - prof.org(fr)) / prof.p); return Math.min(1, Math.max(0, ((n + 1) * prof.p + prof.org(fr) - fr.umin) / (fr.umax - fr.umin + prof.p))); };
  const g = prof.g, W = b.piece || prof.W || 0, half = b.stagger ? 1 : 0;
  return (u, v, fr) => { const row = Math.floor((v - fr.v0) / g); let k = 0;
    if (W) { const ph = fr.uc + (half && (row & 1) ? W / 2 : 0), n = Math.floor((u - ph) / W); k = Math.min(1, Math.max(0, (n * W + W + ph - fr.umin) / (fr.umax - fr.umin + W))); }
    return Math.min(1, (row * g + k * Math.max(g, .5) * .95) / (SPAN + .3)); };
}
// ---------------- 形を作る（Worker の中で動く。戻りはただの数の並び） ----------------
function mergeAny(list, ord) { // quad() などの立体（index なし）をまとめる。ord：順番（数、または何番目の立体かの関数）
  if (!list.length) return null;
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const position = new Float32Array(n * 3), normal = new Float32Array(n * 3), uv = new Float32Array(n * 2), aL = new Float32Array(n); let o = 0;
  list.forEach((g, i) => { if (!g.attributes.normal) g.computeVertexNormals(); const c = g.attributes.position.count; position.set(g.attributes.position.array, o * 3); normal.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); aL.fill(typeof ord === 'function' ? ord(i, list.length) : ord, o, o + c); o += c; });
  return { position, normal, uv, aL };
}
export function makeGeo(id) {
  const b = BUILD[id], prof = b.prof(); prof.order = orderOf(id, prof);
  const tops = [], sides = [];
  for (const fr of FRAMES) { const r = reliefFace(fr, prof); tops.push(r.top); if (r.side) sides.push(r.side); }
  const lift = prof.maxH, caps = [], valleys = [], flash = [], drip = [];
  for (const [ln, plA, inA, plB, inB, kind] of RIDGES) {
    const [a, c] = ln;
    if (b.cap === 'round') ridgeRound(caps, a, c, plA, inA, plB, inB, { r: b.capR || (kind === 'dormer' ? 0.075 : 0.1), lift, seg: b.capSeg || 0.33 });
    else if (b.cap === 'kanmuri') ridgeBands(caps, a, c, plA, inA, plB, inB, { w: kind === 'dormer' ? 0.11 : 0.135, lift: lift + 0.047, rise: 0.06, lip: true, lipH: 0.047, flat: 0.018 });
    else if (b.cap === 'shingle') ridgeBands(caps, a, c, plA, inA, plB, inB, { w: kind === 'dormer' ? 0.12 : 0.15, lift, rise: 0.02, lip: true });
    else if (b.cap === 'stone') ridgeBands(caps, a, c, plA, inA, plB, inB, { w: b.capW || 0.105, lift, rise: 0.045, lip: true });
    else if (b.cap === 'sashi' && kind === 'hip') hipKensaki(caps, a, c, plA, inA, plB, inB, { g: prof.g, t: prof.maxH - BASE, lift });
    else if (b.cap === 'sashi') {   // 大棟：まん中に換気棟、その両わきから端まで棟包み
      const dir = c.clone().sub(a), L = dir.length(), vl = Math.min(1.82, L * .5); dir.normalize(); const v0 = a.clone().addScaledVector(dir, (L - vl) / 2), v1 = a.clone().addScaledVector(dir, (L + vl) / 2);
      ridgeBox(caps, a.clone().addScaledVector(dir, -0.09), v0.clone().addScaledVector(dir, 0.03), plA, inA, plB, inB, { w: 0.105, lift, hgt: 0.024, rise: 0.03, ends: [1, 0] }); ridgeBox(caps, v1.clone().addScaledVector(dir, -0.03), c.clone().addScaledVector(dir, 0.09), plA, inA, plB, inB, { w: 0.105, lift, hgt: 0.024, rise: 0.03, ends: [0, 1] });
      ridgeBox(caps, v0, v1, plA, inA, plB, inB, { w: 0.15, lift, hgt: 0.058, rise: 0.03 });
    }
    else ridgeBox(caps, a, c, plA, inA, plB, inB, { w: kind === 'dormer' ? 0.1 : 0.118, lift, hgt: 0.02, rise: kind === 'hip' ? 0.032 : 0.04, ends: kind === 'hip' ? [1, 0] : [0, 0] });
  }
  for (const [ln, plA, inA, plB, inB] of VALLEYS) valleyOn(valleys, ln[0], ln[1], plA, inA, plB, inB, VIN + 0.03, 0.0015);
  dripEdges(drip); flashing(flash, lift);
  const out = { top: mergeSimple(tops), side: mergeSimple(sides), caps: mergeAny(caps, 1), valleys: mergeAny(valleys, 0), flash: mergeAny(flash, 1), drip: mergeAny(drip, 0), solar: null };
  if (b.solar) { // 太陽光：大屋根の3面（正面＝南・右＝東・左＝西）に割り付ける
    const sl = b.solar.faces.map(f => solarModules(FR[f], prof, b.solar));
    out.solar = mergeAny(sl.flatMap(q => q.mods).map(g => g.toNonIndexed()), (i, n) => .5 + .5 * i / n); out.panels = sl.map(q => [q.full, q.halves]);
  }
  return out;
}
export function makeTex(id, color) {
  const t = BUILD[id].tex(color); if (BUILD[id].solar) t.panel = texSolar(color.glass || '#0f1a30', color.cell ?? 0.16);
  return t;
}
