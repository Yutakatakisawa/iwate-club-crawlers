# src/shape.json（輪郭）に奥行き・組み立ての順番を付けて、ts3d.js に入れる小さなデータ（src/shape.b64）にする
import json, os, base64, numpy as np
from shapely.geometry import Polygon
import mapbox_earcut as earcut
D = os.path.dirname(os.path.abspath(__file__)) + '/../src/'
P = json.load(open(D + 'shape.json'))
CX, CY = 320., 205.

def bez(p0, c1, c2, p1, n=14):
    t = np.linspace(0, 1, n + 1)[1:, None]; u = 1 - t
    return (u**3*np.array(p0) + 3*u*u*t*np.array(c1) + 3*u*t*t*np.array(c2) + t**3*np.array(p1)).tolist()
def path(s):
    out = [list(s[0])]
    for q in s[1:]:
        out += [list(q)] if len(q) == 2 else bez(out[-1], q[0:2], q[2:4], q[4:6])
    return out
# T と S は、いちばん大きく見える所なので、輪郭に重ねて線を引き直したもの
T = path([(136, 147.7), (385.8, 147.7), (333.6, 190.7), (293.6, 190.7), (231.7, 325.4), (167.2, 325.4), (232.4, 189.1), (104, 189.1)])
S = path([(383, 167.3), (520, 167.3), (478, 206.3), (371.6, 206.3), (356.8, 224.1), (432, 224.1), (453, 224.1, 469.8, 242, 469.8, 262),
          (469.8, 280, 459, 293.5, 447, 301), (427, 314.4), (418, 320.4, 409.5, 325, 400, 325), (241, 325), (287.2, 282.3), (398, 282.3), (412.4, 261),
          (319, 261), (304.5, 261, 296.4, 249, 296.4, 237), (296.4, 226, 302.5, 219, 311, 212.6), (338, 193.6), (364.5, 174.8), (371.5, 170, 376, 167.3, 383, 167.3)])
POSTL = [[160.2, 117.2], [168.8, 114.6], [167.2, 260.6], [156.3, 258.6]]   # 左の柱は T の裏で1本につなげる

def smooth(p, step, sig):                      # とがった所を残して、なめらかにする
    p = np.array(p); q = np.vstack([p, p[:1]]); L = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
    n = max(8, int(L[-1] / step)); s = np.linspace(0, L[-1], n, endpoint=False)
    r = np.c_[np.interp(s, L, q[:, 0]), np.interp(s, L, q[:, 1])]
    k = np.arange(-6, 7); w = np.exp(-k**2 / (2 * sig**2)); w /= w.sum()
    m = sum(np.roll(r, j, 0) * wj for j, wj in zip(k, w))
    f, b = np.roll(r, -2, 0) - r, r - np.roll(r, 2, 0)
    c = (f * b).sum(1) / (np.hypot(*f.T) * np.hypot(*b.T) + 1e-9)
    keep = np.clip((.55 - c) / .6, 0, 1)[:, None]
    return (r * keep + m * (1 - keep)).tolist()

#        z中心, 半分の厚み, 角の丸み, 色 0=構造 1=TS 2=細部, 出方 0=上から 1=下から伸びる 2=ふくらむ
SPEC = dict(ground=(0, 60, 3, 0, 2), tile=(0, 48, 1.6, 0, 2), wall=(0, 24, 2, 0, 0), stone=(30, 11, 2.6, 2, 2), grass=(17, 4, .8, 2, 1),
            post=(0, 9, 1.4, 0, 1), roof=(0, 58, 2.4, 0, 0), panel=(0, 46, 1.6, 0, 0), beam=(0, 50, 1.2, 0, 0),
            fpost=(0, 9, 1.4, 0, 1), slat=(0, 5, .9, 0, 2), trunk=(0, 5, .8, 2, 1), leaf=(0, 3, .7, 2, 2), T=(0, 34, 3.2, 1, 0), S=(0, 34, 3.2, 1, 0))
STEP = dict(ground=0, tile=4, wall=10, post=22, beam=30, panel=31, roof=38, fpost=40, slat=42, stone=44, grass=46, trunk=47, leaf=51, T=60, S=66)
parts = []; seen = {}
for o in P:
    k, p = o['k'], o['p']
    if k == 'T': p = T
    elif k == 'S': p = S
    elif k == 'post' and o['id'] == 14: p = POSTL
    elif o['id'] == 6: p = [[q[0], q[1]] for q in p]
    elif o['id'] == 13: p = [[q[0], q[1] + (5.5 if q[1] > 180 else 0)] for q in p]      # 右の柱はフェンスに届くまで下ろす
    elif o['id'] == 40: p = [[q[0], q[1] - (19 if q[1] < 260 else 0)] for q in p]
    elif o['id'] == 36 or o['area'] < 22 and k == 'wall': continue
    elif k == 'ground': p = smooth(p, 7, 2.2)
    elif k == 'stone': p = smooth(p, 3.2, 1.1)
    elif k == 'leaf': p = smooth(p, 1.7, .9)
    elif k == 'trunk': p = Polygon(smooth(p, 1.5, .8)).buffer(0).simplify(.12).exterior.coords[:-1]
    parts.append(dict(k=k, p=np.array(p, float)))
# 組み立ての順番：ブロックは下の段から、屋根の板は左から、フェンスは下から
def key(q):
    c = q['p'].mean(0)
    return dict(wall=(-c[1] // 28, c[0]), panel=(c[0], 0), tile=(c[0], 0), slat=(-c[1], c[0]), stone=(c[0], 0), leaf=(-c[1], 0)).get(q['k'], (c[0], 0))
parts.sort(key=lambda q: (STEP[q['k']], key(q)))
out = []; rng = np.random.RandomState(5); npt = 0
for q in parts:
    k = q['k']; z, h, b, col, ent = SPEC[k]; i = seen[k] = seen.get(k, -1) + 1
    p = np.c_[q['p'][:, 0] - CX, CY - q['p'][:, 1]]
    g = Polygon(p)
    if not g.exterior.is_ccw: p = p[::-1]; g = Polygon(p)
    while b > .25 and g.buffer(-b * 1.25).area < g.area * .28: b *= .8       # 細い部品は角の丸みを小さく
    order = STEP[k] + min(i, 11) * (.9 if k in ('wall', 'slat', 'leaf', 'panel') else .7)
    tri = earcut.triangulate_float64(p, np.array([len(p)], np.uint32))
    zs = [z, -z] if z else [0]
    if k == 'leaf': zs = [float(rng.choice([-1, 1]) * rng.randint(3, 13))]
    for zz in zs:
        out += [len(p), len(tri) // 3, round(zz * 10), round(h * 10), round(b * 10), col, ent, round(order * 10)]
        out += np.round(p * 20).astype(int).ravel().tolist() + tri.astype(int).tolist()
        npt += len(p)
a = np.array([len(out)] + out, np.int16)
open(D + 'shape.b64', 'w').write(base64.b64encode(a.tobytes()).decode())
print(len(parts), 'parts', npt, 'pts', a.nbytes, 'bytes')
