"""親ページと小ページを組み立てる。使い方: pages.py 元の index.html 出力先 [--novideo]
元のページの欄（section）をそのまま使い、置き場所だけを変える。"""
import sys,os,re,json,hashlib,shutil
import kotoba
H=os.path.dirname(os.path.abspath(__file__)); rd=lambda p:open(os.path.join(H,p),encoding='utf-8').read()
SRC,OUT=sys.argv[1:3]; S=open(SRC,encoding='utf-8').read()
_x='心木を使わないので、瓦棒葺きより'; assert S.count(_x)==2; S=S.replace(_x,'部材が少なく、瓦棒葺きより')   # 岩手の瓦棒は心木なしが普通
def put(name,txt):
    txt=kotoba.fix(txt)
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
HIDE={'77099d_be63afc0d24f4a6aa9ee46560f2ecb46~mv2.webp'}   # 合板が写っている写真（瓦棒葺きのカバーは合板を張らない）
G2=[dict(x,p=[y for y in x['p'] if y[0] not in HIDE],**({'m':x['m'].replace('、野地板12mm','')} if x.get('m') else {})) for x in G]; assert sum(len(x['p']) for x in G)-sum(len(x['p']) for x in G2)==1 and '野地板12' not in json.dumps([x for x in G2 if x['i']==278],ensure_ascii=False)
sgj=rd('sg.js').replace('/*DATA*/[]',json.dumps(G2,ensure_ascii=False,separators=(',',':'))); sgj=one(sgj,"if(CFG.only)DATA=DATA.filter(function(e){return e.k===CFG.only});","if(CFG.only)DATA=DATA.filter(function(e){return e.k===CFG.only});\nvar CM=R.getAttribute('data-mat');if(CM)DATA=DATA.filter(function(e){return(e.h+(e.m||'')).indexOf(CM)>=0});")
novid='--novideo' in sys.argv
kbh=rd('kb.html'); kbh=re.sub(r' <div class="kb-v" id="kbV">.*?\n </div>\n\n','',kbh,flags=re.S) if novid else kbh
kbh=re.sub(r' <div class="kb-o" id="kbO">.*?\n </div>\n','',kbh,flags=re.S) if novid else kbh
for k in('POSTER2','HD2','SD2','POSTER','HD','SD'): kbh=kbh.replace('@'+k+'@',A.get(k,''))
J=dict(sg=put('sg.js',sgj),kb=put('kb.js',rd('kb.js').replace('/*CH*/{}',json.dumps(A['CH'])).replace("/*MB*/'kb/'",json.dumps(A['MB']))),main=put('main.js',main+'\n'+okyjs))
def gal(first,only='',mat='',title=None,lead=None,order=''):
    g=rd('sg.html'); g=one(g,'data-first="33"',f'data-first="{first}"'+(f' data-only="{only}"' if only else '')+(f' data-mat="{mat}"' if mat else '')+(f' data-lead="{order}"' if order else ''))
    if title: g=one(g,'屋根いちめんの、<br class="sg-sp"><em>施工ギャラリー</em>。',title)
    if lead: g=one(g,'葺き替えとカバー工法の現場で撮った写真を、屋根の形に並べました。',lead)
    return g
# ---- 行き先 ----
U='https://www.takisawaroof.com/'; R=U+'サービス一覧/roof'
def pg(p,h=''): return f'href="{R}{"?p="+p if p else ""}" target="_top" data-pg="{p}"'+(f' data-h="{h}"' if h else '')
def ex(u): return f'href="{U}{u}" target="_top"'
NAV=[('','屋根リフォーム'),('cover','カバー工法'),('fukikae','葺き替え'),('colonial','コロニアル'),('kawarabo','瓦棒葺き'),('*covertahuron30','タフロン30'),('oakridge','オークリッジ'),('zairyo','屋根材と料金'),('nagare','流れ・保証・お支払い')]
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
def cases(k,t,l,drop=()):   # 事例は、そのページの工事だけ
    c=sec('cases'); a=c.index('<article'); b=c.index('</div>',c.rindex('</article>')); L=re.findall(r'<article.*?</article>',c[a:b],re.S); n=[x for x in L if f'data-k="{k}"' in x and not any(d in x for d in drop)]
    c=c[:a]+''.join(n)+c[b:]; c=re.sub(r'<div class="flt".*?</div>\s*','',c,flags=re.S); c=re.sub(r'<h2 class="t">.*?</h2>',f'<h2 class="t">{t}</h2>',c,flags=re.S); return re.sub(r'<p class="lead">.*?</p>',f'<p class="lead">{l}</p>',c,count=1,flags=re.S)
def colo():   # カバー工法の主役：コロニアルに板金の屋根を重ねる（文と金額は施工事例の記事と、料金計算の表から）
    ST=[('279_0','いまのコロニアル','築30年超。割れが多く、雨漏りしていました。'),('279_1','軒先に水切り','コロニアルの先に、特注の板金を15mm差し込みます。強い風でも、軒先があおられにくくなります。'),('279_2','ルーフィング','紫色のシートが、防水の要です。粘着タイプなので、割れた屋根にもぴったり貼り付きます。'),('279_3','板金の屋根','日鉄鋼板のSGLユナイト。軒先から棟へ、横葺きで重ねていきます。'),('279_4','雪止め','前と同じ所に付け直して、完成です。')]
    JB=[('279_5','279_0','盛岡市','colonial-bubun-cover-morioka','雨漏りした一面だけを重ねる','築30年超・3日','約30<small>万円（一面・目安）</small>'),('282_3','282_0','仙台市','sendai-colonial-cover-orange','オレンジの横葺きを重ねる','築35年・約90㎡','約90<small>万円（目安）</small>'),
        ('210_3','210_0','盛岡市',BY[210]['u'].split('/post/')[1],'黒い横葺きを重ねる','30年前のコロニアル・雪止めを多めに',''),('47_5','47_0','矢巾町',BY[47]['u'].split('/post/')[1],'タフロン30を重ねる','雪止めと雨どいも同時に交換','')]
    st=''.join(f'<li><div class="im"><img src="{ph(k,720,720) if i==0 else ph(k,560,560)}" alt="盛岡市の現場：{t}" loading="lazy" decoding="async"></div><h4><b class="num">{i+1}</b>{t}</h4><p>{d}</p></li>' for i,(k,t,d) in enumerate(ST))
    jb=''.join(f'<article><button type="button" class="cc-p" data-sw aria-pressed="false" aria-label="{a}の現場。押すと施工前と入れ替わります"><img class="x" src="{ph(x,900,675)}" alt="{a}｜{t}（施工後）" loading="lazy" decoding="async"><img class="y" src="{ph(y,900,675)}" alt="{a}｜施工前のコロニアル" loading="lazy" decoding="async"></button><div><p class="pl"><b>{a}</b>{d}</p><h4>{t}</h4>'+(f'<p class="yn"><strong class="num">{y_}</strong></p>' if y_ else '')+f'<a class="more" {ex("post/"+u)}>{a}の記事を読む</a></div></article>' for x,y,a,u,t,d,y_ in JB)
    v=re.search(r'<div class="vid" id="ykv">.*?</div>',body,re.S).group(0)
    return f'''<section class="cc" id="colocover"><div class="wrap">
 <h2 class="t">いちばん多いのは、<br>コロニアルに<br class="only-sp"><em>板金を重ねる工事。</em></h2>
 <p class="lead">割れや色あせが出てきたコロニアルを、はがさずに残します。ルーフィング（防水シート）を貼って、その上に金属の横葺き屋根をかぶせる工事です。</p>
 <h3>盛岡市の現場で見る、重ねる順番</h3>
 <ol class="cc-s">{st}</ol>
 <div class="cc-v"><div><h3>順番を、約1分の3Dで</h3><p>ルーフィング、軒先の唐草、谷の板金、横葺き、棟板金、雪止め。屋根ができあがるまでを、通しで見られます。</p></div>{v}</div>
</div>
<div class="cc-y"><div class="wrap"><p>同じ家で比べた目安<small>コロニアルから横葺きへ　30坪・2階建て・足場込み・税別</small></p><p class="c"><span>重ねる</span><strong class="num">99<small>〜119万円</small></strong></p><p><span>はがす</span><strong class="num">110<small>〜132万円</small></strong></p><button type="button" class="btn red" data-go="price">わが家の広さで計算する</button>
<p class="n">2001年ごろより前のコロニアルは、石綿を含みます。はがすと、飛び散りを防ぐ手間と処分の費用が加わります。重ねる工事なら、その分がかかりません。</p></div></div>
<div class="wrap">
 <h3>コロニアルに重ねた現場</h3>
 <p class="cc-l">小さい写真が施工前。押すと入れ替わります。</p>
 <div class="cc-j">{jb}</div>
 <a class="cc-k" {pg("colonial")}>うちのコロニアルは、まだ塗れる？<span>傷み方の見分け方を見る</span></a>
</div></section>
'''
FIN=re.sub(r'[\w.+-]+@takisawaroof\.com','@@MAIL@@',sec('fin'))
trust=body[body.index('<div class="trust">'):body.index('<nav class="toc"')]
# ---- ページ ----
KW='<a '+pg('kawarabo')+'>'
P={}
P['']=('屋根リフォーム（葺き替え・カバー工法）｜瀧澤屋根工業',hero()+trust
 +panels('いまの屋根から選ぶ。','屋根の種類ごとに、傷み方と直し方をまとめています。近いものを押してください。',[
  (pg('colonial'),ph('282_0',760,1000),'コロニアル','板金の屋根を<wbr>重ねる<wbr>カバー工法が、<wbr>いちばん<wbr>多い屋根'),
  (pg('kawarabo'),ph('49_0',760,1000),'瓦棒葺き','縦に棒が<wbr>並んだ、<wbr>岩手で<wbr>よく見かける屋根'),
  (ex('totan-yane-fukikae'),ph('100_0',760,1000),'板金屋根','サビや穴が<wbr>出てきた<wbr>金属の屋根に'),
  (ex('yokobuki-fukikae'),ph('286_0',760,1000),'横葺き','横に段が<wbr>並んだ、<wbr>金属の屋根に'),
  (ex('kawara-kinzoku-fukikae'),'gs2/p_kawara.webp','瓦','重い瓦を<wbr>おろして、<wbr>軽い金属屋根に')])
 +rows('新しい屋根材から選ぶ。','どれも当社の職人が葺いています。金額はカバー工法の目安です。',[
  (pg('cover','colocover'),ph('210_1',560,340),'横葺きの板金','コロニアルに重ねるなら、まずこれ。軽い金属の屋根を、軒先から横向きに葺いていきます。','カバー工法','99<small>〜119万円</small>'),
  (ex('covertahuron30'),ph('47_5',560,340),'タフロン30','塗膜・変退色・穴あきに30年の保証（メーカー）。木目と深い陰影のある金属屋根。','カバー工法','185<small>〜222万円</small>'),
  (pg('oakridge'),ph('205_1',560,340),'オークリッジ','石粒のアスファルトシングル。雪が落ちにくく、塗り替えもいらない。300棟以上を施工。','カバー工法','109<small>〜131万円</small>'),
  (pg('kawarabo'),ph('35_5',560,340),'立平葺き','ゆるい屋根でも葺ける縦葺きの金属屋根。瓦棒葺きに重ねるなら、まずこれ。','カバー工法','103<small>〜123万円</small>'),
  (ex('omega10'),'a/momega-480-8a5d94f3d8.webp','オメガ10','土を焼いた色のフランス瓦。社長の自宅の屋根もこれ。','葺き替え','211<small>万円〜</small>')],
  f'30坪・2階建て・足場込み・税別の目安です。ほかの屋根材は、<a {pg("zairyo")}>屋根材と料金のページ</a>で、3Dの家に着せ替えて選べます。')
 +one(sec('shindan'),'<button class="btn wh" data-go="price">',f'<a class="btn" id="dgT" hidden {pg("cover")}>くわしく見る</a><button class="btn wh" data-go="price">')+sec('genba')+sec('guide')+pager((pg('zairyo'),ph('237_0',900,420),'14種類を3Dの家で','屋根材と料金'),(pg('nagare'),ph('54_3',900,420),'ご相談から1年後の点検まで','流れ・保証・お支払い'))+FIN)
P['cover']=('カバー工法｜屋根リフォーム｜瀧澤屋根工業',hero1('c','カバー工法','いまの屋根をはがさずに、新しい屋根を重ねる工事です。いちばん多いのは、コロニアルに板金の屋根を重ねる組み合わせ。はがす手間と捨てる費用がいらないので、葺き替えより安く、早く終わります。',[('費用','99<small>万円〜</small>','y'),('工期','1週間前後',''),('工事中','住みながらできます','')])
 +colo()+fits('重ねていい屋根と、<br class="only-sp">だめな屋根。','カバー工法が合う',['割れや色あせが出てきたコロニアル','サビが出てきた板金屋根や瓦棒葺き','石綿を含むコロニアル（はがさずに済みます）','屋根材は傷んでも、下地はしっかりしている'],'葺き替えになる',['瓦屋根（瓦の上には重ねられません）','雨漏りで、野地板が広く傷んでいる','歩くと、ぶかぶか沈む'],f'どちらになるかは、職人が屋根に上がって確かめます。<a {pg("fukikae")}>葺き替えのページを見る</a>')
 +panels('ほかの重ね方。','いまの屋根と、選ぶ屋根材で変わります。くわしい中身は、それぞれのページで。',[
  (pg('kawarabo'),ph('99_2',760,1000),'瓦棒葺きに重ねる','ルーフィングを敷いて、新しい屋根材をかぶせるだけの工事'),
  (ex('covertahuron30'),ph('47_6',760,1000),'タフロン30を重ねる','30年保証の金属屋根'),
  (pg('oakridge'),ph('184_3',760,1000),'オークリッジを重ねる','石粒の、雪が落ちにくい屋根')])
 +gal(282,'c',order='282,279,210,47,208',title='カバー工法の、<br class="sg-sp"><em>施工ギャラリー</em>。',lead='はがさずに重ねた屋根の写真を、屋根の形に並べました。')
 +cases('cover','ほかの、<br class="only-sp">カバー工法の事例。','オークリッジや瓦棒葺きの現場です。写真を押すと、施工前に切り替わります。',('矢巾町',))+sec('inside')
 +pager((pg('colonial'),ph('210_0',900,420),'割れの見分け方と、石綿のこと','コロニアル'),(pg('fukikae'),ph('35_4',900,420),'下地まで傷んでいたら','葺き替え'))+FIN)
P['fukikae']=('葺き替え｜屋根リフォーム｜瀧澤屋根工業',hero1('f','葺き替え','古い屋根をはがして、下地から新しくする工事です。屋根材も防水シートも、すべて新品になります。当社にいちばん多いご依頼です。',[('費用','110<small>万円〜</small>','y'),('雨漏り','原因の下地から直せます',''),('瓦から','軽くなって、地震に強く','')])
 +fits('はがしたほうがいい屋根。','葺き替えが合う',['雨漏りで、野地板まで傷んでいる','サビて穴があいた金属の屋根','重い瓦を、軽い金属屋根にしたい','歩くと、ぶかぶか沈む'],'カバー工法で済むことも',['割れや色あせだけで、下地はしっかりしている','費用と工期をおさえたい'],f'下地がまだ使えるなら、重ねるほうが安く済みます。<a {pg("cover")}>カバー工法のページを見る</a>')
 +panels('いまの屋根から選ぶ。','屋根の種類ごとに、はがし方も新しい屋根材も変わります。',[
  (ex('サービス一覧/kawarabo-tatehira'),ph('157_0',760,1000),'瓦棒葺きから<wbr>立平葺きへ','はがして<wbr>葺き替える<wbr>流れを3Dで'),
  (ex('totan-yane-fukikae'),ph('33_0',760,1000),'板金屋根から','塗るか、重ねるか、替えるか'),
  (ex('yokobuki-fukikae'),ph('286_4',760,1000),'横葺きから','SGLユナイトでの<wbr>葺き替えと金額'),
  (ex('kawara-kinzoku-fukikae'),'gs2/p_kawara.webp','瓦から金属へ','屋根を軽くする<wbr>葺き替え'),
  (ex('omega10'),'a/momega-480-8a5d94f3d8.webp','フランス瓦 <wbr>オメガ10へ','土を焼いた色の屋根に')])
 +gal(33,'f',title='葺き替えの、<br class="sg-sp"><em>施工ギャラリー</em>。',lead='はがして新しくした屋根の写真を、屋根の形に並べました。')
 +cases('fuki','葺き替えの、<br class="only-sp">施工事例と金額。','写真を押すと、施工前に切り替わります。')+sec('ba')+sec('snow')
 +pager((pg('zairyo'),ph('237_0',900,420),'14種類を3Dの家で','屋根材と料金'),(pg('cover'),ph('278_6',900,420),'はがさずに済むなら','カバー工法'))+FIN)
P['kawarabo']=('瓦棒葺きのカバー工法｜屋根リフォーム｜瀧澤屋根工業',kbh+'\n'+pager((ex('サービス一覧/kawarabo-tatehira'),ph('157_3',900,420),'下地まで傷んでいたら','はがして立平葺きへ'),(pg('zairyo'),ph('35_6',900,420),'14種類を3Dの家で','屋根材と料金'))+FIN)
P['colonial']=('コロニアルのカバー工法｜屋根リフォーム｜瀧澤屋根工業','<section class="pt" id="top"><div class="wrap"><h1>コロニアル</h1><p>薄い板を重ねた、スレートとも呼ばれる屋根です。割れや色あせが出てきたら、まず塗れる時期かどうかを見分けます。</p></div></section>\n'+sec('colonial')
 +gal(282,'c',mat='コロニアル',title='コロニアルに重ねた、<br class="sg-sp"><em>施工ギャラリー</em>。',lead='コロニアルに新しい屋根を重ねた現場の写真を、屋根の形に並べました。')
 +pager((pg('cover'),ph('282_3',900,420),'板金を重ねる順番と、実際の金額','カバー工法'),(ex('コロニアル'),ph('184_4',900,420),'年代や種類も知りたいとき','コロニアル屋根のすべて'))+FIN)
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
    h=kotoba.fix(h); assert not kotoba.left(h),(p,kotoba.left(h))
    open(f'{OUT}/{p or "index"}.html','w',encoding='utf-8').write(h); print((p or 'index').ljust(9),len(h.encode())//1024,'KB',[i for i in re.findall(r'<section[^>]*\bid="([\w-]+)"',b)])
