"""Modelling kit for the enemy figures (doku/figurendesign.md). Game axes: +x front, +y up, +z right, metres.

Everything is built from a few ideas instead of boxes:
  Huelle   a body form given by rings (superellipses along y), smooth between them
  schale   an armour plate that lies on such a form: any outline, a thickness, bevelled edges
  koerper  the form itself (limbs, torso core)
  prisma   a drawn outline, extruded, all edges bevelled (weapons, feet, packs)
  kolben, kabel, zylinder, ring   the mechanics between the plates
  klebe    lettering, warning stripes, panel lines, screws: projected onto whatever lies below
Figur.schreibe bakes ambient occlusion, painted light edges and gradients into vertex colours and writes level 0/1/2.
"""
import math, json, struct
import numpy as np
import bpy  # brings mathutils
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import tessellate_polygon

import os
ZAEHLE = os.environ.get('ZAEHLE')
STUFE = [0]                                   # level being built: 0 near, 1 middle, 2 far
WEISS, GRAPHIT, NAVY, ORANGE, ROT, KERN = 'E1E3DF', '252B35', '263950', 'FF6A26', 'FF3548', 'FFB52E'
STAHL, HELLGRAU, GUMMI = '6C7683', 'B4BAC0', '1B2029'
# surface: roughness, metalness
STOFF = dict(lack=(0.42, 0.0), metall=(0.3, 0.75), gummi=(0.92, 0.0), kunst=(0.55, 0.0), glas=(0.12, 0.1), kristall=(0.22, 0.25), riss=(4 / 255, 0.0), stein=(0.7, 0.05), stoff=(0.95, 0.0))


def lin(h):
    return np.array([(lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)(int(h[k:k + 2], 16) / 255) for k in (0, 2, 4)])


def drehung(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = [f(math.radians(w)) for w in (rx, ry, rz) for f in (math.cos, math.sin)]
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Z @ Y @ X


class Netz:
    def __init__(s, v, f, kante=None):
        s.v = np.asarray(v, float).reshape(-1, 3); s.f = [tuple(q) for q in f]; s.k = np.zeros(len(s.v)) if kante is None else np.asarray(kante, float)

    def zu(s):
        """closed parts: faces look outwards"""
        m = s.v.mean(0); V = s.v - m; vol = sum(np.dot(V[q[0]], np.cross(V[q[i]], V[q[i + 1]])) for q in s.f for i in range(1, len(q) - 1))
        if vol < 0: s.f = [q[::-1] for q in s.f]
        return s

    def dreh(s, rx=0, ry=0, rz=0):
        s.v = s.v @ drehung(rx, ry, rz).T; return s

    def ort(s, x=0, y=0, z=0):
        s.v = s.v + np.array([x, y, z]); return s

    def mass(s, x=1, y=None, z=None):
        s.v = s.v * np.array([x, x if y is None else y, x if z is None else z]); return s

    def spiegel(s, ja=True):
        if ja: s.v = s.v * np.array([1, 1, -1]); s.f = [q[::-1] for q in s.f]
        return s

    def biege(s, fn):
        s.v = np.array([fn(*p) for p in s.v]); return s

    def __add__(s, o):
        n = len(s.v); return Netz(np.vstack([s.v, o.v]), s.f + [tuple(i + n for i in q) for q in o.f], np.concatenate([s.k, o.k]))


def _an(L, t):
    """number or list over 0…1, smooth between the entries"""
    if not isinstance(L, (list, tuple)): return L
    x = np.linspace(0, 1, len(L)); return float(np.interp(t, x, L))


class Huelle:
    """rings (y, a, b[, back, cx, cz, n]): a half depth to the front, b half width, back half depth to the back, n 2 round … 6 boxy"""
    def __init__(s, *ringe):
        R = []
        for r in ringe:
            r = list(r) + [None] * (7 - len(r)); R.append([r[0], r[1], r[2], r[1] if r[3] is None else r[3], r[4] or 0, r[5] or 0, r[6] or 2.4])
        s.R = np.array(sorted(R)); s.y0, s.y1 = s.R[0, 0], s.R[-1, 0]

    def ring(s, y):
        R = s.R; y = min(max(y, s.y0), s.y1); i = min(max(int(np.searchsorted(R[:, 0], y)) - 1, 0), len(R) - 2)
        h = R[i + 1, 0] - R[i, 0]; t = (y - R[i, 0]) / h
        def tang(j):
            if j == 0: return (R[1] - R[0]) / (R[1, 0] - R[0, 0])
            if j == len(R) - 1: return (R[-1] - R[-2]) / (R[-1, 0] - R[-2, 0])
            a = (R[j] - R[j - 1]) / (R[j, 0] - R[j - 1, 0]); b = (R[j + 1] - R[j]) / (R[j + 1, 0] - R[j, 0])
            return np.where(a * b <= 0, 0, 2 * a * b / np.where(a + b == 0, 1, a + b))      # no overshoot
        t2, t3 = t * t, t * t * t
        return (2 * t3 - 3 * t2 + 1) * R[i] + (t3 - 2 * t2 + t) * h * tang(i) + (-2 * t3 + 3 * t2) * R[i + 1] + (t3 - t2) * h * tang(i + 1)

    def p(s, u, y):
        _, a, b, h, cx, cz, n = s.ring(y); w = math.radians(u); c, q = math.cos(w), math.sin(w); A = a if c > 0 else h
        r = (abs(c / A) ** n + abs(q / b) ** n) ** (-1 / n); return np.array([cx + r * c, y, cz + r * q])

    def n(s, u, y):
        e = 1e-3; du = s.p(u + 1, y) - s.p(u - 1, y); y0, y1 = max(s.y0, y - e), min(s.y1, y + e); dy = s.p(u, y1) - s.p(u, y0)
        k = np.cross(dy, du); return k / (np.linalg.norm(k) or 1)


def koerper(H, n=(12, 7, 5), m=(8, 4, 3), y0=None, y1=None):
    n, m = n[STUFE[0]], m[STUFE[0]]; y0 = H.y0 if y0 is None else y0; y1 = H.y1 if y1 is None else y1
    Y = np.linspace(y0, y1, m); v = [H.p(360 * i / n, y) for y in Y for i in range(n)]; f = []
    for j in range(m - 1):
        for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; f.append((a, a + n, b + n, b))
    f.append(tuple(range(n))); f.append(tuple(range((m - 1) * n, m * n))[::-1])
    return Netz(v, f).zu()


def schale(H, u0, u1, v0, v1, dick=0.02, fase=0.008, nu=None, nv=None, ab=0.0):
    """plate over the angles u0…u1 (0 front, 90 right) and heights v0…v1. u0/u1 may be lists over the height, v0/v1 lists over the width."""
    S = STUFE[0]; breit = abs(np.mean(u1) - np.mean(u0)); hoch = abs(np.mean(v1) - np.mean(v0)); eck = max([len(q) for q in (v0, v1) if isinstance(q, (list, tuple))] + [2]); eck2 = max([len(q) for q in (u0, u1) if isinstance(q, (list, tuple))] + [2])
    mu = (nu or max(2, round(breit / 27))) if S == 0 else max(eck - 1 if eck > 2 else 1, round(breit / 55)) if S == 1 else max(1, round(breit / 80)); mv = (nv or max(2, round(hoch / 0.07))) if S == 0 else max(eck2 - 1, 1) if S == 1 else 1
    r = float(np.mean([np.hypot(*(H.p((np.mean(u0) + np.mean(u1)) / 2, (np.mean(v0) + np.mean(v1)) / 2) - np.array([H.ring(np.mean(v0))[4], (np.mean(v0) + np.mean(v1)) / 2, H.ring(np.mean(v0))[5]]))[[0, 2]])]))
    fu = min(0.3, fase / max(1e-4, math.radians(breit) * r)); fv = min(0.3, fase / max(1e-4, hoch))
    def reihe(m, w, ecken):
        x = set(np.linspace(0, 1, m + 1)) | (set(np.linspace(0, 1, ecken)) if ecken > 2 else set()); x = sorted(q for q in x if q < 1e-6 or q > 1 - 1e-6 or (w * 1.5 < q < 1 - w * 1.5))
        return [0.0, w] + x[1:-1] + [1 - w, 1.0] if S < 2 else x
    T, Q = reihe(mu, fu, eck), reihe(mv, fv, eck2); nt, nq = len(T), len(Q); v, k = [], []
    def stelle(t, q, d):
        y = _an(v0, t) + (_an(v1, t) - _an(v0, t)) * q; qa = (y - np.mean(v0)) / ((np.mean(v1) - np.mean(v0)) or 1); a, b = _an(u0, min(1, max(0, qa))), _an(u1, min(1, max(0, qa))); u = a + (b - a) * t
        return H.p(u, y) + H.n(u, y) * d
    for q in Q:
        for t in T:
            rand = S < 2 and (t in (0.0, 1.0) or q in (0.0, 1.0)); v.append(stelle(t, q, ab + dick - (fase * 0.8 if rand else 0))); k.append(1.0 if rand else 0.45 if S < 2 and (t in (T[1], T[-2]) or q in (Q[1], Q[-2])) else 0)
    f = [(j * nt + i, (j + 1) * nt + i, (j + 1) * nt + i + 1, j * nt + i + 1) for j in range(nq - 1) for i in range(nt - 1)]
    rand = [(0, i) for i in range(nt)] + [(j, nt - 1) for j in range(1, nq)] + [(nq - 1, i) for i in range(nt - 2, -1, -1)] + [(j, 0) for j in range(nq - 2, 0, -1)]
    b0 = len(v); v += [stelle(T[i], Q[j], ab - 0.004) for j, i in rand]; k += [0] * len(rand); L = len(rand)
    for i in range(L): a, b = rand[i], rand[(i + 1) % L]; f.append((a[0] * nt + a[1], b[0] * nt + b[1], b0 + (i + 1) % L, b0 + i))
    N = Netz(v, f, k)
    m = np.mean([N.v[i] for i in f[0]], 0); g = np.cross(N.v[f[0][1]] - N.v[f[0][0]], N.v[f[0][2]] - N.v[f[0][0]]); mitte = H.n((np.mean(u0) + np.mean(u1)) / 2, (np.mean(v0) + np.mean(v1)) / 2)
    if np.dot(g, H.n(np.mean([_an(u0, 0), _an(u0, 0)]), _an(v0, 0))) < 0: N.f = [q[::-1] for q in N.f]
    return N


def beidseitig(N):
    """a thin plate one also sees from inside (collars, coats)"""
    if STUFE[0] < 2: N.f = list(N.f) + [q[::-1] for q in N.f]
    return N


def rund(pts, r, n=2):
    """rounds the corners of an outline"""
    if STUFE[0] or r <= 0: return [tuple(p) for p in pts]
    aus = []; P = [np.array(p, float) for p in pts]
    for i, p in enumerate(P):
        a, b = P[i - 1] - p, P[(i + 1) % len(P)] - p; la, lb = np.linalg.norm(a), np.linalg.norm(b); q = min(r, la * 0.45, lb * 0.45); A, B = p + a / la * q, p + b / lb * q
        for j in range(n + 1): t = j / n; aus.append(tuple((1 - t) ** 2 * A + 2 * t * (1 - t) * p + t * t * B))
    return aus


def einwaerts(pts, w):
    P = [np.array(p, float) for p in pts]; aus = []
    for i, p in enumerate(P):
        a = p - P[i - 1]; b = P[(i + 1) % len(P)] - p; a /= np.linalg.norm(a) or 1; b /= np.linalg.norm(b) or 1; na, nb = np.array([-a[1], a[0]]), np.array([-b[1], b[0]]); m = na + nb; l = np.dot(m, m)
        aus.append(p + (m * (2 * w / l) if l > 0.3 else na * w))
    return aus


def prisma(pts, dick, fase=0.008, ebene='xy', eck=0.0, keil=1.0, n=1):
    """outline pts in the plane 'xy' (side view), 'zy' (front view) or 'zx' (from above), thickness across it. keil: the + side is this much smaller"""
    if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1])) < 0: pts = pts[::-1]
    pts = rund(pts, eck, n); S = STUFE[0]; m = np.mean(pts, 0); L = len(pts); d = dick / 2; fase = min(fase, dick * 0.45)
    ein = einwaerts(pts, fase); kl = lambda P: [m + (np.array(p) - m) * keil for p in P]
    if S == 2 or S == 1 and dick < 0.05: E = [(-d, pts, 0), (d, kl(pts), 0)]
    elif S == 1 or fase < 0.0045: E = [(-d, pts, 0.3), (d - fase, kl(pts), 0.8), (d, kl(ein), 0.45)] if dick > 0.08 else [(-d, pts, 0.3), (d, kl(pts), 0.3)]
    else: E = [(-d, ein, 0.45), (-d + fase, pts, 0.8), (d - fase, kl(pts), 0.8), (d, kl(ein), 0.45)]
    v, k = [], []
    for h, P, kk in E:
        for p in P: v.append((p[0], p[1], h)); k.append(kk)
    f = []
    for j in range(len(E) - 1):
        for i in range(L): a, b = j * L + i, j * L + (i + 1) % L; f.append((a, b, b + L, a + L))
    dr = [tuple(q) for q in tessellate_polygon([[Vector((p[0], p[1], 0)) for p in E[0][1]]])]
    def richtig(t, P): a, b, c = [P[i] for i in t]; return t if (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 else t[::-1]
    o = (len(E) - 1) * L
    for t in dr: t = richtig(t, E[0][1]); f.append(t[::-1]); f.append(tuple(i + o for i in t))
    N = Netz(v, f, k)
    if ebene == 'zy': N.v = N.v[:, [2, 1, 0]]; N.f = [q[::-1] for q in N.f]
    if ebene == 'zx': N.v = N.v[:, [1, 2, 0]]
    return N.zu()


def quader(x, y, z, fase=0.008, eck=None, ebene='zy', keil=1.0):
    m = {'zy': (z, y, x), 'xy': (x, y, z), 'zx': (z, x, y)}[ebene]
    return prisma([(-m[0] / 2, -m[1] / 2), (m[0] / 2, -m[1] / 2), (m[0] / 2, m[1] / 2), (-m[0] / 2, m[1] / 2)], m[2], fase, ebene, fase if eck is None else eck, keil)


def zylinder(r, l, achse='y', fase=0.004, n=(16, 8, 5), r2=None):
    n = min(n[STUFE[0]], 8 if r < 0.018 else 12 if r < 0.1 else 99); fase = 0 if STUFE[0] == 1 and r < 0.05 else fase; r2 = r if r2 is None else r2; R = [(-l / 2, r), (l / 2, r2)] if STUFE[0] == 2 or fase <= 0 else [(-l / 2, r - fase), (-l / 2 + fase, r), (l / 2 - fase, r2), (l / 2, r2 - fase)]
    v = [(q * math.cos(2 * math.pi * i / n), y, q * math.sin(2 * math.pi * i / n)) for y, q in R for i in range(n)]; f = [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(len(R) - 1) for i in range(n)]
    f += [tuple(range(n)), tuple(range((len(R) - 1) * n, len(R) * n))[::-1]]; N = Netz(v, f, [0.8 if len(R) == 4 else 0] * len(v)).zu()
    return N.dreh(rz=-90) if achse == 'x' else N.dreh(rx=90) if achse == 'z' else N


def ring(r, d, l, achse='x', n=(16, 8, 6), fase=0.004):
    """a flat ring: outer radius r, wall d, length l"""
    n = n[STUFE[0]]; n = min(n, 12 if r < 0.1 else 99); P = [(r - d, -l / 2), (r - fase, -l / 2), (r, -l / 2 + fase), (r, l / 2 - fase), (r - fase, l / 2), (r - d, l / 2)] if STUFE[0] < 1 else [(r - d, -l / 2), (r, -l / 2), (r, l / 2), (r - d, l / 2)]; m = len(P)
    v = [(q * math.cos(2 * math.pi * i / n), y, q * math.sin(2 * math.pi * i / n)) for q, y in P for i in range(n)]; f = [(j * n + i, ((j + 1) % m) * n + i, ((j + 1) % m) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(m) for i in range(n)]
    N = Netz(v, f, [0.6] * len(v)).zu(); return N.dreh(rz=-90) if achse == 'x' else N.dreh(rx=90) if achse == 'z' else N


def kabel(punkte, r, n=(6, 4, 3), m=(3, 2, 1)):
    """a tube through the points, smooth"""
    P = [np.array(p, float) for p in punkte]; m = m[STUFE[0]]; n = n[STUFE[0]]; W = []
    Q = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]
    for i in range(1, len(Q) - 2):
        for t in np.linspace(0, 1, m, endpoint=False): a, b, c, d = Q[i - 1:i + 3]; W.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3))
    W.append(P[-1]); v, f = [], []; hoch = np.array([0.13, 0.27, 0.95])
    for i, p in enumerate(W):
        d = W[min(i + 1, len(W) - 1)] - W[max(i - 1, 0)]; d /= np.linalg.norm(d) or 1; a = np.cross(d, hoch); a /= np.linalg.norm(a) or 1; hoch = np.cross(a, d); R = r(i / (len(W) - 1)) if callable(r) else r
        v += [p + (a * math.cos(2 * math.pi * k / n) + hoch * math.sin(2 * math.pi * k / n)) * R for k in range(n)]
    for i in range(len(W) - 1):
        for k in range(n): f.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    f += [tuple(range(n))[::-1], tuple(range((len(W) - 1) * n, len(W) * n))]; return Netz(v, f).zu()


def zwischen(N, a, b):
    """a part built along y (from -0.5 l to 0.5 l) laid between two points"""
    a, b = np.array(a, float), np.array(b, float); y = b - a; y /= np.linalg.norm(y); x = np.cross(y, [0, 0, 1]); x = x / np.linalg.norm(x) if np.linalg.norm(x) > 1e-3 else np.array([1.0, 0, 0]); z = np.cross(x, y)
    N.v = N.v @ np.array([x, y, z]) + (a + b) / 2; return N


def splitter(l, r, saat=1, n=6, spitz=0.15, bauch=0.35, flach=1.0):
    """a crystal shard along y: broken facets, pointed ends"""
    z = np.random.RandomState(saat); n = max(4, n - STUFE[0]); v = [(0.0, l / 2, 0.0)]; w0 = z.rand() * 6
    for y, q in ((l * (0.5 - spitz), 0.42), (l * (0.5 - bauch), 1.0), (-l * 0.18, 0.72)) if STUFE[0] < 2 else ((l * (0.5 - bauch), 1.0),):
        for i in range(n): w = w0 + 2 * math.pi * (i + z.rand() * 0.45) / n; R = r * q * (0.75 + z.rand() * 0.5); v.append((math.cos(w) * R, y + (z.rand() - 0.5) * l * 0.08, math.sin(w) * R * flach))
    v.append(((z.rand() - 0.5) * r, -l / 2, (z.rand() - 0.5) * r)); m = (len(v) - 2) // n; f = [(0, 1 + (i + 1) % n, 1 + i) for i in range(n)]; e = len(v) - 1
    for j in range(m - 1):
        for i in range(n): a, b = 1 + j * n + i, 1 + j * n + (i + 1) % n; f += [(a, b, b + n), (a, b + n, a + n)]
    f += [(e, 1 + (m - 1) * n + i, 1 + (m - 1) * n + (i + 1) % n) for i in range(n)]; return Netz(v, f).zu()


# --- lettering from strokes on a 4 x 6 grid
BUCH = {'A': [(0, 0, 0, 5), (0, 5, 1, 6), (1, 6, 3, 6), (3, 6, 4, 5), (4, 5, 4, 0), (0, 3, 4, 3)], 'E': [(0, 0, 0, 6), (0, 6, 4, 6), (0, 3, 3, 3), (0, 0, 4, 0)], 'G': [(4, 6, 0, 6), (0, 6, 0, 0), (0, 0, 4, 0), (4, 0, 4, 3), (4, 3, 2, 3)],
        'I': [(2, 0, 2, 6)], 'S': [(4, 6, 0, 6), (0, 6, 0, 3), (0, 3, 4, 3), (4, 3, 4, 0), (4, 0, 0, 0)], 'T': [(0, 6, 4, 6), (2, 6, 2, 0)], 'H': [(0, 0, 0, 6), (4, 0, 4, 6), (0, 3, 4, 3)], 'K': [(0, 0, 0, 6), (0, 3, 4, 6), (0, 3, 4, 0)],
        'B': [(0, 0, 0, 6), (0, 6, 3, 6), (3, 6, 3, 3), (0, 3, 4, 3), (4, 3, 4, 0), (4, 0, 0, 0)], '-': [(1, 3, 3, 3)], '0': [(0, 0, 0, 6), (0, 6, 4, 6), (4, 6, 4, 0), (4, 0, 0, 0)], '1': [(1, 5, 2, 6), (2, 6, 2, 0)], '2': [(0, 6, 4, 6), (4, 6, 4, 3), (4, 3, 0, 3), (0, 3, 0, 0), (0, 0, 4, 0)],
        '4': [(0, 6, 0, 3), (0, 3, 4, 3), (4, 6, 4, 0)], '7': [(0, 6, 4, 6), (4, 6, 2, 0)], '9': [(4, 3, 0, 3), (0, 3, 0, 6), (0, 6, 4, 6), (4, 6, 4, 0), (4, 0, 0, 0)], '3': [(0, 6, 4, 6), (4, 6, 4, 0), (4, 0, 0, 0), (1, 3, 4, 3)], '/': [(0, 0, 4, 6)],
        'R': [(0, 0, 0, 6), (0, 6, 4, 6), (4, 6, 4, 3), (4, 3, 0, 3), (2, 3, 4, 0)], 'C': [(4, 6, 0, 6), (0, 6, 0, 0), (0, 0, 4, 0)], 'W': [(0, 6, 0.8, 0), (0.8, 0, 2, 3.5), (2, 3.5, 3.2, 0), (3.2, 0, 4, 6)], '5': [(4, 6, 0, 6), (0, 6, 0, 3), (0, 3, 4, 3), (4, 3, 4, 0), (4, 0, 0, 0)], '6': [(4, 6, 0, 6), (0, 6, 0, 0), (0, 0, 4, 0), (4, 0, 4, 3), (4, 3, 0, 3)], '8': [(0, 0, 0, 6), (0, 6, 4, 6), (4, 6, 4, 0), (4, 0, 0, 0), (0, 3, 4, 3)],
        'M': [(0, 0, 0, 6), (0, 6, 2, 3), (2, 3, 4, 6), (4, 6, 4, 0)]}


def strich(x0, y0, x1, y1, d):
    a, b = np.array([x0, y0], float), np.array([x1, y1], float); t = b - a; t /= np.linalg.norm(t) or 1; n = np.array([-t[1], t[0]]) * d / 2; a = a - t * d / 2; b = b + t * d / 2
    return [tuple(a - n), tuple(b - n), tuple(b + n), tuple(a + n)]


def schrift(text, h, dick=0.9):
    e = h / 6; L = []; x = 0
    for c in text:
        if c != ' ': L += [strich(x + a * e, b * e, x + c2 * e, d * e, e * dick) for a, b, c2, d in BUCH[c]]
        x += 5.4 * e
    w = x - 1.4 * e; return [[(p[0] - w / 2, p[1] - h / 2) for p in q] for q in L]


def streifen(w, h, n=4, schraeg=1.0):
    """warning stripes"""
    s = w / n; return [[(-w / 2 + i * s, -h / 2), (-w / 2 + (i + 0.5) * s, -h / 2), (-w / 2 + (i + 0.5) * s + h * schraeg, h / 2), (-w / 2 + i * s + h * schraeg, h / 2)] for i in range(n)]


def vieleck(r, n=6): return [[(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)]]


class Figur:
    def __init__(s, name): s.name = name; s.gelenke = {'wurzel': (None, (0, 0, 0))}; s.teile = []; s.abs = {'wurzel': np.zeros(3)}; s.kleber = []; s.gross = 1.0; s.massstab = 1.0; s.z = np.random.RandomState(7)

    def gelenk(s, name, eltern, p): s.gelenke[name] = (eltern, tuple(float(q) for q in p)); s.abs[name] = s.abs[eltern] + np.array(p, float); return s

    def t(s, j, netz, farbe, stoff='lack', licht=False, bis=2, ao=1.0, wert=1.0, verlauf=None):
        """bis: last level that still has this part; verlauf: second colour towards the lower end"""
        if STUFE[0] <= bis and (licht or np.linalg.norm(np.ptp(netz.v, 0)) > (0, 0.035, 0.1)[STUFE[0]] * s.gross): s.teile.append(dict(j=j, n=netz, c=lin(farbe) * wert * (1 + (s.z.rand() - 0.5) * 0.05), s=STOFF[stoff], licht=licht, ao=ao, hart=22 if stoff in ('kristall', 'riss') else None, v2=None if verlauf is None else lin(verlauf)))
        return s

    def klebe(s, j, formen, ort, richtung, farbe, hoch=(0, 1, 0), stoff='lack', bis=0, ab=0.0012, licht=False, fein=0.03, auf=None):
        """formen: outlines in the picture plane (right, up) as seen from outside; ort and richtung in the frame of joint j"""
        if STUFE[0] <= bis: s.kleber.append((j, formen, ort, richtung, farbe, hoch, stoff, ab, licht, fein, auf))
        return s

    def _kleben(s):
        baum = {}
        for j, formen, ort, ri, farbe, hoch, stoff, ab, licht, fein, auf in s.kleber:
            key = tuple(auf) if auf else (j,)
            if key not in baum:
                V, F = [], []
                for t in s.teile:
                    if t['j'] in key: n = len(V); V += [tuple(p + s.abs[t['j']]) for p in t['n'].v]; F += [tuple(i + n for i in q) for q in t['n'].f]
                baum[key] = BVHTree.FromPolygons(V, F)
            B = baum[key]; r = -np.array(ri, float); r /= np.linalg.norm(r); h = np.array(hoch, float); h = h - r * np.dot(h, r); h /= np.linalg.norm(h); q = np.cross(r, h); m = np.array(ort, float) + s.abs[j]; v, f = [], []
            for P in formen:
                P = [np.array(p) for p in P]
                if len(P) == 4:
                    a = max(1, math.ceil(max(np.linalg.norm(P[1] - P[0]), np.linalg.norm(P[2] - P[3])) / fein)); b = max(1, math.ceil(max(np.linalg.norm(P[3] - P[0]), np.linalg.norm(P[2] - P[1])) / fein)); G = [[(P[0] * (1 - i / a) + P[1] * i / a) * (1 - k / b) + (P[3] * (1 - i / a) + P[2] * i / a) * k / b for i in range(a + 1)] for k in range(b + 1)]
                    netz = [(k * (a + 1) + i, k * (a + 1) + i + 1, (k + 1) * (a + 1) + i + 1, (k + 1) * (a + 1) + i) for k in range(b) for i in range(a)]; punkte = [p for z in G for p in z]
                else: punkte = P; netz = [tuple(range(len(P)))]
                treffer = []
                for p in punkte:
                    o = m + q * p[0] + h * p[1] - r * 0.25; hit = B.ray_cast(Vector(o), Vector(r), 0.6); treffer.append(None if hit[0] is None or np.dot(np.array(hit[1]), r) > -0.12 else np.array(hit[0]) + np.array(hit[1]) * ab)
                n0 = len(v); v += [t if t is not None else np.zeros(3) for t in treffer]
                tiefe = lambda q4: max(np.dot(treffer[i], r) for i in q4) - min(np.dot(treffer[i], r) for i in q4)
                f += [tuple(i + n0 for i in q4) for q4 in netz if all(treffer[i] is not None for i in q4) and tiefe(q4) < 0.03 + ab * 4]
            if not f: print('  Achtung: Aufkleber ohne Halt', s.name, j, farbe, ort); continue
            used = sorted({i for q4 in f for i in q4}); neu = {a: b for b, a in enumerate(used)}; N = Netz(np.array([v[i] for i in used]) - s.abs[j], [tuple(neu[i] for i in q4) for q4 in f])
            g = np.cross(N.v[N.f[0][1]] - N.v[N.f[0][0]], N.v[N.f[0][2]] - N.v[N.f[0][0]])
            if np.dot(g, r) > 0: N.f = [q4[::-1] for q4 in N.f]
            s.teile.append(dict(j=j, n=N, c=lin(farbe), s=STOFF[stoff], licht=licht, ao=0.7, v2=None, flach=True))
        s.kleber = []

    def backe(s, rays=36, weit=0.45, schatten=(0.40, 0.34, 0.62), hart=52):
        """→ {joint: [arrays plates, arrays lamps]}: normals weighted by area, occlusion, painted edges"""
        s._kleben(); V, F = [], []
        for t in s.teile:
            if t.get('flach') or t['licht']: continue
            n = len(V); V += [tuple(p + s.abs[t['j']]) for p in t['n'].v]; F += [tuple(i + n for i in q) for q in t['n'].f]
        B = BVHTree.FromPolygons(V, F); z = np.random.RandomState(3); R = []
        for i in range(rays): q = (i + 0.5) / rays; w = i * 2.39996; e = math.sqrt(q); R.append((e * math.cos(w), e * math.sin(w), math.sqrt(1 - q)))
        R = np.array(R); aus = {}; cosh = math.cos(math.radians(hart))
        for t in s.teile:
            N = t['n']; v = N.v + s.abs[t['j']]; dreiecke = [(q[0], q[i], q[i + 1]) for q in N.f for i in range(1, len(q) - 1)]; T = np.array(dreiecke)
            K = np.cross(v[T[:, 1]] - v[T[:, 0]], v[T[:, 2]] - v[T[:, 0]]); fl = np.linalg.norm(K, axis=1); gut = fl > 1e-10; T, K, fl = T[gut], K[gut], fl[gut]; E = K / fl[:, None]
            nach = {}
            for i, q in enumerate(T):
                for k in q: nach.setdefault(int(k), []).append(i)
            y0, y1 = N.v[:, 1].min(), N.v[:, 1].max(); hy = max(y1 - y0, 1e-3); ecken = {}; P, NN, C, ST, I = [], [], [], [], []
            for i, q in enumerate(T):
                for k in q:
                    k = int(k); L = nach[k]; d = E[L] @ E[i]; ch = cosh if not t.get('hart') else math.cos(math.radians(t['hart'])); m = (E[L][d > ch] * fl[L][d > ch][:, None]).sum(0); m /= np.linalg.norm(m) or 1; key = (k, *np.round(m, 2))
                    if key not in ecken:
                        ecken[key] = len(P); P.append(N.v[k]); NN.append(m); kante = N.k[k]; c = t['c'].copy()
                        h = (N.v[k][1] - y0) / hy
                        if t['v2'] is not None: c = c * h + t['v2'] * (1 - h)
                        if t['licht']: C.append(c); ST.append((*t['s'], 0)); I.append(ecken[key]); continue
                        a = np.cross(m, [0.3, 0.9, 0.2]); a /= np.linalg.norm(a); b = np.cross(m, a); o = Vector(v[k] + m * 0.004); frei = 0.0
                        for x, y, w in R:
                            hit = B.ray_cast(o, Vector(a * x + b * y + m * w), weit); frei += 1.0 if hit[0] is None else min(1.0, hit[3] / weit) ** 0.8 * 0.85
                        ao = min(1.0, frei / rays * 1.12); ao = 1 - (1 - ao) * t['ao']; c = c * (0.86 + 0.16 * h) * (0.93 + 0.07 * m[1]) * (np.array(schatten) + (1 - np.array(schatten)) * ao)
                        if t.get('hart'): c = c * (0.72 + 0.62 * ((math.sin(float(np.dot(np.round(m, 1), [12.9, 78.2, 37.7]))) * 43758.5) % 1))      # every facet its own tone
                        hell = kante * (0.35 + 0.65 * ao) * 0.34; c = c * (1 + hell) + hell * 0.05; C.append(np.minimum(c, 1)); ST.append((*t['s'], kante))
                    I.append(ecken[key])
            ziel = aus.setdefault(t['j'], [[], []])[1 if t['licht'] else 0]; ziel.append((np.array(P), np.array(NN), np.array(C), np.array(ST), np.array(I)))
        return aus


def schreibe(pfad, figuren):
    """figuren: {name: build function(Figur)}; one file with all levels: header (JSON), then positions int16, normals int8, colours uint8 (sqrt), surfaces uint8, indices uint16"""
    kopf, bloecke, ort = {}, [], 0
    def block(a):
        nonlocal ort; b = a.tobytes(); b += b'\0' * (-len(b) % 4); bloecke.append(b); o = ort; ort += len(b); return o
    for name, bau in figuren.items():
        kopf[name] = dict(stufen=[])
        for st in (0, 1, 2):
            STUFE[0] = st; f = Figur(name); bau(f)
            if ZAEHLE and st == 0:
                Z = sorted(((sum(len(q) - 2 for q in t['n'].f), t['j'], len(t['n'].v)) for t in f.teile), reverse=True); print(Z[:45]); print('Teile', len(Z))
            D = f.backe(rays=36 if st == 0 else 20); eintrag = {}; zahl = 0; sc = max(np.abs(np.concatenate([q[0] for L in D.values() for g in L for q in g])).max(), 1e-3) / 32767; M = f.massstab
            for j, (eltern, p) in f.gelenke.items():
                e = dict(p=tuple(round(q * M, 5) for q in p), e=eltern)
                for k, g in zip(('n', 'l'), D.get(j, [[], []])):
                    if not g: continue
                    P, N, C, S = [np.concatenate([q[i] for q in g]) for i in range(4)]; o = 0; I = []
                    for q in g: I.append(q[4] + o); o += len(q[0])
                    I = np.concatenate(I); assert len(P) < 65536; zahl += len(I) // 3
                    e[k] = [len(P), len(I), block(np.round(P / sc).astype('<i2')), block(np.round(N * 127).astype('i1')), block(np.round(np.sqrt(np.clip(C, 0, 1)) * 255).astype('u1')), block(np.round(np.clip(S, 0, 1) * 255).astype('u1')), block(I.astype('<u2'))]
                eintrag[j] = e
            kopf[name]['stufen'].append(dict(s=sc * M, g=eintrag)); print('%-10s Stufe %d: %6d Dreiecke' % (name, st, zahl), flush=True)
    h = json.dumps(kopf, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
    with open(pfad, 'wb') as d: d.write(b'FIG1' + struct.pack('<I', len(h)) + h + b''.join(bloecke))
    print('geschrieben', pfad, (len(h) + ort) // 1024, 'kB')
