# 瓦棒葺き × カバー工法 3D（盛岡市の現場と同じ工程）
import bpy, math, random, sys
from mathutils import Vector, Matrix
FPS=24
BAY=.455; NB=22; HW=NB*BAY/2      # 屋根の幅 10.01m
TH=math.atan(.2)                  # 2寸勾配
HR=3.785; SL=HR/math.cos(TH); EH=2.9
CAPH=.034; PLY=.012
Z_PLY=CAPH+.002; Z_SH=CAPH+.0014; Z_NEW=Z_SH+.0044
def drape(u,k=1.0,edge=None):
    """瓦棒の上は平ら、あいだは溝へ垂れるルーフィングの高さ（瓦棒の上面からの差）"""
    q=((u/BAY)%1.0)*BAY; d=min(q,BAY-q); t=max(0,min(1,(d-.026)/.085)); s=t*t*(3-2*t); return -(CAPH-.0045)*s*k+.0016*math.sin(u*23.)*s*k

random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; C=S.collection

# ---------- materials ----------
def mat(name):
    m=bpy.data.materials.new(name); m.use_nodes=True
    nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); return m,nt,b
def N(nt,t,**k):
    n=nt.nodes.new(t)
    for a,v in k.items(): setattr(n,a,v)
    return n
def ramp(nt,stops,interp='LINEAR'):
    r=N(nt,'ShaderNodeValToRGB'); e=r.color_ramp; e.interpolation=interp
    while len(e.elements)<len(stops): e.elements.new(.5)
    for el,(p,c) in zip(e.elements,stops): el.position=p; el.color=(*c,1) if len(c)==3 else c
    return r
def noise(nt,vec,scale,detail=6,rough=.6,dist=0):
    n=N(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail
    n.inputs['Roughness'].default_value=rough; n.inputs['Distortion'].default_value=dist
    nt.links.new(vec,n.inputs['Vector']); return n
def coords(nt,obj=None,scale=(1,1,1)):
    t=N(nt,'ShaderNodeTexCoord')
    if obj: t.object=obj
    m=N(nt,'ShaderNodeMapping'); m.inputs['Scale'].default_value=scale
    nt.links.new(t.outputs['Object'],m.inputs['Vector']); return m.outputs['Vector']
def mix(nt,fac,a,b):
    m=N(nt,'ShaderNodeMix',data_type='RGBA'); m.blend_type='MIX'
    i=[s for s in m.inputs if s.enabled]
    if isinstance(fac,(int,float)): i[0].default_value=fac
    else: nt.links.new(fac,i[0])
    for s,v in ((i[1],a),(i[2],b)):
        if isinstance(v,tuple): s.default_value=(*v,1)
        else: nt.links.new(v,s)
    return next(o for o in m.outputs if o.enabled)
def math_(nt,op,a,b=None,clamp=False):
    m=N(nt,'ShaderNodeMath',operation=op,use_clamp=clamp)
    for s,v in zip(m.inputs,(a,b)):
        if v is None: continue
        if isinstance(v,(int,float)): s.default_value=v
        else: nt.links.new(v,s)
    return m.outputs[0]
def bump(nt,h,strength,dist,b):
    n=N(nt,'ShaderNodeBump'); n.inputs['Strength'].default_value=strength; n.inputs['Distance'].default_value=dist
    nt.links.new(h,n.inputs['Height']); nt.links.new(n.outputs[0],b.inputs['Normal'])
def simple(name,col,rough=.6,metal=0,bumpy=None):
    m,nt,b=mat(name); b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if bumpy: bump(nt,noise(nt,coords(nt),bumpy[0]).outputs['Fac'],bumpy[1],bumpy[2],b)
    return m

RF=bpy.data.objects.new('RF',None); C.objects.link(RF); RF.location=(0,-HR,EH); RF.rotation_euler=(TH,0,0)
RB=bpy.data.objects.new('RB',None); C.objects.link(RB); RB.location=(0,HR,EH); RB.rotation_euler=(TH,0,math.pi)

TEX='/tmp/claude-0/s/271456618589/scratchpad/work/tex/'
def m_old(ref,nm='old_metal',du=0,dv=0):
    m,nt,b=mat(nm); L=nt.links.new; t=N(nt,'ShaderNodeTexCoord'); t.object=ref
    mp=N(nt,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/10.4,1/4.1,1); mp.inputs['Location'].default_value=((5.2+du)/10.4,(.1+dv)/4.1,0); L(t.outputs['Object'],mp.inputs['Vector'])
    def im(f,cs):
        n=N(nt,'ShaderNodeTexImage'); n.image=bpy.data.images.load(TEX+f,check_existing=True); n.image.colorspace_settings.name=cs; n.interpolation='Cubic' if f=='x' else 'Linear'; L(mp.outputs[0],n.inputs['Vector']); return n
    L(im('old_col.png','Linear Rec.709').outputs['Color'],b.inputs['Base Color'])
    sp=N(nt,'ShaderNodeSeparateColor'); L(im('old_rh.png','Non-Color').outputs['Color'],sp.inputs[0]); L(sp.outputs[0],b.inputs['Roughness'])
    bump(nt,math_(nt,'MULTIPLY',sp.outputs[1],3.2),.55,.0022,b); return m
def m_new(ref,name='new_metal',col=(.0165,.0175,.020),rough=.36):
    m,nt,b=mat(name); L=nt.links.new; v=coords(nt,ref,(1,.35,1))
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=.25
    n=noise(nt,v,3.4,2,.4); r=N(nt,'ShaderNodeMapRange'); r.inputs['To Min'].default_value=rough-.05; r.inputs['To Max'].default_value=rough+.07; L(n.outputs['Fac'],r.inputs[0]); L(r.outputs[0],b.inputs['Roughness'])
    bump(nt,n.outputs['Fac'],.16,.006,b); return m
def m_ply(ref):
    m,nt,b=mat('plywood'); L=nt.links.new
    oi=N(nt,'ShaderNodeObjectInfo'); t=N(nt,'ShaderNodeTexCoord'); mp=N(nt,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.55,2.6,1); L(t.outputs['Object'],mp.inputs['Vector'])
    cmb=N(nt,'ShaderNodeCombineXYZ'); L(math_(nt,'MULTIPLY',oi.outputs['Random'],37.),cmb.inputs[0]); L(math_(nt,'MULTIPLY',oi.outputs['Random'],91.),cmb.inputs[1]); L(cmb.outputs[0],mp.inputs['Location'])
    n=noise(nt,mp.outputs[0],1.15,3,.5,.4); w=N(nt,'ShaderNodeMath',operation='SINE'); L(math_(nt,'MULTIPLY',n.outputs['Fac'],78.),w.inputs[0])
    g=noise(nt,coords(nt,None,(3,60,1)),4,5,.6)
    f=math_(nt,'ADD',math_(nt,'MULTIPLY',w.outputs[0],.22),g.outputs['Fac']); cr=ramp(nt,[(.25,(.70,.45,.225)),(.55,(.60,.335,.145)),(.85,(.40,.185,.068))]); L(f,cr.inputs['Fac'])
    L(cr.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.62; bump(nt,f,.12,.001,b); return m
def m_wood(name,a,c,rough=.7,sc=(18,1.1,18),bmp=.25):
    m,nt,b=mat(name); L=nt.links.new; n=noise(nt,coords(nt,None,sc),3,7,.62,.6); cr=ramp(nt,[(.32,a),(.7,c)]); L(n.outputs['Fac'],cr.inputs['Fac']); L(cr.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough; bump(nt,n.outputs['Fac'],bmp,.0025,b); return m
def m_sheet(ref):
    m,nt,b=mat('sheet'); L=nt.links.new; v=coords(nt,ref)
    vo=N(nt,'ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=210; vo.inputs['Randomness'].default_value=.05; L(v,vo.inputs['Vector'])
    n=noise(nt,v,2.2,3,.5); cr=ramp(nt,[(.05,(.160,.166,.178)),(.5,(.205,.212,.225))]); L(vo.outputs['Distance'],cr.inputs['Fac'])
    L(mix(nt,math_(nt,'MULTIPLY',n.outputs['Fac'],.35),cr.outputs[0],(.265,.273,.287)),b.inputs['Base Color']); b.inputs['Roughness'].default_value=.55
    bump(nt,n.outputs['Fac'],.18,.006,b); return m
M=dict(old=m_old(RF),oldB=None,new=m_new(RF),ply=m_ply(RF),sheet=m_sheet(RF),
 core=m_wood('core',(.46,.29,.15),(.62,.43,.25)), rot=m_wood('rot',(.020,.013,.009),(.115,.066,.038),.95,(26,2.2,26),.9),
 lum=m_wood('lumber',(.72,.50,.27),(.80,.60,.36)), fascia=simple('fascia',(.060,.034,.023),.62,0,(40,.25,.002)), base=simple('nojiold',(.20,.13,.08),.9),
 felt=simple('felt',(.018,.018,.018),.9), alu=simple('alu',(.30,.27,.24),.35,.8), trim=simple('trim',(.045,.030,.024),.45,.2), hot=simple('hotmelt',(.33,.34,.35),.42), screw=simple('screw',(.62,.60,.55),.28,1.),
 guard=simple('guard',(.010,.010,.011),.42,.2), white=simple('whiteback',(.78,.80,.78),.6), curtain=simple('curtain',(.62,.60,.56),.95), door=m_wood('door',(.055,.028,.016),(.095,.052,.030),.5))
M['clip']=simple('clip',(.66,.68,.70),.34,.85,(60,.12,.0008))
M['oldB']=m_old(RB,'old_metalB'); M['newB']=m_new(RB,'new_metalB')
def wall():
    m,nt,b=mat('wall'); L=nt.links.new; v=coords(nt); n=noise(nt,v,1.3,6,.6); g=noise(nt,v,95,3,.6); sep=N(nt,'ShaderNodeSeparateXYZ'); L(v,sep.inputs[0])
    d=N(nt,'ShaderNodeMapRange'); d.inputs['From Min'].default_value=0; d.inputs['From Max'].default_value=1.1; d.inputs['To Min'].default_value=.55; d.inputs['To Max'].default_value=0; L(sep.outputs['Z'],d.inputs[0])
    c=mix(nt,math_(nt,'MULTIPLY',n.outputs['Fac'],.5),(.70,.655,.565),(.56,.51,.43)); L(mix(nt,math_(nt,'MULTIPLY',d.outputs[0],n.outputs['Fac'],True),c,(.30,.26,.21)),b.inputs['Base Color']); b.inputs['Roughness'].default_value=.94; bump(nt,g.outputs['Fac'],.35,.004,b); return m
M['wall']=wall()
def glass():
    m,nt,b=mat('glass'); b.inputs['Base Color'].default_value=(.030,.042,.050,1); b.inputs['Roughness'].default_value=.04; b.inputs['Metallic'].default_value=0
    b.inputs['Specular IOR Level'].default_value=.9; return m
M['glass']=glass()

# ---------- mesh helpers ----------
def mesh(name,vs,fs,mt,parent=None,loc=(0,0,0),bevel=0,solid=0):
    me=bpy.data.meshes.new(name); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new(name,me); C.objects.link(o)
    o.data.materials.append(mt); o.parent=parent; o.location=loc
    if solid: d=o.modifiers.new('s','SOLIDIFY'); d.thickness=solid; d.offset=0
    if bevel: d=o.modifiers.new('b','BEVEL'); d.width=bevel; d.segments=2; d.limit_method='ANGLE'; d.angle_limit=.6
    return o
def box(name,sx,sy,sz,mt,parent=None,loc=(0,0,0),bevel=0):
    """原点＝中心"""
    x,y,z=sx/2,sy/2,sz/2
    vs=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    return mesh(name,vs,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mt,parent,loc,bevel)
def extr(name,prof,y0,y1,mt,parent=None,loc=(0,0,0),solid=0,closed=False,cap=False,segs=1,bevel=0):
    """断面 prof[(u,w)] を流れ方向(y)に押し出す"""
    n=len(prof); vs=[]; fs=[]
    for k in range(segs+1):
        y=y0+(y1-y0)*k/segs; vs+=[(u,y,w) for u,w in prof]
    for k in range(segs):
        for i in range(n if closed else n-1):
            a=k*n+i; b=k*n+(i+1)%n; fs.append((a,b,b+n,a+n))
    if cap: fs.append(tuple(range(n-1,-1,-1))); fs.append(tuple(range(segs*n,(segs+1)*n)))
    return mesh(name,vs,fs,mt,parent,loc,bevel,solid)
def ease(o,path='location',fcurve_type='BEZIER'): pass
def key(o,f,loc=None,rot=None,scale=None):
    if loc is not None: o.location=loc; o.keyframe_insert('location',frame=f)
    if rot is not None: o.rotation_euler=rot; o.keyframe_insert('rotation_euler',frame=f)
    if scale is not None: o.scale=scale; o.keyframe_insert('scale',frame=f)
def show(o,f_on=None,f_off=None):
    if f_on is not None:
        o.hide_render=True; o.keyframe_insert('hide_render',frame=0); o.hide_render=False; o.keyframe_insert('hide_render',frame=f_on)
    if f_off is not None:
        if f_on is None: o.hide_render=False; o.keyframe_insert('hide_render',frame=0)
        o.hide_render=True; o.keyframe_insert('hide_render',frame=f_off)

# 心木なし：棒の中は空洞。U字の通し吊子が左右の板をつかみ、フタ（瓦棒包み板）が折り目ごと包む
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
EAVE=[(-.020,.004),(-.034,-.006),(-.034,-.040),(-.026,-.044)]
def eave_strip(name,prof,mt,P,x0,x1,loc=(0,0,0),solid=.0012):
    vs=[];fs=[]
    for x in (x0,x1): vs+=[(x,a,b) for a,b in prof]
    n=len(prof)
    for i in range(n-1): fs.append((i,i+1,n+i+1,n+i))
    return mesh(name,vs,fs,mt,P,loc,0,solid)

# 立平葺き 1枚分の断面（働き幅455・ハゼ高さ25）
def rib(c): return [(c-.011,0),(c-.006,.0028),(c+.006,.0028),(c+.011,0)]
SEAM=.0265
PAN=[(.011,.0195),(.0025,.0195),(.0025,0)]+rib(.150)+rib(.305)+[(BAY-.0005,0),(BAY-.0005,SEAM),(BAY+.0165,SEAM),(BAY+.0165,.0150),(BAY+.0125,.0140)]
