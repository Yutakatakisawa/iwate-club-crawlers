#!/usr/bin/env python3
"""ランキングページ（takisawa-amamori-rank）の家の絵を3Dに差し替える部品を作る → rank-parts.json
   hero = いちばん上の大きな絵 / mini = 「場所はここ」の小さな絵 1位〜10位"""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__)); src = open(f'{D}/gen.py').read()
ns = {'__file__': f'{D}/gen.py', '__name__': 'x'}; exec(src, ns)   # 番号の位置・線をセクションと同じにする
PIN, L, J, SPOTS = ns['PIN'], ns['L'], ns['J'], ns['SPOTS']; lerp = ns['lerp']
NAMES = {1: '横葺き屋根の隅棟', 2: '横葺き屋根のケラバ', 3: '谷', 4: '壁と屋根のつなぎ目', 5: '棟板金', 6: '天窓のまわり', 7: '屋根を貫く部分', 8: '屋根材の割れ・防水紙の寿命', 9: '軒先のすが漏れ', 10: '屋根に載ったベランダの脚'}
def line(p, w1, w2): return ''.join(f'<polyline points="{p}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{o}/>' for c, w, o in (('#ffd5d0', w1, ' opacity="0.85"'), ('#DA0813', w2, '')))
# --- 大きな絵 ---
VX, VY, VW, VH = -297.1, -516.1, 792.1, 670.2; K = VW/1200; OY = VY-.055*1000*K; CH = 594
X = lambda x: VX+x*1200*K; Y = lambda y: OY+y*1000*K
P = lambda l: ' '.join(f'{X(x):.1f},{Y(y):.1f}' for x, y in l)
hl = ''
for n in range(1, 11):
    k = str(n); o = ''
    if n == 9: o += f'<image id="tk3f" data-src="img/t10/house-fuyu-1200.webp" x="{VX}" y="{OY:.1f}" width="{VW}" height="{1000*K:.1f}" clip-path="url(#tk3c)"/>'
    for p in J[k].get('polys', []): o += f'<polygon points="{P(p)}" fill="#ff1f2c" fill-opacity=".42" stroke="#DA0813" stroke-width="6" stroke-linejoin="round"/>'
    for l in L[k]: o += line(P(l), 19, 8)
    if n == 10:
        for x, y in J[k]['rings']: o += f'<ellipse cx="{X(x):.1f}" cy="{Y(y)-3:.1f}" rx="19" ry="13.5" fill="#ff2a35" fill-opacity=".18" stroke="#DA0813" stroke-width="5"/>'
    hl += f'<g class="ar-hl{" on" if n == 1 else ""}" data-n="{n}">{o}</g>'
pin = ''
for n in range(1, 11):
    x, y = X(PIN[n][0]), Y(PIN[n][1]); c = '#DA0813' if n < 4 else '#3f3b3c'
    pin += f'<g class="ar-pin" data-n="{n}" tabindex="0" role="button" aria-label="{n}位 {NAMES[n]}"><g class="ar-pin-g" style="--d:{.25+n*.1:.2f}s"><circle cx="{x:.1f}" cy="{y:.1f}" r="40" fill="#000" fill-opacity="0"/><circle class="ring" cx="{x:.1f}" cy="{y:.1f}" r="27" fill="none" stroke="#DA0813" stroke-width="5"/><g class="pc"><circle class="bg" cx="{x:.1f}" cy="{y:.1f}" r="26" fill="{c}" stroke="#fff" stroke-width="4"/><text x="{x:.1f}" y="{y+(8.5 if n == 10 else 10):.1f}" text-anchor="middle" font-size="{24 if n == 10 else 29}" font-weight="900" fill="#fff" font-family="Inter,Hiragino Sans,sans-serif">{n}</text></g></g></g>'
hero = f'<svg role="img" aria-label="斜め上から見た家。雨漏りしやすい10か所に番号。番号を押すと、その場所が赤く光ります" xmlns="http://www.w3.org/2000/svg" viewBox="{VX} {VY} {VW} {VH}"><defs><clipPath id="tk3c"><rect x="{VX}" y="{VY}" width="{VW}" height="{CH}" rx="17"/></clipPath></defs><image href="img/t10/house-1200.webp" x="{VX}" y="{OY:.1f}" width="{VW}" height="{1000*K:.1f}" clip-path="url(#tk3c)"/>{hl}{pin}</svg>'
# --- 「場所はここ」の小さな絵 ---
mini = []
for n in range(1, 11):
    Z = json.load(open(f'{D}/3d/s{n}.json'))[str(n)]; l = Z.get('lines', []); W, H = 1200, 974; o = ''
    if n == 1: l[2][1] = lerp(l[2][0], l[2][1], .7)
    if n == 4: l = [[lerp(l[0][1], l[0][2], .17), l[0][2]]]
    if n == 5: l[0][1] = lerp(l[0][0], l[0][1], .72)
    if n == 9: l = l[:1]
    if n == 10: l = []
    q = lambda l: ' '.join(f'{x*W:.0f},{y*H:.0f}' for x, y in l)
    for p in Z.get('polys', []): o += f'<polygon points="{q(p)}" fill="#ff1f2c" fill-opacity=".36" stroke="#DA0813" stroke-width="8" stroke-linejoin="round"/>'
    for i in l: o += line(q(i), 34, 14)
    if n == 10:
        for x, y in Z['rings']: o += f'<ellipse cx="{x*W:.0f}" cy="{y*H-14:.0f}" rx="84" ry="50" fill="#ff2a35" fill-opacity=".15" stroke="#DA0813" stroke-width="8"/>'
    mini.append(f'<svg viewBox="-224.1 -443.1 646.1 524.2" aria-hidden="true"></svg><svg class="tk3" role="img" aria-label="家の絵。{NAMES[n]}の場所を赤で示しています" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice"><image data-src="img/t10/z{n}.webp" width="{W}" height="{H}"/>{o}</svg>')
css = '/* 家の絵を3Dに */.ar-loc .hs,.ar-mc-hs{position:relative;overflow:hidden;background:#cfd6d2}.hs svg.tk3,.ar-mc-hs svg.tk3{position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none}.ar-map .ar-hl image{pointer-events:none}'
js = """(function(){var D=document;function on(i){if(i.dataset.src){i.setAttribute('href',i.dataset.src);i.removeAttribute('data-src')}}
var a=[].slice.call(D.querySelectorAll('.tk3 image')),f=D.getElementById('tk3f');
if(window.IntersectionObserver){var o=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){on(x.target.querySelector('image'));o.unobserve(x.target)}})},{rootMargin:'900px'});a.forEach(function(i){o.observe(i.parentNode)})}else a.forEach(on);
addEventListener('load',function(){setTimeout(function(){on(f)},1800)});[].forEach.call(D.querySelectorAll('.ar-pin[data-n="9"],.ar-spot-n[data-n="9"]'),function(b){b.addEventListener('click',function(){on(f)})})})();"""
json.dump(dict(hero=hero, mini=mini, css=css, js=js), open(f'{D}/rank-parts.json', 'w'), ensure_ascii=False); print(len(hero), [len(m) for m in mini])
