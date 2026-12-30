"""Funkes Atemschutzmaske, sein wichtigstes Erkennungszeichen: kantige dunkle Schale über Nase, Mund und Kiefer, Keilschnauze mit
Mittelplatte, je drei Glutschlitze im Winkel (eigenes Teil "glut_maske"), zwei sechseckige Filter, Rippenschlauch zur linken Schulter.
Gebaut im Rahmen des Kopfes (Augenmitte = Ursprung, Blick nach −y), sitzt über eine Gummidichtung genau auf dem Gesichtsfeld."""
import numpy as np
from funke_form import (A, norm, stufe, smin, smax, kapsel, kette, polyeder, quaderf, feld, bahn, kurve, glied, rahmen, fbm)
from funke_malen import hexf, mix
from funke_koerper import russ
import helden_funke_kopf as KO

SCHWARZ, PLATTE, ORANGE = '1f1e2a', '2a2937', 'f0701e'
beid = lambda pts: [(s * x, y, z) for x, y, z in pts for s in (-1, 1)]
spiegel = lambda P: np.c_[np.abs(P[:, 0]), P[:, 1:]]

# Schale: Nasenrücken, Schnauze, Kinnkiel, Jochbein, Kieferwinkel
SCHALE = beid([(.013, -.118, -.010), (.017, -.147, -.040), (.020, -.153, -.074), (.021, -.134, -.122), (.018, -.100, -.143), (.050, -.103, -.030), (.0800, -.050, -.016), (.0885, -.006, -.026),
               (.0890, .004, -.060), (.0740, .000, -.104), (.0400, -.034, -.140), (.0560, -.112, -.075), (.050, -.098, -.118)])
RUECKEN = beid([(.0085, -.121, -.004), (.0165, -.157, -.038), (.0215, -.167, -.070), (.0170, -.160, -.092), (.0100, -.100, -.020), (.0100, -.110, -.092)])       # Mittelplatte: Keil mit Bug
KINN = beid([(.0140, -.1600, -.0960), (.0260, -.1440, -.1010), (.0270, -.1350, -.1270), (.0170, -.1160, -.1500), (.0100, -.100, -.100)])                             # Kinnstück mit Ausatemventil
WANGE = [(.0560, -.1080, -.0270), (.0790, -.0620, -.0170), (.0905, -.0220, -.0240), (.0925, -.0160, -.0560), (.0800, -.0480, -.0520), (.0640, -.0900, -.0480), (.050, -.050, -.040)]       # Jochbeinplatte
F_D = norm(A(.78, -.56, -.28)); F_O = A(.0600, -.0800, -.0820)                       # Filterachse und Fuß (links; rechts gespiegelt)
F_R = rahmen(F_D, (.1, 0, 1)); F_L = .044
PORT = A(.0060, -.1330, -.1360)                                                         # Schlauchanschluss unterm Kinn


def schlitz(P, i):
    """Abstand zum i-ten Glutschlitz: drei parallele Kiemen, die von der Mittelplatte schräg nach außen oben laufen."""
    a = A(.0275, -.1500, -.0660 - .0150 * i); b = A(.0510 - .003 * i, -.1100, -.0540 - .0150 * i); d = norm(b - a); n = norm(np.cross(d, A(-.55, .83, 0))); t = np.cross(n, d); q = P - (a + b) / 2
    return np.maximum(np.maximum(np.maximum(np.abs(q @ d) - np.linalg.norm(b - a) / 2, np.abs(q @ n) - .0024 + .075 * (q @ d)), np.abs(q @ t) - .013), P[:, 2] - a[2] - .009 - (P[:, 0] - a[0]) * .5)


def schale(P):
    p = spiegel(P); d = polyeder(p, SCHALE, .005)
    aug = polyeder(p, [(.012, -.20, .012), (.020, -.20, -.0150), (.040, -.20, -.0250), (.058, -.20, -.0190), (.072, -.20, .012), (.014, -.05, .012), (.022, -.05, -.0120), (.040, -.05, -.0200), (.058, -.05, -.0150), (.072, -.05, .012)], .004)
    d = smax(d, -aug, .004)                                                               # Ausschnitt unter dem Auge
    r = polyeder(p, RUECKEN, .0035); d = smax(d, -(r - .0022), .0015)                      # Fuge um die Mittelplatte
    k = polyeder(p, KINN, .0035); d = smax(d, -(k - .0020), .0015)
    s = np.minimum.reduce([schlitz(p, i) for i in range(3)])
    d = smax(d, -np.maximum(s, -d - .0100), .0022)
    d = smax(d, -np.maximum(np.linalg.norm(np.cross(p - F_O, F_D), axis=1) - .0290, .002 - (p - F_O) @ F_D), .003)      # ebener Sitz des Filters
    # Flanke: Plattenstoß hinter dem Filter, zwei Schrauben
    n = norm(A(.10, 1, .28)); f = np.abs((p - A(.085, -.040, -.060)) @ n) - .0010; d = smax(d, -np.maximum(np.maximum(f, .060 - p[:, 0]), -d - .0022), .0010)
    for c in ((.0890, -.0180, -.0720), (.0800, -.0150, -.0950)): d = np.minimum(d, smax(np.linalg.norm(p - _aufschale(c), axis=1) - .0052, np.abs(d) - .0016, .0008))
    return d


def _aufschale(c):
    c = A(*c)
    for _ in range(8):
        e = .001; h = lambda q: polyeder(q[None], SCHALE, .005)[0]; g = A(*[(h(c + e * k) - h(c - e * k)) / (2 * e) for k in np.eye(3)]); c = c - h(c) * g / max(g @ g, .3)
    return c


def innenraum(P):
    """Hohlraum: alles, was näher als 3 mm am Gesicht liegt, bleibt frei."""
    return KO.gesichtsfeld(P) - .0030


def filterfeld(P):
    q = (spiegel(P) - F_O) @ F_R.T; h = q[:, 0]; w = np.arctan2(q[:, 2], q[:, 1]); r = np.hypot(q[:, 1], q[:, 2])
    six = np.max([np.abs(q[:, 1] * np.cos(a) + q[:, 2] * np.sin(a)) for a in np.radians((30, 90, 150))], axis=0)     # Sechskant
    d = smax(six - .0268 + .10 * np.clip(h - .026, 0, .02), np.abs(h - F_L * .5 - .002) - F_L * .5, .0045)
    d = smax(d, -np.maximum(np.abs(h - .0110) - .0018, .0225 - six), .0012)                # Nut hinter dem Ring
    d = smax(d, -np.maximum(np.abs(six - .0165) - .0014, .0400 - h), .0012)                # Deckel
    for a in (0, 1, 2):                                                                    # drei Kerben im Deckel
        u = q[:, 1] * np.cos(a * np.pi / 3 + .5) + q[:, 2] * np.sin(a * np.pi / 3 + .5); v = -q[:, 1] * np.sin(a * np.pi / 3 + .5) + q[:, 2] * np.cos(a * np.pi / 3 + .5)
        d = smax(d, -np.maximum(np.maximum(np.abs(v) - .0015, np.abs(u) - .0125), .0425 - h), .0010)
    return smin(d, smax(r - .0215, np.abs(h) - .010, .002), .002)


def _lack(T, c, saat=0, hell='8d8ba3', grund='55536a'):
    """Abgeplatzter Lack an Kanten und Stößen, darunter Grundierung und blankes Metall."""
    n = fbm(T.Q, 95, 21 + saat, 3) + .5 * fbm(T.Q, 330, 5 + saat, 2); k = stufe(90, 420, T.K); a = stufe(.42, .50, n + .50 * k - .08); b = stufe(.66, .71, n + .50 * k - .08)
    return mix(mix(c, hexf(grund) + 0 * c, a * .9), hexf(hell) + 0 * c, b)


def mal_schale(T, c):
    Q = T.Q; p = spiegel(Q); z = Q[:, 2]
    c = mix(c, hexf('3b3a50') + 0 * c, stufe(-.065, -.015, z) * .55); c = mix(c, hexf('161420') + 0 * c, stufe(-.085, -.140, z) * .7)
    s = np.minimum.reduce([schlitz(p, i) for i in range(3)]); c = mix(c, hexf('8a3417') + 0 * c, np.exp(-np.maximum(s, 0) / .0035) * .55 * (Q[:, 1] < -.08))      # angelaufene Hitzeränder
    return c


def nach_schale(T, c):
    Q = T.Q; z = Q[:, 2]; return russ(_lack(T, c), Q, .55 * stufe(-.075, -.13, z) + .30 * (np.abs(Q[:, 0]) > .05), 31, 26)


def nach_ruecken(T, c):
    Q = T.Q; x, y, z = Q.T
    v = z + .9 * np.abs(x); st = (v < -.0400) & (v > -.0465) | (v < -.0520) & (v > -.0570)
    rau = fbm(Q, 260, 8, 3) > -.42; c = np.where((st & rau & (T.N0[:, 1] < -.2))[:, None], hexf(ORANGE) * (.86 + .14 * fbm(Q, 300, 4, 2))[:, None], c)      # zwei von Hand gemalte Winkel
    return russ(_lack(T, c, 7), Q, .5 * stufe(-.07, -.11, z), 32, 30)


def nach_filter(T, c):
    q = (spiegel(T.Q) - F_O) @ F_R.T; h = q[:, 0]; c = np.where(((h > .0150) & (h < .0262))[:, None], hexf(ORANGE) * (.80 + .20 * stufe(-.02, .02, q[:, 2]) + .10 * fbm(T.Q, 200, 4, 2))[:, None], c)
    return russ(_lack(T, c, 3), T.Q, .55 + 0 * h, 33, 34)


def auf_kopf(p, ab):
    """Punkt auf die Haut ziehen, mit Abstand (Gurte)."""
    p = np.array(p, float); e = .002
    for _ in range(12):
        g = np.array([(KO.gesichtsfeld(p + e * k) - KO.gesichtsfeld(p - e * k)) / (2 * e) for k in np.eye(3)]).T; p = p - ((KO.gesichtsfeld(p) - ab)[:, None] * g / np.maximum((g * g).sum(1, keepdims=True), .3)) * .8
    return p, norm(g)


def gurt(pts, br=.0165, ab=.0105, name='maskengurt', n=46, **kw):
    C = kurve(pts, n); C, N = auf_kopf(C, ab)
    for _ in range(4): C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4
    t = norm(np.gradient(C, axis=0)); q = norm(np.cross(t, N)); v = np.linspace(-br / 2, br / 2, 7); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]
    m = bahn(C[:, None] + q[:, None] * v[None, :, None], .0036, Q=np.stack([*np.meshgrid(L, v, indexing='ij'), np.zeros((n, 7))], -1), name=name, art='gummi', farbe='1b1923', ziel=100, **kw)

    def mal(T, c):
        u, w = T.Q[:, 0], T.Q[:, 1]; c = np.where((np.abs(np.abs(w) - br * .28) < .0009)[:, None], hexf('5a5468'), c)
        return np.where(((np.abs((u / .0125) % 1 - .5) < .10) & (np.abs(w) < br * .16))[:, None], hexf('0f0d16'), c)
    m.mal = mal; return m, C, N, q


def schnalle(c, n, q, gr=(.0230, .0200, .0060)):
    R = np.array([np.cross(q, n), q, n]); f = lambda P: np.maximum(quaderf(P, c + n * .0030, gr, .0022, R), -quaderf(P, c + n * .003, (gr[0] * .42, gr[1] * .62, .03), .001, R))
    m = feld(f, c - .02, c + .02, .0012, True, name='schnalle', art='metall', farbe='8f8b99', ziel=90); m.mal = lambda T, k: _lack(T, k, 5, 'c9c5d0'); return m


def maske(ziel=None, richtung=(0, .2, -1)):
    """-> (Teile der Maske, Glutstreifen). ziel: Kupplung an der Schulter im Rahmen des Kopfes."""
    lo, hi = (-.112, -.180, -.165), (.112, .020, .014); T = []
    m = feld(lambda P: smax(schale(P), -innenraum(P), .001), lo, hi, .00125, True, name='maske', art='kunst', farbe=PLATTE, dichte=1.9, ziel=1500, mal=mal_schale); m.nach = nach_schale; T.append(m)
    def dicht(P): p = spiegel(P); return smax(smax(KO.gesichtsfeld(P) - .0062, -(KO.gesichtsfeld(P) - .0004), .001), polyeder(p, SCHALE, .008, .0065), .003)
    aug = lambda P: polyeder(spiegel(P), [(.012, -.20, .018), (.022, -.20, -.0105), (.040, -.20, -.0205), (.056, -.20, -.0145), (.070, -.20, .018), (.016, -.05, .018), (.024, -.05, -.0080), (.040, -.05, -.0155), (.056, -.05, -.0105), (.070, -.05, .018)], .004)
    d = feld(lambda P: smax(dicht(P), -aug(P), .003), lo, (.112, .030, .014), .0016, True, name='dichtung', art='gummi', farbe='15131d', ziel=260); T.append(d)
    r = feld(lambda P: polyeder(spiegel(P), RUECKEN, .0035), (-.03, -.18, -.10), (.03, -.095, .002), .0011, True, name='ruecken', art='kunst', farbe=PLATTE, dichte=2.0, ziel=130); r.nach = nach_ruecken; T.append(r)

    def kinn(P):
        d = polyeder(spiegel(P), KINN, .0035); q = P - A(0, -.1500, -.1130); u, v = q[:, 0], q[:, 2] * .94 - q[:, 1] * .3
        return smax(d, -np.maximum(np.maximum(np.abs((v / .0062) % 1 - .5) * .0062 - .0013, np.abs(u) - .0150 + .4 * np.abs(v)), np.maximum(np.abs(v) - .0110, -d - .0030)), .0008)       # Ausatemgitter
    k = feld(kinn, (-.035, -.17, -.158), (.035, -.09, -.09), .0011, True, name='kinnstueck', art='metall', farbe='3a3846', dichte=2.0, ziel=260); k.nach = lambda T_, c: russ(_lack(T_, c, 9, '8d8ba3', '55536a'), T_.Q, .4 + 0 * T_.Q[:, 0], 35, 30); T.append(k)
    w = feld(lambda P: smax(polyeder(spiegel(P), WANGE, .0032), -innenraum(P), .001), (-.10, -.12, -.066), (.10, -.005, -.006), .0012, True, name='wangenplatte', art='kunst', farbe='353446', dichte=1.9, ziel=180)
    w.nach = lambda T_, c: russ(_lack(T_, np.where((np.abs((spiegel(T_.Q) - A(.0885, -.030, -.026)) @ norm(A(.2, .75, .62))) < .0040)[:, None], hexf(ORANGE), c), 11), T_.Q, .25 + 0 * T_.Q[:, 0], 36, 28); T.append(w)
    f = feld(filterfeld, (-.135, -.150, -.135), (.135, -.045, -.030), .00115, True, name='filter', art='kunst', farbe=SCHWARZ, dichte=1.9, ziel=680); f.nach = nach_filter; T.append(f)
    # Gurte: oben über das Ohr, unten in den Nacken; Schnallen am Ansatz
    for s in (-1, 1):
        for pts, i in (([(s * .086, -.020, -.030), (s * .092, .020, .012), (s * .088, .060, .038), (s * .060, .100, .044), (0, .122, .046)], 6), ([(s * .082, -.012, -.074), (s * .080, .030, -.082), (s * .062, .070, -.082), (0, .094, -.080)], 6)):
            g, C, N, q = gurt(pts); T += [g, schnalle(C[i], N[i], q[i])]
    # Anschluss und Rippenschlauch
    zi = A(.175, -.030, -.255) if ziel is None else A(*ziel); ri = norm(A(*richtung)); ax = norm(A(.10, -.62, -.78))
    T.append(feld(lambda P: np.minimum(smax(smax(np.linalg.norm(np.cross(P - PORT, ax), axis=1) - .0205, np.abs((P - PORT) @ ax - .006) - .013, .003), -np.maximum(np.abs((P - PORT) @ ax - .008) - .0012, .0178 - np.linalg.norm(np.cross(P - PORT, ax), axis=1)), .001), 1), PORT - .035, PORT + .035, .0013, True, name='anschluss', art='metall', farbe='e8651c', ziel=170))
    T[-1].nach = lambda T_, c: russ(_lack(T_, c, 13, 'c9c5d0', '6a3a24'), T_.Q, .4 + 0 * T_.Q[:, 0], 37, 30)
    a = PORT + ax * .010; e = zi - ri * .004; C = kurve([a, a + ax * .030, a * .55 + zi * .45 + A(.004, -.050, -.052), zi + ri * -.045 + A(0, -.012, .002), e], 130)
    T.append(schlauch(C)); G = [feld(lambda P, a=a: glut(P, *a), (-.066, -.17, -.118), (.066, -.085, -.035), .0008, True, name='glut', art='leucht', farbe=f, ziel=z) for f, a, z in (('8f1f08', (0, 1.2, .0062), 72), ('e8541a', (.0007, .72, .0056), 60), ('ffb640', (.0014, .36, .0050), 48))]; T[-1].mal = mal_schlauch
    return T, G


def glut(P, eng=0.0, bis=1.0, tief=.0050):
    """Glut im Schlitz; eng: schmaler, bis: Anteil der Länge ab der Mittelplatte. Drei Lagen ergeben den Verlauf."""
    p = spiegel(P); x = .0285 + (.0510 - .0285) * bis
    return smax(smax(np.minimum.reduce([schlitz(p, i) for i in range(3)]) - .0006 + eng, polyeder(p, SCHALE, .005, -tief), .001), np.maximum(.0195 + eng - p[:, 0], (p[:, 0] - x) * .7), .0005)


def schlauch(C, r=.0118, rippe=.0105, ziel=560):
    """Faltenschlauch: grob trägt das Netz die Biegung, die Rippen stehen im Profil."""
    L = np.linalg.norm(np.diff(C, axis=0), axis=1).sum(); n = int(round(L / rippe)); nt = n * 8 + 1; welle = lambda t: .0030 * (np.abs(np.sin(np.pi * n * t)) ** .7 - .6)
    m = glied(C[::6], lambda t, ph: r + 0 * t, vorn=(.3, -1, .2), nt=nt, nu=24, falten=lambda t, ph, L_: welle(t), name='atemschlauch', art='gummi', farbe='22202c', ziel=ziel)
    I = np.arange(24 * nt).reshape(24, nt)[::3][:, ::4]; a, b = I, np.roll(I, -1, 0); q = np.stack([a[:, :-1], b[:, :-1], b[:, 1:], a[:, 1:]], -1).reshape(-1, 4); G = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    X = m.V[G]; o = (np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]) * m.N[G].sum(1)).sum(); m.grobF = G if o > 0 else G[:, ::-1]
    return m


def mal_schlauch(T, c):
    return russ(mix(c, hexf('5a5770') + 0 * c, stufe(.0000, .0012, T.H) * .7) * (1 - .45 * stufe(-.0002, -.0013, T.H))[:, None], T.Q, .3 + 0 * T.H, 38, 30)
