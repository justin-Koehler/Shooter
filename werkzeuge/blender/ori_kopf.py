"""Ori: Kopf. Haut mit Mimikformen, Augen, Wimpern und eine Frisur aus einzeln geformten Strähnen mit lockerem Knoten."""
from ori_kleid import *
from held_koerper import DATEN

MIMIK = dict(blinzeln={'eyeBlinkLeft': 1, 'eyeBlinkRight': 1}, laecheln={'mouthSmileLeft': .55, 'mouthSmileRight': .8, 'cheekSquintRight': .4, 'cheekSquintLeft': .25}, ernst={'browDownLeft': .7, 'browDownRight': .7, 'eyeSquintLeft': .45, 'eyeSquintRight': .45, 'noseSneerLeft': .15, 'noseSneerRight': .15}, sprechen={'jawOpen': .45, 'mouthFunnel': .15}, staunen={'browInnerUp': .8, 'browOuterUpLeft': .7, 'browOuterUpRight': .7, 'eyeWideLeft': .5, 'eyeWideRight': .5})


def verschiebung(k, ziele):
    d = np.zeros_like(k.V)
    for n, w in ziele.items():
        for l in open(DATEN + '/../faceunits01/targets/faceunits/' + n + '.target'):
            s = l.split()
            if len(s) == 4 and s[0][0] != '#': v = [float(x) for x in s[1:]]; d[int(s[0])] += w * k.s * np.array([v[0], -v[2], v[1]])
    return d


class Schaedel:
    """Kopf in Ruhelage: Richtung (Azimut 0 = vorn, + = links; Höhe) -> Punkt auf der Haut, dazu die Lage in der Haltung."""
    def __init__(self, k, Q, T):
        self.k = k; e = k.punkt('joint-l-eye'); self.e = e; o = Q[:, 2].max(); m = Q[:, 2] > e[2] - .05; self.c = A(0, (Q[m][:, 1].min() + Q[m][:, 1].max()) / 2 + .004, e[2] + .012); self.b = baum(Q, T); self.oben = o

    def ri(self, a, h): a, h = np.radians(a), np.radians(h); return A(np.sin(a) * np.cos(h), -np.cos(a) * np.cos(h), np.sin(h))
    def p(self, a, h, auf=0.):
        r = self.ri(a, h); x = self.b.ray_cast(Vector(self.c + r * .4), Vector(-r)); return np.array(x[0]) + r * auf
    def welt(self, X): return self.k.mit('head', X)


def kurve3(P, n):
    """Weiche Kurve (Catmull-Rom) durch Punkte beliebiger Dimension."""
    P = np.array(P, float); P = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); aus = []; s = len(P) - 3
    for x in np.linspace(0, s, n): i = min(int(x), s - 1); t = x - i; a, b, c, d = P[i:i + 4]; aus.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(aus)


def straehne(pts, br, dick_, mitte, *a, n=34, m=18, leicht=(13, 8), **k):
    t = _straehne(pts, br, dick_, mitte, *a, n=n, m=m, **k); g = _straehne(pts, br, dick_, mitte, *a, n=leicht[0], m=leicht[1], **{**k, 'rillen': 0}); t.leicht = (g.P, g.T); return t


def _straehne(pts, br, dick_, mitte, mat='haar', n=34, m=18, rillen=3, dreh=0., kn='kopf', bud=170, name='haar', saat=0):
    """Eine geformte Strähne: breites, gewölbtes Band mit Rillen, das zur Spitze ausläuft. br/dick_: Verlauf, mitte: Punkt, von dem die Oberseite wegzeigt."""
    p = kurve3(pts, n); b = np.maximum(kurve3([[x] for x in br], n)[:, 0], .0002); d = np.maximum(kurve3([[x] for x in np.broadcast_to(dick_, (len(br),))], n)[:, 0], .0002) * np.minimum(1, b / max(br) * 1.6); t = norm(np.gradient(p, axis=0)); X = []; g = np.random.default_rng(saat); ph = g.random(4) * 6
    N = p - np.asarray(mitte); N = norm(N - t * (N * t).sum(1, keepdims=True))
    for _ in range(3): N[1:-1] = norm(N[:-2] + N[1:-1] * 2 + N[2:]); N = norm(N - t * (N * t).sum(1, keepdims=True))
    B = np.cross(t, N)
    for i in range(n):
        u = i / (n - 1); w0 = dreh * u
        for j in range(m):
            w = 2 * np.pi * j / m; x, y = np.cos(w), np.sin(w); ri = 1 + (rillen > 0) * (.20 * np.cos(rillen * np.pi * x + ph[0] + 1.2 * np.sin(3 * u + ph[1])) + .09 * np.cos(2.3 * rillen * np.pi * x + ph[2])) * (y > 0) * abs(y); q = x * b[i]; h = np.sign(y) * abs(y) ** .8 * d[i] * ri * (1 if y > 0 else .45); e = B[i] * np.cos(w0) + N[i] * np.sin(w0); f = N[i] * np.cos(w0) - B[i] * np.sin(w0); X.append(p[i] + e * q + f * (h - d[i] * .35 * (x * x)))
    T = [x for i in range(n - 1) for j in range(m) for x in ((i * m + j, i * m + (j + 1) % m, i * m + m + (j + 1) % m), (i * m + j, i * m + m + (j + 1) % m, i * m + m + j))]; T += [x for j in range(1, m - 1) for x in ((0, j + 1, j), ((n - 1) * m, (n - 1) * m + j, (n - 1) * m + j + 1))]
    X, T = np.array(X), np.array(T); c = X[T].mean(1); 
    if (np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]) * (c - p[np.minimum(T[:, 0] // m, n - 1)])).sum() < 0: T = T[:, ::-1]
    t_ = Teil(name, X, T, mat, kn, bud, dichte=1.3); t_.par = np.stack([np.repeat(np.arange(n) / (n - 1), m), np.tile(.5 + .5 * np.cos(2 * np.pi * np.arange(m) / m), n)], 1); return t_


def haare(S):
    L = []; c = S.c; g = np.random.default_rng(11); knoten = S.p(180, 47) + S.ri(180, 50) * .030; K = lambda x, y, z: knoten + A(x, y, z)
    def zug(a, h0, h1, br, d=.011, mat='haar', biege=0., voll=.022, an=.004, ziel=None):
        """Vom Haaransatz über den Kopf in den Knoten gezogene Strähne."""
        p0 = S.p(a, h0 - (10 if abs(a) < 70 else 0), min(an, .006) - .007); z = knoten - c; zi = ziel if ziel is not None else knoten - norm(z) * .012 + A(np.sin(np.radians(a)) * .016, 0, np.cos(np.radians(a)) * .014 + .002); r0, r1 = norm(p0 - c), norm(zi - c); pts = [p0]
        w = np.arccos(np.clip(r0 @ r1, -1, 1))
        for t in (.18, .40, .62, .82):
            r = norm(r0 * np.sin((1 - t) * w) + r1 * np.sin(t * w) + A(biege * np.sin(np.pi * t), 0, .10 * np.sin(np.pi * t) * (abs(a) > 60) * -1)); x = S.b.ray_cast(Vector(c + r * .4), Vector(-r)); pts.append(np.array(x[0]) + r * (an + voll * np.sin(np.pi * min(1, t * 1.15)) ** .7))
        L.append(straehne([*pts, zi], [br * .62, br * .95, br, br * .9, br * .62, br * .35], d, c, mat, rillen=3, saat=int(abs(a) * 10 + h0) + (a < 0)))
    # Deckhaar von der Stirn nach hinten, versetzt in zwei Lagen: viel Volumen
    for a, h, v, b in ((-62, 30, .017, .021), (-46, 38, .026, .021), (-30, 43, .034, .021), (-14, 45, .040, .021), (2, 46, .042, .021), (18, 45, .041, .021), (34, 42, .035, .021), (50, 36, .027, .021), (66, 28, .018, .020)): zug(a, h + g.normal() * 1.5, 0, b, .013, voll=v, biege=g.normal() * .10, an=.006)
    for a, h, v in ((-38, 47, .045), (-20, 51, .053), (-3, 53, .057), (14, 52, .055), (30, 49, .048)): zug(a, h, 0, .014, .012, voll=v, biege=g.normal() * .16, an=.012)
    for s in (-1, 1):
        for a, h, v, b in ((78, 20, .013, .018), (88, 12, .012, .018), (100, 17, .012, .018), (116, 6, .012, .020), (130, -8, .012, .019)): zug(s * a, h + g.normal() * 2, 0, b, .010, voll=v, biege=s * g.normal() * .05, an=.003)
        for a, h, v in ((95, 26, .022), (120, 18, .022)): zug(s * a, h, 0, .012, .009, voll=v, an=.008)
    for a, h, v, b in ((144, -20, .012, .018), (160, -27, .012, .018), (178, -29, .013, .019), (-164, -27, .012, .018), (-147, -20, .012, .018), (168, -12, .022, .013), (-172, -14, .023, .013), (-154, -8, .021, .012)): zug(a, h, 0, b, .010, voll=v, an=.003)
    # Knoten: gewickelte Schlaufen, Band, abstehende Enden
    ax = norm(knoten - c + A(0, -.01, .02)); q = norm(np.cross(ax, A(1, 0, 0))); q2 = np.cross(ax, q); kr = lambda w, r, h: knoten + ax * h + (q * np.cos(w) + q2 * np.sin(w)) * r
    P, F = rohr([kr(w, .0175, .006) for w in np.linspace(0, 2 * np.pi, 25)], .0062, 10); L.append(Teil('haarband', P, F, 'rot', 'knoten', 260, dichte=1.3))
    for i, (w0, r, h, br) in enumerate(((0, .021, .022, .017), (1.7, .024, .030, .018), (3.3, .023, .026, .017), (4.9, .019, .040, .016), (.9, .014, .046, .015), (2.6, .015, .049, .015))):
        L.append(straehne([kr(w0, .010, .004), kr(w0 + .3, r + .004, h * .6), kr(w0 + 1.0, r + .009, h), kr(w0 + 1.8, r + .006, h + .012), kr(w0 + 2.6, r - .002, h + .014), kr(w0 + 3.3, r * .4, h + .006)], [br * .5, br * .9, br, br * .95, br * .75, br * .3], .010, knoten + ax * .022, kn='knoten', bud=190, saat=50 + i))
    for i, (w, r, h, l, bi) in enumerate(((.2, .024, .040, .055, .3), (.95, .022, .046, .066, -.3), (1.7, .024, .036, .050, .4), (2.4, .020, .050, .074, .2), (3.1, .024, .042, .060, -.4), (3.9, .022, .048, .070, .3), (4.7, .024, .036, .052, -.2), (5.5, .020, .050, .068, .35), (.6, .010, .056, .062, .5), (3.5, .010, .058, .066, -.5))):
        d = norm((q * np.cos(w) + q2 * np.sin(w)) * 1.0 + ax * .75 + A(0, .25, .15)); e = norm(np.cross(d, ax)); p0 = kr(w, r * .4, h - .022); p1 = kr(w, r, h); L.append(straehne([p0, p1, p1 + d * l * .5 + e * bi * l * .10 + ax * .004, p1 + d * l * .85 + e * bi * l * .35, p1 + d * l + e * bi * l * .62 - A(0, 0, l * .10)], [.007, .0125, .0115, .006, .0003], .0075, knoten, kn='knoten', bud=130, saat=80 + i))
    # Vorn: geschwungene weiße Strähne über der rechten Stirn, daneben dunkle, lose Schläfensträhnen
    e = S.e; X = lambda x, y, z: A(x, e[1] + y, e[2] + z); o = S.oben - e[2]
    def frei(pts, br, mat='haar', d=.008, sa=0, bud=190, mi=None): L.append(straehne(pts, br, d, c if mi is None else mi, mat, kn='locke', bud=bud, saat=sa, leicht=(18, 10)))
    frei([X(.016, .040, o + .004), X(.004, -.004, o + .026), X(-.024, -.034, o + .010), X(-.050, -.040, .072), X(-.064, -.030, .036), X(-.066, -.022, .002), X(-.056, -.026, -.030)], [.010, .016, .0175, .0165, .013, .0085, .0003], 'weisshaar', .009, 1, 260)
    frei([X(.008, .044, o + .006), X(-.012, .004, o + .024), X(-.042, -.018, o + .000), X(-.066, -.018, .058), X(-.077, -.008, .022), X(-.076, -.004, -.012), X(-.066, -.012, -.046)], [.009, .014, .015, .013, .010, .006, .0003], 'weisshaar', .008, 2, 240)
    frei([X(.022, .036, o + .002), X(.014, -.012, o + .022), X(-.006, -.044, o + .004), X(-.026, -.054, .070), X(-.036, -.050, .046)], [.007, .010, .010, .007, .0003], 'weisshaar', .007, 3, 170)
    frei([X(.002, .050, o + .006), X(-.030, .020, o + .016), X(-.062, .004, o - .016), X(-.082, .006, .040), X(-.088, .012, .002), X(-.084, .012, -.040), X(-.074, .006, -.066)], [.010, .016, .016, .014, .010, .006, .0003], 'haar', .009, 4, 240)
    frei([X(.030, .036, o + .002), X(.034, -.008, o + .020), X(.046, -.030, o - .004), X(.062, -.026, .062), X(.070, -.018, .040)], [.009, .014, .014, .010, .0003], 'haar', .009, 5, 190)
    frei([X(.036, .044, o + .002), X(.056, .012, o + .006), X(.076, .004, .064), X(.086, .010, .026), X(.086, .014, -.012), X(.078, .010, -.040)], [.009, .014, .013, .010, .006, .0003], 'haar', .008, 6, 220)
    frei([X(.020, .040, o + .004), X(.022, -.006, o + .030), X(.018, -.036, o + .016), X(.010, -.056, .084), X(.008, -.060, .062)], [.007, .010, .009, .006, .0003], 'haar', .007, 7, 160)
    for s in (-1, 1): frei([X(s * .078, .030, .030), X(s * .086, .022, .004), X(s * .086, .016, -.030), X(s * .080, .014, -.058), X(s * .083, .010, -.078)], [.005, .0065, .0055, .0035, .0003], 'haar', .005, 8 + s, 110)
    for a, l in ((160, .040), (-170, .046), (-150, .036)): p = S.p(a, -30, .002); r = S.ri(a, 0); L.append(straehne([p + A(0, 0, .02), p + r * .006 - A(0, 0, .008), p + r * .010 - A(0, 0, l * .7), p + r * .018 - A(0, 0, l)], [.005, .006, .004, .0003], .004, c, bud=70, saat=int(l * 1000)))
    for t in L:
        t.P = S.welt(t.P)
        if hasattr(t, 'leicht'): t.leicht = (S.welt(t.leicht[0]), t.leicht[1])
    return L, S.welt(knoten)


def kopf(k, stufen=2):
    P, Q, T = k.fein('body', stufen); W = k.gewichte_fein('body', stufen); S = Schaedel(k, Q, T); e = S.e; hz = k.kopf['neck_01']
    vo = np.clip((hz[1] + .01 - Q[:, 1]) / .03, 0, 1); g = np.where(np.abs(Q[:, 0]) < .060 + .5 * np.clip(Q[:, 2] - hz[2] + .03, 0, 1), Q[:, 2] - (hz[2] - .045 - .115 * vo), -1); X, Y, F = schnitt(P, Q, T, g)
    teile = [Teil('gesicht', X, F, 'haut', 'koerper', 7600, dichte=3.2)]; teile[0].ruhe = Y
    # leichtes Gesicht: dasselbe Netz ohne Unterteilung (Punkte auf der glatten Fläche), mit genauer Mimik
    _, _, T0 = k.fein('body', 0); n0 = T0.max() + 1; P0, Q0 = P[:n0], Q[:n0]; g0 = np.where(np.abs(Q0[:, 0]) < .060 + .5 * np.clip(Q0[:, 2] - hz[2] + .03, 0, 1), Q0[:, 2] - (hz[2] - .045 - .115 * np.clip((hz[1] + .01 - Q0[:, 1]) / .03, 0, 1)), -1); teile[0].leicht = (lambda r: (r[0], r[2]))(schnitt(P0, Q0, T0, g0)); print('Gesicht', len(F), len(teile[0].leicht[1]))
    # Mimik: Verschiebungen am selben Netz
    V0 = k.V.copy(); form = {}
    for n, z in MIMIK.items():
        k.V = V0 + verschiebung(k, z); P1 = k.fein('body', stufen)[0][:n0]; k.V = V0; form[n] = schnitt(P1, Q0, T0, g0)[0] - teile[0].leicht[0]
    teile[0].formen = form; augen = {}
    for s in 'lr':
        ix = np.concatenate([np.arange(a, b + 1) for a, b in k.gr['helper-%s-eye' % s]]); q = k.V[ix]; c0 = (q.max(0) + q.min(0)) / 2; r = np.ptp(q, 0)[2] / 2; n, m = 22, 32; c = S.welt(c0); bl = norm(A(.02 if s == 'r' else -.03, -1, -.015)); u = norm(np.cross(bl, A(0, 0, 1))); v = np.cross(u, bl); E = [c + bl * r * 1.0]
        for i in range(1, n):
            w = np.pi * .62 * i / (n - 1); rr = r * (1 + .035 * np.exp(-(w / .42) ** 4)); E += [c + (bl * np.cos(w) + (u * np.cos(a) + v * np.sin(a)) * np.sin(w)) * rr for a in 2 * np.pi * np.arange(m) / m]
        G = [(0, 1 + j, 1 + (j + 1) % m) for j in range(m)] + [x for i in range(n - 2) for j in range(m) for x in ((1 + i * m + j, 1 + i * m + m + j, 1 + i * m + m + (j + 1) % m), (1 + i * m + j, 1 + i * m + m + (j + 1) % m, 1 + i * m + (j + 1) % m))]; E, G = np.array(E), np.array(G); cc = E[G].mean(1) - c
        if (np.cross(E[G[:, 1]] - E[G[:, 0]], E[G[:, 2]] - E[G[:, 0]]) * cc).sum() < 0: G = G[:, ::-1]
        teile.append(Teil('auge_' + s, E, G, 'auge', 'auge_' + s, 420, dichte=4.0)); augen[s] = (c, bl, r)
    for gr in sorted(k.F):
        if 'eyelashes' in gr and '2' in gr: p, q, t = k.fein(gr, 1); teile.append(Teil('wimper', p, t, 'haar', 'kopf', 160, dichte=1.5))
    # kurz geschorener Grund unter den Strähnen
    y, z, x = Y[:, 1] - e[1], Y[:, 2] - e[2], np.abs(Y[:, 0]); oh = Y[(z > -.06)]; oh = oh[np.argmax(oh[:, 0])]; ohr = np.sqrt(((Y[:, 1] - oh[1] + .004) / .032) ** 2 + ((Y[:, 2] - oh[2] + .008) / .044) ** 2) - 1; ohr = np.where(x > oh[0] - .036, ohr * .03, 1)
    an = np.minimum(np.minimum(np.where(y < .075, z - (.082 - .60 * np.clip(y - .035, 0, .3) - .70 * np.maximum(x - .042, 0)), z + .058 - .25 * x), z + .060), ohr); H, _, G = schnitt(X, Y, F, an); H, G = groesstes(H, G); H = H + norm(glaette(normalen(H, G), G, 6)) * .0045; teile.append(Teil('kappe', H, G, 'haar', 'kopf', 900))
    L, kn = haare(S); k.ohr = oh; return teile + L, S, augen, kn
