"""Funkes Kleidung: offene Einsatzjacke (Abstandsfeld mit Schulteransatz), Kragen, Shirt, Ärmel, Hose, Stiefel – mit Falten und Bemalung.
Rumpf und Arme sind gerade gebaut (Ruhelage); helden_funke.py dreht sie in die Haltung."""
import math
import numpy as np
from funke_form import (A, Netz, norm, stufe, smin, smax, kapsel, kette, ellipsoid, quaderf, rumpffeld, _zwischen, feld, versatz, glaette, gitter, bahn,
                        kurve, glied, grat, faltenzug, punktgrate, rausch, fbm, rahmen, rahmen_laengs)
from funke_malen import hexf, mix
from funke_schrift import text, naht

ORANGE, ORANGE2, NACHT, NACHT2, HOSE = 'b95b2d', '98481f', '2a3242', '20252f', '2c333f'
GELB, SILBER = 'f7cf2e', 'dfe5ea'
SHIRT = [  # (z, cx, cy, rx, ry_vorn, ry_hinten, n)
    (0.80, 0, 0.010, 0.120, 0.085, 0.100, 2.2), (0.88, 0, 0.010, 0.166, 0.112, 0.128, 2.3), (0.96, 0, 0.008, 0.166, 0.114, 0.120, 2.3), (1.03, 0, 0.004, 0.152, 0.106, 0.106, 2.2),
    (1.12, 0, 0.000, 0.158, 0.112, 0.106, 2.2), (1.22, 0, -0.004, 0.180, 0.128, 0.116, 2.3), (1.31, 0, -0.004, 0.196, 0.136, 0.124, 2.3), (1.39, 0, 0.004, 0.190, 0.112, 0.118, 2.3),
    (1.44, 0, 0.012, 0.140, 0.080, 0.100, 2.2), (1.475, 0, 0.018, 0.086, 0.066, 0.076, 2.0), (1.51, 0, 0.022, 0.068, 0.062, 0.066, 2.0)]
MANTEL = [  # schwere Einsatzjacke: gerader Schnitt bis über die Hüfte, Taille nur vom Gürtel gerafft
    (0.74, 0, 0.008, 0.236, 0.190, 0.188, 2.6), (0.86, 0, 0.009, 0.232, 0.184, 0.182, 2.6), (0.94, 0, 0.008, 0.222, 0.172, 0.170, 2.5), (1.005, 0, 0.005, 0.212, 0.158, 0.154, 2.4),
    (1.07, 0, 0.002, 0.224, 0.170, 0.160, 2.4), (1.15, 0, -0.002, 0.238, 0.180, 0.166, 2.5), (1.24, 0, -0.004, 0.250, 0.186, 0.170, 2.7), (1.33, 0, -0.002, 0.254, 0.180, 0.168, 2.8),
    (1.41, 0, 0.006, 0.236, 0.150, 0.158, 2.6), (1.46, 0, 0.012, 0.176, 0.112, 0.132, 2.2), (1.50, 0, 0.018, 0.136, 0.098, 0.110, 2.0), (1.53, 0, 0.022, 0.116, 0.090, 0.100, 2.0)]
OFFEN = [(0.70, 0, -0.06), (1.28, 0, -0.060), (1.34, 0, -0.004), (1.40, 0.004, 0.030), (1.46, 0.004, 0.062), (1.53, 0.004, 0.086)]      # nur der Hals steht als V offen
SCHULTER = 0.246                                        # Gelenk ±x bei z 1.415
SZ = 1.415
LEISTE = 0.046                                          # Mitte der schräg versetzten Verschlussleiste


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


def band(c, Q, d, breit, s):
    """Reflexband mit Gebrauch: Silber blind gescheuert, Gelb angesengt, Kanten ausgefranst."""
    d = d + .0016 * fbm(Q, 90, 71, 2); n = silberraute(reflex(c, d, breit), d, breit, s); m = np.abs(d) < breit; k = fbm(Q, 34, 72, 4)
    n = mix(n, hexf('8d8794') + 0 * n, .75 * m * stufe(.12, .34, k)); n = mix(n, hexf('4a3a3e') + 0 * n, .85 * m * stufe(.34, .44, k)); r = np.abs(rausch(Q @ rahmen((.3, .2, 1), (0, 1, 0)).T * [.08, 1, 1], 240, 73)) < .022
    return np.where((m & r & (k > -.1))[:, None], hexf('6d6470'), n)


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
    return Q[:, 2] - 1.128 - welle, Q[:, 2] - 0.797 - welle


def koller(Q):
    """Höhe über der Kollernaht (verstärkte Schultern)."""
    return Q[:, 2] - (1.338 + 0.022 * np.cos(2 * np.arctan2(Q[:, 0], -Q[:, 1])))


def taschen(Q):
    """Zwei große aufgesetzte Taschen unter dem Gürtel: (Abstand zur Taschenkante, Abstand zur Klappenkante), innen negativ."""
    b = (np.abs(np.arctan2(Q[:, 0], -Q[:, 1])) - 0.90) * 0.20; z = Q[:, 2]
    return np.maximum(np.abs(b) - 0.078, np.abs(z - 0.888) - 0.056), np.maximum(np.abs(b) - 0.084, np.abs(z - 0.935 + 0.10 * np.maximum(0.03 - np.abs(b), 0)) - 0.019)


def mal_mantel(T, c):
    Q, x, y, z = T.Q, T.Q[:, 0], T.Q[:, 1], T.Q[:, 2]
    w = np.arctan2(x, -y); e = _oeffnung(Q); aussenseite = T.innen < 0.5; vorn = (y < 0) & aussenseite
    c = mix(c, hexf('c86a36') + 0 * c, stufe(1.10, 1.34, z) * 0.30); c = mix(c, hexf('7e3718') + 0 * c, (1 - stufe(0.80, 1.02, z)) * np.where(y > 0, .35, .60))
    ko = koller(Q); le_ = (ko > 0) & aussenseite
    c = np.where(le_[:, None], mix(hexf('60402e') + 0 * c, hexf('7d5940') + 0 * c, stufe(1.40, 1.47, z)), c)
    c = naht(c, np.where(aussenseite, ko - 0.008, 1.0), w * 0.2, 'e8c99a'); c = naht(c, np.where(aussenseite, ko + 0.007, 1.0), w * 0.2, 'ffc68a')
    c = np.where((np.abs(ko) < 0.0028)[:, None] & aussenseite[:, None], hexf('2e1c16'), c)
    b1, b2 = mantelband(Q)
    for d, b in ((b1, .030), (b2, .025)): c = np.where(aussenseite[:, None], band(c, Q, d, b, w * 0.2), c)
    c = np.where(((np.abs(np.abs(w) - 1.62) * 0.2 < 0.0016) & (z < 1.3))[:, None], hexf('6a240a'), c)
    l = np.abs(x - LEISTE - .10 * np.maximum(z - 1.30, 0)); le = vorn & (z < 1.44)                                  # Verschlussleiste
    c = np.where((le & (l < .037) & (np.abs(b1) > .030) & (np.abs(b2) > .025))[:, None], mix(hexf('9a4a24') + 0 * c, hexf('b95b2d') + 0 * c, stufe(.9, 1.3, z)), c)
    c = np.where((le & (np.abs(l - .0375) < .0016))[:, None], hexf('5e2008'), c); c = naht(c, np.where(le, l - .031, 1.0), z, 'ffc68a')
    c = np.where((np.abs(e - 0.006) < 0.006)[:, None], hexf('2b2734'), c)
    tt, tk = taschen(Q); am = (y < 0.05) & aussenseite
    c = np.where((am & (tt < 0))[:, None], mix(c, hexf('98481f') + 0 * c, 0.55), c); c = naht(c, np.where(am, tt + 0.008, 1.0), w * 0.2 + z, 'ffc68a'); c = np.where((am & (np.abs(tt) < 0.0025))[:, None], hexf('4a1c08'), c)
    c = np.where((am & (tk < 0))[:, None], hexf('8a3d1c'), c); c = naht(c, np.where(am, tk + 0.007, 1.0), w * 0.2 + z, 'ffc68a'); c = np.where((am & (np.abs(tk) < 0.0028))[:, None], hexf('3a1606'), c)
    f = hexf('33365a') * (0.9 + 0.25 * (np.abs(((x + z) / 0.045) % 1 - 0.5) > 0.06) * (np.abs(((x - z) / 0.045) % 1 - 0.5) > 0.06))[:, None]; c = np.where((T.innen > 0.5)[:, None], f, c)
    c = russ(c, Q, .95 * (1 - stufe(.77, .90, z)) * stufe(.0, .5, fbm(Q, 11, 83, 3) + .25), 6, 14)      # verrußter Saum
    a = text('KELLER', x, z - 0.930, 0.074, -1) * (y > 0.05) * aussenseite; c = mix(c, hexf('ffd84a') + 0 * c, a * (.80 + .20 * stufe(-.35, -.1, fbm(Q, 120, 74, 3))))
    p, q = x + 0.150, z - 1.215; g = (np.abs(p + 0.15 * q) < 0.030) & (np.abs(q) < 0.030) & vorn; c = np.where(g[:, None], hexf('8f3110'), c)        # Flicken
    rand = np.maximum(np.abs(p + 0.15 * q) - 0.030, np.abs(q) - 0.030); kreuz = (np.abs(rand) < 0.0045) & ((np.where(np.abs(q) > 0.027, p, q) / 0.0105) % 1 < 0.34) & vorn; c = np.where(kreuz[:, None], hexf('f6e3b8'), c)
    sng = np.linalg.norm((Q - auf(74, 1.395)) * [1, .8, 1.3], axis=1) + .022 * fbm(Q, 40, 81, 3)      # Hitzeschaden an der linken Schulter
    c = mix(c, hexf('8a5a2c') + 0 * c, (1 - stufe(.075, .130, sng)) * .85); c = mix(c, hexf('241712') + 0 * c, 1 - stufe(.035, .080, sng))
    for ph, zz, r in ((40, 0.945, 0.0058), (-30, 0.825, 0.0068), (62, 0.83, 0.0070)): c = brandloch(c, Q, auf(ph, zz), r)
    u = (1 - stufe(0.76, 0.92, z)) * np.where(y > 0, .30, .80) + 0.55 * np.exp(-((z - 1.06) / .05) ** 2) + 0.30 * stufe(0.0, 0.6, fbm(Q, 6, 3, 2)) + 0.45 * stufe(0.9, 1.5, np.abs(w)) * (z > 1.15)
    return russ(c, Q, u * 0.85, 1, 7)


# ------------------------------------------------------------------------------------------------ Jacke

def mantel(ur, ul):
    """ur, ul: Oberarmrichtungen (rechts, links) in der Ruhelage. Dicke Jacke, wenige große Falten."""
    arme = [(-1, norm(A(*ur))), (1, norm(A(*ul)))]

    def huelle(P, lang, zu):
        d = rumpffeld(P, MANTEL) - 0.004
        for s, u in arme:
            S = A(s * SCHULTER, 0.004, SZ)
            k = kette(P, [A(s * 0.130, 0.010, 1.398), S + A(-s * 0.014, 0, -0.004), S + u * lang], [0.074, 0.0840, 0.100])
            if zu: k = smax(k, (P - S) @ u - 0.082, 0.010)
            d = smin(d, k, 0.050)
        return d

    def leiste(P):
        l = np.abs(P[:, 0] - LEISTE - .10 * np.maximum(P[:, 2] - 1.30, 0)); return .0085 * stufe(.0400, .0345, l) * (P[:, 1] < 0) * stufe(1.45, 1.43, P[:, 2])

    def f(P):
        O, I = huelle(P, 0.10, True) - leiste(P), huelle(P, 0.16, False)
        d = smax(O, -(I + 0.026), 0.010); w = _zwischen(OFFEN, P[:, 2]); auf_ = np.where(P[:, 1] < 0.03, np.abs(P[:, 0] - w[:, 0]) - w[:, 1], 0.05)
        d = smax(d, -auf_, 0.014); d = smax(d, 0.748 + 0.006 * np.cos(np.arctan2(P[:, 0], -P[:, 1])) - P[:, 2], 0.016)
        return smax(d, P[:, 2] - 1.505, 0.008)
    m = feld(f, (-0.40, -0.26, 0.71), (0.40, 0.26, 1.53), 0.0045, name='mantel', art='stoff', farbe=ORANGE)
    e = 0.004; g = np.stack([huelle(m.V + e * v, 0.16, False) - huelle(m.V - e * v, 0.16, False) for v in np.eye(3)], 1); g = norm(g)
    innen = stufe(-0.2, 0.2, -(g * m.N).sum(1)); m.innen = innen
    Q, x, y, z = m.Q, m.V[:, 0], m.V[:, 1], m.V[:, 2]; w = np.arctan2(x, -y); aw = np.abs(w)
    unten = 1 - stufe(0.83, 0.99, z); h = 0.008 * unten * np.sin(w * 4 + 0.9 + 0.5 * np.sin(z * 9)) * (0.65 + 0.35 * np.sin(w * 2 + 1)); L = []
    for s in (-1, 1):
        q = lambda *l: [auf(s * a, b) for a, b in l]
        L += [(q((86, 1.235), (68, 1.175), (44, 1.185)), 0.022, 0.0100), (q((34, 1.075), (48, 1.050), (66, 1.040)), 0.017, 0.0090), (q((112, 1.12), (124, 1.07), (142, 1.045)), 0.019, 0.0100)]
    fern = 1 - stufe(0.02, 0.06, np.abs(huelle(m.V, 0.16, False))); h = h + punktgrate(m.V, L) * fern + 0.0015 * fbm(Q, [6, 6, 9], 21, 1)
    tt, tk = taschen(Q); am = (y < 0.05) & (innen < .5)
    h = h + 0.0060 * stufe(-.002, .004, koller(Q)) * (innen < .5) + am * (0.0110 * stufe(.004, -.004, tt) + 0.0070 * stufe(.004, -.003, tk))
    lm = 1 - .75 * stufe(.052, .036, np.abs(x - LEISTE)) * (y < 0); h = h * (0.35 + 0.65 * stufe(0.0, 0.03, _oeffnung(Q))) * lm
    m.V = m.V + g * h[:, None]; m.H = h; m._neu(); m.mal = mal_mantel; m.ziel = 4700; m.dichte = 1.35
    return m


def kragen():
    """Riesiger hochgestellter Kragen, dick gesteppt: reicht bis an die Maske, rechts höher, links nach außen geklappt."""
    nu, nv = 150, 40; ph = np.radians(np.linspace(30, 332, nu)); v = np.linspace(0, 1, nv); PH, W = np.meshgrid(ph, v, indexing='ij'); g = np.degrees(PH)      # 0 vorn, 90 links, 270 rechts
    links, rechts = np.exp(-((g - 70) / 50) ** 2), np.exp(-((g - 292) / 46) ** 2); ende = np.minimum(PH - ph[0], ph[-1] - PH)
    hoch = .152 + .020 * rechts - .016 * links - .046 * (1 - stufe(0, .70, ende)) + .010 * np.cos(PH + np.pi) - .030 * np.exp(-((np.minimum(g, 360 - g) - 60) / 24) ** 2)      # Platz für die Filter
    kipp = .018 * W + .014 * W ** 2 + links * .040 * W ** 2.2 + .010 * rechts * W ** 2; wel = .0060 * np.sin(PH * 4 + W * 1.5 + .6) * W
    x = np.sin(PH) * (.124 + kipp + wel); y = .020 - np.cos(PH) * (.100 + kipp + wel); z = 1.450 + hoch * W - .030 * np.maximum(np.cos(PH), 0) * (1 - W) - links * .018 * W ** 3
    m = bahn(np.stack([x, y, z], -1)[:, ::-1], .024, Q=np.stack([PH * .13, W * .15, 0 * W], -1)[:, ::-1], H=wel[:, ::-1], name='kragen', art='stoff', farbe=ORANGE2, ziel=900)

    def mal(T, c):
        u, w = T.Q[:, 0], T.Q[:, 1]; i = T.innen < .5
        c = np.where(i[:, None], hexf('2c3358') * (.86 + .22 * (np.abs((u / .026 + w / .075) % 1 - .5) > .07) * (np.abs((u / .026 - w / .075) % 1 - .5) > .07))[:, None], mix(c, hexf('bf6231') + 0 * c, stufe(.02, .15, w) * .55))
        r = np.minimum(np.minimum(w, .15 - w), np.minimum(u - math.radians(30) * .13, math.radians(332) * .13 - u)); c = np.where((r < .0120)[:, None] & ~i[:, None], hexf('8f3110'), c); c = naht(c, r - .0150, u + w, 'ffc68a')
        b = np.abs(w - .088) - .011; c = np.where((~i)[:, None], band(c, T.P, np.where(b < .02, w - .088, 1.0), .0125, u), c)
        return russ(c, T.P, .42 + .3 * stufe(.05, .0, w), 4, 12)
    m.mal = mal; m.dichte = 1.7; return m


def halstuch():
    """Dunkle Flammschutzhaube, als schwere Falten um den Hals geschoben: kein nackter Hals zwischen Jacke und Maske."""
    st = [(0, .120, .100), (.30, .112, .098), (.62, .100, .094), (.86, .090, .088), (1, .078, .076)]

    def r(t, ph): w = _zwischen(st, t.ravel()).reshape(*t.shape, 2); return np.sqrt((w[..., 0] * np.sin(ph)) ** 2 + (w[..., 1] * np.cos(ph)) ** 2)
    f = lambda t, ph, L: .0085 * np.abs(np.sin((t * 3.1 + .16 * np.sin(ph + .5) + .07 * np.sin(ph * 2 + 1)) * np.pi)) ** .8 - .004
    m = glied([(0, .020, 1.455), (0, .010, 1.520), (0, -.002, 1.585)], r, nt=121, nu=120, falten=f, name='halstuch', art='stoff', farbe='2a2f4c'); grobgitter(m, 120, 121, 8, 8); m.ziel = 1
    m.mal = lambda T, c: russ(mix(c, hexf('454c70') + 0 * c, .5 * stufe(.000, .004, T.H)), T.P, .35 + 0 * T.H, 77, 14); return m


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
    m.mal = mal; m.ziel = 300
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
    m.mal = mal; m.ziel = 300
    return m


# ------------------------------------------------------------------------------------------------ Ärmel

def grobgitter(m, nu, nt, su, st):
    """Regelmäßiges leichtes Netz auf den Punkten eines Glieds: glatter Umriss statt Zacken vom Ausdünnen."""
    I = np.arange(nu * nt).reshape(nu, nt)[::su][:, ::st]; a, b = I, np.roll(I, -1, 0); q = np.stack([a[:, :-1], b[:, :-1], b[:, 1:], a[:, 1:]], -1).reshape(-1, 4); G = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    X = m.V[G]; G = G if (np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]) * m.N[G].sum(1)).sum() > 0 else G[:, ::-1]
    for v, mi in ((0, nu * nt), (-1, nu * nt + 1)):
        r = I[:, v]; k = np.stack([np.full(len(r), mi), r, np.roll(r, -1)], 1); X = m.V[k]; n = np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]).sum(0); G = np.r_[G, k if n @ (m.V[mi] - m.V[I].mean((0, 1))) > 0 else k[:, ::-1]]
    m.grobF = G; return m


def aermel(S, E, W, ende, links):
    """Ärmel von der Schulter bis 'ende' (Anteil des Unterarms, hochgeschoben). Falten: Ellbogenbeuge, Stauchung vor dem Bund."""
    S, E, W = A(*S), A(*E), A(*W)
    u, f = norm(E - S), norm(W - E); Z = E + (W - E) * ende
    la, lb = np.linalg.norm(E - S), np.linalg.norm(Z - E); tE = la / (la + lb)
    beuge = norm(f - u)                                                     # Innenseite des Ellbogens
    pts = [S + u * 0.012, S + u * la * 0.5 - beuge * 0.004, E - u * 0.045 - beuge * 0.002, E + f * 0.045 - beuge * 0.002, E + (Z - E) * 0.75, Z]
    st = [(0, .080, .080), (tE * .35, .0930, .0900), (tE * .70, .0900, .0880), (tE, .0880, .0930), (tE + (1 - tE) * .30, .0930, .0910), (tE + (1 - tE) * .62, .0940, .0900), (tE + (1 - tE) * .86, .0860, .0830), (1, .0790, .0765)]

    def r(t, ph):
        w = _zwischen(st, t.ravel()).reshape(*t.shape, 2); c = np.cos(ph)          # 0 = Beuge, 180 = Ellbogen
        leder = 0.0050 * stufe(1, .85, np.hypot((t - tE) / .11, np.arccos(np.clip(-c, -1, 1)) / .75))
        bizeps = leder + 0.006 * np.exp(-((t - tE * .55) / 0.13) ** 2) * np.maximum(c, 0) ** 1.5
        spitze = 0.012 * np.exp(-((t - tE) / 0.075) ** 2) * np.maximum(-c, 0) ** 3
        muskel = 0.009 * np.exp(-((t - tE - (1 - tE) * .38) / 0.11) ** 2) * np.maximum(np.sin(ph * (1 if links else -1)), 0) ** 1.5
        return w[..., 0] * np.abs(c) ** 1 * 0.5 + w[..., 1] * (1 - 0.5 * np.abs(c)) + bizeps + spitze + muskel
    k = 1 if links else -1                                                  # wenige große Falten
    F = [(tE - .105, 0, .030, .012, 85, .022, .0150), (tE - .005, 0, -.004, .012, 105, .020, .0170), (tE + .100, 0, -.030, .012, 85, .021, .0140),
         (tE + (1 - tE) * .66, 70, .014, 0, 130, .017, .0120), (tE + (1 - tE) * .80, 250, -.016, 0, 130, .016, .0120)]
    zug = faltenzug(F)

    def falten(t, ph, L):
        P = np.stack([np.sin(ph) * .08, np.cos(ph) * .08, -t * L], -1)
        bund = stufe(1 - .040 / L, 1 - .034 / L, t)
        h = zug(t, ph, L) * (1 - bund) * stufe(0, .10, t) + 0.0030 * fbm(P, [8, 8, 11], 31 + links, 1)
        b = np.abs((t - tB) * L); h = h * (1 - 0.75 * (b < .030)) + 0.0024 * (1 - stufe(.027, .031, b))
        return h + 0.0070 * bund - 0.004 * np.exp(-((t * L - L + .042) / .004) ** 2)
    tB = tE - .175 if links else tE - .165
    m = glied(pts, r, vorn=beuge, nt=241, nu=150, falten=falten, name='aermel', art='stoff', farbe=ORANGE); L = m.L; m.dichte = 1.1; grobgitter(m, 150, 241, 10, 10)
    # Saum nach innen umlegen: Öffnung statt Deckel
    def mal(T, c):
        Q, x, y, s = T.Q, T.Q[:, 0], T.Q[:, 1], -T.Q[:, 2]
        c = mix(c, hexf('c86a36') + 0 * c, 0.35 * (1 - stufe(0, L * .5, s)))
        w = np.arctan2(x, -y)
        c = band(c, Q, s - tB * L, 0.029, w * .08)
        c = np.where((np.abs(np.abs(w) - 1.9) * .08 < 0.0013)[:, None] & ~(np.abs(s - tB * L) < .025)[:, None], hexf('7a2c0a'), c)
        c = np.where((s > L - .040)[:, None], hexf('b9430f'), c); c = naht(c, s - L + .034, w * .08, 'ffc68a'); c = naht(c, s - L + .008, w * .08, 'ffc68a')
        fl = np.exp(-((s - tE * L) / .06) ** 2) * stufe(.3, .9, -np.cos(w)) 
        c = np.where((s < .030)[:, None], hexf('60402e'), c); c = naht(c, s - .022, w * .08, 'e8c99a')                  # Ansatz des Kollers
        if not links: c = mix(c, hexf('f2a067') + 0 * c, fl * .35)        # rechts: ausgeblichen
        e = ((s - tE * L) / .072) ** 2 + ((np.abs(np.abs(w) - np.pi)) * .08 / .056) ** 2
        c = np.where((e < 1)[:, None], hexf('60402e'), c); c = naht(c, (np.sqrt(e) - .88) * .05, w * .08 + s, 'e8c99a'); c = np.where((np.abs(np.sqrt(e) - 1) < .03)[:, None], hexf('2e1c16'), c)
        if not links:                                                  # rechts: geflickter Riss am Oberarm
            p, q = (w + 1.35) * .09, s - tE * L * .52; rd = np.maximum(np.abs(p + .2 * q) - .030, np.abs(q) - .034)
            c = np.where((rd < 0)[:, None], hexf('7a4a30'), c); c = np.where(((np.abs(rd) < .0045) & (((p + q) / .011) % 1 < .4))[:, None], hexf('f6e3b8'), c)
        if links:                                                      # links versengt
            for a, b_, rr in ((.6, tE * L - .06, .004), (1.0, tE * L - .085, .0026), (-.4, tE * L + .085, .0035)):
                c = brandloch(c, Q, (math.sin(a) * .08, -math.cos(a) * .08, -b_), rr)
        return russ(c, Q, (.34 if links else .26) + .80 * stufe(L * .62, L * .92, s), 12 if links else 13, 9)      # Ruß am Bund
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
    st = [(0, 0.1039, 0.1145, 0.1060), (tK * .25, 0.1102, 0.1187, 0.1102), (tK * .55, 0.1028, 0.1039, 0.1018), (tK * .85, 0.0912, 0.0890, 0.0912), (tK, 0.0880, 0.0848, 0.0880), (tK + (1 - tK) * .32, 0.0890, 0.1049, 0.0943), (tK + (1 - tK) * .60, 0.0975, 0.1124, 0.1028), (tK + (1 - tK) * .86, 0.1097, 0.1187, 0.1134), (1, 0.0954, 0.0996, 0.0975)]

    def r(t, ph):
        w = _zwischen(st, t.ravel()).reshape(*t.shape, 3); c, si = np.cos(ph), np.sin(ph)
        R = np.where(c > 0, w[..., 0], w[..., 1]) * c * c + w[..., 2] * si * si
        R = R + .010 * np.exp(-((t - tK * .42) / .13) ** 2) * np.maximum(np.cos(ph - au * .75), 0) ** 2           # Oberschenkelmuskel außen vorn
        return R + .007 * np.exp(-((t - tK) / .05) ** 2) * np.maximum(c, 0) ** 2 - .006 * np.exp(-((t - tK - .02) / .06) ** 2) * np.maximum(-c, 0) ** 2
    F = [(tK - .060, 180, .014, -.012, 95, .023, .0165), (tK + .045, 180, -.014, -.012, 95, .023, .0165), (tK - .145, 40 * au, .055 * au, .010, 90, .026, .0140), (.10, -65 * au, .085 * au, 0, 75, .026, .0150), (.24, 80 * au, -.055 * au, 0, 85, .028, .0120),
         (tK + (1 - tK) * .64, 30, .020, 0, 130, .026, .0100), (tK + (1 - tK) * .83, 210, -.020, 0, 135, .026, .0105)]
    zug = faltenzug(F); tB = tK + (1 - tK) * .36

    def falten(t, ph, L):
        Pp = np.stack([np.sin(ph) * .1, np.cos(ph) * .1, -t * L], -1); b = np.abs((t - tB) * L)
        return zug(t, ph, L) * (1 - .8 * (b < .027)) + .0040 * fbm(Pp, [7, 7, 9], 51 + links, 1) + .0024 * (1 - stufe(.024, .028, b))
    m = glied(pts, r, nt=265, nu=168, falten=falten, name='hosenbein', art='stoff', farbe=HOSE); L = m.L; m.dichte = .85; grobgitter(m, 168, 265, 8, 11)

    def mal(T, c):
        Q, x, y, s = T.Q, T.Q[:, 0], T.Q[:, 1], -T.Q[:, 2]; w = np.arctan2(x, -y)
        c = mix(c, hexf('434d6a') + 0 * c, .55 * np.exp(-((s - tK * L * .55) / .10) ** 2) * stufe(.2, 1, np.cos(w)))
        c = mix(c, hexf('242b47') + 0 * c, stufe(tK * L, L, s) * .5)
        for a in (1.75, -1.4):
            c = np.where((np.abs(w - a) * .09 < .0014)[:, None], hexf('1a2038'), c); c = naht(c, (w - a) * .09 - .006, s, '6f7896'); c = naht(c, (w - a) * .09 + .006, s, '6f7896')
        c = band(c, Q, s - tB * L, .029, w * .09)
        c = mix(c, hexf('6a7490') + 0 * c, .28 * np.exp(-((s - tK * L) / .05) ** 2) * stufe(.5, 1, np.cos(w)))       # Knie ausgeblichen
        ab = np.exp(-((s - tK * L) / .065) ** 2) * stufe(.55, .95, np.cos(w))                          # Knie durchgescheuert
        c = mix(c, hexf('8b8a92') + 0 * c, ab * stufe(-.05, .3, fbm(Q * [1, 1, 3.5], 45, 82 + links, 3)) * .85)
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
    m.mal = mal; m.ziel = 850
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
    for m in T:
        m.V = m.V * [1.17, 1.13, 1.06]; m._neu()                                                            # Fuß drehen und unter den Knöchel stellen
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


def aufnaeher(p, n, hoch, gr=.043, bieg=4.0):
    """Abzeichen der Fire Station 9: Schild mit Flamme und großer 9."""
    from helden_funke_kopf import polyfeld
    n = norm(A(*n)); h = norm(A(*hoch) - n * (A(*hoch) @ n)); R = np.array([np.cross(h, n), h, n]); k = gr / .043; U = np.array([(0, .056), (.018, .050), (.036, .054), (.043, .030), (.040, -.012), (.024, -.040), (0, -.056), (-.024, -.040), (-.040, -.012), (-.043, .030), (-.036, .054), (-.018, .050)]) * k
    lo = lambda P: (P - p) @ R.T; m = feld(lambda P: (lambda q: smax(polyfeld(q[:, :2], U), np.abs(q[:, 2] + bieg * q[:, 0] ** 2) - .0042, .0022))(lo(P)), p - .075 * k, p + .075 * k, .0021, True, name='aufnaeher', art='stoff', farbe='18224a', ziel=150, dichte=2.6)

    def mal(T, c):
        q = lo(T.Q) / k; x, y = q[:, 0], q[:, 1]; r = polyfeld(q[:, :2], U / k); r = np.where(q[:, 2] + bieg * k * x * x < -.002, -.02, r)
        fl = np.abs(x + .004 * np.sin(y * 170)) - np.interp(y, [-.030, -.016, .004, .018, .030], [.012, .021, .015, .007, 0]); c = np.where(((fl < 0) & (y > -.030))[:, None], hexf('e8541a'), c); c = np.where(((fl < -.006) & (y > -.026) & (y < .018))[:, None], hexf('ffb12e'), c)
        c = mix(c, hexf('18224a') + 0 * c, text('9', x - .0012, y + .006, .046)); c = mix(c, hexf('fff0c8') + 0 * c, text('9', x, y + .0045, .042)); c = mix(c, hexf('fff0c8') + 0 * c, text('FIRE STATION', x, y - .0375, .0066))
        return russ(np.where((r > -.0052)[:, None], hexf('d9a53e'), c), T.Q, .25 + 0 * x, 75, 30)
    m.mal = mal; return m
