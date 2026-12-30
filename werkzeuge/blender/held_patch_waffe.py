"""Patchs Nagelpistole FIX-IT 9000. Achsen wie waffe.py: Lauf nach +x, links +y, oben +z, Ursprung in der Griffmitte.
pistole(F, fein) liefert die Teile nach Gruppen; dieselbe Pistole trägt die Figur kleiner in der Hand."""
import math
from held_patch_form import *
from waffe import gp, GA_, GU_, paar

ACHSE = 0.108                 # Höhe der Laufachse
MUENDUNG = V(0.515, 0, ACHSE)
TROMMEL = V(0.182, 0, -0.012)


def pistole(F, fein=True):
    """-> dict koerper, schlitten, magazin"""
    B, S, M = [], [], []
    ek = 28 if fein else 14
    e2 = 18 if fein else 10
    X, Y, Z = V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)
    a = lambda x, y=0.0, z=0.0: V(x, y, ACHSE + z)
    # Griff mit Gummischalen, Abzug, Bügel
    xz = lambda p, s: (gp(p, s).x, gp(p, s).z)
    fa = (lambda f: f) if fein else (lambda f: 0.0)
    B.append(prisma('griff', [xz(-0.025, 0.060), xz(-0.027, 0.0), xz(-0.024, -0.058), xz(0.022, -0.058), xz(0.024, 0.060)], 0.036, F['dunkel'], fa(0.007)))
    B.append(prisma('griffuss', [xz(-0.028, -0.052), xz(-0.027, -0.072), xz(0.027, -0.072), xz(0.026, -0.052)], 0.044, F['orange'], fa(0.005)))
    if fein:
        B += paar(prisma('griffschale', [xz(-0.018, 0.040), xz(-0.020, 0.0), xz(-0.017, -0.044), xz(0.015, -0.044), xz(0.017, 0.040)], 0.006, F['gummi'], 0.002, ort=(0, 0.0185, 0)))
        B.append(prisma('buegel', [(0.030, 0.036), (0.030, 0.026), (0.092, 0.020), (0.104, 0.030), (0.104, 0.052), (0.096, 0.052), (0.093, 0.032), (0.088, 0.029)], 0.016, F['dunkel'], 0.002))
    B.append(prisma('abzug', [(0.050, 0.054), (0.066, 0.054), (0.068, 0.041), (0.064, 0.033), (0.058, 0.041)], 0.011, F['orange'], fa(0.002)))
    # Gehäuse: ein großes cremefarbenes Kissen, orange Heckkappe mit Lüftungsschlitzen
    K = Kissen(a(0.020), (0.165, 0.058, 0.060), 4.0)
    B.append(K.netz('gehaeuse', F['creme'], 12 if fein else 6))
    B.append(drehteil('heckring', [(0.0, 0.0), (0.052, 0.0), (0.054, -0.006), (0.054, -0.016), (0.0, -0.016)], a(-0.132), X, F['fuge'], ek))
    B.append(drehteil('heck', [(0.0, 0.004), (0.053, 0.004), (0.056, -0.004), (0.055, -0.034), (0.046, -0.050), (0.030, -0.056), (0.0, -0.057)], a(-0.142), X, F['orange'], ek))
    if fein:
        B.append(drehteil('heckmitte', [(0.0, 0.0), (0.024, 0.0), (0.024, -0.006), (0.019, -0.009), (0.0, -0.009)], a(-0.196), X, F['dunkel'], 18))
        for i in range(10):
            w = 2 * math.pi * i / 10
            r = Y * math.cos(w) + Z * math.sin(w)
            B.append(klotz('schlitz', (0.026, 0.008, 0.004), a(-0.162) + r * 0.0545, X, r, F['fuge'], 0.0015, 1))
    # orange Seitenplatte mit Schriftzug, Schrauben
    for s in 'hv':                                                              # h: links, v: rechts (Lauf liegt längs x)
        q = -1 if s == 'h' else 1
        if fein:
            B.append(wulst('plattenfuge', K, s, (0.016 * q, -0.004), (0.108, 0.036), 0.0028, F['fuge'], 4.0, 32, 4, 0.0, 0.8))
        B.append(platte('seitenplatte', K, s, (0.016 * q, -0.004), (0.106, 0.034), F['orange'], 0.005, 0.004, 0.0025, 4.0, 40 if fein else 16, 2 if fein else 1))
        if fein:
            B.append(platte('typenschild', K, s, (0.018 * q, 0.006), (0.074, 0.0135), F['creme'], 0.0075, 0.0, 0.0015, 5.0, 28, 2))
            B.append(text('FIX-IT 9000', K, s, (0.018 * q, 0.006), 0.0150, F['fuge'], 0.0088))
            B += schrauben(K, s, [(-0.074 * q, 0.012), (0.106 * q, 0.006)], 0.0052, F['metall'], F['fuge'])
            for i in range(3):                                                  # Warnstreifen
                pp, n = K.p(s, (0.030 + 0.016 * i) * q, -0.023, 0.0052)
                B.append(klotz('streifen', (0.013, 0.0055, 0.003), pp, V(0.5, 0, 0.85), n, F['fuge'], 0.0008, 1))
    if fein:
        B += smiley(K, 'h', (0.068, -0.012), 0.0155, F, 0.0052)
    # Kragen, Vorderschaft, Rückholfeder auf Führungsstange, Nase
    B.append(drehteil('kragen', [(0.0, 0.0), (0.050, 0.0), (0.053, 0.005), (0.053, 0.022), (0.047, 0.030), (0.0, 0.030)], a(0.174), X, F['dunkel'], ek))
    B.append(drehteil('vorderschaft', [(0.0, 0.0), (0.041, 0.0), (0.047, 0.006), (0.047, 0.086), (0.043, 0.094), (0.0, 0.094)], a(0.200), X, F['creme'], ek))
    for h in ((0.222, 0.272) if fein else (0.272,)):
        B.append(drehteil('schaftring', [(0.044, -0.007), (0.0495, -0.005), (0.0495, 0.005), (0.044, 0.007)], a(h), X, F['orange'], ek, zu=True))
    B.append(buchse('flansch', a(0.292), a(0.312), 0.044, F['dunkel'], 0.005, ek))
    B.append(stab('laufkern', a(0.30), a(0.45), 0.020, F['metall'], e2))
    B.append(feder('feder', a(0.313), a(0.415), 0.0275, 0.0048, 5.5 if fein else 4, F['orange'], 12 if fein else 8, 5 if fein else 4))
    if fein:
        B += paar(stab('stange', a(0.30, 0.036), a(0.43, 0.036), 0.0055, F['metall'], 10))
    B.append(drehteil('nase', [(0.0, 0.0), (0.040, 0.0), (0.045, 0.005), (0.045, 0.030), (0.038, 0.042), (0.034, 0.060), (0.0, 0.060)], a(0.414), X, F['dunkel'], ek))
    B.append(drehteil('nasenring', [(0.040, 0.010), (0.0475, 0.012), (0.0475, 0.024), (0.040, 0.026)], a(0.414), X, F['orange'], ek, zu=True))
    B.append(drehteil('mundstueck', [(0.0, 0.0), (0.026, 0.0), (0.030, 0.004), (0.030, 0.026), (0.024, 0.030), (0.015, 0.030), (0.013, 0.010), (0.0, 0.010)], a(0.472), X, F['metall'], ek if fein else 12))
    B.append(drehteil('mundlicht', [(0.0125, 0.011), (0.0, 0.013)], a(0.472), X, F['mint'], 14))
    if fein:
        for i in range(6):                                                     # Zähne der Aufsetzkralle
            w = 2 * math.pi * (i + 0.5) / 6
            r = Y * math.cos(w) + Z * math.sin(w)
            B.append(klotz('zahn', (0.020, 0.010, 0.007), a(0.500) + r * 0.0235, X, r, F['dunkel'], 0.002, 1, unten=(1, 1), oben=(0.6, 0.8)))
    # Schlitten oben: dunkler Block, oranger Rücken, Kimme und Korn
    KS = Kissen(a(0.075, 0, 0.069), (0.110, 0.030, 0.020), 4.0)
    B.append(klotz('bahn', (0.250, 0.040, 0.012), a(0.065, 0, 0.056), X, Z, F['fuge'], 0.003, 2))
    S.append(KS.netz('schlitten', F['dunkel'], 10 if fein else 5))
    S.append(platte('schlittenruecken', KS, 'o', (0.012, 0), (0.078, 0.0175), F['orange'], 0.006, 0.004, 0.003, 4.0, 32 if fein else 14, 1))
    if fein:
        for i in range(4):
            for s in 'hv':
                pp, n = KS.p(s, (-0.092 + 0.011 * i) * (-1 if s == 'h' else 1), 0.0)
                S.append(klotz('riffel', (0.005, 0.024, 0.004), pp, X, n, F['fuge'], 0.0012, 1))
    S.append(klotz('korn', (0.018, 0.008, 0.014), a(0.150, 0, 0.096), X, Z, F['mint'], 0.003, 2 if fein else 1))
    if fein:
        for s in (-1, 1):
            S.append(klotz('kimme', (0.014, 0.009, 0.016), a(-0.004, s * 0.014, 0.092), X, Z, F['dunkel'], 0.003, 2))
        # Druckmesser hinten oben, schaut den Spieler an
        d = V(-0.80, 0.28, 0.62).normalized(); c = a(-0.098, 0.004, 0.082)
        B.append(stab('messerfuss', a(-0.085, 0, 0.045), c, 0.013, F['dunkel'], 12))
        B.append(drehteil('messer', [(0.0, -0.016), (0.022, -0.016), (0.031, -0.006), (0.033, 0.006), (0.031, 0.011), (0.027, 0.011), (0.026, 0.006), (0.0, 0.006)], c, d, F['metall'], 28))
        B.append(drehteil('zifferblatt', [(0.0265, 0.0062), (0.0, 0.0072)], c, d, F['creme'], 24))
        E = Ebene(c, V(0, 0, 1).cross(d), V(0, 0, 1))
        for i in range(7):
            w = RAD(210 - 40 * i)
            pp = E.p('', 0.021 * math.cos(w), 0.021 * math.sin(w), 0.0074)[0]
            B.append(klotz('strich', (0.007, 0.0035, 0.0012), pp, E.u * math.cos(w) + E.v * math.sin(w), E.n_, F['mint' if i < 4 else 'orange'], 0.0004, 1))
        w = RAD(62)
        B.append(klotz('nadel', (0.021, 0.0032, 0.0016), E.p('', 0.007 * math.cos(w), 0.007 * math.sin(w), 0.0092)[0], E.u * math.cos(w) + E.v * math.sin(w), E.n_, F['rot'], 0.0005, 1))
        B.append(drehteil('nabe', [(0.0045, 0.006), (0.0045, 0.0105), (0.003, 0.0118), (0, 0.012)], c, d, F['dunkel'], 12))
        # Schlauch vom Heck zum Kragen, rechts
        B.append(glied('schlauch', [a(-0.150, -0.040, 0.030), a(-0.120, -0.075, 0.040), a(0.030, -0.078, 0.046), a(0.150, -0.072, 0.040), a(0.192, -0.046, 0.028)], [0.0085] * 5, F['gummi'], Z, 10, 2.0, True, 5))
    # Trommelmagazin mit Nägeln
    c = TROMMEL
    B.append(klotz('schacht', (0.082, 0.056, 0.046), V(c.x, 0, 0.056), X, Z, F['dunkel'], 0.008, 2))
    M.append(drehteil('trommel', [(0.0, -0.044), (0.062, -0.044), (0.073, -0.036), (0.073, 0.036), (0.062, 0.044), (0.0, 0.044)], c, Y, F['creme'], 32 if fein else 16))
    M.append(drehteil('trommelband', [(0.070, -0.015), (0.0775, -0.013), (0.0775, 0.013), (0.070, 0.015)], c, Y, F['dunkel'], 32 if fein else 16, zu=True))
    for s in (-1, 1):
        M.append(drehteil('trommelfuge', [(0.0, 0.0), (0.058, 0.0), (0.058, 0.0018), (0.0, 0.0018)], c + Y * s * 0.0435, Y * s, F['fuge'], 28 if fein else 14))
        M.append(drehteil('trommeldeckel', [(0.0, 0.0), (0.038, 0.0), (0.038, 0.005), (0.034, 0.009), (0.0, 0.010)], c + Y * s * 0.044, Y * s, F['orange'], 28 if fein else 14))
        for i in range(8 if fein else 0):                                       # Nagelköpfe im Fenster
            w = 2 * math.pi * i / 8 + 0.2
            pp = c + Y * s * 0.045 + (X * math.cos(w) + Z * math.sin(w)) * 0.048
            M.append(drehteil('nagel', [(0.0062, 0.0), (0.0062, 0.003), (0.0045, 0.0045), (0.0, 0.0045)], pp, Y * s, F['metall'], 10))
        if fein:
            E = Ebene(c + Y * s * 0.0538, X * -s, Z)
            M.append(relief('trommelplus', E, '', (0, 0), PLUS, 0.0125, F['creme'], 0.003, 0.002))
    return dict(koerper=B, schlitten=S, magazin=M)


def unterarm(W, d, oben, F, g=1.0, lang=0.42):
    """Patchs Unterarm: dunkles Gelenk, cremefarbene Hülse mit orangen Ringen, läuft aus dem Bild."""
    W = Vector(W); d = Vector(d).normalized()
    p = lambda t: W + d * t * g
    T = [kugelform('handgelenk', W, (0.030 * g,) * 3, F['dunkel'], u=16, v=10),
         balg('gelenkbalg', p(0.012), p(0.052), 0.030 * g, 3, F['gummi'], 18),
         drehteil('manschette', [(0.0, 0.0), (0.036 * g, 0.0), (0.046 * g, 0.006 * g), (0.049 * g, 0.020 * g), (0.049 * g, 0.044 * g), (0.0, 0.044 * g)], p(0.050), d, F['orange'], 28),
         torus('manschettenlicht', p(0.097), d, 0.0455 * g, 0.004 * g, F['mint'], 28, 6),
         drehteil('huelse', [(0.0, 0.0), (0.044 * g, 0.0), (0.050 * g, 0.008 * g), (0.057 * g, 0.12 * g), (0.057 * g, (lang - 0.10) * g), (0.0, (lang - 0.10) * g)], p(0.100), d, F['creme'], 28)]
    E = Vector(oben); E = (E - d * E.dot(d)).normalized()
    for t in (0.150,):                                                          # Arbeitsplatte mit Schrauben
        T.append(klotz('armplatte', (0.085 * g, 0.050 * g, 0.014 * g), p(t + 0.030) + E * 0.050 * g, d, E, F['orange'], 0.005 * g, 2))
        for s in (-1, 1):
            q = p(t + 0.030 + s * 0.030) + E * 0.057 * g
            T.append(drehteil('schraube', [(0.0060 * g, -0.002), (0.0060 * g, 0.002 * g), (0.004 * g, 0.004 * g), (0.0, 0.004 * g)], q, E, F['metall'], 10))
    T.append(drehteil('armring', [(0.054 * g, -0.009 * g), (0.062 * g, -0.006 * g), (0.062 * g, 0.006 * g), (0.054 * g, 0.009 * g)], p(0.262), d, F['dunkel'], 28, zu=True))
    return T


def haende(F):
    """Rechte Hand am Griff, linke am Vorderschaft: je drei dicke Finger."""
    r = 0.0150
    R, L = [], []
    # rechts: Zeigefinger am Abzug, zwei Finger um den Griff ... zwei Finger und Daumen
    kette = [(-0.012, -0.040), (0.026, -0.037), (0.045, -0.012), (0.036, 0.020)]
    finger_teile(R, [gp(a, -0.004, b) for a, b in kette], r * 1.12, F)
    finger_teile(R, [V(-0.002, -0.042, 0.040), V(0.040, -0.036, 0.042), V(0.078, -0.018, 0.043), V(0.080, 0.006, 0.042)], r, F)
    finger_teile(R, [V(-0.052, 0.018, 0.020), V(-0.030, 0.040, 0.034), V(0.008, 0.046, 0.036)], r, F)
    H = V(-0.096, -0.016, -0.030)
    m = V(-0.044, -0.026, 0.010)
    R.append(klotz('handteller', (0.078, 0.036, 0.080), m, V(1, -0.10, 0.15), V(0, 0, 1), F['dunkel'], 0.015, 3))
    R.append(klotz('handballen', (0.050, 0.060, 0.050), V(-0.066, -0.002, -0.004), V(0.75, 0, 0.55), V(-0.5, 0, 0.8), F['dunkel'], 0.016, 3))
    R.append(klotz('handplatte', (0.050, 0.050, 0.012), m + V(0.002, -0.020, 0.004), V(1, -0.10, 0.15), V(-0.10, -1, 0), F['orange'], 0.005, 2))
    R.append(drehteil('schraube', [(0.007, -0.002), (0.007, 0.002), (0.004, 0.004), (0, 0.004)], m + V(0.002, -0.0265, 0.004), V(-0.10, -1, 0), F['metall'], 10))
    R += unterarm(H, V(-0.78, -0.30, -0.55), V(-0.3, 0.6, 0.8), F)
    # links: Handteller unten links am Vorderschaft, zwei Finger rechts herum, Daumen links oben
    c = V(0.247, 0, ACHSE); q = 0.0495 + r * 0.9
    um = lambda w, dx, rr=q: c + V(dx, math.sin(RAD(w)) * rr, -math.cos(RAD(w)) * rr)      # w: 0 unten, 90 links, −90 rechts
    for dx in (0.022, -0.014):
        finger_teile(L, [um(18, dx), um(-28, dx), um(-72, dx), um(-112, dx)], r, F)
    finger_teile(L, [um(62, 0.020), um(98, 0.028), um(134, 0.032)], r, F)
    n = V(0, 0.62, -0.78).normalized()
    m = um(40, 0.002, 0.074)
    L.append(klotz('handteller', (0.076, 0.072, 0.034), m, V(1, 0, 0), n, F['dunkel'], 0.014, 3))
    L.append(klotz('handplatte', (0.050, 0.048, 0.012), m + n * 0.018, V(1, 0, 0), n, F['orange'], 0.005, 2))
    L.append(drehteil('schraube', [(0.007, -0.002), (0.007, 0.002), (0.004, 0.004), (0, 0.004)], m + n * 0.024, n, F['metall'], 10))
    H = V(0.196, 0.088, 0.052)
    L.append(klotz('handballen', (0.056, 0.056, 0.046), H.lerp(m, 0.42), m - H, n, F['dunkel'], 0.016, 3))
    L += unterarm(H, V(-0.62, 0.62, -0.52), V(-0.2, 0.3, 0.9), F, 1.0, 0.50)
    return R, L


def ichwaffe(F):
    g = pistole(F, True)
    R, L = haende(F)
    w = baue('patch_waffe', {'kinder': {
        'gehaeuse': {'teile': g['koerper']}, 'schlitten': {'teile': g['schlitten'], 'ort': (0.075, 0, ACHSE + 0.069)},
        'magazin': {'teile': g['magazin'], 'ort': TROMMEL}, 'muendung': {'punkt': True, 'ort': MUENDUNG},
        'hand_r': {'teile': R}, 'hand_l': {'teile': L}}})
    return w


def pistole_an(G, F, s):
    """Einfache Fassung für die Figur: Griffmitte bei G, Lauf nach −y. -> (Teile, Mündung)"""
    g = pistole(F, False)
    T = g['koerper'] + g['schlitten'] + g['magazin']
    backe(T)
    M = Matrix.Translation(G) @ Matrix(((0, 1, 0, 0), (-1, 0, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1))) @ Matrix.Scale(s, 4)
    for o in T:
        o.data.transform(M)
    return T, M @ MUENDUNG
