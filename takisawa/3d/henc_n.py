"""ヒーローの書き出し: 透明背景のコマを背景色に重ねて mp4 と最初の1枚に。使い方: henc.py 出力先 [test]"""
import sys,os,glob,subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
S='/tmp/claude-0/s/271456618589/scratchpad/work/'; O=sys.argv[1]; T='test' in sys.argv; os.makedirs(O,exist_ok=True); BG=(233,237,242)
def flat(p,sz=None):
    i=p if isinstance(p,Image.Image) else Image.open(p).convert('RGBA'); 
    if sz and i.size!=sz: i=i.resize(sz,Image.LANCZOS)
    b=Image.new('RGB',i.size,BG); b.paste(i,(0,0),i); return b
# 奥の屋根：新旧2枚を、右から左へ順に葺き変わるように重ねる
import numpy as np
YY,XX=np.mgrid[0:810,0:1440].astype('f4'); P0=np.array([604,330.]); RD=np.array([682,-124.]); SD=np.array([-110,-28.]); DET=RD[0]*SD[1]-RD[1]*SD[0]; UU=((XX-P0[0])*SD[1]-(YY-P0[1])*SD[0])/DET
WIN=dict(c=(0,0,0),f=(128,147,141))   # コロニアルの家は、奥の屋根も3Dの中で葺いている
def mix(k,f,p):
    a,b,t0=WIN[k]; q=S+f'hf/alt_{k}_{f:03d}.png'
    if not a<=f<b or not os.path.exists(q): return Image.open(p).convert('RGBA')
    x,y=[np.asarray(Image.open(z).convert('RGBA'),'f4') for z in (p,q)]; new,old=(y,x) if f<t0 else (x,y)
    t=(f-a+.5)/(b-a); th=1.10-t*1.22; m=np.clip((UU-th)/.012+.5,0,1)[...,None]; return Image.fromarray((old*(1-m)+new*m+.5).astype('u1'),'RGBA')
def sp(i): w,h=i.size; return i.crop((round(w*.3),0,w,h)).resize((896,720),Image.LANCZOS)
big=S+'hk/big_0.png'; a=flat(big if os.path.exists(big) else S+'r/h_c_0.png'); a.save(O+'/h-c-pc.webp',quality=86,method=6); sp(a).save(O+'/h-c-sp.webp',quality=84,method=6)
for k,n in(('c',132),('f',156)):
    L=[S+(f'hk/{f:03d}.png' if k=='c' else f'hf/{k}_{f:03d}.png') for f in range(n)]; L=[x for x in L if os.path.exists(x)]
    if not T: assert len(L)==n,(k,len(L))
    if T and len(L)<n: L=sorted(glob.glob(S+f'r/h_{k}_[0-9]*.png'),key=lambda p:int(p.split('_')[-1][:-4]) if p.split('_')[-1][:-4].isdigit() else 999); L=[x for x in L if x.split('_')[-1][:-4].isdigit()]; L=[x for x in L for _ in range(n//len(L))]
    d=f'{S}hx_{k}'; os.makedirs(d+'/p',exist_ok=True); os.makedirs(d+'/s',exist_ok=True)
    def f(j): i,p=j; b=flat(p if T and not p.startswith((S+'hf',S+'hk')) else mix(k,i,p),(1440,810)); b.save(f'{d}/p/{i:03d}.png',compress_level=1); sp(b).save(f'{d}/s/{i:03d}.png',compress_level=1)
    with ThreadPoolExecutor(4) as e: list(e.map(f,enumerate(L)))
    for t,crf in(('p',20),('s',24)):
        subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','24','-i',f'{d}/{t}/%03d.png','-c:v','libx264','-preset','slow','-crf',str(crf),'-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-movflags','+faststart','-an',f'{O}/h-{k}-{"pc" if t=="p" else "sp"}.mp4'],check=True)
print({x:os.path.getsize(O+'/'+x)//1024 for x in sorted(os.listdir(O)) if x.startswith('h-')})
