"""Ori: Kleidung. Hose und Hemd sind echte Stoffsimulationen, der Mantel ist aus großen ebenen Feldern gefaltet (Origami) und aus Lagen gebaut."""
import numpy as np
from held_stoff import *

ip = np.interp


class Figur:
    def __init__(self, pfad):
        K = np.load(pfad); self.P, self.T, self.W, self.namen = K['P'], K['T'], K['W'], list(K['namen']); self.J = {n[2:]: K[n] for n in K.files if n[:2] == 'j_'}

    def w(self, *n): return sum(self.W[:, self.namen.index(x)] for x in n)
    def armteile(self, s): return [n for n in self.namen if n.endswith('_' + s) and n[:4] in ('lowe', 'hand', 'inde', 'midd', 'ring', 'pink', 'thum')]

    def achse(self, X, a, b): p, q = self.J[a], self.J[b]; d = q - p; return (X - p) @ d / (d @ d)
    def abstand(self, X, a, b): t = np.clip(self.achse(X, a, b), 0, 1)[:, None]; return np.linalg.norm(X - self.J[a] - t * (self.J[b] - self.J[a]), axis=1)


def senke(f, d):
    """Körper um d absenken: die Schnitthöhen der Oberteile gelten für das Maß mit Hüfte auf 1,05 m."""
    g = Figur.__new__(Figur); g.__dict__.update(f.__dict__); g.P = f.P - A(0, 0, d); g.J = {n: p - A(0, 0, d) for n, p in f.J.items()}; return g


def konvex(q):
    bm = bmesh.new(); [bm.verts.new(p) for p in q]; r = bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.verts.index_update()
    p = np.array([v.co[:] for v in bm.verts]); t = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); return p, t


def teile_linear(X, F, n=1, dazu=()):
    """Jedes Dreieck vierteln (Form bleibt eben); dazu: Punktfelder, die mitgeteilt werden."""
    dazu = list(dazu)
    for _ in range(n):
        e = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); u, i = np.unique(e, axis=0, return_inverse=True); i = i.reshape(-1) + len(X); m = len(F); a, b, c = i[:m], i[m:2 * m], i[2 * m:]
        dazu = [np.concatenate([d, d[u].mean(1)]) for d in dazu]; X = np.concatenate([X, X[u].mean(1)]); F = np.concatenate([np.stack([F[:, 0], a, c], 1), np.stack([a, F[:, 1], b], 1), np.stack([c, b, F[:, 2]], 1), np.stack([a, b, c], 1)])
    return (X, F, *dazu)


def hose(f):
    P, T = f.P, f.T; z = P[:, 2]; k = lambda s: f.achse(P, 'calf_' + s, 'foot_' + s); ab = ip(z, [.0, .16, .235, .28, .38, .56, .70, .93, 1.05, 1.14, 1.24], [.004, .010, .012, .030, .032, .026, .028, .028, .022, .014, .010])
    ab = ab * (1 - f.w(*f.armteile('l'), *f.armteile('r'), 'upperarm_l', 'upperarm_r', 'clavicle_l', 'clavicle_r')); H, F = huelle(P, T, ab, .010)
    hand = np.min([f.abstand(H, 'lowerarm_' + s, 'middle_03_' + s) for s in 'lr'], 0); H, F = schneide(H, F, lambda X: X[:, 2] - .240, lambda X: 1.232 - X[:, 2], lambda X: np.min([f.abstand(X, 'lowerarm_' + s, 'middle_03_' + s) for s in 'lr'], 0) - .06)
    H, F = groesstes(H, F); H, F = gleichmaessig(H, F, .0135); z = H[:, 2]; h = np.maximum(np.clip((z - 1.142) / .04, 0, 1), np.clip((.272 - z) / .02, 0, 1))
    X = tuch(H, F, [(P, T)], h, 45, wachs=ip(z, [.24, .55, .68, .82, 1.08], [.080, .05, .04, .03, .02]), steif=20, biegung=5, masse=.35, abstand=.004, quali=5); return kantig(X, F, .28, 6, 10), F


def hemd(f):
    """Gewickeltes Oberteil: Grundlage als Stoff, die obere Lage wird später daraus geschnitten."""
    P, T = f.P, f.T; z = P[:, 2]; ab = ip(z, [.98, 1.08, 1.3, 1.5, 1.62], [.012, .012, .016, .012, .007]) * (z < 1.70); H, F = huelle(P, T, ab, .009)
    nk = f.J['neck_01']; H, F = schneide(H, F, lambda X: X[:, 2] - 1.03, lambda X: nk[2] + .030 + .25 * (X[:, 1] - nk[1]) - X[:, 2], lambda X: .19 - np.abs(X[:, 0]), lambda X: np.min([f.abstand(X, 'lowerarm_' + s, 'middle_03_' + s) for s in 'lr'], 0) - .06); H, F = groesstes(H, F); H, F = gleichmaessig(H, F, .012); z = H[:, 2]
    r = np.zeros(len(H)); r[np.unique(kanten_rand(F)[1])] = 1; h = np.maximum(r, np.clip((1.10 - z) / .03, 0, 1))
    X = tuch(H, F, [(P, T)], h, 35, wachs=.05, steif=18, biegung=3, masse=.3, abstand=.003, quali=5); return kantig(X, F, .28, 5, 8), F


def mantel_grund(f, unter):
    """Rumpf und Ärmel des Mantels als weiter Stoff mit kantiger Schulter."""
    P, T, J = f.P, f.T, f.J; z = P[:, 2]; ab = ip(z, [1.0, 1.10, 1.25, 1.45, 1.56, 1.62], [.024, .026, .030, .024, .020, .014]) * (z > .98) * (z < 1.70)
    for s in 'lr':
        t = f.achse(P, 'lowerarm_' + s, 'hand_' + s); m = f.w(*f.armteile(s)); ab = np.where(m > .3, ip(t, [-.2, .05, .28, .42, .5], [.034, .040, .032, .020, .0]), ab); ab = np.where((f.w('upperarm_' + s) > .4) & (m <= .3), .032, ab)
    pol = []
    for s, g in (('l', 1), ('r', -1)):
        a = J['upperarm_' + s]; n = J['neck_01']; e = J['lowerarm_' + s]; q = [(n[0] + g * .055, n[1] - .05, n[2] - .030), (n[0] + g * .055, n[1] + .06, n[2] - .010)]
        q += [(a[0] + g * x, a[1] + y, a[2] + h) for x, y, h in ((.030, -.050, .062), (.030, .055, .066), (.062, -.050, .010), (.062, .050, .014), (-.08, -.085, -.06), (-.08, .085, -.05), (.03, -.07, -.08), (.03, .07, -.08))]; pol.append(konvex(np.array(q)))
    H, F = huelle(P, T, ab, .011, pol, 6); nk = J['neck_01']
    vo = lambda X: np.where(X[:, 1] < J['spine_03'][1] - .02, np.abs(X[:, 0] - ip(X[:, 2], [1.05, 1.62], [J['spine_01'][0], nk[0]])) - ip(X[:, 2], [1.05, 1.12, 1.27, 1.45, 1.55, 1.63], [.105, .100, .105, .098, .078, .058]), 1)
    arm = lambda X: np.min([np.where((X[:, 0] * g > .21) & (X[:, 2] > 1.0), .38 - f.achse(X, 'lowerarm_' + s, 'hand_' + s), 1) for s, g in (('l', 1), ('r', -1))], 0)
    H, F = schneide(H, F, arm, lambda X: np.maximum(np.hypot(X[:, 0] - nk[0], X[:, 1] - nk[1] - .012) - .074, nk[2] - .10 - X[:, 2]), lambda X: nk[2] + .002 - X[:, 2], vo, lambda X: X[:, 2] - 1.055, lambda X: np.min([f.abstand(X, 'hand_' + s, 'middle_03_' + s) for s in 'lr'], 0) - .05); H, F = groesstes(H, F); H, F = gleichmaessig(H, F, .0125); print('mantel', len(H), flush=True)
    r = np.zeros(len(H)); r[np.unique(kanten_rand(F)[1])] = 1; t = np.max([np.where(H[:, 0] * g > .2, f.achse(H, 'lowerarm_' + s, 'hand_' + s), -9) for s, g in (('l', 1), ('r', -1))], 0); ar = np.min([f.abstand(H, 'upperarm_' + s, 'lowerarm_' + s) for s in 'lr'] + [f.abstand(H, 'lowerarm_' + s, 'hand_' + s) for s in 'lr'], 0)
    h = np.maximum(r * .8, np.clip((H[:, 2] - J['upperarm_l'][2] - .02) / .03, 0, 1) * .8); wa = np.where(t > -1.2, .055, .01)
    return tuch(H, F, [(P, T), unter], h, 30, wachs=wa, steif=25, biegung=15, masse=.4, abstand=.005, quali=5), F


# ------------------------------------------------------------------------------------------------ Bauteile
class Teil:
    """Ein fertiges Stück Kleidung: Punkte, Dreiecke, Material je Dreieck, Knochenregel, Budget und Goldkanten (Linienzüge)."""
    def __init__(self, name, P, T, mat, knochen='koerper', budget=1500, gold=(), dichte=1.0):
        self.name, self.P, self.T = name, np.asarray(P, float), np.asarray(T, int); self.mat = np.full(len(T), mat, dtype=object) if isinstance(mat, str) else np.asarray(mat, object); self.knochen, self.budget, self.gold, self.dichte = knochen, budget, [np.asarray(g, float) for g in gold], dichte


def baum(P, T): return BVHTree.FromPolygons(np.asarray(P).tolist(), np.asarray(T).tolist())


def randzuege(T):
    """Ränder als geordnete, geschlossene Punktzüge in Umlaufrichtung der Fläche."""
    he = set()
    for t in T.tolist():
        for j in range(3): he.add((t[j], t[(j + 1) % 3]))
    m = {a: b for a, b in he if (b, a) not in he}; z = []
    while m:
        a = next(iter(m)); s = [a]; b = m.pop(a)
        while b != a and b in m: s.append(b); b = m.pop(b)
        z.append(s)
    return z


def dick(P, T, d, aussen='papier', innen='futter', rand=None, rund=.45):
    """Fläche mit Stoffdicke, Futter und gerundeter Kante."""
    n = normalen(P, T); k = len(P); X = [P, P - n * d]; F = [T, T[:, ::-1] + k]; M = [np.full(len(T), aussen, object), np.full(len(T), innen, object)]; o = 2 * k
    for s in randzuege(T):
        s = np.array(s); p, q = P[s], (P - n * d)[s]; t = np.roll(p, -1, 0) - np.roll(p, 1, 0); h = norm(np.cross(t, n[s])); m = len(s); ringe = [s]
        for w in (.25, .5, .75): X.append(p + (q - p) * w + h * d * rund * math.sin(w * math.pi)); ringe.append(np.arange(o, o + m)); o += m
        ringe.append(s + k)
        for a, b in zip(ringe, ringe[1:]): j = np.roll(np.arange(m), -1); F += [np.stack([a, b, b[j]], 1), np.stack([a, b[j], a[j]], 1)]; M += [np.full(2 * m, rand or aussen, object)]
    return np.concatenate(X), np.concatenate(F), np.concatenate(M)


def gefaltet(P, T, felder, saat, kipp=.35, halt=.25, abw=.015, heb=0, streck=1.5, fein=3, rund=2, unter=None, luft=.006):
    """Fläche in große Origami-Felder legen, Kanten weich brechen, über der unteren Lage halten."""
    _, L = faltflaechen(P, T, felder, saat, streck=streck, folgen=0); M, G, Z = faltnetz(P, T, L, abw, kipp=kipp, saat=saat, heb=heb, halt=halt, eben=100); M, G = teile_linear(M, G, fein); M = glaette(M, G, rund, .2)
    return (raus(M, G, unter, luft) if unter else M), G


def gekantet(P, T, zahl, unter, luft=.012, fein=3, rund=1):
    """Fläche glätten und auf wenige große ebene Dreiecke zurückführen: scharf gefaltetes Papier."""
    X = glaette(P, T, 14, .5)
    for u in unter: X = raus(X, T, u, luft + .006)
    me = bpy.data.meshes.new('k'); me.from_pydata(X.tolist(), [], T.tolist()); o = bpy.data.objects.new('k', me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; m = o.modifiers.new('d', 'DECIMATE'); m.ratio = zahl / len(T); m.use_collapse_triangulate = True
    me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); X = np.array([v.co[:] for v in me.vertices]); F = np.array([p.vertices[:] for p in me.polygons]); bpy.data.objects.remove(o, do_unlink=True); n = normalen(X, F); r = np.zeros(len(X)); r[np.unique(kanten_rand(F)[1])] = 1; X = X + n * (np.random.default_rng(4).uniform(-.012, .034, len(X)) * (1 - r))[:, None]; X, F = teile_linear(X, F, fein)
    for u in unter: X = raus(X, F, u, luft * .6)
    return glaette(X, F, rund, .2), F


def auflage(poly, blick, grund, laenge=.012, ab=.006):
    """Schnittteil: Vieleck in der Ansicht (Rechts-/Hochachse) auf die Fläche 'grund' legen. blick: 'v' vorn, 'h' hinten, 'l' links. ab: Zahl oder f(u, v)."""
    q = np.array(poly, float); bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in q]); bmesh.ops.triangulate(bm, faces=[f]); bm.verts.index_update(); P = np.array([v.co[:] for v in bm.verts]); T = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); P, T = gleichmaessig(P, T, laenge, 5)
    r = {'v': A(0, 1, 0), 'h': A(0, -1, 0), 'l': A(-1, 0, 0)}[blick]; e = {'v': A(1, 0, 0), 'h': A(1, 0, 0), 'l': A(0, 1, 0)}[blick]; X = np.zeros_like(P); fehlt = []
    for i, (u, v, _) in enumerate(P):
        o = e * u + A(0, 0, v) - r * .6; h = min((g.ray_cast(Vector(o), Vector(r)) for g in (grund if isinstance(grund, tuple) else (grund,))), key=lambda h: 9 if h[0] is None else h[3]); a = ab(u, v) if callable(ab) else ab
        if h[0] is None or h[3] > .95: fehlt.append(i); X[i] = np.nan
        else: X[i] = np.array(h[0]) - r * a
    if fehlt:
        g = ~np.isnan(X[:, 0]); t = KDTree(int(g.sum())); gi = np.nonzero(g)[0]; [t.insert((*P[i, :2], 0), int(i)) for i in gi]; t.balance()
        for i in fehlt: j = t.find((*P[i, :2], 0))[1]; X[i] = X[j] + e * (P[i, 0] - P[j, 0]) + A(0, 0, P[i, 1] - P[j, 1])
    n = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]).sum(0)
    if n @ r > 0: T = T[:, ::-1]
    return X, T


def linie(X, T, wahl):
    """Randpunkte, für die wahl(Punkt) gilt, als Goldlinie."""
    return [np.array([X[i] for i in s if wahl(X[i])]) for s in randzuege(T)]


def rohr(pts, r, m=8, quer=None, zu=True):
    """Runder oder flacher Strang entlang von Punkten; r Zahl/Liste, quer: (Breite, Dicke)-Verhältnis mit Normale."""
    p = np.asarray(pts, float); n = len(p); r = np.broadcast_to(np.asarray(r, float), (n,)); t = norm(np.gradient(p, axis=0)); N = A(0, 0, 1) if abs(t[0][2]) < .9 else A(0, -1, 0); P, F = [], []
    N = norm(N - t[0] * (N @ t[0]))
    for i in range(n):
        N = norm(N - t[i] * (N @ t[i])); B = np.cross(t[i], N)
        for j in range(m): w = 2 * np.pi * j / m; P.append(p[i] + (N * np.cos(w) + B * np.sin(w)) * r[i])
    for i in range(n - 1):
        for j in range(m): k = (j + 1) % m; F += [(i * m + j, i * m + m + j, i * m + m + k), (i * m + j, i * m + m + k, i * m + k)]
    for j in range(1, m - 1): F += [(0, j, j + 1), ((n - 1) * m, (n - 1) * m + j + 1, (n - 1) * m + j)]
    F = np.array(F); P = np.array(P); c = P[F].mean(1); s = (np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]) * (c - p[np.minimum(F[:, 0] // m, n - 1)])).sum()
    return P, F if s > 0 else F[:, ::-1]


# ------------------------------------------------------------------------------------------------ Mantel
def mantel(f, grund, hemd_, hose_):
    J = f.J; hb = baum(*hemd_); M, G = gekantet(*grund, 170, (hb, baum(f.P, f.T)), .013); teile = []; jb = baum(M, G); nk, sl, sr = J['neck_01'], J['upperarm_l'], J['upperarm_r']; sx = J['spine_03'][0]
    offen = lambda p: p[1] < J['spine_03'][1] - .02 and abs(p[0] - sx) < .13 and p[2] < nk[2] + .02
    vk = lambda z: ip(z, [1.05, 1.12, 1.27, 1.45, 1.55, 1.63], [.105, .100, .105, .098, .078, .058]); mx = lambda z: ip(z, [1.05, 1.62], [J['spine_01'][0], nk[0]])
    M, G = groesstes(*schneide(M, G, lambda X: np.where(X[:, 1] < J['spine_03'][1] - .02, np.abs(X[:, 0] - mx(X[:, 2])) - vk(X[:, 2]) - .010, 1)))   # vordere Kante sauber unter dem Revers abschneiden
    teile.append(Teil('jacke', *dick(M, G, .007, 'papier', 'papier', rund=.2), budget=4200, gold=[]))
    # Schultertuch links: drei übereinanderliegende, nach unten abstehende Faltlagen
    c0 = A(sl[0] - .055, sl[1] + .012, 0); lagen = [((-98, -.15), (-66, -.235), (-26, -.13), (16, -.225), (52, -.14), (90, -.20)), ((-94, -.045), (-54, -.135), (-8, -.050), (40, -.130), (84, -.055))]
    for i, la in enumerate(lagen):
        n = 7; m = len(la); ab = (.018, .038)[i]; auf = (.050, .056)[i]; g = np.zeros((n, m, 3)); w = np.radians([a_ for a_, _ in la])
        for j in range(m):
            d = A(np.cos(w[j]), np.sin(w[j]), 0); tief = la[j][1]
            for k in range(n):
                u = k / (n - 1)
                if k < 2: p = np.zeros(3)
                else:
                    z = sl[2] + .020 + (tief - .020) * (k - 2) / (n - 3); h = jb.ray_cast(Vector(c0 + d * .6 + A(0, 0, max(z, sl[2] - .22))), Vector(-d)); v = (k - 2) / (n - 3); r = min(.6 - h[3], .19) if h[0] is not None else .1; p = c0 + d * (max(r, .085) + ab + auf * v ** 1.5) + A(0, 0, z)
                g[k, j] = p + d * (.026 * (j % 2) * min(1, k / 4)) * (k > 1)
        for j in range(m):                                             # Ansatz: vom Kragen glatt über die Schulter
            wn = np.clip(w[j], -.72, 1.05); q0 = A(nk[0] + .088 * np.cos(wn), nk[1] + .012 + .092 * np.sin(wn), 0); h = jb.ray_cast(Vector((q0[0], q0[1], 2)), Vector((0, 0, -1))); g[0, j] = (np.array(h[0]) if h[0] is not None else A(q0[0], q0[1], sl[2] + .04)) + A(0, 0, ab); x = (g[0, j] + g[2, j]) / 2 + A(0, 0, .02); h = jb.find_nearest(Vector(x)); g[1, j] = np.array(h[0]) + np.array(h[1]) * ab
        P = g.reshape(-1, 3); T = np.array([x for k in range(n - 1) for j in range(m - 1) for x in ((k * m + j, k * m + j + 1, k * m + m + 1 + j), (k * m + j, k * m + m + 1 + j, k * m + m + j))]); 
        if np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])[(n - 3) * (m - 1) * 2 + m] @ A(1, 0, 0) < 0: T = T[:, ::-1]
        hem = np.concatenate([a_ + (b_ - a_) * np.linspace(0, 1, 14)[:, None] for a_, b_ in zip(g[-1], g[-1][1:])]); P, T = teile_linear(P, T, 3); P = raus(P, T, jb, .012 + .012 * i); P = glaette(P, T, 2, .3); X, F, mm = dick(P, T, .006); mm[(mm == 'futter') & (X[F].mean(1)[:, 2] > sl[2] - .08)] = 'papier'; teile.append(Teil('tuch%d' % i, X, F, mm, 'tuch', 900, gold=[hem]))
    # Revers und Stehkragen: scharf geschnitten
    vk_, mx_ = vk, mx; vk = lambda z: float(vk_(z)); mx = lambda z: float(mx_(z))
    for g, pol in ((-1, [(0, 1.625), (.062, 1.600), (.098, 1.515), (.074, 1.490), (.128, 1.440), (.070, 1.290), (.016, 1.130), (0, 1.13)]), (1, [(0, 1.625), (.030, 1.600), (.040, 1.500), (.046, 1.400), (.050, 1.330), (.044, 1.240), (.014, 1.120), (0, 1.12)])):
        q = [(mx(z) + g * (vk(z) - .010 + x), z) for x, z in pol]; q = q[:-1] + [(mx(z) + g * (vk(z) - .010), z) for z in (1.13, 1.27, 1.45, 1.55)]; P, T = auflage(q, 'v', (jb, hb), .012, lambda u, v: .016 + .05 * max(0, abs(u - mx(v)) - vk(v)) * 1.2); P = glaette(P, T, 16, .1)
        for _ in range(3):                                         # nirgends unter die Jacke tauchen
            for i, p in enumerate(P): h = jb.ray_cast(Vector((p[0], p[1] - .5, p[2])), Vector((0, 1, 0))); P[i, 1] = min(p[1], p[1] - .5 + h[3] - .019) if h[0] is not None else p[1]
            P = glaette(P, T, 2, .15)
        X, F, m = dick(P, T, .008, 'papier', 'papier', rund=.5); teile.append(Teil('revers', X, F, m, budget=420, gold=linie(P, T, lambda p: abs(p[0] - mx(p[2])) > vk(p[2]) + .008)))
    K = []; n = 11
    for i in range(n):                                                 # Kragen: hinten hoch, vorn in lange scharfe Spitzen auslaufend, oben nach außen gelegt
        w = np.radians(-122 + 244 * i / (n - 1)); c, s = np.cos(w), np.sin(w); v = abs(w) / np.radians(122); h = .070 - .010 * v; r = .074 + .010 * v
        b = A(nk[0] + s * r, nk[1] + .012 + c * (r + .008), nk[2] - .008 - .030 * v ** 2); a = A(s, c, 0); knick = .0045 * (1 if i % 2 else -1); sp = v ** 6
        K += [b - A(0, 0, .035) + a * .012, b + a * (.006 + knick) + A(0, 0, h * .55), b + a * (.014 + knick) + A(0, 0, h), b + a * (.034 + .010 * v + knick) + A(0, 0, h * .78 - .010 * sp), b + a * (.056 + .022 * v ** 3 + knick) + A(0, -.022 * sp, h * .08 - .050 * sp)]
    F = [x for i in range(n - 1) for j in range(4) for x in ((i * 5 + j, i * 5 + 5 + j, i * 5 + 6 + j), (i * 5 + j, i * 5 + 6 + j, i * 5 + 1 + j))]; P, T = teile_linear(np.array(K), np.array(F), 3); P = glaette(P, T, 1, .2); X, F, m = dick(P, T, .006, 'papier', 'papier'); teile.append(Teil('kragen', X, F, m, budget=900, gold=[np.array(K).reshape(n, 5, 3)[:, 4]]))
    # Rücken: schräg überlappende Bahn, aus deren Faltung der rote Kranich entsteht
    rx = J['spine_03'][0]; q = np.array([(-.175, 1.560), (-.060, 1.605), (.070, 1.600), (.170, 1.545), (.150, 1.400), (.140, 1.240), (.110, 1.130), (-.020, 1.085), (-.130, 1.150), (-.150, 1.300), (-.165, 1.440), (.015, 1.450), (-.030, 1.280), (.060, 1.350)])
    from mathutils.geometry import delaunay_2d_cdt
    T = np.array([f_ for f_ in delaunay_2d_cdt([Vector(p) for p in q], [], [], 0, 1e-6)[2]]); P = np.zeros((len(q), 3)); hebung = .012 * np.array([0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1.6, .2, .4])
    for i, (x, z) in enumerate(q): h = jb.ray_cast(Vector((rx + x, 1, z)), Vector((0, -1, 0))); P[i] = (rx + x, (h[0][1] if h[0] is not None else .1) + .012 + hebung[i], z)
    P, T = teile_linear(P, T, 4); not_ = [(.010 - (p[1] - h[0][1])) for p in P for h in (jb.ray_cast(Vector((p[0], 1, p[2])), Vector((0, -1, 0))),) if h[0] is not None]; P[:, 1] += np.clip(np.percentile(not_, 99.5), 0, .045); P = glaette(P, T, 2, .15)
    if (np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]).sum(0))[1] < 0: T = T[:, ::-1]
    X, F, m = dick(P, T, .007); teile.append(Teil('ruecken', X, F, m, budget=900, gold=linie(P, T, lambda p: p[0] > rx + .03 and p[2] < 1.45 or p[2] < 1.16))); rb = baum(P, T)
    kran = [[(-.135, .118), (-.040, .052), (-.020, -.010)], [(-.115, .092), (-.026, -.016), (-.050, -.030)], [(-.014, -.004), (.014, -.066), (-.016, -.098), (-.040, -.044)], [(-.006, -.012), (.060, -.036), (.020, -.066)], [(.068, -.034), (.030, -.074), (.050, -.058), (.104, .040)], [(.104, .046), (.092, .020), (.142, .036)], [(-.020, -.104), (.010, -.076), (-.004, -.120)], [(-.026, -.112), (-.012, -.126), (-.075, -.190)]]
    for i, p in enumerate(kran):
        c = np.mean(p, 0); q = [(rx - (c[0] + (x - c[0]) * .97) * 1.18, 1.385 + (c[1] + (z - c[1]) * .97) * 1.18) for x, z in p]; k = (i * 7 % 5 - 2) * .10; P, T = auflage(q, 'h', rb, .010, lambda u, v: .0065 + .10 * k * (u - rx + c[0]))
        X, F, m = dick(P, T, .004, 'rot', 'rot'); teile.append(Teil('kranichfeld', X, F, m, 'koerper', 60, gold=[np.concatenate([P[s] for s in map(np.array, randzuege(T))])] if i in (0, 3) else ()))
    # Umgeschlagene Ärmel und dunkle Bündchen
    for s, g in (('l', 1), ('r', -1)):
        a, b = J['lowerarm_' + s], J['hand_' + s]; d = norm(b - a); L = np.linalg.norm(b - a); u = norm(np.cross(d, A(0, 0, 1))); v = np.cross(d, u); m = 10
        def ring(t, r, zack=0, k=0): return [a + d * L * (t + zack * abs(((j / m * 5 + k) % 1) * 2 - 1)) + (u * np.cos(2 * np.pi * j / m) + v * np.sin(2 * np.pi * j / m)) * r * (1 + (.05 if m < 20 else .01) * (1 if (j if m < 20 else j // 4) % 2 else -1)) for j in range(m)]
        def mantelrohr(name, ringe, mat, inn, dk, bud, gold=False):
            P = np.array([p for r in ringe for p in r]); T = np.array([x for i in range(len(ringe) - 1) for j in range(m) for x in ((i * m + j, i * m + (j + 1) % m, i * m + m + (j + 1) % m), (i * m + j, i * m + m + (j + 1) % m, i * m + m + j))]); c = P[T].mean(1); 
            if (np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]) * (c - a - np.outer((c - a) @ d, d))).sum() < 0: T = T[:, ::-1]
            P, T = teile_linear(P, T, 3 if m < 20 else 1); P = glaette(P, T, 1, .2); X, F, mm = dick(P, T, dk, mat, inn); teile.append(Teil(name, X, F, mm, 'unterarm_' + s, bud, gold=[np.array(ringe[-1] + ringe[-1][:1])] if gold else ()))
        mantelrohr('umschlag', [ring(.09, .066), ring(.13, .077), ring(.24, .079), ring(.32, .078, .05, .3), ring(.37, .072, .05, .3)], 'papier', 'futter', .006, 520, True); m = 40
        mantelrohr('buendchen', [ring(.24, .050), ring(.38, .054), ring(.44, .056), ring(.50, .054), ring(.53, .047)], 'hemd', 'hemd', .006, 360)
    return teile, (M, G)


def schoss(f, hose_, jacke):
    """Mantelbahnen: wenige große, nach unten weit aufgehende Papierlagen, die schon über der Taille aus der Jacke wachsen; jede hängt an einem eigenen Knochen.
    Spalten: (Winkel, Höhe oben, Höhe unten, Abstand unten); 0 Grad = vorn, plus = links."""
    J = f.J; hb = baum(*hose_); jb = baum(*jacke); c = A(J['pelvis'][0], .012, 0); teile = []
    def aussen(b, w, z, ersatz): s = A(np.sin(w), -np.cos(w), 0); h = b.ray_cast(Vector(c + s * .6 + A(0, 0, z)), Vector(-s)); return (.6 - h[3]) if h[0] is not None and h[3] < .55 else ersatz
    def innen(w, z, ersatz): s = A(np.sin(w), -np.cos(w), 0); h = jb.ray_cast(Vector(c + A(0, .01, z)), Vector(s)); return h[3] + .012 if h[0] is not None and h[3] < .24 else ersatz
    def bahn(kn, cols, lage=0., mat='papier', inn='futter', dk=.006, gold='', reihen=5, bud=520, knick=.012, decke=None):
        w = np.radians([c_[0] for c_ in cols]); m = len(cols); P = []; zf = np.random.default_rng(int(abs(cols[0][0]) * 7 + 3))
        for i in range(reihen):
            t = i / (reihen - 1)
            for j in range(m):
                _, zo, zu, ru = cols[j]; z = zo + (zu - zo) * t; r0 = max(innen(w[j], max(zo, 1.075), .15), aussen(hb, w[j], 1.04, .15) + .012) + .010 + lage; r = r0 + (ru + lage - r0) * (.45 * t + .55 * t ** 2) + knick * (1 if j % 2 else -1) * min(1, t * 1.6)
                if z > 1.06: r = max(r, innen(w[j], z, .12) + .009 + lage)
                elif z > .55: r = max(r, aussen(hb, w[j], z, .1) + .018 + lage)
                r += (.024 * zf.random() - .004) * (0 < i) * (i < reihen - 1) * (mat == 'papier'); zj = z + (.05 * (zf.random() - .5)) * (0 < i < reihen - 1); wj = w[j] + .10 * (zf.random() - .5) * (0 < i < reihen - 1) * (0 < j < m - 1); P.append(c + A(np.sin(wj) * r, -np.cos(wj) * r, zj))
        T = np.array([x for i in range(reihen - 1) for j in range(m - 1) for x in (((i * m + j, i * m + m + j, i * m + m + 1 + j), (i * m + j, i * m + m + 1 + j, i * m + j + 1)) if (i + j) % 2 else ((i * m + j, i * m + m + j, i * m + j + 1), (i * m + j + 1, i * m + m + j, i * m + m + 1 + j)))]); P = np.array(P); n = np.cross(P[T[0][1]] - P[T[0][0]], P[T[0][2]] - P[T[0][0]])
        if n @ (P[T[0][0]] - c) * 1 < 0: T = T[:, ::-1]
        g = P.reshape(reihen, m, 3); gl = ([g[:, 0]] if 'a' in gold else []) + ([g[:, -1]] if 'e' in gold else []) + ([g[-1]] if 'u' in gold else []) + ([g[0]] if 'o' in gold else []) + ([g[:, 1]] if 'm' in gold else [])
        def dicht(l): return np.concatenate([a + (b - a) * np.linspace(0, 1, 24)[:, None] for a, b in zip(l, l[1:])])
        P, T = teile_linear(P, T, 4); P = glaette(P, T, 1, .15)
        if decke:                                                  # rote Lage bleibt unter dem Papier
            for k, p in enumerate(P):
                s = (p - c) * A(1, 1, 0); ra = np.linalg.norm(s); s = s / ra; h = decke.ray_cast(Vector(p * A(0, 0, 1) + c * A(1, 1, 0) + s * .8), Vector(-s))
                u = ra - (.8 - h[3]) + .022 if h[0] is not None else 0
                if 0 < u < .11: P[k] -= s * u
            P = glaette(P, T, 2, .3)
        X, F, mm = dick(P, T, dk, mat, inn); teile.append(Teil('bahn', X, F, mm, kn, bud, gold=[dicht(l) for l in gl]))
    bahn('schoss_vr', [(-36, 1.20, .27, .31), (-50, 1.18, .42, .34), (-68, 1.17, .54, .38), (-92, 1.22, .38, .42)], .010, gold='am'); bahn('schoss_vl', [(33, 1.16, .66, .28), (48, 1.19, .46, .35), (62, 1.21, .30, .40), (90, 1.16, .60, .40)], .010, gold='au')
    bahn('schoss_hr', [(-80, 1.15, .58, .38), (-104, 1.20, .40, .42), (-126, 1.24, .30, .42), (-150, 1.20, .46, .37), (-174, 1.17, .64, .32)], .002, gold='um'); bahn('schoss_hl', [(78, 1.13, .64, .39), (102, 1.18, .44, .42), (128, 1.23, .30, .43), (152, 1.26, .30, .42), (174, 1.23, .46, .37), (197, 1.20, .68, .32)], .018, gold='eo')
    decke = baum(np.concatenate([t.P for t in teile]), np.concatenate([t.T + sum(len(x.P) for x in teile[:i]) for i, t in enumerate(teile)]))
    rot = dict(decke=decke, knick=.004, mat='rot', inn='rot', dk=.005, bud=280)
    bahn('schoss_vr', [(-52, 1.08, .50, .37), (-84, 1.08, .20, .42), (-112, 1.08, .50, .45)], -.024, **rot); bahn('schoss_vl', [(58, 1.08, .48, .39), (88, 1.08, .17, .43), (116, 1.08, .50, .45)], -.024, **rot)
    bahn('schoss_hl', [(124, 1.08, .46, .43), (154, 1.08, .18, .39), (182, 1.08, .52, .38)], -.024, **rot); bahn('schoss_hr', [(-184, 1.08, .52, .38), (-152, 1.08, .20, .39), (-124, 1.08, .48, .43)], -.024, **rot)
    return teile
