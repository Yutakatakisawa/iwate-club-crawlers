/* 大翔興業（taishoukougyou.com）3Dロゴ  ts3d.js
   2026-12-31 作り直し。正式ロゴ（カーポートの下の TS）を部品ごとに立体にして、くるくる回す。色は白黒だけ。
   使い方： <span data-ts3d="head|foot|page"><img src="止め絵" alt=""></span>
     head … ヘッダー（回り続ける・乗せると速く）  foot … フッター（同じ。手でも回せる）
     page … 各ページに1つ（見えたら工事の順に組み上がる → 回る。手で回せる・押すともう一度組み上がる）
     data-ts3d-tone="light"（白い背景用：黒いロゴ）/"dark"（濃い背景用：白いロゴ）を付けた枠だけ動かす。付いていない古い枠は平らな画像のまま
     ヘッダーは <img data-ts3d-cover>、フッターは .co__logo の中のロゴ画像に自動で重なる。各ページの1つは、欄と欄のあいだの空いた帯をさがして自動で置く
   決まり：外の部品（three.js など）は使わない。画面の外・別タブでは止まる。WebGL が無い・「動きを減らす」の人には止め絵のまま。
   直すときは src/ts3d.src.js を直して tools/build.sh（ts3d.js は自動で作られる） */
(function () {
  'use strict';
  var W = window, d = document;
  if (W.__ts3d) return; W.__ts3d = 1;
  var HOST = 'https://daisho-logo3d.vercel.app/', DATA = '/*DATA*/';
  var REDUCE = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------- 形 */
  var geo = null;
  function build() {
    if (geo) return geo;
    var s = atob(DATA), n = s.length, u8 = new Uint8Array(n), i;
    for (i = 0; i < n; i++) u8[i] = s.charCodeAt(i);
    var a = new Int16Array(u8.buffer), V = [], I = [], q = 1, end = (a[0] & 65535) + 1, nv = 0;
    function v(x, y, z, nx, ny, nz, m) { V.push(x, y, z, nx, ny, nz, m[0], m[1], m[2], m[3]); return nv++; }
    while (q < end) {
      var np = a[q], nt = a[q + 1], z0 = a[q + 2] / 10, h = a[q + 3] / 10, b = a[q + 4] / 10, col = a[q + 5], ent = a[q + 6], ord = a[q + 7] / 10, P = [], T = [], j, k;
      q += 8;
      for (i = 0; i < np; i++) { P.push([a[q] / 20, a[q + 1] / 20]); q += 2; }
      for (i = 0; i < nt * 3; i++) T.push(a[q++]);
      var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      P.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
      var m = [(x0 + x1) / 2, ent === 1 ? y0 : (y0 + y1) / 2, ord, ent + 4 * col], E = [], N = [], M = [];
      for (i = 0; i < np; i++) { var A = P[i], B = P[(i + 1) % np], ex = B[0] - A[0], ey = B[1] - A[1], l = Math.hypot(ex, ey) || 1; E.push([ey / l, -ex / l]); }
      for (i = 0; i < np; i++) {
        var e0 = E[(i + np - 1) % np], e1 = E[i], c = e0[0] * e1[0] + e0[1] * e1[1], sx = e0[0] + e1[0], sy = e0[1] + e1[1], f = 1 / Math.max(.32, 1 + c), sl = Math.hypot(sx, sy) || 1;
        M.push([sx * f, sy * f]); N.push(c > .76 ? [sx / sl, sy / sl] : null);
      }
      /* 前と後ろの面（角の丸みのぶん内側） */
      [1, -1].forEach(function (g) {
        var o = nv;
        for (i = 0; i < np; i++) v(P[i][0] - M[i][0] * b, P[i][1] - M[i][1] * b, z0 + g * h, 0, 0, g, m);
        for (i = 0; i < T.length; i += 3) I.push(o + T[i], o + T[i + 1], o + T[i + 2]);
      });
      /* 横の面と、丸めた角 */
      var R = [[b, h, 1], [b * .29, h - b * .29, .7071], [0, h - b, 0], [0, b - h, 0], [b * .29, b * .29 - h, -.7071], [b, -h, -1]];
      for (i = 0; i < np; i++) {
        j = (i + 1) % np; var na = N[i] || E[i], nb = N[j] || E[i], o = nv;
        for (k = 0; k < 6; k++) {
          var r = R[k], w = Math.sqrt(1 - r[2] * r[2]);
          v(P[i][0] - M[i][0] * r[0], P[i][1] - M[i][1] * r[0], z0 + r[1], na[0] * w, na[1] * w, r[2], m);
          v(P[j][0] - M[j][0] * r[0], P[j][1] - M[j][1] * r[0], z0 + r[1], nb[0] * w, nb[1] * w, r[2], m);
        }
        for (k = 0; k < 10; k += 2) I.push(o + k, o + k + 1, o + k + 2, o + k + 1, o + k + 3, o + k + 2);
      }
    }
    return geo = { v: new Float32Array(V), i: new Uint16Array(I), n: I.length, nv: nv };
  }

  /* ---------------------------------------------------------------- 光と色 */
  var VS = 'attribute vec3 p,n;attribute vec4 m;uniform mat3 R;uniform vec4 C;uniform float T,F;varying vec3 N,Q;varying vec2 O;varying float K,H;' +
    'void main(){float k=floor(m.w/4.),e=m.w-4.*k,t=clamp((T-m.z*.036)/(k==1.?.85:.62),0.,1.),u=1.-t;vec3 q=p,o=n;K=k;O=p.xy;' +
    'float s=1.-u*u*u*(1.-t*1.9);' +                                       /* 少し行きすぎて止まる */
    'if(e<.5){float g=smoothstep(0.,.3,t);q.xy=mix(m.xy,q.xy,g);q.z*=g;q.y+=(1.-s)*(k==1.?230.:150.);}' +
    'else if(e<1.5){q.y=mix(m.y,q.y,s);q.xz*=vec2(1.,step(.001,t));if(t<=0.)q.x=m.x;}' +
    'else{q=mix(vec3(m.xy,q.z*.0),q,s);}' +
    'if(k==1.&&F<0.){q.x=-16.-q.x;o.x=-o.x;}' +                            /* 裏に回ったとき、TS だけ左右を入れ替えて、裏からも TS と読めるようにする */
    'H=abs(o.z);q=R*q;N=R*o;Q=q;gl_Position=vec4(q.x*C.x,q.y*C.y+C.w*(C.z-q.z),(-q.z)*.9,C.z-q.z);}';
  var FS = 'precision highp float;varying vec3 N,Q;varying vec2 O;varying float K,H;uniform vec4 C;uniform float D;' +
    'float bx(float v,float c,float w,float s){return smoothstep(w+s,w-s,abs(v-c));}' +
    'float env(vec3 r){float a=atan(r.x,r.z),e=r.y;' +                     /* 撮影スタジオの照明：上の大きな面光源・左右の細長い光・足元の照り返し */
    'return .05+.16*smoothstep(-.5,1.,e)+1.7*bx(e,.90,.16,.12)' +
    '+2.6*bx(a,-.80,.13,.07)*bx(e,.10,.70,.25)+1.1*bx(a,-.46,.035,.03)*bx(e,.10,.70,.25)' +
    '+1.8*bx(a,.95,.09,.06)*bx(e,.10,.70,.25)+.8*bx(a,2.5,.5,.3)*bx(e,.2,.6,.3)+.22*bx(e,-.6,.25,.3);}' +
    'void main(){vec3 n=normalize(N),v=normalize(vec3(0.,0.,C.z)-Q);if(dot(n,v)<0.)n=-n;' +
    'float ts=step(.5,K)*step(K,1.5),sd=1.-smoothstep(.35,.95,H);' +       /* ts=TSの文字  sd=厚みの面（正面は0） */
    'n=normalize(n+vec3(Q.x*.0007,Q.y*.0009,0.)*(1.-sd));' +              /* 正面をほんの少しふくらませて、光がすべるように */
    'float nv=max(dot(n,v),0.),l=env(reflect(-v,n)),f=pow(1.-nv,5.),g;' +
    'float df=max(dot(n,normalize(vec3(-.5,.72,.55))),0.),sk=.5+.5*n.y;' +
    'if(D>.5){' +                                                          /* 濃い背景用：正面は白、厚みはグレー */
    'float w=mix(mix(.62,1.08,ts)*(.62+.42*df+.12*sk),mix(.105,.075,ts)*(.12+1.9*df+.5*sk),sd);' +
    'g=w+l*mix(.05,mix(.12,.15,ts),sd)*(1.+3.*f);' +
    '}else{' +                                                             /* 白い背景用：正面は黒、厚みは銀 */
    'float w=mix(mix(.007,.002,ts),mix(.045,.21,ts)*(.22+1.8*df+.5*sk),sd);' +
    'g=w+l*mix(mix(.018,.040,ts),mix(.10,.24,ts),sd)*(1.+6.*f);' +
    '}g=pow(clamp(g/(1.+g*.06),0.,1.),.4545);gl_FragColor=vec4(vec3(g),1.);}';

  function gl0(c) {
    var o = { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power', preserveDrawingBuffer: !!W.__ts3dKeep };
    try { return c.getContext('webgl', o) || c.getContext('experimental-webgl', o); } catch (e) { return null; }
  }
  function sh(g, t, s) { var o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }

  /* ---------------------------------------------------------------- 1つぶん */
  function Logo(el) {
    var self = this, mode = el.getAttribute('data-ts3d'); if (mode === 'mini') mode = 'head'; if (mode === 'show') mode = 'page';
    this.el = el; this.mode = mode; this.a = 0; this.v = 0; this.t = mode === 'page' ? 0 : 9; this.on = false; this.vis = false; this.last = 0; this.drag = null; this.pit = 0; this.pitT = 0;
    this.dark = (el.getAttribute('data-ts3d-tone') || 'dark') === 'dark';
    var c = this.c = d.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;touch-action:pan-y;-webkit-tap-highlight-color:transparent';
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.appendChild(c);
    c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); self.dead = 1; self.show(false); });
    c.addEventListener('webglcontextrestored', function () { self.dead = 0; if (self.init()) self.kick(); });
    if (W.ResizeObserver) new ResizeObserver(function () { self.size(); self.kick(); }).observe(el);
    if (W.IntersectionObserver) new IntersectionObserver(function (es) { self.vis = es[es.length - 1].isIntersecting; self.kick(); }, { threshold: mode === 'page' ? .35 : 0 }).observe(el);
    else this.vis = true;
    d.addEventListener('visibilitychange', function () { self.kick(); });
    this.hands(); this.size(); this.kick();
  }
  Logo.prototype.init = function () {
    var g = this.g = gl0(this.c); if (!g) return false;
    var o = build(), p = g.createProgram(), U = this.u = {}; if (o.nv > 65535) return false;
    g.attachShader(p, sh(g, g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g, g.FRAGMENT_SHADER, FS)); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) { if (W.console) console.warn('ts3d', g.getProgramInfoLog(p)); return false; }
    g.useProgram(p); ['R', 'C', 'T', 'F', 'D'].forEach(function (k) { U[k] = g.getUniformLocation(p, k); });
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, o.v, g.STATIC_DRAW);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, o.i, g.STATIC_DRAW);
    [['p', 3, 0], ['n', 3, 12], ['m', 4, 24]].forEach(function (k) { var l = g.getAttribLocation(p, k[0]); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, k[1], g.FLOAT, false, 40, k[2]); });
    g.enable(g.DEPTH_TEST); g.clearColor(0, 0, 0, 0); this.n = o.n; return true;
  };
  Logo.prototype.size = function () {
    var r = this.c.getBoundingClientRect(), w = r.width, h = r.height; if (!w || !h) return;
    var k = Math.min(W.devicePixelRatio || 1, 3); if (w < 140) k = Math.max(k, 2); while (w * k > 1100) k *= .8;
    this.w = w; this.h = h; this.c.width = Math.round(w * k); this.c.height = Math.round(h * k);
  };
  Logo.prototype.draw = function () {
    var g = this.g, w = this.w, h = this.h; if (!w || this.dead) return;
    var Z = 2500, s = Math.min(w / 650, h / 452), a = this.a, x = this.pit + .075, ca = Math.cos(a), sa = Math.sin(a), cx = Math.cos(x), sx = Math.sin(x);
    g.viewport(0, 0, this.c.width, this.c.height); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.uniformMatrix3fv(this.u.R, false, [ca, sx * sa, -cx * sa, 0, cx, sx, sa, -sx * ca, cx * ca]);
    g.uniform4f(this.u.C, 2 * s * Z / w, 2 * s * Z / h, Z, 0);
    g.uniform1f(this.u.T, this.t); g.uniform1f(this.u.F, ca); g.uniform1f(this.u.D, this.dark ? 1 : 0);
    g.drawElements(g.TRIANGLES, this.n, g.UNSIGNED_SHORT, 0);
  };
  Logo.prototype.show = function (y) {
    this.c.style.opacity = y ? 1 : 0; if (this.onshow) this.onshow(y); var m = this.el.querySelector('img'); if (m) m.style.setProperty('opacity', y ? '0' : '1', 'important');
  };
  Logo.prototype.kick = function () {
    var self = this; if (this.on || !this.vis || d.hidden || this.dead) return;
    if (!this.g && !this.init()) { this.dead = 1; if (this.onfail) this.onfail(); return; }      /* 画面に入って初めて WebGL を用意する */
    this.on = true; this.last = 0;
    requestAnimationFrame(function f(t) {
      if (!self.vis || d.hidden || self.dead) { self.on = false; return; }
      var dt = self.last ? Math.min((t - self.last) / 1000, .05) : .016; self.last = t; self.step(dt); self.draw();
      if (!self.seen) { self.seen = 1; self.show(true); }
      requestAnimationFrame(f);
    });
  };
  var BUILT = 3.6;                                                          /* 組み上がりにかかる秒 */
  Logo.prototype.step = function (dt) {
    this.t += dt; var s = Math.sin(this.a), go = this.mode === 'page' ? Math.min(Math.max((this.t - BUILT + .5) / 1.2, 0), 1) : 1;
    if (this.drag) { this.pit += (this.pitT - this.pit) * Math.min(1, dt * 14); return; }
    this.pitT = 0; this.pit += (0 - this.pit) * Math.min(1, dt * 3);
    var w = (this.hover ? 1.5 : .62) * (1 + 1.7 * s * s) * go;              /* 正面でゆっくり、横を向く所は速く */
    this.v *= Math.exp(-dt * 1.5); this.a += (w + this.v) * dt;
    if (this.mode === 'page' && this.t < BUILT) this.a = -.5 * (1 - Math.min(this.t / BUILT, 1)) * 1;
  };
  Logo.prototype.push = function (k) { this.v = Math.max(-14, Math.min(14, this.v + k)); this.kick(); };
  Logo.prototype.hands = function () {
    var self = this, e = this.el, c = this.c, moved = 0;
    e.addEventListener('pointerenter', function (v) { if (v.pointerType === 'mouse') { self.hover = 1; self.push(2.2); } });
    e.addEventListener('pointerleave', function () { self.hover = 0; });
    if (this.mode === 'head') return;
    c.style.cursor = 'grab';
    c.addEventListener('pointerdown', function (v) { if (v.button) return; self.drag = { x: v.clientX, y: v.clientY, t: v.timeStamp }; moved = 0; self.v = 0; c.style.cursor = 'grabbing'; try { c.setPointerCapture(v.pointerId); } catch (_) { } });
    c.addEventListener('pointermove', function (v) {
      var g = self.drag; if (!g) return; var x = v.clientX - g.x, y = v.clientY - g.y, dt = Math.max(v.timeStamp - g.t, 8);
      moved += Math.abs(x) + Math.abs(y); self.a += x * 2.6 / (self.w || 200); self.v = self.v * .6 + .4 * (x * 2.6 / (self.w || 200)) / dt * 1000;
      self.pitT = Math.max(-.45, Math.min(.45, self.pitT + y * .006)); g.x = v.clientX; g.y = v.clientY; g.t = v.timeStamp;
    });
    function up(v) { if (!self.drag) return; var idle = v.timeStamp - self.drag.t > 90; self.drag = null; c.style.cursor = 'grab'; if (idle) self.v = 0; self.v = Math.max(-14, Math.min(14, self.v));
      if (v.type === 'pointerup' && moved < 6 && self.mode === 'page') { self.t = 0; self.a = -.5; self.v = 0; } }
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    e.addEventListener('click', function (v) { if (moved >= 6) { v.preventDefault(); v.stopPropagation(); } }, true);
    e.addEventListener('dragstart', function (v) { v.preventDefault(); });
  };

  /*SEAM*/
  /* ---------------------------------------------------------------- 置く */
  function still(el, dark) { var i = el.querySelector('img') || d.createElement('img'); i.alt = ''; i.src = HOST + 'ts-still-' + (dark ? 'dark' : 'light') + '.webp'; i.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain'; el.appendChild(i); }
  function box(mode, dark) {
    var e = d.createElement('span'); e.setAttribute('data-ts3d', mode); e.setAttribute('data-ts3d-tone', dark ? 'dark' : 'light'); e.setAttribute('aria-hidden', 'true'); e.style.cssText = 'position:absolute;display:block;margin:0;padding:0;border:0;background:none';
    return e;
  }
  function go(e) { if (e.__ts3d) return; e.__ts3d = 1; var l = new Logo(e); W.__ts3dLogos.push(l); return l; }

  /* ヘッダー・フッター：元のロゴ画像のうち「TAISHO KOGYO CO., LTD.」の行だけ残して、上に3Dを重ねる。3Dが出せないときは元の画像のまま */
  function cover(img) {
    var a = img.parentNode, foot = !img.hasAttribute('data-ts3d-cover'), e = box(foot ? 'foot' : 'head', foot), l;
    if (foot && !(a.classList && a.classList.contains('co__logo'))) return;
    if (getComputedStyle(a).position === 'static') a.style.position = 'relative';
    function fit() {
      var w = img.offsetWidth || img.width, h = img.offsetHeight || img.height, tiny = !foot && w <= 60, k = foot ? (w > 130 ? 1.32 : 1.2) : 1, H = tiny ? h : foot ? w * k * .695 : h * .875; if (!w) return;
      e.style.width = w * k + 'px'; e.style.height = H + 'px'; e.style.left = img.offsetLeft - w * (k - 1) / 2 + 'px'; e.style.top = img.offsetTop + (tiny ? 0 : h * .875 - H) + 'px';
      if (l && l.seen) img.style.clipPath = tiny ? 'inset(100% 0 0 0)' : 'inset(88% 0 0 0)';
    }
    a.appendChild(e); l = go(e); l.onfail = function () { img.style.clipPath = ''; e.remove(); };
    l.onshow = function (y) { if (y) fit(); else img.style.clipPath = ''; };
    fit(); if (W.ResizeObserver) new ResizeObserver(fit).observe(a); if (!img.complete) img.addEventListener('load', fit);
  }

  /* 各ページに1つ */
  function page() {
    var B = d.body, e, l, S = null, C = null, tm = 0, k;
    if (d.querySelector('[data-ts3d-cover]') || d.querySelector('.co__logo') && !d.querySelector('h1') ) return;    /* ヘッダー・フッターの枠には置かない */
    e = box('page', false); e.setAttribute('data-ts3d-page', ''); e.style.zIndex = 3; e.style.left = e.style.top = 0; e.style.visibility = 'hidden';
    function put() {
      tm = 0; if (W.innerWidth < 260 || W.innerHeight < 700) return;
      if (!(l && l.seen)) { S = best(); C = S ? null : corner(); } else if (C) C = corner() || C;      /* 一度見えたあとは、帯は変えずに位置だけ合わせる */
      if (!S && !C) { e.remove(); return; }
      if (e.parentNode !== B) B.appendChild(e);
      e.style.transform = 'none'; e.style.width = '1000px'; e.style.height = '1000px'; e.style.left = e.style.top = '0px';
      var r = e.getBoundingClientRect(), z = r.width / 1000 || 1, vw = d.documentElement.getBoundingClientRect().width, x, y, w, h;   /* z … ページの縮小（スマホは zoom:.8）を打ち消す */
      if (S) { var y0 = edge(S.a, true), y1 = edge(S.b, false); h = Math.min((y1 - y0) * (vw < 760 ? .84 : .86), vw < 760 ? 118 : 220); if (h < 36) h = 36; w = Math.min(h * 1.46, vw * .8); x = vw / 2 - w / 2; y = (y0 + y1) / 2 - h / 2; }
      else { x = C.x; y = C.y; w = C.w; h = w / 1.46; }
      e.style.width = w / z + 'px'; e.style.height = h / z + 'px'; e.style.left = (x - r.left) / z + 'px'; e.style.top = (y - r.top) / z + 'px'; e.style.visibility = '';
      var dark = (S || C).dark; if (l) { if (!l.seen) l.dark = dark; return; }
      e.setAttribute('data-ts3d-tone', dark ? 'dark' : 'light');
      if (REDUCE) { still(e, dark); return; }
      l = go(e); l.onfail = function () { still(e, l.dark); };
    }
    function later(ms) { clearTimeout(tm); tm = setTimeout(put, ms || 120); }
    put(); W.addEventListener('load', function () { later(60); }); if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { later(60); });
    [900, 2500, 6000].forEach(function (t) { setTimeout(put, t); }); W.addEventListener('resize', function () { later(); });
    if (W.ResizeObserver) { k = B.offsetHeight + '/' + B.offsetWidth; new ResizeObserver(function () { var n = B.offsetHeight + '/' + B.offsetWidth; if (n !== k) { k = n; later(); } }).observe(B); }
  }

  /* 親ページ（Wix）から届く画面の位置：スクロールの勢いで少し回す */
  var top0 = null;
  W.addEventListener('message', function (v) {
    var s = v.data && v.data.dsvp; if (!s || !(s.length > 1)) return; var dy = top0 === null ? 0 : s[0] - top0; top0 = s[0];
    if (dy && Math.abs(dy) < 1500) (W.__ts3dLogos || []).forEach(function (l) { if (l.vis && !l.drag && l.t > BUILT) l.push(Math.max(-1.2, Math.min(1.2, Math.abs(dy) * .006))); });
  });

  /* 前からある枠（data-ts3d だけで tone の付いていないもの）は、12月6日からと同じく平らな画像のまま見せる */
  (function () { var s = d.createElement('style'), o = '[data-ts3d]:not([data-ts3d-tone])>'; s.textContent = o + 'img{object-fit:contain!important;opacity:1!important;visibility:visible!important;filter:none!important}' + o + 'canvas{display:none!important}'; (d.head || d.documentElement).appendChild(s); })();

  function start() {
    W.__ts3dLogos = [];
    if (!REDUCE) {
      [].forEach.call(d.querySelectorAll('[data-ts3d][data-ts3d-tone]'), go);
      [].forEach.call(d.querySelectorAll('img[data-ts3d-cover],.co__logo>img[src*="taisho-kogyo-logo"]'), cover);
    }
    page();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();
