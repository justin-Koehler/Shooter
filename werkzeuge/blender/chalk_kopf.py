"""Chalk V3: Kopf. Haut mit zehn Ausdrücken, Augen, Zähne, Ohrringe und eine Frisur aus einzeln geformten Lockengruppen mit Fade."""
from ori_kleid import *
from ori_kopf import verschiebung, Schaedel, kurve3, straehne

from chalk_leib import GRINS, LAECHELN, laecheln, breit, braue, vor_auge

NEUTRAL = {k: -v for k, v in GRINS.items()}                                    # das schiefe Grinsen steckt in der Ruheform; ernste Ausdrücke nehmen es heraus
mit = lambda f, **z: {**{k: v * f for k, v in NEUTRAL.items()}, **{k: z.get(k, 0) + NEUTRAL.get(k, 0) * f for k in z}, 'L': (-LAECHELN[0] * f, -LAECHELN[1] * f)}
# L: Mundwinkel heben (links, rechts), zusätzlich zur Ruheform
MIMIK = dict(blinzeln={'eyeBlinkLeft': .95, 'eyeBlinkRight': .88},
             grinsen={'L': (.15, .55), 'W': 1., 'mouthUpperUpLeft': .45, 'mouthUpperUpRight': .5, 'mouthLowerDownLeft': .75, 'mouthLowerDownRight': .85, 'jawOpen': .13},
             kampfgrinsen={'L': (.15, .55), 'W': 1., 'mouthUpperUpLeft': .45, 'mouthUpperUpRight': .5, 'mouthLowerDownLeft': .75, 'mouthLowerDownRight': .85, 'jawOpen': .13, 'B': (1.15, 1.45), 'eyeBlinkLeft': -.04, 'eyeBlinkRight': -.10, 'browDownLeft': .5, 'browDownRight': .3},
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
        d = .80 + .18 * g.random(11); q = np.maximum(U @ E.T, 1e-3); r = -np.log(np.exp(-70 * np.minimum(d / q, 2.5)).sum(1) + np.exp(-70 * 1.03)) / 70; r = r / r.mean()                     # weiches Minimum: Vielflach mit gebrochenen Kanten
        w = np.arctan2(U[:, 1], U[:, 0]); ph = w - 2.6 * np.arccos(np.clip(U[:, 2], -1, 1)) * (1 if saat % 2 else -1) + saat; r = r * (1 - .10 * np.exp(-((np.angle(np.exp(1j * ph))) /   .24) ** 2) * np.clip(1.1 - U[:, 2] ** 2, 0, 1)); Y = (U * r[:, None]) * [streck, 1 / streck ** .5, flach]
        return np.asarray(c) + (Y[:, :1] * t + Y[:, 1:2] * b + Y[:, 2:] * n_) * R, F, np.stack([np.clip(.5 + .5 * U[:, 2] + ab, 0, 1), (w / (2 * np.pi)) % 1], 1)
    P, F, par = form(fein); te = Teil('haar', P, F, mat, kn, 130 if R > .0165 else 70, dichte=1.1); te.par = par; return te


def haare(S):
    """Lockengruppen nach dem Konzeptbild: klar getrennte, verschieden hohe Bausche, hinten tief und flach, vorn hoch, Lücken bleiben dunkel."""
    L = []; g = np.random.default_rng(11)
    def setz(a, h, R, mat='haar', heb=.4, **z): gr = (1.20, .86, 1.04, .76, 1.12, .94)[len(L) % 6] if R > .016 else 1.; seite = float(np.clip((abs(a) - 70) / 50, 0, 1)); R = R * gr; heb = heb * .85 + .42 + (1 - gr) * .8 - .38 * seite - .25 * float(np.clip((abs(a) - 110) / 40, 0, 1)) * (h > 35); a, h = a + 5 * (g.random() - .5), h + 7 * (g.random() - .5); L.append(bausch(S.p(a, h, R * heb), R, norm(S.ri(a, h) + A(0, 0, .22)), len(L) + 3, mat, streck=1.0 + .14 * g.random(), flach=1.05 + .25 * g.random(), **z))
    # Kranz: vorn an der Stirnkante, seitlich über dem Fade, hinten tief
    for a, h, R, m, he in ((-64, 41, .0230, 'haar', .25), (-38, 42, .0215, 'haar', .55), (-12, 41, .0240, 'haar', .45), (15, 42, .0225, 'haar', .55), (62, 41, .0235, 'haar', .30), (88, 38, .0220, 'haar', .10), (-90, 37, .0240, 'haar', .10), (-116, 32, .0225, 'haar', .05), (114, 32, .0235, 'haar', .05), (-140, 25, .0240, 'haar', .05), (139, 26, .0225, 'haar', .05), (-164, 21, .0230, 'haar', .10), (163, 20, .0240, 'haar', .05)): setz(a, h, R, m, he)
    # zweite Reihe
    for a, h, R, m, he in ((-52, 58, .0265, 'haar', .85), (-22, 59, .0235, 'haar', 1.15), (8, 58, .0275, 'haar', 1.00), (40, 58, .0250, 'haar2', 1.05), (74, 55, .0250, 'haar', .60), (103, 50, .0245, 'haar', .40), (-84, 53, .0245, 'haar', .55), (-112, 48, .0255, 'haar', .30), (132, 43, .0250, 'haar', .25), (-140, 42, .0245, 'haar', .25), (162, 38, .0255, 'haar', .20), (-168, 40, .0235, 'haar', .25)): setz(a, h, R, m, he)
    # Oberkopf
    for a, h, R, m, he in ((-46, 76, .0265, 'haar', 1.35), (0, 77, .0245, 'haar', 1.65), (48, 75, .0270, 'haar', 1.30), (95, 71, .0245, 'haar', 1.00), (-100, 72, .0255, 'haar', 1.00), (140, 62, .0245, 'haar', .70), (-138, 62, .0250, 'haar', .65), (178, 58, .0260, 'haar', .60), (170, 79, .0265, 'haar', 1.10)): setz(a, h, R, m, he)
    # kleine Bausche an der Kontur und in den Lücken
    for a, h, R, m, he in ((-34, 30, .0125, 'haar', .5), (76, 31, .0125, 'haar', .5), (-101, 26, .0120, 'haar', .4), (101, 27, .0125, 'haar', .4), (-126, 21, .0125, 'haar', .4), (126, 21, .0120, 'haar', .4), (149, 14, .0130, 'haar', .4), (-150, 14, .0130, 'haar', .4), (178, 11, .0135, 'haar', .4), (148, 33, .0145, 'haar', .8), (-178, 30, .0145, 'haar', .8), (24, 68, .0135, 'haar', 2.4)): setz(a, h, R, m, he, fein=3)
    # türkise Partie: drei Gruppen über seiner linken Stirnseite; eine dunkle Locke fällt in die Stirn
    for a, h, R, m, auf in ((37, 43, .0245, 'haar2', .030), (55, 34, .0205, 'haar2', .024), (43, 29, .0170, 'haar2', .026), (-12, 29, .0170, 'haar', .013)): L.append(bausch(S.p(a, h, auf), R, norm(S.ri(a, h + 10) + A(0, 0, -.15)), len(L) + 3, m, kn='locke', ab=.35))
    return L


def kugel_(c, r):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r); bm.verts.index_update(); X = np.array([v.co[:] for v in bm.verts]); F = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); return X + c, F


def zaehne(k, e):
    """Zähne als zusammenhängende, leicht gewölbte Form hinter den Lippen."""
    te = []; mz = k.mundz
    for name, y0, zo, zu in (('zahn', -.0205, .0095, -.0125), ('zahn', -.0175, -.0110, -.0230)):
        n, m = 33, 7; x = np.linspace(-.042, .042, n); P = np.array([[a, e[1] + y0 + 14 * a * a, e[2] + mz + .0025 + 4.2 * a * a + .10 * a + zo + (zu - zo) * t] for a in x for t in np.linspace(0, 1, m)]); T = np.array([q for i in range(n - 1) for j in range(m - 1) for q in ((i * m + j, i * m + j + 1, i * m + m + 1 + j), (i * m + j, i * m + m + 1 + j, i * m + m + j))]); T = T if np.cross(P[T[0][1]] - P[T[0][0]], P[T[0][2]] - P[T[0][0]])[1] < 0 else T[:, ::-1]; te.append(Teil(name, *dick(k.mit('head', P), T, .003, 'zahn', 'zahn')[:2], 'zahn', 'kopf', 200, dichte=2.2))
    return te


def haarlinie(X, e):
    """> 0: Bereich mit vollem Haar auf dem Kopf (Ruhelage), in Metern über der Kante. Vorn gerade, hinten tiefer."""
    x, y, z = np.abs(X[:, 0]), X[:, 1] - e[1], X[:, 2] - e[2]; return z - ip(y, [-.04, .0, .03, .09, .16, .22], [.064, .062, .060, .055, .042, .026])


def sparsam(t, S, e, ziel=4600):
    """Leichtes Gesicht verkleinern; Mund und Augen bleiben fast voll, die Ausdrücke kommen anteilig aus dem Dreieck darunter."""
    from held_koerper import netz
    P, T = t.leicht; o = netz('sparsam', P, T, []); g = o.vertex_groups.new(name='w'); z = (P - S.k.ort['head']) @ S.k.R['head'] + S.k.kopf['head'] - e; ax = np.abs(z[:, 0]); w = np.maximum(np.exp(-((ax / .046) ** 4 + ((z[:, 2] + .056) / .024) ** 4)), np.exp(-(((ax - e[0]) / .026) ** 4 + (z[:, 2] / .017) ** 4))) * (z[:, 1] < .05); [g.add([i], float(1 - .93 * x), 'REPLACE') for i, x in enumerate(w)]
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = ziel / len(T); m.vertex_group = 'w'; m.vertex_group_factor = 1.; m.use_collapse_triangulate = True; bpy.context.view_layer.objects.active = o; e_ = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e_.calc_loop_triangles(); Y = np.array([v.co[:] for v in e_.vertices]); G = np.array([q.vertices[:] for q in e_.loop_triangles]); bpy.data.objects.remove(o); b = baum(P, T); from mathutils.interpolate import poly_3d_calc
    zu, an = [], []
    for y in Y: q, _, i, _ = b.find_nearest(Vector(y)); zu.append(T[i]); an.append(poly_3d_calc([Vector(P[j]) for j in T[i]], q))
    zu, an = np.array(zu), np.array(an)[..., None]; t.formen = {n: (d[zu] * an).sum(1) for n, d in t.formen.items()}; t.leicht = (Y, G)


def kopf(k, stufen=2):
    P, Q, T = k.fein('body', stufen); Po = P.copy(); S = Schaedel(k, Q, T); e = S.e; hz = k.kopf['neck_01']
    tief_ = lambda Q: np.where(np.abs(Q[:, 0]) < .098 + .5 * np.clip(Q[:, 2] - hz[2] + .03, 0, 1), Q[:, 2] - (hz[2] - .050 - .090 * np.clip((hz[1] + .01 - Q[:, 1]) / .03, 0, 1)), -1)
    X, Y, F = schnitt(P, Q, T, tief_(Q)); teile = [Teil('gesicht', X, F, 'haut', 'koerper', 9000, dichte=4.2)]; teile[0].ruhe = Y
    _, _, T0 = k.fein('body', 0); n0 = T0.max() + 1; P0, Q0 = P[:n0], Q[:n0]; g0 = tief_(Q0); teile[0].leicht = (lambda r: (r[0], r[2]))(schnitt(P0, Q0, T0, g0)); V0 = k.V.copy(); form = {}
    for n, z in MIMIK.items(): k.V = V0 + mimik(k, z); P1 = k.fein('body', stufen)[0][:n0]; k.V = V0; form[n] = schnitt(P1 - Po[:n0] + P0, Q0, T0, g0)[0] - teile[0].leicht[0]
    teile[0].formen = form; sparsam(teile[0], S, e); print('Gesicht', len(F), len(teile[0].leicht[1])); augen = {}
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
    an = haarlinie(Y, e); H, HY, G = schnitt(X, Y, F, an); N = norm(glaette(normalen(H, G), G, 8)); d = haarlinie(HY, e); H = H + N * (.0010 + (.007 + .002 * np.sin(HY[:, 0] * 170 + 1) * np.sin(HY[:, 1] * 150) * np.sin(HY[:, 2] * 160 + 2)) * (1 - np.exp(-np.maximum(d, 0) / .016)))[:, None]; teile.append(Teil('kappe', H, G, 'haar', 'kopf', 900))
    L = haare(S)
    for t in L: t.P = S.welt(t.P)
    # Ohrringe
    oh = Y[(Y[:, 2] - e[2] > -.09) & (Y[:, 2] - e[2] < .05)]; oh = oh[np.argmax(oh[:, 0])]; k.ohr = oh
    for s in (1, -1):
        w = Y[(Y[:, 0] * s > oh[0] - .030) & (np.abs(Y[:, 1] - oh[1] + .012) < .022)]; u = w[np.argmin(np.where(w[:, 2] > oh[2] - .075, w[:, 2], 9))] if len(w) else oh * A(s, 1, 1) - A(0, 0, .04)
        gr = .0098 if s > 0 else .0086; P_, F_ = rohr([S.welt(u + A(s * .002, gr * np.sin(t), .002 - gr * np.cos(t) - .0045)) for t in np.linspace(.12, 2 * np.pi - .12, 24)], .0024, 8); L.append(Teil('ohrring', P_, F_, 'gold', 'kopf', 150, dichte=1.4))
        if s > 0: q = u + A(.004, .010, .012); P_, F_ = kugel_(S.welt(q), .0030); L.append(Teil('ohrring', P_, F_, 'gold', 'kopf', 40, dichte=1.4))
    return teile + L, S, augen
