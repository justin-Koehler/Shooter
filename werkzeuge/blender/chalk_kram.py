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
        P, F = scheibe([(x * .036, z * .036) for x, z in KRONE], .003); P = np.stack([P[:, 0], P[:, 2], .0315 - P[:, 1]], 1); k((P, F), 'schwarz', 60, 1.6)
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
    J = f.J; te = []; sx = J['spine_03'][0]; h = [jb.ray_cast(Vector((sx + x, .8, z)), Vector((0, -1, 0))) for x in (-.06, 0, .06) for z in (1.26, 1.36, 1.46)]; y0 = max(q[0][1] for q in h if q[0] is not None); c = A(sx, y0 + .070, 1.355); R = np.eye(3); kn = 'rucksack'
    def k(PF, o, m, bud, de=1.15, dreh=None, name='ruck'): Q = R if dreh is None else R @ np.array(Matrix.Rotation(np.radians(dreh[1]), 3, dreh[0])); te.append(Teil(name, *setze(PF, c + np.array(o, float), Q), m, kn, bud, dichte=de))
    # Grundform: unten breiter, oben rund, weich gepolstert
    P, F = kasten((.285, .140, .385), .062, 15); t = P[:, 2] / .19; P[:, 0] *= 1 - .10 * np.clip(t, 0, 1) ** 2 + .03 * np.clip(-t, 0, 1); P[:, 1] = np.where(P[:, 1] > 0, P[:, 1] * (1 - .14 * np.clip(t, 0, 1)), P[:, 1]); k((P, F), (0, 0, 0), 'rucksack', 900, 1.3, name='ruecken')
    P, F = kasten((.235, .034, .290), .016, 13); P[:, 0] *= 1 - .10 * np.clip(P[:, 2] / .15, 0, 1) ** 2; k((P, F), (0, .066, -.028), 'rucksack2', 520, 1.7, name='bildflaeche')
    k(rohr([(-.128, 0, -.02), (-.126, 0, .10), (-.095, 0, .162), (0, 0, .180), (.095, 0, .162), (.126, 0, .10), (.128, 0, -.02)], .0042, 7), (0, .040, 0), 'schwarz', 200)
    k(rohr([(-.052, 0, .185), (-.048, .004, .222), (-.024, .004, .238), (.024, .004, .238), (.048, .004, .222), (.052, 0, .185)], .0105, 8), (0, -.022, 0), 'schwarz', 260)
    k(kasten((.300, .150, .030), .012, 7), (0, .002, -.176), 'schwarz', 200); k(kasten((.018, .010, .030), .003, 5), (.060, .092, .124), 'gelb', 60); k(kasten((.052, .008, .020), .003, 5), (-.080, .086, -.142), 'pink', 60)
    # Netztaschen mit Dosen
    for g, fa in ((-1, 'pink'), (1, 'gelb')):
        o = A(g * .160, .006, -.150)
        for PF, m, b in dose(fa): k(PF, o + A(0, 0, .030), m, b, 1.5, ('Y', g * 3))
        k(drehteil(rund([(.0, 0), (.036, 0), (.039, .010), (.038, .092), (.034, .092), (.033, .012)], .003), 22), o, 'netz', 260); k(drehteil(rund([(.034, .086), (.0405, .086), (.0405, .100), (.034, .100)], .002), 22), o, 'schwarz', 150)
        k(kasten((.012, .080, .014), .003, 5), o + A(-g * .010, 0, .150), 'schwarz', 60)
    for PF, m, b in dose('tuerkis', .135, .025): k(PF, (-.070, -.006, .140), m, b, 1.4, ('Y', -14))
    # Papierrolle, Skizzenbuch, Marker
    k(drehteil(rund([(.012, 0), (.021, 0), (.021, .200), (.012, .200), (.012, .185)], .002), 20), (.074, -.010, .095), 'papier', 180, 1.2, ('Y', 12)); k(drehteil([(.0215, .10), (.0222, .105), (.0222, .118), (.0215, .122)], 20), (.074, -.010, .095), 'pink', 60, 1.2, ('Y', 12)); k(kasten((.110, .018, .120), .004, 7), (-.004, .024, .160), 'papier', 120, 1.2, ('Y', -4)); k(kasten((.116, .006, .126), .003, 5), (-.004, .036, .160), 'leder', 100, 1.2, ('Y', -4))
    # Doodle-Anhänger am Reißverschluss
    w = A(.112, .092, .060); k(rohr([w + A(0, 0, .035), w + A(.004, .004, .018), w], .0016, 6), (0, 0, 0), 'metall', 50, name='anhaenger'); P, F = drehteil([(.0, -.026), (.011, -.024), (.017, -.014), (.016, -.002), (.010, .008), (.003, .015), (.0, .017)], 18); k((P, F), w + A(0, 0, -.012), 'doodle', 160, 2., name='anhaenger'); return te, c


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
    # hängendes Gurtband mit Karabiner rechts
    w = -52; pts = []
    for i, z in enumerate(np.linspace(1.040, .760, 12)): h = bvh.ray_cast(Vector(o + V(w + i * .8) * .8 + A(0, 0, z)), Vector(-V(w + i * .8))); pts.append((np.array(h[0]) if h[0] is not None else pts[-1]) + V(w) * (.010 + .004 * np.sin(i * .8)))
    pts = np.array(pts); e = norm(np.cross(A(0, 0, 1), V(w))); g_ = np.array([[q + e * x for x in (-.012, -.006, 0, .006, .012)] for q in pts]); P, F = ringnetz(g_, False); F = F if np.cross(P[F[0][1]] - P[F[0][0]], P[F[0][2]] - P[F[0][0]]) @ V(w) > 0 else F[:, ::-1]; te.append(Teil('riemen', *dick(P, F, .004, 'pink', 'pink'), 'bein_r', 160, dichte=1.2))
    t = np.linspace(.3, 2 * np.pi + .1, 22); te.append(Teil('karabiner', *rohr([pts[0] + V(w) * .014 + e * .013 * np.sin(x) + A(0, 0, -.004 - .024 * np.cos(x)) for x in t], .0032, 7), 'metall', 'rumpf', 160, dichte=1.5)); return te


def sneaker(f):
    """Übergroße High-Tops: hoher Schaft, Zunge, Klettbänder, Fersenzug, mehrlagige klobige Sohle. Rechts gelb, links pink (wie im Konzeptbild)."""
    J = f.J; te = []
    for s, g in LR:
        farbe, zweit = ('pink', 'tuerkis') if s == 'l' else ('gelb', 'marine'); fu, ba = J['foot_' + s], J['ball_' + s]; v = norm((ba - fu) * A(1, 1, 0)); q = np.cross(v, A(0, 0, 1)); q = q * g * np.sign(q[0] * g); kn = 'fuss_' + s; z = f.P[:, 2]
        ab = ip(z, [.0, .05, .10, .16, .20, .24], [.018, .020, .024, .028, .026, .020]); H, F = huelle(f.P, f.T, ab * (z < .4), .0065, (), 12); mi = (fu + ba) / 2; hz = lambda X: (X - fu) @ v; qu = lambda X: (X - ba) @ q
        H, F = schneide(H, F, lambda X: .196 + .035 * np.clip(hz(X) / .05, -.6, 1) - X[:, 2], lambda X: .26 - np.linalg.norm((X - mi)[:, :2], axis=1)); H, F = groesstes(H, F); H[:, 2] = np.maximum(H[:, 2], .004); H = kantig(H, F, .30, 5, 8); te.append(Teil('schuh', *dick(H, F, .008, 'marine', 'polster', rund=.6), kn, 1300, dichte=1.2))
        def lage(gf, ab_, mat, bud, dk=.006, glatt=2):
            Z, G = schneide(H, F, gf)
            if len(G) < 12: print('leer', s, mat); return
            Z, G = groesstes(Z, G); Z = Z + norm(glaette(normalen(Z, G), G, 4)) * ab_; Z = glaette(Z, G, glatt, .5); te.append(Teil('schuhlage', *dick(Z, G, dk, mat, mat, rund=.5), kn, bud, dichte=1.25))
        L = np.linalg.norm((ba - fu)[:2]); a = lambda X: hz(X) / L       # 0 Knöchel, 1 Ballen
        lage(lambda X: np.minimum(a(X) - .92 - 1.2 * (X[:, 2] - .03), .100 - X[:, 2]) * .1, .0060, farbe, 420)                                              # Zehenkappe
        lage(lambda X: np.minimum(np.minimum(.082 - X[:, 2] - .22 * np.maximum(hz(X), 0), .30 - a(X)), 1) * .1, .0060, farbe, 360)                       # Fersenkappe
        lage(lambda X: np.minimum(np.minimum(a(X) - .16 - 1.6 * (X[:, 2] - .03), .86 - a(X) - 1.0 * (X[:, 2] - .03)), .13 - X[:, 2]) * .1, .0050, 'creme', 380)   # Seitenteil
        lage(lambda X: np.minimum(.026 - np.abs(qu(X) + .0 * X[:, 0]), np.minimum(a(X) - .30, 1.02 - a(X))) * .5, .0075, 'marine2', 260)                    # Zunge/Spann
        for t0, br in ((.52, .013), (.74, .012)): lage(lambda X: np.minimum(br - np.abs((a(X) - t0) * L * .8 + (X[:, 2] - .085) * .75), np.minimum(X[:, 2] - .045, .16 - X[:, 2])), .0125, farbe if t0 < .6 else zweit, 260, .007)
        lage(lambda X: np.minimum(.012 - np.abs(X[:, 2] - .165 - .10 * hz(X)), 1), .0085, zweit, 300, .006)                                                   # Knöchelriemen
        # Zunge steht vorn hoch, Fersenzug
        t0 = fu + v * .058 + A(0, 0, .092); R = rahmen(v + A(0, 0, .55), A(0, 0, 1)); te.append(Teil('schuhlage', *setze(kasten((.056, .014, .080), .006, 7), t0 + A(0, 0, .020), R), farbe, kn, 180, dichte=1.4)); P, G_ = scheibe([(x * .030, z_ * .030) for x, z_ in KRONE], .003); te.append(Teil('schuhlage', *setze((P, G_), t0 + A(0, 0, .030) + R @ A(0, -.0095, 0), R), 'schwarz', kn, 50, dichte=1.5))
        h0 = fu - v * .075 + A(0, 0, .085); te.append(Teil('schuhlage', *rohr([h0 + v * .010, h0 - v * .004 + A(0, 0, .020), h0 - v * .008 + A(0, 0, .055), h0 + v * .008 + A(0, 0, .068), h0 + v * .016 + A(0, 0, .040)], .0068, 7), farbe, kn, 130, dichte=1.2))
        # Sohle: Umriss des Schuhs, unten klobig in Blöcken
        S = H[H[:, 2] < .045]; r = S[convex_hull_2d([Vector(x) for x in S[:, :2]])][:, :2]; rr = np.concatenate([r, r[:1]]); d_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(rr, axis=0), axis=1))]); m = 84; l = np.linspace(0, d_[-1], m, endpoint=False); r = np.stack([np.interp(l, d_, rr[:, i]) for i in (0, 1)], 1)
        for _ in range(5): r = (np.roll(r, 1, 0) + 2 * r + np.roll(r, -1, 0)) / 4
        c = r.mean(0); aus = norm(r - c); la = (np.c_[r, np.zeros(m)] - fu) @ v / L; fe = np.clip(-la * 1.2 + .3, 0, 1); ze = np.clip((la - 1.0) / .5, 0, 1); bl = (np.arange(m) % 14 < 11) * 1.
        def sohle(name, prof, mat, bud, de=1.1):
            Pp = [np.c_[r + aus * (w + blk * (bl - 1) * .006)[:, None], hoch] for w, hoch, blk in prof]; P, F = ringnetz(Pp); n = len(P); P = np.concatenate([P, [[*c, Pp[0][:, 2].mean()], [*c, Pp[-1][:, 2].mean()]]]); F = np.concatenate([F, [(n, j, (j + 1) % m) for j in range(m)], [(n + 1, len(P) - 2 - m + (j + 1) % m, len(P) - 2 - m + j) for j in range(m)]])
            cc = P[F].mean(1); 
            if (np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]) * (cc - P.mean(0))).sum() < 0: F = F[:, ::-1]
            te.append(Teil(name, P, F, mat, kn, bud, dichte=de))
        k1 = lambda w, z_, b=0: (np.full(m, w), z_ + 0 * r[:, 0], b)
        sohle('sohle', [k1(-.012, .034 + .012 * fe + .010 * ze), k1(.004, .036 + .012 * fe + .010 * ze), k1(.012, .024 + .010 * fe), k1(.017, .006, .5), k1(.016, -.010, 1), k1(.008, -.014, 1), k1(-.02, -.014)], 'creme2', 620, 1.4)
        sohle('sohle', [k1(-.02, -.012), k1(.010, -.013, 1), k1(.014, -.018, 1), k1(.011, -.034 + .010 * ze, 1), k1(.004, -.038 + .012 * ze, 1), k1(-.03, -.038)], 'gummi', 420); sohle('sohle', [k1(.0165, .0085), k1(.0200, .0065), k1(.0200, .0015), k1(.0165, -.0005)], farbe, 200, 1.2)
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
