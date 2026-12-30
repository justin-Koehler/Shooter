"""Funkes Kleidung: offene Einsatzjacke (Abstandsfeld mit Schulteransatz), Kragen, Shirt, Ärmel, Hose, Stiefel – mit Falten und Bemalung.
Rumpf und Arme sind gerade gebaut (Ruhelage); helden_funke.py dreht sie in die Haltung."""
import math
import numpy as np
from funke_form import (A, Netz, norm, stufe, smin, smax, kapsel, kette, ellipsoid, quaderf, rumpffeld, _zwischen, feld, versatz, glaette, gitter, bahn,
                        kurve, glied, grat, faltenzug, punktgrate, rausch, fbm, rahmen, rahmen_laengs)
from funke_malen import hexf, mix
from funke_schrift import text, naht

ORANGE, ORANGE2, NACHT, NACHT2, HOSE = 'e8641c', 'c94c14', '213663', '172747', '30384f'
GELB, SILBER = 'f7cf2e', 'dfe5ea'
SHIRT = [  # (z, cx, cy, rx, ry_vorn, ry_hinten, n)
    (0.80, 0, 0.010, 0.120, 0.085, 0.100, 2.2), (0.88, 0, 0.010, 0.166, 0.112, 0.128, 2.3), (0.96, 0, 0.008, 0.166, 0.114, 0.120, 2.3), (1.03, 0, 0.004, 0.152, 0.106, 0.106, 2.2),
    (1.12, 0, 0.000, 0.158, 0.112, 0.106, 2.2), (1.22, 0, -0.004, 0.180, 0.128, 0.116, 2.3), (1.31, 0, -0.004, 0.196, 0.136, 0.124, 2.3), (1.39, 0, 0.004, 0.190, 0.112, 0.118, 2.3),
    (1.44, 0, 0.012, 0.140, 0.080, 0.100, 2.2), (1.475, 0, 0.018, 0.086, 0.066, 0.076, 2.0), (1.51, 0, 0.022, 0.068, 0.062, 0.066, 2.0)]
MANTEL = [
    (0.745, 0, 0.008, 0.256, 0.222, 0.200, 2.4), (0.82, 0, 0.010, 0.246, 0.206, 0.190, 2.4), (0.92, 0, 0.009, 0.224, 0.180, 0.170, 2.35), (1.03, 0, 0.004, 0.196, 0.146, 0.146, 2.25),
    (1.13, 0, 0.000, 0.202, 0.146, 0.142, 2.25), (1.23, 0, -0.004, 0.220, 0.160, 0.150, 2.3), (1.32, 0, -0.002, 0.228, 0.162, 0.156, 2.3), (1.40, 0, 0.006, 0.214, 0.134, 0.148, 2.3),
    (1.455, 0, 0.014, 0.160, 0.098, 0.124, 2.2), (1.49, 0, 0.020, 0.112, 0.084, 0.098, 2.0), (1.515, 0, 0.022, 0.100, 0.080, 0.090, 2.0)]
OFFEN = [(0.70, 0.020, 0.134), (0.80, 0.016, 0.118), (0.95, 0.008, 0.094), (1.10, 0.002, 0.078), (1.25, 0.0, 0.070), (1.40, 0.0, 0.066), (1.47, 0.0, 0.074), (1.53, 0.0, 0.080)]
SCHULTER = 0.226                                        # Gelenk ±x bei z 1.415
SZ = 1.415


def auf(phi, z, st=MANTEL, ab=0.0):
    """Punkt auf dem Rumpf: phi 0 = vorn, 90 = seine Linke."""
    w = _zwischen(st, np.array([z]))[0]; a = math.radians(phi); s, c = math.sin(a), -math.cos(a)
    ry = w[3] if c < 0 else w[4]; n = w[5]
    r = ((abs(s) / w[2]) ** n + (abs(c) / ry) ** n) ** (-1 / n) + ab
    return A(w[0] + s * r, w[1] + c * r, z)


def aussen(phi, z, st=MANTEL):
    """Normale dazu."""
    a, b, c = auf(phi - 2, z, st), auf(phi + 2, z, st), auf(phi, z + 0.01, st) - auf(phi, z - 0.01, st)
    return norm(np.cross(c, b - a) * -1)


# ------------------------------------------------------------------------------------------------ Bemalung

def reflex(c, d, breit, abw=0.0):
    """Reflexband: d = Abstand von der Bandmitte, breit = halbe Breite. Gelb, innen Silber, Naht am Rand."""
    m = np.abs(d) < breit
    c = np.where(m[:, None], hexf(GELB), c)
    c = np.where((np.abs(d) < breit * 0.44)[:, None], hexf(SILBER) * 0.98, c)
    r = np.abs(np.abs(d) - breit * 0.44) < 0.0012
    c = np.where(r[:, None], hexf('b98a12'), c)
    return np.where((np.abs(np.abs(d) - breit) < 0.0014)[:, None], hexf('8a3a10'), c)


def silberraute(c, d, breit, s):
    """Feine Rauten im Silberstreifen (Mikroprismen)."""
    m = np.abs(d) < breit * 0.42
    k = (np.abs(((s + d) / 0.007) % 1 - 0.5) < 0.09) | (np.abs(((s - d) / 0.007) % 1 - 0.5) < 0.09)
    return np.where((m & k)[:, None], c * 0.90, c)


def russ(c, Q, staerke, s=0, f=9.0):
    """Ruß und Schmutz in weichen Wolken; staerke 0..1 je Punkt."""
    n = np.clip(fbm(Q, f, 40 + s, 4) * 0.9 + 0.5, 0, 1)
    return mix(c, c * 0.30 + hexf('2a2028') * 0.25, np.clip(staerke * stufe(0.30, 0.85, n + staerke * 0.35), 0, 0.86))


def kratzer(Q, richtung=(1, .5, .3), f=170, breite=.026, ab=.12, s=6):
    """Lange feine Schrammen in lockeren Gruppen (Maske)."""
    return (np.abs(rausch(Q @ rahmen(richtung, (0, .2, 1)).T * [.07, 1, 1], f, s)) < breite) & (rausch(Q, 30, s + 3) > ab)


def brandloch(c, Q, ort, r):
    d = np.linalg.norm(Q - A(*ort), axis=1) * (1 + 0.35 * rausch(Q, 260, 5))
    c = mix(c, hexf('6b2c12') + 0 * c, 1 - stufe(r * 1.0, r * 2.4, d))
    c = np.where((d < r)[:, None], hexf('1d1420'), c)
    return np.where((np.abs(d - r) < r * 0.16)[:, None], hexf('ffb45a'), c)


def _oeffnung(Q):
    w = _zwischen(OFFEN, Q[:, 2])
    return np.where(Q[:, 1] < 0.02, np.abs(Q[:, 0] - w[:, 0]) - w[:, 1], 1.0)            # Abstand zur Vorderkante


def mantelband(Q):
    """Abstände zu den Bandmitten der Jacke: Brust und Saum (leicht durchhängend)."""
    welle = 0.004 * np.sin(np.arctan2(Q[:, 0], -Q[:, 1]) * 3)
    return Q[:, 2] - 1.150 - welle, Q[:, 2] - 0.836 - welle * 1.6


def mal_mantel(T, c):
    Q, x, y, z = T.Q, T.Q[:, 0], T.Q[:, 1], T.Q[:, 2]
    w = np.arctan2(x, -y); e = _oeffnung(Q)
    # Koller an den Schultern dunkler, Verlauf zum Saum
    c = mix(c, hexf('f0782a') + 0 * c, stufe(1.10, 1.45, z) * 0.55)
    c = mix(c, hexf('b8420f') + 0 * c, (1 - stufe(0.74, 1.05, z)) * 0.75)
    koller = z - (1.335 + 0.018 * np.cos(2 * w))
    c = mix(c, hexf('c9480f') + 0 * c, stufe(0.0, 0.002, koller) * 0.62)
    c = naht(c, koller + 0.006, w * 0.2, 'ffc68a'); c = np.where((np.abs(koller) < 0.0016)[:, None], hexf('6e2608'), c)
    b1, b2 = mantelband(Q)
    aussenseite = T.innen < 0.5
    for d in (b1, b2):
        c2 = silberraute(reflex(c, d, 0.031), d, 0.031, w * 0.2); c = np.where(aussenseite[:, None], c2, c)
    # Seitennähte, Reißverschluss an den Vorderkanten
    for s in (-1, 1):
        d = np.abs(np.abs(w) - 1.62) * 0.2
        c = np.where(((d < 0.0014) & (z < 1.3))[:, None], hexf('7a2c0a'), c)
    rv = np.abs(e - 0.011)
    c = np.where((np.abs(e - 0.011) < 0.0085)[:, None], hexf('2b2734'), c)
    zahn = (rv < 0.0034) & ((z / 0.0052) % 1 < 0.6)
    c = np.where(zahn[:, None], hexf('d9b25a'), c)
    c = naht(c, e - 0.024, z, 'ffc68a')
    # Innenfutter dunkel gesteppt
    f = hexf('3a3040') * (0.9 + 0.25 * (np.abs(((x + z) / 0.045) % 1 - 0.5) > 0.06) * (np.abs(((x - z) / 0.045) % 1 - 0.5) > 0.06))[:, None]
    c = np.where((T.innen > 0.5)[:, None], f, c)
    # Rücken: KELLER auf dem Schoß, große 9er-Fläche liegt am Gestell
    a = text('KELLER', x, z - 0.925, 0.062, -1) * (y > 0.05) * aussenseite
    c = mix(c, hexf(GELB) + 0 * c, a)
    # geflickte Stelle rechts vorn, Brandlöcher links
    p, q = x + 0.152, z - 0.965; g = (np.abs(p + 0.15 * q) < 0.030) & (np.abs(q) < 0.034) & (y < 0) & aussenseite
    c = np.where(g[:, None], hexf('a83c12'), c)
    rand = np.maximum(np.abs(p + 0.15 * q) - 0.030, np.abs(q) - 0.034)
    kreuz = (np.abs(rand) < 0.0045) & ((np.where(np.abs(q) > 0.03, p, q) / 0.0095) % 1 < 0.32) & (y < 0) & aussenseite
    c = np.where(kreuz[:, None], hexf('f6e3b8'), c)
    for ph, zz, r in ((38, 0.985, 0.0052), (44, 1.012, 0.0030), (52, 0.955, 0.0036), (30, 1.262, 0.0030), (-35, 0.785, 0.0060), (-48, 0.80, 0.0035), (150, 1.05, 0.005), (62, 0.775, 0.0065)):
        c = brandloch(c, Q, auf(ph, zz), r)
    u = (1 - stufe(0.75, 0.93, z)) * 0.75 + 0.20 * stufe(0.1, 0.6, fbm(Q, 6, 3, 2)) + 0.25 * stufe(0.6, 1.2, np.abs(w) * (z > 1.2))
    return russ(c, Q, u * 0.8, 1)


# ------------------------------------------------------------------------------------------------ Jacke

def mantel(ur, ul):
    """ur, ul: Oberarmrichtungen (rechts, links) in der Ruhelage."""
    arme = [(-1, norm(A(*ur))), (1, norm(A(*ul)))]

    def huelle(P, lang, zu):
        d = rumpffeld(P, MANTEL) - 0.002
        for s, u in arme:
            S = A(s * SCHULTER, 0.004, SZ)
            k = kette(P, [A(s * 0.120, 0.010, 1.402), S + A(-s * 0.012, 0, 0.004), S + u * lang], [0.074, 0.0835, 0.097])
            if zu: k = smax(k, (P - S) @ u - 0.085 - 0.010 * np.sin(P[:, 1] * 30), 0.008)
            d = smin(d, k, 0.055)
        return d

    def f(P):
        O, I = huelle(P, 0.10, True), huelle(P, 0.16, False)
        d = smax(O, -(I + 0.0155), 0.006)
        w = _zwischen(OFFEN, P[:, 2])
        auf_ = np.where(P[:, 1] < 0.03, np.abs(P[:, 0] - w[:, 0]) - w[:, 1], 0.05)
        d = smax(d, -auf_, 0.010)
        d = smax(d, 0.752 + 0.012 * np.cos(np.arctan2(P[:, 0], -P[:, 1])) - P[:, 2], 0.008)
        return smax(d, P[:, 2] - 1.500, 0.006)
    m = feld(f, (-0.37, -0.24, 0.73), (0.37, 0.25, 1.52), 0.0042, name='mantel', art='stoff', farbe=ORANGE)
    # Außenrichtung und Innenseite
    e = 0.004; g = np.stack([huelle(m.V + e * v, 0.16, False) - huelle(m.V - e * v, 0.16, False) for v in np.eye(3)], 1); g = norm(g)
    innen = stufe(-0.2, 0.2, -(g * m.N).sum(1)); tief = stufe(0.0, 0.010, -huelle(m.V, 0.16, False))
    m.innen = innen
    Q, x, y, z = m.Q, m.V[:, 0], m.V[:, 1], m.V[:, 2]; w = np.arctan2(x, -y); aw = np.abs(w)
    # Schoß: Glockenfalten, die nach unten aufgehen; Taille: Stauchfalten; Schulter und Achsel: Zugfalten
    unten = 1 - stufe(0.76, 1.06, z)
    h = unten * (0.016 * np.sin(w * 5 + 0.8 + 0.8 * np.sin(z * 9)) * (0.6 + 0.4 * np.sin(w * 2 + 1)) + 0.007 * np.sin(w * 11 + 2.0))
    h += 0.010 * stufe(0.98, 1.05, z) * (1 - stufe(1.09, 1.15, z)) * np.sin((z + 0.020 * np.sin(w * 3 + 1)) * 150) * (0.35 + 0.65 * stufe(0.7, 1.5, aw))
    L = []
    for s in (-1, 1):
        q = lambda *l: [auf(s * a, b) for a, b in l]
        L += [(q((58, 1.375), (44, 1.345), (28, 1.33)), 0.013, 0.0085), (q((66, 1.335), (50, 1.29), (32, 1.265)), 0.014, 0.0100), (q((74, 1.29), (60, 1.235), (42, 1.205)), 0.013, 0.0090),
              (q((80, 1.25), (70, 1.19), (58, 1.12)), 0.012, 0.0080), (q((86, 1.10), (62, 1.075), (38, 1.085)), 0.012, 0.0085), (q((92, 1.045), (66, 1.02), (44, 1.035)), 0.013, 0.0090),
              (q((36, 1.06), (48, 0.99), (54, 0.90)), 0.014, 0.0070), (q((72, 0.99), (76, 0.92), (74, 0.84)), 0.015, 0.0080),
              (q((112, 1.36), (128, 1.32), (146, 1.31)), 0.014, 0.0085), (q((106, 1.29), (124, 1.235), (142, 1.21)), 0.014, 0.0095), (q((100, 1.22), (116, 1.15), (130, 1.09)), 0.013, 0.0085),
              (q((98, 1.07), (122, 1.04), (150, 1.05)), 0.013, 0.0090), (q((100, 1.01), (128, 0.985), (158, 1.0)), 0.012, 0.0070)]
        S = A(s * SCHULTER, 0.004, SZ); u = arme[0 if s < 0 else 1][1]
        for a, b, ho in ((-0.095, 0.020, 0.0085), (-0.045, 0.060, 0.0075), (0.040, 0.050, 0.0070), (0.095, 0.015, 0.0080)):   # Schulterfalten zum Ärmel
            p0 = S + A(-s * 0.055, a * 0.72, 0.078 - abs(a) * 0.55); p1 = S + u * 0.075 + A(s * 0.082, a * 0.9, 0.0)
            L.append(([p0, (p0 + p1) / 2 + A(s * 0.022, 0, 0.018), p1], 0.012, ho))
    fern = 1 - stufe(0.02, 0.06, np.abs(huelle(m.V, 0.16, False)))
    h = h + punktgrate(m.V, L) * fern + 0.0035 * fbm(Q, [9, 9, 14], 21, 2)
    kante = stufe(0.0, 0.03, _oeffnung(Q)); h = h * (0.35 + 0.65 * kante)
    b1, b2 = mantelband(Q)
    h = h + 0.0022 * sum(1 - stufe(0.029, 0.033, np.abs(b)) for b in (b1, b2)) * (1 - innen)
    m.V = m.V + g * h[:, None]; m.H = h - 0.4 * unten * 0.010
    # Vorderkanten klappen unten auf, links weiter als rechts
    e_ = _oeffnung(Q); kl = np.exp(-np.maximum(e_, 0) / 0.055) * (y < 0.03) * (1 - stufe(0.80, 1.22, z))
    m.V[:, 1] -= kl * np.where(x > 0, 0.050, 0.024); m.V[:, 0] += kl * np.where(x > 0, 0.030, -0.012)
    m._neu(); m.mal = mal_mantel; m.ziel = 4600
    return m


def kragen():
    """Hoher Kragen: rechts steht er bis zum Kiefer, links ist er umgeschlagen."""
    nu, nv = 150, 44
    ph = np.radians(np.linspace(40, 320, nu)); v = np.linspace(0, 1, nv)
    PH, W = np.meshgrid(ph, v, indexing='ij'); g = np.degrees(PH)                # 0 vorn, 90 links, 270 rechts
    links = np.exp(-((g - 62) / 48) ** 2); rechts = np.exp(-((g - 300) / 50) ** 2)
    hoch = 0.092 + 0.016 * rechts - 0.006 * links
    rx, ry = 0.106 + 0.004 * W, 0.088 + 0.006 * W
    kipp = 0.016 * W + 0.014 * W ** 2 + links * (0.055 * stufe(0.35, 1, W)) + 0.012 * rechts * W ** 2   # Neigung nach außen
    z = 1.468 + hoch * W - links * 0.075 * stufe(0.45, 1.0, W) ** 1.3 + 0.010 * np.cos(PH + np.pi) * 1
    z -= 0.030 * np.maximum(np.cos(PH), 0) * (1 - W)
    wel = 0.004 * np.sin(PH * 6 + W * 2) * W + 0.0025 * np.sin(PH * 13) * W
    x = np.sin(PH) * (rx + kipp + wel); y = 0.022 - np.cos(PH) * (ry + kipp + wel)
    M = np.stack([x, y, z], -1)
    Q = np.stack([PH * 0.1, W * 0.1, 0 * W], -1)
    m = bahn(M[:, ::-1], 0.015, Q=Q[:, ::-1], H=(wel * 0.8)[:, ::-1], name='kragen', art='stoff', farbe=ORANGE2, ziel=760)

    def mal(T, c):
        u, w = T.Q[:, 0], T.Q[:, 1]
        c = np.where((T.innen > 0.5)[:, None], hexf('39465f') * (0.92 + 0.12 * (np.abs((u / 0.006) % 1 - 0.5) > 0.2))[:, None], mix(c, hexf('f07a2c') + 0 * c, stufe(0.02, 0.1, w) * 0.5))
        r = np.minimum(np.minimum(w, 0.1 - w) * 0.95, np.minimum(u - math.radians(40) * 0.1, math.radians(320) * 0.1 - u))
        c = naht(c, r - 0.007, u + w, 'ffc68a')
        return russ(c, T.Q, 0.25 + 0 * w, 4, 20)
    m.mal = mal
    return m


def shirt():
    """Dunkelblaues Shirt mit Rundhals (Hals kommt vom Kopf) samt Hosenbund darunter."""
    m = feld(lambda P: rumpffeld(P, SHIRT), (-0.21, -0.16, 0.99), (0.21, 0.15, 1.49), 0.0045, name='shirt', art='stoff', farbe=NACHT)
    Q = m.V.copy(); x, z = Q[:, 0], Q[:, 2]
    brust = 0.016 * np.exp(-((np.abs(x) - 0.072) / 0.052) ** 2 - ((z - 1.315) / 0.055) ** 2) - 0.007 * np.exp(-(x / 0.014) ** 2 - ((z - 1.29) / 0.06) ** 2)
    m.V[:, 1] -= brust * (Q[:, 1] < 0); m._neu()
    q = lambda *l: [auf(a, b, SHIRT) + A(0, -0.004, 0) for a, b in l]
    L = [(q((-30, 1.36), (-6, 1.305), (22, 1.30)), 0.010, 0.0050), (q((34, 1.33), (10, 1.255), (-14, 1.235)), 0.010, 0.0060), (q((-38, 1.25), (-12, 1.195), (16, 1.185)), 0.011, 0.0070),
         (q((36, 1.21), (12, 1.150), (-16, 1.140)), 0.010, 0.0070), (q((-36, 1.13), (-8, 1.095), (24, 1.115)), 0.010, 0.0075), (q((34, 1.09), (8, 1.062), (-22, 1.070)), 0.010, 0.0075),
         (q((-28, 1.045), (0, 1.035), (30, 1.045)), 0.009, 0.0060)]
    versatz(m, 1.5 * punktgrate(m.V, L) + 0.003 * fbm(Q, 16, 8, 2))
    m.Q = Q

    def mal(T, c):
        x, z = T.Q[:, 0], T.Q[:, 2]
        c = mix(c, hexf(NACHT2) + 0 * c, 1 - stufe(1.0, 1.35, z))
        a = text('WACHE 9', x - 0.002, z - 1.306, 0.0185, 1) * (T.Q[:, 1] < 0)
        c = mix(c, hexf('d9e2ec') + 0 * c, a * 0.80 * (0.75 + 0.25 * stufe(-0.3, 0.2, rausch(T.Q, 220, 4))))
        k = np.abs(np.linalg.norm((T.Q - A(0, -0.02, 1.505)) * [1, 1, 1.0], axis=1) - 0.074)
        c = np.where((k < 0.007)[:, None], hexf('34528c'), c)
        return russ(c, T.Q, 0.16 + 0 * z, 9, 14)
    m.mal = mal; m.ziel = 560
    return m


def hosenbund():
    """Beckenteil der Hose im Jackenausschnitt, mit Schrittnaht und Hüftfalten."""
    B = [(0.79, 0, 0.012, 0.100, 0.085, 0.100, 2.2), (0.85, 0, 0.012, 0.166, 0.118, 0.136, 2.3), (0.92, 0, 0.010, 0.180, 0.126, 0.138, 2.3), (0.99, 0, 0.007, 0.172, 0.121, 0.124, 2.3), (1.035, 0, 0.004, 0.164, 0.116, 0.116, 2.3)]
    m = feld(lambda P: rumpffeld(P, B), (-0.20, -0.14, 0.78), (0.20, 0.17, 1.05), 0.0048, name='bund', art='stoff', farbe=HOSE)
    Q = m.V.copy()
    q = lambda *l: [auf(a, b, B) for a, b in l]
    L = [(q((6, 0.86), (22, 0.885), (44, 0.92)), 0.010, 0.009), (q((-6, 0.865), (-24, 0.89), (-46, 0.915)), 0.010, 0.009), (q((4, 0.835), (24, 0.845), (48, 0.87)), 0.010, 0.009),
         (q((-4, 0.835), (-24, 0.85), (-48, 0.865)), 0.010, 0.009), (q((14, 0.955), (30, 0.93), (50, 0.95)), 0.010, 0.006), (q((-16, 0.95), (-34, 0.935), (-50, 0.955)), 0.010, 0.006)]
    h = punktgrate(m.V, L) - 0.006 * np.exp(-(Q[:, 0] / 0.006) ** 2) * (Q[:, 1] < 0) * (Q[:, 2] < 0.97)
    versatz(m, h); m.Q = Q

    def mal(T, c):
        x, z = T.Q[:, 0], T.Q[:, 2]
        lat = (x > -0.022) & (x < 0.0) & (T.Q[:, 1] < 0)
        c = np.where((lat & (np.abs(x + 0.022) < 0.0022) & (z > 0.875))[:, None], hexf('1a2036'), c)
        c = naht(c, x + 0.018, z, '6f7896', (z > 0.875) & (T.Q[:, 1] < 0))
        return c
    m.mal = mal; m.ziel = 480
    return m


# ------------------------------------------------------------------------------------------------ Ärmel

def aermel(S, E, W, ende, links):
    """Ärmel von der Schulter bis 'ende' (Anteil des Unterarms, hochgeschoben). Falten: Ellbogenbeuge, Stauchung vor dem Bund."""
    S, E, W = A(*S), A(*E), A(*W)
    u, f = norm(E - S), norm(W - E); Z = E + (W - E) * ende
    la, lb = np.linalg.norm(E - S), np.linalg.norm(Z - E); tE = la / (la + lb)
    beuge = norm(f - u)                                                     # Innenseite des Ellbogens
    pts = [S + u * 0.012, S + u * la * 0.5 - beuge * 0.004, E - u * 0.045 - beuge * 0.002, E + f * 0.045 - beuge * 0.002, E + (Z - E) * 0.75, Z]
    st = [(0, .074, .074), (tE * .35, .0815, .080), (tE * .70, .0765, .076), (tE, .0745, .080), (tE + (1 - tE) * .30, .0790, .078), (tE + (1 - tE) * .62, .0790, .077), (tE + (1 - tE) * .86, .0760, .074), (1, .0680, .0665)]

    def r(t, ph):
        w = _zwischen(st, t.ravel()).reshape(*t.shape, 2); c = np.cos(ph)          # 0 = Beuge, 180 = Ellbogen
        bizeps = 0.006 * np.exp(-((t - tE * .55) / 0.13) ** 2) * np.maximum(c, 0) ** 1.5
        spitze = 0.012 * np.exp(-((t - tE) / 0.075) ** 2) * np.maximum(-c, 0) ** 3
        muskel = 0.009 * np.exp(-((t - tE - (1 - tE) * .38) / 0.11) ** 2) * np.maximum(np.sin(ph * (1 if links else -1)), 0) ** 1.5
        return w[..., 0] * np.abs(c) ** 1 * 0.5 + w[..., 1] * (1 - 0.5 * np.abs(c)) + bizeps + spitze + muskel
    rng = np.random.default_rng(5 if links else 9); k = 1 if links else -1
    F = [(tE - .110, 0, .030, .012, 80, .0120, .0085), (tE - .055, 0, .014, .016, 95, .0115, .0115), (tE - .008, 0, -.004, .012, 100, .0105, .0125), (tE + .040, 0, -.020, .016, 90, .0115, .0110), (tE + .095, 0, -.032, .012, 75, .012, .0080),
         (tE - .030, 180, .030, 0, 50, .012, .0045), (tE + .050, 180, -.028, 0, 50, .012, .0045),
         (tE - .20, 60 * k, .050 * k, 0, 90, .013, .0130), (tE - .27, -70, -.045, 0, 85, .013, .0125), (tE - .235, 170, .050, 0, 75, .013, .0110), (tE - .36, 30, .04, .01, 80, .013, .0090)]
    F += [(tE + (1 - tE) * a, rng.uniform(0, 360), rng.uniform(-.014, .014), rng.uniform(-.004, .004), rng.uniform(85, 150), .0085, h_) for a, h_ in ((.50, .0060), (.62, .0085), (.72, .0095), (.72, .0080), (.82, .0095), (.82, .0085))]
    zug = faltenzug(F)

    def falten(t, ph, L):
        P = np.stack([np.sin(ph) * .08, np.cos(ph) * .08, -t * L], -1)
        bund = stufe(1 - .040 / L, 1 - .034 / L, t)
        h = zug(t, ph, L) * (1 - bund) * stufe(0, .10, t) + 0.0028 * fbm(P, [14, 14, 22], 31 + links, 2)
        b = np.abs((t - tB) * L); h = h * (1 - 0.75 * (b < .026)) + 0.0022 * (1 - stufe(.023, .027, b))
        return h + 0.0045 * bund - 0.004 * np.exp(-((t * L - L + .042) / .004) ** 2)
    tB = tE - .175 if links else tE - .165
    m = glied(pts, r, vorn=beuge, nt=230, nu=150, falten=falten, name='aermel', art='stoff', farbe=ORANGE); L = m.L
    # Saum nach innen umlegen: Öffnung statt Deckel
    def mal(T, c):
        Q, x, y, s = T.Q, T.Q[:, 0], T.Q[:, 1], -T.Q[:, 2]
        c = mix(c, hexf('f0782a') + 0 * c, 0.35 * (1 - stufe(0, L * .5, s)))
        w = np.arctan2(x, -y)
        c = silberraute(reflex(c, s - tB * L, 0.025), s - tB * L, 0.025, w * .08)
        c = np.where((np.abs(np.abs(w) - 1.9) * .08 < 0.0013)[:, None] & ~(np.abs(s - tB * L) < .025)[:, None], hexf('7a2c0a'), c)
        c = np.where((s > L - .040)[:, None], hexf('b9430f'), c); c = naht(c, s - L + .034, w * .08, 'ffc68a'); c = naht(c, s - L + .008, w * .08, 'ffc68a')
        fl = np.exp(-((s - tE * L) / .06) ** 2) * stufe(.3, .9, -np.cos(w)) 
        if links:                                                      # links: Ellbogen lederverstärkt, versengt
            e = ((s - tE * L) / .066) ** 2 + ((np.abs(np.abs(w) - np.pi)) * .08 / .044) ** 2
            c = np.where((e < 1)[:, None], hexf('5b3a2a'), c); c = naht(c, (np.sqrt(e) - .90) * .05, w * .08 + s, 'e8c99a')
            for a, b_, rr in ((.6, tE * L - .06, .004), (1.0, tE * L - .075, .0026), (-.4, tE * L + .075, .0035)):
                c = brandloch(c, Q, (math.sin(a) * .08, -math.cos(a) * .08, -b_), rr)
            return russ(c, Q, .18 + .5 * stufe(L * .62, L, s), 12, 12)
        c = mix(c, hexf('f2a067') + 0 * c, fl * .5)                       # rechts: ausgeblichen und abgewetzt
        g = (np.abs(w - .9) * .08 < .022) & (np.abs(s - tE * L - .085) < .020)
        c = np.where(g[:, None], hexf('394a72'), c); rd = np.maximum(np.abs(w - .9) * .08 - .022, np.abs(s - tE * L - .085) - .020)
        c = np.where(((np.abs(rd) < .0035) & (((s + w * .08) / .008) % 1 < .35))[:, None], hexf('f6e3b8'), c)
        return russ(c, Q, .10 + .28 * stufe(L * .75, L, s), 13, 12)
    m.mal = mal; m.ziel = 1300
    return m, dict(E=E, W=W, Z=Z, f=f, beuge=beuge)


# ------------------------------------------------------------------------------------------------ Hose

def hosenbein(P, K, Kn, links):
    """P Hüfte, K Knie, Kn Knöchel. Weite Einsatzhose, unten im Stiefel gestaucht."""
    P, K, Kn = A(*P), A(*K), A(*Kn); s = norm(Kn - K); o = norm(K - P)
    unten = K + (Kn - K) * .575
    pts = [P + A(0, 0, .035), P + (K - P) * .30 + A(0, -.012, 0), P + (K - P) * .72 + A(0, -.006, 0), K, K + s * .10 + A(0, .012, 0), K + s * .16 + A(0, .012, 0), unten]
    pts = [pts[i] for i in (0, 1, 2, 3, 5, 6)]
    la = np.linalg.norm(P + A(0, 0, .035) - K); lb = np.linalg.norm(unten - K); tK = la / (la + lb); au = 1 if links else -1
    st = [(0, .098, .108, .100), (tK * .25, .104, .112, .104), (tK * .55, .097, .098, .096), (tK * .85, .086, .084, .086), (tK, .083, .080, .083), (tK + (1 - tK) * .32, .084, .099, .089), (tK + (1 - tK) * .60, .092, .106, .097), (tK + (1 - tK) * .86, .1035, .112, .107), (1, .090, .094, .092)]

    def r(t, ph):
        w = _zwischen(st, t.ravel()).reshape(*t.shape, 3); c, si = np.cos(ph), np.sin(ph)
        R = np.where(c > 0, w[..., 0], w[..., 1]) * c * c + w[..., 2] * si * si
        R = R + .010 * np.exp(-((t - tK * .42) / .13) ** 2) * np.maximum(np.cos(ph - au * .75), 0) ** 2           # Oberschenkelmuskel außen vorn
        return R + .007 * np.exp(-((t - tK) / .05) ** 2) * np.maximum(c, 0) ** 2 - .006 * np.exp(-((t - tK - .02) / .06) ** 2) * np.maximum(-c, 0) ** 2
    rng = np.random.default_rng(3 if links else 14)
    F = [(tK - .085, 180, .020, -.010, 85, .013, .0105), (tK - .035, 180, .006, -.012, 100, .012, .0130), (tK + .015, 180, -.008, -.012, 100, .012, .0130), (tK + .070, 180, -.022, -.010, 85, .013, .0100),
         (tK - .120, 40 * au, .045 * au, .010, 85, .014, .0095), (tK - .175, -45 * au, -.050 * au, .010, 85, .015, .0095), (tK - .095, -20, .012, .018, 70, .011, .0070), (tK + .110, 0, .010, .020, 90, .011, .0085),
         (.055, -70 * au, .075 * au, 0, 65, .015, .0110), (.120, -60 * au, .085 * au, 0, 65, .015, .0110), (.195, -50 * au, .085 * au, 0, 60, .015, .0085), (.090, 100 * au, -.040, 0, 70, .016, .0080), (.250, 60 * au, -.05 * au, 0, 80, .017, .0075), (.32, 160, .04, 0, 80, .016, .0070)]
    F += [(tK + (1 - tK) * a, rng.uniform(0, 360), rng.uniform(-.018, .018), rng.uniform(-.004, .004), rng.uniform(90, 160), .0120, h) for a, h in ((.53, .0070), (.62, .0085), (.70, .0092), (.72, .0070), (.80, .0095), (.82, .0075), (.90, .0080), (.95, .005))]
    zug = faltenzug(F); tB = tK + (1 - tK) * .36

    def falten(t, ph, L):
        Pp = np.stack([np.sin(ph) * .1, np.cos(ph) * .1, -t * L], -1); b = np.abs((t - tB) * L)
        return zug(t, ph, L) * (1 - .8 * (b < .027)) + .0035 * fbm(Pp, [11, 11, 16], 51 + links, 2) + .0024 * (1 - stufe(.024, .028, b))
    m = glied(pts, r, nt=250, nu=170, falten=falten, name='hosenbein', art='stoff', farbe=HOSE); L = m.L

    def mal(T, c):
        Q, x, y, s = T.Q, T.Q[:, 0], T.Q[:, 1], -T.Q[:, 2]; w = np.arctan2(x, -y)
        c = mix(c, hexf('434d6a') + 0 * c, .55 * np.exp(-((s - tK * L * .55) / .10) ** 2) * stufe(.2, 1, np.cos(w)))
        c = mix(c, hexf('242b47') + 0 * c, stufe(tK * L, L, s) * .5)
        for a in (1.75, -1.4):
            c = np.where((np.abs(w - a) * .09 < .0014)[:, None], hexf('1a2038'), c); c = naht(c, (w - a) * .09 - .006, s, '6f7896'); c = naht(c, (w - a) * .09 + .006, s, '6f7896')
        c = silberraute(reflex(c, s - tB * L, .026), s - tB * L, .026, w * .09)
        c = mix(c, hexf('6a7490') + 0 * c, .28 * np.exp(-((s - tK * L) / .05) ** 2) * stufe(.5, 1, np.cos(w)))       # Knie ausgeblichen
        c = russ(c, Q, .15 + .55 * stufe(tK * L + .04, L, s), 20 + links, 10)
        for a, b, rr in (((.5, .30, .005), (.75, .325, .003)) if links else ((-.9, .18, .004), (.3, .42, .0045))):
            c = brandloch(c, Q, (math.sin(a) * .1, -math.cos(a) * .1, -b), rr)
        return c
    m.mal = mal; m.ziel = 1300
    return m, dict(P=P, K=K, Kn=Kn, s=s)


# ------------------------------------------------------------------------------------------------ Stiefel

def stiefel(Kn, dreh, links, schien=(0, 0, 1)):
    """Schwerer Lederstiefel: Schaft, Spannfalten, zwei Riemen mit Schnallen, Stahlkappe, Profilsohle. Gebaut um den Ursprung, Zehen nach −y."""
    st = [(0.022, 0, -0.058, 0.060, 0.128, 0.110, 2.4), (0.05, 0, -0.056, 0.063, 0.132, 0.114, 2.4)]
    umriss = lambda P, auf_=0: np.minimum(kapsel(P * [1, 1, 0], (0, .040, 0), (.004, -.030, 0), .058 + auf_, .060 + auf_), kapsel(P * [1, 1, 0], (.004, -.030, 0), (.006, -.138, 0), .060 + auf_, .071 + auf_))

    def fuss(P):
        d = kette(P, [(0, .042, .070), (0, .020, .100), (0, -.040, .098), (.003, -.095, .078), (.005, -.146, .066)], [.060, .062, .057, .056, .051], .03)
        d = smin(d, ellipsoid(P, (.005, -.135, .056), (.070, .076, .044)), .03)
        d = smin(d, kette(P, [(0, .024, .095), (0, .022, .150), (0, .030, .225), (0, .022, .30)], [.066, .0665, .0850, .0920]), .035)
        d = smin(d, smax(kette(P, [(-.045, .070, .055), (0, .092, .060), (.045, .070, .055)], [.026, .024, .026]), P[:, 2] - .098, .004), .003)      # Fersenkappe
        d = smax(d, umriss(P, .004), .015)
        return smax(smax(d, .030 - P[:, 2], .004), P[:, 2] - .300, .008)
    m = feld(fuss, (-.11, -.24, .02), (.11, .13, .335), .0036, name='stiefel', art='leder', farbe='4a3631')
    Q = m.V.copy(); x, y, z = Q.T
    q = lambda *l: [A(*p) for p in l]
    L = [(q((-.060, -.035, .100), (0, -.082, .128), (.060, -.035, .100)), .008, .0065), (q((-.066, -.015, .160), (0, -.050, .180), (.066, -.020, .152)), .009, .0085), (q((-.070, .010, .185), (0, -.045, .196), (.070, -.010, .190)), .008, .0060),
         (q((-.055, .070, .118), (0, .090, .124), (.055, .070, .116)), .009, .0075), (q((-.058, .070, .150), (0, .094, .160), (.058, .070, .146)), .009, .0080), (q((-.06, .072, .186), (0, .104, .192), (.06, .072, .184)), .008, .0050)]
    h = punktgrate(m.V, L) + .0018 * fbm(Q, 24, 61 + links, 2)
    pol = stufe(.266, .272, z); h = h + .0065 * pol * np.sin(np.clip((z - .269) / .031, 0, 1) * np.pi) ** .5      # gepolsterter Rand
    h = h - .0025 * np.exp(-((z - .266) / .0025) ** 2)
    w = np.arctan2(x, -y); rippe = (np.abs(w) > .9)
    versatz(m, h); m.Q = Q

    def mal(T, c):
        x, y, z = T.Q.T; w = np.arctan2(x, -(y - .02))
        c = mix(c, hexf('6a4c40') + 0 * c, stufe(.12, .30, z) * .6)
        c = np.where((z > .267)[:, None], hexf('2e2630'), c)
        for d in (np.abs(np.abs(w) - 1.75) * .075,):                       # Seitennaht
            c = np.where(((d < .0013) & (z > .09))[:, None], hexf('21171a'), c); c = naht(c, d - .005, z, 'd9b98a', z > .09)
        fr = np.abs(z - (.066 + .22 * np.maximum(-.02 - y, 0) * 0)); 
        c = naht(c, z - .258, w * .08, 'd9b98a')
        c = mix(c, hexf('9a7560') + 0 * c, .5 * stufe(.05, .4, fbm(T.Q, 30, 5, 3)) * stufe(-.02, -.10, y) * (z < .14))        # abgestoßen
        return russ(c, T.Q, .15 + .65 * (1 - stufe(.03, .11, z)), 30 + links, 16)
    m.mal = mal; m.ziel = 800
    T = [m]

    def sohle(P):
        d2 = umriss(P, .010) + .006 * np.maximum(P[:, 2] * 0, 0)
        d = smax(d2, np.abs(P[:, 2] - .021) - .021, .005)
        spitz = np.maximum(-.16 - P[:, 1], 0); d = np.maximum(d, (.55 * spitz - P[:, 2]))                       # Zehensprung
        r = (P[:, 1] / .030) % 1; k = np.abs(r - .5) * .030 - .0050; tief = P[:, 2] - .019                        # Stollen
        kerbe = np.maximum(np.maximum(k, tief), -(d2 + .016))
        d = smax(d, -kerbe, .002)
        return smax(d, -np.maximum(np.abs(P[:, 1] - .010) - .016, P[:, 2] - .013), .003)                        # Absatz
    so = feld(sohle, (-.10, -.24, -.004), (.10, .13, .048), .0034, name='sohle', art='gummi', farbe='2b2730', ziel=640)

    def mal_s(T, c):
        z = T.Q[:, 2]; c = np.where(((z > .026) & (z < .031))[:, None], hexf('d9641f'), c)
        return russ(c, T.Q, .35 * (z < .025), 33, 20)
    so.mal = mal_s; T.append(so)

    def kappe(P):                                                          # Stahlkappe: dickere Haut nur vorn
        d = fuss(P) - .0045
        d = smax(d, P[:, 1] + .126 - 11 * P[:, 0] ** 2 + .30 * (P[:, 2] - .06), .003)
        return smax(d, .040 - P[:, 2], .003)
    ka = feld(kappe, (-.10, -.24, .03), (.10, -.03, .135), .0032, name='stahlkappe', art='stahl', farbe='5a5560', ziel=380)

    def mal_k(T, c):
        x, y, z = T.Q.T
        c = np.where(kratzer(T.Q, (1, .25, .05), 170, .018, .2)[:, None], hexf('c9c6d2'), c)
        c = mix(c, hexf('a86a3c') + 0 * c, .45 * stufe(.1, .7, fbm(T.Q, 34, 6, 2)) * (1 - stufe(.05, .09, z)))
        return mix(c, hexf('4a3c60') + 0 * c, .25 * stufe(.0, .5, fbm(T.Q, 22, 16, 2)))
    ka.mal = mal_k; T.append(ka)
    # Schnürung zwischen Kappe und Spannriemen
    for i, y in enumerate((-.112, -.092, -.072)):
        P_ = []
        for x in np.linspace(-.036, .036, 9):
            lo, hi = .05, .20
            for _ in range(18): mi = (lo + hi) / 2; lo, hi = (mi, hi) if fuss(A(x, y - .012 * math.sin(x * 40) * (-1) ** i, mi)[None])[0] < 0 else (lo, mi)
            P_.append(A(x, y - .012 * math.sin(x * 40) * (-1) ** i, lo + .0022))
        T.append(glied(P_, lambda t, ph: .0038 + 0 * t, vorn=(0, 0, 1), nt=16, nu=7, name='schnuerung', art='stoff', farbe='d9641f', ziel=80))
    # Riemen über Spann und Schaft
    for zz, kipp, br in ((.136, .050, .028), (.216, .0, .030)):
        n = 72; ph = np.linspace(0, 2 * np.pi, n); vv = np.linspace(-.5, .5, 7); PH, VV = np.meshgrid(ph, vv, indexing='ij')
        ri = np.stack([np.sin(PH), -np.cos(PH)], -1); B = np.zeros((n, 7, 3)); lo = np.zeros((n, 7)); hi = np.full((n, 7), .16)
        zz_ = zz + VV * br + kipp * np.cos(PH) * .5
        for _ in range(18):
            mi = (lo + hi) / 2; pt = np.stack([ri[..., 0] * mi, .012 + ri[..., 1] * mi, zz_], -1).reshape(-1, 3); d = fuss(pt).reshape(n, 7); lo, hi = np.where(d < 0, mi, lo), np.where(d < 0, hi, mi)
        r = lo + .0055; B = np.stack([ri[..., 0] * r, .012 + ri[..., 1] * r, zz_], -1)
        b = bahn(B[:, ::-1], .0075, Q=np.stack([PH * .08, VV * br, 0 * VV], -1)[:, ::-1], name='riemen', art='leder', farbe='2c2229', ziel=260)
        b.mal = lambda T, c, br=br: naht(c, np.abs(T.Q[:, 1]) - br * .36, T.Q[:, 0], 'b88f63'); T.append(b)
        s = 1 if links else -1; i = int(n * (.17 if s > 0 else .83)); p = B[i, 3]; nn = norm(A(ri[i, 3, 0], ri[i, 3, 1], 0))
        T += schnalle(p + nn * .006, nn, A(0, 0, 1), br * 1.35)
    neig = A(*schien) / schien[2]
    for m in T:                                                            # Fuß drehen und unter den Knöchel stellen
        a = math.radians(dreh); m.starr([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]], (Kn[0], Kn[1], 0))
        m.V = m.V + neig * [1, 1, 0] * (.030 * np.logaddexp(0, (m.V[:, 2:] - .125) / .030)); m._neu()      # Schaft folgt dem Schienbein
    return T


def schnalle(p, n, hoch, gr, art='metall', farbe='c9b072'):
    """Rahmenschnalle mit Dorn: p Mitte, n nach außen, hoch = quer zum Riemen."""
    R = rahmen(np.cross(hoch, n), n)                                      # x längs, y quer, z außen

    def f(P):
        a = quaderf(P, p, (gr * .86, gr, .0055), .0026, R); b = quaderf(P, p, (gr * .50, gr * .62, .02), .003, R)
        d = np.maximum(a, -b)
        return np.minimum(d, kapsel(P, p + R[2] * .002 - R[0] * gr * .4, p + R[2] * .003 + R[0] * gr * .42, .0019))
    e = gr * .85
    return [feld(f, p - e, p + e, .0016, name='schnalle', art=art, farbe=farbe, ziel=76)]
