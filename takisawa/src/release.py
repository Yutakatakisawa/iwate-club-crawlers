"""公開用のファイルと一覧を作る。使い方: release.py 作業フォルダ(元のindexと素材がある所) [--novideo]
 reform: 親ページと小ページ、素材、瓦棒葺き替えページへの共通メニュー / tafron: 共通メニューだけ"""
import sys,os,json,hashlib,shutil,subprocess,re,urllib.request
W=sys.argv[1]; T=os.path.abspath(os.path.dirname(__file__)+'/..'); O=T+'/out/reform'; sha=lambda b:hashlib.sha1(b).hexdigest()
def live(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0','Cache-Control':'no-cache'}),timeout=30).read()
R='https://takisawa-reform.vercel.app/'; F='https://takisawa-tafron30.vercel.app/'
base=live(R).decode(); mail=re.search(r'[\w.+-]+@takisawaroof\.com',base).group(0)
tmp=W+'/rel'; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
print(subprocess.run([sys.executable,T+'/src/pages.py',W+'/live/v-reform.html',tmp]+[a for a in sys.argv[2:] if a=='--novideo'],check=True,capture_output=True,text=True).stdout)
shutil.rmtree(O+'/p',ignore_errors=True); os.makedirs(O+'/p'); P={}
for f in sorted(os.listdir(tmp)):
    if f.endswith('.html'):
        t=open(f'{tmp}/{f}',encoding='utf-8').read(); assert mail not in t,f; open(f'{O}/p/{f}','w',encoding='utf-8').write(t); P[f]=sha(t.replace('@@MAIL@@',mail).encode())
os.makedirs(O+'/g',exist_ok=True)
for f in os.listdir(tmp+'/g'): shutil.copy(f'{tmp}/g/{f}',f'{O}/g/{f}')
if os.path.isdir(W+'/assets/kb'): shutil.copytree(W+'/assets/kb',O+'/kb',dirs_exist_ok=True)
files={}
for d in('g','kb'):
    for r,_,fs in os.walk(f'{O}/{d}'):
        for f in fs: p=os.path.join(r,f); files[os.path.relpath(p,O)]=sha(open(p,'rb').read())
# ---- ほかのページの上に付ける共通メニュー ----
css=open(T+'/src/pg.css',encoding='utf-8').read()
def menu(cur,extra=''):
    t=open(tmp+'/index.html',encoding='utf-8').read(); n=re.search(r'<nav class="pn".*?</nav>',t,re.S).group(0).replace(' aria-current=page',''); n=re.sub(r' data-pg="\w*"','',n)
    i=n.index('>'+cur+'</a>'); n=n[:i]+' aria-current="page"'+n[i:]; a=css.index('.pn{'); b=css.index('.pn a:focus-visible'); c=css[a:b]; m=css[css.index('@media (max-width:999px)'):]; m=''.join(re.findall(r'\n(\.pn[^\n]*)',m))
    for k,v in(('var(--ln)','#e4e7ee'),('var(--mu)','#5c6571'),('var(--ink)','#141414'),('var(--r)','#DA0813')): c=c.replace(k,v); m=m.replace(k,v)
    return '<style>'+c.replace('\n','')+'.pn .wrap{width:1080px;margin:0 auto;box-sizing:border-box}.pn a{text-decoration:none}@media (max-width:999px){'+m+'}'+extra+'</style>\n'+n+"\n<script>(function(){var c=document.querySelector('.pn [aria-current]'),b=c.parentNode;b.scrollLeft=Math.max(0,c.offsetLeft-b.offsetLeft-40)})()</script>\n"
def patch(b,ins):
    s=b.decode(); cs=list(s); ops=[]
    for at,t in ins: assert s.count(at)==1,at; ops.append([s.index(at)+len(at),0,t])
    for q,d,t in reversed(ops): cs=cs[:q]+[t]+cs[q:]
    o=''.join(cs).encode(); return {'from':sha(b),'to':sha(o),'ops':ops},o
def order(b):   # もうメニューがあるページは、並び（コロニアル → 瓦棒葺き）だけ直す
    s=b.decode(); m=re.search(r'(<a[^>]*>瓦棒葺き</a>)(\s*)(<a[^>]*>コロニアル</a>)',s)
    if not m: return None,b
    t=m.group(3)+m.group(2)+m.group(1); o=(s[:m.start()]+t+s[m.end():]).encode(); return {'from':sha(b),'to':sha(o),'ops':[[m.start(),m.end()-m.start(),t]]},o
def once(b,mark): return mark not in b.decode()
# ---- 前からあるページの言葉を直す（言いかえの表は kotoba.py） ----
sys.path.insert(0,T+'/src'); import kotoba
L=json.load(open(T+'/deploy/reform-files.json',encoding='utf-8')); PT={}
for f in('kawarabo-tatehira.html','gaisan.html','r.json'):
    k=live(R+f); L['files'][f]=sha(k); t=k.decode(); o=kotoba.fix(t); q=kotoba.ops(t); open(f'{tmp}/{f}','w',encoding='utf-8').write(o)   # 公開中の版に合わせる
    if q: PT[f]={'from':sha(k),'to':sha(o.encode()),'ops':q}
    print(f,'直した所',len(q),'残り',kotoba.left(o))
json.dump(L,open(T+'/deploy/reform-files.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
json.dump({'from':sha(base.encode()),'pages':P,'patch':PT,'files':files},open(T+'/deploy/reform-new.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
t=live(F); X,o=patch(t,[('<body>\n',menu('タフロン30','.localnav{position:sticky!important;top:0!important;margin-bottom:-48px}@media (max-width:480px){.localnav{margin-bottom:-39.4px}}'))]) if once(t,'class="pn"') else order(t); open(W+'/rel-tafron.html','wb').write(o)
old=json.load(open(T+'/deploy/tafron-new.json',encoding='utf-8')); json.dump({'from':sha(t),'patch':{'index.html':X} if X else {},'files':old['files']},open(T+'/deploy/tafron-new.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
print('ページ',len(P),'新規',len(files),'MB',sum(os.path.getsize(O+'/'+f) for f in files)//1048576)
