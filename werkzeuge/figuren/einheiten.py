"""The other AEGIS units. They share the Trooper's kit of joints, pistons and plates, but each has its own proportions, torso, head and tool."""
from teile import *
from aegis import WEISS, NAVY, GRAPHIT, STAHL, HELLGRAU, ORANGE, ROT, KERN, GUMMI, VISIER, spiegelnd, achse, kolben, hand, fuss
GOLD, HOLO = 'E0AE45', 'FF7A5A'


def HS(k, d, *R): return Huelle(*[(r[0] * k, r[1] * d, r[2] * d, None if len(r) < 4 or r[3] is None else r[3] * d) + tuple(q * d if i < 2 else q for i, q in enumerate(r[4:])) for r in R])
def seite(s): return lambda a, b: (a, b) if s > 0 else (-b, -a)


def bein(f, n, s, hy, hz, lo, lu, d=1.0, du=1.0, g=1.0, breit=1.0, c=(WEISS, NAVY, WEISS), nr=None, kol=1.0):
    """leg: lo thigh, lu shin, d and du thickness; c = thigh, side and knee, shin"""
    B, K = 'bein_' + n, 'schenkel_' + n; f.gelenk(B, 'wurzel', (0, hy, s * hz)).gelenk(K, B, (-0.012, -lo, 0)); w = seite(s); a, b = lo / 0.415, lu / 0.395; L = lambda q: q[::s]; Y = lambda q: [v * a for v in q]; Z = lambda q: [v * b for v in q]
    f.t(B, zylinder(0.056 * d, 0.085 * d, 'z', 0.008).ort(0, 0, s * 0.012), GRAPHIT, 'metall'); f.t(B, zylinder(0.03 * d, 0.02, 'z', 0.004, (6, 6, 5)).ort(0, 0, s * (0.012 + 0.05 * d)), HELLGRAU, 'metall', bis=0)
    o = HS(a, d, (-0.375, 0.05, 0.047), (-0.3, 0.063, 0.057), (-0.18, 0.083, 0.071, 0.078), (-0.08, 0.086, 0.074), (0.0, 0.066, 0.056)); f.t(B, koerper(o, (12, 6, 4), (6, 4, 3)), GRAPHIT, 'gummi')
    u0, u1 = w(-52, 58); f.t(B, schale(o, u0, u1, L(Y([-0.29, -0.33, -0.345, -0.32])), L(Y([-0.065, -0.05, -0.075])), 0.02 * d, 0.009, nu=4, nv=3), c[0]); u0, u1 = w(66, 150); f.t(B, schale(o, u0, u1, L(Y([-0.27, -0.29, -0.24])), L(Y([-0.03, 0.0, -0.05])), 0.015 * d, 0.007, nu=3, nv=2), c[1])
    kolben(f, B, (-0.085 * d, -0.09 * a, s * 0.02), (-0.066 * d, -0.36 * a, s * 0.012), 0.015 * d * kol)
    if nr: f.klebe(B, schrift(nr, 0.024 * d), (0, -0.15 * a, 0), (-0.05, 0, s), WEISS if c[1] != WEISS else NAVY)
    f.klebe(B, [strich(-0.022, 0, 0.022, 0, 0.009)], (0, -0.11 * a, s * 0.022), (1, 0, s * 0.25), ORANGE, bis=1)
    achse(f, K, -0.004, 0, 0, 0.044 * du, 0.108 * du); kn = HS(1, du, (-0.085, 0.058, 0.048), (-0.02, 0.066, 0.056), (0.045, 0.062, 0.052), (0.075, 0.045, 0.045)); f.t(K, schale(kn, -58, 58, [-0.045, -0.078, -0.045], [0.04, 0.066, 0.04], 0.02 * du, 0.01, nu=4, nv=2), c[1])
    m = HS(b, du, (-0.385, 0.033, 0.033, 0.037), (-0.3, 0.04, 0.037, 0.046, -0.004), (-0.2, 0.05, 0.045, 0.064, -0.006), (-0.11, 0.057, 0.052, 0.074, -0.006), (-0.04, 0.048, 0.045, 0.052)); f.t(K, koerper(m, (12, 6, 4), (6, 4, 3)), GRAPHIT, 'gummi')
    v = HS(b, du, (-0.37, 0.05, 0.042, None, 0, 0, 2.0), (-0.25, 0.062, 0.05, None, 0, 0, 1.8), (-0.12, 0.074, 0.058, None, 0, 0, 1.8), (-0.05, 0.062, 0.052, None, 0, 0, 2)); f.t(K, schale(v, -78, 78, Z([-0.3, -0.355, -0.3]), Z([-0.11, -0.072, -0.11]), 0.014 * du, 0.008, nu=5, nv=3), c[2])
    f.t(K, schale(m, 112, 248, Z([-0.2, -0.285, -0.2]), Z([-0.075, -0.055, -0.075]), 0.014 * du, 0.007, nu=4, nv=2), c[2]); kolben(f, K, (-0.056 * du, -0.27 * b, 0), (-0.058 * du, -0.405 * b, 0), 0.012 * du * kol)
    f.klebe(K, streifen(0.05 * du, 0.016 * du, 3), (0, -0.25 * b, 0), (1, 0, s * 0.5), ORANGE, bis=1)
    f.gelenk('fuss_' + n, K, (0, -lu, 0)); fuss(f, 'fuss_' + n, s, -0.115 * g, g, breit, c[2])


def arm(f, n, s, sy, sz, lo=0.275, d=1.0, du=1.0, g=1.0, c=(NAVY, WEISS), faust=True, sx=0.0):
    """upper arm and forearm; du swells the forearm, g is the size of the hand"""
    A, U = 'arm_' + n, 'unterarm_' + n; f.gelenk(A, 'rumpf', (sx, sy, s * sz)).gelenk(U, A, (0, -lo, 0)); w = seite(s); a = lo / 0.275
    f.t(A, zylinder(0.05 * d, 0.09 * d, 'z', 0.008).ort(0, 0, -s * 0.02), GRAPHIT, 'metall'); f.t(A, koerper(HS(a, d, (-0.255, 0.036, 0.034), (-0.2, 0.043, 0.04), (-0.12, 0.053, 0.047), (-0.05, 0.05, 0.047), (0.02, 0.035, 0.04)), (10, 6, 4), (6, 4, 3)), GRAPHIT, 'gummi')
    u0, u1 = w(30, 165); f.t(A, schale(HS(a, d, (-0.23, 0.045, 0.043), (-0.14, 0.056, 0.05), (-0.08, 0.055, 0.05)), u0, u1, [-0.205 * a, -0.222 * a, -0.205 * a], -0.1 * a, 0.011 * d, 0.005, nu=5, nv=2), c[0]); kolben(f, A, (-0.045 * d, -0.06 * a, -s * 0.01), (-0.04 * d, -0.235 * a, -s * 0.012), 0.011 * d)
    achse(f, U, 0, 0, 0, 0.037 * min(du, 1.5), 0.088 * min(du, 1.6))
    if not faust: return
    u = HS(1, du, (-0.245, 0.034, 0.033), (-0.18, 0.043, 0.04), (-0.10, 0.056, 0.051), (-0.045, 0.05, 0.046), (0.0, 0.03, 0.034)); f.t(U, koerper(u, (10, 6, 4), (6, 4, 3)), GRAPHIT, 'gummi')
    u0, u1 = w(-48, 162); f.t(U, schale(u, u0, u1, [-0.2, -0.215, -0.19], [-0.05, -0.032, -0.012, -0.04], 0.015 * du, 0.007, nu=6, nv=3), c[1]); u0, u1 = w(175, 300); f.t(U, schale(u, u0, u1, -0.19, -0.07, 0.01 * du, 0.005, nu=3, nv=2), c[0], bis=1)
    f.t(U, ring(0.044 * du ** 0.7, 0.014, 0.024, 'y', (14, 8, 5), 0.005).ort(0, -0.238, 0), HELLGRAU, 'metall'); f.klebe(U, [strich(0, -0.03, 0, 0.03, 0.012)], (0, -0.12, s * 0.02), (0.2, 0, s), ORANGE, bis=1); hand(f, U, s, -0.262, g)


def schulter(f, n, s, sy, sz, g=1.0, c=(WEISS, NAVY), lagen=1, b=1.0, zeichen=None, sx=0.0, j=None):
    """shoulder armour; the left one is called pl_l and flies off with the chest"""
    j = j or ('pl_l' if s < 0 else 'schulter_r'); f.gelenk(j, 'rumpf', (sx, sy, s * sz)); w = seite(s)
    h = Huelle((-0.13 * g, 0.082 * g, 0.074 * g * b, None, 0, s * 0.004), (-0.05 * g, 0.092 * g, 0.082 * g * b, None, 0, s * 0.004), (0.03 * g, 0.086 * g, 0.074 * g * b, None, 0, -s * 0.004), (0.078 * g, 0.05 * g, 0.046 * g * b, None, 0, -s * 0.016 * g), (0.088 * g, 0.02 * g, 0.02 * g, None, 0, -s * 0.02 * g))
    u0, u1 = w(-28, 208); f.t(j, schale(h, u0, u1, [-0.03 * g, -0.072 * g, -0.09 * g, -0.072 * g, -0.03 * g], 0.083 * g, 0.017 * g, 0.009, nu=8, nv=4), c[0]); f.t(j, koerper(Huelle((-0.1 * g, 0.03, 0.03), (-0.03 * g, 0.074 * g, 0.066 * g * b), (0.07 * g, 0.045 * g, 0.04 * g * b, None, 0, -s * 0.012)), (10, 6, 4), (4, 3, 2)), GRAPHIT, 'gummi', bis=1)
    u0, u1 = w(8, 172); f.t(j, schale(h, u0, u1, [-0.1 * g, -0.126 * g, -0.1 * g], [-0.045 * g, -0.08 * g, -0.045 * g], 0.009 * g, 0.005, nu=6, nv=2), c[1])
    if lagen > 1: u0, u1 = w(42, 138); f.t(j, schale(h, u0, u1, -0.018 * g, 0.052 * g, 0.025 * g, 0.007, nu=4, nv=2), c[0], bis=1)
    if lagen > 2: u0, u1 = w(-10, 190); f.t(j, schale(h, u0, u1, 0.045 * g, 0.082 * g, 0.03 * g, 0.007, nu=6, nv=2), c[1])
    f.klebe(j, streifen(0.075 * g, 0.018 * g), (0, -0.045 * g, 0.02 * s), (0, 0.1, s), ORANGE, bis=1)
    if zeichen: f.klebe(j, schrift(zeichen, 0.03 * g), (0, 0.012 * g, 0), (0, 0.25, s), WEISS if c[0] == NAVY else NAVY, bis=1)
    for x in (-0.055, 0.055) if g < 1.9 else (): f.klebe(j, vieleck(0.0065 * g), (x * g, 0.0, 0), (x * 6, 0.1, s), GRAPHIT, stoff='metall')


def torso(f, hy, b, h, t=1.0, bauch=1.0, c=(WEISS, NAVY, WEISS), belt=True):
    """inner body, belly segments and pelvis: b width, h height, t depth. → chest hull for the plates"""
    f.gelenk('rumpf', 'wurzel', (0, hy + 0.03, 0)).gelenk('pl_brust', 'rumpf', (0, 0, 0)); K = lambda *R: Huelle(*[(r[0] * h, r[1] * t, r[2] * b, None if len(r) < 4 or r[3] is None else r[3] * t) for r in R])
    f.t('rumpf', koerper(K((-0.07, 0.085, 0.115), (0.02, 0.085, 0.105 * bauch), (0.10, 0.072, 0.085 * bauch), (0.18, 0.082, 0.1 * bauch), (0.30, 0.108, 0.158, 0.1), (0.42, 0.112, 0.178, 0.1), (0.50, 0.085, 0.15), (0.545, 0.05, 0.062)), (12, 8, 5), (8, 5, 4)), GRAPHIT, 'gummi')
    for s in (-1, 1): f.t('rumpf', kabel([(0.05 * t, 0.02 * h, s * 0.085 * b * bauch), (0.085 * t, 0.12 * h, s * 0.055 * b * bauch), (0.115 * t, 0.26 * h, s * 0.07 * b), (0.118 * t, 0.36 * h, s * 0.05 * b)], 0.009), ORANGE, 'kunst', bis=1); kolben(f, 'rumpf', (-0.01, -0.01, s * 0.112 * b * bauch), (0.0, 0.215 * h, s * 0.128 * b), 0.0145 * b)
    m = K((0.0, 0.1, 0.112 * bauch), (0.08, 0.092, 0.096 * bauch), (0.16, 0.098, 0.106 * bauch), (0.24, 0.12, 0.13 * bauch))
    for i, (y, q) in enumerate(((0.035, c[0]), (0.092, c[1]), (0.149, c[0]))): f.t('rumpf', schale(m, -52, 52, [(y + 0.006) * h, (y - 0.006) * h, (y + 0.006) * h], [(y + 0.05) * h, (y + 0.042) * h, (y + 0.05) * h], 0.013 + 0.002 * i, 0.006, nu=4, nv=1), q, bis=1)
    f.t('rumpf', schale(m, 142, 218, 0.03 * h, 0.2 * h, 0.016, 0.007, nu=3, nv=2), c[1], bis=1)
    p = Huelle((-0.15, 0.06 * t, 0.05 * b), (-0.09, 0.098 * t, 0.1 * b), (-0.03, 0.112 * t, 0.138 * b * bauch), (0.03, 0.11 * t, 0.132 * b * bauch)); f.t('rumpf', koerper(p, (12, 7, 5), (4, 3, 2)), GRAPHIT, 'gummi')
    f.t('rumpf', schale(p, 0, 359.9, -0.028, 0.02, 0.012, 0.005, nu=16, nv=1), GRAPHIT, 'metall'); f.t('rumpf', schale(p, -34, 34, [-0.05, -0.135, -0.05], [-0.012, -0.004, -0.012], 0.02, 0.009, nu=4, nv=2), c[1]); f.t('rumpf', schale(p, -18, 18, [-0.05, -0.095, -0.05], -0.02, 0.03, 0.007, nu=2, nv=1), c[0], bis=1); f.t('rumpf', schale(p, 150, 210, [-0.06, -0.12, -0.06], [-0.012, 0.0, -0.012], 0.022, 0.008, nu=3, nv=2), c[1])
    if belt: f.t('rumpf', prisma([(-0.03, -0.018), (0.03, -0.018), (0.036, 0.018), (-0.036, 0.018)], 0.02, 0.005, 'zy').ort(0.118 * t + 0.012, 0.0, 0), ORANGE, bis=1)
    return K((0.17, 0.128, 0.132, 0.11), (0.27, 0.158, 0.182, 0.118), (0.37, 0.168, 0.212, 0.122), (0.46, 0.146, 0.206, 0.118), (0.53, 0.095, 0.15, 0.1), (0.57, 0.07, 0.1, 0.08)), m


def brust(f, H, h, c=(WEISS, NAVY, WEISS), mitte=(9, 21), kragen=True, licht=True, dick=1.0):
    """the Trooper's scheme of overlapping plates: two breasts, keel, ribs, back. c = plates, ribs, keel"""
    Y = lambda q: [v * h for v in q]; P = 'pl_brust'
    for s in (-1, 1):
        w = seite(s); L = lambda q: Y(q[::s]); u0, u1 = w(13, 82); f.t(P, schale(H, u0, u1, L([0.315, 0.292, 0.30, 0.34]), L([0.528, 0.534, 0.52, 0.485]), 0.026 * dick, 0.011, nu=4, nv=3), c[0]); u0, u1 = w(24, 88); f.t(P, schale(H, u0, u1, L([0.2, 0.212, 0.235]), L([0.282, 0.288, 0.318]), 0.017 * dick, 0.007, nu=3, nv=2), c[1])
        u0, u1 = w(98, 166); f.t(P, schale(H, u0, u1, L([0.30, 0.25, 0.22]), L([0.485, 0.52, 0.535]), 0.018 * dick, 0.008, nu=3, nv=3), c[0])
    a, b = mitte; f.t(P, schale(H, [-a, -(a + b) / 2, -b], [a, (a + b) / 2, b], Y([0.275, 0.245, 0.275]), Y([0.508, 0.482, 0.508]), 0.034 * dick, 0.012, nu=4, nv=3), c[2])
    if licht: f.t(P, schale(H, -7, 7, 0.40 * h, 0.455 * h, 0.034 * dick + 0.011, 0.004, nu=1, nv=1), GRAPHIT, 'glas', bis=1); f.t(P, schale(H, -5, 5, 0.418 * h, 0.436 * h, 0.034 * dick + 0.012, 0.002, nu=1, nv=1), ROT, licht=True, bis=1)
    if kragen: r = H.ring(0.53 * h); kr = Huelle((0.5 * h, r[1] * 0.98, r[2] * 0.93, r[3]), (0.56 * h, 0.1, 0.12, 0.112), (0.605 * h, 0.105, 0.118, 0.122, -0.012)); f.t(P, beidseitig(schale(kr, 48, 312, Y([0.515, 0.505, 0.505, 0.515]), Y([0.53, 0.585, 0.606, 0.585, 0.53]), 0.014, 0.007, nu=8, nv=2)), c[0])


def hals(f, y0, y1, x=0.0, r=0.045):
    f.t('rumpf', kabel([(x * 0.5, y0, 0), (x * 0.8, (y0 + y1) / 2, 0), (x, y1, 0)], r, (8, 6, 4)), GUMMI, 'gummi')
    for s in (-1, 1): f.t('rumpf', kabel([(-0.03, y0, s * 0.07), (-0.04, y0 + 0.06, s * 0.06), (x - 0.045, y1 + 0.02, s * 0.04)], 0.009), STAHL, 'metall', bis=0)


# ------------------------------------------------------------------------------------------------ Bulwark, 2.10 m: a wall that walks
def bulwark(f):
    H, m = torso(f, 0.985, 1.5, 1.06, 1.35, 1.15); brust(f, H, 1.06, mitte=(16, 26), kragen=False, licht=False, dick=1.3); f.gelenk('kopf', 'rumpf', (0.07, 0.575, 0)); hals(f, 0.5, 0.60, 0.06, 0.06)
    kr = Huelle((0.5, 0.15, 0.24, 0.17), (0.60, 0.15, 0.2, 0.18), (0.68, 0.14, 0.18, 0.18)); f.t('pl_brust', beidseitig(schale(kr, 42, 318, [0.53, 0.52, 0.52, 0.53], [0.56, 0.64, 0.68, 0.64, 0.56], 0.026, 0.011, nu=8, nv=3)), WEISS); f.t('pl_brust', schale(H, -20, 20, 0.40, 0.43, 0.056, 0.006, nu=2, nv=1), ORANGE, bis=1)
    f.klebe('pl_brust', schrift('AEGIS', 0.028), (0.15, 0.49, -0.14), (1, 0.1, -0.5), NAVY); f.klebe('pl_brust', streifen(0.1, 0.02, 5), (0.15, 0.47, 0.15), (1, 0, 0.55), ORANGE, bis=1); f.klebe('pl_brust', schrift('B-02', 0.02), (0.15, 0.36, 0.17), (1, 0, 0.7), NAVY)
    # head: low box, a brow like a visor of a knight, one sensor on top, the slit wide
    k = Huelle((-0.02, 0.07, 0.07, 0.07, 0.01, 0, 3.4), (0.06, 0.10, 0.092, 0.1, 0.006, 0, 3.8), (0.14, 0.108, 0.098, 0.1, 0, 0, 3.8), (0.19, 0.07, 0.075, 0.085, -0.01, 0, 3)); f.t('kopf', koerper(k, (14, 8, 5), (6, 4, 3)), GRAPHIT, 'kunst')
    f.t('kopf', schale(k, -125, 125, [0.12, 0.13, 0.112, 0.13, 0.12], [0.185, 0.178, 0.185], 0.018, 0.008, nu=8, nv=2), WEISS); f.t('kopf', schale(k, -60, 60, [0.0, -0.022, -0.022, 0.0], 0.072, 0.02, 0.008, nu=4, nv=2), WEISS); f.t('kopf', schale(k, 130, 230, 0.0, 0.17, 0.016, 0.007, nu=3, nv=2), NAVY, bis=1); f.t('kopf', schale(k, -88, 88, 0.074, 0.112, 0.006, 0.003, nu=8, nv=1), GUMMI, 'glas'); f.t('kopf', schale(k, -80, 80, 0.087, 0.100, 0.010, 0.002, nu=8, nv=1), VISIER, licht=True)
    f.t('kopf', quader(0.07, 0.04, 0.06, 0.01).ort(0.03, 0.212, 0), NAVY); f.t('kopf', zylinder(0.02, 0.02, 'x', n=(12, 8, 5)).ort(0.072, 0.214, 0), ROT, licht=True); f.t('kopf', quader(0.09, 0.012, 0.03, 0.004).ort(-0.05, 0.20, 0), ORANGE, bis=1)
    # generator on the back, cables to the shield arm
    f.t('rumpf', prisma([(-0.2, 0.12), (0.2, 0.12), (0.23, 0.2), (0.23, 0.46), (0.17, 0.56), (-0.17, 0.56), (-0.23, 0.46), (-0.23, 0.2)], 0.16, 0.022, 'zy', 0.016).ort(-0.24, 0, 0), GRAPHIT, 'kunst'); f.t('rumpf', prisma([(-0.13, 0.3), (0.13, 0.3), (0.15, 0.35), (0.15, 0.48), (0.11, 0.53), (-0.11, 0.53), (-0.15, 0.48), (-0.15, 0.35)], 0.05, 0.014, 'zy', 0.01).ort(-0.325, 0, 0), WEISS)
    for s in (-1, 1): f.t('rumpf', zylinder(0.055, 0.13, 'x', 0.01, (16, 8, 5)).ort(-0.31, 0.21, s * 0.1), STAHL, 'metall'); f.t('rumpf', ring(0.06, 0.014, 0.02, 'x').ort(-0.36, 0.21, s * 0.1), ORANGE, bis=1); f.t('rumpf', zylinder(0.036, 0.012, 'x', n=(12, 8, 5)).ort(-0.374, 0.21, s * 0.1), '5AD0F0', licht=True)
    f.t('rumpf', kabel([(-0.28, 0.2, -0.2), (-0.22, 0.08, -0.33), (-0.02, 0.12, -0.36), (0.08, 0.2, -0.34)], 0.02), GUMMI, 'gummi', bis=1); f.klebe('rumpf', schrift('02', 0.06), (-0.3, 0.42, 0), (-1, 0, 0), NAVY, bis=1)
    for n, s in (('l', -1), ('r', 1)): bein(f, n, s, 0.985, 0.185, 0.43, 0.42, 1.38, 1.45, 1.22, 1.25, nr='02', kol=1.3); arm(f, n, s, 0.515, 0.40, 0.29, 1.3, 1.75, 1.35); schulter(f, n, s, 0.525, 0.40, 1.5, lagen=2 if s < 0 else 1, zeichen='B-02' if s < 0 else '02')
    # carbine for one hand
    f.gelenk('waffe', 'rumpf', (0.28, 0.1, 0.34)); W = 'waffe'; f.t(W, prisma([(-0.1, -0.03), (0.24, -0.03), (0.26, 0.05), (-0.08, 0.075), (-0.12, 0.03)], 0.08, 0.014, eck=0.01), WEISS); f.t(W, prisma([(-0.06, -0.06), (0.2, -0.05), (0.2, 0.0), (-0.06, 0.0)], 0.055, 0.01), GRAPHIT, 'metall'); f.t(W, zylinder(0.03, 0.18, 'x', 0.005, (12, 7, 5)).ort(0.33, 0.015, 0), STAHL, 'metall'); f.t(W, ring(0.037, 0.014, 0.03, 'x').ort(0.39, 0.015, 0), ORANGE, bis=1); f.t(W, prisma([(-0.05, -0.05), (0.0, -0.05), (-0.02, -0.15), (-0.07, -0.145)], 0.035, 0.008), GUMMI, 'gummi'); f.t(W, prisma([(0.06, -0.05), (0.14, -0.05), (0.16, -0.17), (0.08, -0.175)], 0.045, 0.008), NAVY); f.klebe(W, streifen(0.07, 0.02, 4), (0.14, 0.02, 0), (0, 0, 1), ORANGE, bis=1)
    # --- shield: centre of armour, two wings of energy in frames, projectors at the corners, ground anchors
    f.gelenk('schild', 'rumpf', (0.52, -0.08, -0.05)).gelenk('energie', 'schild', (0, 0, 0)); S = 'schild'; P = [(-0.17, -0.90), (0.17, -0.90), (0.23, -0.80), (0.23, 0.70), (0.13, 0.86), (-0.13, 0.86), (-0.23, 0.70), (-0.23, -0.80)]
    f.t(S, prisma(P, 0.055, 0.014, 'zy', 0.014).ort(-0.02, 0, 0), STAHL, 'metall'); f.t(S, prisma([(-0.13, 0.56), (0.13, 0.56), (0.19, 0.6), (0.19, 0.69), (0.11, 0.81), (-0.11, 0.81), (-0.19, 0.69), (-0.19, 0.6)], 0.05, 0.016, 'zy', 0.01).ort(0.02, 0, 0), WEISS); f.t(S, prisma([(-0.19, 0.42), (-0.19, -0.12), (-0.03, -0.26), (0.03, -0.26), (0.19, -0.12), (0.19, 0.42), (0.1, 0.44), (-0.1, 0.44)], 0.055, 0.018, 'zy', 0.012).ort(0.022, 0, 0), WEISS); f.t(S, prisma([(-0.19, -0.18), (-0.19, -0.76), (-0.14, -0.85), (0.14, -0.85), (0.19, -0.76), (0.19, -0.18), (0.03, -0.32), (-0.03, -0.32)], 0.05, 0.016, 'zy', 0.012).ort(0.018, 0, 0), WEISS, wert=0.95)
    f.t(S, quader(0.05, 0.075, 0.40, 0.01).ort(0.0, 0.50, 0), GRAPHIT, 'glas'); f.t(S, quader(0.012, 0.018, 0.34, 0.002).ort(0.026, 0.50, 0), ROT, licht=True); f.t(S, quader(0.05, 0.045, 0.09, 0.01).ort(0.035, 0.89, 0), NAVY); f.t(S, zylinder(0.016, 0.014, 'x', n=(10, 7, 5)).ort(0.064, 0.89, 0), ROT, licht=True)
    f.t(S, prisma([(-0.09, 0.3), (-0.09, 0.05), (0, -0.03), (0.09, 0.05), (0.09, 0.3), (0, 0.36)], 0.03, 0.01, 'zy', 0.008).ort(0.05, 0, 0), NAVY)
    for y in (0.09, 0.15, 0.21):
        for s in (-1, 1): f.t(S, quader(0.014, 0.02, 0.062, 0.004).dreh(rx=s * -32).ort(0.07, y, s * 0.025), ORANGE, bis=1)
    f.klebe(S, streifen(0.32, 0.045, 9), (0.05, -0.72, 0), (1, 0, 0), ORANGE, bis=1); f.klebe(S, schrift('AEGIS', 0.05), (0.05, -0.52, 0), (1, 0, 0), NAVY, bis=1); f.klebe(S, [strich(-0.05, 0.05, 0.04, -0.04, 0.006), strich(-0.03, 0.05, 0.05, -0.02, 0.004), strich(-0.04, -0.01, 0.0, -0.05, 0.004)], (0.05, -0.02, 0.13), (1, 0, 0), STAHL, stoff='metall')
    for s in (-1, 1):
        D = lambda N, d=0.0: N.dreh(ry=-s * 25).ort(-0.03 + d, 0, s * 0.235); Z = s * 0.46
        for y in (-0.80, 0.70): f.t(S, D(quader(0.06, 0.07, 0.44, 0.014).ort(0, y, s * 0.23)), WEISS); f.t(S, D(quader(0.08, 0.13, 0.11, 0.02).ort(0.01, y, Z)), NAVY); f.t(S, D(zylinder(0.03, 0.03, 'x', n=(12, 7, 5)).ort(0.055, y, Z)), '5AD0F0', licht=True)
        f.t(S, D(quader(0.05, 1.42, 0.05, 0.012).ort(0, -0.05, Z)), WEISS); f.t(S, D(quader(0.055, 0.32, 0.055, 0.01).ort(0.002, -0.35, Z)), ORANGE, bis=1); f.t(S, D(quader(0.035, 0.03, 0.42, 0.006).ort(-0.01, -0.05, s * 0.23)), GRAPHIT, 'metall', bis=1); f.t('energie', D(quader(0.016, 1.42, 0.41, 0.003).ort(0, -0.05, s * 0.23)), 'FFFFFF', licht=True)
        f.t(S, prisma([(-0.03, -0.86), (0.03, -0.86), (0.0, -1.02)], 0.05, 0.01, 'zy').ort(-0.04, 0, s * 0.12), HELLGRAU, 'metall')
    f.t(S, quader(0.05, 0.05, 0.2, 0.01).ort(-0.09, 0.12, 0), GRAPHIT, 'metall'); f.t(S, quader(0.05, 0.22, 0.05, 0.01).ort(-0.065, 0.12, -0.09), STAHL, 'metall', bis=1); f.t(S, quader(0.05, 0.22, 0.05, 0.01).ort(-0.065, 0.12, 0.09), STAHL, 'metall', bis=1)


# ------------------------------------------------------------------------------------------------ Engineer, 1.70 m: bent under its tools
def engineer(f):
    H, m = torso(f, 0.80, 0.92, 0.92, 1.0, 1.0, (WEISS, STAHL, WEISS)); f.gelenk('kopf', 'rumpf', (0.10, 0.525, 0)); hals(f, 0.46, 0.545, 0.09, 0.04)
    # one orange plate over chest and shoulders, tool bibs below
    for s in (-1, 1): w = seite(s); u0, u1 = w(4, 84); f.t('pl_brust', schale(H, u0, u1, [0.36, 0.35, 0.37][::s], [0.485, 0.495, 0.46][::s], 0.03, 0.012, nu=4, nv=3), ORANGE); u0, u1 = w(8, 86); f.t('pl_brust', schale(H, u0, u1, [0.19, 0.2, 0.225][::s], [0.335, 0.33, 0.33][::s], 0.02, 0.009, nu=3, nv=3), WEISS); u0, u1 = w(98, 168); f.t('pl_brust', schale(H, u0, u1, 0.22, [0.46, 0.49, 0.5][::s], 0.018, 0.008, nu=3, nv=3), WEISS)
    f.klebe('pl_brust', schrift('E-04', 0.024), (0.1, 0.43, -0.085), (1, 0, -0.5), NAVY, bis=1); f.klebe('pl_brust', streifen(0.09, 0.02, 5), (0.1, 0.30, 0.08), (1, 0, 0.5), ORANGE, bis=1); f.t('pl_brust', schale(H, -62, -40, 0.22, 0.30, 0.03, 0.005, nu=1, nv=1), GRAPHIT, 'glas', bis=1); f.t('pl_brust', schale(H, -58, -44, 0.265, 0.285, 0.032, 0.002, nu=1, nv=1), KERN, licht=True, bis=1)
    for z, x, h in ((-0.10, 0.1, 0.1), (0.05, 0.13, 0.075), (0.115, 0.095, 0.11)): f.t('rumpf', quader(0.055, h, 0.055, 0.009).dreh(ry=-z * 330).ort(x, -0.055, z), NAVY, 'kunst', bis=1)
    f.t('rumpf', kabel([(0.02, -0.02, 0.14), (0.0, -0.14, 0.17), (-0.05, -0.02, 0.145)], 0.01), ORANGE, 'kunst', bis=1)
    # head: three cameras of three sizes on a turret of cables
    k = Huelle((-0.03, 0.05, 0.05), (0.05, 0.075, 0.075, 0.09), (0.12, 0.072, 0.08, 0.095), (0.18, 0.04, 0.05, 0.06)); f.t('kopf', koerper(k, (12, 7, 5), (6, 4, 3)), GRAPHIT, 'kunst'); f.t('kopf', schale(k, 62, 298, 0.03, [0.14, 0.17, 0.17, 0.14], 0.014, 0.007, nu=6, nv=3), WEISS); f.t('kopf', schale(k, -50, 50, 0.142, 0.176, 0.016, 0.006, nu=3, nv=1), ORANGE)
    for x, y, z, r, l in ((0.085, 0.095, -0.03, 0.046, 0.1), (0.08, 0.07, 0.048, 0.03, 0.075), (0.075, 0.03, 0.005, 0.02, 0.09)): f.t('kopf', zylinder(r, l, 'x', 0.006, (16, 9, 6)).ort(x, y, z), STAHL, 'metall'); f.t('kopf', ring(r * 1.1, r * 0.25, 0.018, 'x').ort(x + l / 2, y, z), HELLGRAU, 'metall', bis=1); f.t('kopf', zylinder(r * 0.78, 0.006, 'x', n=(14, 8, 6)).ort(x + l / 2 + 0.002, y, z), ROT, licht=True); f.t('kopf', zylinder(r * 0.3, 0.008, 'x', n=(8, 6, 5)).ort(x + l / 2 + 0.003, y, z), 'FFC0B8', licht=True, bis=1)
    f.t('kopf', prisma([(-0.05, 0.15), (-0.02, 0.15), (-0.06, 0.27), (-0.075, 0.27)], 0.012, 0.004).ort(0, 0, 0.075), STAHL, 'metall', bis=1); f.t('kopf', zylinder(0.012, 0.012, 'y').ort(-0.068, 0.275, 0.075), KERN, licht=True, bis=1)
    for s in (-1, 1): f.t('kopf', zylinder(0.03, 0.02, 'z', 0.005, (12, 7, 5)).ort(-0.02, 0.08, s * 0.095), NAVY, 'metall', bis=1)
    # pack: far too big, heavier on the left; a cable drum on the right
    f.t('rumpf', prisma([(-0.2, 0.08), (0.12, 0.08), (0.15, 0.14), (0.15, 0.5), (0.1, 0.56), (-0.19, 0.6), (-0.25, 0.54), (-0.25, 0.14)], 0.22, 0.022, 'zy', 0.014).ort(-0.25, 0, 0), GRAPHIT, 'kunst'); f.t('rumpf', prisma([(-0.21, 0.36), (-0.03, 0.36), (-0.03, 0.54), (-0.2, 0.56)], 0.06, 0.014, 'zy', 0.01).ort(-0.36, 0, 0), WEISS); f.t('rumpf', prisma([(-0.21, 0.12), (-0.03, 0.12), (-0.03, 0.33), (-0.21, 0.33)], 0.06, 0.014, 'zy', 0.01).ort(-0.36, 0, 0), ORANGE); f.t('rumpf', quader(0.26, 0.035, 0.36, 0.01).ort(-0.25, 0.6, -0.05), ORANGE)
    f.t('rumpf', zylinder(0.085, 0.1, 'z', 0.01, (18, 9, 6)).ort(-0.24, 0.25, 0.21), STAHL, 'metall'); 
    for z in (0.165, 0.265): f.t('rumpf', zylinder(0.115, 0.014, 'z', 0.004, (20, 10, 6)).ort(-0.24, 0.25, z), ORANGE)
    for z in (0.185, 0.205, 0.225, 0.245): f.t('rumpf', ring(0.1, 0.02, 0.017, 'z', (18, 9, 6)).ort(-0.24, 0.25, z), GUMMI, 'gummi', bis=1)
    f.t('rumpf', kabel([(-0.15, 0.3, 0.22), (0.0, 0.26, 0.26), (0.1, 0.1, 0.24), (0.06, -0.05, 0.2)], 0.011), GUMMI, 'gummi', bis=1); f.klebe('rumpf', schrift('E-04', 0.036), (-0.35, 0.46, -0.12), (-1, 0, 0), NAVY, bis=1); f.klebe('rumpf', streifen(0.14, 0.03, 5), (-0.35, 0.155, -0.12), (-1, 0, 0), WEISS)
    for z, l in ((-0.17, 0.2), (-0.12, 0.14), (0.05, 0.17)): f.t('rumpf', zylinder(0.016, l, 'y', 0.003, (8, 6, 4)).ort(-0.27, 0.6 + l / 2, z), HELLGRAU, 'metall', bis=1); f.t('rumpf', quader(0.03, 0.05, 0.05, 0.008).ort(-0.27, 0.62 + l, z), NAVY, 'metall', bis=1)
    # two more arms from the pack: a welder over the right shoulder, a gripper over the left
    for n, s in (('l', -1), ('r', 1)):
        A, B = 'kran_' + n, 'greif_' + n; f.gelenk(A, 'rumpf', (-0.2, 0.55, s * 0.14 - 0.04)).gelenk(B, A, (-0.05, 0.24, s * 0.06)); achse(f, A, 0, 0, 0, 0.032, 0.08); f.t(A, zwischen(quader(0.05, 0.24, 0.045, 0.01), (0, 0, 0), (-0.05, 0.24, s * 0.06)), WEISS); kolben(f, A, (0.04, 0.03, 0), (-0.01, 0.2, s * 0.05), 0.011); achse(f, B, 0, 0, 0, 0.027, 0.07)
        f.t(B, zwischen(quader(0.04, 0.27, 0.036, 0.009), (0.27, 0.035, 0), (0, 0, 0)), STAHL, 'metall'); f.t(B, kabel([(0, 0.03, 0), (0.12, 0.09, 0), (0.26, 0.06, 0)], 0.007), ORANGE, 'kunst', bis=1)
        if s > 0: f.t(B, zylinder(0.024, 0.09, 'x', 0.004, (10, 7, 5), r2=0.012).ort(0.32, 0.035, 0), NAVY, 'metall'); f.t(B, splitter(0.05, 0.01, 3, 5).dreh(rz=90).ort(0.385, 0.035, 0), KERN, licht=True)
        else:
            f.t(B, quader(0.05, 0.05, 0.07, 0.01).ort(0.29, 0.035, 0), NAVY, 'metall')
            for q in (-1, 1): f.t(B, prisma([(0.3, 0.0), (0.33, 0.045), (0.40, 0.035), (0.42, 0.0), (0.385, 0.018), (0.34, 0.02)], 0.02, 0.004).mass(1, q, 1).ort(0, 0.035, 0), HELLGRAU, 'metall')
    for n, s in (('l', -1), ('r', 1)): bein(f, n, s, 0.80, 0.105, 0.355, 0.345, 0.94, 0.98, 0.95, 1.05, (WEISS, STAHL, WEISS), 'E-04'); arm(f, n, s, 0.435, 0.225, 0.25, 0.92, 1.0 if s < 0 else 1.15, 1.0, (STAHL, WEISS)); schulter(f, n, s, 0.44, 0.225, 0.82 if s < 0 else 0.98, (ORANGE if s > 0 else WEISS, STAHL))
    # the repair beam: a tool, not a gun
    f.gelenk('waffe', 'rumpf', (0.22, 0.14, 0.12)); W = 'waffe'; f.t(W, prisma([(-0.07, -0.03), (0.12, -0.035), (0.14, 0.0), (0.12, 0.05), (-0.06, 0.05), (-0.09, 0.01)], 0.075, 0.014, eck=0.01), ORANGE); f.t(W, prisma([(-0.035, -0.03), (0.01, -0.03), (-0.005, -0.125), (-0.05, -0.12)], 0.034, 0.008), GUMMI, 'gummi'); f.t(W, zylinder(0.026, 0.14, 'x', 0.005, (12, 7, 5)).ort(0.19, 0.008, 0), STAHL, 'metall')
    for i in range(3): w = i * 2.094; f.t(W, zwischen(quader(0.014, 0.1, 0.02, 0.003), (0.33, 0.008 + math.cos(w) * 0.026, math.sin(w) * 0.026), (0.24, 0.008 + math.cos(w) * 0.04, math.sin(w) * 0.04)), WEISS, bis=1)
    f.t(W, splitter(0.09, 0.02, 6, 6).dreh(rz=90).ort(0.29, 0.008, 0), KERN, licht=True); f.t(W, zylinder(0.03, 0.09, 'y', 0.006, (12, 7, 5)).ort(0.06, 0.09, 0), '7FE8C0', 'glas'); f.t(W, zylinder(0.033, 0.016, 'y', 0.003, (12, 7, 5)).ort(0.06, 0.135, 0), GRAPHIT, 'metall', bis=1)


# ------------------------------------------------------------------------------------------------ Marksman, 2.05 m: thin, tall, one eye
def marksman(f):
    H, m = torso(f, 1.075, 0.8, 0.96, 0.9, 0.86, (NAVY, STAHL, NAVY)); brust(f, H, 0.96, (NAVY, STAHL, WEISS), mitte=(7, 15), kragen=True, licht=False, dick=0.9); f.gelenk('kopf', 'rumpf', (0.03, 0.565, 0)); hals(f, 0.5, 0.60, 0.02, 0.036)
    f.klebe('pl_brust', schrift('M-11', 0.02), (0.1, 0.44, -0.08), (1, 0, -0.6), WEISS); f.klebe('pl_brust', [strich(-0.02, 0, 0.02, 0, 0.01), strich(-0.02, 0.018, 0.02, 0.018, 0.01)], (0.1, 0.44, 0.085), (1, 0, 0.6), ORANGE, bis=1)
    # head: narrow, drawn back into a point; the whole face is one telescope
    k = Huelle((-0.03, 0.045, 0.04, 0.05), (0.04, 0.062, 0.056, 0.08), (0.11, 0.066, 0.06, 0.12, 0.0, 0, 2.6), (0.17, 0.045, 0.045, 0.13, -0.01), (0.2, 0.02, 0.02, 0.1, -0.03)); f.t('kopf', koerper(k, (12, 7, 5), (7, 4, 3)), GRAPHIT, 'kunst'); f.t('kopf', schale(k, 34, 326, [0.05, 0.02, 0.02, 0.05], [0.165, 0.185, 0.19, 0.185, 0.165], 0.013, 0.006, nu=8, nv=3), NAVY); f.t('kopf', schale(k, -44, 44, [-0.01, -0.03, -0.01], 0.05, 0.013, 0.006, nu=3, nv=1), WEISS)
    f.t('kopf', zylinder(0.043, 0.13, 'x', 0.007, (18, 9, 6)).ort(0.085, 0.108, 0), STAHL, 'metall'); f.t('kopf', ring(0.054, 0.018, 0.045, 'x', (20, 10, 6), 0.006).ort(0.16, 0.108, 0), WEISS); f.t('kopf', zylinder(0.036, 0.01, 'x', n=(18, 9, 6)).ort(0.168, 0.108, 0), VISIER, licht=True); f.t('kopf', zylinder(0.013, 0.014, 'x', n=(8, 6, 5)).ort(0.17, 0.108, 0), 'FFC0B8', licht=True); f.t('kopf', ring(0.049, 0.01, 0.014, 'x').ort(0.105, 0.108, 0), ORANGE, bis=1); f.t('kopf', quader(0.05, 0.022, 0.024, 0.005).ort(0.06, 0.165, 0.02), HELLGRAU, 'metall', bis=0)
    f.t('kopf', prisma([(-0.02, 0.18), (0.0, 0.18), (-0.09, 0.33), (-0.1, 0.33)], 0.01, 0.003).ort(0, 0, -0.05), STAHL, 'metall', bis=1)
    f.t('rumpf', prisma([(-0.07, 0.2), (0.07, 0.2), (0.085, 0.3), (0.06, 0.46), (-0.06, 0.46), (-0.085, 0.3)], 0.07, 0.014, 'zy', 0.01).ort(-0.14, 0, 0), GRAPHIT, 'kunst')
    # cloak of plates: long on the left, short on the right
    f.gelenk('umhang', 'rumpf', (-0.10, 0.5, 0)); M = Huelle((-0.72, 0.1, 0.24, 0.2, 0.0), (-0.4, 0.1, 0.22, 0.15, 0.0), (0.0, 0.08, 0.185, 0.1, 0.03), (0.05, 0.07, 0.15, 0.08, 0.04)); g = lambda a, b, lo, hi, c, d=0.0: f.t('umhang', beidseitig(schale(M, a, b, lo, hi, 0.014, 0.006, nu=3, nv=2, ab=d)), c, 'kunst')
    g(-140, -98, [-0.17, -0.22], [0.03, 0.04], NAVY, 0.02); g(-178, -138, [-0.2, -0.24], 0.04, STAHL, 0.012); g(-146, -100, [-0.43, -0.5, -0.40], [-0.2, -0.17], STAHL); g(-180, -144, [-0.46, -0.52], [-0.21, -0.18], NAVY, 0.008); g(-150, -112, [-0.62, -0.74, -0.66], [-0.45, -0.38], NAVY, 0.004); g(142, 182, [-0.24, -0.19], 0.04, NAVY, 0.02); g(100, 140, [-0.16, -0.12], 0.03, STAHL, 0.012); g(148, 180, [-0.42, -0.34], [-0.22, -0.18], STAHL)
    f.klebe('umhang', schrift('11', 0.075), (-0.05, -0.33, -0.1), (-1, 0, -0.6), WEISS); f.klebe('umhang', [strich(-0.05, 0, 0.05, 0, 0.012)], (-0.05, -0.13, -0.1), (-1, 0, -0.6), ORANGE, bis=1)
    for n, s in (('l', -1), ('r', 1)):
        bein(f, n, s, 1.075, 0.092, 0.485, 0.47, 0.84, 0.86, 1.02, 0.9, (NAVY, STAHL, WEISS), 'M-11'); arm(f, n, s, 0.465, 0.195, 0.30, 0.84, 0.88, 0.95, (STAHL, NAVY)); schulter(f, n, s, 0.47, 0.195, 0.95 if s < 0 else 0.72, (NAVY, STAHL), 2 if s < 0 else 1, zeichen='11' if s < 0 else None)
        F = 'fuss_' + n
        for q in (-1, 1): f.t(F, zwischen(quader(0.022, 0.15, 0.03, 0.006), (-0.075, -0.112, q * 0.085), (-0.02, -0.02, q * 0.04)), STAHL, 'metall', bis=1); f.t(F, prisma([(-0.12, -0.117), (-0.02, -0.117), (-0.05, -0.095), (-0.1, -0.095)], 0.034, 0.005).ort(0, 0, q * 0.092), ORANGE, bis=1)          # foot stabilisers
    # rifle: as long as a man, three coils that load
    f.gelenk('waffe', 'rumpf', (0.2, 0.24, 0.1)); W = 'waffe'
    f.t(W, prisma([(-0.12, -0.03), (0.22, -0.035), (0.26, 0.0), (0.24, 0.055), (-0.08, 0.06), (-0.14, 0.03)], 0.05, 0.01, eck=0.008), GRAPHIT, 'metall'); f.t(W, prisma([(-0.06, 0.01), (0.2, 0.005), (0.3, 0.025), (0.28, 0.07), (0.0, 0.08), (-0.08, 0.05)], 0.066, 0.012, eck=0.008), WEISS); f.t(W, prisma([(-0.12, 0.045), (-0.12, 0.0), (-0.3, -0.045), (-0.4, -0.08), (-0.41, 0.05), (-0.36, 0.06), (-0.3, 0.02), (-0.2, 0.02)], 0.036, 0.009, eck=0.008), NAVY); f.t(W, quader(0.024, 0.15, 0.045, 0.007).ort(-0.418, -0.015, 0), GUMMI, 'gummi')
    f.t(W, prisma([(-0.065, -0.028), (-0.015, -0.028), (-0.035, -0.13), (-0.08, -0.125)], 0.03, 0.008), GUMMI, 'gummi'); f.t(W, prisma([(0.05, -0.03), (0.14, -0.035), (0.15, -0.12), (0.07, -0.115)], 0.036, 0.008), ORANGE)
    f.t(W, zylinder(0.017, 0.86, 'x', 0.002, (10, 7, 4)).ort(0.66, 0.03, 0), STAHL, 'metall'); f.t(W, prisma([(0.3, 0.05), (0.9, 0.052), (0.92, 0.066), (0.3, 0.085)], 0.022, 0.006), NAVY); f.t(W, prisma([(0.26, -0.012), (0.5, 0.0), (0.5, 0.02), (0.26, 0.03)], 0.05, 0.01), NAVY)
    for i, x in enumerate((0.56, 0.69, 0.82)): f.t(W, ring(0.044 - i * 0.004, 0.018, 0.05, 'x', (16, 8, 6), 0.007).ort(x, 0.03, 0), WEISS); f.t(W, ring(0.036 - i * 0.003, 0.012, 0.066, 'x', (14, 8, 5), 0.002).ort(x, 0.03, 0), ROT, licht=True, bis=1)
    f.t(W, prisma([(1.05, -0.002), (1.17, -0.006), (1.2, 0.015), (1.2, 0.045), (1.17, 0.066), (1.05, 0.062)], 0.05, 0.01), GRAPHIT, 'metall'); f.t(W, quader(0.02, 0.075, 0.056, 0.004).ort(1.1, 0.03, 0), ORANGE, bis=1)
    f.t(W, zylinder(0.028, 0.26, 'x', 0.005, (14, 8, 5)).ort(0.06, 0.125, 0), GRAPHIT, 'metall'); f.t(W, ring(0.034, 0.01, 0.03, 'x').ort(0.19, 0.125, 0), ORANGE, bis=1); f.t(W, zylinder(0.024, 0.008, 'x', n=(12, 8, 5)).ort(0.192, 0.125, 0), ROT, licht=True); f.t(W, quader(0.05, 0.04, 0.03, 0.006).ort(0.06, 0.09, 0), STAHL, 'metall', bis=1)
    for s in (-1, 1): f.t(W, zwischen(quader(0.012, 0.2, 0.014, 0.003), (0.34, -0.03, s * 0.026), (0.52, 0.0, s * 0.02)), HELLGRAU, 'metall', bis=1); f.klebe(W, schrift('M-11', 0.02), (0.12, 0.045, 0), (0, 0, s), NAVY)


# ------------------------------------------------------------------------------------------------ Breacher, 2.30 m: leans into it, one arm is a gun
def breacher(f):
    H, m = torso(f, 1.02, 1.72, 1.16, 1.5, 1.05); brust(f, H, 1.16, mitte=(14, 24), kragen=False, licht=False, dick=1.5); f.gelenk('kopf', 'rumpf', (0.17, 0.565, 0)); hals(f, 0.5, 0.58, 0.14, 0.07)
    kr = Huelle((0.52, 0.2, 0.3, 0.2), (0.66, 0.18, 0.27, 0.22), (0.78, 0.13, 0.2, 0.22, -0.04)); f.t('pl_brust', beidseitig(schale(kr, 50, 310, [0.56, 0.55, 0.55, 0.56], [0.60, 0.72, 0.78, 0.78, 0.72, 0.60], 0.032, 0.013, nu=9, nv=3)), WEISS); f.t('pl_brust', schale(H, -26, 26, [0.35, 0.33, 0.35], [0.40, 0.385, 0.40], 0.066, 0.008, nu=3, nv=1), ORANGE, bis=1)
    for y in (0.42, 0.45, 0.48): f.t('pl_brust', schale(H, -16, 16, y, y + 0.014, 0.056, 0.003, nu=2, nv=1), GRAPHIT, 'metall', bis=1)
    f.klebe('pl_brust', schrift('BR-9', 0.036), (0.2, 0.50, -0.2), (1, 0, -0.6), NAVY, bis=1); f.klebe('pl_brust', streifen(0.14, 0.03, 6), (0.2, 0.48, 0.2), (1, 0, 0.6), ORANGE, bis=1); f.klebe('pl_brust', [strich(-0.05, 0.02, 0.04, -0.02, 0.006), strich(-0.02, 0.03, 0.05, 0.0, 0.004)], (0.2, 0.31, -0.18), (1, 0, -0.6), STAHL, stoff='metall')
    # head: a rammed-in wedge, brow over a narrow slit
    k = Huelle((-0.03, 0.07, 0.07, 0.08, 0.01, 0, 3), (0.05, 0.11, 0.095, 0.1, 0.01, 0, 3), (0.12, 0.12, 0.1, 0.1, 0, 0, 3), (0.17, 0.07, 0.07, 0.09, -0.02, 0, 3)); f.t('kopf', koerper(k, (14, 8, 5), (6, 4, 3)), GRAPHIT, 'kunst'); f.t('kopf', schale(k, -115, 115, [0.098, 0.105, 0.086, 0.105, 0.098], [0.165, 0.158, 0.165], 0.022, 0.009, nu=8, nv=2), WEISS); f.t('kopf', schale(k, -50, 50, [0.09, 0.08, 0.09], 0.115, 0.036, 0.01, nu=4, nv=1), NAVY); f.t('kopf', schale(k, -70, 70, [0.0, -0.03, 0.0], [0.045, 0.036, 0.045], 0.024, 0.009, nu=5, nv=1), WEISS); f.t('kopf', schale(k, -78, 78, 0.048, 0.08, 0.006, 0.003, nu=7, nv=1), GUMMI, 'glas'); f.t('kopf', schale(k, -66, 66, [0.062, 0.056, 0.062], [0.073, 0.07, 0.073], 0.012, 0.002, nu=6, nv=1), VISIER, licht=True)
    # two pressure tanks, thick hoses to the arm
    for s, r in ((-1, 0.105), (1, 0.09)):
        f.t('rumpf', koerper(Huelle((0.14, 0.03, 0.03), (0.2, r, r), (0.62, r, r), (0.70, 0.03, 0.03)), (16, 9, 6), (6, 4, 4)).ort(-0.32, 0, s * 0.14), ORANGE if s < 0 else WEISS); f.t('rumpf', zylinder(0.025, 0.07, 'y', 0.005, (10, 6, 4)).ort(-0.32, 0.72, s * 0.14), STAHL, 'metall'); f.t('rumpf', zylinder(0.036, 0.016, 'y', 0.004, (10, 6, 4)).ort(-0.32, 0.75, s * 0.14), ROT, bis=1)
        for y in (0.27, 0.53): f.t('rumpf', ring(r + 0.012, 0.018, 0.035, 'y', (18, 10, 6), 0.004).ort(-0.32, y, s * 0.14), GRAPHIT, 'metall', bis=1)
        f.klebe('rumpf', streifen(0.12, 0.035, 4), (-0.32, 0.4, s * 0.14), (-1, 0, 0), NAVY if s < 0 else ORANGE, bis=1)
    f.t('rumpf', prisma([(-0.24, 0.16), (0.24, 0.16), (0.27, 0.3), (0.24, 0.56), (-0.24, 0.56), (-0.27, 0.3)], 0.12, 0.02, 'zy', 0.014).ort(-0.2, 0, 0), GRAPHIT, 'kunst')
    f.t('rumpf', kabel([(-0.32, 0.74, 0.14), (-0.22, 0.84, 0.28), (-0.06, 0.74, 0.40), (-0.02, 0.56, 0.46)], 0.026), GUMMI, 'gummi', bis=1); f.t('rumpf', kabel([(-0.34, 0.16, 0.1), (-0.3, 0.02, 0.2), (-0.12, 0.02, 0.3)], 0.022), GUMMI, 'gummi', bis=1); f.t('rumpf', kabel([(-0.32, 0.74, -0.14), (-0.2, 0.82, -0.24), (-0.05, 0.72, -0.34)], 0.02), ORANGE, 'kunst', bis=1)
    for n, s in (('l', -1), ('r', 1)):
        bein(f, n, s, 1.02, 0.2, 0.445, 0.425, 1.62, 1.68, 1.35, 1.2, nr='BR-9', kol=1.5); arm(f, n, s, 0.56, 0.475, 0.32, 1.65, 2.0, 1.6, faust=s < 0); g = 1.95; w = seite(s)
        # shoulders in two halves: the upper one swings open before the attack
        j = 'pl_l' if s < 0 else 'schulter_r'; schulter(f, n, s, 0.585, 0.475, g, lagen=1, zeichen='BR-9' if s < 0 else '9'); Kp = 'deckel_' + n; f.gelenk(Kp, j, (-0.02, 0.12, -s * 0.10)); h = Huelle((-0.13 * g, 0.082 * g, 0.074 * g), (-0.05 * g, 0.092 * g, 0.082 * g), (0.03 * g, 0.086 * g, 0.074 * g), (0.078 * g, 0.05 * g, 0.046 * g, None, 0, -s * 0.03)); u0, u1 = w(22, 158); f.t(Kp, schale(h, u0, u1, [0.0, -0.03, 0.0], 0.074 * g, 0.066, 0.013, nu=5, nv=2).ort(0.02, -0.12, s * 0.10), NAVY); f.t(j, schale(h, u0 + s * 6, u1 - s * 6 if s > 0 else u1 + 6, 0.02, 0.12, 0.04, 0.003, nu=3, nv=1), KERN, licht=True, bis=1)
        for q in (-1, 1): f.t('fuss_' + n, prisma([(-0.13, -0.15), (0.13, -0.15), (0.1, -0.07), (-0.1, -0.07)], 0.03, 0.008).ort(0, 0, q * 0.105), ORANGE if q == s else NAVY); 
        f.t('fuss_' + n, prisma([(-0.24, -0.155), (-0.15, -0.155), (-0.14, -0.05), (-0.18, -0.06)], 0.17, 0.012), STAHL, 'metall')          # brake plate
    # --- right forearm: three barrels of three sizes, a drum below
    U = 'unterarm_r'; f.t(U, koerper(Huelle((-0.2, 0.1, 0.1, None, 0, 0, 3), (-0.06, 0.12, 0.115, None, 0, 0, 3), (0.06, 0.09, 0.09, None, 0, 0, 3)), (12, 7, 5), (4, 3, 2)), GRAPHIT, 'gummi'); c = Huelle((-0.34, 0.125, 0.12, None, 0, 0, 3), (-0.15, 0.14, 0.135, None, 0, 0, 3), (0.04, 0.11, 0.105, None, 0, 0, 3)); f.t(U, schale(c, 20, 165, [-0.31, -0.34, -0.31], [0.0, 0.05, 0.0], 0.026, 0.012, nu=5, nv=3), WEISS); f.t(U, schale(c, 190, 350, -0.3, -0.04, 0.022, 0.011, nu=5, nv=2), NAVY)
    f.klebe(U, schrift('BR-9', 0.05), (0, -0.14, 0), (0, 0, 1), NAVY, hoch=(1, 0, 0), bis=1); f.klebe(U, streifen(0.16, 0.03, 5), (0, -0.27, 0), (0.1, 0, 1), ORANGE, bis=1)
    f.gelenk('waffe', U, (0, -0.30, 0)); W = 'waffe'; f.t(W, zylinder(0.13, 0.07, 'y', 0.012, (18, 10, 6)).ort(0, -0.02, 0), STAHL, 'metall'); f.t(W, ring(0.142, 0.02, 0.03, 'y', (20, 10, 6)).ort(0, 0.02, 0), ORANGE)
    for x, z, r, l in ((0.05, -0.035, 0.058, 0.38), (-0.045, -0.055, 0.042, 0.33), (0.0, 0.065, 0.034, 0.42)): f.t(W, zylinder(r, l, 'y', 0.006, (14, 8, 5)).ort(x, -0.03 - l / 2, z), GRAPHIT, 'metall'); f.t(W, ring(r * 1.25, r * 0.5, 0.06, 'y', (14, 8, 5), 0.006).ort(x, -0.03 - l, z), WEISS if r > 0.05 else ORANGE); f.t(W, zylinder(r * 0.62, 0.008, 'y', n=(10, 7, 5)).ort(x, -0.058 - l, z), '05070B', 'gummi', bis=1)
    f.t(W, zylinder(0.105, 0.13, 'z', 0.014, (18, 9, 6)).ort(-0.17, 0.03, 0), NAVY, 'metall'); f.t(W, ring(0.11, 0.03, 0.03, 'z', (18, 9, 6)).ort(-0.17, 0.03, 0.055), ORANGE, bis=1); f.t(W, zylinder(0.035, 0.15, 'z', 0.006, (10, 6, 4)).ort(-0.17, 0.03, 0), HELLGRAU, 'metall', bis=1)
    f.gelenk('rippen', W, (0.125, 0.12, 0))
    for y in (-0.09, -0.03, 0.03, 0.09): f.t('rippen', quader(0.06, 0.026, 0.15, 0.006).ort(0, y, 0), 'FFFFFF', licht=True)
    f.t(U, quader(0.05, 0.3, 0.12, 0.01).ort(0.115, -0.18, 0), STAHL, 'metall', bis=1)


# ------------------------------------------------------------------------------------------------ Commander, 2.00 m: upright, coat, three eyes
def commander(f):
    H, m = torso(f, 0.99, 1.0, 1.04, 0.98, 0.95, (NAVY, GRAPHIT, NAVY)); brust(f, H, 1.04, (WEISS, NAVY, WEISS), mitte=(6, 14), kragen=False, licht=False); f.gelenk('kopf', 'rumpf', (0.012, 0.625, 0)); hals(f, 0.54, 0.65, 0.01, 0.042)
    kr = Huelle((0.51, 0.105, 0.17, 0.12), (0.6, 0.12, 0.145, 0.14), (0.75, 0.15, 0.165, 0.19, -0.01)); f.t('pl_brust', beidseitig(schale(kr, 40, 320, [0.55, 0.53, 0.52, 0.53, 0.55], [0.62, 0.69, 0.755, 0.765, 0.755, 0.69, 0.62], 0.015, 0.007, nu=10, nv=4)), NAVY); f.t('pl_brust', beidseitig(schale(kr, 38, 322, [0.615, 0.68, 0.745, 0.755, 0.745, 0.68, 0.615], [0.63, 0.70, 0.765, 0.775, 0.765, 0.70, 0.63], 0.02, 0.003, nu=10, nv=1)), GOLD, 'metall', bis=1)
    for i in range(3): f.t('pl_brust', schale(H, -58 + i * 13, -49 + i * 13, 0.455, 0.505, 0.034, 0.003, nu=1, nv=1), GOLD, 'metall', bis=1)
    for y in (0.37, 0.41): f.t('pl_brust', schale(H, 24, 66, [y, y + 0.012], [y + 0.012, y + 0.024], 0.031, 0.002, nu=3, nv=1), GOLD, 'metall', bis=1)
    f.t('pl_brust', schale(H, -3, 3, 0.29, 0.47, 0.042, 0.004, nu=1, nv=2), GOLD, 'metall', bis=1); f.klebe('pl_brust', schrift('AEGIS', 0.02), (0.1, 0.485, 0.09), (1, 0.1, 0.5), NAVY); f.t('pl_brust', kabel([(0.13, 0.52, -0.13), (0.185, 0.44, -0.07), (0.19, 0.42, 0.0), (0.18, 0.46, 0.06)], 0.006), GOLD, 'metall', bis=1)
    # head: a long smooth helmet, three vertical red sensors
    k = Huelle((-0.03, 0.045, 0.045, 0.05, 0.01), (0.03, 0.075, 0.06, 0.075, 0.008), (0.10, 0.092, 0.075, 0.095), (0.17, 0.088, 0.075, 0.1, -0.004), (0.23, 0.05, 0.05, 0.075, -0.016), (0.25, 0.02, 0.02, 0.04, -0.02)); f.t('kopf', koerper(k, (14, 8, 5), (7, 5, 3)), GRAPHIT, 'kunst')
    f.t('kopf', schale(k, 32, 328, [0.05, 0.02, 0.0, 0.02, 0.05], [0.2, 0.235, 0.235, 0.2], 0.013, 0.006, nu=10, nv=4), NAVY); f.t('kopf', schale(k, -28, 28, [0.18, 0.165, 0.18], [0.236, 0.243, 0.236], 0.016, 0.006, nu=3, nv=2), WEISS); f.t('kopf', schale(k, -30, 30, [-0.005, -0.028, -0.005], [0.04, 0.03, 0.04], 0.014, 0.006, nu=3, nv=1), WEISS); f.t('kopf', schale(k, -27, 27, 0.04, [0.172, 0.16, 0.172], 0.004, 0.003, nu=4, nv=3), GUMMI, 'glas')
    for u, a, b in ((-17, 0.07, 0.15), (0, 0.055, 0.155), (17, 0.07, 0.15)): f.t('kopf', schale(k, u - 4, u + 4, a, b, 0.009, 0.002, nu=1, nv=2), VISIER, licht=True)
    f.t('kopf', prisma([(-0.1, 0.16), (0.03, 0.235), (-0.02, 0.262), (-0.13, 0.235)], 0.014, 0.004), GOLD, 'metall', bis=1)
    f.t('rumpf', prisma([(-0.08, 0.24), (0.08, 0.24), (0.1, 0.34), (0.08, 0.5), (-0.08, 0.5), (-0.1, 0.34)], 0.07, 0.014, 'zy', 0.01).ort(-0.15, 0, 0), GRAPHIT, 'kunst'); f.t('rumpf', zylinder(0.01, 0.36, 'y', 0, (8, 5, 4)).ort(-0.17, 0.66, -0.07), STAHL, 'metall', bis=1); f.t('rumpf', zylinder(0.01, 0.26, 'y', 0, (8, 5, 4)).ort(-0.17, 0.61, -0.04), STAHL, 'metall', bis=1); f.t('rumpf', zylinder(0.014, 0.014, 'y').ort(-0.17, 0.85, -0.07), ROT, licht=True, bis=1)
    # coat: segments from the belt to the knees, long and closed on the left, open on the right
    f.gelenk('umhang', 'rumpf', (-0.02, 0.0, 0)); M = Huelle((-0.52, 0.17, 0.25, 0.23), (-0.25, 0.145, 0.20, 0.17), (0.02, 0.118, 0.148, 0.118)); g = lambda a, b, lo, hi, c, d=0.0: f.t('umhang', beidseitig(schale(M, a, b, lo, hi, 0.013, 0.006, nu=max(1, round(abs(b - a) / 24)), nv=2, ab=d)), c, 'kunst')
    for i, (a, b, l) in enumerate(((-62, -30, 0.40), (-100, -64, 0.52), (-140, -102, 0.50), (-178, -142, 0.52), (146, 180, 0.46), (106, 143, 0.36))): g(a, b, -0.17, 0.015, NAVY, 0.012); g(a + 1.5, b - 1.5, [-min(l, 0.345), -min(l, 0.36)], -0.18, STAHL if i % 2 else NAVY, 0.004); (l > 0.4) and g(a + 1, b - 1, [-l, -l + 0.03] if i % 2 else [-l + 0.03, -l], -0.37, NAVY); f.t('umhang', schale(M, a + 1, b - 1, -l + 0.032, -l + 0.044, 0.018, 0.002, nu=2, nv=1), GOLD, 'metall', bis=1)
    for n, s in (('l', -1), ('r', 1)): bein(f, n, s, 0.99, 0.11, 0.45, 0.42, 1.0, 1.02, 1.03, 1.0, (NAVY, GRAPHIT, NAVY), None); arm(f, n, s, 0.51, 0.255, 0.285, 1.0, 1.55 if s < 0 else 1.0, 1.0, (GRAPHIT, NAVY)); schulter(f, n, s, 0.515, 0.255, 1.35 if s < 0 else 0.95, (NAVY, WEISS), 2 if s < 0 else 1, zeichen='C-01' if s < 0 else None); j = 'pl_l' if s < 0 else 'schulter_r'; gg = 1.35 if s < 0 else 0.95; w = seite(s); u0, u1 = w(-26, 206); f.t(j, schale(Huelle((-0.09 * gg, 0.094 * gg, 0.084 * gg), (-0.05 * gg, 0.094 * gg, 0.084 * gg)), u0, u1, [-0.045 * gg, -0.086 * gg, -0.105 * gg, -0.086 * gg, -0.045 * gg], [-0.033 * gg, -0.074 * gg, -0.092 * gg, -0.074 * gg, -0.033 * gg], 0.022 * gg, 0.002, nu=8, nv=1), GOLD, 'metall', bis=1)
    # the command forearm and what it shows
    f.t('unterarm_l', prisma([(-0.05, -0.21), (0.05, -0.21), (0.06, -0.07), (-0.06, -0.07)], 0.026, 0.008, 'xy', 0.008).ort(0, 0, -0.1), GRAPHIT, 'glas'); f.t('unterarm_l', quader(0.075, 0.1, 0.006, 0.002).ort(0, -0.14, -0.115), HOLO, licht=True, bis=1); f.t('unterarm_l', zylinder(0.02, 0.02, 'x').ort(0.09, -0.12, 0), KERN, licht=True, bis=1)
    f.gelenk('holo', 'unterarm_l', (0.15, -0.13, -0.02))
    for y in np.linspace(-0.12, 0.12, 5): f.t('holo', quader(0.004, 0.004, 0.32, 0).ort(0.07, y, 0), HOLO, licht=True)
    for z in np.linspace(-0.16, 0.16, 5): f.t('holo', quader(0.004, 0.24, 0.004, 0).ort(0.07, 0, z), HOLO, licht=True)
    for i, (y, z, r) in enumerate(((0.05, -0.08, 0.018), (-0.03, 0.05, 0.022), (0.07, 0.1, 0.014), (-0.08, -0.05, 0.014))): f.t('holo', zylinder(r, 0.008, 'x', n=(8, 6, 5)).ort(0.075, y, z), 'FFE0C0', licht=True)
    # pistol; the little drone that keeps the squad in view
    f.gelenk('waffe', 'rumpf', (0.1, 0.02, 0.26)); W = 'waffe'; f.t(W, prisma([(-0.06, 0.0), (0.2, 0.0), (0.22, 0.02), (0.2, 0.055), (-0.05, 0.06), (-0.07, 0.03)], 0.042, 0.009, eck=0.006), WEISS); f.t(W, prisma([(-0.03, -0.018), (0.18, -0.016), (0.18, 0.012), (-0.03, 0.012)], 0.036, 0.006), GRAPHIT, 'metall'); f.t(W, prisma([(-0.05, 0.0), (0.0, 0.0), (-0.02, -0.11), (-0.065, -0.105)], 0.03, 0.007), NAVY); f.t(W, zylinder(0.012, 0.06, 'x', n=(8, 6, 4)).ort(0.24, 0.03, 0), STAHL, 'metall'); f.t(W, quader(0.05, 0.008, 0.044, 0.002).ort(0.1, 0.04, 0), ROT, licht=True, bis=1)
    f.gelenk('drohne', 'rumpf', (-0.1, 0.83, -0.42)); D = 'drohne'; f.t(D, koerper(Huelle((-0.045, 0.03, 0.03), (0.0, 0.07, 0.065), (0.045, 0.035, 0.035)), (12, 8, 5), (5, 3, 3)), NAVY); f.t(D, ring(0.105, 0.014, 0.022, 'y', (18, 10, 7)), WEISS); f.t(D, zylinder(0.026, 0.02, 'x', n=(12, 8, 5)).ort(0.07, 0.0, 0), ROT, licht=True)
    for i in range(3): w = i * 2.094 + 1; f.t(D, quader(0.06, 0.01, 0.02, 0.003).dreh(ry=-math.degrees(w)).ort(math.cos(w) * 0.08, 0, math.sin(w) * 0.08), GOLD, 'metall', bis=1)


# ------------------------------------------------------------------------------------------------ Warden, 2.70 m: a generator with legs
def warden(f):
    H, m = torso(f, 0.95, 2.35, 1.55, 1.85, 1.1); f.gelenk('kopf', 'rumpf', (0.17, 0.87, 0)); hals(f, 0.78, 0.9, 0.15, 0.06); P = 'pl_brust'
    for s in (-1, 1):
        w = seite(s); L = lambda q: q[::s]
        for i, (a, b, y0, y1, d) in enumerate(((16, 84, 0.68, 0.845, 0.05), (24, 88, 0.50, 0.70, 0.038), (22, 80, 0.345, 0.52, 0.026))): u0, u1 = w(a, b); f.t(P, schale(H, u0, u1, L([y0, y0 - 0.02, y0 + 0.02]), L([y1, y1 + 0.01, y1 - 0.05]), d, 0.015, nu=4, nv=2), WEISS, wert=1 - i * 0.03)          # big plates that overlap like tiles
        u0, u1 = w(96, 150); f.t(P, schale(H, u0, u1, 0.4, L([0.74, 0.80]), 0.03, 0.013, nu=2, nv=3), WEISS); f.t('rumpf', kabel([(0.12, 0.2, s * 0.2), (0.24, 0.36, s * 0.16), (0.33, 0.48, s * 0.12)], 0.022), '5AD0F0' if False else GUMMI, 'gummi', bis=1); f.t('rumpf', kabel([(0.02, 0.1, s * 0.27), (0.17, 0.3, s * 0.3), (0.2, 0.5, s * 0.32)], 0.024), ORANGE, 'kunst', bis=1)
    # reactor in the chest
    y = 0.62; x = H.p(0, y)[0]; f.t(P, ring(0.135, 0.04, 0.1, 'x', (22, 12, 8), 0.012).ort(x + 0.02, y, 0), HELLGRAU, 'metall'); f.t(P, ring(0.15, 0.024, 0.05, 'x', (22, 12, 8), 0.007).ort(x + 0.005, y, 0), ORANGE, bis=1); f.t(P, zylinder(0.095, 0.02, 'x', n=(18, 10, 7)).ort(x + 0.03, y, 0), '5AD0F0', licht=True); f.t(P, zylinder(0.045, 0.03, 'x', n=(12, 8, 6)).ort(x + 0.035, y, 0), 'E8FBFF', licht=True)
    for i in range(3): w = i * 2.094; f.t(P, quader(0.02, 0.1, 0.016, 0.004).dreh(rx=i * 120).ort(x + 0.05, y + math.cos(w) * 0.05, math.sin(w) * 0.05), GRAPHIT, 'metall', bis=1)
    f.t(P, schale(H, -14, 14, [0.36, 0.33, 0.36], 0.47, 0.05, 0.012, nu=2, nv=2), NAVY); f.klebe(P, schrift('W-03', 0.055), (0.2, 0.75, -0.26), (1, 0, -0.6), NAVY, bis=1); f.klebe(P, schrift('AEGIS', 0.032), (0.2, 0.765, 0.21), (1, 0, 0.6), NAVY, bis=1); f.klebe(P, streifen(0.2, 0.034, 7), (0.2, 0.59, 0.33), (1, 0, 0.8), ORANGE, bis=1); f.klebe(P, [strich(-0.06, 0.03, 0.05, -0.02, 0.007), strich(-0.02, 0.04, 0.06, 0.0, 0.005)], (0.2, 0.42, -0.28), (1, 0, -0.7), STAHL, stoff='metall')
    # a tiny head between the shoulders
    k = Huelle((-0.02, 0.045, 0.05, 0.05), (0.03, 0.07, 0.066, 0.065, 0, 0, 3), (0.08, 0.072, 0.066, 0.07, 0, 0, 3), (0.115, 0.045, 0.045, 0.05)); f.t('kopf', koerper(k, (12, 7, 5), (5, 4, 3)), GRAPHIT, 'kunst'); f.t('kopf', schale(k, -120, 120, 0.072, 0.112, 0.013, 0.006, nu=8, nv=1), WEISS); f.t('kopf', schale(k, -56, 56, [0.0, -0.015, 0.0], 0.032, 0.013, 0.006, nu=4, nv=1), WEISS); f.t('kopf', schale(k, -60, 60, 0.042, 0.062, 0.006, 0.002, nu=5, nv=1), VISIER, licht=True); f.t('kopf', quader(0.05, 0.012, 0.02, 0.004).ort(0, 0.13, 0), ORANGE, bis=1)
    kr = Huelle((0.80, 0.2, 0.36, 0.24), (0.95, 0.17, 0.27, 0.26), (1.04, 0.13, 0.22, 0.26)); f.t(P, beidseitig(schale(kr, 48, 312, [0.84, 0.82, 0.82, 0.84], [0.86, 0.96, 1.03, 1.03, 0.96, 0.86], 0.036, 0.014, nu=9, nv=3)), WEISS)
    # back: the suppressor with its cold core – the weak spot – and four projectors folded like wings
    f.t('rumpf', prisma([(-0.26, 0.22), (0.26, 0.22), (0.32, 0.34), (0.32, 0.72), (0.22, 0.84), (-0.22, 0.84), (-0.32, 0.72), (-0.32, 0.34)], 0.18, 0.026, 'zy', 0.02).ort(-0.30, 0, 0), GRAPHIT, 'kunst'); f.t('rumpf', ring(0.19, 0.045, 0.1, 'x', (24, 12, 8), 0.014).ort(-0.41, 0.54, 0), WEISS); f.t('rumpf', ring(0.205, 0.024, 0.03, 'x', (24, 12, 8), 0.005).ort(-0.39, 0.54, 0), ORANGE, bis=1)
    f.gelenk('generator', 'rumpf', (-0.42, 0.54, 0)); f.t('generator', koerper(Huelle((-0.13, 0.03, 0.03), (0.0, 0.09, 0.13), (0.13, 0.03, 0.03)), (14, 8, 6), (6, 4, 3)), '5AD0F0', licht=True); f.t('rumpf', kabel([(-0.38, 0.36, 0.12), (-0.32, 0.18, 0.22), (-0.12, 0.12, 0.3)], 0.03), GUMMI, 'gummi', bis=1); f.t('rumpf', kabel([(-0.38, 0.36, -0.12), (-0.32, 0.18, -0.22), (-0.12, 0.12, -0.3)], 0.03), GUMMI, 'gummi', bis=1)
    for i, (sy, sz) in enumerate(((1, -1), (1, 1), (-1, -1), (-1, 1))):
        F = 'fluegel%d' % i; f.gelenk(F, 'rumpf', (-0.40, 0.54 + sy * 0.20, sz * 0.24)); f.t(F, zylinder(0.055, 0.1, 'x', 0.01, (14, 8, 5)), STAHL, 'metall'); f.t(F, ring(0.062, 0.014, 0.03, 'x').ort(-0.03, 0, 0), ORANGE, bis=1)          # built pointing up; aegisfigur.js folds and unfolds them
        N = [(-0.075, 0.03), (0.075, 0.03), (0.12, 0.2), (0.12, 0.62), (0.05, 0.76), (-0.05, 0.76), (-0.12, 0.62), (-0.12, 0.2)]; f.t(F, prisma(N, 0.05, 0.014, 'zy', 0.012).ort(-0.05, 0, 0), WEISS); f.t(F, prisma([(-0.06, 0.24), (0.06, 0.24), (0.075, 0.32), (0.075, 0.58), (0.03, 0.68), (-0.03, 0.68), (-0.075, 0.58), (-0.075, 0.32)], 0.03, 0.008, 'zy').ort(-0.07, 0, 0), NAVY); f.t(F, prisma([(-0.012, 0.28), (0.012, 0.28), (0.018, 0.6), (0.0, 0.64), (-0.018, 0.6)], 0.012, 0.002, 'zy').ort(-0.088, 0, 0), '5AD0F0', licht=True); f.t(F, prisma([(-0.02, 0.66), (0.02, 0.66), (0.03, 0.72), (0.0, 0.79), (-0.03, 0.72)], 0.06, 0.008, 'zy').ort(-0.05, 0, 0), '5AD0F0', licht=True, bis=1); f.klebe(F, streifen(0.1, 0.03, 4), (0, 0.17, 0), (1, 0, 0), ORANGE)
    for n, s in (('l', -1), ('r', 1)):
        bein(f, n, s, 0.95, 0.255, 0.40, 0.38, 2.0, 2.0, 1.48, 1.25, nr='W-03', kol=1.6); arm(f, n, s, 0.76, 0.60, 0.36, 1.75, 2.1, 1.7); schulter(f, n, s, 0.79, 0.60, 2.15, lagen=2, zeichen='W-03' if s < 0 else '03')
        f.t('fuss_' + n, ring(0.15, 0.03, 0.05, 'y', (18, 10, 7), 0.008).ort(0.02, -0.14, 0), '5AD0F0' if False else ORANGE, bis=1)          # magnet ring
    f.gelenk('waffe', 'rumpf', (0.45, 0.2, 0.55)); W = 'waffe'; f.t(W, prisma([(-0.14, -0.05), (0.28, -0.05), (0.32, 0.0), (0.28, 0.1), (-0.1, 0.11), (-0.17, 0.04)], 0.13, 0.02, eck=0.014), WEISS); f.t(W, prisma([(-0.1, -0.09), (0.24, -0.09), (0.24, -0.02), (-0.1, -0.02)], 0.09, 0.014), GRAPHIT, 'metall'); f.t(W, zylinder(0.055, 0.22, 'x', 0.008, (14, 8, 5)).ort(0.4, 0.025, 0), STAHL, 'metall'); f.t(W, ring(0.07, 0.03, 0.06, 'x', (14, 8, 5), 0.008).ort(0.49, 0.025, 0), ORANGE); f.t(W, zylinder(0.034, 0.01, 'x', n=(12, 8, 5)).ort(0.505, 0.025, 0), '5AD0F0', licht=True); f.t(W, prisma([(-0.07, -0.08), (0.0, -0.08), (-0.03, -0.24), (-0.1, -0.23)], 0.05, 0.01), GUMMI, 'gummi'); f.klebe(W, schrift('W-03', 0.04), (0.08, 0.03, 0), (0, 0, 1), NAVY, bis=1)
