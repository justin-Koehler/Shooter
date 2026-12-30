"""Chalk V3: Kopfhörer, Rucksack mit Dosen und Kram, Gurt, Kreidetasche, Handschuhe, Sneaker und die SCRIBBLER V3."""
from chalk_kleid import *
from ori_kram import kasten, rahmen, setze, haende
from mathutils import Matrix
from mathutils.geometry import convex_hull_2d

V = lambda w: A(np.sin(np.radians(w)), -np.cos(np.radians(w)), 0)


def drehteil(profil, n=28, kanten=0):
    """Drehkörper um z: profil = [(Radius, Höhe)]."""
    m = n; g = np.array([[(r * np.cos(w), r * np.sin(w), z) for w in 2 * np.pi * np.arange(m) / m] for r, z in profil]); P, F = ringnetz(g); k = len(P); o = [len(profil) - 1]; P = np.concatenate([P, [[0, 0, profil[0][1]], [0, 0, profil[-1][1]]]]); F = np.concatenate([F, [(k, (j + 1) % m, j) for j in range(m)], [(k + 1, (len(profil) - 1) * m + j, (len(profil) - 1) * m + (j + 1) % m) for j in range(m)]])
    c = P[F].mean(1); s = (np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]) * (c - A(0, 0, P[:, 2].mean()))).sum(); return P, F if s > 0 else F[:, ::-1]


def rund(profil, f=.0025):
    """Ecken eines Profils brechen, damit Kanten Licht fangen."""
    q = [np.array(p, float) for p in profil]; aus = [q[0]]
    for a, b, c in zip(q, q[1:], q[2:]):
        l1, l2 = np.linalg.norm(a - b), np.linalg.norm(c - b); k = min(f, l1 * .45, l2 * .45); aus += [b + (a - b) / max(l1, 1e-9) * k, b + (c - b) / max(l2, 1e-9) * k]
    return [tuple(x) for x in aus + [q[-1]]]


def scheibe(poly, d):
    """Vieleck (x, z) mit Dicke d in y (Vorderseite bei -d/2)."""
    q = np.array(poly, float); n = len(q); from mathutils.geometry import tessellate_polygon as tp; T = np.array(tp([[Vector((x, z, 0)) for x, z in q]])); P = np.concatenate([np.c_[q[:, 0], np.full(n, -d / 2), q[:, 1]], np.c_[q[:, 0], np.full(n, d / 2), q[:, 1]]]); t = np.cross(P[T[0][1]] - P[T[0][0]], P[T[0][2]] - P[T[0][0]])[1]; T = T if t < 0 else T[:, ::-1]
    S = []; fl = sum(q[i][0] * q[(i + 1) % n][1] - q[(i + 1) % n][0] * q[i][1] for i in range(n)) > 0
    for i in range(n): j = (i + 1) % n; S += [(i, j + n, j), (i, i + n, j + n)]
    S = np.array(S); S = S[:, ::-1] if fl else S; S = S if fl else S; return P, np.concatenate([T, T[:, ::-1] + n, S])


KRONE = [(-.50, -.38), (.50, -.38), (.56, .30), (.27, .02), (.02, .46), (-.24, .02), (-.56, .26)]
achse = lambda n, oben=(0, 0, 1): (lambda z: (lambda y: np.stack([np.cross(y, z), y, z], 1))(norm(np.array(oben, float) - z * (np.array(oben, float) @ z))))(norm(np.array(n, float)))      # Spalten x, y(oben), z(n)


def kopfhoerer(f):
    """Gelbe Muscheln auf dem Kragen, dicke Polster, Bügel hinter dem Hals, Scharniere, Kabel."""
    J = f.J; nk = J['neck_01']; te = []; en = []
    for g in (1, -1):
        c = A(nk[0] + g * .094, nk[1] - .088, nk[2] - .030 + (.004 if g > 0 else -.004)); n = norm(A(g * .80, -.60, .05)); R = achse(n); k = lambda PF, m, bud, de=1.3: te.append(Teil('hoerer', *setze(PF, c, R), m, 'brust', bud, dichte=de))
        k(drehteil(rund([(.020, -.020), (.041, -.020), (.047, -.012), (.046, .000), (.038, .003)], .006), 32), 'polster', 300); k(drehteil(rund([(.040, .000), (.047, .004), (.047, .014), (.040, .026), (.030, .030), (.0, .030)], .003), 32), 'gelb', 420, 1.6); k(drehteil(rund([(.0275, .028), (.0275, .0325), (.0245, .0325), (.0245, .0305)], .0008), 32), 'gelb2', 200)
        P, F = scheibe([(np.cos(w) * .027, np.sin(w) * .027) for w in np.linspace(0, 2 * np.pi, 28, endpoint=False)], .003); k((np.stack([P[:, 0], P[:, 2], .0310 - P[:, 1]], 1), F), 'gelb', 90, 1.6)              # eigener Deckel, damit seine Normalen flach bleiben
        P, F = scheibe([(x * .036, z * .036) for x, z in KRONE], .003); P = np.stack([P[:, 0], P[:, 2], .0335 - P[:, 1]], 1); k((P, F), 'schwarz', 60, 1.6)
        h = c - n * .006 + A(0, .006, .044); te.append(Teil('hoerer', *setze(kasten((.018, .012, .026), .004, 5), h, rahmen(n)), 'schwarz', 'brust', 90)); en.append(h + A(0, .004, .010))
    b, a = en; w = np.radians(np.linspace(58, -58, 15)); bo = [A(nk[0] + np.sin(x) * .080, nk[1] + .020 + np.cos(x) * .066, nk[2] + .008) for x in np.linspace(np.radians(75), np.radians(-75), 15)]; pts = np.array([b, *bo, a])
    P, F = rohr(pts, .0075, 8); P[:, 2] += 0; te.append(Teil('hoerer', P, F, 'polster', 'brust', 260)); P, F = rohr(pts[2:-2] + A(0, .004, .003), .0070, 8); te.append(Teil('hoerer', P, F, 'gelb', 'brust', 160))
    ka = c + A(.010, -.006, -.046); te.append(Teil('kabel', *rohr([ka, ka + A(.016, -.012, -.045), ka + A(.030, -.012, -.100), ka + A(.024, -.004, -.150)], .0022, 6), 'schwarz', 'brust', 90)); return te


def gurt(bvh, C, u, v, w0, w1, br, ab, mat, n=70, dk=.005, kn='brust', bud=420, naht=True, versatz=0., glatt=6):
    """Gurtband: läuft in der Ebene (u, v) um den Punkt C außen am Körper entlang."""
    C, u, v = np.asarray(C, float), norm(np.array(u, float)), norm(np.array(v, float)); q = norm(np.cross(u, v)); w = np.radians(np.linspace(w0, w1, n)); g = []
    for x in w:
        d = u * np.cos(x) + v * np.sin(x); rr = []
        for o in (-br / 2, 0, br / 2): h = bvh.ray_cast(Vector(C + d * .9 + q * (o + versatz)), Vector(-d)); rr.append(.9 - h[3] if h[0] is not None and h[3] < .9 else np.nan)
        rr = np.array(rr); rr = np.where(np.isnan(rr), np.nanmean(rr) if not np.isnan(rr).all() else .15, rr); g.append(rr + ab)
    g = np.array(g); hart = g.copy()
    for _ in range(glatt): g[1:-1] = np.maximum((g[:-2] + 2 * g[1:-1] + g[2:]) / 4, hart[1:-1] - .004)
    m = 5; P = np.array([C + (u * np.cos(x) + v * np.sin(x)) * np.interp(t, [-1, 0, 1], r) + q * (t * br / 2 + versatz) for x, r in zip(w, g) for t in np.linspace(-1, 1, m)]); T = np.array([y for i in range(n - 1) for j in range(m - 1) for y in ((i * m + j, i * m + m + j, i * m + m + 1 + j), (i * m + j, i * m + m + 1 + j, i * m + j + 1))]); c = P[T].mean(1)
    if (np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]) * (c - C)).sum() < 0: T = T[:, ::-1]
    return Teil('gurt', *dick(P, T, dk, mat, mat), kn, bud, dichte=1.2), P.reshape(n, m, 3)


def dose(farbe, h=.150, r=.027):
    """Spraydose: Körper, Schulter, Ventil, Kappe."""
    return [(drehteil(rund([(.0, 0), (r * .94, 0), (r, .004), (r, h * .72), (r * .94, h * .735), (.0, h * .735)], .002), 24), farbe, 220), (drehteil(rund([(r * .97, h * .73), (r * .95, h * .76), (r * .62, h * .84), (.0, h * .84)], .003), 24), 'metall', 160), (drehteil(rund([(r * .46, h * .82), (r * .46, h * .96), (r * .38, h), (.0, h)], .002), 16), 'creme', 90)]


def rucksack(f, jb):
    J = f.J; te = []; sx = J['spine_03'][0]; h = [jb.ray_cast(Vector((sx + x, .8, z)), Vector((0, -1, 0))) for x in (-.06, 0, .06) for z in (1.26, 1.36, 1.46)]; y0 = max(q[0][1] for q in h if q[0] is not None); c = A(sx, y0 + .070, 1.335); R = np.eye(3); kn = 'rucksack'
    def k(PF, o, m, bud, de=1.15, dreh=None, name='ruck'): Q = R if dreh is None else R @ np.array(Matrix.Rotation(np.radians(dreh[1]), 3, dreh[0])); te.append(Teil(name, *setze(PF, c + np.array(o, float), Q), m, kn, bud, dichte=de))
    # Grundform: unten breiter, oben rund, weich gepolstert
    P, F = kasten((.300, .150, .440), .050, 15); t = P[:, 2] / .22; P[:, 0] *= 1 - .10 * np.clip(t, 0, 1) ** 2 + .03 * np.clip(-t, 0, 1); P[:, 1] = np.where(P[:, 1] > 0, P[:, 1] * (1 - .14 * np.clip(t, 0, 1)), P[:, 1]); k((P, F), (0, 0, 0), 'rucksack', 900, 1.3, name='ruecken')
    P, F = kasten((.250, .034, .335), .014, 13); P[:, 0] *= 1 - .10 * np.clip(P[:, 2] / .17, 0, 1) ** 2; k((P, F), (0, .071, -.030), 'rucksack2', 520, 1.7, name='bildflaeche')
    k(rohr([(-.136, 0, -.02), (-.133, 0, .12), (-.102, 0, .188), (0, 0, .207), (.102, 0, .188), (.133, 0, .12), (.136, 0, -.02)], .0042, 7), (0, .040, 0), 'schwarz', 200)
    k(rohr([(-.058, 0, .212), (-.053, .004, .250), (-.030, .004, .268), (.030, .004, .268), (.053, .004, .250), (.058, 0, .212)], .0105, 8), (0, -.022, 0), 'schwarz', 260)
    k(kasten((.312, .158, .034), .010, 7), (0, .002, -.204), 'schwarz', 200); k(kasten((.018, .010, .030), .003, 5), (.066, .098, .150), 'gelb', 60); k(kasten((.052, .008, .020), .003, 5), (-.085, .092, -.168), 'pink', 60)
    # Netztaschen mit Dosen
    for g, fa in ((-1, 'pink'), (1, 'gelb')):
        o = A(g * .178, .006, -.172)
        for PF, m, b in dose(fa, .205, .034): k(PF, o + A(0, 0, .030), m, b, 1.5, ('Y', g * 3))
        k(drehteil(rund([(.0, 0), (.042, 0), (.045, .010), (.045, .118), (.040, .118), (.039, .012)], .003), 22), o, 'netz', 260); k(drehteil(rund([(.040, .108), (.0485, .108), (.0485, .128), (.040, .128)], .002), 22), o, 'schwarz', 150)
        k(kasten((.012, .080, .014), .003, 5), o + A(-g * .012, 0, .168), 'schwarz', 60)
    # Doodle-Anhänger am Reißverschluss
    w = A(.118, .098, .075); k(rohr([w + A(0, 0, .035), w + A(.004, .004, .018), w], .0016, 6), (0, 0, 0), 'metall', 50, name='anhaenger'); P, F = drehteil([(.0, -.026), (.011, -.024), (.017, -.014), (.016, -.002), (.010, .008), (.003, .015), (.0, .017)], 18); k((P, F), w + A(0, 0, -.012), 'doodle', 160, 2., name='anhaenger'); return te, c


def taschen(f, bvh, jb, sch):
    """Diagonalgurt mit Kreidetasche an der linken Hüfte, linker Rucksackgurt, Gurtende mit Karabiner."""
    J = f.J; te = []; sx = J['spine_03'][0]; C = A(sx + .030, .010, 1.290); u = A(-.44, 0, .90); g, G = gurt(bvh, C, u, (0, -1, 0), -62, 172, .040, .008, 'pink', 96, .006, 'gurt', 620); te.append(g)
    i = np.argmin(np.abs(G[:, 2, 2] - 1.43) + 9 * (G[:, 2, 1] > 0)); p, q = G[i, 2], G[i + 3, 2]; n = norm(np.cross(norm(G[i, 4] - G[i, 0]), norm(q - p))); n = n if n[1] < 0 else -n; R = rahmen(-n * -1, p - q); te.append(Teil('schnalle', *setze(kasten((.052, .012, .040), .004, 5), p + n * .004, R), 'schwarz', 'brust', 120, dichte=1.4)); te.append(Teil('schnalle', *setze(kasten((.030, .008, .012), .003, 5), p + n * .012, R), 'metall', 'brust', 70, dichte=1.5))
    # linker Schultergurt des Rucksacks
    c2 = A(J['upperarm_l'][0] - .085, .020, 1.400); g, G2 = gurt(bvh, c2, (.10, 0, 1), (0, -1, 0), -40, 128, .046, .009, 'gurtdunkel', 60, .012, 'brust', 420); te.append(g)
    # Kreidetasche
    w = 66; o = A(J['pelvis'][0], .012, 0); h = bvh.ray_cast(Vector(o + V(w) * .8 + A(0, 0, 1.000)), Vector(-V(w))); p = np.array(h[0]) + V(w) * .032; R = rahmen(V(w), (.04, 0, 1)); k = lambda PF, x, m, b, de=1.4, dreh=None: te.append(Teil('kreide', *setze(PF, p + R @ np.array(x, float), R if dreh is None else R @ np.array(Matrix.Rotation(np.radians(dreh), 3, 'Y'))), m, 'rumpf', b, dichte=de))
    k(kasten((.112, .052, .098), .010, 9), (0, 0, -.010), 'leder', 260); k(kasten((.116, .012, .034), .005, 7), (0, -.028, .020), 'leder2', 130); [k(kasten((.028, .010, .052), .003, 5), (x, -.030, -.026), 'leder2', 60) for x in (-.034, 0, .034)]
    for x, m, d, z in ((-.034, 'tuerkis', -6, .012), (-.010, 'pink', 3, .022), (.014, 'gelb', -2, .008), (.036, 'creme', 7, .016)): k(drehteil(rund([(.0, 0), (.0095, 0), (.0092, .100), (.0075, .107), (.0, .107)], .002), 14), (x, -.002, z - .030), m, 90, 1.4, d)
    return te


# Oberteil des Schuhs: (vorwärts, halbe Breite, Höhe des Rückens, halbe Breite oben), Meter um das Fußgelenk
LEISTEN = [(-.092, .026, .070, .012), (-.080, .040, .098, .020), (-.040, .046, .122, .028), (.010, .049, .128, .030), (.055, .053, .118, .030), (.100, .058, .096, .032), (.150, .061, .074, .038), (.190, .057, .062, .038), (.217, .044, .050, .028), (.232, .026, .034, .014)]


def leisten(x, s, ab=0.):
    """Punkt auf dem Schuh: x vorwärts, s von -1 (innen unten) über 0 (Rücken) bis 1 (außen unten). Schnitt mit klaren Flächen: Wand, Schräge, Rücken."""
    L = np.array(LEISTEN).T; w, h, o = (np.interp(x, L[0], L[i]) + ab for i in (1, 2, 3)); a = abs(s); return A(x + ab * np.interp(x, [-.09, -.06, .19, .23], [-1, 0, 0, 1]), np.sign(s) * np.interp(a, [0, .30, .62, 1], [0, o, w, w * .97]), .010 + (h - .010) * np.interp(a, [0, .30, .62, 1], [1.02, 1, .48, 0]))


def sohlenrand(ab=0.):
    """Umriss der Sohle als kantiges Vieleck (vorwärts, außen)."""
    q = [(-.104, 0), (-.100, .034), (-.076, .051), (-.010, .054), (.050, .055), (.105, .066), (.165, .069), (.212, .058), (.243, .034), (.250, 0)]; q = q + [(x, -y * .94) for x, y in q[-2:0:-1]]; q = np.array(q); c = A(.07, 0); return q + norm(q - c) * ab


def gebrochen(P, F, b=.0028, seg=2):
    """Kanten brechen, damit sie Licht fangen; Flächen bleiben eben."""
    bm = bmesh.new(); v = [bm.verts.new(p) for p in P]
    for f in F:
        try: bm.faces.new([v[i] for i in f])
        except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.dissolve_limit(bm, angle_limit=.03, verts=bm.verts, edges=bm.edges); bmesh.ops.bevel(bm, geom=[e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .18], offset=b, segments=seg, profile=.6, affect='EDGES', clamp_overlap=True); bmesh.ops.triangulate(bm, faces=bm.faces); bm.verts.index_update()
    X, T = np.array([q.co[:] for q in bm.verts]), np.array([[q.index for q in f.verts] for f in bm.faces]); bm.free(); return X, T


def sneaker(f):
    """Übergroße High-Tops nach dem Konzeptbild: klobige Sohle in Blöcken, klare Flächen, Zehenkappe, gekreuzte Lagen, zwei Riemen, hohe Zunge mit Krone, Zugschlaufen. Rechts gelb, links pink."""
    J = f.J; te = []
    for s, g in LR:
        farbe, zweit = ('pink', 'tuerkis') if s == 'l' else ('gelb', 'marine'); fu, ba = J['foot_' + s], J['ball_' + s]; v = norm((ba - fu) * A(1, 1, 0)); q = np.cross(v, A(0, 0, 1)); q = q * g * np.sign(q[0] * g); kn = 'fuss_' + s; R = np.stack([v, q, A(0, 0, 1)], 1); o = fu * A(1, 1, 0) - v * .010
        def dazu(P, F, mat, bud, name='schuhlage', de=1.25): P = o + np.asarray(P) @ R.T; te.append(Teil(name, P, F, mat, kn, bud, dichte=de))
        def flaeche_(ecken, ab, mat, bud, dk=.006, n=(9, 9), b=.0022, de=1.25):
            """Lage auf dem Schuh: vier Ecken (x, s), abgehoben um ab, mit Dicke dk."""
            e = np.array(ecken, float); lin_ = lambda i, k: e[0] * (1 - i) * (1 - k) + e[1] * i * (1 - k) + e[2] * i * k + e[3] * (1 - i) * k; no = lambda a, m: np.unique(np.round(np.concatenate([np.linspace(0, 1, m), a]), 4)); I = no([], n[0]); K = no([], n[1])
            P, F = [], []
            for h in (ab, ab + dk): P += [leisten(*lin_(i, k), h) for i in I for k in K]
            a, m = len(I), len(K); N = a * m; id_ = lambda i, k, t: t * N + i * m + k
            for i in range(a - 1):
                for k in range(m - 1): F += [(id_(i, k, 1), id_(i + 1, k, 1), id_(i + 1, k + 1, 1), id_(i, k + 1, 1)), (id_(i, k, 0), id_(i, k + 1, 0), id_(i + 1, k + 1, 0), id_(i + 1, k, 0))]
            F += [x for i in range(a - 1) for x in ((id_(i, 0, 0), id_(i + 1, 0, 0), id_(i + 1, 0, 1), id_(i, 0, 1)), (id_(i, m - 1, 1), id_(i + 1, m - 1, 1), id_(i + 1, m - 1, 0), id_(i, m - 1, 0)))]; F += [x for k in range(m - 1) for x in ((id_(0, k, 1), id_(0, k + 1, 1), id_(0, k + 1, 0), id_(0, k, 0)), (id_(a - 1, k, 0), id_(a - 1, k + 1, 0), id_(a - 1, k + 1, 1), id_(a - 1, k, 1)))]
            dazu(*gebrochen(P, F, b), mat, bud, de=de)
        # Grundkörper
        X = [l[0] for l in LEISTEN]; K = [-1, -.62, -.30, .30, .62, 1]; P = [leisten(x, k) for x in X for k in K]; m = len(K); F = [(i * m + k, i * m + m + k, i * m + m + k + 1, i * m + k + 1) for i in range(len(X) - 1) for k in range(m - 1)] + [(i * m + m - 1, i * m + 2 * m - 1, i * m + m, i * m) for i in range(len(X) - 1)] + [tuple(range(m)), tuple(range(len(P) - 1, len(P) - 1 - m, -1))]; dazu(*gebrochen(P, F, .004), 'marine', 420, 'schuh', 1.1)
        # Schaft: hoher, gepolsterter Kragen, hinten höher
        ring = lambda z, a, b, vor, n=10: np.array([(vor + np.cos(w) * a, np.sin(w) * b, z + .012 * -np.cos(w)) for w in 2 * np.pi * (np.arange(n) + .5) / n]); g_ = [ring(*r) for r in ((.050, .070, .044, -.010), (.105, .066, .046, -.014), (.140, .060, .046, -.016), (.166, .062, .050, -.018), (.186, .062, .051, -.020), (.194, .054, .044, -.020), (.186, .044, .036, -.020), (.140, .042, .034, -.018))]; n = 10
        F = [(i * n + k, i * n + (k + 1) % n, i * n + n + (k + 1) % n, i * n + n + k) for i in range(len(g_) - 1) for k in range(n)]; dazu(*gebrochen(np.concatenate(g_), F, .003), 'marine', 420, 'schuh', 1.1)
        # Lagen: Zehenkappe, Ferse, gekreuzte Seitenteile, Riemen
        flaeche_([(.128, -1), (.231, -1), (.231, 1), (.128, 1)], .0020, farbe, 260); flaeche_([(-.091, -1), (-.030, -1), (-.030, 1), (-.091, 1)], .0020, zweit if s == 'r' else farbe, 200)
        for d in (-1, 1): flaeche_([(-.046, d), (.006, d), (.070, d * .42), (.020, d * .42)], .0030, 'creme', 110, .005, (5, 7)); flaeche_([(.050, d), (.112, d), (.066, d * .42), (.014, d * .46)], .0055, farbe if d > 0 else 'marine2', 110, .005, (5, 7))
        flaeche_([(.030, -.72), (.056, -.72), (.056, .72), (.030, .72)], .0085, 'gummi', 150, .006, (3, 11)); flaeche_([(.076, -.72), (.104, -.72), (.104, .72), (.076, .72)], .0085, 'gummi', 150, .006, (3, 11)); flaeche_([(.036, .30), (.052, .30), (.052, .66), (.036, .66)], .0145, zweit if s == 'l' else farbe, 50, .003, (2, 4))
        # Zunge mit Krone, Schlaufen hinten und seitlich
        n_ = norm(A(.92, 0, .38)); Rz = np.stack([A(0, 1, 0), np.cross(n_, A(0, 1, 0)) * -1, n_], 1); Rz[:, 1] = np.cross(n_, Rz[:, 0]); P, F = kasten((.062, .100, .015), .005, 7); z0 = A(.040, 0, .168); dazu(P @ Rz.T + z0, F, farbe, 160, de=1.4); P, F = scheibe([(x * .034, z_ * .034) for x, z_ in KRONE], .003); P = np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1); hoch = Rz[2, 1] > 0; P[:, 1] *= 1 if hoch else -1; F = F if hoch else F[:, ::-1]; dazu(P @ Rz.T + z0 + n_ * .0085 + Rz[:, 1] * (.012 if hoch else -.012), F, 'schwarz', 50, de=1.6)
        for b0, b1, br in ((A(-.080, 0, .118), A(-.090, 0, .205), .022),):
            m_ = (b0 + b1) / 2; P, F = kasten((.008, br, .092), .003, 5); w = np.radians(-7); D = np.array([[np.cos(w), 0, np.sin(w)], [0, 1, 0], [-np.sin(w), 0, np.cos(w)]]); dazu(P @ D.T + m_ + A(-.004, 0, 0), F, farbe, 90, de=1.4)
            P, F = rohr([b1 + A(.0, 0, -.010), b1 + A(-.012, 0, .006), b1 + A(-.004, 0, .024), b1 + A(.014, 0, .016), b1 + A(.016, 0, -.010)], .0050, 6, None); dazu(P * A(1, 1.9, 1), F, farbe, 90)
        # Sohle: Zwischensohle und fünf klobige Blöcke darunter, Spitze leicht hochgezogen
        def koerper_(rand, zu, zo, ab=(0, .003), hebe=0.):
            U = np.array(rand); m = len(U); c = U.mean(0); zz = lambda z: z + hebe * np.clip((U[:, 0] - .14) / .11, 0, 1) ** 1.5; P = np.concatenate([np.c_[U + norm(U - c) * ab[0], zz(zu)], np.c_[U + norm(U - c) * ab[1], zz((zu + zo) / 2)], np.c_[U, zz(zo)]]); F = [(t * m + i, t * m + (i + 1) % m, t * m + m + (i + 1) % m, t * m + m + i) for t in (0, 1) for i in range(m)] + [tuple(range(m))[::-1], tuple(range(2 * m, 3 * m))]; return gebrochen(P, F, .0035)
        dazu(*koerper_(sohlenrand(-.004), .004, .040, hebe=.010), 'creme', 260, 'sohle', 1.4); dazu(*koerper_(sohlenrand(.004), -.018, .016, (0, .002), hebe=.013), 'creme2', 260, 'sohle', 1.4)
        ur = sohlenrand(.007)
        for x0, x1, k0, k1 in ((-.115, -.042, 0, -.012), (-.030, .028, -.012, .010), (.040, .098, .010, .010), (.110, .165, .010, .012), (.177, .262, .012, 0)):
            q_ = [Vector(p) for p in ur]
            from mathutils.geometry import intersect_point_line; P2 = [p for p in ur]
            def kappe(P2, a, b, r):
                aus = []
                for i in range(len(P2)):
                    p, n2 = P2[i], P2[(i + 1) % len(P2)]; dp, dn = r * (p[0] - a - b * p[1] / .06), r * (n2[0] - a - b * n2[1] / .06)
                    if dp >= 0: aus.append(p)
                    if dp * dn < 0: aus.append(p + (n2 - p) * dp / (dp - dn))
                return aus
            P2 = kappe(kappe(P2, x0, k0, 1), x1, k1, -1); dazu(*koerper_(P2, -.038, -.010, (-.004, 0), hebe=.016), 'creme2', 90, 'sohle', 1.3)
    return te


def knoechel(f):
    """Haut zwischen Bündchen und Schuh."""
    te = []
    for s, g in LR: J = f.J; Z, G = schneide(f.P, f.T, lambda X: .33 - X[:, 2], lambda X: X[:, 2] - .10, lambda X: .10 - np.linalg.norm(X[:, :2] - (J['foot_' + s] * .7 + J['calf_' + s] * .3)[:2], axis=1)); Z, G = groesstes(Z, G); te.append(Teil('handhaut', Z, G, 'haut', 'schenkel_' + s, 90, dichte=.6))
    return te


def scribbler(ort, R, kn='waffe', m=1.):
    """SCRIBBLER V3 in eigenen Achsen: x rechts, y Laufrichtung, z oben; Ursprung im Griff. m: Maßstab."""
    te = []; yz = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float).T                                             # Drehteil: Höhe -> Laufrichtung
    def k(PF, o, mat, bud, Q=None, name='waffe', de=1.6): P, F = PF; P = P @ (np.eye(3) if Q is None else np.asarray(Q)).T + np.array(o, float); te.append(Teil(name, np.asarray(ort) + (P * m) @ np.asarray(R).T, F, mat, kn, bud, dichte=de))
    lauf = np.array([[1, 0, 0], [0, 0, 1], [0, 1, 0]], float); lauf[0, 0] = -1; dq = lambda ax, w: np.array(Matrix.Rotation(np.radians(w), 3, ax))
    # Gehäuse, Rippen, Griff mit Band
    k(kasten((.046, .165, .050), .010, 9), (0, .040, .058), 'waffe', 340); k(kasten((.036, .120, .018), .006, 7), (0, .030, .088), 'waffe2', 150); k(kasten((.050, .050, .030), .007, 7), (0, .088, .062), 'waffe2', 150); k(kasten((.052, .012, .036), .004, 5), (0, .125, .060), 'metall', 80)
    G = dq('X', -14); k(kasten((.034, .044, .110), .012, 9), (0, -.012, -.010), 'griff', 300, G); [k(kasten((.038, .048, .010), .004, 5), G @ A(0, 0, z) + A(0, -.012, -.010), 'griff2', 60, G @ dq('Y', 7)) for z in (-.040, -.024, -.008, .008, .024)]
    k(rohr([(0, .020, .034), (0, .040, .018), (0, .040, -.004), (0, .022, -.018), (0, .006, -.020)], .0042, 7), (0, 0, 0), 'waffe2', 130); k(kasten((.010, .010, .026), .004, 5), (0, .022, .014), 'gelb', 60, dq('X', 12), 'abzug')
    # Lauf und Düse
    k(drehteil(rund([(.0, 0), (.020, 0), (.020, .030), (.016, .034), (.016, .060), (.0, .060)], .002), 22), (0, .125, .060), 'waffe2', 200, lauf); k(drehteil(rund([(.0, 0), (.024, 0), (.025, .010), (.019, .016), (.019, .028), (.012, .046), (.008, .046), (.007, .040), (.0, .040)], .002), 22), (0, .182, .060), 'gelb', 260, lauf, 'duese', 2.); k(drehteil([(.0, 0), (.0066, 0), (.0066, .003), (.0, .004)], 14), (0, .223, .060), 'tinte', 50, lauf, 'duese', 2.)
    # Kartusche unter dem Lauf: Glas mit Farbe, Metallringe
    k(drehteil(rund([(.0, 0), (.021, 0), (.023, .006), (.023, .062), (.019, .072), (.0, .072)], .003), 24), (0, .076, -.040), 'klar', 300, dq('X', 8), 'kartusche', 2.); k(drehteil(rund([(.018, 0), (.0255, 0), (.0255, .014), (.018, .014)], .002), 24), (0, .074, -.046), 'metall', 140, dq('X', 8)); k(drehteil(rund([(.018, 0), (.0255, 0), (.0255, .018), (.012, .022)], .002), 24), (0, .084, .018), 'waffe2', 130, dq('X', 8))
    # Druckbehälter hinten oben, Druckmesser, Schlauch
    k(drehteil(rund([(.0, 0), (.012, .002), (.0165, .012), (.0165, .062), (.012, .072), (.0, .074)], .003), 20), (0, -.050, .092), 'tuerkis', 200, lauf); k(drehteil([(.0172, .020), (.0180, .022), (.0180, .030), (.0172, .032)], 20), (0, -.050, .092), 'metall', 80, lauf); s = np.stack([A(0, 1, 0), A(0, 0, 1), A(1, 0, 0)], 1) * np.array([-1, 1, -1])
    k(drehteil(rund([(.0, 0), (.0175, 0), (.0175, .008), (.0145, .010), (.0145, .008), (.0, .008)], .001), 24), (-.026, .010, .078), 'messer', 200, s, 'messer', 3.); k(kasten((.0015, .011, .0022), .0006, 3), (-.0352, .013, .080), 'pink', 20, dq('X', 35), 'zeiger', 2.)
    k(rohr([(.010, -.046, .104), (.030, -.030, .110), (.042, .010, .092), (.042, .050, .050), (.036, .076, .018), (.018, .082, .012)], .0052, 8), (0, 0, 0), 'tuerkis', 240); return te
