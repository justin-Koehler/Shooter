"""Chalk V3: Kopf. Haut mit zehn Ausdrücken, Augen, Zähne, Ohrringe und eine Frisur aus einzeln geformten Lockengruppen mit Fade."""
from ori_kleid import *
from ori_kopf import verschiebung, Schaedel, kurve3, straehne

from chalk_leib import GRINS, LAECHELN, laecheln, breit, braue, vor_auge

NEUTRAL = {k: -v for k, v in GRINS.items()}                                    # das schiefe Grinsen steckt in der Ruheform; ernste Ausdrücke nehmen es heraus
mit = lambda f, **z: {**{k: v * f for k, v in NEUTRAL.items()}, **{k: z.get(k, 0) + NEUTRAL.get(k, 0) * f for k in z}, 'L': (-LAECHELN[0] * f, -LAECHELN[1] * f)}
# L: Mundwinkel heben (links, rechts), zusätzlich zur Ruheform
MIMIK = dict(blinzeln={'eyeBlinkLeft': .95, 'eyeBlinkRight': .88},
             grinsen={'L': (.15, .55), 'W': 1., 'mouthUpperUpLeft': .45, 'mouthUpperUpRight': .6, 'mouthLowerDownLeft': 1.1, 'mouthLowerDownRight': 1.3, 'jawOpen': .13},
             kampfgrinsen={'L': (.15, .55), 'W': 1., 'mouthUpperUpLeft': .45, 'mouthUpperUpRight': .6, 'mouthLowerDownLeft': 1.1, 'mouthLowerDownRight': 1.3, 'jawOpen': .13, 'B': (1.15, 1.45), 'eyeBlinkLeft': -.04, 'eyeBlinkRight': -.10, 'browDownLeft': .5, 'browDownRight': .3},
             lachen={'L': (.35, .85), 'mouthUpperUpLeft': .40, 'mouthUpperUpRight': .85, 'mouthLowerDownLeft': .45, 'mouthLowerDownRight': .8, 'jawOpen': .36, 'eyeSquintLeft': .6, 'eyeSquintRight': .55, 'browInnerUp': .2},
             konzentriert=mit(.7, browDownLeft=.9, browDownRight=.3, eyeSquintLeft=.35, eyeSquintRight=.25),
             zweifel=mit(.8, browOuterUpLeft=.35, browDownRight=.2, eyeSquintRight=.35, mouthLeft=.5, mouthFrownRight=.3),
             ueberrascht=mit(.8, browInnerUp=.9, browOuterUpLeft=.2, browOuterUpRight=1., eyeWideLeft=.7, eyeWideRight=.9, jawOpen=.45, mouthFunnel=.35),
             angst=mit(1., browInnerUp=1.2, browDownRight=-.8, eyeWideLeft=.8, eyeWideRight=.9, mouthStretchLeft=.7, mouthStretchRight=.7, jawOpen=.18),
             veraergert=mit(1., browDownLeft=1.3, browDownRight=.4, noseSneerLeft=.5, noseSneerRight=.5, mouthFrownLeft=.4, mouthFrownRight=.4, eyeSquintLeft=.3, eyeSquintRight=.25),
             erschoepft=mit(.9, eyeBlinkLeft=.42, eyeBlinkRight=.34, browInnerUp=.5, browOuterUpLeft=-.6, mouthFrownLeft=.25, mouthFrownRight=.25, jawOpen=.10),
             schmerz=mit(.9, eyeBlinkLeft=.75, eyeBlinkRight=.55, browDownLeft=1., browInnerUp=.4, noseSneerLeft=.6, noseSneerRight=.5, mouthStretchLeft=.7, mouthStretchRight=.7, mouthLowerDownLeft=.6, mouthLowerDownRight=.6, jawOpen=.10),
             trauer=mit(1., browInnerUp=1.1, browDownRight=-.7, browOuterUpLeft=-.7, eyeBlinkLeft=.25, eyeBlinkRight=.2, mouthFrownLeft=.7, mouthFrownRight=.7),
             erleichtert={'L': (-.2, .3), 'eyeBlinkLeft': .5, 'eyeBlinkRight': .42, 'browInnerUp': .6, 'browDownRight': -.6, 'jawOpen': .06},
             stolz={'L': (.1, .3), 'eyeBlinkLeft': .22, 'eyeBlinkRight': .15, 'browOuterUpRight': .4, 'browInnerUp': .2},
             sprechen={'jawOpen': .45, 'mouthFunnel': .15})


def mimik(k, z):
    """Verschiebung eines Ausdrucks (Ruhelage)."""
    z = dict(z); L = z.pop('L', None); W = z.pop('W', 0); B = z.pop('B', None); D = verschiebung(k, z) + breit(k, W)
    if B: D = D + braue(k, *B)
    D = D + laecheln(k, *L) if L else D
    return vor_auge(k, k.V + D) - k.V


def bausch(c, R, achse, saat, mat='haar', fein=4, streck=1.05, flach=1.0, kn='kopf', ab=.0):
    """Eine kompakte Lockengruppe: rundlicher Knubbel aus wenigen großen, bewusst gesetzten Flächen mit weichen Kanten und einer gedrehten Kerbe.
    achse: vom Kopf weg. par = (Höhe von der Wurzel 0 bis zur Spitze 1, Umlauf)."""
    def form(n):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1); bm.verts.index_update(); X = np.array([v.co[:] for v in bm.verts]); F = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); X = norm(X)
        g = np.random.default_rng(saat); n_ = norm(np.asarray(achse, float)); t = norm(np.cross(n_, g.normal(size=3))); b = np.cross(n_, t); U = X @ np.stack([t, b, n_], 1)
        E = norm(np.array([[np.cos(w) * np.cos(h), np.sin(w) * np.cos(h), np.sin(h)] for w, h in [(2 * np.pi * (i + .35 * g.random()) / 5, -.05 + .35 * g.random()) for i in range(5)] + [(2 * np.pi * (i + .5 + .5 * g.random()) / 3, .85 + .25 * g.random()) for i in range(3)] + [(0, -1.3), (2, -.8), (4, -.8)]]) + .10 * g.normal(size=(11, 3)))
        d = .85 + .10 * g.random(11); q = np.maximum(U @ E.T, 1e-3); r = -np.log(np.exp(-36 * np.minimum(d / q, 2.5)).sum(1) + np.exp(-36 * 1.03)) / 36; r = r / r.mean()                     # weiches Minimum: Vielflach mit gebrochenen Kanten
        w = np.arctan2(U[:, 1], U[:, 0]); ph = w - 2.6 * np.arccos(np.clip(U[:, 2], -1, 1)) * (1 if saat % 2 else -1) + saat; r = r * (1 - .10 * np.exp(-((np.angle(np.exp(1j * ph))) /   .24) ** 2) * np.clip(1.1 - U[:, 2] ** 2, 0, 1)); Y = (U * r[:, None]) * [streck, 1 / streck ** .5, flach]
        return np.asarray(c) + (Y[:, :1] * t + Y[:, 1:2] * b + Y[:, 2:] * n_) * R, F, np.stack([np.clip(.5 + .5 * U[:, 2] + ab, 0, 1), (w / (2 * np.pi)) % 1], 1)
    P, F, par = form(fein); te = Teil('haar', P, F, mat, kn, 160, dichte=1.1); te.par = par; l = form(2 if R > .0165 else 1); te.leicht = l[:2]; return te


def haare(S):
    L = []; g = np.random.default_rng(11); k = 0
    def setz(a, h, R, mat='haar', heb=.42, **z):
        heb = heb - .34 * float(np.clip((abs(a) - 60) / 60, 0, 1)) - .10; L.append(bausch(S.p(a, h, R * (heb + .28 + .50 * (g.random() - .5))), R * (.86 + .30 * g.random()), norm(S.ri(a, h) + A(0, 0, .15)), len(L) + 3, mat, **z))
    # Kranz vorn und seitlich: kippt über Stirn und Fade; er ist absichtlich ungleich
    for a, h, R, m in ((-62, 37, .0225, 'haar'), (-37, 39, .0255, 'haar'), (-10, 39, .0235, 'haar'), (14, 39, .0270, 'haar'), (45, 39, .0265, 'haar2'), (68, 37, .0235, 'haar'), (91, 34, .0240, 'haar'), (-88, 33, .0245, 'haar'), (-113, 30, .0235, 'haar'), (115, 29, .0240, 'haar'), (-137, 24, .0250, 'haar'), (139, 24, .0235, 'haar'), (-162, 19, .0240, 'haar'), (163, 19, .0250, 'haar')): setz(a, h, R, m)
    # zweite Reihe und Oberkopf: nach oben höher, vorn links am höchsten
    for a, h, R, m, he in ((-50, 55, .0290, 'haar', .75), (-20, 56, .0275, 'haar', .85), (10, 57, .0300, 'haar', .90), (42, 56, .0290, 'haar2', .95), (72, 53, .0280, 'haar', .70), (102, 49, .0275, 'haar', .60), (-82, 50, .0275, 'haar', .65), (-113, 46, .0280, 'haar', .55), (132, 43, .0285, 'haar', .55), (-143, 41, .0285, 'haar', .55), (163, 37, .0290, 'haar', .55), (-170, 38, .0265, 'haar', .55),
                          (-45, 74, .0300, 'haar', 1.0), (0, 74, .0305, 'haar', 1.1), (45, 73, .0310, 'haar', 1.15), (90, 69, .0290, 'haar', .95), (-88, 67, .0285, 'haar', .85), (165, 57, .0300, 'haar', .75), (170, 78, .0300, 'haar', 1.0), (-110, 82, .0290, 'haar', 1.05)): setz(a, h, R, m, he)
    # kleine Knubbel an der Kontur und in den Lücken
    for a, h, R, m in ((-33, 29, .0135, 'haar'), (78, 28, .0125, 'haar'), (-99, 23, .0125, 'haar'), (99, 24, .0130, 'haar'), (-121, 19, .0125, 'haar'), (121, 19, .0125, 'haar'), (143, 14, .0125, 'haar'), (-142, 14, .0130, 'haar'), (165, 11, .0125, 'haar'), (-166, 12, .0130, 'haar'), (-12, 46, .0150, 'haar'), (47, 47, .0150, 'haar2'), (-70, 45, .0145, 'haar'), (100, 42, .0150, 'haar'), (-126, 37, .0145, 'haar'), (156, 31, .0150, 'haar')): setz(a, h, R, m, .5, fein=3)
    # türkise Partie: drei Gruppen, die über seine linke Stirnseite nach vorn fallen; je eine dunkle Locke rechts der Mitte
    for a, h, R, m, auf in ((32, 41, .0240, 'haar2', .046), (45, 32, .0205, 'haar2', .036), (34, 25, .0160, 'haar2', .030), (-9, 28, .0165, 'haar', .014), (-14, 21, .0115, 'haar', .011)): L.append(bausch(S.p(a, h, auf), R, norm(S.ri(a, h + 10) + A(0, 0, -.25)), len(L) + 3, m, kn='locke', ab=.35))
    return L


def kugel_(c, r):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r); bm.verts.index_update(); X = np.array([v.co[:] for v in bm.verts]); F = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); return X + c, F


def zaehne(k, e):
    """Zähne als zusammenhängende, leicht gewölbte Form hinter den Lippen."""
    te = []; mz = k.mundz
    for name, y0, zo, zu in (('zahn', -.0150, .0095, -.0125), ('zahn', -.0120, -.0110, -.0230)):
        n, m = 33, 7; x = np.linspace(-.042, .042, n); P = np.array([[a, e[1] + y0 + 14 * a * a, e[2] + mz + .0025 + 4.2 * a * a + .10 * a + zo + (zu - zo) * t] for a in x for t in np.linspace(0, 1, m)]); T = np.array([q for i in range(n - 1) for j in range(m - 1) for q in ((i * m + j, i * m + j + 1, i * m + m + 1 + j), (i * m + j, i * m + m + 1 + j, i * m + m + j))]); T = T if np.cross(P[T[0][1]] - P[T[0][0]], P[T[0][2]] - P[T[0][0]])[1] < 0 else T[:, ::-1]; te.append(Teil(name, *dick(k.mit('head', P), T, .003, 'zahn', 'zahn')[:2], 'zahn', 'kopf', 200, dichte=2.2))
    return te


def haarlinie(X, e):
    """> 0: Bereich mit vollem Haar auf dem Kopf (Ruhelage), in Metern über der Kante. Vorn gerade, hinten tiefer."""
    x, y, z = np.abs(X[:, 0]), X[:, 1] - e[1], X[:, 2] - e[2]; return z - ip(y, [-.04, .0, .03, .09, .16, .22], [.064, .062, .060, .055, .042, .026])


def kopf(k, stufen=2):
    P, Q, T = k.fein('body', stufen); Po = P.copy(); S = Schaedel(k, Q, T); e = S.e; hz = k.kopf['neck_01']
    tief_ = lambda Q: np.where(np.abs(Q[:, 0]) < .098 + .5 * np.clip(Q[:, 2] - hz[2] + .03, 0, 1), Q[:, 2] - (hz[2] - .050 - .090 * np.clip((hz[1] + .01 - Q[:, 1]) / .03, 0, 1)), -1)
    X, Y, F = schnitt(P, Q, T, tief_(Q)); teile = [Teil('gesicht', X, F, 'haut', 'koerper', 9000, dichte=3.2)]; teile[0].ruhe = Y
    _, _, T0 = k.fein('body', 0); n0 = T0.max() + 1; P0, Q0 = P[:n0], Q[:n0]; g0 = tief_(Q0); teile[0].leicht = (lambda r: (r[0], r[2]))(schnitt(P0, Q0, T0, g0)); V0 = k.V.copy(); form = {}
    for n, z in MIMIK.items(): k.V = V0 + mimik(k, z); P1 = k.fein('body', stufen)[0][:n0]; k.V = V0; form[n] = schnitt(P1 - Po[:n0] + P0, Q0, T0, g0)[0] - teile[0].leicht[0]
    teile[0].formen = form; print('Gesicht', len(F), len(teile[0].leicht[1])); augen = {}
    for s in 'lr':
        ix = np.concatenate([np.arange(a, b + 1) for a, b in k.gr['helper-%s-eye' % s]]); q = k.V[ix]; c0 = (q.max(0) + q.min(0)) / 2; r = np.ptp(q, 0)[2] / 2 * .955; c0 = c0 + A(0, .0004, 0); n, m = 22, 32; c = S.welt(c0); bl = norm(k.R['head'] @ norm(A(-.03 if s == 'l' else .03, -1, -.02))); u = norm(np.cross(bl, A(0, 0, 1))); v = np.cross(u, bl); E = [c + bl * r]
        for i in range(1, n): w = np.pi * .62 * i / (n - 1); rr = r * (1 + .035 * np.exp(-(w / .42) ** 4)); E += [c + (bl * np.cos(w) + (u * np.cos(a) + v * np.sin(a)) * np.sin(w)) * rr for a in 2 * np.pi * np.arange(m) / m]
        G = [(0, 1 + j, 1 + (j + 1) % m) for j in range(m)] + [x for i in range(n - 2) for j in range(m) for x in ((1 + i * m + j, 1 + i * m + m + j, 1 + i * m + m + (j + 1) % m), (1 + i * m + j, 1 + i * m + m + (j + 1) % m, 1 + i * m + (j + 1) % m))]; E, G = np.array(E), np.array(G); cc = E[G].mean(1) - c
        if (np.cross(E[G[:, 1]] - E[G[:, 0]], E[G[:, 2]] - E[G[:, 0]]) * cc).sum() < 0: G = G[:, ::-1]
        teile.append(Teil('auge_' + s, E, G, 'auge', 'auge_' + s, 420, dichte=4.)); augen[s] = (c, bl, r)
    teile += zaehne(k, e)
    for gr in sorted(k.F):
        if 0 and 'eyelashes-2' in gr: p, q, t = k.fein(gr, 1); teile.append(Teil('wimper', p, t, 'haar', 'kopf', 160, dichte=1.5))
    # Grundvolumen unter den Locken, weich aus der Kopfhaut heraus
    an = haarlinie(Y, e); H, HY, G = schnitt(X, Y, F, an); N = norm(glaette(normalen(H, G), G, 8)); d = haarlinie(HY, e); H = H + N * (.0010 + (.018 + .004 * np.sin(HY[:, 0] * 170 + 1) * np.sin(HY[:, 1] * 150) * np.sin(HY[:, 2] * 160 + 2)) * (1 - np.exp(-np.maximum(d, 0) / .016)))[:, None]; teile.append(Teil('kappe', H, G, 'haar', 'kopf', 900))
    L = haare(S)
    for t in L: t.P = S.welt(t.P); t.leicht = (S.welt(t.leicht[0]), t.leicht[1])
    # Ohrringe
    oh = Y[(Y[:, 2] - e[2] > -.09) & (Y[:, 2] - e[2] < .05)]; oh = oh[np.argmax(oh[:, 0])]; k.ohr = oh
    for s in (1, -1):
        w = Y[(Y[:, 0] * s > oh[0] - .030) & (np.abs(Y[:, 1] - oh[1] + .012) < .022)]; u = w[np.argmin(np.where(w[:, 2] > oh[2] - .075, w[:, 2], 9))] if len(w) else oh * A(s, 1, 1) - A(0, 0, .04)
        gr = .0098 if s > 0 else .0086; P_, F_ = rohr([S.welt(u + A(s * .002, gr * np.sin(t), .002 - gr * np.cos(t) - .0045)) for t in np.linspace(.12, 2 * np.pi - .12, 24)], .0028, 8); L.append(Teil('ohrring', P_, F_, 'gold', 'kopf', 150, dichte=1.4))
        if s > 0: q = u + A(.004, .010, .012); P_, F_ = kugel_(S.welt(q), .0030); L.append(Teil('ohrring', P_, F_, 'gold', 'kopf', 40, dichte=1.4))
    return teile + L, S, augen
