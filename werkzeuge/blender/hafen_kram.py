"""Hafen II, Kleinkram: Poller, Klampe, Seilrolle, Leiter, Hafenlaterne, Rettungsring, Fischkisten, Frachtkisten, Netzhaufen,
Reusen, Bojen, Dalben. Boden z = 0 (Deck-Dinge: auf dem Deck; Wasser-Dinge: Wasserlinie), Vorderseite -y."""
import math, random
from gemeinsam import mat, kugel, fuege
from strasse_hilfe import PI, ROT, T, fein, kasten, dreh, setze, rohr, kanten, netz
from hafen_teile import torus, holz, matt, EISEN, ROT_, WEISS

GELB, TUERKIS, BLAU, ORANGE, SEIL, MESSING = 'f2b632', '1f7a80', '2f6fb8', 'ee7a26', 'd6b98a', 'd9a640'
SCHWARZ = '26292e'


def poller(kopf=GELB):
    """Gusseiserner Poller: Fußplatte mit Bolzen, taillierter Körper, breiter Kopf in Signalfarbe."""
    n = fein(10, 20)
    t = [kasten((0.56, 0.56, 0.07), (0, 0, 0.035), matt(SCHWARZ), 0.02),
         dreh([(0.2, 0.06), (0.2, 0.12), (0.155, 0.2), (0.14, 0.36), (0.16, 0.44)], matt(SCHWARZ), n, deckel=False),
         dreh([(0.16, 0.44), (0.245, 0.5), (0.25, 0.58), (0.2, 0.63), (0.0, 0.65)], matt(kopf), n, deckel='o')]
    for sx in (-1, 1):
        for sy in (-1, 1):
            t.append(dreh([(0.03, 0.07), (0.03, 0.09), (0.0, 0.1)], matt(EISEN), 6, (sx * 0.2, sy * 0.2, 0), deckel=False))
    return fuege('poller', t)


def poller_rot():
    o = poller(ROT_); o.name = o.data.name = 'poller_rot'
    return o


def klampe():
    """Hornklampe 0.6 m (entlang x): Sockel, zwei Hörner."""
    t = [kasten((0.22, 0.16, 0.08), (0, 0, 0.04), matt(SCHWARZ), 0.02)]
    t.append(rohr([(-0.3, 0, 0.13), (-0.15, 0, 0.16), (0, 0, 0.16), (0.15, 0, 0.16), (0.3, 0, 0.13)], 0.045, matt(SCHWARZ), ecken=fein(6, 10)))
    for sx in (-1, 1):
        t.append(dreh([(0.06, 0.05), (0.045, 0.15)], matt(SCHWARZ), 6, (sx * 0.08, 0, 0), deckel=False))
    return fuege('klampe', t)


def seilrolle():
    """Aufgeschossenes Tau: drei liegende Ringe, ein loses Ende."""
    t = []
    for k, (R, z) in enumerate(((0.36, 0.045), (0.32, 0.12), (0.27, 0.19))):
        t.append(setze(torus(R, 0.05, matt(('d6b98a', 'c8aa78', 'd6b98a')[k]), fein(12, 24), fein(5, 8)), ROT(PI / 2, 'X'), T(0, 0, z)))
    t.append(rohr([(0.3, -0.1, 0.2), (0.45, -0.35, 0.08), (0.55, -0.62, 0.05)], 0.045, matt(SEIL), ecken=5))
    return fuege('seilrolle', t)


def leiter():
    """Stahlleiter an der Stegkante (Kante bei y = 0, Wasser bei -y): Haltebügel über dem Deck, gelb."""
    G = matt(GELB); t = []
    for sx in (-1, 1):
        x = sx * 0.24
        t.append(rohr([(x, 0.35, 0.4), (x, 0.35, 1.25), (x, 0.0, 1.38), (x, -0.16, 1.15), (x, -0.16, -0.5)], 0.035, G, ecken=fein(6, 10)))
    for k in range(5):
        z = 0.25 - k * 0.3 + 0.6
        t.append(rohr([(-0.24, -0.16, z), (0.24, -0.16, z)], 0.025, G, ecken=6))
    t.append(kasten((0.62, 0.1, 0.06), (0, 0.35, 0.43), matt(SCHWARZ), 0.015))
    return fuege('leiter', t)


def laterne_hafen():
    """Hafenlaterne 4.6 m: achteckiger Sockel, kannelierter Schaft, Krone mit Kranz, Laterne mit Glas (leucht),
    darunter ein kurzer Arm mit Rettungsring-Haken. Türkis mit Messing."""
    n = fein(8, 16); P, Mz = matt('1d5a60'), matt(MESSING)
    t = [dreh([(0.36, 0.0), (0.36, 0.2), (0.3, 0.28), (0.3, 0.5), (0.2, 0.62), (0.16, 0.72)], P, 8, phase=PI / 8),
         dreh([(0.13, 0.72), (0.1, 3.6), (0.13, 3.68)], P, n, stern=0.1, deckel=False),
         dreh([(0.15, 0.7), (0.15, 0.82)], Mz, n, deckel=False),
         dreh([(0.13, 3.66), (0.2, 3.74), (0.2, 3.82), (0.12, 3.86)], Mz, n),
         dreh([(0.1, 3.86), (0.24, 3.9), (0.24, 3.94)], P, 6, phase=0)]
    # Laterne: Boden, Glas, Stäbe, Dach mit Spitze
    t.append(dreh([(0.08, 3.9), (0.2, 3.97)], P, 6, phase=0, deckel=False))
    t.append(dreh([(0.19, 3.96), (0.23, 4.36), (0.0, 4.36)], mat('leucht', 'ffd890'), 6, phase=0, deckel='u'))
    for k in range(6):
        a = 2 * PI * k / 6
        t.append(kasten((0.04, 0.04, 0.44), (0.225 * math.cos(a), 0.225 * math.sin(a), 4.16), P, 0.0))
    t.append(dreh([(0.3, 4.34), (0.31, 4.4), (0.12, 4.58), (0.05, 4.62)], P, 6, phase=0))
    t.append(dreh([(0.05, 4.6), (0.07, 4.66), (0.0, 4.76)], Mz, n))
    for k in range(2):   # Zierbügel unter der Laterne
        t.append(setze(rohr([(0.0, 0.0, 3.4), (0.22, 0.0, 3.62), (0.24, 0.0, 3.92)], 0.022, P, ecken=5), ROT(PI * k)))
    return fuege('laterne_hafen', t)


def rettungsring():
    """Ständer mit Rettungsring (rot-weiß geviertelt), Ring schaut nach -y. 1.5 m."""
    P = matt('1d5a60'); t = [kasten((0.1, 0.1, 1.45), (0, 0.06, 0.725), P, 0.02), kasten((0.3, 0.3, 0.05), (0, 0.06, 0.025), P, 0.015),
                             kasten((0.62, 0.05, 0.7), (0, 0.0, 1.05), matt(WEISS), 0.02), kasten((0.66, 0.06, 0.08), (0, 0.0, 1.42), P, 0.015)]
    R, r = 0.26, 0.062
    for k in range(4):   # Viertel einzeln, abwechselnd rot und weiß
        n, m = fein(4, 8), fein(5, 8)
        v, f = [], []
        for i in range(n + 1):
            a = PI / 4 + k * PI / 2 + (PI / 2) * i / n
            for j in range(m):
                b = 2 * PI * j / m; rr = R + r * math.cos(b)
                v.append((rr * math.cos(a), -0.09 + r * math.sin(b) * 1.2, 1.04 + rr * math.sin(a)))
        for i in range(n):
            for j in range(m):
                f.append((i * m + j, (i + 1) * m + j, (i + 1) * m + (j + 1) % m, i * m + (j + 1) % m))
        t.append(kanten(netz(v, f, matt(ROT_ if k % 2 == 0 else WEISS)), 80))
    t.append(rohr([(-0.26, -0.16, 1.04), (0.0, -0.17, 0.8), (0.26, -0.16, 1.04)], 0.014, matt(SEIL), ecken=4))
    return fuege('rettungsring', t)


def fischkiste(gr, ort, farbe, dreh_=0.0, voll=False, rnd=None):
    """Offene Kunststoffkiste mit Griffloch-Rand; voll: Eis und ein paar Fische."""
    bx, by, bz = gr; F = matt(farbe); t = []
    t.append(kasten((bx, by, 0.04), (0, 0, 0.02), F, 0.0))
    for s in (-1, 1):
        t.append(kasten((bx, 0.04, bz), (0, s * (by / 2 - 0.02), bz / 2), F, 0.012))
        t.append(kasten((0.04, by - 0.06, bz), (s * (bx / 2 - 0.02), 0, bz / 2), F, 0.0))
        t.append(kasten((0.05, 0.16, 0.05), (s * (bx / 2 - 0.005), 0, bz - 0.07), matt('1c1e22'), 0.0))
    if voll:
        t.append(kasten((bx - 0.08, by - 0.08, 0.04), (0, 0, bz - 0.1), matt('e8f2f6'), 0.01))
        for k in range(4):
            x = -bx / 2 + 0.16 + k * (bx - 0.3) / 3
            o = kugel('f', 1.0, (0, 0, 0), matt(('b8c4cc', '9fb0ba')[k % 2]), fein(1, 2), (0.2, 0.06, 0.04))
            t.append(setze(o, ROT(rnd.uniform(-0.5, 0.5)), T(x, rnd.uniform(-0.08, 0.08), bz - 0.06)))
    for o in t:
        setze(o, ROT(dreh_), T(*ort))
    return t


def fischkisten():
    """Stapel Fischkisten in Blau, Orange und Türkis, oben eine volle. ~1.6 x 0.9 x 1.0."""
    rnd = random.Random(3); t = []
    gr = (0.8, 0.52, 0.3)
    for k, (x, y, z, f, d) in enumerate(((-0.42, 0, 0, BLAU, 0.0), (0.42, 0.02, 0, ORANGE, 0.03), (-0.4, 0.01, 0.3, ORANGE, -0.05),
                                         (0.44, 0.0, 0.3, TUERKIS, 0.02), (-0.38, 0.0, 0.6, BLAU, 0.08))):
        t += fischkiste(gr, (x, y, z), f, d, voll=(k == 4), rnd=rnd)
    t += fischkiste(gr, (0.3, -0.62, 0), TUERKIS, 0.25, voll=True, rnd=rnd)
    return fuege('fischkisten', t)


def kiste(gr, ort, farbe, leiste, dreh_=0.0):
    """Frachtkiste: Kern, drei umlaufende Leisten, Diagonalstrebe auf beiden Langseiten."""
    bx, by, bz = gr
    t = [kasten(gr, (0, 0, bz / 2), farbe, 0.015)]
    for z in (0.045, bz / 2, bz - 0.045):
        t.append(kasten((bx + 0.03, by + 0.03, 0.07), (0, 0, z), leiste, 0.0))
    w = math.atan2(bz - 0.14, bx - 0.12)
    for s in (-1, 1):
        t.append(kasten((math.hypot(bx - 0.12, bz - 0.14), 0.025, 0.07), (0, s * (by / 2 + 0.012), bz / 2), leiste, 0.0, (0, s * w, 0)))
    for o in t:
        setze(o, ROT(dreh_), T(*ort))
    return t


def kisten():
    """Frachtkisten: große Holzkiste, darauf eine türkis gestrichene, daneben eine kleine und ein rotes Fass. ~1.9 x 0.9 x 1.1."""
    hell, dunkel = holz('c79461'), holz('7d5636')
    t = kiste((1.0, 0.72, 0.62), (-0.3, 0, 0), hell, dunkel, 0.02)
    t += kiste((0.72, 0.56, 0.48), (-0.34, 0.02, 0.62), matt(TUERKIS), holz('b98450'), -0.12)
    t += kiste((0.62, 0.52, 0.44), (0.58, -0.08, 0), holz('b07a48'), dunkel, 0.18)
    n = fein(10, 16)
    t.append(dreh([(0.0, 0.0), (0.24, 0.0), (0.28, 0.2), (0.29, 0.34), (0.28, 0.48), (0.24, 0.68), (0.0, 0.68)], matt(ROT_), n, (0.62, 0.36, 0)))
    for z in (0.12, 0.56):
        t.append(dreh([(0.275, z - 0.025), (0.285, z + 0.025)], matt(SCHWARZ), n, (0.62, 0.36, 0), deckel=False))
    return fuege('kisten', t)


def netzhaufen():
    """Haufen grünes Fischernetz mit orangen Schwimmern und einem Taurest. ~1.8 x 1.2 x 0.5."""
    rnd = random.Random(9); t = []
    o = kugel('n', 1.0, (0, 0, 0), matt('3c6e58'), fein(2, 3))
    for v in o.data.vertices:
        x, y, z = v.co; f = 1 + rnd.uniform(-0.12, 0.12)
        v.co = (x * 0.9 * f, y * 0.6 * f, max(0.0, max(z, -0.15) * 0.42 * f + 0.06))
    t.append(kanten(o, 25))
    for k in range(7):
        a = rnd.uniform(0, 2 * PI); rr = rnd.uniform(0.3, 0.8)
        x, y = rr * math.cos(a), rr * math.sin(a) * 0.65
        z = 0.06 + 0.42 * math.sqrt(max(0.0, 1 - (x / 0.9) ** 2 - (y / 0.6) ** 2))
        t.append(kugel('s', 1.0, (x, y, z), matt(ORANGE), 1, (0.09, 0.09, 0.07)))
    t.append(rohr([(0.7, -0.3, 0.1), (1.0, -0.5, 0.04), (1.25, -0.4, 0.04)], 0.035, matt(SEIL), ecken=5))
    return fuege('netzhaufen', t)


def reuse(ort, dreh_=0.0):
    """Hummerkorb 0.8 x 0.5: Holzboden, drei Bügel, Längslatten, dunkles Netz innen."""
    t = [kasten((0.8, 0.5, 0.05), (0, 0, 0.025), holz('8a6440'), 0.01)]
    o = kugel('i', 1.0, (0, 0, 0), matt('2f4a3c'), 1, (0.36, 0.2, 0.3))
    for v in o.data.vertices:
        v.co.z = max(v.co.z, 0.0)
    t.append(setze(o, T(0, 0, 0.05)))
    for x in (-0.35, 0.0, 0.35):
        t.append(rohr([(x, 0.24 * math.cos(a), 0.05 + 0.32 * math.sin(a)) for a in [PI * i / 6 for i in range(7)]], 0.02, holz('b98450'), (1, 0, 0), ecken=4))
    for a in (PI / 6, PI / 2, 5 * PI / 6):
        y, z = 0.25 * math.cos(a), 0.05 + 0.33 * math.sin(a)
        t.append(kasten((0.78, 0.04, 0.025), (0, y, z), holz('c79461'), 0.0))
    for o in t:
        setze(o, ROT(dreh_), T(*ort))
    return t


def reusen():
    t = reuse((-0.44, 0, 0), 0.05) + reuse((0.44, 0.03, 0), -0.04) + reuse((0.0, 0.0, 0.37), 0.2)
    t.append(kugel('b', 0.14, (0.0, 0.0, 0.85), matt(ROT_), 1, (1, 1, 1.15)))
    t.append(rohr([(0.0, 0.0, 0.72), (0.05, 0.08, 0.6), (0.2, 0.15, 0.4)], 0.015, matt(SEIL), ecken=4))
    return fuege('reusen', t)


def boje(farbe=ROT_, name='boje'):
    """Festmachboje: schwimmende Tonne (halb im Wasser) mit weißem Band und Ring oben."""
    n = fein(10, 20)
    t = [dreh([(0.0, -0.3), (0.42, -0.25), (0.5, 0.0), (0.5, 0.18), (0.44, 0.32), (0.2, 0.4), (0.0, 0.41)], matt(farbe), n),
         dreh([(0.505, 0.04), (0.505, 0.14)], matt(WEISS), n, deckel=False),
         setze(torus(0.1, 0.022, matt(EISEN), 8, 4), T(0, 0, 0.52))]
    return fuege(name, t)


def boje_gelb():
    return boje(GELB, 'boje_gelb')


def spitzboje():
    """Fahrwassertonne: Schwimmkörper rot-weiß, Gitterturm, Licht oben (leucht). 2.4 m über Wasser."""
    n = fein(8, 16); t = [dreh([(0.0, -0.4), (0.62, -0.3), (0.7, 0.0), (0.66, 0.3), (0.4, 0.42), (0.0, 0.44)], matt(ROT_), n),
                          dreh([(0.705, 0.0), (0.68, 0.22)], matt(WEISS), n, deckel=False)]
    for k in range(4):
        a = PI / 4 + k * PI / 2
        t.append(rohr([(0.42 * math.cos(a), 0.42 * math.sin(a), 0.4), (0.12 * math.cos(a), 0.12 * math.sin(a), 1.9)], 0.04, matt(ROT_), ecken=5))
    for z, rr in ((0.95, 0.3), (1.5, 0.19)):
        t.append(dreh([(rr, z), (rr, z + 0.06)], matt(WEISS), 4, phase=PI / 4))
    t.append(kasten((0.34, 0.34, 0.1), (0, 0, 1.92), matt(EISEN), 0.02))
    t.append(dreh([(0.1, 1.96), (0.11, 2.2), (0.0, 2.21)], mat('leucht', 'ff5a3c'), 8))
    t.append(dreh([(0.13, 2.2), (0.0, 2.32)], matt(EISEN), 8))
    return fuege('spitzboje', t)


def dalben():
    """Dalben: drei Pfähle, oben zusammengebunden (Eisenband, Tauwicklung), Köpfe weiß mit rotem Ring. ~2.6 m."""
    t = []
    for k in range(3):
        a = PI / 2 + k * 2 * PI / 3
        x, y = 0.34 * math.cos(a), 0.34 * math.sin(a)
        o = dreh([(0.2, -0.4), (0.2, 2.3), (0.16, 2.42), (0.08, 2.47)], holz('4e3a2a'), fein(8, 14))
        kipp = 0.06
        t.append(setze(o, ROT(kipp, 'X'), ROT(a - PI / 2), T(x, y, 0)))
        o = dreh([(0.21, 1.98), (0.21, 2.31), (0.17, 2.43), (0.09, 2.48)], matt(WEISS), fein(8, 14), deckel='o')
        t.append(setze(o, ROT(kipp, 'X'), ROT(a - PI / 2), T(x, y, 0)))
        o = dreh([(0.215, 2.08), (0.215, 2.2)], matt(ROT_), fein(8, 14), deckel=False)
        t.append(setze(o, ROT(kipp, 'X'), ROT(a - PI / 2), T(x, y, 0)))
    t.append(dreh([(0.6, 1.55), (0.6, 1.68)], matt(EISEN), fein(10, 18), deckel=False))
    t.append(dreh([(0.62, 0.9), (0.6, 1.25)], matt(SEIL), fein(10, 18), deckel=False))
    return fuege('dalben', t)
