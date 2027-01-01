"""「トタン屋根の葺き替え」ページ（takisawa-guide）の言葉を「板金屋根」に直す差し込みを作る。使い方: guide.py 出力先
検索に出る題名と説明文（<title>・description）は変えない。"""
import sys,re,json,hashlib,urllib.request
T=sys.path[0]+'/..'; R='https://takisawa-guide.vercel.app/'; PG='totan-yane-fukikae.html'
UID={'amamori-reform.html':'29e72aa3929fcec9330c62699ea85a519803a9c0','antique.webp':'3b9162c7b358911b7c1ac927ac3011531298d935','chikunensu-reform.html':'7000d18cc0b85b954a2674062b012f0562171295','colonial-cover-hiyou.html':'6d200c0b3ff3271f41e636b2157b39bc8dcea55d','company.html':'feab06ac48ac2f17efd8b46849c9c842b334f34f','cover-koho-koukai.html':'4ede9e5f13f103355d94f4fb37169c992a4dbb34','cover-vs-fukikae.html':'3cfa33439000117d06f483ccde5f45c86d76d3ae','fukikae-hiyou.html':'bb85e8fb1b0917e04064529c7e4abffa65263eb1','galva-fukikae.html':'259e7037cd6a07b0f5d10a9bc53f768c73495d7a','guide-wix-1209.json':'02f8f9f0acfb2d2798e6034444ecdb3c0fc1b953','hiraya-reform-hiyou.html':'43367c9300023f8aa6c641b46c0e8f5d7ada3a9b','index.html':'0d230bb759762f6a669b0b6db7d556432fd68566','kawara-kinzoku-fukikae.html':'a78515e266aafb7ea18d059c977547c1b037a86f','kengai-wix-1209.json':'7c04541b4cd36bd56fc6ebc4eb7ddeed056a3d56','shingle-reform.html':'8475c93ae05efa822d56f8613932adc4ad82dbf7',PG:'c7bec4c05ca47217a8673d2d4d05b6b29bb2e10f','yane-dannetsu-kanki.html':'9f648fd613fc924e81e0fab9cf61ea9655768b17','yane-katachi.html':'60b14f7f50e56bd2bbed5eefb0199ad06159598e','yanezai-erabikata.html':'b4a026a0a7e624fe7ae9398271ac1c14cd8b2e15','yukiguni-reform.html':'7e214017509c35a73dcd2357212ab773e744b1ed'}   # 公開中の版（dpl_FynKF3e84tautqAaZwyePJJ4x63E）
sha=lambda b:hashlib.sha1(b).hexdigest()
get=lambda p:urllib.request.urlopen(R+p,timeout=40).read()
W=[('サビたトタン屋根、','サビた板金屋根、'),('古いトタンをはがし','古い板金をはがし'),('トタンより長持ちする鋼板','昔の板金より長持ちする鋼板'),('いまの鋼板はトタンより','いまの鋼板は昔の板金より'),
('<th>トタン<small>','<th>亜鉛めっき鋼板<small>'),('トタンがめくれて','板金がめくれて'),('サビやすいトタンを、','サビやすい板金屋根を、'),('だらけのトタンを','だらけの板金屋根を'),
('トタンとガルバリウムは、','昔の板金とガルバリウムは、'),('トタン（亜鉛めっき）より','昔の板金（亜鉛めっき鋼板）より'),
('はい、瓦棒葺きはトタンなどの鉄板を、縦の芯木に沿って葺いた屋根です。','はい、瓦棒葺きは鉄板を、縦に棒が並ぶ形に葺いた屋根です。'),('トタン屋根','板金屋根')]
D=dict(W); P=re.compile(r'https?://[^"\'\s<>]+|'+'|'.join(re.escape(a) for a,_ in W))
b=get(PG[:-5]); assert sha(b)==UID[PG],'公開中の版が変わっている'; s=b.decode(); h=s.index('</head>')
O=[[m.start(),len(m[0]),D[m[0]]] for m in P.finditer(s) if m[0] in D and m.start()>h]
assert {s[i:i+n] for i,n,_ in O}==set(D),set(D)-{s[i:i+n] for i,n,_ in O}
o=s
for i,n,t in reversed(O): o=o[:i]+t+o[i+n:]
L=[o[m.start()-20:m.end()+20] for m in re.finditer(r'https?://[^"\'\s<>]+|トタン',o) if m[0]=='トタン' and m.start()>o.index('</head>')]; assert not L and '屋根屋根' not in o,L
open(sys.argv[1]+'/'+PG,'w',encoding='utf-8').write(o)
F={k:v for k,v in UID.items()}
json.dump({'from':R,'files':F},open(T+'/deploy/guide-files.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
json.dump({'from':sha(get('')),'patch':{PG:{'from':UID[PG],'to':sha(o.encode()),'ops':O}}},open(T+'/deploy/guide-new.json','w',encoding='utf-8'),ensure_ascii=False)
print('直した所',len(O))
for i,n,t in O: print('  ',(s[max(0,i-22):i]+'【'+t+'】'+s[i+n:i+n+20]).replace('\n',' '))
