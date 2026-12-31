"""親ページと小ページを組み立てる。使い方: pages.py 元の index.html 出力先 [--novideo]
元のページの欄（section）をそのまま使い、置き場所だけを変える。"""
import sys,os,re,json,hashlib,shutil
H=os.path.dirname(os.path.abspath(__file__)); rd=lambda p:open(os.path.join(H,p),encoding='utf-8').read()
SRC,OUT=sys.argv[1:3]; S=open(SRC,encoding='utf-8').read()
def put(name,txt):
    h=hashlib.sha1(txt.encode()).hexdigest()[:10]; b,e=name.rsplit('.',1); f=f'g/{b}-{h}.{e}'; os.makedirs(OUT+'/g',exist_ok=True); open(f'{OUT}/{f}','w',encoding='utf-8').write(txt); return f
def one(s,a,b):
    assert s.count(a)==1,(a[:70],s.count(a)); return s.replace(a,b)
# ---- 元のページの部品 ----
body=S[S.index('<main>')+6:S.index('</main>')]
def sec(i):
    a=body.rindex('<section',0,body.index(f'id="{i}"')); return body[a:body.index('</section>',a)+10]
css='\n'.join(re.findall(r'<style[^>]*>(.*?)</style>',S,re.S)); assert '@' in css
tkgo=re.search(r'<script id="tk-go">(.*?)</script>',S,re.S).group(1)
main=max(re.findall(r'<script>(.*?)</script>',S,re.S),key=len); okyjs=re.search(r'<script id="oky-js">(.*?)</script>',S,re.S).group(1); aj=re.search(r'<script>(window\.__A=.*?)</script>',S,re.S).group(1)
TELL='var hT=0,h0=0;function tell(H,h){if(W.parent===W)return false;try{W.parent.postMessage({tk:"gz-h",h:Math.ceil(H)+4,w:W.innerWidth},"*")}catch(_){}if(H<=h-2)return true;if(!h0)h0=Date.now();var n=4000-(Date.now()-h0);if(n<=0)return false;clearTimeout(hT);hT=setTimeout(fit,n+50);return true}\n'
main=one(main,'function fit(){',TELL+'function fit(){'); main=one(main,'if(H<=h-2)break;z=z*(h-4)/H;set()','if(!i&&tell(H,h))break;if(H<=h-2)break;z=z*(h-4)/H;set()')
main=one(main,'if(m&&h>5000){','if(m&&(h>5000||W.parent!==W)){'); main=one(main,"if(h>5000&&fM.getBoundingClientRect()","if((h>5000||W.parent!==W)&&fM.getBoundingClientRect()")
main=one(main,"$('#flt').addEventListener(","$('#flt')&&$('#flt').addEventListener(")
LINE=re.search(r'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2\.5.*?</svg>',S,re.S).group(0)
# ---- ギャラリーと瓦棒 ----
G=json.load(open(H+'/../out/gallery.json',encoding='utf-8')); BY={x['i']:x for x in G}
def ph(k,w,h,q=80): i,n=map(int,k.split('_')); return f'https://static.wixstatic.com/media/{BY[i]["p"][n][0]}/v1/fill/w_{w},h_{h},al_c,q_{q},enc_auto/x.jpg'
A=json.loads(rd('assets.json')); HA=json.loads(rd('hero.json'))
F=dict(base=put('base.css',css),pg=put('pg.css',re.sub(r'\n\s*','\n',rd('pg.css'))),sg=put('sg.css',re.sub(r'\n\s*','\n',rd('sg.css'))),kb=put('kb.css',re.sub(r'\n[ ]+','\n',rd('kb.css'))))
sgj=rd('sg.js').replace('/*DATA*/[]',json.dumps(G,ensure_ascii=False,separators=(',',':'))); sgj=one(sgj,"if(CFG.only)DATA=DATA.filter(function(e){return e.k===CFG.only});","if(CFG.only)DATA=DATA.filter(function(e){return e.k===CFG.only});\nvar CM=R.getAttribute('data-mat');if(CM)DATA=DATA.filter(function(e){return(e.h+(e.m||'')).indexOf(CM)>=0});")
novid='--novideo' in sys.argv
kbh=rd('kb.html'); kbh=re.sub(r' <div class="kb-v" id="kbV">.*?\n </div>\n\n','',kbh,flags=re.S) if novid else kbh
for k in('POSTER','HD','SD'): kbh=kbh.replace('@'+k+'@',A[k])
J=dict(sg=put('sg.js',sgj),kb=put('kb.js',rd('kb.js').replace('/*CH*/{}',json.dumps(A['CH'])).replace("/*MB*/'kb/'",json.dumps(A['MB']))),main=put('main.js',main+'\n'+okyjs))
def gal(first,only='',mat='',title=None,lead=None):
    g=rd('sg.html'); g=one(g,'data-first="33"',f'data-first="{first}"'+(f' data-only="{only}"' if only else '')+(f' data-mat="{mat}"' if mat else ''))
    if title: g=one(g,'屋根いちめんの、<br class="sg-sp"><em>施工ギャラリー</em>。',title)
    if lead: g=one(g,'葺き替えとカバー工法の現場で撮った写真を、屋根の形に並べました。',lead)
    return g
# ---- 行き先 ----
U='https://www.takisawaroof.com/'; R=U+'サービス一覧/roof'
def pg(p,h=''): return f'href="{R}{"?p="+p if p else ""}" target="_top" data-pg="{p}"'+(f' data-h="{h}"' if h else '')
def ex(u): return f'href="{U}{u}" target="_top"'
NAV=[('','屋根リフォーム'),('cover','カバー工法'),('fukikae','葺き替え'),('kawarabo','瓦棒葺き'),('colonial','コロニアル'),('*covertahuron30','タフロン30'),('oakridge','オークリッジ'),('zairyo','屋根材と料金'),('nagare','流れ・保証・お支払い')]
def nav(me): return '<nav class="pn" aria-label="屋根リフォームのページ"><div class="wrap">'+''.join(f'<a {ex(p[1:]) if p[:1]=="*" else pg(p)}{" aria-current=page" if p==me else ""}>{n}</a>' for p,n in NAV)+'</div></nav>\n'
CHV='<em><u>くわしく見る</u><svg viewBox="0 0 12 20" width="9" height="15" aria-hidden="true"><path d="M2 2l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></em>'
CTA=f'<a class="btn line" href="https://lin.ee/pHT9DIb" target="_blank" rel="noopener">{LINE}<span class="bt">LINEで屋根の写真を送る<small>相談・見積り無料</small></span></a>'
def video(k,only=False):
    v=''.join(f'<video data-k="{q}" muted playsinline preload="none" data-pc="{HA[q+"pc"]}" data-sp="{HA[q+"sp"]}"></video>' for q in ('c','f') if not only or q==k)
    return f'<div class="h3-v" aria-hidden="true"><picture><source media="(max-width:999px)" srcset="{HA["p_sp"]}"><img src="{HA["p_pc"]}" width="1440" height="810" alt="" fetchpriority="high" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></picture>{v}</div>'
def hero():
    return f'''<section class="h3" id="top" data-k="c"><div class="wrap h3-w">
 <h1 class="h3-t">重ねるか、<br>はがすか。</h1>
 <p class="h3-l">屋根リフォームの工事は2つです。職人が屋根に上がり、下地まで確かめてから、お家に合うほうをご提案します。まだ塗装で守れる屋根なら、正直にそうお伝えします。</p>
 {video('c')}
 <ol class="h3-s"></ol>
 <div class="h3-c">
  <a {pg('cover')} data-k="c" class="on"><div><b>カバー工法</b><span>いまの屋根に重ねる</span></div><strong class="num">99<small>万円〜</small></strong>{CHV}</a>
  <a {pg('fukikae')} data-k="f"><div><b>葺き替え</b><span>古い屋根をはがす</span></div><strong class="num">110<small>万円〜</small></strong>{CHV}</a>
 </div>
 <div class="h3-a">{CTA}</div>
 <p class="h3-n">金額は30坪・2階建て・足場込み・税別の目安です。</p>
</div></section>
'''
def hero1(k,h,l,fx):
    return f'''<section class="h3 solo" id="top" data-k="{k}"><div class="wrap h3-w">
 <h1 class="h3-t">{h}</h1>
 <p class="h3-l">{l}</p>
 {video(k,True)}
 <ol class="h3-s"></ol>
 <dl class="fx">{''.join(f'<div class="{c}"><dt>{a}</dt><dd class="{"num" if c else ""}">{b}</dd></div>' for a,b,c in fx)}</dl>
 <div class="h3-a"><a class="btn go1" {pg('zairyo','price')}><span class="bt">わが家の広さで計算する</span></a>{CTA}</div>
 <p class="h3-n">金額は30坪・2階建て・足場込み・税別の目安です。</p>
</div></section>
'''
def panels(t,lead,L):
    return f'<section class="pv"><div class="wrap"><h2 class="t">{t}</h2><p class="lead">{lead}</p></div><div class="pv-g">'+''.join(f'<a {h}><img src="{i}" alt="" loading="lazy" decoding="async"><div><h3>{n}</h3><p>{d}</p></div></a>' for h,i,n,d in L)+'</div></section>\n'
def rows(t,lead,L,nt):
    return f'<section class="tkr"><div class="wrap"><h2 class="t">{t}</h2><p class="lead">{lead}</p><ul>'+''.join(f'<li><a {h}><div class="im"><img src="{i}" alt="" loading="lazy" decoding="async"></div><div><h3>{n}</h3><p>{d}</p></div><div class="y"><b>{k}</b><strong class="num">{y}</strong></div></a></li>' for h,i,n,d,k,y in L)+f'</ul><p class="nt">{nt}</p></div></section>\n'
OKI='<svg viewBox="0 0 20 20" fill="none" stroke="#DA0813" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 8 15.5 17 5"/></svg>'; NGI='<svg viewBox="0 0 20 20" fill="none" stroke="#8a929c" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15"/></svg>'
def fits(t,a,ok,b,ng,p):
    li=lambda i,L:''.join(f'<li>{i}{x}</li>' for x in L); return f'<section class="ft"><div class="wrap"><h2 class="t">{t}</h2><div class="ft-g"><div><h3>{a}</h3><ul>{li(OKI,ok)}</ul></div><div class="no"><h3>{b}</h3><ul>{li(NGI,ng)}</ul><p>{p}</p></div></div></div></section>\n'
def pager(*L): return '<nav class="pg2" aria-label="つぎに見るページ">'+''.join(f'<a {h}><img src="{i}" alt="" loading="lazy" decoding="async"><div><span>{s}</span><b>{n}</b></div></a>' for h,i,s,n in L)+'</nav>\n'
def cases(k,t,l):   # 事例は、そのページの工事だけ
    c=sec('cases'); a=c.index('<article'); b=c.index('</div>',c.rindex('</article>')); L=re.findall(r'<article.*?</article>',c[a:b],re.S); n=[x for x in L if f'data-k="{k}"' in x]
    c=c[:a]+''.join(n)+c[b:]; c=re.sub(r'<div class="flt".*?</div>\s*','',c,flags=re.S); c=re.sub(r'<h2 class="t">.*?</h2>',f'<h2 class="t">{t}</h2>',c,flags=re.S); return re.sub(r'<p class="lead">.*?</p>',f'<p class="lead">{l}</p>',c,count=1,flags=re.S)
FIN=re.sub(r'[\w.+-]+@takisawaroof\.com','@@MAIL@@',sec('fin'))
trust=body[body.index('<div class="trust">'):body.index('<nav class="toc"')]
# ---- ページ ----
KW='<a '+pg('kawarabo')+'>'
P={}
P['']=('屋根リフォーム（葺き替え・カバー工法）｜瀧澤屋根工業',hero()+trust
 +panels('いまの屋根から選ぶ。','屋根の種類ごとに、傷み方と直し方をまとめています。近いものを押してください。',[
  (pg('kawarabo'),ph('278_0',760,1000),'瓦棒葺き','縦に棒が並んだ、岩手でいちばん多い屋根'),
  (pg('colonial'),ph('282_0',760,1000),'コロニアル','薄い板を重ねた屋根。割れや色あせに'),
  (ex('totan-yane-fukikae'),ph('100_0',760,1000),'トタン','サビや穴が出てきた金属の屋根に'),
  (ex('kawara-kinzoku-fukikae'),'gs2/p_kawara.webp','瓦','重い瓦をおろして、軽い金属屋根に')])
 +rows('新しい屋根材から選ぶ。','どれも当社の職人が葺いています。金額はカバー工法の目安です。',[
  (ex('covertahuron30'),ph('47_5',560,340),'タフロン30','塗膜・変退色・穴あきに30年の保証（メーカー）。木目と深い陰影のある金属屋根。','カバー工法','185<small>〜222万円</small>'),
  (pg('oakridge'),ph('205_1',560,340),'オークリッジ','石粒のアスファルトシングル。雪が落ちにくく、塗り替えもいらない。300棟以上を施工。','カバー工法','109<small>〜131万円</small>'),
  (pg('kawarabo'),ph('35_5',560,340),'立平葺き','ゆるい屋根でも葺ける縦葺きの金属屋根。瓦棒葺きに重ねるなら、まずこれ。','カバー工法','103<small>〜123万円</small>'),
  (ex('omega10'),'a/momega-480-8a5d94f3d8.webp','オメガ10','土を焼いた色のフランス瓦。社長の自宅の屋根もこれ。','葺き替え','211<small>万円〜</small>')],
  f'30坪・2階建て・足場込み・税別の目安です。ほかの屋根材は、<a {pg("zairyo")}>屋根材と料金のページ</a>で、3Dの家に着せ替えて選べます。')
 +one(sec('shindan'),'<button class="btn wh" data-go="price">',f'<a class="btn" id="dgT" hidden {pg("cover")}>くわしく見る</a><button class="btn wh" data-go="price">')+sec('genba')+sec('guide')+pager((pg('zairyo'),ph('237_0',900,420),'14種類を3Dの家で','屋根材と料金'),(pg('nagare'),ph('54_3',900,420),'ご相談から1年後の点検まで','流れ・保証・お支払い'))+FIN)
P['cover']=('カバー工法｜屋根リフォーム｜瀧澤屋根工業',hero1('c','カバー工法','いまの屋根をはがさずに、新しい屋根を重ねる工事です。はがす手間と捨てる費用がいらないので、葺き替えより安く、早く終わります。',[('費用','99<small>万円〜</small>','y'),('工期','1週間前後',''),('工事中','住みながらできます','')])
 +fits('重ねていい屋根と、<br class="only-sp">だめな屋根。','カバー工法が合う',['割れや色あせが出てきたコロニアル','サビが出てきたトタンや瓦棒葺き','石綿を含むコロニアル（はがさずに済みます）','屋根材は傷んでも、下地はしっかりしている'],'葺き替えになる',['瓦屋根（瓦の上には重ねられません）','雨漏りで、野地板が広く傷んでいる','歩くと、ぶかぶか沈む'],f'どちらになるかは、職人が屋根に上がって確かめます。<a {pg("fukikae")}>葺き替えのページを見る</a>')
 +panels('いまの屋根と、重ねる屋根材。','屋根によって、合う重ね方が変わります。くわしい中身は、それぞれのページで。',[
  (pg('kawarabo'),ph('278_7',760,1000),'瓦棒葺きに重ねる','岩手でいちばん多い組み合わせ。3Dと実際の金額'),
  (ex('covertahuron30'),ph('47_6',760,1000),'タフロン30を重ねる','30年保証の金属屋根'),
  (pg('oakridge'),ph('184_3',760,1000),'オークリッジを重ねる','石粒の、雪が落ちにくい屋根'),
  (pg('colonial'),ph('210_0',760,1000),'コロニアルに重ねる','割れの見分け方から、石綿のことまで')])
 +gal(47,'c',title='カバー工法の、<br class="sg-sp"><em>施工ギャラリー</em>。',lead='はがさずに重ねた屋根の写真を、屋根の形に並べました。')
 +cases('cover','カバー工法の、<br class="only-sp">施工事例。','写真を押すと、施工前に切り替わります。')+sec('inside')
 +pager((pg('kawarabo'),ph('99_3',900,420),'岩手でいちばん多い屋根','瓦棒葺きに重ねる'),(pg('fukikae'),ph('35_4',900,420),'下地まで傷んでいたら','葺き替え'))+FIN)
P['fukikae']=('葺き替え｜屋根リフォーム｜瀧澤屋根工業',hero1('f','葺き替え','古い屋根をはがして、下地から新しくする工事です。屋根材も防水シートも、すべて新品になります。当社にいちばん多いご依頼です。',[('費用','110<small>万円〜</small>','y'),('雨漏り','原因の下地から直せます',''),('瓦から','軽くなって、地震に強く','')])
 +fits('はがしたほうがいい屋根。','葺き替えが合う',['雨漏りで、野地板まで傷んでいる','サビて穴があいた金属の屋根','重い瓦を、軽い金属屋根にしたい','歩くと、ぶかぶか沈む'],'カバー工法で済むことも',['割れや色あせだけで、下地はしっかりしている','費用と工期をおさえたい'],f'下地がまだ使えるなら、重ねるほうが安く済みます。<a {pg("cover")}>カバー工法のページを見る</a>')
 +panels('いまの屋根から選ぶ。','屋根の種類ごとに、はがし方も新しい屋根材も変わります。',[
  (ex('サービス一覧/kawarabo-tatehira'),ph('157_0',760,1000),'瓦棒葺きから立平葺きへ','はがして葺き替える流れを3Dで'),
  (ex('totan-yane-fukikae'),ph('33_0',760,1000),'トタンから','塗るか、重ねるか、替えるか'),
  (ex('kawara-kinzoku-fukikae'),'gs2/p_kawara.webp','瓦から金属へ','屋根を軽くする葺き替え'),
  (ex('omega10'),'a/momega-480-8a5d94f3d8.webp','フランス瓦 オメガ10へ','土を焼いた色の屋根に')])
 +gal(33,'f',title='葺き替えの、<br class="sg-sp"><em>施工ギャラリー</em>。',lead='はがして新しくした屋根の写真を、屋根の形に並べました。')
 +cases('fuki','葺き替えの、<br class="only-sp">施工事例と金額。','写真を押すと、施工前に切り替わります。')+sec('ba')+sec('snow')
 +pager((pg('zairyo'),ph('237_0',900,420),'14種類を3Dの家で','屋根材と料金'),(pg('cover'),ph('278_6',900,420),'はがさずに済むなら','カバー工法'))+FIN)
P['kawarabo']=('瓦棒葺きのカバー工法｜屋根リフォーム｜瀧澤屋根工業',kbh+'\n'+pager((ex('サービス一覧/kawarabo-tatehira'),ph('157_3',900,420),'下地まで傷んでいたら','はがして立平葺きへ'),(pg('zairyo'),ph('35_6',900,420),'14種類を3Dの家で','屋根材と料金'))+FIN)
P['colonial']=('コロニアルのカバー工法｜屋根リフォーム｜瀧澤屋根工業','<section class="pt" id="top"><div class="wrap"><h1>コロニアル</h1><p>薄い板を重ねた、スレートとも呼ばれる屋根です。割れや色あせが出てきたら、まず塗れる時期かどうかを見分けます。</p></div></section>\n'+sec('colonial')
 +gal(282,'c',mat='コロニアル',title='コロニアルに重ねた、<br class="sg-sp"><em>施工ギャラリー</em>。',lead='コロニアルに新しい屋根を重ねた現場の写真を、屋根の形に並べました。')
 +pager((ex('コロニアル'),ph('184_4',900,420),'年代や種類も知りたいとき','コロニアル屋根のすべて'),(pg('zairyo'),ph('237_0',900,420),'14種類を3Dの家で','屋根材と料金'))+FIN)
OK=[('205_1','テラコッタ'),('237_0','シャトーグリーン'),('146_1','オニキスブラック'),('84_3','ハーバーブルー'),('39_5','ブラウンウッド'),('89_4','デザートタン')]
P['oakridge']=('オークリッジ｜屋根リフォーム｜瀧澤屋根工業','<section class="tko" id="top"><div class="tko-g" role="group" aria-label="当社が葺いた色">'+''.join(f'<button type="button" aria-pressed="{"true" if i==0 else "false"}"><img src="{ph(k,1200,1000)}" alt="オークリッジ {n}で葺いた屋根" decoding="async"{" fetchpriority=high" if i==0 else ""}><span>{n}</span></button>' for i,(k,n) in enumerate(OK))+f'''</div><div class="wrap tko-b"><div><h1>オークリッジ</h1><p>表面に石粒をまいた、アメリカのアスファルトシングルです。石粒で雪が落ちにくく、雨音も静か。塗り替えもいりません。上の写真は、すべて当社が葺いた屋根です。</p></div>
<dl><div><dt>カバー工法の目安</dt><dd class="num">109〜131万円<small>30坪・足場込み・税別</small></dd></div><div><dt>当社で葺いた数</dt><dd class="num">300棟以上<small>2024年時点</small></dd></div><div><dt>重さ</dt><dd class="num">約12kg/㎡</dd></div><div><dt>葺ける傾き</dt><dd class="num">2寸から</dd></div><div><dt>色</dt><dd>7色</dd></div></dl></div></section>
'''+gal(39,mat='オークリッジ',title='オークリッジの、<br class="sg-sp"><em>施工ギャラリー</em>。',lead='オークリッジで葺いた現場の写真を、屋根の形に並べました。')+sec('genba')
 +f'''<section class="rl"><div class="wrap"><h2 class="t">見えなくなる所の、<br class="only-sp">決まりごと。</h2><ol><li><strong class="num">5<small>本</small></strong><p>本体は、専用の45mm釘で1枚に5本。棟材は1枚に4本で留めます。</p></li><li><strong class="num">165<small>mm</small></strong><p>本場アメリカと同じく、165mmずつずらして葺き上げます。</p></li><li><strong class="num">180<small>mm</small></strong><p>雨漏りしやすい煙突まわりは、立ち上がりを180mmにします。</p></li></ol><a class="mr" {ex('asphalt-shingle')}>アスファルトシングルの歴史としくみを見る</a></div></section>
'''+pager((pg('zairyo','materials'),ph('120_3',900,420),'3Dの家で、色を着せ替える','屋根材と料金'),(ex('covertahuron30'),ph('47_4',900,420),'30年保証の金属屋根','タフロン30'))+FIN)
P['zairyo']=('屋根材と料金｜屋根リフォーム｜瀧澤屋根工業','<section class="pt" id="top"><div class="wrap"><h1>屋根材と料金</h1><p>3Dの家に14種類の屋根材を着せ替えて、そのままお家の広さで金額を計算できます。名前や電話番号の入力はいりません。</p></div></section>\n'+sec('materials')+sec('price')+sec('hikaku')
 +pager((pg('cover'),ph('278_6',900,420),'重ねる工事','カバー工法'),(pg('fukikae'),ph('35_4',900,420),'はがす工事','葺き替え'))+FIN)
P['nagare']=('流れ・保証・お支払い｜屋根リフォーム｜瀧澤屋根工業','<section class="pt" id="top"><div class="wrap"><h1>流れ・保証・お支払い</h1><p>ご相談から1年後の点検まで。保証、支払い方、補助金、よくある質問もここにまとめています。</p></div></section>\n'+sec('flow')+sec('pay')+sec('why')+sec('faq')+sec('rel')+pager((pg(''),ph('49_7',900,420),'はじめに戻る','屋根リフォーム'),(pg('zairyo','price'),ph('35_6',900,420),'お家の広さで','料金を計算'))+FIN)
WH={}
for p,(t,b) in P.items():
    for i in re.findall(r'<section[^>]*\bid="([\w-]+)"',b): WH.setdefault(i,p)
WH['gallery']='cover'; pj=put('pg.js',rd('pg.js').replace('/*WH*/{}',json.dumps({k:v for k,v in WH.items() if k not in('top','fin')})))
tk=put('go.js',tkgo)
for p,(t,b) in P.items():
    has=lambda x:x in b; gs=re.findall(r'data-go="([^"]+)"',b); miss=[g for g in gs if g not in WH and g!='top']; assert not miss,(p,miss)
    c=[F['base'],F['pg']]+([F['sg']] if has('data-sg') else [])+([F['kb']] if has('id="kawarabo"') else [])
    j=[J['main'],pj]+([J['sg']] if has('data-sg') else [])+([J['kb']] if has('id="kawarabo"') else [])
    pre=f'<link rel="preload" as="image" href="{HA["p_pc"]}" media="(min-width:1000px)" fetchpriority="high"><link rel="preload" as="image" href="{HA["p_sp"]}" media="(max-width:999px)" fetchpriority="high">\n' if has('h3-v') else ''
    h=f'<!doctype html>\n<html lang="ja" data-p="{p}"><head>\n<meta charset="utf-8">\n<meta name="robots" content="noindex, indexifembedded">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>{t}</title>\n{pre}'+'\n'.join(f'<link rel="stylesheet" href="{x}">' for x in c)+f'\n<script src="{tk}"></script>\n</head><body>\n<main>\n{nav(p)}{b}\n</main>\n<script>{aj}</script>\n'+'\n'.join(f'<script src="{x}"></script>' for x in j)+'\n<script src="https://takisawa-chat-assets.vercel.app/cta-track.js" defer></script>\n</body></html>\n'
    open(f'{OUT}/{p or "index"}.html','w',encoding='utf-8').write(h); print((p or 'index').ljust(9),len(h.encode())//1024,'KB',[i for i in re.findall(r'<section[^>]*\bid="([\w-]+)"',b)])
