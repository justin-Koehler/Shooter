"""Patch selbst: held_patch (1,20 m), der kleine Wartungsroboter mit dem viel zu großen Rucksack."""
import math
from held_patch_form import *
from held_patch_waffe import pistole_an

KOPF_M = V(0, -0.030, 0.965)
SCHIRM = dict(uv=(0, -0.022), r=(0.222, 0.142))


def kopf(F):
    K = Kissen(KOPF_M, (0.285, 0.215, 0.235), 3.6, lambda q: (1 - 0.05 * q.z, 1 - 0.03 * q.z))
    T = [K.netz('kopfschale', F['creme'], 17)]
    # Schirm: dunkle Dichtung, gewölbtes schwarzes Glas
    uv, r = SCHIRM['uv'], SCHIRM['r']
    T.append(wulst('dichtung', K, 'v', uv, (r[0] + 0.004, r[1] + 0.004), 0.0115, F['dunkel'], 3.6, 52, 6, 0.002, 0.9))
    T.append(platte('schirm', K, 'v', uv, r, F['schirm'], 0.004, 0.006, 0.002, 3.6, 48, 5, 0.012))
    D = [display(K, 'v', uv, (0.372, 0.218), F['display'], 0.0075, 0.012, r, 14, 9)]
    # orange Stirnplatte bis auf den Scheitel, Naht hinten herum
    T.append(platte('scheitel', K, 'o', (0.0, 0.035), (0.105, 0.120), F['orange'], 0.007, 0.006, 0.004, 3.2, 36, 3))
    T += schrauben(K, 'o', [(-0.075, 0.125), (0.075, 0.125)], 0.009, F['metall'], F['fuge'])
    T.append(platte('hinterkopf', K, 'h', (0, -0.02), (0.150, 0.100), F['creme2'], 0.007, 0.006, 0.004, 3.4, 32, 2))
    for i in range(3):
        T.append(platte('luefter', K, 'h', (0, -0.055 + 0.036 * i), (0.085, 0.009), F['fuge'], 0.0085, 0.0, 0.001, 4.0, 14, 1))
    # Seitenkappen: große orange Ohren, eine mit Schraube, eine mit Mintlicht
    for s, x in (('l', 1), ('r', -1)):
        c = V(x * 0.262, -0.020, 0.955); d = V(x, 0, 0)
        T.append(drehteil('ohrsockel', [(0, 0), (0.104, 0), (0.104, 0.030), (0.098, 0.036), (0, 0.036)], c, d, F['dunkel'], 32))
        T.append(drehteil('ohrkappe', [(0, 0.030), (0.092, 0.030), (0.101, 0.036), (0.101, 0.054), (0.092, 0.066), (0.070, 0.071), (0.066, 0.066), (0, 0.066)], c, d, F['orange'], 32))
        T.append(drehteil('ohrmitte', [(0, 0.060), (0.050, 0.060), (0.050, 0.072), (0.044, 0.079), (0, 0.081)], c, d, F['creme'], 28))
        T.append(drehteil('ohrlicht', [(0.020, 0.078), (0.020, 0.084), (0.014, 0.088), (0, 0.089)], c, d, F['mint'], 16))
    # Stirnlampe über dem linken Auge (vom Betrachter aus links)
    p, n = K.p('v', -0.135, 0.185)
    d = V(-0.05, -1, 0.10).normalized()
    c = p + V(0, 0.012, 0.012)
    T.append(klotz('lampenfuss', (0.040, 0.050, 0.030), p + V(0, 0.020, 0.0), V(1, 0, 0), n, F['dunkel'], 0.008, 2))
    T.append(drehteil('lampe', [(0, -0.030), (0.022, -0.030), (0.036, -0.012), (0.038, 0.022), (0.035, 0.030), (0.030, 0.030), (0.028, 0.020), (0, 0.020)], c, d, F['orange'], 24))
    T.append(drehteil('lampenglas', [(0.0285, 0.020), (0.020, 0.027), (0, 0.030)], c, d, F['lampe'], 20))
    T += smiley(K, 'l', (0.120, 0.120), 0.030, F)
    # Kinn
    T.append(platte('kinn', K, 'v', (0, -0.192), (0.060, 0.012), F['orange'], 0.006, 0.006, 0.003, 3.0, 24, 1))
    # Antenne
    p, n = K.p('o', 0.150, 0.060)
    d = V(0.22, 0.10, 1).normalized()
    A = [drehteil('antennenfuss', [(0, -0.010), (0.030, -0.010), (0.030, 0.006), (0.022, 0.014), (0, 0.014)], p, d, F['dunkel'], 18),
         feder('antennenfeder', p + d * 0.012, p + d * 0.070, 0.0125, 0.0042, 4, F['metall'], 8, 4),
         stab('antennenkern', p, p + d * 0.075, 0.007, F['fuge'], 8),
         buchse('antennenhuelse', p + d * 0.066, p + d * 0.088, 0.013, F['orange'], 0.003, 14),
         stab('antennenstab', p + d * 0.08, p + d * 0.190, 0.0065, F['dunkel'], 10, r2=0.0045),
         kugelform('antennenkugel', p + d * 0.205, (0.024,) * 3, F['mint'], u=16, v=10)]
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
    T.append(klotz('rucktraeger', (0.200, 0.070, 0.200), V(0, 0.145, 0.560), V(1, 0, 0), V(0, 0, 1), F['dunkel'], 0.012, 2))
    return T, K


def rucksack(F):
    K = Kissen((0, 0.300, 0.575), (0.205, 0.130, 0.200), 4.4, lambda q: (1 + 0.03 * q.z, 1))
    T = [K.netz('sack', F['creme'], 15)]
    # dunkler Bodenschutz, orange Seitenplatten, Kanten
    T.append(Kissen((0, 0.300, 0.405), (0.207, 0.133, 0.045), 4.0).netz('sackboden', F['stahl'], 8))
    for s in 'lr':
        T.append(platte('sackseite', K, s, (0, 0.030), (0.092, 0.110), F['orange'], 0.010, 0.006, 0.005, 4.0, 36, 2))
        T += schrauben(K, s, [(a * 0.074, 0.030 + b * 0.092) for a in (-1, 1) for b in (-1, 1)], 0.0080, F['metall'])
    # Fach hinter der Klappe: dunkle Mulde mit Werkzeug
    T.append(platte('fach', K, 'h', (0, 0.020), (0.152, 0.122), F['fuge'], 0.002, 0.006, 0.001, 4.4, 36, 2))
    T.append(platte('fachlicht', K, 'h', (0, 0.118), (0.100, 0.006), F['mint'], 0.005, 0.0, 0.001, 4.0, 20, 1))
    for i, (u, f) in enumerate(((-0.09, 'orange'), (-0.03, 'metall'), (0.03, 'gelb'), (0.09, 'metall'))):
        a, _ = K.p('h', u, -0.060, 0.004); b, _ = K.p('h', u, 0.070, 0.004)
        T.append(stab('werkzeug', a, b, 0.0065 if i % 2 else 0.009, F[f], 8))
    # Griff oben und fest eingesteckte Werkzeuge links/rechts am hinteren Rand
    o = lambda x, y: K.p('o', x, y)[0]
    a, b = o(-0.055, -0.085), o(0.055, -0.085)
    T.append(glied('tragegriff', [a, a + V(0.004, 0, 0.034), b + V(-0.004, 0, 0.034), b], [0.0095] * 4, F['gummi'], (0, -1, 0), 8, 2.0, True, 3))
    # Schraubenschlüssel
    p = o(0.135, 0.075); d = V(0.22, 0.12, 1).normalized()
    T.append(drehteil('koecher', [(0, -0.02), (0.027, -0.02), (0.029, 0.016), (0.024, 0.020), (0, 0.020)], p, d, F['dunkel'], 16))
    T.append(klotz('schluesselstiel', (0.150, 0.022, 0.010), p + d * 0.085, d, V(0, 1, 0), F['metall'], 0.004, 2))
    maul = [(-0.018, 0.034), (-0.036, 0.018), (-0.036, -0.014), (-0.020, -0.034), (0.020, -0.034), (0.036, -0.014), (0.036, 0.018), (0.018, 0.034), (0.013, 0.004), (-0.013, 0.004)]
    T.append(an(prisma('schluesselmaul', maul, 0.014, F['metall'], 0.0029), p + d * 0.180, V(1, 0, -0.22), d))
    # Schraubendreher
    p = o(-0.135, 0.075); d = V(-0.18, 0.14, 1).normalized()
    T.append(drehteil('koecher', [(0, -0.02), (0.027, -0.02), (0.029, 0.016), (0.024, 0.020), (0, 0.020)], p, d, F['dunkel'], 16))
    T.append(drehteil('drehergriff', [(0, 0.012), (0.012, 0.014), (0.020, 0.058), (0.017, 0.080), (0.021, 0.104), (0.019, 0.124), (0.010, 0.132), (0, 0.132)], p, d, F['orange'], 14))
    # Klappe: schließt das Fach, Gelenk unten, öffnet nach hinten unten
    L = [platte('klappe', K, 'h', (0, 0.020), (0.160, 0.130), F['orange'], 0.014, 0.0, 0.006, 4.4, 44, 4, 0.0, True, 0.008)]
    L.append(platte('klappenfeld', K, 'h', (0, 0.020), (0.122, 0.092), F['creme'], 0.008, 0.002, 0.003, 4.4, 40, 3, ab=0.020))
    L.append(platte('linie', K, 'h', (0, 0.026), (0.062, 0.062), F['orange'], 0.005, 0.002, 0.002, 2.0, 36, 2, ab=0.027))
    L.append(text('P', K, 'h', (-0.002, 0.026), 0.074, F['creme'], 0.0355))
    p, n = K.p('h', 0, 0.128, 0.030)
    L.append(klotz('riegel', (0.060, 0.026, 0.016), p, V(1, 0, 0), n, F['dunkel'], 0.005, 2))
    g, _ = K.p('h', 0, -0.108, 0.010)
    for x in (-1, 1):
        L.append(buchse('scharnier', V(x * 0.055, g.y, g.z), V(x * 0.110, g.y, g.z), 0.012, F['dunkel'], 0.003, 14))
    return T, L, V(0, g.y, g.z), K


def bauteile(F, K):
    """Die drei Mechteile, die auf dem Rucksack wachsen."""
    # Antrieb: Hydraulikbein an der linken Seite
    b, n = K.p('l', 0.010, 0.050, 0.012)
    X = V(1, 0, 0); c = b + X * 0.044
    A = [klotz('halter', (0.050, 0.060, 0.080), b + X * 0.014, X, V(0, 0, 1), F['dunkel'], 0.010, 2),
         buchse('zylinder', c + V(0, 0, -0.120), c + V(0, 0, 0.105), 0.036, F['gelb'], 0.008, 22),
         drehteil('zylinderring', [(0.034, -0.012), (0.041, -0.009), (0.041, 0.009), (0.034, 0.012)], c + V(0, 0, 0.060), V(0, 0, 1), F['dunkel'], 22, zu=True),
         drehteil('zylinderring', [(0.034, -0.012), (0.041, -0.009), (0.041, 0.009), (0.034, 0.012)], c + V(0, 0, -0.080), V(0, 0, 1), F['dunkel'], 22, zu=True),
         stab('kolben', c + V(0, 0, 0.10), c + V(0, 0, 0.205), 0.018, F['metall'], 16),
         buchse('auge', c + V(-0.020, 0, 0.215), c + V(0.020, 0, 0.215), 0.034, F['orange'], 0.006, 20),
         buchse('augenbolzen', c + V(-0.026, 0, 0.215), c + V(0.026, 0, 0.215), 0.014, F['metall'], 0.003, 12)]
    # Waffe: kleines Laufbündel an der rechten Seite, zeigt nach oben
    b2, n = K.p('r', -0.010, 0.050, 0.012)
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
    p = K.p('o', 0, 0.030)[0]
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
        T += hand3(W, vor, ruecken, seite, F, 1.45)
    return T


def faust(G, W, F, s):
    """Drei Finger um den Griff der Nagelpistole (Lauf −y)."""
    r = 0.0135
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
         buchse('schenkel', P + u * 0.026, P + u * 0.098, 0.040, F['creme'], 0.008, 20),
         stab('schenkelkolben', P + u * 0.09, K_, 0.026, F['metall'], 14),
         kugelform('knie', K_, (0.036,) * 3, F['dunkel'], u=16, v=10),
         stab('schienbein', K_, A, 0.024, F['metall'], 14),
         balg('wadenbalg', K_ + f * 0.028, K_ + f * 0.080, 0.033, 2, F['gummi'], 16),
         kugelform('knoechel', A, (0.030,) * 3, F['dunkel'], u=14, v=8)]
    kv = V(0, -1, 0.1).normalized()
    T.append(drehteil('knieplatte', [(0, 0.030), (0.030, 0.026), (0.034, 0.032), (0.028, 0.044), (0, 0.050)], K_, kv, F['orange'], 20, winkel=70))
    # Magnetfuß: Scheibe wie auf dem Bild
    B = V(A.x, -0.022, 0); Z = V(0, 0, 1)
    T.append(drehteil('sohle', [(0, 0), (0.092, 0), (0.100, 0.006), (0.100, 0.020), (0, 0.020)], B, Z, F['gummi'], 32))
    T.append(drehteil('magnetlicht', [(0, 0.018), (0.0985, 0.018), (0.0985, 0.027), (0, 0.027)], B, Z, F['mint'], 32))
    T.append(drehteil('fuss', [(0, 0.025), (0.098, 0.025), (0.108, 0.032), (0.108, 0.050), (0.099, 0.063), (0.080, 0.068), (0.070, 0.064), (0, 0.064)], B, Z, F['orange'], 32))
    T.append(drehteil('fussmitte', [(0, 0.060), (0.066, 0.060), (0.066, 0.072), (0.056, 0.080), (0, 0.082)], B, Z, F['creme'], 28))
    for i in range(4):
        w = math.pi / 4 + math.pi / 2 * i
        T.append(drehteil('schraube', [(0.008, 0), (0.008, 0.004), (0.005, 0.006), (0, 0.006)], B + V(math.cos(w) * 0.090, math.sin(w) * 0.090, 0.0645), Z, F['metall'], 8))
    return T, P


def held(F):
    KO, D, A, ap = kopf(F)
    R, _ = rumpf(F)
    S, L, lg, KS = rucksack(F)
    (b1, o1), (b2, o2), (b3, o3) = bauteile(F, KS)
    sl, sr = V(0.212, 0, 0.620), V(-0.212, 0, 0.620)
    al = arm(sl, V(0.276, 0.030, 0.500), V(0.300, -0.065, 0.420), V(0.05, -0.80, -0.35), V(0.75, -0.2, 0.5), -1, F)
    G = V(-0.268, -0.150, 0.425); s = 0.62
    W = V(-0.274, -0.092, 0.420)
    ar = arm(sr, V(-0.282, 0.050, 0.488), W, None, None, 1, F, G) + faust(G, W, F, s)
    wa, mu = pistole_an(G, F, s)
    bl, pl = bein(0.098, F)
    br, pr = bein(-0.098, F)
    dort = Kissen(KOPF_M, (0.285, 0.215, 0.235), 3.6).p('v', *SCHIRM['uv'])[0]
    return baue('held_patch', {'kinder': {
        'rumpf': {'teile': R, 'ort': (0, 0, 0.385), 'kinder': {
            'kopf': {'teile': KO, 'ort': (0, -0.005, 0.740), 'kinder': {'display': {'teile': D, 'ort': dort}, 'antenne': {'teile': A, 'ort': ap}}},
            'arm_l': {'teile': al, 'ort': sl},
            'arm_r': {'teile': ar, 'ort': sr, 'kinder': {'waffe': {'teile': wa, 'ort': G, 'kinder': {'muendung': {'punkt': True, 'ort': mu}}}}},
            'rucksack': {'teile': S, 'ort': (0, 0.170, 0.575), 'kinder': {
                'klappe': {'teile': L, 'ort': lg}, 'bau_antrieb': {'teile': b1, 'ort': o1}, 'bau_waffe': {'teile': b2, 'ort': o2}, 'bau_modul': {'teile': b3, 'ort': o3}}}}},
        'bein_l': {'teile': bl, 'ort': pl}, 'bein_r': {'teile': br, 'ort': pr}}})
