"""Straßenmöbel V, Stände: Zeitungsstand, Blumenkarren, Cafétisch mit Schirm, Obststand.
Jedes Teil <= 1200 Dreiecke, Boden z = 0, Vorderseite (Kundenseite) -y."""
import math, random
from mathutils import Vector
from gemeinsam import mat, quader, kugel, fuege
from strasse_hilfe import PI, ROT, T, fein, kasten, dreh, stab, rohr, linie, flach, schrift, setze, netz, eck, ring_xz
from strasse_schilder import lack
from strasse_kram import lage, kissen, HOLZ, HOLZ_D
import wache9 as W

CREME, EISEN, GOLD = 'efe4c8', '1e2b27', 'd9a83a'


def viereck(p, m, hoch=True):
    """Viereck aus 4 Punkten, Normale nach oben (hoch) oder unten."""
    a, b, c = (Vector(q) for q in p[:3])
    if ((b - a).cross(c - a).z > 0) != hoch:
        p = p[::-1]
    o = netz(p, [range(4)], m, normalen=False)
    for f in o.data.polygons:
        f.use_smooth = False
    return o


def markise(x0, x1, hinten, vorn, farben, n=6, lappen=0.16):
    """Gestreifte Markise: Bahnen von hinten (y, z) nach vorn (y, z), oben und unten sichtbar, gezackte Lappen vorn."""
    (yb, zb), (yf, zf) = hinten, vorn; t = []
    for i in range(n):
        xa, xb = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n; m = farben[i % len(farben)]; xm = (xa + xb) / 2
        p = [(xa, yb, zb), (xb, yb, zb), (xb, yf, zf), (xa, yf, zf)]
        t += [viereck(p, m, True), viereck([(x, y, z - 0.005) for x, y, z in p], m, False)]
        t.append(flach([(xa, zf), (xa, zf - lappen * 0.65), (xm, zf - lappen), (xb, zf - lappen * 0.65), (xb, zf)], yf - 0.008, m, 0.008))
    return t


def stange(x, y, z0, z1, m, rad=0.025):
    return rohr(linie((x, y, z0), (x, y, z1)), rad, m, (1, 0, 0), 6)


# ---------------------------------------------------------------- Zeitungsstand
def zeitungsstand():
    """Zeitungskiosk 1.7 x 0.7 (+ Aufsteller vorn rechts), Höhe 2.55. Korpus 'putz_ffffff' (Spiel färbt), Zweitton 'putz_9a9a9a'.
    Schräges Auslagebrett mit Zeitungen, Rückwand mit Heften, Dach, Schild THE DAILY BEACON, Aufsteller EXTRA!"""
    G, P = mat('gold', GOLD), mat('matt', 'f2eee2'); t = []; rnd = random.Random(3)
    PUTZ, PUTZ2 = mat('putz', 'ffffff'), mat('putz', '9a9a9a')
    t.append(kasten((1.66, 0.7, 0.1), (0, 0.02, 0.05), PUTZ2, 0.02))
    t.append(kasten((1.6, 0.64, 0.8), (0, 0.02, 0.5), PUTZ, 0.03))
    for x in (-0.4, 0.4):                                           # Türfelder im Zweitton
        t.append(flach([(x - 0.34, 0.2), (x + 0.34, 0.2), (x + 0.34, 0.8), (x - 0.34, 0.8)], -0.302, PUTZ2))
    neig, mitte = 0.35, T(0, -0.05, 1.0)
    t.append(setze(kasten((1.56, 0.5, 0.04), (0, 0, 0), PUTZ2, 0.012), ROT(neig, 'X'), mitte))
    t.append(setze(W.prisma('t', [(-0.29, 0.9), (0.2, 0.9), (0.2, 1.09)], -0.77, 0.77, PUTZ), ROT(PI / 2)))
    kopf = ('c8302a', '2a5ab8', '1e2024', '2f8a4a')
    for k, x in enumerate((-0.57, -0.19, 0.19, 0.57)):              # Zeitungsstapel mit farbigem Kopf und Textblock
        S = [quader('t', (0.32, 0.4, 0.04), (x, 0, 0.04), P),
             viereck([(x - 0.14, 0.08, 0.061), (x + 0.14, 0.08, 0.061), (x + 0.14, 0.17, 0.061), (x - 0.14, 0.17, 0.061)], lack(kopf[k])),
             viereck([(x - 0.13, -0.16, 0.061), (x + 0.02, -0.16, 0.061), (x + 0.02, 0.05, 0.061), (x - 0.13, 0.05, 0.061)], mat('matt', '8a8a86'))]
        t += [setze(o, ROT(neig, 'X'), mitte) for o in S]
    t.append(kasten((1.6, 0.08, 1.3), (0, 0.3, 1.55), PUTZ, 0.02))
    farben = ('e8641b', '2a6ab8', 'c8302a', 'f2c21a', '6a3a8a', '2f8a4a', 'e05a8a', '2a5ab8', 'f2c21a', 'c8302a')
    for k in range(10):                                             # Hefte in zwei Reihen
        x = -0.6 + (k % 5) * 0.3 + rnd.uniform(-0.02, 0.02); z = 1.3 if k < 5 else 1.78
        t.append(flach([(x - 0.11, z), (x + 0.11, z), (x + 0.11, z + 0.32), (x - 0.11, z + 0.32)], 0.255, lack(farben[k])))
        t.append(flach([(x - 0.09, z + 0.22), (x + 0.09, z + 0.22), (x + 0.09, z + 0.29), (x - 0.09, z + 0.29)], 0.252, mat('matt', 'f4f1e8')))
    for z in (1.27, 1.75):
        t.append(quader('t', (1.5, 0.05, 0.03), (0, 0.24, z), G))
    for x in (-0.77, 0.77):
        t.append(kasten((0.07, 0.07, 1.3), (x, -0.28, 1.55), PUTZ2, 0.015))
    t.append(setze(kasten((1.8, 0.95, 0.07), (0, 0, 0), PUTZ2, 0.02), ROT(0.12, 'X'), T(0, -0.05, 2.24)))
    t.append(kasten((1.7, 0.06, 0.32), (0, -0.5, 2.38), PUTZ, 0.02))
    t += schrift('THE DAILY BEACON', 1.0, (0, -0.534, 2.38), G, breit=1.5, hoch=0.15)
    for s in (1, -1):                                               # Aufsteller: zwei Tafeln, oben zusammen
        A = [kasten((0.5, 0.025, 0.75), (0, 0, 0.375), PUTZ2, 0.008)]
        if s == 1:
            A.append(flach([(-0.21, 0.08), (0.21, 0.08), (0.21, 0.68), (-0.21, 0.68)], -0.0135, P))
            A += schrift('EXTRA!', 1.0, (0, -0.016, 0.54), lack('c8302a'), breit=0.36, hoch=0.13)
            A += schrift('HERO SAVES', 1.0, (0, -0.016, 0.34), lack('1e2024'), breit=0.36, hoch=0.07)
            A += schrift('HARBOR', 1.0, (0, -0.016, 0.22), lack('1e2024'), breit=0.36, hoch=0.07)
        y0 = -0.82 if s == 1 else -0.82 + 2 * 0.75 * math.sin(0.18)
        t += lage([setze(o, ROT(s * 0.18, 'X')) for o in A], (0.5, y0, 0), -0.15)
    return fuege('zeitungsstand', t)


# ---------------------------------------------------------------- Blumenkarren
def rad(cx, cz, y, r_, m, mn, n):
    """Speichenrad in der x-z-Ebene bei y: Reifen, Nabe, drei Speichenstäbe."""
    ra = r_ / math.cos(PI / n)                                       # flache Kante liegt auf dem Boden
    t = [ring_xz(eck(n, ra, cx, cz, PI / n), eck(n, ra - 0.05, cx, cz, PI / n), y - 0.03, y + 0.03, m)]
    t.append(quader('t', (0.08, 0.1, 0.08), (cx, y, cz), mn))
    for k in range(3):
        a = PI * k / 3
        t.append(stab(linie((cx - (r_ - 0.03) * math.cos(a), y, cz - (r_ - 0.03) * math.sin(a)),
                            (cx + (r_ - 0.03) * math.cos(a), y, cz + (r_ - 0.03) * math.sin(a))), 0.025, 0.025, mn, (0, 1, 0)))
    return t


def blumenstand():
    """Blumenkarren 1.9 x 0.95, Höhe 2.2: grüner Kasten mit Aufschrift FLOWERS, zwei Speichenräder, sechs Eimer mit Sträußen,
    Stütze und Griffe bei -x, gestreifte Markise auf zwei Stangen."""
    GR, CR, M = lack('2f5a46'), lack(CREME), mat('metall', '9aa3aa'); t = []; rnd = random.Random(5)
    t.append(kasten((1.5, 0.8, 0.3), (0, 0, 0.77), GR, 0.03))
    for y in (-0.41, 0.41):
        t.append(quader('t', (1.56, 0.05, 0.06), (0, y, 0.93), CR))
    for x in (-0.77, 0.77):
        t.append(quader('t', (0.05, 0.86, 0.06), (x, 0, 0.93), CR))
    t.append(quader('t', (1.4, 0.01, 0.04), (0, -0.402, 0.66), CR))
    t += schrift('FLOWERS', 1.0, (-0.38, -0.405, 0.78), CR, breit=0.62, hoch=0.14)
    n = fein(8, 20)
    for y in (-0.47, 0.47):
        t += rad(0.3, 0.42, y, 0.42, lack('3a2a1e'), lack(GOLD), n)
    t.append(rohr(linie((0.3, -0.47, 0.42), (0.3, 0.47, 0.42)), 0.025, M, (1, 0, 0), 4))
    for y in (-0.3, 0.3):
        t.append(stab(linie((-0.62, y, 0.62), (-0.66, y, 0.0)), 0.05, 0.05, lack('3a2a1e'), (0, 1, 0)))
        t.append(stab([(-0.75, y, 0.8), (-1.0, y * 1.1, 0.86)], 0.04, 0.04, lack('3a2a1e'), (0, 1, 0)))
    bluete = ('e0304a', 'f2c21a', 'f4f1e8', 'e05a8a', '8a4ac8', 'f08a1e')
    for k in range(6):                                              # Eimer mit Sträußen, hintere Reihe höher
        x = -0.48 + (k % 3) * 0.48; y = -0.17 if k < 3 else 0.18; z0 = 0.92 + (0 if k < 3 else 0.08)
        if k >= 3:
            t.append(quader('t', (0.3, 0.3, 0.08), (x, y, 0.96), mat('matt', HOLZ_D)))
        t.append(dreh([(0.1, z0), (0.13, z0 + 0.24)], M, 6, (x, y, 0), deckel='u'))
        t.append(dreh([(0.17, z0 + 0.2), (0.0, z0 + 0.46)], lack('3f7a3a'), 6, (x, y, 0), deckel='u', phase=0.3))
        a0 = rnd.uniform(0, 2 * PI)
        for j in range(3):                                          # drei Blütenbälle um die Spitze
            a = a0 + 2 * PI * j / 3
            t.append(setze(kugel('t', 0.085, (0, 0, 0), lack(bluete[(k + 2 * j) % 6]), fein(1, 2), (1, 1, 0.8)),
                           T(x + 0.075 * math.cos(a), y + 0.075 * math.sin(a), z0 + 0.36 + 0.04 * j)))
    for x in (-0.72, 0.72):
        t.append(stange(x, 0.38, 0.95, 2.05, lack('3a2a1e')))
    t += markise(-0.85, 0.85, (0.42, 2.05), (-0.55, 1.82), (lack('c8302a'), lack(CREME)), 6, 0.15)
    return fuege('blumenstand', t)


# ---------------------------------------------------------------- Cafétisch
def stuhl(m, sitz):
    """Bistrostuhl um (0, 0), Sitz vorn -y, Lehne hinten (+y)."""
    t = [dreh([(0.19, 0.43), (0.21, 0.45), (0.2, 0.475), (0, 0.475)], sitz, fein(10, 20), deckel='u')]
    for a in (PI / 4, 3 * PI / 4, 5 * PI / 4, 7 * PI / 4):
        c, s = math.cos(a), math.sin(a)
        t.append(rohr([(0.16 * c, 0.16 * s, 0.44), (0.21 * c, 0.21 * s, 0.0)], 0.02, m, (1, 0, 0) if abs(c) < 0.5 else (0, 1, 0), 4))
    bogen = [(0.17 * math.cos(a), 0.17 * math.sin(a), 0.0) for a in (PI * (0.2 + 0.6 * i / fein(5, 12)) for i in range(fein(5, 12) + 1))]
    t.append(rohr([(x, y + 0.02, 0.86) for x, y, _ in bogen], 0.022, m, (0, 0, 1), 4))
    t.append(stab([(x, y + 0.01, 0.72) for x, y, _ in bogen], 0.12, 0.024, m, (0, 0, 1)))
    for x, y, _ in (bogen[0], bogen[-1]):
        t.append(rohr([(x, y, 0.46), (x, y + 0.02, 0.86)], 0.022, m, (1, 0, 0), 4))
    return t


def cafe_tisch():
    """Bistrotisch Ø 0.74 mit Marmorplatte, zwei Stühle (x = ±0.62, Blick zum Tisch), Sonnenschirm Ø 2.2 (8 Bahnen rot/creme),
    Tasse auf Untertasse. Boden ~1.7 x 0.6, Schirm in 2.05..2.45."""
    E, Gd, ST = lack(EISEN), mat('gold', 'c9a24a'), mat('stein', 'eeeae0'); t = []; n = fein(12, 28)
    t.append(dreh([(0.355, 0.715), (0.372, 0.725), (0.372, 0.742)], Gd, n, deckel=False))
    t.append(dreh([(0.372, 0.742), (0.36, 0.752), (0, 0.752)], ST, n, deckel=False))
    t.append(dreh([(0.06, 0.0), (0.06, 0.12), (0.035, 0.18), (0.03, 0.6), (0.06, 0.68), (0.355, 0.715)], E, 8, deckel=False))
    for k in range(3):                                              # Dreifuß
        a = PI / 2 + 2 * PI * k / 3; c, s = math.cos(a), math.sin(a)
        t.append(stab([(0.05 * c, 0.05 * s, 0.1), (0.2 * c, 0.2 * s, 0.06), (0.3 * c, 0.3 * s, 0.015)], 0.05, 0.03, E, (-s, c, 0)))
    t.append(dreh([(0.07, 0.752), (0.075, 0.758), (0.0, 0.758)], mat('lack', 'f4f1e8'), 8, (0.12, -0.12, 0), deckel=False))
    t.append(dreh([(0.03, 0.758), (0.04, 0.81)], mat('lack', 'f4f1e8'), 8, (0.12, -0.12, 0), deckel=False))
    t.append(dreh([(0.037, 0.8), (0.0, 0.8)], mat('matt', '4a2a18'), 8, (0.12, -0.12, 0.0), deckel=False))
    t += lage(stuhl(E, mat('matt', 'c9a46a')), (-0.62, 0.05, 0), PI / 2 + 0.25)
    t += lage(stuhl(E, mat('matt', 'c9a46a')), (0.64, -0.02, 0), -PI / 2 - 0.3)
    t.append(stange(0, 0, 0.752, 2.47, lack('f4f1e8'), 0.022))
    t.append(dreh([(0.05, 2.47), (0.03, 2.53), (0.0, 2.55)], Gd, 6, deckel=False))
    R, zr, za = 1.1, 2.05, 2.44; rot, creme = mat('matt', 'c8302a'), mat('matt', 'f2e8d0')
    for k in range(8):                                              # Bahnen oben und unten, Lappen am Rand
        a0, a1 = 2 * PI * k / 8 + PI / 8, 2 * PI * (k + 1) / 8 + PI / 8; m = rot if k % 2 else creme
        p0, p1 = (R * math.cos(a0), R * math.sin(a0), zr), (R * math.cos(a1), R * math.sin(a1), zr)
        t.append(netz([(0, 0, za), p0, p1], [(0, 1, 2)], m, normalen=False))
        t.append(netz([(0, 0, za - 0.006), (p1[0], p1[1], zr - 0.006), (p0[0], p0[1], zr - 0.006)], [(0, 1, 2)], m, normalen=False))
        pm = ((p0[0] + p1[0]) / 2 * 0.98, (p0[1] + p1[1]) / 2 * 0.98)
        lap = [p0, p1, (p1[0], p1[1], zr - 0.1), (pm[0], pm[1], zr - 0.16), (p0[0], p0[1], zr - 0.1)]
        t.append(netz(lap, [(0, 4, 3, 2, 1)], m, normalen=False))
        t.append(netz(lap, [(0, 1, 2, 3, 4)], m, normalen=False))
    for o in t[-32:]:
        for f in o.data.polygons:
            f.use_smooth = False
    return fuege('cafe_tisch', t)


# ---------------------------------------------------------------- Obststand
def schale(bx, by, h, wand, m):
    """Offene Kiste (Steige) um (0, 0), Boden bei z = 0: außen, Rand, innen."""
    a, i = (bx / 2, by / 2), (bx / 2 - wand, by / 2 - wand)
    ecke = lambda hx, hy, z: [(-hx, -hy, z), (hx, -hy, z), (hx, hy, z), (-hx, hy, z)]
    v = ecke(*a, 0) + ecke(*a, h) + ecke(*i, h) + ecke(*i, wand)
    f = [(3, 2, 1, 0), (12, 13, 14, 15)]
    for k in range(4):
        j = (k + 1) % 4
        f += [(k, j, 4 + j, 4 + k), (4 + k, 4 + j, 8 + j, 8 + k), (8 + k, 8 + j, 12 + j, 12 + k)]
    return netz(v, f, m)


def obststand():
    """Obststand 2.1 x 1.0, Höhe 2.45: Tisch mit grünem Tuch, vier schräge Steigen mit Äpfeln, Orangen, Zitronen, grünen Äpfeln,
    Schild FRESH FRUIT, gestreifte Markise (grün/creme) auf zwei Stangen."""
    H, HD = mat('matt', HOLZ), mat('matt', HOLZ_D); rnd = random.Random(9); t = []
    t.append(kasten((2.0, 0.9, 0.06), (0, 0, 0.78), H, 0.015))
    t.append(kasten((2.04, 0.03, 0.62), (0, -0.46, 0.46), mat('matt', '3f7a3a'), 0.01))
    for x in (-0.96, 0.96):
        t.append(kasten((0.06, 0.86, 0.75), (x, 0, 0.375), HD, 0.015))
    t.append(quader('t', (1.9, 0.3, 0.16), (0, 0.22, 0.89), HD))
    obst = (('c8302a', 0.045), ('f08a1e', 0.045), ('f2d23a', 0.04), ('7cc04a', 0.045))
    for k, (f, r_) in enumerate(obst):
        x = -0.72 + k * 0.48; F = lack(f)
        S = [schale(0.44, 0.56, 0.14, 0.02, H), quader('t', (0.3, 0.012, 0.07), (0, -0.282, 0.07), lack(CREME))]
        S.append(kissen(setze(kugel('t', 1.0, (0, 0, 0), F, 1)), (0.2, 0.26, 0.065), rnd, 0.1, 0.8))
        S[-1].data.transform(T(0, 0, 0.03))
        for j in range(5):
            S.append(setze(kugel('t', r_ * 1.6, (0, 0, 0), F, fein(1, 2)), T(rnd.uniform(-0.12, 0.12), -0.2 + j * 0.1, 0.17 + rnd.uniform(0, 0.02))))
        t += lage([setze(o, ROT(0.32, 'X')) for o in S], (x, -0.12, 0.9), rnd.uniform(-0.04, 0.04))
    for x in (-0.98, 0.98):
        t.append(stange(x, 0.42, 0.81, 2.3, HD, 0.03))
    t.append(kasten((1.93, 0.04, 0.32), (0, 0.44, 1.55), lack(CREME), 0.012))
    t += schrift('FRESH FRUIT', 1.0, (0, 0.418, 1.55), lack('c8302a'), breit=1.3, hoch=0.17)
    t += markise(-1.08, 1.08, (0.48, 2.3), (-0.75, 2.0), (lack('3f7a3a'), lack(CREME)), 7, 0.16)
    return fuege('obststand', t)
