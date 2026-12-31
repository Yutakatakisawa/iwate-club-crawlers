import json,sys,re,subprocess,concurrent.futures as cf
sys.path.insert(0,'.')
from gallery_pick import PICK
SP='/tmp/claude-0/s/271456618589/scratchpad/'
D={c['id']:c for c in json.load(open(SP+'site/cases.json'))['cases']}
out=[]; ph=0
from PIL import Image
for i,k,col,b,a,w,m,ba in PICK:
    c=D[i]; im=c['im']; P=[]
    def add(n,s):
        j=Image.open(f'{SP}ph/{i}_{n}.jpg').convert('RGB'); W,H=j.size; r=j.resize((1,1),Image.BOX).getpixel((0,0)); P.append([im[n],s,1 if H>W*.98 else 0,'%x%x%x'%tuple(round(v/17) for v in r)])
    if b is not None: add(b,'b')
    for x in w: add(x,'w')
    add(a,'a')
    for x in m: add(x,'a')
    place=(c.get('a') or ''); 
    if c.get('p') and c['p']!='岩手県': place=c['p']+place
    e=dict(i=i,k=k,c=col,a=place,h=c.get('h') or c['t'],u=c['u'],p=P)
    if ba: e['ba']=1
    if c.get('age'): e['y']=c['age']
    if c.get('r') and c['r'] not in('不明',): e['r']=c['r']
    if c.get('pr'): e['e']=c['pr']
    if c.get('dy'): e['d']=c['dy']
    if c.get('m'):
        L=[x for x in c['m'] if x]
        if len('、'.join(L))>=54 and len(L)>3: L=L[:-1]   # 元データが途中で切れている最後の1つは出さない
        e['m']='、'.join(L[:5])
    out.append(e); ph+=len(P)
json.dump(out,open('../out/gallery.json','w'),ensure_ascii=False,separators=(',',':'))
tiles=sum(1 for e in out for p in e['p'] if p[1]!='b')
print(len(out),'件',ph,'枚 屋根に並ぶ',tiles,'枚','カバー',sum(e['k']=='c' for e in out), sum(1 for e in out if e['k']=='c' for p in e['p'] if p[1]!='b'))
if '--check' in sys.argv:
    def t(x):
        u=f'https://static.wixstatic.com/media/{x}/v1/fill/w_1200,h_900,al_c,q_82,enc_auto/x.jpg'
        r=subprocess.run(['curl','-sS','-m','30','-o','/dev/null','-H','Accept: image/webp,*/*','-w','%{http_code} %{size_download} %{content_type}',u],capture_output=True,text=True).stdout; return x,r
    with cf.ThreadPoolExecutor(16) as ex: R=list(ex.map(t,[p[0] for e in out for p in e['p']]))
    bad=[r for r in R if not r[1].startswith('200')]; sz=[int(r[1].split()[1]) for r in R]
    print('bad',bad[:5],len(bad),'平均KB',sum(sz)//len(sz)//1024,'最大KB',max(sz)//1024,R[0])
