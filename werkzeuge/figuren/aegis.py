"""AEGIS: parts every unit shares (joints, pistons, feet, hands, name plates) and the units themselves."""
from teile import *
VISIER = 'FF2038'


def spiegelnd(fn):
    for n, s in (('l', -1), ('r', 1)): fn(n, s, s < 0)


def achse(f, j, x, y, z, r, l, kappe=NAVY):
    """a real joint: inner axle, a cover on each side with a bolt, an orange bearing ring"""
    f.t(j, zylinder(r * 0.72, l, 'z').ort(x, y, z), GRAPHIT, 'metall')
    for s in (-1, 1):
        f.t(j, zylinder(r, l * 0.2, 'z', 0.004).ort(x, y, z + s * l * 0.46), kappe, 'lack', bis=1); f.t(j, zylinder(r * 0.42, l * 0.08, 'z', 0.003, n=(6, 6, 6)).ort(x, y, z + s * l * 0.59), HELLGRAU, 'metall', bis=0)
    f.t(j, ring(r * 0.9, r * 0.3, l * 0.12, 'z').ort(x, y, z), ORANGE, 'lack', bis=0)


def kolben(f, j, a, b, r, teil=0.55, farbe=STAHL):
    """hydraulic piston from a to b"""
    a, b = np.array(a, float), np.array(b, float); m = a + (b - a) * teil; l = np.linalg.norm(b - a)
    f.t(j, zwischen(zylinder(r, l * teil, n=(10, 6, 4)), a, m), farbe, 'metall', bis=1); f.t(j, zwischen(zylinder(r * 0.55, l * (1 - teil) + 0.01, fase=0, n=(8, 5, 4)), m, b), HELLGRAU, 'metall', bis=1)
    f.t(j, zwischen(zylinder(r * 1.22, l * 0.07, n=(10, 6, 4)), m - (b - a) * 0.035, m + (b - a) * 0.035), ORANGE, 'lack', bis=0)


def hand(f, j, s, y=-0.27, g=1.0, farbe=GRAPHIT):
    """a closed mechanical hand; the grip runs along x at y-0.055"""
    sp = s < 0
    f.t(j, quader(0.05 * g, 0.075 * g, 0.082 * g, 0.012, 0.014).ort(-0.012 * g, y - 0.03 * g, 0), farbe, 'gummi')
    f.t(j, schale(Huelle((y - 0.075 * g, 0.03 * g, 0.045 * g), (y - 0.03 * g, 0.036 * g, 0.05 * g), (y + 0.012, 0.03 * g, 0.044 * g), ), 125, 235, y - 0.062 * g, y + 0.005, 0.008, 0.004), WEISS, bis=1)
    if STUFE[0] == 0:
        for i in range(4):
            z = (-0.031 + i * 0.0205) * g; k = 1 - 0.1 * abs(i - 1.2)
            f.t(j, quader(0.046 * g * k, 0.022 * g, 0.018 * g, 0.005).dreh(rz=-14).ort(0.022 * g, y - 0.05 * g, z), farbe, 'gummi'); f.t(j, quader(0.02 * g, 0.044 * g, 0.018 * g, 0.005).dreh(rz=8).ort(0.047 * g, y - 0.076 * g, z), STAHL, 'metall'); f.t(j, quader(0.034 * g * k, 0.018 * g, 0.017 * g, 0.004).ort(0.024 * g, y - 0.098 * g, z), farbe, 'gummi')
        f.t(j, quader(0.055 * g, 0.022 * g, 0.022 * g, 0.006).dreh(rz=-38, ry=s * 22).ort(0.018 * g, y - 0.022 * g, -s * 0.042 * g), farbe, 'gummi')
    else: f.t(j, quader(0.062 * g, 0.07 * g, 0.078 * g, 0.012).ort(0.022 * g, y - 0.07 * g, 0), farbe, 'gummi')


def fuss(f, j, s, y, g=1.0, breit=1.0, farbe=WEISS):
    """foot: sole with a separate toe, heel block, instep plate, ankle"""
    b = 0.098 * g * breit; X = lambda P: [(a * g, y + c * g) for a, c in P]
    f.t(j, prisma(X([(-0.105, 0), (0.09, 0), (0.092, 0.026), (-0.108, 0.026)]), b * 1.04, 0.006), GUMMI, 'gummi'); f.t(j, prisma(X([(0.098, 0), (0.172, 0.006), (0.192, 0.026), (0.1, 0.028)]), b * 1.0, 0.006), GUMMI, 'gummi')
    if STUFE[0] == 0:
        for x in (-0.08, -0.045, -0.01, 0.025, 0.06): f.t(j, quader(0.012 * g, 0.012 * g, b * 1.07, 0.003).ort(x * g, y + 0.008 * g, 0), STAHL, 'gummi')
    f.t(j, prisma(X([(-0.1, 0.027), (0.09, 0.027), (0.088, 0.062), (0.05, 0.086), (0.02, 0.108), (-0.03, 0.118), (-0.082, 0.1), (-0.108, 0.06)]), b * 0.94, 0.014 * g, eck=0.01), STAHL, 'kunst')
    f.t(j, prisma(X([(0.098, 0.029), (0.196, 0.027), (0.19, 0.046), (0.15, 0.068), (0.1, 0.075)]), b * 1.0, 0.014 * g, eck=0.008), farbe)
    f.t(j, prisma(X([(0.03, 0.075), (0.092, 0.062), (0.088, 0.088), (0.045, 0.118), (0.012, 0.135), (0.0, 0.11)]), b * 1.02, 0.01 * g, eck=0.008), farbe)
    f.t(j, prisma(X([(-0.118, 0.022), (-0.05, 0.022), (-0.055, 0.066), (-0.082, 0.112), (-0.114, 0.1), (-0.124, 0.06)]), b * 1.04, 0.012 * g, eck=0.008), NAVY)
    f.klebe(j, [strich(-0.03, 0, 0.03, 0, 0.009)], (0.14 * g, y + 0.2, 0), (0, 1, 0), ORANGE, hoch=(1, 0, 0), bis=0)


def varianten(f):
    """no two of them are the same: three numbers and small extras, each in a joint of its own that aegisfigur.js shows or hides"""
    for i, nr in enumerate(('07', '12', '38')):
        a, b = 'var%d_brust' % i, 'var%d_l' % i; f.gelenk(a, 'pl_brust', (0, 0, 0)).gelenk(b, 'pl_l', (0, 0, 0)); f.klebe(a, schrift('T-' + nr, 0.019), (0.1, 0.335, 0.105), (1, 0, 0.6), GRAPHIT, fein=0.02, auf=('pl_brust',)); f.klebe(b, schrift(nr, 0.046), (0, 0.008, -0.02), (0, 0.25, -1), NAVY, auf=('pl_l',), bis=1)
    f.gelenk('extra0', 'kopf', (0, 0, 0)).gelenk('extra1', 'kopf', (0, 0, 0)).gelenk('extra2', 'rumpf', (0, 0, 0))
    f.t('extra0', prisma([(-0.05, 0.13), (-0.02, 0.13), (-0.038, 0.262), (-0.05, 0.262)], 0.012, 0.004, 'xy').ort(0, 0, -0.106), STAHL, 'metall', bis=1)          # an aerial
    f.t('extra1', quader(0.05, 0.034, 0.03, 0.007).ort(0.055, 0.225, 0.04), NAVY); f.t('extra1', zylinder(0.011, 0.01, 'x', n=(8, 6, 5)).ort(0.082, 0.226, 0.04), KERN, licht=True, bis=1)          # a lamp on the helmet
    f.t('extra2', prisma([(-0.05, 0.0), (0.05, 0.0), (0.056, 0.11), (-0.056, 0.11)], 0.05, 0.01, 'zy', 0.008).ort(-0.12, -0.12, 0.11), ORANGE, bis=1)          # a bag at the hip


# ------------------------------------------------------------------------------------------------ Trooper, 1.85 m
def trooper_gewehr(f, j='waffe'):
    P = lambda *q: [tuple(p) for p in q]
    f.t(j, prisma(P((-0.10, -0.03), (0.16, -0.03), (0.2, -0.012), (0.2, 0.045), (-0.09, 0.05), (-0.12, 0.03)), 0.044, 0.007, eck=0.006), GRAPHIT, 'metall')
    f.t(j, prisma(P((-0.07, 0.012), (0.12, 0.012), (0.15, 0.03), (0.15, 0.064), (0.12, 0.074), (-0.05, 0.074), (-0.08, 0.05)), 0.062, 0.01, eck=0.008), WEISS)
    f.t(j, prisma(P((0.165, -0.026), (0.40, -0.012), (0.41, 0.03), (0.395, 0.058), (0.165, 0.066)), 0.056, 0.011, eck=0.008), WEISS)
    f.t(j, prisma(P((0.18, -0.04), (0.33, -0.032), (0.34, -0.012), (0.18, -0.018)), 0.036, 0.006), NAVY, 'gummi')
    f.t(j, zylinder(0.0145, 0.2, 'x', 0.002, (10, 6, 4)).ort(0.49, 0.025, 0), STAHL, 'metall'); f.t(j, zylinder(0.024, 0.085, 'x', 0.005, (10, 6, 4)).ort(0.585, 0.025, 0), GRAPHIT, 'metall'); f.t(j, ring(0.0265, 0.008, 0.014, 'x', (12, 8, 6)).ort(0.6, 0.025, 0), ORANGE, bis=1)
    f.t(j, prisma(P((0.03, -0.028), (0.10, -0.028), (0.128, -0.15), (0.062, -0.158)), 0.032, 0.007, eck=0.006), NAVY); f.t(j, prisma(P((0.064, -0.13), (0.124, -0.122), (0.13, -0.158), (0.06, -0.166)), 0.036, 0.005), ORANGE, bis=1)      # magazine
    f.t(j, prisma(P((-0.062, -0.028), (-0.012, -0.028), (-0.03, -0.125), (-0.078, -0.12)), 0.03, 0.008, eck=0.008), GUMMI, 'gummi')                          # grip
    f.t(j, prisma(P((-0.09, 0.036), (-0.09, -0.008), (-0.19, -0.03), (-0.27, -0.062), (-0.285, -0.055), (-0.285, 0.05), (-0.24, 0.056)), 0.034, 0.008, eck=0.008), GRAPHIT, 'kunst')
    f.t(j, prisma(P((-0.19, -0.012), (-0.262, -0.036), (-0.262, 0.036), (-0.15, 0.03)), 0.044, 0.008, eck=0.006), WEISS, bis=1); f.t(j, quader(0.022, 0.12, 0.042, 0.007).ort(-0.292, -0.003, 0), GUMMI, 'gummi')
    f.t(j, prisma(P((-0.03, 0.076), (0.075, 0.076), (0.085, 0.088), (0.08, 0.128), (-0.02, 0.128), (-0.036, 0.1)), 0.036, 0.007, eck=0.006), GRAPHIT, 'metall'); f.t(j, zylinder(0.014, 0.008, 'x', 0, (10, 6, 4)).ort(0.084, 0.108, 0), ROT, 'glas', licht=True)
    if STUFE[0] == 0:
        for x in (0.2, 0.235, 0.27, 0.305): f.t(j, prisma(P((x, 0.012), (x + 0.018, 0.012), (x + 0.026, 0.042), (x + 0.008, 0.042)), 0.0575, 0.001), GRAPHIT, 'metall')
        for x in (0.565, 0.585): f.t(j, quader(0.008, 0.05, 0.02, 0.001).ort(x, 0.025, 0), GUMMI, 'metall')
    for z in (-1, 1): f.klebe(j, schrift('T-07', 0.018), (0.04, 0.045, 0), (0, 0, z), GRAPHIT, fein=1); f.klebe(j, streifen(0.05, 0.013, 4), (0.365, 0.034, 0), (0, 0, z), ORANGE, fein=1)


def trooper(f):
    f.gelenk('rumpf', 'wurzel', (0, 0.955, 0)).gelenk('kopf', 'rumpf', (0.012, 0.585, 0)).gelenk('pl_brust', 'rumpf', (0, 0, 0))
    # --- inside: graphite muscles of the machine, orange lines (visible at the waist and once the chest plates are gone)
    kern = Huelle((-0.07, 0.085, 0.115), (0.02, 0.085, 0.105), (0.10, 0.072, 0.085), (0.18, 0.082, 0.1), (0.30, 0.108, 0.158, 0.1), (0.42, 0.112, 0.178, 0.1), (0.50, 0.085, 0.15), (0.545, 0.05, 0.062))
    f.t('rumpf', koerper(kern, (14, 8, 5), (9, 5, 4)), GRAPHIT, 'gummi')
    for s in (-1, 1):
        f.t('rumpf', kabel([(0.05, 0.02, s * 0.085), (0.085, 0.12, s * 0.055), (0.115, 0.26, s * 0.07), (0.118, 0.36, s * 0.05)], 0.009), ORANGE, 'kunst', bis=1); f.t('rumpf', kabel([(0.085, 0.24, s * 0.03), (0.125, 0.33, s * 0.02), (0.12, 0.46, s * 0.045)], 0.007), STAHL, 'metall', bis=0)
        kolben(f, 'rumpf', (-0.01, -0.01, s * 0.112), (0.0, 0.215, s * 0.128), 0.0145)
        f.t('rumpf', kabel([(-0.05, 0.0, s * 0.09), (-0.085, 0.11, s * 0.07), (-0.09, 0.22, s * 0.075)], 0.011), GUMMI, 'gummi', bis=1)
        f.t('rumpf', kabel([(-0.03, 0.48, s * 0.07), (-0.04, 0.56, s * 0.055), (-0.045, 0.63, s * 0.04)], 0.009), GUMMI, 'gummi', bis=0)
    # three moving belly segments
    bauch = Huelle((0.0, 0.1, 0.112), (0.08, 0.092, 0.096), (0.16, 0.098, 0.106), (0.24, 0.12, 0.13))
    for i, (y, c) in enumerate(((0.035, WEISS), (0.092, NAVY), (0.149, WEISS))): f.t('rumpf', schale(bauch, -52, 52, [y + 0.006, y - 0.006, y + 0.006], [y + 0.05, y + 0.042, y + 0.05], 0.013 + 0.002 * i, 0.006), c, bis=1)
    f.t('rumpf', schale(bauch, 142, 218, 0.03, 0.2, 0.016, 0.007), NAVY, bis=1)
    # pelvis: belt, V plate, hip guards, pouches (left two, right one: nobody is symmetrical)
    beck = Huelle((-0.15, 0.06, 0.05), (-0.09, 0.098, 0.1), (-0.03, 0.112, 0.138), (0.03, 0.11, 0.132))
    f.t('rumpf', schale(beck, 0, 359.9, -0.028, 0.02, 0.012, 0.005, nu=18), GRAPHIT, 'metall'); f.t('rumpf', schale(beck, -34, 34, [-0.05, -0.135, -0.05], [-0.012, -0.004, -0.012], 0.02, 0.009), NAVY); f.t('rumpf', schale(beck, -18, 18, [-0.05, -0.095, -0.05], -0.02, 0.03, 0.007), WEISS, bis=1); f.t('rumpf', schale(beck, 150, 210, [-0.06, -0.12, -0.06], [-0.012, 0.0, -0.012], 0.022, 0.008), NAVY)
    f.t('rumpf', prisma([(-0.03, -0.018), (0.03, -0.018), (0.036, 0.018), (-0.036, 0.018)], 0.02, 0.005, 'zy').ort(0.13, 0.0, 0), ORANGE, bis=1)
    for z, h in ((-0.088, 0.075), (-0.137, 0.062), (0.125, 0.082)): f.t('rumpf', quader(0.05, h, 0.044, 0.008).dreh(ry=-z * 330).ort(0.105 - abs(z) * 0.55, -0.045, z), NAVY, 'kunst', bis=1); f.t('rumpf', quader(0.054, 0.02, 0.046, 0.006).dreh(ry=-z * 330).ort(0.107 - abs(z) * 0.55, -0.045 + h / 2 - 0.006, z), GRAPHIT, 'kunst', bis=0)
    # --- chest: two breast plates, the V-shaped middle plate lies over them, ribs below. This group flies off
    b = Huelle((0.17, 0.128, 0.132, 0.11), (0.27, 0.158, 0.182, 0.118), (0.37, 0.168, 0.212, 0.122), (0.46, 0.146, 0.206, 0.118), (0.53, 0.095, 0.15, 0.1), (0.57, 0.07, 0.1, 0.08))
    for s in (-1, 1):
        a = lambda x, y: (x, y) if s > 0 else (-y, -x)
        u0, u1 = a(13, 82); f.t('pl_brust', schale(b, u0, u1, [0.315, 0.292, 0.30, 0.34][::s], [0.528, 0.534, 0.52, 0.485][::s], 0.026, 0.011), WEISS)
        u0, u1 = a(24, 88); f.t('pl_brust', schale(b, u0, u1, [0.2, 0.212, 0.235][::s], [0.282, 0.288, 0.318][::s], 0.017, 0.007), NAVY)
        u0, u1 = a(98, 166); f.t('pl_brust', schale(b, u0, u1, [0.30, 0.25, 0.22][::s], [0.485, 0.52, 0.535][::s], 0.018, 0.008), WEISS)
    f.t('pl_brust', schale(b, [-9, -14, -21], [9, 14, 21], [0.275, 0.245, 0.275], [0.508, 0.482, 0.508], 0.034, 0.012, nu=4), WEISS, wert=1.04)
    f.t('pl_brust', schale(b, -7, 7, 0.40, 0.455, 0.045, 0.004), GRAPHIT, 'glas', bis=1); f.t('pl_brust', schale(b, -5, 5, 0.418, 0.436, 0.046, 0.002), ROT, licht=True, bis=1)
    kr = Huelle((0.5, 0.098, 0.142, 0.105), (0.56, 0.1, 0.12, 0.112, -0.004), (0.605, 0.105, 0.118, 0.122, -0.012)); f.t('pl_brust', beidseitig(schale(kr, 48, 312, [0.515, 0.505, 0.505, 0.515], [0.53, 0.585, 0.606, 0.585, 0.53], 0.014, 0.007)), WEISS)
    f.klebe('pl_brust', schrift('AEGIS', 0.021), (0.1, 0.476, -0.088), (1, 0.12, -0.5), NAVY, fein=0.02); f.klebe('pl_brust', streifen(0.095, 0.024, 5), (0.1, 0.45, 0.10), (1, 0, 0.62), ORANGE, fein=0.02, bis=1)
    for z, y in ((-0.05, 0.322), (-0.15, 0.36), (0.05, 0.322), (0.158, 0.36), (0.05, 0.51), (-0.05, 0.51)): f.klebe('pl_brust', vieleck(0.0062), (0.1, y, z), (1, 0, z * 5), GRAPHIT, stoff='metall')
    for z, y in ((0.0, 0.27),): f.klebe('pl_brust', vieleck(0.007), (0.1, y, z), (1, 0, 0), GRAPHIT, stoff='metall')
    f.klebe('pl_brust', [strich(-0.045, 0, 0.03, 0, 0.0035), strich(0.03, 0, 0.045, 0.02, 0.0035)], (0.1, 0.4, -0.12), (1, 0, -0.75), 'A9AEB2', fein=0.02)
    f.klebe('pl_brust', [strich(-0.02, 0.004, 0.012, -0.006, 0.003), strich(-0.006, -0.012, 0.022, -0.02, 0.0025)], (0.1, 0.375, 0.09), (1, 0, 0.6), STAHL, stoff='metall')
    # back: battery with two glowing slots, two canisters, handle
    f.t('rumpf', prisma([(-0.105, 0.2), (0.105, 0.2), (0.125, 0.25), (0.125, 0.43), (0.09, 0.49), (-0.09, 0.49), (-0.125, 0.43), (-0.125, 0.25)], 0.085, 0.016, 'zy', 0.01).ort(-0.158, 0, 0), GRAPHIT, 'kunst'); f.t('rumpf', prisma([(-0.08, 0.27), (0.08, 0.27), (0.092, 0.3), (0.092, 0.42), (0.07, 0.46), (-0.07, 0.46), (-0.092, 0.42), (-0.092, 0.3)], 0.03, 0.01, 'zy', 0.008).ort(-0.205, 0, 0), WEISS)
    for y in (0.335, 0.37, 0.405): f.t('rumpf', quader(0.012, 0.02, 0.12, 0.003).ort(-0.219, y, 0), GRAPHIT, 'glas', bis=1); f.t('rumpf', quader(0.01, 0.009, 0.1, 0.002).ort(-0.222, y, 0), KERN, licht=True, bis=1)
    for s in (-1, 1): f.t('rumpf', zylinder(0.03, 0.2, 'y', 0.008, (12, 7, 5)).ort(-0.165, 0.33, s * 0.145), NAVY, 'metall'); f.t('rumpf', zylinder(0.0315, 0.022, 'y', 0.003, (12, 7, 5)).ort(-0.165, 0.39, s * 0.145), ORANGE, bis=1)
    f.t('rumpf', kabel([(-0.19, 0.485, -0.055), (-0.205, 0.525, -0.045), (-0.205, 0.525, 0.045), (-0.19, 0.485, 0.055)], 0.009), STAHL, 'metall', bis=0); f.klebe('rumpf', schrift('07', 0.032), (-0.2, 0.295, 0), (-1, 0, 0), ORANGE)
    # --- head: small, angular, the brow leans forward, narrow below; the visor runs round to the sensor modules
    k = Huelle((-0.012, 0.052, 0.046, 0.052, 0.014, 0, 3), (0.035, 0.078, 0.062, 0.076, 0.012, 0, 3.4), (0.085, 0.096, 0.076, 0.092, 0.006, 0, 3.4), (0.135, 0.108, 0.082, 0.098, 0.006, 0, 3.6), (0.178, 0.094, 0.074, 0.096, -0.002, 0, 3.2), (0.212, 0.052, 0.05, 0.07, -0.012, 0, 2.8))
    f.t('kopf', koerper(k, (14, 8, 5), (8, 5, 4)), GRAPHIT, 'kunst'); f.t('kopf', koerper(Huelle((-0.07, 0.044, 0.05), (0.02, 0.05, 0.055))), GUMMI, 'gummi', bis=1)
    f.t('kopf', schale(k, -128, 128, [0.133, 0.142, 0.128, 0.142, 0.133], [0.208, 0.2, 0.208], 0.012, 0.006, nu=12), WEISS); f.t('kopf', schale(k, -44, 44, [0.132, 0.117, 0.132], [0.158, 0.148, 0.158], 0.031, 0.010, nu=4), WEISS)                # brow
    f.t('kopf', schale(k, 134, 226, 0.02, 0.2, 0.013, 0.006), WEISS, bis=1)
    f.t('kopf', schale(k, -104, 104, 0.082, 0.128, 0.006, 0.004, nu=12), GUMMI, 'glas'); f.t('kopf', schale(k, -98, 98, [0.093, 0.086, 0.093], [0.114, 0.123, 0.114], 0.0095, 0.003, nu=12), VISIER, licht=True); f.t('kopf', schale(k, -40, 40, [0.104, 0.101, 0.104], [0.106, 0.11, 0.106], 0.0105, 0.001, nu=8), 'FFB0A8', licht=True, bis=1)
    f.t('kopf', schale(k, -62, 62, [0.03, -0.004, 0.03], [0.074, 0.066, 0.066, 0.074], 0.013, 0.006), WEISS); 
    for z in (-0.022, 0, 0.022): f.t('kopf', quader(0.012, 0.028, 0.009, 0.002).ort(0.097, 0.034, z), GRAPHIT, 'metall', bis=0)
    f.t('kopf', schale(k, -66, -96, 0.012, 0.075, 0.012, 0.005), NAVY, bis=1); f.t('kopf', schale(k, 66, 96, 0.012, 0.075, 0.012, 0.005), NAVY, bis=1)
    for s in (-1, 1):
        f.t('kopf', prisma([(-0.04, 0.07), (0.022, 0.078), (0.03, 0.105), (0.018, 0.138), (-0.035, 0.142), (-0.052, 0.11)], 0.024, 0.007, 'xy', 0.006).ort(0, 0, s * 0.09), NAVY); f.t('kopf', zylinder(0.017, 0.012, 'z', 0.003, (12, 8, 5)).ort(-0.012, 0.108, s * 0.105), HELLGRAU, 'metall', bis=1)
    if STUFE[0] == 0:
        for y in (0.06, 0.085, 0.11, 0.135): f.t('kopf', quader(0.012, 0.01, 0.07, 0.003).ort(-0.112 + (0.135 - y) * 0.14, y, 0), GRAPHIT, 'metall')
    f.klebe('kopf', [strich(-0.02, 0, 0.02, 0, 0.012)], (0.02, 0.3, 0), (0, 1, 0), ORANGE, hoch=(1, 0, 0), bis=1); f.klebe('kopf', schrift('07', 0.017), (-0.03, 0.172, 0), (0, 0.25, 1), NAVY)

    def arm(n, s, sp):
        A, U = 'arm_' + n, 'unterarm_' + n; f.gelenk(A, 'rumpf', (0, 0.478, s * 0.252)).gelenk(U, A, (0, -0.275, 0)); w = lambda a, b: (a, b) if s > 0 else (-b, -a)
        f.t(A, zylinder(0.05, 0.09, 'z', 0.008).ort(0, 0, -s * 0.02), GRAPHIT, 'metall'); f.t(A, ring(0.054, 0.012, 0.02, 'z').ort(0, 0, -s * 0.045), ORANGE, bis=0)
        f.t(A, koerper(Huelle((-0.255, 0.036, 0.034), (-0.2, 0.043, 0.04), (-0.12, 0.053, 0.047), (-0.05, 0.05, 0.047), (0.02, 0.035, 0.04)), (10, 6, 4), (6, 4, 3)), GRAPHIT, 'gummi')
        u0, u1 = w(30, 165); f.t(A, schale(Huelle((-0.23, 0.045, 0.043), (-0.14, 0.056, 0.05), (-0.08, 0.055, 0.05)), u0, u1, [-0.205, -0.222, -0.205], -0.1, 0.011, 0.005), NAVY); kolben(f, A, (-0.045, -0.06, -s * 0.01), (-0.04, -0.235, -s * 0.012), 0.011)
        # shoulder armour: a big one with the unit's stripe on the left, a layered one on the right
        j = 'pl_l' if sp else 'schulter_r'; f.gelenk(j, 'rumpf', (0, 0.478, s * 0.252))
        g = 1.14 if sp else 1.0; h = Huelle((-0.13 * g, 0.082 * g, 0.074 * g, None, 0, s * 0.004), (-0.05 * g, 0.092 * g, 0.082 * g, None, 0, s * 0.004), (0.03 * g, 0.086 * g, 0.074 * g, None, 0, -s * 0.004), (0.078 * g, 0.05 * g, 0.046 * g, None, 0, -s * 0.016), (0.088 * g, 0.02, 0.02, None, 0, -s * 0.02))
        u0, u1 = w(-28, 208); f.t(j, schale(h, u0, u1, [-0.03 * g, -0.072 * g, -0.09 * g, -0.072 * g, -0.03 * g], 0.083 * g, 0.017, 0.009, nu=9, nv=4), WEISS)
        f.t(j, koerper(Huelle((-0.1 * g, 0.03, 0.03, None, 0, 0), (-0.03 * g, 0.074 * g, 0.066 * g), (0.07 * g, 0.045 * g, 0.04 * g, None, 0, -s * 0.012)), (10, 6, 4), (4, 3, 2)), GRAPHIT, 'gummi', bis=1)
        u0, u1 = w(8, 172); f.t(j, schale(h, u0, u1, [-0.1 * g, -0.126 * g, -0.1 * g], [-0.045 * g, -0.08 * g, -0.045 * g], 0.009, 0.005, nu=7), NAVY)
        if sp: f.klebe(j, [strich(-0.05, 0, 0.05, 0, 0.02)], (0.0, -0.045, -0.02), (0, 0.1, -1), ORANGE, bis=1)
        else: f.klebe(j, streifen(0.075, 0.018), (0, -0.045, 0.02), (0, 0.1, 1), ORANGE, bis=1); u0, u1 = w(42, 138); f.t(j, schale(h, u0, u1, -0.018, 0.052, 0.025, 0.007), WEISS, bis=1)
        for x in (-0.055, 0.055): f.klebe(j, vieleck(0.0065), (x * g, 0.0, s * 0.02), (x * 6, 0.1, s), GRAPHIT, stoff='metall')
        # forearm: swells below the elbow, narrow wrist; outer shell, inner shell, cuff
        achse(f, U, 0, 0, 0, 0.037, 0.088)
        u = Huelle((-0.245, 0.034, 0.033), (-0.18, 0.043, 0.04), (-0.10, 0.056, 0.051), (-0.045, 0.05, 0.046), (0.0, 0.03, 0.034)); f.t(U, koerper(u, (10, 6, 4), (6, 4, 3)), GRAPHIT, 'gummi')
        dick = 0.018 if sp else 0.013; u0, u1 = w(-48, 162); f.t(U, schale(u, u0, u1, [-0.2, -0.215, -0.19], [-0.05, -0.032, -0.012, -0.04], dick, 0.007, nu=7, nv=4), WEISS); u0, u1 = w(175, 300); f.t(U, schale(u, u0, u1, -0.19, -0.07, 0.01, 0.005), NAVY, bis=1)
        f.t(U, ring(0.044, 0.014, 0.024, 'y', (14, 8, 5), 0.005).ort(0, -0.238, 0), HELLGRAU, 'metall'); f.klebe(U, [strich(0, -0.03, 0, 0.03, 0.012)], (0, -0.12, s * 0.02), (0.2, 0, s), ORANGE, bis=1)
        if sp: f.t(U, prisma([(-0.03, -0.17), (0.028, -0.17), (0.034, -0.08), (-0.034, -0.08)], 0.018, 0.006, 'xy', 0.006).ort(0, 0, s * 0.075), GRAPHIT, 'glas', bis=1); f.t(U, quader(0.034, 0.006, 0.004, 0.001).ort(0, -0.105, s * 0.085), ROT, licht=True, bis=0); f.t(U, quader(0.022, 0.006, 0.004, 0.001).ort(-0.006, -0.12, s * 0.085), KERN, licht=True, bis=0)
        hand(f, U, s, -0.262)
    spiegelnd(arm)

    def bein(n, s, sp):
        B, K = 'bein_' + n, 'schenkel_' + n; f.gelenk(B, 'wurzel', (0, 0.925, s * 0.112)).gelenk(K, B, (-0.012, -0.415, 0)); w = lambda a, b: (a, b) if s > 0 else (-b, -a)
        f.t(B, zylinder(0.056, 0.085, 'z', 0.008).ort(0, 0, s * 0.012), GRAPHIT, 'metall'); f.t(B, zylinder(0.03, 0.02, 'z', 0.004, (6, 6, 5)).ort(0, 0, s * 0.062), HELLGRAU, 'metall', bis=0)
        o = Huelle((-0.375, 0.05, 0.047), (-0.3, 0.063, 0.057), (-0.18, 0.083, 0.071, 0.078), (-0.08, 0.086, 0.074), (0.0, 0.066, 0.056)); f.t(B, koerper(o, (12, 6, 4), (7, 4, 3)), GRAPHIT, 'gummi')
        u0, u1 = w(-52, 58); f.t(B, schale(o, u0, u1, [-0.29, -0.33, -0.345, -0.32][::s], [-0.065, -0.05, -0.075][::s], 0.02, 0.009), WEISS); u0, u1 = w(66, 150); f.t(B, schale(o, u0, u1, [-0.27, -0.29, -0.24][::s], [-0.03, 0.0, -0.05][::s], 0.015, 0.007), NAVY)
        kolben(f, B, (-0.085, -0.09, s * 0.02), (-0.066, -0.36, s * 0.012), 0.015); f.t(B, kabel([(-0.07, -0.04, -s * 0.03), (-0.092, -0.17, -s * 0.03), (-0.055, -0.33, -s * 0.03)], 0.009), GUMMI, 'gummi', bis=1)
        f.klebe(B, [strich(-0.022, 0, 0.022, 0, 0.009)], (0, -0.105, s * 0.022), (1, 0, s * 0.25), ORANGE, bis=1); f.klebe(B, schrift('07', 0.03) if sp else schrift('T-07', 0.02), (0, -0.15, 0), (-0.05, 0, s), WEISS)
        for y in (-0.275,): f.klebe(B, vieleck(0.0062), (0, y, s * 0.035), (1, 0, s * 0.62), GRAPHIT, stoff='metall')
        achse(f, K, -0.004, 0, 0, 0.044, 0.108); kn = Huelle((-0.085, 0.058, 0.048), (-0.02, 0.066, 0.056), (0.045, 0.062, 0.052), (0.075, 0.045, 0.045)); f.t(K, schale(kn, -58, 58, [-0.045, -0.078, -0.045], [0.04, 0.066, 0.04], 0.02, 0.01, nu=4), WEISS if sp else NAVY)
        # shin and calf: the calf is a real one – a bulge high at the back over a thin ankle
        c = Huelle((-0.385, 0.033, 0.033, 0.037), (-0.3, 0.04, 0.037, 0.046, -0.004), (-0.2, 0.05, 0.045, 0.064, -0.006), (-0.11, 0.057, 0.052, 0.074, -0.006), (-0.04, 0.048, 0.045, 0.052)); f.t(K, koerper(c, (12, 6, 4), (7, 4, 3)), GRAPHIT, 'gummi')
        v = Huelle((-0.37, 0.05, 0.042, None, 0, 0, 2.0), (-0.25, 0.062, 0.05, None, 0, 0, 1.8), (-0.12, 0.074, 0.058, None, 0, 0, 1.8), (-0.05, 0.062, 0.052, None, 0, 0, 2)); f.t(K, schale(v, -78, 78, [-0.3, -0.355, -0.3], [-0.11, -0.072, -0.11], 0.014, 0.008, nu=6, nv=4), WEISS)
        f.t(K, schale(c, 112, 248, [-0.2, -0.285, -0.2], [-0.075, -0.055, -0.075], 0.014, 0.007), WEISS); kolben(f, K, (-0.056, -0.27, 0), (-0.058, -0.405, 0), 0.012)
        for z in (-1, 1): f.t(K, zylinder(0.026, 0.016, 'z', 0.004, (10, 6, 5)).ort(0, -0.39, z * 0.036), NAVY, 'metall', bis=1)
        f.klebe(K, streifen(0.05, 0.016, 3), (0, -0.25, 0), (1, 0, s * 0.5), ORANGE, bis=1); f.klebe(K, [strich(-0.012, 0.01, 0.014, -0.004, 0.003), strich(-0.02, -0.004, 0.0, -0.014, 0.0025)], (0, -0.18, 0), (1, 0, -s * 0.4), STAHL, stoff='metall')
        f.gelenk('fuss_' + n, K, (0, -0.395, 0)); fuss(f, 'fuss_' + n, s, -0.115, 1.0, 1.14)
    spiegelnd(bein); varianten(f)
    for q in f.teile:
        if q['j'] == 'waffe': q['n'].v = q['n'].v * [1.1, 1.16, 1.2]          # a heavier rifle
    f.gelenk('waffe', 'rumpf', (0.2, 0.26, 0.12)); trooper_gewehr(f)


# ------------------------------------------------------------------------------------------------ Hound, 0.85 m: a mechanical greyhound
def laengs(N): return N.dreh(rz=-90)          # forms along the body: y → x; angle 0 is the belly, 180 the back


def hound(f):
    f.gross = 0.8; f.gelenk('rumpf', 'wurzel', (0, 0.60, 0)).gelenk('panzer', 'rumpf', (0, 0, 0)).gelenk('kopf', 'rumpf', (0.47, 0.115, 0)).gelenk('kiefer', 'kopf', (0.035, -0.035, 0)).gelenk('schwanz', 'rumpf', (-0.45, 0.045, 0))
    kern = Huelle((-0.47, 0.035, 0.045, 0.04), (-0.38, 0.075, 0.085, 0.07), (-0.24, 0.058, 0.07, 0.062), (-0.08, 0.04, 0.05, 0.05), (0.08, 0.09, 0.08, 0.075), (0.24, 0.135, 0.108, 0.088), (0.36, 0.10, 0.09, 0.08), (0.45, 0.05, 0.052, 0.055))
    f.t('rumpf', laengs(koerper(kern, (12, 7, 5), (11, 6, 4))), GRAPHIT, 'gummi')
    au = Huelle((-0.46, 0.05, 0.06, 0.055), (-0.36, 0.095, 0.108, 0.085), (-0.22, 0.072, 0.088, 0.076), (-0.06, 0.052, 0.064, 0.064), (0.08, 0.108, 0.1, 0.09), (0.24, 0.158, 0.13, 0.104), (0.38, 0.115, 0.108, 0.094), (0.47, 0.06, 0.066, 0.066))
    for s in (-1, 1):
        w = lambda a, b: (a, b) if s > 0 else (-b, -a)
        u0, u1 = w(34, 142); f.t('rumpf', laengs(schale(au, u0, u1, [0.10, 0.045, 0.075, 0.12][::s], [0.36, 0.41, 0.42, 0.37][::s], 0.02, 0.009, nu=5, nv=4)), WEISS)
        u0, u1 = w(52, 128); f.t('rumpf', laengs(schale(au, u0, u1, [0.135, 0.12, 0.145], [0.275, 0.31, 0.28], 0.032, 0.008)), WEISS, bis=1)
        u0, u1 = w(48, 146); f.t('rumpf', laengs(schale(au, u0, u1, [-0.40, -0.43, -0.40], [-0.225, -0.19, -0.23], 0.018, 0.008, nu=4)), WEISS)
        for x, c in ((-0.145, NAVY), (-0.075, STAHL), (-0.005, NAVY)): u0, u1 = w(40, 140); f.t('rumpf', laengs(schale(au, u0, u1, [x - 0.02, x - 0.028, x - 0.02], [x + 0.03, x + 0.022, x + 0.03], 0.012, 0.005)), c, 'kunst', bis=1)          # flexible waist
        kolben(f, 'rumpf', (-0.30, -0.055, s * 0.055), (0.12, -0.075, s * 0.062), 0.0125); f.t('rumpf', kabel([(-0.26, 0.035, s * 0.085), (-0.12, 0.0, s * 0.072), (0.02, 0.02, s * 0.085), (0.1, 0.055, s * 0.09)], 0.008), ORANGE, 'kunst', bis=1)
        f.klebe('rumpf', schrift('H-07', 0.036), (0.225, 0.03, 0), (0, 0.05, s), NAVY, hoch=(0, 1, 0)); f.klebe('rumpf', streifen(0.07, 0.022), (0.33, -0.03, 0), (0.1, 0, s), ORANGE, bis=1)
        for x, y in ((0.15, 0.055), (0.31, 0.055), (-0.34, 0.03)): f.klebe('rumpf', vieleck(0.0065), (x, y, 0), (0, 0.2, s), GRAPHIT, stoff='metall')
    f.t('rumpf', laengs(schale(au, -30, 30, [0.14, 0.11, 0.14], [0.38, 0.43, 0.38], 0.016, 0.007)), NAVY, bis=1)
    # the energy unit along the spine under four plates that lift when it runs
    f.t('rumpf', laengs(schale(au, 170, 190, -0.36, 0.38, 0.008, 0.003, nu=2, nv=8)), GRAPHIT, 'glas', bis=1)
    for i in range(9): f.t('rumpf', laengs(schale(au, 169, 191, -0.345 + i * 0.081, -0.345 + i * 0.081 + 0.064, 0.02, 0.002, nu=1, nv=1)), KERN, licht=True, bis=1)
    if STUFE[0] == 2: f.t('rumpf', laengs(schale(au, 172, 188, -0.34, 0.36, 0.014, 0.002)), KERN, licht=True)
    for x, l, b in ((0.30, 0.15, 32), (0.13, 0.14, 30), (-0.19, 0.13, 30), (-0.345, 0.14, 32)):
        for s in (-1, 1): u0, u1 = (180 - b, 175) if s > 0 else (185, 180 + b); f.t('panzer', laengs(schale(au, u0, u1, [x - l / 2 - 0.012, x - l / 2 + 0.012][::s], [x + l / 2 - 0.018, x + l / 2 + 0.01][::s], 0.026, 0.008, nu=2, nv=2)), WEISS)
    # --- neck and head: a long wedge, eyes as slits along the sides, ears laid back, a jaw that opens
    f.t('rumpf', kabel([(0.40, 0.045, 0), (0.455, 0.085, 0), (0.52, 0.125, 0)], 0.05, (8, 6, 4)), GUMMI, 'gummi')
    for s in (-1, 1): f.t('rumpf', kabel([(0.38, 0.085, s * 0.04), (0.45, 0.14, s * 0.04), (0.51, 0.165, s * 0.035)], 0.011), STAHL, 'metall', bis=1); f.t('rumpf', kabel([(0.40, -0.02, s * 0.035), (0.46, 0.03, s * 0.036), (0.53, 0.085, s * 0.03)], 0.009), ORANGE, 'kunst', bis=1)
    k = Huelle((-0.055, 0.045, 0.05, 0.05, 0, 0, 3), (0.02, 0.06, 0.078, 0.072, 0, 0, 3), (0.09, 0.052, 0.076, 0.066, 0.004, 0, 3.2), (0.18, 0.036, 0.056, 0.046, 0.016, 0, 3.2), (0.27, 0.024, 0.038, 0.028, 0.03, 0, 3), (0.325, 0.012, 0.022, 0.012, 0.04, 0, 2.6))
    f.t('kopf', laengs(koerper(k, (12, 7, 5), (9, 5, 4))), GRAPHIT, 'kunst')
    f.t('kopf', laengs(schale(k, 122, 238, [-0.03, -0.05, -0.05, -0.03], [0.20, 0.235, 0.235, 0.20], 0.014, 0.007, nu=5, nv=4)), WEISS); f.t('kopf', laengs(schale(k, 158, 202, [0.0, -0.025, 0.0], [0.15, 0.185, 0.15], 0.026, 0.007)), WEISS, bis=1); f.t('kopf', laengs(schale(k, 118, 242, 0.245, 0.318, 0.012, 0.006, nu=4)), NAVY)
    for s in (-1, 1):
        w = lambda a, b: (a, b) if s > 0 else (-b, -a); u0, u1 = w(88, 120); f.t('kopf', laengs(schale(k, u0, u1, -0.02, 0.245, 0.006, 0.003, nv=5)), GUMMI, 'glas', bis=1); u0, u1 = w(97, 113); f.t('kopf', laengs(schale(k, u0, u1, [0.05, 0.02][::s], [0.235, 0.2][::s], 0.011, 0.003, nu=1, nv=4)), VISIER, licht=True)
        f.t('kopf', prisma([(-0.05, -0.028), (0.045, -0.035), (0.06, 0.0), (0.0, 0.035), (-0.055, 0.02)], 0.022, 0.006, 'xy', 0.006).ort(0.0, -0.002, s * 0.078), NAVY, bis=1); f.t('kopf', zylinder(0.015, 0.012, 'z').ort(0.0, -0.002, s * 0.092), HELLGRAU, 'metall', bis=0)
        f.t('kopf', prisma([(0.02, 0.0), (0.028, 0.03), (-0.05, 0.075), (-0.155, 0.115), (-0.09, 0.05), (-0.04, 0.0)], 0.014, 0.005, 'xy', 0.005).dreh(rx=s * -14).ort(-0.005, 0.055, s * 0.052), WEISS); f.t('kopf', prisma([(0.0, 0.018), (-0.04, 0.055), (-0.115, 0.09), (-0.07, 0.045)], 0.017, 0.003, 'xy').dreh(rx=s * -14).ort(-0.005, 0.055, s * 0.053), ORANGE, bis=1)
    f.t('kopf', quader(0.02, 0.014, 0.03, 0.004).ort(0.315, -0.032, 0), GRAPHIT, 'metall', bis=0)
    f.t('kiefer', prisma([(-0.03, 0.012), (0.03, 0.006), (0.15, -0.01), (0.255, -0.012), (0.262, -0.028), (0.16, -0.04), (0.03, -0.048), (-0.03, -0.03)], 0.062, 0.01, 'xy', 0.006, ), STAHL, 'metall'); f.t('kiefer', prisma([(0.0, -0.022), (0.2, -0.026), (0.245, -0.032), (0.15, -0.05), (0.02, -0.058)], 0.07, 0.008, 'xy', 0.006), WEISS, bis=1)
    if STUFE[0] < 2:
        for i in range(5):
            for s in (-1, 1): f.t('kiefer', zylinder(0.006, 0.024, 'y', 0, r2=0.0012).ort(0.11 + i * 0.032, 0.0, s * 0.026), HELLGRAU, 'metall', bis=0); f.t('kopf', zylinder(0.0012, 0.024, 'y', 0, r2=0.006).ort(0.16 + i * 0.034, -0.036, s * (0.036 - i * 0.004)), HELLGRAU, 'metall', bis=0)
    # --- tail: three links, a stabiliser fin
    for i in range(3): f.t('schwanz', quader(0.06 - i * 0.008, 0.034 - i * 0.006, 0.034 - i * 0.006, 0.008).dreh(rz=-12 - i * 5).ort(-0.02 - i * 0.055, 0.008 + i * 0.016, 0), STAHL if i % 2 else GRAPHIT, 'metall')
    f.t('schwanz', prisma([(-0.15, 0.03), (-0.25, 0.085), (-0.235, 0.115), (-0.14, 0.065)], 0.012, 0.004, 'xy', 0.004), WEISS); f.t('schwanz', prisma([(-0.225, 0.075), (-0.252, 0.09), (-0.24, 0.113), (-0.212, 0.1)], 0.016, 0.003, 'xy'), ORANGE, bis=1)

    def pfote(j, x, y, s, g):
        f.t(j, prisma([(-0.05, 0.012), (0.03, 0.006), (0.075, 0.014), (0.07, 0.038), (0.02, 0.066), (-0.04, 0.056)], 0.085 * g, 0.011, 'xy', 0.008).mass(g, g, 1).ort(x, y, 0), WEISS); f.t(j, quader(0.115 * g, 0.016, 0.078 * g, 0.005, ebene='xy').ort(x + 0.008, y + 0.008, 0), GUMMI, 'gummi', bis=1)
        for z in (-0.03, 0, 0.03): f.t(j, prisma([(0.045, 0.012), (0.085, 0.05), (0.125, 0.04), (0.172, -0.004), (0.118, 0.012)] if g > 1.1 else [(0.05, 0.012), (0.085, 0.04), (0.115, 0.03), (0.148, -0.002), (0.098, 0.012)], 0.021, 0.004, 'xy').mass(g, g, 1).ort(x + (0.008 if z == 0 else 0), y, z * g), STAHL, 'metall', bis=1)
    for n, s in (('vl', -1), ('vr', 1)):
        B, K = 'bein_' + n, 'fuss_' + n; f.gelenk(B, 'rumpf', (0.27, -0.015, s * 0.142)).gelenk(K, B, (-0.13, -0.225, 0))
        f.t(B, zylinder(0.05, 0.05, 'z', 0.008), NAVY, 'metall'); f.t(B, zylinder(0.022, 0.066, 'z', 0.004).ort(0, 0, s * 0.004), HELLGRAU, 'metall', bis=0)
        o = Huelle((-0.25, 0.026, 0.024), (-0.16, 0.04, 0.032), (-0.06, 0.056, 0.038), (0.03, 0.045, 0.03)); f.t(B, koerper(o, (10, 6, 4), (6, 4, 3)).dreh(rz=-30), GRAPHIT, 'gummi'); u0, u1 = (-20, 200) if s > 0 else (160, 380)
        f.t(B, schale(Huelle((-0.25, 0.034, 0.03), (-0.14, 0.05, 0.04), (-0.04, 0.066, 0.046), (0.06, 0.05, 0.036)), u0, u1, [-0.17, -0.205, -0.17], [0.02, 0.048, 0.02], 0.013, 0.007, nu=6).dreh(rz=-30), WEISS); kolben(f, B, (0.045, -0.03, 0), (-0.09, -0.225, 0), 0.0105)
        f.klebe(B, [strich(-0.012, -0.03, 0.02, 0.03, 0.011)], (-0.055, -0.09, 0), (0, 0, s), ORANGE, bis=1)
        achse(f, K, 0, 0, 0, 0.031, 0.066); u = Huelle((-0.3, 0.019, 0.018), (-0.18, 0.027, 0.023), (-0.06, 0.036, 0.027), (0.0, 0.026, 0.022)); f.t(K, koerper(u, (10, 6, 4), (6, 4, 3)).dreh(rz=14), GRAPHIT, 'gummi'); f.t(K, schale(Huelle((-0.3, 0.026, 0.024), (-0.15, 0.037, 0.03), (-0.03, 0.042, 0.032)), -100, 100, [-0.245, -0.27, -0.245], [-0.06, -0.04, -0.06], 0.01, 0.005).dreh(rz=14), WEISS)
        kolben(f, K, (-0.03, -0.04, 0), (0.035, -0.255, 0), 0.0085); pfote(K, 0.085, -0.36, s, 1.12)
    for n, s in (('hl', -1), ('hr', 1)):
        B, K = 'bein_' + n, 'fuss_' + n; f.gelenk(B, 'rumpf', (-0.345, 0.005, s * 0.128)).gelenk(K, B, (0.095, -0.215, 0))
        f.t(B, zylinder(0.062, 0.05, 'z', 0.009), NAVY, 'metall'); f.t(B, zylinder(0.028, 0.068, 'z', 0.005).ort(0, 0, s * 0.004), HELLGRAU, 'metall', bis=0)
        o = Huelle((-0.25, 0.03, 0.026), (-0.17, 0.052, 0.036), (-0.07, 0.082, 0.046), (0.03, 0.066, 0.036)); f.t(B, koerper(o, (10, 6, 4), (6, 4, 3)).dreh(rz=24), GRAPHIT, 'gummi'); u0, u1 = (-30, 210) if s > 0 else (150, 390)
        f.t(B, schale(Huelle((-0.25, 0.04, 0.034), (-0.16, 0.064, 0.046), (-0.06, 0.096, 0.056), (0.06, 0.074, 0.044)), u0, u1, [-0.155, -0.2, -0.155], [0.02, 0.06, 0.02], 0.016, 0.008, nu=6).dreh(rz=24), WEISS); f.klebe(B, schrift('07', 0.042), (0.03, -0.06, 0), (0, 0, s), NAVY)
        kolben(f, B, (-0.085, 0.0, s * 0.034), (0.05, -0.235, s * 0.03), 0.026, farbe=ORANGE)                                                      # the jump piston
        achse(f, K, 0, 0, 0, 0.034, 0.07); a, h, p = np.array([0.0, 0.0, 0]), np.array([-0.205, -0.165, 0]), np.array([-0.165, -0.345, 0])
        f.t(K, zwischen(koerper(Huelle((-0.13, 0.024, 0.022), (0.02, 0.034, 0.028), (0.13, 0.04, 0.03)), (10, 6, 4), (5, 3, 2)), h, a), GRAPHIT, 'gummi'); f.t(K, zwischen(schale(Huelle((-0.13, 0.032, 0.028), (0.0, 0.044, 0.035), (0.13, 0.05, 0.038)), 80, 280, [-0.1, -0.115, -0.1], [0.07, 0.095, 0.07], 0.011, 0.005), h, a), WEISS)
        kolben(f, K, (-0.02, 0.03, 0), (-0.225, -0.115, 0), 0.0135); f.t(K, zylinder(0.028, 0.06, 'z', 0.005).ort(*h), NAVY, 'metall'); f.t(K, zwischen(quader(0.044, 0.19, 0.036, 0.009), p + [0.0, 0.02, 0], h), WEISS); kolben(f, K, (-0.24, -0.18, 0), (-0.19, -0.335, 0), 0.008)
        pfote(K, -0.15, -0.38, s, 1.05)
