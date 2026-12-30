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
    """Schwebende Reparaturdrohne: große weiche Kugel, Heiltank auf dem Rücken, Stummelflügel, ein Reparaturarm; Ursprung in der Mitte."""
    K = Kissen((0, 0, 0), (0.168, 0.148, 0.146), 2.35)
    T = [K.netz('rumpf', F['weiss'], 12)]
    G, D, do = gesicht(K, F, (0, 0.006), (0.128, 0.088), (0.214, 0.138), 0.006, 0.008, 2.6, 0.007, 36, (10, 7))
    T += G
    T.append(torus('bauchband', (0, 0.006, -0.088), Z, 0.142, 0.010, F['mintlack'], 34, 6))
    # Heiltank: durchsichtiges Rohr quer auf dem Rücken, mit Kappen und Haltebügeln
    t0 = V(0, 0.074, 0.166)
    T += [buchse('tank', t0 - X * 0.100, t0 + X * 0.100, 0.060, F['mint'], 0.012, 26), torus('tankbuegel', t0 - X * 0.034, X, 0.061, 0.0065, F['dunkel'], 24, 5), torus('tankbuegel', t0 + X * 0.034, X, 0.061, 0.0065, F['dunkel'], 24, 5)]
    for x in (-1, 1): T.append(drehteil('tankkappe', [(0, 0.088), (0.064, 0.088), (0.067, 0.092), (0.064, 0.106), (0.046, 0.114), (0, 0.116)], t0, X * x, F['weiss'], 26)); T.append(drehteil('tankventil', [(0.018, 0.112), (0.018, 0.130), (0.012, 0.134), (0, 0.134)], t0, X * x, F['rosa' if x > 0 else 'messing'], 12))
    T.append(glied('schlauch', [t0 + V(0.118, -0.004, 0), t0 + V(0.158, -0.050, -0.020), V(0.176, 0.010, -0.060), V(0.140, -0.040, -0.104)], [0.010] * 4, F['gummi'], Z, 8, 2.0, True, 4))
    # Rotes Plus auf der Stirn, Pflaster, Herz
    q = K.p('o', 0, -0.066)[0]
    T.append(platte('plusscheibe', K, 'o', (0, -0.062), (0.040, 0.040), F['rosa'], 0.006, 0.003, 0.002, 2.0, 24, 2)); T.append(relief('plus', K, 'o', (0, -0.062), PLUS, 0.017, F['weiss'], 0.011, 0.0, 1, 0.0014))
    T += pflaster(K, 'l', (-0.050, 0.070), 0.036, F, 0.5) + pflaster(K, 'h', (0.060, -0.060), 0.034, F, -0.6)
    T.append(form('herz', K, 'r', (0.040, 0.052), [(0.030 * a, 0.030 * b) for a, b in ((0, -1), (-0.62, -0.38), (-1, 0.22), (-0.78, 0.74), (-0.36, 0.80), (0, 0.42), (0.36, 0.80), (0.78, 0.74), (1, 0.22), (0.62, -0.38))], F['rosa'], 0.2))
    # Strahler unten
    T.append(drehteil('strahler', [(0, 0.02), (0.050, 0.02), (0.060, 0.0), (0.054, -0.022), (0.040, -0.022), (0.036, -0.012), (0, -0.012)], (0, 0.006, -0.146), Z, F['mintlack'], 24))
    T.append(drehteil('strahlerlicht', [(0.037, -0.013), (0.020, -0.026), (0, -0.030)], (0, 0.006, -0.146), Z, F['mint'], 18))
    # Ein Reparaturarm vorn unten: zwei Glieder, Lötspitze
    a, e, h = V(-0.104, -0.060, -0.112), V(-0.176, -0.118, -0.150), V(-0.120, -0.206, -0.126)
    T += [kugelform('armkugel', a, (0.024,) * 3, F['dunkel'], u=14, v=10), buchse('oberarm', a, e, 0.013, F['weiss'], 0.003, 12), kugelform('armkugel', e, (0.018,) * 3, F['mintlack'], u=12, v=8), buchse('unterarm', e, h, 0.0115, F['metall'], 0.003, 12), buchse('loetkolben', h, h + (h - e).normalized() * 0.034, 0.015, F['rosa'], 0.004, 14), stab('loetspitze', h + (h - e).normalized() * 0.03, h + (h - e).normalized() * 0.066, 0.006, F['kupfer'], 10, r2=0.0015)]

    def fluegel(s):
        g = V(s * 0.166, 0.030, 0.030)
        d = V(s, 0.10, 0.24).normalized()
        L = [kugelform('kugel', g, (0.026,) * 3, F['dunkel'], u=14, v=10), glied('fluegel', [g + d * 0.014, g + d * 0.050, g + d * 0.092, g + d * 0.118], [(0.024, 0.010), (0.046, 0.013), (0.042, 0.011), (0.020, 0.006)], F['weiss'], Z, 16, 2.6, True, 3),
             glied('fluegelkante', [g + d * 0.030 - Y * 0.042, g + d * 0.070 - Y * 0.050, g + d * 0.108 - Y * 0.034], [0.0075, 0.0085, 0.0065], F['mintlack'], Z, 8, 2.0, True, 3), kugelform('fluegellicht', g + d * 0.118, (0.010,) * 3, F['mint'], u=10, v=8)]
        return L, g
    fl, gl = fluegel(1); fr, gr = fluegel(-1)
    return baue('patch_medi', {'teile': T, 'kinder': {'fluegel_l': {'teile': fl, 'ort': gl}, 'fluegel_r': {'teile': fr, 'ort': gr}, 'display': {'teile': D, 'ort': do}}})


def buddy(F):
    """Kleines freches Geschütz: gepanzerter Kasten, übergroßer Lauf, Munitionskasten, Schulterplatten, zwei Stampfbeine."""
    H0 = V(0, 0, 0.305)
    T = [Kissen((0, 0, 0.255), (0.112, 0.096, 0.054), 3.6).netz('becken', F['dunkel'], 8),
         drehteil('drehkranz', [(0, 0), (0.088, 0), (0.097, 0.006), (0.097, 0.020), (0, 0.020)], (0, 0, 0.291), Z, F['orange'], 26)]
    for x in (-1, 1):
        T.append(buchse('hueftlager', (x * 0.098, 0, 0.250), (x * 0.126, 0, 0.250), 0.046, F['stahl'], 0.006, 18))
    K = Kissen((0, 0, 0.440), (0.176, 0.150, 0.122), 5.0, lambda q: (1 - 0.10 * q.z, 1 - 0.06 * q.z))
    C = [K.netz('kopf', F['creme'], 12), balg('hals', H0, H0 + Z * 0.034, 0.074, 2, F['gummi'], 20)]
    G, D, do = gesicht(K, F, (0, -0.016), (0.128, 0.070), (0.212, 0.108), 0.006, 0.004, 5.0, 0.008)
    C += G
    C.append(klotz('stirnpanzer', (0.250, 0.030, 0.040), V(0, -0.142, 0.532), X, V(0, -0.5, 1), F['orange'], 0.010, 3))    # Augenbraue aus Stahl
    for x in (-0.095, 0.095): C.append(drehteil('mutter', [(0.010, 0), (0.010, 0.007), (0.005, 0.008), (0, 0.008)], V(x, -0.150, 0.550), V(0, -0.5, 1), F['metall'], 6, winkel=30))
    # Geschützlauf: dick, mit Kühlmantel und Mündungsbremse
    a = V(0, 0.010, 0.628)
    C += [klotz('sattel', (0.130, 0.190, 0.070), V(0, 0.022, 0.572), X, Z, F['dunkel'], 0.016, 3), buchse('verschluss', a + Y * 0.125, a - Y * 0.060, 0.066, F['orange'], 0.012, 26), buchse('verschlussende', a + Y * 0.146, a + Y * 0.120, 0.044, F['dunkel'], 0.008, 20), klotz('kammergriff', (0.050, 0.018, 0.018), a + V(-0.082, 0.070, 0.010), X, Z, F['metall'], 0.004, 2)]
    L = [buchse('rohr', a - Y * 0.050, a - Y * 0.330, 0.034, F['dunkel'], 0.004, 20)]
    for i in range(5): L.append(buchse('kuehlring', a - Y * (0.076 + 0.030 * i), a - Y * (0.092 + 0.030 * i), 0.048, F['metall' if i % 2 else 'stahl'], 0.003, 20))
    L.append(drehteil('mund', [(0, 0), (0.044, 0), (0.056, 0.008), (0.056, 0.058), (0.048, 0.066), (0.030, 0.066), (0.027, 0.030), (0, 0.030)], a - Y * 0.290, -Y, F['orange'], 24)); L.append(drehteil('mundlicht', [(0.0275, 0.031), (0, 0.034)], a - Y * 0.290, -Y, F['warn'], 14))
    for w in (0, 1, 2, 3): L.append(klotz('mundschlitz', (0.012, 0.028, 0.006), a - Y * 0.322 + V(math.cos(w * math.pi / 2 + 0.78), 0, math.sin(w * math.pi / 2 + 0.78)) * 0.0555, V(-math.sin(w * math.pi / 2 + 0.78), 0, math.cos(w * math.pi / 2 + 0.78)), V(math.cos(w * math.pi / 2 + 0.78), 0, math.sin(w * math.pi / 2 + 0.78)), F['fuge'], 0.002, 1))
    # Munitionskasten rechts mit Gurt, Schulterplatten, Abschussstriche
    m = V(-0.226, 0.034, 0.446)
    C += [klotz('munition', (0.082, 0.150, 0.124), m, X, Z, F['gruen'], 0.010, 2), klotz('munitionsdeckel', (0.090, 0.158, 0.026), m + Z * 0.066, X, Z, F['dunkel'], 0.007, 2)]
    E = Ebene(m - Y * 0.0755, X, Z); C.append(text('AMMO', E, 'v', (0, 0.012), 0.0165, F['gelb'], 0.002)); C.append(klotz('streifen', (0.060, 0.008, 0.003), m + V(0, -0.0755, -0.026), X, -Y, F['gelb'], 0.001, 1))
    weg = lambda t: (m + V(0.010, -0.010, 0.074)).lerp(a + V(-0.056, 0.030, 0.0), t) + Z * 0.036 * math.sin(math.pi * t)
    C.append(glied('gurtband', [weg(i / 6) - Z * 0.006 for i in range(7)], [(0.0045, 0.016)] * 7, F['fuge'], Y, 8, 4.0, True, 2))
    for i in range(9):
        q = weg(i / 8)
        C.append(buchse('patrone', q - Y * 0.026, q + Y * 0.020, 0.0095, F['messing'], 0.002, 8)); C.append(stab('patronenspitze', q - Y * 0.026, q - Y * 0.042, 0.008, F['kupfer'], 8, r2=0.002))
    for x in (-1, 1):
        S = Kissen((x * 0.196, -0.012, 0.500), (0.050, 0.092, 0.060), 3.2, lambda q: (1 - 0.25 * q.z, 1 - 0.08 * q.z)) if x > 0 else Kissen((-0.182, -0.090, 0.516), (0.038, 0.046, 0.040), 3.2)
        C.append(S.netz('schulterplatte', F['orange'], 8)); C += schrauben(S, 'l' if x > 0 else 'r', [(-0.045, 0.0), (0.045, 0.0)] if x > 0 else [(0, 0)], 0.009, F['metall'], F['fuge'])
    for i in range(5):                                                      # vier Striche und der Querstrich
        u, v, w, l = ((-0.062 + 0.020 * i), -0.050, 0.08 * math.sin(i * 2.1), 0.024) if i < 4 else (-0.032, -0.050, 1.25, 0.044)
        C.append(platte('abschuss', K, 'l', (u, v), (0.0036, l), F['rot'], 0.0032 + 0.001 * (i == 4), 0.002, 0.0004, 6.0, 10, 1, dreh=w))
    C.append(platte('ruecken', K, 'h', (0, -0.010), (0.104, 0.070), F['stahl'], 0.009, 0.005, 0.004, 5.0, 28, 1))
    for i in range(4): C.append(platte('luefter', K, 'h', (0, -0.052 + 0.028 * i), (0.076, 0.007), F['fuge'], 0.0115, 0.0, 0.001, 4.0, 14, 1))
    C += gemalt(K, 'l', (0.062, -0.052), 0.026, F, 'gelb', 0.002, 0.11)

    def bein(x):
        P = V(x * 0.134, 0, 0.250); k = V(x * 0.150, 0.066, 0.158); A = V(x * 0.150, -0.006, 0.066)
        u, f = (k - P).normalized(), (A - k).normalized()
        L = [buchse('hueftscheibe', P - X * x * 0.010, P + X * x * 0.040, 0.052, F['orange'], 0.009, 22),
             buchse('schenkel', P + u * 0.03 + X * x * 0.006, k, 0.031, F['creme' if x > 0 else 'metall'], 0.006, 16, 0.027),
             buchse('knie', k - X * 0.032, k + X * 0.032, 0.033, F['dunkel'], 0.005, 18),
             stab('schienbein', k, A, 0.018, F['metall'], 12),
             buchse('wade', k + f * 0.022, k + f * 0.074, 0.029, F['stahl'], 0.005, 16),
             kugelform('knoechel', A, (0.026,) * 3, F['dunkel'], u=12, v=8)]
        L.append(klotz('fuss', (0.112, 0.176, 0.046), V(A.x, A.y - 0.030, 0.037), X, Z, F['orange'], 0.014, 3, oben=(0.78, 0.72))); L.append(klotz('sohle', (0.120, 0.186, 0.018), V(A.x, A.y - 0.030, 0.009), X, Z, F['gummi'], 0.006, 2))
        for q in (-1, 0, 1): L.append(klotz('zehe', (0.030, 0.040, 0.026), V(A.x + q * 0.038, A.y - 0.118, 0.018), X, Z, F['metall'], 0.007, 2))
        return L, P
    l, pl = bein(1); r, pr = bein(-1)
    return baue('patch_buddy', {'teile': T, 'kinder': {
        'kopf': {'teile': C, 'ort': H0, 'kinder': {'lauf': {'teile': L, 'ort': a}, 'muendung': {'punkt': True, 'ort': a - Y * 0.380}, 'display': {'teile': D, 'ort': do}}},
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
