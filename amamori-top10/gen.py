#!/usr/bin/env python3
"""雨漏りページの「雨漏りしやすい場所 TOP10」セクション（#ranking）を作る。
   python3 gen.py  →  ranking.html（/a の <section id="ranking"> とまるごと入れ替える）
   絵の上の赤い線は 3d/main.json（3Dモデルから計算した位置）を使う。"""
import json, html, os, re
D = os.path.dirname(os.path.abspath(__file__)); J = json.load(open(f'{D}/3d/main.json'))
S = 'https://www.takisawaroof.com/'; W, H = 1200, 1000
MITE = '屋根を見てからお見積り（無料）'
# n, 名前, 絵の札, 場所, 一覧の症状, 症状, なぜ, 直し方, 費用, 写真, 写真の説明, 位置, 撮る物, リンク, リンクの言葉
SPOTS = [
 (1, '横葺き屋根の隅棟<i>（すみむね）</i>', '隅棟', '屋根の四隅から、斜めに上がる線', '2階の角の部屋の天井にシミ', '2階の角の部屋の天井にシミが出る', '昔の納め方は、折ってつかみ合わせただけ。その下に防水がない', '隅棟だけ作り直して、棟包み板金をかぶせる。多くは1日', '80,000円〜（税別）', 's1', '盛岡市の現場', '45% 40%', '天井の角のシミと、外から見た屋根', 'post/morioka-sumimune-amamori-munetsutsumi', '隅棟の修理事例を見る'),
 (2, '横葺き屋根のケラバ', 'ケラバ', '屋根の横の端。三角の両側の線', '軒の裏の板がボロボロ', '軒天（軒の裏の板）がボロボロになる', '捨て唐草がなく、すき間から吸い上げた水が、そのまま中へ', '捨て板金を差し込み、軽く起こしてつかみ直す', '80,000円〜（税別）', 's2', '滝沢市の現場', '70% 45%', '傷んだ軒天と、三角の屋根の端', 'post/軒天の修理-再発防止の工事-滝沢市', 'ケラバの修理事例を見る'),
 (3, '谷<i>（たに）</i>', '谷', '屋根と屋根がぶつかる、へこんだ線', '軒の裏の板が傷む・天井にシミ', '軒天がボロボロになる。天井にシミが出る', '両側の雨が全部集まる「屋根の川」。板金の錆や穴、切った先端から入る', '谷板金の交換や、先端の納め直し', MITE, 's3', '盛岡市の現場（葺き替えたあと）', '50% 60%', 'シミと、屋根がぶつかっている所', 'post/【盛岡市】横葺き屋根の葺き替え工事-「塗装でいいか」と思っていた屋根に、錆の穴が開いていました', '谷に穴が開いた屋根の事例を見る'),
 (4, '壁と屋根のつなぎ目', 'つなぎ目', '2階の壁と、1階の屋根がぶつかる所', '1階の天井や、2階の窓の下にシミ', '1階の天井や、2階の窓の下にシミ', '壁を伝った雨が集まる。立ち上がりが低いと、雨や雪が越えて入る', '防水シートを壁まで立ち上げ直して、雨押えを付け直す', '70,000円〜（税別）', 's4', '盛岡市の現場', '40% 60%', '天井のシミと、その上の外の壁', 'post/屋根からの雨漏り修理-施工事例-盛岡市', 'つなぎ目の修理事例を見る'),
 (5, '棟板金<i>（むねばんきん）</i>', '棟板金', '屋根のてっぺんにかぶせた板金', '天井裏に少しずつ・強風で飛ぶ', '天井裏に少しずつ水が回る。強風で飛ぶことも', '釘が抜けて板金が浮き、下の木（貫板）が腐る', '樹脂の貫板に替えて、ビスで留め直す', MITE, '', '棟板金を切った図', '', '屋根のてっぺんと、天井のシミ', 'amamori-ranking', '棟板金のくわしい説明を見る'),
 (6, '天窓のまわり', '天窓', '屋根に付いた窓の、まわりの板金', '天窓のまわりの天井にシミ', '天窓のまわりの天井や、窓枠にシミが出る', 'まわりのゴムやコーキングが傷む。上側に雪もたまりやすい', '板金の納め直し、天窓の交換、または外して塞ぐ', '70,000円〜（板金をかぶせる場合・税別）', 's6', '盛岡市の現場（築32年の天窓）', '45% 60%', '部屋から見た天窓と、まわりのシミ', 'tenmadosyuuri', '天窓修理のページを見る'),
 (7, '煙突・換気棟などの穴', '煙突・換気棟', '煙突や金具が、屋根を突き抜ける所', '煙突や金具の近くの天井にシミ', '煙突や金具の近くの天井にシミ', '穴のまわりのコーキングは、年数がたつと必ず切れる', '雪割り板金を付け、立ち上がりを高くする。使わない物は外して塞ぐ', MITE, 's7', '仙台市の現場', '50% 88%', '外から見た煙突と、近くの天井のシミ', 'post/煙突廻りの納め-雪割り板金-オークリッジ屋根の場合-盛岡市', '煙突まわりの施工事例を見る'),
 (8, '屋根材の割れ・防水紙の寿命', '屋根の面', '屋根の広い面と、その下の防水紙', 'あちこちから、少しずつ漏れる', 'あちこちから、少しずつ漏れる', '屋根材の下の防水紙は、20\u2060〜\u206030年ほどで傷む', '割れが少しなら差し替え。寿命ならカバー工法か葺き替え', '補修 30,000円〜（税別）／葺き替え 数十万円〜', 's8', '当社の現場', '30% 50%', 'シミのある所と、外から見た屋根', 'roofing', '葺き替えのページを見る'),
 (9, '軒先のすが漏れ', '軒先', '屋根のいちばん下。つららが下がる所', '冬と、雪どけの時期だけ漏れる', '冬や雪どけの時期だけ、軒天や窓の上から漏れる', '軒先の氷がダムになり、とけた水が屋根の中へ逆に上がる', '軒先の納まりを直し、防水紙を二重に。断熱と換気も見直す', '実例 13万円前後（約20㎡の重ね張り）', 's9', '滝沢市の現場', '40% 12%', '漏れている所と、軒先のつらら', 'amamori-shuri', 'すが漏れの修理事例を見る'),
 (10, '屋根に載ったベランダの脚', 'ベランダの脚', '脚が屋根に当たっている、根元の所', 'ベランダの下の部屋の天井にシミ', 'ベランダの下の部屋の天井にシミ。直しても再発しやすい', '脚の根元のコーキングが切れる。雪や落ち葉もたまる', '脚のまわりを葺き直し、板金で水が流れる形にする', MITE, 's10', '盛岡市の現場', '45% 50%', '下の部屋のシミと、ベランダの脚', 'post/ベランダからの雨漏り-原因はこれだ-盛岡市のお客様です', 'ベランダの雨漏り事例を見る'),
]
LIST = {8: '屋根材の割れ・寿命', 10: 'ベランダの脚の根元'}   # 一覧だけ短く
# 番号の位置（画面の割合）・札を出す向き・寄るときの中心と倍率
PIN = {1: (.352, .437, 'r'), 2: (.792, .405, 'l'), 3: (.613, .325, 'l'), 4: (.678, .632, 'r'), 5: (.722, .247, 'r'), 6: (.402, .312, 'l'), 7: (.527, .140, 'r'), 8: (.215, .300, 'r'), 9: (.150, .383, 'r'), 10: (.470, .778, 'r')}
ZOOM = {1: (.40, .37, 1.75), 2: (.80, .42, 1.95), 3: (.60, .34, 1.95), 4: (.60, .62, 1.9), 5: (.62, .27, 1.6), 6: (.47, .30, 2.2), 7: (.52, .20, 2.1), 8: (.36, .33, 1.4), 9: (.33, .42, 1.5), 10: (.55, .67, 2.1)}

def lerp(a, b, t): return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t]
L = {k: v.get('lines', []) for k, v in J.items()}
L['1'][2][1] = lerp(L['1'][2][0], L['1'][2][1], .845)                       # 煙突のうしろは線を引かない
L['5'][0][1] = lerp(L['5'][0][0], L['5'][0][1], .82)
a, b, c = L['4'][0]; L['4'] = [[a, lerp(a, b, .3)], [lerp(b, c, .2), c]]      # ベランダに隠れる所は引かない
def pts(l): return ' '.join(f'{x*W:.0f},{y*H:.0f}' for x, y in l)
def mark(n):
    k = str(n); o = ''
    for p in J[k].get('polys', []): o += f'<polygon class="f" points="{pts(p)}"/>'
    for l in L[k]:
        for c in 'abc': o += f'<polyline class="{c}" pathLength="100" points="{pts(l)}"/>'
    for x, y in J[k].get('rings', []) if n == 10 else []: o += f'<ellipse class="r" cx="{x*W:.0f}" cy="{y*H+4:.0f}" rx="24" ry="17"/>'
    return f'<g class="t10-hl{" is-on" if n == 1 else ""}" data-n="{n}">{o}</g>'

def wb(t):
    """文節の切れ目だけで折り返すように <wbr> を入れる（CSS は keep-all）"""
    t = re.sub(r'(?<=[ぁ-ん、。・）／])(?=[一-龠ァ-ヶ0-9「])', '<wbr>', t).replace('（', '<wbr>（')
    for a in ('立ち', '差し', '付け', '留め', '葺き', 'お', 'ご', 'かぶせ', '切れ', '押え', '取り', 'つなぎ', '落ち', 'すが', 'などの', '納め', '作り', '重ね'): t = t.replace(a+'<wbr>', a)
    return t
FIG5 = open(f'{D}/fig-munebankin.svg').read().replace('viewBox="0 0 560 470"', 'viewBox="0 120 560 330"')
pins = ''.join(f'<button type="button" class="t10-pin t10-pin--{PIN[s[0]][2]}{" is-on" if s[0] == 1 else ""}" data-n="{s[0]}" style="left:{PIN[s[0]][0]*100:.1f}%;top:{PIN[s[0]][1]*100:.1f}%" aria-label="{s[0]}位 {s[2]}" aria-pressed="{"true" if s[0] == 1 else "false"}"><b>{s[0]}</b><span>{s[2]}</span></button>' for s in SPOTS)
def panel(s):
    n, nm, tag, where, _, sym, why, fix, price, ph, cap, pos, _, url, lt = s
    alt = html.escape(f'{cap}：{tag}')
    fig = f'<img src="img/t10/{ph}.webp" alt="{alt}" loading="lazy" decoding="async" style="object-position:{pos}">' if ph else FIG5
    if n == 3: fig += '<i class="t10-ring" style="left:36%;top:66%"></i>'
    link = f'<a class="t10-more" href="{S}{url}" target="_top">{lt} →</a>'
    if n == 2: link += f'<a class="t10-more" href="{S}post/morioka-munechigai-amamori-shuri" target="_top">2位の仲間：棟違い（むねちがい）の角 →</a>'
    return f'''<article class="t10-p{" is-on" if n == 1 else ""}" data-n="{n}">
<h3><em{' class="top"' if n < 4 else ''}>{n}<small>位</small></em><span>{wb(nm)}</span></h3>
<figure{'' if ph else ' class="zu"'}>{fig}<figcaption>{cap}</figcaption></figure>
<div class="t10-tx"><p class="t10-wh"><b>場所</b>{where}</p><dl><dt>症状</dt><dd>{wb(sym)}</dd><dt>なぜ</dt><dd>{wb(why)}</dd><dt>直し方</dt><dd>{wb(fix)}</dd><dt>費用</dt><dd class="y">{wb(price)}</dd></dl>{link}</div></article>'''
rows = ''.join(f'<li><button type="button" class="t10-row{" is-on" if s[0] == 1 else ""}" data-n="{s[0]}" aria-pressed="{"true" if s[0] == 1 else "false"}"><em{" class=top" if s[0] < 4 else ""}>{s[0]}</em><span><b>{LIST.get(s[0], s[1].split("<i>")[0])}</b><small>{wb(s[4])}</small></span></button></li>' for s in SPOTS)
asks = ''.join(f'<span class="{"is-on" if s[0] == 1 else ""}" data-n="{s[0]}">{s[12]}</span>' for s in SPOTS)
css = open(f'{D}/t10.css').read(); js = open(f'{D}/t10.js').read().replace('/*ZOOM*/{}', json.dumps({k: list(v) for k, v in ZOOM.items()}).replace(' ', ''))
css = '\n'.join(l.strip() for l in css.splitlines() if l.strip())
out = f'''<section class="am-sec am-sec--dark" id="ranking">
<style>{css}</style>
 <div class="am-in">
  <div class="am-head"><p class="am-eyebrow am-eyebrow--light">雨漏りしやすい場所ランキング</p><h2><span style="display:inline-block">岩手の屋根で、</span><span style="display:inline-block">雨漏りしやすい場所 TOP10</span></h2>
   <p class="am-lead">番号か症状を押すと、その場所に寄って、原因・直し方・費用の目安が出ます。</p></div>
  <div class="t10" id="t10">
   <div class="t10-map" id="t10-map"><div class="t10-cam"><img class="t10-img" src="img/t10/house-1200.webp" srcset="img/t10/house-1200.webp 1200w, img/t10/house-2000.webp 2000w" sizes="(min-width:900px) 1180px, 200vw" width="1200" height="1000" alt="斜め上から見た家。雨漏りしやすい10か所に、1位から10位の番号が付いています" loading="lazy" decoding="async"><img class="t10-img t10-fuyu" data-src="img/t10/house-fuyu-1400.webp" width="1200" height="1000" alt="" aria-hidden="true">
<svg class="t10-svg" viewBox="0 0 {W} {H}" aria-hidden="true">{"".join(mark(i) for i in range(1, 11))}</svg>{pins}</div>
    <button type="button" class="t10-zm" aria-pressed="false"><span class="a">この場所に寄る</span><span class="b">家全体を見る</span></button></div>
   <div class="t10-d" id="t10-d">
    <div class="t10-ps" aria-live="polite">{"".join(panel(s) for s in SPOTS)}
     <button type="button" class="t10-nv t10-nv--p" aria-label="前の順位">‹</button><button type="button" class="t10-nv t10-nv--n" aria-label="次の順位">›</button></div>
    <div class="t10-cta"><div class="t10-cta-t"><p class="t10-cta-h">ここが気になったら、写真を送るだけ</p>
     <p class="t10-ask"><b>撮る物</b>{asks}</p></div>
     <a class="am-btn am-btn--line" href="https://lin.ee/pHT9DIb" target="_blank" rel="noopener">写真を送って見積り（LINE）</a>
     <a class="am-btn am-btn--tel" href="tel:0196568345" target="_top">電話 019-656-8345</a>
     <p class="t10-sm">調査・見積りは無料。どこか分からないときは、濡れている場所の写真だけでも大丈夫です。屋根には上がらないでください。</p></div>
   </div>
   <div class="t10-l"><h3 class="t10-lh">症状からさがす</h3><ol>{rows}</ol></div>
  </div>
  <p class="t10-ft"><a href="{S}amamori-ranking" target="_top">10か所すべてを、写真と図でくわしく見る →</a><small>1〜3位は、当社が岩手の現場で多く直している場所。4〜10位は、現場の感覚に統計や全国の情報を重ねた順です。</small></p>
 </div>
<script>{js}</script>
</section>'''
open(f'{D}/ranking.html', 'w').write(out); print(len(out.encode()))
