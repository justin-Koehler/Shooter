"""Grauer Kopf aus bewusst gesetzten Flächen: jede Partie ist ein kantiger Körper, weich verschmolzen."""
import sys, numpy as np
from scipy.spatial import ConvexHull
from skimage import measure
sys.argv = ['x']
import funke_grau_kamera as K
D = float(__import__('os').environ.get('SCHRITT', .13))
xs = np.arange(-D / 2, 11.5, D, dtype=np.float32); ys = np.arange(-7, 15, D, dtype=np.float32); zs = np.arange(-21, 11.5, D, dtype=np.float32)
X, Y, Z = np.meshgrid(xs, ys, zs, indexing='ij')
def ebenen(pts):
    e = ConvexHull(np.array(pts, float), qhull_options='QJ Pp').equations
    aus = []
    for q in e:
        if not any(np.dot(q[:3], a[:3]) > .995 and abs(q[3] - a[3]) < .08 for a in aus): aus.append(q)
    return np.array(aus, np.float32)
def koerper(pts, r=.10, spiegel=False):
    """Konvexer Körper mit Kantenrundung r. spiegel: Punkte auch mit -x (für Teile über die Mitte)."""
    pts = [tuple(p) for p in pts]
    if spiegel: pts += [(-a, b, c) for a, b, c in pts if a > 0]
    e = ebenen(pts); s = None
    for q in e:
        d = q[0] * X + q[1] * Y + q[2] * Z + q[3]
        s = d if s is None else smax(s, d, r)
    return s
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def poly2(u, v, P):
    P = np.array(P, float); d = np.full(u.shape, 1e9, np.float32); inn = np.zeros(u.shape, bool)
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]; e = b - a
        t = np.clip(((u - a[0]) * e[0] + (v - a[1]) * e[1]) / (e @ e), 0, 1)
        d = np.minimum(d, np.hypot(u - a[0] - t * e[0], v - a[1] - t * e[1]))
        c = (a[1] > v) != (b[1] > v)
        inn ^= c & (u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1] + 1e-12) + a[0])
    return np.where(inn, -d, d).astype(np.float32)
P0_ = K.punkte(K.p); mz, my = P0_[K.namen.index('mund')][2], P0_[K.namen.index('mund')][1]; kz, ky = P0_[K.namen.index('kinnU')][2], P0_[K.namen.index('kinnU')][1]; print('Mund', my, mz, 'Kinn', ky, kz)
# ---- große Formen
schaedel = koerper([(0,-2.85,3.4),(3.0,-2.75,3.4),(5.3,-1.6,3.0),(0,-2.55,6.2),(2.9,-2.4,6.2),(5.3,-1.1,6.2),(0,-.3,9),(3,0,8.8),(0,4,10.6),(3.4,4.4,9.9),
    (6.3,1.5,6),(6.4,1.2,2.4),(7,5,2.5),(6.7,6,7),(6.7,10,3),(4.5,12.6,6),(0,13.8,5),(4.2,12.2,.5),(0,13,0),(0,10,9.8),(4,9,9),(6.1,8.5,-2.5),(3,9.5,-4),(0,9.5,-4.5)], .6, True)
gesicht = koerper([(0,-1.5,3),(5.5,-1.0,2),(5.9,.4,-2),(3.3,-.9,-7),(0,-2.0,-7),(6.5,4,-2),(6.4,4,2),(5.4,3.6,-7),(0,4,-8),(4.6,-.6,-4.6)], .2, True)
braue = koerper([(0,-2.95,1.9),(0,-2.95,3.8),(.8,-3.2,.45),(.9,-3.1,2.8),(3.4,-2.95,1.0),(3.2,-2.85,3.6),(6.0,-1.75,1.6),(5.5,-1.75,2.4),(6.15,-.3,1.9),(5.9,.4,2.1),(0,0,1.5),(3,0,1)], .15, True)
joch = koerper([(2.8,-1.65,-2.2),(4.9,-1.35,-1.75),(6.2,-.3,-1.75),(6.6,1.5,-1.4),(6.8,3.6,-1),(6.8,3.6,-2.6),(6.4,.9,-3.3),(5.3,-.9,-3.5),(4.2,-1.2,-4.2),(2.8,-1.5,-3.2),(3,2,-2)], .18)
wange = koerper([(2.5,-1.8,-3.5),(4.4,-1.05,-4.4),(5.3,-.6,-3.2),(6.5,1.0,-3.0),(6.8,3.2,-3),(6.7,2.9,-7.2),(4.7,-.1,-7.6),(3.4,-1.0,-7.2),(3.2,-.8,-9),(3,3,-5)], .2)
nase = koerper([(0,-2.8,3.4),(.62,-2.75,3.4),(.5,-3.05,.9),(.62,-3.42,-.2),(.72,-4.35,-2.6),(.95,-5.0,-5.4),(1.0,-4.65,-6.05),(0,-4.7,-6.15),(0,-5.0,-5.5),
    (2.5,-2.15,-4.3),(2.35,-1.9,-5.0),(1.6,-1.6,.6),(2.2,-1.5,-2.8),(0,0,0),(1.8,-1,-5.4),(0,-1,-5.6)], .045, True)
mund = koerper([(0,my+.1,mz+1.8),(1.5,my+.25,mz+1.8),(0,my,mz+.2),(1.5,my+.2,mz+.2),(3.5,-1.0,mz-.1),(3.4,-1.0,mz+1.6),(3.2,-.9,mz-1.7),(0,my+.5,mz-1.4),(1.6,my+.7,mz-1.4),(0,2,-7),(3.4,1,-7)], .18, True)
kinn = koerper([(0,ky-.55,kz+2.3),(1.9,ky-.35,kz+2.3),(2.9,ky+.3,kz+1.0),(2.4,ky+.25,kz-.05),(0,ky-.1,kz),(0,ky-.5,kz+1),(2.6,ky+3,kz),(3.6,ky+1.6,kz+2.4),(0,ky+3,kz+.3),(1.5,my+.8,mz-1.3),(0,2,-9)], .15, True)
kiefer = koerper([(3.2,ky+.9,kz+2.6),(2.5,ky+.6,kz-.02),(3.0,ky+2.8,kz-.05),(4.7,-.1,-7.6),(6.95,3.1,-7.4),(6.85,3.7,-3.4),(6.5,4.8,-7.1),(6.5,1.5,-4),(6.3,4.6,0),(5.2,.1,-5.6),(1,3,-9),(1,ky+4,kz+.4)], .15)
hals = koerper([(0,.8,-9),(3.0,1.6,-9),(4.8,5,-6),(4.9,8,-3),(2.8,9.6,-2.5),(0,10.0,-2.5),(0,2.6,-22),(3.8,4.0,-22),(5.8,8,-22),(4.6,12,-22),(0,13.4,-22)], .35, True)
trapez = koerper([(3.6,8.2,-7),(1.5,9.6,-7),(9.5,8,-21.5),(9,11,-22),(2,13,-20),(4,6.5,-21),(2,7,-12)], .4)
nicker = koerper([(5.7,5.0,-4),(6.2,6.4,-3),(5.2,7,-4),(1.0,.9,-20.5),(2.6,1.4,-21.5),(1.6,3,-22)], .25)
f = smin(schaedel, gesicht, .5)
f = smin(f, wange, .7); f = smin(f, joch, 1.0); f = smin(f, kiefer, .5); f = smin(f, mund, .7); f = smin(f, kinn, .5)
# ---------------------------------------------------------------- Augenhöhle unter dem Brauenbogen
hoehle = koerper([(1.45,-6,.1),(3.4,-6,.75),(5.7,-6,1.15),(6.3,-6,.5),(5.4,-6,-1.2),(4.2,-6,-1.9),(2.6,-6,-1.75),(1.5,-6,-.9),
    (1.75,-.5,.1),(5.2,-.1,.7),(5.3,0,.1),(4.5,-.4,-1.35),(2.7,-.6,-1.35),(1.8,-.6,-.7)], .18)
f = smin(f, braue, 1.2); f = smax(f, -hoehle, .30); f = smin(f, nase, .18)
# ---------------------------------------------------------------- Auge und Lider
AC, AR = np.array([3.2, .10, -.42]), 1.62
def kugel(c, r): return np.sqrt((X - c[0]) ** 2 + (Y - c[1]) ** 2 + (Z - c[2]) ** 2) - r
def lid(x): return -.42 + .19 * (x - 3.25)                       # Lidachse steigt nach außen
u_ = (X - 3.2) / 1.62; bog = np.clip(1 - u_ ** 2, 0, 1)
ober = Z - (lid(X) + .26 * bog + .02); unter = (lid(X) - .36 * bog) - Z
schale = smax(kugel(AC, AR + .20), X - 4.85, .15)
f = smin(f, smax(schale, -ober, .05), .10)
f = smin(f, smax(schale, -unter, .05), .10)
f = smax(f, -np.maximum(np.maximum(-ober * -1, -unter * -1) if False else np.maximum(ober, unter), kugel(AC, AR + 1.1)), .04)
sack = smax(kugel(AC + [0, .02, -.25], AR + .30), Z - (lid(X) - .80 * np.sqrt(bog) ), .12)
f = smin(f, smax(smax(sack, -(Z + 1.95), .3), X - 4.7, .3), .22)
# ---------------------------------------------------------------- Lippen und Mundspalt
zm = mz - .052 * X ** 2
lo = koerper([(0,my-.12,mz-.1),(1.3,my+.08,mz-.12),(3.3,-1.0,mz-.2),(0,my+.1,mz-.75),(1.2,my+.3,mz-.75),(0,0,mz-.4),(3,.5,mz-.3)], .10, True)
f = smin(f, lo, .30)
spalt = np.maximum(np.abs(Z - zm) - .085, np.maximum(X - 3.7, Y - (my + .85 + .16 * X ** 2)))
f = smax(f, -spalt, .05)
# Nasenflügel-Unterseite: Nasenloch
loch = koerper([(.55,-4.0,-6.6),(1.5,-3.4,-6.4),(2.0,-2.5,-6.0),(1.0,-2.6,-6.4),(.7,-3.8,-5.5),(1.4,-3.3,-5.2),(1.8,-2.6,-4.9)], .08)
f = smax(f, -loch, .08)
f = smin(f, hals, 1.5); f = smin(f, trapez, 2.4); warze = koerper([(5.8,4.2,-1),(6.2,7.6,-1.5),(5.7,6.2,-5.2),(4.5,8.5,-4),(4,5,-6),(4,8,0)], .3)
f = smin(f, nicker, .5); f = smin(f, warze, .5)
f_kopf = f.copy()
# ---------------------------------------------------------------- Ohr: Umriss aus der Vorlage auf die Ohrebene gelegt
p = K.p; P = K.punkte(p); idx = [K.namen.index(n) for n in ('ohrO', 'ohrH', 'ohrU', 'ohrV', 'ohrVU')]
E = P[idx]; c = E.mean(0); n = np.linalg.svd(E - c)[2][2]; n = n * np.sign(n[0])
from scipy.spatial.transform import Rotation as R
def dreh(Q): return R.from_euler('y', p[2], degrees=True).apply(R.from_euler('x', p[1], degrees=True).apply(R.from_euler('z', -p[0], degrees=True).apply(Q)))
M = dreh(np.eye(3)).T                                              # Kopf -> Kamera (Spalten)
def auf_ebene(uv):
    r = np.array([(uv[0] - K.W / 2) / p[6], 1, (K.H / 2 - uv[1]) / p[6]]); o = np.array([-p[3], -p[5], -p[4]])
    r = M.T @ r; o = M.T @ o; return o + r * ((c - o) @ n) / (r @ n)
e1 = np.cross([0, 0, 1.], n); e1 /= np.linalg.norm(e1); e2 = np.cross(n, e1)
def flach(L): Q = np.array([auf_ebene(q) for q in L]) - c; return np.c_[Q @ e1, Q @ e2]
U = (X - c[0]) * e1[0] + (Y - c[1]) * e1[1] + (Z - c[2]) * e1[2]; V = (X - c[0]) * e2[0] + (Y - c[1]) * e2[1] + (Z - c[2]) * e2[2]
N = (X - c[0]) * n[0] + (Y - c[1]) * n[1] + (Z - c[2]) * n[2]
rand = poly2(U, V, flach([(598,145),(612,116),(648,82),(692,63),(727,54),(787,118),(776,172),(764,222),(735,265),(712,293),(694,299),(656,306),(636,255),(618,200)]))
innen = poly2(U, V, flach([(640,150),(662,112),(694,92),(717,83),(771,121),(764,165),(745,205),(712,240),(690,248),(672,240),(700,205),(728,170),(700,140),(655,140)]))
muschel = poly2(U, V, flach([(636,168),(650,144),(690,148),(725,180),(724,200),(694,222),(684,240),(660,248),(664,225),(681,200),(652,190)]))
ohr = smax(rand, np.abs(N + .25) - .62 , .18)
ohr = smax(ohr, -smax(innen, -(N + .02), .14), .14); ohr = smax(ohr, -smax(muschel, -(N + .52), .14), .14)
f = smin(f, ohr, .22)
# ---------------------------------------------------------------- Netz
f[:, :, 0] = 5
v, t, _, _ = measure.marching_cubes(f, 0, spacing=(D, D, D)); v += [xs[0], ys[0], zs[0]]
# Hälfte spiegeln: Punkte bei x<D/2 auf die Mitte legen
v[v[:, 0] < D * .5 + 1e-4, 0] = 0
w = v * [-1, 1, 1]; V_ = np.r_[v, w]; T_ = np.r_[t, t[:, ::-1] + len(v)]
q, inv = np.unique(np.round(V_, 4), axis=0, return_inverse=True); T_ = inv.ravel()[T_]
T_ = T_[(T_[:, 0] != T_[:, 1]) & (T_[:, 1] != T_[:, 2]) & (T_[:, 0] != T_[:, 2])]
T_ = T_[np.ptp(q[T_][:, :, 0], axis=1) + np.abs(q[T_][:, :, 0]).max(1) > 1e-6]
# ---------------------------------------------------------------- Kerben: Linien der Vorlage auf die Fläche gelegt
import bpy
from mathutils.bvhtree import BVHTree
def glatt(q, T, n):
    import scipy.sparse as sp
    i = np.r_[T[:, 0], T[:, 1], T[:, 2]]; j = np.r_[T[:, 1], T[:, 2], T[:, 0]]; A = sp.coo_matrix((np.ones(len(i)), (i, j)), (len(q),) * 2).tocsr(); A = ((A + A.T) > 0).astype(float); d_ = 1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)
    for a in [.5, -.52] * n: q = q + a * (d_[:, None] * (A @ q) - q)
    return q
q0 = q; q = glatt(q, T_, 6)
w_ohr = np.clip((np.abs(q[:, 0]) - 6.9) / .5, 0, 1)[:, None] * ((q[:, 2] > -5) & (q[:, 2] < 4))[:, None]; q = q * (1 - w_ohr) + glatt(q0, T_, 22) * w_ohr; q[np.abs(q[:, 0]) < 1e-5, 0] = 0
def normalen(q):
    g = np.cross(q[T_[:, 1]] - q[T_[:, 0]], q[T_[:, 2]] - q[T_[:, 0]]); m = np.zeros_like(q)
    for a in range(3): m += np.stack([np.bincount(T_[:, a], g[:, b], len(q)) for b in range(3)], 1)
    return m / np.maximum(np.linalg.norm(m, axis=1), 1e-9)[:, None]
baum = BVHTree.FromPolygons(q.tolist(), T_.tolist()); o_ = M.T @ np.array([-p[3], -p[5], -p[4]]); nn = normalen(q)
if nn[np.argmin(q[:, 1])][1] > 0: T_ = T_[:, ::-1]; nn = -nn
def treffer(uv):
    r_ = M.T @ np.array([(uv[0] - K.W / 2) / p[6], 1, (K.H / 2 - uv[1]) / p[6]]); h = baum.ray_cast(o_.tolist(), r_.tolist()); return None if h[0] is None else np.array(h[0])
def kerbe(L, tief, breit, spiegel=True, wulst=.35):
    global q
    Q = [treffer(np.array(a) * (1 - t) + np.array(b) * t) for a, b in zip(L, L[1:]) for t in np.linspace(0, 1, 40, endpoint=False)]; Q = np.array([h for h in Q if h is not None])
    from scipy.spatial import cKDTree
    n_ = len(Q); st = np.sin(np.pi * np.clip((np.arange(n_) + .6) / n_, 0, 1)) ** .6; B = cKDTree(Q); C = q * [1, 1, 1]
    if spiegel: C = np.abs(C * [1, 0, 0]) + C * [0, 1, 1]
    dd, ii = B.query(C); q = q + nn * (st[ii] * (-tief * np.exp(-(dd / breit) ** 2) + wulst * tief * np.exp(-((dd - 2 * breit) / breit) ** 2)))[:, None]
kerbe([(140,192),(200,172),(245,158),(300,147)], .07, .13, False)
kerbe([(150,148),(190,130),(225,112)], .05, .13, False)
kerbe([(186,195),(192,238),(214,284)], .13, .17, False); kerbe([(224,195),(234,238),(258,280)], .13, .17, False)
kerbe([(424,428),(470,452),(508,474),(538,500)], .11, .22)
kerbe([(362,300),(395,318),(435,324),(464,292)], .07, .14); kerbe([(430,238),(465,222),(500,204)], .10, .13)
# ruhige Flächen unter dem Auge und an der Wange
S_ = np.abs(q * [1, 0, 0]) + q * [0, 1, 1]; import scipy.sparse as sp
ij = np.r_[T_[:, [0, 1]], T_[:, [1, 2]], T_[:, [2, 0]]]; A_ = sp.coo_matrix((np.ones(len(ij)), ij.T), (len(q),) * 2).tocsr(); A_ = ((A_ + A_.T) > 0).astype(float); A_ = sp.diags(1 / np.maximum(np.asarray(A_.sum(1)).ravel(), 1)) @ A_
ru = np.clip(1.6 - np.linalg.norm((S_ - [4.6, -1.0, -3.0]) / [2.3, 2.6, 1.25], axis=1) * 1.25, 0, 1) * np.clip((S_[:, 0] - 2.5) / .5, 0, 1); ru = ru * ru * (3 - 2 * ru)
for _ in range(90): q = q + (ru * .5)[:, None] * (A_ @ q - q)
q[:, 2] += .05 * np.clip(q[:, 0] / 5, -1, 1) * np.exp(-((q[:, 1] + 2) / 3) ** 2)      # leichte Ungleichheit der Gesichtshälften
def winkel_z(P): return np.c_[np.arctan2(np.abs(P[..., 0]), -(P[..., 1] - 4)) * 6, P[..., 2]]
HL = [treffer(a) for a in [(150,48),(250,20),(330,8),(395,4),(412,60),(425,92),(470,97),(522,112),(556,160),(582,205),(584,245)]]
print('Ansatz', [None if h is None else np.round(winkel_z(h[None])[0], 1).tolist() for h in HL])
HP = np.array([winkel_z(h[None])[0] for h in HL if h is not None])
HP = np.r_[[[-1, HP[0, 1] + .1]], HP, [[HP[-1, 0] + 1.3, HP[-1, 1] - .2], [HP[-1, 0] + 1.5, .2], [10.6, .4], [11.4, -.8], [12.2, -3.0], [13.4, -4.9], [20, -5.6], [20, 30], [-1, 30]]]
th = np.arctan2(np.abs(X), -(Y - 4)) * 6; dh = poly2(th, Z, HP)
hf = smax(f_kopf - (.04 + .50 * np.clip(-dh / 1.3, 0, 1) ** .7), dh * .8, .12); hf[:, :, 0] = 5
a, b, _, _ = measure.marching_cubes(hf, 0, spacing=(D, D, D)); a += [xs[0], ys[0], zs[0]]
def ganz(v, t):
    v = v.copy(); v[v[:, 0] < D * .5 + 1e-4, 0] = 0; V2 = np.r_[v, v * [-1, 1, 1]]; T2 = np.r_[t, t[:, ::-1] + len(v)]; k, i = np.unique(np.round(V2, 4), axis=0, return_inverse=True); T2 = i.ravel()[T2]
    return k, T2[(T2[:, 0] != T2[:, 1]) & (T2[:, 1] != T2[:, 2]) & (T2[:, 0] != T2[:, 2]) & (np.abs(k[T2][:, :, 0]).max(1) > 1e-6)]
kv, kt = ganz(a, b); kv = glatt(kv, kt, 8); np.savez('kappe.npz', v=kv, t=kt, HP=HP)
np.savez('kopf.npz', v=q, t=T_, auge=np.r_[AC, AR], M=M, p=p); print('Netz', len(q), len(T_))
