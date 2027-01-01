"""Ori: der Mantel, gefaltet wie aus einem einzigen großen Blatt. Jede Fläche ist von Hand gesetzt: wenige Eckpunkte, dazwischen ebene Felder mit
scharfen Knicken, echte Papierstärke, rotes Futter. Maße im Schnittmaß (Hüfte 0,947 m hoch); held_ori hebt alles an."""
from ori_kleid import *

G = lambda w: np.radians(w)


def duenn(P, T, d, fein=1):
    """Spielnetz eines Papierstücks: genau dieselben Felder, einmal geteilt, Kante nur als schmaler Streifen. Die weichen Knicke stecken in der Normal Map."""
    X, F = teile_linear(P, T, fein) if fein else (P, T); n = normalen(X, F); k = len(X); G_ = [F, F[:, ::-1] + k]
    for s in randzuege(F): a = np.array(s); b = np.roll(a, -1); G_ += [np.stack([a, a + k, b + k], 1), np.stack([a, b + k, b], 1)]
    return np.concatenate([X, X - n * d]), np.concatenate(G_)


class Papier:
    def __init__(self, f, hemd_, hose_):
        self.f, self.J = f, f.J; self.c = A(f.J['pelvis'][0], .012, 0); self.hose = baum(*hose_); self.hemd = baum(*hemd_); self.leib = baum(f.P, f.T); self.teile = []; self.z = np.random.default_rng(7)

    def ri(self, w): return A(np.sin(G(w)), -np.cos(G(w)), 0)
    def pol(self, w, r, z): return self.c + self.ri(w) * r + A(0, 0, z)
    def weite(self, w, z, was=None):
        """Halbmesser dessen, was darunterliegt (größter Wert in der Nachbarschaft)."""
        m = 0
        for b in (was or (self.hose, self.hemd)):
            for dw in (-10, 0, 10):
                for dz in (-.05, 0, .05):
                    h = b.ray_cast(Vector(self.pol(w + dw, .55, z + dz)), Vector(-self.ri(w + dw)))
                    if h[0] is not None and h[3] < .50: m = max(m, .55 - h[3])
        return m

    def blatt(self, name, P, T, kn='koerper', dk=.008, aussen='papier', innen='futter', budget=500, gold=(), fein=4, aussenwaerts=None, rund=1, weich=.14):
        """Ecken und Dreiecke -> Papier mit Dicke. gold: Eckenzüge (Nummern), die eine Goldkante bekommen."""
        P, T = np.array(P, float), np.array(T, int); m = self.c * A(1, 1, 0) if aussenwaerts is None else aussenwaerts; q = P[T].mean(1); n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); r = (q - m) * (A(1, 1, 0) if aussenwaerts is None else 1)
        if (n * r).sum() < 0: T = T[:, ::-1]
        zug = [np.concatenate([P[a] + (P[b] - P[a]) * np.linspace(0, 1, 30)[:, None] for a, b in zip(l, l[1:])]) for l in gold]
        L_ = duenn(P, T, dk); X, F = teile_linear(P, T, fein)
        for _ in range(rund): X = glaette(X, F, 1, weich)
        X, F, mm = dick(X, F, dk, aussen, innen, rund=.25); mm[(mm == 'futter') & (X[F].mean(1)[:, 2] > 1.60)] = 'papier'; self.teile.append(Teil(name, X, F, mm, kn, budget, gold=zug)); self.teile[-1].leicht = L_; self.teile[-1].felder = (P, T); return X, F

    def gitter(self, name, g, diag='w', gold='', **k):
        """Gitter von Eckpunkten [Reihe][Spalte]; diag: Richtung der Diagonale je Feld ('w' wechselnd, '/', '\\'); gold: o u a e m = Ober-, Unter-, Anfangs-, End-, Mittelkante."""
        g = np.array(g, float); n, m = g.shape[:2]; T = []
        for i in range(n - 1):
            for j in range(m - 1):
                a, b, c, d = i * m + j, i * m + j + 1, i * m + m + j + 1, i * m + m + j; T += [(a, b, c), (a, c, d)] if (diag == '/' or diag == 'w' and (i + j) % 2) else [(a, b, d), (b, c, d)]
        I = np.arange(n * m).reshape(n, m); z = dict(o=I[0], u=I[-1], a=I[:, 0], e=I[:, -1], m=I[:, m // 2]); return self.blatt(name, g.reshape(-1, 3), T, gold=[z[x].tolist() for x in gold], **k)


def rumpf(p):
    """Rücken, Seiten und Schultern: große Felder vom Kragen bis zur gezackten Unterkante."""
    J = p.J; nk = J['neck_01']; W = [-40, -64, -90, -120, -150, 180, 150, 120, 90, 64, 40]; nx, ny = nk[0], nk[1]
    H_ = [(.070, -.070, 1.625), (.086, -.038, 1.662), (.088, .002, 1.674), (.075, .046, 1.668), (.042, .066, 1.660)]; hals = [A(nx - x, y, z) for x, y, z in H_] + [A(nx, .073, 1.660)] + [A(nx + x, y, z) for x, y, z in H_[::-1]]
    S_ = [(.128, -.128, 1.540), (.192, -.092, 1.600), (.252, -.004, 1.634), (.212, .084, 1.600), (.108, .134, 1.590)]; sch = [A(p.c[0] - x, y, z) for x, y, z in S_] + [A(p.c[0], .136, 1.565)] + [A(p.c[0] + x, y, z) for x, y, z in S_[::-1]]
    def oben(q, ab):
        m = q[2]
        for dx in (-.025, 0, .025):
            for dy in (-.02, 0, .02):
                for b_ in (p.hemd, p.leib): h = b_.ray_cast(Vector((q[0] + dx, q[1] + dy, 1.80)), Vector((0, 0, -1))); m = max(m, h[0][2] + ab) if h[0] is not None and h[0][2] < 1.69 else m
        return A(q[0], q[1], m)
    hals = [oben(q, .010) for q in hals]; sch = [oben(q, .022) for q in sch]; mitte = [oben((a * .5 + b * .5) + A(0, 0, .012), .020) for j, (a, b) in enumerate(zip(hals, sch))]
    R = {1.43: (.196, .216, .224, .206, .166, .138), 1.255: (.184, .190, .196, .170, .142, .128), 1.08: (.184, .194, .186, .160, .140, .122)}; g = [hals, mitte, sch]
    for i, (z, r) in enumerate(R.items()):
        r = list(r) + list(r[:5][::-1]); reihe = []
        for j, w in enumerate(W): k = .003 * (1 if (i + j) % 2 else -1) * (j not in (0, 10)); dz = (i == 2) * [0, -.035, .03, -.05, .02, -.075, .02, -.05, .03, -.035, 0][j]; reihe.append(p.pol(w, r[j] + k, z + dz))
        g.append(reihe)
    p.gitter('jacke', g, budget=900, dk=.007, innen='papier', fein=4, gold='u')


def aermel(p, s, v):
    """Ärmel aus versetzten Sechseckringen: große Rautenfelder wie gefaltetes Papier, am Ellbogen gestaucht."""
    J = p.J; a, b, h = J['upperarm_' + s], J['lowerarm_' + s], J['hand_' + s]; d1, d2 = norm(b - a), norm(h - b); L1, L2 = np.linalg.norm(b - a), np.linalg.norm(h - b); m = 10
    aussen = norm(A(v, 0, .25)); T = [(a + A(-v * .030, .0, .010), norm(d1 + A(v * .8, 0, 0)), .074, 0), (a + d1 * .040 + A(v * .010, 0, .008), norm(d1 + A(v * .25, 0, 0)), .084, 0), (a + d1 * L1 * .44, d1, .081, 0), (a + d1 * L1 * .68, d1, .080, 0), (b + d1 * -.030, norm(d1 + d2 * .3), .078, 0), (b + d2 * .030 + A(0, .008, 0), norm(d1 + d2), .089, 0), (b + d2 * L2 * .24, d2, .081, 0), (b + d2 * L2 * .38, d2, .086, 0)]
    P = []
    for i, (o, d, r, ph) in enumerate(T):
        u = norm(aussen - d * (aussen @ d)); w = np.cross(d, u)
        for j in range(m): x = 2 * np.pi * (j + ph) / m; P.append(o + (u * np.cos(x) + w * np.sin(x)) * r  + d * .022 * (i == 7) * (1 if j % 2 else -.6))
    F = []
    for i in range(len(T) - 1):
        for j in range(m):
            k = (j + 1) % m; a_, b_, c_, d_ = i * m + j, i * m + k, i * m + m + j, i * m + m + k; F += [(a_, b_, c_), (b_, d_, c_)] if T[i][3] == 0 else [(a_, b_, d_), (a_, d_, c_)]
    F = np.array(F); P = np.array(P); ax = np.repeat([t[0] for t in T], m, 0); n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); q = P[F].mean(1) - ax[F].mean(1); F = np.where((n * q).sum(1)[:, None] < 0, F[:, ::-1], F)
    L_ = duenn(P, F, .007); X, Y = teile_linear(P, F, 3); X = glaette(X, Y, 1, .12); X, Y, mm = dick(X, Y, .007, 'papier', 'futter', rund=.25); r = [7 * m + j for j in range(m)] + [7 * m]; p.teile.append(Teil('jacke', X, Y, mm, 'koerper', 900, gold=[np.concatenate([P[i] + (P[j] - P[i]) * np.linspace(0, 1, 20)[:, None] for i, j in zip(r, r[1:])])])); p.teile[-1].leicht = L_; p.teile[-1].felder = (P, F)
    # dunkles Bündchen des Hemds darunter
    u = norm(np.cross(d2, A(0, 0, 1))); w = np.cross(d2, u); M = 40; ringe = [(.24, .056), (.40, .060), (.45, .061), (.50, .058), (.535, .050)]; P = np.array([b + d2 * L2 * t + (u * np.cos(2 * np.pi * j / M) + w * np.sin(2 * np.pi * j / M)) * r_ * (1 + .02 * np.cos(j * 2 * np.pi / M * 5 + i)) for i, (t, r_) in enumerate(ringe) for j in range(M)]); F = np.array([x for i in range(4) for j in range(M) for x in ((i * M + j, i * M + (j + 1) % M, i * M + M + (j + 1) % M), (i * M + j, i * M + M + (j + 1) % M, i * M + M + j))]); c = P[F].mean(1)
    if (np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]) * (c - b - np.outer((c - b) @ d2, d2))).sum() < 0: F = F[:, ::-1]
    X, F, mm = dick(P, F, .006, 'hemd', 'hemd'); p.teile.append(Teil('buendchen', X, F, mm, 'unterarm_' + s, 360))


def bahn(p, kn, cols, lage=0., oben=None, t=(0, .30, .64, 1), diag='w', gold='', aussen='papier', innen='futter', dk=.008, budget=420, falte=.009, form=1.15):
    """Mantelsegment. cols: (Winkel oben, Winkel unten, Höhe oben, Höhe unten, Weite unten); Knicke laufen schräg, weil sich die Winkel nach unten ändern."""
    g = []
    for i, u in enumerate(t):
        reihe = []
        for j, (w0, w1, zo, zu, ru) in enumerate(cols):
            w = w0 + (w1 - w0) * u; z = zo + (zu - zo) * u; r0 = p.weite(w0, max(1.0, min(zo, 1.16))) + .020 + lage if oben is None else oben[j] + lage; r = r0 + (ru + lage * .6 - r0) * u ** form + falte * (1 if j % 2 else -1) * min(1, u * 1.8)
            if z > .45: r = max(r, p.weite(w, z) + .026 + lage)
            reihe.append(p.pol(w, r, z))
        g.append(reihe)
    return p.gitter('bahn', g, diag, gold, kn=kn, dk=dk, aussen=aussen, innen=innen, budget=budget)


def schoesse(p):
    """Sieben verschieden lange Segmente, dazu rote Futterspitzen, die zwischen ihnen hervortreten."""
    B = lambda *a, **k: bahn(p, *a, **k)
    # rote Lage zuinnerst
    for kn, c in (('schoss_vr', [(-50, -46, 1.04, .62, .30), (-70, -64, 1.04, .20, .37), (-106, -102, 1.04, .56, .36)]), ('schoss_vl', [(58, 58, 1.04, .60, .32), (78, 84, 1.04, .13, .44), (114, 116, 1.04, .52, .40)]), ('schoss_hl', [(108, 108, 1.04, .46, .40), (146, 148, 1.04, .24, .345), (176, 178, 1.04, .60, .31)]), ('schoss_hr', [(-184, -178, 1.04, .60, .31), (-150, -146, 1.04, .17, .325), (-100, -96, 1.04, .50, .40)])): B(kn, c, -.022, aussen='rot', innen='rot', dk=.005, budget=150, falte=.006)
    # Seiten: ein Papierstreifen unter den Nähten, damit an der Hüfte nichts durchscheint
    for kn, w in (('schoss_vr', -100), ('schoss_vl', 98), ('schoss_hr', -112), ('schoss_hl', 112)): B(kn, [(w - 22, w - 22, 1.12, .46, .36), (w, w, 1.12, .34, .37), (w + 22, w + 22, 1.12, .48, .36)], -.012, budget=120, falte=.004)
    # Seiten und Rücken: die hinteren stehen weiter ab
    B('schoss_vr', [(-66, -70, 1.12, .52, .35), (-82, -92, 1.14, .10, .43), (-108, -112, 1.12, .46, .41)], .006, gold='u', diag='/')
    B('schoss_hr', [(-96, -104, 1.12, .50, .42), (-116, -132, 1.13, .19, .47), (-140, -150, 1.12, .40, .41), (-164, -166, 1.10, .58, .33)], .020, gold='u')
    B('schoss_vl', [(68, 74, 1.12, .56, .36), (88, 100, 1.14, .24, .46), (112, 116, 1.12, .50, .42)], .006, gold='u', diag='/')
    B('schoss_hl', [(98, 108, 1.12, .48, .44), (120, 138, 1.13, .14, .50), (146, 156, 1.12, .44, .41), (170, 172, 1.10, .62, .33)], .020, gold='u')
    # hinten: eine große schräge Bahn von rechts oben nach links unten
    B('schoss_hr', [(-138, -140, 1.05, .74, .36), (-160, -166, 1.10, .50, .37), (-184, -186, 1.12, .28, .37), (-212, -206, 1.13, .52, .37), (-232, -222, 1.12, .86, .32)], .036, gold='ue', diag='\\', budget=560)


def fronten(p):
    """Vordere Bahnen: aus dem Kragen heraus in einem Stück bis zum Saum, mit V-Faltung über der Brust."""
    for kn, s, wi, hem, weit in (('schoss_vr', -1, [(40, 34, 30, 28, 26, 24), (50, 50, 46, 42, 42, 42), (64, 68, 68, 66, 66, 64), (80, 86, 88, 86, 86, 88)], (.44, .24, .50, .40), (.30, .345, .37, .40)), ('schoss_vl', 1, [(40, 32, 27, 26, 25, 22), (54, 46, 44, 40, 36, 34), (66, 68, 66, 66, 62, 60), (82, 88, 90, 90, 90, 92)], (.62, .30, .44, .58), (.29, .335, .38, .40))):
        Z = [1.51, 1.32, 1.12, .85, .60, None]; R0 = [(.186, .210, .222, .230), (.192, .200, .208, .216), (.184, .192, .198, .204)]; g = []
        for i, z in enumerate(Z):
            reihe = []
            for j in range(4):
                w = s * wi[j][i]; zz = (hem[j] if z is None else z + [.02, -.03, .02, -.02][j] * (0 < i < 5)); f_ = .006 * (1 if (i + j) % 2 else -1) * (j not in (0,) or i > 2)
                if i < 3: r = R0[i][j] + .010 + f_
                else: u = (Z[2] - (zz)) / (Z[2] - hem[j]); r = R0[2][j] + .010 + (weit[j] - R0[2][j]) * u ** 1.1 + f_ * 1.4
                if zz < 1.2 and zz > .45: r = max(r, p.weite(w, zz) + .030)
                reihe.append(p.pol(w, r, zz))
            g.append(reihe)
        p.gitter('bahn', g, 'w' if s < 0 else '/', 'au', kn=kn, dk=.009, budget=760)


def auf(p, x, z, ab, b=None):
    """Punkt vor der Brust: liegt um ab vor allem, was dort schon ist."""
    h = b.ray_cast(Vector((x, -.6, z)), Vector((0, 1, 0))); y = -.6 + h[3] if h[0] is not None else -.12; return A(x, y - ab, z)


def revers(p):
    """Asymmetrisch: rechts ein breites, zweimal geknicktes Revers mit Dreiecksumschlag, links eine schräge Bahn, die unter das Schultertuch läuft."""
    vorn = baum(*zusammen([t for t in p.teile if t.name in ('jacke', 'bahn')] + [types_(p.f.P, p.f.T)])); x0 = p.c[0]; P = lambda x, z, a: auf(p, x0 + x, z, a, vorn)
    q = [P(-.062, 1.630, .012), P(-.105, 1.588, .022), P(-.165, 1.498, .024), P(-.128, 1.474, .040), P(-.176, 1.410, .024), P(-.100, 1.078, .020), P(-.088, 1.204, .030), P(-.090, 1.384, .046), P(-.092, 1.516, .036)]; p.blatt('revers', q, [(0, 1, 8), (1, 3, 8), (1, 2, 3), (8, 3, 7), (3, 4, 7), (7, 4, 6), (4, 5, 6)], gold=[(1, 2, 3, 4, 5)], innen='rot', budget=260, aussenwaerts=A(x0, .3, 1.35))
    q = [P(-.150, 1.348, .012), P(-.196, 1.264, .012), P(-.118, 1.144, .012), P(-.146, 1.246, .030)]; p.blatt('revers', q, [(0, 1, 3), (1, 2, 3), (0, 3, 2)], gold=[(0, 1, 2)], innen='rot', budget=90, aussenwaerts=A(x0, .3, 1.35))
    q = [P(.070, 1.630, .012), P(.118, 1.588, .020), P(.150, 1.444, .022), P(.205, 1.300, .018), P(.150, 1.192, .024), P(.086, 1.060, .018), P(.080, 1.228, .028), P(.092, 1.396, .044), P(.088, 1.522, .034)]; p.blatt('revers', q, [(0, 1, 8), (1, 2, 8), (8, 2, 7), (2, 3, 7), (7, 3, 4), (7, 4, 6), (4, 5, 6)], gold=[(1, 2, 3, 4, 5)], innen='papier', budget=260, aussenwaerts=A(x0, .3, 1.35))
    q = [P(.108, 1.552, .044), P(.190, 1.384, .040), P(.128, 1.336, .046), P(.120, 1.444, .058)]; p.blatt('revers', q, [(0, 1, 3), (1, 2, 3), (0, 3, 2)], gold=[(0, 1, 2)], innen='papier', budget=90, aussenwaerts=A(x0, .3, 1.35))


import types as _t
types_ = lambda P, T: _t.SimpleNamespace(P=np.asarray(P), T=np.asarray(T))
def zusammen(L): n = np.cumsum([0] + [len(t.P) for t in L]); return np.concatenate([t.P for t in L]), np.concatenate([t.T + n[i] for i, t in enumerate(L)])


def schwinge(p):
    """Linke Schulter: drei getrennte Lagen, gefaltet wie der Flügel eines Kranichs, jede mit eigener Spitzenfolge."""
    J = p.J; s = J['upperarm_l']; nk = J['neck_01']; m = A(s[0] - .045, s[1] + .012, 0); jb = baum(*zusammen([t for t in p.teile if t.name == 'jacke']))
    # je Strahl: Winkel um die Schulter (0 = außen, minus = vorn), Reichweite, Höhe der Spitze
    L = [([(-104, .175, 1.375), (-76, .205, 1.455), (-46, .260, 1.340), (-14, .225, 1.435), (16, .285, 1.295), (52, .215, 1.425), (92, .200, 1.325)], .012, 'futter'),
         ([(-112, .150, 1.490), (-74, .200, 1.425), (-40, .185, 1.510), (-4, .262, 1.425), (36, .200, 1.505), (84, .190, 1.455)], .034, 'futter'),
         ([(-118, .118, 1.575), (-66, .176, 1.550), (-24, .150, 1.595), (14, .236, 1.550), (66, .150, 1.565)], .056, 'papier')]
    for i, (st, ab, inn) in enumerate(L):
        mr, mz = np.mean([q[1] for q in st]), np.mean([q[2] for q in st]); st = [(w, mr + (r - mr) * .45, mz + (z - mz) * .35) for w, r, z in st]      # ruhiger Saum
        g = [[], [], [], []]; n = len(st)
        for j, (w, r, z) in enumerate(st):
            d = A(np.cos(G(w)), np.sin(G(w)), 0); k = w * .46; q0 = A(nk[0] + .070 * np.cos(G(k)), -.004 + .062 * np.sin(G(k)), 1.652 + ab * .4); hq = jb.ray_cast(Vector((q0[0], q0[1], 2.)), Vector((0, 0, -1))); q0[2] = (hq[0][2] if hq[0] is not None else 1.60) + .010      # liegt am Hals auf der Jacke auf
            # über die Schulter: höchster Punkt nah am Gelenk, dann fällt die Lage nach außen ab
            o = m + d * .070 + A(0, 0, 1.640 + ab - .022 * abs(np.sin(G(w)))); h = jb.ray_cast(Vector((o[0], o[1], 2.)), Vector((0, 0, -1))); o[2] = max(o[2], (h[0][2] if h[0] is not None else 0) + ab * .9); f_ = .004 * (1 if j % 2 else -1)
            e = m + d * r + A(0, 0, z); mi = o + (e - o) * .52 + d * (.030 + f_) + A(0, 0, .024 + f_ * .5); g[0].append(q0); g[1].append(o); g[2].append(mi); g[3].append(e)
        if i < 2: g = g[1:]                                            # nur die oberste Lage reicht bis unter den Kragen
        p.gitter('tuch%d' % i, g, 'w', 'u', kn='tuch', dk=.010, innen=inn, budget=420, fein=4, aussenwaerts=m + A(0, 0, 1.50))


def kragen(p):
    """Hoher, ungleicher Kragen aus sieben Feldern; hinten steht er, vorn läuft er links in eine lange Spitze aus."""
    nk = p.J['neck_01']; unter = baum(*zusammen([t for t in p.teile if t.name in ('jacke', 'tuch2', 'bahn')])); W = [-118, -84, -44, 0, 44, 84, 118]; hoch_ = [.030, .058, .072, .078, .084, .076, .046]; g = [[], [], [], []]
    for w, h in zip(W, hoch_):
        d = A(np.sin(G(w)), np.cos(G(w)), 0); v = abs(w) / 118; b = A(nk[0], -.002, 1.664 - .034 * v ** 2) + d * A(.078, .070, 0); links = w > 0
        g[0].append(b - A(0, 0, .022)); g[1].append(b + d * .010 + A(0, 0, h)); g[2].append(b + d * .036 + A(0, 0, h * .80)); g[3].append(b + d * (.058 + .020 * v + .014 * links * v) + A(0, -.030 * v ** 3, h * .16 - (.052 + .030 * links) * v ** 4))
        if links: e = b + d * (.074 + .034 * v) + A(0, -.018 * v ** 3, 0); hq = unter.ray_cast(Vector((e[0], e[1], 2.)), Vector((0, 0, -1))); e[2] = (hq[0][2] if hq[0] is not None else e[2] - .03) + .012; g[3][-1] = e; g[2][-1] = b + d * .042 + A(0, 0, max(h * .74, e[2] - b[2] + .022))      # links legt sich der Umschlag über die Schulterlagen
    vorn = baum(*zusammen([t for t in p.teile if t.name in ('jacke', 'bahn', 'revers', 'tuch2')] + [types_(p.f.P, p.f.T)]))      # beide Enden laufen in eine geschlossene Spitze aus, sonst sieht man in den Umschlag hinein
    for seite, x, z in ((-1, .070, 1.592), (1, .098, 1.560)):
        sp = [auf(p, p.c[0] + seite * (x + .004 * i), z - .003 * i, .010 + .005 * i, vorn) for i in range(4)]
        for q, e in zip(g, sp): q.insert(0, e) if seite < 0 else q.append(e)
    p.gitter('kragen', g, 'w', 'u', dk=.007, innen='papier', budget=520, aussenwaerts=A(nk[0], -.01, 1.68))


def ruecken(p):
    """Schräg überlappendes Rückenblatt; aus seiner Faltung klappt der rote Kranich heraus."""
    x0 = p.J['spine_03'][0]; b = baum(*zusammen([t for t in p.teile if t.name in ('jacke', 'bahn')])); 
    def P(x, z, a): h = b.ray_cast(Vector((x0 + x, .7, z)), Vector((0, -1, 0))); return A(x0 + x, (.7 - h[3] if h[0] is not None else .15) + a, z)
    q = [P(-.185, 1.580, .014), P(-.060, 1.615, .016), (P(.075, 1.603, .016)), P(.178, 1.545, .016), P(.196, 1.393, .020), P(.150, 1.217, .020), P(.060, 1.018, .030), P(-.030, 1.118, .034), P(-.128, 1.246, .024), P(-.196, 1.404, .020), P(-.010, 1.463, .040), P(-.030, 1.276, .046)]
    X, F = p.blatt('ruecken', q, [(0, 1, 10), (1, 2, 10), (2, 3, 10), (3, 4, 10), (4, 5, 11), (4, 11, 10), (5, 6, 11), (6, 7, 11), (7, 8, 11), (8, 9, 10), (8, 10, 11), (9, 0, 10)], gold=[(5, 6, 7, 8, 9)], innen='rot', budget=300, aussenwaerts=A(x0, -.1, 1.3)); rb = baum(X, F)
    # Kranich: jedes Feld steht auf einer Kante hoch, wie herausgeklappt. Vom Betrachter hinten gesehen fliegt er nach rechts oben
    def K(u, v, a): x, z = x0 - u * .85, 1.400 + v * .85; h = rb.ray_cast(Vector((x, .7, z)), Vector((0, -1, 0))); return A(x, (.7 - h[3] if h[0] is not None else .17) + a, z)
    E = .005; H = .011                                                     # der Kranich bleibt ganz auf dem Blatt (.85)
    for i, (q, T, go) in enumerate((([(-.140, .118, H), (-.030, .058, E), (-.012, -.018, E), (-.074, .028, H * .8)], [(0, 1, 3), (1, 2, 3)], (0, 3, 2)), ([(-.128, .080, E), (-.066, .016, H * .7), (-.018, -.030, E), (-.092, .022, E)], [(0, 1, 3), (1, 2, 3)], (0, 1, 2)), ([(-.008, .000, E), (.030, -.056, H), (-.014, -.108, E), (-.044, -.050, E)], [(0, 1, 3), (1, 2, 3)], (0, 1, 2)), ([(.002, .000, E), (.072, -.026, E), (.036, -.058, H * 1.1)], [(0, 1, 2)], (0, 2)),
                                     ([(.078, -.024, E), (.040, -.066, H * .7), (.058, -.070, E), (.112, .052, H)], [(0, 1, 2), (0, 2, 3)], (0, 3)), ([(.112, .060, H), (.106, .030, E), (.156, .046, E)], [(0, 1, 2)], (0, 2)), ([(-.018, -.114, E), (.012, -.080, H * .6), (.000, -.132, E)], [(0, 1, 2)], ()), ([(-.024, -.120, E), (-.006, -.138, H * .6), (-.088, -.215, E)], [(0, 1, 2)], (0, 2)))):
        X, F = p.blatt('kranichfeld', [K(*x) for x in q], T, aussen='rot', innen='rot', dk=.005, budget=60, fein=2, gold=[go] if len(go) else [], aussenwaerts=A(x0, -.1, 1.3))


def mantel(f, hemd_, hose_):
    p = Papier(f, hemd_, hose_); rumpf(p); aermel(p, 'l', 1); aermel(p, 'r', -1); schoesse(p); fronten(p); revers(p); schwinge(p); kragen(p); ruecken(p); return p.teile
