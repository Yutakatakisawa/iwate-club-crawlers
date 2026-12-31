# 正式ロゴ（logo-official.png）の輪郭を部品ごとに線データへ起こし、src/shape.json を作る
#   pip install opencv-python-headless shapely potracer mapbox_earcut numpy
import json, os, cv2, numpy as np, potrace
from shapely.geometry import Polygon
import mapbox_earcut as earcut
D = os.path.dirname(os.path.abspath(__file__))
S = 8
a = cv2.imread(D + '/logo-official.png', cv2.IMREAD_UNCHANGED)[:, :, 3]
a = a[:414]                                   # 下の社名の文字は入れない
b0 = (a > 127).astype(np.uint8)
n, lab, st, cen = cv2.connectedComponentsWithStats(b0, connectivity=4)
up = cv2.GaussianBlur(cv2.resize(a, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC), (0, 0), S * .45) > 127

# 部品の種類： (奥行きの中心z, 半分の厚み, 角の丸み, 色の組, 出てくる順番, 出方)  出方 0=上から 1=下から伸びる 2=その場でふくらむ
T, S_ = 25, 32
ROOF = {1}; PANEL = {2, 3, 4, 5, 7, 8, 10, 11, 12}; BEAM = {9}
POST = {6, 13, 14, 36}; FPOST = {35, 40}; SLAT = {37, 39, 41, 42, 44, 45, 48, 50, 51, 53, 54, 60, 62}
WALL = {46, 47, 49, 52, 56, 58, 59, 65, 66, 73}; GROUND = {55}; TILE = {67, 68, 69, 77, 81}
GRASS = {63, 64, 70, 72}; STONE = {71, 74, 76, 78, 79, 80, 82, 83, 84}; TRUNK = {17}
def kind(i, x, y, w, h):
    for k, s in dict(T={T}, S={S_}, roof=ROOF, panel=PANEL, beam=BEAM, post=POST, fpost=FPOST, slat=SLAT, wall=WALL,
                     ground=GROUND, tile=TILE, grass=GRASS, stone=STONE, trunk=TRUNK).items():
        if i in s: return k
    if x < 115 and y < 215: return 'leaf'
    if x > 460: return 'slat'
    if x < 190 and y > 270 and y < 305: return 'wall'
    return 'grass'

def flat(curve, tol):
    pts = []; p0 = curve.start_point
    for s in curve.segments:
        if s.is_corner: pts += [(s.c.x, s.c.y), (s.end_point.x, s.end_point.y)]
        else:
            m = 14
            for t in np.linspace(0, 1, m + 1)[1:]:
                u = 1 - t
                pts.append((u**3*p0.x + 3*u*u*t*s.c1.x + 3*u*t*t*s.c2.x + t**3*s.end_point.x,
                            u**3*p0.y + 3*u*u*t*s.c1.y + 3*u*t*t*s.c2.y + t**3*s.end_point.y))
        p0 = s.end_point
    g = Polygon(np.array(pts) / S).buffer(0)
    if g.geom_type != 'Polygon': g = max(g.geoms, key=lambda q: q.area)
    return g.simplify(tol)

out = []
for i in range(1, n):
    x, y, w, h, ar = st[i]
    if ar < 9: continue
    k = kind(i, x, y, w, h)
    m = cv2.resize(cv2.dilate((lab == i).astype(np.uint8), np.ones((3, 3), np.uint8)), None, fx=S, fy=S, interpolation=0) > 0
    m = (m & up)
    nn, ll, ss, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=4)
    m = ll == (1 + np.argmax(ss[1:, 4]))
    sharp = k in ('panel', 'post', 'fpost', 'slat', 'wall', 'roof', 'beam', 'tile', 'T')
    if sharp and k != 'T':                    # まっすぐな部品は直線でとる
        c = max(cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
        q = cv2.approxPolyDP(c, (1.5 if k in ('wall', 'beam') else 1.35) * S, True)[:, 0, :].astype(float) + .5
        g = Polygon(q / S).buffer(0)
    else:
        pl = potrace.Bitmap(m).trace(turdsize=20, alphamax=.75 if k in 'TS' else 1.0, opttolerance=.5)
        g = flat(max(pl, key=lambda c: abs(sum(1 for _ in c.segments))), .55 if k == 'T' else .08 if k in ('S', 'ground') else .16)
    if g.geom_type != 'Polygon': g = max(g.geoms, key=lambda q: q.area)
    out.append(dict(id=int(i), k=k, p=[[round(px, 2), round(py, 2)] for px, py in list(g.exterior.coords)[:-1]], area=round(g.area, 1)))
json.dump(out, open(D + '/../src/shape.json', 'w'))
from collections import Counter
print(Counter(o['k'] for o in out), sum(len(o['p']) for o in out), 'pts')
for o in out:
    if o['k'] in 'TS' or o['k'] in ('roof', 'beam'): print(o['k'], len(o['p']), o['p'] if len(o['p']) < 16 else '')
v = np.full((414 * 3, 640 * 3, 3), 255, np.uint8)
v[cv2.resize(b0[:414], None, fx=3, fy=3, interpolation=0) > 0] = (190, 215, 255)
for o in out: cv2.polylines(v, [np.round(np.array(o['p']) * 3).astype(np.int32)], True, (0, 0, 200), 1, cv2.LINE_AA)
import sys
if len(sys.argv) > 1: cv2.imwrite(sys.argv[1], v)
