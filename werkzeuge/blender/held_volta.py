"""Volta, "The Storm Wing" (#b48cff): früher Freileitungsmonteurin im Umspannwerk von Lighthaven, heute reitet sie den Sturm.
Dunkler Sturmanzug (Nachtblau) mit violetten Panzerschalen und elektrisch-gelben Warnkanten, Sturmhandschuhe mit Kupferspulen
und leuchtendem Kern auf dem Handrücken (der Kettenblitz), Sturmrucken mit vier technischen Leitflossen (Kondensatorplatten,
keine Federn), der Blitzstab (Wurfstab) im Halfter am linken Oberschenkel. Gesicht frei: hoher Zopf, Pony mit gelber Strähne,
Funk am Ohr. Haltung: Standbein rechts, rechte Hand in der Hüfte, links eine Blitzkugel in der Hand.
Aufbau wie Funke: rumpf -> kopf, arm_l, arm_r, waffe (Blitzstab, Kind 'muendung'); bein_l, bein_r. ~1.75 m.
"""
import math
from mathutils import Vector, Matrix
from gemeinsam import mat
from helden_teile import V, RAD, loft, band, auf_rumpf, riemen, ellbogen, glieder, stab, rohr, kurve, prisma, an
from helden_form import (glied, klotz, schale, kugelform, blob, fein, huellring, verforme, haltung, drehung, gesicht, hand)

ST = [   # (z, cx, cy, rx, ry_vorn, ry_hinten, n)
    (0.78, 0, 0.012, 0.120, 0.080, 0.096, 2.2), (0.86, 0, 0.012, 0.157, 0.098, 0.122, 2.3), (0.94, 0, 0.008, 0.148, 0.092, 0.108, 2.3),
    (1.02, 0, 0.002, 0.108, 0.076, 0.080, 2.2), (1.10, 0, -0.004, 0.120, 0.090, 0.084, 2.3), (1.18, 0, -0.012, 0.142, 0.116, 0.092, 2.4),
    (1.25, 0, -0.010, 0.160, 0.110, 0.096, 2.5), (1.31, 0, -0.004, 0.171, 0.096, 0.096, 2.5), (1.36, 0, 0.000, 0.160, 0.086, 0.090, 2.4),
    (1.40, 0, 0.004, 0.126, 0.072, 0.074, 2.3), (1.435, 0, 0.006, 0.064, 0.054, 0.058, 2.1)]
MITTE, SCHUB = V(0, 0, 0.96), V(-0.016, 0, 0)
BECKEN, BRUST = (5.0, -4.0), (-3.0, 10.0)
AUGE, HALS = V(0, -0.002, 1.588), V(0, 0.008, 1.425)
S0 = 0.188


def farben():
    return dict(anzug=mat('matt', '1d2242'), anzug2=mat('matt', '141830'), platte=mat('lack', '5b3fc4'), platte2=mat('lack', '2c2f5e'),
                gelb=mat('lack', 'ffd21a'), violett=mat('leucht', 'c8a6ff'), cyan=mat('leucht', '6fe6ff'), kupfer=mat('chrom', 'c8773a'),
                dunkel=mat('panzer', '23263a'), gurt=mat('gummi', '17181f'), hand=mat('gummi', '262a48'), sohle=mat('gummi', '111214'),
                haut=mat('matt', 'd29a7a'), auge=mat('matt', '3f5fc8'), weiss=mat('matt', 'ece6e2'), braue=mat('matt', '231a2e'),
                lippe=mat('matt', 'b8566a'), haar=mat('matt', '241c36'), glas=mat('glas', '2a5f7a'))


def kante(name, pts, F, r=0.0045, m='gelb'):
    """Schmale Kante (gelb) oder Leuchtnaht durch Punkte."""
    return glied(name, pts, [r] * len(pts), F[m], (0, 0, 1), 6, 2.0, 'flach', 3)


# ------------------------------------------------------------------------------------------------ Rumpf und Rucken

def rumpf(F):
    sf = fein(ST, 2)
    R = [loft('anzug', sf, F['anzug'], 28, winkel=70)]
    for q in R[0].data.vertices:                       # Brust
        x, y, z = q.co
        if y < 0:
            q.co.y -= 0.022 * math.exp(-((abs(x) - 0.068) / 0.055) ** 2 - ((z - 1.19) / 0.055) ** 2) * min(1.0, -y / 0.06)
    # Brustpanzer: violettes Feld des Anzugs mit V-Unterkante (gelbe Kante), gelber Blitz, Leuchtnähte zur Taille
    unten = lambda x: 1.085 + 0.50 * abs(x)
    R[0].data.materials.append(F['platte'])
    for pg in R[0].data.polygons:
        x, y, z = pg.center
        if y < -0.03 and unten(x) < z < 1.335 - 0.9 * max(0.0, abs(x) - 0.10) and abs(x) < 0.15:
            pg.material_index = 1
    R.append(kante('brustrand', [auf_rumpf(sf, x, unten(x) - 0.002, True, 0.005)[0] for x in (-0.135, -0.09, -0.045, 0.0, 0.045, 0.09, 0.135)], F, 0.0045))
    p, n = auf_rumpf(sf, 0.0, 1.27, True, 0.040)
    blitz = [(x * 1.5, z * 1.5) for x, z in [(-0.022, 0.052), (0.016, 0.052), (0.002, 0.012), (0.024, 0.012), (-0.020, -0.058), (-0.005, -0.006), (-0.026, -0.006)]]
    R.append(an(prisma('blitz', blitz, 0.010, F['gelb'], 0.002), p, V(1, 0, 0), V(0, 0.25, 1)))
    for sx in (-1, 1):
        R.append(kante('naht', [auf_rumpf(sf, sx * 0.125, z, True, 0.003)[0] for z in (1.12, 1.05, 0.98)] + [auf_rumpf(sf, sx * 0.07, 0.93, True, 0.012)[0]], F, 0.004, 'violett'))
    R.append(huellring('kragen', [(1.395, 0, 0.008, 0.080, 0.064, 0.072, 2.2, 10), (1.47, 0, 0.010, 0.066, 0.058, 0.064, 2.2, 14)], 0.014, F['anzug2'], 20, 0.004))
    R.append(huellring('kragenlicht', [(1.462, 0, 0.010, 0.067, 0.059, 0.065, 2.2, 14), (1.474, 0, 0.010, 0.068, 0.060, 0.066, 2.2, 14)], 0.018, F['gelb'], 20, 0))
    # Gürtel mit Kupferschnalle, Hüftplatten
    R.append(band('guertel', sf, 0.925, 0.965, 0.014, F['gurt'], 28))
    p, n = auf_rumpf(sf, 0.0, 0.945, True, 0.018)
    R.append(klotz('schnalle', (0.052, 0.014, 0.040), p, (1, 0, 0), (0, 0, 1), F['kupfer'], 0.005))
    R.append(kugelform('schnallenlicht', p + V(0, -0.008, 0), (0.010, 0.004, 0.010), F['violett'], u=10, v=6))
    for sx in (-1, 1):
        R.append(schale('hueftplatte', V(sx * 0.02, 0.008, 0.90), ((sx, -0.3, 0), (0, 1, 0), (0, 0, 1)), (0.142, 0.105, 0.11), (-40, 50), (-45, 25), 0.012, F['platte'], 5, 3))
    # Gurte vom Rucken über die Schultern zur Brust
    for sx in (-1, 1):
        x = sx * 0.095
        vorn = [auf_rumpf(sf, x, z, True, 0.018)[0] for z in (1.30, 1.38)]
        hin = [auf_rumpf(sf, x, z, False, 0.004)[0] for z in (1.38, 1.26)]
        R.append(riemen('gurt', vorn + [V(x * 1.05, 0.002, 1.44)] + hin, 0.040, 0.012, F['gurt'], V(0, 0.0, 1.2), 3))
    R += rucken(F)
    return R, sf


def flosse(wurzel, spitze, normal, breite, F):
    """Leitflosse: flache, gepfeilte Kondensatorplatte, Leuchtkante innen, gelbe Spitze."""
    a, b = Vector(wurzel), Vector(spitze)
    d = (b - a); L = d.length; d.normalize()
    n = Vector(normal); n = (n - d * n.dot(d)).normalized(); q = d.cross(n)
    pts = [a, a + d * L * 0.35 + q * 0.012, a + d * L * 0.72 + q * 0.010, b]
    T = [glied('flosse', pts, [(breite * 0.50, 0.0065), (breite * 0.50, 0.006), (breite * 0.38, 0.005), (breite * 0.10, 0.0035)], F['platte2'], n, 12, 4.0, 'flach', 3)]
    T.append(glied('flossenplatte', [a + d * L * 0.12, a + d * L * 0.5, a + d * L * 0.78], [(breite * 0.36, 0.0095), (breite * 0.34, 0.009), (breite * 0.22, 0.008)],
                   F['platte'], n, 10, 4.0, 'flach', 2))
    T.append(kante('flossenlicht', [p - q * (breite * (0.50, 0.50, 0.38, 0.12)[i] - 0.003) for i, p in enumerate(pts)], F, 0.0045, 'violett'))
    T.append(glied('flossenspitze', [a + d * L * 0.84, b + d * 0.004], [(breite * 0.20, 0.0068), (breite * 0.06, 0.005)], F['gelb'], n, 10, 4.0, 'flach', 1))
    return T


def rucken(F):
    """Sturmrucken: Kern mit Turbinenring, vier Leitflossen (oben lang, unten kurz)."""
    c = V(0, 0.170, 1.22)
    T = [glied('rucken', [c + V(0, 0.0, -0.17), c, c + V(0, 0.01, 0.16)], [(0.088, 0.050), (0.095, 0.058), (0.080, 0.048)], F['dunkel'], (0, 1, 0), 18, 2.6, True, 2),
         glied('turbine', [c + V(0, 0.045, -0.02), c + V(0, 0.075, -0.02)], [0.062, 0.062], F['platte2'], (0, 0, 1), 20, 2.0, 'flach', 1),
         rohr('turbinenring', c + V(0, 0.072, -0.02), c + V(0, 0.082, -0.02), 0.060, 0.040, F['violett'], 20),
         stab('turbinennabe', c + V(0, 0.074, -0.02), c + V(0, 0.092, -0.02), 0.022, F['kupfer'], 14, r2=0.012),
         glied('warnband', [c + V(0, 0.0, 0.10), c + V(0, 0.0, 0.125)], [(0.090, 0.054)] * 2, F['gelb'], (0, 1, 0), 18, 2.6, 'flach', 1)]
    for sx in (-1, 1):
        o = V(sx * 0.07, 0.205, 1.31); u = V(sx * 0.065, 0.205, 1.16)
        T.append(stab('scharnier', o - V(sx * 0.02, 0, 0), o + V(sx * 0.03, 0, 0), 0.026, F['kupfer'], 12, fase=0.003))
        T.append(stab('scharnier', u - V(sx * 0.02, 0, 0), u + V(sx * 0.03, 0, 0), 0.022, F['kupfer'], 12, fase=0.003))
        T += flosse(o, o + V(sx * 0.31, 0.17, 0.25), (0, 1, -0.25), 0.105, F)
        T += flosse(u, u + V(sx * 0.25, 0.16, -0.12), (0, 1, 0.2), 0.080, F)
    return T


# ------------------------------------------------------------------------------------------------ Glieder

def arm(S, Wg, vor, ruecken, seite, pol, F, kr, daumen):
    E = ellbogen(S, Wg, 0.275, 0.26, pol)
    u, f = (E - S).normalized(), (Wg - E).normalized()
    ob = (0, -1, 0)
    T = [kugelform('schulter', S, (0.058, 0.058, 0.058), F['anzug'], u=14, v=8),
         glied('oberarm', [S, S.lerp(E, 0.5), E], [(0.056, 0.054), (0.050, 0.047), (0.042, 0.041)], F['anzug'], ob, 14),
         kugelform('ellbogen', E, (0.042, 0.042, 0.042), F['anzug'], u=12, v=8)]
    X, Y, Z = V(-seite, 0, 0.3), V(0, 1, 0), V(seite * 0.3, 0, 1)
    c = S + V(-seite * 0.006, 0.0, 0.0)
    T.append(schale('kappe', c, (X, Y, Z), (0.072, 0.084, 0.068), (-78, 78), (-30, 88), 0.014, F['platte'], 6, 3))
    T.append(schale('kappenrand', c + X.normalized() * 0.006, (X, Y, Z), (0.0815, 0.0935, 0.0775), (-74, 74), (-20, -12), 0.005, F['gelb'], 12, 1, 0))
    # Sturmhandschuh: weite Stulpe mit drei Kupferspulen und Leuchtfugen
    a, b = E + f * 0.03, Wg + f * 0.01
    T.append(glied('stulpe', [a, a.lerp(b, 0.55), b], [(0.050, 0.048), (0.060, 0.057), (0.052, 0.050)], F['platte2'], ob, 16, 2.3))
    for t in (0.30, 0.50, 0.70):
        T.append(glied('spule', [a.lerp(b, t), a.lerp(b, t + 0.075)], [(0.066, 0.063)] * 2, F['kupfer'], ob, 16, 2.3, 'flach', 1))
    for t in (0.405, 0.605):
        T.append(glied('spulenlicht', [a.lerp(b, t), a.lerp(b, t + 0.03)], [(0.064, 0.061)] * 2, F['violett'], ob, 16, 2.3, 'flach', 1))
    T.append(glied('stulpenrand', [b - f * 0.012, b + f * 0.004], [(0.056, 0.054)] * 2, F['gelb'], ob, 16, 2.3, 'flach', 1))
    H, kn = hand(Wg, vor, ruecken, seite, F['hand'], 0.95, kr, 0.25, daumen, 0.0100)
    T += H
    m = (kn[1] + kn[2]) / 2 * 0.55 + Wg * 0.45                                    # Sturmkern auf dem Handrücken
    zr = Vector(ruecken); zr = (zr - Vector(vor).normalized() * zr.dot(Vector(vor).normalized())).normalized()
    T.append(klotz('kernplatte', (0.050, 0.044, 0.012), m + zr * 0.016, Vector(vor), zr, F['platte'], 0.005))
    T.append(kugelform('kern', m + zr * 0.024, (0.014, 0.014, 0.008), F['violett'], (Vector(vor), zr.cross(Vector(vor)), zr), 10, 6))
    return T, E


def stiefel(A, achse, dreh, F):
    R = Matrix.Rotation(RAD(dreh), 3, 'Z')
    fw, B = R @ V(0, -1, 0), V(A.x, A.y, 0)
    pfad = lambda ts: [B + fw * t + V(0, 0, h) for t, h in ts]
    T = [glied('stiefel', pfad(((-0.06, 0.070), (0.02, 0.072), (0.09, 0.055), (0.15, 0.042))), [(0.050, 0.050), (0.054, 0.052), (0.055, 0.038), (0.044, 0.028)],
               F['platte2'], (0, 0, 1), 14, 2.5, True, 3),
         glied('sohle', pfad(((-0.07, 0.016), (0.02, 0.016), (0.10, 0.016), (0.165, 0.016))), [(0.056, 0.016), (0.060, 0.016), (0.060, 0.016), (0.048, 0.016)],
               F['sohle'], (0, 0, 1), 12, 3.0, True, 2)]
    top = A - achse * 0.22
    T.append(glied('schaft', [V(A.x, A.y + 0.01, 0.06), A - achse * 0.10, top], [0.055, 0.050, 0.057], F['platte2'], fw, 16, 2.0, 'flach'))
    T.append(glied('schaftrand', [top + achse * 0.012, top - achse * 0.006], [0.062, 0.062], F['gelb'], fw, 16, 2.0, 'flach', 1))
    hz = B - fw * 0.075 + V(0, 0, 0.075)                                           # Fersendüse
    T.append(stab('duese', hz, hz - fw * 0.035, 0.026, F['dunkel'], 14, r2=0.022, fase=0.003))
    T.append(stab('duesenlicht', hz - fw * 0.035, hz - fw * 0.039, 0.018, F['violett'], 14))
    return T


def bein(P, A, pol, dreh, F, holster=False):
    K = ellbogen(P, A, 0.405, 0.40, pol)
    s = (A - K).normalized()
    hi = (V(0, 1, 0) - s * s.dot(V(0, 1, 0))).normalized()           # nach hinten quer zum Bein: Wade
    T = [glied('schenkel', [P + V(0, 0, 0.05), P.lerp(K, 0.22), P.lerp(K, 0.55), P.lerp(K, 0.85), K],
               [(0.088, 0.086), (0.086, 0.084), (0.072, 0.070), (0.056, 0.055), (0.050, 0.052)], F['anzug'], (0, -1, 0), 16),
         glied('schienbein', [K, K.lerp(A, 0.22) + hi * 0.010, K.lerp(A, 0.45) + hi * 0.006, K.lerp(A, 0.72)],
               [(0.050, 0.052), (0.058, 0.062), (0.049, 0.051), (0.040, 0.041)], F['anzug'], (0, -1, 0), 16, 2.0, 'flach')]
    kv = (V(0, -1, 0) - s * s.dot(V(0, -1, 0))).normalized()
    T.append(schale('knieschutz', K + kv * 0.020, (kv, s.cross(kv), -s), (0.042, 0.050, 0.070), (-70, 70), (-55, 65), 0.013, F['platte'], 5, 3))
    T.append(kante('naht', [P + (K - P) * 0.15 + V(math.copysign(0.082, P.x), 0.0, 0), P.lerp(K, 0.55) + V(math.copysign(0.068, P.x), 0, 0), K + V(math.copysign(0.05, P.x), 0.008, 0.04)], F, 0.004, 'violett'))
    if holster:                                                                       # Halfterriemen für den Blitzstab
        for t in (0.25, 0.55):
            q = P.lerp(K, t)
            T.append(glied('halfter', [q + V(0, 0, 0.012), q - V(0, 0, 0.012)], [(0.086 - 0.012 * t, 0.084 - 0.012 * t)] * 2, F['gurt'], (0, -1, 0), 16, 2.0, 'flach', 1))
    T += stiefel(A, s, dreh, F)
    return T, K


def blitzstab(G, d, F):
    """Wurfstab im Halfter, Spitze nach unten: gelb-schwarzer Isoliergriff, Kupferspulen, Leuchtkern, drei Zinken."""
    d = Vector(d).normalized()
    a, b = G - d * 0.10, G + d * 0.50
    q = d.orthogonal().normalized()
    T = [glied('stab', [a, b - d * 0.10], [0.0135, 0.0135], F['dunkel'], q, 10, 2.0, 'flach', 1),
         glied('knauf', [a - d * 0.02, a + d * 0.02], [0.019, 0.019], F['kupfer'], q, 10, 2.0, True, 1)]
    for i in range(4):
        T.append(glied('griff', [a + d * (0.03 + 0.04 * i), a + d * (0.05 + 0.04 * i)], [0.0175, 0.0175], F['gelb' if i % 2 == 0 else 'gurt'], q, 10, 2.0, 'flach', 1))
    for t in (0.0, 0.035, 0.07):
        T.append(stab('stabspule', b - d * (0.20 - t), b - d * (0.185 - t), 0.025, F['kupfer'], 12))
    T.append(stab('stablicht', b - d * 0.20, b - d * 0.11, 0.018, F['violett'], 10))
    T.append(stab('kopf', b - d * 0.11, b - d * 0.07, 0.023, F['platte'], 12, r2=0.019))
    for k in range(3):
        w = 2 * math.pi * k / 3
        r = q * math.cos(w) + d.cross(q) * math.sin(w)
        T.append(glied('zinke', [b - d * 0.075 + r * 0.012, b - d * 0.03 + r * 0.022, b + r * 0.03], [0.007, 0.006, 0.003], F['kupfer'], d, 6, 2.0, True, 1))
    T.append(kugelform('kern', b - d * 0.035, (0.018, 0.018, 0.018), F['violett'], u=10, v=6))
    return T, b + d * 0.01


# ------------------------------------------------------------------------------------------------ Kopf

def haar(bvh, hc, F):
    """Strähnen auf der Haarkappe (bvh: Kappe vor dem Zurückziehen; Strahl von außen), Pony mit gelber Strähne,
    hoher Zopf mit gelbem Band, nach links über die Schulter geschwungen."""
    rich = lambda f, t: V(math.sin(RAD(f)) * math.cos(RAD(t)), -math.cos(RAD(f)) * math.cos(RAD(t)), math.sin(RAD(t)))

    def auf(d, ab):
        d = d.normalized()
        hit = bvh.ray_cast(hc + d * 0.3, -d)[0]
        return (hit if hit else hc + d * 0.09) + d * ab

    def zug(name, knoten, m, n=5):
        """knoten: (gier°, höhe°, abstand, breite, dicke) -> Strähne, zwischen den Knoten auf der Kugel geführt."""
        P, R = [], []
        for i in range(len(knoten) - 1):
            a, b = knoten[i], knoten[i + 1]
            da, db = rich(a[0], a[1]), rich(b[0], b[1])
            for j in range(n if i < len(knoten) - 2 else n + 1):
                t = j / n
                P.append(auf(da.slerp(db, t), a[2] + (b[2] - a[2]) * t))
                R.append((a[3] + (b[3] - a[3]) * t, a[4] + (b[4] - a[4]) * t))
        return glied(name, P, R, m, (P[0] - hc).normalized(), 8, 2.4, True, 1)
    T = [zug('pony', [(-40, 64, 0.004, 0.022, 0.009), (-14, 50, 0.010, 0.032, 0.013), (12, 38, 0.012, 0.034, 0.013), (36, 26, 0.011, 0.030, 0.012),
                      (56, 12, 0.009, 0.022, 0.010), (70, -8, 0.007, 0.016, 0.007), (77, -30, 0.005, 0.010, 0.005), (80, -50, 0.004, 0.003, 0.003)], F['haar']),
         zug('locke', [(-58, 36, 0.004, 0.012, 0.006), (-74, 14, 0.007, 0.018, 0.008), (-82, -12, 0.006, 0.014, 0.006), (-84, -36, 0.005, 0.010, 0.005),
                       (-83, -54, 0.004, 0.003, 0.003)], F['haar']),
         zug('straehne', [(-14, 52, 0.021, 0.007, 0.004), (12, 40, 0.023, 0.009, 0.004), (36, 28, 0.021, 0.008, 0.004), (54, 15, 0.017, 0.004, 0.003)], F['gelb'])]
    for f0 in (-70, -45, -20, 5, 30, 55):            # Strähnen: Spitze vorn am Ansatz, über den Scheitel zum Zopf
        T.append(zug('buendel', [(f0, 46 - abs(f0) * 0.25, 0.002, 0.004, 0.003), (f0 * 0.9, 58 - abs(f0) * 0.15, 0.008, 0.022, 0.008),
                                 (f0 * 0.5, 80, 0.009, 0.026, 0.009), (180 - f0 * 0.4, 62, 0.008, 0.022, 0.008), (178 - f0 * 0.15, 38, 0.004, 0.012, 0.005)], F['haar'], 4))
    B = auf(rich(176, 34), 0.006)
    zopf = [B, B + V(0.010, 0.030, 0.016), B + V(0.040, 0.072, -0.006), B + V(0.072, 0.090, -0.070), B + V(0.092, 0.080, -0.150), B + V(0.100, 0.060, -0.215)]
    d = (zopf[1] - zopf[0]).normalized()
    T.append(glied('zopfband', [B - d * 0.004, B + d * 0.020], [(0.026, 0.024)] * 2, F['gelb'], (1, 0, 0), 14, 2.0, 'flach', 1))
    T.append(glied('zopf', zopf, [(0.022, 0.020), (0.032, 0.028), (0.036, 0.030), (0.030, 0.025), (0.020, 0.016), (0.004, 0.004)], F['haar'], (1, 0, 0), 12, 2.2, True, 4))
    return T


def kopf(F):
    c = AUGE
    T, st = gesicht(c, F, 0.90, 0.84, 0.30, False, 1.0, 1.0)
    T.append(glied('hals', [V(0, 0.014, 1.38), V(0, 0.010, 1.45), V(0, 0.006, c.z - 0.07)], [0.039, 0.038, 0.036], F['haut'], (0, -1, 0), 14, 2.0, 'flach'))
    # Haar: Kappe bis in den Nacken (Gesicht und Ohren frei), Strähnen nach hinten zum hohen Zopf, Pony schräg nach links
    k = 0.90
    kap = []
    for z, cx, cy, rx, yv, yh, n in st:
        if z > c.z - 0.092:
            t = max(0.45, min(1.0, (z - (c.z - 0.092)) / 0.06))
            kap.append((z, cx, cy + 0.003, rx + 0.003 * t + 0.001, yv + 0.004 * t, yh + 0.008 * t, n))
    kap.append((c.z + 0.118 * k + 0.008, c.x, c.y + 0.012, 0.010, 0.010, 0.012, 2.0))
    o = loft('haar', kap, F['haar'], 28, winkel=80)
    m = V(c.x, c.y + 0.010, 0)
    from mathutils.bvhtree import BVHTree
    bvh = BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons])

    def linie(f):                                     # Haaransatz über dem Gier-Winkel (0 vorn, 180 hinten)
        if f < 55:
            return c.z + 0.048
        if f < 100:
            return c.z + 0.048 - (f - 55) / 45 * 0.058
        return c.z - 0.010 - min(1.0, (f - 100) / 30) * 0.082
    for q in o.data.vertices:                         # unter dem Ansatz in den Kopf zurückziehen
        x, y, z = q.co
        f = math.degrees(math.atan2(abs(x - m.x), -(y - m.y)))
        if z < linie(f):
            q.co.x, q.co.y = m.x + (x - m.x) * 0.80, m.y + (y - m.y) * 0.80
    T.append(o)
    T += haar(bvh, c + V(0, 0.012, 0.024), F)
    # Funk am linken Ohr mit Antenne
    e = V(0.074, c.y + 0.008, c.z - 0.014)
    T.append(stab('funk', e, e + V(0.018, 0, 0), 0.020, F['platte'], 14, fase=0.003))
    T.append(stab('funklicht', e + V(0.018, 0, 0), e + V(0.021, 0, 0), 0.010, F['violett'], 10))
    T.append(glied('antenne', [e + V(0.012, 0, 0.010), e + V(0.016, 0.02, 0.06), e + V(0.014, 0.05, 0.10)], [0.0035, 0.003, 0.0025], F['dunkel'], (1, 0, 0), 6, 2.0, True, 2))
    return T


# ------------------------------------------------------------------------------------------------ Zusammenbau

def volta():
    F = farben()
    f = haltung(MITTE, BECKEN, BRUST, 0.98, 1.25, SCHUB)
    Rc = Matrix.Rotation(RAD(BRUST[1]), 3, 'Z') @ Matrix.Rotation(RAD(BRUST[0]), 3, 'Y')
    brust = lambda p: MITTE + Rc @ (Vector(p) - MITTE) + SCHUB
    R, sf = rumpf(F)
    verforme(R, f)
    S_r, S_l = f(V(-S0, 0.0, 1.355)), f(V(S0, 0.0, 1.355))
    # rechte Hand in der Hüfte (Handballen an der Hüfte, Finger nach vorn unten), linke Hand offen mit Blitzkugel
    Wr = f(V(-0.185, -0.035, 1.005))
    arm_r, E_r = arm(S_r, Wr, V(0.15, -0.55, -0.80), V(-1, 0.1, 0.05), 1, V(-1, 0.5, 0.1), F, (0.5, 0.7, 0.5), (0.4, 0.3, 0.2))
    Wl = brust(V(0.285, -0.225, 1.235))
    vl = Rc @ V(0.15, -0.95, 0.30)
    arm_l, E_l = arm(S_l, Wl, vl, Rc @ V(0.25, -0.15, -1), -1, V(0.8, 0.5, -0.6), F, (0.35, 0.40, 0.30), (0.3, 0.2, 0.1))
    print('Reichweite rechts %.3f  links %.3f (max 0.535)' % ((Wr - S_r).length, (Wl - S_l).length))
    ku = Wl + vl.normalized() * 0.065 + V(0, 0, 0.075)
    arm_l.append(kugelform('blitzkugel', ku, (0.034, 0.034, 0.034), F['violett'], u=16, v=10))
    arm_l.append(kugelform('blitzhof', ku, (0.022, 0.022, 0.022), F['cyan'], u=12, v=8))
    for a, b in ((V(-0.05, -0.01, -0.04), V(0.0, 0.02, 0.08)), (V(0.05, 0.02, -0.03), V(-0.02, -0.03, 0.09)), (V(0.0, -0.05, -0.02), V(0.03, 0.04, 0.07))):
        z = [ku + a * 0.9, ku + a * 0.5 + V(0.012, -0.008, 0.01), ku + a.lerp(b, 0.5) * 0.7 + V(-0.01, 0.01, 0.0), ku + b * 0.6 + V(0.008, 0, -0.01), ku + b * 0.95]
        arm_l.append(glied('bogen', z, [0.0042, 0.0038, 0.0034, 0.003, 0.0022], F['cyan'], (0, 0, 1), 5, 2.0, True, 1))
    K = kopf(F)
    kf = drehung(f(HALS), (8.0, 4.0, 3.0), 'ZYX')
    verforme(K, lambda p: kf(f(p)))
    P_r, P_l = f(V(-0.085, 0.0, 0.87)), f(V(0.085, 0.0, 0.87))
    bein_r, _ = bein(P_r, V(-0.075, 0.012, 0.088), V(0, -1, 0), -6, F)
    bein_l, K_l = bein(P_l, V(0.170, -0.115, 0.094), V(0.35, -1, 0), 22, F, holster=True)
    # Blitzstab im Halfter außen am linken Oberschenkel, Spitze nach unten; Clip am Gürtel
    G = P_l + (K_l - P_l) * 0.12 + V(0.092, 0.012, 0.0)
    waffe, mpos = blitzstab(G, (K_l + V(0.072, 0.03, 0.0)) - G, F)
    R.append(klotz('clip', (0.030, 0.020, 0.060), f(V(0.135, 0.004, 0.935)) + V(0.012, 0, 0), (0, 1, 0), (0, 0, 1), F['gurt'], 0.005))
    T = {'rumpf': R, 'kopf': K, 'arm_r': arm_r, 'arm_l': arm_l, 'bein_r': bein_r, 'bein_l': bein_l}
    gel = {'rumpf': f(V(0, 0, 0.95)), 'kopf': f(HALS), 'arm_l': S_l, 'arm_r': S_r, 'bein_l': P_l, 'bein_r': P_r, 'waffe': G}
    w, o = glieder('volta', T, gel, waffe, mpos, 1.75)
    return w, o, ST
