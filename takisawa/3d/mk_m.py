"""心木なし版（*_m.py）を、心木あり版（*_n.py）から作る"""
import re
W='/tmp/claude-0/s/271456618589/scratchpad/work/'
def rep(t,L):
    for a,b in L: assert t.count(a)==1,(t.count(a),a[:70]); t=t.replace(a,b)
    return t
s=open(W+'scene_n.py').read()
i=s.index("CAP=[(-.030"); j=s.index("EAVE=[(")
OLD='''# 心木なし：棒の中は空洞。U字の通し吊子が左右の板をつかみ、フタ（瓦棒包み板）が折り目ごと包む
PW=.0207   # 溝板の立ち上がりの位置（棒の中心から）
CAP=[(-.0214,.0212),(-.0262,.0212),(-.0262,.0322),(-.0246,CAPH),(-.0178,CAPH),(-.0160,.0322),(-.0160,.0258),(.0160,.0258),(.0160,.0322),(.0178,CAPH),(.0246,CAPH),(.0262,.0322),(.0262,.0212),(.0214,.0212)]
CLIP=[(-.0232,.0235),(-.0232,.0302),(-.0184,.0302),(-.0184,.0012),(.0184,.0012),(.0184,.0302),(.0232,.0302),(.0232,.0235)]
def longpan(name,a,b,y0,y1,mt,P,wall=.0292,seed=0,solid=0,loc=(0,0,0)):
    """軒先から棟まで1枚ものの溝板。長い板なので、ごくわずかに波打つ"""
    ny=max(2,int((y1-y0)/.085)); us=[0,.0006]+[k/7 for k in range(1,7)]+[1-.0006,1]; vs=[];fs=[]; w=b-a; rr=random.Random(seed); ph=[rr.uniform(0,6.28) for _ in range(5)]; am=rr.uniform(.7,1.3)
    for k in range(ny+1):
        y=y0+(y1-y0)*k/ny
        for m,u in enumerate(us):
            z=wall if m in(0,len(us)-1) else 0
            if 2<=m<=len(us)-3: e=math.sin(math.pi*u); z=.00075*am*e*(2.2+math.sin(y*5.1+ph[0]+u*2.2)+.7*math.sin(y*9.7+ph[1]-u*3.1)+.5*math.sin(y*15.3+ph[2]+u*5))*min(1,(y-y0)/.12)
            vs.append((a+w*u if m not in(1,len(us)-2) else (a+.0006 if m==1 else b-.0006),y,z))
    n=len(us)
    for k in range(ny):
        for m in range(n-1): q=k*n+m; fs.append((q,q+1,q+1+n,q+n))
    o=mesh(name,vs,fs,mt,P,loc,0,solid)
    for k,p in enumerate(o.data.polygons): p.use_smooth=0<(k%(n-1))<n-2
    return o
def old_roof(P,mt,tag,capkeys=False):
    r=[]
    r.append(box('noji'+tag,2*HW,SL,.012,M['base'],P,(0,SL/2,-.009)))
    r.append(box('felt'+tag,2*HW,SL,.001,M['felt'],P,(0,SL/2,-.002)))
    for i in range(NB): r.append(longpan(f'pan{tag}{i}',-HW+i*BAY+PW,-HW+(i+1)*BAY-PW,-.012,SL,mt,P,seed=i+(100 if tag=='B' else 0)))
    caps=[]
    for i in range(NB+1):
        u=-HW+i*BAY; c=extr(f'cap{tag}{i}',CAP,-.018,SL,mt,P,(u,0,0))
        # 棒の先は、板金のフタでふさぐ（桟鼻）
        mesh(f'capend{tag}{i}',[(-.0246,-.018,.002),(.0246,-.018,.002),(.0246,-.018,CAPH),(-.0246,-.018,CAPH),(-.0246,-.004,CAPH),(.0246,-.004,CAPH)],[(0,1,2,3),(3,2,5,4)],mt,c); caps.append(c)
    return r,caps,[]
'''
s=s[:i]+OLD+s[j:]
s=rep(s,[('CAPH=.040;','CAPH=.034;'),
 ('[(.05,(.004,.205,.160)),(.5,(.010,.330,.262))]','[(.05,(.160,.166,.178)),(.5,(.205,.212,.225))]'),(',(.018,.42,.335)),b.inputs',',(.265,.273,.287)),b.inputs'),
 ("M['oldB']=m_old(RB","M['clip']=simple('clip',(.66,.68,.70),.34,.85,(60,.12,.0008))\nM['oldB']=m_old(RB")])
open(W+'scene_m.py','w').write(s)
h=rep(open(W+'house_n.py').read(),[('scene_n.py','scene_m.py'),("box('ker',.016,SL+.012,.075,m,P,(s*(HW+.034),SL/2-.006,.008),.002)","box('ker',.016,SL+.012,.071,m,P,(s*(HW+.034),SL/2-.006,.004),.002)"),("(s*(HW+.016),SL/2-.006,.0445)","(s*(HW+.016),SL/2-.006,CAPH+.0036)")])
open(W+'house_m.py','w').write(h)
c=open(W+'cut_n.py').read(); i=c.index("    vs=[];fs=[]; ys=[Y['pan']"); j=c.index("    CUT['old']=b0")
c=c[:i]+'''    for i in range(3): b0.append(rim(longpan('cpan',-CW+i*BAY+PW,-CW+(i+1)*BAY-PW,Y['pan'],CL,mo_,RC,seed=40+i,solid=.0009,loc=(0,0,.0006)),EDGEO))
    for i in range(4):
        u=-CW+i*BAY; b0.append(rim(extr('cclip',CLIP,Y['clip'],CL,M['clip'],RC,(u,0,0),.0012),EDGEC)); b0.append(rim(extr('ccap',CAP,Y['cap'],CL,mo_,RC,(u,0,0),.0009),EDGEO))
        vs=[];fs=[]
        for k in range(6):   # 通し吊子を垂木へ留めるビス
            v=Y['clip']+.05+k*.30; o=len(vs); vs+=[(.0052*math.cos(q*math.pi/5),v+.0052*math.sin(q*math.pi/5),.0034) for q in range(10)]+[(.0060*math.cos(q*math.pi/5),v+.0060*math.sin(q*math.pi/5),.0019) for q in range(10)]; fs.append(tuple(range(o,o+10))); fs+=[(o+q,o+10+q,o+10+(q+1)%10,o+(q+1)%10) for q in range(10)]
        b0.append(mesh('cscw',vs,fs,M['screw'],RC,(u,0,0)))
'''+c[j:]
c=rep(c,[("pan=.47,core=.40,cap=.62","clip=.40,pan=.55,cap=.70"),("EDGEO=simple('edgeo',(.62,.36,.26),.6)","EDGEO=simple('edgeo',(.62,.36,.26),.6); EDGEC=simple('edgec',(.88,.90,.92),.3)"),("M['core'],RC,(0,Y['noj']","M['core'],RC,(0,Y['noj']")])
c+="""
# 空洞の中が見えるように、棒の中だけを弱く照らす
for v_,e_ in ((Y['cap']+.16,.0035),(Y['cap']+.40,.02)):
    pl_=D.lights.new('in','POINT'); pl_.energy=e_; pl_.shadow_soft_size=.004; po_=D.objects.new('in',pl_); G['cut'].objects.link(po_); po_.parent=RC; po_.location=(-CW+BAY*2,v_,.0225)
"""
open(W+'cut_m.py','w').write(c)
f=open(W+'film_n.py').read()
f=rep(f,[('house_n.py','house_m.py'),('cut_n.py','cut_m.py'),('s3=160','s3=216'),
("        ccam(lerp(-34,-22,t),lerp(31,28,t),lerp(5.3,4.8,sm(t*1.4)),(.42,-.10,.60),50); fold(0)\n","""        fold(0); z=sm((f-112)/46); u2=-CW+BAY*2; end=RC.matrix_world@Vector((u2+.012,Y['cap']-.035,.012)); tg=Vector((.42,-.10,.60)).lerp(end,z); q=f/130
        ccam(lerp(lerp(-34,-25,min(1,q)),-15-5*sm((f-150)/66),z),lerp(lerp(31,28,min(1,q)),8,z),math.exp(lerp(math.log(lerp(5.3,4.8,sm(q*1.4))),math.log(.52),z)),tg,lerp(50,56,z),f=(8 if z>.5 else None),focus=end)
"""),
("lab('core',-CW+BAY*2,Y['core']+.10,.036)","lab('clip',-CW+BAY*2,Y['clip']+.07,.004); lab('hole',u2-.004,Y['cap']-.001,.016); lab('clip2',u2-.0184,Y['pan']-.045,.028)"),
("W_+'fn'","W_+'fm'"),("{W_}fn/","{W_}fm/"),("r/n_{s}","r/m_{s}")])
f=f.replace("W_+'fn/_tmp.png'","W_+'fm/_tmp'+a[1]+'.png'").replace('pts_n.json','pts_m.json')
open(W+'film_m.py','w').write(f)
t=rep(open(W+'tn.py').read(),[('film_n.py','film_m.py'),("OUT=W_+'tn/'","OUT=W_+'tm/'"),('for st in (4,2,3):','for st in (1,4,2,3):')])
open(W+'tm.py','w').write(t)
