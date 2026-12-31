"""Bemalt den grauen Kopf mit gerichteten Pinselstrichen und setzt Haarmassen, Brauen, Schnurrbart, Augen, Kragen auf. Liest kopf.npz, kappe.npz; schreibt teile.npz."""
import sys, os, numpy as np, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy.spatial import cKDTree
import scipy.sparse as sp
import bpy
from mathutils.bvhtree import BVHTree
import funke_form as F
A = lambda *a: np.array(a, float)
d = np.load('kopf.npz'); V, T, M, p = d['v'], d['t'], d['M'], d['p']; AC, AR = d['auge'][:3], d['auge'][3]; kd_ = np.load('kappe.npz'); W, H = 900, 740
hexf = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
stufe = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a + (b - a) * np.clip(t, 0, 1)[:, None]
norm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def normalen(q, T):
    g = np.cross(q[T[:, 1]] - q[T[:, 0]], q[T[:, 2]] - q[T[:, 0]]); m = np.zeros_like(q)
    for a in range(3): m += np.stack([np.bincount(T[:, a], g[:, b], len(q)) for b in range(3)], 1)
    return norm(m)
def richten(q, T):
    n = normalen(q, T); return (T, n) if ((q - q.mean(0)) * n).sum() > 0 else (T[:, ::-1], -n)
T, N = richten(V, T); baum = BVHTree.FromPolygons(V.tolist(), T.tolist()); o_ = M.T @ np.array([-p[3], -p[5], -p[4]])
def pix(P): Q = P @ M.T; X, Y, Z = Q[:, 0] + p[3], Q[:, 1] + p[5], Q[:, 2] + p[4]; return np.c_[W / 2 + p[6] * X / Y, H / 2 - p[6] * Z / Y]
def treffer(uv):
    r = M.T @ np.array([(uv[0] - W / 2) / p[6], 1, (H / 2 - uv[1]) / p[6]]); h = baum.ray_cast(o_.tolist(), r.tolist()); return None if h[0] is None else np.array(h[0])
def nachbar(T, n):
    i = np.r_[T[:, 0], T[:, 1], T[:, 2]]; j = np.r_[T[:, 1], T[:, 2], T[:, 0]]; B = sp.coo_matrix((np.ones(len(i)), (i, j)), (n, n)).tocsr(); B = ((B + B.T) > 0).astype(float); return sp.diags(1 / np.maximum(np.asarray(B.sum(1)).ravel(), 1)) @ B
def poly(u, v, P):
    P = np.array(P, float); d = np.full(u.shape, 1e9); inn = np.zeros(u.shape, bool)
    for a, b in zip(P, np.roll(P, -1, 0)):
        e = b - a; t = np.clip(((u - a[0]) * e[0] + (v - a[1]) * e[1]) / max(e @ e, 1e-9), 0, 1); d = np.minimum(d, np.hypot(u - a[0] - t * e[0], v - a[1] - t * e[1]))
        inn ^= ((a[1] > v) != (b[1] > v)) & (u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1] + 1e-12) + a[0])
    return np.where(inn, -d, d)
S = np.abs(V * [1, 0, 0]) + V * [0, 1, 1]; x, y, z = S.T; UVs = pix(S); wz = lambda P: np.c_[np.arctan2(np.abs(P[:, 0]), -(P[:, 1] - 4)) * 6, P[:, 2]]
th = wz(S)[:, 0]; rng = np.random.default_rng(4); L = nachbar(T, len(V))
# ---------------------------------------------------------------- Flächenkrümmung: Kanten heller, Vertiefungen wärmer und dunkler
G = V.copy(); 
for _ in range(30): G = L @ G
kr = ((V - G) * N).sum(1); 
for _ in range(3): kr = L @ kr
kr = np.clip(kr / .05, -1, 1)
# ---------------------------------------------------------------- Bereiche
def seg(P, L_):
    m = np.full(len(P), 1e9)
    for a, b in zip(L_, L_[1:]): a, b = A(*a), A(*b); e = b - a; t = np.clip((P - a) @ e / (e @ e), 0, 1); m = np.minimum(m, np.linalg.norm(P - a - t[:, None] * e, axis=1))
    return m
nase = stufe(2.3, 1.2, np.maximum(seg(S, [(0, -3, .5), (0, -4.3, -3), (0, -4.6, -5.8)]), 0) - .25 * np.clip(-z - 3, 0, 2)) * (y < -1.6 + .0 * x) * (z > -6.6)
nase = np.maximum(nase, stufe(1.3, .7, np.linalg.norm((S - A(2.0, -2.4, -4.6)) / A(.9, 1, 1), axis=1)))
auge = stufe(1.35, .75, np.linalg.norm((S - A(3.3, -1.2, -.5)) / A(1.75, 2.0, 1.1), axis=1))
ohr = stufe(6.7, 7.2, x) * stufe(-5.2, -4.6, z) * stufe(4, 3, z)
stirn = stufe(1.0, 2.6, z) * stufe(1.0, -.6, y); schl = stufe(4.6, 6.0, x) * stufe(-2, 0, z)
wange = stufe(2.4, 1.0, np.linalg.norm((S - A(4.6, -1.2, -3.0)) / A(1.2, 1.3, 1), axis=1))
BP = [(603, 200), (590, 235), (578, 290), (556, 330), (537, 372), (540, 430), (532, 470), (470, 452), (420, 440)]; BQ = np.array([wz(h[None])[0] for h in map(treffer, BP) if h is not None])
BPOL = np.r_[BQ, [[0, -5.5], [-2, -5.5], [-2, -14.5], [12, -13], [13.5, -8.5], [12.0, -3.5], [11, -1], [BQ[0, 0] + 1, BQ[0, 1]]]]; dB = poly(th, z, BPOL)
bart = stufe(.45, -.55, dB) * (1 - nase) * (1 - ohr); hals = stufe(-7, -11, z) * stufe(1, 3, y); lipR = np.exp(-(((z - (-7.78 - .055 * x ** 2)) / .27) ** 2)) * stufe(3.5, 2.6, x) * (y < 0)
# ---------------------------------------------------------------- Farbfeld (lokale Farbe, kein gerichteter Schatten)
def feld(jit=0):
    c = np.broadcast_to(hexf('cfa07f'), V.shape).copy()
    c = mix(c, hexf('d3ad88'), stirn * .85); c = mix(c, hexf('ae8a6c'), schl * .75); c = mix(c, hexf('c98a6c'), wange * .75)
    c = mix(c, hexf('be7a60'), nase * .85); c = mix(c, hexf('b4604a'), nase * stufe(-3.8, -5.6, z) * .45)
    ruecken = nase * stufe(.95, .62, x) * stufe(-6.3, -5.9, z); c = mix(c, hexf('d9a383'), ruecken * .65); c = mix(c, hexf('a9634c'), nase * (1 - stufe(.95, .62, x)) * stufe(2.8, 2.2, x) * .35); c = mix(c, hexf('98604f'), auge * .75); c = mix(c, hexf('c4775f'), ohr * .8); c = mix(c, hexf('a8513f'), ohr * stufe(.2, -.6, kr) * .5)
    c = mix(c, hexf('b98768'), hals * .7)
    c = mix(c, hexf('6f5a4c'), bart * .94); c = mix(c, hexf('54433a'), bart * stufe(-.6, -2.4, dB) * .5); c = mix(c, hexf('4a3a31'), bart * stufe(-3.4, -.6, z) * stufe(1.5, 3, y) * .6)
    c = mix(c, hexf('a86a5c'), lipR * .85)
    c = c * (1 - .24 * np.clip(-kr, 0, 1))[:, None] * (1 - np.clip(-kr, 0, 1)[:, None] * A(0, .10, .13)); return mix(c, hexf('f0cfa8'), np.clip(kr, 0, 1) * (1 - bart * .7) * .18)
B = feld(); C = B.copy()
# Strichrichtung nach der Anatomie
R_ = np.broadcast_to(A(1., 0, .12), V.shape).copy(); sx = np.where(V[:, 0] < 0, -1, 1)
def ri(m, v): global R_; R_ = mix(R_, v if np.ndim(v) > 1 else np.broadcast_to(v, V.shape), m)
ri(schl, A(.1, 1, .25)); ri(wange, A(.7, .5, .55)); ri(stufe(-2.5, -5, z), A(.35, .3, -.9)); ri(nase, A(.12, -.35, -1)); ri(hals, A(.1, .3, -1.))
r = S - AC; ri(auge, np.c_[-r[:, 2], 0 * x, r[:, 0]]); ri(bart, A(.25, .30, -.92)); R_[:, 0] *= sx
R_ = norm(R_ - N * (R_ * N).sum(1, keepdims=True)); K = cKDTree(V); fl = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1)
def striche(n, lang, breit, deck, wo=None, farbe=None, streu=.05, warm=.03, wink=.25):
    """n Pinselstriche: jeder nimmt die Farbe seiner Mitte auf und zieht sie in Wuchs- oder Flächenrichtung weiter."""
    global C
    g = fl * (wo[T].mean(1) if wo is not None else 1); i = T[rng.choice(len(T), n, p=g / g.sum()), 0]
    for j in i:
        l, b = lang * rng.uniform(.55, 1.4), breit * rng.uniform(.6, 1.4); k = np.array(K.query_ball_point(V[j], l + b)); k = k[(N[k] @ N[j]) > .55]
        a = rng.normal(0, wink); t = R_[j] * np.cos(a) + np.cross(N[j], R_[j]) * np.sin(a); q = np.cross(N[j], t); D = V[k] - V[j]; u, v = D @ t / l, D @ q / b
        v = v + .35 * rng.normal() * u * u; kante = .22 * np.sin(v * 9 + j) + .14 * np.sin(v * 23 + 2 * j)          # Borstenenden
        m = stufe(1, .72, np.abs(v)) * stufe(1, .8, np.abs(u) + np.where(u > 0, kante, kante * .4)) * deck * rng.uniform(.6, 1)
        c = (C[j] * .4 + B[j] * .6 if farbe is None else farbe(j)) * (1 + rng.normal(0, streu)) + A(1, .1, -.8) * rng.normal(0, warm); C[k] = mix(C[k], c, m)
t0 = time.time(); vorn = stufe(9, 4, y) * stufe(-15, -13, z); mitte = 1 - .9 * auge
striche(1500, 1.15, .36, .55, vorn * mitte, streu=.085, warm=.024); striche(2600, .62, .17, .45, vorn, streu=.085, warm=.026)
striche(260, .42, .13, .5, (auge + nase * .4) * vorn, streu=.08, warm=.03, wink=.12)
C = mix(C, B, .10 * np.ones(len(V)))
# Bart: Gruppen kurzer Striche mit ruhigen Flächen dazwischen
grp = stufe(.05, .45, F.rausch(V, .55, 3)); striche(2200, .42, .055, .50, bart ** 2 * vorn * (.08 + grp), farbe=lambda j: B[j] * .72, streu=.12, warm=.01, wink=.22)
striche(700, .40, .06, .40, bart ** 2 * vorn * (.1 + grp), farbe=lambda j: B[j] * 1.22, streu=.1, warm=.02, wink=.2)
striche(420, .36, .05, .55, stufe(.6, .1, np.abs(dB)) * stufe(1, 0, z) * vorn * (1 - nase), farbe=lambda j: hexf('5a473c'), streu=.12, warm=.01)
dH = poly(th, z, kd_['HP']); striche(500, .45, .06, .6, stufe(.38, .1, np.abs(dH)) * (z > -1) * (1 - ohr), farbe=lambda j: hexf('4a3529'), streu=.12, warm=.01, wink=.3)
# gemalte Linien und kleine Akzente aus der Vorlage
def linie(P, br, col, deck, spiegel=True):
    global C
    Q = [treffer(np.array(a) * (1 - t) + np.array(b) * t) for a, b in zip(P, P[1:]) for t in np.linspace(0, 1, 16, endpoint=False)]; Q = np.array([h for h in Q if h is not None]); k = cKDTree(Q); dd, ii = k.query(S if spiegel else V)
    C = mix(C, hexf(col), np.exp(-(dd / (br * (.35 + .65 * np.sin(np.pi * (ii + .5) / len(Q))))) ** 2) * deck)
linie([(140, 192), (200, 172), (245, 158), (300, 147)], .06, '9a6650', .7, False); linie([(150, 148), (190, 130), (225, 112)], .05, '9a6650', .5, False)
for s_ in (((186, 195), (192, 238), (214, 284)), ((224, 195), (234, 238), (258, 280))): linie(s_, .08, '9c5f4a', .55, False)
linie([(424, 428), (470, 452), (508, 474)], .10, '8a5443', .6); linie([(368, 300), (398, 318), (435, 322), (462, 292)], .08, '84493c', .55); linie([(430, 236), (465, 222), (500, 204)], .10, '6d3b31', .7)
linie([(255, 330), (275, 400), (300, 480), (308, 520)], .16, 'dfa07f', .40, False)
for _ in range(16):                                                                                  # wenige Sommersprossen und Funkenmale
    h = treffer((rng.uniform(290, 480), rng.uniform(320, 430))); e = np.linalg.norm(V - h, axis=1); C = mix(C, hexf('8f5442'), stufe(1, .5, e / rng.uniform(.05, .10)) * .45)
nb = treffer((470, 345)); e = np.linalg.norm((V - nb) / A(1.0, 1, .45), axis=1); C = mix(C, hexf('c97a66'), stufe(.8, .5, e + .12 * F.rausch(V, 3., 2)) * .45)     # kleine Brandnarbe
russ = stufe(.15, .6, F.rausch(V * A(1, 1, .5), .8, 11)) * stufe(1.5, .4, np.linalg.norm(V - A(-5.3, -1.2, -2.2), axis=1)); C = mix(C, hexf('4a3a34'), russ * .55)
liR = np.linalg.norm(S - AC, axis=1) < AR + .30; o_l = liR & (y < 0); C[o_l] = mix(C[o_l], hexf('6b3c33'), .55 * stufe(-.15, .15, z[o_l] + .42)); 
sp_ = np.abs(z - (-7.30 - .052 * x ** 2)) < .12; C[sp_ & (x < 3.8) & (y < 0) & (kr < -.1)] = hexf('3a1f1b')
print('Striche', round(time.time() - t0)); TE = {}
def teil(n, v, t, c, mat): TE[n + '|v'], TE[n + '|t'], TE[n + '|c'], TE[n + '|m'] = v, t, np.clip(c, 0, 1), mat
# ---------------------------------------------------------------- Brauen und Schnurrbart: aus der Kopffläche herausgezogene, zusammenhängende Massen
def masse(name, P, dick, wo, ricc, ton, hell, glanzv, rund=.5, zahn=.09, dicht=7):
    uv = UVs / 38.; P = np.array(P) / 38.; a = norm(A(*ricc)); la, lq = uv @ a, uv @ A(-a[1], a[0])
    dd = poly(uv[:, 0], uv[:, 1], P) + zahn * (F.rausch(np.c_[lq * dicht, la * .8, 0 * la], 1., 5) * .6 + F.rausch(np.c_[lq * 16, la * .8, 0 * la], 1., 6) * .7)
    global R_, C
    v3 = (M.T @ A(ricc[0], 0, -ricc[1]))[None] * np.c_[sx, 0 * sx + 1, 0 * sx + 1]; alt = R_.copy(); R_ = norm(v3 - N * (v3 * N).sum(1, keepdims=True)); hf_ = hexf(ton)
    striche(750, .34, .045, .7, stufe(.30, .04, np.abs(dd)) * wo * (nase < .5), farbe=lambda j: hf_ * 1.15, streu=.14, warm=.008, wink=.22); R_ = alt
    ein = (dd < 0) & wo; f = ein[T].all(1); idx, inv = np.unique(T[f], return_inverse=True); t = inv.reshape(-1, 3); v, n = V[idx], N[idx].copy(); Ln = nachbar(t, len(idx))
    for _ in range(25): n = norm(Ln @ n)
    e = -dd[idx]; r1 = F.rausch(np.c_[lq * dicht * .8, la * .55, 0 * la], 1., 8)[idx]; r2 = F.rausch(np.c_[lq * dicht * 2.2, la * .9, 0 * la], 1., 9)[idx]
    h = dick * np.clip(e / rund, 0, 1) ** .55 * (1 + .16 * r1 + .07 * r2) + .015; v = v + n * h[:, None]
    for _ in range(3): v = v * .5 + .5 * (Ln @ v)
    c = np.broadcast_to(hexf(ton), v.shape) * (1 + .22 * r1)[:, None]; c = mix(c, hexf(hell), stufe(.12, .5, r2 * .6 + r1 * .5) * glanzv); c = mix(c, hexf(ton) * .5, stufe(.0, -.5, r1) * .6); teil(name, v, t, c, 'braue')
masse('braue', [(243, 246), (262, 240), (300, 226), (340, 196), (375, 178), (408, 164), (432, 172), (470, 188), (440, 200), (400, 219), (350, 240), (310, 262), (282, 282), (262, 284), (250, 268)], .34, (z > -.6) & (y < .5) & (z < 4), (.55, -.84), '2c1e19', '5c4333', .55)
masse('schnurrbart', [(296, 535), (345, 508), (372, 480), (402, 458), (440, 446), (482, 455), (512, 474), (538, 494), (546, 512), (520, 528), (490, 530), (455, 536), (420, 548), (385, 563), (345, 584), (310, 604), (262, 616), (270, 535)], .85,
      (z < -5.3) & (z > -8.0) & (y > -3.7) & (nase < .75), (.62, .78), '2b1d18', '5e4433', .55, rund=.9)
teil('haut', V, T, C, 'haut')
# ---------------------------------------------------------------- Haare: Grundform plus wenige große Partien
kt, kn = richten(kd_['v'], kd_['t']); kv = kd_['v']; mk = A(0, 4.5, 3.0); kb = BVHTree.FromPolygons(kv.tolist(), kt.tolist())
def haarfarbe(u, q, saat, gl=.42, grau=0., ansatz=1.):
    s1 = F.rausch(np.c_[q * 5 + saat, u * 1.6, 0 * u], 1., 5); s2 = F.rausch(np.c_[q * 14 + saat, u * 2.6, 0 * u], 1., 8); c = np.broadcast_to(hexf('35231b'), (len(u), 3)) * (1 - .35 * ansatz * stufe(.3, 0, u))[:, None]
    c = mix(c, hexf('1d120e'), stufe(-.05, -.4, s1) * .8); c = mix(c, hexf('5a3d2c'), stufe(.05, .4, s1) * .75); c = mix(c, hexf('8a6348'), np.exp(-((u - gl - .06 * np.sin(q * 5 + saat)) / .13) ** 2) * stufe(-.15, .3, s2) * .75)
    return mix(c, hexf('7b7066'), grau * stufe(-.35, .25, s1 * .6 + s2 * .5) * .75)
az = np.arctan2(kv[:, 0], -(kv[:, 1] - 4)); rr = np.hypot(kv[:, 1] - 5, kv[:, 2] + 13)
kc = haarfarbe(np.clip((kv[:, 1] + 3) / 12, 0, 1), rr * .62, 3., gl=.55, grau=stufe(4.6, 5.8, np.abs(kv[:, 0])) * stufe(5.5, 2.5, kv[:, 2]) * stufe(7, 2.5, kv[:, 1]), ansatz=0); teil('kappe', kv, kt, kc, 'haar')
def pol(a, h, auf):
    a, h = np.radians([a, h]); r = A(np.sin(a) * np.cos(h), -np.cos(a) * np.cos(h), np.sin(h)); q = kb.ray_cast((mk + r * 30).tolist(), (-r).tolist()); g = baum.ray_cast((mk + r * 30).tolist(), (-r).tolist()); w_ = [np.array(e[0]) for e in (q, g) if e[0] is not None]; return max(w_, key=lambda e: (e - mk) @ r) + r * auf
def partie(name, pts, br, dick, saat, spitze=1.9, rillen=2.4, grau=0., gl=.42):
    C_ = F.kurve([pol(*q) for q in pts], 90); n, k = len(C_), 72; u = np.linspace(0, 1, n); tg = norm(np.gradient(C_, axis=0)); aus = C_ - mk; No = norm(aus - tg * (aus * tg).sum(1, keepdims=True)); Bi = np.cross(tg, No)
    b = br * (.30 + .70 * stufe(0, .26, u)) * np.clip(1 - np.clip((u - .3) / .7, 0, 1) ** spitze, .015, 1); dk = dick * (.35 + .65 * stufe(0, .2, u)) * np.clip(1 - np.clip((u - .45) / .55, 0, 1) ** 1.6, .03, 1)
    ph = 2 * np.pi * np.arange(k) / k; xx, yy = np.cos(ph), np.sin(ph); fu = 1.08 - .30 * np.abs(np.sin(xx[None] * rillen * 1.6 + saat + u[:, None] * 1.8)) ** .5; hh = np.where(yy > 0, np.abs(yy) ** .75 * fu * (1 + .25 * xx), .3 * yy)
    P = C_[:, None] + Bi[:, None] * (xx[None] * b[:, None])[..., None] + No[:, None] * (hh * dk[:, None])[..., None]; I = np.arange(n * k).reshape(n, k); J = np.roll(I, -1, 1); q = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; P = P.reshape(-1, 3); X = P[t]
    if (np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]) * (X.mean(1) - C_[t[:, 0] // k])).sum() < 0: t = t[:, ::-1]
    teil(name, P, t, haarfarbe(np.repeat(u, k), np.tile(xx, n), saat, gl, grau), 'haar')
partie('h1', [(26, 30, -.5), (16, 46, 1.0), (-14, 60, 1.5), (-70, 62, 1.2), (-130, 48, .2)], 2.7, 1.7, 1)
partie('h2', [(2, 32, -.5), (-10, 47, 1.3), (-46, 55, 1.5), (-92, 47, 1.0), (-128, 32, .1)], 2.6, 1.7, 2)
partie('h3', [(-26, 31, -.5), (-40, 44, .9), (-68, 43, 1.0), (-100, 33, .7), (-128, 18, .0)], 2.3, 1.3, 3, grau=.15)
partie('h4', [(44, 28, -.5), (40, 47, .9), (18, 68, 1.4), (-60, 82, 1.2), (-150, 62, .2)], 2.8, 1.5, 4)
partie('h5', [(62, 31, -.5), (80, 52, .6), (130, 60, .8), (180, 48, .5), (-150, 34, .0)], 2.9, 1.1, 5)
partie('h6', [(20, 64, .4), (70, 76, .9), (160, 70, .9), (-160, 48, .4), (-150, 22, .0)], 3.0, 1.1, 6)
partie('s1', [(20, 46, 1.0), (10, 38, 1.5), (5, 27, .8), (3, 17, .5), (6, 7, .35)], .62, .34, 7, spitze=1.3)
partie('s2', [(2, 46, 1.6), (-14, 40, 1.9), (-26, 29, 1.3), (-32, 18, .9), (-31, 8, .6)], .95, .5, 8, spitze=1.3)
partie('s3', [(30, 44, 1.0), (25, 35, 1.3), (22, 25, .7), (24, 16, .4)], .4, .25, 9, spitze=1.3)
# ---------------------------------------------------------------- Augen
for s in (1, -1):
    n1, n2 = 96, 200; a, b = np.meshgrid(np.linspace(0, np.pi, n1), np.linspace(0, 2 * np.pi, n2, endpoint=False), indexing='ij'); bl = norm(A(s * -.02 + .10, -1, -.06)); e1 = norm(np.cross(bl, A(0, 0, 1))); e2 = np.cross(e1, bl)
    D = np.cos(a)[..., None] * bl + np.sin(a)[..., None] * (np.cos(b)[..., None] * e1 + np.sin(b)[..., None] * e2); P = (AC * [s, 1, 1] + D * AR * (1 + .015 * stufe(.45, .2, a))[..., None]).reshape(-1, 3); w, b = a.ravel(), b.ravel()
    c = np.broadcast_to(hexf('d9c8b6'), P.shape).copy(); c = mix(c, hexf('b98a78'), stufe(.5, 1.1, w) * .7); ir = stufe(.455, .425, w); strahl = .5 + .5 * F.rausch(np.c_[np.cos(b) * 5, np.sin(b) * 5, w * 3], 1., 3)
    i_ = mix(np.broadcast_to(hexf('316468'), P.shape), hexf('78a8a2'), stufe(.1, -1, np.sin(b)) * .75 * strahl + .15); i_ = mix(i_, hexf('123338'), stufe(.36, .43, w)); c = mix(c, i_, ir); c = mix(c, hexf('0c0a0b'), stufe(.185, .165, w))
    zz = P[:, 2] - AC[2]; c = c * (1 - .6 * stufe(-.05, .30, zz))[:, None]; I = np.arange(n1 * n2).reshape(n1, n2); J = np.roll(I, -1, 1); q = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; t, _ = richten(P, t); teil('auge%d' % s, P, t, c, 'auge')
# Kragen: schwerer Stoff, hochgestellt und umgeschlagen, vorn offen
def stoff(P, dicke, saat, base, name, geschl=False):
    n, k = P.shape[:2]; I = np.arange(n * k).reshape(n, k); q = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; v = P.reshape(-1, 3); nn = normalen(v, t)
    a, b = v + nn * dicke / 2, v - nn * dicke / 2; o = n * k; ra = np.r_[I[0], I[1:, -1], I[-1, -2::-1], I[-2:0:-1, 0]]; rb = np.roll(ra, -1); T_ = np.r_[t, t[:, ::-1] + o, np.c_[ra, rb, rb + o], np.c_[ra, rb + o, ra + o]]; vv = np.r_[a, b]; Lk = nachbar(T_, len(vv))
    for _ in range(4): vv = .5 * vv + .5 * (Lk @ vv)
    uu, ww = np.meshgrid(np.arange(k) / k, np.arange(n) / n); uu, ww = np.tile(uu.ravel(), 2), np.tile(ww.ravel(), 2)
    r1 = F.rausch(np.c_[uu * 9, ww * 2.2, 0 * uu + saat], 1., 3); r2 = F.rausch(np.c_[uu * 60, ww * 5, 0 * uu + saat], 1., 4); c = hexf(base) * (1 + .13 * r1 + .07 * r2)[:, None]; c = mix(c, hexf('7a4a35'), stufe(.2, .6, F.rausch(vv, .5, 6)) * .45); c = mix(c, hexf('6f7468'), stufe(.35, .7, F.rausch(vv, .4, 16)) * .3)
    rand = np.minimum(np.minimum(uu, 1 - uu) * 3, np.minimum(ww, 1 - ww)); c = mix(c, hexf('e6a071'), stufe(.045, .01, rand) * .55); c = mix(c, hexf('7d3e22'), np.exp(-((rand - .075) / .012) ** 2) * .55); teil(name, vv, T_, c, 'stoff')
ph = np.radians(np.linspace(28, 332, 180)); n = 64; Pk = np.zeros((n, len(ph), 3)); vor = np.cos(ph) * .5 + .5                    # 1 vorn, 0 hinten
prof = F.kurve([A(0, 0, 0), A(.25, 2.4, 0), A(.7, 4.4, 0), A(1.5, 4.9, 0), A(2.4, 3.9, 0), A(3.2, 1.8, 0), A(3.7, -.4, 0)], n)
for i in range(n):
    o, h = prof[i, 0], prof[i, 1]; t_ = o / 3.7; zug = lambda m, b, s, e: np.exp(-((ph - np.radians(m) - s * t_) / b) ** 2) * e * np.sin(np.pi * np.clip(t_ * 1.1, 0, 1)) ** .7; falte = .16 * np.sin(ph * 5 + 1.3 + h * .5) * t_ - zug(62, .10, .25, .75) + zug(76, .13, .22, .55) - zug(118, .11, -.30, .70) + zug(134, .14, -.28, .45) - zug(205, .13, .30, .65) - zug(262, .10, -.22, .70) + zug(247, .13, -.24, .50) - zug(310, .09, -.20, .55); r = 1 + 0 * ph
    Pk[i] = np.c_[(6.7 + o + falte) * np.sin(ph), 6.0 - (7.0 + o * 1.0 + falte) * np.cos(ph), -14.2 - 3.4 * vor ** 1.3 + h * (1 - .22 * vor) + .15 * np.sin(ph * 3) + .45 * falte]
stoff(Pk, .42, 1, 'a9603a', 'kragen')
ph = np.linspace(0, 2 * np.pi, 160); n = 50; Pj = np.zeros((n, len(ph), 3))
for i, s in enumerate(np.linspace(0, 1, n)): Pj[i] = np.c_[(8.4 + 11 * s ** .8) * np.sin(ph), 6.5 - (8.4 + 4.5 * s ** .8) * np.cos(ph), -17.4 - 2.4 * (np.cos(ph) * .5 + .5) - 9 * s ** 1.9 + .2 * np.sin(ph * 7 + s * 5) * s]
stoff(Pj, .4, 2, '9a5735', 'jacke')
n = 30; Ph = np.zeros((n, len(ph), 3))
for i, s in enumerate(np.linspace(0, 1, n)): Ph[i] = np.c_[(5.6 + 3 * s) * np.sin(ph), 6.8 - (5.4 + 3.2 * s) * np.cos(ph), -16.2 - 1.8 * (np.cos(ph) * .5 + .5) - 4 * s]
stoff(Ph, .3, 3, '33363b', 'hemd')
np.savez('teile.npz', **TE); print('Teile', len(TE) // 4, sum(len(TE[k]) for k in TE if k.endswith('|t')))
