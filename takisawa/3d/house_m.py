exec(open('/tmp/claude-0/s/271456618589/scratchpad/work/scene_m.py').read())
from bpy import data as D
def sm(t): t=max(0,min(1,t)); return t*t*t*(t*(6*t-15)+10)
def eo(t): t=max(0,min(1,t)); return 1-(1-t)**3
def lerp(a,b,t): return a+(b-a)*t
def grp(name):
    c=D.collections.new(name); C.children.link(c); return c
def into(col,f,*a,**k):
    """f が作ったオブジェクトを col に移す"""
    before=set(D.objects); r=f(*a,**k)
    for o in set(D.objects)-before:
        for u in list(o.users_collection): u.objects.unlink(o)
        col.objects.link(o)
    return r
G=dict(house=grp('house'),front=grp('front'),back=grp('back'),new=grp('newlayers'),cut=grp('cut'),env=grp('env'))
WX=HW-.42; WY=HR-.62; F0=.42
# ---------- 家 ----------
def tri(name,x0,y,z0,h,t,mt):  # 妻壁
    vs=[(x0,-y,z0),(x0,y,z0),(x0,y,z0+h*0),(x0,0,z0+h),(x0+t,-y,z0),(x0+t,y,z0),(x0+t,0,z0+h)]
    return mesh(name,vs,[(0,1,3),(4,6,5),(0,3,6,4),(1,5,6,3),(0,4,5,1)],mt)
def window(cx,cz,w,h,y,panes=2,mt='trim'):
    d=.07; t=.045
    box('wg',w,.012,h,M['glass'],None,(cx,y+.020,cz))
    box('wt',w+2*t,d,t,M[mt],None,(cx,y,cz+h/2+t/2),.004); box('wb',w+2*t+.06,d+.05,t,M[mt],None,(cx,y-.02,cz-h/2-t/2),.004)
    for s in (-1,1): box('ws',t,d,h,M[mt],None,(cx+s*(w/2+t/2),y,cz),.004)
    for i in range(1,panes): box('wm',.045,.03,h,M['alu'],None,(cx-w/2+w*i/panes,y+.004,cz),.003)
    for s in (-1,1): box('wh',w,.022,.03,M['alu'],None,(cx,y+.006,cz+s*(h/2-.015)),.003)
    for i in range(panes): 
        if (i%2)==0: box('wc',w/panes*.86,.004,h*.92,M['curtain'],None,(cx-w/2+w*(i+.5)/panes,y+.075,cz))
def house():
    box('found',2*WX+.02,2*WY+.02,F0,simple('conc',(.33,.32,.30),.95,0,(30,.5,.004)),None,(0,0,F0/2),.01)
    zt=EH+(.62)*.2-.10
    # 壁：窓を抜かずに外付け枠で見せる
    box('wallF',2*WX,.14,zt-F0,M['wall'],None,(0,-WY+.07,(zt+F0)/2)); box('wallB',2*WX,.14,zt-F0,M['wall'],None,(0,WY-.07,(zt+F0)/2))
    for s in (-1,1):
        box('wallS',.14,2*WY-.281,zt-F0,M['wall'],None,(s*(WX-.07),0,(zt+F0)/2)); tri('gab',s*WX-(.14 if s>0 else 0),WY,zt-.001,WY*.2,.14,M['wall'])
    y=-WY-.02
    window(-2.95,1.62,1.75,1.75,y,2); window(2.75,1.82,1.70,1.10,y,2)
    # 縁側ガラス戸
    window(-.62,1.45,1.70,2.02,y,2)
    # 玄関引き戸
    box('gen1',1.42,.10,2.14,M['door'],None,(1.20,y,F0+1.07),.006)
    for s in (-1,1):
        box('gd',.60,.03,1.86,M['glass'],None,(1.20+s*.325,y-.045,F0+.98))
        for k in range(9): box('gl',.022,.02,1.90,M['door'],None,(1.20+s*.325-.28+k*.07,y-.064,F0+.98),.002)
        for z in (.05,.72,1.93): box('gh',.64,.028,.055,M['door'],None,(1.20+s*.325,y-.062,F0+z),.002)
    conc=D.materials['conc']
    box('step',1.9,.62,.20,conc,None,(1.20,-WY-.32,.10),.012); box('step2',1.7,.34,.18,conc,None,(1.20,-WY-.19,.29),.012)
    # 腰の羽目板（妻側）
    for s in (-1,1):
        for i in range(int(2*WY/.15)): box('hame',.018,.142,.95,M['door'],None,(s*(WX+.009),-WY+.09+i*.15,F0+.475),.003)
        box('hameT',.035,2*WY,.04,M['door'],None,(s*(WX+.016),0,F0+.97),.004)
    x=WX+.02; 
    for yy in (-1.2,1.35):
        d=.07
        box('sg',.012,1.2,.9,M['glass'],None,(x-.012,yy,1.95)); box('st',.07,1.3,.045,M['trim'],None,(x,yy,2.42),.004); box('sb',.12,1.36,.045,M['trim'],None,(x+.02,yy,1.48),.004)
        for q in (-1,1): box('ss',.07,.045,.9,M['trim'],None,(x,yy+q*.62,1.95),.004)
        box('sm',.03,.045,.9,M['alu'],None,(x+.004,yy,1.95),.003)
    # 軒天・垂木・鼻隠し・破風
    for P in (RF,RB):
        for i in range(NB+1): box('tar',.045,SL-.05,.075,M['door'],P,(-HW+i*BAY+(.02 if i==0 else -.02 if i==NB else 0),SL/2+.03,-.0535),.002)
        box('hana',2*HW,.024,.125,M['fascia'],P,(0,.002,-.075),.003)
        for s in (-1,1): box('hafu',.026,SL+.01,.165,M['fascia'],P,(s*(HW+.011),SL/2-.002,-.092),.003)
        # 半丸の雨樋
        n=14; prof=[(-.060+.055*math.cos(math.pi+math.pi*k/n),-.080+.055*math.sin(math.pi+math.pi*k/n)) for k in range(n+1)]
        eave_strip('gut',prof,M['trim'],P,-HW-.04,HW+.04,(0,-.018,0),.003)
        for i in range(0,NB+1,2): box('gk',.018,.012,.10,M['trim'],P,(-HW+i*BAY,-.012,-.085))
    bpy.ops.mesh.primitive_cylinder_add(radius=.033,depth=EH-.35,vertices=20,location=(-WX+.10,-WY-.055,(EH-.35)/2+.10)); o=bpy.context.object; o.data.materials.append(M['trim'])
    a=Vector((-WX+.10,-HR-.075,EH-.135)); b=Vector((-WX+.10,-WY-.055,EH-.27)); 
    bpy.ops.mesh.primitive_cylinder_add(radius=.033,depth=(b-a).length+.03,vertices=20,location=(a+b)/2); o=bpy.context.object; o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler(); o.data.materials.append(M['trim'])
    # エアコン室外機などは置かず、薪棚だけ
def ridge(mt,z,w=.16,name='ridge'):
    # 棟包み（両流れ）
    c=math.cos(TH); s=math.sin(TH); pz=EH+HR*math.tan(TH)+z/c
    prof=[(-w,-w*math.tan(TH)-.030),(-w,-w*math.tan(TH)),(-.02,0-.002),(0,.006),(.02,-.002),(w,-w*math.tan(TH)),(w,-w*math.tan(TH)-.030)]
    vs=[];fs=[]
    for x in (-HW-.03,HW+.03): vs+=[(x,a,b) for a,b in prof]
    n=len(prof)
    for i in range(n-1): fs.append((i,i+1,n+i+1,n+i))
    fs+= [tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]
    return mesh(name,vs,fs,mt,None,(0,0,pz))
into(G['house'],house)
oF,capF,coreF=into(G['front'],old_roof,RF,M['old'],'F'); oB,capB,coreB=into(G['back'],old_roof,RB,M['oldB'],'B')
OT=dict(F=[],B=[])
def oldtrim():
    for P,m in ((RF,M['old']),(RB,M['oldB'])):
        q=OT['F'] if P is RF else OT['B']
        q.append(eave_strip('kara',[(.002,.0005),(-.014,-.001),(-.016,-.042),(-.010,-.046)],m,P,-HW-.012,HW+.012))
        for s in (-1,1): q.append(box('ker',.016,SL+.012,.071,m,P,(s*(HW+.034),SL/2-.006,.004),.002)); q.append(box('kerT',.055,SL+.012,.003,m,P,(s*(HW+.016),SL/2-.006,CAPH+.0036)))
into(G['front'],oldtrim); oRidge=into(G['front'],ridge,M['old'],CAPH+.012,.15,'oldridge')

# ---------- 新しい層（表の面） ----------
NEW={}
def newlayers():
    # 軒先・ケラバの下地材（一寸角）
    NEW['kaku']=[box('kaku',BAY-.050,.030,CAPH-.004,M['lum'],RF,(-HW+(i+.5)*BAY,.006,CAPH/2+.001),.0015) for i in range(NB)]
    # 野地板 910×1820
    ply=[]; y=0; r=0
    while y<SL-.01:
        h=min(.910,SL-y); x=-HW-.0; off=0 if r%2==0 else .910; xs=[]
        if off: xs.append((x,off)); x+=off
        while x<HW-.01: w=min(1.820,HW-x); xs.append((x,w)); x+=w
        for a,w in xs: ply.append((r,box('ply',w-.003,h-.003,PLY,M['ply'],RF,(a+w/2,y+h/2,Z_PLY+PLY/2),.0008)))
        # ビス（桟の上）
        vs=[];fs=[]
        for i in range(NB+1):
            u=max(-HW+.02,min(HW-.02,-HW+i*BAY))
            for k in range(4):
                v=y+.05+(h-.1)*k/3; o=len(vs); vs+=[(u+.0055*math.cos(q*math.pi/4),v+.0055*math.sin(q*math.pi/4),Z_PLY+PLY+.0009) for q in range(8)]; fs.append(tuple(range(o,o+8)))
        ply.append((r+100,mesh('screws',vs,fs,M['screw'],RF))); y+=.910; r+=1
    NEW['ply']=ply; NEW['rows']=r
    # 防水シート 1m幅・重ね100mm
    sh=[]; y=0
    while y<SL-.02:
        h=min(1.0,SL-y); k=len(sh)
        XS=sorted(set([round(i*2*HW/440,5) for i in range(441)])); NX=len(XS); o=mesh('sheet',[(x,yy,0) for yy in (0,h) for x in XS],[(i,i+1,NX+i+1,NX+i) for i in range(NX-1)],M['sheet'],RF,(-HW,y,Z_SH+.0004*k)); o['nx']=NX
        for p in o.data.polygons: p.use_smooth=True

        l=[]
        if h>.5:
            for q in (.10,.90): z_=mesh('shl',[(x,yy,.0009) for yy in (q-.004,q+.004) for x in XS],[(i,i+1,NX+i+1,NX+i) for i in range(NX-1)],M['white'],o); l.append(z_)
        bpy.ops.mesh.primitive_cylinder_add(radius=1,depth=h,vertices=48,rotation=(math.pi/2,0,0)); c=bpy.context.object
        c.data.transform(Matrix.Rotation(math.pi/2,4,'X')); c.rotation_euler=(0,0,0); c.parent=RF; c.data.materials.append(M['sheet']); 
        for p in c.data.polygons: p.use_smooth=True
        sh.append((o,c,y,h)); y+=.900
    NEW['sheet']=sh
    # 立平葺き
    pan=[]
    for i in range(NB):
        o=extr('pan',PAN,-.031,SL+.0,M['new'],RF,(-HW+i*BAY,0,Z_NEW),.0007); pan.append(o)
        # 軒先のつかみ込み
        mesh('panend',[(.0025,-.031,.0005),(BAY-.0005,-.031,.0005),(BAY-.0005,-.031,-.013),(.0025,-.031,-.013)],[(0,1,2,3)],M['new'],o)
    NEW['pan']=pan
    e=[]
    e.append(eave_strip('nkara',[(.10,Z_NEW-.0015),(-.022,Z_NEW-.0015),(-.0245,-.044),(-.0175,-.0500)],M['new'],RF,-HW-.036,HW+.036,(0,0,0),.0012))
    NEW['eave']=e
    k=[]
    for s in (-1,1):
        o=box('nker',.020,SL+.030,.098,M['new'],RF,(s*(HW+.040),SL/2-.012,Z_NEW-.028),.002); k.append(o); k.append(box('nkerT',.075,SL+.030,.0022,M['new'],RF,(s*(HW+.013),SL/2-.012,Z_NEW+SEAM+.0018)))
    k.append(ridge(M['new'],Z_NEW+SEAM+.004,.18,'nridge')); NEW['trim']=k
    # 雪止め
    g=[]
    for i in range(1,NB):
        u=-HW+i*BAY; o=box('ys0',.030,.060,.034,M['guard'],RF,(u+.006,.62,Z_NEW+.018),.002); 
        p=mesh('ysP',[(-.062,-.022,.004),(.062,-.022,.004),(.062,-.022,.030),(.040,-.022,.052),(-.040,-.022,.052),(-.062,-.022,.030)],[(0,1,2,3,4,5)],M['guard'],o,(0,0,0),0,.003)
        mesh('ysB',[(0,-.022,.050),(0,-.022,.016),(0,.045,.016)],[(0,1,2)],M['guard'],o,(0,0,0),0,.003); g.append(o)
    NEW['snow']=g
    b=[extr('panB',PAN,-.031,SL,M['newB'],RB,(-HW+i*BAY,0,Z_NEW),.0007) for i in range(NB)]
    b.append(eave_strip('nkaraB',[(.10,Z_NEW-.0015),(-.022,Z_NEW-.0015),(-.0245,-.044),(-.0175,-.0500)],M['newB'],RB,-HW-.036,HW+.036,(0,0,0),.0012))
    for s in (-1,1): b.append(box('nkerB',.020,SL+.030,.098,M['newB'],RB,(s*(HW+.040),SL/2-.012,Z_NEW-.028),.002)); b.append(box('nkerTB',.075,SL+.030,.0022,M['newB'],RB,(s*(HW+.013),SL/2-.012,Z_NEW+SEAM+.0018)))
    NEW['backpan']=b
into(G['new'],newlayers)

# ---------- 地面（ジオラマの台） ----------
def env():
    m,nt,b=mat('gravel'); v=coords(nt); L=nt.links.new
    vo=N(nt,'ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=30; L(v,vo.inputs['Vector']); n=noise(nt,v,.9,5,.6)
    cr=ramp(nt,[(0,(.20,.19,.175)),(.5,(.36,.345,.32)),(1,(.50,.48,.45))]); L(vo.outputs['Color'],cr.inputs['Fac']); L(mix(nt,math_(nt,'MULTIPLY',n.outputs['Fac'],.6),cr.outputs[0],(.23,.215,.19)),b.inputs['Base Color']); b.inputs['Roughness'].default_value=.96
    bump(nt,math_(nt,'SUBTRACT',1.,vo.outputs['Distance']),.8,.018,b)
    m2,nt,b=mat('grass'); v=coords(nt); L=nt.links.new; n=noise(nt,v,24,8,.75); q=noise(nt,v,1.1,4,.6); cr=ramp(nt,[(.3,(.030,.055,.014)),(.55,(.085,.130,.034)),(.8,(.175,.205,.075))]); L(math_(nt,'ADD',math_(nt,'MULTIPLY',n.outputs['Fac'],.75),math_(nt,'MULTIPLY',q.outputs['Fac'],.25)),cr.inputs['Fac']); L(cr.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.95; bump(nt,n.outputs['Fac'],1.,.05,b)
    soil=simple('soil',(.115,.080,.055),.95,0,(9,.9,.03))
    BX,BY=14.4,11.6
    box('soil',BX,BY,.34,soil,None,(0,-.35,-.19),.03); box('top',BX-.02,BY-.02,.03,m2,None,(0,-.35,-.013),.01); box('grav',2*WX+1.5,2*WY+1.9,.012,m,None,(0,-.1,.007),.004)
    box('path',1.5,BY/2-WY+.2,.016,m,None,(1.2,-.35-BY/2+(BY/2-WY+.2)/2,.008))
    # 庭石・低木
    leaf,nt,b=mat('leaf'); v=coords(nt); n=noise(nt,v,22,6,.7); cr=ramp(nt,[(.3,(.010,.030,.010)),(.6,(.035,.075,.022)),(.8,(.080,.125,.040))]); nt.links.new(n.outputs['Fac'],cr.inputs['Fac']); nt.links.new(cr.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.8
    for (x,y,r) in ((-5.7,-4.55,.62),(-4.75,-4.85,.45),(5.75,-4.35,.58),(4.95,-4.85,.40),(-6.2,1.6,.55),(6.2,2.6,.60)):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=r,location=(x,y,r*.62)); o=bpy.context.object; o.scale=(1.08,1,.80); o.data.materials.append(leaf)
        t=D.textures.new('t','CLOUDS'); t.noise_scale=.13; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=.22; d.mid_level=.6
        t2=D.textures.new('t2','CLOUDS'); t2.noise_scale=.035; d=o.modifiers.new('d2','DISPLACE'); d.texture=t2; d.strength=.07
    st=simple('stone',(.20,.20,.19),.9,0,(5,.8,.05))
    for (x,y,r) in ((-3.95,-4.75,.27),(4.25,-4.95,.22),(-6.35,-3.7,.24)):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=r,location=(x,y,r*.35)); o=bpy.context.object; o.scale=(1.3,1,.7); o.data.materials.append(st); t=D.textures.new('t3','CLOUDS'); t.noise_scale=.28; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=.18
    bpy.ops.mesh.primitive_plane_add(size=160,location=(0,0,-.365)); o=bpy.context.object; o.name='floor'; o.is_shadow_catcher=True; o.data.materials.append(simple('floor',(.75,.76,.78),.9))
into(G['env'],env)

# ---------- 光とカメラ ----------
w=D.worlds.new('W'); S.world=w; w.use_nodes=True; nt=w.node_tree; bg=next(n for n in nt.nodes if n.type=='BACKGROUND')
t=N(nt,'ShaderNodeTexCoord'); sp=N(nt,'ShaderNodeSeparateXYZ'); nt.links.new(t.outputs['Generated'],sp.inputs[0]); cr=ramp(nt,[(0,(.42,.43,.45)),(.50,(.93,.95,.98)),(.62,(.74,.82,.92)),(1,(.34,.47,.66))])
mr=math_(nt,'ADD',math_(nt,'MULTIPLY',sp.outputs['Z'],.5),.5); nt.links.new(mr,cr.inputs['Fac']); nt.links.new(cr.outputs[0],bg.inputs['Color']); bg.inputs['Strength'].default_value=.76
sl=D.lights.new('sun','SUN'); sl.energy=3.3; sl.angle=.045; sl.color=(1,.945,.87); so=D.objects.new('sun',sl); C.objects.link(so); so.rotation_euler=(math.radians(50),0,math.radians(-38))
al=D.lights.new('soft','AREA'); al.shape='RECTANGLE'; al.size=9; al.size_y=2.2; al.energy=900; al.color=(.93,.97,1); ao=D.objects.new('soft',al); C.objects.link(ao); ao.location=(2.5,9.5,7.2); ao.rotation_euler=(Vector((0,-1,3))-ao.location).to_track_quat('-Z','Y').to_euler()
cam=D.cameras.new('cam'); co=D.objects.new('cam',cam); C.objects.link(co); S.camera=co; cam.sensor_width=36; cam.clip_start=.02; cam.clip_end=300
def look(loc,tgt,lens=50,f=None,focus=None,roll=0):
    loc=Vector(loc); tgt=Vector(tgt); co.location=loc; q=(tgt-loc).to_track_quat('-Z','Y'); co.rotation_euler=q.to_euler(); cam.lens=lens
    if f: cam.dof.use_dof=True; cam.dof.aperture_fstop=f; cam.dof.focus_distance=(Vector(focus) if focus else tgt).__sub__(loc).length
    else: cam.dof.use_dof=False
r=S.render; r.engine='CYCLES'; cy=S.cycles; cy.device='CPU'; cy.samples=24; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.denoising_prefilter='ACCURATE'; cy.max_bounces=6; cy.diffuse_bounces=3; cy.glossy_bounces=3; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=4; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03
r.resolution_x,r.resolution_y=1280,720; r.film_transparent=True; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.image_settings.compression=30; r.use_persistent_data=True
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.05
def rf(u,v,w=0): return RF.matrix_world@Vector((u,v,w))
bpy.context.view_layer.update()
