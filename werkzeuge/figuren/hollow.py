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
