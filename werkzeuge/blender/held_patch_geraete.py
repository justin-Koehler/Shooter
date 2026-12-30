"""Patchs Geräte: Medi (Pflegedrohne), Buddy (Geschütz auf Beinen), Bumper (Federplatte), Dome (Schildgenerator)."""
import math
from held_patch_form import *

X, Y, Z = V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)


def gesicht(K, F, uv, r, bild, ab=0.006, wolbung=0.006, n=3.4, dick=0.006, ecken=32, fein=(8, 5)):
    """Schwarzer Schirm mit Dichtung und Bildfläche davor. -> (Teile, Bildfläche, Ort)"""
    T = [wulst('dichtung', K, 'v', uv, (r[0] + dick * 0.4, r[1] + dick * 0.4), dick, F['dunkel'], n, ecken, 6, 0.001, 0.9),
         platte('schirm', K, 'v', uv, r, F['schirm'], ab * 0.4, 0.005, 0.0015, n, ecken, 3, wolbung)]
    D = [display(K, 'v', uv, bild, F['display'], ab * 0.4 + 0.0025, wolbung, r, *fein)]
    return T, D, K.p('v', *uv)[0]


def medi(F):
    """Schwebende Reparaturdrohne mit Haube und zwei Flügeln; Ursprung in der Mitte."""
    K = Kissen((0, 0, 0), (0.122, 0.098, 0.105), 2.9)
    T = [K.netz('rumpf', F['creme'], 10)]
    G, D, do = gesicht(K, F, (0, -0.004), (0.090, 0.060), (0.146, 0.088))
    T += G
    # Haube: cremefarbenes Käppchen mit orangem Band und Plus
    H_ = Kissen((0, 0.016, 0.118), (0.080, 0.062, 0.040), 3.0, lambda q: (1 + 0.10 * q.z, 1 + 0.05 * q.z))
    T.append(H_.netz('haube', F['creme'], 8))
    T.append(drehteil('haubenband', [(0.070, 0), (0.079, 0.003), (0.079, 0.017), (0.070, 0.020)], (0, 0, 0), Z, F['orange'], 28, zu=True))
    for q in T[-1].data.vertices:
        q.co = V(q.co.x * 1.06, q.co.y * 0.86 + 0.012, q.co.z + 0.086)
    T.append(relief('plus', H_, 'v', (0, 0.004), PLUS, 0.0155, F['orange'], 0.005, 0.002, 1, 0.0012))
    # Flügelgelenke, Heilstrahler unten, Greiferchen
    for x in (-1, 1):
        T.append(buchse('gelenk', (x * 0.108, 0.010, 0.016), (x * 0.136, 0.010, 0.016), 0.026, F['dunkel'], 0.005, 16))
        a = V(x * 0.052, -0.010, -0.090)
        T.append(glied('beinchen', [a, a + V(x * 0.014, -0.004, -0.030), a + V(x * 0.006, -0.018, -0.055)], [0.0085, 0.0080, 0.0070], F['dunkel'], (0, -1, 0), 8, 2.0, True, 2))
        T.append(kugelform('fuesschen', a + V(x * 0.006, -0.020, -0.060), (0.013, 0.015, 0.009), F['orange'], u=10, v=6))
    T.append(drehteil('strahler', [(0, 0.02), (0.034, 0.02), (0.040, 0.0), (0.036, -0.016), (0.026, -0.016), (0.024, -0.010), (0, -0.010)], (0, 0.010, -0.104), Z, F['orange'], 20))
    T.append(drehteil('strahlerlicht', [(0.025, -0.011), (0.014, -0.020), (0, -0.023)], (0, 0.010, -0.104), Z, F['mint'], 16))
    T.append(platte('heck', K, 'h', (0, 0), (0.062, 0.050), F['orange'], 0.007, 0.004, 0.003, 3.0, 24, 1))
    T.append(relief('heckplus', K, 'h', (0, 0), PLUS, 0.019, F['creme'], 0.011, 0.0, 1, 0.0012))

    def fluegel(s):
        g = V(s * 0.134, 0.010, 0.016)
        L = [kugelform('kugel', g + X * s * 0.004, (0.020,) * 3, F['dunkel'], u=12, v=8)]
        for i, (w, l, f) in enumerate(((38, 0.125, 'orange'), (12, 0.110, 'creme'), (-14, 0.085, 'creme'))):
            d = V(s * math.cos(RAD(w)), 0.10, math.sin(RAD(w))).normalized()
            a = g + d * 0.014
            L.append(glied('feder', [a, a + d * l * 0.35, a + d * l * 0.75, a + d * l], [(0.010, 0.007), (0.020, 0.009), (0.022, 0.008), (0.012, 0.005)], F[f], (0, -1, 0), 10, 2.4, True, 2))
        d = V(s * math.cos(RAD(38)), 0.10, math.sin(RAD(38))).normalized()
        L.append(platte('federlicht', Ebene(g + d * 0.088 - Y * 0.0085, d * s, Z), '', (0, 0), (0.018, 0.0055), F['mint'], 0.0015, 0.003, 0.0006, 2.0, 12, 1))
        return L, g
    fl, gl = fluegel(1); fr, gr = fluegel(-1)
    return baue('patch_medi', {'teile': T, 'kinder': {'fluegel_l': {'teile': fl, 'ort': gl}, 'fluegel_r': {'teile': fr, 'ort': gr}, 'display': {'teile': D, 'ort': do}}})


def buddy(F):
    """Kleines Geschütz auf zwei Vogelbeinen."""
    H0 = V(0, 0, 0.345)
    T = [Kissen((0, 0, 0.290), (0.092, 0.080, 0.050), 3.2).netz('becken', F['dunkel'], 6),
         drehteil('drehkranz', [(0, 0), (0.070, 0), (0.078, 0.006), (0.078, 0.018), (0, 0.018)], (0, 0, 0.327), Z, F['orange'], 24)]
    for x in (-1, 1):
        T.append(buchse('hueftlager', (x * 0.080, 0, 0.285), (x * 0.104, 0, 0.285), 0.040, F['stahl'], 0.006, 16))
    K = Kissen((0, 0, 0.480), (0.158, 0.135, 0.118), 3.3, lambda q: (1 - 0.05 * q.z, 1))
    C = [K.netz('kopf', F['creme'], 10), balg('hals', H0, H0 + Z * 0.040, 0.060, 2, F['gummi'], 18)]
    G, D, do = gesicht(K, F, (0, -0.012), (0.116, 0.070), (0.190, 0.106))
    C += G
    # Rohr auf dem Kopf mit orangem Sattel
    a = V(0, 0.02, 0.632)
    C.append(klotz('sattel', (0.110, 0.150, 0.060), V(0, 0.030, 0.600), X, Z, F['orange'], 0.018, 3))
    C.append(buchse('rohrmantel', a + Y * 0.075, a - Y * 0.090, 0.046, F['creme'], 0.010, 22))
    C.append(buchse('rohr', a - Y * 0.085, a - Y * 0.180, 0.028, F['dunkel'], 0.004, 18))
    C.append(drehteil('mund', [(0, 0), (0.040, 0), (0.046, 0.006), (0.046, 0.040), (0.040, 0.046), (0.024, 0.046), (0.022, 0.020), (0, 0.020)], a - Y * 0.172, -Y, F['orange'], 22))
    C.append(drehteil('mundlicht', [(0.0225, 0.021), (0, 0.024)], a - Y * 0.172, -Y, F['mint'], 14))
    C.append(torus('rohrring', a - Y * 0.045, Y, 0.046, 0.006, F['orange'], 22, 6))
    for x, s in ((1, 'l'), (-1, 'r')):
        c = V(x * 0.146, 0, 0.476)
        C.append(drehteil('ohr', [(0, 0), (0.056, 0), (0.060, 0.006), (0.060, 0.022), (0.052, 0.031), (0.030, 0.033), (0.028, 0.029), (0, 0.029)], c, X * x, F['orange'], 22))
        C.append(drehteil('ohrlicht', [(0.026, 0.026), (0.022, 0.034), (0, 0.037)], c, X * x, F['mint'], 14))
    C.append(platte('ruecken', K, 'h', (0, 0), (0.090, 0.066), F['orange'], 0.008, 0.005, 0.004, 3.4, 26, 1))
    C.append(relief('rueckenplus', K, 'h', (0, 0), PLUS, 0.024, F['creme'], 0.012, 0.0, 1, 0.0014))

    def bein(x):
        P = V(x * 0.112, 0, 0.285); k = V(x * 0.124, 0.075, 0.178); A = V(x * 0.128, -0.005, 0.066)
        u, f = (k - P).normalized(), (A - k).normalized()
        L = [buchse('hueftscheibe', P - X * x * 0.010, P + X * x * 0.034, 0.044, F['orange'], 0.008, 20),
             buchse('schenkel', P + u * 0.03 + X * x * 0.006, k, 0.025, F['creme'], 0.006, 14, 0.021),
             buchse('knie', k - X * 0.026, k + X * 0.026, 0.028, F['dunkel'], 0.005, 16),
             stab('schienbein', k, A, 0.014, F['metall'], 12),
             buchse('wade', k + f * 0.024, k + f * 0.070, 0.022, F['stahl'], 0.004, 14),
             kugelform('knoechel', A, (0.022,) * 3, F['dunkel'], u=12, v=8)]
        B = V(A.x, A.y - 0.016, 0)
        L.append(drehteil('sohle', [(0, 0), (0.064, 0), (0.070, 0.005), (0.070, 0.016), (0, 0.016)], B, Z, F['gummi'], 22))
        L.append(drehteil('fuss', [(0, 0.014), (0.070, 0.014), (0.076, 0.020), (0.076, 0.034), (0.066, 0.045), (0.044, 0.050), (0, 0.052)], B, Z, F['orange'], 22))
        return L, P
    l, pl = bein(1); r, pr = bein(-1)
    return baue('patch_buddy', {'teile': T, 'kinder': {
        'kopf': {'teile': C, 'ort': H0, 'kinder': {'muendung': {'punkt': True, 'ort': a - Y * 0.220}, 'display': {'teile': D, 'ort': do}}},
        'bein_l': {'teile': l, 'ort': pl}, 'bein_r': {'teile': r, 'ort': pr}}})


def warnring(name, profil, c, F, ecken, je, a='gelb', b='fuge', schraeg=0):
    """Drehteil mit Warnstreifen: je 'je' Sektoren wechselt die Farbe."""
    from held_volta_form import drehteil as genau                               # feste Eckenzahl: gleich breite Streifen
    o = genau(name, profil, c, Z, F[a], ecken, True)
    o.data.materials.append(F[b])
    for p in o.data.polygons:
        d = p.center - Vector(c)
        w = (math.atan2(d.y, d.x) / (2 * math.pi) * ecken) % ecken
        p.material_index = int(w // je) % 2
    return o


def bumper(F):
    """Federplattform: Fußring, vier Federn, Kolben; die Deckplatte darf 5 cm einsinken."""
    T = [drehteil('fussplatte', [(0, 0.0), (0.440, 0.0), (0.460, 0.012), (0.460, 0.040), (0.430, 0.052), (0, 0.052)], (0, 0, 0), Z, F['dunkel'], 48),
         drehteil('fusswulst', [(0.440, 0.004), (0.520, 0.004), (0.545, 0.022), (0.545, 0.044), (0.520, 0.062), (0.440, 0.066)], (0, 0, 0), Z, F['stahl'], 48, zu=True),
         buchse('kolben', (0, 0, 0.05), (0, 0, 0.168), 0.110, F['metall'], 0.010, 28),
         buchse('kolbenfuss', (0, 0, 0.045), (0, 0, 0.100), 0.150, F['orange'], 0.016, 28)]
    for i in range(6):
        w = math.pi / 6 + math.pi / 3 * i
        c = V(math.cos(w), math.sin(w), 0) * 0.395
        T.append(feder('feder', c + Z * 0.050, c + Z * 0.186, 0.052, 0.0125, 3, F['orange'], 10, 5))
        q = V(math.cos(w), math.sin(w), 0) * 0.505
        T.append(drehteil('bolzen', [(0.020, 0.055), (0.020, 0.068), (0.013, 0.074), (0, 0.074)], q, Z, F['metall'], 8))
    P_ = [drehteil('platte', [(0, 0.196), (0.440, 0.196), (0.440, 0.232), (0.430, 0.240), (0.200, 0.246), (0, 0.247)], (0, 0, 0), Z, F['dunkel'], 48),
          warnring('rand', [(0.420, 0.186), (0.535, 0.186), (0.550, 0.196), (0.550, 0.228), (0.530, 0.246), (0.440, 0.250), (0.420, 0.240)], (0, 0, 0), F, 48, 3),
          drehteil('randlicht', [(0.418, 0.240), (0.432, 0.240), (0.432, 0.2495), (0.418, 0.2495)], (0, 0, 0), Z, F['mint'], 48, zu=True)]
    E = Ebene((0, 0, 0.2445), X, Y)
    for i in range(3):                                                          # drei Pfeile nach außen, dreifach gedreht
        w = 2 * math.pi * i / 3 + math.pi / 2
        d = V(math.cos(w), math.sin(w), 0); q = Z.cross(d)
        for j in (0, 1):
            pf = [(0.055, 0), (0.0, 0.085), (-0.048, 0.085), (0.007, 0), (-0.048, -0.085), (0.0, -0.085)]
            P_.append(an(prisma('pfeil', pf, 0.012, F['gelb'], 0.0, ebene='xz'), d * (0.170 + 0.105 * j) + Z * 0.246, d, q))
    P_.append(drehteil('nabe', [(0, 0.240), (0.085, 0.240), (0.085, 0.250), (0.074, 0.2545), (0, 0.255)], (0, 0, -0.005), Z, F['orange'], 28))
    return baue('patch_bumper', {'teile': T, 'kinder': {'platte': {'teile': P_, 'ort': (0, 0, 0.200)}}})


def dome(F):
    """Schildgenerator: drei Beine, ein großes Auge."""
    c = V(0, 0, 0.400)
    T = [drehteil('sockel', [(0, 0.135), (0.090, 0.135), (0.120, 0.150), (0.130, 0.170), (0.130, 0.205), (0.112, 0.222), (0, 0.224)], (0, 0, 0), Z, F['creme'], 32),
         drehteil('sockelband', [(0.124, 0.176), (0.137, 0.179), (0.137, 0.196), (0.124, 0.199)], (0, 0, 0), Z, F['orange'], 32, zu=True),
         drehteil('kern', [(0, 0.120), (0.060, 0.112), (0.070, 0.120), (0.070, 0.140), (0, 0.140)], (0, 0, 0), Z, F['mint'], 20),
         drehteil('schale', [(0.030, 0.215), (0.070, 0.220), (0.112, 0.246), (0.139, 0.280), (0.152, 0.312), (0.162, 0.312), (0.150, 0.270), (0.118, 0.226), (0.080, 0.205), (0.030, 0.205)], (0, 0, 0), Z, F['dunkel'], 32, zu=True)]
    for x in (-1, 1):                                                           # Gabel hält das Auge
        T.append(klotz('gabel', (0.026, 0.066, 0.140), V(x * 0.171, 0, 0.330), X, Z, F['creme'], 0.010, 2))
        T.append(buchse('gabelbolzen', (x * 0.150, 0, 0.400), (x * 0.198, 0, 0.400), 0.040, F['orange'], 0.008, 20))
        T.append(klotz('gabelfuss', (0.090, 0.060, 0.034), V(x * 0.146, 0, 0.262), V(1, 0, x * 0.35), Z, F['dunkel'], 0.010, 2))
    for i in range(3):
        w = -math.pi / 2 + 2 * math.pi * i / 3
        d = V(math.cos(w), math.sin(w), 0); q = Z.cross(d)
        a, k, e = d * 0.095 + Z * 0.180, d * 0.205 + Z * 0.205, d * 0.262 + Z * 0.040
        T.append(glied('oberbein', [a, k], [0.024, 0.021], F['stahl'], Z, 12, 2.0, True, 1))
        T.append(buchse('knie', k - q * 0.028, k + q * 0.028, 0.030, F['orange'], 0.006, 16))
        T.append(glied('unterbein', [k, k.lerp(e, 0.5), e], [(0.022, 0.018), (0.027, 0.022), (0.020, 0.017)], F['creme'], d, 12, 2.6, True, 2))
        T.append(drehteil('fuss', [(0, 0), (0.044, 0), (0.050, 0.005), (0.050, 0.020), (0.038, 0.032), (0, 0.036)], d * 0.268, Z, F['gummi'], 18))
    K = Kissen(c, (0.140, 0.140, 0.140), 2.0)
    A = [K.netz('augapfel', F['creme'], 9)]
    G, D, do = gesicht(K, F, (0, 0), (0.098, 0.098), (0.136, 0.136), 0.006, 0.010, 2.0, 0.009, 36, (8, 8))
    A += G
    A.append(torus('augenring', c + Y * 0.040, Y, 0.137, 0.009, F['orange'], 32, 6))
    # Schildstrahler obenauf
    A.append(drehteil('strahler', [(0, 0.120), (0.052, 0.120), (0.060, 0.136), (0.056, 0.150), (0.040, 0.156), (0, 0.156)], c, Z, F['orange'], 24))
    A.append(drehteil('strahlerlicht', [(0.034, 0.150), (0.034, 0.176), (0.024, 0.192), (0, 0.198)], c, Z, F['mint'], 26))
    A.append(platte('heck', K, 'h', (0, 0), (0.062, 0.062), F['orange'], 0.007, 0.005, 0.003, 2.0, 24, 1))
    return baue('patch_dome', {'teile': T, 'kinder': {'auge': {'teile': A, 'ort': c, 'kinder': {'display': {'teile': D, 'ort': do}}}}})
