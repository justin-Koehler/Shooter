"""Funke: Jonas Keller, 31, Feuerwehrmann der Wache 9 in Brooklyn, mit dem Glutgewehr (waffe.py).
Große ruhige Farbflächen: dunkelblaue Einsatzjacke mit leuchtend gelben Streifen, roter Helm mit weißer 9 und Visier
(helden_funke_kopf.py), schwarze Handschuhe, wuchtige Stiefel; auf dem Rücken zwei kleine Druckflaschen und schräg die
Feuerwehraxt mit glühender Schneide; am Gürtel Karabiner, Seil, Lampe.

Aufbau wie gehabt (helden.py): held_funke -> rumpf -> kopf, arm_l, arm_r, waffe (-> muendung); bein_l, bein_r.
Starre Teile ohne Haut: die Haltung (rechts Standbein, links Spielbein, Brust zur Linken gedreht, Kopf zur Kamera) steckt
in den Netzen. Fugen: Kragen am Hals, Schulterkappen über den Schultern, Jackenschoß über den Hüften.
"""
import math
from mathutils import Vector, Matrix
from gemeinsam import mat
import waffe as W
from helden_teile import V, RAD, an, prisma, ellbogen, gewehr, glieder, riemen, stab, auf_rumpf, band, loft, backe
from helden_form import glied, klotz, schale, kugelform, blob, fein, huellring, verforme, haltung, drehung
from held_volta_form import torus
from helden_funke_kopf import kopf, ziffer9, HALS

ST = [   # Jacke: (z, cx, cy, rx, ry_vorn, ry_hinten, n)
    (0.84, 0, 0.010, 0.170, 0.126, 0.130, 2.3), (0.94, 0, 0.006, 0.174, 0.130, 0.130, 2.3), (1.03, 0, 0.004, 0.172, 0.128, 0.122, 2.3),
    (1.12, 0, -0.004, 0.196, 0.146, 0.126, 2.3), (1.22, 0, -0.012, 0.236, 0.166, 0.134, 2.35), (1.31, 0, -0.016, 0.266, 0.174, 0.140, 2.4),
    (1.38, 0, -0.012, 0.274, 0.164, 0.140, 2.4), (1.44, 0, -0.004, 0.250, 0.142, 0.132, 2.35), (1.49, 0, 0.006, 0.184, 0.108, 0.110, 2.3),
    (1.515, 0, 0.018, 0.118, 0.080, 0.090, 2.1), (1.522, 0, 0.024, 0.070, 0.060, 0.066, 2.0)]
ROCK = [(1.06, 0, 0.004, 0.178, 0.134, 0.128, 2.3, 1), (0.98, 0, 0.006, 0.192, 0.146, 0.142, 2.3, 3), (0.88, 0, 0.006, 0.220, 0.182, 0.166, 2.5, 5),
        (0.79, 0, 0.004, 0.242, 0.206, 0.186, 2.6, 8), (0.725, 0, 0.004, 0.250, 0.216, 0.194, 2.6, 11)]
MITTE, SCHUB = V(0, 0, 1.0), V(-0.018, 0, 0)
BECKEN, BRUST = (4.0, -5.0), (-3.0, 12.0)            # (roll, gier) in Grad
KOPF_DREH = (9.0, 4.0, -3.0)                         # gier, roll, nicken
S0 = 0.258                                           # Schultergelenk ±x bei z 1.425


def farben():
    return dict(
        mantel=mat('matt', '1a2d5e'), mantel2=mat('matt', '121e3f'), hose=mat('matt', '131a2e'),
        licht=mat('leucht', 'f7bd28'), band=mat('lack', 'b87a0c'), rot=mat('lack', 'd3202a'), rot2=mat('lack', 'a3121d'), weiss2=mat('matt', 'f6f4ee'), rotm=mat('matt', 'c81f29'),
        gurt=mat('gummi', '15161a'), leder=mat('gummi', '1b1c21'), leder2=mat('gummi', '292c34'), sohle=mat('gummi', '0f1012'), stiefel=mat('gummi', '17181d'),
        dunkel=mat('panzer', '262a32'), stahl=mat('metall', 'aab1ba'), flasche=mat('lack', 'e6d9b8'), messing=mat('chrom', 'd8a23c'),
        glas=mat('glas', 'ff9a2e'), glut=mat('leucht', 'ff6a14'), glut2=mat('leucht', 'ffd68a'), seil=mat('matt', 'd9c08a'),
        haut=mat('matt', 'd99a72'), bart=mat('matt', '3a2118'), haar=mat('matt', '2b1a14'), braue=mat('matt', '22140f'), lippe=mat('matt', 'b0644f'),
        auge=mat('lack', '3f7fc0'), weiss=mat('lack', 'f4f1ea'), narbe=mat('matt', 'b5503f'), narbe2=mat('matt', 'e8a08a'))


def streifen(name, a, b, r, F, ecken=18):
    """Reflexstreifen um ein Glied: dunkelgelber Rand, leuchtende Mitte."""
    a, b = Vector(a), Vector(b)
    m, d = (a + b) / 2, (b - a) * 0.34
    rr = r if isinstance(r, (tuple, list)) else (r, r)
    p = lambda e: (rr[0] + e, rr[1] + e)
    return [glied(name, [a, b], [p(0.004)] * 2, F['band'], (0, -1, 0), ecken, 2.0, 'flach', 1),
            glied(name, [m - d, m + d], [p(0.007)] * 2, F['licht'], (0, -1, 0), ecken, 2.0, 'flach', 1)]


def karabiner(c, tief, quer, F, m, h=0.058, b=0.030, r=0.0052):
    """D-förmiger Karabiner als geschlossener Ring, hängt von c entlang 'tief'."""
    c, t, q = Vector(c), Vector(tief).normalized(), Vector(quer).normalized()
    f = [(0.0, 0.0), (0.45, 0.02), (0.55, 0.25), (0.48, 0.80), (0.2, 1.0), (-0.25, 0.98), (-0.45, 0.80), (-0.45, 0.20), (-0.3, 0.02), (0.0, 0.0), (0.2, 0.0)]
    n = t.cross(q)
    return [glied('karabiner', [c + q * x * b + t * y * h for x, y in f], [r] * len(f), m, n, 6, 2.0, 'flach', 1),
            glied('verschluss', [c + q * -0.45 * b + t * h * 0.34, c + q * -0.45 * b + t * h * 0.66], [r * 1.5] * 2, F['stahl'], n, 8, 2.0, True, 1)]


# ------------------------------------------------------------------------------------------------ Rumpf

def rumpf(F):
    sf = fein(ST, 3)
    jacke = loft('jacke', fein(ST, 2), F['mantel'], 28, winkel=80)
    for q in jacke.data.vertices:                   # Brust unter der Jacke
        x, y, z = q.co
        if y < 0:
            q.co.y -= 0.012 * math.exp(-((abs(x) - 0.110) / 0.07) ** 2 - ((z - 1.33) / 0.07) ** 2) * min(1.0, -y / 0.08)
    rk = ROCK
    R = [jacke, huellring('rock', ROCK, 0.018, F['mantel'], 26, 0.005)]

    def rockband(z1, z2, d, m):
        a = [s for s in rk if s[0] >= z1][-1]; b = [s for s in rk if s[0] <= z2][0]
        return huellring('rockband', [(z2, *b[1:3], b[3] + d, b[4] + d, b[5] + d, b[6], b[7]), (z1, *a[1:3], a[3] + d, a[4] + d, a[5] + d, a[6], a[7])], 0.010, m, 26, 0)
    R.append(rockband(0.752, 0.800, 0.009, F['band']))
    R.append(rockband(0.761, 0.791, 0.0125, F['licht']))
    rs = sorted(s[:7] for s in rk)
    for sx in (-1, 1):                               # große Balgtaschen auf dem Schoß
        for z, gr, m in ((0.866, (0.120, 0.034, 0.110), F['mantel2']), (0.912, (0.132, 0.032, 0.046), F['mantel'])):
            p, n = auf_rumpf(rs, sx * 0.158, z, True, 0.008 + gr[1] / 2)
            R.append(klotz('tasche', gr, p, V(0, 0, 1).cross(n), (0, 0, 1), m, 0.012, 2))
    # Streifen: Brustband und zwei Hosenträger-Streifen vorn, hinten nur das Band
    R.append(band('brustband', sf, 1.170, 1.226, 0.005, F['band'], 28))
    R.append(band('brustlinie', sf, 1.181, 1.215, 0.0085, F['licht'], 28))
    for sx in (-1, 1):
        x = sx * 0.176
        pts = [auf_rumpf(sf, x * (1 - 0.10 * i / 4), z, True, 0.0)[0] for i, z in enumerate((1.225, 1.29, 1.36, 1.42, 1.465))]
        R.append(riemen('laengsrand', pts, 0.046, 0.007, F['band'], V(sx * 0.12, 0.1, 1.28), 3))
        R.append(riemen('laengslicht', pts, 0.028, 0.0105, F['licht'], V(sx * 0.12, 0.1, 1.28), 3))
    # Knopfleiste mit drei Klemmschnallen
    leiste = [auf_rumpf(sf, 0.0, z, True, -0.002)[0] for z in (1.07, 1.14, 1.22, 1.30, 1.38, 1.45, 1.495)]
    R.append(riemen('leiste', leiste, 0.070, 0.016, F['mantel2'], V(0, 0.1, 1.25), 3))
    for z in (1.40, 1.30, 1.12):
        p, n = auf_rumpf(sf, 0.0, z, True, 0.018)
        R.append(klotz('klemme', (0.050, 0.012, 0.022), p, (1, 0, 0), V(0, 0, 1) - n * n.z, F['stahl'], 0.005, 1))
    # Kragen: breit, vorn offen, damit Hals und Narbe frei bleiben
    kr = [(1.478, 0, 0.018, 0.130, 0.102, 0.108, 2.2, 40), (1.520, 0, 0.026, 0.118, 0.090, 0.104, 2.2, 58), (1.566, 0, 0.036, 0.128, 0.092, 0.112, 2.2, 78)]
    R.append(huellring('kragen', kr, 0.022, F['mantel2'], 16, 0.008))
    # Tragegestell: Schultergurte, Funkgerät links
    for sx in (-1, 1):
        x = sx * 0.106
        vorn = [auf_rumpf(sf, x, z, True, 0.004)[0] for z in (1.04, 1.16, 1.30, 1.42, 1.48)]
        hin = [auf_rumpf(sf, x, z, False, 0.004)[0] for z in (1.47, 1.36)]
        R.append(riemen('gurt', vorn + [V(x * 1.05, 0.006, 1.535)] + hin, 0.050, 0.018, F['gurt'], V(0, 0.0, 1.2), 3))
    p, n = auf_rumpf(sf, 0.106, 1.375, True, 0.040)
    R.append(klotz('funk', (0.062, 0.036, 0.092), p, (1, 0, 0), (0, 0, 1), F['dunkel'], 0.012))
    R.append(stab('antenne', p + V(0.020, 0, 0.042), p + V(0.024, 0.0, 0.112), 0.0075, F['gurt'], 8, fase=0.002))
    R.append(klotz('funklicht', (0.034, 0.006, 0.010), p + V(0, -0.018, 0.024), (1, 0, 0), (0, 0, 1), F['licht'], 0.003, 1))
    R += guertel(F, sf) + ruecken(F)
    return R, sf


def guertel(F, sf):
    """Breiter Gürtel: runde Schnalle, Taschen, Lampe rechts, Seil und Karabiner an den Seiten."""
    R = [band('guertel', sf, 0.996, 1.062, 0.034, F['gurt'], 28)]
    p, _ = auf_rumpf(sf, 0.0, 1.030, True, 0.040)
    R.append(stab('schnalle', p + V(0, 0.012, 0), p - V(0, 0.010, 0), 0.044, F['stahl'], 20, fase=0.0028))
    R.append(stab('schnallenfeld', p - V(0, 0.008, 0), p - V(0, 0.013, 0), 0.034, F['rot'], 20))
    R += ziffer9(p - V(0, 0.014, 0), (0, -1, 0), (0, 0, 1), 0.044, F['weiss2'], 0.004)
    for x, gr in ((-0.105, (0.066, 0.046, 0.076)), (0.098, (0.060, 0.044, 0.082))):
        p, n = auf_rumpf(sf, x, 1.018, True, 0.050)
        q = V(0, 0, 1).cross(n)
        R.append(klotz('guerteltasche', gr, p, q, (0, 0, 1), F['leder2'], 0.014))
        R.append(klotz('taschenklappe', (gr[0] * 1.08, gr[1] * 1.10, 0.028), p + V(0, 0, gr[2] * 0.36), q, (0, 0, 1), F['gurt'], 0.010))
    for sx in (-1, 1):                               # Ringe und Karabiner
        for w, m, h in ((-18, F['rot'], 0.084), (10, F['stahl'], 0.074)):
            a = RAD(w)
            n = V(sx * math.cos(a), math.sin(a), 0)
            c = V(n.x * 0.222, 0.004 + n.y * 0.180, 1.004)
            q = V(-n.y, n.x, 0)
            R.append(klotz('schlaufe', (0.020, 0.014, 0.032), c + V(0, 0, 0.008), q, (0, 0, 1), F['leder2'], 0.005, 1))
            R += karabiner(c + n * 0.008 - V(0, 0, 0.004), V(0, 0, -1) + n * 0.32, q, F, m, h, h * 0.52, 0.0056)
    c = V(-0.190, 0.140, 0.955); n = V(-0.72, 0.70, 0.12).normalized()     # Seilrolle rechts hinten
    for i, (r, dz) in enumerate(((0.062, 0.002), (0.060, 0.022))):
        R.append(torus('seil', c + n * (0.012 + dz), n, r, 0.0115, F['seil'], 18, 6))
    R.append(riemen('seilband', [c + n * -0.004 + V(0, 0, 0.082), c + n * 0.052 + V(0, 0, 0.074), c + n * 0.055 + V(0, 0, 0.046), c + V(0, 0, 0.040)], 0.026, 0.006, F['gurt'], c, 1))
    return R


def ruecken(F):
    """Rückenplatte, zwei kleine Druckflaschen, davor schräg die Axt in zwei Haltern."""
    R = [klotz('rueckenplatte', (0.27, 0.044, 0.36), V(0, 0.156, 1.245), (1, 0, 0), (0, 0, 1), F['dunkel'], 0.020)]
    for sx in (-1, 1):
        c = V(sx * 0.080, 0.238, 0)
        z = lambda h: c + V(0, 0, h)
        R.append(glied('flasche', [z(1.035), z(1.060), z(1.10), z(1.36), z(1.40), z(1.425)], [0.036, 0.058, 0.070, 0.070, 0.058, 0.036], F['flasche'], (0, -1, 0), 20, 2.0, True, 1))
        R.append(glied('flaschenband', [z(1.315), z(1.360)], [0.0725] * 2, F['rot'], (0, -1, 0), 20, 2.0, 'flach', 1))
        R.append(glied('flaschengurt', [z(1.13), z(1.165)], [0.0755] * 2, F['gurt'], (0, -1, 0), 20, 2.0, 'flach', 1))
        R.append(stab('ventil', z(1.430), z(1.468), 0.019, F['messing'], 12))
        R.append(stab('handrad', z(1.466), z(1.484), 0.031, F['rot'], 14, fase=0.0028))
    R.append(glied('bruecke', [V(-0.080, 0.238, 1.449), V(0, 0.262, 1.452), V(0.080, 0.238, 1.449)], [0.0105] * 3, F['messing'], (0, 0, 1), 8, 2.0, 'flach', 3))
    # Axt: Stiel von der rechten Hüfte über die linke Schulter, Schneide nach außen
    a, b = V(-0.285, 0.336, 0.835), V(0.290, 0.336, 1.585)
    R += axt(a, b, F)
    for t in (0.36, 0.66):
        q = a.lerp(b, t)
        R.append(klotz('halter', (0.060, 0.060, 0.044), q + V(0, -0.012, 0), V(b.z - a.z, 0, a.x - b.x), b - a, F['dunkel'], 0.012))
        R.append(stab('halterlicht', q + V(0, 0.016, 0), q + V(0, 0.021, 0), 0.009, F['licht'], 10))
    return R


KLINGE = [(0.020, 0.052), (0.070, 0.056), (0.120, 0.078), (0.164, 0.114), (0.186, 0.128), (0.206, 0.096), (0.218, 0.048), (0.222, 0.0), (0.218, -0.048),
          (0.206, -0.096), (0.186, -0.128), (0.164, -0.114), (0.120, -0.078), (0.070, -0.056), (0.020, -0.052)]
DORN = [(-0.020, 0.050), (-0.066, 0.042), (-0.106, 0.022), (-0.150, -0.020), (-0.112, -0.022), (-0.066, -0.040), (-0.020, -0.048)]


def axt(a, b, F):
    """Feuerwehraxt flach in der Rückenebene: a Stielende, b Kopfmitte; Blatt rot, Schneide glüht."""
    ax = (b - a).normalized(); q = V(ax.z, 0, -ax.x)
    P = lambda k, h=0.0: b + q * k + ax * h
    T = [glied('stiel', [a, a.lerp(b, 0.10), a.lerp(b, 0.5), b + ax * 0.072], [(0.022, 0.025), (0.017, 0.020), (0.0165, 0.020), (0.018, 0.022)], F['leder2'], q, 12, 2.4, True, 2)]
    for t in (0.06, 0.135):
        T += [glied('stielband', [a.lerp(b, t), a.lerp(b, t + 0.035)], [(0.0225, 0.0255)] * 2, F['licht'], q, 12, 2.4, 'flach', 1)]
    form = lambda f, name, dicke, m, fase: an(prisma(name, f, dicke, m, fase), b, q, ax)
    T.append(form(KLINGE, 'blatt', 0.034, F['rotm'], 0.007))
    T.append(form(DORN, 'dorn', 0.036, F['rotm'], 0.007))
    T.append(klotz('auge', (0.074, 0.056, 0.124), b, q, ax, F['rot2'], 0.012))
    # Schneide: breiter Glutstreifen, vorn fast weiß
    aussen = KLINGE[4:11]
    innen = [(x - d, h * k) for (x, h), d, k in zip(aussen, (0.004, 0.036, 0.050, 0.055, 0.050, 0.036, 0.004), (0.96, 0.92, 0.9, 1, 0.9, 0.92, 0.96))]
    T.append(form([(x + 0.004, h * 1.03) for x, h in aussen] + innen[::-1][1:-1], 'schneide', 0.039, F['glut'], 0.004))
    kern = [(x - 0.014, h * 0.94) for x, h in aussen[1:-1]]
    T.append(form([(x + 0.008, h * 1.02) for x, h in aussen] + kern[::-1], 'schneidenkern', 0.043, F['glut2'], 0.0))
    return T


def schulterkappe(sx, S, F):
    """Große runde Schulterkappe der Jacke mit Leuchtstreifen; links das Abzeichen der Wache 9."""
    X, Y, Z = V(sx, 0, 0.30), V(0, 1, 0), V(-sx * 0.30, 0, 1)
    c = S + V(sx * 0.010, 0.002, -0.012); x = X.normalized()
    T = [schale('kappe', c, (X, Y, Z), (0.112, 0.128, 0.104), (-88, 88), (-40, 88), 0.018, F['mantel2'], 6, 3),
         schale('kappenrand', c + x * 0.002, (X, Y, Z), (0.1285, 0.1445, 0.120), (-80, 80), (-27, -12), 0.007, F['band'], 12, 1, 0),
         schale('kappenlicht', c + x * 0.003, (X, Y, Z), (0.1300, 0.1460, 0.1215), (-80, 80), (-24, -15), 0.009, F['licht'], 12, 1, 0)]
    if sx > 0:
        n = V(1, -0.62, 0.40).normalized(); m = c + V(n.x * 0.128, n.y * 0.142, n.z * 0.128)
        T.append(stab('abzeichen', m - n * 0.012, m + n * 0.003, 0.040, F['weiss2'], 20, fase=0.002))
        T.append(stab('abzeichenfeld', m + n * 0.002, m + n * 0.0055, 0.035, F['rotm'], 20))
        T += ziffer9(m + n * 0.007, n, (0, 0, 1), 0.050, F['weiss2'], 0.003)
    return T


# ------------------------------------------------------------------------------------------------ Hände, Arme, Beine

def griffe():
    """Fingerlagen der Ich-Sicht-Hände (waffe.py) am Gewehr abgreifen: dieselben Gelenkpunkte, eigene runde Handschuhe."""
    W.farben()
    fang, alt = {}, W.hand
    W.hand = lambda name, *a: fang.__setitem__(name, a)
    try:
        W.hand_r(); W.hand_l()
    finally:
        W.hand = alt
    return fang['hand_r'], fang['hand_l']


def handschuh(cap, M, F):
    Fp, D, innen, n_hand, vor, Wp, d, teller, wurzel = cap
    T = []
    for f in W.FINGER:
        p = [Vector(x) for x in Fp[f]]
        r = W.FR[f] * 1.42
        a = p[0] - (p[1] - p[0]).normalized() * 0.010
        T.append(glied('finger', [a] + p, [r * 1.08, r * 1.05, r, r * 0.97, r * 0.9], F['leder'], n_hand, 8, 2.0, True, 2))
    p = [Vector(x) for x in D]
    T.append(glied('daumen', p, [0.0200, 0.0182, 0.0166, 0.0148], F['leder'], n_hand, 10, 2.0, True, 2))
    kn = [Vector(Fp[f][0]) for f in W.FINGER]
    pts = [Vector(t) for t in teller] + [Vector(w) for w in wurzel]
    for k in kn:
        pts += [k + n_hand * 0.021, k - n_hand * 0.017]
    T.append(blob('handteller', pts, F['leder']))
    T.append(glied('knoechel', [k + n_hand * 0.021 for k in reversed(kn)], [(0.014, 0.0095)] * 4, F['leder2'], n_hand, 10, 2.4, True, 2))
    backe(T)
    for o in T:
        o.data.transform(M)
    return T, M @ Vector(Wp)


def arm(S, Wg, pol, F, hand):
    E = ellbogen(S, Wg, 0.325, 0.315, pol)
    u, f = (E - S).normalized(), (Wg - E).normalized()
    ob = (0, -1, 0)
    T = [kugelform('schulter', S, (0.088, 0.088, 0.088), F['mantel'], u=16, v=10),
         glied('oberarm', [S, S.lerp(E, 0.45), S.lerp(E, 0.80), E], [(0.086, 0.084), (0.084, 0.080), (0.080, 0.076), (0.072, 0.070)], F['mantel'], ob, 18),
         kugelform('ellbogen', E, (0.073, 0.073, 0.073), F['mantel'], u=16, v=9),
         glied('unterarm', [E, E.lerp(Wg, 0.30), E.lerp(Wg, 0.58), Wg - f * 0.088, Wg - f * 0.074],
               [(0.070, 0.068), (0.080, 0.077), (0.078, 0.075), (0.080, 0.077), (0.074, 0.071)], F['mantel'], ob, 18, 2.0, 'flach')]
    T += streifen('reflex', S + u * 0.185, S + u * 0.235, (0.0835, 0.0795), F)
    T += streifen('reflex', Wg - f * 0.150, Wg - f * 0.105, (0.0795, 0.0765), F)
    pd = E - (S + Wg) / 2; pd = (pd - f * pd.dot(f)).normalized()
    T.append(kugelform('ellbogenschutz', E + pd * 0.040, (0.058, 0.050, 0.038), F['mantel2'], (f, pd.cross(f), pd), 14, 8))
    # schwarze Stulpe des Handschuhs, weit über dem Handgelenk
    T.append(glied('stulpe', [Wg + f * 0.020, Wg - f * 0.022, Wg - f * 0.062, Wg - f * 0.078], [(0.043, 0.040), (0.050, 0.047), (0.064, 0.061), (0.066, 0.063)], F['leder'], ob, 18, 2.0, 'flach'))
    T.append(glied('stulpenband', [Wg - f * 0.004, Wg - f * 0.030], [(0.050, 0.047), (0.057, 0.054)], F['leder2'], ob, 18, 2.0, 'flach', 1))
    return T + hand, E


def stiefel(A, achse, dreh, F):
    R = Matrix.Rotation(RAD(dreh), 3, 'Z')
    fw, B = R @ V(0, -1, 0), V(A.x, A.y, 0)
    pfad = lambda ts: [B + fw * t + V(0, 0, h) for t, h in ts]
    T = [glied('stiefel', pfad(((-0.070, 0.095), (0.010, 0.106), (0.090, 0.092), (0.160, 0.082), (0.205, 0.074))),
               [(0.076, 0.066), (0.082, 0.078), (0.087, 0.064), (0.088, 0.054), (0.072, 0.042)], F['stiefel'], (0, 0, 1), 16, 2.5, True, 2),
         glied('zehenkappe', pfad(((0.118, 0.086), (0.165, 0.082), (0.212, 0.074))), [(0.092, 0.060), (0.092, 0.057), (0.074, 0.044)], F['leder2'], (0, 0, 1), 16, 2.5, True, 2),
         glied('sohle', pfad(((-0.092, 0.027), (0.010, 0.027), (0.130, 0.027), (0.222, 0.027))), [(0.080, 0.027), (0.087, 0.027), (0.098, 0.027), (0.078, 0.027)],
               F['sohle'], (0, 0, 1), 18, 3.2, True, 2)]
    top = A - achse * 0.225
    T.append(glied('schaft', [V(A.x, A.y + 0.008, 0.08), A - achse * 0.06, A - achse * 0.14, top], [0.082, 0.082, 0.088, 0.096], F['stiefel'], fw, 18, 2.0, 'flach'))
    T.append(glied('schaftrand', [top - achse * 0.010, top + achse * 0.026], [0.103, 0.101], F['leder2'], fw, 18, 2.0, 'flach', 1))
    r = A - achse * 0.085                             # Riemen über dem Spann
    T.append(glied('spannriemen', [r + achse * 0.014, r - achse * 0.014], [0.0885, 0.0900], F['leder2'], fw, 18, 2.0, 'flach', 1))
    T.append(klotz('spannschnalle', (0.034, 0.012, 0.034), r + (R @ V(0.55, -0.83, 0)) * 0.092, R @ V(0.83, 0.55, 0), achse, F['stahl'], 0.005, 1))
    for s in (-1, 1):
        q = R @ V(s, 0, 0)
        T.append(klotz('lasche', (0.014, 0.034, 0.062), top + q * 0.104 - achse * 0.012, -achse, q, F['leder2'], 0.006, 1))
    return T


def bein(P, A, pol, dreh, F):
    K = ellbogen(P, A, 0.43, 0.43, pol)
    s = (A - K).normalized()
    hi = (V(0, 1, 0) - s * s.dot(V(0, 1, 0))).normalized()            # Wade nach hinten
    T = [glied('schenkel', [P + V(0, 0, 0.06), P.lerp(K, 0.2), P.lerp(K, 0.5), P.lerp(K, 0.82), K],
               [(0.108, 0.104), (0.112, 0.108), (0.108, 0.104), (0.097, 0.096), (0.090, 0.092)], F['hose'], (0, -1, 0), 18, 2.0, True, 2),
         glied('schienbein', [K, K.lerp(A, 0.18) + hi * 0.008, K.lerp(A, 0.34) + hi * 0.006, K.lerp(A, 0.46), K.lerp(A, 0.52)],
               [(0.090, 0.092), (0.098, 0.100), (0.106, 0.108), (0.112, 0.112), (0.100, 0.100)], F['hose'], (0, -1, 0), 18, 2.0, 'flach', 2)]
    kv = (V(0, -1, 0) - s * s.dot(V(0, -1, 0))).normalized()
    T.append(schale('knieschutz', K + kv * 0.032, (kv, s.cross(kv), -s), (0.062, 0.076, 0.092), (-75, 75), (-62, 68), 0.018, F['mantel2'], 5, 3))
    a, b = K.lerp(A, 0.29) + hi * 0.006, K.lerp(A, 0.40) + hi * 0.003
    T += streifen('reflex', a, b, 0.1085, F, 20)
    T += stiefel(A, s, dreh, F)
    return T


# ------------------------------------------------------------------------------------------------ Zusammenbau

def funke():
    F = farben()
    f = haltung(MITTE, BECKEN, BRUST, 1.0, 1.30, SCHUB)
    Rc = Matrix.Rotation(RAD(BRUST[1]), 3, 'Z') @ Matrix.Rotation(RAD(BRUST[0]), 3, 'Y')
    brust = lambda p: MITTE + Rc @ (Vector(p) - MITTE) + SCHUB
    R, sf = rumpf(F)
    for sx in (-1, 1):
        R += schulterkappe(sx, V(sx * S0, 0, 1.425), F)
    S_r, S_l = f(V(-S0, 0, 1.425)), f(V(S0, 0, 1.425))
    # Gewehr tief vor dem Körper (im Rahmen der gedrehten Brust), Mündung nach vorn links unten
    G = brust(V(-0.085, -0.250, 1.150))
    waffe, M, mpos = gewehr(G, Rc @ V(0.76, -0.46, -0.32), Rc @ V(0, 0, 1), 1.1, RAD(-20))
    cr, cl = griffe()
    hr, Wr = handschuh(cr, M, F)
    hl, Wl = handschuh(cl, M, F)
    arm_r, E_r = arm(S_r, Wr, V(-0.6, 0.75, -0.2), F, hr)
    arm_l, E_l = arm(S_l, Wl, V(0.85, 0.35, -0.3), F, hl)
    print('Reichweite rechts %.3f  links %.3f (max 0.63)' % ((Wr - S_r).length, (Wl - S_l).length))
    verforme(R, f)
    K = kopf(F)
    kf = drehung(f(HALS), KOPF_DREH, 'ZYX')
    verforme(K, lambda p: kf(f(HALS + (p - HALS) * 1.08)))          # Kopf etwas größer (Heldenmaß)
    T = {'rumpf': R, 'kopf': K, 'arm_r': arm_r, 'arm_l': arm_l}
    P_r, P_l = f(V(-0.112, 0.0, 0.92)), f(V(0.112, 0.0, 0.92))
    T['bein_r'] = bein(P_r, V(-0.135, 0.015, 0.110), V(0, -1, 0), -14, F)
    T['bein_l'] = bein(P_l, V(0.220, -0.090, 0.112), V(0.3, -1, 0), 22, F)
    gel = {'rumpf': f(V(0, 0, 0.95)), 'kopf': f(HALS), 'arm_l': S_l, 'arm_r': S_r, 'bein_l': P_l, 'bein_r': P_r, 'waffe': G}
    w, o = glieder('funke', T, gel, waffe, mpos, 1.85)
    return w, o, ST
