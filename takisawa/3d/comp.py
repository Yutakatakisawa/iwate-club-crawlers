import sys
from PIL import Image
import numpy as np
def bg(w,h):
    y=np.linspace(0,1,h)[:,None]; x=np.linspace(-1,1,w)[None,:]
    a=np.array([233,237,242.]); b=np.array([205,212,221.]); t=np.clip(y*1.0+.22*x*x,0,1)[...,None]
    return Image.fromarray((a*(1-t)+b*t).astype('uint8')).convert('RGBA')
if __name__=='__main__':
    ims=[Image.open(p).convert('RGBA') for p in sys.argv[2:]]
    out=[Image.alpha_composite(bg(*i.size),i).convert('RGB') for i in ims]
    cols=1 if len(out)<3 else 2; w,h=out[0].size; rows=-(-len(out)//cols); s=Image.new('RGB',(w*cols,h*rows))
    for k,i in enumerate(out): s.paste(i,((k%cols)*w,(k//cols)*h))
    s.save(sys.argv[1],quality=88)
