# 雨漏りしやすい場所TOP10 の家（Blender / Cycles）。単位はメートル、正面は -Y。
#   python house.py <texフォルダ> <出力フォルダ> [--w 1600] [--samples 128] [--shot main] [--snow]
import bpy, sys, os, math, random, json, argparse
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

ap = argparse.ArgumentParser()
ap.add_argument('tex'); ap.add_argument('out')
ap.add_argument('--w', type=int, default=1600); ap.add_argument('--h', type=int, default=0)
ap.add_argument('--samples', type=int, default=128)
ap.add_argument('--shot', default='main'); ap.add_argument('--snow', action='store_true')
ap.add_argument('--name', default=''); ap.add_argument('--nogreen', action='store_true')
ap.add_argument('--json-only', action='store_true'); ap.add_argument('--crop', default='')   # x0,y0,x1,y1（0〜1・左上から）
A = ap.parse_args(); TEX = A.tex; random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; COL = S.collection

# ---------- 材質 ----------
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(((x/12.92) if x <= .04045 else ((x+.055)/1.055)**2.4) for x in c) + (1,)

def mat(name, col, rough=.5, metal=0, bump=None, spec=.5, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal; b.inputs['Specular IOR Level'].default_value = spec
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
    if bump: bump(nt, b)
    return m

def noise_bump(scale, strength, dist=.01, detail=3):
    def f(nt, b):
        tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = strength; bp.inputs['Distance'].default_value = dist
        nt.links.new(tc.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs[0], bp.inputs['Height'])
        nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return f

def roof_mat(name, col):
    # 塗装ガルバリウム：ゆるい波打ちと、うっすらした汚れ・色むら
    m = mat(name, col, .36, .25, noise_bump(2.2, .22, .012, 2), .5)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .9; n.inputs['Detail'].default_value = 6
    r = nt.nodes.new('ShaderNodeValToRGB'); c = lin(col)
    r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .72
    r.color_ramp.elements[0].color = tuple(x*.82 for x in c[:3])+(1,); r.color_ramp.elements[1].color = tuple(min(1, x*1.22+.004) for x in c[:3])+(1,)
    nt.links.new(tc.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color'])
    n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 14
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .3; mr.inputs['To Max'].default_value = .46
    nt.links.new(tc.outputs['Object'], n2.inputs['Vector']); nt.links.new(n2.outputs[0], mr.inputs[0]); nt.links.new(mr.outputs[0], b.inputs['Roughness'])
    return m

def siding_mat(name, col, pitch=.152, joint=3.03):
    # 窯業系サイディング：横の目地と、板ごとのわずかな色ちがい
    m = mat(name, col, .72); nt = m.node_tree; b = nt.nodes['Principled BSDF']; N = nt.nodes; L = nt.links
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0])
    dv = N.new('ShaderNodeMath'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = pitch; L.new(sp.outputs['Z'], dv.inputs[0])
    fr = N.new('ShaderNodeMath'); fr.operation = 'FRACT'; L.new(dv.outputs[0], fr.inputs[0])
    rp = N.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].position = 0; e[0].color = (0, 0, 0, 1); e[1].position = .07; e[1].color = (1, 1, 1, 1)
    L.new(fr.outputs[0], rp.inputs[0])
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 60; n.inputs['Detail'].default_value = 6; L.new(tc.outputs['Object'], n.inputs['Vector'])
    ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .22; L.new(n.outputs[0], ad.inputs[0]); L.new(rp.outputs[0], ad.inputs[2])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .55; bp.inputs['Distance'].default_value = .012
    L.new(ad.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    fl = N.new('ShaderNodeMath'); fl.operation = 'FLOOR'; L.new(dv.outputs[0], fl.inputs[0])
    wn = N.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '1D'; L.new(fl.outputs[0], wn.inputs['W'])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .94; mr.inputs['To Max'].default_value = 1.04; L.new(wn.outputs[0], mr.inputs[0])
    dk = N.new('ShaderNodeMapRange'); dk.inputs['To Min'].default_value = .62; dk.inputs['To Max'].default_value = 1; L.new(rp.outputs[0], dk.inputs[0])
    mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(mr.outputs[0], mu.inputs[0]); L.new(dk.outputs[0], mu.inputs[1])
    vs = N.new('ShaderNodeVectorMath'); vs.operation = 'SCALE'; vs.inputs[0].default_value = lin(col)[:3]; L.new(mu.outputs[0], vs.inputs['Scale']); L.new(vs.outputs[0], b.inputs['Base Color'])
    return m

def tex_mat(name, d, scale, bump=.5, tint=None, rough=None, proj='OBJECT', mix=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,)*3
    L.new(tc.outputs['Object'], mp.inputs[0])
    def im(k, nc=False):
        p = f'{TEX}/{d}/{d}_2K-JPG_{k}.jpg'
        if not os.path.exists(p): return None
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(p, check_existing=True); t.projection = 'BOX'; t.projection_blend = .2
        if nc: t.image.colorspace_settings.name = 'Non-Color'
        L.new(mp.outputs[0], t.inputs[0]); return t
    c = im('Color'); out = c.outputs[0]
    if tint:
        h = N.new('ShaderNodeHueSaturation'); h.inputs['Hue'].default_value = tint[0]; h.inputs['Saturation'].default_value = tint[1]; h.inputs['Value'].default_value = tint[2]; L.new(out, h.inputs['Color']); out = h.outputs[0]
    if mix:   # 広い範囲の色むら
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = mix; n.inputs['Detail'].default_value = 4; L.new(tc.outputs['Object'], n.inputs['Vector'])
        mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7; mr.inputs['To Min'].default_value = .72; mr.inputs['To Max'].default_value = 1.18; L.new(n.outputs[0], mr.inputs[0])
        v = N.new('ShaderNodeVectorMath'); v.operation = 'SCALE'; L.new(out, v.inputs[0]); L.new(mr.outputs[0], v.inputs['Scale']); out = v.outputs[0]
    L.new(out, b.inputs['Base Color'])
    r = im('Roughness', True)
    if r and rough is None: L.new(r.outputs[0], b.inputs['Roughness'])
    else: b.inputs['Roughness'].default_value = rough or .8
    d2 = im('Displacement', True)
    if d2:
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02; L.new(d2.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    return m

ROOF = roof_mat('roof', '#4B4F55'); ROOF2 = roof_mat('roofcap', '#40444A'); VAL = roof_mat('valley', '#62676D')
WALL = siding_mat('wall', '#E9E3D6'); WALL2 = siding_mat('wall2', '#D9CDBB'); TRIM = mat('trim', '#F1EFEA', .5)
SOF = mat('soffit', '#EDEAE2', .7); BRZ = mat('bronze', '#2E2B29', .38, .5); ALB = mat('alubronze', '#5A544C', .36, .55); ALU = mat('alu', '#A9A7A2', .35, .8); GUT = mat('gutter', '#34312F', .4)
FELT = mat('felt', '#1C1E20', .9); DECK = mat('deck', '#9A8B78', .65, 0, noise_bump(30, .2)); CONC = tex_mat('conc', 'Concrete034', .35, .3, (.5, 1, .92))
BRICK = tex_mat('brick', 'Bricks059', 1.0, .9); DRIVE = tex_mat('drive', 'Concrete034', .22, .4, (.5, .9, .8), mix=.5)
GRAV = tex_mat('gravel', 'Gravel022', .7, .9, (.5, .6, 1.1)); LAWN = tex_mat('lawn', 'Grass004', .42, 1, (.49, .82, .85), .95, mix=.18)
DOOR = tex_mat('door', 'WoodFloor051', .8, .2, (.5, 1.1, .62), .45); CURT = mat('curtain', '#DAD6CC', .9)
SNOW = mat('snow', '#F4F8FC', .55, 0, noise_bump(5, .5, .05)); 
SNOW.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .25
SNOW.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value = (.03, .05, .08)

def glass_mat():
    m = bpy.data.materials.new('glass'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    N.remove(N['Principled BSDF']); o = N['Material Output']
    g = N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .02; g.inputs['Color'].default_value = (.9, .95, 1, 1)
    t = N.new('ShaderNodeBsdfTransparent'); t.inputs['Color'].default_value = (.86, .9, .92, 1)
    f = N.new('ShaderNodeFresnel'); f.inputs['IOR'].default_value = 1.9
    ge = N.new('ShaderNodeNewGeometry'); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; mu.inputs[1].default_value = -1; mu.inputs[2].default_value = 1; L.new(ge.outputs['Backfacing'], mu.inputs[0]); m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; L.new(f.outputs[0], m2.inputs[0]); L.new(mu.outputs[0], m2.inputs[1])
    x = N.new('ShaderNodeMixShader'); L.new(m2.outputs[0], x.inputs[0]); L.new(t.outputs[0], x.inputs[1]); L.new(g.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); return m
GLASS = glass_mat(); INSIDE = mat('inside', '#4A4F50', .9)
ICE = bpy.data.materials.new('ice'); ICE.use_nodes = True; _b = ICE.node_tree.nodes['Principled BSDF']
_b.inputs['Base Color'].default_value = (.82, .92, 1, 1); _b.inputs['Transmission Weight'].default_value = .85; _b.inputs['Roughness'].default_value = .08; _b.inputs['IOR'].default_value = 1.31

# ---------- 形をつくる道具 ----------
def mesh(name, v, f, m, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], f); me.validate(); me.update()
    ob = bpy.data.objects.new(name, me); COL.objects.link(ob)
    if m: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return ob

def bevel(ob, w=.008, s=2):
    b = ob.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = s; b.limit_method = 'ANGLE'; return ob

def box(name, a, b, m, bv=0):
    x0, y0, z0 = a; x1, y1, z1 = b
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    ob = mesh(name, v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m)
    return bevel(ob, bv) if bv else ob

def beam(name, p, q, w, h, m, up=Vector((0, 0, 1)), off=(0, 0), bv=0):
    """p→q に沿う角材。w=横幅 h=高さ off=(横,上) のずらし"""
    p = Vector(p); q = Vector(q); d = (q-p).normalized(); s = d.cross(up).normalized(); u = s.cross(d).normalized(); v = []
    for e in (p, q):
        for a, b in ((-w/2, 0), (w/2, 0), (w/2, h), (-w/2, h)): v.append(e+s*(a+off[0])+u*(b+off[1]))
    ob = mesh(name, v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m)
    return bevel(ob, bv) if bv else ob

def sweep(name, p, q, prof, m, up=Vector((0, 0, 1)), smooth=False, solid=0):
    """断面 prof[(横,上)] を p→q に押し出す（板金）"""
    p = Vector(p); q = Vector(q); d = (q-p).normalized(); s = d.cross(up).normalized(); u = s.cross(d).normalized()
    n = len(prof); v = [e+s*a+u*b for e in (p, q) for a, b in prof]
    ob = mesh(name, v, [(i, i+1, n+i+1, n+i) for i in range(n-1)], m, smooth)
    if solid: k = ob.modifiers.new('s', 'SOLIDIFY'); k.thickness = solid; k.offset = 0
    return ob

def cyl(name, p, q, r, m, n=20):
    p = Vector(p); q = Vector(q); d = (q-p).normalized(); a = d.orthogonal().normalized(); b = d.cross(a); v = []; f = []
    for e in (p, q):
        for i in range(n): t = 2*math.pi*i/n; v.append(e+(a*math.cos(t)+b*math.sin(t))*r)
    for i in range(n): j = (i+1) % n; f.append((i, j, n+j, n+i))
    f += [tuple(range(n))[::-1], tuple(range(n, 2*n))]
    return mesh(name, v, f, m, True)

def clip(poly, a, b, c, keep=1):   # a*u+b*v>=c を残す
    out = []
    for i in range(len(poly)):
        p, q = poly[i], poly[(i+1) % len(poly)]; dp = (a*p[0]+b*p[1]-c)*keep; dq = (a*q[0]+b*q[1]-c)*keep
        if dp >= 0: out.append(p)
        if (dp >= 0) != (dq >= 0): t = dp/(dp-dq); out.append((p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t))
    return out

class Slope:
    """屋根の1面。plan=[(x,y)…] eave=軒の1点 dir=上り方向 z0=軒の高さ"""
    def __init__(s, plan, eave, up, z0, pitch):
        s.plan = plan; s.e = Vector((*eave, z0)); s.pitch = pitch; k = math.sqrt(1+pitch*pitch)
        s.v = Vector((up[0], up[1], pitch))/k; s.u = Vector((up[1], -up[0], 0)); s.n = s.u.cross(s.v).normalized(); s.k = k
        s.poly = [s.uv(p) for p in plan]
    def uv(s, p):
        d = Vector((p[0]-s.e.x, p[1]-s.e.y, 0)); up = Vector((s.v.x, s.v.y, 0)).normalized(); return (d.dot(s.u), d.dot(up)*s.k)
    def P(s, u, v, h=0): return s.e+s.u*u+s.v*v+s.n*h
    def at(s, x, y, h=0): return s.P(*s.uv((x, y)), h)
    def deck(s, name, th=.13):
        top = [s.P(u, v, -.004) for u, v in s.poly]; bot = [p-Vector((0, 0, th)) for p in top]; n = len(top)
        f = [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, n+i, n+(i+1) % n, (i+1) % n) for i in range(n)]
        ob = mesh(name, top+bot, f, SOF); ob.data.materials.append(FELT); ob.data.polygons[0].material_index = 1; return ob
    def yokobuki(s, name, cuts=(), exposure=.26, step=.017, first=0, m=None, joint=2.73, h0=0):
        """横葺き：下端が step だけ浮いた板を、下から段々に重ねる"""
        poly = s.poly
        for (p, q, gap) in cuts:   # p→q の線から gap だけ内側で切る（谷・棟）
            a = s.uv(p); b = s.uv(q); dx, dy = b[0]-a[0], b[1]-a[1]; l = math.hypot(dx, dy); nx, ny = -dy/l, dx/l
            cx = sum(t[0] for t in poly)/len(poly); cy = sum(t[1] for t in poly)/len(poly); c = nx*a[0]+ny*a[1]
            if nx*cx+ny*cy < c: nx, ny, c = -nx, -ny, -c
            poly = clip(poly, nx, ny, c+gap)
        V = []; F = []; vmax = max(p[1] for p in poly); umin = min(p[0] for p in poly); umax = max(p[0] for p in poly); k = 0; v0 = first
        while v0 < vmax-1e-4:
            v1 = v0+exposure; band = clip(clip(poly, 0, 1, v0), 0, 1, v1, -1)
            if len(band) >= 3:
                us = []; x = umin-joint+((k*.37) % 1)*joint
                while x < umax: us.append(x); x += joint
                us.append(umax+1)
                for a, b in zip(us, us[1:]):
                    pc = clip(clip(band, 1, 0, a+.0018), 1, 0, b-.0018, -1)
                    if len(pc) < 3: continue
                    jr = random.uniform(-.0022, .0022); tl = random.uniform(-.0016, .0016); u0 = min(p[0] for p in pc); w = max(p[0] for p in pc)-u0 or 1
                    hh = lambda p: h0+.002+(step+jr+tl*(p[0]-u0)/w)*(1-(p[1]-v0)/exposure)
                    i0 = len(V); V += [s.P(p[0], p[1], hh(p)) for p in pc]; F.append(tuple(range(i0, i0+len(pc))))
                    low = sorted([p for p in pc if abs(p[1]-v0) < 1e-5], key=lambda p: p[0])
                    if len(low) >= 2:   # 段の小口（ハゼの折り返し）
                        i0 = len(V); p, q = low[0], low[-1]
                        V += [s.P(p[0], p[1], hh(p)), s.P(q[0], q[1], hh(q)), s.P(q[0], q[1]+.003, h0-.004), s.P(p[0], p[1]+.003, h0-.004)]; F.append((i0, i0+3, i0+2, i0+1))
            v0 = v1; k += 1
        ob = mesh(name, V, F, m or ROOF); return ob
    def guards(s, vs, gap=.91, margin=.45):
        """雪止め金具"""
        for r, v in enumerate(vs):
            xs = [p[0] for p in clip(clip(s.poly, 0, 1, v-.01), 0, 1, v+.01, -1)]
            if len(xs) < 2: continue
            u = min(xs)+margin+(gap/2 if r % 2 else 0)
            while u < max(xs)-margin:
                P = lambda a, b, h: s.P(u+a, v+b, h)
                mesh('yukidome', [P(-.06, 0, .012), P(.06, 0, .012), P(.06, .1, .012), P(-.06, .1, .012), P(-.06, 0, .075), P(.06, 0, .075), P(.06, .014, .075), P(-.06, .014, .075)],
                     [(0, 1, 5, 4), (4, 5, 6, 7), (0, 4, 7, 3), (1, 2, 6, 5), (0, 1, 2, 3), (7, 6, 2, 3)], ROOF2); u += gap

# ---------- 家の寸法 ----------
OH = .6; W, D = 10.0, 7.5; ZE = 5.86; PT = .46                       # 軒の出・間口・奥行・軒高・勾配
X0, X1, Y0, Y1 = -OH, W+OH, -OH, D+OH; HR = (Y1-Y0)/2; RY = (Y0+Y1)/2; RX0, RX1 = X0+HR, X1-HR; RZ = ZE+PT*HR
GX0, GX1 = 5.2, 8.8; GE0, GE1 = 4.7, 9.3; GC = 7.0; GF = -3.0; GR = GF-.45; GZ = ZE+PT*(GC-GE0); GY = Y0+(GC-GE0)   # 前に出た切妻
LX0, LX1 = -.25, GX0; LY = -2.85; LPT = .25; LZ = 2.42; LT = LZ+LPT*(0-LY)                                      # 下屋

def house():
    box('found', (.03, .03, 0), (W-.03, D-.03, .42), CONC); box('found2', (GX0+.03, GF+.03, 0), (GX1-.03, .1, .42), CONC); box('found3', (.23, -2.17, 0), (GX0, .1, .42), CONC)
    # 壁
    box('wall', (0, 0, .4), (W, D, ZE-.02), WALL)
    zt = lambda x: ZE+PT*(min(x, 2*GC-x)-GE0)-.06
    v = [(GX0, GF, .4), (GX1, GF, .4), (GX1, GF, zt(GX1)), (GC, GF, zt(GC)), (GX0, GF, zt(GX0))]; v += [(x, .5, z) for x, _, z in v]
    mesh('wingwall', v, [(0, 1, 2, 3, 4), (0, 4, 9, 5), (1, 6, 7, 2), (5, 9, 8, 7, 6)], WALL)
    zl = lambda y: LZ+LPT*(y-LY)-.06
    mesh('lowwall', [(.2, -2.2, .4), (GX0, -2.2, .4), (GX0, -2.2, zl(-2.2)), (.2, -2.2, zl(-2.2)), (.2, .1, .4), (.2, .1, zl(.1)), (GX0, .1, zl(.1))], [(0, 1, 2, 3), (4, 0, 3, 5), (3, 2, 6, 5)], WALL2)
    # 屋根の面
    fr = Slope([(X0, Y0), (GE0, Y0), (GC, GY), (GC, X1-GC+Y0), (RX1, RY), (RX0, RY)], (X0, Y0), (0, 1), ZE, PT)
    fr2 = Slope([(GE1, Y0), (X1, Y0), (GC, X1-GC+Y0), (GC, GY)], (X0, Y0), (0, 1), ZE, PT)
    lf = Slope([(X0, Y1), (X0, Y0), (RX0, RY)], (X0, Y0), (1, 0), ZE, PT); rt = Slope([(X1, Y0), (X1, Y1), (RX1, RY)], (X1, Y0), (-1, 0), ZE, PT)
    bk = Slope([(X1, Y1), (X0, Y1), (RX0, RY), (RX1, RY)], (X0, Y1), (0, -1), ZE, PT)
    wl = Slope([(GE0, Y0), (GE0, GR), (GC, GR), (GC, GY)], (GE0, GR), (1, 0), ZE, PT); wr = Slope([(GE1, GR), (GE1, Y0), (GC, GY), (GC, GR)], (GE1, GR), (-1, 0), ZE, PT)
    lo = Slope([(LX0, LY), (LX1, LY), (LX1, 0), (LX0, 0)], (LX0, LY), (0, 1), LZ, LPT)
    for n, s in dict(fr=fr, fr2=fr2, lf=lf, rt=rt, bk=bk, wl=wl, wr=wr, lo=lo).items(): s.deck('deck_'+n)
    g = .085
    fr.yokobuki('R_fr', [((GE0, Y0), (GC, GY), g)]); fr2.yokobuki('R_fr2', [((GE1, Y0), (GC, GY), g)])
    lf.yokobuki('R_lf'); rt.yokobuki('R_rt'); bk.yokobuki('R_bk')
    wl.yokobuki('R_wl', [((GE0, Y0), (GC, GY), g)]); wr.yokobuki('R_wr', [((GE1, Y0), (GC, GY), g)]); lo.yokobuki('R_lo', exposure=.255)
    for s in (fr, lf, rt, wl): s.guards([.62, 1.66])
    fr2.guards([.62], margin=.3); lo.guards([.62])
    # 谷板金
    for ex in (GE0, GE1):
        a = Vector((ex, Y0, ZE)); b = Vector((GC, GY, GZ)); sA = fr; sB = wl if ex == GE0 else wr; d = (b-a).normalized()
        for s in (sA, sB):
            q = s.n.cross(d).normalized(); c = Vector((sum(p[0] for p in s.plan)/len(s.plan), sum(p[1] for p in s.plan)/len(s.plan), 0))
            mid = (a+b)/2; w = Vector((c.x-mid.x, c.y-mid.y, 0)); q = q if q.dot(w) > 0 else -q
            mesh('valley', [a+s.n*.004, b+s.n*.004, b+q*.086-s.n*.001, a+q*.086-s.n*.001], [(0, 1, 2, 3)], VAL)
            mesh('valleyrib', [a+q*.012+s.n*.003, b+q*.012+s.n*.003, (b+Vector((0, 0, .026))), (a+Vector((0, 0, .026)))], [(0, 1, 2, 3)], VAL)
    # 隅棟：昔の横葺きの「つかみ」（細く立った折り合わせ）
    for a, b in (((X0, Y0), (RX0, RY)), ((X1, Y0), (RX1, RY)), ((X0, Y1), (RX0, RY)), ((X1, Y1), (RX1, RY))):
        beam('sumi', (*a, ZE+.006), (*b, RZ+.006), .017, .036, ROOF2, bv=.004); beam('sumi2', (*a, ZE-.002), (*b, RZ-.002), .075, .014, ROOF2, bv=.004)
    # 大棟の棟包みと換気棟、切妻の棟包み
    cap = lambda w, h: [(-w, -w*PT+.012), (-w, -w*PT+.012+h), (0, h+.02), (w, -w*PT+.012+h), (w, -w*PT+.012)]
    sweep('mune', (RX0-.08, RY, RZ), (RX1+.08, RY, RZ), cap(.13, .035), ROOF2)
    for x in (RX0-.08, RX1+.08): mesh('muneend', [(x, RY-.13, RZ-.06+.012), (x, RY-.13, RZ-.06+.047), (x, RY, RZ+.055), (x, RY+.13, RZ-.06+.047), (x, RY+.13, RZ-.06+.012)], [(0, 1, 2, 3, 4)], ROOF2)
    vx0, vx1 = 3.95, 5.0
    sweep('kanki', (vx0, RY, RZ+.055), (vx1, RY, RZ+.055), cap(.17, .03), ROOF2); 
    for x in (vx0, vx1): mesh('kankiend', [(x, RY-.17, RZ-.02), (x, RY-.17, RZ+.03), (x, RY, RZ+.105), (x, RY+.17, RZ+.03), (x, RY+.17, RZ-.02)], [(0, 1, 2, 3, 4)], ROOF2)
    box('kankislit', (vx0+.03, RY-.165, RZ-.03), (vx1-.03, RY+.165, RZ+.012), BRZ)
    capg = lambda w, h: [(-w, -w*PT+.012), (-w, -w*PT+.012+h), (0, h+.02), (w, -w*PT+.012+h), (w, -w*PT+.012)]
    sweep('muneg', (GC, GR-.03, GZ), (GC, GY+.3, GZ), capg(.12, .032), ROOF2)
    mesh('munegend', [(GC-.12, GR-.03, GZ-.055+.012), (GC-.12, GR-.03, GZ-.055+.044), (GC, GR-.03, GZ+.052), (GC+.12, GR-.03, GZ-.055+.044), (GC+.12, GR-.03, GZ-.055+.012)], [(0, 1, 2, 3, 4)], ROOF2)
    # ケラバ（板金の端）と破風板
    for ex in (GE0, GE1):
        a = (ex, GR, ZE); b = (GC, GR, GZ); beam('keraba', a, b, .05, .06, ROOF2, off=(0, -.035), bv=.004); beam('hafu', (ex, GR+.012, ZE-.215), (GC, GR+.012, GZ-.215), .026, .185, TRIM, bv=.004)
    for y0 in (0,):
        beam('keraba_lo', (LX0, LY, LZ), (LX0, 0, LT), .05, .055, ROOF2, off=(0, -.032), bv=.004); beam('hafu_lo', (LX0+.012, LY, LZ-.17), (LX0+.012, 0, LT-.17), .024, .145, TRIM)
    # 軒先：唐草・鼻隠し・雨樋
    def eave(p, q, z, out, dn=None, gut=True):
        o = Vector((*out, 0)); p = Vector((*p, z)); q = Vector((*q, z))
        beam('karakusa', p+o*.012, q+o*.012, .035, .045, ROOF2, off=(0, -.045)); beam('hana', p-o*.012+Vector((0, 0, -.2)), q-o*.012+Vector((0, 0, -.2)), .026, .165, TRIM)
        if not gut: return
        r = .058; c = o*(.026+r)+Vector((0, 0, -.075)); d = (q-p).normalized(); sd = d.cross(Vector((0, 0, 1)))
        prof = [(math.cos(t)*r, math.sin(t)*r) for t in [math.pi+math.pi*i/12 for i in range(13)]]; prof = [(prof[0][0], .012)]+prof+[(prof[-1][0], .012)]
        sweep('toi', p+c, q+c, prof, GUT, smooth=True, solid=.004)
        n = int((q-p).length/.75)
        for i in range(n+1): t = p+(q-p)*((i+.3)/(n+.6)); beam('toikan', t+c+Vector((0, 0, .008))-o*r, t+c+Vector((0, 0, .008))+o*r, .014, .008, GUT)
        for t in dn or []:
            t = p+(q-p)*t[0] if not isinstance(t[0], tuple) else t; b = t+c+Vector((0, 0, -.05)); yield_pts.append((b, o))
    yield_pts = []
    eave((X0, Y0), (GE0-.02, Y0), ZE, (0, -1)); eave((GE1+.02, Y0), (X1, Y0), ZE, (0, -1)); eave((X0, Y1), (X0, Y0), ZE, (-1, 0)); eave((X1, Y0), (X1, Y1), ZE, (1, 0)); eave((X0, Y1), (X1, Y1), ZE, (0, 1), gut=False)
    eave((GE0, Y0-.03), (GE0, GR), ZE, (-1, 0)); eave((GE1, GR), (GE1, Y0-.03), ZE, (1, 0)); eave((LX0, LY), (LX1, LY), LZ, (0, -1))
    # 竪樋
    def down(a, w, zb):   # a=軒樋の位置 w=壁ぎわの位置
        a = Vector(a); w = Vector(w); k = Vector((w.x, w.y, a.z-.42)); cyl('tate', a, a+Vector((0, 0, -.1)), .032, GUT); cyl('tate', a+Vector((0, 0, -.09)), k, .03, GUT); cyl('tate', k+Vector((0, 0, .02)), (w.x, w.y, zb), .03, GUT)
        z = k.z-.5
        while z > zb+.3: beam('tatekan', (w.x-.045, w.y, z), (w.x+.045, w.y, z), .075, .02, GUT); z -= 1.2
    down((X0+.1, Y0-.085, ZE-.12), (-.05, .12, 0), .05); down((X0-.085, Y1-.4, ZE-.12), (-.05, D-.12, 0), .05); down((LX0+.12, LY-.085, LZ-.12), (.32, -2.25, 0), .05); down((GE1+.085, GR+.25, ZE-.12), (GX1+.05, GF+.12, 0), .05)
    # 雨押え（壁と下屋のつなぎ目）
    n = lo.n; a = Vector((LX0+.25, 0, LT)); b = Vector((GX0, 0, LT))
    sweep('amaosa', a+Vector((0, -.0, .0)), b, [(.17, -.17*LPT+.02), (.165, -.165*LPT+.036), (.012, .06), (.012, .155), (.0, .16)], ROOF2)
    a = Vector((GX0, -2.2-.6, LZ+LPT*(.05))); b = Vector((GX0, 0, LT))
    mesh('amaosa2', [a+Vector((-.13, 0, .022)), b+Vector((-.13, 0, .022)), b+Vector((-.012, 0, .05)), a+Vector((-.012, 0, .05)), b+Vector((-.012, 0, .15)), a+Vector((-.012, 0, .15))], [(0, 1, 2, 3), (3, 2, 4, 5)], ROOF2)
    # 天窓
    su, sv = fr.uv((3.35, 1.78)); w2, h2 = .39, .59
    def slab(nm, u0, v0, u1, v1, h0, h1, m, bv=.006):
        vs = [fr.P(u, v, h) for h in (h0, h1) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))]
        return bevel(mesh(nm, vs, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m), bv)
    slab('sky_fl', su-w2-.14, sv-h2-.2, su+w2+.14, sv+h2+.16, 0, .024, VAL)
    for nm, a, b, c, d in (('l', -w2, -h2, -w2+.07, h2), ('r', w2-.07, -h2, w2, h2), ('b', -w2, -h2, w2, -h2+.08), ('t', -w2, h2-.09, w2, h2)): slab('sky_'+nm, su+a, sv+b, su+c, sv+d, .01, .125, BRZ)
    slab('sky_in', su-w2+.03, sv-h2+.03, su+w2-.03, sv+h2-.03, .02, .05, CURT); slab('sky_gl', su-w2+.06, sv-h2+.07, su+w2-.06, sv+h2-.08, .1, .112, GLASS, .002)
    # 煙突
    cx, cy, r = 5.75, 2.72, .33; zc = fr.at(cx, cy).z
    box('ent', (cx-r, cy-r, zc-.4), (cx+r, cy+r, RZ+.98), BRICK, .006); box('entcap', (cx-r-.07, cy-r-.07, RZ+.96), (cx+r+.07, cy+r+.07, RZ+1.05), CONC, .012)
    cyl('entpipe', (cx, cy, RZ+1.0), (cx, cy, RZ+1.28), .11, BRZ); cyl('entpipecap', (cx, cy, RZ+1.33), (cx, cy, RZ+1.36), .19, BRZ)
    for i in range(3): t = i*2.094; cyl('st', (cx+.1*math.cos(t), cy+.1*math.sin(t), RZ+1.25), (cx+.1*math.cos(t), cy+.1*math.sin(t), RZ+1.34), .008, BRZ, 8)
    for a, b in (((cx-r-.005, cy-r-.005), (cx+r+.005, cy-r-.005)), ((cx-r-.005, cy+r+.005), (cx-r-.005, cy-r-.005)), ((cx+r+.005, cy-r-.005), (cx+r+.005, cy+r+.005))):
        A3 = fr.at(*a, .0); B3 = fr.at(*b, .0); o = (Vector((cx, cy, 0))-Vector(((a[0]+b[0])/2, (a[1]+b[1])/2, 0))).normalized()
        mesh('entfl', [A3-o*.13+fr.n*.022, B3-o*.13+fr.n*.022, B3+Vector((0, 0, .03)), A3+Vector((0, 0, .03)), B3+Vector((0, 0, .17)), A3+Vector((0, 0, .17))], [(0, 1, 2, 3), (3, 2, 4, 5)], VAL)
    # ベランダ（盛岡の現場のつくり：白い袖壁＋ブロンズのアルミ縦格子＋太い桁＋屋根に載る短い脚）
    bx0, bx1, by0, by1, bz = .78, 4.74, -1.3, 0, 3.32; zr = lambda y: lo.at(2, y).z; wt = .13; zt = bz+1.1   # bz=床の高さ zt=手すりの天端
    for x in (bx0, bx1-wt):       # 袖壁（下は屋根の勾配なり）・笠木・根元の立上げ板金
        pr = [(by0-.03, zr(by0-.03)-.02), (by1, zr(by1)-.02), (by1, zt+.06), (by0-.03, zt+.06)]
        mesh('sode', [(xx, y, z) for xx in (x, x+wt) for y, z in pr], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], WALL)
        box('kasagi', (x-.025, by0-.06, zt+.055), (x+wt+.025, by1, zt+.095), ALB, .008)
        ya, yb = by0-.045, by0-.15; U = lambda xx, y, h: (xx, y, zr(y)+h)
        for sx, xx in ((-1, x), (1, x+wt)):   # 横の板金（前の角は斜めに合わせる）
            mesh('sodefl', [U(xx+sx*.12, yb, .034), U(xx+sx*.12, by1, .034), U(xx+sx*.014, by1, .046), U(xx+sx*.014, ya, .046), U(xx+sx*.014, by1, .15), U(xx+sx*.014, ya, .15)], [(0, 1, 2, 3), (3, 2, 4, 5)], ROOF2)
            mesh('sodefl', [U(xx+sx*.12, yb, .034), U(xx+sx*.12, by1, .034), U(xx+sx*.12, by1, 0), U(xx+sx*.12, yb, 0)], [(0, 1, 2, 3)], ROOF2)
        xa, xb = x-.12, x+wt+.12; xc, xd = x-.014, x+wt+.014
        mesh('sodefl', [U(xa, yb, .034), U(xb, yb, .034), U(xd, ya, .046), U(xc, ya, .046), U(xd, ya, .15), U(xc, ya, .15), U(xa, yb, 0), U(xb, yb, 0)], [(0, 1, 2, 3), (3, 2, 4, 5), (6, 7, 1, 0)], ROOF2)
    ix0, ix1 = bx0+wt, bx1-wt
    box('keta', (ix0, by0, bz-.17), (ix1, by0+.055, bz-.01), ALB, .006); box('keta2', (ix0, by1-.12, bz-.13), (ix1, by1-.07, bz-.03), ALB)      # 桁（前・壁ぎわ）
    n = 9
    for i in range(n): x = ix0+.06+(ix1-ix0-.12)*i/(n-1); box('neda', (x-.02, by0+.05, bz-.1), (x+.02, by1-.07, bz-.03), ALB)                    # 根太
    y = by0+.075
    while y < by1-.09: box('yuka', (ix0+.006, y, bz-.028), (ix1-.006, y+.108, bz), DECK, .005); y += .1165                                      # 床板（家と平行）
    legs = [ix0+(ix1-ix0)*t for t in (.14, .5, .86)]
    for x in legs:                # 脚2本を1枚の台に載せる
        for d in (-.13, .13): box('ashi', (x+d-.022, by0+.004, zr(by0)), (x+d+.022, by0+.05, bz-.16), ALB, .003)
        a, b = by0-.06, by0+.115; mesh('dai', [(xx, y, zr(y)+h) for h in (.004, .034) for xx, y in ((x-.23, a), (x+.23, a), (x+.23, b), (x-.23, b))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], ALU)
    # 手すり：笠木・下桟・縦格子・支柱
    yr = by0+.028; beam('tesuri', (ix0, yr, zt-.045), (ix1, yr, zt-.045), .075, .045, ALB, bv=.01); beam('shitazan', (ix0, yr, bz+.085), (ix1, yr, bz+.085), .036, .036, ALB, bv=.003); beam('uwazan', (ix0, yr, zt-.13), (ix1, yr, zt-.13), .03, .03, ALB, bv=.003)
    ps = [ix0+.028, ix0+(ix1-ix0)/3, ix0+(ix1-ix0)*2/3, ix1-.028]
    for x in ps: box('shichu', (x-.027, yr-.03, bz-.17), (x+.027, yr+.03, zt-.03), ALB, .004)
    for a, b in zip(ps, ps[1:]):
        m = round((b-a)/.112)
        for i in range(1, m): x = a+(b-a)*i/m; box('koushi', (x-.011, yr-.013, bz+.1), (x+.011, yr+.013, zt-.12), ALB)
        x = (a+b)/2; box('tsuka', (x-.018, yr-.014, bz-.02), (x+.018, yr+.014, bz+.09), ALB)
    # 窓
    def win(face, c, z0, w, h, div=2, cur=True):
        """face: 'f'=正面(-Y) 'l'=左(-X) 'r'=右(+X)。c=(横位置, 面の位置)"""
        if face == 'f': T = lambda a, o, z: (c[0]+a, c[1]-o, z)
        elif face == 'l': T = lambda a, o, z: (c[1]-o, c[0]-a, z)
        else: T = lambda a, o, z: (c[1]+o, c[0]+a, z)
        def bx(nm, a0, o0, zz0, a1, o1, zz1, m, bv=.004):
            p = T(a0, o0, zz0); q = T(a1, o1, zz1); box(nm, tuple(min(i, j) for i, j in zip(p, q)), tuple(max(i, j) for i, j in zip(p, q)), m, bv)
        t = .05; bx('wback', -w/2, .004, z0, w/2, .006, z0+h, INSIDE, 0)
        if cur: bx('wcur', -w/2+.05, .01, z0+.05, -w/2+w*.27, .016, z0+h-.05, CURT, 0); bx('wcur', w/2-w*.22, .01, z0+.05, w/2-.05, .016, z0+h-.05, CURT, 0)
        bx('wgl', -w/2, .045, z0, w/2, .05, z0+h, GLASS, 0)
        for a0, a1, b0, b1 in ((-w/2-t, w/2+t, z0-t, z0), (-w/2-t, w/2+t, z0+h, z0+h+t), (-w/2-t, -w/2, z0, z0+h), (w/2, w/2+t, z0, z0+h)): bx('wfr', a0, 0, b0, a1, .085, b1, BRZ)
        for i in range(1, div): a = -w/2+w*i/div; bx('wmid', a-.025, .02, z0, a+.025, .07, z0+h, BRZ)
        bx('wsill', -w/2-t-.02, 0, z0-t-.02, w/2+t+.02, .11, z0-t+.005, BRZ)
    win('f', (1.72, 0), 3.42, 1.4, 1.98); win('f', (3.8, 0), 3.42, 1.4, 1.98); win('f', (1.6, -2.2), .95, 1.65, 1.0); win('f', (3.9, -2.2), 1.05, 1.1, .85)
    win('f', (7.0, GF), 3.75, 1.65, 1.25); win('f', (7.75, GF), 1.0, 1.35, 1.15); win('l', (1.55, 0), 3.85, 1.25, 1.1); win('l', (5.4, 0), 3.85, 1.65, 1.1); win('l', (2.6, 0), 1.1, 1.65, 1.15); win('l', (5.9, 0), 1.45, .75, .8, 1, False)
    win('l', (-2.2, GX0), 4.15, .7, .85, 1); win('f', (9.45, 0), 3.95, .6, .9, 1)
    # 玄関
    box('door', (5.72, GF-.05, .46), (6.62, GF+.02, 2.62), DOOR, .006); box('doorfr', (5.66, GF-.035, .44), (6.68, GF+.02, 2.68), BRZ, .004); box('doorgl', (5.9, GF-.058, .8), (6.0, GF-.045, 2.3), GLASS); cyl('knob', (6.5, GF-.1, 1.2), (6.5, GF-.1, 1.75), .013, ALU, 10)
    box('porch', (5.45, GF-1.15, 0), (6.95, GF, .3), CONC, .012); box('porch2', (5.45, GF-1.5, 0), (6.95, GF-1.1, .15), CONC, .012); box('hisashi', (5.5, GF-.85, 2.86), (6.85, GF, 2.95), BRZ, .008)
    # 換気口・室外機・メーター
    for (y, z) in ((3.95, 5.2), (6.7, 5.2), (4.4, 2.55)): cyl('kanki_w', (-.06, y, z), (0, y, z), .075, ALU, 18)
    box('ac', (-.75, 3.95, .1), (-.42, 4.75, .72), TRIM, .02); cyl('acfan', (-.765, 4.28, .42), (-.745, 4.28, .42), .21, BRZ, 28)
    return dict(fr=fr, fr2=fr2, lf=lf, rt=rt, wl=wl, wr=wr, lo=lo, sky=(su, sv, w2, h2), ent=(cx, cy, r, zc), ver=(bx0, bx1, by0, by1, bz), legs=legs)

R = house()

# ---------- 庭と緑 ----------
def scatter(name, pts, child, size=(.7, 1.3), tilt=.5):
    """pts の位置に child を向きと大きさを変えて並べる（面インスタンス）"""
    V = []; F = []
    for p, nrm in pts:
        s = random.uniform(*size)*.5; z = (Vector(nrm)+Vector((random.uniform(-tilt, tilt), random.uniform(-tilt, tilt), random.uniform(-tilt, tilt)))).normalized()
        a = z.orthogonal().normalized(); a.rotate(Matrix.Rotation(random.uniform(0, 6.28), 3, z)); b = z.cross(a); p = Vector(p); i = len(V)
        V += [p-a*s-b*s, p+a*s-b*s, p+a*s+b*s, p-a*s+b*s]; F.append((i, i+1, i+2, i+3))
    ob = mesh(name, V, F, None); ob.instance_type = 'FACES'; ob.use_instance_faces_scale = True; ob.show_instancer_for_render = False
    c = child.copy(); COL.objects.link(c); c.parent = ob; return ob

def leaf_mat(name, a, b):
    m = mat(name, a, .55); nt = m.node_tree; N = nt.nodes; L = nt.links; p = N['Principled BSDF']; o = N['Material Output']
    oi = N.new('ShaderNodeObjectInfo'); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = lin(a); r.color_ramp.elements[1].color = lin(b); L.new(oi.outputs['Random'], r.inputs[0]);
    if A.snow: r.color_ramp.interpolation = 'CONSTANT'; r.color_ramp.elements[1].color = (.86, .9, .95, 1); r.color_ramp.elements[1].position = .52; r.color_ramp.elements[0].color = tuple(c*.55 for c in lin(a)[:3])+(1,)
    L.new(r.outputs[0], p.inputs['Base Color'])
    t = N.new('ShaderNodeBsdfTranslucent'); L.new(r.outputs[0], t.inputs[0]); x = N.new('ShaderNodeMixShader'); x.inputs[0].default_value = .3; L.new(p.outputs[0], x.inputs[1]); L.new(t.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); return m

def garden():
    mesh('lawn', [(-900, -900, 0), (900, -900, 0), (900, 900, 0), (-900, 900, 0)], [(0, 1, 2, 3)], LAWN)
    box('grav', (-1.1, -3.3, .0), (11.1, D+1.1, .02), GRAV); box('drive', (5.2, -16, .0), (12.4, -4.5, .035), DRIVE); box('path', (5.35, -4.55, 0), (7.05, -3.25, .04), DRIVE)
    for a, b in (((-1.15, -3.35), (5.3, -3.35)), ((-1.15, D+1.15), (-1.15, -3.35)), ((7.1, -3.35), (11.15, -3.35)), ((11.15, -3.35), (11.15, D+1.15))): beam('edge', (*a, 0), (*b, 0), .1, .07, CONC, bv=.01)
    for y in (-7.5, -10.5, -13.5): box('meji', (5.2, y-.012, .03), (12.4, y+.012, .037), FELT)
    box('meji', (8.79, -16, .03), (8.81, -4.5, .037), FELT)
    if A.nogreen: return
    g1 = leaf_mat('blade', '#5C703A', '#86944F'); lf1 = leaf_mat('leafA', '#3F5E2A', '#6E8A3C'); lf2 = leaf_mat('leafB', '#35512B', '#557239'); bark = mat('bark', '#5A4A3C', .9, 0, noise_bump(12, .8, .03))
    V = []; F = []
    for i in range(26):   # 芝のひと株
        x, y = random.gauss(0, .3), random.gauss(0, .3); t = random.uniform(0, 6.28); h = random.uniform(.25, .75); w = .035; dx, dy = math.cos(t)*w, math.sin(t)*w; lx, ly = random.uniform(-.25, .25), random.uniform(-.25, .25); k = len(V)
        V += [(x-dx, y-dy, 0), (x+dx, y+dy, 0), (x+lx*.4+dx*.6, y+ly*.4+dy*.6, h*.6), (x+lx*.4-dx*.6, y+ly*.4-dy*.6, h*.6), (x+lx, y+ly, h)]; F += [(k, k+1, k+2, k+3), (k+3, k+2, k+4)]
    tuft = mesh('tuft', V, F, g1); tuft.hide_render = True
    P = []
    while len(P) < 52000:
        x, y = random.uniform(-15, 17), random.uniform(-14, 22)
        if (-1.2 < x < 11.2 and -3.4 < y < D+1.2) or (5.1 < x < 12.5 and -16 < y < -3): continue
        P.append(((x, y, 0), (0, 0, 1)))
    far = []
    while len(far) < 190000:
        x, y = random.uniform(-32, 66), random.uniform(-12, 88)
        if y < 21.5 and x < 16.7: continue
        far.append(((x, y, 0), (0, 0, 1)))
    c = scatter('lawnfar', far, tuft, (.16, .34), .12); c.children[0].hide_render = False
    c = scatter('lawnhair', P, tuft, (.07, .15), .12); c.children[0].hide_render = False
    V = [(-.5, 0, 0), (0, -.24, .05), (.5, 0, 0), (0, .24, .05)]; leafA = mesh('lA', V, [(0, 1, 2), (0, 2, 3)], lf1); leafB = mesh('lB', V, [(0, 1, 2), (0, 2, 3)], lf2)
    for l in (leafA, leafB): l.hide_render = True
    def blob(c, r, n):
        out = []
        for _ in range(n):
            d = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized(); k = random.uniform(.72, 1.04); out.append(((c[0]+d.x*r[0]*k, c[1]+d.y*r[1]*k, c[2]+d.z*r[2]*k), d+Vector((0, 0, .3))))
        return out
    def tree(x, y, h, r, lf, n=9000):
        cyl('trunk', (x, y, 0), (x+random.uniform(-.2, .2), y, h*.6), .05*h/3, bark, 12); P = []; m = 11
        for i in range(m):
            t = random.uniform(0, 6.28); q = random.uniform(.15, .75)*r; c = (x+math.cos(t)*q, y+math.sin(t)*q, h*random.uniform(.45, .92)); s = r*random.uniform(.38, .6); P += blob(c, (s, s, s*.8), n//m); cyl('br', (x, y, h*.38), c, .018*h/3, bark, 6)
        c = scatter('tree', P, lf, (.1, .19), .8); c.children[0].hide_render = False
    def hedge(a, b, h, w, lf, dens=900):
        P = []; a = Vector((*a, 0)); b = Vector((*b, 0)); d = (b-a); l = d.length; d.normalize(); s = Vector((-d.y, d.x, 0))
        for _ in range(int(l*dens)):
            t = random.uniform(0, l); f = random.random()
            if f < .4: q = (random.uniform(-w, w), h); n = Vector((0, 0, 1))
            else: sg = 1 if random.random() < .5 else -1; q = (sg*w, random.uniform(0, h)); n = s*sg
            j = random.gauss(0, .05); P.append((a+d*t+s*(q[0]+j)+Vector((0, 0, q[1]+random.gauss(0, .05))), n))
        core = beam('hcore', a, b, w*1.7, h*.95, mat('hc', '#22301A', .9)); c = scatter('hedge', P, lf, (.07, .12), .9); c.children[0].hide_render = False
    hedge((-7.2, 14.5), (17, 14.5), 1.5, .42, leafB); hedge((-7.2, -6), (-7.2, 14.5), 1.15, .38, leafB)
    tree(-4.6, 11.6, 6.2, 1.9, leafA, 14000); tree(13.6, 11.2, 7.0, 2.2, leafB, 14000); tree(2.5, 12.6, 4.6, 1.5, leafA); tree(14.8, 1.8, 4.2, 1.35, leafA); tree(8.6, 13, 5.6, 1.8, leafB, 12000); tree(-10.5, 17.5, 7.5, 2.7, leafB, 14000); tree(4, 19, 8, 2.9, leafB, 14000); tree(18, 18, 8.5, 3, leafA, 14000)
    hedge((-26, 25), (40, 27), 1.7, .7, leafA, 700); tree(12, 31, 9, 3.4, leafB, 14000); tree(-3, 33, 9.5, 3.6, leafA, 14000); tree(25, 24, 8, 3, leafB, 14000); tree(33, 34, 9, 3.4, leafA, 14000)
    for x, y, r in ((-1.75, 1.2, .42), (-1.8, 3.0, .36), (-1.85, 6.4, .5), (.2, -3.95, .4), (1.5, -4.0, .33), (2.75, -3.95, .42), (4.0, -4.05, .35), (9.9, -4.0, .45)):
        c = scatter('bush', blob((x, y, r*.75), (r, r, r*.85), int(2600*r/.4)), random.choice((leafA, leafB)), (.05, .09), .9); c.children[0].hide_render = False
garden()
def hills():   # 遠くの山なみ
    for rad, base, amp, col, seed in ((520, 26, 34, '#5E7568', 1), (780, 60, 90, '#7F95A3', 5)):
        V = []; F = []; n = 220
        for i in range(n+1):
            t = -.6+i/n*4.2; h = base+amp*(.5+.5*math.sin(t*3.1+seed))*(.6+.4*math.sin(t*7.7+seed*2))+amp*.12*math.sin(t*23+seed)+amp*.05*math.sin(t*61)
            V += [(math.cos(t)*rad, math.sin(t)*rad, -2), (math.cos(t)*rad, math.sin(t)*rad, h)]
            if i: F.append((2*i-2, 2*i, 2*i+1, 2*i-1))
        m = bpy.data.materials.new('hill'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = lin(col); b.inputs['Emission Strength'].default_value = 1.1
        mesh('hill', V, F, m)
hills()

# ---------- 雪とつらら（9位の図だけ） ----------
def snow():
    # 屋根全体をひと続きの雪でおおう（平面の格子で高さを出す）
    def field(poly, zf, hh, g, nm):
        def dist(x, y): return _edge(poly, x, y) if _inside(poly, x, y) else -1
        xs = [p[0] for p in poly]; ys = [p[1] for p in poly]; V = []; F = []; ix = {}
        nx = int((max(xs)-min(xs))/g)+2; ny = int((max(ys)-min(ys))/g)+2
        for i in range(nx):
            for j in range(ny):
                x, y = min(xs)-g/2+i*g, min(ys)-g/2+j*g; d = dist(x, y)
                if d < 0: continue
                e = min(1, d/.34); h = hh*math.sqrt(max(0, 1-(1-e)**2))*(1+.1*math.sin(x*1.9+1)*math.cos(y*1.5)+.05*math.sin(x*4.3)*math.sin(y*5.1)); ix[i, j] = len(V); V.append((x, y, zf(x, y)+.02+h))
        for i, j in ix:
            q = [(i, j), (i+1, j), (i+1, j+1), (i, j+1)]
            if all(k in ix for k in q): F.append(tuple(ix[k] for k in q))
        o = mesh(nm, V, F, SNOW, True); m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = 3; k = o.modifiers.new('k', 'SOLIDIFY'); k.thickness = .09; k.offset = -1
    main = lambda x, y: ZE+PT*min(x-X0, X1-x, y-Y0, Y1-y); wing = lambda x, y: ZE+PT*min(x-GE0, GE1-x)
    def zr(x, y): return max(main(x, y) if y > Y0-.16 else -9, wing(x, y) if GE0-.16 < x < GE1+.16 and y < GY+.3 else -9)
    o = .13; field([(X0-o, Y0-o), (GE0-o, Y0-o), (GE0-o, GR-o), (GE1+o, GR-o), (GE1+o, Y0-o), (X1+o, Y0-o), (X1+o, Y1+o), (X0-o, Y1+o)], zr, .34, .055, 'snow_up')
    field([(LX0-o, LY-o), (LX1, LY-o), (LX1, .03), (LX0-o, .03)], lambda x, y: LZ+LPT*(y-LY), .3, .055, 'snow_lo')
    bx0, bx1, by0, by1, bz = R['ver']; field([(bx0+.13, by0+.07), (bx1-.13, by0+.07), (bx1-.13, by1-.01), (bx0+.13, by1-.01)], lambda x, y: bz-.02, .16, .04, 'snow_ver')
    for a, b in (((bx0-.02, by0-.05), (bx0+.15, by1)), ((bx1-.15, by0-.05), (bx1+.02, by1)), ((bx0+.15, by0-.005), (bx1-.15, by0+.06))): z = bz+(1.19 if a[1] < by0-.02 else 1.095); box('snow_kasagi', (*a, z), (*b, z+.1), SNOW, .035)
    def ice(p, q, z, step=.13):
        p = Vector((*p, z)); q = Vector((*q, z)); l = (q-p).length; t = .05
        while t < l:
            h = random.choice((.12, .2, .3, .45, .62))*random.uniform(.7, 1.2); r = .011+h*.028; a = p+(q-p)*(t/l); n = 8; V = []; F = []
            for k in range(5):
                f = k/4; rr = r*(1-f)**.8+.0015
                for i in range(n): w = 6.283*i/n; V.append((a.x+math.cos(w)*rr, a.y+math.sin(w)*rr, a.z-h*f))
            for k in range(4):
                for i in range(n): F.append((k*n+i, k*n+(i+1) % n, (k+1)*n+(i+1) % n, (k+1)*n+i))
            mesh('tsurara', V, F, ICE, True); t += step*random.uniform(.5, 1.6)
    ice((X0-.08, Y1), (X0-.08, Y0), ZE-.1); ice((X0, Y0-.08), (GE0, Y0-.08), ZE-.1); ice((GE0-.08, Y0), (GE0-.08, GR), ZE-.1); ice((LX0, LY-.08), (LX1, LY-.08), LZ-.1)
    bpy.data.objects['lawn'].data.materials[0] = SNOW
    for o in list(bpy.data.objects):
        if o.name.startswith(('lawnhair', 'lawnfar', 'grav', 'drive', 'path', 'meji')): o.hide_render = True; [setattr(c, 'hide_render', True) for c in o.children]
def _inside(poly, u, v):
    c = False
    for i in range(len(poly)):
        a, b = poly[i], poly[i-1]
        if (a[1] > v) != (b[1] > v) and u < (b[0]-a[0])*(v-a[1])/(b[1]-a[1])+a[0]: c = not c
    return c
def _edge(poly, u, v):
    d = 9
    for i in range(len(poly)):
        a, b = poly[i-1], poly[i]; dx, dy = b[0]-a[0], b[1]-a[1]; t = max(0, min(1, ((u-a[0])*dx+(v-a[1])*dy)/(dx*dx+dy*dy))); d = min(d, math.hypot(u-a[0]-t*dx, v-a[1]-t*dy))
    return d
if A.snow: snow()

# ---------- 光とカメラ ----------
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; sk = nt.nodes.new('ShaderNodeTexSky'); sk.sky_type = 'MULTIPLE_SCATTERING'
sk.sun_elevation = math.radians(41); sk.sun_rotation = math.radians(212); sk.sun_disc = False; sk.air_density = 1.0; sk.aerosol_density = .8
nt.links.new(sk.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .15
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 5.6; sun.angle = math.radians(.9); sun.color = (1, .945, .86); so = bpy.data.objects.new('sun', sun); COL.objects.link(so)
so.rotation_euler = (Vector((.74, .42, -.70))).to_track_quat('-Z', 'Y').to_euler()     # 左手前の上から

SHOTS = {  # 名前: (カメラ位置, 見る点, レンズmm)
    'main': ((-12.2, -18.4, 16.2), (4.45, .75, 4.02), 59),
    's1': ((-4.6, -6.8, 9.6), (1.3, 1.3, 6.7), 50), 's2': ((1.6, -10.4, 8.8), (6.2, -3.3, 6.05), 55), 's3': ((1.2, -5.0, 10.2), (5.75, .55, 6.35), 50),
    's4': ((2.3, -6.7, 6.3), (4.55, -.95, 3.05), 42), 's5': ((1.9, -7.4, 10.0), (6.9, -.6, 6.95), 46), 's6': ((.6, -3.2, 9.6), (3.35, 1.8, 6.9), 60),
    's7': ((2.6, -2.2, 10.9), (5.75, 2.75, 8.1), 55), 's8': ((-1.6, -4.4, 9.4), (3.2, 1.0, 6.6), 55), 's9': ((-5.4, -5.6, 4.6), (.6, -.4, 5.5), 42), 's10': ((-.5, -5.0, 4.55), (2.45, -1.15, 3.2), 46)}
def cam(n):
    p, t, l = SHOTS[n]; c = bpy.data.cameras.new(n); c.lens = l; o = bpy.data.objects.new(n, c); COL.objects.link(o); o.location = p; o.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
C = cam(A.shot); S.camera = C
if A.shot == 'main': C.data.shift_x = -.044; C.data.shift_y = -.004
S.render.resolution_x = A.w; S.render.resolution_y = A.h or A.w*5//6; S.render.resolution_percentage = 100
S.render.engine = 'CYCLES'; S.cycles.samples = A.samples; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .015; S.cycles.max_bounces = 8; S.cycles.transparent_max_bounces = 12
S.cycles.sample_clamp_indirect = 6; S.cycles.caustics_reflective = False; S.cycles.caustics_refractive = False
try: S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'
except Exception as e: print('denoise', e)
for vt in ('AgX', 'Filmic'):
    try: S.view_settings.view_transform = vt; break
    except Exception as e: print(e)
for lk in ('AgX - Medium High Contrast', 'Medium High Contrast'):
    try: S.view_settings.look = lk; break
    except Exception: pass
S.view_settings.exposure = -.2 if A.snow else .27

# ---------- 10か所の位置（画面の割合 0〜1） ----------
bpy.context.view_layer.update()
def pj(p): c = world_to_camera_view(S, C, Vector(p)); return [round(c.x, 5), round(1-c.y, 5)]
fr, lf, wl, lo = R['fr'], R['lf'], R['wl'], R['lo']; su, sv, w2, h2 = R['sky']; cx, cy, r, zc = R['ent']; bx0, bx1, by0, by1, bz = R['ver']; z = .03
spots = {
 1: dict(lines=[[(X0, Y0, ZE+z), (RX0, RY, RZ+z)], [(X0, Y1, ZE+z), (RX0, RY, RZ+z)], [(X1, Y0, ZE+z), (RX1, RY, RZ+z)]]),
 2: dict(lines=[[(GE0, GR, ZE+z), (GC, GR, GZ+z), (GE1, GR, ZE+z)]]),
 3: dict(lines=[[(GE0, Y0, ZE+z), (GC, GY, GZ+z)]], rings=[(GE0, Y0, ZE)]),
 4: dict(lines=[[(LX0+.25, -.05, LT+.05), (GX0-.05, -.05, LT+.05), (GX0-.05, LY, LZ+.05)]]),
 5: dict(lines=[[(RX0, RY, RZ+.06), (RX1, RY, RZ+.06)], [(GC, GR, GZ+.05), (GC, GY, GZ+.05)]]),
 6: dict(lines=[[tuple(fr.P(su+a, sv+b, .1)) for a, b in ((-w2, -h2), (w2, -h2), (w2, h2), (-w2, h2), (-w2, -h2))]]),
 7: dict(lines=[[tuple(fr.at(cx-r, cy+r, .05)), tuple(fr.at(cx-r, cy-r, .05)), tuple(fr.at(cx+r, cy-r, .05))], [(3.95, RY-.17, RZ+.02), (5.0, RY-.17, RZ+.02)]]),
 8: dict(polys=[[tuple(fr.P(u, v, .02)) for u, v in fr.poly], [tuple(lf.P(u, v, .02)) for u, v in lf.poly]]),
 9: dict(lines=[[(X0, Y1, ZE), (X0, Y0, ZE), (GE0, Y0, ZE), (GE0, GR, ZE)], [(LX0, LY, LZ), (LX1, LY, LZ)]]),
 10: dict(rings=[(x, by0, lo.at(2, by0).z+.03) for x in R['legs']], lines=[[(x+d, by0, lo.at(2, by0).z+.03), (x+d, by0, bz-.17)] for x in R['legs'] for d in (-.13, .13)])}
out = {k: {t: ([[pj(p) for p in l] for l in v] if t != 'rings' else [pj(p) for p in v]) for t, v in d.items()} for k, d in spots.items()}
os.makedirs(A.out, exist_ok=True); nm = A.name or A.shot
json.dump(out, open(f'{A.out}/{nm}.json', 'w'))
if not A.json_only:
    if A.crop: x0, y0, x1, y1 = map(float, A.crop.split(',')); S.render.use_border = S.render.use_crop_to_border = True; S.render.border_min_x, S.render.border_max_x, S.render.border_min_y, S.render.border_max_y = x0, x1, 1-y1, 1-y0
    S.render.image_settings.file_format = 'PNG'; S.render.filepath = f'{A.out}/{nm}.png'; bpy.ops.render.render(write_still=True)
print('DONE', nm)
