"""Goliath, AEGIS Siege Platform 01. Built at the size of a man and written three times as large (5.5 m), so that joints,
pistons and bevels of the kit fit. Three states: the parts sch_r, schild_a, pl_brust, kopf_licht … come off (aegisfigur.js switches them)."""
from teile import *
from aegis import WEISS, NAVY, GRAPHIT, STAHL, HELLGRAU, ORANGE, ROT, KERN, GUMMI, spiegelnd, achse, kolben


def bolzen(f, j, orte, richtung, r=0.007, **k):
    for o in orte: f.klebe(j, vieleck(r), o, richtung, GRAPHIT, stoff='metall', **k)


def goliath(f):
    f.massstab = 3.0
    f.gelenk('becken', 'wurzel', (0, 0.73, 0)).gelenk('rumpf', 'becken', (0, 0.09, 0)).gelenk('kopf', 'rumpf', (0.265, 0.615, 0)).gelenk('kopf_licht', 'kopf', (0, 0, 0)).gelenk('pl_brust', 'rumpf', (0, 0, 0)).gelenk('riss_rumpf', 'rumpf', (0, 0, 0)).gelenk('glut_rumpf', 'rumpf', (0, 0, 0)).gelenk('flanke', 'rumpf', (0, 0, 0))
    # --- pelvis: a turning ring, a heavy apron, hip pistons
    f.t('becken', zylinder(0.15, 0.11, 'y', 0.012).ort(0, 0.055, 0), GRAPHIT, 'metall'); f.t('becken', ring(0.165, 0.03, 0.03, 'y', (22, 10, 6)).ort(0, 0.075, 0), HELLGRAU, 'metall', bis=1)
    b = Huelle((-0.13, 0.09, 0.1, None, 0, 0, 3), (-0.04, 0.15, 0.19, None, 0, 0, 3), (0.03, 0.145, 0.185, None, 0, 0, 3)); f.t('becken', koerper(b, (14, 8, 6), (4, 3, 2)), GRAPHIT, 'gummi')
    f.t('becken', schale(b, -40, 40, [-0.06, -0.15, -0.17, -0.15, -0.06], 0.03, 0.03, 0.014, nu=4), WEISS); f.t('becken', schale(b, -22, 22, [-0.06, -0.12, -0.06], [0.0, 0.012, 0.0], 0.046, 0.01), NAVY); f.t('becken', schale(b, 140, 220, [-0.07, -0.14, -0.07], 0.03, 0.03, 0.014), NAVY)
    f.klebe('becken', streifen(0.12, 0.024, 5), (0.1, -0.02, 0), (1, 0, 0), ORANGE, bis=1)
    # --- body: a bunker that leans forward; deep back
    H = Huelle((0.0, 0.13, 0.16, 0.13, 0, 0, 3), (0.12, 0.17, 0.21, 0.19, 0, 0, 3.2), (0.27, 0.245, 0.32, 0.27, 0, 0, 3.4), (0.43, 0.28, 0.385, 0.31, 0, 0, 3.4), (0.55, 0.245, 0.375, 0.31, 0, 0, 3.2), (0.65, 0.13, 0.27, 0.25, 0, 0, 3))
    f.t('rumpf', koerper(H, (18, 10, 6), (9, 6, 4)), GRAPHIT, 'gummi')
    bau = Huelle((0.0, 0.15, 0.18, 0.15, 0, 0, 3), (0.2, 0.2, 0.25, 0.2, 0, 0, 3))
    for i, y in enumerate((0.022, 0.082, 0.142)): f.t('rumpf', schale(bau, -48, 48, [y + 0.008, y - 0.008, y + 0.008], [y + 0.052, y + 0.04, y + 0.052], 0.018, 0.008, nu=4), (NAVY, STAHL, NAVY)[i], bis=1)
    for s in (-1, 1):
        w = lambda a, c: (a, c) if s > 0 else (-c, -a); L = lambda q: q[::s]
        # five plates make the V: two shoulders of the chest, two flanks, one keel
        u0, u1 = w(24, 86); f.t('rumpf', schale(H, u0, u1, L([0.42, 0.40, 0.385, 0.40]), L([0.615, 0.628, 0.60, 0.57]), 0.042, 0.016, nu=5, nv=3), WEISS)
        u0, u1 = w(30, 88); f.t('flanke' if s > 0 else 'rumpf', schale(H, u0, u1, L([0.17, 0.215, 0.27]), L([0.385, 0.37, 0.36]), 0.03, 0.014, nu=5, nv=3), WEISS, wert=0.96)
        u0, u1 = w(50, 76); f.t('rumpf', schale(H, u0, u1, L([0.255, 0.275]), L([0.345, 0.335]), 0.042, 0.007), NAVY, bis=1)
        for i in range(4): u0, u1 = w(54, 72); f.t('rumpf', schale(H, u0, u1, 0.272 + i * 0.017, 0.281 + i * 0.017, 0.047, 0.003, nu=1, nv=1), GRAPHIT, 'metall', bis=0)
        u0, u1 = w(93, 128); f.t('rumpf', schale(H, u0, u1, L([0.18, 0.14]), L([0.40, 0.42]), 0.028, 0.012, nu=2, nv=3), NAVY)
        kolben(f, 'rumpf', (0.06, -0.01, s * 0.185), (0.07, 0.24, s * 0.285), 0.026); kolben(f, 'rumpf', (-0.07, -0.01, s * 0.18), (-0.09, 0.22, s * 0.285), 0.022)
        f.t('rumpf', kabel([(-0.16, 0.5, s * 0.30), (-0.05, 0.62, s * 0.30), (0.06, 0.62, s * 0.2), (0.14, 0.58, s * 0.1)], 0.018), GUMMI, 'gummi', bis=1); f.t('rumpf', kabel([(0.10, 0.02, s * 0.11), (0.17, 0.09, s * 0.12), (0.2, 0.18, s * 0.15)], 0.012), ORANGE, 'kunst', bis=1)
        # shoulder hydraulics
        kolben(f, 'rumpf', (0.12, 0.42, s * 0.37), (0.05, 0.63, s * 0.46), 0.024); kolben(f, 'rumpf', (-0.14, 0.40, s * 0.37), (-0.08, 0.63, s * 0.46), 0.022); f.t('rumpf', zylinder(0.105, 0.14, 'z', 0.012).ort(0, 0.52, s * 0.40), GRAPHIT, 'metall'); f.t('rumpf', ring(0.115, 0.03, 0.025, 'z').ort(0, 0.52, s * 0.435), ORANGE, bis=1)
        bolzen(f, 'rumpf', [(0.2, 0.44, s * 0.17), (0.2, 0.57, s * 0.17), (0.2, 0.44, s * 0.30)], (1, 0.05, s * 0.35)); bolzen(f, 'rumpf', [(0.2, 0.33, s * 0.12), (0.18, 0.235, s * 0.14)], (1, 0, s * 0.3))
    f.t('rumpf', schale(H, -22, 22, [0.505, 0.485, 0.485, 0.505], [0.60, 0.585, 0.60], 0.052, 0.015, nu=4), WEISS); f.t('rumpf', schale(H, [-13, -20], [13, 20], [0.165, 0.12, 0.165], [0.245, 0.235, 0.245], 0.05, 0.014, nu=4), WEISS)
    f.t('rumpf', schale(H, -20, 20, 0.516, 0.538, 0.06, 0.005, nu=3), GRAPHIT, 'glas', bis=1)
    f.klebe('rumpf', schrift('G-01', 0.052), (0.2, 0.505, -0.205), (1, 0, -0.55), NAVY, bis=1); f.klebe('rumpf', schrift('AEGIS', 0.028), (0.2, 0.52, 0.18), (1, 0, 0.55), NAVY); f.klebe('rumpf', schrift('SI-0147-A', 0.014), (0.2, 0.455, 0.21), (1, 0, 0.55), STAHL)
    f.klebe('rumpf', streifen(0.15, 0.022, 6), (0.2, 0.433, -0.21), (1, 0, -0.55), ORANGE, bis=1); f.klebe('rumpf', [strich(-0.03, 0.01, 0.02, -0.01, 0.004), strich(-0.01, 0.018, 0.035, -0.002, 0.003), strich(-0.035, -0.012, -0.012, -0.02, 0.003)], (0.2, 0.33, -0.14), (1, 0, -0.4), STAHL, stoff='metall'); f.klebe('rumpf', [strich(-0.03, 0.0, 0.03, 0.014, 0.004), strich(-0.015, -0.01, 0.012, -0.004, 0.003)], (0.2, 0.55, 0.13), (1, 0, 0.35), STAHL, stoff='metall')
    # the reactor chamber: a deep round hole with a frame; intact it hides behind the sunk red eye of the armour
    m = (0.0, 0.365, 0)
    f.t('rumpf', ring(0.128, 0.036, 0.09, 'x', (22, 12, 8), 0.01).ort(0.285, *m[1:]), HELLGRAU, 'metall'); f.t('rumpf', ring(0.138, 0.02, 0.05, 'x', (22, 12, 8), 0.006).ort(0.28, *m[1:]), ORANGE, bis=1); f.t('rumpf', zylinder(0.095, 0.02, 'x').ort(0.262, *m[1:]), GRAPHIT, 'metall')
    for i in range(8): w = i * math.pi / 4 + 0.39; f.t('rumpf', zylinder(0.009, 0.012, 'x', n=(6, 6, 6)).ort(0.334, m[1] + math.cos(w) * 0.111, math.sin(w) * 0.111), GRAPHIT, 'metall', bis=0)
    f.t('glut_rumpf', zylinder(0.088, 0.016, 'x', n=(18, 10, 6)).ort(0.278, *m[1:]), KERN, licht=True); f.t('glut_rumpf', zylinder(0.045, 0.03, 'x', n=(14, 8, 6)).ort(0.29, *m[1:]), 'FFF2CB', licht=True); 
    for i in range(3): w = i * 2.094 + 0.5; f.t('glut_rumpf', quader(0.02, 0.1, 0.014, 0.003).dreh(rx=math.degrees(w)).ort(0.3, m[1] + math.cos(w) * 0.05, math.sin(w) * 0.05), GRAPHIT, 'metall', bis=1)
    f.t('pl_brust', zylinder(0.092, 0.03, 'x', 0.01, (18, 10, 7)).ort(0.292, *m[1:]), NAVY)
    for i in range(6): f.t('pl_brust', prisma([(-0.028, 0.044), (0.03, 0.044), (0.046, 0.086), (-0.04, 0.086)], 0.02, 0.006, 'zy').dreh(rx=i * 60).ort(0.312, *m[1:]), WEISS, bis=1)
    f.t('pl_brust', ring(0.046, 0.01, 0.022, 'x').ort(0.312, *m[1:]), GRAPHIT, 'metall', bis=1); f.t('pl_brust', zylinder(0.034, 0.014, 'x', n=(14, 8, 6)).ort(0.31, *m[1:]), ROT, licht=True); f.t('pl_brust', zylinder(0.013, 0.02, 'x', n=(8, 6, 5)).ort(0.31, *m[1:]), 'FFC0B8', licht=True, bis=1)
    # --- back: engine block, exhausts, two cooling turbines under flaps
    f.t('rumpf', prisma([(-0.2, 0.14), (0.2, 0.14), (0.25, 0.22), (0.25, 0.42), (0.19, 0.5), (-0.19, 0.5), (-0.25, 0.42), (-0.25, 0.22)], 0.16, 0.022, 'zy', 0.02).ort(-0.34, 0, 0), GRAPHIT, 'kunst')
    f.t('rumpf', prisma([(-0.1, 0.17), (0.1, 0.17), (0.12, 0.21), (0.12, 0.4), (0.09, 0.45), (-0.09, 0.45), (-0.12, 0.4), (-0.12, 0.21)], 0.05, 0.016, 'zy', 0.014).ort(-0.425, 0, 0), WEISS); f.klebe('rumpf', schrift('01', 0.09), (-0.4, 0.31, 0), (-1, 0, 0), NAVY, bis=1); f.klebe('rumpf', streifen(0.16, 0.024, 6), (-0.4, 0.21, 0), (-1, 0, 0), ORANGE, bis=1)
    for s in (-1, 1):
        for i in range(4): f.t('rumpf', quader(0.03, 0.022, 0.085, 0.005).dreh(rz=20).ort(-0.425, 0.23 + i * 0.05, s * 0.185), STAHL, 'metall', bis=1)
        f.t('rumpf', kabel([(-0.38, 0.17, s * 0.14), (-0.33, 0.05, s * 0.17), (-0.2, -0.01, s * 0.12)], 0.022), GUMMI, 'gummi', bis=1); f.t('rumpf', kabel([(-0.37, 0.17, s * 0.08), (-0.34, 0.06, s * 0.09), (-0.18, 0.02, s * 0.06)], 0.014), ORANGE, 'kunst', bis=1)
        n = 'l' if s < 0 else 'r'; o = np.array([-0.235, 0.575, s * 0.205]); K = 'kern_' + n; f.gelenk(K, 'rumpf', o); q = -14
        T = lambda N, y=0.0: N.ort(0, y, 0).dreh(rz=q)
        f.t(K, T(ring(0.152, 0.03, 0.17, 'y', (24, 12, 8), 0.012), 0.02), WEISS); f.t(K, T(ring(0.158, 0.02, 0.024, 'y', (24, 12, 8), 0.005), 0.0), ORANGE, bis=1); f.t(K, T(ring(0.13, 0.016, 0.03, 'y', (24, 12, 8), 0.005), 0.105), HELLGRAU, 'metall', bis=1); f.t(K, T(zylinder(0.03, 0.09, 'y', 0.01, (10, 7, 5)), 0.055), GRAPHIT, 'metall', bis=1)
        for i in range(9): f.t(K, quader(0.095, 0.01, 0.03, 0.003).dreh(rx=52).ort(0.075, 0.075, 0).dreh(ry=i * 40).dreh(rz=q), STAHL, 'metall', bis=0 if i % 3 else 1)
        f.t(K, T(zylinder(0.122, 0.02, 'y', n=(20, 10, 7)), 0.03), 'FFFFFF', licht=True)
        KL = 'klappe_' + n; f.gelenk(KL, 'rumpf', o + np.array([0.0, 0.115, s * 0.16])); P = [(-0.30, -0.10), (-0.30, 0.10), (-0.22, 0.165), (-0.08, 0.165), (0.0, 0.10), (0.0, -0.10), (-0.08, -0.165), (-0.22, -0.165)]
        f.t(KL, prisma([(z * s, x) for z, x in P], 0.034, 0.012, 'zx', 0.012).dreh(rz=q).ort(0.012, 0.022, 0), WEISS); f.t(KL, prisma([(z * s * 0.62 - s * 0.057, x * 0.6) for z, x in P], 0.02, 0.007, 'zx').dreh(rz=q).ort(0.012, 0.044, 0), NAVY, bis=1); f.t(KL, zylinder(0.022, 0.24, 'x', 0.005, (10, 6, 4)).dreh(rz=q), STAHL, 'metall'); f.klebe(KL, streifen(0.1, 0.02, 4), (0.115, 0.0, -s * 0.15), (0.25, 1, 0), ORANGE, hoch=(1, 0, 0))
        f.t('rumpf', zylinder(0.032, 0.16, 'y', 0.006, (10, 6, 4)).dreh(rz=16).ort(-0.42, 0.55, s * 0.08), STAHL, 'metall'); f.t('rumpf', ring(0.037, 0.012, 0.03, 'y', (10, 6, 4)).dreh(rz=16).ort(-0.443, 0.63, s * 0.08), ORANGE, bis=1)
    f.t('rumpf', kabel([(-0.33, 0.52, -0.02), (-0.34, 0.72, -0.02), (-0.36, 0.94, -0.02)], lambda t: 0.009 - 0.005 * t), STAHL, 'metall', bis=1); f.t('rumpf', zylinder(0.012, 0.02, 'y').ort(-0.361, 0.945, -0.02), ROT, licht=True, bis=1)
    # --- sensor head: small, low between the shoulders, under a heavy brow
    f.t('rumpf', koerper(Huelle((0.54, 0.11, 0.13, 0.12, 0.12), (0.68, 0.09, 0.105, 0.1, 0.2)), (12, 7, 5), (3, 2, 2)), GUMMI, 'gummi'); k = Huelle((-0.02, 0.075, 0.075, 0.07, 0.01, 0, 3.4), (0.04, 0.105, 0.098, 0.1, 0.006, 0, 3.6), (0.095, 0.112, 0.1, 0.105, 0, 0, 3.6), (0.14, 0.07, 0.075, 0.085, -0.01, 0, 3))
    f.t('kopf', koerper(k, (14, 8, 5), (6, 4, 3)), GRAPHIT, 'kunst'); f.t('kopf', schale(k, -118, 118, [0.092, 0.104, 0.09, 0.104, 0.092], [0.134, 0.126, 0.134], 0.02, 0.009, nu=8, nv=2), WEISS); f.t('kopf', schale(k, -44, 44, [0.09, 0.082, 0.09], 0.11, 0.036, 0.011, nu=4, nv=1), WEISS); f.t('kopf', schale(k, -54, 54, [0.006, -0.014, 0.006], [0.036, 0.03, 0.036], 0.02, 0.008, nu=4, nv=1), WEISS); f.t('kopf', schale(k, 125, 235, 0.0, 0.13, 0.018, 0.008, nu=4, nv=2), NAVY, bis=1)
    f.t('kopf', schale(k, -84, 84, 0.042, 0.084, 0.007, 0.004, nu=8, nv=1), GUMMI, 'glas')
    f.t('kopf', schale(k, [16, 16], [64, 60], 0.056, 0.072, 0.012, 0.003, nu=3, nv=1), ROT, licht=True); f.t('kopf_licht', schale(k, -64, 8, 0.056, 0.072, 0.012, 0.003, nu=5, nv=1), ROT, licht=True); f.t('kopf_licht', zylinder(0.021, 0.016, 'x', n=(12, 8, 5)).ort(0.121, 0.064, -0.034), 'FF8A80', licht=True, bis=1)
    f.t('kopf', ring(0.029, 0.008, 0.02, 'x', (14, 8, 5)).ort(0.118, 0.064, -0.034), HELLGRAU, 'metall', bis=1)
    for s in (-1, 1): f.t('kopf', quader(0.09, 0.055, 0.03, 0.009).ort(-0.01, 0.06, s * 0.112), NAVY, bis=1); f.t('kopf', zylinder(0.016, 0.014, 'z', n=(8, 6, 5)).ort(0.0, 0.06, s * 0.131), ORANGE, bis=0)
    f.t('kopf', quader(0.1, 0.02, 0.03, 0.006).ort(0.02, 0.152, 0), ORANGE, bis=1)
    # --- warning lights on the collar
    for s in (-1, 1): f.t('rumpf', zylinder(0.024, 0.02, 'y', 0.005, (12, 7, 5)).ort(0.10, 0.655, s * 0.215), GRAPHIT, 'metall', bis=1); f.t('rumpf', zylinder(0.017, 0.032, 'y', 0.006, (10, 6, 5)).ort(0.10, 0.676, s * 0.215), ORANGE, licht=True)

    def arm(n, s, sp):
        w = lambda a, c: (a, c) if s > 0 else (-c, -a); L = lambda q: q[::s]; A, U, S = 'arm_' + n, 'unterarm_' + n, 'sch_' + n
        f.gelenk(A, 'rumpf', (0, 0.52, s * 0.515)).gelenk(U, A, (0, -0.32, s * 0.02)).gelenk(S, 'rumpf', (0, 0.52, s * 0.515))
        f.t(A, zylinder(0.1, 0.17, 'z', 0.014).ort(0, 0, 0), GRAPHIT, 'metall'); f.t(A, zylinder(0.055, 0.02, 'z', 0.005).ort(0, 0, s * 0.095), HELLGRAU, 'metall', bis=1)
        o = Huelle((-0.31, 0.075, 0.07, None, 0, 0, 3), (-0.2, 0.095, 0.085, None, 0, 0, 3), (-0.06, 0.1, 0.085, None, 0, 0, 3), (0.02, 0.07, 0.07)); f.t(A, koerper(o, (12, 7, 5), (6, 4, 3)), GRAPHIT, 'gummi')
        u0, u1 = w(-50, 150); f.t(A, schale(o, u0, u1, L([-0.24, -0.27, -0.25]), -0.09, 0.022, 0.01, nu=7, nv=2), WEISS); kolben(f, A, (-0.1, -0.05, 0), (-0.09, -0.30, 0), 0.026); kolben(f, A, (0.11, -0.06, -s * 0.04), (0.09, -0.29, -s * 0.04), 0.02); f.klebe(A, streifen(0.1, 0.02, 4), (0, -0.215, 0), (0.1, 0, s), ORANGE, bis=1)
        # shoulder: a dome of three plates, wide enough to make the outline
        h = Huelle((-0.17, 0.2, 0.13, None, 0, s * 0.03, 3), (-0.05, 0.225, 0.155, None, 0, s * 0.03, 3), (0.08, 0.205, 0.14, None, 0, s * 0.012, 3), (0.165, 0.13, 0.09, None, 0, -s * 0.02, 2.8), (0.185, 0.07, 0.05, None, 0, -s * 0.03, 2.6))
        f.t(S, koerper(Huelle((-0.1, 0.1, 0.06, None, 0, s * 0.03), (0.02, 0.18, 0.115, None, 0, s * 0.02, 3), (0.13, 0.13, 0.08, None, 0, -s * 0.01, 3)), (12, 7, 5), (4, 3, 2)), GRAPHIT, 'gummi')
        u0, u1 = w(-34, 214); f.t(S, schale(h, u0, u1, L([-0.03, -0.075, -0.10, -0.075, -0.03]), 0.178, 0.032, 0.015, nu=10, nv=5), WEISS); u0, u1 = w(-14, 194); f.t(S, schale(h, u0, u1, L([-0.12, -0.17, -0.12]), L([-0.055, -0.115, -0.055]), 0.018, 0.009, nu=8, nv=2), NAVY)
        u0, u1 = w(38, 142); f.t(S, schale(h, u0, u1, [-0.04, -0.06, -0.04], [0.085, 0.10, 0.085], 0.05, 0.013, nu=4, nv=2), WEISS); f.klebe(S, schrift('G-01' if sp else '01', 0.062 if sp else 0.085), (0, 0.03, 0), (0, 0.15, s), NAVY, bis=1); f.klebe(S, streifen(0.2, 0.026, 7), (0, -0.032, 0), (0, 0.1, s), ORANGE, bis=1)
        bolzen(f, S, [(x, y, 0) for x in (-0.13, 0.13) for y in (-0.02, 0.075)], (0, 0.1, s), 0.009); f.klebe(S, [strich(-0.05, 0.01, 0.03, -0.012, 0.005), strich(-0.02, 0.02, 0.05, 0.004, 0.0035), strich(-0.045, -0.014, -0.01, -0.024, 0.003)], (0, 0.0, 0), (1, 0.25, s * 0.35), STAHL, stoff='metall')
        achse(f, U, 0, 0, 0, 0.082, 0.21)
    spiegelnd(arm)
    # --- right: the ram. Nested cylinders, three pistons, a fist like a steel block; two short barrels on top
    U = 'unterarm_r'; X = lambda N: N.dreh(rz=-90)
    f.t(U, X(koerper(Huelle((-0.13, 0.09, 0.09, None, 0, 0, 3), (0.0, 0.145, 0.14, None, 0, 0, 3), (0.12, 0.165, 0.16, None, 0, 0, 3)), (14, 8, 6), (4, 3, 2))), GRAPHIT, 'kunst')
    c = Huelle((-0.12, 0.13, 0.125, None, 0, 0, 3), (0.02, 0.17, 0.165, None, 0, 0, 3), (0.2, 0.185, 0.18, None, 0, 0, 3), (0.42, 0.165, 0.16, None, 0, 0, 2.6))
    f.t(U, X(schale(c, 32, 148, [0.02, -0.04, -0.06, -0.04, 0.02], [0.33, 0.37, 0.37, 0.33], 0.028, 0.013, nu=6, nv=4)), WEISS); f.t(U, X(schale(c, 218, 322, [0.03, 0.0, 0.03], 0.34, 0.024, 0.012, nu=5, nv=3)), WEISS); f.t(U, X(schale(c, 158, 208, -0.06, 0.24, 0.03, 0.012, nu=2, nv=3)), NAVY); f.t(U, X(schale(c, -26, 26, 0.05, 0.32, 0.02, 0.009, nu=2, nv=2)), NAVY, bis=1)
    f.t(U, zylinder(0.15, 0.22, 'x', 0.01, (20, 10, 7)).ort(0.32, 0, 0), STAHL, 'metall'); f.t(U, ring(0.178, 0.05, 0.055, 'x', (22, 12, 8), 0.012).ort(0.43, 0, 0), ORANGE); f.t(U, ring(0.165, 0.05, 0.03, 'x', (22, 12, 8), 0.008).ort(0.47, 0, 0), HELLGRAU, 'metall', bis=1)
    f.klebe(U, schrift('RAM-01', 0.045), (0.12, 0, 0), (0, 0, 1), NAVY, bis=1); f.klebe(U, streifen(0.2, 0.03, 6), (0.12, -0.075, 0), (0, 0, 1), ORANGE, bis=1); bolzen(f, U, [(0.0, 0.06, 0), (0.27, 0.06, 0), (0.27, -0.03, 0)], (0, 0, 1), 0.01)
    f.gelenk('ramme', U, (0.44, 0, 0)); R = 'ramme'
    f.t(R, zylinder(0.105, 0.5, 'x', 0.008, (18, 9, 6)).ort(-0.13, 0, 0), HELLGRAU, 'metall'); f.t(R, ring(0.118, 0.02, 0.03, 'x', (18, 9, 6)).ort(0.055, 0, 0), GRAPHIT, 'metall', bis=1)
    for i in range(3): w = i * 2.094 + 1.05; y, z = math.cos(w) * 0.155, math.sin(w) * 0.155; f.t(U, zylinder(0.036, 0.26, 'x', 0.006, (10, 6, 5)).ort(0.33, y * 1.22, z * 1.22), NAVY, 'metall', bis=1); f.t(R, zylinder(0.02, 0.4, 'x', 0, (8, 6, 4)).ort(-0.08, y * 1.22, z * 1.22), HELLGRAU, 'metall', bis=1)
    F = [(0.09, -0.20), (0.09, 0.20), (0.15, 0.245), (0.30, 0.245), (0.385, 0.17), (0.385, -0.17), (0.30, -0.245), (0.15, -0.245)]
    f.t(R, prisma(F, 0.36, 0.03, 'xy', 0.02), STAHL, 'metall'); f.t(R, zylinder(0.19, 0.05, 'x', 0.012, (16, 9, 6)).ort(0.085, 0, 0), GRAPHIT, 'metall', bis=1)
    for z in (-0.135, -0.045, 0.045, 0.135): f.t(R, prisma([(0.35, -0.18), (0.35, 0.18), (0.40, 0.17), (0.455, 0.10), (0.455, -0.10), (0.40, -0.17)], 0.076, 0.016, 'xy', 0.012).ort(0, 0, z), GRAPHIT, 'metall')          # four teeth: the fist
    for s in (-1, 1): f.t(R, prisma([(0.12, -0.17), (0.12, 0.17), (0.165, 0.205), (0.29, 0.205), (0.345, 0.14), (0.345, -0.14), (0.29, -0.205), (0.165, -0.205)], 0.045, 0.016, 'xy', 0.014).ort(0, 0, s * 0.19), WEISS); f.klebe(R, streifen(0.17, 0.04, 5), (0.23, 0.12, 0), (0, 0, s), ORANGE, bis=1); f.klebe(R, [strich(-0.06, 0.01, 0.04, -0.02, 0.006), strich(-0.02, 0.03, 0.06, 0.01, 0.004), strich(-0.05, -0.03, 0.0, -0.045, 0.004)], (0.23, -0.02, 0), (0, 0, s), STAHL, stoff='metall'); bolzen(f, R, [(0.16, -0.14, 0), (0.29, -0.14, 0)], (0, 0, s), 0.011)
    f.t(R, prisma([(-0.13, 0.12), (0.13, 0.12), (0.15, 0.17), (0.13, 0.31), (-0.13, 0.31), (-0.15, 0.17)], 0.03, 0.012, 'zx', 0.012).ort(0, 0.25, 0), WEISS); f.t(R, prisma([(-0.13, 0.12), (0.13, 0.12), (0.13, 0.30), (-0.13, 0.30)], 0.03, 0.012, 'zx', 0.012).ort(0, -0.25, 0), NAVY, bis=1)
    f.t(U, quader(0.22, 0.09, 0.19, 0.016).ort(0.16, 0.215, 0), GRAPHIT, 'kunst'); f.t(U, quader(0.16, 0.05, 0.14, 0.012).ort(0.14, 0.27, 0), WEISS, bis=1)
    for z in (-0.05, 0.05): f.t(U, zylinder(0.036, 0.25, 'x', 0.006, (12, 7, 5)).ort(0.36, 0.228, z), STAHL, 'metall'); f.t(U, ring(0.044, 0.018, 0.05, 'x', (12, 7, 5), 0.006).ort(0.47, 0.228, z), ORANGE); f.t(U, zylinder(0.02, 0.01, 'x', n=(8, 6, 5)).ort(0.482, 0.228, z), ROT, licht=True, bis=1)
    f.t(U, kabel([(0.05, 0.22, 0.08), (-0.08, 0.2, 0.08), (-0.14, 0.08, 0.06)], 0.018), GUMMI, 'gummi', bis=1)
    # --- left: the siege shield, a centre with a steel rib and two hinged sides, ground anchors
    U = 'unterarm_l'; o = Huelle((-0.36, 0.06, 0.06, None, 0, 0, 3), (-0.25, 0.085, 0.08, None, 0, 0, 3), (-0.1, 0.095, 0.09, None, 0, 0, 3), (0.0, 0.07, 0.07)); f.t(U, koerper(o, (12, 7, 5), (6, 4, 3)), GRAPHIT, 'gummi'); f.t(U, schale(o, -160, -10, [-0.29, -0.32, -0.28], [-0.07, -0.05, -0.07], 0.022, 0.011, nu=6, nv=3), WEISS); kolben(f, U, (-0.095, -0.03, 0), (-0.07, -0.33, 0), 0.024)
    f.t(U, quader(0.1, 0.1, 0.12, 0.018).ort(0.0, -0.385, 0), STAHL, 'metall'); f.gelenk('schild', U, (0.19, -0.2, 0.17)); S = 'schild'
    f.t(S, quader(0.08, 0.2, 0.14, 0.014).ort(-0.08, 0, -0.1), GRAPHIT, 'metall'); f.t(S, zylinder(0.03, 0.34, 'y', 0.006, (10, 6, 4)).ort(-0.09, 0.0, -0.1), HELLGRAU, 'metall', bis=1)
    P = [(-0.2, -0.44), (0.2, -0.44), (0.225, -0.34), (0.225, 0.36), (0.13, 0.49), (-0.13, 0.49), (-0.225, 0.36), (-0.225, -0.34)]; kl = lambda P, a, c=None: [(x * a, y * (c or a)) for x, y in P]
    f.t(S, prisma(P, 0.07, 0.018, 'zy', 0.02), STAHL, 'metall'); f.t(S, prisma(kl(P, 0.86, 0.91), 0.05, 0.02, 'zy', 0.018).ort(0.04, 0, 0), WEISS)
    f.t(S, prisma([(-0.05, -0.40), (0.05, -0.40), (0.062, 0.28), (0.035, 0.42), (-0.035, 0.42), (-0.062, 0.28)], 0.05, 0.018, 'zy', 0.012).ort(0.078, 0, 0), NAVY); f.t(S, quader(0.03, 0.05, 0.075, 0.008).ort(0.105, 0.33, 0), GRAPHIT, 'glas', bis=1); f.t(S, quader(0.02, 0.014, 0.05, 0.003).ort(0.117, 0.33, 0), ROT, licht=True)
    for y in (-0.05, 0.03, 0.11):
        for s in (-1, 1): f.t(S, quader(0.02, 0.026, 0.09, 0.006).dreh(rx=s * 32).ort(0.108, y, s * 0.036), ORANGE, bis=1)
    f.klebe(S, schrift('AEGIS', 0.025), (0.05, 0.2, 0.128), (1, 0, 0), NAVY, bis=1); f.klebe(S, schrift('G-01', 0.03), (0.05, 0.2, -0.128), (1, 0, 0), NAVY, bis=1); f.klebe(S, streifen(0.34, 0.05, 9), (0.05, -0.355, 0), (1, 0, 0), ORANGE, bis=1)
    f.klebe(S, [strich(-0.04, 0.05, 0.05, -0.03, 0.007), strich(-0.05, 0.02, 0.0, -0.03, 0.005), strich(0.0, 0.06, 0.04, 0.03, 0.004)], (0.05, 0.02, 0.13), (1, 0, 0), STAHL, stoff='metall'); f.klebe(S, [strich(-0.05, -0.04, 0.04, 0.02, 0.006), strich(-0.02, -0.05, 0.05, -0.01, 0.004)], (0.05, -0.18, -0.125), (1, 0, 0), STAHL, stoff='metall'); bolzen(f, S, [(0.05, y, z) for z in (-0.17, 0.17) for y in (-0.26, 0.0, 0.29)], (1, 0, 0), 0.011)
    for z in (-0.13, 0.13): f.t(S, quader(0.07, 0.2, 0.05, 0.01).ort(-0.045, -0.36, z), GRAPHIT, 'metall', bis=1); f.t(S, prisma([(-0.028, -0.4), (0.028, -0.4), (0.0, -0.56)], 0.05, 0.01, 'zy').ort(-0.045, 0, z), HELLGRAU, 'metall')
    for n, s in (('schild_a', -1), ('schild_b', 1)):
        f.gelenk(n, S, (0, 0, s * 0.225)); Q = [(0.0, -0.35), (0.10 * s, -0.33), (0.16 * s, -0.22), (0.16 * s, 0.2), (0.09 * s, 0.33), (0.0, 0.37)]; D = lambda N: N.dreh(ry=-s * 26)
        f.t(n, D(prisma(Q, 0.06, 0.016, 'zy', 0.014)), STAHL, 'metall'); f.t(n, D(prisma([(0.02 * s, -0.31), (0.09 * s, -0.29), (0.138 * s, -0.2), (0.138 * s, 0.18), (0.08 * s, 0.285), (0.02 * s, 0.315)], 0.045, 0.016, 'zy', 0.012).ort(0.035, 0, 0)), WEISS)
        for y in (-0.2, 0.2): f.t(n, zylinder(0.024, 0.1, 'y', 0.005, (10, 6, 4)).ort(-0.03, y, 0), ORANGE, bis=1)
        f.klebe(n, streifen(0.09, 0.04, 3), (0.03, -0.24, s * 0.07), (1, 0, s * 0.45), ORANGE, bis=1); f.klebe(n, [strich(-0.03, 0.04, 0.03, -0.02, 0.006), strich(-0.02, -0.02, 0.03, -0.05, 0.004)], (0.0, 0.08, s * 0.07), (1, 0, s * 0.45), STAHL, stoff='metall')

    def bein(n, s, sp):
        w = lambda a, c: (a, c) if s > 0 else (-c, -a); L = lambda q: q[::s]; B, K, F = 'bein_' + n, 'schenkel_' + n, 'fuss_' + n; f.gelenk(B, 'becken', (0, -0.02, s * 0.265)).gelenk(K, B, (0.035, -0.315, 0)).gelenk(F, K, (-0.03, -0.265, 0))
        f.t(B, zylinder(0.115, 0.17, 'z', 0.014).ort(0, 0, 0), GRAPHIT, 'metall'); f.t(B, zylinder(0.07, 0.03, 'z', 0.006).ort(0, 0, s * 0.09), NAVY, 'metall'); f.t(B, zylinder(0.035, 0.03, 'z', 0.005).ort(0, 0, s * 0.105), HELLGRAU, 'metall', bis=0); f.t(B, zylinder(0.07, 0.14, 'z', 0.008).ort(0, 0, -s * 0.12), STAHL, 'metall', bis=1)
        o = Huelle((-0.30, 0.095, 0.085, None, 0.025, 0, 3), (-0.18, 0.13, 0.115, None, 0.01, 0, 3), (-0.05, 0.14, 0.12, None, 0, 0, 3), (0.05, 0.1, 0.09, None, 0, 0, 3)); f.t(B, koerper(o, (12, 7, 5), (6, 4, 3)), GRAPHIT, 'gummi')
        u0, u1 = w(-46, 52); f.t(B, schale(o, u0, u1, [-0.235, -0.265, -0.235], [0.02, 0.045, 0.02], 0.036, 0.015, nu=5, nv=3), WEISS); u0, u1 = w(60, 140); f.t(B, schale(o, u0, u1, L([-0.22, -0.24, -0.2]), L([-0.07, -0.06, -0.05]), 0.03, 0.013, nu=3, nv=2), NAVY); kolben(f, B, (-0.14, -0.03, s * 0.03), (-0.085, -0.31, s * 0.03), 0.032); kolben(f, B, (-0.14, -0.03, -s * 0.045), (-0.085, -0.31, -s * 0.045), 0.026)
        f.klebe(B, schrift('01', 0.07), (0, -0.14, 0), (0, 0, s), WEISS); f.klebe(B, streifen(0.13, 0.024, 5), (0, -0.21, 0), (1, 0, 0), ORANGE, bis=1); bolzen(f, B, [(0, -0.02, z) for z in (-0.06, 0.06)], (1, 0, 0), 0.01)
        achse(f, K, 0, 0, 0, 0.088, 0.25); kn = Huelle((-0.12, 0.12, 0.1, None, 0, 0, 3), (0.0, 0.14, 0.12, None, 0, 0, 3), (0.1, 0.11, 0.1, None, 0, 0, 3)); f.t(K, schale(kn, -58, 58, [-0.05, -0.11, -0.05], [0.055, 0.095, 0.055], 0.04, 0.018, nu=4, nv=3), WEISS); f.t(K, schale(kn, -24, 24, -0.04, 0.03, 0.055, 0.01, nu=2, nv=1), ORANGE, bis=1)
        c = Huelle((-0.27, 0.12, 0.12, 0.11, -0.03, 0, 3), (-0.14, 0.135, 0.135, 0.13, -0.02, 0, 3), (-0.04, 0.1, 0.105, 0.1, 0, 0, 3)); f.t(K, koerper(c, (12, 7, 5), (5, 3, 2)), GRAPHIT, 'gummi')
        u0, u1 = w(-62, 66); f.t(K, schale(c, u0, u1, [-0.225, -0.25, -0.225], [-0.09, -0.115, -0.09], 0.04, 0.017, nu=6, nv=2), WEISS); u0, u1 = w(74, 128); f.t(K, schale(c, u0, u1, [-0.23, -0.25], [-0.07, -0.05], 0.03, 0.013, nu=2, nv=2), WEISS, wert=0.94); f.t(K, schale(c, 142, 218, [-0.2, -0.23, -0.2], -0.08, 0.03, 0.013, nu=3, nv=2), NAVY)
        f.klebe(K, streifen(0.16, 0.028, 6), (0, -0.215, 0), (1, 0, 0), ORANGE, bis=1); f.klebe(K, schrift('G-01', 0.04), (0, -0.16, 0), (1, 0, 0), NAVY)
        for z in (-0.075, 0.075): kolben(f, K, (-0.13, 0.0, z), (-0.165, -0.29, z), 0.026)                                                    # two pistons per shin
        # foot: a plate with two toes and a heel claw
        y = -0.125; f.t(F, zylinder(0.075, 0.25, 'z', 0.01).ort(0, 0, 0), STAHL, 'metall'); f.t(F, zylinder(0.045, 0.27, 'z', 0.006).ort(0, 0, 0), ORANGE, bis=1)
        f.t(F, prisma([(-0.17, y), (0.2, y), (0.2, y + 0.04), (0.1, y + 0.125), (0.03, y + 0.165), (-0.06, y + 0.165), (-0.17, y + 0.09)], 0.26, 0.018, 'xy', 0.014), GRAPHIT, 'kunst'); f.t(F, prisma([(0.02, y + 0.13), (0.10, y + 0.095), (0.215, y + 0.035), (0.225, y + 0.06), (0.13, y + 0.14), (0.05, y + 0.18)], 0.27, 0.014, 'xy', 0.01), WEISS)
        for z in (-1, 1): f.t(F, prisma([(0.19, y), (0.35, y), (0.385, y + 0.02), (0.36, y + 0.065), (0.26, y + 0.1), (0.19, y + 0.1)], 0.145, 0.02, 'xy', 0.014).dreh(ry=-z * 8).ort(-0.015, 0, z * 0.092), WEISS); f.t(F, prisma([(0.35, y), (0.425, y), (0.38, y + 0.045), (0.34, y + 0.05)], 0.095, 0.012, 'xy').dreh(ry=-z * 8).ort(-0.015, 0, z * 0.092), STAHL, 'metall', bis=1); f.t(F, prisma([(-0.12, y + 0.01), (0.13, y + 0.01), (0.1, y + 0.075), (-0.09, y + 0.085)], 0.03, 0.01, 'xy', 0.008).ort(0, 0, z * 0.142), NAVY); f.klebe(F, [strich(-0.045, 0, 0.045, 0, 0.018)], (0.28, y + 0.1, z * 0.1), (0.3, 1, 0), ORANGE, hoch=(1, 0, 0), bis=1)
        f.t(F, prisma([(-0.27, y), (-0.15, y), (-0.14, y + 0.1), (-0.2, y + 0.085), (-0.285, y + 0.02)], 0.17, 0.018, 'xy', 0.012), WEISS); f.t(F, quader(0.5, 0.014, 0.3, 0.004, ebene='xy').ort(0.02, y + 0.006, 0), GUMMI, 'gummi', bis=0)
        # phase 3: the pistons glow
        f.gelenk('glut_b' + n, B, (0, 0, 0)).gelenk('glut_k' + n, K, (0, 0, 0)); f.t('glut_b' + n, zwischen(zylinder(0.024, 0.15, 'y', 0, (8, 6, 4)), (-0.112, -0.18, s * 0.03), (-0.087, -0.30, s * 0.03)), ORANGE, licht=True)
        for z in (-0.075, 0.075): f.t('glut_k' + n, zwischen(zylinder(0.021, 0.15, 'y', 0, (8, 6, 4)), (-0.149, -0.16, z), (-0.164, -0.285, z)), ORANGE, licht=True)
        for i in range(3): f.t('glut_k' + n, schale(c, -40 + i * 28, -36 + i * 28, -0.105 + i * 0.004, -0.086, 0.03, 0.002, nu=1, nv=1), KERN, licht=True, bis=1)
    spiegelnd(bein)
    # phase 2: glowing cracks where the shoulder plate was, torn cables
    j = 'riss_rumpf'
    for P in ([(0.10, 0.56, 0.42), (0.13, 0.62, 0.45), (0.16, 0.60, 0.50), (0.17, 0.52, 0.54)], [(-0.05, 0.60, 0.43), (-0.08, 0.68, 0.47), (-0.05, 0.72, 0.52)], [(0.02, 0.62, 0.45), (0.03, 0.70, 0.50), (0.06, 0.71, 0.55), (0.07, 0.66, 0.58)]): f.t(j, kabel(P, 0.011), GUMMI, 'gummi', bis=1); f.t(j, splitter(0.05, 0.014, 3).ort(*P[-1]), KERN, licht=True)
    f.t(j, zylinder(0.07, 0.12, 'z', 0.008).ort(0, 0.52, 0.55), GRAPHIT, 'metall', bis=1); f.t(j, ring(0.078, 0.012, 0.012, 'z').ort(0, 0.52, 0.60), KERN, licht=True)
    # scorched plates and bare, glowing mechanics where the right flank was: this must be seen from across the street
    for i, (u0, u1, y0, y1) in enumerate((([46, 38, 54], [87, 88, 87], [0.45, 0.42, 0.40], [0.585, 0.56]), ([70, 78], [88, 88], 0.40, [0.61, 0.60]))): f.t(j, schale(H, u0, u1, y0, y1, 0.0455 + i * 0.001, 0.003, nu=4, nv=3), ('3A3238', '17141A')[i], 'gummi')
    for i in range(5): Z = np.random.RandomState(i + 2); u = 34 + i * 12; P = [H.p(u + (Z.rand() - 0.5) * 9, y) + H.n(u, y) * 0.008 for y in (0.19, 0.24, 0.29, 0.34)]; f.t(j, kabel(P, 0.008 if i % 2 else 0.013, (5, 4, 3), (2, 1, 1)), KERN if i % 2 else STAHL, 'metall', licht=bool(i % 2), bis=2 if i % 2 else 1)
    for P in ([(0.24, 0.22, 0.2), (0.27, 0.12, 0.22), (0.25, 0.04, 0.24)], [(0.2, 0.24, 0.26), (0.24, 0.13, 0.29), (0.2, 0.08, 0.32)]): f.t(j, kabel(P, 0.013), GUMMI, 'gummi', bis=1); f.t(j, splitter(0.045, 0.013, 5).ort(*P[-1]), KERN, licht=True)
    # phase 3: cables hang out of the body, the heat runs through the armour
    j = 'glut_rumpf'
    for i, (a, b, c) in enumerate((((0.22, 0.24, -0.16), (0.3, 0.08, -0.2), (0.27, -0.12, -0.18)), ((0.24, 0.2, 0.04), (0.31, 0.02, 0.06), (0.27, -0.16, 0.05)), ((-0.02, 0.5, 0.56), (0.06, 0.3, 0.6), (0.04, 0.12, 0.58)), ((-0.36, 0.2, 0.18), (-0.42, 0.0, 0.2), (-0.38, -0.2, 0.18)), ((0.26, 0.16, 0.14), (0.33, 0.03, 0.17), (0.3, -0.08, 0.16)))): f.t(j, kabel([a, b, c], 0.015 - i * 0.0012), GUMMI if i % 2 == 0 else ORANGE, 'gummi', bis=1); f.t(j, splitter(0.055, 0.016, i + 5).ort(*c), KERN, licht=True)
    for i, u in enumerate((-34, -26, 25, 33)):
        Z = np.random.RandomState(i + 12); P = [H.p(u * (1 + q * 0.42) + (Z.rand() - 0.5) * 7, 0.38 + (q * 0.05 + (Z.rand() - 0.5) * 0.05) * (1 if i % 2 else -1)) for q in range(4)]; P = [p + H.n(u * (1 + q * 0.42), 0.4) * (0.045 if i % 2 else 0.036) for q, p in enumerate(P)]; f.t(j, kabel(P, lambda t: 0.009 * (1.1 - t), (4, 3, 3), (1, 1, 1)), 'FF5A18', licht=True)
    f.t(j, ring(0.099, 0.02, 0.012, 'x', (20, 10, 7)).ort(0.33, 0.365, 0), 'FF7A20', licht=True)
    # heavier legs, wider feet (Justin's review)
    for q in f.teile:
        if q['j'][:-1] in ('bein_', 'schenkel_', 'glut_b', 'glut_k'): q['n'].v = q['n'].v * [1.12, 1, 1.12]
        elif q['j'][:-1] == 'fuss_': q['n'].v = q['n'].v * [1.08, 1, 1.12]
    f.klebe('rumpf', [strich(-0.04, 0.03, 0.0, 0.0, 0.006), strich(0.0, 0.0, 0.05, 0.012, 0.005)], (0.2, 0.40, 0.27), (1, 0, 0.8), GRAPHIT, stoff='metall')
