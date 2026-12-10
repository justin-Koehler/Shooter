"""Funke, "The Voice of the City": Jonas, früher Wache 9 in Lighthaven, mit dem Feuergewehr (Strahlrohr als Mündung).
Stilisierter Held: breite Schultern, schmale Taille, runde, verjüngte Glieder, Gesicht unter dem hochgeklappten Visier,
Atemschutzmaske am Kragen, Einsatzjacke mit Reflexstreifen, Flasche und Halligan auf dem Rücken, Schlauch zum Gewehr.

Aufbau wie gehabt (helden.py): held_funke -> rumpf -> kopf, arm_l, arm_r, waffe (-> muendung); bein_l, bein_r.
Starre Teile ohne Haut: die Haltung (rechts Standbein, links Spielbein, Brust zur Linken gedreht, Kopf zur Kamera) steckt
in den Netzen. Fugen: Kragen am Hals, Schulterpolster über den Schultern, Jackenrock über den Hüften.
"""
import math
import bpy
from mathutils import Vector, Matrix
from gemeinsam import mat
import waffe as W
from helden_teile import V, RAD, ellbogen, gewehr, glieder, riemen, schlauchzug, stab, rohr, auf_rumpf, band, loft, backe, neun
from helden_form import glied, klotz, schale, kugelform, blob, fein, huellring, verforme, haltung, drehung, gewichtet
from helden_funke_kopf import kopf, HALS

ST = [   # Jacke: (z, cx, cy, rx, ry_vorn, ry_hinten, n)
    (0.84, 0, 0.010, 0.156, 0.112, 0.118, 2.3), (0.94, 0, 0.006, 0.160, 0.116, 0.120, 2.3), (1.03, 0, 0.004, 0.146, 0.108, 0.108, 2.2),
    (1.12, 0, -0.002, 0.166, 0.122, 0.112, 2.25), (1.22, 0, -0.010, 0.214, 0.150, 0.122, 2.3), (1.31, 0, -0.016, 0.256, 0.168, 0.132, 2.35),
    (1.38, 0, -0.012, 0.270, 0.162, 0.136, 2.4), (1.44, 0, -0.004, 0.244, 0.140, 0.130, 2.35), (1.49, 0, 0.004, 0.185, 0.110, 0.108, 2.3),
    (1.53, 0, 0.010, 0.110, 0.085, 0.085, 2.1), (1.555, 0, 0.012, 0.060, 0.060, 0.060, 2.0)]
ROCK = [(1.07, 0, 0.004, 0.160, 0.116, 0.114, 2.3, 2), (0.98, 0, 0.006, 0.174, 0.126, 0.126, 2.3, 5), (0.88, 0, 0.010, 0.194, 0.142, 0.144, 2.3, 10),
        (0.78, 0, 0.014, 0.210, 0.156, 0.158, 2.3, 16), (0.70, 0, 0.016, 0.220, 0.164, 0.166, 2.3, 20)]
MITTE, SCHUB = V(0, 0, 1.0), V(-0.018, 0, 0)
BECKEN, BRUST = (4.0, -5.0), (-3.0, 12.0)            # (roll, gier) in Grad
KOPF_DREH = (9.0, 5.0, -4.0)                         # gier, roll, nicken
S0 = 0.25                                            # Schultergelenk ±x bei z 1.425


def farben():
    return dict(
        mantel=mat('matt', '2c313a'), mantel2=mat('matt', '20242b'), hose=mat('matt', '292d34'), band=mat('lack', 'ffb21f'),
        silber=mat('lack', 'e8edf2'), helm=mat('lack', 'd0202c'), rot=mat('lack', 'c81e2a'), rot2=mat('panzer', 'b0141f'),
        messing=mat('chrom', 'c79a3c'), gurt=mat('gummi', '1a1b1e'), leder=mat('gummi', '4a3428'), sohle=mat('gummi', '121315'),
        stiefel=mat('gummi', '1e2024'), dunkel=mat('panzer', '2b2e33'), stahl=mat('metall', '9aa0a8'), flasche=mat('metall', 'c4c9cf'),
        glas=mat('glas', '5e7686'), visier=mat('glas', 'c8701a'), licht=mat('leucht', 'ffb040'), glut=mat('leucht', 'ff6a14'),
        schlauch=mat('matt', '2a2422'), joch=mat('matt', 'a81e28'), maske=mat('gummi', '3a4048'), haut=mat('matt', 'b57a58'), bart=mat('matt', '84593f'), auge=mat('matt', '22160f'), weiss=mat('matt', 'e6ddd2'),
        braue=mat('matt', '33211a'), lippe=mat('matt', '8c5444'))


def streifen(name, a, b, r, F, ecken=16):
    """Reflexstreifen um ein Glied: gelb-orange mit silberner Mitte."""
    a, b = Vector(a), Vector(b)
    m, d = (a + b) / 2, (b - a) * 0.17
    return [glied(name, [a, b], [r + 0.005, r + 0.005], F['band'], (0, -1, 0), ecken, 2.0, 'flach', 1),
            glied(name, [m - d, m + d], [r + 0.008, r + 0.008], F['silber'], (0, -1, 0), ecken, 2.0, 'flach', 1)]


# ------------------------------------------------------------------------------------------------ Rumpf

def rumpf(F):
    sf = fein(ST, 3)
    jacke = loft('jacke', fein(ST, 2), F['mantel'], 32, winkel=70)
    for q in jacke.data.vertices:                   # Brust unter der Jacke
        x, y, z = q.co
        if y < 0:
            q.co.y -= 0.014 * math.exp(-((abs(x) - 0.105) / 0.065) ** 2 - ((z - 1.32) / 0.07) ** 2) * min(1.0, -y / 0.08)
    jacke.data.materials.append(F['joch'])            # rotes Schulterjoch über dem Brustband
    for p in jacke.data.polygons:
        p.material_index = 1 if p.center.z > 1.236 else 0
    R = [jacke, huellring('rock', fein(ROCK, 2), 0.016, F['mantel'], 24, 0.005)]
    rk = fein(ROCK, 2)

    def rockband(z1, z2, d, m):
        a = [s for s in rk if s[0] >= z1][-1]; b = [s for s in rk if s[0] <= z2][0]
        return huellring('rockband', [(z2, *b[1:3], b[3] + d, b[4] + d, b[5] + d, b[6], b[7] + 1), (z1, *a[1:3], a[3] + d, a[4] + d, a[5] + d, a[6], a[7] + 1)], 0.010, m, 32, 0)
    R.append(rockband(0.745, 0.785, 0.010, F['band']))
    rs = sorted(s[:7] for s in rk)
    for sx in (-1, 1):                               # Taschen mit Klappe und Reflexkante auf dem Rock
        for z, gr, m in ((0.835, (0.115, 0.030, 0.120), F['mantel2']), (0.89, (0.125, 0.026, 0.040), F['mantel']), (0.874, (0.126, 0.012, 0.010), F['band'])):
            p, n = auf_rumpf(rs, sx * 0.150, z, True, 0.010 + gr[1] / 2)
            R.append(klotz('rocktasche', gr, p, V(0, 0, 1).cross(n), (0, 0, 1), m, 0.006 if gr[2] > 0.02 else 0.003, 1))
    R.append(rockband(0.759, 0.771, 0.014, F['silber']))
    R.append(band('brustband', sf, 1.195, 1.235, 0.006, F['band'], 32))
    R.append(band('brustlinie', sf, 1.209, 1.221, 0.009, F['silber'], 32))
    R.append(band('guertel', sf, 1.000, 1.062, 0.034, F['gurt'], 32))
    p, n = auf_rumpf(sf, 0.0, 1.031, True, 0.038)
    R.append(klotz('schnalle', (0.080, 0.016, 0.052), p, (1, 0, 0), (0, 0, 1), F['messing'], 0.006))
    R.append(klotz('schnallenfeld', (0.050, 0.010, 0.028), p - V(0, 0.008, 0), (1, 0, 0), (0, 0, 1), F['rot2'], 0.004))
    for sx in (-1, 1):                               # Taschen am Gürtel
        p, n = auf_rumpf(sf, sx * 0.140, 1.020, True, 0.048)
        R.append(klotz('tasche', (0.080, 0.050, 0.090), p, V(0, 0, 1).cross(n), (0, 0, 1), F['mantel2'], 0.012))
    # Leiste mit Haken vorn
    leiste = [auf_rumpf(sf, 0.0, z, True, 0.0)[0] for z in (1.07, 1.14, 1.22, 1.30, 1.38, 1.45, 1.51)]
    R.append(riemen('leiste', leiste, 0.064, 0.013, F['mantel2'], V(0, 0.1, 1.25), 3))
    for z in (1.43, 1.33, 1.13):
        p, n = auf_rumpf(sf, -0.022, z, True, 0.014)
        R.append(klotz('haken', (0.030, 0.010, 0.016), p, (1, 0, 0), (0, 0, 1), F['messing'], 0.004, 1))
    # Kragen: hoch, vorn offen, gelber Rand, rote Kehllasche
    kr = [(1.49, 0, 0.014, 0.104, 0.090, 0.098, 2.2, 26), (1.535, 0, 0.018, 0.094, 0.082, 0.094, 2.2, 32), (1.575, 0, 0.024, 0.100, 0.086, 0.098, 2.2, 40)]
    R.append(huellring('kragen', fein(kr, 2), 0.018, F['mantel'], 20, 0.005))
    R.append(huellring('kragenrand', [(1.566, 0, 0.024, 0.099, 0.085, 0.097, 2.2, 40), (1.582, 0, 0.024, 0.101, 0.087, 0.099, 2.2, 40)], 0.024, F['band'], 28, 0))
    # Atemschutz: Schultergurte, Brustgurt, Funkgerät, Rückenplatte, Flasche, Halligan
    for sx in (-1, 1):
        x = sx * 0.118
        vorn = [auf_rumpf(sf, x, z, True, 0.006)[0] for z in (1.04, 1.16, 1.30, 1.42, 1.49)]
        hin = [auf_rumpf(sf, x, z, False, 0.006)[0] for z in (1.47, 1.36)]
        R.append(riemen('gurt', vorn + [V(x * 1.05, 0.004, 1.548)] + hin, 0.056, 0.016, F['gurt'], V(0, 0.0, 1.2), 3))
        p, n = auf_rumpf(sf, x, 1.10, True, 0.030)
        R.append(klotz('gurtschnalle', (0.070, 0.016, 0.040), p, (1, 0, 0), (0, 0, 1), F['stahl'], 0.005))
    pa, _ = auf_rumpf(sf, -0.118, 1.30, True, 0.026); pb, _ = auf_rumpf(sf, 0.118, 1.30, True, 0.026)
    R.append(riemen('brustgurt', [pa, V(0, pa.y - 0.014, 1.30), pb], 0.034, 0.010, F['gurt'], V(0, 0.1, 1.30), 4))
    R.append(klotz('brustschnalle', (0.044, 0.014, 0.032), V(0, pa.y - 0.026, 1.30), (1, 0, 0), (0, 0, 1), F['dunkel'], 0.005))
    p, n = auf_rumpf(sf, 0.118, 1.37, True, 0.050)
    R.append(klotz('funk', (0.060, 0.036, 0.100), p, (1, 0, 0), (0, 0, 1), F['dunkel'], 0.010))
    R.append(stab('antenne', p + V(0.018, 0, 0.048), p + V(0.024, 0.0, 0.135), 0.0065, F['gurt'], 8))
    R.append(klotz('funklicht', (0.034, 0.006, 0.008), p + V(0, -0.019, 0.030), (1, 0, 0), (0, 0, 1), F['glut'], 0.002))
    R += maske(F, sf)
    R += ruecken(F)
    return R, sf


def maske(F, sf):
    """Atemschutzmaske hängt am Halsband vor der rechten Brust, Lungenautomat rot, Schlauch zum Gurt."""
    m, _ = auf_rumpf(sf, -0.060, 1.345, True, 0.040)
    vor = V(-0.12, -0.62, -0.78).normalized()
    quer = V(1, -0.05, 0.0); quer = (quer - vor * quer.dot(vor)).normalized(); hoch = vor.cross(quer)
    c = m - vor * 0.05
    T = [schale('maske', c, (vor, quer, hoch), (0.050, 0.068, 0.084), (-62, 62), (-58, 60), 0.012, F['maske'], 6, 5),
         schale('maskenglas', c, (vor, quer, hoch), (0.058, 0.070, 0.086), (-46, 46), (-8, 52), 0.004, F['glas'], 6, 3)]
    r0 = c + vor * 0.060 * math.cos(RAD(-32)) + hoch * 0.084 * math.sin(RAD(-32))
    T.append(stab('automat', r0 - vor * 0.006, r0 + vor * 0.030, 0.026, F['rot'], 16, r2=0.022, fase=0.004))
    T.append(rohr('automatring', r0 + vor * 0.018, r0 + vor * 0.026, 0.0255, 0.018, F['messing'], 16))
    T.append(stab('automatgitter', r0 + vor * 0.029, r0 + vor * 0.033, 0.015, F['dunkel'], 12))
    for s in (-1, 1):                                # Halsband hinter den Kragen
        a = c + quer * s * 0.062 + hoch * 0.05
        T.append(schlauchzug('halsband', [a, V(s * 0.085, -0.075, 1.50), V(s * 0.12, 0.0, 1.53)], 0.0055, F['gurt'], 6, 4))
    gp, _ = auf_rumpf(sf, -0.118, 1.12, True, 0.035)
    T.append(schlauchzug('maskenschlauch', [r0 - hoch * 0.02 - vor * 0.01, r0 - hoch * 0.07 + quer * -0.03, gp + V(0.01, -0.03, 0.03), gp],
                         0.013, F['schlauch'], 8, 4))
    return T


def ruecken(F):
    R = [klotz('rueckenplatte', (0.30, 0.040, 0.46), V(0, 0.155, 1.22), (1, 0, 0), (0, 0, 1), F['dunkel'], 0.014)]
    FL = V(0, 0.268, 0)
    R.append(glied('flasche', [FL + V(0, 0, 0.93), FL + V(0, 0, 1.2), FL + V(0, 0, 1.47)], [0.090, 0.092, 0.090], F['flasche'], (0, -1, 0), 24, 2.0, True, 2))
    R.append(glied('flaschenband', [FL + V(0, 0, 1.30), FL + V(0, 0, 1.38)], [0.095, 0.095], F['rot'], (0, -1, 0), 24, 2.0, 'flach', 1))
    for z in (1.06, 1.42):
        R.append(glied('flaschengurt', [FL + V(0, 0, z), FL + V(0, 0, z + 0.035)], [0.097, 0.097], F['gurt'], (0, -1, 0), 24, 2.0, 'flach', 1))
    R.append(stab('ventil', FL + V(0, 0, 0.90), FL + V(0, 0, 0.86), 0.036, F['messing'], 14, fase=0.004))
    R.append(stab('handrad', FL + V(0, 0, 0.865), FL + V(0, 0, 0.848), 0.05, F['rot'], 14, fase=0.004))
    mm = FL + V(-0.07, 0.068, 1.44)
    R.append(stab('manometer', mm, mm + V(-0.03, 0.03, 0.0), 0.034, F['messing'], 16, fase=0.004))
    R.append(stab('anzeige', mm + V(-0.03, 0.03, 0), mm + V(-0.033, 0.033, 0), 0.026, F['glut'], 16))
    ha, hb = V(-0.17, 0.40, 0.98), V(0.235, 0.34, 1.62)
    R += halligan(ha, hb, V(0.25, 1.0, 0.0), F)
    for t in (0.30, 0.62):
        q = ha.lerp(hb, t)
        R.append(riemen('halteriemen', [q + V(-0.03, -0.09, 0.05), q + V(0, 0.028, 0.0), q + V(0.03, -0.09, -0.05)], 0.034, 0.009, F['gurt'], q + V(0, -0.2, 0), 3))
    return R


def halligan(a, b, quer, F):
    a, b = Vector(a), Vector(b)
    ax = (b - a).normalized(); q = Vector(quer); q = (q - ax * q.dot(ax)).normalized(); w = ax.cross(q)
    T = [glied('halligan', [a + ax * 0.05, b - ax * 0.035], [0.017, 0.017], F['stahl'], q, 10, 2.0, 'flach', 1),
         glied('halligangriff', [b - ax * 0.13, b - ax * 0.06], [0.020, 0.020], F['rot'], q, 10, 2.0, 'flach', 1)]
    for s in (-1, 1):
        T.append(klotz('gabel', (0.080, 0.016, 0.024), a + ax * 0.03 + w * s * 0.014 - q * 0.012, ax - q * 0.25, w * s, F['stahl'], 0.004, oben=(1, 0.4)))
    T.append(klotz('dechsel', (0.105, 0.048, 0.016), b + w * 0.05, w, q, F['stahl'], 0.005, oben=(0.75, 1.0)))
    T.append(stab('dorn', b - w * 0.005, b - w * 0.10, 0.017, F['stahl'], 10, r2=0.003))
    return T


def schulterpolster(sx, S, F):
    X, Y, Z = V(sx, 0, 0.25), V(0, 1, 0), V(-sx * 0.25, 0, 1)
    c = S + V(sx * 0.012, 0.004, -0.004)
    T = [schale('polster', c, (X, Y, Z), (0.100, 0.122, 0.094), (-80, 80), (-46, 88), 0.016, F['mantel2'], 6, 3),
         schale('polsterplatte', c + X.normalized() * 0.010, (X, Y, Z), (0.104, 0.116, 0.092), (-68, 68), (-26, 80), 0.014, F['rot'], 6, 3),
         schale('polsterstreifen', c + X.normalized() * 0.012, (X, Y, Z), (0.1155, 0.1275, 0.1035), (-68, 68), (-2, 10), 0.006, F['band'], 12, 1, 0)]
    if sx < 0:                                       # Abzeichen der Wache 9 auf der rechten Schulter
        n = V(-1, -0.35, 0.25).normalized(); m = c + n * 0.112
        T.append(stab('abzeichen', m - n * 0.004, m + n * 0.006, 0.030, F['messing'], 18, fase=0.003))
        T.append(stab('abzeichenfeld', m + n * 0.006, m + n * 0.008, 0.023, F['mantel2'], 18))
        T += neun(m + n * 0.008, n, (0, 0, 1), 0.0085, F['messing'])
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
        r = W.FR[f] * 1.25
        a = p[0] - (p[1] - p[0]).normalized() * 0.010
        T.append(glied('finger', [a] + p, [r * 1.08, r * 1.05, r, r * 0.95, r * 0.9], F['leder'], n_hand, 8, 2.0, True, 2))
    p = [Vector(x) for x in D]
    T.append(glied('daumen', p, [0.0170, 0.0155, 0.0142, 0.0128], F['leder'], n_hand, 10, 2.0, True, 2))
    kn = [Vector(Fp[f][0]) for f in W.FINGER]
    pts = [Vector(t) for t in teller] + [Vector(w) for w in wurzel]
    for k in kn:
        pts += [k + n_hand * 0.017, k - n_hand * 0.015]
    T.append(blob('handteller', pts, F['leder']))
    T.append(glied('knoechel', [k + n_hand * 0.018 for k in reversed(kn)], [(0.011, 0.0075)] * 4, F['rot'], n_hand, 10, 2.4, True, 2))
    backe(T)
    for o in T:
        o.data.transform(M)
    return T, M @ Vector(Wp)


def arm(S, Wg, pol, F, hand):
    E = ellbogen(S, Wg, 0.31, 0.30, pol)
    u, f = (E - S).normalized(), (Wg - E).normalized()
    ob = (0, -1, 0)
    T = [kugelform('schulter', S, (0.078, 0.078, 0.078), F['mantel'], u=16, v=10),
         glied('oberarm', [S, S.lerp(E, 0.5), E], [(0.074, 0.072), (0.070, 0.066), (0.060, 0.058)], F['mantel'], ob, 16),
         kugelform('ellbogen', E, (0.060, 0.060, 0.060), F['mantel'], u=14, v=8),
         glied('unterarm', [E, E.lerp(Wg, 0.35), Wg - f * 0.03], [(0.060, 0.058), (0.064, 0.061), (0.049, 0.047)], F['mantel'], ob, 16)]
    T += streifen('reflex', S + u * 0.16, S + u * 0.21, 0.067, F)
    T += streifen('reflex', E + f * 0.08, E + f * 0.13, 0.058, F)
    pd = E - (S + Wg) / 2; pd = (pd - f * pd.dot(f)).normalized()
    T.append(kugelform('ellbogenschutz', E + pd * 0.035, (0.048, 0.042, 0.03), F['mantel2'], (f, pd.cross(f), pd), 14, 8))
    T.append(glied('stulpe', [Wg + f * 0.012, Wg - f * 0.05, Wg - f * 0.095], [(0.045, 0.043), (0.055, 0.052), (0.066, 0.062)], F['leder'], ob, 16, 2.0, 'flach'))
    T.append(glied('stulpenrand', [Wg - f * 0.086, Wg - f * 0.100], [(0.069, 0.065), (0.069, 0.065)], F['band'], ob, 16, 2.0, 'flach', 1))
    return T + hand, E


def stiefel(A, achse, dreh, F):
    R = Matrix.Rotation(RAD(dreh), 3, 'Z')
    fw, B = R @ V(0, -1, 0), V(A.x, A.y, 0)
    pfad = lambda ts: [B + fw * t + V(0, 0, h) for t, h in ts]
    T = [glied('stiefel', pfad(((-0.07, 0.085), (0.02, 0.088), (0.10, 0.068), (0.165, 0.056))),
               [(0.062, 0.058), (0.066, 0.062), (0.068, 0.046), (0.058, 0.036)], F['stiefel'], (0, 0, 1), 16, 2.6, True, 3),
         glied('sohle', pfad(((-0.085, 0.022), (0.02, 0.022), (0.11, 0.022), (0.185, 0.022))), [(0.068, 0.022), (0.072, 0.022), (0.075, 0.022), (0.064, 0.022)],
               F['sohle'], (0, 0, 1), 14, 3.0, True, 2),
         glied('sohlenrand', pfad(((-0.083, 0.040), (0.02, 0.040), (0.11, 0.040), (0.183, 0.040))), [(0.070, 0.006), (0.074, 0.006), (0.077, 0.006), (0.066, 0.006)],
               F['rot'], (0, 0, 1), 12, 3.0, True, 2)]
    top = A - achse * 0.24
    T.append(glied('schaft', [V(A.x, A.y + 0.012, 0.07), A - achse * 0.10, top], [0.072, 0.070, 0.080], F['stiefel'], fw, 16, 2.0, 'flach'))
    T += streifen('stiefelband', A - achse * 0.17, A - achse * 0.20, 0.077, F, 16)
    for s in (-1, 1):
        q = R @ V(s, 0, 0)
        T.append(klotz('lasche', (0.012, 0.028, 0.055), top + q * 0.082 + V(0, 0, 0.02), (0, 0, 1), q, F['gurt'], 0.005))
    return T


def bein(P, A, pol, dreh, F):
    K = ellbogen(P, A, 0.43, 0.43, pol)
    s = (A - K).normalized()
    hi = (V(0, 1, 0) - s * s.dot(V(0, 1, 0))).normalized()            # Wade nach hinten
    T = [glied('schenkel', [P + V(0, 0, 0.06), P.lerp(K, 0.2), P.lerp(K, 0.5), P.lerp(K, 0.82), K],
               [(0.108, 0.104), (0.110, 0.106), (0.095, 0.091), (0.077, 0.077), (0.071, 0.073)], F['hose'], (0, -1, 0), 16, 2.0, True, 2),
         glied('schienbein', [K, K.lerp(A, 0.22) + hi * 0.012, K.lerp(A, 0.48) + hi * 0.008, K.lerp(A, 0.70)],
               [(0.072, 0.074), (0.084, 0.088), (0.073, 0.075), (0.064, 0.066)], F['hose'], (0, -1, 0), 16, 2.0, 'flach', 2)]
    kv = (V(0, -1, 0) - s * s.dot(V(0, -1, 0))).normalized()
    T.append(schale('knieschutz', K + kv * 0.028, (kv, s.cross(kv), -s), (0.046, 0.058, 0.074), (-70, 70), (-60, 65), 0.014, F['gurt'], 5, 3))
    T.append(glied('aufschlag', [A - s * 0.22, A - s * 0.29], [(0.090, 0.088), (0.085, 0.083)], F['hose'], (0, -1, 0), 16, 2.0, 'flach', 1))
    T += streifen('reflex', A - s * 0.32, A - s * 0.36, 0.084, F, 16)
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
        R += schulterpolster(sx, V(sx * S0, 0, 1.425), F)
    verforme(R, f)
    S_r, S_l = f(V(-S0, 0, 1.425)), f(V(S0, 0, 1.425))
    # Feuergewehr tief vor dem Körper (im Rahmen der gedrehten Brust), Mündung nach vorn links unten
    G = brust(V(-0.100, -0.190, 1.150))
    waffe, M, mpos = gewehr(G, Rc @ V(0.66, -0.55, -0.40), Rc @ V(0, 0, 1), 1.1, RAD(-20))
    cr, cl = griffe()
    hr, Wr = handschuh(cr, M, F)
    hl, Wl = handschuh(cl, M, F)
    arm_r, E_r = arm(S_r, Wr, V(-0.6, 0.75, -0.2), F, hr)
    arm_l, E_l = arm(S_l, Wl, V(0.85, 0.35, -0.3), F, hl)
    print('Reichweite rechts %.3f  links %.3f (max 0.59)' % ((Wr - S_r).length, (Wl - S_l).length))
    # Schlauch: Flaschenventil -> um die rechte Hüfte -> Anschluss hinten links am Gewehr; Tragegurt
    R3 = M.to_3x3().normalized()
    an_s = M @ V(-0.135, 0.046, 0.068); an_d = (R3 @ V(-0.023, 0.020, -0.004)).normalized()
    R.append(schlauchzug('schlauch', [f(V(0, 0.268, 0.85)), f(V(-0.10, 0.25, 0.84)), f(V(-0.245, 0.12, 0.86)), f(V(-0.27, -0.05, 0.93)),
                                      an_s + an_d * 0.10 + V(0, 0, -0.04), an_s + an_d * 0.02], 0.018, F['schlauch'], 10, 4))
    sg = M @ V(-0.22, 0.0, 0.125)
    gp = f(auf_rumpf(sf, -0.118, 1.30, True, 0.026)[0])
    R.append(riemen('trageriemen', [sg, sg.lerp(gp, 0.5) + V(0, -0.02, 0.0), gp], 0.030, 0.008, F['gurt'], V(-0.05, 0.2, 1.2), 4))
    K = kopf(F)
    kf = drehung(f(HALS), KOPF_DREH, 'ZYX')
    verforme(K, lambda p: kf(f(HALS + (p - HALS) * 1.05)))          # Kopf etwas größer (Heldenmaß)
    T = {'rumpf': R, 'kopf': K, 'arm_r': arm_r, 'arm_l': arm_l}
    P_r, P_l = f(V(-0.10, 0.0, 0.92)), f(V(0.10, 0.0, 0.92))
    T['bein_r'] = bein(P_r, V(-0.100, 0.015, 0.100), V(0, -1, 0), -8, F)
    T['bein_l'] = bein(P_l, V(0.205, -0.100, 0.105), V(0.3, -1, 0), 18, F)
    gel = {'rumpf': f(V(0, 0, 0.95)), 'kopf': f(HALS), 'arm_l': S_l, 'arm_r': S_r, 'bein_l': P_l, 'bein_r': P_r, 'waffe': G}
    w, o = glieder('funke', T, gel, waffe, mpos, 1.85)
    return w, o, ST
