# コロニアル × 横葺き板金のカバー工法（ヒーロー用）。社長指定の順番：粘着ルーフィング → 軒先の唐草 → 定尺の横葺き（働き3600×225・千鳥）→ 棟板金 → 雪止め
import sys,os,time,random
_A=sys.argv[1:]; sys.argv=['x','none']
W_='/tmp/claude-0/s/271456618589/scratchpad/work/'
_sc=open(W_+'scene.py').read(); assert 'math.atan(.2)' in _sc; _sc=_sc.replace('math.atan(.2)','math.atan(.4)')
_ho=open(W_+'house.py').read(); _l=_ho.index('\n'); _ho=_ho[_l:]
for a,b in (('zt=EH+(.62)*.2-.10','zt=EH+(.62)*.4-.10'),('WY*.2,.14','WY*.4,.14')): assert _ho.count(a)==1,a; _ho=_ho.replace(a,b)
exec(_sc); exec(_ho)
cy.samples=8; cy.adaptive_threshold=.05; cy.adaptive_min_samples=4; cy.use_light_tree=False; cy.max_bounces=3; cy.use_fast_gi=True; cy.ao_bounces_render=1; cy.denoising_prefilter='FAST'
def vis(o,b):
    if o.hide_render==b: o.hide_render=not b
    for c in o.children: vis(c,b)
def purge(col):
    for o in list(col.objects): D.objects.remove(o,do_unlink=True)
for k in('front','back','new','cut'): purge(G[k])
for o in [o for o in D.objects if o.name.split('.')[0] in('hame','hameT','soil','top','path')]: D.objects.remove(o,do_unlink=True)
G.update(old=grp('old'),lay=grp('lay'))
rnd=random.Random(12)
# ---------- 材質 ----------
def attr(nt,name): n=N(nt,'ShaderNodeAttribute'); n.attribute_name=name; return n
def m_colo():
    """色あせたコロニアル：板ごとの濃淡、縦のすじ、白っぽい下のふち、コケ"""
    m,nt,b=mat('colo'); L=nt.links.new; uv=N(nt,'ShaderNodeUVMap'); uv.uv_map='uv'; sp=N(nt,'ShaderNodeSeparateXYZ'); L(uv.outputs[0],sp.inputs[0]); a=attr(nt,'rnd').outputs['Fac']
    def mp(sx,sy):
        c=N(nt,'ShaderNodeMapping'); c.inputs['Scale'].default_value=(sx,sy,1); L(uv.outputs[0],c.inputs['Vector']); return c.outputs[0]
    st=noise(nt,mp(95,3.2),1,4,.7).outputs['Fac']; big=noise(nt,mp(.75,.9),1,4,.6).outputs['Fac']; sp2=noise(nt,mp(38,38),1,3,.75).outputs['Fac']
    f=math_(nt,'ADD',math_(nt,'ADD',math_(nt,'MULTIPLY',a,.17),math_(nt,'MULTIPLY',st,.52)),math_(nt,'MULTIPLY',big,.46))
    cr=ramp(nt,[(.34,(.040,.043,.046)),(.58,(.092,.096,.098)),(.82,(.190,.192,.186))]); L(f,cr.inputs['Fac'])
    r2=ramp(nt,[(.60,(0,0,0)),(.72,(1,1,1))]); L(sp2,r2.inputs['Fac']); c=mix(nt,math_(nt,'MULTIPLY',r2.outputs[0],.55),cr.outputs[0],(.36,.37,.35))       # 白い点（塗膜の抜け）
    gm=ramp(nt,[(.50,(0,0,0)),(.68,(1,1,1))]); L(big,gm.inputs['Fac']); c=mix(nt,math_(nt,'MULTIPLY',gm.outputs[0],math_(nt,'MULTIPLY',st,.75)),c,(.115,.120,.060))     # コケ
    ed=N(nt,'ShaderNodeMapRange'); ed.inputs['From Min'].default_value=.004; ed.inputs['From Max'].default_value=.026; ed.inputs['To Min'].default_value=1; ed.inputs['To Max'].default_value=0; L(math_(nt,'ADD',attr(nt,'edge').outputs['Fac'],math_(nt,'MULTIPLY',st,-.012)),ed.inputs[0])
    c=mix(nt,math_(nt,'MULTIPLY',ed.outputs[0],.80),c,(.50,.50,.46)); L(c,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.86; bump(nt,st,.5,.0016,b); return m
def m_self():
    """紫の粘着ルーフィング"""
    m,nt,b=mat('self'); L=nt.links.new; uv=N(nt,'ShaderNodeTexCoord'); n=noise(nt,uv.outputs['Object'],3,5,.6).outputs['Fac']; g=noise(nt,uv.outputs['Object'],120,3,.7).outputs['Fac']
    c=mix(nt,math_(nt,'MULTIPLY',n,.7),(.190,.140,.420),(.300,.240,.560)); L(mix(nt,math_(nt,'MULTIPLY',g,.25),c,(.40,.35,.64)),b.inputs['Base Color']); b.inputs['Roughness'].default_value=.82; bump(nt,n,.25,.006,b); return m
def m_yoko(name,col=(.0185,.0205,.0245),rough=.27):
    m,nt,b=mat(name); L=nt.links.new; a=attr(nt,'rnd').outputs['Fac']; t=N(nt,'ShaderNodeTexCoord'); n=noise(nt,t.outputs['Object'],2.6,2,.4).outputs['Fac']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=.25; r_=N(nt,'ShaderNodeMapRange'); r_.inputs['To Min'].default_value=rough-.05; r_.inputs['To Max'].default_value=rough+.07; L(math_(nt,'ADD',math_(nt,'MULTIPLY',n,.6),math_(nt,'MULTIPLY',a,.4)),r_.inputs[0]); L(r_.outputs[0],b.inputs['Roughness']); bump(nt,n,.12,.005,b); return m
MC=m_colo(); MS=m_self(); MY=m_yoko('yoko'); MT=simple('oldtrim',(.075,.070,.066),.55,.15,(14,.25,.003)); MN=simple('ntrim',(.0115,.0125,.0145),.55,0); ML=simple('selfline',(.050,.045,.070),.8)
def attrs(o,rn,ed=None,uvs=None):
    me=o.data; a=me.attributes.new('rnd','FLOAT','FACE'); a.data.foreach_set('value',rn)
    if ed: a=me.attributes.new('edge','FLOAT','POINT'); a.data.foreach_set('value',ed)
    if uvs:
        u=me.uv_layers.new(name='uv'); 
        for l in me.loops: u.data[l.index].uv=uvs[l.vertex_index]
# ---------- いまの屋根（コロニアル） ----------
EXP=.182; T_=.0055; SLK=.0105/EXP
Z_OLD=.0150       # コロニアルのいちばん高い所
def colonial(P,tag):
    box('noji'+tag,2*HW,SL,.012,M['base'],P,(0,SL/2,-.010)); box('fel'+tag,2*HW,SL,.001,M['felt'],P,(0,SL/2,-.002))
    vs=[];fs=[];rn=[];ed=[];uv=[]; y=-.022; k=0
    while y<SL-.02:
        L_=min(EXP+.012,SL-y); x=-HW-(.455 if k%2 else 0)
        while x<HW-.01:
            # 1枚(910mm)を、すじの切れ込みで3〜4枚に見せる
            cuts=sorted([0,.910]+[c+rnd.uniform(-.035,.035) for c in ((.228,.455,.683) if rnd.random()<.55 else (.303,.607))])
            for a,b in zip(cuts,cuts[1:]):
                x0=max(-HW,x+a+.0016); x1=min(HW,x+b-.0016)
                if x1-x0<.02: continue
                q=rnd.random(); dy=rnd.choice((0,0,0,.006,.010,-.004)); lift=rnd.choice((0,0,0,0,.0012,.0030)); n=5; o=len(vs); chip=rnd.random()<.045; cs=rnd.choice((0,n)); cu=rnd.uniform(-9,9),rnd.uniform(-9,9)
                for j in range(n+1):
                    u=x0+(x1-x0)*j/n; w=dy+rnd.uniform(-.0016,.0016)+(rnd.uniform(.030,.060) if chip and j==cs else rnd.uniform(.008,.022) if chip and abs(j-cs)==1 else 0)
                    for yy,z,e in ((y+w,.0012,0),(y+w,.0130+lift,0),(y+w+.035,.0130+lift-.035*SLK*.62,.035),(y+L_,.0044,.19)): vs.append((u,yy,z)); ed.append(e); uv.append((u+cu[0],yy+cu[1]))
                for j in range(n):
                    for s in range(3): i=o+j*4+s; fs.append((i,i+4,i+5,i+1)); rn.append(q)
            x+=.910
        y+=EXP; k+=1
    o=mesh('colo'+tag,vs,fs,MC,P); attrs(o,rn,ed,uv); 
    r_=[eave_strip('okara',[(.02,.002),(-.026,-.001),(-.028,-.040),(-.020,-.045)],MT,P,-HW-.012,HW+.012)]
    for s in(-1,1): r_.append(box('oker',.016,SL+.02,.070,MT,P,(s*(HW+.030),SL/2-.01,-.002),.002)); r_.append(box('okerT',.050,SL+.02,.003,MT,P,(s*(HW+.012),SL/2-.01,.0345)))
    return o,r_
OLD={}
for P,t in((RF,'F'),(RB,'B')): OLD[t]=into(G['old'],colonial,P,t)
oRidge=into(G['old'],ridge,MT,.030,.13,'oldridge')
# ---------- 新しい層 ----------
Z_SH=Z_OLD+.0012; Z_NEW=Z_SH+.0012; EY=.225; NC=int(SL/EY)
def layers(P):
    R=dict(sheet=[],pan=[],eave=[],ker=[],snow=[])
    y=-.012
    while y<SL-.02:       # 1m幅・上下の重ね100mm
        h=min(1.0,SL-y); k=len(R['sheet']); o=mesh('sheet',[(0,0,0),(2*HW,0,0),(2*HW,h,0),(0,h,0)],[(0,1,2,3)],MS,P,(-HW,y,Z_SH+.0006*k))
        for q,w in ((.006,.0045),(.10,.0020),(.50,.0013),(.90,.0060)):
            if q<h: mesh('sl',[(0,q-w,.0005),(2*HW,q-w,.0005),(2*HW,q+w,.0005),(0,q+w,.0005)],[(0,1,2,3)],ML,o)
        bpy.ops.mesh.primitive_cylinder_add(radius=1,depth=h,vertices=48,rotation=(0,0,0)); c=bpy.context.object; c.data.transform(Matrix.Rotation(math.pi/2,4,'X')); c.parent=P; c.data.materials.append(MS)
        for p in c.data.polygons: p.use_smooth=True
        R['sheet'].append((o,c,y,h)); y+=.900
    R['eave'].append(eave_strip('nkara',[(.09,Z_NEW-.0004),(-.030,Z_NEW-.0004),(-.0325,-.046),(-.0245,-.052)],MN,P,-HW-.034,HW+.034,(0,0,0),.0012))
    H0=.0215; H1=.0030    # 葺き足の頭（段の高さ）と尻
    for r_ in range(NC+1):
        y0=-.034+r_*EY; y1=min(y0+EY+.006,SL-.004)
        if y1-y0<.05: continue
        off=(0,1.8)[r_%2]; x=-HW-off
        while x<HW-.02:
            a=max(-HW,x); b=min(HW,x+3.6); x+=3.6
            if b-a<.05: continue
            vs=[];prof=[(y0+.0085,Z_NEW+.0008),(y0+.0012,Z_NEW+.0008),(y0,Z_NEW+.0030),(y0,Z_NEW+H0-.0035),(y0+.0014,Z_NEW+H0-.0008),(y0+.0050,Z_NEW+H0),(y1,Z_NEW+H1)]
            for u in (a+.0010,b-.0010): vs+=[(u-(a+b)/2,yy-y0,z) for yy,z in prof]
            n=len(prof); fs=[(i,i+1,n+i+1,n+i) for i in range(n-1)]; o=mesh('yoko',vs,fs,MY,P,((a+b)/2,y0,0),0,0); attrs(o,[rnd.random()]*len(fs))
            for p in o.data.polygons: p.use_smooth=False
            if b<HW-.02:   # 横のつなぎ（下に敷く捨板と、わずかな段）
                j=mesh('jt',[(-.0032,0,.0006),(.0032,0,.0006),(.0032,y1-y0,.0006),(-.0032,y1-y0,.0006)],[(0,1,2,3)],MY,o,((b-a)/2,0,0)); 
                for v,z in zip(j.data.vertices,(Z_NEW+H0,Z_NEW+H0,Z_NEW+H1,Z_NEW+H1)): v.co.z=z+.0010
                mesh('jf',[((b-a)/2-.0032,-.0011,Z_NEW+.001),((b-a)/2+.0032,-.0011,Z_NEW+.001),((b-a)/2+.0032,-.0011,Z_NEW+H0+.001),((b-a)/2-.0032,-.0011,Z_NEW+H0+.001)],[(0,1,2,3)],MY,o)
            R['pan'].append((r_,a,o))
    for s in(-1,1): R['ker'].append(box('nker',.020,SL+.040,.105,MN,P,(s*(HW+.036),SL/2-.018,Z_NEW-.030),.002)); R['ker'].append(box('nkerT',.070,SL+.040,.0024,MN,P,(s*(HW+.011),SL/2-.018,Z_NEW+.0265)))
    # 雪止め（羽根つき）：軒先寄りに2段、千鳥
    for q,(r_,o0) in enumerate(((2,.35),(4,.80))):
        x=-HW+o0; y=-.034+r_*EY+.012
        while x<HW-.2:
            g=box('ys0',.034,.085,.006,M['guard'],P,(x,y+.04,Z_NEW+.0245),.001)
            mesh('ysP',[(-.085,-.030,.002),(.085,-.030,.002),(.100,-.030,.022),(.062,-.030,.030),(.036,-.030,.052),(-.036,-.030,.052),(-.062,-.030,.030),(-.100,-.030,.022)],[tuple(range(8))],M['guard'],g,(0,0,0),0,.003)
            for s in(-1,1): mesh('ysB',[(s*.014,-.030,.044),(s*.014,-.030,.002),(s*.014,.042,.002)],[(0,1,2)],M['guard'],g,(0,0,0),0,.003)
            R['snow'].append(g); x+=.90
    return R
LAY={t:into(G['lay'],layers,P) for P,t in((RF,'F'),(RB,'B'))}
NR=into(G['lay'],ridge,MY,Z_NEW+.031,.15,'nridge'); NR0=NR.location.copy(); OR0=oRidge.location.copy()
B0={o:o.location.copy() for t in LAY for o in LAY[t]['eave']+LAY[t]['ker']+LAY[t]['snow']+OLD[t][1]}
def ph(f,a,b): return max(0,min(1,(f-a)/(b-a)))
HN=132
def hstage(f):
    sh,ev,pan,tr,sn=ph(f,13,50),ph(f,47,57),ph(f,55,108),ph(f,104,116),ph(f,110,126)
    t=ph(f,1,15); oRidge.location=OR0+Vector((0,0,7*t*t)); vis(oRidge,t<1)
    e=1-sm(tr); NR.location=NR0+Vector((0,0,.55*e)); vis(NR,tr>0)
    for tg in LAY:
        R=LAY[tg]; m=len(R['sheet'])
        for i,(o,c,y,h) in enumerate(R['sheet']):
            t=(sh*(m*.62+.38)-i*.62); p=sm(t); vis(o,t>0); vis(c,0<t<.999); o.scale=(max(p,.001),1,1); q=.026+.080*math.sqrt(max(0,1-p)); px=p if tg=='F' else p
            c.location=(-HW+2*HW*p,y+h/2,Z_SH+q+.001); c.scale=(q,1,q)
        for o in R['eave']: k=1-sm(ev); o.location=B0[o]+Vector((0,-.30*k,.45*k)); vis(o,ev>0)
        for o in OLD[tg][1]: vis(o,ev<.98)
        n=len(R['pan']); W=9
        for i,(r_,a,o) in enumerate(R['pan']):
            t=(pan*(n+W)-i)/W; k=(1-sm(t)) if tg=='F' else 0; vis(o,t>0); y0=-.034+r_*EY; o.location.y=y0+.55*k; o.location.z=.95*k; o.rotation_euler=(.12*k,0,0)
        for i,o in enumerate(R['ker']): k=1-sm(tr); o.location=B0[o]+Vector((0,0,.5*k)); vis(o,tr>0)
        g=R['snow']
        for i,o in enumerate(g): t=(sn*(len(g)+6)-i)/6; vis(o,t>0 and tg=='F'); o.location=B0[o]+Vector((0,0,.30*(1-eo(t))))
AZ=(-38,-27)
def hpose(f,az=None,el=None,dist=None,sx=None,sy=0,tz=2.30,lens=50):
    t=f/(HN-1); D.objects['floor'].location.z=.0005; ao.data.energy=900; hstage(f); e=t*.55+sm(t)*.45
    a,l=math.radians(az if az is not None else lerp(*AZ,e)),math.radians(el if el is not None else lerp(27,25.5,e)); d=dist or lerp(28.4,27.3,e); tg=Vector((0,-.9,tz))
    look(tg+Vector((math.sin(a)*math.cos(l),-math.cos(a)*math.cos(l),math.sin(l)))*d,tg,lens); cam.shift_x=-.180 if sx is None else sx; cam.shift_y=sy
if _A and _A[0]=='still':
    r.resolution_x,r.resolution_y=int(_A[1]),int(_A[1])*9//16; r.resolution_percentage=100
    for x in _A[2:]:
        p=x.split(':'); kw=dict((a.split('=')[0],float(a.split('=')[1])) for a in p[1:]); t0=time.time(); hpose(int(p[0]),**kw); r.filepath=f'{W_}r/k_{p[0]}{"z" if len(p)>1 else ""}.png'; bpy.ops.render.render(write_still=True); print('T',x,round(time.time()-t0,1),flush=True)
elif _A and _A[0]=='big':
    r.resolution_x,r.resolution_y=2240,1260; cy.samples=24; cy.adaptive_min_samples=8
    for f in (0,HN-1): t0=time.time(); hpose(f); r.filepath=f'{W_}hk/big_{f}.png'; bpy.ops.render.render(write_still=True); print('big',f,round(time.time()-t0,1),flush=True)
elif _A and _A[0]=='film':
    os.makedirs(W_+'hk',exist_ok=True); r.resolution_x,r.resolution_y=1440,810
    for f in range(HN):
        p=f'{W_}hk/{f:03d}.png'
        if os.path.exists(p) and os.path.getsize(p)>1000: continue
        t0=time.time(); hpose(f); r.filepath=f'{W_}hk/_t.png'; bpy.ops.render.render(write_still=True); os.replace(r.filepath,p); print(f,round(time.time()-t0,1),flush=True)
