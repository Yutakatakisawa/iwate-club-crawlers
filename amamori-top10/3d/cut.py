# 雨漏りの水の通り道（屋根を1枚ずつめくった断面）。道具は house.py の前半を使う
#   python cut.py <texフォルダ> <出力フォルダ> [--w 1600] [--samples 128] [--name cut]
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'house.py')).read().split('# ---------- 家の寸法')[0])
PT = .4; HC = 1.96; Z0 = HC+.41; X1 = 4.25; YB = 2.35; K = math.sqrt(1+PT*PT); N = Vector((-PT, 0, 1))/K
def R(x, y, h=0): return Vector((x, y, Z0+PT*x))+N*h       # 屋根の面の上の点（h＝面からの高さ）
def slab(name, x0, x1, y0, y1, h0, h1, m, bv=.004):
    v = [R(x, y, h) for h in (h0, h1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
    return bevel(mesh(name, v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m), bv)
def wood(name, col, sc=1.0):
    return tex_mat(name, 'WoodFloor051', sc, .15, col, .62)
PINE = mat('pine', '#D9B886', .6, 0, noise_bump(18, .12)); PLY = mat('ply', '#E3C79B', .65, 0, noise_bump(26, .1)); WET = mat('wet', '#7A5A38', .4); FLT = mat('flt', '#7F8C86', .82, 0, noise_bump(60, .25))
BD = mat('board', '#F3F1EC', .7); INW = mat('inw', '#F0EBE0', .85); INS = mat('ins', '#E9AFA0', .95, 0, noise_bump(38, 1, .05, 6)); STAIN = mat('stain', '#8C6A3E', .7)
FLOOR = wood('floor', (.5, .8, 1.05), .55); STEEL = mat('steel', '#8E959A', .4, .6); RUST = mat('rust', '#8A3B16', .7); BKT = mat('bkt', '#3E7FB5', .4); CUT = mat('cutf', '#C9C4BA', .8)
WAT = bpy.data.materials.new('wat'); WAT.use_nodes = True; _w = WAT.node_tree.nodes['Principled BSDF']
_w.inputs['Base Color'].default_value = lin('#0052BE'); _w.inputs['Roughness'].default_value = .06; _w.inputs['Coat Weight'].default_value = 1; _w.inputs['Emission Color'].default_value = lin('#004FD0'); _w.inputs['Emission Strength'].default_value = .55

# 部屋
box('floor', (-.12, 0, -.06), (X1, YB, 0), FLOOR); box('slab', (-.16, -.0, -.2), (X1+.14, YB+.12, -.06), CONC)
mesh('backw', [(-.12, YB, 0), (X1+.14, YB, 0), (X1+.14, YB, Z0+PT*(X1+.14)-.02), (-.12, YB, Z0-.05)], [(0, 1, 2, 3)], INW)
v = [(x, y, z) for x in (X1, X1+.14) for y, z in ((0, -.06), (YB, -.06), (YB, Z0+PT*X1-.02), (0, Z0+PT*X1-.02))]
mesh('wallR', v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (3, 2, 6, 7), (0, 4, 5, 1), (1, 5, 6, 2)], INW)
box('wallL', (-.14, 0, 0), (0, YB+.12, Z0-.03), BD); box('wallLo', (-.17, -.0, -.2), (-.14, YB+.12, Z0-.05), WALL)
box('base', (0, YB-.015, 0), (X1, YB, .08), TRIM)
# 窓と巾木
box('win', (1.9, YB-.05, .5), (3.25, YB+.01, 1.34), TRIM, .006); 
for i in (0, 1): box(f'pane{i}', (1.96+i*.63, YB-.06, .56), (2.54+i*.63+.06, YB-.045, 1.28), mat(f'sky{i}', '#BFD6E6', .15))
box('mull', (2.55, YB-.075, .52), (2.6, YB-.03, 1.32), TRIM, .004)
# 天井と断熱材
CX = 1.02
box('ceil', (0, .02, HC), (X1, YB, HC+.035), BD)
for i in range(5):
    y0 = .14+i*.455
    box(f'joist{i}', (0, y0, HC+.035), (X1, y0+.045, HC+.11), PINE, .004)
    if i: box(f'ins{i}', (.03, y0-.4, HC+.04), (X1, y0-.01, HC+.155), INS, .03)
# 垂木
for i, y in enumerate((.14, .595, 1.05, 1.505, 1.96, 2.3)):
    v = [R(x, yy, h) for h in (-.105, 0) for x, yy in ((-.55, y-.025), (X1, y-.025), (X1, y+.025), (-.55, y+.025))]
    bevel(mesh(f'raf{i}', v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], PINE), .004)
box('keta', (-.13, .02, Z0-.2), (-.01, YB, Z0-.05), PINE, .005)
ze = Z0-.55*PT; box('sof', (-.56, .1, ze-.17), (-.17, YB, ze-.15), TRIM); box('hana', (-.585, .1, ze-.17), (-.555, YB, ze+.02), TRIM, .004)
# 野地板・防水紙・屋根材（手前から1枚ずつめくる）
Y1, Y2, Y3 = .25, .58, 1.14
n = 0; x = -.56
while x < X1-.01: slab(f'ply{n}', x+.002, min(x+.91, X1)-.002, Y1, YB, .001, .03, PLY, .002); x += .91; n += 1
slab('felt', -.56, X1, Y2, YB, .031, .040, FLT, .002)
M = Slope([(-.62, Y3), (X1, Y3), (X1, YB), (-.62, YB)], (-.62, Y3), (1, 0), Z0+PT*-.62, PT); M.yokobuki('metal', first=0, h0=.052); 
# 釘（防水紙の上）
NX, NY = 1.98, .68
for i in range(8):
    xx = NX-2*.455+i*.455
    if xx < X1-.1 and xx > -.4 and abs(xx-NX) > .01: cyl(f'nl{i}', R(xx, NY+.035, .03), R(xx, NY+.035, .046), .011, STEEL, 14)
cyl('nlr', R(NX, NY, .03), R(NX, NY, .048), .014, RUST, 14); cyl('rst', R(NX, NY, .0395), R(NX, NY, .0415), .038, mat('rs2', '#6B3A20', .8), 24)

# 水
def smooth(P, k=10):   # Catmull-Rom
    P = [Vector(p) for p in P]; Q = [P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; o = []
    for i in range(1, len(Q)-2):
        a, b, c, d = Q[i-1:i+3]
        for j in range(k): t = j/k; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o+[P[-1]]
def tube(name, P, r, taper=1):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; c.use_fill_caps = True; s = c.splines.new('POLY'); s.points.add(len(P)-1)
    for i, p in enumerate(P): s.points[i].co = (*p, 1); s.points[i].radius = 1+(.18*math.sin(i*1.7))*taper
    o = bpy.data.objects.new(name, c); COL.objects.link(o); c.materials.append(WAT); return o
EX, EY = 3.42, Y3
tube('w1', smooth([R(4.05, 1.52, .082), R(3.82, 1.44, .08), R(3.6, 1.34, .078), R(EX, EY+.05, .07), R(EX-.03, EY-.03, .05)]), .027)
tube('w2', smooth([R(EX-.03, EY-.03, .05), R(EX-.12, EY-.12, .046), R(3.05, .9, .046), R(2.7, .8, .046), R(2.35, .69, .046), R(NX+.05, NY+.01, .046), R(NX, NY, .046)]), .028)
fy = .14-.03   # 手前の垂木の側面
def F(x, h): p = R(x, 0, h); p.y = fy-.002; return p
tube('w3', smooth([F(NX-.05, -.01), F(NX-.1, -.05), F(NX-.25, -.09), F(1.45, -.1), F(CX+.08, -.1), F(CX, -.108)]), .024)
zc = F(CX, -.108).z
for i, (z, r) in enumerate(((zc-.1, .026), (zc-.26, .03), (HC+.17, .026))):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(CX, fy, z), segments=24, ring_count=16); o = bpy.context.object; o.scale.z = 1.35; o.data.materials.append(WAT); bpy.ops.object.shade_smooth()
# 天井のしみ（切り口と、天井の上）
def blob(name, cx, cy, rx, ry, z, m, seed):
    r = random.Random(seed); ph = [r.uniform(0, 6.28) for _ in range(4)]; v = []
    for i in range(72): t = i/72*2*math.pi; k = 1+.1*math.sin(3*t+ph[0])+.07*math.sin(5*t+ph[1])+.04*math.sin(9*t+ph[2]); v.append((cx+rx*k*math.cos(t), max(.021, cy+ry*k*math.sin(t)), z))
    mesh(name, v, [tuple(range(72))], m)
blob('pud', CX, .1, .3, .055, HC+.0375, WAT, 3)
box('stE', (CX-.5, .012, HC-.001), (CX+.56, .0195, HC+.036), STAIN); box('stE2', (CX-.27, .008, HC-.002), (CX+.3, .0125, HC+.0365), WET)
for i, (dx, z, r) in enumerate(((0, HC-.035, .026), (0, 1.56, .036), (0, 1.14, .036), (0, .66, .036))):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(CX+dx*0, .2 if i else .03, z), segments=24, ring_count=16); o = bpy.context.object; o.location.y = .03; o.scale.z = 1.5; o.data.materials.append(WAT); bpy.ops.object.shade_smooth()
# バケツ
def lathe(name, c, prof, m, n=48):
    v = []; f = []
    for r, z in prof:
        for i in range(n): t = 2*math.pi*i/n; v.append((c[0]+r*math.cos(t), c[1]+r*math.sin(t), c[2]+z))
    for k in range(len(prof)-1):
        for i in range(n): j = (i+1) % n; f.append((k*n+i, k*n+j, (k+1)*n+j, (k+1)*n+i))
    return mesh(name, v, f, m, True)
box('front', (-.17, -.42, -.2), (X1+.14, 0, -.06), CONC); box('ffl', (-.12, -.42, -.06), (X1+.14, 0, 0), FLOOR)
lathe('bk', (CX, .03, 0), [(0, .004), (.115, .004), (.12, .01), (.155, .27), (.166, .275), (.166, .288), (.15, .288), (.113, .02), (0, .02)], BKT); lathe('bw', (CX, .03, 0), [(0, .15), (.134, .15)], WAT)

# 光とカメラ
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.92, .96, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62
def area(loc, tgt, size, e, col=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = size; l.color = col; o = bpy.data.objects.new('a', l); COL.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((-4.5, -5.5, 8.5), (1.8, .8, 2), 2.4, 900, (1, .96, .9)); area((6.5, -7, 3.2), (2, 1, 1.4), 4, 260, (.9, .95, 1)); area((2, -3.2, 1.5), (2, 2, 1.2), 2, 60)
T = Vector((1.9, .55, 1.9)); az = math.radians(25); el = math.radians(20); D = 15
c = bpy.data.cameras.new('c'); c.lens = 80; C = bpy.data.objects.new('c', c); COL.objects.link(C); C.location = T+Vector((-math.sin(az)*math.cos(el), -math.cos(az)*math.cos(el), math.sin(el)))*D
C.rotation_euler = (T-C.location).to_track_quat('-Z', 'Y').to_euler(); S.camera = C
S.render.resolution_x = A.w; S.render.resolution_y = A.h or round(A.w*.875); S.render.film_transparent = True
S.render.engine = 'CYCLES'; S.cycles.samples = A.samples; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .015; S.cycles.max_bounces = 8
S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.view_settings.view_transform = 'AgX'
try: S.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
S.view_settings.exposure = .35
bpy.context.view_layer.update()
def pj(p): q = world_to_camera_view(S, C, Vector(p)); return [round(q.x, 4), round(1-q.y, 4)]
J = {'enter': pj(R(EX, EY+.02, .08)), 'felt': pj(R(2.75, .82, .05)), 'nail': pj(R(NX, NY, .05)), 'rafter': pj(F(1.4, -.09)), 'stain': pj((CX, .01, HC+.01)),
     'Lmetal': pj(R(.45, 1.75, .08)), 'Lfelt': pj(R(.45, .78, .04)), 'Lply': pj(R(.45, .28, .03)), 'Lraf': pj(F(.35, -.05)), 'Lceil': pj((2.9, .01, HC+.02)), 'above': pj(R(CX, EY+.3, .08))}
json.dump(J, open(f'{A.out}/{A.name or "cut"}.json', 'w')); print(J)
if not A.json_only:
    S.render.filepath = os.path.abspath(f'{A.out}/{A.name or "cut"}.png'); S.render.image_settings.color_mode = 'RGBA'; bpy.ops.render.render(write_still=True)
