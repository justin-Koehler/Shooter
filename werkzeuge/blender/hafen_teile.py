"""Hafen I, Bauwerk: Stegfeld (5 m), Steg-Kopf, Kaimauer (4 m), Stegtor.
Blender: z oben, Vorderseite -y (im Spiel +z, also seewärts). Wasser bei z = 0, Deck oben bei z = 0.4.
Der Steg ist 8 m breit (x -4 … 4); nur Pfähle, Fender und Reifen dürfen ein paar Zentimeter darüber hinaus."""
import math, random
from gemeinsam import mat, fuege
from strasse_hilfe import PI, ROT, T, fein, kasten, dreh, setze, netz, kanten, rohr

PLANKE = ('b98450', 'a87244', 'c79461', 'b07a48')
ALT = '9c917e'                       # verwitterte, graue Planke dazwischen
BALKEN, KANTE, PFAHL = '6a4a30', '7d5636', '4e3a2a'
EISEN, ROT_, WEISS = '2a2e35', 'd8382c', 'f0ede4'
STEIN = ('8f8a80', 'a39d92', '979186')
DECK = 0.40
L = 5.0                              # Länge eines Stegfelds


def holz(h):
    return mat('holz', h)


def matt(h):
    return mat('matt', h)


def pfahl(x, y, oben, r=0.19, unten=-0.35, band=None, kappe=None):
    """Runder Pfahl mit gefaster Kuppe; band: Eisenband knapp unter der Kuppe; kappe: (farbe, höhe) bemalter Kopf."""
    n = fein(8, 16)
    t = [dreh([(r, unten), (r, oben - 0.1), (r * 0.82, oben - 0.03), (r * 0.45, oben)], holz(PFAHL), n, (x, y, 0), hart=50)]
    if band:
        t.append(dreh([(r + 0.018, oben - 0.26), (r + 0.018, oben - 0.18)], matt(EISEN), n, (x, y, 0), deckel=False))
    if kappe:
        f, h = kappe
        t.append(dreh([(r + 0.012, oben - h), (r + 0.012, oben - 0.1), (r * 0.84, oben - 0.025), (r * 0.47, oben + 0.008)], matt(f), n, (x, y, 0), deckel='o'))
    return t


def steg_feld():
    """5 m Steg: 15 Querplanken mit Fugen (leicht schief, ungleich lang), Randbalken bis ins Wasser, Bordbalken,
    am landseitigen Ende (+y) ein Joch: zwei Randpfähle, die über das Deck ragen, mit Eisenband und Laschen."""
    rnd = random.Random(5); t = []
    n = 15; s = L / n
    for i in range(n):
        y = L / 2 - s * (i + 0.5)
        lx = 7.56 + rnd.uniform(-0.14, 0.04); ox = rnd.uniform(-0.05, 0.05); top = DECK - rnd.uniform(0.0, 0.012)
        f = ALT if rnd.random() < 0.12 else rnd.choice(PLANKE)
        o = kasten((lx, s - 0.045, 0.08), (0, 0, 0), holz(f), 0.014)
        t.append(setze(o, ROT(rnd.uniform(-0.008, 0.008), 'Y'), ROT(rnd.uniform(-0.006, 0.006)), T(ox, y, top - 0.04)))
    for sx in (-1, 1):
        t.append(kasten((0.2, L, 0.5), (sx * 3.9, 0, 0.15), holz(BALKEN), 0.025))              # Randbalken, z -0.1 … 0.4
        t.append(kasten((0.22, 4.54, 0.13), (sx * 3.86, -0.21, DECK + 0.065), holz(KANTE), 0.03))   # Bordbalken zwischen den Pfählen
        t += pfahl(sx * 3.76, L / 2 - 0.2, DECK + 0.62, band=True)
        t.append(kasten((0.035, 0.18, 0.34), (sx * 4.012, L / 2 - 0.2, 0.2), matt(EISEN), 0.0))   # Lasche am Randbalken
    return fuege('steg_feld', t)


def steg_kopf():
    """Seeseitiges Ende (Ursprung an der Endkante, Steg liegt bei +y): Stirnbalken, Bordbalken, vier Pfähle –
    die äußeren hoch mit rot-weißem Kopf –, zwei Reifenfender an der Stirn."""
    t = [kasten((8.0, 0.22, 0.5), (0, 0.11, 0.15), holz(BALKEN), 0.025),
         kasten((7.0, 0.22, 0.13), (0, 0.13, DECK + 0.065), holz(KANTE), 0.03)]
    for sx in (-1, 1):
        t += pfahl(sx * 3.76, 0.22, DECK + 1.15, r=0.21, kappe=(WEISS, 0.42))
        t.append(dreh([(0.222, DECK + 0.83), (0.222, DECK + 0.95)], matt(ROT_), fein(8, 16), (sx * 3.76, 0.22, 0), deckel=False))
        t += pfahl(sx * 1.25, 0.16, DECK + 0.5, r=0.17, band=True)
        t += reifen(sx * 2.5, -0.02)
    return fuege('steg_kopf', t)


def torus(R, r, m, n=None, k=None, dick=1.0):
    """Ring um die y-Achse (steht senkrecht in der x-z-Ebene), Mitte im Ursprung. dick: Querschnitt in y gestreckt."""
    n, k = n or fein(10, 20), k or fein(5, 8)
    v, f = [], []
    for i in range(n):
        a = 2 * PI * i / n
        for j in range(k):
            b = 2 * PI * j / k; rr = R + r * math.cos(b)
            v.append((rr * math.cos(a), r * math.sin(b) * dick, rr * math.sin(a)))
    for i in range(n):
        for j in range(k):
            f.append((i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k))
    return kanten(netz(v, f, m), 80)


def ring(ort, R, r=0.022):
    """Eiserner Festmachring vor einer Wand."""
    return setze(torus(R, r, matt(EISEN), fein(8, 14), 4), T(*ort))


def reifen(x, y, z=0.12, quer=False):
    """Alter Reifen, hängt senkrecht vor einer Wand (Achse y), am Seil vom Bord."""
    R = 0.29
    o = torus(R, 0.11, matt('232428'), dick=1.25)
    t = [setze(o, ROT(PI / 2) if quer else ROT(0), T(x, y - 0.14 if not quer else y, z))]
    if not quer:
        t.append(rohr([(x, y - 0.14, z + R + 0.02), (x, y - 0.1, DECK + 0.08), (x, y + 0.08, DECK + 0.14)], 0.022, matt('d6b98a'), ecken=5))
    return t


def fender():
    """Reifenfender an einer Wand (Wand bei y = 0, Wasser bei -y), Ursprung an der Wand auf Wasserhöhe."""
    return fuege('fender', reifen(0.0, 0.0))


def kai_kante():
    """4 m Kaimauer (x -2 … 2, Wasserseite -y, y -0.6 … 0.6, z -0.5 … 0.9): zwei Lagen Quader im Verband,
    helle Deckplatten mit Überstand, Holzfender senkrecht vor der Wasserseite, ein Festmachring."""
    rnd = random.Random(11); t = []
    t.append(kasten((4.0, 1.16, 0.6), (0, 0, -0.2), matt(STEIN[2]), 0.0))   # untere Lage, fast ganz im Wasser
    t.append(kasten((4.0, 0.03, 0.05), (0, -0.585, 0.105), matt('6f6a62'), 0.0))   # dunkle Fuge
    for z0, z1, ver in ((0.12, 0.66, 0.0),):
        x = -2.0 - ver
        while x < 2.0:
            a, e = max(x, -2.0), min(x + 1.0, 2.0)
            if e - a > 0.05:
                t.append(kasten((e - a - 0.02, 1.16, z1 - z0 - 0.02), ((a + e) / 2, rnd.uniform(-0.012, 0.0), (z0 + z1) / 2), matt(rnd.choice(STEIN)), 0.03))
            x += 1.0
    for k in (-1, 1):
        t.append(kasten((1.98, 1.34, 0.24), (k * 1.0, -0.03, 0.78), matt(rnd.choice(('c9c2b4', 'bdb6a8'))), 0.045))
    for x in (-1.0, 1.0):
        t.append(kasten((0.24, 0.2, 1.36), (x, -0.7, 0.18), holz(BALKEN), 0.03))
        t.append(kasten((0.27, 0.23, 0.06), (x, -0.7, 0.88), matt(EISEN), 0.0))
    return fuege('kai_kante', t)


def steg_tor():
    """Tor an der Stegwurzel, quer über die Kaimauer (x -4.75 … 4.75): zwei Steinpfeiler mit Lampenkugel,
    zwei geschlossene Eisenflügel über dem Deck. Ursprung Mitte der Mauer, Boden z = 0."""
    t = []
    TUERKIS, GOLD = '1f6f78', 'e0aa3a'
    for sx in (-1, 1):
        x = sx * 4.4
        t.append(kasten((0.72, 0.72, 1.7), (x, 0, 0.85), matt('a39d92'), 0.04))
        t.append(kasten((0.86, 0.86, 0.16), (x, 0, 1.78), matt('c9c2b4'), 0.035))
        t.append(kasten((0.5, 0.5, 0.12), (x, 0, 1.92), matt('c9c2b4'), 0.03))
        t.append(dreh([(0.09, 1.98), (0.12, 2.04), (0.05, 2.1)], matt(EISEN), fein(8, 16), (x, 0, 0)))
        t.append(dreh([(0.06, 2.08), (0.19, 2.2), (0.21, 2.32), (0.17, 2.44), (0.06, 2.5), (0, 2.51)], mat('leucht', 'ffe2a8'), fein(8, 16), (x, 0, 0)))
        t.append(dreh([(0.07, 2.49), (0.08, 2.53), (0.0, 2.6)], matt(EISEN), fein(8, 16), (x, 0, 0)))
        # Flügel: Rahmen, kräftige Stäbe mit Spitzen, Mittelband in Gold
        m = sx * 2.0; b = 3.9
        for z in (DECK + 0.12, DECK + 1.12):
            t.append(kasten((b, 0.08, 0.1), (m, 0, z), matt(TUERKIS), 0.015))
        t.append(kasten((b - 0.2, 0.06, 0.08), (m, 0, DECK + 0.62), matt(GOLD), 0.012))
        for k in range(9):
            x0 = m - b / 2 + 0.1 + k * (b - 0.2) / 8
            t.append(kasten((0.06, 0.06, 1.18), (x0, 0, DECK + 0.62), matt(TUERKIS), 0.0))
            t.append(dreh([(0.05, DECK + 1.2), (0.0, DECK + 1.34)], matt(GOLD), 4, (x0, 0, 0), phase=PI / 4, deckel=False))
        t.append(kasten((0.12, 0.1, 1.3), (sx * 0.06, 0, DECK + 0.65), matt(TUERKIS), 0.015))
    t.append(kasten((0.16, 0.08, 0.3), (0, -0.07, DECK + 0.65), matt(GOLD), 0.012))   # Schloss
    return fuege('steg_tor', t)
