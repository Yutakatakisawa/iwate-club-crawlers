# 透過のまま：下にやわらかい影を足して切り抜く。座標も切り抜き後に直す
import sys,json
from PIL import Image,ImageFilter,ImageDraw
n=sys.argv[1]; m=Image.open(f'out/{n}.png'); W,H=m.size; a=m.split()[3]; x0,y0,x1,y1=a.point(lambda v:255 if v>8 else 0).getbbox()
sh=Image.new('L',m.size,0); d=ImageDraw.Draw(sh); d.polygon([(x0+.07*W,y1-.20*H),(x0+.20*W,y1-.005*H),(x1-.01*W,y1-.145*H),(x1-.03*W,y1-.27*H)],fill=120); sh=sh.filter(ImageFilter.GaussianBlur(W*.026))
b=Image.new('RGBA',m.size,(40,46,52,0)); s2=Image.new('L',m.size,0); s2.paste(sh,(0,int(.012*H))); P=int(.06*W); import PIL.ImageOps as O
big=Image.new('L',(W+2*P,H+2*P),0); big2=Image.new('L',(W+2*P,H+2*P),0); d2=ImageDraw.Draw(big2); d2.polygon([(x+P,y+P+.012*H) for x,y in ((x0+.07*W,y1-.20*H),(x0+.20*W,y1-.01*H),(x1-.03*W,y1-.145*H),(x1-.05*W,y1-.27*H))],fill=120); big2=big2.filter(ImageFilter.GaussianBlur(W*.02)); b=Image.new('RGBA',(W+2*P,H+2*P),(40,46,52,0)); b.putalpha(big2); b.alpha_composite(m,(P,P))
p=int(.03*W); c=(x0-p+P,y0-int(.01*W)+P,x1+p+P,y1+int(.045*W)+P); r=b.crop(c); r.save(f'out/{n}a.png'); w,h=r.size
J={k:[round((v[0]*W+P-c[0])/w*100,2),round((v[1]*H+P-c[1])/h*100,2)] for k,v in json.load(open(f'out/{n}.json')).items()}; json.dump(J,open(f'out/{n}a.json','w')); print((x0,y0,x1,y1),W,H,r.size,J)
v=Image.new('RGBA',r.size,'#FFFFFF'); v.alpha_composite(r); v.convert('RGB').save(f'out/{n}v.jpg',quality=92)
