// トップページの見た目の直し（2026/12/31）。どの置きかえも「ちょうど1か所」でなければ止まる。
export function rep(t, a, b, name) {
  const n = t.split(a).length - 1;
  if (n !== 1) throw new Error(`${name}: 置きかえる所が ${n} か所ある（1か所のはず）`);
  return t.replace(a, () => b);
}

/* ── ヒーローの「太陽光パネル ROOF1」：スマホも右上に、ごく小さく。見出しを上へ詰める ──
   同じCSSが2か所にある：head.html（本物）と、Wixの「トップ 先出しヒーローのスマホ縮小」（先に出す分。#tkov つき）。必ず両方そろえる */
const CAP_OLD = '.tpx-cap{left:16px;right:auto;top:20px;display:inline-flex;align-items:center;gap:5px;padding:3px 9px 3px 7px;border:1px solid rgba(255,255,255,.26);border-radius:99px;background:rgba(10,11,15,.38);font-size:8px;line-height:1.4;letter-spacing:.04em;color:rgba(255,255,255,.86);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}';
const CAP_NEW = '.tpx-cap{left:auto;right:12px;top:4px;display:inline-flex;align-items:center;gap:4px;padding:6px 0 8px 12px;font-size:7.5px;line-height:1.4;letter-spacing:.04em;color:rgba(255,255,255,.72)}';
const DOT_OLD = '.tpx-cap i{width:4px;height:4px}', DOT_NEW = '.tpx-cap i{width:3px;height:3px}';
const ARR = '.tpx-cap::after{content:"";width:4px;height:4px;margin-left:1px;border-top:1px solid currentColor;border-right:1px solid currentColor;transform:rotate(45deg)}';
const IN_OLD = 'min-height:434px;padding:54px 16px 2px;', IN_NEW = 'min-height:434px;padding:34px 16px 2px;';
export function hero(t, pre) {
  t = rep(t, pre + CAP_OLD, pre + CAP_NEW, 'ROOF1');
  t = rep(t, pre + DOT_OLD, pre + DOT_NEW, 'ROOF1の点');
  t = rep(t, pre + ARR, '', 'ROOF1の矢印');
  return rep(t, IN_OLD, IN_NEW, 'ヒーローの上の余白');
}
export const head = t => hero(t, '#tp-hero.tpx ');
export const wixHero = t => hero(t, '#tkov #tp-hero.tpx ');

/* ── 「どこが気になりますか？」：字・点・ボタンを小さく。家の絵はそのまま ── */
const SD_CSS = `<style>
/* 12/31 字と点を小さく（社長の指示）。絵の大きさは変えていない */
.fin-head h2{font-size:clamp(24px,2.5vw,36px)}
.fin-lead{font-size:13px;line-height:1.8;margin-top:10px}
.pills-cap{font-size:12px}
.hs{min-height:22px}
@media(max-width:760px){
.fin-head{top:16px}
.fin-head h2{font-size:18px;line-height:1.3}
.fin-lead{font-size:10px;line-height:1.7;margin-top:5px}
.orb-hint{top:14px;right:10px;gap:4px;padding:3px 8px 3px 6px;font-size:8.5px}.orb-hint svg{width:14px;height:14px}
.hs-in{gap:3px}
.hs .dot{width:7px;height:7px;margin-left:-3.5px;border-width:1.5px}
.hs .dot::after{inset:-3px;border-width:1px}
.hs .lab{padding:1px 4px;font-size:7.5px}
.hs.big .hs-in{transform:scale(1.1)}
.hs.big .dot::after{border-width:1.5px}
.g-bub{padding:5px 8px;font-size:10px}.g-bub small{font-size:8.5px}
.pill{font-size:9px}.pill .nm[data-sp]::after{font-size:9px}
#pills-cap{bottom:138px;gap:4px;font-size:10px}#pills-cap svg{width:11px;height:11px}
#wx{bottom:158px;padding:2px}.wx button{min-width:30px;min-height:28px;padding:0 6px;font-size:9.5px}.wx button svg{width:14px;height:14px}
#wx-say{bottom:198px;padding:4px 9px;font-size:9.5px}
#st-say{padding:5px 10px;font-size:10px}
}
</style>
`;
const NL_OLD = "let nl = false; if (orb && !occ && !off) { const w = it.name.length * 12 + 40, l = it.hs.classList.contains('flip') ? x - w : x; nl = seen.some(r => Math.abs(r[2] - y) < 24 && l < r[1] && l + w > r[0]); if (!nl) seen.push([l, l + w, y]); }\n    it.hs.classList.toggle('nl', nl);";
const NL_NEW = "if (!it.hs.classList.contains('hide')) seen.push({ it, x, y, top: mine || (view === 'home' && it.hs.classList.contains('big')) });";
const END_OLD = "  if (guideIdx >= ITEMS.length) guideShow = false; if (guideShow) placeGuide();";
const END_NEW = `  /* 12/31 名前の札が、ほかの点や札と重なるときは出さない（点は残す）。選んでいる所・案内中の所を先に置く */
  { const sm = innerWidth <= 760, cw = sm ? 8 : 10.5, hh = sm ? 8 : 11, put = [];
    seen.sort((a, b) => b.top - a.top).forEach(p => {
      const w = p.it.name.length * cw + (sm ? 10 : 14), g = sm ? 6 : 10, l = !sm && p.it.hs.classList.contains('flip') ? p.x - g - w : p.x + g, r = l + w;
      const nl = !p.top && (put.some(q => l < q[1] && r > q[0] && Math.abs(q[2] - p.y) < hh * 2) || seen.some(q => q !== p && q.x > l - 7 && q.x < r + 7 && Math.abs(q.y - p.y) < hh + 4));
      if (!nl) put.push([l, r, p.y]); p.it.hs.classList.toggle('nl', nl);
    }); }
${END_OLD}`;
const SD_AT = '.orb-hint svg{width:18px;height:18px}}</style>';
export function soudan(t) {
  t = rep(t, SD_AT, SD_AT + '\n' + SD_CSS, '3D欄のCSS');
  t = rep(t, NL_OLD, NL_NEW, '札の重なり（中）');
  return rep(t, END_OLD, END_NEW, '札の重なり（最後）');
}

/* ── ヘッダーの影：先に出す「文字の絵」が、本物の文字の下に残って二重に見えていた。本物が出たら絵を消す ── */
const HD_AT = '<script>addEventListener("message",function(e){if(e.origin==="https://takisawa-parts.vercel.app"';
const HD_NEW = '<script>document.addEventListener("load",function(e){var f=e.target,c;if(!f||f.tagName!=="IFRAME"||!/^https:/.test(f.src)||!f.closest)return;c=f.closest("#comp-hdlinks1108,#comp-hdcta1102");if(c)c.style.setProperty("background-image","none","important")},true)</script>\n';
export const wixHeader = t => rep(t, HD_AT, HD_NEW + HD_AT, 'ヘッダー');

/* ── 年末年始のお知らせ：文はそのまま、字・余白・ボタンを小さく ── */
export function wixNews(t) {
  const P = [
    ['var(--tkny-h,206px)', 'var(--tkny-h,133px)'], ['var(--tkny-h,249px)', 'var(--tkny-h,132px)'],
    ['padding:12px 48px 24px;background', 'padding:4px 48px 18px;background'],
    ['padding:24px 28px 24px 32px;border-radius:16px;', 'padding:14px 18px 14px 22px;border-radius:12px;'],
    ['#tkny .k{font-size:14px;', '#tkny .k{font-size:11px;'],
    ['margin-top:4px;font-size:27px;', 'margin-top:1px;font-size:17px;'],
    ['margin-top:8px;font-size:15px;line-height:1.75;', 'margin-top:3px;font-size:12px;line-height:1.65;'],
    ['display:flex;flex-direction:column;gap:10px;width:212px}', 'display:flex;gap:8px}'],
    ['gap:10px;height:48px;padding:0 16px;border-radius:10px;', 'gap:7px;height:36px;padding:0 14px;border-radius:8px;'],
    ['color:#16181d;font-size:15px;', 'color:#16181d;font-size:12.5px;'],
    ['#tkny a svg{flex:none;width:22px;height:22px}', '#tkny a svg{flex:none;width:17px;height:17px}'],
    ['#tkny{padding:2px 14px 16px;', '#tkny{padding:0 14px 12px;'],
    ['display:block;padding:15px 14px 14px;border-radius:12px}', 'display:block;padding:9px 11px 10px;border-radius:9px}'],
    ['#tkny .k{font-size:12px}', '#tkny .k{font-size:9px}'],
    ['#tkny .h{font-size:19px;line-height:1.45}', '#tkny .h{font-size:12.5px;line-height:1.45}'],
    ['#tkny .p{margin-top:6px;font-size:12.5px;line-height:1.7}', '#tkny .p{margin-top:2px;font-size:9.5px;line-height:1.6}\n#tkny .p br{display:none}#tkny .p span{display:inline}'],
    ['width:auto;gap:8px;margin-top:12px}', 'width:auto;gap:6px;margin-top:7px}'],
    ['min-width:0;height:44px;padding:0 8px;gap:7px;justify-content:center;font-size:12.5px;border-radius:9px}', 'min-width:0;height:30px;padding:0 6px;gap:5px;justify-content:center;font-size:10px;border-radius:7px}'],
    ['#tkny a svg{width:18px;height:18px}', '#tkny a svg{width:13px;height:13px}'],
    ['公式LINEとメールで</span>', '<i style="font-style:normal;white-space:nowrap">公式LINE</i>とメールで</span>'],
  ];
  for (const [a, b] of P) t = rep(t, a, b, 'お知らせ ' + a.slice(0, 40));
  return t;
}
