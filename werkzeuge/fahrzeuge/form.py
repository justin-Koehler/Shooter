# Building kit for painted vehicles. A surface maps parameters (u, v) to space; blech() lays a polygon on it as a sheet of metal with
# a painted, lighter bevel and a dark skirt, so every gap between two panels is a real one. Front +x, y up, right-hand side +z, metres.
import json, math, os, random
import numpy as np, shapely, shapely.affinity as aff
from shapely.geometry import Polygon, MultiPolygon, box, Point
from shapely.ops import unary_union

# surfaces, read by quelle/fahrzeuge.js
LACK, METALL, GUMMI, GLAS, LAMPE, BREMSE, LEUCHT, STOFF, PLASTIK, BLAUROT, BLAUBLAU, BLINKER, KERAMIK, INNENLICHT, SENSOR, MATT, SCHILD, SCHATTEN = range(18)
STUFE = 0   # level of detail that is being built

def hexf(h):
    h = h.lstrip('#'); c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
PAINT = 'lack'   # body paint: grey here, coloured per vehicle by the tint

class Netz:
    def __init__(s): s.P, s.N, s.C, s.S, s.I, s.n, s.m, s.teil, s.r = [], [], [], [], [], 0, [np.eye(4)], [], random.Random(5)
    def an(s, m, fn): s.m.append(s.m[-1] @ m); fn(); s.m.pop()
    def dazu(s, P, N, I, farbe, stoff, ton=1., rand=0., tint=None):   # farbe: hex or PAINT, ton: brightness per point, rand: wear per point
        P, N, I = np.asarray(P, float).reshape(-1, 3), np.asarray(N, float).reshape(-1, 3), np.asarray(I, int).reshape(-1, 3)
        if not len(I): return
        m = s.m[-1]; Q = P @ m[:3, :3].T + m[:3, 3]; M = N @ np.linalg.inv(m[:3, :3]); M /= np.maximum(np.linalg.norm(M, axis=1, keepdims=True), 1e-9)
        n = len(P); t = 1. if farbe == PAINT else 0.; c = np.full(3, .6667) if farbe == PAINT else (hexf(farbe) if isinstance(farbe, str) else np.asarray(farbe))
        c = np.clip(np.outer(np.broadcast_to(ton, n), c) if np.ndim(c) == 1 else c * np.reshape(np.broadcast_to(ton, n), (-1, 1)), 0, 1)
        a, b, d = Q[I[:, 0]], Q[I[:, 1]], Q[I[:, 2]]; g = np.cross(b - a, d - a); fl = (g * (M[I[:, 0]] + M[I[:, 1]] + M[I[:, 2]])).sum(1) < 0; I = I.copy(); I[fl] = I[fl][:, ::-1]
        I = I[np.linalg.norm(g, axis=1) > 1e-9]
        s.P.append(Q); s.N.append(M); s.C.append(np.c_[c, np.full(n, t)]); s.S.append(np.c_[np.full(n, float(stoff)), np.broadcast_to(rand, n)]); s.I.append(I + s.n); s.n += n
    def fertig(s):
        P, N, C, S, I = map(np.concatenate, (s.P, s.N, s.C, s.S, s.I)); K = np.round(np.c_[P * 2e3, N * 60, C * 250, S * 20]).astype(np.int64)
        _, i, inv = np.unique(K, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); o = np.argsort(i); r = np.empty_like(o); r[o] = np.arange(len(o)); i = i[o]; I = r[inv[I]]
        I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]; return P[i], N[i], C[i], S[i], I

def lage(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1):
    a, b, c = np.eye(4), np.eye(4), np.eye(4); k, q = math.cos, math.sin
    a[1:3, 1:3] = [[k(rx), -q(rx)], [q(rx), k(rx)]]; b[0, 0] = b[2, 2] = k(ry); b[0, 2] = q(ry); b[2, 0] = -q(ry); c[:2, :2] = [[k(rz), -q(rz)], [q(rz), k(rz)]]
    m = b @ c @ a; m[:3, :3] *= s; m[:3, 3] = [x, y, z]; return m
SPIEGEL = np.diag([1., 1., -1., 1.])

# ---- surfaces
class Flaeche:
    ul, vl = [], []
    def P(s, u, v): raise NotImplementedError
    def aussen(s, P, u, v): raise NotImplementedError   # rough outward direction
    def ableitung(s, u, v):
        e = s.eps; a = (s.P(u + e[0], v) - s.P(u - e[0], v)) / (2 * e[0]); b = (s.P(u, v + e[1]) - s.P(u, v - e[1])) / (2 * e[1]); n = np.cross(a, b); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
        vz = np.sign((n * s.aussen(s.P(u, v), u, v)).sum(1)); vz[vz == 0] = 1; return a, b, n * vz[:, None], vz

class Ebene(Flaeche):   # flat: o + u*a + v*b, normal a x b
    eps = (1e-3, 1e-3)
    def __init__(s, o, a, b, ul=(), vl=()): s.o, s.a, s.b = (np.array(q, float) for q in (o, a, b)); s.ul, s.vl = list(ul), list(vl)
    def P(s, u, v): return s.o + np.outer(u, s.a) + np.outer(v, s.b)
    def aussen(s, P, u, v): return np.broadcast_to(np.cross(s.a, s.b), P.shape)

class Decke(Flaeche):   # height over (x, z)
    eps = (1e-3, 1e-3)
    def __init__(s, H, ul=(), vl=(), vz=1): s.H, s.ul, s.vl, s.vz = H, list(ul), list(vl), vz
    def P(s, u, v): u, v = np.asarray(u, float), np.asarray(v, float); return np.c_[u, s.H(u, v), v]
    def aussen(s, P, u, v): return np.broadcast_to([0., s.vz, 0.], P.shape)

class Dreh(Flaeche):   # turned round the z axis: (angle, position along the profile [(r, z)...]), front +z
    eps = (1e-3, 1e-3)
    def __init__(s, profil, seiten, vl=None): s.p = np.array(profil, float); s.ul = [i / seiten * 2 * math.pi for i in range(-seiten, 2 * seiten + 1)]; s.vl = list(range(len(profil))) if vl is None else vl; s.tab = np.arange(len(s.p))
    def P(s, u, v): r, z = np.interp(v, s.tab, s.p[:, 0]), np.interp(v, s.tab, s.p[:, 1]); return np.c_[np.cos(u) * r, np.sin(u) * r, z]
    def aussen(s, P, u, v): return np.c_[np.cos(u) * .02, np.sin(u) * .02, np.ones(len(P))]

class Umriss:   # half plan outline by t: 0..1 rear, 1..2 corner, 2..3 side, 3..4 corner, 4..5 front
    def __init__(s, xr, xf, wr, wf, wm=0., br=.1, bf=.1, rr=.2, rf=.2): s.__dict__.update(xr=xr, xf=xf, wr=wr, wf=wf, wm=wm, br=br, bf=bf, rr=rr, rf=rf)
    def __call__(s, t):
        t = np.asarray(t, float); X = np.zeros_like(t); Z = np.zeros_like(t); a, b = s.xr + s.br, s.xf - s.bf
        sk = lambda x: (x - a) / (b - a); zs = lambda x: s.wr + (s.wf - s.wr) * sk(x) + s.wm * 4 * sk(x) * (1 - sk(x))
        def ecke(k, p, q, c): return (1 - k) ** 2 * p[0] + 2 * k * (1 - k) * c[0] + k * k * q[0], (1 - k) ** 2 * p[1] + 2 * k * (1 - k) * c[1] + k * k * q[1]
        zr, zf = s.wr - s.rr, s.wf - s.rf; xr = lambda z: s.xr + s.br * (z / s.wr) ** 2; xf = lambda z: s.xf - s.bf * (z / s.wf) ** 2
        m = t < 1; Z[m] = zr * t[m]; X[m] = xr(Z[m])
        m = (t >= 1) & (t < 2); X[m], Z[m] = ecke(t[m] - 1, (xr(zr), zr), (a + s.rr, zs(a + s.rr)), (xr(s.wr - s.rr * .1), zs(a) - 0.0))
        m = (t >= 2) & (t < 3); X[m] = a + s.rr + (t[m] - 2) * (b - s.rf - a - s.rr); Z[m] = zs(X[m])
        m = (t >= 3) & (t < 4); X[m], Z[m] = ecke(t[m] - 3, (b - s.rf, zs(b - s.rf)), (xf(zf), zf), (xf(s.wf - s.rf * .1), zs(b) - 0.0))
        m = t >= 4; Z[m] = zf * (5 - t[m]); X[m] = xf(Z[m]); return X, Z

class Band(Flaeche):   # wall round the vehicle between two outlines, h 0..1, rounded over to the deck h 1..2 with radius R
    eps = (2e-3, 2e-3)
    def __init__(s, unten, oben, y0, H, R=.06, bauch=None, beule=None, t=((1, 4, 6, 4, 2), (1, 2, 3, 2, 1), (1, 1, 1, 1, 1)), h=((0, .25, .5, .75, 1, 1.33, 1.66, 2), (0, .5, 1, 2), (0, 1, 2)), y1=None):
        s.a, s.b, s.y0, s.H, s.R, s.bauch, s.beule, s.y1 = unten, oben, y0, H, R, bauch, beule, y1; k = t[STUFE]; L = [i + j / k[i] for i in range(5) for j in range(k[i])] + [5.]
        L = L + [10 - q for q in L[::-1][1:]]; s.ul = [q - 10 for q in L] + L[1:] + [q + 10 for q in L[1:]]; s.hl = s.vl = list(h[STUFE])
    def eben(s, t, k):   # plan position at share k between the outlines, without the belly
        t = np.mod(np.asarray(t, float), 10); g = t > 5; t = np.where(g, 10 - t, t); (ax, az), (bx, bz) = s.a(t), s.b(t); return ax + (bx - ax) * k, (az + (bz - az) * k) * np.where(g, -1, 1)
    def wand(s, t, h):   # h <= 1
        x, z = s.eben(t, h); e = 2e-3; x1, z1 = s.eben(t + e, h); x0, z0 = s.eben(t - e, h); nx, nz = z1 - z0, -(x1 - x0); l = np.hypot(nx, nz) + 1e-12; nx, nz = nx / l, nz / l; w = np.where(nx * 0 + z * nz + (x - (s.a.xr + s.a.xf) / 2) * nx * .2 < 0, -1, 1); nx, nz = nx * w, nz * w
        y0 = s.y0(x, z) if callable(s.y0) else s.y0; ex, ez = s.eben(t, 1.); y1 = s.H(ex - nx * s.R, ez - nz * s.R) - s.R * .92 if s.y1 is None else s.y1; y = y0 + (y1 - y0) * h
        o = (s.bauch(h) if s.bauch else 0) + (s.beule(x, y, np.abs(z)) if s.beule else 0); return np.c_[x + nx * o, y, z + nz * o], nx, nz
    def P(s, t, h):
        t, h = np.broadcast_arrays(np.asarray(t, float), np.asarray(h, float)); w = np.minimum(h, 1); p, nx, nz = s.wand(t, w); m = h > 1
        if m.any():
            q, _, _ = s.wand(t[m], w[m] - .02); d = p[m] - q; einw = -(d[:, 0] * nx[m] + d[:, 2] * nz[m]); f = np.arctan2(einw, d[:, 1]).clip(0, 1.4); a = f + (h[m] - 1) * (math.pi / 2 - f); k = s.R * (np.cos(f) - np.cos(a)); p[m, 0] -= nx[m] * k; p[m, 2] -= nz[m] * k; ziel = p[m, 1] + s.R * (np.sin(a) - np.sin(f))
            if s.y1 is None: x2 = p[m, 0]; hoch = s.H(p[m, 0], p[m, 2]); ziel = ziel + (hoch - (p[m, 1] + s.R * (1 - np.sin(f)))) * (h[m] - 1) ** 2   # meets the deck exactly
            p[m, 1] = ziel
        return p
    def aussen(s, P, u, v): x, z = s.eben(u, .5); _, nx, nz = s.wand(np.asarray(u, float), np.minimum(np.asarray(v, float), 1)); return np.c_[nx, np.maximum(np.asarray(v, float) - 1, 0) * 1.5 + .001, nz]
    def rand(s, t0, t1, h=2.):   # (x, z) of the edge where the deck begins
        t = np.unique([t0, *[q for q in s.ul if t0 < q < t1], t1]); p = s.P(t, np.full(len(t), h)); return [(q[0], q[2]) for q in p]
    def zu(s, w, y, was='x', vorn=True):   # points (x, y) on the right side or (z, y) on front/rear → (t, h)
        w, y = np.asarray(w, float), np.asarray(y, float); H = np.linspace(-.02, 2, 60)
        if was == 'x': T = np.linspace(1.02, 3.98, 240)
        else: T = np.linspace(2.4, 7.6, 360) if vorn else np.linspace(-2.6, 2.6, 360)
        t = np.full(len(w), 2.5 if was == 'x' else 5. if vorn else 0.); h = np.full(len(w), .5)
        for i in range(len(w)):
            for _ in range(5):
                p = s.P(T, np.full(len(T), h[i])); k = p[:, 0] if was == 'x' else p[:, 2]; k, o = (k, T) if k[-1] > k[0] else (k[::-1], T[::-1]); t[i] = np.interp(w[i], np.maximum.accumulate(k), o)
                p = s.P(np.full(60, t[i]), H); h[i] = np.interp(y[i], np.maximum.accumulate(p[:, 1]), H)
        return t, h
    def seite(s, poly, dicht=.3): return karte(poly, lambda x, y: s.zu(x, y), dicht)
    def stirn(s, poly, vorn=True, dicht=.15): return karte(poly, lambda z, y: s.zu(z, y, 'z', vorn), dicht)

def polys(g): return [] if g.is_empty else [g] if isinstance(g, Polygon) else [q for q in getattr(g, 'geoms', []) if isinstance(q, Polygon) and q.area > 1e-7]
def karte(poly, fn, dicht):   # carries a drawn polygon over to surface parameters
    aus = []
    for p in polys(poly):
        q = shapely.segmentize(p, dicht) if dicht else p; ab = lambda r: list(zip(*fn(*np.array(r.coords)[:-1].T))); r = Polygon(ab(q.exterior), [ab(i) for i in q.interiors]); aus.append(r if r.is_valid else r.buffer(0))
    return MultiPolygon([q for p in aus for q in polys(p)])

def _netz(poly, ul, vl):   # triangles of a polygon, cut along the grid lines
    a, b, c, d = poly.bounds; U = sorted({a, c, *[q for q in ul if a + 1e-5 < q < c - 1e-5]}); W = sorted({b, d, *[q for q in vl if b + 1e-5 < q < d - 1e-5]}); K, L, T = {}, [], []; shapely.prepare(poly)
    def nr(p):
        k = (round(p[0], 5), round(p[1], 5))
        if k not in K: K[k] = len(L); L.append(p)
        return K[k]
    for i in range(len(U) - 1):
        for j in range(len(W) - 1):
            z = box(U[i], W[j], U[i + 1], W[j + 1])
            if poly.contains(z): A = [nr(q) for q in ((U[i], W[j]), (U[i + 1], W[j]), (U[i + 1], W[j + 1]), (U[i], W[j + 1]))]; T += [(A[0], A[1], A[2]), (A[0], A[2], A[3])]; continue
            if not poly.intersects(z): continue
            for p in polys(poly.intersection(z)):
                if p.area < 1e-9: continue
                for q in shapely.constrained_delaunay_triangles(p).geoms: e = [nr(x) for x in list(q.exterior.coords)[:3]]; T.append(e) if len(set(e)) == 3 else 0
    return np.array(L), np.array(T, int).reshape(-1, 3)

def blech(N, fl, poly, farbe, stoff=LACK, heb=0., spalt=0., fase=.008, tief=.03, innen=None, kante=1.3, sgn=1, ton=1., dunkel=.1, rand=1., offen=None, grob=1):
    """one sheet of metal; spalt: gap to its neighbours, fase: bevel, tief: how far the edge folds in, innen: colour of the back,
    offen(u, v): edges that simply go on (no gap, no bevel); grob: use only every n-th grid line"""
    if STUFE >= 1: spalt = 0
    if STUFE == 2 or (STUFE == 1 and fase < .012): fase = 0; tief = tief if heb > .03 else 0
    if sgn < 0: N.m.append(N.m[-1] @ SPIEGEL)
    g0 = fl.ul, fl.vl
    if grob > 1: fl.ul, fl.vl = list(fl.ul)[::grob], list(fl.vl)[::grob]
    for p in polys(poly if not isinstance(poly, (list, tuple)) else Polygon(poly)):
        p = shapely.simplify(p, 1e-5); p = shapely.set_precision(p, 1e-6)
        for p in polys(p):
            p = shapely.geometry.polygon.orient(p); ringe = []
            for r in [p.exterior, *p.interiors]:
                R = np.array(r.coords)[:-1]; a, b, n, vz = fl.ableitung(R[:, 0], R[:, 1]); X = fl.P(R[:, 0], R[:, 1]); e = np.roll(X, -1, 0) - X; e /= np.maximum(np.linalg.norm(e, axis=1, keepdims=True), 1e-9); q = np.cross(n, e) * vz[:, None]; q0 = np.roll(np.cross(np.roll(n, -1, 0), e) * vz[:, None], 1, 0)
                zu = np.ones(len(R)) if offen is None else np.array([0. if offen(*o) else 1. for o in (R + np.roll(R, -1, 0)) / 2]); z0 = np.roll(zu, 1); c = (q * q0).sum(1); par = c > .985; D = np.maximum(1 - c * c, .02)
                def ab(w):
                    w1, w0 = zu * w, z0 * w; m1 = np.where(par, np.maximum(w1, w0) / (1 + c), (w1 - c * w0) / D)[:, None]; m0 = np.where(par, np.maximum(w1, w0) / (1 + c), (w0 - c * w1) / D)[:, None]; d = q * m1 + q0 * m0; l = np.linalg.norm(d, axis=1, keepdims=True); d = d * np.minimum(1, 2.6 * w / np.maximum(l, 1e-9))
                    aa, bb, cc = (a * a).sum(1), (b * b).sum(1), (a * b).sum(1); da, db = (d * a).sum(1), (d * b).sum(1); E = np.maximum(aa * bb - cc * cc, 1e-12); return R + np.c_[(da * bb - db * cc) / E, (db * aa - da * cc) / E]
                ringe.append((ab(spalt / 2 + fase), ab(spalt / 2), zu))
            I = Polygon(ringe[0][0], [q[0] for q in ringe[1:]])
            if not I.is_valid: I = I.buffer(0)
            for teil in polys(I): _platte(N, fl, teil, farbe, stoff, heb, ton, innen, tief)
            if fase or tief:
                for IR, AR, zu in ringe: _rand(N, fl, IR, AR, zu, farbe, stoff, heb, fase, tief, kante, ton, dunkel, rand)
    fl.ul, fl.vl = g0
    if sgn < 0: N.m.pop()

def _platte(N, fl, I, farbe, stoff, heb, ton, innen, tief):
    L, T = _netz(I, fl.ul, fl.vl)
    if not len(T): return
    X = fl.P(L[:, 0], L[:, 1]); _, _, n, _ = fl.ableitung(L[:, 0], L[:, 1]); N.dazu(X + n * heb, n, T, farbe, stoff, ton)
    if innen and STUFE == 0: N.dazu(X + n * (heb - max(tief, .012)), -n, T, innen, STOFF, 1.)

def _rand(N, fl, IR, AR, zu, farbe, stoff, heb, fase, tief, kante, ton, dunkel, rand):
    I, A, Z = [], [], []
    for k in range(len(IR)):   # the same grid cuts as inside
        p, q, a, b = IR[k], IR[(k + 1) % len(IR)], AR[k], AR[(k + 1) % len(IR)]; S = {0.}
        for ax, li in ((0, fl.ul), (1, fl.vl)):
            d = q[ax] - p[ax]
            if abs(d) > 1e-6: S |= {f for f in ((g - p[ax]) / d for g in li) if 1e-4 < f < 1 - 1e-4}
        for f in sorted(S): I.append(p + (q - p) * f); A.append(a + (b - a) * f); Z.append(zu[k] > 0)
    I, A = np.array(I), np.array(A); m = len(I); Xi, Xa = fl.P(I[:, 0], I[:, 1]), fl.P(A[:, 0], A[:, 1]); _, _, ni, _ = fl.ableitung(I[:, 0], I[:, 1]); _, _, na, _ = fl.ableitung(A[:, 0], A[:, 1])
    e = np.roll(Xa, -1, 0) - np.roll(Xa, 1, 0); e /= np.maximum(np.linalg.norm(e, axis=1, keepdims=True), 1e-9); _, _, _, vz = fl.ableitung(A[:, 0], A[:, 1]); out = -np.cross(na, e) * vz[:, None]
    Xi = Xi + ni * heb; Xo = Xa + na * (heb - fase * .75); K = [[k, (k + 1) % m, m + (k + 1) % m] for k in range(m) if Z[k]] + [[k, m + (k + 1) % m, m + k] for k in range(m) if Z[k]]
    if not K: return
    if fase:
        w = na * .75 + out * .65; w /= np.linalg.norm(w, axis=1, keepdims=True); N.dazu(np.r_[Xi, Xo], np.r_[ni, w], K, farbe, stoff, np.r_[np.full(m, ton), np.full(m, ton * kante)], np.r_[np.zeros(m), np.full(m, rand)])
    if tief: Xu = Xo - na * tief; N.dazu(np.r_[Xo, Xu], np.r_[out, out], K, farbe, stoff, np.r_[np.full(m, ton * .8), np.full(m, dunkel)])

# ---- solid pieces
def kasten(N, x0, x1, y0, y1, z0, z1, farbe, stoff=PLASTIK, r=.01, kante=1.3, ohne='', ton=1., oben=None):
    """box with bevelled, painted edges; ohne: faces left out (l r u o h v = -x +x -y +y -z +z); oben: (sx, sz) scale of the top"""
    r = min(r, (x1 - x0) * .45, (y1 - y0) * .45, (z1 - z0) * .45)
    if STUFE: r = r if (STUFE == 1 and r > .035) else 0
    lo, hi = np.array([x0, y0, z0]), np.array([x1, y1, z1]); mi = (lo + hi) / 2; P, Nn, T, F = [], [], [], []; idx = {}
    for ax in range(3):
        for s in (-1, 1):
            for a in (-1, 1):
                for b in (-1, 1): v = np.zeros(3); v[ax] = s; v[(ax + 1) % 3] = a; v[(ax + 2) % 3] = b; n = np.zeros(3); n[ax] = s; p = np.where(v < 0, lo, hi) - r * v; p[ax] += r * s; idx[(ax, tuple(v))] = len(P); P.append(p); Nn.append(n); T.append(ton)
    N0 = 'lrouhv'; name = {(0, -1): 'l', (0, 1): 'r', (1, -1): 'u', (1, 1): 'o', (2, -1): 'h', (2, 1): 'v'}; weg = {k for k, q in name.items() if q in ohne}
    ecken = lambda ax, s: [tuple(np.roll([s, a, b], ax)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    for ax in range(3):
        for s in (-1, 1):
            if (ax, s) in weg: continue
            q = [idx[(ax, e)] for e in ecken(ax, s)]; F += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
    if r > 0:   # bevels have their own, lighter points
        d = len(P); P += P[:]; Nn += Nn[:]; T += [ton * kante] * d
        for ax in range(3):   # edges along ax
            for a in (-1, 1):
                for b in (-1, 1):
                    A, B = (ax + 1) % 3, (ax + 2) % 3
                    if (A, a) in weg or (B, b) in weg: continue
                    e = [tuple(np.roll([s, a, b], ax)) for s in (-1, 1)]; q = [d + idx[(A, e[0])], d + idx[(A, e[1])], d + idx[(B, e[1])], d + idx[(B, e[0])]]; F += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
        for a in (-1, 1):
            for b in (-1, 1):
                for c in (-1, 1):
                    if not weg & {(0, a), (1, b), (2, c)}: F.append([d + idx[(k, (a, b, c))] for k in range(3)])
    P = np.array(P)
    if oben is not None: k = ((P[:, 1] - y0) / (y1 - y0))[:, None]; P[:, [0, 2]] = mi[[0, 2]] + (P[:, [0, 2]] - mi[[0, 2]]) * (1 + (np.array(oben) - 1) * k)
    # normals of the bevels are the faces' normals: the light runs softly over the edge
    N.dazu(P, Nn, F, farbe, stoff, np.array(T), np.r_[np.zeros(24), np.ones(len(P) - 24)])

def drehkoerper(N, profil, n, farbe, stoff=METALL, achse='y', ort=(0, 0, 0), ton=None, scharf=.6, bogen=2 * math.pi, a0=0.):
    """turned body: profile [(r, h), ...]; corners sharper than scharf (rad) keep their edge"""
    if STUFE: n = max(5, n // (2 if STUFE == 1 else 3))
    p = np.array(profil, float); P, Nn, F, T = [], [], [], []; W = np.linspace(a0, a0 + bogen, n + 1); d = np.diff(p, axis=0); nn = np.c_[d[:, 1], -d[:, 0]]; nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9); S = lambda r, h, w: (np.cos(w) * r, h, np.sin(w) * r)
    for k in range(len(d)):
        na = nn[k]; 
        for e, j in ((k, k - 1), (k + 1, k + 1)):
            m = na
            if 0 <= j < len(nn) and np.dot(nn[j], na) > math.cos(scharf): m = na + nn[j]; m = m / np.linalg.norm(m)
            for w in W: P.append(S(*p[e], w)); Nn.append(S(*m, w)); T.append(1. if ton is None else ton[e])
        o = k * 2 * (n + 1)
        for i in range(n): F += [(o + i, o + i + 1, o + n + 2 + i), (o + i, o + n + 2 + i, o + n + 1 + i)]
    P, Nn = np.array(P), np.array(Nn)
    if achse == 'x': P, Nn = P[:, [1, 2, 0]], Nn[:, [1, 2, 0]]
    if achse == 'z': P, Nn = P[:, [2, 0, 1]], Nn[:, [2, 0, 1]]
    N.dazu(P + np.array(ort), Nn, F, farbe, stoff, np.array(T))

def rohr(N, pfad, r, farbe, stoff=METALL, n=6, zu=False, ton=1., kappe=True):   # tube along a path
    if STUFE: n = max(3, n // 2 if STUFE == 1 else 3)
    p = np.array(pfad, float); m = len(p); r = np.broadcast_to(np.asarray(r, float), m); d = (np.roll(p, -1, 0) - np.roll(p, 1, 0)) if zu else np.gradient(p, axis=0); d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9); h = np.array([0, 1., 0]) if abs(d[0][1]) < .9 else np.array([1., 0, 0]); P, Nn, F = [], [], []
    for i in range(m):
        a = h - d[i] * np.dot(h, d[i]); a /= np.linalg.norm(a) + 1e-12; h = a; b = np.cross(d[i], a)
        for j in range(n): w = j / n * 2 * math.pi + math.pi / n; q = a * math.cos(w) + b * math.sin(w); P.append(p[i] + q * r[i]); Nn.append(q)
    for i in range(m if zu else m - 1):
        for j in range(n): a, b, c, e = i * n + j, i * n + (j + 1) % n, ((i + 1) % m) * n + (j + 1) % n, ((i + 1) % m) * n + j; F += [(a, b, c), (a, c, e)]
    N.dazu(P, Nn, F, farbe, stoff, ton)
    if kappe and not zu and STUFE == 0:
        for i, s in ((0, -1), (m - 1, 1)): N.dazu(P[i * n:(i + 1) * n], [d[i] * s] * n, [(0, j, j + 1) for j in range(1, n - 1)], farbe, stoff, ton)

def koerper(N, st, n, farbe, stoff=LACK, ton=1., e=2.4, zu=True):
    """soft body along x: stations (x, y, z, half width, half height), cross-section a superellipse with exponent e"""
    if STUFE: n = max(6, n // 2)
    st = np.array(st, float); w = np.arange(n) / n * 2 * math.pi; p = lambda v: np.sign(v) * np.abs(v) ** (2 / e); P = np.array([[(x, y + p(np.sin(a)) * h, z + p(np.cos(a)) * b) for a in w] for x, y, z, b, h in st]); dx = np.gradient(P, axis=0); da = np.roll(P, -1, 1) - np.roll(P, 1, 1); nn = np.cross(da, dx); mi = st[:, None, :3]; nn *= np.sign((nn * (P - mi)).sum(2, keepdims=True) + 1e-12); nn /= np.linalg.norm(nn, axis=2, keepdims=True) + 1e-12
    m = len(st); F = [q for i in range(m - 1) for j in range(n) for q in ((i * n + j, i * n + (j + 1) % n, i * n + n + (j + 1) % n), (i * n + j, i * n + n + (j + 1) % n, i * n + n + j))]; N.dazu(P.reshape(-1, 3), nn.reshape(-1, 3), F, farbe, stoff, ton)
    if zu:
        for i, s in ((0, -1), (m - 1, 1)): N.dazu(np.r_[P[i], [st[i, :3]]], [[s, 0, 0]] * (n + 1), [(n, j, (j + 1) % n) for j in range(n)], farbe, stoff, ton)

def prisma(N, poly, fl, farbe, stoff, dick, fase=.008, **k):   # drawn shape as a thick plate on a flat surface
    blech(N, fl, poly, farbe, stoff, heb=dick, fase=fase, tief=dick, **k)

# ---- lettering: outlines of the game's own typeface
_SCHRIFT = {}
def schrift(text, hoehe, dick=700):
    from fontTools.ttLib import TTFont; from fontTools.pens.recordingPen import DecomposingRecordingPen
    pf = os.path.join(os.path.dirname(__file__), '../../schrift/barlow-condensed-latin-%d-normal.woff2' % dick)
    if dick not in _SCHRIFT: f = TTFont(pf); _SCHRIFT[dick] = (f, f.getGlyphSet(), f.getBestCmap(), f['OS/2'].sCapHeight)
    f, gs, cm, cap = _SCHRIFT[dick]; x = 0; aus = []; k = 2 if STUFE == 0 else 1
    for ch in text:
        g = cm.get(ord(ch)); 
        if g is None: x += 200; continue
        pen = DecomposingRecordingPen(gs); gs[g].draw(pen); ringe, r = [], []
        for op, a in pen.value:
            if op == 'moveTo': r = [a[0]]
            elif op == 'lineTo': r.append(a[0])
            elif op == 'qCurveTo':
                a = list(a); p0 = r[-1]
                for i in range(len(a) - 1): c = a[i]; e = a[-1] if i == len(a) - 2 else ((a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2); r += [((1 - q) ** 2 * p0[0] + 2 * q * (1 - q) * c[0] + q * q * e[0], (1 - q) ** 2 * p0[1] + 2 * q * (1 - q) * c[1] + q * q * e[1]) for q in ([.5, 1] if k == 2 and len(a) < 4 else [1])]; p0 = e
            elif op == 'curveTo': p0 = r[-1]; c, d, e = a; r += [tuple((1 - q) ** 3 * p0[i] + 3 * q * (1 - q) ** 2 * c[i] + 3 * q * q * (1 - q) * d[i] + q ** 3 * e[i] for i in (0, 1)) for q in (.5, 1)]
            elif op in ('closePath', 'endPath') and len(r) > 2: ringe.append(Polygon(r).buffer(0))
        g_ = Polygon()
        for q in sorted(ringe, key=lambda q: -q.area): g_ = g_.symmetric_difference(q)
        aus.append(aff.translate(shapely.simplify(g_, 6 if k == 2 else 25), x, 0)); x += gs[g].width
    g = unary_union(aus); a, b, c, d = g.bounds; return aff.scale(aff.translate(g, -(a + c) / 2, -cap / 2), hoehe / cap, hoehe / cap, origin=(0, 0))

def aufschrift(N, fl, poly, u, v, farbe, stoff=MATT, heb=.004, rechts=1, breite=None):
    """drawing in metres laid on a surface at (u, v); rechts -1: reading direction against u"""
    a, b, _, _ = fl.ableitung(np.array([u]), np.array([v])); la, lb = np.linalg.norm(a[0]), np.linalg.norm(b[0]); vz = 1 if b[0][1] >= 0 else -1; q = aff.affine_transform(poly, [rechts / la, 0, 0, vz / lb, u, v]); blech(N, fl, q, farbe, stoff, heb=heb, fase=0, tief=0)

def rund(x0, x1, y0, y1, r, n=4): return box(x0 + r, y0 + r, x1 - r, y1 - r).buffer(r, quad_segs=n if STUFE == 0 else 1 if STUFE == 1 else 1)
def bodenschatten(N, x0, x1, z0, z1, weit=.5):   # painted contact shadow on the ground: soft violet, its strength sits in the wear channel
    P, w = [], []
    for d, a in ((-.32, 1.), (.0, .85), (weit, 0.)):
        hx, hz = max((x1 - x0) / 2 + d, .02), max((z1 - z0) / 2 + d, .02); e = min(hx, hz, .3 + max(d, 0)); P += [(sx, sz) for sx, sz in ((hx, hz - e), (hx - e, hz), (e - hx, hz), (-hx, hz - e), (-hx, e - hz), (e - hx, -hz), (hx - e, -hz), (hx, e - hz))]; w += [a] * 8
    P = np.array([((x0 + x1) / 2 + x, .004 if STUFE == 0 else .013, (z0 + z1) / 2 + z) for x, z in P]); F = [(0, i, i + 1) for i in range(1, 7)] + [q for r in (0, 8) for i in range(8) for q in ((r + i, r + (i + 1) % 8, r + 8 + (i + 1) % 8), (r + i, r + 8 + (i + 1) % 8, r + 8 + i))]; N.dazu(P, [[0, 1, 0]] * 24, F, '#17102e', SCHATTEN, 1., np.array(w))

def puff(p, d): return p.buffer(d, join_style='mitre')
def kreis(x, y, r, n=24): n = n if STUFE == 0 else max(6, n // 2 if STUFE == 1 else 6); return Polygon([(x + math.cos(i / n * 6.28318 + .0001) * r, y + math.sin(i / n * 6.28318 + .0001) * r) for i in range(n)])
def zug(pts, weich=0): return Polygon(pts) if not weich or STUFE == 2 else Polygon(pts).buffer(-weich).buffer(weich, quad_segs=3 if STUFE == 0 else 1)
def kurve(*pts):   # smooth curve through (x, y) points
    from scipy.interpolate import PchipInterpolator
    p = np.array(pts); f = PchipInterpolator(p[:, 0], p[:, 1], extrapolate=True); return lambda x: f(np.clip(x, p[0, 0], p[-1, 0]))
