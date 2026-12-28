// カメラの操作：指になめらかについてきて、離すと少しすべって止まる
import { THREE, reduceMotion } from './common.js';
const D2R = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = k => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export class Cam {
  constructor(cam, dom, { minR = 5, maxR = 40, minPh = 8, maxPh = 84 } = {}) {
    Object.assign(this, { cam, dom, minR, maxR, minPh: minPh * D2R, maxPh: maxPh * D2R });
    this.s = { t: new THREE.Vector3(), r: 20, th: 0, ph: 1, sh: 0 }; this.g = { t: new THREE.Vector3(), r: 20, th: 0, ph: 1, sh: 0 };
    this.v = { th: 0, ph: 0 }; this.fly = null; this.on = {}; this.ptr = new Map(); this.drag = null; this.pinch = null; this.aspect = 1.6; this.moved = 0; this.tapT = 0;
    dom.style.touchAction = 'pan-y';
    const L = (n, f, o) => dom.addEventListener(n, f, o);
    L('pointerdown', e => this.down(e)); L('pointermove', e => this.move(e)); for (const n of ['pointerup', 'pointercancel']) L(n, e => this.up(e, n)); L('lostpointercapture', e => this.up(e, 'lost'));
    L('wheel', e => { if (!e.ctrlKey && !e.metaKey) { if (this.on.wheelHint) this.on.wheelHint(); return; } e.preventDefault(); this.zoom(Math.exp(clamp(e.deltaY, -60, 60) * .006)); }, { passive: false });
    L('keydown', e => { const k = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key]; if (k) { e.preventDefault(); this.user(); this.g.th += k[0] * D2R; this.g.ph = clamp(this.g.ph + k[1] * D2R, this.minPh, this.maxPh); } else if (e.key === '+' || e.key === '=') this.zoom(.85); else if (e.key === '-') this.zoom(1.18); });
  }
  user() { if (this.fly) { this.fly = null; Object.assign(this.g, { r: this.s.r, th: this.s.th, ph: this.s.ph, sh: this.s.sh }); this.g.t.copy(this.s.t); } if (this.on.user) this.on.user(); }
  down(e) {
    if (e.button) return; this.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.moved = 0; this.v.th = this.v.ph = 0;
    if (this.ptr.size === 1) { this.drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, lock: e.pointerType === 'mouse' }; if (e.pointerType === 'mouse') try { this.dom.setPointerCapture(e.pointerId); } catch (_) {} if (this.fly) this.user(); }
    else if (this.ptr.size === 2) { const [a, b] = [...this.ptr.values()]; this.user(); this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), r: this.g.r, x: (a.x + b.x) / 2, th: this.g.th }; this.drag = null; }
  }
  move(e) {
    if (!this.ptr.has(e.pointerId)) return; this.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pinch && this.ptr.size === 2) { const [a, b] = [...this.ptr.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); this.g.r = clamp(this.pinch.r * this.pinch.d / Math.max(d, 1), this.minR, this.maxR); this.g.th = this.pinch.th - ((a.x + b.x) / 2 - this.pinch.x) * this.k(); this.moved = 99; return; }
    const D = this.drag; if (!D) return; const dx = e.clientX - D.x, dy = e.clientY - D.y;
    if (!D.lock) { if (Math.abs(dx) + Math.abs(dy) < 5) return; if (Math.abs(dx) < Math.abs(dy) * .9) { this.drag = null; return; } D.lock = true; D.x = e.clientX; D.y = e.clientY; D.t = e.timeStamp; try { this.dom.setPointerCapture(e.pointerId); } catch (_) {} this.moved = 6; this.user(); return; }
    if (!dx && !dy) return; const k = this.k(), dt = Math.max(1, e.timeStamp - D.t) / 1000; D.x = e.clientX; D.y = e.clientY; D.t = e.timeStamp;
    const was = this.moved; this.moved += Math.abs(dx) + Math.abs(dy); if (was <= 4 && this.moved > 4) this.user(); if (this.moved <= 4) return;
    const a = -dx * k, b = -dy * k * .75; this.g.th += a; this.g.ph = clamp(this.g.ph + b, this.minPh, this.maxPh);
    const f = Math.min(1, dt * 18); this.v.th += (a / dt - this.v.th) * f; this.v.ph += (b / dt - this.v.ph) * f;
  }
  k() { return 2.9 / Math.max(260, this.dom.clientWidth) * clamp(this.s.r / 22, .32, 1); } // 近いほどゆっくり回す
  up(e, n) {
    if (!this.ptr.has(e.pointerId)) return; this.ptr.delete(e.pointerId); if (this.ptr.size < 2) this.pinch = null; const D = this.drag; if (this.ptr.size) return; this.drag = null;
    if (!D) return; if (D.lock && this.moved > 6 && e.timeStamp - D.t < 70 && !reduceMotion) { const m = 3.2; this.v.th = clamp(this.v.th, -m, m); this.v.ph = clamp(this.v.ph, -m, m) * .4; } else this.v.th = this.v.ph = 0;
    if (n === 'pointerup' && this.moved <= 4 && Math.abs(e.clientX - D.x0) + Math.abs(e.clientY - D.y0) < 8) { const now = e.timeStamp; if (now - this.tapT < 320) { this.tapT = 0; if (this.on.tap2) this.on.tap2(e); } else { this.tapT = now; if (this.on.tap) this.on.tap(e); } }
  }
  zoom(f) { this.user(); this.g.r = clamp(this.g.r * f, this.minR, this.maxR); }
  to(v, dur = 1.35) {
    const from = { t: this.s.t.clone(), r: this.s.r, th: this.s.th, ph: this.s.ph, sh: this.s.sh }, to = { t: new THREE.Vector3(...v.t), r: v.r, th: v.th * D2R, ph: v.ph * D2R, sh: v.sh || 0 };
    let d = to.th - from.th; d = ((d + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; to.th = from.th + d; this.v.th = this.v.ph = 0;
    this.fly = { from, to, t: 0, dur: reduceMotion ? .001 : dur }; Object.assign(this.g, { r: to.r, th: to.th, ph: to.ph, sh: to.sh }); this.g.t.copy(to.t);
  }
  set(v) { this.fly = null; for (const q of [this.s, this.g]) { q.t.set(...v.t); q.r = v.r; q.th = v.th * D2R; q.ph = v.ph * D2R; q.sh = v.sh || 0; } this.apply(); }
  // 戻り：動いているか
  update(dt) {
    const s = this.s, g = this.g;
    if (this.fly) { const f = this.fly; f.t += dt; const k = Math.min(1, f.t / f.dur), e = ease(k); s.t.lerpVectors(f.from.t, f.to.t, e); for (const q of ['th', 'ph', 'sh']) s[q] = f.from[q] + (f.to[q] - f.from[q]) * e; s.r = Math.exp(Math.log(f.from.r) + Math.log(f.to.r / f.from.r) * e); if (k >= 1) this.fly = null; this.apply(); return true; }
    if (!this.drag && (this.v.th || this.v.ph)) { g.th += this.v.th * dt; g.ph = clamp(g.ph + this.v.ph * dt, this.minPh, this.maxPh); const q = Math.exp(-dt * 3.4); this.v.th *= q; this.v.ph *= q; if (Math.abs(this.v.th) < .012) this.v.th = this.v.ph = 0; }
    const a = 1 - Math.exp(-dt * (this.drag ? 22 : 9)); s.t.lerp(g.t, a); let m = s.t.distanceTo(g.t); for (const q of ['r', 'th', 'ph', 'sh']) { const d = g[q] - s[q]; s[q] += d * a; m += Math.abs(d) * (q === 'r' ? .1 : 1); }
    if (m < 2e-4) { s.t.copy(g.t); Object.assign(s, { r: g.r, th: g.th, ph: g.ph, sh: g.sh }); }
    this.apply(); return m >= 2e-4 || !!this.v.th;
  }
  apply() { const s = this.s, q = Math.sin(s.ph), r = s.r * Math.pow(Math.max(1, 1.6 / this.aspect), .62); this.cam.position.set(s.t.x + r * q * Math.sin(s.th), Math.max(.5, s.t.y + r * Math.cos(s.ph)), s.t.z + r * q * Math.cos(s.th)); this.cam.lookAt(s.t); }
  view() { const s = this.s; return { t: s.t.toArray().map(v => +v.toFixed(2)), r: +s.r.toFixed(2), th: +(s.th / D2R).toFixed(1), ph: +(s.ph / D2R).toFixed(1), sh: +s.sh.toFixed(3) }; }
}
