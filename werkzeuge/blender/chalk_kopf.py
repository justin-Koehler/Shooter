"""Chalk V3: Kopf. Haut mit zehn Ausdrücken, Augen, Zähne, Ohrringe und eine Frisur aus einzeln geformten Lockengruppen mit Fade."""
from ori_kleid import *
from ori_kopf import verschiebung, Schaedel, kurve3, straehne

NEUTRAL = {'mouthSmileLeft': -1.35, 'mouthSmileRight': -1.0, 'mouthUpperUpLeft': -.70, 'mouthUpperUpRight': -.28, 'mouthLowerDownLeft': -.55, 'mouthLowerDownRight': -.16}      # das Grinsen steckt in der Ruheform
mit = lambda f, **z: {**{k: v * f for k, v in NEUTRAL.items()}, **{k: z.get(k, 0) + NEUTRAL.get(k, 0) * f for k in z}}
MIMIK = dict(blinzeln={'eyeBlinkLeft': .9, 'eyeBlinkRight': .84},
             grinsen={'mouthSmileRight': .5, 'mouthUpperUpLeft': .35, 'mouthUpperUpRight': .7, 'mouthLowerDownLeft': .5, 'mouthLowerDownRight': .6, 'cheekSquintLeft': .4, 'cheekSquintRight': .5, 'jawOpen': .12},
             konzentriert=mit(.85, browDownLeft=.8, browDownRight=.4, eyeSquintLeft=.4, eyeSquintRight=.4, mouthPressLeft=.4, mouthPressRight=.4),
             ueberrascht=mit(.8, browInnerUp=.9, browOuterUpLeft=.2, browOuterUpRight=1., eyeWideLeft=.8, eyeWideRight=.9, jawOpen=.45, mouthFunnel=.35),
             veraergert=mit(1., browDownLeft=1.2, browDownRight=.5, noseSneerLeft=.7, noseSneerRight=.7, mouthFrownLeft=.5, mouthFrownRight=.5, eyeSquintLeft=.3, eyeSquintRight=.3),
             erschoepft=mit(.9, eyeBlinkLeft=.35, eyeBlinkRight=.30, browInnerUp=.5, browOuterUpLeft=-.6, mouthFrownLeft=.25, mouthFrownRight=.25, jawOpen=.10),
             schmerz=mit(.9, eyeBlinkLeft=.7, eyeBlinkRight=.55, browDownLeft=1., browInnerUp=.4, noseSneerLeft=.8, noseSneerRight=.6, mouthStretchLeft=.7, mouthStretchRight=.7, mouthLowerDownLeft=.6, mouthLowerDownRight=.6, jawOpen=.12),
             nervoes=mit(.8, browInnerUp=.9, eyeWideLeft=.3, eyeWideRight=.3, mouthStretchLeft=.6, mouthStretchRight=.5, mouthLowerDownLeft=.3, mouthLowerDownRight=.3),
             stolz={'eyeBlinkLeft': .25, 'eyeBlinkRight': .25, 'mouthSmileRight': .45, 'browOuterUpRight': .5, 'browInnerUp': .3, 'jawForward': .2},
             sprechen={'jawOpen': .45, 'mouthFunnel': .15})


def locke(S, a, h, R, br, fluss, dreh=1.35, dick_=None, auf=.0, mat='haar', saat=0, bud=300, seit=.6, start=-115, leicht=(16, 8)):
    """Eine Lockengruppe: breites Haarband, das aus der Kopfhaut kommt und sich einrollt. fluss: Richtung auf dem Kopf (Grad, 0 = zum Scheitel hin, + = zu seiner Linken)."""
    g = np.random.default_rng(saat); n = S.ri(a, h); o = S.p(a, h, auf); up = norm(A(0, 0, 1.0001) - n * n[2] + A(0, 1e-4, 0)); li = np.cross(up, n); w = np.radians(fluss); f = up * np.cos(w) + li * np.sin(w); b = np.cross(n, f); c = o + n * R * .92; P = []
    m = 17; wob = kurve3(g.normal(size=(5, 2)), m)
    for i in range(m):
        t = i / (m - 1); w = np.radians(start + 360 * dreh * t); r = R * (1 - .74 * t ** 1.05) * (1 + .05 * wob[i, 0]); P.append(c + f * np.cos(w) * r + n * np.sin(w) * r + b * (seit * br * (t - .35) + .07 * R * wob[i, 1]))
    P = [o - n * .010 - f * R * .2, *P]; d = dick_ or br * .66
    return straehne(P, [br * .75, br * .95, br, br * 1.02, br, br * .92, br * .80, br * .62, br * .40, br * .12], d, c, mat, n=64, m=22, rillen=4, saat=saat, bud=bud, leicht=leicht, kn='kopf')


def haare(S):
    L = []; g = np.random.default_rng(5)
    # Lockengruppen: (Azimut, Höhe, Radius, Breite, Fluss). Vorn kippen sie über die Stirn, seitlich stehen sie über den Fade hinaus
    G = [(-46, 47, .0250, .0190, 200), (-16, 50, .0275, .0205, 172), (15, 50, .0260, .0200, 190), (45, 47, .0265, .0195, 160),
         (-78, 43, .0245, .0190, 190), (78, 43, .0255, .0190, 172), (-112, 40, .0250, .0195, 176), (112, 40, .0245, .0190, 188), (-146, 34, .0255, .0195, 170), (147, 34, .0250, .0195, 192), (180, 30, .0260, .0200, 180),
         (-38, 69, .0285, .0210, 150), (22, 71, .0300, .0215, 205), (78, 66, .0275, .0205, 160), (-98, 65, .0280, .0205, 205), (132, 59, .0280, .0205, 170), (-150, 57, .0285, .0210, 190), (170, 80, .0290, .0215, 140), (-70, 80, .0255, .0195, 60), (56, 82, .0250, .0190, 250), (-172, 52, .0265, .0200, 165), (105, 70, .0255, .0190, 200), (-122, 72, .0250, .0190, 150)]
    for i, (a, h, R, br, fl) in enumerate(G): L.append(locke(S, a, h, R, br, fl + g.normal() * 9, dreh=1.45 + .25 * g.random(), saat=20 + i, auf=.004 if h < 55 else .012, seit=.6 * (1 if i % 2 else -1), mat='haar2' if i == 3 else 'haar', bud=330))
    # kleinere Locken entlang der Kontur und in den Lücken
    K = [(-62, 35, .0150, 'haar'), (-32, 40, .0160, 'haar'), (0, 42, .0165, 'haar'), (31, 40, .0165, 'haar2'), (61, 36, .0160, 'haar2'), (-79, 32, .0140, 'haar'), (79, 32, .0145, 'haar'), (-95, 30, .0150, 'haar'), (95, 30, .0150, 'haar'), (-112, 26, .0140, 'haar'), (112, 26, .0145, 'haar'), (-129, 23, .0150, 'haar'), (130, 23, .0150, 'haar'), (-147, 18, .0145, 'haar'), (147, 18, .0145, 'haar'), (-163, 15, .0155, 'haar'), (164, 15, .0150, 'haar'), (180, 13, .0145, 'haar'), (-17, 38, .0145, 'haar'), (15, 38, .0150, 'haar'), (-47, 35, .0145, 'haar'), (46, 35, .0145, 'haar2'), (-8, 36, .0120, 'haar'), (-40, 34, .0115, 'haar'),
         (-66, 58, .0170, 'haar'), (50, 60, .0165, 'haar2'), (-8, 63, .0165, 'haar'), (106, 54, .0165, 'haar'), (-124, 50, .0165, 'haar'), (158, 47, .0165, 'haar'), (0, 86, .0180, 'haar')]
    for i, (a, h, R, m) in enumerate(K): L.append(locke(S, a, h, R, R * .80, 180 + g.normal() * 40, dreh=1.15 + .3 * g.random(), saat=60 + i, auf=.002 if h < 47 else .014, mat=m, bud=150, seit=.5, leicht=(11, 6)))
    # zwei Locken fallen über die Stirn, eine einzelne steht ab
    e = S.e; X = lambda x, y, z: A(x, e[1] + y, e[2] + z)
    def frei(p, br, mat, sa, d=.0085, bud=230, mi=None): L.append(straehne(p, br, d, S.c if mi is None else mi, mat, n=42, m=16, rillen=2, saat=sa, bud=bud, leicht=(16, 7), kn='locke'))
    f = lambda a, h, d: S.p(a, h, d); a0 = f(24, 46, .030); frei([f(24, 50, .012), a0, f(26, 36, .030), f(28, 26, .018), f(24, 19, .012), f(18, 19, .017), f(17, 24, .021), f(20, 26, .017)], [.009, .013, .0135, .012, .0095, .0075, .005, .0015], 'haar2', 101)
    frei([f(44, 48, .012), f(43, 42, .032), f(44, 33, .030), f(48, 25, .018), f(52, 22, .016), f(53, 26, .021), f(49, 29, .020)], [.008, .0115, .012, .0100, .0080, .005, .0015], 'haar2', 102)
    frei([f(-20, 48, .012), f(-21, 40, .030), f(-19, 31, .022), f(-14, 26, .013), f(-9, 28, .016), f(-11, 33, .020)], [.007, .0105, .0105, .0085, .006, .0015], 'haar', 103)
    c = S.p(-120, 70, .040); u = S.ri(-120, 70); q = norm(np.cross(u, A(.3, 1, 0))); r = np.cross(u, q); frei([S.p(-120, 70, .010), c, c + u * .020 + q * .012, c + u * .034 + q * .008 + r * .010, c + u * .042 - q * .006 + r * .008, c + u * .038 - q * .012 - r * .004, c + u * .030 - q * .006 - r * .010], [.008, .009, .009, .0085, .007, .005, .0012], 'haar', 104, .007, mi=c + u * .02 + A(.03, 0, 0))
    return L


def haarlinie(X, e):
    """> 0: Bereich mit vollem Haar auf dem Kopf (Ruhelage), in Metern über der Kante. Vorn gerade, hinten tiefer."""
    x, y, z = np.abs(X[:, 0]), X[:, 1] - e[1], X[:, 2] - e[2]; return z - ip(y, [-.04, .0, .03, .09, .16, .22], [.070, .069, .065, .056, .036, .014])


def kopf(k, stufen=2):
    P, Q, T = k.fein('body', stufen); Po = P.copy(); S = Schaedel(k, Q, T); e = S.e; hz = k.kopf['neck_01']
    tief_ = lambda Q: np.where(np.abs(Q[:, 0]) < .098 + .5 * np.clip(Q[:, 2] - hz[2] + .03, 0, 1), Q[:, 2] - (hz[2] - .050 - .090 * np.clip((hz[1] + .01 - Q[:, 1]) / .03, 0, 1)), -1)
    X, Y, F = schnitt(P, Q, T, tief_(Q)); teile = [Teil('gesicht', X, F, 'haut', 'koerper', 9000, dichte=3.2)]; teile[0].ruhe = Y
    _, _, T0 = k.fein('body', 0); n0 = T0.max() + 1; P0, Q0 = P[:n0], Q[:n0]; g0 = tief_(Q0); teile[0].leicht = (lambda r: (r[0], r[2]))(schnitt(P0, Q0, T0, g0)); V0 = k.V.copy(); form = {}
    for n, z in MIMIK.items(): k.V = V0 + verschiebung(k, z); P1 = k.fein('body', stufen)[0][:n0]; k.V = V0; form[n] = schnitt(P1 - Po[:n0] + P0, Q0, T0, g0)[0] - teile[0].leicht[0]
    teile[0].formen = form; print('Gesicht', len(F), len(teile[0].leicht[1])); augen = {}
    for s in 'lr':
        ix = np.concatenate([np.arange(a, b + 1) for a, b in k.gr['helper-%s-eye' % s]]); q = k.V[ix]; c0 = (q.max(0) + q.min(0)) / 2; r = np.ptp(q, 0)[2] / 2 * .955; c0 = c0 + A(0, .0004, 0); n, m = 22, 32; c = S.welt(c0); bl = norm(k.R['head'] @ norm(A(-.03 if s == 'l' else .03, -1, -.02))); u = norm(np.cross(bl, A(0, 0, 1))); v = np.cross(u, bl); E = [c + bl * r]
        for i in range(1, n): w = np.pi * .62 * i / (n - 1); rr = r * (1 + .035 * np.exp(-(w / .42) ** 4)); E += [c + (bl * np.cos(w) + (u * np.cos(a) + v * np.sin(a)) * np.sin(w)) * rr for a in 2 * np.pi * np.arange(m) / m]
        G = [(0, 1 + j, 1 + (j + 1) % m) for j in range(m)] + [x for i in range(n - 2) for j in range(m) for x in ((1 + i * m + j, 1 + i * m + m + j, 1 + i * m + m + (j + 1) % m), (1 + i * m + j, 1 + i * m + m + (j + 1) % m, 1 + i * m + (j + 1) % m))]; E, G = np.array(E), np.array(G); cc = E[G].mean(1) - c
        if (np.cross(E[G[:, 1]] - E[G[:, 0]], E[G[:, 2]] - E[G[:, 0]]) * cc).sum() < 0: G = G[:, ::-1]
        teile.append(Teil('auge_' + s, E, G, 'auge', 'auge_' + s, 420, dichte=4.)); augen[s] = (c, bl, r)
    for gr in ('helper-upper-teeth', 'helper-lower-teeth'): p, q, t = k.fein(gr, 2); teile.append(Teil('zahn', p, t, 'zahn', 'kopf' if 'upper' in gr else 'kiefer', 200, dichte=2.))
    for gr in sorted(k.F):
        if 'eyelashes-2' in gr: p, q, t = k.fein(gr, 1); teile.append(Teil('wimper', p, t, 'haar', 'kopf', 160, dichte=1.5))
    # Grundvolumen unter den Locken, weich aus der Kopfhaut heraus
    an = haarlinie(Y, e); H, HY, G = schnitt(X, Y, F, an); N = norm(glaette(normalen(H, G), G, 8)); d = haarlinie(HY, e); H = H + N * (.0010 + (.022 + .008 * np.sin(HY[:, 0] * 170 + 1) * np.sin(HY[:, 1] * 150) * np.sin(HY[:, 2] * 160 + 2)) * (1 - np.exp(-np.maximum(d, 0) / .016)))[:, None]; teile.append(Teil('kappe', H, G, 'haar', 'kopf', 900))
    L = haare(S)
    for t in L: t.P = S.welt(t.P); t.leicht = (S.welt(t.leicht[0]), t.leicht[1])
    # Ohrringe
    oh = Y[(Y[:, 2] - e[2] > -.09) & (Y[:, 2] - e[2] < .05)]; oh = oh[np.argmax(oh[:, 0])]; k.ohr = oh
    for s in (1, -1):
        w = Y[(Y[:, 0] * s > oh[0] - .030) & (np.abs(Y[:, 1] - oh[1] + .012) < .022)]; u = w[np.argmin(np.where(w[:, 2] > oh[2] - .075, w[:, 2], 9))] if len(w) else oh * A(s, 1, 1) - A(0, 0, .04)
        P_, F_ = rohr([S.welt(u + A(s * .002, .0085 * np.sin(t), .002 - .0085 * np.cos(t) - .0045)) for t in np.linspace(.15, 2 * np.pi - .15, 22)], .0019, 8); L.append(Teil('ohrring', P_, F_, 'gold', 'kopf', 120, dichte=1.4))
    return teile + L, S, augen
