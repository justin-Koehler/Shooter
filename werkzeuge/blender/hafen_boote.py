"""Hafen III, Boote und Hafenmeisterei. Boote: Wasserlinie z = 0, Bug nach +x, Mitte im Ursprung.
Hütte: Boden z = 0 (steht auf dem Deck), Tür nach -y."""
import math
import bpy
from gemeinsam import mat, kugel, fuege
from strasse_hilfe import PI, ROT, T, fein, kasten, dreh, setze, rohr, kanten, netz
from hafen_teile import holz, matt, torus, EISEN, ROT_, WEISS
from hafen_kram import fischkiste, SEIL, ORANGE, BLAU, GELB
import random


def rumpf(L, B, D, S, tief, farben, n=None, m=None, spiegel=0.55, deck=None):
    """Rumpf aus Spanten: L Länge, B Breite, D Bordhöhe mittschiffs, S Sprung (Bug/Heck höher), tief Tiefgang.
    farben: (unten, mitte, streifen, innen, rand). spiegel: Breite des Hecks (Anteil). deck: Höhe eines Decks oder None."""
    n, m = n or fein(12, 24), m or fein(8, 16)
    sp = []
    for i in range(n + 1):
        u = i / n; x = -L / 2 + L * u
        q = (u - 0.42) / (0.58 if u > 0.42 else 0.42 / math.sqrt(1 - spiegel ** 2))
        b = B / 2 * math.sqrt(max(0.0, 1 - q * q)); b = max(b, 0.004)
        h = D + S * ((u - 0.45) * 2) ** 2 * (1.25 if u > 0.45 else 0.5)
        k = -tief * (1 - 0.9 * (max(0.0, u - 0.7) / 0.3) ** 2)
        sp.append((x, b, h, k))
    tf = [0.0, 0.025] + [0.08 + 0.84 * q / (m - 4) for q in range(m - 3)] + [0.975, 1.0]   # schmaler Streifen oben
    def punkt(s, j, innen=False):
        x, b, h, k = s; th = PI * tf[j]
        if innen:
            b, k = b * 0.9 - 0.02, k + 0.07
        return (x, max(b, 0.002) * math.cos(th), h - (h - k) * math.sin(th) ** 0.75)
    aussen = [[punkt(s, j) for j in range(m + 1)] for s in sp]
    innen = [[punkt(s, j, True) for j in range(m + 1)] for s in sp]
    unten, mitte, streifen, inn, rand = farben
    O = lambda i, j: i * (m + 1) + j                       # Eckpunkte: außen, dann innen, gemeinsam genutzt (glatt)
    I = lambda i, j: (n + 1) * (m + 1) + i * (m + 1) + j
    v = [p for r in aussen for p in r] + [p for r in innen for p in r]
    f, stoff = [], []
    for i in range(n):
        for j in range(m):
            z = (aussen[i][j][2] + aussen[i + 1][j + 1][2]) / 2
            f.append((O(i, j), O(i + 1, j), O(i + 1, j + 1), O(i, j + 1)))
            stoff.append(streifen if j in (0, m - 1) else unten if z < 0.02 else mitte)
            f.append((I(i, j), I(i, j + 1), I(i + 1, j + 1), I(i + 1, j))); stoff.append(inn)
        f.append((O(i, 0), I(i, 0), I(i + 1, 0), O(i + 1, 0))); stoff.append(rand)     # Dollbord, schaut nach oben
        f.append((O(i, m), O(i + 1, m), I(i + 1, m), I(i, m))); stoff.append(rand)
    for i, aus in ((0, -1), (n, 1)):                         # Spiegel am Heck, schmaler Steven am Bug
        q = [O(i, j) for j in range(m + 1)] + [I(i, j) for j in range(m, -1, -1)]
        nx = sum((v[q[k]][1] - v[q[(k + 1) % len(q)]][1]) * (v[q[k]][2] + v[q[(k + 1) % len(q)]][2]) for k in range(len(q)))
        f.append(tuple(q if nx * aus > 0 else q[::-1])); stoff.append(mitte)
    me = bpy.data.meshes.new('rumpf'); me.from_pydata(v, [], f)
    liste = list(dict.fromkeys(stoff))
    for h in liste:
        me.materials.append(matt(h))
    for p_, h in zip(me.polygons, stoff):
        p_.material_index = liste.index(h)
    o = bpy.data.objects.new('rumpf', me); bpy.context.collection.objects.link(o)
    t = [kanten(o, 40)]
    if deck is not None:
        pk = [(s[0], s[1] * 0.92 - 0.02, deck) for s in sp] + [(s[0], -(s[1] * 0.92 - 0.02), deck) for s in sp[::-1]]
        nz = sum((pk[k][0] - pk[(k + 1) % len(pk)][0]) * (pk[k][1] + pk[(k + 1) % len(pk)][1]) for k in range(len(pk)))
        t.append(netz(pk if nz > 0 else pk[::-1], [tuple(range(len(pk)))], holz('b98450'), normalen=False))
    return t, sp


def ruderboot():
    """Ruderboot 4.2 m: türkis mit weißem Streifen, innen creme, zwei Duchten, zwei Riemen mit roten Blättern."""
    t, sp = rumpf(4.2, 1.5, 0.42, 0.12, 0.2, ('8a2a26', '2a8f96', WEISS, 'e9dcc0', 'b98450'))
    for x in (-0.55, 0.55):
        b = 1.5 / 2 * 0.86 * math.sqrt(max(0.0, 1 - ((x + 2.1) / 4.2 - 0.42) ** 2 / (0.58 ** 2 if x > -0.336 else 0.5 ** 2)))
        t.append(kasten((0.26, 2 * b - 0.04, 0.045), (x, 0, 0.27), holz('c79461'), 0.01))
    t.append(kasten((0.5, 1.0, 0.045), (-1.6, 0, 0.27), holz('c79461'), 0.01))
    for s in (-1, 1):
        o = [kasten((2.6, 0.05, 0.04), (0, 0, 0), holz('d8b080'), 0.0), kasten((0.5, 0.14, 0.02), (1.42, 0, 0), matt(ROT_), 0.0)]
        for q in o:
            setze(q, ROT(s * 0.08), T(-0.3, s * 0.28, 0.34))
        t += o
    t.append(rohr([(2.05, 0, 0.5), (2.3, 0.05, 0.42), (2.6, 0.1, 0.3)], 0.022, matt(SEIL), ecken=4))   # Festmacher am Bug
    return fuege('ruderboot', t)


def fischerboot():
    """Kleiner Fischkutter 7.6 m: rot mit weißem Streifen, Deck, weißes Ruderhaus mit blauem Dach und warmen
    Fenstern, Mast mit Licht und Ladebaum, Reifen an den Seiten, Kisten und Tau an Deck."""
    t, sp = rumpf(7.6, 2.6, 1.0, 0.35, 0.5, ('2a2e35', 'c8352c', WEISS, '9a8a70', '2f6fb8'), deck=0.62)
    W_, Bl = matt(WEISS), matt('2f6fb8')
    t.append(kasten((1.7, 1.7, 1.6), (-1.1, 0, 1.42), W_, 0.05))                   # Ruderhaus
    t.append(kasten((2.0, 2.0, 0.14), (-1.1, 0, 2.29), Bl, 0.04))
    t.append(kasten((1.74, 1.74, 0.12), (-1.1, 0, 0.68), Bl, 0.02))
    for y in (-0.45, 0.0, 0.45):                                                     # Frontfenster (zum Bug)
        t.append(kasten((0.04, 0.36, 0.42), (-0.24, y, 1.78), matt('22303c'), 0.01))
    for s in (-1, 1):                                                                # Seitenfenster: warmes Licht
        t.append(kasten((0.5, 0.04, 0.4), (-1.25, s * 0.86, 1.78), mat('leucht', 'ffcf80'), 0.01))
        t.append(kasten((0.58, 0.05, 0.06), (-1.25, s * 0.87, 1.55), W_, 0.0))
    t.append(kasten((0.04, 0.6, 1.2), (-1.96, 0, 1.25), matt('9a2e2a'), 0.01))       # Tür hinten
    t.append(setze(torus(0.2, 0.05, matt(ROT_), fein(10, 16), 5), ROT(PI / 2), T(-1.99, 0.55, 1.6)))
    t.append(kasten((0.3, 0.3, 0.16), (-0.9, 0.4, 2.44), matt('dfe4e8'), 0.04))      # Radar
    t.append(rohr([(-1.5, -0.5, 2.36), (-1.5, -0.5, 3.4)], 0.015, matt(EISEN), ecken=4))
    # Mast mit Rah, Licht und Ladebaum
    t.append(dreh([(0.08, 0.62), (0.06, 4.3), (0.0, 4.34)], matt(WEISS), fein(6, 10), (1.0, 0, 0)))
    t.append(kasten((0.06, 1.3, 0.06), (1.0, 0, 3.6), matt(WEISS), 0.0))
    t.append(dreh([(0.09, 4.1), (0.1, 4.28), (0.0, 4.3)], mat('leucht', 'fff0c8'), 6, (1.0, 0, 0)))
    t.append(rohr([(1.0, 0, 1.4), (-0.15, 0, 2.6)], 0.045, matt(GELB), ecken=6))
    for a, b in (((1.0, 0, 4.2), (3.75, 0, 1.4)), ((1.0, 0, 4.0), (-0.3, 0, 2.38))):
        t.append(rohr([a, b], 0.01, matt('3a3d42'), ecken=3, deckel=False))
    for s in (-1, 1):
        for x in (-2.0, 0.0, 1.8):
            b = next(q[1] for q in sp if q[0] >= x)
            t.append(setze(torus(0.26, 0.1, matt('232428'), dick=1.2), T(x, s * (b + 0.1), 0.5)))
    rnd = random.Random(4)
    t += fischkiste((0.7, 0.46, 0.26), (-2.6, -0.4, 0.62), ORANGE, 0.1, voll=True, rnd=rnd)
    t += fischkiste((0.7, 0.46, 0.26), (-2.6, 0.35, 0.62), BLAU, -0.05, rnd=rnd)
    t.append(setze(torus(0.3, 0.05, matt(SEIL), fein(10, 18), 5), ROT(PI / 2, 'X'), T(2.3, 0.1, 0.67)))
    return fuege('fischerboot', t)


def hafenmeister():
    """Hafenmeisterei 3.4 x 3.0: türkise Bretterwand mit weißen Ecken, warme Fenster, rotes Satteldach mit
    Wetterfahne (Fisch), Laterne über der Tür, Brett mit Anker. Ursprung Boden-Mitte, Tür nach -y."""
    TU, TD, W_ = matt('2a7f86'), matt('1f6168'), matt(WEISS)
    bx, by, h = 3.4, 3.0, 2.5
    t = [kasten((bx, by, h), (0, 0, h / 2), TU, 0.03), kasten((bx + 0.12, by + 0.12, 0.16), (0, 0, 0.08), holz('6a4a30'), 0.02)]
    for k in range(1, 9):                                     # Deckleisten
        x = -bx / 2 + k * bx / 9
        for s in (-1, 1):
            t.append(kasten((0.05, 0.03, h - 0.2), (x, s * (by / 2 + 0.01), h / 2 + 0.05), TD, 0.0))
    for sx in (-1, 1):
        for sy in (-1, 1):
            t.append(kasten((0.14, 0.14, h), (sx * bx / 2, sy * by / 2, h / 2), W_, 0.02))
    # Tür, Fenster vorn und an den Seiten
    t.append(kasten((0.9, 0.06, 1.9), (-0.8, -by / 2 - 0.02, 1.07), matt('c8452e'), 0.02))
    t.append(kasten((0.08, 0.08, 0.08), (-0.45, -by / 2 - 0.07, 1.05), matt(GELB), 0.0))
    for x, y, nx in ((0.75, -by / 2, 0), (bx / 2, 0.2, 1), (-bx / 2, 0.2, -1)):
        if nx:
            t.append(kasten((0.08, 0.9, 0.8), (x + nx * 0.02, y, 1.55), W_, 0.02))
            t.append(kasten((0.08, 0.74, 0.64), (x + nx * 0.03, y, 1.55), mat('leucht', 'ffd890'), 0.0))
        else:
            t.append(kasten((1.1, 0.08, 0.9), (x, y - 0.02, 1.55), W_, 0.02))
            t.append(kasten((0.94, 0.08, 0.74), (x, y - 0.03, 1.55), mat('leucht', 'ffd890'), 0.0))
            t.append(kasten((1.2, 0.22, 0.08), (x, y - 0.1, 1.06), W_, 0.02))
    # Dach: zwei Flächen mit Überstand, First
    a = math.radians(32); hb = (by / 2 + 0.35)
    for s in (-1, 1):
        o = kasten((bx + 0.6, hb / math.cos(a), 0.14), (0, 0, 0), matt('c8452e'), 0.03)
        t.append(setze(o, ROT(-s * a, 'X'), T(0, s * hb / 2, h + hb * math.tan(a) / 2 + 0.04)))
    top = h + hb * math.tan(a) + 0.08
    t.append(kasten((bx + 0.66, 0.24, 0.14), (0, 0, top - 0.02), matt('7a2a20'), 0.03))
    for s in (-1, 1):                                          # Giebel
        v = [(s * bx / 2, -by / 2, h), (s * bx / 2, by / 2, h), (s * bx / 2, 0, top - 0.1)]
        t.append(netz(v, [(0, 1, 2) if s > 0 else (2, 1, 0)], TU, normalen=False))
    t.append(dreh([(0.09, top - 0.5), (0.09, top + 0.6), (0.14, top + 0.66), (0.0, top + 0.72)], matt(EISEN), 8, (0.9, 0.6, 0)))
    t.append(rohr([(-1.2, 0, top), (-1.2, 0, top + 0.7)], 0.02, matt(EISEN), ecken=4))
    fisch = kugel('f', 1.0, (0, 0, 0), matt('e0aa3a'), 1, (0.28, 0.03, 0.1))
    t.append(setze(fisch, T(-1.2, 0, top + 0.72)))
    t.append(kasten((0.06, 0.03, 0.18), (-1.47, 0, top + 0.72), matt('e0aa3a'), 0.0))
    # Laterne über der Tür, Brett mit Anker
    t.append(rohr([(-0.8, -by / 2, 2.25), (-0.8, -by / 2 - 0.35, 2.3)], 0.025, matt(EISEN), ecken=5))
    t.append(dreh([(0.0, 1.98), (0.1, 2.02), (0.12, 2.2), (0.0, 2.24)], mat('leucht', 'ffe0a0'), 6, (-0.8, -by / 2 - 0.38, 0)))
    t.append(dreh([(0.15, 2.22), (0.0, 2.34)], matt(EISEN), 6, (-0.8, -by / 2 - 0.38, 0)))
    t.append(kasten((1.3, 0.06, 0.5), (0.75, -by / 2 - 0.04, 2.3), W_, 0.02))
    for g, o in (((0.05, 0.03, 0.34), (0.75, -by / 2 - 0.08, 2.3)), ((0.24, 0.03, 0.05), (0.75, -by / 2 - 0.08, 2.4)),
                 ((0.34, 0.03, 0.05), (0.75, -by / 2 - 0.08, 2.15))):
        t.append(kasten(g, o, matt('1d3f6e'), 0.0))
    t.append(kasten((1.2, 0.4, 0.06), (0.75, -by / 2 - 0.4, 0.45), holz('b98450'), 0.015))   # Bank vor dem Fenster
    for sx in (-1, 1):
        t.append(kasten((0.06, 0.36, 0.42), (0.75 + sx * 0.5, -by / 2 - 0.4, 0.21), holz('6a4a30'), 0.0))
    return fuege('hafenmeister', t)
