"""Hollow: broken reality. Floating crystal fragments instead of joints, golden break lines, a view into another space inside."""
from teile import *
TIEF, DUNKEL, HELL, ENERGIE, LICHT, BRUCH, INNEN = '0C0918', '1F1036', '6437A6', 'B153FF', 'E5B5FF', 'FFD871', 'FFF2CB'
# material 'riss': a window. The shader (plattenShader, quelle/figuren.js) shows the other dimension behind it, tinted with the colour of the part.


def farben(energie, licht, innen):
    """every kind burns in its own colour: Drifter deep violet, Crawler magenta, Splinter pink-white, Screamer lavender-white"""
    def um(bau):
        def neu(f): globals().update(ENERGIE=energie, LICHT=licht, INNEN=innen); bau(f)
        return neu
    return um


def staub(f, r, y0, saat=1, g=1.0):
    """splinters that rise against gravity: three groups, aegisfigur.js lets them climb and fade in turn"""
    for i in range(3):
        J = 'staub%d' % i; f.gelenk(J, 'wurzel', (0, y0, 0))
        for n in range(5): Z = np.random.RandomState(saat * 50 + i * 9 + n); w = Z.rand() * 6.28; q = r * (0.5 + Z.rand() * 0.7); N = splitter((0.035 + Z.rand() * 0.05) * g, (0.007 + Z.rand() * 0.007) * g, n + saat, 4).dreh(Z.rand() * 60, 0, Z.rand() * 60).ort(math.cos(w) * q, (Z.rand() - 0.5) * 0.5 * g, math.sin(w) * q); f.t(J, N, ENERGIE if n % 2 else (BRUCH if n == 0 else LICHT), licht=True, bis=1 if n < 2 else 0)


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


@farben('8E44FF', 'FF8FE0', 'FFE0F8')
def drifter(f):
    f.massstab = 1.1
    f.gelenk('rumpf', 'wurzel', (0, 1.32, 0)).gelenk('kopf', 'rumpf', (0.13, 0.60, 0.01)).gelenk('scherben', 'rumpf', (0, 0.22, 0))
    # --- the body: three broken shells round a hole; on the right a part of the ribs is missing, and there is depth in there
    H = Huelle((-0.30, 0.04, 0.035, 0.05, -0.03), (-0.14, 0.066, 0.06, 0.07, -0.02), (0.02, 0.08, 0.09, 0.08, 0.0), (0.2, 0.105, 0.145, 0.095, 0.035), (0.36, 0.11, 0.185, 0.1, 0.07), (0.47, 0.075, 0.15, 0.09, 0.085), (0.54, 0.04, 0.06, 0.05, 0.1), )
    f.t('rumpf', koerper(Huelle((-0.26, 0.02, 0.02, 0.03, -0.03), (0.0, 0.045, 0.045), (0.2, 0.04, 0.1, 0.075, 0.02), (0.38, 0.05, 0.14, 0.085, 0.06), (0.52, 0.03, 0.05, 0.045, 0.095)), (10, 6, 4), (7, 4, 3)), ENERGIE, 'riss')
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
    staub(f, 0.4, 0.75); f.t('kopf', koerper(k, (12, 7, 5), (8, 5, 3)), ENERGIE, 'riss'); f.t('kopf', schale(k, [-86, -100, -70], [-5, -9, -4], [-0.085, -0.095], [0.2, 0.262], 0.013, 0.004, nu=5, nv=6), HELL, 'kunst', verlauf=DUNKEL, wert=1.1)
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
        r = N.f; G = Netz(N.v.copy(), [q[::-1] for q in N.f]); G.v = G.v - np.array([[0, 0, 0]]); f.t('fetzen', G, ENERGIE, 'riss', bis=1)


@farben('FF7AD6', 'FFD9F3', 'FFF3FB')
def splinter(f):
    """no legs, no arms: a hollow broken crystal in three thirds, each carries a core; two rings of fragments turn round it"""
    f.gelenk('rumpf', 'wurzel', (0, 0.76, 0))
    staub(f, 0.5, 0.45, 2); f.t('rumpf', splitter(0.74, 0.275, 5, 8, 0.2, 0.4), ENERGIE, 'riss')
    f.gelenk('herz', 'rumpf', (0.235, 0.03, 0.02)); f.t('herz', splitter(0.27, 0.105, 8, 7, 0.2, 0.42).dreh(rz=12), INNEN, licht=True)          # the heart: it beats
    for i in range(6): w = i * 1.047; f.t('herz', splitter(0.17, 0.02, i, 4).dreh(rx=math.degrees(w)).ort(0.0, math.cos(w) * 0.15, -math.sin(w) * 0.15), ENERGIE, licht=True, bis=1)
    for i in range(5): Z = np.random.RandomState(i + 3); w = i * 1.257; f.t('rumpf', kabel([(0, (Z.rand() - 0.5) * 0.3, 0), (math.cos(w) * 0.2, (Z.rand() - 0.5) * 0.4, math.sin(w) * 0.2), (math.cos(w + 0.3) * 0.31, (Z.rand() - 0.5) * 0.5, math.sin(w + 0.3) * 0.31)], 0.006, (4, 3, 3), (1, 1, 1)), ENERGIE if i % 2 else BRUCH, licht=True, bis=1)
    H = Huelle((-0.44, 0.09, 0.09), (-0.27, 0.27, 0.28), (-0.02, 0.36, 0.38), (0.22, 0.32, 0.33), (0.40, 0.16, 0.17), (0.50, 0.04, 0.05))
    # (sector, core position, core size): one core up in front, one low on the left, the big one on the right
    for i, (u, y0, y1, k, r) in enumerate(((0, 0.10, 0.49, (0.265, 0.30, 0.02), 0.085), (-62, -0.42, 0.16, (0.25, -0.20, -0.20), 0.105), (62, -0.38, 0.20, (0.23, 0.0, 0.27), 0.135))):
        S = 'schale%d' % i; f.gelenk(S, 'rumpf', (0, 0, 0)); st = ([(-58, -20, 0.24, 0.47), (20, 60, 0.20, 0.45), (-24, 26, 0.41, 0.49), (100, 172, 0.12, 0.46), (182, 262, 0.17, 0.48)], [(-98, -72, -0.12, 0.14), (-36, -4, -0.40, -0.02), (-74, -40, -0.41, -0.32), (-150, -104, -0.36, 0.10), (-178, -154, -0.24, 0.13)], [(8, 34, -0.36, 0.03), (40, 74, -0.36, -0.17), (36, 78, 0.15, 0.20), (84, 120, -0.33, 0.12), (124, 168, -0.38, 0.08)])[i]
        for n, (a, b, c, d) in enumerate(st):
            Z = np.random.RandomState(i * 10 + n); q = lambda x, s: [x + (Z.rand() - 0.5) * s for _ in range(3)]; N = bruch(schale(H, q(a, 16), q(b, 16), q(c, 0.08), q(d, 0.08), 0.045, 0.012, nu=2, nv=2), 0.022, i * 10 + n); f.t(S, N, HELL if n % 3 else '7F52B8', 'kristall', verlauf=DUNKEL, bis=2 if n < 4 else 1)
            m = N.v.mean(0); w = m / np.linalg.norm(m)
            if n % 2 == 0: goldkante(f, S, N, 2, i * 7 + n, 0.006)
            if n in (0, 2): L = 0.26 + Z.rand() * 0.16; f.t(S, zwischen(splitter(L, 0.045 + Z.rand() * 0.02, i * 10 + n, 5), m + w * (0.03 + L * 0.55), m + w * (0.03 - L * 0.4)), DUNKEL, 'kristall', verlauf=HELL, bis=1)
        # the socket: claws of crystal hold the core
        k = np.array(k); a = k / np.linalg.norm(k); s = np.cross(a, [0, 1, 0]); s /= np.linalg.norm(s); h = np.cross(s, a)
        for n in range(5): w = n * 1.257 + i; p = k + (s * math.cos(w) + h * math.sin(w)) * r * 1.12; f.t(S, zwischen(splitter(r * 1.5, r * 0.27, n + i * 9, 5, 0.1, 0.5), p + a * r * 0.85 - (p - k) * 0.35, p - a * r * 0.6), DUNKEL, 'kristall', verlauf=TIEF, bis=2 if n % 2 == 0 else 1)
        C = 'zelle%d' % i; f.gelenk(C, 'rumpf', k); N = splitter(r * 2.1, r * 0.95, 40 + i, 7, 0.22, 0.42).dreh(rz=-20 + i * 25); f.t(C, N, ENERGIE, licht=True); f.t(C, splitter(r * 1.5, r * 0.55, 44 + i, 5, 0.2, 0.45).dreh(rz=-20 + i * 25).ort(*(a * r * 0.5)), INNEN, licht=True, bis=1)
    for j, (n, R, y, l) in enumerate(((4, 0.62, 0.05, 0.30), (3, 0.54, -0.05, 0.36))):
        B = 'bahn%d' % j; f.gelenk(B, 'rumpf', (0, 0, 0))
        for i in range(n): Z = np.random.RandomState(i + 90 + j * 20); w = 2 * math.pi * (i + Z.rand() * 0.5) / n; L = l * (0.8 + Z.rand() * 0.45); scherbe(f, B, (math.cos(w) * R * (0.9 + Z.rand() * 0.25), y + (Z.rand() - 0.5) * (0.5 if j else 0.95), math.sin(w) * R * (0.9 + Z.rand() * 0.25)), L, L * 0.25, i + 60 + j * 9, (Z.rand() * 60 - 30, 0, Z.rand() * 60 - 30), DUNKEL, HELL, gold=2 if i % 2 == 0 else False)
    for i, (x, z, l) in enumerate(((0.03, 0.02, 0.36),)): scherbe(f, 'bahn1', (x, -0.56 - i * 0.02, z), l, l * 0.2, 130 + i, (0, 0, 0), TIEF, HELL)


@farben('B9A4FF', 'E9DFFF', 'FAF6FF')
def screamer(f):
    """nearly everything is mouth: a throat without an end, three rows of teeth that turn against each other, the rests of a porcelain face
    around it, and a ribcage that opens when it draws breath"""
    f.gelenk('rumpf', 'wurzel', (0, 0.80, 0)).gelenk('trichter', 'rumpf', (0.0, 0.33, 0)); T = 'trichter'; HOCH = 1.24; KNOCHEN = 'F1EAF6'; staub(f, 0.5, 0.35, 6)
    X = lambda N: N.dreh(rz=-90).mass(1, HOCH, 1)          # y becomes the direction of the scream
    K = Huelle((-0.46, 0.05, 0.05), (-0.28, 0.21, 0.21), (-0.04, 0.34, 0.34), (0.10, 0.38, 0.38))
    for i, (u0, u1) in enumerate(((4, 66), (78, 128), (139, 203), (214, 264), (277, 350))): f.t(T, X(bruch(schale(K, u0, u1, [-0.36, -0.42, -0.33], [0.05, 0.09, 0.03], 0.03, 0.008, nu=3, nv=3), 0.016, i)), HELL if i % 2 else DUNKEL, 'kristall', verlauf=DUNKEL if i % 2 else TIEF)
    # the throat is a window into the other side; rings of light are sucked into it for ever (sog*)
    n = (16, 10, 7)[STUFE[0]]; R = ((0.09, 0.35, HOCH), (-0.08, 0.30, 1.15), (-0.27, 0.19, 1.05), (-0.42, 0.0, 1.0)); G = Netz(np.array([(x, math.cos(2 * math.pi * q / n) * r * h, math.sin(2 * math.pi * q / n) * r) for x, r, h in R for q in range(n)]), [(a * n + q, (a + 1) * n + q, (a + 1) * n + (q + 1) % n, a * n + (q + 1) % n)[::-1] for a in range(3) for q in range(n)]); f.t(T, G, ENERGIE, 'riss', wert=0.3)
    H2 = Netz(G.v * [1.06, 1.05, 1.05] - [0.015, 0, 0], [q[::-1] for q in G.f]); f.t(T, H2, TIEF, 'kristall')          # its outside
    for i in range(3): f.gelenk('sog%d' % i, T, (0.0, 0, 0)); Z = np.random.RandomState(i + 5); P = [(0.0, math.cos(w) * 0.275 * (0.94 + Z.rand() * 0.12) * 1.14, math.sin(w) * 0.275 * (0.94 + Z.rand() * 0.12)) for w in np.linspace(0, 2 * math.pi, 13)[:-1]]; f.t('sog%d' % i, kabel(P + [P[0]], 0.0065, (4, 3, 3), (1, 1, 1)), (LICHT, ENERGIE, BRUCH)[i], licht=True, bis=1)
    # three rows of teeth, each deeper and against the last one
    for i, (x, r, m, l) in enumerate(((0.05, 0.318, 15, 0.145), (-0.07, 0.262, 12, 0.125), (-0.18, 0.205, 9, 0.105))):
        J = 'zahn%d' % i; f.gelenk(J, T, (x, 0, 0)); f.t(J, ring(r + 0.028, 0.032, 0.04, 'x', (18, 11, 7)), '2A1338', 'gummi', bis=1)
        for q in range(m):
            Z = np.random.RandomState(i * 30 + q); w = 2 * math.pi * (q + Z.rand() * 0.45) / m; L = l * (0.6 + Z.rand() * 0.65); e = np.array([0, math.cos(w), math.sin(w)]); f.t(J, zwischen(splitter(L, 0.0165 - i * 0.002, q + i * 20, 4, 0.06, 0.72), e * (r - L * 0.93) + [0.05 + Z.rand() * 0.03, 0, 0], e * (r + 0.012)), KNOCHEN, 'kunst', verlauf='A98CC0' if q % 4 else 'C58A3A', bis=2 if q % 2 == 0 and i == 0 else 1)
    # six jaw pieces, unequal, they float; long teeth to the inside
    for i, (w0, w1, dick, l) in enumerate(((30, 76, 0.10, 0.18), (88, 126, 0.12, 0.15), (138, 192, 0.14, 0.24), (204, 244, 0.115, 0.17), (256, 292, 0.10, 0.14), (306, 380, 0.09, 0.13))):
        J = 'ring%d' % i; m = math.radians((w0 + w1) / 2); o = np.array([0.0, math.cos(m) * 0.38 * HOCH, math.sin(m) * 0.38]); f.gelenk(J, T, o)
        ab = [(0.40 + dick * 0.55, 0.14 + l * 0.35), (0.40 + dick, 0.02), (0.41, -0.10), (0.345, 0.0), (0.345, 0.12), (0.38, 0.14 + l * 0.55)]; v = []; n = 5 if STUFE[0] == 0 else 3; Z = np.random.RandomState(i)
        for q in range(n): w = math.radians(w0 + (w1 - w0) * q / (n - 1)); g = 0.82 + 0.3 * math.sin(math.pi * q / (n - 1)) + Z.rand() * 0.08; v += [(x * (0.9 + 0.2 * Z.rand()), math.cos(w) * (0.34 + (r - 0.34) * g) * HOCH, math.sin(w) * (0.34 + (r - 0.34) * g)) for r, x in ab]
        L = len(ab); fl = [(q * L + k, q * L + (k + 1) % L, (q + 1) * L + (k + 1) % L, (q + 1) * L + k) for q in range(n - 1) for k in range(L)] + [tuple(range(L))[::-1], tuple(range((n - 1) * L, n * L))]; N = Netz(np.array(v) - o, fl, [0.7 if k % 6 in (0, 5, 1) else 0 for k in range(n * L)]).zu()
        f.t(J, N, DUNKEL if i % 2 else HELL, 'kristall', verlauf=TIEF if i % 2 else DUNKEL); goldkante(f, J, N, 2, i, 0.006)
        for t in range(3 if i % 2 else 4):
            z = 3 if i % 2 else 4; w = math.radians(w0 + (w1 - w0) * (t + 0.5) / z); L2 = 0.16 + 0.11 * ((t * 7 + i * 3) % 4) / 3; e = np.array([0, math.cos(w) * HOCH, math.sin(w)]); f.t(J, zwischen(splitter(L2, 0.02, t + i * 4, 4, 0.06, 0.7), e * (0.36 - L2) + [0.20, 0, 0] - o, e * 0.375 + [0.12, 0, 0] - o), KNOCHEN, 'kunst', verlauf='A98CC0', bis=1 if t % 2 else 2)
        d = np.array([-0.45, math.cos(m), math.sin(m)]); d /= np.linalg.norm(d); L3 = (0.36, 0.24, 0.2, 0.22, 0.3, 0.44)[i]; f.t(J, zwischen(splitter(L3, 0.042, i + 70, 5, 0.1, 0.55), d * (0.06 + L3), d * 0.03), DUNKEL, 'kristall', verlauf=HELL)          # spikes to the back
    # what is left of the face: it was a mask once. Five pieces hang where they broke off, the mouth tore it apart
    M = Huelle((-0.66, 0.06, 0.08, 0.05, 0.10), (-0.48, 0.16, 0.22, 0.1, 0.07), (-0.2, 0.2, 0.37, 0.1, 0.02), (0.1, 0.2, 0.42, 0.1, 0.02), (0.34, 0.2, 0.36, 0.1, 0.02), (0.55, 0.19, 0.33, 0.1, 0.0), (0.76, 0.14, 0.26, 0.1, -0.05), (0.93, 0.05, 0.11, 0.06, -0.12)); PZ = 'E4DDEC'; PD = '9F88BE'; b = lambda j, u0, u1, lo, hi, c=PZ: f.t(j, schale(M, u0, u1, lo, hi, 0.05, 0.009, nu=5, nv=4), c, 'kunst', verlauf=PD, wert=0.92); P = lambda u, y, d=0.054: M.p(u, y) + M.n(u, y) * d
    for J, q in (('gesicht', (0.13, 0.1, -0.04)), ('gesicht_r', (0.13, 0.1, 0.04)), ('wange', (0.03, 0.0, 0)), ('kinn', (0.05, 0.0, 0))): f.gelenk(J, T, q)
    A = lambda j: -np.array(dict(gesicht=(0.13, 0.1, -0.04), gesicht_r=(0.13, 0.1, 0.04), wange=(0.03, 0.0, 0), kinn=(0.05, 0.0, 0))[j]); m0 = len(f.teile)
    b('gesicht', [-78, -84, -62], [-5, -2, -8], [0.26, 0.42, 0.34, 0.44, 0.35], [0.74, 0.86, 0.91]); b('gesicht_r', [4, 7, 3], [58, 66, 46], [0.42, 0.33, 0.44, 0.30], [0.88, 0.76, 0.60]); b('wange', [62, 76, 64], [88, 92, 84], [0.02, 0.10], [0.36, 0.30], 'CFC4DC'); b('wange', [-90, -86], [-64, -74, -60], [-0.24, -0.12], [0.14, 0.04], 'CFC4DC'); b('kinn', [-34, -20, -30], [28, 40, 22], [-0.60, -0.64, -0.55], [-0.47, -0.40, -0.49])
    f.t('gesicht', schale(M, [-54, -62, -50], [-17, -12, -22], [0.52, 0.50, 0.53], [0.63, 0.69, 0.62], 0.058, 0.003, nu=3, nv=2), ENERGIE, 'riss'); f.t('gesicht_r', schale(M, [17, 14], [46, 52], [0.55, 0.575], [0.60, 0.645], 0.058, 0.003, nu=3, nv=1), ENERGIE, 'riss')          # hollow eyes: the other side looks out
    f.t('gesicht', splitter(0.075, 0.021, 4, 6).ort(*P(-34, 0.585, 0.068)), INNEN, licht=True); f.t('gesicht_r', splitter(0.05, 0.013, 6, 5).dreh(rx=80).ort(*P(32, 0.585, 0.068)), INNEN, licht=True)
    riss(f, 'gesicht', [P(-6, 0.89), P(-14, 0.82), P(-9, 0.76), P(-20, 0.70)], 0.008); riss(f, 'gesicht', [P(-36, 0.49), P(-31, 0.44), P(-39, 0.39), P(-35, 0.34)], 0.0075); riss(f, 'gesicht_r', [P(30, 0.54), P(26, 0.49), P(33, 0.43), P(29, 0.38)], 0.007); riss(f, 'gesicht_r', [P(9, 0.84), P(18, 0.76), P(14, 0.68)], 0.006); riss(f, 'kinn', [P(2, -0.44), P(-3, -0.50), P(3, -0.55), P(0, -0.60)], 0.007)
    for q in f.teile[m0:]: q['n'].v = q['n'].v + A(q['j'])
    # the body: a ribcage of crystal over a slit full of stars; two halves on hinges at the back
    B = Huelle((-1.12, 0.02, 0.03, 0.02, -0.16), (-0.8, 0.08, 0.10, 0.07, -0.10), (-0.42, 0.15, 0.19, 0.11, -0.03), (-0.12, 0.14, 0.18, 0.12, 0.0)); f.t('rumpf', koerper(Huelle((-1.08, 0.01, 0.015, 0.02, -0.16), (-0.8, 0.05, 0.06, 0.05, -0.10), (-0.42, 0.11, 0.13, 0.08, -0.03), (-0.1, 0.09, 0.12, 0.09, 0.0)), (9, 6, 4), (7, 4, 3)), ENERGIE, 'riss'); f.t('rumpf', splitter(0.5, 0.032, 9, 5).ort(0.06, -0.42, 0), INNEN, licht=True)
    for i in range(6): y = -0.16 - i * 0.135; f.t('rumpf', zwischen(splitter(0.15, 0.04 - i * 0.004, i + 200, 5, 0.1, 0.5), (-0.27 - i * 0.01, y + 0.06, 0), (-0.12, y, 0)), DUNKEL, 'kristall', verlauf=HELL, bis=2 if i % 2 == 0 else 1)          # spine
    for n, s in (('l', -1), ('r', 1)):
        J = 'rippe_' + n; f.gelenk(J, 'rumpf', (-0.10, 0, s * 0.03))
        for i, (y, h, u) in enumerate(((-0.13, 0.115, 8), (-0.285, 0.095, 5), (-0.435, 0.085, 10), (-0.58, 0.075, 6), (-0.72, 0.065, 12))):
            if n == 'l' and i == 3: continue          # one rib is missing
            N = bruch(schale(B, *((s * u, s * 150) if s > 0 else (-150, -u)), [y - h + 0.03, y - h - 0.03, y - h * 0.6], [y - 0.035, y, y + 0.03], 0.035, 0.006, nu=6, nv=1), 0.008, i + 40 + s); N.v = N.v - np.array([-0.10, 0, s * 0.03]); f.t(J, N, HELL if i % 2 == 0 else DUNKEL, 'kristall', verlauf=DUNKEL if i % 2 == 0 else TIEF)
            if i in (0, 2): goldkante(f, J, N, 2, i + 7, 0.005)
        # arms that are too long, with fingers that are too long
        A2 = 'arm_' + n; f.gelenk(A2, 'rumpf', (0, -0.05, s * 0.27)); g = 1.18 if s > 0 else 0.95
        for i, (y, l, r) in enumerate(((-0.17, 0.36, 0.042), (-0.53, 0.38, 0.034), (-0.76, 0.12, 0.03))): scherbe(f, A2, (0.012 * i, y * g, 0), l * g, r, i + 160 + s, (0, i * 40, 0), TIEF, HELL, gold=1 if i < 2 else False)
        for i in range(4): a = np.array([0.02, -0.80 * g, (i - 1.5) * 0.022]); d = np.array([0.18 + i * 0.05, -1, (i - 1.5) * 0.17]); d /= np.linalg.norm(d); L = (0.20, 0.30, 0.27, 0.17)[i] * g; f.t(A2, zwischen(splitter(L, 0.0125, i + 170, 4, 0.06, 0.3), a + d * L, a), HELL, 'kristall', verlauf=LICHT if i == 1 else DUNKEL, bis=1 if i % 2 else 2)
    f.gelenk('fetzen', 'rumpf', (-0.03, -0.1, 0))
    for i in range(5): Z = np.random.RandomState(i + 7); w = i * 1.257; scherbe(f, 'fetzen', (math.cos(w) * 0.32, -0.35 - Z.rand() * 0.5, math.sin(w) * 0.32), 0.14 + Z.rand() * 0.10, 0.03, i + 150, (Z.rand() * 40, 0, Z.rand() * 40), DUNKEL, HELL, gold=1 if i % 2 == 0 else False, bis=1 if i % 2 else 2)


def _bein(f, G, P, r, saat, gross=True):
    """a leg of three or four crystal pieces along the points P"""
    for i in range(len(P) - 1):
        a, b = np.array(P[i], float), np.array(P[i + 1], float); l = np.linalg.norm(b - a); letzt = i == len(P) - 2; N = zwischen(splitter(l * 1.06, r * (1.15 - i * 0.22), saat + i, 5, 0.1, 0.62 if letzt else 0.35), b, a) if not letzt else zwischen(splitter(l * 1.02, r * 0.62, saat + i, 4, 0.06, 0.78), b, a)
        f.t(G, N, HELL if i % 2 == 0 else DUNKEL, 'kristall', verlauf=DUNKEL if i % 2 == 0 else TIEF)
        if i and STUFE[0] == 0: f.t(G, splitter(r * 0.9, r * 0.4, saat, 4).ort(*a), BRUCH if (saat + i) % 3 == 0 else ENERGIE, licht=True)


@farben('FF38BE', 'FFB4EA', 'FFE3F7')
def crawler(f):
    f.gross = 0.6; f.gelenk('rumpf', 'wurzel', (0, 0.25, 0))
    N = splitter(0.44, 0.15, 12, 7, 0.16, 0.38).dreh(rz=-82).mass(1, 0.66, 1).ort(0, 0.03, 0); f.t('rumpf', N, HELL, 'kristall', verlauf=TIEF); goldkante(f, 'rumpf', N, 3, 2, 0.005)
    for i, (x, y, z, l, r, a, b) in enumerate(((-0.12, 0.13, 0.08, 0.30, 0.05, 30, 40), (-0.16, 0.15, -0.05, 0.38, 0.056, -18, 42), (-0.03, 0.14, 0.09, 0.22, 0.04, 40, 14), (-0.21, 0.04, 0.02, 0.26, 0.05, 0, 76), (-0.02, 0.15, -0.09, 0.25, 0.042, -38, 20), (-0.22, 0.11, 0.10, 0.22, 0.036, 34, 62))): scherbe(f, 'rumpf', (x, y, z), l, r, i + 20, (a, 0, b), DUNKEL, HELL, gold=1 if i == 1 else False, bis=2 if i < 2 else 1)
    staub(f, 0.28, 0.2, 3, 0.7); f.gelenk('kern', 'rumpf', (-0.02, 0.105, 0)); f.t('kern', splitter(0.13, 0.055, 5, 6).dreh(rz=70), ENERGIE, licht=True)
    f.t('rumpf', splitter(0.36, 0.14, 7, 7, 0.2, 0.42).dreh(rz=-78).mass(1, 0.8, 1).ort(-0.04, 0.075, 0), ENERGIE, 'riss')          # the back is open: stars in there
    # head: a mouth that opens far too wide
    f.gelenk('maul_o', 'rumpf', (0.17, 0.02, 0)).gelenk('maul_u', 'rumpf', (0.17, -0.02, 0)); f.t('maul_o', splitter(0.22, 0.07, 31, 6, 0.1, 0.6, 0.9).dreh(rz=96).ort(0.07, 0.025, 0), HELL, 'kristall', verlauf=DUNKEL); f.t('maul_u', splitter(0.19, 0.05, 32, 6, 0.1, 0.6, 0.9).dreh(rz=84).ort(0.06, -0.025, 0), DUNKEL, 'kristall', verlauf=TIEF); f.t('rumpf', splitter(0.09, 0.03, 3).dreh(rz=90).ort(0.19, 0, 0), ENERGIE, licht=True)
    for s in (-1, 1):
        for i in range(3): f.t('maul_o', splitter(0.05 - i * 0.008, 0.009, i, 4).ort(0.05 + i * 0.038, -0.012, s * (0.036 - i * 0.01)), LICHT, 'kunst', bis=0)
        for i, (x, y, z, r) in enumerate(((0.085, 0.066, 0.036, 0.0135), (0.055, 0.078, 0.052, 0.010), (0.11, 0.060, 0.050, 0.0085), (0.075, 0.084, 0.024, 0.0075), (0.035, 0.066, 0.066, 0.0085))[:5 if s < 0 else 4]): f.t("maul_o", splitter(r * 2.2, r, 3, 6, 0.2, 0.4).ort(x, y, z * s), LICHT if i else INNEN, licht=True, bis=2 if i == 0 else 0)          # a cluster of eyes, not the same on both sides
        J = 'mandibel_l' if s < 0 else 'mandibel_r'; f.gelenk(J, 'rumpf', (0.19, -0.01, s * 0.055)); f.t(J, zwischen(splitter(0.12, 0.018, 5, 5, 0.1, 0.4), (0.075, -0.02, s * 0.05), (-0.01, 0, 0)), HELL, 'kristall', verlauf=DUNKEL); f.t(J, zwischen(splitter(0.11, 0.012, 6, 4, 0.05, 0.7), (0.15, -0.045, s * -0.012), (0.066, -0.018, s * 0.05)), LICHT, 'kunst', verlauf=HELL)
        K = 'kralle_l' if s < 0 else 'kralle_r'; f.gelenk(K, 'rumpf', (0.14, 0.03, s * 0.10)); g = 1.3 if s > 0 else 1.1; _bein(f, K, [(0, 0, 0), (0.12 * g, 0.12 * g, s * 0.08), (0.27 * g, 0.04, s * 0.05), (0.37 * g, -0.13 * g, s * -0.01)], 0.055 * g, 40 + s)
    for i in range(6):
        s = 1 if i % 2 else -1; w = s * (math.pi / 2 - (i // 2 - 1) * -0.62); c, q = math.cos(w), math.sin(w); l = (1.0, 1.15, 0.92, 1.05, 1.2, 0.95)[i]; G = 'g%d' % i; f.gelenk(G, 'rumpf', (c * 0.13 - 0.02, 0.0, q * 0.10)); R = lambda r, y: (c * r * l, y, q * r * l)
        _bein(f, G, [R(0, 0.0), R(0.13, 0.13 * l), R(0.25, 0.07), R(0.30, 0.10), R(0.42, -0.25)] if i % 3 else [R(0, 0.0), R(0.10, 0.10), R(0.22, 0.16 * l), R(0.39, -0.25)], 0.03, 50 + i * 5)


@farben('FF7AD6', 'FFD9F3', 'FFF3FB')
def splitterling(f):
    """what the Splinter leaves behind: one core that still wants to live, on three legs"""
    f.gross = 0.6; f.gelenk('rumpf', 'wurzel', (0, 0.4, 0)); staub(f, 0.22, 0.3, 4, 0.7); N = splitter(0.42, 0.13, 4, 6).dreh(rz=9); f.t('rumpf', N, HELL, 'kristall', verlauf=DUNKEL); goldkante(f, 'rumpf', N, 2, 3, 0.005); f.t('rumpf', splitter(0.17, 0.062, 5, 6).ort(0.10, 0.01, 0), ENERGIE, licht=True)
    scherbe(f, 'rumpf', (-0.10, 0.10, 0.06), 0.24, 0.045, 8, (24, 0, 30), DUNKEL, HELL); scherbe(f, 'rumpf', (-0.08, 0.02, -0.10), 0.18, 0.036, 9, (-34, 0, 40), DUNKEL, HELL, bis=1)
    for i in range(3): w = i * 2.094 + 0.5; c, q = math.cos(w), math.sin(w); G = 'g%d' % i; f.gelenk(G, 'rumpf', (c * 0.08, -0.04, q * 0.08)); _bein(f, G, [(0, 0, 0), (c * 0.14, 0.10, q * 0.14), (c * 0.20, 0.02, q * 0.20), (c * 0.29, -0.35, q * 0.29)], 0.03, 70 + i * 4)
