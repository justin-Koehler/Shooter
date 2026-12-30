"""Funkes Glutgewehr GG-09: Löschgerät statt Sturmgewehr. Rote Druckflasche hinten, stählerne Druckkammer vorn, dazwischen der
Ventilblock mit Handrad; Hitzeschutzplatten aus Keramik, Kupferleitungen, Manometer, Löschdüse, links sechs Glutzellen.
Unten steckt statt eines Magazins eine Löschkartusche. Achsen, Ursprung und Knoten stehen in waffe.py, die Bemalung in waffe_malen.py.

teile(fein) liefert { Knoten: [Teile] }, dazu Drehpunkte und leere Punkte; das Spiel (schuss.js) bewegt die Knoten.
"""
import math
import bpy, bmesh
from mathutils import Vector, Matrix
import waffe as W
from waffe import V, RAD, gp, GA_, GU_, kasten, prisma, stab, an, spiegle, paar, weich, _obj, leer, mat, MUENDUNG, ZL

ZELL_NEIG, ZELL_KIPP = RAD(10), RAD(9)     # Zellen lehnen nach vorn und mit dem Kopf nach innen (schuss.js: ZELLACHSE)
KY, KZ, KR = -0.018, 0.096, 0.045          # hintere Druckflasche: Achse und Halbmesser
VZ_, VR = 0.090, 0.044                     # vordere Druckkammer
UHR, UHR_N, UHR_R = V(-0.150, 0.040, 0.150), V(-0.42, 0.62, 0.66).normalized(), 0.0270      # Manometer (schuss.js: UHR)
VISIER = V(0.050, 0, 0.183)
PIVOT = {'blaster': (0, 0, 0), 'schlitten': (-0.098, 0, 0.150), 'bremse': (0.545, 0, ZL), 'lauf': (0.480, 0, ZL), 'kern': (0, 0, 0), 'glut': (0, 0, 0), 'heiss': (0, 0, 0),
         'magazin': (0.156, 0, 0.040), 'klappe_l1': (0.1955, 0.056, 0.0885), 'klappe_l2': (0.3260, 0.052, 0.0970), 'klappe_r1': (0.3960, -0.052, 0.0970)}


def farben():
    f = {'CR': ('gemalt', 'ead3a2'), 'RT': ('gemalt', 'c4301f'), 'OR': ('gemalt', 'ee6d1e'), 'ST': ('blech', '5b5668'), 'SD': ('blech', '37323f'),
         'KU': ('blech', 'cc7440'), 'ME': ('blech', 'cf9240'), 'SI': ('blech', 'b9b4bd'), 'GU': ('gummi', '3b3742'),
         'GLUT': ('lichtglut', 'ff7a1a'), 'OP': ('lichtkern', 'ff7a1f'), 'ZE': ('lichtkern', 'ff6a14')}
    globals().update({k: mat(*v) for k, v in f.items()})


def teile(fein=True):
    from waffe_form import runde, koerper, drehkoerper, platte
    from helden_teile import strang, kurve
    farben()
    T = {n: [] for n in PIVOT}
    B, S, K, G, H, M, R, L = (T[n] for n in ('blaster', 'schlitten', 'kern', 'glut', 'heiss', 'magazin', 'bremse', 'lauf'))
    ec = 24 if fein else 12
    rk = lambda name, prof, a, b, m, **k: koerper(name, prof, a, b, m, **{'seg': 1, **k})
    dk = lambda name, a, b, prof, m, e=None: drehkoerper(name, a, b, prof, m, e or ec, kante=False)

    def rund(name, y, z, st, m, e=None):
        """Drehkörper längs x aus Stationen (x, Halbmesser)."""
        a, b = st[0][0], st[-1][0]
        return dk(name, (a, y, z), (b, y, z), [((x - a) / (b - a), r) for x, r in st], m, e)

    def rohrleitung(name, pts, r, m=None, teil=3, e=7):
        p = kurve(pts, teil if fein else 1)
        return strang(name, p, [r] * len(p), m or KU, (0, 1, 0), e if fein else 5, kappen='flach')

    def muffe(p, d, r=0.0088, l=0.012, m=None):
        """Sechskantmutter um eine Leitung."""
        p, d = Vector(p), Vector(d).normalized()
        return dk('muffe', p - d * l / 2, p + d * l / 2, [(0, r), (1, r)], m or ME, 6)

    def niete(p, n, r=0.0042, m=None):
        p, n = Vector(p), Vector(n).normalized()
        return [dk('niete', p - n * 0.002, p + n * 0.0024, [(0, r), (1, r * 0.72)], m or SI, 6)] if fein else []

    def schale(name, y, z, r, x0, x1, a0, a1, dicke, m, fase=0.0022, nu=None):
        """Keramikplatte: Stück eines Rohrs um die Längsachse, a in Grad (0 = links, 90 = oben)."""
        n = max(2, int(abs(a1 - a0) / (20 if m is GU else 13))) if fein else 2
        f = lambda u, v: (V(x0 + (x1 - x0) * v, y + r * math.cos(RAD(a0 + (a1 - a0) * u)), z + r * math.sin(RAD(a0 + (a1 - a0) * u))), V(0, math.cos(RAD(a0 + (a1 - a0) * u)), math.sin(RAD(a0 + (a1 - a0) * u))))
        return platte(name, f, [i / n for i in range(n + 1)], [0, 1], dicke, m, fase if fein else 0, 30)

    # ---------------------------------------------------------------- Griff: Stahlkern, Gummi, D-Bügel wie am Strahlrohr
    xz = lambda a, s: (gp(a, s).x, gp(a, s).z)
    B.append(rk('griff', [xz(-0.023, 0.062), xz(-0.024, -0.044), xz(0.021, -0.044), xz(0.023, 0.062)], -0.0155, 0.0155, ST, ebene='xz', r=0.004))
    rip = [(-0.040, 0.0225, 0.0175)] + [w for q in range(3 if fein else 1) for w in ((-0.034 + q * 0.024, 0.0250, 0.0198), (-0.018 + q * 0.024, 0.0250, 0.0198), (-0.0145 + q * 0.024, 0.0226, 0.0178))]
    B.append(W.schlauch('griffgummi', gp(0, 0), GU_, GA_, rip, GU, 11 if fein else 8))
    B.append(rk('griffuss', [xz(-0.028, -0.040), xz(-0.028, -0.053), xz(0.027, -0.053), xz(0.027, -0.040)], -0.0200, 0.0200, ME, ebene='xz', r=0.003))
    pb = kurve([V(-0.004, 0, -0.050), V(0.040, 0, -0.058), V(0.084, 0, -0.036), V(0.100, 0, 0.010), V(0.098, 0, 0.052)], 3 if fein else 1)
    B.append(strang('buegel', pb, [0.0058] * len(pb), ST, (0, 1, 0), 7 if fein else 5, kappen='flach'))
    B.append(prisma('abzug', [(0.050, 0.054), (0.064, 0.054), (0.070, 0.040), (0.066, 0.026), (0.0585, 0.038)], 0.011, OR, 0.0015 if fein else 0))

    # ---------------------------------------------------------------- hintere Druckflasche: rot, runder Boden, Haltereifen
    B.append(rund('flasche', KY, KZ, [(-0.293, 0.010), (-0.290, 0.021), (-0.281, 0.032), (-0.267, 0.0400), (-0.250, 0.0445), (-0.236, KR), (0.022, KR), (0.044, 0.041), (0.058, 0.030), (0.066, 0.024)], RT))
    B.append(rund('flaschenring', KY, KZ, [(-0.238, 0.0475), (-0.236, 0.0500), (-0.226, 0.0500), (-0.224, 0.0475)], ME))
    B.append(rund('flaschenhals', KY * 0.5, 0.094, [(0.056, 0.0330), (0.058, 0.0370), (0.070, 0.0370), (0.072, 0.0330), (0.084, 0.0330)], ME, 8))
    B.append(rund('bodenventil', KY, KZ, [(-0.309, 0.0095), (-0.297, 0.0110), (-0.296, 0.0150), (-0.288, 0.0150)], ME, 6))
    if fein:
        ph = kurve([V(-0.232, -0.012, 0.052), V(-0.280, -0.010, 0.028), V(-0.322, -0.010, 0.036), V(-0.340, -0.010, 0.068), V(-0.328, -0.012, 0.100), V(-0.288, -0.014, 0.112)], 3)
        B.append(strang('haltebuegel', ph, [0.0062] * len(ph), ST, (0, 1, 0), 7, kappen='flach'))
        pp = ph[5:12]; B.append(strang('schulterpolster', pp, [0.0115] * len(pp), GU, (0, 1, 0), 8, kappen=True))

    # Hitzeschutz: drei große Keramikplatten auf Abstand, mit Bolzen
    for q, (x0, x1) in enumerate(((-0.219, -0.136), (-0.129, -0.044), (-0.037, 0.050))):
        B.append(schale('platte_h%d' % q, KY, KZ, 0.0475, x0, x1, 26, 172, 0.0070, CR))
        for a, x in ((44, x0 + 0.010), (44, x1 - 0.010), (150, x0 + 0.010), (150, x1 - 0.010)):
            n = V(0, math.cos(RAD(a)), math.sin(RAD(a))); B += niete(V(x, KY, KZ) + n * 0.0550, n)
    # Schlauch rechts: Flasche zum Ventilblock
    if fein:
        B.append(rohrleitung('schlauch', [V(-0.236, -0.050, 0.070), V(-0.222, -0.063, 0.050), V(-0.190, -0.064, 0.042), V(-0.100, -0.060, 0.050), V(-0.020, -0.062, 0.046), V(0.040, -0.058, 0.050), V(0.080, -0.044, 0.062)], 0.0078, GU, 3, 7))
        B += [muffe((-0.225, -0.0600, 0.055), (0.5, -0.4, -0.7), 0.0108, 0.014), muffe((0.056, -0.0520, 0.0545), (0.8, 0.45, 0.4), 0.0108, 0.014)]

    # ---------------------------------------------------------------- Zellenbank: Wanne, Messingschienen, Heizstäbe zwischen den Zellen
    X0, X1 = -0.181, 0.076
    B.append(kasten('bankwand', (X1 - X0, 0.004, 0.072), ((X0 + X1) / 2, 0.0230, 0.0905), SD))
    for x in (X0, X1 - 0.007): B.append(rk('bankende', runde([(0.018, 0.051), (0.0500, 0.051), (0.0540, 0.058), (0.0540, 0.100), (0.0400, 0.1255), (0.018, 0.1255)], 0.006, 1), x, x + 0.007, ME, r=0))
    B.append(rk('bankboden', [(0.012, 0.050), (0.012, 0.0620), (0.0480, 0.0620), (0.0520, 0.0580), (0.0520, 0.0525), (0.0440, 0.050)], X0, X1, ME, r=0))
    B.append(rk('bankdach', [(0.012, 0.1210), (0.012, 0.1270), (0.0400, 0.1270), (0.0470, 0.1215), (0.0470, 0.1175), (0.0420, 0.1175)], X0, X1, ST, r=0))
    ax = V(math.sin(ZELL_NEIG), -math.sin(ZELL_KIPP), math.cos(ZELL_NEIG) * math.cos(ZELL_KIPP)).normalized()
    aussen = (V(0, 1, 0) - ax * ax.y).normalized(); laengs = aussen.cross(ax); ez = 14 if fein else 10
    for q in range(6):
        m = V(-0.1545 + q * 0.0405, 0.0425, 0.0905); nr = 5 - q      # 0 = vorn
        Z = [dk('zellglas', m - ax * 0.0190, m + ax * 0.0190, [(0, 0.0148), (1, 0.0148)], ZE, ez)]
        for vz in (-1, 1):
            Z.append(dk('fassung', m + ax * vz * 0.0172, m + ax * vz * 0.0330, [(0, 0.0178), (0.36, 0.0178), (0.42, 0.0156), (0.58, 0.0156), (0.62, 0.0176), (1, 0.0158)] if fein else [(0, 0.0175), (0.8, 0.0175), (1, 0.0130)], ME, ez))
        if fein:
            Z.append(dk('heizring', m + ax * 0.0240, m + ax * 0.0268, [(0, 0.0186), (1, 0.0186)], OR, ez))
            for w in (-0.95, 0.95):               # zwei Stege halten das Glas
                rr = aussen * math.cos(w * 1.35) + laengs * math.sin(w * 1.35)
                Z.append(an(kasten('steg', (0.0034, 0.0030, 0.040), (0, 0, 0), ME), m + rr * 0.0156, rr.cross(ax), ax))
        for t in Z[1:]:                           # die Rückseite steckt in der Bank
            bm = bmesh.new(); bm.from_mesh(t.data); d = t.matrix_basis.to_3x3(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if (d @ f.normal).dot(aussen) < -0.45], context='FACES'); bm.to_mesh(t.data); bm.free()
        T['zelle_%d' % nr] = Z; PIVOT['zelle_%d' % nr] = tuple(m)
        if q and fein:                            # Heizstab: orange Keramik, darauf eine Wendel, die mit der Hitze glüht
            p = m - V(0.02025, 0.0040, 0)
            B.append(dk('heizstab', p - ax * 0.027, p + ax * 0.027, [(0, 0.0026), (1, 0.0026)], OR, 6))
            G.append(dk('heizwendel', p - ax * 0.018, p + ax * 0.018, [w for k in range(4) for w in ((k / 4, 0.0022), (k / 4 + 0.125, 0.0040))] + [(1, 0.0022)], GLUT, 6))

    # ---------------------------------------------------------------- Ventilblock mit Flanschen und Handrad
    blk = runde([(-0.040, 0.046, 0.010), (-0.047, 0.060, 0.010), (-0.047, 0.118, 0.016), (-0.026, 0.139, 0.012), (0.026, 0.139, 0.012), (0.047, 0.118, 0.016), (0.047, 0.060, 0.010), (0.040, 0.046, 0.010)], 0.01, 1)
    B.append(rk('block', blk, 0.082, 0.203, ST, r=0.004 if fein else 0))
    B.append(rk('blockwanne', [(-0.030, 0.032), (-0.034, 0.050), (0.034, 0.050), (0.030, 0.032)], -0.040, 0.205, SD, r=0.003 if fein else 0))
    B.append(rund('blockhals', 0, 0.091, [(0.200, 0.0330), (0.204, 0.0365), (0.212, 0.0365), (0.216, 0.0330)], ME, 8))
    B.append(dk('kartuschenkragen', (0.1535, 0, 0.052), (0.1590, 0, 0.0235), [(0, 0.031), (0.25, 0.031), (0.32, 0.0345), (0.90, 0.0345), (1, 0.032)], ME, 20 if fein else 10))
    if fein:
        n_ = V(-0.30, 0.55, 0.78).normalized(); h0 = V(0.146, 0.024, 0.130); h1 = h0 + n_ * 0.023
        B.append(dk('radstutzen', h0, h0 + n_ * 0.013, [(0, 0.0150), (0.5, 0.0150), (0.6, 0.0110), (1, 0.0110)], ME, 8))
        B.append(dk('radspindel', h0 + n_ * 0.010, h1 + n_ * 0.006, [(0, 0.0042), (1, 0.0042)], SI, 8))
        u_ = n_.orthogonal().normalized(); v_ = n_.cross(u_); pr = [h1 + (u_ * math.cos(i * math.pi / 9) + v_ * math.sin(i * math.pi / 9)) * 0.0255 for i in range(19)]
        B.append(strang('handrad', pr, [0.0050] * 19, RT, n_, 7, kappen=False))
        B.append(dk('handradnabe', h1 - n_ * 0.004, h1 + n_ * 0.005, [(0, 0.0085), (0.7, 0.0085), (1, 0.0055)], RT, 10))
        for i in range(4):
            r_ = u_ * math.cos(i * math.pi / 2 + 0.4) + v_ * math.sin(i * math.pi / 2 + 0.4)
            B.append(strang('handradspeiche', [h1 + r_ * 0.005, h1 + r_ * 0.024], [(0.0036, 0.0026)] * 2, RT, n_, 6, kappen=False))

    # ---------------------------------------------------------------- Löschkartusche (Kind "magazin"): kleine rote Flasche
    a_ = V(0.17, 0, -1).normalized(); m0 = V(0.1565, 0, 0.034)
    prof = [(0.0, 0.0130), (0.016, 0.0130), (0.018, 0.0200), (0.026, 0.0258), (0.036, 0.0285), (0.118, 0.0285), (0.120, 0.0300), (0.136, 0.0300), (0.143, 0.0250)]
    M.append(dk('kartusche', m0, m0 + a_ * 0.120, [(s / 0.120, r) for s, r in prof[:6]] + [(1, 0.0285)], RT, 20 if fein else 10))
    M.append(dk('kartuschenfuss', m0 + a_ * 0.116, m0 + a_ * 0.143, [(0, 0.0285), (0.10, 0.0312), (0.75, 0.0312), (1, 0.0260)], GU, 20 if fein else 10))
    M.append(dk('kartuschenhals', m0 + a_ * 0.001, m0 + a_ * 0.022, [(0, 0.0180), (0.3, 0.0180), (0.36, 0.0215), (1, 0.0215)], ME, 8))
    M.append(dk('kartuschenband', m0 + a_ * 0.050, m0 + a_ * 0.096, [(0, 0.0287), (0.03, 0.0294), (0.97, 0.0294), (1, 0.0287)], CR, 20 if fein else 10))
    if fein:
        for s in (1, -1):                         # Füllstand: ein Schauglas auf jeder Seite, glüht mit
            p = m0 + a_ * 0.073 + V(0.010, 0.0275 * s, 0.002); n = V(0.35, s, 0.06).normalized()
            M.append(an(kasten('schauglasrahmen', (0.040, 0.0100, 0.0040), (0, 0, 0), ME, 0.0010), p, a_, n))
            M.append(an(kasten('schauglas', (0.032, 0.0050, 0.0030), (0, 0, 0), GLUT), p + n * 0.0012, a_, n))

    # ---------------------------------------------------------------- vordere Druckkammer: Stahl, Gummigriff unten, roter Ring am Hals
    B.append(rund('kammer', 0, VZ_, [(0.208, 0.024), (0.213, 0.034), (0.221, 0.041), (0.232, VR), (0.418, VR), (0.430, 0.040), (0.441, 0.030), (0.447, 0.022)], ST))
    B.append(rund('kammerring', 0, VZ_, [(0.4085, 0.0445), (0.4100, 0.0480), (0.4230, 0.0480), (0.4245, 0.0445)], RT))
    if fein:
        for q in range(3): B.append(schale('griffschale', 0, VZ_, 0.0435, 0.2330 + q * 0.0580, 0.2870 + q * 0.0580, 188, 352, 0.0050, GU, 0.0016))
    else: B.append(schale('griffschale', 0, VZ_, 0.0435, 0.226, 0.403, 188, 352, 0.0050, GU))
    B.append(schale('platte_v', 0, VZ_, 0.0460, 0.3335, 0.4030, -4, 58, 0.0065, CR))

    def klappe(name, x0, x1, a0, a1, seite):
        """Keramikplatte als Kühlklappe, Scharnier vorn; darunter Stahlrippen und Glut."""
        s = lambda a: a if seite > 0 else 180 - a
        T[name].append(schale(name, 0, VZ_, 0.0475, x0, x1, *sorted((s(a0), s(a1))), 0.0065, CR))
        T[name].append(schale('klappenglut', 0, VZ_, 0.0466, x0 + 0.010, x1 - 0.010, *sorted((s(a0 + 12), s(a1 - 12))), 0.0006, GLUT, 0))
        for a in (a0 + 14, a1 - 14):
            n = V(0, math.cos(RAD(s(a))), math.sin(RAD(s(a)))); T[name].extend(niete(V(x0 + 0.010, 0, VZ_) + n * 0.0540, n))
            B.append(stab('scharnier', (x1 + 0.001, n.y * 0.0505, VZ_ + n.z * 0.0505 - 0.006), (x1 + 0.001, n.y * 0.0505, VZ_ + n.z * 0.0505 + 0.006), 0.0036, ME, 6))
        n = 7 if x1 - x0 > 0.12 else 5
        if fein:
            for q in range(n): x = x0 + 0.010 + (x1 - x0 - 0.020) * q / (n - 1); H.append(schale('rippe', 0, VZ_, 0.0438, x - 0.0022, x + 0.0022, *sorted((s(a0 + 6), s(a1 - 6))), 0.0026, SI, 0))
            G.append(schale('rippenglut', 0, VZ_, 0.0441, x0 + 0.005, x1 - 0.005, *sorted((s(a0 + 4), s(a1 - 4))), 0.0004, GLUT, 0))
    klappe('klappe_l2', 0.2210, 0.3265, -4, 52, 1)
    klappe('klappe_r1', 0.2310, 0.3965, -4, 52, -1)
    # große Klappe am Ventilblock, trägt die gravierte 09
    kp1 = runde([(0.0890, 0.0600), (0.1965, 0.0600), (0.1965, 0.1130), (0.0980, 0.1130), (0.0890, 0.1040)], 0.006, 2 if fein else 1)
    T['klappe_l1'].append(rk('klappe_l1', kp1, 0.0520, 0.0590, CR, ebene='xz', r=0.0022 if fein else 0))
    T['klappe_l1'].append(kasten('klappenglut', (0.082, 0.0008, 0.020), (0.143, 0.0514, 0.0865), GLUT))
    for x, z in ((0.0975, 0.0675), (0.0975, 0.1000), (0.1880, 0.0675), (0.1880, 0.1055)): T['klappe_l1'] += niete((x, 0.0588, z), (0, 1, 0), 0.0036)
    for z in (0.070, 0.103): B.append(stab('scharnier', (0.1985, 0.0535, z - 0.006), (0.1985, 0.0535, z + 0.006), 0.0038, ME, 6))
    if fein:
        for q in range(5): H.append(kasten('rippe', (0.0050, 0.0050, 0.040), (0.100 + q * 0.0215, 0.0478, 0.0865), SI))
        G.append(kasten('rippenglut', (0.098, 0.0008, 0.040), (0.143, 0.0474, 0.0865), GLUT))

    # ---------------------------------------------------------------- Kupferleitungen und Ventile
    VENT = [(V(0.066, 0.0440, 0.1255), V(-0.25, 0.70, 0.66).normalized()), (V(0.336, 0.0400, 0.1230), V(-0.25, 0.70, 0.66).normalized()), (V(0.215, -0.0420, 0.1250), V(-0.2, -0.70, 0.68).normalized())]
    for p, n in VENT:
        B.append(dk('ventil', p - n * 0.006, p + n * 0.0120, [(0, 0.0100), (0.42, 0.0100), (0.48, 0.0066), (0.64, 0.0066), (0.68, 0.0088), (1, 0.0080)] if fein else [(0, 0.0095), (1, 0.0075)], ME, 8 if fein else 6))
    haupt = [V(-0.122, 0.0400, 0.1330), V(-0.060, 0.0440, 0.1325), V(0.050, 0.0440, 0.1325), V(0.076, 0.0340, 0.1410), V(0.098, 0.0100, 0.1450), V(0.150, -0.0060, 0.1450), V(0.196, 0.0080, 0.1450), V(0.232, 0.0200, 0.1420), V(0.300, 0.0210, 0.1405), V(0.396, 0.0200, 0.1400), V(0.426, 0.0180, 0.1330), V(0.440, 0.0140, 0.1200)]
    B.append(rohrleitung('leitung', haupt, 0.0056, teil=3))
    if fein:
        B.append(rohrleitung('leitung2', [V(0.176, 0.030, 0.1360), V(0.200, 0.0400, 0.1370), V(0.250, 0.0330, 0.1325), V(0.318, 0.0370, 0.1260), V(0.336, 0.0400, 0.1230)], 0.0040, teil=2, e=6))
        B.append(rohrleitung('leitung3', [V(0.052, -0.0200, 0.1080), V(0.066, -0.0440, 0.1160), V(0.096, -0.0510, 0.1190), V(0.180, -0.0510, 0.1180), V(0.215, -0.0430, 0.1240), V(0.300, -0.0230, 0.1400), V(0.420, -0.0150, 0.1320)], 0.0048, teil=2, e=6))
        for p, d in (((-0.112, 0.0412, 0.1330), (1, 0, 0)), ((0.030, 0.0440, 0.1326), (1, 0, 0)), ((0.150, -0.0060, 0.1450), (1, 0, 0)), ((0.215, 0.0145, 0.1435), (0.9, 0.35, 0)), ((0.352, 0.0204, 0.1402), (1, 0, 0)), ((0.180, -0.0510, 0.1180), (1, 0, 0))): B.append(muffe(p, d))
        for x in (0.262, 0.390): B.append(kasten('schelle', (0.008, 0.017, 0.014), (x, 0.0206, 0.1375), ST))

    # ---------------------------------------------------------------- Manometer: Zifferblatt gemalt, Zeiger und Zählfenster legt schuss.js darauf
    if fein:
        B.append(dk('uhrgehaeuse', UHR - UHR_N * 0.018, UHR + UHR_N * 0.0045, [(0, 0.0160), (0.30, 0.0240), (0.34, UHR_R), (1, UHR_R)], ME, 26))
        ring = []; bm = bmesh.new(); q = UHR_N.to_track_quat('Z', 'Y')
        for h, r in ((0.002, UHR_R + 0.0025), (0.0090, UHR_R + 0.0015), (0.0088, UHR_R - 0.0025), (0.0050, UHR_R - 0.0030)):
            ring.append([bm.verts.new(UHR + UHR_N * h + q @ V(r * math.cos(2 * math.pi * i / 26), r * math.sin(2 * math.pi * i / 26), 0)) for i in range(26)])
        for a, b in zip(ring[:-1], ring[1:]):
            for i in range(26): k = (i + 1) % 26; bm.faces.new((a[i], a[k], b[k], b[i]))
        B.append(weich(_obj('uhrring', bm, ME), 40))
        B.append(dk('uhrblatt', UHR + UHR_N * 0.0040, UHR + UHR_N * 0.0056, [(0, UHR_R - 0.002), (1, UHR_R - 0.002)], CR, 26))
        B.append(rohrleitung('uhrrohr', [UHR - UHR_N * 0.014, UHR - UHR_N * 0.022 + V(0.006, 0, -0.004), V(-0.126, 0.0395, 0.1330)], 0.0056, teil=3))

    # ---------------------------------------------------------------- Peilring aus Messing (kein Zielfernrohr): Ring, Fuß, Dorn, Leuchtpunkt
    if fein:
        pr = [VISIER + V(0, math.cos(i * math.pi / 10), math.sin(i * math.pi / 10)) * 0.0205 for i in range(21)]
        B.append(strang('peilring', pr, [(0.0042, 0.0026)] * 21, ME, (1, 0, 0), 6, kappen=False))
        for w in (0, 180): r_ = V(0, math.cos(RAD(w)), 0); B.append(stab('peildorn', VISIER + r_ * 0.0200, VISIER + r_ * 0.0120, 0.0013, ME, 6, 0.0007))
        B.append(stab('peildorn', VISIER - V(0, 0, 0.0200), VISIER - V(0, 0, 0.0040), 0.0014, ME, 6, 0.0007))
        B.append(dk('peilfuss', (0.050, 0, 0.145), (0.050, 0, 0.1635), [(0, 0.0140), (0.4, 0.0120), (0.5, 0.0070), (1, 0.0055)], ST, 10))
    K.append(stab('leuchtpunkt', VISIER + V(0.0120, 0, 0), VISIER + V(0.0125, 0, 0), 0.0011, OP, 8))

    # ---------------------------------------------------------------- Spannschieber (Kind "schlitten") oben hinten
    S.append(rk('schieber', [(-0.147, 0.148), (-0.147, 0.154), (-0.139, 0.1600), (-0.060, 0.1600), (-0.049, 0.154), (-0.049, 0.148)], -0.0290, -0.0040, ST, ebene='xz', r=0.0022 if fein else 0))
    if fein:
        S.append(stab('schiebergriff', (-0.134, -0.0400, 0.1560), (-0.134, 0.0080, 0.1560), 0.0052, RT, 10, fase=0.0014))
        for q in range(3): S.append(kasten('schieberrille', (0.006, 0.0230, 0.0030), (-0.108 + q * 0.016, -0.0165, 0.1602), ME))

    # ---------------------------------------------------------------- Lauf mit Kupferwendel (Kind, glüht) und Löschdüse (Kind "bremse", glüht)
    L.append(rund('lauf', 0, ZL, [(0.405, 0.0195), (0.560, 0.0195)], SI, 16))
    L.append(rund('laufkragen', 0, ZL, [(0.4360, 0.0260), (0.4380, 0.0300), (0.4480, 0.0300), (0.4500, 0.0260)], ME, 16 if fein else 10))
    if fein:
        n = 3.6; st = int(n * 11); pw = [V(0.4530 + 0.0400 * i / st, math.cos(2 * math.pi * n * i / st) * 0.0245, ZL + math.sin(2 * math.pi * n * i / st) * 0.0245) for i in range(st + 1)]
        L.append(strang('wendel', pw, [0.0046] * (st + 1), KU, (1, 0, 0), 6, kappen='flach'))
    e = 26 if fein else 12
    R.append(rund('duesenkragen', 0, ZL, [(0.4860, 0.0300), (0.4880, 0.0370), (0.5000, 0.0370), (0.5020, 0.0340)], ME, 8))
    R.append(rund('duese', 0, ZL, [(0.4990, 0.0300), (0.5030, 0.0345), (0.5210, 0.0360), (0.5380, 0.0430), (0.5560, 0.0545), (0.5660, 0.0575)], ST, e))
    R.append(rund('duesenring', 0, ZL, [(0.5630, 0.0565), (0.5650, 0.0625), (0.5820, 0.0625), (0.5840, 0.0565)], RT, e))
    # Mündung: Trichter mit Wand, innen dunkel; vorn ein Zahnkranz wie am Hohlstrahlrohr
    bm = bmesh.new(); pf = [(0.5800, 0.0565), (0.5960, 0.0580), (0.5990, 0.0555), (0.5990, 0.0440), (0.5560, 0.0240)]
    ri = [[bm.verts.new((x, r * math.cos(2 * math.pi * i / e), ZL + r * math.sin(2 * math.pi * i / e))) for i in range(e)] for x, r in pf]
    for a, b in zip(ri[:-1], ri[1:]):
        for i in range(e): k = (i + 1) % e; bm.faces.new((a[i], a[k], b[k], b[i]))
    bm.faces.new(ri[-1]); R.append(weich(_obj('muendungsrohr', bm, SD), 30))
    if fein:
        for i in range(9):
            w = 2 * math.pi * (i + 0.5) / 9; r_ = V(0, math.cos(w), math.sin(w))
            R.append(an(kasten('duesenzahn', (0.0150, 0.0215, 0.0120), (0, 0, 0), ME, oben=(0.8, 1.0)), V(0.6030, 0, ZL) + r_ * 0.0515, (1, 0, 0), r_))
        for i in range(6):                        # Düsenschlitze: Rahmen und Glut
            w = 2 * math.pi * i / 6 + 0.35; r_ = V(0, math.cos(w), math.sin(w)); x_ = V(0.040, 0, 0) + r_ * 0.0200
            R.append(an(kasten('schlitzrahmen', (0.0300, 0.0130, 0.0050), (0, 0, 0), SD), V(0.5310, 0, ZL) + r_ * 0.0405, x_, r_))
    return T, VENT


def punkte(VENT):
    return {'muendung': MUENDUNG, 'visier': tuple(VISIER), **{'ventil_%d' % i: tuple(p + n * 0.013) for i, (p, n) in enumerate(VENT)}}


def blaster():
    """Vereinfachte Fassung für die Figur (helden_teile.gewehr): ein Objekt samt Kindern, Arten der Figuren, wahre Farben."""
    T, VENT = teile(False)
    um = {'gemalt': 'lack', 'blech': 'metall'}
    for t in [t for l in T.values() for t in l]:
        for i, m in enumerate(t.data.materials):
            a, h = m.name.split('.')[0].rsplit('_', 1); t.data.materials[i] = mat(um.get(a, a), h)
    w = W.verbinde('blaster', T['blaster'], PIVOT['blaster'])
    kinder = [W.verbinde(n, l, PIVOT[n]) for n, l in T.items() if n != 'blaster' and l] + [leer(n, o) for n, o in punkte(VENT).items()]
    bpy.context.view_layer.update()
    for k in kinder: W.eltern(k, w)
    bpy.context.view_layer.update()
    return w
