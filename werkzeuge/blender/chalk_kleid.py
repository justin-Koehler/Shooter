"""Chalk V3: Kleidung. Shirt, Hose und Bomberjacke sind Stoffsimulationen mit wenigen gesetzten Falten; Bündchen, Kragen, Taschen und Nähte liegen als Lagen darauf."""
from ori_kleid import *

LR = (('l', 1), ('r', -1))
weich = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
handweg = lambda f, r=.06: (lambda X: np.min([f.abstand(X, 'lowerarm_' + s, 'middle_03_' + s) for s in 'lr'], 0) - r)
bein = lambda f, X, s: np.where(X[:, 2] > f.J['calf_' + s][2], f.achse(X, 'thigh_' + s, 'calf_' + s), 1 + f.achse(X, 'calf_' + s, 'foot_' + s))   # 0 Hüfte, 1 Knie, 2 Knöchel


def ohnearme(f): return 1 - f.w(*f.armteile('l'), *f.armteile('r'), 'upperarm_l', 'upperarm_r', 'clavicle_l', 'clavicle_r')


def zellfalten(X, F, mass, tiefe, saat, wo=1.):
    """Große Stofffalten: gewölbte Felder mit scharfen Tälern dazwischen, quer zum Lauf gestreckt (Zellmuster)."""
    from mathutils.kdtree import KDTree
    g = np.random.default_rng(saat); N = norm(glaette(normalen(X, F), F, 12)); q = X + .22 * np.array(mass)[2] * np.sin(X[:, [1, 2, 0]] * 23 + saat); q = q @ np.array([[1, 0, .35], [0, 1, -.2], [-.35, .2, 1]]).T / np.array(mass); lo, hi = np.floor(q.min(0)) - 1, np.ceil(q.max(0)) + 1; G = np.stack(np.meshgrid(*[np.arange(a, b) for a, b in zip(lo, hi)], indexing='ij'), -1).reshape(-1, 3); G = G + g.random(G.shape) * .85; kd = KDTree(len(G)); [kd.insert(Vector(p), i) for i, p in enumerate(G)]; kd.balance()
    d = np.array([[r[2] for r in kd.find_n(Vector(p), 2)] for p in q]); h = np.clip((d[:, 1] - d[:, 0]) / .55, 0, 1); hub = tiefe * (h ** .7 - .45); return X + N * (hub * wo)[:, None]


def facette(X, F, ziel, weichheit=2, st=1.):
    """Stoff in klare, ebene Flächen legen: stark vereinfachtes Netz bilden und die feinen Punkte darauf ziehen; Kanten bleiben leicht gebrochen."""
    from held_koerper import netz
    o = netz('facette', X, F, []); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = ziel / len(F); bpy.context.view_layer.objects.active = o; dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg).to_mesh(); e.calc_loop_triangles(); Y = np.array([v.co[:] for v in e.vertices]); G = np.array([t.vertices[:] for t in e.loop_triangles]); bpy.data.objects.remove(o); b = baum(Y, G); r = np.zeros(len(X), bool); r[np.unique(kanten_rand(F)[1])] = 1
    Z = np.array([b.find_nearest(Vector(p))[0][:] for p in X]); Z[r] = X[r]
    for l in randzuege(F):                                     # Säume ruhig führen
        l = np.asarray(l); q = Z[l]
        if len(l) < 30: continue
        for _ in range(60): q = (np.roll(q, 1, 0) + 2 * q + np.roll(q, -1, 0)) / 4
        ecke = np.linalg.norm(q - Z[l], axis=1) > .022; Z[l] = np.where(ecke[:, None], Z[l], q)
    return glaette(X + (Z - X) * st, F, weichheit, .5)


def glocke(t, t0, b): return np.exp(-((t - t0) / b) ** 2)


def heben(X, F, hub):
    """Gesetzte Falten: Punkte entlang der ruhigen Normale heben oder senken, die Säume bleiben."""
    return X + norm(glaette(normalen(X, F), F, 10)) * (hub * ohnerand(X, F, 8))[:, None]


def hose(f):
    """Gerade, locker geschnittene Hose aus schwerem Stoff: liegt an der Hüfte an und bricht über dem Schuh."""
    P, T, J = f.P, f.T, f.J; z = P[:, 2]; ab = ip(z, [.08, .14, .22, .34, .50, .62, .76, .92, 1.02, 1.12, 1.18], [.040, .046, .042, .034, .032, .030, .034, .036, .026, .013, .008]) * ohnearme(f); H, F = huelle(P, T, ab, .010)
    enden = lambda X: np.min([np.where((X[:, 0] > J['pelvis'][0]) == (s == 'l'), .88 - f.achse(X, 'calf_' + s, 'foot_' + s), 9) for s in 'lr'], 0)
    H, F = schneide(H, F, enden, lambda X: 1.145 - X[:, 2], handweg(f)); H, F = groesstes(H, F); H, F = gleichmaessig(H, F, .0135); z = H[:, 2]; h = np.maximum(np.clip((z - 1.09) / .03, 0, 1), np.clip((.05 - enden(H)) / .04, 0, 1))
    X = tuch(H, F, [(P, T)], h, 45, wachs=ip(z, [.14, .30, .55, .85, 1.08], [.05, .05, .04, .03, .02]), steif=30, biegung=8, masse=.55, abstand=.004, quali=5)
    hub = 0
    for s, g in LR:
        t, w = beinlage(f, s, g)(X); hier = (X[:, 0] - J['pelvis'][0]) * g > 0; r = np.radians(w)
        hub = hub + hier * (-.009 * glocke(t - .05 * np.cos(r), 1.00, .045) + .008 * glocke(t - .05 * np.cos(r), 1.09, .05) * np.maximum(np.cos(r), .3)          # Knie
                            + .012 * glocke(t + .06 * np.sin(2 * r) * g, 1.66, .05) - .008 * glocke(t + .06 * np.sin(2 * r) * g, 1.74, .035)                         # Stauung über dem Schuh
                            + .007 * glocke(t - .0022 * (60 - w), .30, .04) * glocke(w, 0, 60))                                                                   # Zug von der Hüfte
    return heben(X, F, hub), F


def ohnerand(X, F, n=14):
    m = np.ones(len(X)); m[np.unique(kanten_rand(F)[1])] = 0; return glaette(np.repeat(m[:, None], 3, 1), F, n, .5)[:, 0] ** 2


def hemd(f, ho):
    P, T, J = f.P, f.T, f.J; z = P[:, 2]; ab = ip(z, [.96, 1.08, 1.3, 1.5, 1.60], [.048, .030, .018, .012, .007]) * (z < 1.70) * ohnearme(f); H, F = huelle(P, T, ab, .009); nk = J['neck_01']
    H, F = schneide(H, F, lambda X: X[:, 2] - 1.030 - .012 * np.sin(X[:, 0] * 14), lambda X: nk[2] - .012 + .30 * (X[:, 1] - nk[1]) - X[:, 2], lambda X: .185 - np.abs(X[:, 0] - J['spine_03'][0]), handweg(f)); H, F = groesstes(H, F); H, F = gleichmaessig(H, F, .012); z = H[:, 2]; r = np.zeros(len(H)); r[np.unique(kanten_rand(F)[1])] = 1; h = r * (z > 1.15)
    hb = baum(*ho); H = raus(H, F, hb, .010); X = tuch(H, F, [(P, T), ho], h, 40, wachs=ip(z, [1.0, 1.2, 1.4], [.05, .06, .02]), steif=18, biegung=4, masse=.3, abstand=.004, quali=5); return raus(kantig(X, F, .28, 5, 8), F, hb, .007), F


ARM = dict(r=.40, l=.86)                             # wie weit der Ärmel am Unterarm reicht: rechts hochgeschoben, links bis vor das Handgelenk


def armlauf(f, X, s): return np.where(X[:, 2] > f.J['lowerarm_' + s][2], f.achse(X, 'upperarm_' + s, 'lowerarm_' + s), 1 + f.achse(X, 'lowerarm_' + s, 'hand_' + s))


def jacke_grund(f, unter):
    """Kurze, leicht übergroße Bomberjacke: runde Schultern, weite Ärmel, der Rumpf bauscht über dem Saumbund."""
    P, T, J = f.P, f.T, f.J; z = P[:, 2]; ab = ip(z, [1.05, 1.15, 1.30, 1.48, 1.57, 1.63], [.050, .058, .046, .034, .016, .010]) * (z > 1.03) * (z < 1.70)
    for s in 'lr':
        e = ARM[s]; t = f.achse(P, 'lowerarm_' + s, 'hand_' + s); m = f.w(*f.armteile(s)); ab = np.where(m > .3, ip(t, [-.3, .0, .25, e - .05, e + .04, e + .2], [.048, .056, .056, .038, .022, .0]), ab); ta = f.achse(P, 'upperarm_' + s, 'lowerarm_' + s); ob = np.clip(norm(glaette(normalen(P, T), T, 10))[:, 2], 0, 1); ab = np.where((f.w('upperarm_' + s) > .4) & (m <= .3), ip(ta, [0, .35, 1], [.032, .040, .048]) - .012 * ob, ab)
    H, F = huelle(P, T, ab, .012, (), 10); nk, sx = J['neck_01'], J['spine_03'][0]; mx = lambda z: ip(z, [1.05, 1.62], [J['spine_01'][0], nk[0]])
    vo = lambda X: np.where(X[:, 1] < J['spine_03'][1] - .03, np.maximum(X[:, 0] - mx(X[:, 2]) - ip(X[:, 2], [1.08, 1.25, 1.45, 1.60], [.112, .100, .086, .070]), -(X[:, 0] - mx(X[:, 2])) - ip(X[:, 2], [1.08, 1.25, 1.45, 1.60], [.098, .094, .084, .070])), 1)
    arm = lambda X: np.min([np.where((X[:, 0] - sx) * g > .20, ARM[s] - f.achse(X, 'lowerarm_' + s, 'hand_' + s), 1) for s, g in LR], 0)
    H, F = schneide(H, F, arm, lambda X: np.hypot(X[:, 0] - nk[0], X[:, 1] - nk[1] - .012) - .082 + 9 * np.maximum(0, nk[2] - .16 - X[:, 2]), lambda X: nk[2] + .035 - X[:, 2], vo, lambda X: np.where(np.min([f.abstand(X, 'lowerarm_' + s, 'hand_' + s) for s in 'lr'], 0) < .11, 1, X[:, 2] - 1.125 + .10 * (X[:, 1] - .02))); H, F = groesstes(H, F); H, F = gleichmaessig(H, F, .0125)
    r = np.zeros(len(H)); r[np.unique(kanten_rand(F)[1])] = 1; seite = np.abs(H[:, 0] - sx) > .20; h = np.maximum(r * np.where(H[:, 2] > 1.52, .9, np.where(seite, 1, .7)), .6 * weich(1.60, 1.64, H[:, 2]))
    lauf = np.max([np.where((H[:, 0] - sx) * g > .20, armlauf(f, H, s), 0) for s, g in LR], 0); wa = np.where(lauf > 0, ip(lauf, [0, .3, .8, 1.2, 1.6], [.04, .07, .10, .10, .08]), .06)
    X = tuch(H, F, [(P, T), unter], h, 34, wachs=wa, steif=26, biegung=7, masse=.45, abstand=.006, quali=5, druck=.3)
    lauf = np.max([np.where((X[:, 0] - sx) * g > .20, armlauf(f, X, s), 0) for s, g in LR], 0); a = np.abs(X[:, 0] - sx); z = X[:, 2]; rumpf = lauf <= .1
    hub = rumpf * (.013 * glocke(z, 1.19, .035) - .007 * glocke(z + .55 * a, 1.40, .022) - .005 * glocke(z + .40 * a, 1.30, .022))          # Bausch über dem Saum, zwei Züge aus der Achsel
    for s, g in LR:
        hier = (X[:, 0] - sx) * g > .20; t = armlauf(f, X, s); dreh = .04 * np.sin(np.arctan2(X[:, 2] - J['lowerarm_' + s][2], X[:, 1] - J['lowerarm_' + s][1]))
        stellen = ((.20, .03, -.006), (1 + ARM[s] - .12, .045, .014), (1 + ARM[s] - .24, .035, -.010), (1 + ARM[s] - .34, .04, .008)) if s == 'r' else ((.90, .035, .009), (.99, .028, -.011), (1.09, .035, .009), (1 + ARM[s] - .13, .05, .013), (1 + ARM[s] - .25, .03, -.008))
        hub = hub + hier * sum(h * glocke(t + dreh, t0, b) for t0, b, h in stellen)
    return heben(X, F, hub), F


# ------------------------------------------------------------------------------------------------ Lagen
def ringnetz(ringe, zu=True):
    """Ringe (n, m, 3) zu einem Rohr verbinden."""
    g = np.asarray(ringe); n, m = g.shape[:2]; k = m if zu else m - 1; F = np.array([x for i in range(n - 1) for j in range(k) for x in ((i * m + j, i * m + (j + 1) % m, i * m + m + (j + 1) % m), (i * m + j, i * m + m + (j + 1) % m, i * m + m + j))]); return g.reshape(-1, 3), F


def aussen(P, F, a, d):
    """Flächen nach außen drehen (weg von der Achse a, d)."""
    c = P[F].mean(1); n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); return F if (n * (c - a - np.outer((c - a) @ d, d))).sum() > 0 else F[:, ::-1]


def bund(a, d, masse, mat, kn, name='bund', rippen=26, tief=.0022, bud=520, grund=None):
    """Geripptes Bündchen um die Achse a + d*t. masse: [(t, Radius)], grund: BVH, dessen Umriss die Form gibt."""
    d = norm(np.asarray(d, float)); u = norm(np.cross(d, A(0, 0, 1) if abs(d[2]) < .8 else A(0, 1, 0))); v = np.cross(d, u); m = rippen * 6; w = 2 * np.pi * np.arange(m) / m; e = np.cos(w)[:, None] * u + np.sin(w)[:, None] * v; g = []
    for t, r in masse:
        c = a + d * t; rr = np.full(m, r)
        if grund is not None:
            h = [grund.ray_cast(Vector(c), Vector(x)) for x in e]; q = np.array([x[3] if x[0] is not None and x[3] < .11 else np.nan for x in h]); q = np.where(np.isnan(q), np.nanmean(q), q)
            for _ in range(30): q = (np.roll(q, 1) + 2 * q + np.roll(q, -1)) / 4
            rr = q + r
        g.append(c + e * (rr + tief * np.sign(np.cos(w * rippen)) * np.abs(np.cos(w * rippen)) ** .6)[:, None])
    P, F = ringnetz(g); F = aussen(P, F, a, d); return Teil(name, *dick(P, F, .005, mat, mat), kn, bud, dichte=1.1)


def flicken(H, F, wahl, ab, dk, mat, name, kn, bud, glatt=3, fein=0, dichte=1.1):
    """Aufgesetzte Lage: Ausschnitt der Fläche, abgehoben, mit Seitenwänden."""
    Z, G = schneide(H, F, *(wahl if isinstance(wahl, (tuple, list)) else (wahl,)))
    if len(G) < 12: raise ValueError('Flicken leer: ' + name)
    Z, G = groesstes(Z, G)
    if fein: Z, G = verfeinere(Z, G, fein)
    n = norm(glaette(normalen(Z, G), G, 6)); r = np.zeros(len(Z)); r[np.unique(kanten_rand(G)[1])] = 1; Z = glaette(Z, G, glatt, .3) + n * ab; return Teil(name, *dick(Z, G, dk, mat, mat, rund=.25), kn, bud, dichte=dichte), (Z, G)


def leg(poly, blick, grund, laenge=.010, ab=.004, rechts=None, weit=.6):
    """Schnittteil: Vieleck (rechts/hoch, Weltmaß) aus Richtung 'blick' auf eine Fläche legen; bleibt gerade und sauber an den Kanten."""
    d = norm(np.asarray(blick, float)); e = norm(np.cross(d, A(0, 0, 1))) if rechts is None else np.asarray(rechts, float); q = np.array(poly, float); bm = bmesh.new(); bm.faces.new([bm.verts.new((x, y, 0)) for x, y in q]); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.verts.index_update(); P = np.array([v.co[:] for v in bm.verts]); T = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); P, T = gleichmaessig(P, T, laenge, 5); X = []; tief = []
    for u, v, _ in P: o = e * u + A(0, 0, v) - d * weit; h = grund.ray_cast(Vector(o), Vector(d)); tief.append(h[3] if h[0] is not None and h[3] < weit * 2 else np.nan)
    t = np.array(tief); t = np.where(np.isnan(t), np.nanmedian(t), t); t = np.minimum(t, np.nanmedian(t) + .035); X = P[:, :1] * e + np.outer(P[:, 1], A(0, 0, 1)) + np.outer(t - weit - ab, d); X = glaette(X, T, 4, .4); n = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]).sum(0); return X, (T if n @ d < 0 else T[:, ::-1])


def beinlage(f, s, g):
    """Koordinaten auf dem Bein: t (0 Hüfte .. 1 Knie .. 2 Knöchel) und Winkel (0 vorn, 90 außen)."""
    def k(X):
        t = bein(f, X, s); a = f.J['thigh_' + s] + np.clip(t, 0, 1)[:, None] * (f.J['calf_' + s] - f.J['thigh_' + s]) + np.clip(t - 1, 0, 1.2)[:, None] * (f.J['foot_' + s] - f.J['calf_' + s]); d = X - a; return t, np.degrees(np.arctan2(d[:, 0] * g, -d[:, 1]))
    return k


def hosenteile(f, ho):
    J = f.J; te = []; X, F = verfeinere(*ho); X = facette(X, F, 250, 2); te.append(Teil('hose', *dick(X, F, .004, 'hose', 'hose'), budget=5200)); hx = J['pelvis'][0]
    for s, g in LR:
        k = beinlage(f, s, g); halb = lambda X: (X[:, 0] - hx) * g - .01
        def feld(t0, t1, w0, w1): return lambda X: (lambda t, w: np.minimum(np.minimum(np.minimum(t - t0, t1 - t) * .45, np.minimum(w - w0, w1 - w) * .0018), halb(X)))(*k(X))
        # schräge Eingrifftasche: Umschlag
        t, _ = flicken(X, F, lambda X: (lambda t, w: np.minimum(np.minimum(.006 - np.abs((t - .11) * .47 - (w - 48) * .0016), np.minimum(w - 22, 74 - w) * .0018), halb(X)))(*k(X)), .003, .004, 'hose2', 'eingriff', 'koerper', 120, 1); te.append(t)
    t, _ = flicken(X, F, lambda X: np.minimum(.022 - np.abs(X[:, 2] - 1.085), 1), .004, .005, 'hose2', 'hosenbund', 'rumpf', 320, 2); te.append(t)
    # Flicken über der linken Tasche und am rechten Knie
    return te


def jackenteile(f, ja, he):
    J = f.J; te = []; X, F = verfeinere(*ja); X = facette(X, F, 330, 2); nk, sx = J['neck_01'], J['spine_03'][0]; mi = lambda X: X[:, 0] - sx
    te.append(Teil('jacke', *dick(X, F, .012, 'jacke', 'futter', rund=.5), budget=8200, dichte=1.15)); jb = baum(X, F)
    a, d = J['lowerarm_r'], J['hand_r'] - J['lowerarm_r']; L = np.linalg.norm(d); e = ARM['r']; ko = baum(f.P, f.T)          # rechts: hochgeschoben, der Stoff liegt als Wulst auf dem Unterarm
    te.append(bund(a, d, [(L * (e - .11), .030), (L * (e - .07), .047), (L * (e - .02), .040), (L * (e + .02), .049), (L * (e + .07), .034), (L * (e + .08), .010)], 'jacke', 'unterarm_r', 'bund', 20, 0., 620, ko))
    a, d = J['lowerarm_l'], J['hand_l'] - J['lowerarm_l']; L = np.linalg.norm(d); e = ARM['l']                              # links: weiter gerippter Abschluss
    te.append(bund(a, d, [(L * (e - .13), .030), (L * (e - .10), .044), (L * (e + .05), .041), (L * (e + .09), .030), (L * (e + .08), .016)], 'jacke2', 'unterarm_l', 'bund', 24, .0036, 900, ko))
    for l in randzuege(F):                                                                                                  # gerippter Bund am Saum
        q = X[l]; unten = (np.abs(q[:, 2] - 1.125 + .10 * (q[:, 1] - .02)) < .045) & (np.min([f.abstand(q, 'lowerarm_' + s, 'hand_' + s) for s in 'lr'], 0) > .10)
        if unten.sum() < 20: continue
        i = int(np.argmin(unten)); unten = np.roll(unten, -i); q = np.roll(q, -i, 0); p = q[unten]
        for _ in range(8): p[1:-1] = (p[:-2] + 2 * p[1:-1] + p[2:]) / 4
        lg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; n = max(24, int(lg[-1] / .006)); u = np.linspace(0, lg[-1], n); p = np.stack([np.interp(u, lg, p[:, k]) for k in range(3)], 1)
        te.append(Teil('saumbund', *rohr(p + A(0, 0, .010), .017 + .0022 * (np.arange(n) % 2), 8), 'jacke2', 'bauch', 620, dichte=1.2))
    # Stehkragen: hoch, vorn ungleich, leicht nach außen gelegt
    n = 41; R = []
    for i in range(n):
        w = np.radians(-128 + 256 * i / (n - 1)); c, s = np.cos(w), np.sin(w); v = abs(w) / np.radians(128); li = s > 0; q = A(nk[0] + s * .088, nk[1] + .012 + c * .088, 0); h = jb.ray_cast(Vector((q[0], q[1], 2)), Vector((0, 0, -1))); z = h[0][2] if h[0] is not None else nk[2] - .02 - .05 * v; R.append((s, c, v, li, z))
    z = np.array([r[4] for r in R]); 
    cw = np.array([[1, r[1], r[0]] for r in R]); z = cw @ np.linalg.lstsq(cw, z, rcond=None)[0] - .004
    g_ = []
    for h_, r_ in ((-.012, .088), (.010, .087), (.030, .088), (.050, .092), (.066, .099), (.072, .102)):
        ring = []
        for (s, c, v, li, _), z0 in zip(R, z): k = h_ / .072; hoch = (.070 if li else .058) * (1 + .10 * v ** 3); ring.append(A(nk[0] + s * (r_ + (.016 * v ** 2) * max(k, 0)), nk[1] + .012 + c * (r_ + .004) - .010 * v ** 3 * max(k, 0), z0 + hoch * k + .010 * (.5 - .5 * np.cos(4 * w)) * 0))
        g_.append(ring)
    P, G = ringnetz(g_, False); G = aussen(P, G, nk, A(0, 0, 1)); P, G = verfeinere(P, G); te.append(Teil('kragen', *dick(P, G, .013, 'jacke', 'futter', rund=.5), 'brust', 900, dichte=1.1))
    # Reißverschluss an beiden Vorderkanten, Saum, Schulter- und Ärmelnähte
    for l in randzuege(F):
        q = X[l]; vo = (q[:, 1] < J['spine_03'][1] - .02) & (np.abs(q[:, 0] - sx) < .17) & (q[:, 2] > 1.150) & (q[:, 2] < nk[2] - .03)
        if vo.sum() < 20: continue
        for gg in (1, -1):
            i = np.nonzero(vo & ((q[:, 0] - sx) * gg > .02))[0]
            if len(i) < 8: continue
            p = q[i]; p = p[np.argsort(p[:, 2])]; zz = np.linspace(p[0, 2], p[-1, 2], 46); p = np.stack([np.interp(zz, p[:, 2], p[:, 0]), np.interp(zz, p[:, 2], p[:, 1]), zz], 1)
            for _ in range(4): p[1:-1] = (p[:-2] + 2 * p[1:-1] + p[2:]) / 4
            te.append(Teil('reissband', *rohr(p + A(-gg * .004, -.003, 0), .0075, 6), 'futter', 'koerper', 240)); te.append(Teil('reiss', *rohr(p + A(-gg * .011, -.006, 0), .0042 + .0012 * (np.arange(46) % 2), 6), 'metall', 'koerper', 360, dichte=1.6))
            if gg < 0: a = p[1] + A(.010, -.012, .01); te.append(Teil('zipper', *rohr([a, a + A(.002, -.004, -.020), a + A(.001, -.002, -.052)], [.004, .008, .009], 6), 'gelb', 'bauch', 90, dichte=1.5))
    return te, (X, F)
