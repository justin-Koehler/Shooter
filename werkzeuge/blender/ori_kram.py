"""Ori: Wickelhemd, Gürtel, Buchtasche, Stulpen, Handschuhe, Tabi-Stiefel, Papierklinge, Kranich."""
from ori_kleid import *
from mathutils import Matrix
from mathutils.geometry import convex_hull_2d


def kasten(gr, r, n=7, beule=0., saat=0):
    """Quader mit runden Kanten; beule: leichte Unregelmäßigkeit wie bei benutztem Leder."""
    h = np.array(gr, float) / 2; r = min(r, h.min() * .98); P, F = [], []; u = np.linspace(-1, 1, n); u = np.sign(u) * np.abs(u) ** .8
    for a in range(3):
        for s in (-1, 1):
            o = len(P); b, c = (a + 1) % 3, (a + 2) % 3
            for x in u:
                for y in u: p = np.zeros(3); p[a] = s; p[b] = x; p[c] = y; P.append(p * h)
            for i in range(n - 1):
                for j in range(n - 1): q = (o + i * n + j, o + (i + 1) * n + j, o + (i + 1) * n + j + 1, o + i * n + j + 1); q = q if s > 0 else q[::-1]; F += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
    P = np.array(P); k = np.clip(P, -(h - r), h - r); P = k + r * norm(P - k); 
    if beule: g = np.random.default_rng(saat); w = g.normal(size=(5, 3)) / h.max() * 2; P += norm(P) * sum(np.sin(P @ x + i) for i, x in enumerate(w))[:, None] * beule / 5
    u_, i = np.unique(P.round(6), axis=0, return_inverse=True); F = i.reshape(-1)[np.array(F)]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; return u_, F


def rahmen(vorn, oben=(0, 0, 1)): y = -norm(np.array(vorn, float)); z = np.array(oben, float); z = norm(z - y * (z @ y)); return np.stack([np.cross(y, z), y, z], 1)      # Spalten: rechts, nach innen, oben
def setze(PF, ort, R): return PF[0] @ np.asarray(R).T + np.asarray(ort), PF[1]


def schnalle(ort, R, b, h, mat='messing', kn='koerper'):
    """Gebürstete Messingschnalle: runder Rahmen mit Dorn."""
    q = [(-b / 2, -h / 2), (b / 2, -h / 2), (b / 2, h / 2), (-b / 2, h / 2)]; pts = []
    for i in range(4):
        a, c = np.array(q[i]), np.array(q[(i + 1) % 4]); pts += [a + (c - a) * t for t in np.linspace(.10, .90, 6)]
    pts.append(pts[0]); P, F = rohr([(x, 0, z) for x, z in pts], .0052, 8); P[:, 1] *= .8; D, G = rohr([(-b / 2, -.004, 0), (0, -.008, 0), (b / 2, -.005, 0)], .0030, 6)
    P, F = np.concatenate([P, D]), np.concatenate([F, G + len(P)]); return Teil('schnalle', *setze((P, F), ort, R), mat, kn, 300, dichte=1.4)


def band(f, grund, mitte, z, h, w0, w1, ab, mat, dk=.005, n=70, kipp=0., kn='koerper', bud=320, rand=.0):
    """Riemen um den Körper: z (+ kipp*Winkel) in Höhe h, von Winkel w0 bis w1 (Grad, 0 = vorn, + = links)."""
    w = np.radians(np.linspace(w0, w1, n)); zu = abs(w1 - w0) > 359; g = []
    for x in w:
        s = A(np.sin(x), -np.cos(x), 0); zz = z + kipp * np.sin(x); hh = [grund.ray_cast(Vector(mitte * A(1, 1, 0) + s * .7 + A(0, 0, zz + d)), Vector(-s)) for d in (-h / 2, 0, h / 2)]; r = [(.7 - y[3]) if y[0] is not None else .13 for y in hh]; r = np.full(3, max(r)) * .7 + np.array(r) * .3 + ab
        g.append([mitte * A(1, 1, 0) + s * (r[1] + (.0015 if abs(d) < h / 3 else 0)) + A(0, 0, zz + d) for d in np.linspace(-h / 2, h / 2, 5)])
    g = np.array(g); 
    for _ in range(4): g[1:-1] = (g[:-2] + 2 * g[1:-1] + g[2:]) / 4
    m = 5; T = np.array([x for i in range(n - 1) for j in range(m - 1) for x in ((i * m + j, i * m + m + j, i * m + m + 1 + j), (i * m + j, i * m + m + 1 + j, i * m + j + 1))]); return Teil('riemen', *dick(g.reshape(-1, 3), T, dk, mat, mat), kn, bud, dichte=1.2)


def wickel(leib, a, b, t0, t1, bahnen, breit, ab, mat, kn='koerper', schraeg=.010, bud=170, dk=.0035):
    """Stoffbinde: versetzt gewickelte, schräge Bahnen um Arm oder Bein (von a nach b)."""
    d = norm(b - a); L = np.linalg.norm(b - a); u = norm(np.cross(d, A(0, .3, 1) if abs(d[2]) < .8 else A(0, -1, 0))); v = np.cross(d, u); m = 30; aus = []
    for i, t in enumerate(np.linspace(t0, t1, bahnen)):
        g = []; k = schraeg * (1 if i % 2 else -1) * (.8 + .3 * (i % 3))
        for x in (-.5, 0, .5):
            for j in range(m):
                w = 2 * np.pi * j / m; e = u * np.cos(w) + v * np.sin(w); c = a + d * (L * t + breit * x + k * np.sin(w + i)); h = leib.ray_cast(Vector(c), Vector(e)); g.append(c + e * (min(h[3], .075) + ab + .0022 * (i % 2) + .0012 * (x == 0) if h[0] is not None else .035 + ab))
        T = np.array([y for q in range(2) for j in range(m) for y in ((q * m + j, q * m + (j + 1) % m, q * m + m + (j + 1) % m), (q * m + j, q * m + m + (j + 1) % m, q * m + m + j))]); g = np.array(g); c = g[T].mean(1)
        if (np.cross(g[T[:, 1]] - g[T[:, 0]], g[T[:, 2]] - g[T[:, 0]]) * (c - a - np.outer((c - a) @ d, d))).sum() < 0: T = T[:, ::-1]
        g, T = teile_linear(g, T, 1); aus.append(Teil('binde', *dick(glaette(g, T, 2, .3), T, dk, mat, mat), kn, bud, dichte=1.2))
    return aus


def hemd_teile(f, he):
    H, F = he; J = f.J; nk = J['neck_01']; sx = J['spine_03'][0]; teile = []; hb = baum(H, F)
    vx = lambda X: np.where(X[:, 1] < nk[1], np.abs(X[:, 0] - nk[0]) - np.maximum(0, (X[:, 2] - 1.475)) * .40 + .0, 1); P, T = schneide(H, F, vx); P, T = verfeinere(P, T); teile.append(Teil('hemd', *dick(P, T, .004, 'hemd', 'hemd'), budget=2200))
    for i, (g, ab) in enumerate(((-1, .005), (1, .0115))):           # rechte Seite liegt unter der linken
        k0, k1 = (nk[0] + g * .066, 1.640), (sx - g * .105, 1.120); q = [k0, (sx + g * .055 - g * .055, 1.440), (sx - g * .055, 1.290), k1, (sx - g * .02, 1.09), (sx + g * .13, 1.09), (sx + g * .15, 1.30), (sx + g * .135, 1.50)]
        P, T = auflage(q, 'v', hb, .010, ab); P = glaette(P, T, 3, .1); teile.append(Teil('wickel', *dick(P, T, .004, 'hemd', 'hemd'), budget=1000)); wb = baum(P, T)
        k = np.array(q[:4]); d = np.array([(g * .030, -.004), (g * .028, -.012), (g * .024, -.018), (g * .012, -.022)]); P, T = auflage([*map(tuple, k), *map(tuple, (k + d)[::-1])], 'v', wb, .008, .0045); P = glaette(P, T, 2, .1); teile.append(Teil('kante', *dick(P, T, .0045, 'stoff', 'stoff'), budget=260))
    return teile


def guertel(f, he, ho, bahnen):
    """Schlicht und modern: ein schwarzer Gurt unter dem offenen Mantel, ein hängendes Band, eine flache Mappe mit Papier."""
    J = f.J; c = A(J['pelvis'][0], .012, 0); teile = []; hb = baum(np.concatenate([he[0], ho[0]]), np.concatenate([he[1], ho[1] + len(he[0])])); V = lambda w: A(np.sin(np.radians(w)), -np.cos(np.radians(w)), 0)
    def auf(b, w, z, ab): h = b.ray_cast(Vector(c + V(w) * .7 + A(0, 0, z)), Vector(-V(w))); return (np.array(h[0]) if h[0] is not None else c * A(1, 1, 0) + V(w) * .14 + A(0, 0, z)) + V(w) * ab
    teile.append(band(f, hb, c, 1.108, .070, -80, 80, .008, 'hemd', .005, 40, .004, bud=300)); teile.append(band(f, hb, c, 1.078, .036, -80, 80, .014, 'leder', .005, 40, -.004, bud=220))
    b2 = baum(teile[1].P, teile[1].T); teile.append(schnalle(auf(b2, 2, 1.078, .004), rahmen(V(2)), .062, .050))
    teile.append(band(f, hb, c, 1.052, .018, -64, 64, .011, 'leder2', .004, 36, .016, bud=160))                       # zweiter, schräg sitzender Riemen
    for w_ in (-15, 17): teile.append(Teil('schnalle', *setze(kasten((.012, .005, .040), .002, 5), auf(b2, w_, 1.078, .004), rahmen(V(w_))), 'messing', 'koerper', 60, dichte=1.3))
    # rote Papierstreifen und ein kleiner Talisman am Gürtel
    for i, (w_, l_, k_) in enumerate(((15.5, .150, .010), (18.5, .190, -.004), (21.5, .125, -.014))):
        o = auf(hb, w_, 1.050, .017 + .003 * i); q_ = np.array([[o + A(x + k_ * t * 1.5 + .003 * math.sin(6 * t + i), -.004 * math.sin(5 * t + i) - .010 * t, -l_ * t - (.010 if t == 1 and x < 0 else 0)) for x in (-.0065, .0065)] for t in np.linspace(0, 1, 9)]).reshape(-1, 3)
        T = np.array([y for j in range(8) for y in ((2 * j, 2 * j + 2, 2 * j + 3), (2 * j, 2 * j + 3, 2 * j + 1))]); q_, T = teile_linear(q_, T, 1); teile.append(Teil('riemen', *dick(q_, T, .0022, 'rot', 'rot'), 'bein_l', 60, dichte=1.1))
    o = auf(hb, -10, 1.045, .018); P_, F_ = rohr([o + A(0, 0, .012), o + A(.001, -.003, -.020), o + A(0, -.003, -.050)], .0017, 6); teile.append(Teil('riemen', P_, F_, 'rot', 'bein_r', 60)); P_, F_ = rohr([o + A(.013 * math.cos(x), -.003, -.064 + .013 * math.sin(x)) for x in np.linspace(0, 2 * math.pi, 19)], .0030, 7); teile.append(Teil('riemen', P_, F_, 'messing', 'bein_r', 110, dichte=1.3)); P_, F_ = rohr([o + A(0, -.003, -.077), o + A(0, -.004, -.090), o + A(.001, -.004, -.128)], [.003, .0065, .0045], 7); teile.append(Teil('riemen', P_, F_, 'rot', 'bein_r', 80))
    pts = [auf(hb, -24 - .3 * i, z, .018 + .003 * math.sin(i)) for i, z in enumerate(np.linspace(1.065, .700, 12))]; r = np.array([1, 0, 0]); g = np.array([[p + r * x for x in (-.015, -.0075, 0, .0075, .015)] for p in pts]); g[-1, 0] += A(0, 0, .022); m = 5
    T = np.array([x for i in range(11) for j in range(4) for x in ((i * m + j, i * m + m + j, i * m + m + 1 + j), (i * m + j, i * m + m + 1 + j, i * m + j + 1))]); P, T = teile_linear(g.reshape(-1, 3), T, 1); teile.append(Teil('riemen', *dick(P, T, .004, 'leder', 'leder'), 'bein_r', 180, dichte=1.2)); teile.append(schnalle(pts[5] + A(0, -.004, 0), rahmen((0, -1, 0)), .040, .034, kn='bein_r'))
    sb = baum(np.concatenate([t.P for t in bahnen]), np.concatenate([t.T + sum(len(x.P) for x in bahnen[:i]) for i, t in enumerate(bahnen)]))
    w = 62; p = auf(sb, w, .985, .030); R = rahmen(V(w), (.05, 0, 1)); T_ = lambda PF, o, m, bud, dreh=0, de=1.5: teile.append(Teil('tasche', *setze(setze(PF, (0, 0, 0), np.array(Matrix.Rotation(np.radians(dreh), 3, 'Y'))), p + R @ np.array(o, float), R), m, 'schoss_vl', bud, dichte=de))
    T_(kasten((.104, .036, .165), .007, 7), (0, 0, 0), 'leder', 300); T_(kasten((.108, .012, .090), .004, 7), (0, -.019, .040), 'leder2', 200); T_(kasten((.020, .006, .034), .002, 5), (0, -.027, .004), 'messing', 90); T_(kasten((.030, .008, .090), .003, 5), (0, .006, .115), 'leder', 80)
    # handgebundenes Notizbuch hinter der Tasche: zwei Deckel, Lagen, rote Fadenheftung, Goldverschluss
    N = lambda PF, o, m, bud, de=1.3: T_(PF, (.074 + o[0], .010 + o[1], .014 + o[2]), m, bud, 5, de)
    N(kasten((.040, .034, .186), .003, 5), (0, 0, 0), 'seiten', 110); N(kasten((.046, .005, .200), .002, 5), (0, -.0195, 0), 'leder2', 110); N(kasten((.046, .005, .200), .002, 5), (0, .0195, 0), 'leder2', 90); N(kasten((.050, .046, .010), .003, 5), (0, 0, -.045), 'messing', 90)
    for i in range(5): N(kasten((.0035, .047, .0035), .0012, 5), (.012, 0, -.075 + .0375 * i), 'rot', 40)
    return teile


def haende(f):
    J = f.J; teile = []
    for s, g in (('l', 1), ('r', -1)):
        P, T = f.P, f.T; fi = [n for n in f.namen if n.endswith('_' + s) and n[:4] in ('inde', 'midd', 'ring', 'pink', 'thum')]; finger = f.w(*fi); fern = f.w(*[x for x in fi if '_02_' in x or '_03_' in x]); hand = f.w('hand_' + s) + finger; t = f.achse(P, 'lowerarm_' + s, 'hand_' + s); hier = np.where((P[:, 0] * g > .2) & (hand + f.w('lowerarm_' + s) > .5), 1., -1.)
        X, _, F = schnitt(P, P, T, np.where(hier > 0, np.minimum(t - .30, 1.02 - 0 * t + 9 * (hand > .5)), -1)); teile.append(Teil('handhaut', X, F, 'haut', 'koerper', 2600, dichte=1.5))
        X, _, F = schnitt(P, P, T, np.where(hier > 0, np.minimum(t - .84, .55 - fern), -1)); n = norm(glaette(normalen(X, F), F, 3)); X = X + n * .0042; teile.append(Teil('handschuh', *dick(X, F, .0030, 'handschuh', 'handschuh'), 'koerper', 1900, dichte=1.5)); hb = baum(X, F)
        # Knöchelschutz und Handrücken: zweite Lederlage
        k = [J[a + '_01_' + s] for a in ('index', 'middle', 'ring', 'pinky')]; h = J['hand_' + s]; q = norm(k[0] - k[3]); d = norm(np.mean(k, 0) - h); r = np.cross(q, d) * g; Y = X - h; L = np.linalg.norm(np.mean(k, 0) - h); a = Y @ d / L; b = (Y - np.outer(Y @ d, d)) @ q; rn = normalen(X, F) @ r; seite = 1 if (normalen(X, F) @ r)[(a > .3) & (a < .8)].size and np.abs((X - h) @ r).size else 1
        for sg in (1, -1):
            Z, _, G = schnitt(X, X, F, np.minimum(np.minimum(rn * sg - .35, np.minimum(a - .22, .96 - a) * .3), .034 - np.abs(b + .004))) 
            if len(G) > 20: Z, G = groesstes(Z, G); Z = Z + norm(glaette(normalen(Z, G), G, 3)) * .003; teile.append(Teil('polster', *dick(Z, G, .0030, 'leder2', 'leder2'), 'hand_' + s, 260, dichte=1.5))
        # Stulpe: drei gewickelte Lagen
        a0, b0 = J['lowerarm_' + s], J['hand_' + s]; d = norm(b0 - a0); L = np.linalg.norm(b0 - a0); ub = baum(P, T); u = norm(np.cross(d, A(0, 0, 1))); v = np.cross(d, u); m = 36
        for i, (t0, t1, ab, mat) in enumerate(((.70, .99, .006, 'handschuh'), (.88, .945, .009, 'leder'))):
            gi = []
            for t_ in np.linspace(t0, t1, 5):
                for j in range(m):
                    w = 2 * np.pi * j / m; e = u * np.cos(w) + v * np.sin(w); c = a0 + d * L * (t_ + .012 * np.sin(w + i)); hh = ub.ray_cast(Vector(c), Vector(e)); gi.append(c + e * (min(hh[3], .045) + ab if hh[0] is not None else .035))
            G = np.array([x for i_ in range(4) for j in range(m) for x in ((i_ * m + j, i_ * m + (j + 1) % m, i_ * m + m + (j + 1) % m), (i_ * m + j, i_ * m + m + (j + 1) % m, i_ * m + m + j))]); gi = np.array(gi); c = gi[G].mean(1)
            if (np.cross(gi[G[:, 1]] - gi[G[:, 0]], gi[G[:, 2]] - gi[G[:, 0]]) * (c - a0 - np.outer((c - a0) @ d, d))).sum() < 0: G = G[:, ::-1]
            gi = glaette(gi, G, 3, .4); teile.append(Teil('stulpe', *dick(gi, G, .004, mat, mat), 'koerper', 260, dichte=1.3))
        # Verstärkung an Zeigefinger und Daumen, kleine Beschläge auf den Knöcheln
        for n_, (t0, t1) in (('index', (.05, .95)), ('thumb', (.05, .95))):
            a_, b_ = (J[n_ + '_01_' + s], J[n_ + '_02_' + s]) if n_ == 'index' else (J['thumb_01_' + s], J['thumb_02_' + s]); teile += wickel(hb, a_, b_, .30, .80, 2, .016, .0016, 'leder', schraeg=.002, bud=90, dk=.0026)
        for n_ in ('index', 'middle', 'ring', 'pinky'):
            o = J[n_ + '_01_' + s] - d * .010
            for sg in (1, -1):
                hh = hb.ray_cast(Vector(o), Vector(r * sg))
                if hh[0] is not None and (normalen(X, F)[np.argmin(np.linalg.norm(X - np.array(hh[0]), axis=1))] @ (h - J['thumb_01_' + s])) is not None and sg * g * r[0] * 0 == 0 and hh[3] < .03 and sg == (1 if (r @ A(g, 0, 0)) > 0 else -1): teile.append(Teil('polster', *setze(kasten((.009, .005, .012), .002, 5), np.array(hh[0]) + r * sg * .0045, np.stack([q, r * sg, norm(np.cross(q, r * sg))], 1)), 'messing', 'finger_' + s, 60, dichte=1.4))
        # links Stoffbinden bis in den halben Unterarm, rechts zwei schmale Lederriemen
        teile += wickel(ub, J['lowerarm_' + s], J['hand_' + s], .60, .94, 6, .024, .0085, 'stoff', schraeg=.007) if s == 'l' else wickel(ub, J['lowerarm_' + s], J['hand_' + s], .66, .80, 2, .013, .0100, 'leder', schraeg=.002)
    return teile


def beine(f, ho):
    """Kniebesatz und Stoffbinden an den Knöcheln."""
    H, F = ho; J = f.J; teile = []; ub = baum(f.P, f.T)
    for s, g in (('l', 1), ('r', -1)):
        k = J['calf_' + s]; n = normalen(H, F); vo = A(g * .30, -1, 0) / np.linalg.norm([.30, 1]); se = np.cross(vo, A(0, 0, 1))
        def feld(X): a = (X - k) @ se; z = X[:, 2] - k[2]; return np.where((X - k) @ vo > .015, np.minimum(.062 - np.abs(a) - .22 * np.abs(z - .01), .085 - np.abs(z - .01)), -1)
        Z, G = schneide(H, F, feld)
        if len(G) > 20: Z, G = groesstes(Z, G); Z = Z + norm(glaette(normalen(Z, G), G, 4)) * .0055; teile.append(Teil('hose', *dick(Z, G, .0045, 'stoff', 'stoff'), budget=260))
        teile += wickel(ub, J['calf_' + s], J['foot_' + s], .47, .64, 5, .030, .0110, 'stoff', schraeg=.007)
    return teile


def stiefel(f):
    J = f.J; teile = []
    for s, g in (('l', 1), ('r', -1)):
        fu, ba = J['foot_' + s], J['ball_' + s]; v = norm((ba - fu) * A(1, 1, 0)); q = np.cross(v, A(0, 0, 1)); q = q * g * np.sign(q[0] * g)      # v: nach vorn, q: nach außen
        ab = .012 + .010 * np.clip((f.P[:, 2] - .10) / .08, 0, 1) - .004 * np.clip((f.P[:, 2] - .16) / .05, 0, 1); H, F = huelle(f.P, f.T, ab * (f.P[:, 2] < .4), .0065, (), 9); nah = np.linalg.norm((H - (fu + ba) / 2)[:, :2], axis=1)
        H, F = schneide(H, F, lambda X: .205 + .022 * np.clip((X - fu) @ v / .05, -1, 1) - X[:, 2], lambda X: .22 - np.linalg.norm((X - (fu + ba) / 2)[:, :2], axis=1)); H, F = groesstes(H, F); a, b = (H - ba) @ v, (H - ba) @ q
        zeh = J['ball_' + s] + q * -.012; rinne = np.exp(-(((H - zeh) @ q) / .0055) ** 2) * np.clip((a - .022) / .03, 0, 1); H = H - normalen(H, F) * (rinne * .014)[:, None]; H[:, 2] = np.maximum(H[:, 2], .0)
        teile.append(Teil('stiefel', *dick(H, F, .005, 'schuh', 'schuh'), 'fuss_' + s, 1500, dichte=1.2)); hb = baum(H, F); hz = lambda X: (X - fu) @ v
        # aufgesetzte Lagen: Fersenkappe, Zehenkappe, Spannplatte, Riemen
        def lage(gf, ab_, mat, bud, dk=.0045):
            Z, G = schneide(H, F, gf)
            if len(G) > 10: Z, G = groesstes(Z, G); Z = Z + norm(glaette(normalen(Z, G), G, 4)) * ab_; Z = glaette(Z, G, 2, .5); teile.append(Teil('lage', *dick(Z, G, dk, mat, mat), 'fuss_' + s, bud, dichte=1.2))
        lage(lambda X: np.minimum(.075 - .5 * (hz(X) + .03) - X[:, 2], .0 - hz(X)), .0045, 'leder2', 260); lage(lambda X: np.minimum((X - ba) @ v - .012 - .3 * np.abs((X - zeh) @ q), .06 - X[:, 2]), .004, 'leder2', 320)
        lage(lambda X: np.minimum(.017 - np.abs((X - zeh) @ q), np.minimum(hz(X) - .015, X[:, 2] - .045)), .0055, 'stoff', 200)
        for z0, k, ab_ in ((.172, .10, .0070), (.100, .50, .0070)): lage(lambda X: .0125 - np.abs(X[:, 2] - z0 + k * hz(X) * .8), ab_, 'leder', 260); e_ = norm(q * .9 + v * .45); o_ = fu * A(1, 1, 0) + A(0, 0, z0 - k * .8 * .02); hh = hb.ray_cast(Vector(o_ + e_ * .2), Vector(-e_)); teile.append(Teil('lage', *setze(kasten((.017, .006, .030), .002, 5), np.array(hh[0]) + e_ * (ab_ + .006), rahmen(e_)), 'messing', 'fuss_' + s, 70, dichte=1.3))
        # mehrteilige Sohle: rote Zwischensohle, dunkle Laufsohle mit Profil
        S = H[H[:, 2] < .035]; r = S[convex_hull_2d([Vector(x) for x in S[:, :2]])][:, :2]; r = np.concatenate([r[i] + (r[(i + 1) % len(r)] - r[i]) * np.linspace(0, 1, 12, endpoint=False)[:, None] for i in range(len(r))]); m = 72; d_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.concatenate([r, r[:1]]), axis=0), axis=1))]); l = np.linspace(0, d_[-1], m, endpoint=False); rr = np.concatenate([r, r[:1]]); r = np.stack([np.interp(l, d_, rr[:, i]) for i in (0, 1)], 1)
        for _ in range(4): r = (np.roll(r, 1, 0) + 2 * r + np.roll(r, -1, 0)) / 4
        c = r.mean(0); fe = np.clip(-((np.c_[r, np.zeros(m)] - fu) @ v) / .04 + .4, 0, 1)
        for name, prof, mat in (('sohle', [(.94, .016), (1.04, .018), (1.075, .012), (1.075, -.004), (1.05, -.012), (.9, -.012)], 'sohle'), ('laufsohle', [(.95, -.010), (1.06, -.011), (1.065, -.022), (1.04, -.026), (.9, -.026)], 'schuh')):
            Pp = []; 
            for k_, z_ in prof:
                q_ = c + (r - c) * k_; Pp.append(np.c_[q_, np.full(m, z_) + (.006 * fe if z_ > 0 else 0) + (.003 * (np.arange(m) % 6 < 3) if mat == 'schuh' and z_ < -.02 else 0)])
            n = len(prof); Pp = np.concatenate(Pp + [[[*c, prof[0][1]], [*c, prof[-1][1]]]]); G = [x for i in range(n - 1) for j in range(m) for x in ((i * m + j, i * m + m + j, i * m + m + (j + 1) % m), (i * m + j, i * m + m + (j + 1) % m, i * m + (j + 1) % m))] + [(n * m, j, (j + 1) % m) for j in range(m)] + [(n * m + 1, (n - 1) * m + (j + 1) % m, (n - 1) * m + j) for j in range(m)]; G = np.array(G)
            cc = Pp[G].mean(1); 
            if (np.cross(Pp[G[:, 1]] - Pp[G[:, 0]], Pp[G[:, 2]] - Pp[G[:, 0]]) * (cc - Pp.mean(0))).sum() < 0: G = G[:, ::-1]
            z_ = J['ball_' + s] + q * -.012; ri = np.exp(-(((Pp - z_) @ q) / .006) ** 2) * np.clip(((Pp - ba) @ v - .045) / .02, 0, 1); Pp = Pp - np.outer(ri * .030, v); teile.append(Teil(name, Pp, G, mat, 'fuss_' + s, 420, dichte=1.1))
    return teile


def klinge(ort, d, oben, L=.30, br=.060, kn='hand_r'):
    """Gefaltete Papierklinge mit Mittelgrat, zinnoberroter Unterseite und Goldkante."""
    d = norm(np.array(d, float)); n = norm(np.array(oben, float) - d * (np.array(oben, float) @ d)); q = np.cross(d, n); k = lambda t, x, h: np.array(ort) + d * L * t + q * br * x + n * h
    P = np.array([k(0, 0, .010), k(.30, .5, 0), k(1, 0, .002), k(.30, -.5, 0), k(.12, .30, .004), k(.12, -.30, .004), k(.55, 0, .012), k(-.28, .10, .006), k(-.28, -.10, .006)]); T = np.array([(0, 6, 4), (4, 6, 1), (1, 6, 2), (0, 5, 6), (5, 3, 6), (3, 2, 6), (0, 4, 7), (0, 7, 8), (0, 8, 5)]); T = T if np.cross(P[4] - P[0], P[6] - P[0]) @ n < 0 else T; nn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T = np.where((nn @ n < 0)[:, None], T[:, ::-1], T)
    X, F = teile_linear(P, T, 3); rand = [P[4] + (P[1] - P[4]) * 0, P[1], P[2], P[3], P[5]]; l = np.concatenate([a + (b - a) * np.linspace(0, 1, 20)[:, None] for a, b in zip(rand, rand[1:])]); return Teil('klinge', *dick(X, F, .003, 'papier', 'rot'), kn, 260, gold=[l], dichte=1.3)


def kranich(ort, s, gier=20):
    """Oris roter Kranich in drei Teilen: Leib und zwei Schwingen (eigene Knochen)."""
    M = np.array(Matrix.Rotation(np.radians(gier), 3, 'Z') @ Matrix.Rotation(np.radians(-8), 3, 'X')); k = lambda *a: np.array(ort) + M @ (np.array(a, float) * s); teile = []
    def stueck(name, tri, kn, bud):
        P, T = [], []
        for t in tri: i = len(P); P += [k(*p) for p in t]; T.append((i, i + 1, i + 2))
        P, T = np.array(P), np.array(T); e = [np.concatenate([a + (b - a) * np.linspace(0, 1, 8)[:, None] for a, b in ((P[t[0]], P[t[1]]), (P[t[1]], P[t[2]]), (P[t[2]], P[t[0]]))]) for t in T]; X, F = teile_linear(P, T, 2); X, F, m = dick(X, F, .030 * s, 'rot', 'rot'); teile.append(Teil(name, X, F, m, kn, bud, dichte=1.2))
    leib = []
    for x in (-1, 1):
        leib += [((x * .02, -.42, .06), (x * .05, -.30, .16), (0, 0, -.22)), ((x * .05, -.30, .16), (x * .05, .30, .16), (0, 0, -.22)), ((x * .05, .30, .16), (x * .02, .42, .06), (0, 0, -.22)), ((x * .05, -.30, .16), (0, 0, .28), (x * .05, .30, .16)),
                 ((x * .05, -.30, .14), (0, -.34, -.04), (0, -.80, .62)), ((x * .05, .30, .14), (0, .34, -.04), (0, .92, .56)), ((0, -.80, .62), (x * .035, -.80, .52), (0, -1.08, .50))]
        stueck('schwinge', [((x * .05, -.30, .16), (x * .30, -.02, .34), (x * .40, -.30, .60)), ((x * .30, -.02, .34), (x * .05, .30, .16), (x * .50, .34, .46)), ((x * .30, -.02, .34), (x * .50, .34, .46), (x * .72, .16, .86)), ((x * .40, -.30, .60), (x * .30, -.02, .34), (x * .72, .16, .86))], 'schwinge_' + ('l' if x > 0 else 'r'), 200)
    stueck('kranich', leib, 'kranich', 420); return teile
