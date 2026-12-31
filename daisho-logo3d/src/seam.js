  /* ---------------------------------------------------------------- 各ページの置き場所
     欄と欄のあいだの、何も無い帯をさがして、その真ん中に置く。文章・写真には重ねない。ページの高さは変えない（埋め込みの高さは Wix 側で固定）。 */
  function lum(c) { return c && (c[3] === undefined || c[3] > .5) ? (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255 : null; }
  function nums(s) { var m = (s || '').match(/[\d.]+/g); return m && m.map(Number); }
  function tone(e) {                                                        /* その欄の地の明るさ（0=黒 1=白）。写真の地は使わない */
    for (; e && e.nodeType === 1; e = e.parentNode) {
      var s = getComputedStyle(e), g = s.backgroundImage, l;
      if (/url\(/.test(g)) return null;
      if (/gradient/.test(g)) { var a = (g.match(/rgba?\([^)]*\)/g) || []).map(nums).map(lum).filter(function (x) { return x !== null; }); if (a.length) return Math.max.apply(0, a) - Math.min.apply(0, a) > .4 ? null : a[a.length - 1]; }
      l = lum(nums(s.backgroundColor)); if (l !== null) return l;
    }
    return 1;
  }
  function edge(sec, bottom) {                                              /* 欄の中身の、いちばん下（または上） */
    var q = sec.getBoundingClientRect(), v = null, k, r, n, es = sec.querySelectorAll('*');
    for (k = 0; k < es.length; k++) {
      n = es[k]; if (n.closest('[data-ts3d-page],script,style,.dm-bg,noscript')) continue;
      r = n.getBoundingClientRect(); if (r.height < 2 || r.width < 2) continue;
      if (bottom ? r.bottom <= (v === null ? q.top : v) : r.top >= (v === null ? q.bottom : v)) continue;
      var s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none') continue;
      var leaf = /^(IMG|SVG|svg|VIDEO|CANVAS|IFRAME|INPUT|BUTTON|TABLE|HR)$/.test(n.tagName), txt = 0, c;
      if (leaf && s.position === 'absolute' && r.width >= q.width * .95) continue;                       /* 背景の飾り */
      for (c = n.firstChild; c && !txt; c = c.nextSibling) if (c.nodeType === 3 && c.data.trim()) txt = 1;
      var box = r.width < q.width * .97 && (nums(s.backgroundColor) || [0, 0, 0, 0])[3] !== 0 && s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderBottomWidth) + parseFloat(s.borderTopWidth) > 0 && s.borderStyle !== 'none' || /url\(|gradient/.test(s.backgroundImage) && r.width < q.width * .97 || s.boxShadow !== 'none' && r.width < q.width * .97;
      if (!(leaf || txt || box)) continue;
      var u = n.closest('.dm-up,.dm-mi'), o = u ? +(nums(getComputedStyle(u).transform.replace('matrix3d', 'matrix')) || [])[5] || 0 : 0;   /* dm.js が出番前に下へずらしている分は引く */
      if (o < 0 || o > 40) o = 0;
      if (bottom ? r.bottom - o <= (v === null ? q.top : v) : r.top - o >= (v === null ? q.bottom : v)) continue;
      v = bottom ? Math.min(r.bottom - o, q.bottom) : Math.max(r.top - o, q.top);
    }
    return v === null ? (bottom ? q.top : q.bottom) : v;
  }
  function seams() {
    var vw = d.documentElement.getBoundingClientRect().width, H = W.innerHeight, L = [], out = [], i, j;
    var es = d.querySelectorAll('section,header,main>div,.tsk-page>div,body>div>div,footer');
    for (i = 0; i < es.length; i++) { var r = es[i].getBoundingClientRect(); if (r.width >= vw * .93 && r.height > 150) L.push([es[i], r]); }
    L = L.filter(function (a) { return !L.some(function (b) { return a !== b && a[0] !== b[0] && a[0].contains(b[0]) && b[1].height < a[1].height * .97; }); });
    L.sort(function (a, b) { return a[1].top - b[1].top; });
    for (i = 0; i + 1 < L.length; i++) {
      var A = L[i], B = L[i + 1]; if (Math.abs(A[1].bottom - B[1].top) > 60 || A[0].contains(B[0])) continue;
      if (A[1].bottom < H * .06 || A[1].bottom > H * .8) continue;
      var ta = tone(A[0]), tb = tone(B[0]); if (ta === null || tb === null || (ta > .5) !== (tb > .5) || Math.abs(ta - tb) > .3) continue;
      var y0 = edge(A[0], true), y1 = edge(B[0], false);
      out.push({ a: A[0], b: B[0], y: y0, h: y1 - y0, dark: ta < .5 });
    }
    return out;
  }
  function best() {                                                         /* 早めに出てきて、広い帯をえらぶ。せまい帯しか無いページは、その中でいちばん広い所 */
    var H = W.innerHeight, L = seams(), m = null, ph = d.documentElement.getBoundingClientRect().width < 760, full = ph ? 110 : 210;
    [ph ? 74 : 120, 44].forEach(function (min, k) {
      if (!m) L.forEach(function (s) { if (s.h < min) return; s.sc = Math.min(s.h, full) / full - (k ? .2 : .9) * (s.y / H); if (!m || s.sc > m.sc) m = s; });
    });
    return m;
  }

  /* 帯が無いページ（規約・お知らせなど）：最初の見出しのまわりで、何にも重ならない右寄りの所をさがす */
  function corner() {
    var hs = d.querySelectorAll('h1,h2'), vw = d.documentElement.getBoundingClientRect().width, ph = vw < 760, h, t, i, j, g = d.createRange(), R = [], n, w, r, y, x, k, o;
    for (i = 0; i < hs.length && !h; i++) { r = hs[i].getBoundingClientRect(); if (r.height > 9 && r.bottom < W.innerHeight * .8) h = hs[i]; }
    if (!h) {                                                              /* お知らせ（/gaikou-news）は中身が別の枠（daisho-news）で測れないので、見出しの右のあいている所を決め打ち */
      if (!d.querySelector('iframe[src*="daisho-news"]')) return null;
      if (ph) return vw < 420 ? { x: vw - 88, y: 181, w: 70, dark: false } : null;
      r = Math.min(vw / 2 + 536, vw - 24); k = Math.min(250, r - Math.max(vw / 2 - 536, 24) - 790); return k < 100 ? null : { x: r - k, y: 128 - k / 2.92, w: k, dark: false };
    }
    g.selectNodeContents(h); t = g.getBoundingClientRect(); var right = vw - Math.max(t.left, ph ? 12 : 24), y0 = Math.max(6, t.top - 40), y1 = t.bottom + (ph ? 200 : 160), l = tone(h); if (l === null) return null;
    w = d.createTreeWalker(d.body, 4);
    while ((n = w.nextNode())) { if (!n.data.trim() || n.parentNode.closest('script,style,noscript,[data-ts3d-page]')) continue; g.selectNodeContents(n); o = g.getClientRects(); for (j = 0; j < o.length; j++) if (o[j].bottom > y0 - 20 && o[j].top < y1 + 260) R.push(o[j]); }
    n = d.body.querySelectorAll('*');
    for (i = 0; i < n.length; i++) {
      r = n[i].getBoundingClientRect(); if (r.width < 3 || r.height < 1 || r.width > vw * .97 || r.bottom < y0 - 20 || r.top > y1 + 260 || n[i].closest('[data-ts3d-page]')) continue; var s = getComputedStyle(n[i]);
      if (/^(IMG|svg|VIDEO|CANVAS|IFRAME|INPUT|BUTTON|SELECT|TABLE|HR)$/.test(n[i].tagName) || (nums(s.backgroundColor) || [])[3] !== 0 || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || parseFloat(s.borderTopWidth) + parseFloat(s.borderBottomWidth) > 0) R.push(r);
    }
    for (k = ph ? 130 : 260; k >= 56; k -= 6) {
      x = right - k;
      for (y = y0; y < y1; y += 6) { for (j = 0; j < R.length; j++) if (R[j].left < x + k + 4 && R[j].right > x - 8 && R[j].top < y + k / 1.46 + 5 && R[j].bottom > y - 5) break; if (j === R.length) return { x: x, y: y, w: k, dark: l < .5 }; }
    }
    return null;
  }
