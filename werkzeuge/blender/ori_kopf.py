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
    p = kurve3(pts, n); b = np.maximum(kurve3([[x] for x in br], n)[:, 0], .0002); d = np.maximum(kurve3([[x] for x in np.broadcast_to(dick_, (len(br),))], n)[:, 0], .0002) * np.minimum(1, b / max(br) * 1.6); t = norm(np.gradient(p, axis=0)); X = []; g = np.random.default_rng(saat); ph = g.random(4) * 6; grat = (.12 + .22 * g.random()) * (1 if g.random() < .5 else -1)
    N = p - np.asarray(mitte); N = norm(N - t * (N * t).sum(1, keepdims=True))
    for _ in range(3): N[1:-1] = norm(N[:-2] + N[1:-1] * 2 + N[2:]); N = norm(N - t * (N * t).sum(1, keepdims=True))
    B = np.cross(t, N)
    for i in range(n):
        u = i / (n - 1); w0 = dreh * u
        for j in range(m):
            w = 2 * np.pi * j / m; x, y = np.cos(w), np.sin(w); ri = 1 + (rillen > 0) * (.20 * np.cos(rillen * np.pi * x + ph[0] + 1.2 * np.sin(3 * u + ph[1])) + .09 * np.cos(2.3 * rillen * np.pi * x + ph[2])) * (y > 0) * abs(y); q = x * b[i]; gr = 1 - abs(x - grat) / (1 + grat * np.sign(grat - x)); h = (np.sign(y) * (.30 * abs(y) ** 1.25 + .85 * max(gr, 0)) * d[i] * ri) if y > 0 else -abs(y) ** 1.25 * d[i] * .40; e = B[i] * np.cos(w0) + N[i] * np.sin(w0); f = N[i] * np.cos(w0) - B[i] * np.sin(w0); X.append(p[i] + e * q + f * (h - d[i] * .35 * (x * x)))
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
        L.append(straehne([*pts, zi], [br * .16, br * .80, br, br * .9, br * .62, br * .35], [d * .25, d * .8, d, d, d * .8, d * .6], c, mat, rillen=2, saat=int(abs(a) * 10 + h0) + (a < 0)))
    # Deckhaar: große und kleine Gruppen im Wechsel, spitz am Ansatz, straff nach hinten
    for a, h, v, b, d in ((-68, 25, .010, .024, .015), (-52, 33, .020, .030, .021), (-31, 43, .026, .021, .018), (-14, 45, .034, .031, .023), (4, 48, .029, .018, .017), (17, 45, .035, .029, .023), (33, 41, .024, .019, .016), (47, 37, .022, .029, .020), (64, 28, .010, .023, .015)): zug(a, h, 0, b, d, voll=v, biege=g.normal() * .06, an=.006)
    for a, h, v, b in ((-40, 50, .038, .014), (-22, 56, .047, .021), (-4, 58, .043, .013), (10, 54, .050, .019), (28, 52, .040, .012), (42, 47, .033, .014)): zug(a, h, 0, b, .017, voll=v, biege=g.normal() * .14, an=.012)
    for s in (-1, 1):
        for a, h, v, b in ((84, 15, .008, .026), (107, 13, .008, .027), (130, -8, .009, .028)): zug(s * a, h, 0, b, .014, voll=v, biege=s * g.normal() * .03, an=.002)
    for a, h, v, b in ((153, -26, .009, .028), (180, -29, .010, .029), (-153, -26, .009, .028)): zug(a, h, 0, b, .014, voll=v, an=.002)
    # Knoten: voll, locker gewickelt, mit langen scharfen Spitzen
    ax = norm(knoten - c + A(0, .035, -.004)); q = norm(np.cross(ax, A(1, 0, 0))); q2 = np.cross(ax, q); kr = lambda w, r, h: knoten + ax * h + (q * np.cos(w) + q2 * np.sin(w)) * r
    P, F = rohr([kr(w, .0215, .004) for w in np.linspace(0, 2 * np.pi, 25)], .0068, 10); L.append(Teil('haarband', P, F, 'rot', 'knoten', 260, dichte=1.3))
    for i, (w0, r, h, br) in enumerate(((0, .026, .026, .026), (2.1, .028, .034, .027), (4.2, .026, .030, .026), (1.0, .018, .054, .024), (3.4, .018, .058, .023))):
        L.append(straehne([kr(w0, .012, .002), kr(w0 + .3, r + .005, h * .55), kr(w0 + 1.0, r + .012, h), kr(w0 + 1.8, r + .008, h + .016), kr(w0 + 2.6, r - .002, h + .019), kr(w0 + 3.3, r * .4, h + .008)], [br * .5, br * .9, br, br * .95, br * .75, br * .3], .015, knoten + ax * .028, kn='knoten', bud=220, saat=50 + i))
    for i, (w, r, h, l, bi, br) in enumerate(((.1, .024, .050, .095, .5, .021), (.95, .024, .056, .105, -.4, .022), (1.9, .026, .044, .085, .5, .020), (2.8, .024, .054, .110, .35, .023), (3.7, .026, .046, .090, -.5, .021), (4.6, .024, .054, .100, .4, .021), (5.5, .022, .058, .090, -.35, .019), (.5, .008, .066, .085, .6, .018), (3.2, .008, .068, .092, -.6, .019))):
        d = norm((q * np.cos(w) + q2 * np.sin(w)) * .85 + ax * .85 + A(0, .30, .20)); e = norm(np.cross(d, ax)); p0 = kr(w, r * .4, h - .030); p1 = kr(w, r, h); L.append(straehne([p0, p1, p1 + d * l * .45 + e * bi * l * .06 + ax * .008, p1 + d * l * .80 + e * bi * l * .28 - A(0, 0, l * .04), p1 + d * l + e * bi * l * .60 - A(0, 0, l * .20)], [br * .5, br, br * .95, br * .55, .0003], .011, knoten, kn='knoten', bud=170, saat=80 + i))
    # Vorn: große, geschwungene weiße Strähne (sein Erkennungszeichen), dahinter dunkle Spitzen, die nach rechts ausschwingen
    e = S.e; X = lambda x, y, z: A(x, e[1] + y, e[2] + z); o = S.oben - e[2]
    def frei(pts, br, mat='haar', d=.012, sa=0, bud=240, mi=None): L.append(straehne(pts, br, d, c if mi is None else mi, mat, kn='locke', bud=bud, saat=sa, leicht=(20, 10), rillen=2))
    # weiß: eine Hauptsträhne, zwei Begleiter, zwei feine Spitzen
    frei([X(.014, .070, o - .012), X(.014, .010, o + .014), X(.006, -.024, o + .020), X(-.012, -.046, o + .017), X(-.044, -.056, o - .010), X(-.064, -.046, .052), X(-.064, -.040, .022), X(-.072, -.036, -.008), X(-.090, -.034, -.034), X(-.108, -.036, -.050)], [.002, .008, .0125, .0160, .0165, .0145, .0115, .0085, .0045, .0002], 'weisshaar', .012, 1, 420)
    frei([X(.024, .066, o - .014), X(.028, .000, o + .010), X(.006, -.050, o + .008), X(-.022, -.062, o - .016), X(-.040, -.056, .044), X(-.043, -.050, .022), X(-.054, -.047, .004)], [.002, .007, .0085, .0080, .0060, .0035, .0002], 'weisshaar', .007, 21, 220)
    frei([X(.006, .072, o - .010), X(-.004, -.002, o + .025), X(-.032, -.034, o + .021), X(-.066, -.040, .080), X(-.086, -.030, .054), X(-.096, -.026, .028), X(-.116, -.026, .008), X(-.136, -.030, .004)], [.002, .008, .0110, .0105, .0085, .0060, .0030, .0002], 'weisshaar', .008, 22, 260)
    frei([X(-.050, -.056, .066), X(-.056, -.052, .034), X(-.058, -.048, .006), X(-.066, -.048, -.024), X(-.064, -.050, -.052)], [.001, .0036, .0040, .0028, .0002], 'weisshaar', .004, 23, 90); frei([X(-.002, -.020, o + .026), X(-.024, -.048, o + .030), X(-.054, -.060, o + .018), X(-.082, -.056, .078)], [.001, .0036, .0034, .0002], 'weisshaar', .004, 24, 90)
    # dunkel: ungleich lange, kantige Spitzen
    frei([X(.000, .044, o - .004), X(-.018, .002, o + .022), X(-.052, -.026, o + .010), X(-.086, -.022, .066), X(-.102, -.014, .042), X(-.122, -.012, .028), X(-.152, -.014, .032)], [.004, .014, .019, .016, .011, .006, .0002], 'haar', .013, 2, 300)
    frei([X(-.006, .052, o - .002), X(-.034, .016, o + .022), X(-.074, -.002, .094), X(-.102, .002, .056), X(-.114, .006, .020), X(-.132, .006, -.008), X(-.146, .000, -.018)], [.004, .018, .022, .017, .011, .005, .0002], 'haar', .015, 4, 300)
    frei([X(-.020, .058, o - .006), X(-.058, .030, o + .006), X(-.086, .018, .060), X(-.096, .014, .020), X(-.100, .008, -.018), X(-.118, .002, -.044)], [.004, .017, .019, .015, .009, .0002], 'haar', .014, 5, 280)
    frei([X(-.034, .062, o - .012), X(-.070, .036, .076), X(-.084, .024, .030), X(-.083, .016, -.016), X(-.079, .008, -.052), X(-.090, .000, -.080)], [.003, .012, .013, .010, .0055, .0002], 'haar', .011, 6, 240)
    frei([X(-.060, .040, .098), X(-.094, .030, .070), X(-.116, .032, .052), X(-.140, .040, .050)], [.003, .011, .0075, .0002], 'haar', .009, 25, 120)
    frei([X(.052, .058, o - .014), X(.074, .028, .080), X(.084, .016, .052), X(.090, .008, .030), X(.108, .000, .014)], [.003, .012, .011, .0065, .0002], 'haar', .011, 8, 200)
    frei([X(.058, .064, o - .020), X(.082, .044, .070), X(.096, .038, .046), X(.118, .040, .034)], [.003, .010, .0075, .0002], 'haar', .009, 26, 120); frei([X(.040, .040, o - .004), X(.060, .012, .096), X(.070, -.002, .072), X(.072, -.008, .044), X(.082, -.014, .022)], [.002, .0075, .0065, .0040, .0002], 'haar', .007, 27, 120)
    # lockere Strähnen an Nacken und Hinterkopf, abstehende Spitzen am Oberkopf
    for i, (a, h, l, dr) in enumerate(((132, -14, .046, .5), (152, -30, .060, .2), (171, -34, .048, -.3), (-168, -33, .066, .35), (-148, -29, .044, -.2), (-128, -12, .058, -.5), (112, 4, .036, .4), (-110, 6, .040, -.4))):
        p0 = S.p(a, h + 22, .004); p1 = S.p(a, h + 6, .010); q_ = S.ri(a, 0); se = np.cross(q_, A(0, 0, 1)); frei([p0, p1, p1 + q_ * l * .20 - A(0, 0, l * .45) + se * dr * l * .15, p1 + q_ * l * .55 - A(0, 0, l * .80) + se * dr * l * .55], [.004, .0095, .0065, .0002], 'haar', .008, 60 + i, 100)
    for i, (a, h, l) in enumerate(((-150, 62, .055), (165, 70, .045), (120, 60, .050), (-105, 58, .040))): p0 = S.p(a, h, .020); r_ = S.ri(a, h - 25); frei([p0, p0 + r_ * l * .35 + A(0, .010, .006), p0 + r_ * l * .75 + A(0, .022, .012), p0 + r_ * l + A(0, .040, .006)], [.002, .0055, .0035, .0002], 'haar', .005, 70 + i, 80)
    for s in (-1, 1): frei([X(s * .074, .034, .026), X(s * .080, .024, .000), X(s * .080, .018, -.026), X(s * .074, .012, -.052)], [.010, .011, .008, .0003], 'haar', .006, 9 + s, 110)
    for t in L:
        t.P = S.welt(t.P)
        if hasattr(t, 'leicht'): t.leicht = (S.welt(t.leicht[0]), t.leicht[1])
    return L, S.welt(knoten)


def kopf(k, stufen=2):
    P, Q, T = k.fein('body', stufen); Po = P.copy()
    # Gesichtsebenen: Flächen beruhigen, Knicke stehen lassen; Augen, Lippen, Nase und Ohren bleiben fein
    e = k.punkt('joint-l-eye'); r_ = Q - A(0, e[1], e[2]); ax = np.abs(r_[:, 0]); aus = lambda cx, cy, cz, r: np.exp(-(((ax - cx) ** 2 + (r_[:, 1] - cy) ** 2 + (r_[:, 2] - cz) ** 2) / r ** 2) ** 2)
    fest = np.clip(aus(e[0], -.005, 0, .021) + aus(0, -.015, -.078, .027) + aus(0, -.03, -.045, .022) + aus(.078, .07, -.01, .038) + (r_[:, 2] < -.15) + (r_[:, 2] > .09) + (r_[:, 1] > .085), 0, 1)
    Q2 = Q + (kantig(Q, T, .16, 40, 12, fest) - Q) * .85; P = P + (Q2 - Q) @ np.asarray(k.R['head']).T; Q = Q2; W = k.gewichte_fein('body', stufen); S = Schaedel(k, Q, T); e = S.e; hz = k.kopf['neck_01']
    vo = np.clip((hz[1] + .01 - Q[:, 1]) / .03, 0, 1); g = np.where(np.abs(Q[:, 0]) < .082 + .5 * np.clip(Q[:, 2] - hz[2] + .03, 0, 1), Q[:, 2] - (hz[2] - .045 - .115 * vo), -1); X, Y, F = schnitt(P, Q, T, g)
    teile = [Teil('gesicht', X, F, 'haut', 'koerper', 7600, dichte=3.2)]; teile[0].ruhe = Y
    # leichtes Gesicht: dasselbe Netz ohne Unterteilung (Punkte auf der glatten Fläche), mit genauer Mimik
    _, _, T0 = k.fein('body', 0); n0 = T0.max() + 1; P0, Q0 = P[:n0], Q[:n0]; g0 = np.where(np.abs(Q0[:, 0]) < .082 + .5 * np.clip(Q0[:, 2] - hz[2] + .03, 0, 1), Q0[:, 2] - (hz[2] - .045 - .115 * np.clip((hz[1] + .01 - Q0[:, 1]) / .03, 0, 1)), -1); teile[0].leicht = (lambda r: (r[0], r[2]))(schnitt(P0, Q0, T0, g0)); print('Gesicht', len(F), len(teile[0].leicht[1]))
    # Mimik: Verschiebungen am selben Netz
    V0 = k.V.copy(); form = {}
    for n, z in MIMIK.items():
        k.V = V0 + verschiebung(k, z); P1 = k.fein('body', stufen)[0][:n0]; k.V = V0; form[n] = schnitt(P1 - Po[:n0] + P0, Q0, T0, g0)[0] - teile[0].leicht[0]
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
    an = np.minimum(np.minimum(np.where(y < .075, z - (.082 - .012 * np.exp(-((x - .006) / .009) ** 2) + .007 * np.abs((x / .017) % 1 * 2 - 1) - .60 * np.clip(y - .035, 0, .3) - .70 * np.maximum(x - .042, 0)), z + .058 - .25 * x), z + .060), ohr); H, _, G = schnitt(X, Y, F, an); H, G = groesstes(H, G); H = H + norm(glaette(normalen(H, G), G, 6)) * .0045; teile.append(Teil('kappe', H, G, 'haar', 'kopf', 900))
    L, kn = haare(S); k.ohr = oh; return teile + L, S, augen, kn
