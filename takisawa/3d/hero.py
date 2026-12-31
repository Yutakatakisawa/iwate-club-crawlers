import sys; _A=sys.argv[1:]; sys.argv=['x','none']
exec(open('/tmp/claude-0/s/271456618589/scratchpad/work/film.py').read().split("if __name__=='__main__':")[0])
HN=dict(c=132,f=156)
# --- 溝板を1列ずつに分ける（葺き替えで1列ずつはがすため） ---
D.objects.remove(oF[2]) if False else vis(oF[2],False)
oF[2].hide_render=True
def bay(i):
    vs=[];fs=[]; ys=[-.012]
    for s in (.92,1.84,2.76,3.68): ys+=[s-.012,s-.0118,s+.012,s+.0122]
    ys+=[SL]; hs=[0]+[0,.0032,.0032,0]*4+[0]; a=-HW+i*BAY+.0225; b=a+BAY-.045
    for y,h in zip(ys,hs): vs+=[(a,y,h+.0135),(a+.0005,y,h),(b-.0005,y,h),(b,y,h+.0135)]
    for k in range(len(ys)-1):
        for q in range(3): j=k*4+q; fs.append((j,j+1,j+5,j+4))
    o=mesh(f'bay{i}',vs,fs,M['old'],RF)
    for u in list(o.users_collection): u.objects.unlink(o)
    G['front'].objects.link(o); return o
BAYS=[bay(i) for i in range(NB)]
M['new2']=m_new(RF,'new_blue',(.0085,.022,.040),.36); M['new2B']=m_new(RB,'new_blueB',(.0085,.022,.040),.36)
NOBJ=NEW['pan']+NEW['eave']+NEW['trim']; NOBJ+=[c for o in NOBJ for c in o.children]
BASE={o:o.location.copy() for o in NEW['eave']+NEW['trim']+[oRidge]+capF+coreF+BAYS+OT['F']}; SHZ=[o.location.z for o,*_ in NEW['sheet']]
Z0=(Z_PLY,Z_SH,Z_NEW)
def recol(m):
    for o in NOBJ: o.data.materials.clear(); o.data.materials.append(m)
MODE=None; ALTB=None   # ALTB: 奥の屋根だけ、新旧を入れ替えて描く（あとで順に葺き変わるよう重ねる）
def setmode(k):
    global MODE,Z_PLY,Z_SH,Z_NEW
    if k==MODE: return
    MODE=k; d=CAPH if k=='f' else 0; Z_PLY,Z_SH,Z_NEW=[z-d for z in Z0]; recol(M['new2'] if k=='f' else M['new'])
    for (o,*_),z in zip(NEW['sheet'],SHZ): o.location.z=z-d
    for r_,o in NEW['ply']:
        if r_>=100: o.location.z=-d
def ph(f,a,b): return max(0,min(1,(f-a)/(b-a)))
def hstage(k,f):
    setmode(k); d=CAPH if k=='f' else 0
    if k=='c': ply,sh,pan,tr,sn=ph(f,9,47),ph(f,45,73),ph(f,73,112),ph(f,110,120),ph(f,112,128); kaku=ph(f,6,24)
    else: ply,sh,pan,tr,sn=ph(f,58,90),ph(f,88,110),ph(f,110,142),ph(f,140,149),ph(f,141,153); kaku=0
    stage(ridge_=True,kaku=kaku,ply=ply,sheet=sh,eave=pan>0,pan=pan,trim=tr>0,snow=sn,backnew=(tr>0) if ALTB is None else ALTB)
    vis(oF[2],False)
    # 古い棟
    t=ph(f,2,16); oRidge.location=BASE[oRidge]+Vector((0,0,7*t*t)); vis(oRidge,t<1)
    # 新しい棟・ケラバは上から降りる
    for i,o in enumerate(NEW['trim']): o.location=BASE[o]+Vector((0,0,.5*(1-sm(tr))-d))
    for o in NEW['eave']: o.location=BASE[o]+Vector((0,0,-d))
    # はがす：右の列から順に、持ち上げて上へ
    for i in range(NB+1):
        j=NB-i; s=(f-10-j*1.55)/20 if k=='f' else 0; t=max(0,min(1,s)); up=.10*sm(t*4)+6.6*t**2.6; y=-.5*t*t
        for q,o in enumerate([capF[i],coreF[i]]+([BAYS[i]] if i<NB else [])):
            dt=(.0,-.10,-.20)[q]; tt=max(0,min(1,t+dt*0)); lag=max(0,min(1,(f-10-j*1.55-(0,5,8)[q])/20)) if k=='f' else 0
            u=.10*sm(lag*4)+6.6*lag**2.6; o.location=BASE[o]+Vector((0,-.6*lag*lag,u)); o.rotation_euler=(-.35*lag*lag,0,.10*lag*lag); vis(o,lag<1)
    for o in OT['F']:
        t=ph(f,44,62) if k=='f' else 0; o.location=BASE[o]+Vector((0,0,6*t**2.4)); 
        if k=='f': vis(o,t<1)
        else: vis(o,pan<=0)
AZ=(-38,-27)
SLAB=[o for o in D.objects if o.name.split('.')[0] in('soil','top','path')]
def hpose(k,f,az=None,el=None,dist=None,sx=None,tz=2.1,lens=50):
    t=f/(HN[k]-1); world(True); D.objects['floor'].location.z=.0005; ao.data.energy=900; hstage(k,f)
    for o in SLAB: o.hide_render=True
    e=t*.55+sm(t)*.45
    ccam(az if az is not None else lerp(*AZ,e), el if el is not None else lerp(25,23.5,e), dist or lerp(26.6,25.4,e), (0,-.9,tz), lens); cam.shift_x=-.19 if sx is None else sx; cam.shift_y=0
if _A and _A[0]=='still':
    r.resolution_x,r.resolution_y=int(_A[1]),int(_A[1])*9//16; r.resolution_percentage=100
    for x in _A[2:]:
        p=x.split(':'); kw=dict((a.split('=')[0],float(a.split('=')[1])) for a in p[2:]); t0=time.time(); hpose(p[0],int(p[1]),**kw); r.filepath=f'{W_}r/h_{x.replace(":","_")}.png'; bpy.ops.render.render(write_still=True); print('T',x,round(time.time()-t0,1),flush=True)
elif _A and _A[0]=='big':   # 最初と最後の1枚は大きく（止まっている間もくっきり）
    r.resolution_x,r.resolution_y=2240,1260; cy.samples=24; cy.adaptive_min_samples=8
    for k,f in (('c',0),('c',HN['c']-1),('f',HN['f']-1)): 
        t0=time.time(); hpose(k,f); r.filepath=f'{W_}hf/big_{k}{f}.png'; bpy.ops.render.render(write_still=True); print('big',k,f,round(time.time()-t0,1),flush=True)
elif _A and _A[0]=='film':
    os.makedirs(W_+'hf',exist_ok=True); r.resolution_x,r.resolution_y=1440,810
    for f in range(HN[_A[1]]):
        p=f'{W_}hf/{_A[1]}_{f:03d}.png'
        if os.path.exists(p) and os.path.getsize(p)>1000: continue
        t0=time.time(); hpose(_A[1],f); r.filepath=f'{W_}hf/_t{_A[1]}.png'; bpy.ops.render.render(write_still=True); os.replace(r.filepath,p); print(_A[1],f,round(time.time()-t0,1),flush=True)
elif _A and _A[0]=='alt':
    r.resolution_x,r.resolution_y=1440,810; T0=dict(c=111,f=141)
    for k,a,b in (('c',98,117),('f',128,147)):
        for f in range(a,b):
            p=f'{W_}hf/alt_{k}_{f:03d}.png'
            if os.path.exists(p) and os.path.getsize(p)>1000: continue
            ALTB=f<T0[k]; t0=time.time(); hpose(k,f); r.filepath=f'{W_}hf/_talt.png'; bpy.ops.render.render(write_still=True); os.replace(r.filepath,p); print('alt',k,f,round(time.time()-t0,1),flush=True)
