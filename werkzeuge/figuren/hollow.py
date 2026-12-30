"""Hollow: broken reality. Floating crystal fragments instead of joints, golden break lines, a view into another space inside."""
from teile import *
TIEF, DUNKEL, HELL, ENERGIE, LICHT, BRUCH, INNEN = '100E20', '27153F', '6437A6', 'B153FF', 'E5B5FF', 'FFD871', 'FFF2CB'


def scherbe(f, j, ort, l, r, saat, dreh=(0, 0, 0), farbe=DUNKEL, spitze=HELL, bis=2, n=6, bauch=0.35, flach=0.6, gold=False, spitz=0.12):
    """one fragment: dark below, violet where the light comes; gold = its broken edge glows"""
    N = splitter(l, r, saat, n, spitz, bauch, flach).dreh(*dreh).ort(*ort); f.t(j, N, spitze, 'kristall', verlauf=farbe, bis=bis)
    if gold and STUFE[0] < 2: goldkante(f, j, N, 2 if gold is True else gold, saat)
    return N


def goldkante(f, j, N, zahl, saat, d=0.0048):
    """thin golden light along some of the sharp edges"""
    z = np.random.RandomState(saat + 50); K = {}
    for q in N.f:
        for a, b in zip(q, q[1:] + q[:1]): K.setdefault((min(a, b), max(a, b)), 0)
    K = sorted(K, key=lambda k: -np.linalg.norm(N.v[k[0]] - N.v[k[1]])); m = N.v.mean(0); wahl = z.permutation(min(len(K), 8))[:zahl]
    for i in wahl:
        a, b = N.v[K[i][0]], N.v[K[i][1]]; h = (a + b) / 2 - m; h = h / (np.linalg.norm(h) or 1) * d * 0.4; f.t(j, kabel([a + h, (a + b) / 2 + h * 1.5, b + h], lambda t: d * (0.35 + 1.1 * math.sin(math.pi * min(1, max(0, t)))), (4, 3, 3), (1, 1, 1)), BRUCH, licht=True)


def bruch(N, w=0.012, saat=1):
    """a shell that is not smooth any more"""
    z = np.random.RandomState(saat); K = {}
    for i, p in enumerate(N.v): k = tuple(np.round(p, 2)); N.v[i] = p + K.setdefault(k, (z.rand(3) - 0.5) * 2 * w)
    return N


def riss(f, j, punkte, d=0.006, farbe=BRUCH, kern=True):
    """a crack: jagged golden light with a hot centre"""
    f.t(j, kabel(punkte, lambda t: d * (0.25 + 0.9 * math.sin(math.pi * min(0.98, max(0.02, t)))), (4, 3, 3), (1, 1, 1)), farbe, licht=True)


def drifter(f):
    f.massstab = 1.1
    f.gelenk('rumpf', 'wurzel', (0, 1.32, 0)).gelenk('kopf', 'rumpf', (0.13, 0.60, 0.01)).gelenk('scherben', 'rumpf', (0, 0.22, 0))
    # --- the body: three broken shells round a hole; on the right a part of the ribs is missing, and there is depth in there
    H = Huelle((-0.30, 0.04, 0.035, 0.05, -0.03), (-0.14, 0.066, 0.06, 0.07, -0.02), (0.02, 0.08, 0.09, 0.08, 0.0), (0.2, 0.105, 0.145, 0.095, 0.035), (0.36, 0.11, 0.185, 0.1, 0.07), (0.47, 0.075, 0.15, 0.09, 0.085), (0.54, 0.04, 0.06, 0.05, 0.1), )
    f.t('rumpf', koerper(Huelle((-0.26, 0.02, 0.02, 0.03, -0.03), (0.0, 0.045, 0.045), (0.2, 0.04, 0.1, 0.075, 0.02), (0.38, 0.05, 0.14, 0.085, 0.06), (0.52, 0.03, 0.05, 0.045, 0.095)), (10, 6, 4), (7, 4, 3)), TIEF, 'kristall')
    for i, (u0, u1, lo, hi, d, c, v) in enumerate((([-100, -74, -92], [4, -8, 14], [0.15, 0.10, 0.21, 0.16], [0.45, 0.51, 0.46, 0.52], 0.026, HELL, DUNKEL), ([46, 62, 40], [108, 98, 112], [0.33, 0.29, 0.36], [0.52, 0.47, 0.45], 0.03, HELL, DUNKEL), ([-54, -40, -64], [30, 14, 24], [-0.02, -0.08, 0.02], [0.12, 0.07, 0.14], 0.02, HELL, TIEF), ([24, 34, 20], [84, 70, 80], [-0.10, -0.05, -0.12], [0.06, 0.1, 0.03], 0.018, HELL, TIEF),
            ([112, 104, 118], [176, 168, 172], [0.12, 0.05, 0.1], [0.47, 0.53, 0.5], 0.026, HELL, DUNKEL), ([184, 180, 190], [250, 262, 246], [0.2, 0.12, 0.22], [0.5, 0.47, 0.43], 0.02, HELL, DUNKEL), ([130, 146, 126], [236, 222, 240], [-0.22, -0.28, -0.16], [0.06, 0.02, 0.09], 0.016, DUNKEL, TIEF))):
        f.t('rumpf', bruch(schale(H, u0, u1, lo, hi, d, 0.005, nu=3, nv=3), 0.009, i), c, 'kristall', verlauf=v)
    # the opening in the chest: rings of light that get smaller and deeper, a hot point far inside
    m = np.array([0.128, 0.262, 0.045]); ri = drehung(ry=-24, rz=6)
    for i, (r, t, c) in enumerate(((0.074, 0.0, BRUCH), (0.052, -0.03, ENERGIE), (0.032, -0.055, LICHT))):
        Z = np.random.RandomState(i + 4); P = [m + ri @ np.array([t, math.cos(w) * r * (0.8 + Z.rand() * 0.5) * 1.25, math.sin(w) * r * (0.8 + Z.rand() * 0.5)]) for w in np.linspace(0, 2 * math.pi, 9)[:-1]]; f.t('rumpf', kabel(P + [P[0]], 0.0055 - i * 0.001, (4, 3, 3), (1, 1, 1)), c, licht=True, bis=1)
    f.t('rumpf', splitter(0.05, 0.018, 9).ort(*(m + ri @ np.array([-0.035, 0, 0]))), INNEN, licht=True)
    for i in range(6): Z = np.random.RandomState(i + 30); q = m + ri @ np.array([-0.02 - Z.rand() * 0.03, (Z.rand() - 0.5) * 0.11, (Z.rand() - 0.5) * 0.09]); f.t('rumpf', splitter(0.011, 0.004, i, 4).ort(*q), INNEN, licht=True, bis=0)
    # golden cracks run from there over the body
    riss(f, 'rumpf', [(0.142, 0.33, 0.0), (0.158, 0.37, -0.035), (0.17, 0.385, -0.06), (0.163, 0.43, -0.09), (0.15, 0.455, -0.13)], 0.0055); riss(f, 'rumpf', [(0.165, 0.38, -0.055), (0.155, 0.35, -0.09), (0.14, 0.33, -0.13)], 0.004)
    riss(f, 'rumpf', [(0.118, 0.19, 0.03), (0.098, 0.12, 0.012), (0.102, 0.06, 0.03), (0.088, 0.0, 0.01), (0.07, -0.06, 0.022)], 0.005); riss(f, 'rumpf', [(-0.055, 0.42, 0.05), (-0.075, 0.33, 0.01), (-0.09, 0.24, 0.04), (-0.09, 0.12, 0.0), (-0.085, 0.0, 0.02)], 0.005)
    # --- head: a smooth mask, broken, with one vertical crack instead of a face; crown of shards behind
    k = Huelle((-0.10, 0.022, 0.018, 0.02, 0.04), (-0.03, 0.06, 0.05, 0.05, 0.022), (0.06, 0.082, 0.072, 0.07, 0.01), (0.15, 0.078, 0.07, 0.078, -0.004), (0.23, 0.045, 0.045, 0.06, -0.03), (0.27, 0.016, 0.02, 0.03, -0.05))
    f.t('kopf', koerper(k, (12, 7, 5), (8, 5, 3)), TIEF, 'kristall'); f.t('kopf', schale(k, [-86, -100, -70], [-5, -9, -4], [-0.085, -0.095], [0.2, 0.262], 0.013, 0.004, nu=5, nv=6), HELL, 'kunst', verlauf=DUNKEL, wert=1.1)
    f.t('kopf', schale(k, [6, 9, 5], [70, 92, 60], [-0.06, -0.03, 0.0], [0.255, 0.215, 0.13], 0.013, 0.004, nu=4, nv=5), HELL, 'kunst', verlauf=DUNKEL)
    riss(f, 'kopf', [(0.062, -0.09, 0.0), (0.086, -0.03, 0.007), (0.098, 0.03, -0.007), (0.1, 0.09, 0.008), (0.092, 0.15, -0.004), (0.062, 0.215, 0.004), (0.01, 0.262, 0.0)], 0.0105); f.t('kopf', splitter(0.13, 0.009, 3, 4).ort(0.099, 0.06, 0), INNEN, licht=True, bis=1)
    for i, (x, y, z, l, r, a, b) in enumerate(((-0.05, 0.27, -0.045, 0.2, 0.026, -18, 32), (-0.075, 0.25, 0.04, 0.27, 0.03, 12, 40), (-0.1, 0.18, -0.015, 0.23, 0.028, -4, 62), (-0.06, 0.2, 0.09, 0.14, 0.02, 34, 30))): scherbe(f, 'kopf', (x, y, z), l, r, i + 11, (a, 0, b), TIEF, HELL, gold=1, bis=2 if i < 3 else 1)
    # --- shoulders: one big wing of shards on the right, one small splinter on the left; nothing touches
    for i, (x, y, z, l, r, a, b, c) in enumerate(((-0.02, 0.56, 0.27, 0.34, 0.062, 58, 0, 10), (-0.08, 0.49, 0.35, 0.26, 0.046, 72, 0, 26), (0.05, 0.46, 0.31, 0.2, 0.04, 80, 0, -14), (-0.12, 0.62, 0.2, 0.22, 0.034, 40, 0, 34), (0.03, 0.51, -0.25, 0.23, 0.045, -62, 0, -6), (-0.07, 0.44, -0.27, 0.15, 0.03, -86, 0, 20))): scherbe(f, 'scherben', (x, y - 0.22, z), l, r, i + 21, (a, b, c), DUNKEL, HELL, gold=1 if i in (0, 1, 4) else False, bis=2 if i in (0, 1, 4) else 1)
    for i in range(9): Z = np.random.RandomState(i + 70); w = Z.rand() * 6.28; scherbe(f, 'scherben', (math.cos(w) * 0.26 - 0.06, -0.38 + Z.rand() * 0.75, math.sin(w) * 0.3), 0.045 + Z.rand() * 0.06, 0.012 + Z.rand() * 0.014, i + 80, (Z.rand() * 90, 0, Z.rand() * 90), DUNKEL, HELL, bis=0 if i > 3 else 1, n=5)

    def arm(n, s):
        A, U = 'arm_' + n, 'unterarm_' + n; L = 1.24 if s > 0 else 1.0; o = 0.36 * L; f.gelenk(A, 'rumpf', (0.05, 0.44, s * 0.215)).gelenk(U, A, (0, -o, 0))       # the right arm is longer
        for i, (y, l, r) in enumerate(((-0.10, 0.27, 0.05), (-0.27, 0.22, 0.04), (-0.17, 0.1, 0.02))): scherbe(f, A, (-0.045 if i == 2 else 0.0, y * L, s * (0.04 if i == 2 else 0)), l * L, r, i + 100 + s, (0, i * 40, 0), DUNKEL, HELL, gold=1 if i < 2 else False, spitz=0.2)
        f.t(A, kabel([(0, 0, 0), (0.01, -0.2 * L, 0), (0, -0.36 * L, 0)], 0.006, (4, 3, 3), (1, 1, 1)), ENERGIE, licht=True, bis=1)
        for i, (y, l, r) in enumerate(((-0.17, 0.36, 0.062), (-0.42, 0.26, 0.046), (-0.3, 0.13, 0.022))): scherbe(f, U, (-0.06 if i == 2 else 0.0, y * L, s * (-0.03 if i == 2 else 0)), l * L, r, i + 110 + s * 3, (0, i * 50 + 20, 0), DUNKEL, HELL, gold=1 if i < 2 else False, spitz=0.2)
        f.t(U, kabel([(0, 0, 0), (-0.008, -0.25 * L, 0), (0.0, -0.5 * L, 0)], 0.006, (4, 3, 3), (1, 1, 1)), ENERGIE, licht=True, bis=1)
        # hand: a palm shard and long, broken fingers in pieces
        y = -0.54 * L; scherbe(f, U, (0.0, y, 0), 0.11, 0.036, 120 + s, (0, 0, 0), TIEF, HELL, flach=1.0)
        for i, (z, l, w) in enumerate(((-0.042, 0.2, -9), (-0.015, 0.27, -3), (0.014, 0.25, 4), (0.042, 0.18, 11))):
            l *= L; d = np.array([math.sin(math.radians(16 + i * 2)), -1, math.tan(math.radians(w))]); d /= np.linalg.norm(d); a = np.array([0.012, y - 0.05, z])
            f.t(U, zwischen(splitter(l * 0.42, 0.0125, i + 130, 4, 0.1, 0.4), a + d * l * 0.42, a), HELL, 'kristall', verlauf=DUNKEL, bis=1); f.t(U, zwischen(splitter(l * 0.6, 0.011, i + 140, 4, 0.05, 0.12), a + d * l * 0.46 + [0.006, 0, 0], a + d * l * 1.02 + [0.05, 0, 0]), LICHT if i == 1 else HELL, 'kristall', wert=0.8)
        f.t(U, zwischen(splitter(0.12 * L, 0.012, 150, 4, 0.1, 0.3), (0.03, y - 0.005, -s * 0.045), (0.09, y - 0.1, -s * 0.06)), HELL, 'kristall', verlauf=DUNKEL, bis=1)
    arm('l', -1); arm('r', 1)
    # --- below the ribs it comes apart: torn cloth of shadow and fragments, thinner and thinner, never reaching the ground
    for n, s in (('l', -1), ('r', 1)):
        B, K = 'bein_' + n, 'schenkel_' + n; f.gelenk(B, 'wurzel', (-0.03, 1.12, s * 0.055)).gelenk(K, B, (-0.02, -0.38, 0))
        for i, (x, y, z, l, r) in enumerate(((0.0, -0.05, 0.01, 0.24, 0.05), (-0.03, -0.2, 0.03, 0.2, 0.038), (0.02, -0.31, -0.015, 0.15, 0.028))): scherbe(f, B, (x, y - (0.03 if s > 0 else 0), z * s), l, r, i + 160 + s, (0, i * 60, 4 - i * 5), TIEF, HELL, gold=1 if i == 1 and s > 0 else False)
        for i, (x, y, z, l, r) in enumerate(((0.0, -0.06, 0.0, 0.17, 0.026), (-0.02, -0.22, 0.01, 0.15, 0.018), (0.01, -0.36, 0.0, 0.11, 0.011))[:3 if s > 0 else 2]): scherbe(f, K, (x, y, z), l, r, i + 170 + s, (0, i * 70, -4 + i * 5), TIEF, HELL, bis=2 if i < 1 else 1)
    f.gelenk('fetzen', 'rumpf', (-0.05, -0.02, 0))
    M = Huelle((-0.86, 0.03, 0.05, 0.07, -0.16), (-0.6, 0.06, 0.12, 0.11, -0.1), (-0.3, 0.09, 0.14, 0.12, -0.03), (0.0, 0.1, 0.125, 0.09, 0.05), (0.12, 0.11, 0.14, 0.1, 0.06))
    for i, (u0, u1, lo, hi) in enumerate((([84, 90, 76], [150, 154, 148], [-0.82, -0.55, -0.74, -0.5, -0.66], 0.08), ([146, 150, 142], [212, 210, 214], [-0.6, -0.85, -0.62, -0.78, -0.52], 0.1), ([208, 206, 210], [272, 268, 276], [-0.5, -0.7, -0.46, -0.6], 0.08), ([-78, -60, -84], [-40, -44, -36], [-0.42, -0.56, -0.3], 0.03), ([48, 56, 40], [80, 72, 84], [-0.6, -0.4, -0.5], 0.03))):
        N = bruch(schale(M, u0, u1, lo, hi, 0.004, 0.0015, nu=5, nv=8, ab=0.004 * (i % 2)), 0.02, i + 9); f.t('fetzen', N, HELL, 'stoff', verlauf=TIEF, wert=0.55)
        r = N.f; G = Netz(N.v.copy(), [q[::-1] for q in N.f]); G.v = G.v - np.array([[0, 0, 0]]); f.t('fetzen', G, TIEF, 'stoff', bis=1, ao=0.4)


def splinter(f):
    """no legs, no arms: a hollow broken crystal in three thirds, each carries a core; two rings of fragments turn round it"""
    f.gelenk('rumpf', 'wurzel', (0, 0.76, 0))
    f.t('rumpf', splitter(0.62, 0.17, 5, 7, 0.2, 0.4), TIEF, 'kristall'); f.t('rumpf', splitter(0.3, 0.05, 8, 5).ort(0.12, 0.02, 0), INNEN, licht=True)
    for i in range(5): Z = np.random.RandomState(i + 3); w = i * 1.257; f.t('rumpf', kabel([(0, (Z.rand() - 0.5) * 0.3, 0), (math.cos(w) * 0.2, (Z.rand() - 0.5) * 0.4, math.sin(w) * 0.2), (math.cos(w + 0.3) * 0.31, (Z.rand() - 0.5) * 0.5, math.sin(w + 0.3) * 0.31)], 0.006, (4, 3, 3), (1, 1, 1)), ENERGIE if i % 2 else BRUCH, licht=True, bis=1)
    H = Huelle((-0.44, 0.09, 0.09), (-0.27, 0.27, 0.28), (-0.02, 0.36, 0.38), (0.22, 0.32, 0.33), (0.40, 0.16, 0.17), (0.50, 0.04, 0.05))
    # (sector, core position, core size): one core up in front, one low on the left, the big one on the right
    for i, (u, y0, y1, k, r) in enumerate(((0, 0.10, 0.49, (0.265, 0.30, 0.02), 0.085), (-62, -0.42, 0.16, (0.25, -0.20, -0.20), 0.105), (62, -0.38, 0.20, (0.23, 0.0, 0.27), 0.135))):
        S = 'schale%d' % i; f.gelenk(S, 'rumpf', (0, 0, 0)); st = ([(-58, -20, 0.24, 0.47), (20, 60, 0.20, 0.45), (-24, 26, 0.41, 0.49), (100, 172, 0.12, 0.46), (182, 262, 0.17, 0.48)], [(-98, -72, -0.12, 0.14), (-36, -4, -0.40, -0.02), (-74, -40, -0.41, -0.32), (-150, -104, -0.36, 0.10), (-178, -154, -0.24, 0.13)], [(8, 34, -0.36, 0.03), (40, 74, -0.36, -0.17), (36, 78, 0.15, 0.20), (84, 120, -0.33, 0.12), (124, 168, -0.38, 0.08)])[i]
        for n, (a, b, c, d) in enumerate(st):
            Z = np.random.RandomState(i * 10 + n); q = lambda x, s: [x + (Z.rand() - 0.5) * s for _ in range(3)]; N = bruch(schale(H, q(a, 16), q(b, 16), q(c, 0.08), q(d, 0.08), 0.045, 0.012, nu=2, nv=2), 0.022, i * 10 + n); f.t(S, N, HELL if n % 3 else '7F52B8', 'kristall', verlauf=DUNKEL, bis=2 if n < 4 else 1)
            m = N.v.mean(0); w = m / np.linalg.norm(m)
            if n % 2 == 0: goldkante(f, S, N, 2, i * 7 + n, 0.006)
            if n != 1: L = 0.16 + Z.rand() * 0.16; f.t(S, zwischen(splitter(L, 0.045 + Z.rand() * 0.02, i * 10 + n, 5), m + w * (0.03 + L * 0.55), m + w * (0.03 - L * 0.4)), DUNKEL, 'kristall', verlauf=HELL, bis=1)
        # the socket: claws of crystal hold the core
        k = np.array(k); a = k / np.linalg.norm(k); s = np.cross(a, [0, 1, 0]); s /= np.linalg.norm(s); h = np.cross(s, a)
        for n in range(5): w = n * 1.257 + i; p = k + (s * math.cos(w) + h * math.sin(w)) * r * 1.12; f.t(S, zwischen(splitter(r * 1.5, r * 0.27, n + i * 9, 5, 0.1, 0.5), p + a * r * 0.85 - (p - k) * 0.35, p - a * r * 0.6), DUNKEL, 'kristall', verlauf=TIEF, bis=2 if n % 2 == 0 else 1)
        C = 'zelle%d' % i; f.gelenk(C, 'rumpf', k); N = splitter(r * 2.1, r * 0.95, 40 + i, 7, 0.22, 0.42).dreh(rz=-20 + i * 25); f.t(C, N, ENERGIE, licht=True); f.t(C, splitter(r * 1.5, r * 0.55, 44 + i, 5, 0.2, 0.45).dreh(rz=-20 + i * 25).ort(*(a * r * 0.5)), 'F3D6FF', licht=True, bis=1)
    for j, (n, R, y, l) in enumerate(((7, 0.60, 0.02, 0.13), (5, 0.50, -0.02, 0.20))):
        B = 'bahn%d' % j; f.gelenk(B, 'rumpf', (0, 0, 0))
        for i in range(n): Z = np.random.RandomState(i + 90 + j * 20); w = 2 * math.pi * (i + Z.rand() * 0.5) / n; L = l * (0.7 + Z.rand() * 0.8); scherbe(f, B, (math.cos(w) * R * (0.9 + Z.rand() * 0.25), y + (Z.rand() - 0.5) * (0.5 if j else 0.95), math.sin(w) * R * (0.9 + Z.rand() * 0.25)), L, L * 0.24, i + 60 + j * 9, (Z.rand() * 80 - 40, 0, Z.rand() * 80 - 40), DUNKEL, HELL, gold=1 if i % 2 == 0 else False, bis=2 if i % 2 == 0 else 1)
    for i, (x, z, l) in enumerate(((0.03, 0.02, 0.24), (-0.12, 0.13, 0.15), (0.12, -0.13, 0.13))): scherbe(f, 'bahn1', (x, -0.56 - i * 0.02, z), l, l * 0.2, 130 + i, (0, 0, 0), TIEF, HELL)


def screamer(f):
    """a mouth that floats: six unequal jaw pieces in a ring, a broken porcelain mask over endless black, spikes behind"""
    f.gelenk('rumpf', 'wurzel', (0, 0.80, 0)).gelenk('trichter', 'rumpf', (0.0, 0.27, 0)); T = 'trichter'
    X = lambda N: N.dreh(rz=-90)          # y becomes the direction of the scream
    # the throat: rings that get darker and smaller, far behind them one point of light
    K = Huelle((-0.42, 0.05, 0.05), (-0.26, 0.2, 0.2), (-0.04, 0.33, 0.33), (0.10, 0.37, 0.37))
    for i, (u0, u1) in enumerate(((0, 70), (76, 130), (137, 205), (212, 268), (275, 354))): f.t(T, X(bruch(schale(K, u0, u1, [-0.36, -0.40, -0.33], [0.05, 0.09, 0.03], 0.03, 0.008, nu=3, nv=3), 0.014, i)), HELL if i % 2 else '55308F', 'kristall', verlauf=DUNKEL)
    for i in range(4): r = 0.32 - i * 0.07; f.t(T, ring(r, 0.05, 0.03, 'x', (14, 9, 6)).ort(0.05 - i * 0.075, 0, 0), ('1B1238', '140D2C', '0E0920', '080512')[i], 'gummi')
    n = (14, 9, 6)[STUFE[0]]; R = ((0.08, 0.335), (-0.10, 0.27), (-0.27, 0.13), (-0.34, 0.0)); f.t(T, Netz(np.array([(x, math.cos(2 * math.pi * q / n) * r, math.sin(2 * math.pi * q / n) * r) for x, r in R for q in range(n)]), [(a * n + q, (a + 1) * n + q, (a + 1) * n + (q + 1) % n, a * n + (q + 1) % n)[::-1] for a in range(3) for q in range(n)]), '07050F', 'gummi', ao=0.3); f.t(T, splitter(0.2, 0.1, 3, 6).dreh(rz=90).ort(-0.40, 0, 0), DUNKEL, 'kristall')          # the black lining, a plug behind it; f.t(T, splitter(0.05, 0.016, 2).ort(-0.2, 0, 0), INNEN, licht=True)
    for i in range(3): f.gelenk('maske%d' % i, T, (0.06 - i * 0.07, 0, 0)); r = 0.255 - i * 0.065; a = i * 1.3; P = [(0, math.cos(a + w) * r, math.sin(a + w) * r) for w in np.linspace(0, 3.6 - i * 0.5, 9)]; f.t('maske%d' % i, kabel(P, 0.0065, (4, 3, 3), (1, 1, 1)), (ENERGIE, LICHT, BRUCH)[i], licht=True, bis=1)
    # six jaw pieces: unequal, each with teeth to the inside; they swing outwards when it charges
    for i, (w0, w1, dick, l) in enumerate(((28, 80, 0.10, 0.18), (86, 128, 0.12, 0.15), (134, 196, 0.13, 0.22), (202, 246, 0.115, 0.17), (252, 296, 0.10, 0.14), (302, 384, 0.09, 0.13))):
        J = 'ring%d' % i; m = math.radians((w0 + w1) / 2); f.gelenk(J, T, (0.0, math.cos(m) * 0.38, math.sin(m) * 0.38)); o = np.array([0.0, math.cos(m) * 0.38, math.sin(m) * 0.38])
        ab = [(0.40 + dick * 0.55, 0.14 + l * 0.35), (0.40 + dick, 0.02), (0.41, -0.10), (0.335, 0.0), (0.33, 0.12), (0.37, 0.14 + l * 0.55)]; v = []; n = 5 if STUFE[0] == 0 else 3; Z = np.random.RandomState(i)          # profile (radius, x), swept over the angle, uneven
        for q in range(n): w = math.radians(w0 + (w1 - w0) * q / (n - 1)); g = 0.82 + 0.3 * math.sin(math.pi * q / (n - 1)) + Z.rand() * 0.08; v += [(x * (0.9 + 0.2 * Z.rand()), math.cos(w) * (0.33 + (r - 0.33) * g), math.sin(w) * (0.33 + (r - 0.33) * g)) for r, x in ab]
        L = len(ab); fl = [(q * L + k, q * L + (k + 1) % L, (q + 1) * L + (k + 1) % L, (q + 1) * L + k) for q in range(n - 1) for k in range(L)] + [tuple(range(L))[::-1], tuple(range((n - 1) * L, n * L))]; N = Netz(np.array(v) - o, fl, [0.7 if k % 6 in (0, 5, 1) else 0 for k in range(n * L)]).zu()
        f.t(J, N, HELL, 'kristall', verlauf=DUNKEL if i % 2 else '3A1F66'); goldkante(f, J, N, 2, i, 0.006)
        for t in range(4):
            w = math.radians(w0 + (w1 - w0) * (t + 0.5) / 4); L2 = 0.13 + 0.07 * ((t * 7 + i * 3) % 4) / 3; a = np.array([0.13, math.cos(w) * 0.35, math.sin(w) * 0.35]) - o; b = np.array([0.15, math.cos(w) * (0.35 - L2), math.sin(w) * (0.35 - L2)]) - o; f.t(J, zwischen(splitter(L2, 0.02, t + i * 4, 4, 0.1, 0.65), b, a), LICHT, 'kunst', verlauf=HELL, bis=1 if t % 2 else 2)
        d = np.array([-0.45, math.cos(m), math.sin(m)]); d /= np.linalg.norm(d); L3 = (0.34, 0.24, 0.2, 0.22, 0.3, 0.4)[i]; f.t(J, zwischen(splitter(L3, 0.042, i + 70, 5, 0.1, 0.55), d * (0.06 + L3), d * 0.03), DUNKEL, 'kristall', verlauf=HELL)          # spikes to the back
    # the mask: porcelain, broken; the left eye is large, the right one narrow
    M = Huelle((-0.12, 0.19, 0.20, 0.1, 0.0), (0.08, 0.2, 0.27, 0.1, 0.0), (0.24, 0.18, 0.26, 0.1, -0.03), (0.38, 0.09, 0.15, 0.08, -0.08), (0.43, 0.04, 0.06, 0.05, -0.1)); f.gelenk('gesicht', T, (0.07, 0.10, 0)); PZ = 'DAD3E4'
    f.t('gesicht', schale(M, [-74, -80, -60], [-6, -3, -8], [-0.02, 0.07, 0.03, -0.05], [0.33, 0.40, 0.42], 0.022, 0.008, nu=5, nv=4), PZ, 'kunst', verlauf='A58FC4', wert=0.92); f.t('gesicht', schale(M, [2, 4, 1], [46, 60, 40], [0.06, 0.0, 0.10], [0.41, 0.33, 0.27], 0.022, 0.008, nu=4, nv=4), PZ, 'kunst', verlauf='A58FC4', wert=0.92); f.t('gesicht', schale(M, [54, 68, 56], [82, 86, 78], [0.08, 0.13], [0.26, 0.22], 0.02, 0.007, nu=2, nv=2), PZ, 'kunst', verlauf='8E74B4', wert=0.9)
    f.t('gesicht', schale(M, [-46, -52, -44], [-16, -14, -19], [0.12, 0.10, 0.135], [0.20, 0.235, 0.195], 0.026, 0.003, nu=3, nv=2), '05030B', 'glas'); f.t('gesicht', schale(M, [20, 18], [44, 46], [0.150, 0.165], [0.178, 0.205], 0.026, 0.003, nu=3, nv=1), '05030B', 'glas'); f.t('gesicht', splitter(0.05, 0.022, 4, 6).ort(*(M.p(-31, 0.165) + M.n(-31, 0.165) * 0.03)), LICHT, licht=True); f.t('gesicht', splitter(0.026, 0.011, 6, 5).dreh(rx=80).ort(*(M.p(32, 0.176) + M.n(32, 0.176) * 0.03)), LICHT, licht=True)
    P = lambda u, y, d=0.026: M.p(u, y) + M.n(u, y) * d
    riss(f, 'gesicht', [P(-2, 0.42), P(-4, 0.36), P(0, 0.30), P(-5, 0.24), P(-1, 0.17), P(-4, 0.10), P(0, 0.05)], 0.0085); riss(f, 'gesicht', [P(-4, 0.27), P(-16, 0.29), P(-26, 0.27), P(-40, 0.31)], 0.006); riss(f, 'gesicht', [P(12, 0.36), P(20, 0.29), P(30, 0.27), P(40, 0.23)], 0.0055); riss(f, 'gesicht', [P(-34, 0.09), P(-38, 0.05), P(-33, 0.01)], 0.006)
    # --- below the ring nothing but shards that hang in the air, two of them longer like arms
    for i, (x, y, z, l, r) in enumerate(((0.0, -0.22, 0.03, 0.34, 0.06), (-0.10, -0.34, -0.10, 0.26, 0.042), (0.06, -0.42, 0.10, 0.22, 0.036), (-0.04, -0.55, 0.0, 0.2, 0.028), (0.05, -0.66, -0.05, 0.13, 0.018))): scherbe(f, 'rumpf', (x, y, z), l, r, i + 140, (0, 0, (i % 3 - 1) * 9), TIEF, HELL, gold=1 if i % 2 == 0 else False, bis=2 if i < 3 else 1)
    f.gelenk('fetzen', 'rumpf', (-0.03, -0.1, 0))
    for i in range(6): Z = np.random.RandomState(i + 7); w = i * 1.05; scherbe(f, 'fetzen', (math.cos(w) * 0.2, -0.2 - Z.rand() * 0.38, math.sin(w) * 0.2), 0.09 + Z.rand() * 0.07, 0.018, i + 150, (Z.rand() * 40, 0, Z.rand() * 40), DUNKEL, HELL, bis=1 if i % 2 else 2)
    for n, s in (('l', -1), ('r', 1)):
        A = 'arm_' + n; f.gelenk(A, 'rumpf', (0, 0.0, s * 0.30))
        for i, (y, l, r) in enumerate(((-0.13, 0.24, 0.034), (-0.36, 0.22, 0.026), (-0.52, 0.12, 0.012))[:3 if s > 0 else 2]): scherbe(f, A, (0.01 * i, y, 0), l, r, i + 160 + s, (0, i * 40, 0), TIEF, HELL, gold=1 if i == 0 else False, bis=2 if i < 2 else 1)


def _bein(f, G, P, r, saat, gross=True):
    """a leg of three or four crystal pieces along the points P"""
    for i in range(len(P) - 1):
        a, b = np.array(P[i], float), np.array(P[i + 1], float); l = np.linalg.norm(b - a); letzt = i == len(P) - 2; N = zwischen(splitter(l * 1.06, r * (1.15 - i * 0.22), saat + i, 5, 0.1, 0.62 if letzt else 0.35), b, a) if not letzt else zwischen(splitter(l * 1.02, r * 0.62, saat + i, 4, 0.06, 0.78), b, a)
        f.t(G, N, HELL if i % 2 == 0 else DUNKEL, 'kristall', verlauf=DUNKEL if i % 2 == 0 else TIEF)
        if i and STUFE[0] == 0: f.t(G, splitter(r * 0.9, r * 0.4, saat, 4).ort(*a), BRUCH if (saat + i) % 3 == 0 else ENERGIE, licht=True)


def crawler(f):
    f.gross = 0.6; f.gelenk('rumpf', 'wurzel', (0, 0.25, 0))
    N = splitter(0.44, 0.15, 12, 7, 0.16, 0.38).dreh(rz=-82).mass(1, 0.66, 1).ort(0, 0.03, 0); f.t('rumpf', N, HELL, 'kristall', verlauf=TIEF); goldkante(f, 'rumpf', N, 3, 2, 0.005)
    for i, (x, y, z, l, r, a, b) in enumerate(((-0.13, 0.07, 0.07, 0.24, 0.045, 28, 52), (-0.15, 0.09, -0.06, 0.29, 0.05, -20, 46), (-0.05, 0.09, 0.09, 0.16, 0.035, 40, 20), (-0.20, 0.02, 0.01, 0.22, 0.045, 0, 78))): scherbe(f, 'rumpf', (x, y, z), l, r, i + 20, (a, 0, b), DUNKEL, HELL, gold=1 if i == 1 else False, bis=2 if i < 2 else 1)
    f.gelenk('kern', 'rumpf', (-0.02, 0.105, 0)); f.t('kern', splitter(0.13, 0.055, 5, 6).dreh(rz=70), ENERGIE, licht=True); f.t('kern', splitter(0.08, 0.03, 6, 5).dreh(rz=70).ort(0.0, 0.03, 0), 'F3D6FF', licht=True, bis=0)
    # head: a mouth that opens far too wide
    f.gelenk('maul_o', 'rumpf', (0.17, 0.02, 0)).gelenk('maul_u', 'rumpf', (0.17, -0.02, 0)); f.t('maul_o', splitter(0.22, 0.07, 31, 6, 0.1, 0.6, 0.9).dreh(rz=96).ort(0.07, 0.025, 0), HELL, 'kristall', verlauf=DUNKEL); f.t('maul_u', splitter(0.19, 0.05, 32, 6, 0.1, 0.6, 0.9).dreh(rz=84).ort(0.06, -0.025, 0), DUNKEL, 'kristall', verlauf=TIEF); f.t('rumpf', splitter(0.09, 0.03, 3).dreh(rz=90).ort(0.19, 0, 0), ENERGIE, licht=True)
    for s in (-1, 1):
        for i in range(3): f.t('maul_o', splitter(0.05 - i * 0.008, 0.009, i, 4).ort(0.05 + i * 0.038, -0.012, s * (0.036 - i * 0.01)), LICHT, 'kunst', bis=0)
        f.t('maul_o', splitter(0.03 if s < 0 else 0.02, 0.011, 2, 4).dreh(rz=60).ort(0.075, 0.062, s * 0.034), LICHT, licht=True)
        K = 'kralle_l' if s < 0 else 'kralle_r'; f.gelenk(K, 'rumpf', (0.14, 0.03, s * 0.10)); g = 1.25 if s > 0 else 1.0; _bein(f, K, [(0, 0, 0), (0.12 * g, 0.10 * g, s * 0.07), (0.27 * g, 0.03, s * 0.04), (0.36 * g, -0.13 * g, s * -0.01)], 0.036 * g, 40 + s)
    for i in range(6):
        s = 1 if i % 2 else -1; w = s * (math.pi / 2 - (i // 2 - 1) * -0.62); c, q = math.cos(w), math.sin(w); l = (1.0, 1.15, 0.92, 1.05, 1.2, 0.95)[i]; G = 'g%d' % i; f.gelenk(G, 'rumpf', (c * 0.13 - 0.02, 0.0, q * 0.10)); R = lambda r, y: (c * r * l, y, q * r * l)
        _bein(f, G, [R(0, 0.0), R(0.13, 0.13 * l), R(0.25, 0.07), R(0.30, 0.10), R(0.42, -0.25)] if i % 3 else [R(0, 0.0), R(0.10, 0.10), R(0.22, 0.16 * l), R(0.39, -0.25)], 0.03, 50 + i * 5)


def splitterling(f):
    """what the Splinter leaves behind: one core that still wants to live, on three legs"""
    f.gross = 0.6; f.gelenk('rumpf', 'wurzel', (0, 0.4, 0)); N = splitter(0.42, 0.13, 4, 6).dreh(rz=9); f.t('rumpf', N, HELL, 'kristall', verlauf=DUNKEL); goldkante(f, 'rumpf', N, 2, 3, 0.005); f.t('rumpf', splitter(0.17, 0.062, 5, 6).ort(0.10, 0.01, 0), ENERGIE, licht=True)
    scherbe(f, 'rumpf', (-0.10, 0.10, 0.06), 0.24, 0.045, 8, (24, 0, 30), DUNKEL, HELL); scherbe(f, 'rumpf', (-0.08, 0.02, -0.10), 0.18, 0.036, 9, (-34, 0, 40), DUNKEL, HELL, bis=1)
    for i in range(3): w = i * 2.094 + 0.5; c, q = math.cos(w), math.sin(w); G = 'g%d' % i; f.gelenk(G, 'rumpf', (c * 0.08, -0.04, q * 0.08)); _bein(f, G, [(0, 0, 0), (c * 0.14, 0.10, q * 0.14), (c * 0.20, 0.02, q * 0.20), (c * 0.29, -0.35, q * 0.29)], 0.03, 70 + i * 4)
