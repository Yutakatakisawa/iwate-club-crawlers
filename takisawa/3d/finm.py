"""心木なし（主役）と心木あり（いちばん下）の動画・模型・先頭動画に、中身から作った名前を付けて assets.json / hero.json を書く
 finm.py tmp … 仮の素材で見た目だけ確かめる / finm.py … 本番"""
import sys,os,json,hashlib,glob,shutil
from PIL import Image
os.environ['V']='m'
import importlib.util
W='/tmp/claude-0/s/271456618589/scratchpad/work/'; K=W+'../assets/kb/'; SRC='/home/user/iwate-club-crawlers/takisawa/src/'; T='tmp' in sys.argv
def put(name,p):
    b=open(p,'rb').read(); a,e=name.rsplit('.',1); n=f'{a}-{hashlib.sha1(b).hexdigest()[:8]}.{e}'
    if not os.path.exists(K+n): open(K+n,'wb').write(b)
    return 'kb/'+n
def load(v):
    os.environ['V']=v; s=importlib.util.spec_from_file_location('post_'+v,W+'post.py'); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
m,n=load('m'),load('n'); A=json.load(open(SRC+'assets.json'))
def poster(mod,s,f,out,w,q): p=mod.fr(s,f); p=p if os.path.exists(p) else W+'fng/s6_046.png'; i=mod.base(p,'pc').convert('RGB'); i=i.resize((w,w*9//16),Image.LANCZOS) if w!=1440 else i; i.save(out,quality=q,method=6); return out
A['POSTER']=put('film-poster.webp',poster(m,'s6',46,W+'pm.webp',1440,84)); A['POSTER2']=put('film2-poster.webp',poster(n,'s3',60,W+'po.webp',640,80))
if not T: A['HD2']=put('film2-hd.mp4',W+'kbo-hd.mp4')
A['SD2']=put('film2-sd.mp4',W+'kbo-sd.mp4')
if not T:
    A['HD']=put('film-hd.mp4',W+'kbm-hd.mp4'); A['SD']=put('film-sd.mp4',W+'kbm-sd.mp4'); t=0; A['CH']={}
    for s in m.ORD: A['CH'][s]=round(t/24,3); t+=m.SHOTS[s]
    A['CH']['end']=round(t/24,3); O=K+'m3/'; os.makedirs(O,exist_ok=True); L=glob.glob(W+'tm/?_??.png'); assert len(L)==100,len(L)
    for p in L:
        b=os.path.basename(p)[:-4]; i=Image.open(p).convert('RGBA'); i.save(f'{O}m{b}.webp',quality=82,method=5); i.resize((560,402),Image.LANCZOS).save(f'{O}s{b}.webp',quality=80,method=5)
    A['MB']='kb/m3/'
    H=json.load(open(SRC+'hero.json')); H['fpc']=put('h-f-pc.mp4',W+'hhg/h-f-pc.mp4'); H['fsp']=put('h-f-sp.mp4',W+'hhg/h-f-sp.mp4'); json.dump(H,open(SRC+'hero.json','w')); print(H)
json.dump(A,open(SRC+'assets.json','w')); print(json.dumps(A))
