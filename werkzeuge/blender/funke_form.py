"""Formwerkzeug für Funke (numpy): organische Netze aus Abstandsfeldern und Lofts, Falten als Versatz auf dem feinen Netz,
danach ausgedünnt. Braucht zusätzlich zu bpy: pip install numpy scipy scikit-image embreex xatlas pillow

Ein Netz trägt je Ecke: V Ort, N Normale, Q Ruhelage (gerade, ungedreht: darauf wird gemalt), H Faltenhöhe (m, + Grat, − Tal).
Achsen wie helden.py: z oben, Blick nach −y, seine Rechte ist −x.
"""
import math
import numpy as np
import bpy
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

A = lambda *x: np.array(x, float)
norm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
sig = lambda x: 1 / (1 + np.exp(-np.clip(x, -40, 40)))


def stufe(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------------------------------------------ Rauschen

def _hash(i, s):
    n = (i[..., 0] * 374761393 + i[..., 1] * 668265263 + i[..., 2] * 2147483647 + s * 1274126177) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65535.0


def rausch(P, f=1.0, s=0):
    """Weiches Wertrauschen −1..1; f Frequenz (1/m, auch je Achse)."""
    p = np.asarray(P) * f + 100.5
    i = np.floor(p).astype(np.int64); w = p - i; w = w * w * w * (w * (w * 6 - 15) + 10)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                g = np.where(dx, w[..., 0], 1 - w[..., 0]) * np.where(dy, w[..., 1], 1 - w[..., 1]) * np.where(dz, w[..., 2], 1 - w[..., 2])
                out = out + g * _hash(i + np.array([dx, dy, dz]), s)
    return out * 2 - 1


def fbm(P, f=1.0, s=0, okt=3):
    f = np.asarray(f, float)
    return sum(rausch(P, f * 2 ** k, s + k) * 0.5 ** k for k in range(okt)) / 1.6


# ------------------------------------------------------------------------------------------------ Abstandsfelder

def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


smax = lambda a, b, k: -smin(-a, -b, k)


def rahmen(x, z):
    """Drehmatrix (Zeilen = Achsen) aus x-Richtung und ungefährem z."""
    x = norm(A(*x)); z = A(*z); z = norm(z - x * z.dot(x))
    return np.array([x, np.cross(z, x), z])


def polyeder(P, punkte, fase=.004, ab=0.0):
    """Kantiger Körper: konvexe Hülle der Punkte mit gefasten Kanten; ab: nach außen versetzt."""
    from scipy.spatial import ConvexHull
    e = ConvexHull(np.array(punkte, float)).equations; e = e[np.unique(np.round(e, 4), axis=0, return_index=True)[1]]
    d = P @ e[0, :3] + e[0, 3]
    for n in e[1:]: d = smax(d, P @ n[:3] + n[3], fase)
    return d - ab


def kapsel(P, a, b, ra, rb=None):
    rb = ra if rb is None else rb
    a, b = A(*a), A(*b); d = b - a
    t = np.clip((P - a) @ d / max(d @ d, 1e-12), 0, 1)
    return np.linalg.norm(P - a - t[:, None] * d, axis=1) - (ra + (rb - ra) * t)


def kette(P, pts, radien, k=0.0):
    out = None
    for i in range(len(pts) - 1):
        d = kapsel(P, pts[i], pts[i + 1], radien[i], radien[i + 1])
        out = d if out is None else (smin(out, d, k) if k else np.minimum(out, d))
    return out


def ellipsoid(P, c, r, R=None):
    q = P - A(*c)
    if R is not None:
        q = q @ np.asarray(R).T
    r = A(*r)
    k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-9)


def quaderf(P, c, gr, rund, R=None):
    q = P - A(*c)
    if R is not None:
        q = q @ np.asarray(R).T
    q = np.abs(q) - (A(*gr) / 2 - rund)
    return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(axis=1), 0) - rund


def _zwischen(st, z):
    """Weiche Stationen (z, Werte...) -> Werte an z (monoton-kubisch)."""
    from scipy.interpolate import PchipInterpolator
    st = np.array(sorted(st), float)
    return PchipInterpolator(st[:, 0], st[:, 1:], extrapolate=True)(np.clip(z, st[0, 0], st[-1, 0]))


def rumpffeld(P, st):
    """Abstand zu gestapelten Superellipsen (z, cx, cy, rx, ry_vorn, ry_hinten, n)."""
    w = _zwischen(st, P[:, 2])
    x, y = P[:, 0] - w[:, 0], P[:, 1] - w[:, 1]
    ry = np.where(y < 0, w[:, 3], w[:, 4]); n = w[:, 5]
    rho = ((np.abs(x) / w[:, 2]) ** n + (np.abs(y) / ry) ** n + 1e-9) ** (1 / n)
    r = np.hypot(x, y)
    d = r - r / rho
    zu, zo = min(s[0] for s in st), max(s[0] for s in st)
    return np.maximum(d, np.maximum(zu - P[:, 2], P[:, 2] - zo))


# ------------------------------------------------------------------------------------------------ Netz

class Netz:
    def __init__(s, V, F, N=None, Q=None, H=None, art='matt', farbe='808080', mal=None, name='teil', dichte=1.0, ziel=None, ecken=None):
        s.V = np.asarray(V, float); s.F = np.asarray(F, np.int64)
        s.N = eckennormalen(s.V, s.F) if N is None else np.asarray(N, float)
        s.Q = s.V.copy() if Q is None else np.asarray(Q, float)
        s.H = np.zeros(len(s.V)) if H is None else np.asarray(H, float)
        s.R0 = None                       # spätere starre Drehung (Normalen zurück in die Ruhelage: N @ R0)
        s.innen = np.zeros(len(s.V))      # 1 = Futter, Unterseite
        s.art, s.farbe, s.mal, s.name, s.dichte, s.ziel = art, farbe, mal, name, dichte, ziel
        s.EN = ecken          # Normalen je Dreiecksecke (harte Kanten), sonst None
        s.fein = None         # feines Netz (V, N, H, innen, Krümmung) für die Malerei
        s.grobF = None        # fertiges leichtes Netz als Dreiecke auf Punkten des feinen

    def bewege(s, f):
        """f: Punkte -> Punkte; Normalen über das Netz neu."""
        N = f(s.V + s.N * 1e-4); s.V = f(s.V); s.N = norm(N - s.V)
        if s.EN is not None: s._neu()
        return s

    def _neu(s):
        s.N = eckennormalen(s.V, s.F)
        if s.EN is not None:
            s.EN = None if len(s.F) > 40000 else hartnormalen(s.V, s.F)

    def starr(s, R, t=(0, 0, 0), c=(0, 0, 0)):
        R = np.asarray(R, float); c = A(*c)
        s.V = (s.V - c) @ R.T + c + A(*t); s.N = s.N @ R.T
        if s.EN is not None: s.EN = s.EN @ R.T
        return s


def eckennormalen(V, F):
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    out = np.zeros_like(V)
    for k in range(3):
        np.add.at(out, F[:, k], n)
    return norm(out)


def hartnormalen(V, F, winkel=40):
    """Je Dreiecksecke: Mittel der Nachbarflächen, deren Normale weniger als 'winkel' abweicht."""
    _, ein = np.unique(np.round(V, 6), axis=0, return_inverse=True); ein = ein.ravel()
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); un = norm(fn)
    nach = {}
    for i, f in enumerate(ein[F]):
        for v in f: nach.setdefault(v, []).append(i)
    out = np.zeros((len(F), 3, 3)); c = math.cos(math.radians(winkel))
    for i, f in enumerate(ein[F]):
        for k, v in enumerate(f):
            nb = np.array(nach[v]); nb = nb[un[nb] @ un[i] > c]
            out[i, k] = fn[nb].sum(0) if len(nb) else fn[i]
    return norm(out)


def feld(f, lo, hi, h, genau=False, **kw):
    """Abstandsfeld f(P) in der Schachtel lo..hi mit Raster h -> feines Netz. genau: Punkte und Normalen aus dem Feld (klare Kanten)."""
    lo, hi = A(*lo), A(*hi)
    ax = [np.arange(lo[k], hi[k] + h, h) for k in range(3)]
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1); n = [len(a) for a in ax]
    ruf = lambda Pk: np.concatenate([f(Pk[i:i + 300000]) for i in range(0, len(Pk), 300000)]) if len(Pk) else np.zeros(0)
    k = 4                                        # erst grob, dann fein nur nahe der Fläche
    ix = [np.arange(0, m + k, k) for m in n]
    C = np.stack(np.meshgrid(*[lo[j] + ix[j] * h for j in range(3)], indexing='ij'), -1); g = ruf(C.reshape(-1, 3)).reshape(C.shape[:3])
    from scipy.ndimage import map_coordinates
    D = map_coordinates(g, np.stack(np.meshgrid(*[np.arange(m) / k for m in n], indexing='ij')), order=1)
    nah = np.abs(D) < h * k * 1.3
    D[nah] = ruf(G[nah])
    D = np.pad(D, 1, constant_values=h)
    V, F, _, _ = marching_cubes(D, 0.0)
    V = (V - 1) * h + lo
    F = F[:, ::-1]
    a = V[F]; keep = np.linalg.norm(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]), axis=1) > 1e-14
    F = F[keep]
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    if (V[F].mean(1) * n).sum() < 0:            # Umlauf nach außen
        F = F[:, ::-1]
    m = Netz(V, F, **kw); glaette(m, 1)
    if genau:
        e = h * .35; E = np.array([(1, -1, -1), (-1, -1, 1), (-1, 1, -1), (1, 1, 1)], float)
        for k in range(2):
            g = sum(ruf(m.V + e * a)[:, None] * a for a in E) / (4 * e); l = (g * g).sum(1, keepdims=True)
            m.V = m.V - np.clip(ruf(m.V)[:, None] * g / np.maximum(l, .2), -h, h) * .8
        m.N = norm(g); m._n0 = True
    m.Q = m.V.copy()
    return m


def glaette(m, n=1, k=0.5):
    from scipy.sparse import coo_matrix
    i = np.r_[m.F[:, 0], m.F[:, 1], m.F[:, 2], m.F[:, 1], m.F[:, 2], m.F[:, 0]]
    j = np.r_[m.F[:, 1], m.F[:, 2], m.F[:, 0], m.F[:, 0], m.F[:, 1], m.F[:, 2]]
    W = coo_matrix((np.ones(len(i)), (i, j)), shape=(len(m.V),) * 2).tocsr(); W.data[:] = 1
    g = np.asarray(W.sum(1)).ravel(); g[g == 0] = 1
    for _ in range(n):
        m.V = m.V * (1 - k) + k * (W @ m.V) / g[:, None]
    m.N = eckennormalen(m.V, m.F)
    return m


def versatz(m, h, wo=None):
    """Verschiebt entlang der Normalen um h (m) und merkt sich die Höhe für die Malerei."""
    h = h if wo is None else h * wo
    m.V = m.V + m.N * h[:, None]; m.H = m.H + h; m.N = eckennormalen(m.V, m.F)
    return m


def gitter(V, zu_u=False, kappen=False, **kw):
    """V (nu, nv, 3) -> Netz; zu_u: u läuft im Kreis; kappen: Enden (v = 0 und v = nv−1) schließen."""
    nu, nv = V.shape[:2]
    I = np.arange(nu * nv).reshape(nu, nv)
    a = I if zu_u else I[:-1]; b = np.roll(I, -1, 0) if zu_u else I[1:]
    q = np.stack([a[:, :-1], b[:, :-1], b[:, 1:], a[:, 1:]], -1).reshape(-1, 4)
    F = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    P = V.reshape(-1, 3)
    Q = kw.pop('Q', None); Q = P.copy() if Q is None else Q.reshape(-1, 3)
    H = kw.pop('H', None); H = np.zeros(len(P)) if H is None else H.reshape(-1)
    if kappen:
        for v, r in ((0, 1), (nv - 1, -1)):
            m = len(P); ring = I[:, v][::r]
            P = np.r_[P, P[ring].mean(0)[None]]; Q = np.r_[Q, Q[ring].mean(0)[None]]; H = np.r_[H, H[ring].mean()]
            F = np.r_[F, np.stack([np.full(nu, m), np.roll(ring, -1), ring], -1)]
    F = F[:, ::-1] if kw.pop('wende', False) else F
    return Netz(P, F, Q=Q, H=H, **kw)


def bahn(M, dicke, Q=None, H=None, rand=None, **kw):
    """Stoffbahn mit Dicke und runden Kanten aus der Mittelfläche M (nu, nv, 3). dicke: Zahl oder (nu, nv)."""
    nu, nv = M.shape[:2]
    du = np.gradient(M, axis=0); dv = np.gradient(M, axis=1)
    n = norm(np.cross(du, dv))
    lu = np.r_[np.zeros((1, nv)), np.cumsum(np.linalg.norm(np.diff(M, axis=0), axis=2), 0)]
    lv = np.c_[np.zeros((nu, 1)), np.cumsum(np.linalg.norm(np.diff(M, axis=1), axis=2), 1)]
    e = np.minimum(np.minimum(lu, lu[-1:] - lu), np.minimum(lv, lv[:, -1:] - lv))
    r = np.broadcast_to(np.asarray(dicke, float) / 2, (nu, nv)) if rand is None else np.asarray(rand)
    s = np.sqrt(np.clip(1 - (1 - np.clip(e / np.maximum(r, 1e-6), 0, 1)) ** 2, 0, 1))
    d = (np.asarray(dicke) / 2 * s)[..., None]
    Q = M if Q is None else Q; H = np.zeros((nu, nv)) if H is None else H
    a, b = M + n * d, M - n * d
    I = np.arange(nu * nv).reshape(nu, nv); J = I + nu * nv
    q = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4)
    F = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]], (q[:, [0, 2, 1]] + nu * nv), (q[:, [0, 3, 2]] + nu * nv)]
    w = {}                                       # Ränder: Ober- und Unterseite teilen sich die Randecken
    rnd = np.r_[I[0], I[-1], I[:, 0], I[:, -1]]
    F2 = F.copy(); mask = np.isin(F2 - nu * nv, rnd) & (F2 >= nu * nv); F2[mask] -= nu * nv
    V = np.r_[a.reshape(-1, 3), b.reshape(-1, 3)]
    m = Netz(V, F2, Q=np.r_[Q.reshape(-1, 3), Q.reshape(-1, 3)], H=np.r_[H.reshape(-1), H.reshape(-1)], **kw)
    m.innen = np.r_[np.zeros(nu * nv), np.ones(nu * nv)]
    return saeubern(m)


def saeubern(m):
    a = m.V[m.F]
    ok = (np.linalg.norm(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]), axis=1) > 1e-13)
    m.F = m.F[ok]
    u, inv = np.unique(m.F, return_inverse=True)
    m.V, m.Q, m.H, m.innen = m.V[u], m.Q[u], m.H[u], m.innen[u]; m.F = inv.reshape(-1, 3)
    m.N = eckennormalen(m.V, m.F)
    return m


# ------------------------------------------------------------------------------------------------ Kurven und Glieder

def kurve(pts, n=60):
    """Zentripetaler Spline durch die Punkte, gleichmäßig abgetastet."""
    from scipy.interpolate import PchipInterpolator, CubicSpline
    p = np.array([list(x) for x in pts], float)
    if len(p) == 2:
        return p[0] + np.linspace(0, 1, n)[:, None] * (p[1] - p[0])
    t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1) ** 0.6)]
    c = CubicSpline(t, p, bc_type='natural')(np.linspace(0, t[-1], 400))
    l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]
    s = np.linspace(0, l[-1], n)
    return np.stack([np.interp(s, l, c[:, k]) for k in range(3)], 1)


def rahmen_laengs(C, vorn=(0, -1, 0)):
    """Je Punkt der Kurve: Tangente, vorn (möglichst 'vorn'), seite."""
    t = norm(np.gradient(C, axis=0)); v = np.broadcast_to(np.asarray(vorn, float), C.shape)
    v = norm(v - t * (v * t).sum(1, keepdims=True))
    return t, v, np.cross(v, t)


def glied(pts, r, vorn=(0, -1, 0), nt=120, nu=72, falten=None, **kw):
    """Glied als Loft. r(t, phi) -> Radius (m), phi 0 = vorn, +90° = seine linke Seite (+x), t 0..1.
    falten(t, phi, L) -> Höhe (m). Ruhelage Q: gerade am z-Lot (t = 0 oben), vorn nach −y."""
    C = kurve(pts, nt); T, B, S = rahmen_laengs(C, vorn)
    L = np.linalg.norm(np.diff(C, axis=0), axis=1).sum()
    t = np.linspace(0, 1, nt); ph = np.linspace(0, 2 * np.pi, nu, endpoint=False)
    TT, PH = np.meshgrid(t, ph, indexing='ij')
    R = r(TT, PH); h = falten(TT, PH, L) if falten else np.zeros_like(R)
    RR = R + h
    # seite so, dass +90° nach +x zeigt, wenn das Glied nach unten hängt
    P = C[:, None] + (np.cos(PH)[..., None] * B[:, None] + np.sin(PH)[..., None] * S[:, None]) * RR[..., None]
    Q = np.stack([np.sin(PH) * R, -np.cos(PH) * R, -TT * L], -1)
    m = gitter(np.swapaxes(P, 0, 1), True, True, Q=np.swapaxes(Q, 0, 1), H=h.T, **kw)
    if (m.N * (m.V - m.V.mean(0))).sum() < 0:
        m.F = m.F[:, ::-1]; m.N = -m.N
    m.L = L
    return m


def grat(x):
    """Querschnitt einer Falte: runder Grat, daneben ein engeres Tal (x in Breiten)."""
    return np.exp(-np.abs(x) ** 1.7) - 0.45 * np.exp(-((x - 1.55) / 0.62) ** 2) - 0.25 * np.exp(-((x + 1.6) / 0.7) ** 2)


def faltenzug(liste):
    """liste: (t0, phi0 Grad, Neigung (m je rad), Bogen, Halblänge Grad, Breite m, Höhe m) -> falten-Funktion für glied()."""
    def f(t, ph, L):
        h = 0
        for t0, p0, neig, bogen, halb, b, ho in liste:
            d = (ph - math.radians(p0) + np.pi) % (2 * np.pi) - np.pi
            env = np.exp(-(np.abs(d) / math.radians(halb)) ** 2.4)
            h = h + ho * env * grat(((t - t0) * L - neig * d - bogen * d * d) / b)
        return h
    return f


def punktgrate(Q, linien, spiegel=False):
    """Handgesetzte Falten auf der Ruhelage: (Punkte, Breite, Höhe) – läuft an den Enden aus."""
    h = np.zeros(len(Q))
    for pts, b, ho in linien:
        C = kurve(pts, 24); T = norm(np.gradient(C, axis=0)); l = np.linspace(-1, 1, 24)
        tr = cKDTree(C); d, i = tr.query(Q, distance_upper_bound=b * 4)
        ok = np.isfinite(d); i = np.minimum(i, 23)
        env = 1 - np.abs(l[i]) ** 2.5
        h[ok] += (ho * env[ok] * (np.exp(-(d[ok] / b) ** 1.8) - 0.4 * np.exp(-((d[ok] - 1.7 * b) / (0.6 * b)) ** 2)))
    return h


# ------------------------------------------------------------------------------------------------ Blender-Brücke

def zu_bpy(V, F, name='n'):
    me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], F.tolist()); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    return o


def von_bpy(o, loeschen=True):
    dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg); me = ev.to_mesh()
    me.calc_loop_triangles()
    V = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', V)
    F = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', F)
    ev.to_mesh_clear()
    if loeschen:
        d = o.data; bpy.data.objects.remove(o, do_unlink=True); bpy.data.meshes.remove(d)
    return V.reshape(-1, 3).astype(float), F.reshape(-1, 3).astype(np.int64)


def kruemmung(m, n=1):
    """Krümmung je Punkt (1/m): + Kante, − Kehle."""
    i = np.r_[m.F[:, 0], m.F[:, 1], m.F[:, 2]]; j = np.r_[m.F[:, 1], m.F[:, 2], m.F[:, 0]]; i, j = np.r_[i, j], np.r_[j, i]
    d = m.V[j] - m.V[i]; k = ((m.N[j] - m.N[i]) * d).sum(1) / np.maximum((d * d).sum(1), 1e-10); a = np.maximum(np.bincount(i, minlength=len(m.V)), 1); K = np.bincount(i, np.clip(k, -1500, 1500), len(m.V)) / a
    for _ in range(n): K = .5 * K + .5 * np.bincount(i, K[j], len(m.V)) / a
    return K


def ausduennen(m, ziel):
    """Feines Netz -> 'ziel' Dreiecke; Normalen, Ruhelage und Faltenhöhe kommen vom feinen Netz."""
    m.fein = (m.V, m.N, m.H, m.innen, kruemmung(m))
    if m.grobF is not None:
        u, i = np.unique(m.grobF, return_inverse=True); m.F = i.reshape(-1, 3); m.V, m.N, m.Q, m.H, m.innen = m.V[u], m.N[u], m.Q[u], m.H[u], m.innen[u]
        return m
    if len(m.F) <= ziel:
        return m
    o = zu_bpy(m.V, m.F)
    md = o.modifiers.new('d', 'DECIMATE'); md.ratio = ziel / len(m.F); md.use_collapse_triangulate = True
    bpy.context.view_layer.update()
    V, F = von_bpy(o)
    grob = eckennormalen(V, F)
    d, i = cKDTree(m.V).query(V, k=8)
    w = 1 / (d + 1e-5) ** 2 * np.clip((m.N[i] * grob[:, None]).sum(2), 0.02, 1) ** 2
    w /= w.sum(1, keepdims=True)
    ho = lambda X: (X[i] * w[..., None]).sum(1)
    m.N = norm(ho(m.N)); m.Q = ho(m.Q); m.H = (m.H[i] * w).sum(1); m.innen = (m.innen[i] * w).sum(1); m.V, m.F = V, F
    return m


def aus_teil(o, **kw):
    """Fertiges bpy-Objekt (Kasten, Prisma ...) -> Netz mit harten Kanten; Art und Farbe aus dem Materialnamen."""
    name = o.data.materials[0].name.split('.')[0] if o.data.materials and o.data.materials[0] else 'matt_808080'
    kw.setdefault('art', name.rsplit('_', 1)[0]); kw.setdefault('farbe', name.rsplit('_', 1)[1])
    kw.setdefault('name', o.name.split('.')[0])
    o.data.transform(o.matrix_world) if not o.parent else None
    V, F = von_bpy(o)
    a = V[F]; F = F[np.linalg.norm(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]), axis=1) > 1e-12]
    return Netz(V, F, ecken=hartnormalen(V, F), **kw)
