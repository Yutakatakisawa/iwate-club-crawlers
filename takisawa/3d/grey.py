"""緑のルーフィングだけを灰色に置き換える（撮り直しなし）。
 grey.py test 出力.jpg コマ…  /  grey.py run 元フォルダ 先フォルダ 接頭辞…"""
import sys,os,glob
import numpy as np
from PIL import Image
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def grey(im):
    a=np.asarray(im.convert('RGBA'),'f4')/255; r,g,b=a[...,0],a[...,1],a[...,2]; m=a[...,:3].max(-1)+.02
    w=ss(.025,.13,(np.minimum(g,b)-r)/m)*ss(-.11,-.03,(g-b)/m)
    y=(.2126*r+.7152*g+.0722*b)*.97; o=np.stack([y*.965,y*1.0,y*1.045],-1); a=a.copy(); a[...,:3]=a[...,:3]*(1-w[...,None])+o*w[...,None]
    return Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'),'RGBA'),float((w>.5).mean())
if __name__=='__main__':
    if sys.argv[1]=='test':
        from comp import bg
        L=[]
        for p in sys.argv[3:]:
            for im in (Image.open(p).convert('RGBA'),grey(Image.open(p))[0]): L.append(Image.alpha_composite(bg(*im.size).convert('RGBA'),im).convert('RGB').resize((846,476)))
        o=Image.new('RGB',(1700,484*(len(L)//2)),'#f0f'); [o.paste(x,((i%2)*850,(i//2)*484)) for i,x in enumerate(L)]; o.save(sys.argv[2],quality=86)
    else:
        src,dst=sys.argv[2:4]; os.makedirs(dst,exist_ok=True); n=0
        for p in sorted(glob.glob(src+'/*.png')):
            f=os.path.basename(p)
            if not f.startswith(tuple(sys.argv[4:])) or os.path.exists(f'{dst}/{f}'): continue
            grey(Image.open(p))[0].save(f'{dst}/{f}',compress_level=1); n+=1
        print(dst,n)
