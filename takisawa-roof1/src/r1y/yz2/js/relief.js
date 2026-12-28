// 屋根の面に、屋根材の形（段差・山・ハゼ・瓦の波）を本当の凹凸で作る
// 面の上の座標：u＝軒と平行（m）、v＝軒から棟へ登る向き（屋根面に沿った長さ・m）、h＝面からの高さ（m）
import { THREE } from './common.js';

// 面ごとの座標の決まり
export function faceFrame(f) {
  const pl = f.pl, gx = pl.bx, gz = pl.bz;
  const gl = Math.hypot(gx, gz) || 1, k = Math.sqrt(1 + gx * gx + gz * gz);
  const ux = gx / gl, uz = gz / gl;
  const U = new THREE.Vector3(-uz, 0, ux);
  const V = new THREE.Vector3(ux / k, gl / k, uz / k);
  const N = new THREE.Vector3(-gx, 1, -gz).divideScalar(k);
  const toUV = (x, z) => [x * -uz + z * ux, (x * ux + z * uz) * k];
  const toXYZ = (u, v, h, out) => {
    const s = v / k, x = u * -uz + s * ux, z = u * ux + s * uz, y = pl.a + gx * x + gz * z;
    return out.set(x + N.x * h, y + N.y * h, z + N.z * h);
  };
  const poly = f.poly.map(p => toUV(p[0], p[1]));
  const holes = (f.holes || []).map(hh => hh.map(p => toUV(p[0], p[1])));
  let umin = Infinity, umax = -Infinity, vmin = Infinity, vmax = -Infinity;
  for (const p of poly) { umin = Math.min(umin, p[0]); umax = Math.max(umax, p[0]); vmin = Math.min(vmin, p[1]); vmax = Math.max(vmax, p[1]); }
  // 軒先の辺（v がいちばん小さい辺）の真ん中を、割り付けの中心にする
  let uc = (umin + umax) / 2, best = -1;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    if (Math.abs(a[1] - vmin) < 1e-3 && Math.abs(b[1] - vmin) < 1e-3) { const L = Math.abs(b[0] - a[0]); if (L > best) { best = L; uc = (a[0] + b[0]) / 2; } }
  }
  // rpoly・rholes：屋根材を葺く範囲（谷のきわは roof.js が少し切り下げる）
  return { id: f.id, face: f, U, V, N, k, toUV, toXYZ, poly, holes, rpoly: poly, rholes: holes, umin, umax, vmin, vmax, uc, v0: vmin, slope: gl };
}

// 多角形の決まった辺だけを、面の内側へ d[i] だけずらす（i 番目の辺＝点 i → 点 i+1）。穴は hole=true
export function insetEdges(poly, d, hole = false) {
  const n = poly.length; let area = 0;
  for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sgn = (area > 0 ? 1 : -1) * (hole ? -1 : 1); // 反時計回りなら左が内側
  const lines = [];
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n]; const ex = b[0] - a[0], ey = b[1] - a[1], L = Math.hypot(ex, ey) || 1;
    const nx = -ey / L * sgn, ny = ex / L * sgn;
    lines.push({ px: a[0] + nx * d[i], py: a[1] + ny * d[i], ex: ex / L, ey: ey / L });
  }
  const out = [];
  for (let i = 0; i < n; i++) {
    const A = lines[(i - 1 + n) % n], B = lines[i];
    const den = A.ex * B.ey - A.ey * B.ex;
    if (Math.abs(den) < 1e-6) { out.push([B.px, B.py]); continue; }
    const t = ((B.px - A.px) * B.ey - (B.py - A.py) * B.ex) / den;
    out.push([A.px + A.ex * t, A.py + A.ey * t]);
  }
  return out;
}

// origin から pitch ごとの線（offs＝1ピッチの中の位置の一覧）を [min,max] の中に並べる
export function gridLines(min, max, origin, pitch, offs = [0]) {
  const out = [min, max];
  const n0 = Math.floor((min - origin) / pitch) - 1, n1 = Math.ceil((max - origin) / pitch) + 1;
  for (let n = n0; n <= n1; n++) for (const o of offs) { const x = origin + n * pitch + o; if (x > min + 1e-5 && x < max - 1e-5) out.push(x); }
  out.sort((a, b) => a - b);
  const r = [out[0]];
  for (let i = 1; i < out.length; i++) if (out[i] - r[r.length - 1] > 1e-5) r.push(out[i]);
  return r;
}

function clipAxis(pts, ax, val, keepGreater) {
  const out = []; const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const da = keepGreater ? a[ax] - val : val - a[ax], db = keepGreater ? b[ax] - val : val - b[ax];
    if (da >= 0) out.push(a);
    if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}
function lowerBound(arr, x) { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] < x) lo = m + 1; else hi = m; } return lo; }

// 面 1枚ぶんの凹凸の立体を作る。prof：{ grid(fr)→{us,vs}, h(u,v,fr)→高さ, skirt:端の立ち上がりを作るか }
// 戻り：{ top: 表の面の立体, side: 端（軒先・ケラバの小口）の立体 }
export function reliefFace(fr, prof) {
  const { us, vs } = prof.grid(fr);
  const all = fr.rpoly.concat(...fr.rholes);
  const c2 = fr.rpoly.map(p => new THREE.Vector2(p[0], p[1])), h2 = fr.rholes.map(hh => hh.map(p => new THREE.Vector2(p[0], p[1])));
  const tris = THREE.ShapeUtils.triangulateShape(c2, h2);
  // 輪郭の辺（面の端）かどうか
  const rings = [fr.rpoly.length, ...fr.rholes.map(hh => hh.length)];
  const ringOf = []; { let o = 0; rings.forEach((n, ri) => { for (let i = 0; i < n; i++) ringOf.push([ri, i, n, o]); o += n; }); }
  const isBoundary = (i, j) => { const a = ringOf[i], b = ringOf[j]; if (a[0] !== b[0]) return false; const d = Math.abs(a[1] - b[1]); return d === 1 || d === a[2] - 1; };
  const pos = [], nor = [], uv = [], spos = [], snor = [], suv = [], ord = [], sord = [];
  const order = prof.order || (() => 0);
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), R = new THREE.Vector3(), nrm = new THREE.Vector3();
  const hfn = (u, v) => prof.h(u, v, fr);
  const E = 1e-5;
  const vert = (p, cu, cv, du, dv) => {
    // セルの内側へ少し寄せた位置で高さと傾きを読む（段差の線の上で、どちら側かをはっきりさせる）
    const su = cu >= p[0] ? 1 : -1, sv = cv >= p[1] ? 1 : -1;
    const u = p[0] + su * E, v = p[1] + sv * E;
    const h = hfn(u, v);
    const eu = Math.min(0.002, du * 0.25), ev = Math.min(0.002, dv * 0.25);
    const hu = (hfn(u + su * eu, v) - h) / (su * eu), hv = (hfn(u, v + sv * ev) - h) / (sv * ev);
    return [p[0], p[1], h, hu, hv];
  };
  const push = (a) => {
    fr.toXYZ(a[0], a[1], a[2], P); pos.push(P.x, P.y, P.z);
    nrm.copy(fr.N).addScaledVector(fr.U, -a[3]).addScaledVector(fr.V, -a[4]).normalize(); nor.push(nrm.x, nrm.y, nrm.z);
    uv.push(a[0] - fr.uc, a[1] - fr.v0); ord.push(curOrd);
  };
  let curOrd = 0;
  for (const t of tris) {
    const T = t.map(i => all[i]);
    let u0 = Math.min(T[0][0], T[1][0], T[2][0]), u1 = Math.max(T[0][0], T[1][0], T[2][0]);
    let v0 = Math.min(T[0][1], T[1][1], T[2][1]), v1 = Math.max(T[0][1], T[1][1], T[2][1]);
    const bEdges = [];
    for (let e = 0; e < 3; e++) if (isBoundary(t[e], t[(e + 1) % 3])) bEdges.push([T[e], T[(e + 1) % 3]]);
    const i0 = Math.max(0, lowerBound(us, u0) - 1), i1 = Math.min(us.length - 2, lowerBound(us, u1));
    const j0 = Math.max(0, lowerBound(vs, v0) - 1), j1 = Math.min(vs.length - 2, lowerBound(vs, v1));
    for (let j = j0; j <= j1; j++) {
      const va = vs[j], vb = vs[j + 1]; if (vb <= v0 || va >= v1) continue;
      let row = clipAxis(T, 1, va, true); if (row.length < 3) continue;
      row = clipAxis(row, 1, vb, false); if (row.length < 3) continue;
      for (let i = i0; i <= i1; i++) {
        const ua = us[i], ub = us[i + 1]; if (ub <= u0 || ua >= u1) continue;
        let c = clipAxis(row, 0, ua, true); if (c.length < 3) continue;
        c = clipAxis(c, 0, ub, false); if (c.length < 3) continue;
        const cu = (ua + ub) / 2, cv = (va + vb) / 2, du = ub - ua, dv = vb - va;
        const vv = c.map(p => vert(p, cu, cv, du, dv)); const od = order(cu, cv, fr);
        // 向きをそろえる（表が外）
        let area = 0; for (let q = 0; q < c.length; q++) { const a = c[q], b = c[(q + 1) % c.length]; area += a[0] * b[1] - b[0] * a[1]; }
        if (Math.abs(area) < 1e-9) continue;
        curOrd = od; const ccw = area > 0; // (u,v,n) は右手系：u×v＝n になるので、uv で反時計回りが表
        for (let q = 1; q < vv.length - 1; q++) { if (ccw) { push(vv[0]); push(vv[q]); push(vv[q + 1]); } else { push(vv[0]); push(vv[q + 1]); push(vv[q]); } }
        // 面の端：小口をふさぐ
        if (prof.skirt !== false && bEdges.length) {
          for (let q = 0; q < c.length; q++) {
            const a = c[q], b = c[(q + 1) % c.length];
            for (const [ea, eb] of bEdges) {
              const ex = eb[0] - ea[0], ey = eb[1] - ea[1], el = Math.hypot(ex, ey);
              const d1 = Math.abs((a[0] - ea[0]) * ey - (a[1] - ea[1]) * ex) / el, d2 = Math.abs((b[0] - ea[0]) * ey - (b[1] - ea[1]) * ex) / el;
              if (d1 > 1e-6 || d2 > 1e-6) continue;
              const ha = vv[q][2], hb = vv[(q + 1) % c.length][2];
              if (ha < 0.004 && hb < 0.004) continue;
              fr.toXYZ(a[0], a[1], ha, P); fr.toXYZ(b[0], b[1], hb, Q);
              const A0 = fr.toXYZ(a[0], a[1], -0.004, new THREE.Vector3()), B0 = fr.toXYZ(b[0], b[1], -0.004, new THREE.Vector3());
              // 外向き：面の中心と反対側
              R.copy(Q).sub(P); nrm.crossVectors(R, fr.N).normalize();
              const mid = fr.toXYZ(cu, cv, 0, new THREE.Vector3()); const out = P.clone().add(Q).multiplyScalar(0.5).sub(mid);
              let flip = false; if (nrm.dot(out) < 0) { nrm.negate(); flip = true; }
              const quad = flip ? [P, A0, B0, P, B0, Q] : [P, B0, A0, P, Q, B0];
              const hs = flip ? [ha, 0, 0, ha, 0, hb] : [ha, 0, 0, ha, hb, 0];
              const ss = flip ? [0, 0, 1, 0, 1, 1] : [0, 1, 0, 0, 1, 1];
              const L = P.distanceTo(Q);
              quad.forEach((p, qi) => { spos.push(p.x, p.y, p.z); snor.push(nrm.x, nrm.y, nrm.z); suv.push(ss[qi] * L, hs[qi]); sord.push(od); });
            }
          }
        }
      }
    }
  }
  const mk = (p, n, t, o) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setAttribute('aL', new THREE.Float32BufferAttribute(o, 1)); return g; };
  return { top: mk(pos, nor, uv, ord), side: spos.length ? mk(spos, snor, suv, sord) : null };
}

// 立体をまとめる（位置・法線・UV がそろっている前提）
export function mergeSimple(list) {
  list = list.filter(Boolean); if (!list.length) return null;
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const out = { position: new Float32Array(n * 3), normal: new Float32Array(n * 3), uv: new Float32Array(n * 2), aL: new Float32Array(n) }; let o = 0;
  for (const g of list) { for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2], ['aL', 1]]) out[k].set(g.attributes[k].array, o * s); o += g.attributes.position.count; g.dispose(); }
  return out;
}
