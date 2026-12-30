"""Patch selbst: held_patch (1,20 m), der kleine Wartungsroboter mit dem viel zu großen Rucksack."""
import math
from held_patch_form import *
from held_patch_waffe import pistole_an

KOPF_M = V(0, -0.030, 0.965)
SCHIRM = dict(uv=(0, -0.020), r=(0.254, 0.166))
KOPF_R = (0.313, 0.222, 0.250)


def kopf(F):
    K = Kissen(KOPF_M, KOPF_R, 3.6, lambda q: (1 - 0.05 * q.z, 1 - 0.03 * q.z))
    T = [K.netz('kopfschale', F['creme'], 17)]
    # Schirm: dunkle Dichtung, gewölbtes schwarzes Glas
    uv, r = SCHIRM['uv'], SCHIRM['r']
    T.append(wulst('dichtung', K, 'v', uv, (r[0] + 0.004, r[1] + 0.004), 0.0115, F['dunkel'], 3.6, 52, 6, 0.002, 0.9))
    T.append(platte('schirm', K, 'v', uv, r, F['schirm'], 0.004, 0.006, 0.002, 3.6, 48, 5, 0.012))
    D = [display(K, 'v', uv, (0.428, 0.256), F['display'], 0.0075, 0.012, r, 14, 9)]
    # orange Stirnplatte bis auf den Scheitel, Naht hinten herum
    T.append(platte('scheitel', K, 'o', (0.0, 0.035), (0.105, 0.120), F['orange'], 0.007, 0.006, 0.004, 3.2, 36, 3))
    T += schrauben(K, 'o', [(-0.075, 0.125), (0.078, 0.120)], 0.009, F['metall'], F['fuge'])
    T.append(platte('hinterkopf', K, 'h', (0, -0.02), (0.150, 0.100), F['creme2'], 0.007, 0.006, 0.004, 3.4, 32, 2))
    for i in range(3):
        T.append(platte('luefter', K, 'h', (0, -0.055 + 0.036 * i), (0.085, 0.009), F['fuge'], 0.0085, 0.0, 0.001, 4.0, 14, 1))
    # Seitenkappen: große orange Ohren, eine mit Schraube, eine mit Mintlicht
    for s, x in (('l', 1), ('r', -1)):
        c = V(x * 0.290, -0.020, 0.955); d = V(x, 0, 0)
        T.append(drehteil('ohrsockel', [(0, 0), (0.104, 0), (0.104, 0.030), (0.098, 0.036), (0, 0.036)], c, d, F['dunkel'], 32))
        T.append(drehteil('ohrkappe' if x > 0 else 'radkappe', [(0, 0.030), (0.092, 0.030), (0.101, 0.036), (0.101, 0.054), (0.092, 0.066), (0.070, 0.071), (0.066, 0.066), (0, 0.066)], c, d, F['orange' if x > 0 else 'gelb'], 32))
        T.append(drehteil('ohrmitte', [(0, 0.060), (0.050, 0.060), (0.050, 0.072), (0.044, 0.079), (0, 0.081)], c, d, F['creme' if x > 0 else 'metall'], 28))
        if x < 0: T += [drehteil('radmutter', [(0.010, 0.064), (0.010, 0.076), (0.006, 0.080), (0, 0.080)], c + V(0, math.cos(w), math.sin(w)) * 0.080, d, F['metall'], 6, winkel=30) for w in [2 * math.pi * i / 5 for i in range(5)]]
        T.append(drehteil('ohrlicht', [(0.020, 0.078), (0.020, 0.084), (0.014, 0.088), (0, 0.089)], c, d, F['mint'], 16))
    # Stirnlampe über dem linken Auge (vom Betrachter aus links)
    p, n = K.p('v', -0.150, 0.205)
    d = V(-0.05, -1, 0.10).normalized()
    c = p + V(0, 0.012, 0.012)
    T.append(klotz('lampenfuss', (0.040, 0.050, 0.030), p + V(0, 0.020, 0.0), V(1, 0, 0), n, F['dunkel'], 0.008, 2))
    T.append(drehteil('lampe', [(0, -0.030), (0.022, -0.030), (0.036, -0.012), (0.038, 0.022), (0.035, 0.030), (0.030, 0.030), (0.028, 0.020), (0, 0.020)], c, d, F['orange'], 24))
    T.append(drehteil('lampenglas', [(0.0285, 0.020), (0.020, 0.027), (0, 0.030)], c, d, F['lampe'], 20))
    # Persönliches: Pflaster über dem Sprung, Katze am Hinterkopf, angeschweißtes Blech, Funkes Smiley
    T.append(glied('sprung', [K.p('v', u, v, 0.001)[0] for u, v in ((0.135, 0.168), (0.150, 0.186), (0.143, 0.200), (0.166, 0.214), (0.160, 0.228))], [0.0022, 0.0034, 0.0030, 0.0030, 0.0014], F['fuge'], (0, -1, 0), 6, 2.0, True, 1))
    T += pflaster(K, 'v', (0.172, 0.196), 0.056, F, -0.55, 0.002)
    T += katze(K, 'r', (-0.128, 0.110), 0.036, F, 0.18)
    T += flicken(K, 'l', (0.128, 0.112), (0.056, 0.046), F, 'stahl', 0.14, 4, 0.005)
    T += gemalt(K, 'h', (0.135, 0.120), 0.042, F, 'orange2')
    T.append(klebeband(K, 'h', (-0.120, 0.135), (0.075, 0.017), F, 0.5)); T.append(klebeband(K, 'h', (-0.128, 0.130), (0.070, 0.016), F, -0.45, 0.002))
    # Kinn
    T.append(platte('kinn', K, 'v', (0, -0.214), (0.060, 0.010), F['orange'], 0.006, 0.006, 0.003, 3.0, 24, 1))
    # Antenne
    p, n = K.p('o', 0.150, 0.060)
    d = V(0.22, 0.10, 1).normalized()
    k1, k2, k3 = p + d * 0.115, p + d * 0.150 + V(0.052, 0.010, 0.0), p + d * 0.225 + V(0.034, 0.030, 0.0)
    A = [drehteil('antennenfuss', [(0, -0.010), (0.034, -0.010), (0.034, 0.006), (0.025, 0.015), (0, 0.015)], p, d, F['dunkel'], 18),
         feder('antennenfeder', p + d * 0.012, p + d * 0.070, 0.0145, 0.0048, 4, F['metall'], 8, 4),
         stab('antennenkern', p, p + d * 0.075, 0.007, F['fuge'], 8),
         buchse('antennenhuelse', p + d * 0.066, p + d * 0.090, 0.015, F['orange'], 0.003, 14),
         stab('antennenstab', p + d * 0.08, k1, 0.0072, F['dunkel'], 10), stab('antennenknick', k1, k2, 0.0070, F['dunkel'], 10), stab('antennenstab', k2, k3, 0.0068, F['dunkel'], 10, r2=0.005),
         buchse('antennenband', k1 - d * 0.014, k1 + d * 0.002, 0.0125, F['band'], 0.002, 12), buchse('antennenband', k1.lerp(k2, 0.12), k1.lerp(k2, 0.42), 0.0115, F['band'], 0.002, 12), kugelform('antennengelenk', k2, (0.010,) * 3, F['kupfer'], u=10, v=8),
         kugelform('antennenkugel', k3 + V(-0.003, 0.004, 0.018), (0.027,) * 3, F['mint'], u=16, v=10)]
    return T, D, A, p


def rumpf(F):
    K = Kissen((0, 0, 0.540), (0.172, 0.132, 0.165), 3.4, lambda q: (1 + 0.05 * q.z, 1))
    T = [K.netz('rumpfschale', F['creme'], 15)]
    T.append(balg('hals', (0, 0, 0.685), (0, -0.010, 0.755), 0.070, 3, F['gummi'], 24))
    # Pluszeichen, orange Arbeitsplatten, Schrauben, Statuslicht
    T.append(platte('brustplatte', K, 'v', (0, 0.030), (0.084, 0.076), F['creme2'], 0.004, 0.006, 0.002, 3.6, 36, 3))
    T.append(relief('plus', K, 'v', (0, 0.030), PLUS, 0.0375, F['orange'], 0.013, 0.002, 2, 0.0035))
    T += schrauben(K, 'v', [(-0.066, 0.089), (0.066, 0.089), (-0.066, -0.030), (0.066, -0.030)], 0.0075, F['metall'], F['fuge'])
    T.append(platte('bauch', K, 'v', (0, -0.093), (0.110, 0.030), F['orange'], 0.008, 0.006, 0.004, 3.4, 36, 2))
    for i in range(3):
        T.append(platte('statuslicht', K, 'v', (-0.028 + 0.028 * i, -0.093), (0.0085, 0.0085), F['mint' if i < 2 else 'fuge'], 0.012, 0.0, 0.002, 2.0, 14, 1))
    for s in 'lr':
        T.append(platte('flanke', K, s, (0, -0.055), (0.080, 0.070), F['orange'], 0.008, 0.006, 0.004, 3.4, 32, 2))
        T += schrauben(K, s, [(-0.052, -0.055), (0.052, -0.055)], 0.0075, F['metall'], F['fuge'])
    # Persönliches: Stationsaufkleber, Funkes Smiley, Flicken
    T += stationsschild(K, 'l', (0.012, 0.060), 0.070, F, 'FULTON AV', 0.17)
    T += gemalt(K, 'r', (-0.010, 0.066), 0.034, F, 'orange2')
    T += pflaster(K, 'v', (-0.092, -0.048), 0.034, F, 0.7, 0.003)
    T.append(naht(K, 'v', [(0.088, 0.100), (0.098, 0.070), (0.094, 0.040), (0.108, 0.008), (0.104, -0.022)], 0.0045, F))
    # Werkzeuggürtel mit Taschen, Maßband und Nägeln
    G = Kissen((0, 0, 0.398), (0.158, 0.124, 0.030), 3.2); T.append(G.netz('guertel', F['stahl'], 9))
    T.append(platte('guertelschnalle', G, 'v', (0, 0), (0.030, 0.021), F['messing'], 0.010, 0.004, 0.003, 4.0, 18, 1))
    for x, y, w, f in ((0.105, -0.108, 0.55, 'orange2'), (-0.112, -0.102, -0.62, 'stahl')):
        nn = V(math.sin(w), -math.cos(w), 0.05).normalized(); q = V(x, y, 0.374); xa = V(0, 0, 1).cross(nn)
        T.append(klotz('tasche', (0.066, 0.070, 0.042), q + nn * 0.010, xa, nn, F[f], 0.010, 3)); T.append(klotz('taschenklappe', (0.070, 0.030, 0.048), q + nn * 0.011 + V(0, 0, 0.026), xa, nn, F['dunkel'], 0.007, 2)); T.append(drehteil('druckknopf', [(0.007, 0), (0.007, 0.003), (0, 0.004)], q + nn * 0.035 + V(0, 0, 0.018), nn, F['messing'], 10))
    for i in range(4): T.append(stab('nagel', V(-0.140 + 0.013 * i, -0.112 - 0.004 * i, 0.392), V(-0.146 + 0.016 * i, -0.118 - 0.005 * i, 0.436 + 0.008 * (i % 2)), 0.0032, F['metall'], 6))
    T.append(buchse('massband', V(0.170, -0.012, 0.372), V(0.200, -0.012, 0.372), 0.034, F['gelb'], 0.006, 20)); T.append(buchse('massbandmitte', V(0.199, -0.012, 0.372), V(0.204, -0.012, 0.372), 0.017, F['fuge'], 0.002, 14))
    # Träger des Rucksacks
    for x in (-1, 1):
        pts = [K.p('v', x * 0.122, z, 0.004)[0] for z in (-0.030, 0.050, 0.105)] + [K.p('o', x * 0.122, 0.0, 0.006)[0], K.p('o', x * 0.122, 0.085, 0.006)[0]]
        T.append(glied('gurt', pts, [(0.020, 0.0075)] * 5, F['stahl'], (0, -0.6, 0.8), 10, 3.5, True, 3))
        p, n = K.p('v', x * 0.122, 0.030, 0.012)
        T.append(klotz('gurtschnalle', (0.050, 0.026, 0.010), p, V(1, 0, 0), n, F['gelb'], 0.004, 2))
    # Becken
    T.append(Kissen((0, 0, 0.368), (0.118, 0.090, 0.046), 3.0).netz('becken', F['dunkel'], 8))
    T.append(balg('taille', (0, 0, 0.375), (0, 0, 0.400), 0.105, 2, F['gummi'], 24))
    # Schultergelenke
    for x in (-1, 1):
        T.append(buchse('schulterlager', (x * 0.150, 0, 0.620), (x * 0.188, 0, 0.620), 0.050, F['dunkel'], 0.008, 22))
    # Verbindung zum Rucksack
    T.append(klotz('rucktraeger', (0.200, 0.130, 0.200), V(0, 0.170, 0.590), V(1, 0, 0), V(0, 0, 1), F['dunkel'], 0.012, 2))
    return T, K


def rucksack(F):
    """Der Werkzeugrucksack: gut doppelt so groß wie Patchs Rumpf, ragt über den Kopf, überall hängt etwas dran."""
    c = V(0, 0.385, 0.770); K = Kissen(c, (0.262, 0.165, 0.275), 4.4, lambda q: (1 + 0.05 * q.z, 1 + 0.04 * q.z))
    X, Y, Z = V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)
    T = [K.netz('sack', F['creme'], 17)]
    T.append(Kissen(c - Z * 0.232, (0.262, 0.168, 0.058), 4.0).netz('sackboden', F['stahl'], 9))
    for s in 'lr':
        T.append(platte('sackseite', K, s, (0, 0.045), (0.118, 0.150), F['orange'], 0.011, 0.006, 0.005, 4.0, 40, 3))
        T += schrauben(K, s, [(a * 0.094, 0.045 + b * 0.126) for a in (-1, 1) for b in (-1, 1)], 0.0095, F['metall'])
    # Flicken, Klebeband, Aufkleber
    T += flicken(K, 'h', (-0.196, -0.196), (0.036, 0.030), F, 'stahl', 0.1, 4, 0.005)
    T.append(klebeband(K, 'h', (0.212, 0.200), (0.062, 0.020), F, 0.9)); T.append(klebeband(K, 'h', (0.218, 0.170), (0.058, 0.019), F, 0.25, 0.002))
    T += zahnradkleber(K, 'r', (0.000, 0.062), 0.056, F, 0.5, 0.011)
    T += katze(K, 'l', (0.056, -0.052), 0.024, F, -0.3, 0.011)
    # Fach hinter der Klappe: dunkle Mulde mit Werkzeug
    T.append(platte('fach', K, 'h', (0, 0.020), (0.196, 0.164), F['fuge'], 0.002, 0.006, 0.001, 4.4, 40, 2))
    T.append(platte('fachlicht', K, 'h', (0, 0.156), (0.130, 0.007), F['mint'], 0.005, 0.0, 0.001, 4.0, 20, 1))
    for i, (u, f) in enumerate(((-0.12, 'orange'), (-0.04, 'metall'), (0.04, 'gelb'), (0.12, 'metall'))):
        a, _ = K.p('h', u, -0.090, 0.004); b, _ = K.p('h', u, 0.090, 0.004)
        T.append(stab('werkzeug', a, b, 0.0065 if i % 2 else 0.009, F[f], 8))
    o = lambda x, y: K.p('o', x, y)[0]

    def koecher(p, d, r=0.034):
        T.append(drehteil('koecher', [(0, -0.03), (r, -0.03), (r * 1.08, 0.022), (r * 0.9, 0.028), (0, 0.028)], p, d, F['dunkel'], 18))
        T.append(torus('koecherring', p + d * 0.014, d, r * 1.06, 0.005, F['orange'], 18, 6))
    # Großer Schraubenschlüssel
    p = o(0.196, 0.055); d = V(0.36, 0.10, 1).normalized(); koecher(p, d)
    T.append(klotz('schluesselstiel', (0.300, 0.038, 0.017), p + d * 0.150, d, Y, F['metall'], 0.006, 2))
    T.append(klotz('schluesselnut', (0.170, 0.016, 0.0195), p + d * 0.150, d, Y, F['fuge'], 0.003, 1))
    maul = [(-0.018, 0.034), (-0.036, 0.018), (-0.036, -0.014), (-0.020, -0.034), (0.020, -0.034), (0.036, -0.014), (0.036, 0.018), (0.018, 0.034), (0.013, 0.004), (-0.013, 0.004)]
    T.append(an(prisma('schluesselmaul', [(a * 1.75, b * 1.75) for a, b in maul], 0.026, F['metall'], 0.005), p + d * 0.335, V(1, 0, -0.36), d))
    # Schraubendreher
    p = o(-0.196, 0.000); d = V(-0.34, 0.06, 1).normalized(); koecher(p, d, 0.028)
    T.append(stab('klinge', p, p + d * 0.075, 0.008, F['metall'], 8))
    T.append(drehteil('drehergriff', [(0, 0.060), (0.016, 0.062), (0.030, 0.105), (0.025, 0.140), (0.032, 0.178), (0.029, 0.210), (0.015, 0.222), (0, 0.222)], p, d, F['gelb'], 14))
    T.append(drehteil('dreherband', [(0.030, 0.172), (0.0345, 0.176), (0.0345, 0.190), (0.030, 0.194)], p, d, F['fuge'], 14, zu=True))
    # Ersatzbatterie, mit Klebeband festgemacht
    p = o(-0.105, 0.100); xa = V(1, 0, 0.16).normalized(); d = V(-0.16, 0.0, 1).normalized()
    T.append(klotz('batterie', (0.092, 0.070, 0.150), p + d * 0.055, xa, d, F['gruen'], 0.010, 2)); T.append(klotz('batteriedeckel', (0.096, 0.074, 0.026), p + d * 0.128, xa, d, F['fuge'], 0.006, 2))
    for x, f in ((-0.024, 'rot'), (0.024, 'metall')): T.append(buchse('pol', p + xa * x + d * 0.138, p + xa * x + d * 0.158, 0.011, F[f], 0.002, 12))
    T.append(klotz('batterielicht', (0.050, 0.004, 0.014), p + d * 0.082 - Y * 0.036, xa, d, F['mint'], 0.001, 1)); T.append(klotz('batterieband', (0.097, 0.075, 0.022), p + d * 0.040, xa, d, F['band'], 0.006, 2))
    # Zusammengeklappter Mech-Arm mit Greifer
    p = o(0.105, -0.085); a1, a2, a3 = p + V(0.012, 0, 0.170), p + V(0.100, 0.012, 0.100), p + V(0.136, 0.010, 0.170)
    T += [buchse('klappfuss', p - Z * 0.02, p + Z * 0.022, 0.036, F['dunkel'], 0.006, 18), buchse('klapparm', p + Z * 0.02, p.lerp(a1, 0.82), 0.022, F['orange'], 0.005, 16), stab('klappkolben', p.lerp(a1, 0.8), a1, 0.013, F['metall'], 12), buchse('klappgelenk', a1 - Y * 0.026, a1 + Y * 0.026, 0.027, F['dunkel'], 0.005, 16),
          buchse('klapparm', a1.lerp(a2, 0.15), a1.lerp(a2, 0.86), 0.019, F['creme2'], 0.004, 16), buchse('klappgelenk', a2 - Y * 0.022, a2 + Y * 0.022, 0.022, F['dunkel'], 0.004, 16), stab('klappkolben', a2, a3, 0.011, F['metall'], 10)]
    for q in (-1, 1): T.append(glied('greifer', [a3, a3 + V(0.030 * q + 0.008, 0, 0.022), a3 + V(0.030 * q + 0.022, 0, 0.056), a3 + V(0.010 * q + 0.024, 0, 0.078)], [0.012, 0.012, 0.010, 0.005], F['kupfer'], Y, 8, 2.6, True, 2))
    # Zahnräder und Magnetspule lose obenauf
    T += zahnrad('zahnrad', 0.050, 0.018, o(0.060, 0.105) + Z * 0.036, V(0.25, 1, 0.35), F['messing'], F, 10) + zahnrad('zahnrad', 0.034, 0.016, o(0.118, 0.118) + Z * 0.020, V(-0.3, 1, 0.5), F['metall'], F, 8)
    T += spule(o(-0.022, 0.118) + Z * 0.026, X, 0.030, 0.034, F)
    # Tragegriff vorn
    a, b = o(-0.060, -0.118), o(0.030, -0.118)
    T.append(glied('tragegriff', [a, a + V(0.004, 0, 0.034), b + V(-0.004, 0, 0.034), b], [0.0095] * 4, F['gummi'], (0, -1, 0), 8, 2.0, True, 3))
    # Seiten: Kabelrolle links, Klebeband rechts am Karabiner, Taschenlampe vorn oben, Magnetspule
    q = V(0.300, 0.400, 0.592); T += spule(q, X, 0.092, 0.044, F, 'orange2', 5)
    T.append(glied('kabelende', [q + V(0.010, -0.080, 0.0), q + V(0.018, -0.105, -0.07), q + V(0.010, -0.070, -0.150), q + V(0.016, -0.100, -0.190)], [0.008] * 4, F['orange2'], X, 8, 2.0, True, 4)); T.append(buchse('stecker', q + V(0.016, -0.100, -0.185), q + V(0.018, -0.112, -0.225), 0.014, F['dunkel'], 0.003, 12))
    q = V(-0.296, 0.410, 0.585); T.append(rolle(q, X, 0.082, 0.052, 0.044, F, 'band')); T.append(rolle(q, X, 0.054, 0.047, 0.047, F, 'kupfer')); T.append(torus('karabiner', q + V(0, 0, 0.094), Y, 0.026, 0.0055, F['messing'], 18, 6)); T.append(klotz('schlaufe', (0.040, 0.020, 0.030), q + V(0.018, 0, 0.122), X, Z, F['dunkel'], 0.005, 2))
    q, d = V(-0.292, 0.250, 0.955), V(-0.12, -1, -0.10).normalized()
    T += [buchse('lampenrohr', q + d * -0.070, q + d * 0.050, 0.021, F['rot'], 0.004, 16), drehteil('lampenkopf', [(0, 0.045), (0.022, 0.045), (0.034, 0.072), (0.034, 0.092), (0.029, 0.092), (0.026, 0.080), (0, 0.080)], q, d, F['dunkel'], 18), drehteil('lampenlicht', [(0.026, 0.081), (0, 0.085)], q, d, F['lampe'], 16), klebering(q - d * 0.01, d, 0.026, F), klotz('lampenhalter', (0.050, 0.030, 0.034), q + V(0.030, 0.02, 0), X, Z, F['dunkel'], 0.006, 2)]
    T += spule(V(0.262, 0.248, 0.985), V(0.3, 0, 1), 0.036, 0.040, F, 'kupfer', 5)
    # Klappe: schließt das Fach, Gelenk unten, öffnet nach hinten unten
    L = [platte('klappe', K, 'h', (0, 0.020), (0.206, 0.174), F['orange'], 0.016, 0.0, 0.007, 4.4, 48, 4, 0.0, True, 0.008)]
    L.append(platte('klappenfeld', K, 'h', (0, 0.020), (0.164, 0.132), F['creme'], 0.008, 0.002, 0.003, 4.4, 44, 3, ab=0.022))
    L += handschrift('I CAN', K, 'h', (-0.012, 0.078), 0.058, F, 'tinte', 0.05, 0.0335) + handschrift('FIX IT', K, 'h', (0.004, 0.010), 0.062, F, 'tinte', -0.03, 0.0335)
    L.append(glied('unterstrich', [K.p('h', u, v, 0.0325)[0] for u, v in ((-0.110, -0.040), (-0.030, -0.030), (0.060, -0.038), (0.118, -0.028))], [(0.0055, 0.002)] * 4, F['orange'], Y, 6, 2.0, True, 3))
    L += pflaster(K, 'h', (0.112, -0.076), 0.036, F, 0.35, 0.030)
    L += gemalt(K, 'h', (-0.110, -0.078), 0.030, F, 'rot', 0.032)
    p, n = K.p('h', 0, 0.166, 0.034)
    L.append(klotz('riegel', (0.076, 0.032, 0.018), p, V(1, 0, 0), n, F['dunkel'], 0.005, 2))
    g, _ = K.p('h', 0, -0.150, 0.010)
    for x in (-1, 1):
        L.append(buchse('scharnier', V(x * 0.070, g.y, g.z), V(x * 0.140, g.y, g.z), 0.014, F['dunkel'], 0.003, 14))
    return T, L, V(0, g.y, g.z), K


def klebering(p, d, r, F):
    d = Vector(d).normalized(); return buchse('klebering', Vector(p) - d * 0.016, Vector(p) + d * 0.016, r, F['band'], 0.002, 16)


def bauteile(F, K):
    """Die drei Mechteile, die auf dem Rucksack wachsen."""
    # Antrieb: Hydraulikbein an der linken Seite
    b, n = K.p('l', 0.030, 0.090, 0.012)
    X = V(1, 0, 0); c = b + X * 0.044
    A = [klotz('halter', (0.050, 0.060, 0.080), b + X * 0.014, X, V(0, 0, 1), F['dunkel'], 0.010, 2),
         buchse('zylinder', c + V(0, 0, -0.120), c + V(0, 0, 0.105), 0.036, F['gelb'], 0.008, 22),
         drehteil('zylinderring', [(0.034, -0.012), (0.041, -0.009), (0.041, 0.009), (0.034, 0.012)], c + V(0, 0, 0.060), V(0, 0, 1), F['dunkel'], 22, zu=True),
         drehteil('zylinderring', [(0.034, -0.012), (0.041, -0.009), (0.041, 0.009), (0.034, 0.012)], c + V(0, 0, -0.080), V(0, 0, 1), F['dunkel'], 22, zu=True),
         stab('kolben', c + V(0, 0, 0.10), c + V(0, 0, 0.205), 0.018, F['metall'], 16),
         buchse('auge', c + V(-0.020, 0, 0.215), c + V(0.020, 0, 0.215), 0.034, F['orange'], 0.006, 20),
         buchse('augenbolzen', c + V(-0.026, 0, 0.215), c + V(0.026, 0, 0.215), 0.014, F['metall'], 0.003, 12)]
    # Waffe: kleines Laufbündel an der rechten Seite, zeigt nach oben
    b2, n = K.p('r', -0.060, 0.080, 0.012)
    c = b2 - X * 0.048; Z = V(0, 0, 1)
    W = [klotz('halter', (0.054, 0.060, 0.080), b2 - X * 0.014, X, Z, F['dunkel'], 0.010, 2),
         buchse('trommel', c + Z * -0.115, c + Z * 0.030, 0.046, F['orange'], 0.010, 24),
         buchse('trommelring', c + Z * 0.026, c + Z * 0.052, 0.049, F['dunkel'], 0.005, 24),
         buchse('laufring', c + Z * 0.150, c + Z * 0.170, 0.044, F['dunkel'], 0.005, 24)]
    for i in range(5):
        w = 2 * math.pi * i / 5
        q = c + V(math.cos(w), math.sin(w), 0) * 0.027
        W.append(stab('lauf', q + Z * 0.045, q + Z * 0.205, 0.0125, F['metall'], 10))
    # Modul: Mintzelle im Käfig, oben auf dem Rucksack
    p = K.p('o', 0.010, 0.000)[0]
    M = [drehteil('modulfuss', [(0, -0.008), (0.075, -0.008), (0.078, 0.004), (0.074, 0.030), (0.060, 0.038), (0, 0.038)], p, Z, F['creme'], 28),
         buchse('zelle', p + Z * 0.034, p + Z * 0.130, 0.046, F['mint'], 0.012, 24),
         drehteil('modulkappe', [(0, 0.122), (0.056, 0.122), (0.060, 0.128), (0.058, 0.146), (0.044, 0.156), (0, 0.158)], p, Z, F['creme'], 28),
         torus('modulring', p + Z * 0.034, Z, 0.062, 0.008, F['dunkel'], 28, 6)]
    for i in range(4):
        w = math.pi / 4 + math.pi / 2 * i
        r = V(math.cos(w), math.sin(w), 0)
        M.append(stab('kaefig', p + r * 0.054 + Z * 0.03, p + r * 0.054 + Z * 0.13, 0.0065, F['dunkel'], 8))
    return (A, b), (W, b2), (M, p)


def arm(S, E, W, vor, ruecken, seite, F, griff=None):
    """Kurzer Teleskoparm: Kugelgelenke dunkel, Unterarm cremefarbene Hülse mit orangem Ring."""
    S, E, W = Vector(S), Vector(E), Vector(W)
    u, f = (E - S).normalized(), (W - E).normalized()
    T = [kugelform('schulter', S, (0.050,) * 3, F['dunkel'], u=18, v=12)]
    l = (E - S).length
    T.append(buchse('oberarm', S + u * 0.030, S + u * l * 0.66, 0.036, F['stahl'], 0.006, 18))
    T.append(stab('teleskop', S + u * l * 0.6, E, 0.025, F['metall'], 16))
    T.append(kugelform('ellbogen', E, (0.036,) * 3, F['dunkel'], u=16, v=10))
    T.append(drehteil('schulterkappe', [(0.057, -0.004), (0.060, 0.004), (0.054, 0.026), (0.036, 0.046), (0, 0.054), (0, 0.044), (0.030, 0.038), (0.048, 0.020), (0.054, 0.0)], S, V(seite * -1.0, 0, 0.75), F['orange'], 24, winkel=70))
    l = (W - E).length
    a = E + f * 0.024
    T.append(drehteil('unterarm', [(0, 0), (0.034, 0), (0.040, 0.006), (0.047, l * 0.45), (0.047, l - 0.040), (0, l - 0.040)], a, f, F['creme'], 24))
    T.append(drehteil('stulpe', [(0, 0), (0.046, 0), (0.051, 0.004), (0.051, 0.020), (0.046, 0.025), (0, 0.025)], a + f * (l - 0.046), f, F['orange'], 24))
    T.append(stab('handgelenk', W - f * 0.030, W + f * 0.004, 0.024, F['gummi'], 14))
    if griff is None:
        T += [klebering(a + f * 0.036, f, 0.0475, F), klebering(a + f * 0.052 , f, 0.0485, F)]
        T += hand3(W, vor, ruecken, seite, F, 1.67)
    return T


def faust(G, W, F, s):
    """Drei Finger um den Griff der Nagelpistole (Lauf −y)."""
    r = 0.0155
    T = []
    p = lambda x, y, z: V(G.x + y * s, G.y - x * s, G.z + z * s)         # Pistolenmaße -> Welt
    finger_teile(T, [p(-0.030, -0.044, -0.010), p(0.030, -0.046, -0.018), p(0.052, -0.006, -0.024), p(0.034, 0.034, -0.022)], r, F)
    finger_teile(T, [p(-0.020, -0.046, 0.036), p(0.045, -0.044, 0.036), p(0.076, -0.010, 0.040)], r, F)
    finger_teile(T, [p(-0.050, 0.020, 0.020), p(-0.020, 0.048, 0.030), p(0.024, 0.052, 0.032)], r, F)
    T.append(klotz('teller', (0.054, 0.060, 0.062), (p(-0.050, -0.014, 0.004) + Vector(W)) / 2, V(1, 0, 0), V(0, 0, 1), F['dunkel'], 0.014, 3))
    T.append(klotz('handplatte', (0.012, 0.040, 0.040), p(-0.030, -0.060, 0.010), V(1, 0, 0), V(0, 0, 1), F['orange'], 0.004, 2))
    return T


def bein(x, F):
    s = math.copysign(1, x)
    P, K_, A = V(x, 0, 0.345), V(x + s * 0.014, -0.028, 0.215), V(x + s * 0.022, 0.0, 0.092)
    u, f = (K_ - P).normalized(), (A - K_).normalized()
    T = [kugelform('huefte', P, (0.046,) * 3, F['dunkel'], u=18, v=12),
         buchse('schenkel', P + u * 0.026, P + u * 0.098, 0.040 if x > 0 else 0.043, F['creme' if x > 0 else 'gruen'], 0.008, 20),
         stab('schenkelkolben', P + u * 0.09, K_, 0.026, F['metall'], 14),
         kugelform('knie', K_, (0.036,) * 3, F['dunkel'], u=16, v=10),
         stab('schienbein', K_, A, 0.024, F['metall'], 14),
         balg('wadenbalg', K_ + f * 0.028, K_ + f * 0.080, 0.033, 2, F['gummi'], 16),
         kugelform('knoechel', A, (0.030,) * 3, F['dunkel'], u=14, v=8)]
    kv = V(0, -1, 0.1).normalized()
    T.append(drehteil('knieplatte', [(0, 0.030), (0.030, 0.026), (0.034, 0.032), (0.028, 0.044), (0, 0.050)], K_, kv, F['orange' if x > 0 else 'gelb'], 20, winkel=70))
    if x < 0: T.append(klebering(P + u * 0.052, u, 0.0445, F))
    n0 = len(T)
    # Magnetfuß: Scheibe wie auf dem Bild
    B = V(A.x, -0.022, 0); Z = V(0, 0, 1)
    T.append(drehteil('sohle', [(0, 0), (0.092, 0), (0.100, 0.006), (0.100, 0.020), (0, 0.020)], B, Z, F['gummi'], 32))
    T.append(drehteil('magnetlicht', [(0, 0.018), (0.0985, 0.018), (0.0985, 0.027), (0, 0.027)], B, Z, F['mint'], 32))
    T.append(drehteil('fuss', [(0, 0.025), (0.098, 0.025), (0.108, 0.032), (0.108, 0.050), (0.099, 0.063), (0.080, 0.068), (0.070, 0.064), (0, 0.064)], B, Z, F['orange'], 32))
    T.append(drehteil('fussmitte', [(0, 0.060), (0.066, 0.060), (0.066, 0.072), (0.056, 0.080), (0, 0.082)], B, Z, F['creme'], 28))
    for i in range(4):
        w = math.pi / 4 + math.pi / 2 * i
        T.append(drehteil('schraube', [(0.008, 0), (0.008, 0.004), (0.005, 0.006), (0, 0.006)], B + V(math.cos(w) * 0.090, math.sin(w) * 0.090, 0.0645), Z, F['metall'], 8))
    groesser(T[n0:], B, (1.17, 1.20, 1.08))
    return T, P


def held(F):
    KO, D, A, ap = kopf(F)
    R, _ = rumpf(F)
    S, L, lg, KS = rucksack(F)
    (b1, o1), (b2, o2), (b3, o3) = bauteile(F, KS)
    sl, sr = V(0.212, 0, 0.620), V(-0.212, 0, 0.620)
    al = arm(sl, V(0.302, 0.012, 0.512), V(0.372, -0.092, 0.590), V(0.22, -0.30, 0.92), V(0.10, 0.95, 0.25), -1, F)
    G = V(-0.268, -0.150, 0.425); s = 0.62
    W = V(-0.274, -0.092, 0.420)
    ar = arm(sr, V(-0.282, 0.050, 0.488), W, None, None, 1, F, G) + faust(G, W, F, s)
    wa, mu = pistole_an(G, F, s)
    bl, pl = bein(0.112, F)
    br, pr = bein(-0.112, F)
    dort = Kissen(KOPF_M, KOPF_R, 3.6).p('v', *SCHIRM['uv'])[0]
    # Kopf leicht schief, neugierig nach vorn
    dort, ap = dreh_teile(KO + D + A, (dort, ap), (0, 1, 0), -0.075, (0, -0.005, 0.740))
    return baue('held_patch', {'kinder': {
        'rumpf': {'teile': R, 'ort': (0, 0, 0.385), 'kinder': {
            'kopf': {'teile': KO, 'ort': (0, -0.005, 0.740), 'kinder': {'display': {'teile': D, 'ort': dort}, 'antenne': {'teile': A, 'ort': ap}}},
            'arm_l': {'teile': al, 'ort': sl},
            'arm_r': {'teile': ar, 'ort': sr, 'kinder': {'waffe': {'teile': wa, 'ort': G, 'kinder': {'muendung': {'punkt': True, 'ort': mu}}}}},
            'rucksack': {'teile': S, 'ort': (0, 0.205, 0.640), 'kinder': {
                'klappe': {'teile': L, 'ort': lg}, 'bau_antrieb': {'teile': b1, 'ort': o1}, 'bau_waffe': {'teile': b2, 'ort': o2}, 'bau_modul': {'teile': b3, 'ort': o3}}}}},
        'bein_l': {'teile': bl, 'ort': pl}, 'bein_r': {'teile': br, 'ort': pr}}})
