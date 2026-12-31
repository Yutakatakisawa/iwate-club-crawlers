"""書き出したコマに背景・字幕・部材名を重ねて mp4 にする
  post.py test 出力.jpg pc|sp s3:80 s7:60 …   1コマずつ確かめる（r/ の静止画でも可）
  post.py film pc|sp 出力.mp4                 全編（コマがそろってから）"""
import sys,json,os,subprocess,functools
from PIL import Image,ImageDraw,ImageFont
from comp import bg
W_=os.path.dirname(os.path.abspath(__file__))+'/'; F=W_+'../fonts/NotoSansJP.ttf'
if not os.path.exists(F): F=[W_+'../fonts/'+x for x in os.listdir(W_+'../fonts') if 'Noto' in x][0]
SHOTS=dict(s1=132,s2=84,s3=160,s4=132,s5=112,s6=120,s7=212,s8=84,s9=168); ORD=list(SHOTS)
CAP={'s1':[(8,132,'岩手でよく見かける、瓦棒葺き。')],'s2':[(4,84,'色あせとサビ。築50年くらいの屋根です。')],'s3':[(6,160,'中は、こうなっています。')],
's4':[(6,132,'はがさずに、厚さ12mmの板を張ります。')],'s5':[(6,112,'その上に、防水シート。')],'s6':[(6,120,'新しい屋根を、1枚ずつかぶせます。')],
's7':[(6,118,'いまの瓦棒葺きは、下に残ったままです。'),(130,212,'折り目の内側に、水を止める材料。')],'s8':[(6,84,'雪が落ちる側に、雪止めを1列。')],
's9':[(6,66,'完成です。'),(72,168,'盛岡市の現場（約60㎡）は、約65万円・4日でした。')]}
LAB={'s3':dict(col=(.77,.77),y=(.15,.80),side=1,t=(12,14,160),items=[('pan','トタンの板'),('cap','瓦棒のフタ'),('core','心木（木の棒）'),('felt','古い防水紙'),('noj','野地板'),('raf','垂木')]),
's7':dict(col=(.27,.30),y=(.20,.66),side=-1,t=(10,10,112),items=[('new','新しい屋根'),('sheet','防水シート'),('ply','新しい板 12mm')])}
HOT=dict(t=(138,212),txt='止水材',at=(.30,.30))
P=json.load(open(W_+'pts_pre.json'))
K={'pc':dict(w=1440,h=810,cap=38,lab=27,x=54,b=50,ln=2.0,dot=6),'sp':dict(w=854,h=480,cap=33,lab=26,x=30,b=26,ln=1.8,dot=5)}
@functools.lru_cache(None)
def font(sz,wt=800):
    f=ImageFont.truetype(F,sz)
    try: f.set_variation_by_axes([wt])
    except Exception: pass
    return f
def wrap(t,f,mx):
    if f.getlength(t)<=mx: return [t]
    for c in('、','。','は、'):   # 句読点で2行に
        i=t.rfind(c,0,len(t)-1)
        if i>0 and max(f.getlength(t[:i+1]),f.getlength(t[i+1:]))<=mx: return [t[:i+1],t[i+1:]]
    n=len(t)//2; return [t[:n],t[n:]]
@functools.lru_cache(None)
def caplayer(k,t):
    c=K[k]; f=font(c['cap']); L=wrap(t,f,c['w']-2*c['x']); lh=int(c['cap']*1.38); im=Image.new('RGBA',(c['w'],lh*len(L)+16)); d=ImageDraw.Draw(im)
    for i,l in enumerate(L): d.text((c['x'],i*lh+4),l,font=f,fill=(255,255,255,255))
    return im
@functools.lru_cache(None)
def scrim(k):
    c=K[k]; h=int(c['h']*.36); g=Image.new('L',(1,h)); g.putdata([int(168*(i/h)**1.5) for i in range(h)]); s=Image.new('RGBA',(c['w'],h),(12,14,19,0)); s.putalpha(g.resize((c['w'],h))); return s
def fade(im,a): 
    if a>=1: return im
    im=im.copy(); im.putalpha(im.getchannel('A').point(lambda v:int(v*a))); return im
e=lambda x:max(0,min(1,x))
eo=lambda x:1-(1-e(x))**3
_bg={}
def base(p,k):
    c=K[k]; i=Image.open(p).convert('RGBA')
    if i.size not in _bg: _bg[i.size]=bg(*i.size)
    return Image.alpha_composite(_bg[i.size],i).resize((c['w'],c['h']),Image.LANCZOS)
def deco(im,k,s,f):
    c=K[k]; w,h=c['w'],c['h']; pt=P.get(f'{s}_{f}',{})
    lab=[]
    if s in LAB:
        L=LAB[s]; n=len(L['items']); t0,dt,t1=L['t']; X=L['col'][0 if k=='pc' else 1]*w
        for i,(key,txt) in enumerate(L['items']):
            a=min(eo((f-t0-i*dt)/10),e((t1-f)/8)) if t1<SHOTS[s] else eo((f-t0-i*dt)/10)
            if a>0 and key in pt: lab.append((pt[key][0]*w,pt[key][1]*h,X,(L['y'][0]+(L['y'][1]-L['y'][0])*i/(n-1))*h,L['side'],txt,a))
    if s=='s7' and HOT['t'][0]<=f and 'hot' in pt: a=eo((f-HOT['t'][0])/12); lab.append((pt['hot'][0]*w,pt['hot'][1]*h,HOT['at'][0]*w,HOT['at'][1]*h,-1,HOT['txt'],a))
    if lab:
        z=2; o=Image.new('RGBA',(w*z,h*z)); d=ImageDraw.Draw(o); ft=font(c['lab']*z)
        for x,y,lx,ly,sd,t,a in lab:
            A=int(255*a); r=c['dot']; gx=lx-sd*12; mx=x+(gx-x)*a; my=y+(ly-y)*a; ink=(20,22,26,A)
            for col,wd in(((255,255,255,int(A*.75)),c['ln']*2.6),(ink,c['ln'])): d.line([(x*z,y*z),(mx*z,my*z)],fill=col,width=int(wd*z))
            d.ellipse([(x-r)*z,(y-r)*z,(x+r)*z,(y+r)*z],fill=(255,255,255,A),outline=ink,width=int(c['ln']*z*1.2))
            tl=ft.getlength(t); d.text((lx*z-(tl if sd<0 else 0),ly*z),t,font=ft,fill=ink,anchor='lm',stroke_width=int(3*z),stroke_fill=(236,240,244,A))
        im=Image.alpha_composite(im,o.resize((w,h),Image.LANCZOS))
    sc=scrim(k); im.alpha_composite(sc,(0,h-sc.height))
    for a,b,t in CAP[s]:
        last=b>=SHOTS[s]; v=min(eo((f-a)/9),1 if last else e((b-f)/6))
        if v>0 and f<=b: l=fade(caplayer(k,t),v); im.alpha_composite(l,(0,int(h-c['b']-l.height+12*(1-v))))
    return im
def film(k,out):
    c=K[k]; crf={'pc':'21','sp':'24'}[k]
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f"{c['w']}x{c['h']}",'-r','24','-i','-','-an','-c:v','libx264','-preset','slow','-crf',crf,'-pix_fmt','yuv420p','-profile:v','high','-g','48','-movflags','+faststart',out],stdin=subprocess.PIPE)
    prev=None
    for s in ORD:
        for f in range(SHOTS[s]):
            im=deco(base(f'{W_}fr/{s}_{f:03d}.png',k),k,s,f).convert('RGB')
            if prev is not None and f<7: im=Image.blend(prev,im,(f+1)/8)
            ff.stdin.write(im.tobytes())
        prev=im
    ff.stdin.close(); print(out,ff.wait(),os.path.getsize(out)//1024,'KB')
if __name__=='__main__':
    if sys.argv[1]=='film': film(sys.argv[2],sys.argv[3])
    else:
        k=sys.argv[3]; L=[]
        for x in sys.argv[4:]:
            s,f=x.split(':'); f=int(f); p=f'{W_}fr/{s}_{f:03d}.png'; p=p if os.path.exists(p) else f'{W_}r/{s}_{f:03d}.png'; L.append(deco(base(p,k),k,s,f).convert('RGB'))
        w,h=L[0].size; s=Image.new('RGB',(w*2+8,(h+8)*(-(-len(L)//2))),'#f0f')
        for i,m in enumerate(L): s.paste(m,((i%2)*(w+8),(i//2)*(h+8)))
        s.save(sys.argv[2],quality=88)
