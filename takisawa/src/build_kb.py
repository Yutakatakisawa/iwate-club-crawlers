"""瓦棒葺き×カバー工法のセクション（kb.html）を作る。事実と金額は施工事例の記事から。"""
import json
D={c['id']:c for c in json.load(open('/tmp/claude-0/s/271456618589/scratchpad/site/cases.json'))['cases']}
def U(n,w,h,q=82):
    i,k=map(int,n.split('_')); return f"https://static.wixstatic.com/media/{D[i]['im'][k]}/v1/fill/w_{w},h_{h},al_c,q_{q},enc_auto/x.jpg"
def im(n,alt,w,h,cls='',sw=None):
    c=f' class="{cls}"' if cls else ''
    return f'<img{c} src="{U(n,w,h)}" width="{w}" height="{h}" alt="{alt}" loading="lazy" decoding="async">'
# 記事に「瓦棒」と書いてある岩手の現場（点検だけの記事と、場所の書いていない記事は数えない）
TOWN={'盛岡市':[278,284,42,69,78,54,35,15,63,49,58,102,170,168,166,157],'花巻市':[9,198],'紫波町':[147,186],'奥州市':[182,111],'滝沢市':[8],'遠野市':[99],'北上市':[176]}
for t,L in TOWN.items():
    for i in L: assert '瓦棒' in json.dumps(D[i],ensure_ascii=False) and t[:2] in D[i]['a']+D[i]['t'],(t,i)
NA=len(TOWN['盛岡市']); NB=sum(map(len,TOWN.values()))-NA
HD='<div class="hd"><i><svg width="24" height="14" viewBox="0 0 24 14" aria-hidden="true"><path d="M7 1 1 7l6 6M17 1l6 6-6 6" fill="none" stroke="#141414" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></i></div>'
def ba(a,b,pl,w,h): return f'<div class="ba" data-ba>{im(a,pl+"｜工事のあと",w,h)}{im(b,pl+"｜工事の前",w,h,"bb")}<span class="lb l">施工前</span><span class="lb r">施工後</span>{HD}</div>'
u=lambda i:D[i]['u']
STEPS=[('いまの屋根','岩手でよく見かけるのは、棒の中に木が入っていない「心木（しんぎ）なし」です。中は空洞で、「通し吊子（つりこ）」という長い金物が、両どなりの板をつかんでいます。','49_1','盛岡市、築40年の瓦棒葺き。塗装がはがれて、サビが出ています'),
('ルーフィングを敷く','いまの瓦棒葺きの上に、じかにルーフィング（防水シート）を敷きます。合板は張りません。棒のでこぼこに沿わせながら、軒先から棟へ重ねていきます。軒先の木が傷んでいれば、先に取り替えます。','99_4','瓦棒の上に、ルーフィングを敷いているところ（遠野市）'),
('新しい屋根をかぶせる','軒先から棟まで1枚で通した立平葺きを並べ、となりの板と折り合わせて締めます。折り目の内側には、止水材が入っています。','278_7','折り合わせたところ。灰色の線が止水材です'),
('雪止めを付けて完成','雪が落ちる側に、雪止めを1列。釘やビスで穴をあけず、折り目をつかんで留めています。','278_8','北側に、折り目1本ごとに付けた雪止め')]
CH=[('いまの屋根','s1'),('中のつくり','s3'),('ルーフィング','s5'),('新しい屋根','s6'),('止水材','s7'),('雪止め','s8'),('完成','s9')]
ROW=[('c','遠野市','平屋の小屋・約70㎡・瓦棒葺きを重ねる・足場なし',600,600,'60万円','税別',99),('c','盛岡市','平屋・約60㎡（4面のうち2面）・立平葺きを重ねる・4日',650,650,'約65万円','',278),
('f','盛岡市','築40年・立平葺きへ・約1週間',1500,1800,'150万〜180万円','税別',49),('f','盛岡市','築50年・約150㎡・外壁の修理も含む・16日',1800,2500,'180万〜250万円','税込',35)]
def bar(r):
    k,p,t,a,b,y,z,i=r; mx=2500
    return f'<li class="{k}"><div class="tx"><b>{p}</b><span>{t}</span></div><div class="br"><i style="--b:{b/mx*100:.1f}%;--q:{a/b*100:.1f}%"></i></div><a href="{u(i)}" target="_top"><strong class="num">{y}</strong>{f"<small>（{z}）</small>" if z else ""}</a></li>'
AFTER=[(49,9,0,'盛岡市','葺き替え','150万〜180万円（税別）'),(35,26,0,'盛岡市','葺き替え','180万〜250万円（税込・外壁の修理も含む）'),(157,6,0,'盛岡市','葺き替え',''),(166,1,0,'盛岡市','葺き替え',''),(182,1,0,'奥州市','葺き替え',''),(54,11,10,'盛岡市','葺き替え','1面だけ'),(15,1,0,'盛岡市','葺き替え',''),(176,1,0,'北上市','葺き替え','')]
def af(r):
    i,a,b,p,k,y=r
    return f'<button type="button" class="kb-p" data-kb-p aria-label="{p}の瓦棒葺き。押すと施工前と入れ替わります"><span class="pw">{im(f"{i}_{a}",f"{p}｜瓦棒葺きを{k}たあと".replace("葺き替えた","葺き替えた"),520,390,"x")}{im(f"{i}_{b}",f"{p}｜工事前の瓦棒葺き",520,390,"y")}</span><span class="cp"><b>{p}　{k}</b>{y or "&nbsp;"}</span></button>'
# 写真の壁：1枚が1つの現場。最初の5枚だけ出して、残りは押すと開く（写真番号, 工事の種類は記事から）
WALL=[('198_4','葺き替え'),('168_1','雨漏り修理'),('42_5','部分張り替え'),('170_2','雨漏り修理'),('186_3','部分張り替え'),
('278_10','カバー工法'),('182_1','葺き替え'),('99_5','カバー工法'),('15_7','葺き替え'),('8_11','部分張り替え'),('63_5','部分張り替え'),('35_1','葺き替え'),('147_3','部分修理'),('54_12','1面の葺き替え'),('111_1','カバー工法'),('69_8','塗装・雨どい'),('176_1','葺き替え'),('166_5','葺き替え'),('284_4','部分張り替え'),('157_7','葺き替え'),('9_1','部分張り替え'),('49_12','葺き替え'),('78_6','部分張り替え'),('58_7','部分張り替え'),('102_4','部分張り替え')]
TW={i:t for t,L in TOWN.items() for i in L}
assert sorted(int(n.split('_')[0]) for n,_ in WALL)==sorted(TW)
def wl(r,big=False):
    n,k=r; i=int(n.split('_')[0]); w,h=(1080,720) if big else (540,360)
    return f'<a href="{u(i)}" target="_top">{im(n,f"{TW[i]}の瓦棒葺き｜{k}",w,h)}<span><b>{TW[i]}</b>{k}</span></a>'
html=f'''<!-- ============ 瓦棒葺き × カバー工法 ============ -->
<section class="s kb" id="kawarabo"><div class="wrap">
 <h2 class="t">岩手でいちばん多い瓦棒葺き。<br>築50年なら、<br class="only-sp"><em>はがさず重ねる</em>。</h2>
 <p class="lead">縦に棒が並んだトタン屋根、瓦棒葺き（かわらぼうぶき）。岩手の現場で、いちばんよく出会う屋根です。築40年、50年の瓦棒葺きには、いまの屋根をはがさずに新しい屋根を重ねる「カバー工法」をおすすめしています。瓦棒の上にルーフィング（防水シート）を敷いて、新しい屋根材をかぶせるだけ。屋根を新しくする工事の中で、いちばん安く収まります。</p>

 <div class="kb-v" id="kbV">
  <div class="kb-vp"><video id="kbVid" muted playsinline loop preload="none" poster="@POSTER@" data-hd="@HD@" data-sd="@SD@" aria-label="瓦棒葺きに新しい屋根を重ねる工事の3Dアニメーション（字幕つき・音声なし）"></video><button type="button" class="kb-pl" id="kbPl"><span>3Dで見る、瓦棒葺きのカバー工法</span></button></div>
  <div class="kb-ch" id="kbCh" aria-label="見たい工程へ進む">{''.join(f'<button type="button" data-s="{s}"><i></i>{n}</button>' for n,s in CH)}</div>
 </div>

 <div class="kb-n">
  <h3 class="kb-h">瓦棒葺きの工事は、<br class="only-sp">載せているだけで{NA+NB}件。</h3>
  <p>盛岡市で{NA}件、<br class="only-sp">{'・'.join(t[:-1] for t in TOWN if t!='盛岡市')}で{NB}件。<br class="only-sp">写真を押すと、その現場の記事が開きます。</p>
  <div class="kb-ph">{''.join(wl(r,j==0) for j,r in enumerate(WALL[:5]))}</div>
  <div class="kb-ph al" id="kbW" hidden></div><template id="kbWt">{''.join(wl(r) for r in WALL[5:])}</template>
  <button type="button" class="kb-nx" id="kbWb" aria-controls="kbW">{NA+NB}件ぜんぶ見る</button>
 </div>

 <div class="kb-2 kb-id">
  <div class="im">{im('99_2','瓦棒葺きの屋根。四角い棒が軒先から棟まで並んでいる（遠野市）',900,675)}</div>
  <div><h3 class="kb-h">うちの屋根は、瓦棒葺き？</h3>
   <ul class="kb-ck"><li>軒先から棟まで、四角い棒がまっすぐ通っている</li><li>棒と棒のあいだは、45cmくらい</li><li>傾きのゆるい、昔ながらの板金屋根</li></ul>
   <p>棒ではなく細い折り目だけが並んでいたら、立平葺き（たてひらぶき）かもしれません。見分けがつかないときは、写真をLINEで送ってください。</p></div>
 </div>

 <h3 class="kb-h kb-c">重ねる順番を、<br class="only-sp">3Dと現場の写真で。</h3>
 <div class="kb-3" id="kb3">
  <div class="kb-m"><canvas id="kbC" width="920" height="660" tabindex="0" role="img" aria-label="屋根の断面模型。なぞるか左右の矢印キーで回ります"></canvas><p class="kb-hn">模型をなぞると回ります</p></div>
  <div class="kb-s">
   <ol class="kb-no" id="kbNo">{''.join(f'<li><button type="button" aria-pressed="{"true" if i==0 else "false"}">{i+1}</button></li>' for i in range(len(STEPS)))}</ol>
   <div class="kb-st" id="kbSt">{''.join(f'<div class="{"on" if i==0 else ""}"><h4>{a}</h4><p>{b}</p><figure>{im(c,d,640,427)}<figcaption>{d}</figcaption></figure></div>' for i,(a,b,c,d) in enumerate(STEPS))}</div>
   <button type="button" class="kb-nx" id="kbNx">次の工程へ</button>
  </div>
 </div>
</div>

<div class="kb-y"><div class="wrap">
 <h3 class="kb-h">葺き替えより安いのは、<br class="only-sp">はがさないから。</h3>
 <div class="kb-w"><p><b>はがす手間と、捨てる費用がいらない</b>古い屋根は、そのまま残します。</p><p><b>合板を張り足さない</b>ルーフィングを敷いて、新しい屋根材をかぶせるだけ。古い瓦棒が、そのまま土台になります。</p><p><b>工事が早く終わる</b>盛岡市の約60㎡は、4日で終わりました。</p></div>
 <div class="kb-g">
  <h4>瓦棒葺きのお宅で、実際にかかった金額</h4>
  <p class="kb-lg"><span class="c">カバー工法</span><span class="f">葺き替え</span></p>
  <ul>{''.join(map(bar,ROW))}</ul>
  <p class="note">広さも工事の中身も違うので、そのまま比べられる金額ではありません。同じ条件でくらべると、下のようになります。</p>
  <div class="kb-eq"><p>同じ家で比べた目安<small>30坪・2階建て・立平葺き・足場込み</small></p><p class="c"><span>カバー工法</span><strong class="num">103<small>〜123万円</small></strong></p><p class="f"><span>葺き替え</span><strong class="num">114<small>〜136万円</small></strong></p><button type="button" class="btn red" data-go="price">わが家の広さで計算する</button></div>
 </div>
</div></div>

<div class="wrap">
 <h3 class="kb-h kb-c">瓦棒葺きに重ねた、<br class="only-sp">3つの現場。</h3>
 <div class="kb-cs">
  <article class="big">{ba('99_5','99_2','遠野市',1000,750)}<div class="bd"><p class="pl"><b>遠野市</b>平屋の小屋・約70㎡</p><h4>瓦棒葺きに、<br>新しい瓦棒葺きを重ねる</h4><p>傷んでいた軒先の角材を取り替えてから、いまの瓦棒葺きの上にルーフィングを敷いて、穴あき25年保証の鋼板を重ねました。茶色だった屋根は、ツヤ消しの黒に。</p><p class="yn"><strong class="num">60<small>万円（税別）</small></strong></p><a class="more" href="{u(99)}" target="_top">遠野市の記事を読む</a></div></article>
  <article>{ba('111_1','111_0','奥州市',800,600)}<div class="bd"><p class="pl"><b>奥州市</b>屋根の1面だけ</p><h4>落雪でへこんだ1面に、重ねて直す</h4><p>落ちてきた雪でへこんだ面だけを、パールブラウンの鋼板で直しました。壁ぎわの板金は、外壁の中へ差し込んでいます。</p><a class="more" href="{u(111)}" target="_top">奥州市の記事を読む</a></div></article>
  <article>{ba('278_10','278_2','盛岡市',800,600)}<div class="bd"><p class="pl"><b>盛岡市</b>平屋・約60㎡・4日</p><h4>雨漏りしていた2面だけに、立平葺きを重ねる</h4><p>4つある面のうち、雨漏りしていた2面だけの工事です。レッドブラウンの立平葺きをかぶせました。</p><p class="yn"><strong class="num">約65<small>万円</small></strong></p><a class="more" href="{u(278)}" target="_top">盛岡市の記事を読む</a></div></article>
 </div>

 <h3 class="kb-h kb-c">瓦棒葺きだった屋根の、いま。</h3>
 <p class="kb-sb">こちらは、はがして葺き替えたお宅です。小さい写真が施工前。押すと入れ替わります。</p>
</div>
<div class="kb-r" tabindex="0" aria-label="瓦棒葺きを葺き替えた写真。横に動かせます">{''.join(map(af,AFTER))}</div>

<div class="wrap"><div class="kb-ng">
 <div><h3 class="kb-h">重ねないほうがいい<br class="only-sp">瓦棒葺きもあります。</h3>
 <p>屋根を歩くとぶかぶか沈む。野地板や垂木まで腐っている。そういう屋根は、上から重ねても長持ちしません。葺き替えをおすすめします。</p>
 <p>どちらが合うかは、職人が屋根に上がって確かめます。傷んでいるところは、写真でお見せします。調査も見積りも無料です。</p></div>
 <div class="ac"><a class="btn line" href="https://lin.ee/pHT9DIb" target="_top">LINEで瓦棒の写真を送る</a><a class="btn wh" href="tel:0196568345" target="_top">電話　019-656-8345</a></div>
</div>
 <div class="kb-o" id="kbO">
  <div class="v"><video id="kbOv" playsinline muted preload="none" poster="@POSTER2@" data-hd="@HD2@" data-sd="@SD2@" aria-label="心木が入った瓦棒葺きに重ねる工事の3Dアニメーション（字幕つき・音声なし）"></video><button type="button" id="kbOb" aria-label="心木が入った瓦棒葺きの3D動画を見る（45秒）"></button></div>
  <p><b>心木（しんぎ）<wbr>ありの場合</b>棒の中に木が通っている瓦棒葺きの3D動画です。</p>
 </div>
</div>
</section>
'''
open('kb.html','w').write(html); print(len(html))
