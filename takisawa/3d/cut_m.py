# ---------- カットモデル（断面が見える模型） ----------
RC=D.objects.new('RC',None); G['cut'].objects.link(RC); RC.location=(0,-.95,.62); RC.rotation_euler=(TH,0,0); bpy.context.view_layer.update()
CW=1.5*BAY; CL=1.95; mo_=m_old(RC,'old_cut',2.4,.05); mn_=m_new(RC,'new_cut'); ms_=m_sheet(RC); CUT={}
Y=dict(raf=0,noj=.14,felt=.30,clip=.40,pan=.55,cap=.70,ply=.82,sheet=.90,new=1.16)
EDGE=simple('edge',(.80,.82,.84),.35,.0); EDGEO=simple('edgeo',(.62,.36,.26),.6); EDGEC=simple('edgec',(.88,.90,.92),.3)
def rim(o,m):
    o.data.materials.append(m)
    for d in o.modifiers:
        if d.type=='SOLIDIFY': d.material_offset_rim=1; d.thickness=.0011
    return o
def cutmodel():
    b0=[]
    for i in range(4):
        u=-CW+i*BAY; b0.append(box('raf',.045,CL,.060,M['lum'],RC,(u,CL/2,-.015-.030),.0015))
    n=int((CL-Y['noj'])/.12)
    for k in range(n): b0.append(box('noj',2*CW+.05,.1185,.012,M['core'],RC,(0,Y['noj']+.06+k*.12,-.0085),.0012))
    b0.append(box('felt',2*CW+.048,CL-Y['felt'],.0016,M['felt'],RC,(0,(CL+Y['felt'])/2,-.0014)))
    for i in range(3): b0.append(rim(longpan('cpan',-CW+i*BAY+PW,-CW+(i+1)*BAY-PW,Y['pan'],CL,mo_,RC,seed=40+i,solid=.0009,loc=(0,0,.0006)),EDGEO))
    for i in range(4):
        u=-CW+i*BAY; b0.append(rim(extr('cclip',CLIP,Y['clip'],CL,M['clip'],RC,(u,0,0),.0012),EDGEC)); b0.append(rim(extr('ccap',CAP,Y['cap'],CL,mo_,RC,(u,0,0),.0009),EDGEO))
        vs=[];fs=[]
        for k in range(6):   # 通し吊子を垂木へ留めるビス
            v=Y['clip']+.05+k*.30; o=len(vs); vs+=[(.0052*math.cos(q*math.pi/5),v+.0052*math.sin(q*math.pi/5),.0034) for q in range(10)]+[(.0060*math.cos(q*math.pi/5),v+.0060*math.sin(q*math.pi/5),.0019) for q in range(10)]; fs.append(tuple(range(o,o+10))); fs+=[(o+q,o+10+q,o+10+(q+1)%10,o+(q+1)%10) for q in range(10)]
        b0.append(mesh('cscw',vs,fs,M['screw'],RC,(u,0,0)))
    CUT['old']=b0
    p=[]
    # 新しい野地板（桟の上）
    e=D.objects.new('ePly',None); e.parent=RC; C.objects.link(e); CUT['ply']=e
    for a,bb in ((-CW-.024,-.2275-.0015),(-.2275+.0015,CW+.024)): box('cply',bb-a,CL-Y['ply'],PLY,M['ply'],e,((a+bb)/2,(CL+Y['ply'])/2,Z_PLY+PLY/2),.0008)
    vs=[];fs=[]
    for i in range(4):
        u=-CW+i*BAY
        for du in ((-.011,.011) if i==1 else (0,)):
            for k in range(4):
                v=Y['ply']+.03+k*.34; o=len(vs); vs+=[(u+du+.005*math.cos(q*math.pi/4),v+.005*math.sin(q*math.pi/4),Z_PLY+PLY+.0009) for q in range(8)]; fs.append(tuple(range(o,o+8)))
    mesh('cscr',vs,fs,M['screw'],e)
    e=D.objects.new('eSh',None); e.parent=RC; C.objects.link(e); CUT['sheet']=e
    XC=[-CW-.026+i*(2*CW+.052)/180 for i in range(181)]; sg=lambda n_,a_,b_,z_,m_,s_: mesh(n_,[(x,yy,z_+drape(x+CW)) for yy in (a_,b_) for x in XC],[(i,i+1,182+i,181+i) for i in range(180)],m_,e,(0,0,Z_SH),0,s_)
    for o_ in (sg('csh',Y['sheet'],CL,0,ms_,.0016),): 
        for p in o_.data.polygons: p.use_smooth=True
    sg('cshl',Y['sheet']+.095,Y['sheet']+.101,.0012,M['white'],0)
    e=D.objects.new('ePan',None); e.parent=RC; C.objects.link(e); CUT['new']=e; CUT['pans']=[]
    for i in range(3):
        o=rim(extr('cpn',PAN,Y['new'],CL,mn_,e,(-CW+i*BAY,0,Z_NEW),.0009),EDGE); CUT['pans'].append(o)
        if i<2: box('hot',.0065,CL-Y['new'],.0040,M['hot'],o,(BAY+.0072,(CL+Y['new'])/2,SEAM-.0026),.001)
into(G['cut'],cutmodel)
PCL=list(PAN); PCL[-3]=(BAY+.0150,SEAM); PCL[-2]=(BAY+.0150,.0163); PCL[-1]=(BAY+.0052,.0163)
def fold(k):
    for o in CUT['pans']:
        v=o.data.vertices; n=len(PAN)
        for j in range(n-3,n):
            u=lerp(PAN[j][0],PCL[j][0],k); w=lerp(PAN[j][1],PCL[j][1],k)
            for s_ in (0,1): v[s_*n+j].co.x=u; v[s_*n+j].co.z=w
        o.data.update()

# 空洞の中が見えるように、棒の中だけを弱く照らす
for v_,e_ in ((Y['cap']+.16,.0035),(Y['cap']+.40,.02)):
    pl_=D.lights.new('in','POINT'); pl_.energy=e_; pl_.shadow_soft_size=.004; po_=D.objects.new('in',pl_); G['cut'].objects.link(po_); po_.parent=RC; po_.location=(-CW+BAY*2,v_,.0225)
