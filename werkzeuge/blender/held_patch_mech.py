"""HOMEMADE: Patchs 4 m hoher Kampfroboter aus Fundstücken (U-Bahn-Blech, Verkehrsschilder, Taxischild)."""
import math
from held_patch_form import *
from held_patch_form import _netz
from held_patch_figur import klebering

X, Y, Z = V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)
C, R = V(0, 0, 2.86), 0.94               # Mitte und Halbmesser der runden Kabine
HUEFTE, SCHULTER = V(0.60, 0.0, 1.75), V(1.12, 0.02, 2.98)
WAFFE, RUECKEN = V(-1.08, 0.12, 3.62), V(1.08, 0.12, 3.62)


def blech(K, seite, uv, r, F, rippen=5, ab=0.0):
    """U-Bahn-Blech: silberne Platte mit Längsrippen und oranger Linie."""
    T = [platte('blech', K, seite, uv, r, F['metall'], 0.024, 0.02, 0.010, 5.0, 40, 3, ab=ab)]
    for i in range(rippen):
        v = uv[1] + r[1] * (-0.72 + 1.44 * i / (rippen - 1))
        T.append(platte('rippe', K, seite, (uv[0], v), (r[0] * 0.90, 0.014), F['metall'], 0.038, 0.0, 0.006, 5.0, 16, 1, ab=ab))
    return T


def rumpf(F):
    K = Kissen(C, (R, R, R), 2.0)
    w0 = math.acos(0.60)                                                        # vordere Öffnung
    pr = []
    n = 12
    for i in range(n + 1):
        w = math.pi - (math.pi - w0) * i / n
        pr.append((max(0.0, R * math.sin(w)) if i else 0.0, R * math.cos(w)))
    ri = 0.80
    w1 = math.acos(0.60 * R / 0.86 * 0.94)
    inn = [(0.668, R * 0.598)]
    for i in range(9):
        w = w1 + (math.pi - w1) * i / 8
        inn.append((0.80 * math.sin(w) if i < 8 else 0.0, 0.80 * math.cos(w)))
    T = [drehteil('kugel', pr + [(R * 0.76, R * 0.62), (0.66, R * 0.60)], C, -Y, F['creme'], 48, winkel=60),
         drehteil('innen', inn, C, -Y, mat('panzer', '5b7f9c'), 32)]
    for i, o in enumerate(T):                                                   # Deckel der Öffnung weg, Innenschale nach innen drehen
        bm = bmesh.new(); bm.from_mesh(o.data)
        bmesh.ops.delete(bm, geom=[p for p in bm.faces if len(p.verts) > 4], context='FACES_ONLY')
        if i:
            bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
        bm.to_mesh(o.data); bm.free()
    f = C - Y * R * 0.60
    T.append(torus('kragen', f, Y, 0.745, 0.075, F['orange'], 48, 12))
    T.append(torus('dichtung', f - Y * 0.030, Y, 0.672, 0.030, F['gummi'], 40, 8))
    for i in range(12):
        w = 2 * math.pi * (i + 0.5) / 12
        q = f + (X * math.cos(w) + Z * math.sin(w)) * 0.765 - Y * 0.066
        g = (1.0, 1.35, 0.8)[i % 3]; T.append(drehteil('bolzen', [(0.030 * g, -0.01), (0.030 * g, 0.012 * g), (0.020 * g, 0.022 * g), (0, 0.022 * g)], q, -Y, F[('metall', 'messing', 'kupfer', 'metall')[i % 4]], (8, 6, 10)[i % 3], winkel=30))
    for x in (-1, 1):                                                           # Lichtleisten an den Seiten, damit man Patch sieht
        pts = [C + V(x * 0.775 * math.cos(w), -0.20, 0.775 * math.sin(w)) * 0.985 + C * 0.015 for w in (-0.6, -0.2, 0.2, 0.6)]
        T.append(glied('lichtleiste', pts, [0.022] * 4, F['mint'], Y, 8, 2.0, True, 2))
    # Sitz, Pult mit Hebeln, Lichter im Inneren
    T.append(klotz('sitz', (0.62, 0.44, 0.14), C + V(0, 0.0, -0.665), X, Z, F['dunkel'], 0.05, 3))
    T.append(klotz('pult', (0.78, 0.16, 0.18), C + V(0, -0.42, -0.560), X, V(0, -0.5, 1), F['dunkel'], 0.04, 3))
    for i, c in enumerate(('mint', 'orange', 'mint', 'gelb', 'mint')):
        T.append(kugelform('knopf', C + V(-0.20 + 0.10 * i, -0.462, -0.470), (0.028, 0.022, 0.028), F[c], u=10, v=6))
    for x in (-1, 1):
        a = C + V(x * 0.34, -0.40, -0.50)
        T.append(stab('hebel', a, a + V(-x * 0.02, 0.03, 0.20), 0.014, F['metall'], 8))
        T.append(kugelform('hebelknauf', a + V(-x * 0.02, 0.03, 0.22), (0.040,) * 3, F['orange'], u=12, v=8))
    # Verkleidung aus Fundstücken: links U-Bahn, rechts Taxitür, dazwischen Flicken, alles verschweißt
    T += blech(K, 'l', (0.10, -0.12), (0.46, 0.34), F, 6)
    T.append(rahmennaht(K, 'l', (0.10, -0.12), (0.475, 0.355), 0.020, F, 0, 5.0, 24))
    T.append(platte('linienkreis', K, 'l', (-0.10, -0.12), (0.150, 0.150), F['orange'], 0.030, 0.0, 0.008, 2.0, 32, 2, ab=0.020))
    T.append(text('P', K, 'l', (-0.105, -0.12), 0.190, F['creme'], 0.058))
    T.append(platte('taxituer', K, 'r', (-0.12, -0.12), (0.47, 0.35), F['gelb'], 0.026, 0.02, 0.012, 4.0, 40, 3, dreh=0.07))
    T.append(rahmennaht(K, 'r', (-0.12, -0.12), (0.48, 0.36), 0.021, F, 0.07, 4.0, 24))
    for i in range(9):
        for j in range(2):
            if (i + j) % 2: T.append(platte('karo', K, 'r', (-0.44 + 0.08 * i, -0.085 + 0.068 * j + 0.006 * i), (0.040, 0.034), F['fuge'], 0.0295, 0.0, 0.002, 14.0, 12, 1, dreh=0.07))
    T.append(text('TAXI', K, 'r', (-0.16, -0.27), 0.150, F['fuge'], 0.030, 0.07))
    T.append(klotz('tuergriff', (0.05, 0.20, 0.05), K.p('r', 0.12, 0.09, 0.050)[0], K.p('r', 0.12, 0.09)[1], Z, F['metall'], 0.016, 2))
    T += flicken(K, 'o', (0.42, 0.34), (0.20, 0.17), F, 'gruen', 0.5, 4, 0.020) + flicken(K, 'o', (-0.40, 0.42), (0.22, 0.15), F, 'rot', -0.35, 3, 0.020) + flicken(K, 'h', (-0.52, 0.44), (0.17, 0.13), F, 'metall', 0.3, 4, 0.018)
    T += flicken(K, 'v', (-0.52, 0.60), (0.14, 0.09), F, 'stahl', 0.55, 4, 0.016)
    T.append(naht(K, 'o', [(0.62, -0.20), (0.50, -0.05), (0.54, 0.10)], 0.024, F)); T.append(naht(K, 'h', [(0.55, 0.52), (0.44, 0.40), (0.50, 0.24), (0.40, 0.10)], 0.024, F))
    T.append(klebeband(K, 'v', (0.60, 0.50), (0.15, 0.045), F, -0.75)); T.append(klebeband(K, 'v', (0.62, 0.47), (0.14, 0.042), F, -0.25, 0.004))
    T += katze(K, 'h', (0.62, -0.10), 0.095, F, 0.2) + pflaster(K, 'v', (0.62, -0.47), 0.13, F, 0.8)
    T += stationsschild(K, 'h', (-0.50, -0.30), 0.21, F, 'STATION 9', -0.10)
    # Stirnplatten oben, das gestohlene Taxischild auf dem Dach: schief, mit Draht und Klebeband
    T.append(platte('stirn', K, 'o', (0, 0.10), (0.36, 0.34), F['stahl'], 0.022, 0.02, 0.010, 4.0, 36, 3))
    T.append(rahmennaht(K, 'o', (0, 0.10), (0.375, 0.355), 0.018, F, 0, 4.0, 20))
    for x, h in ((-0.21, 0.10), (0.21, 0.075)): T.append(buchse('dachstrebe', C + V(x, 0.0, 0.90), C + V(x, 0.0, 0.93 + h), 0.026, F['metall'], 0.004, 12))
    T.append(klotz('dachfuss', (0.60, 0.20, 0.035), C + V(0, 0.0, 1.012), V(1, 0, 0.03), Z, F['dunkel'], 0.012, 2))
    T.append(glied('schildkabel', [C + V(0.24, 0.08, 1.02), C + V(0.38, 0.14, 1.00), C + V(0.44, 0.20, 0.86), C + V(0.40, 0.36, 0.78)], [0.016] * 4, F['rot'], Y, 8, 2.0, True, 4))
    # Lüfter, Kühlkörper, freie Kabel, Notfallkoffer: ungleich verteilt
    p, nn = K.p('o', -0.44, -0.06); T += luefter(p + nn * 0.04, nn, 0.150, F)
    p, nn = K.p('h', 0.10, 0.66); T += luefter(p + nn * 0.03, nn, 0.115, F)
    for i in range(7): T.append(klotz('kuehlrippe', (0.30, 0.10, 0.014), C + V(0.42, 0.72, -0.44 + 0.050 * i), V(1, -0.62, 0), Z, F['metall' if i % 3 else 'kupfer'], 0.003, 1))
    for i, (f, r_, v) in enumerate((('rot', 0.024, 0.0), ('blau', 0.019, 0.07), ('gelb', 0.015, -0.06), ('mint', 0.013, 0.12))):
        T.append(glied('energiekabel', [C + V(0.80, 0.34, 0.34 + v * 0.5), C + V(1.00 + 0.03 * i, 0.38 + v, 0.05), C + V(0.92 + v, 0.40 - v, -0.40), C + V(0.52, 0.42 + v, -0.86)], [r_] * 4, F[f], Y, 8, 2.0, True, 5))
    for z in (0.02, -0.36): T.append(klotz('kabelschelle', (0.05, 0.22, 0.05), C + V(0.94 if z > 0 else 0.86, 0.40, z), X, Z, F['band'], 0.012, 2))
    q = C + V(-0.74, 0.50, -0.56); xa = V(0.62, 0.78, 0.06)
    nq = V(-0.78, 0.62, 0.0)
    T += [klotz('notkoffer', (0.36, 0.26, 0.17), q, xa, nq.cross(xa), F['rot'], 0.03, 3), klotz('koffergriff', (0.13, 0.03, 0.05), q + Z * 0.155, xa, Z, F['dunkel'], 0.012, 2), relief('kofferkreuz', Ebene(q + nq * 0.128, xa, Z), '', (0, 0), PLUS, 0.042, F['weiss'], 0.012, 0.004, 1, 0.003)]
    # Rücken: großes gelbes Rautenschild, Rohre, Auspuff
    E = Ebene(C + Y * (R + 0.075), V(-1, 0, 0), Z)
    T.append(klotz('schildhalter', (0.50, 0.16, 0.50), C + Y * (R - 0.02), X, Z, F['dunkel'], 0.03, 2))
    rr = 0.50
    raute = [(rr, 0), (0, rr), (-rr, 0), (0, -rr)]
    for g, ab, c in ((1.0, 0.0, 'fuge'), (0.94, 0.012, 'gelb')):
        o = prisma('raute', [(a * g, b * g) for a, b in raute], 0.036, F[c], 0.0)
        rund_ecken(o, 0.09 * g)
        T.append(an(o, E.m + Y * ab, X, Z))
    T.append(text('!', E, '', (0, 0.0), 0.50, F['fuge'], 0.036))
    for x in (-1, 1):
        a = C + V(x * 0.46, R * 0.80, -0.10)
        T.append(glied('auspuff', [a + V(0, -0.10, -0.20), a + V(x * 0.04, 0.10, 0.0), a + V(x * 0.05, 0.12, 0.36), a + V(x * 0.05, 0.12, 0.62 if x > 0 else 0.88)], [0.062, 0.066, 0.066, 0.066], F['dunkel' if x > 0 else 'kupfer'], Y, 14, 2.0, 'flach', 3))
        T.append(rohrende(a + V(x * 0.05, 0.12, 0.60 if x > 0 else 0.86), F))
    # Hals zum Becken
    T.append(drehteil('drehkranz', [(0, 0), (0.44, 0), (0.48, 0.03), (0.48, 0.10), (0.42, 0.14), (0, 0.14)], (0, 0, 1.900), Z, F['orange'], 36))
    T.append(balg('bauchbalg', (0, 0, 1.86), (0, 0, 1.92), 0.40, 1, F['gummi'], 28))
    T.append(Kissen((0, 0, 1.75), (0.42, 0.30, 0.165), 3.6).netz('becken', F['stahl'], 10))
    B = Kissen((0, 0, 1.75), (0.42, 0.30, 0.165), 3.6)
    T.append(platte('beckenplatte', B, 'v', (0, -0.01), (0.20, 0.10), F['gelb'], 0.022, 0.01, 0.010, 4.0, 32, 2))
    for i in range(4):
        p, nn = B.p('v', -0.12 + 0.08 * i, -0.01, 0.024)
        T.append(klotz('streifen', (0.18, 0.036, 0.010), p, V(0.45, 0, 0.8), nn, F['fuge'], 0.003, 1))
    for x in (-1, 1):
        T.append(buchse('hueftachse', (x * 0.34, 0, HUEFTE.z), (x * 0.46, 0, HUEFTE.z), 0.17, F['dunkel'], 0.02, 24))
        # Schulterlager und Aufnahmen für Waffe und Rückenmodul
        S = V(x * SCHULTER.x, SCHULTER.y, SCHULTER.z)
        T.append(buchse('schulterachse', V(x * 0.84, S.y, S.z), V(x * 1.00, S.y, S.z), 0.19, F['dunkel'], 0.025, 26))
        W_ = V(x * abs(WAFFE.x), WAFFE.y, WAFFE.z)
        T.append(glied('ausleger', [C + V(x * 0.66, 0.12, 0.62), C + V(x * 0.80, 0.12, 0.60), W_ - Z * 0.19], [(0.10, 0.08), (0.095, 0.075), (0.085, 0.070)], F['stahl'], Z, 14, 3.0, True, 3))
        T.append(buchse('aufnahme', W_ - Z * 0.22, W_ - Z * 0.13, 0.115, F['orange'], 0.015, 24))
    return T


def luefter(p, n, r, F):
    """Kleiner Ventilator in einem Ring: Nabe und vier Blätter."""
    n = Vector(n).normalized(); a = n.orthogonal().normalized(); b = n.cross(a)
    T = [drehteil('luefterring', [(r * 0.86, -r * 0.35), (r, -r * 0.35), (r * 1.04, 0), (r, r * 0.22), (r * 0.86, r * 0.22)], p, n, F['dunkel'], 24, zu=True), drehteil('luefterboden', [(r * 0.88, -r * 0.25), (0, -r * 0.25)], p, n, F['fuge'], 20), buchse('luefternabe', p - n * r * 0.2, p + n * r * 0.18, r * 0.24, F['orange'], r * 0.05, 14)]
    for i in range(5):
        w = 2 * math.pi * i / 5; d = a * math.cos(w) + b * math.sin(w); q = n.cross(d)
        T.append(klotz('luefterblatt', (r * 0.62, r * 0.34, r * 0.05), p + d * r * 0.52, d, n + q * 0.6, F['metall'], r * 0.015, 1))
    return T


def rund_ecken(o, r):
    """Rundet die vier Ecken der Raute (Kanten längs der Dicke)."""
    bm = bmesh.new(); bm.from_mesh(o.data)
    k = [e for e in bm.edges if abs((e.verts[0].co - e.verts[1].co).normalized().y) > 0.9]
    bmesh.ops.bevel(bm, geom=k, offset=r, segments=4, profile=0.5, affect='EDGES')
    bm.to_mesh(o.data); bm.free()


def rohrende(p, F):
    return drehteil('auspuffende', [(0, 0.0), (0.066, 0.0), (0.082, 0.010), (0.082, 0.070), (0.074, 0.080), (0.056, 0.080), (0.054, 0.040), (0, 0.040)], p, Z, F['metall'], 18)


def kabine(F):
    """Klappe: Glaskuppel mit rundem Rahmen und zwei Bügeln, Gelenk oben."""
    f = C - Y * R * 0.60
    rk = 0.690
    T = [torus('rahmen', f - Y * 0.055, Y, rk, 0.034, F['creme'], 44, 8)]
    # Windschutz nur unten: das Gesicht bleibt frei
    tief = lambda x, z: -0.055 - 0.345 * math.sqrt(max(0.0, 1 - (x * x + z * z) / rk ** 2))
    bm = bmesh.new(); reihen = []
    for j in range(5):
        z = -0.36 - 0.27 * j / 4
        b = math.sqrt(rk ** 2 - z * z) * 0.985
        reihen.append([bm.verts.new(f + V(b * (-1 + 2 * i / 14), tief(b * (-1 + 2 * i / 14), z), z)) for i in range(15)])
    for p, q in zip(reihen[:-1], reihen[1:]):
        for i in range(14):
            bm.faces.new((q[i], q[i + 1], p[i + 1], p[i]))
    T.append(_netz('glas', bm, mat('scheibe', '9fb4c4'), 80))
    for x in (-1, 1):                                                           # zwei senkrechte Bügel neben dem Gesicht
        pts = []
        xx = x * 0.43
        for i in range(9):
            z = -0.54 + 1.08 * i / 8
            q = min(1.0, math.hypot(xx, z) / rk)
            pts.append(f + V(xx, -0.055 - 0.355 * math.sqrt(max(0.0, 1 - q * q)), z))
        T.append(glied('buegel', pts, [0.027] * 9, F['orange'], X, 8, 2.0, True, 1))
    pts = []
    for i in range(11):                                                         # Querbügel unten
        x = -0.58 + 1.16 * i / 10; z = -0.36
        q = min(1.0, math.hypot(x, z) / rk)
        pts.append(f + V(x, -0.055 - 0.355 * math.sqrt(max(0.0, 1 - q * q)), z))
    T.append(glied('buegel', pts, [0.027] * 11, F['orange'], Z, 8, 2.0, True, 1))
    g = f + V(0, -0.075, rk + 0.055)
    for x in (-1, 1):
        T.append(buchse('scharnier', g + X * x * 0.07, g + X * x * 0.20, 0.042, F['dunkel'], 0.010, 16))
    T.append(klotz('griff', (0.22, 0.05, 0.05), f + V(0, -0.105, -rk), X, Z, F['gelb'], 0.016, 2))
    return T, g


def arm(x, F):
    S = V(x * SCHULTER.x, SCHULTER.y, SCHULTER.z)
    E, W = V(x * 1.30, 0.14, 2.40), V(x * 1.26, -0.34, 1.98)
    u, f = (E - S).normalized(), (W - E).normalized()
    T = [kugelform('schulter', S, (0.20,) * 3, F['dunkel'], u=22, v=14),
         buchse('oberarm', S + u * 0.12, S + u * 0.36, 0.125, F['stahl'], 0.02, 22),
         stab('kolben', S + u * 0.30, E, 0.085, F['metall'], 18),
         buchse('ellbogen', E - X * 0.13, E + X * 0.13, 0.135, F['dunkel'], 0.03, 24),
         buchse('ellbogenkappe', E + X * x * 0.12, E + X * x * 0.17, 0.095, F['orange'], 0.015, 22)]
    l = (W - E).length
    d = V(x * 0.80, 0, 0.60).normalized()
    if x > 0:                                                                   # links: Stoppschild ohne Schrift als Schulterplatte
        q = Y.cross(d) * -1
        o = [(0.30 * math.cos(math.pi / 8 + math.pi / 4 * i), 0.30 * math.sin(math.pi / 8 + math.pi / 4 * i)) for i in range(8)]
        for g, h, c in ((1.0, 0.0, 'creme'), (0.88, 0.014, 'rot')):
            T.append(an(prisma('schild', [(a * g, b * g) for a, b in o], 0.040, F[c], 0.008, ebene='xz'), S + d * (0.225 + h), Y, d.cross(Y)))
        T.append(klotz('schildfuss', (0.16, 0.16, 0.10), S + d * 0.17, Y, d, F['dunkel'], 0.02, 2))
        T.append(relief('schildplus', Ebene(S + d * 0.258, Y, d.cross(Y)), '', (0, 0), PLUS, 0.095, F['creme'], 0.014, 0.002, 1, 0.006))
    else:                                                                       # rechts: orange Halbschale
        T.append(drehteil('schulterschale', [(0.225, -0.06), (0.250, -0.04), (0.245, 0.06), (0.205, 0.155), (0.120, 0.225), (0, 0.245), (0, 0.205), (0.10, 0.19), (0.175, 0.13), (0.212, 0.05), (0.215, -0.06)], S, d, F['orange'], 32, winkel=60))
        T.append(drehteil('schulterknopf', [(0.07, 0.22), (0.07, 0.262), (0.05, 0.275), (0, 0.277)], S, d, F['creme'], 22))
    a = E + f * 0.10
    T.append(drehteil('unterarm', [(0, 0), (0.135, 0), (0.155, 0.02), (0.185, l * 0.35), (0.185, l - 0.20), (0.170, l - 0.17), (0, l - 0.17)], a, f, F['creme' if x < 0 else 'metall'], 28))
    T.append(drehteil('stulpe', [(0, 0), (0.185, 0), (0.200, 0.015), (0.200, 0.065), (0.180, 0.085), (0, 0.085)], a + f * (l - 0.20), f, F['orange'], 28))
    if x > 0:
        for i in range(4):
            T.append(torus('rippe', a + f * (0.12 + 0.075 * i), f, 0.172 + 0.0048 * min(i, 3), 0.012, F['metall'], 26, 5))
    else:
        for i in range(2):
            T.append(torus('ring', a + f * (0.20 + 0.10 * i), f, 0.180, 0.014, F['dunkel'], 26, 6))
    T += [klebering(a + f * 0.10, f, 0.190 if x > 0 else 0.170, F)] if x < 0 else []
    for v, q in ((0.10, 0.030), (-0.10, 0.022)):                                # freiliegende Leitungen vom Oberarm zum Unterarm
        T.append(glied('armkabel', [S + u * 0.20 + V(x * 0.12, v, 0), E + V(x * 0.27, v * 1.3, 0.06), E + V(x * 0.25, v, -0.10), a + f * 0.18 + V(x * 0.18, v * 0.4, 0)], [q] * 4, F['rot' if v > 0 else 'fuge'], Y, 8, 2.0, True, 4))
    # Außenliegender Kolben: links lang, rechts kurz
    b0, b1 = S + V(x * 0.06, 0.22, -0.08), E + V(x * 0.02, 0.19, -0.02 if x > 0 else 0.10)
    T += [buchse('armzylinder', b0, b0.lerp(b1, 0.55), 0.052 if x > 0 else 0.066, F['gelb' if x > 0 else 'gruen'], 0.012, 16), stab('armkolben', b0.lerp(b1, 0.5), b1, 0.030, F['metall'], 12)]
    T.append(stab('handgelenk', W - f * 0.16, W + f * 0.03, 0.10, F['gummi'], 20))
    n = V(x * 0.85, -0.15, 0.35)
    T += hand3(W, f + V(0, 0.25, -0.35), n, -x, F, 6.0 if x > 0 else 6.9, (0.45, 0.65), (0.45, 0.6), 0.30)
    groesser(T, S, 1.10 if x > 0 else 1.17)
    return T, S


def bein(x, F):
    P = V(x * HUEFTE.x, 0, HUEFTE.z); K_ = V(x * 0.68, -0.24, 1.06); A = V(x * 0.68, 0.06, 0.34)
    u, f = (K_ - P).normalized(), (A - K_).normalized()
    T = [buchse('hueftscheibe', P - X * x * 0.13, P + X * x * 0.15, 0.225, F['orange'], 0.035, 30),
         buchse('hueftkappe', P + X * x * 0.14, P + X * x * 0.185, 0.115, F['creme'], 0.015, 24),
         buchse('schenkel', P + u * 0.10 + X * x * 0.02, P + u * 0.52 + X * x * 0.01, 0.180, F['creme' if x > 0 else 'gruen'], 0.03, 26, 0.205),
         stab('schenkelkern', P, K_, 0.095, F['dunkel'], 18),
         buchse('knie', K_ - X * 0.17, K_ + X * 0.17, 0.150, F['dunkel'], 0.03, 26),
         buchse('knieknopf', K_ + X * x * 0.16, K_ + X * x * 0.205, 0.095, F['orange'], 0.015, 22),
         stab('schienkern', K_, A, 0.090, F['metall'], 18),
         kugelform('knoechel', A, (0.135,) * 3, F['dunkel'], u=20, v=12)]
    kv = V(0, -1, 0.10).normalized()                                            # Kniescheibe: gelbes Schild mit Streifen
    KK = Kissen(K_ + V(0, -0.02, 0.02), (0.165, 0.175, 0.190), 3.0)
    T.append(platte('knieschutz', KK, 'v', (0, 0), (0.140, 0.165), F['gelb'], 0.030, 0.06, 0.014, 3.6, 32, 2))
    for i in range(3):
        p, nn = KK.p('v', -0.075 + 0.075 * i, 0, 0.032)
        T.append(klotz('streifen', (0.20, 0.032, 0.010), p, V(0.4, 0, 0.9), nn, F['fuge'], 0.003, 1))
    # Wade: glockiger Panzer, hydraulische Zylinder hinten
    a = K_ + f * 0.16; l = (A - a).length
    T.append(drehteil('wade', [(0, 0), (0.140, 0), (0.175, 0.03), (0.232, l * 0.62), (0.240, l - 0.05), (0.215, l - 0.02), (0, l - 0.02)], a, f, F['creme'], 30))
    T.append(drehteil('wadenring', [(0.225, -0.03), (0.252, -0.02), (0.252, 0.02), (0.225, 0.03)], a + f * (l - 0.10), f, F['orange'], 30, zu=True))
    b0, b1 = P.lerp(K_, 0.45) + V(0, 0.230, 0.0), a + f * l * 0.52 + V(0, 0.260, 0.0)
    m = b0.lerp(b1, 0.48)
    T.append(buchse('zylinder', b0, m, 0.052, F['gelb'], 0.012, 18))
    T.append(stab('zylinderkolben', m, b1, 0.030, F['metall'], 14))
    for q in (b0, b1):
        T.append(buchse('zylinderauge', q - X * 0.06, q + X * 0.06, 0.052, F['dunkel'], 0.010, 16))
        T.append(klotz('lasche', (0.09, 0.16, 0.08), q + V(0, -0.07, 0), X, Z, F['dunkel'], 0.015, 2))
    B = V(A.x, -0.03, 0)
    T.append(drehteil('sohle', [(0, 0), (0.340, 0), (0.365, 0.022), (0.365, 0.070), (0, 0.070)], B, Z, F['gummi'], 40))
    T.append(drehteil('magnetlicht', [(0, 0.066), (0.358, 0.066), (0.358, 0.094), (0, 0.094)], B, Z, F['mint'], 40))
    T.append(drehteil('fuss', [(0, 0.090), (0.360, 0.090), (0.385, 0.112), (0.385, 0.170), (0.350, 0.212), (0.285, 0.228), (0, 0.232)], B, Z, F['orange'], 40))
    T.append(drehteil('fussmitte', [(0, 0.220), (0.240, 0.220), (0.236, 0.256), (0.190, 0.290), (0, 0.300)], B, Z, F['creme'], 32))
    for i in range(8):
        w = math.pi / 8 + math.pi / 4 * i
        T.append(drehteil('bolzen', [(0.024, 0), (0.024, 0.012), (0.016, 0.020), (0, 0.020)], B + V(math.cos(w) * 0.312, math.sin(w) * 0.312, 0.220), Z, F['metall'], 8))
    if x < 0: T += [klebering(P + u * 0.34, u, 0.200, F), klebering(P + u * 0.30 , u, 0.203, F)]
    T.append(glied('beinkabel', [P + V(x * 0.10, 0.20, -0.10), K_ + V(x * 0.22, 0.20, 0.12), K_ + V(x * 0.23, 0.16, -0.16), A + V(x * 0.16, 0.16, 0.10)], [0.022] * 4, F['blau' if x > 0 else 'rot'], Y, 8, 2.0, True, 4))
    groesser(T, V(A.x, 0.0, 0), (1.17, 1.15, 1.0))
    return T, P


def duesen(F):
    """Statt der Beine: zwei Schubtöpfe an denselben Hüftachsen."""
    T = []
    for x in (-1, 1):
        P = V(x * HUEFTE.x, 0, HUEFTE.z)
        T.append(buchse('hueftscheibe', P - X * x * 0.13, P + X * x * 0.15, 0.225, F['orange'], 0.035, 30))
        T.append(buchse('hueftkappe', P + X * x * 0.14, P + X * x * 0.185, 0.115, F['creme'], 0.015, 24))
        c = V(x * 0.66, 0, 0)
        T.append(buchse('tragarm', c + Z * 1.74, c + Z * 1.42, 0.14, F['dunkel'], 0.03, 22))
        T.append(drehteil('einlauf', [(0, 1.50), (0.20, 1.50), (0.30, 1.47), (0.335, 1.42), (0.335, 1.37), (0, 1.37)], c, Z, F['orange'], 36))
        T.append(drehteil('mantel', [(0, 1.38), (0.315, 1.38), (0.350, 1.30), (0.350, 1.06), (0.315, 0.98), (0, 0.98)], c, Z, F['creme'], 36))
        T.append(drehteil('band', [(0.340, 1.15), (0.366, 1.16), (0.366, 1.22), (0.340, 1.23)], c, Z, F['gelb'], 36, zu=True))
        T.append(drehteil('duese', [(0, 0.99), (0.260, 0.99), (0.250, 0.93), (0.310, 0.74), (0.285, 0.73), (0.215, 0.86), (0, 0.88)], c, Z, F['dunkel'], 32))
        T.append(drehteil('duesenlicht', [(0.222, 0.850), (0.130, 0.815), (0, 0.800)], c, Z, F['mint'], 24))
        T.append(torus('duesenring', c + Z * 0.735, Z, 0.298, 0.018, F['orange'], 32, 6))
        for i in range(3):                                                      # Leitflossen
            w = RAD(-90 + 90 * i) if x > 0 else RAD(90 + 90 * i)
            r = V(math.cos(w), math.sin(w), 0)
            fl = prisma('flosse', [(0.30, 1.26), (0.50, 1.02), (0.52, 0.86), (0.46, 0.86), (0.30, 1.02)], 0.045, F['orange'], 0.012)
            T.append(an(fl, c, r, Z))
    return T


def minigun(F):
    c = WAFFE
    M = [klotz('sattel', (0.24, 0.30, 0.16), c + V(0, 0.10, -0.08), X, Z, F['dunkel'], 0.04, 3),
         buchse('motor', c + Y * 0.42, c - Y * 0.02, 0.170, F['creme'], 0.03, 30),
         buchse('motorheck', c + Y * 0.50, c + Y * 0.40, 0.130, F['orange'], 0.03, 26),
         torus('motorring', c + Y * 0.10, Y, 0.168, 0.016, F['orange'], 30, 6),
         buchse('lager', c + Y * 0.0, c - Y * 0.08, 0.182, F['dunkel'], 0.02, 30)]
    t = c + V(-0.06, 0.24, -0.02)                                               # Munitionstrommel außen
    M.append(buchse('trommel', t - X * 0.10, t - X * 0.24, 0.150, F['gelb'], 0.022, 28))
    M.append(buchse('trommeldeckel', t - X * 0.23, t - X * 0.262, 0.085, F['dunkel'], 0.010, 22))
    L = [stab('welle', c - Y * 0.06, c - Y * 0.92, 0.045, F['dunkel'], 12)]
    for i in range(6):
        w = 2 * math.pi * i / 6
        q = c + (X * math.cos(w) + Z * math.sin(w)) * 0.098
        L.append(drehteil('lauf', [(0, 0), (0.036, 0), (0.036, 0.92), (0.032, 0.94), (0.020, 0.94), (0.019, 0.90), (0, 0.90)], q - Y * 0.06, -Y, F['metall'], 12))
    for y, f in ((0.34, 'dunkel'), (0.64, 'dunkel'), (0.90, 'orange')):
        L.append(buchse('laufscheibe', c - Y * y, c - Y * (y + 0.055), 0.148, F[f], 0.012, 28))
    return {'teile': M, 'ort': c, 'kinder': {'laeufe': {'teile': L, 'ort': c - Y * 0.08}, 'muendung': {'punkt': True, 'ort': c - Y * 1.02}}}


def raketen(F):
    c = WAFFE + V(-0.03, 0.02, 0.05)
    M = [klotz('sattel', (0.24, 0.30, 0.16), WAFFE + V(0, 0.06, -0.08), X, Z, F['dunkel'], 0.04, 3),
         klotz('kasten', (0.50, 0.62, 0.40), c, X, Z, F['creme'], 0.06, 3),
         klotz('kastenband', (0.515, 0.10, 0.415), c + Y * 0.12, X, Z, F['orange'], 0.055, 3),
         klotz('front', (0.46, 0.04, 0.36), c - Y * 0.305, X, Z, F['dunkel'], 0.018, 2),
         klotz('heck', (0.40, 0.05, 0.30), c + Y * 0.315, X, Z, F['dunkel'], 0.02, 2)]
    for i in range(3):
        for j in range(2):
            q = c + V(-0.142 + 0.142 * i, -0.325, 0.080 - 0.160 * j)
            M.append(torus('rohrrand', q, Y, 0.058, 0.011, F['metall'], 18, 5))
            M.append(drehteil('rakete', [(0.044, -0.02), (0.044, 0.010), (0.032, 0.045), (0, 0.075)], q, -Y, F['rot' if (i + j) % 2 else 'orange'], 14, winkel=70))
    for i in range(3):
        M.append(klotz('streifen', (0.13, 0.036, 0.010), c + V(-0.252, -0.16 + 0.075 * i, 0.0), V(0, 0.5, 1), -X, F['fuge'], 0.003, 1))
    return {'teile': M, 'ort': WAFFE, 'kinder': {'muendung': {'punkt': True, 'ort': c - Y * 0.42}}}


def heilung(F):
    """Medi-Modul: zwei große Heiltanks im Käfig und ein Pflegearm mit Tupfer."""
    c = RUECKEN
    T = [klotz('sattel', (0.44, 0.34, 0.12), c + V(0, 0, -0.09), X, Z, F['dunkel'], 0.04, 3)]
    for x, h, r in ((-0.125, 0.40, 0.125), (0.135, 0.30, 0.110)):
        q = c + X * x
        T += [drehteil('tankfuss', [(0, -0.05), (r * 1.15, -0.05), (r * 1.25, -0.03), (r * 1.25, 0.02), (r * 1.05, 0.05), (0, 0.05)], q, Z, F['weiss'], 26), buchse('tank', q + Z * 0.04, q + Z * h, r, F['mint'], 0.03, 26),
              drehteil('tankdeckel', [(0, h - 0.01), (r * 1.12, h - 0.01), (r * 1.22, h + 0.01), (r * 1.15, h + 0.05), (r * 0.7, h + 0.08), (0, h + 0.085)], q, Z, F['weiss'], 26), torus('tankring', q + Z * h * 0.55, Z, r * 1.04, 0.014, F['dunkel'], 26, 5), buchse('ventil', q + Z * (h + 0.07), q + Z * (h + 0.12), 0.03, F['rosa'], 0.006, 12)]
    q = c + V(-0.125, -0.150, 0.19)
    T.append(drehteil('kreuzscheibe', [(0, -0.05), (0.095, -0.05), (0.100, 0.0), (0.090, 0.014), (0, 0.016)], q, -Y, F['weiss'], 24)); T.append(relief('kreuz', Ebene(q - Y * 0.014, X, Z), '', (0, 0), PLUS, 0.042, F['rosa'], 0.014, 0.002, 1, 0.004))
    a, e, h = c + V(0.22, -0.10, -0.02), c + V(0.46, -0.34, 0.16), c + V(0.34, -0.66, 0.02)
    T += [kugelform('pflegegelenk', a, (0.07,) * 3, F['dunkel'], u=16, v=10), buchse('pflegearm', a, e, 0.040, F['weiss'], 0.008, 16), kugelform('pflegegelenk', e, (0.058,) * 3, F['mintlack'], u=16, v=10), buchse('pflegearm', e, h, 0.034, F['metall'], 0.008, 14), buchse('tupfer', h, h + (h - e).normalized() * 0.10, 0.058, F['weiss'], 0.022, 16), glied('pflegeschlauch', [c + V(0.135, -0.09, 0.02), a + V(0.10, -0.02, 0.10), e + V(0.02, 0.02, 0.09), h + V(0.02, 0.05, 0.06)], [0.016] * 4, F['mint'], Z, 8, 2.0, True, 4)]
    return {'teile': T, 'ort': c}


def schild(F):
    """Dome-Modul: großer Projektor, davor schwebende Energieringe, ein zweiter kleiner auf der anderen Seite des Dachs."""
    c = RUECKEN
    T = [klotz('sattel', (0.36, 0.32, 0.12), c + V(0, 0, -0.09), X, Z, F['dunkel'], 0.04, 3), klotz('gehaeuse', (0.32, 0.32, 0.32), c + V(0, 0.11, 0.12), X, Z, F['stahl'], 0.06, 3), klotz('gehaeuseband', (0.335, 0.09, 0.335), c + V(0, 0.15, 0.12), X, Z, F['orange'], 0.055, 3)]
    for m, g in ((c + V(0, -0.06, 0.16), 1.25), (C + V(-0.60, -0.20, 0.72), 0.62)):
        d = V(0, -1, 0.05 if g > 1 else 0.35).normalized(); q = X; w_ = d.cross(q)
        T += [drehteil('schuessel', [(0, -0.02 * g), (0.13 * g, -0.02 * g), (0.22 * g, 0.05 * g), (0.245 * g, 0.11 * g), (0.235 * g, 0.125 * g), (0.215 * g, 0.120 * g), (0.150 * g, 0.060 * g), (0, 0.030 * g)], m, d, F['creme'], 32), torus('schuesselrand', m + d * 0.118 * g, d, 0.232 * g, 0.018 * g, F['orange'], 32, 6),
              drehteil('kern', [(0.085 * g, 0.030 * g), (0.085 * g, 0.055 * g), (0.060 * g, 0.095 * g), (0, 0.112 * g)], m, d, F['mint'], 22), torus('energiering', m + d * 0.20 * g, d, 0.185 * g, 0.012 * g, F['mint'], 32, 5), torus('energiering', m + d * 0.28 * g, d, 0.125 * g, 0.010 * g, F['mint'], 28, 5)]
        for i in range(3):
            w = math.pi / 2 + 2 * math.pi * i / 3; r = q * math.cos(w) + w_ * math.sin(w)
            T.append(glied('zinke', [m + r * 0.20 * g + d * 0.08 * g, m + r * 0.225 * g + d * 0.20 * g, m + r * 0.15 * g + d * 0.31 * g], [0.020 * g, 0.017 * g, 0.011 * g], F['dunkel'], X, 8, 2.0, True, 2))
    return {'teile': T, 'ort': c}


def zubehoer_buddy(F):
    """War BUDDY dabei: zwei kleine Geschütze auf den Schultern, die sich selbst drehen."""
    K_ = {}
    for n, x, y, z, g in (('l', 0.62, -0.30, 3.62, 1.0), ('r', -0.56, -0.34, 3.66, 0.85)):
        p = V(x, y, z); T = [buchse('fuss', p - Z * 0.16, p, 0.075 * g, F['dunkel'], 0.012, 16), klotz('kasten', (0.24 * g, 0.24 * g, 0.18 * g), p + Z * 0.08 * g, X, Z, F['orange'], 0.030 * g, 3), klotz('blende', (0.18 * g, 0.02, 0.09 * g), p + V(0, -0.122 * g, 0.09 * g), X, Z, F['fuge'], 0.008, 2)]
        for q in (-1, 1): T.append(klotz('auge', (0.045 * g, 0.006, 0.030 * g), p + V(q * 0.042 * g, -0.134 * g, 0.09 * g), V(1, 0, 0.35 * q), Z, F['mint'], 0.003, 1)); T.append(buchse('lauf', p + V(q * 0.15 * g, 0.05, 0.10 * g), p + V(q * 0.15 * g, -0.34 * g, 0.10 * g), 0.034 * g, F['stahl'], 0.006, 14)); T.append(buchse('mund', p + V(q * 0.15 * g, -0.31 * g, 0.10 * g), p + V(q * 0.15 * g, -0.39 * g, 0.10 * g), 0.046 * g, F['metall'], 0.006, 14))
        K_['turm_' + n] = {'teile': T, 'ort': p}
    return {'punkt': True, 'ort': C, 'kinder': K_}


def zubehoer_bumper(F):
    """War BUMPER dabei: Rammbügel aus Rohr vor dem Bauch, dicke Stahlfedern daran."""
    m = V(0, -0.62, 1.80); T = []
    for z, b in ((0.10, 0.66), (-0.12, 0.60)): T.append(glied('rammbuegel', [m + V(x * b, 0.26 * abs(x) ** 2.2, z) for x in (-1, -0.8, -0.4, 0, 0.4, 0.8, 1)], [0.050] * 7, F['metall' if z > 0 else 'gelb'], Z, 12, 2.0, True, 3))
    for x in (-0.42, 0, 0.42): T.append(buchse('rammstrebe', m + V(x, 0.045 if x else 0, -0.18), m + V(x, 0.045 if x else 0, 0.17), 0.042, F['fuge'], 0.008, 12))
    for x in (-0.30, 0.30): T += [feder('stossfeder', m + V(x, 0.06, 0), m + V(x, 0.36, 0), 0.085, 0.022, 4, F['orange'], 12, 6), stab('stosskolben', m + V(x, 0.04, 0), m + V(x, 0.42, 0), 0.036, F['metall'], 12)]
    for x in (-1, 1): T.append(platte('rammgummi', Ebene(m + V(x * 0.22, -0.045, 0.10), X, Z), '', (0, 0), (0.10, 0.045), F['gummi'], 0.03, 0.03, 0.01, 4.0, 20, 1))
    return {'teile': T, 'ort': m}


def taxischild(F):
    """Dachleuchte eines New Yorker Taxis; die Vorderseite ist ein eigenes Bild (Art taxi) und zeigt Wörter."""
    m = C + V(0, 0.0, 1.030 + 0.115); xa = V(1, 0, 0.055).normalized(); za = V(-0.055, 0, 1).normalized()
    T = [klotz('taxileuchte', (0.70, 0.20, 0.225), m, xa, za, F['weiss'], 0.045, 3, oben=(0.90, 0.62)), klotz('taxisockel', (0.72, 0.215, 0.045), m - za * 0.105, xa, za, F['gelb'], 0.012, 2)]
    for x in (-0.24, 0.20): T.append(klotz('taxiband', (0.055, 0.215, 0.235), m + xa * x * 1.32, xa, za, F['band'], 0.03, 2, oben=(1, 0.66)))
    E = Ebene(m - Y * 0.0905 + za * 0.006, xa, V(-0.055, 0.165, 1))
    return {'teile': T, 'ort': m, 'kinder': {'taxibild': {'teile': [display(E, 'v', (0, 0), (0.50, 0.158), F['taxi'], 0.006, 0, None, 4, 2, 'taxibild')], 'ort': E.m}}}


def mech(F):
    k, g = kabine(F)
    al, sl = arm(1, F); ar, sr = arm(-1, F)
    bl, pl = bein(1, F); br, pr = bein(-1, F)
    return baue('patch_mech', {'kinder': {
        'rumpf': {'teile': rumpf(F), 'ort': (0, 0, 1.90), 'kinder': {
            'kabine': {'teile': k, 'ort': g}, 'arm_l': {'teile': al, 'ort': sl}, 'arm_r': {'teile': ar, 'ort': sr},
            'minigun': minigun(F), 'raketen': raketen(F), 'heilung': heilung(F), 'schild': schild(F),
            'taxi': taxischild(F), 'm_buddy': zubehoer_buddy(F), 'm_bumper': zubehoer_bumper(F)}},
        'bein_l': {'teile': bl, 'ort': pl}, 'bein_r': {'teile': br, 'ort': pr}, 'duesen': {'teile': duesen(F), 'ort': (0, 0, HUEFTE.z)}}})
