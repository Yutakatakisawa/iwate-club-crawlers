/* 中継：いつもの動き dm.js と、3Dロゴ ts3d.js を読むだけ。
   daisho-fast.vercel.app/m/dm.js への読み込みが、Vercel のルート設定でここへ来る（daisho-fast のファイルは変えていない）。
   やめるとき：Vercel → daisho-fast → Routes（CDN のルート設定）で「ts3d-relay」を切る。 */
(function (d) {
  function add(u, dm) { var s = d.createElement('script'); s.src = u; s.async = false; if (dm) s.setAttribute('data-dm', ''); (d.head || d.documentElement).appendChild(s); }
  add('https://daisho-fast.vercel.app/m/dm.js?o=1', 1);
  add('https://daisho-logo3d.vercel.app/ts3d.js');
})(document);
