import sys,json,time,os
exec(open('/tmp/claude-0/s/271456618589/scratchpad/work/house_m.py').read()); exec(open('/tmp/claude-0/s/271456618589/scratchpad/work/cut_m.py').read())
from bpy_extras.object_utils import world_to_camera_view
W_='/tmp/claude-0/s/271456618589/scratchpad/work/'
cy.samples=8; cy.adaptive_threshold=.05; cy.adaptive_min_samples=4; cy.use_light_tree=False; cy.max_bounces=3; cy.use_fast_gi=True; cy.ao_bounces_render=1; cy.denoising_prefilter='FAST'
SHOTS=dict(s1=132,s2=84,s3=216,s5=112,s6=120,s7=212,s8=84,s9=168)
def vis(o,b):
    if o.hide_render==b: o.hide_render=not b
    for c in o.children: vis(c,b)
def setfront(o,X):
    # 敷き終わったところまでを見せ、少し後ろから瓦棒のあいだへ垂らす
    for q in [o]+list(o.children):
        me=q.data; n=len(me.vertices); z0=.0009 if q is not o else 0; co_=[0.]*(3*n); me.vertices.foreach_get('co',co_)
        if 'x0' not in q: q['x0']=[co_[3*i] for i in range(n)]
        for i,x in enumerate(q['x0']): u=min(x,X); co_[3*i]=u; co_[3*i+2]=z0+drape(u,sm((X-u)/.55) if X<2*HW-.001 else 1)
        me.vertices.foreach_set('co',co_); me.update()
def stage(old=True,kaku=0,ply=0,sheet=0,eave=False,pan=0,trim=False,snow=0,backnew=False,ridge_=True):
    vis(oRidge,ridge_)
    for i,o in enumerate(NEW['kaku']):
        t=kaku*(NB+7)-i; vis(o,t>0); o.location.z=CAPH/2+.001+.22*(1-eo(t/7)); 
    P=[o for a,o in NEW['ply'] if a<100]; n=len(P)
    for i,o in enumerate(P):
        t=(ply*(n+5)-i)/5; vis(o,t>0); a=NEW['ply'][0]; k=1-sm(t); o.location.z=Z_PLY+PLY/2+.75*k; o.rotation_euler=(.10*k,0,.05*k)
    rows={}
    for i,(a,o) in enumerate([x for x in NEW['ply'] if x[0]<100]): rows[a]=i
    for a,o in NEW['ply']:
        if a>=100: vis(o,(ply*(n+5)-rows[a-100])/5>1.0)
    m=len(NEW['sheet'])
    for i,(o,c,y,h) in enumerate(NEW['sheet']):
        t=(sheet*(m*.62+.38)-i*.62)/1.0; p=sm(t); vis(o,t>0); vis(c,0<t<.999); setfront(o,2*HW*p); R=.028+.085*math.sqrt(max(0,1-p)); c.location=(-HW+2*HW*p,y+h/2,Z_SH+R+.001); c.scale=(R,1,R); c.rotation_euler=(0,0,0)
        q=p*2*HW/.1; c.rotation_euler=(0,q,0)
    for o in NEW['eave']: vis(o,eave)
    for k in range(NB):
        o=NEW['pan'][NB-1-k]; t=(pan*(NB+6)-k)/6; e=1-sm(t); vis(o,t>0); o.location.z=Z_NEW+.95*e; o.location.y=-.9*e; o.rotation_euler=(-.10*e,0,0)
    for o in NEW['trim']: vis(o,trim)
    g=NEW['snow']
    for i,o in enumerate(g): t=(snow*(len(g)+6)-i)/6; vis(o,t>0); o.location.z=Z_NEW+.018+.30*(1-eo(t))
    for o in NEW['backpan']+OT['B']: vis(o,backnew if o in NEW['backpan'] else not backnew)
    for o in OT['F']: vis(o,not eave)
    for x in oB+capB+coreB: vis(x,not backnew)
def floor_env(h):
    f=D.objects['floor']
    if f.name not in S.collection.objects: S.collection.objects.link(f); G['env'].objects.unlink(f)
def world(house):
    for k in ('house','front','back','new','env'): G[k].hide_render=not house
    G['cut'].hide_render=house
    D.objects['floor'].hide_render=False; D.objects['floor'].location.z=-.365 if house else .500; floor_env(house)
PTS={}
def ccam(az,el,dist,tgt,lens=50,**k):
    a,e=math.radians(az),math.radians(el); t=Vector(tgt); look(t+Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*dist,t,lens,**k)
def lab(name,u,v,w,par=None):
    bpy.context.view_layer.update(); p=(par or RC).matrix_world@Vector((u,v,w)); q=world_to_camera_view(S,co,p); PTS[name]=(round(q.x,5),round(1-q.y,5))
for k in ('cut',): 
    # カットモデルの床を下げる台
    pass
def pose(s,f):
    PTS.clear(); n=SHOTS[s]; t=f/(n-1); world(s not in('s3','s7')); e=sm(t)
    ao.data.energy=900 if s not in ('s3','s7') else 260
    if s=='s1':
        stage(); ccam(lerp(-47,-16,t*.65+e*.35),lerp(25,21,t),lerp(22.5,19.4,e),(0,-.5,1.55),46)
    if s=='s2':
        stage(); x=lerp(-3.9,-2.5,t); look((x-1.5,-5.55,4.12),(x+.25,-2.75,3.12),48,f=5.6,focus=rf(x-.2,.75))
    if s=='s3':
        for k in ('ply','sheet','new'): vis(CUT[k],False)
        fold(0); z=sm((f-112)/46); u2=-CW+BAY*2; end=RC.matrix_world@Vector((u2+.012,Y['cap']-.035,.012)); tg=Vector((.42,-.10,.60)).lerp(end,z); q=f/130
        ccam(lerp(lerp(-34,-25,min(1,q)),-15-5*sm((f-150)/66),z),lerp(lerp(31,28,min(1,q)),8,z),math.exp(lerp(math.log(lerp(5.3,4.8,sm(q*1.4))),math.log(.52),z)),tg,lerp(50,56,z),f=(8 if z>.5 else None),focus=end)
        lab('cap',-CW+BAY*2,Y['cap']+.10,CAPH); lab('clip',-CW+BAY*2,Y['clip']+.07,.004); lab('hole',u2-.004,Y['cap']-.001,.016); lab('clip2',u2-.0184,Y['pan']-.045,.028); lab('pan',-CW+BAY*2.5,Y['pan']+.10,.001); lab('felt',-CW+BAY*2.55,Y['felt']+.08,0); lab('noj',-CW+BAY*2.5,Y['noj']+.07,-.002); lab('raf',-CW+BAY*3,.06,-.015)
    if s=='s5':
        stage(ridge_=False,sheet=min(1,f/(n-12))); ccam(lerp(27,20,t),lerp(34,32,t),lerp(12.4,11.6,e),(0,-1.95,3.15),45)
    if s=='s6':
        stage(ridge_=False,sheet=1,eave=True,pan=min(1,f/(n-14)),trim=False); ccam(lerp(-36,-29,t),lerp(31,29,t),lerp(11.9,11.3,e),(-.1,-1.9,3.2),45)
    if s=='s7':
        vis(CUT['ply'],False)
        for k in ('sheet','new'): vis(CUT[k],True)
        b=sm((f-58)/26); c=sm((f-88)/28); CUT['sheet'].location=(0,0,.20*(1-b)); CUT['new'].location=(0,0,.40*(1-c))
        z=sm((f-122)/44); fold(sm((f-170)/22)); seam=RC.matrix_world@Vector((-CW+BAY*2+.006,Y['new'],Z_NEW+.012)); base=Vector((-.40,-.08,.83))
        tg=base.lerp(seam,z); d=math.exp(lerp(math.log(5.4),math.log(.215),z)); ccam(lerp(lerp(-31,-24,t),-13,z),lerp(27,13,z),d,tg,lerp(50,60,z),f=(4 if z>.55 else None),focus=seam)
        lab('sheet',-CW+.12,Y['sheet']+.05,Z_SH,CUT['sheet']); lab('new',-CW+.12,Y['new']+.05,Z_NEW,CUT['new']); lab('old',CW-.10,Y['cap']+.02,CAPH); lab('hot',-CW+BAY*2+.0072,Y['new'],Z_NEW+SEAM-.0026)
    if s=='s8':
        stage(ridge_=False,sheet=1,eave=True,pan=1,trim=True,snow=min(1,f/62)); x=lerp(-1.6,-.7,t); look((x-3.1,-7.25,4.75),(x+.7,-2.9,3.12),46,f=8,focus=rf(x,.6))
    if s=='s9':
        stage(ridge_=False,sheet=1,eave=True,pan=1,trim=True,snow=1,backnew=True); q=t*.6+e*.4; ccam(lerp(-14,-46,q),lerp(18,24,q),lerp(15.8,20.0,e),(0,-.4,1.80),46)
def render(s,f,path):
    pose(s,f); r.filepath=path; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    a=sys.argv[1:]
    if a[0]=='still':
        r.resolution_percentage=int(a[1])
        for x in a[2:]:
            s,f=x.split(':'); t0=time.time(); render(s,int(f),f'{W_}r/m_{s}_{int(f):03d}.png'); print('T',x,round(time.time()-t0,1),dict(PTS),flush=True)
    else:
        r.resolution_x,r.resolution_y=1120,630; os.makedirs(W_+'fm',exist_ok=True); PT=json.load(open(W_+'pts_m.json')) if os.path.exists(W_+'pts_m.json') else {}
        for s in a[1:]:
            for f in range(SHOTS[s]):
                p=f'{W_}fm/{s}_{f:03d}.png'
                if os.path.exists(p) and os.path.getsize(p)>1000: 
                    if s in('s3','s7') and f'{s}_{f}' not in PT: pose(s,f); PT[f'{s}_{f}']=dict(PTS)
                    continue
                t0=time.time(); render(s,f,W_+'fm/_tmp'+a[1]+'.png'); os.replace(W_+'fm/_tmp'+a[1]+'.png',p); PT[f'{s}_{f}']=dict(PTS); print(s,f,round(time.time()-t0,1),flush=True)
            json.dump(PT,open(W_+'pts_m.json','w'))
