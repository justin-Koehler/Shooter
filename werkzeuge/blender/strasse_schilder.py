"""Straßenmöbel II: Straßenschild mit Textplatten, Verkehrszeichen, Litfaßsäule, Plakatwand, Dachreklame."""
import math
from mathutils import Vector
from gemeinsam import mat, quader, zylinder, kugel, fuege
from strasse_hilfe import (FEIN, PI, ROT, T, fein, r, kasten, bolzen, dreh, stab, rohr, linie, flach, ring_xz, eck, rund_rechteck, stern, band,
                           schrift, wickle, setze, kanten, netz)
import strasse_licht as L
import wache9 as W

WEISS, SCHWARZ = 'f4f1e8', '1e2024'
STRASSEN = {'schild_w40': 'W 40 ST', 'schild_w41': 'W 41 ST', 'schild_w42': 'W 42 ST', 'schild_w43': 'W 43 ST', 'schild_w44': 'W 44 ST',
            'schild_kai': 'HARBOR FRONT', **{'schild_av%d' % k: '%d AV' % k for k in range(3, 8)}}
Z_OBEN, Z_UNTEN = 2.92, 2.6             # Mitte der Schildplatten (x-Platte oben, y-Platte unten)


def lack(h):
    return mat('lack', h)


def faecher(pkt, y, m, mitte=None):
    """Fläche als Fächer um die Mitte (kurze Innenkanten: lässt sich wickeln), schaut nach -y."""
    cx, cz = mitte or (sum(p[0] for p in pkt) / len(pkt), sum(p[1] for p in pkt) / len(pkt))
    a = sum(x0 * z1 - x1 * z0 for (x0, z0), (x1, z1) in zip(pkt, pkt[1:] + pkt[:1]))
    q = pkt if a > 0 else pkt[::-1]; n = len(q)
    o = netz([(cx, y, cz)] + [(x, y, z) for x, z in q], [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)], m, normalen=False)
    for p in o.data.polygons:
        p.use_smooth = False
    return o


def streifen(aussen, innen, y, m):
    """Band zwischen zwei Linien [(x, z)] gleicher Länge, schaut nach -y."""
    n = len(aussen); v = [(x, y, z) for x, z in aussen] + [(x, y, z) for x, z in innen]
    f = [(k, k + 1, n + k + 1, n + k) for k in range(n - 1)]
    (x0, z0), (x1, z1), (x2, z2) = aussen[0], aussen[1], innen[1]
    if (x1 - x0) * (z2 - z0) - (x2 - x0) * (z1 - z0) < 0:
        f = [q[::-1] for q in f]
    o = netz(v, f, m, normalen=False)
    for p in o.data.polygons:
        p.use_smooth = False
    return o


def rueckseite(objekte):
    """Kopien um 180° gedreht (für die Rückseite), Drehachse x = 0."""
    import bpy
    aus = []
    for o in objekte:
        k = o.copy(); k.data = o.data.copy(); bpy.context.collection.objects.link(k)
        aus.append(setze(k, ROT(PI)))
    return aus


# ---------------------------------------------------------------- Straßenschild an der Ecke
def schildplatte(t, z, quer=False):
    """Emailleplatte 1.0 x 0.26, 3 cm dick, erhabener weißer Rand, Goldnieten; x-z-Ebene (quer: um 90° gedreht)."""
    G, Wt = lack('1f6a4a'), lack(WEISS); E, GOLD = L._e()
    teile = [kanten(W.prisma('t', rund_rechteck(0.96, 0.22, 0.035), -0.015, 0.015, G), 30),
             ring_xz(rund_rechteck(1.0, 0.26, 0.055), rund_rechteck(0.93, 0.19, 0.025), -0.021, 0.021, Wt)]
    for x in (-0.445, 0.445):
        for s in (-1, 1):
            teile.append(bolzen((x, s * 0.019, 0), GOLD, 0.013, 0.006, '-y' if s < 0 else '+y'))
    for o in teile:
        setze(o, T(0, 0, z), *([ROT(PI / 2)] if quer else []))
    t += teile


def strassenschild():
    """Straßennamen-Schild an der Ecke, 3.2 m: zwei gekreuzte Platten über dem Pfosten, Text kommt als eigene Platte."""
    E, G = L._e(); t = []
    t.append(dreh([(0.2, 0), (0.2, 0.08), (0.16, 0.12), (0.16, 0.2), (0.12, 0.3), (0.085, 0.38)], E, 8, deckel='u'))
    t.append(dreh([(0.168, 0.13), (0.168, 0.19)], G, 8))
    t.append(dreh([(0.075, 0.38), (0.062, 2.3)], E, 16, stern=0.16, deckel=False, hart=30))
    t.append(dreh([(0.062, 2.3), (0.1, 2.35), (0.1, 2.43), (0.06, 2.47)], E, 8, deckel=False))
    t.append(dreh([(0.104, 2.37), (0.104, 2.41)], G, 8))
    schildplatte(t, Z_UNTEN, quer=True)
    t.append(kasten((0.08, 0.08, 0.1), (0, 0, (Z_UNTEN + Z_OBEN) / 2), E, 0.015))
    schildplatte(t, Z_OBEN)
    t.append(dreh([(0.04, Z_OBEN + 0.12), (0.06, Z_OBEN + 0.16), (0.035, Z_OBEN + 0.2), (0, Z_OBEN + 0.28)], G, 6, deckel='u'))
    return fuege('strassenschild', t)


def schildtext(name):
    """Nur die Schrift einer Straßenplatte, beidseitig. Ursprung = Plattenmitte; auf die x-Platte bei (0, 0, 2.92)
    oder um 90° gedreht auf die y-Platte bei (0, 0, 2.6) setzen."""
    t = schrift(STRASSEN[name], 1.0, (0, -0.027, 0), lack(WEISS), breit=0.82, hoch=0.125, beide=True)
    return fuege(name, t)


# ---------------------------------------------------------------- Verkehrszeichen
Y0 = -0.075                                                       # Vorderseite der Schildplatte


def pfosten(t, zc, rueck, bolz=(-0.12, 0.12)):
    """Verzinkter Pfosten Ø 0.1 mit Fußflansch und Kappe, Schellen mit Bolzenköpfen vorn, graue Rückseite (Umriss rueck)."""
    M, D = mat('metall', '9aa3aa'), mat('metall', '5f666e')
    t.append(dreh([(0.1, 0), (0.1, 0.05), (0.05, 0.09)], D, 8, deckel='u'))
    top = max(z for x, z in rueck) - 0.03
    t.append(dreh([(0.05, 0.09), (0.048, top), (0.056, top + 0.01), (0.045, top + 0.05), (0, top + 0.065)], M, 8, deckel=False))
    for dz in bolz:
        t.append(kasten((0.13, 0.12, 0.05), (0, -0.012, zc + dz), D, 0.012))
        t.append(bolzen((0, Y0 - 0.005, zc + dz), D, 0.017, 0.008))
    t.append(setze(flach(rueck, 0.0, mat('metall', '8a9096')), ROT(PI), T(0, Y0 + 0.023, 0)))


def schild_auf(t, umriss, zc, rand, farbe):
    """Schildplatte 2 cm, gefast: weißer Grund (Rand), farbige Fläche davor."""
    t.append(r(W.prisma('t', umriss, Y0, Y0 + 0.02, lack(WEISS)), 0.006))
    t.append(flach(rand, Y0 - 0.004, lack(farbe)))


def stop():
    t = []; zc = 2.2
    pfosten(t, zc, eck(8, 0.43, 0, zc, PI / 8), (-0.25, 0.25))
    schild_auf(t, eck(8, 0.45, 0, zc, PI / 8), zc, eck(8, 0.41, 0, zc, PI / 8), 'c8302a')
    t += schrift('STOP', 1.0, (0, Y0 - 0.011, zc), lack(WEISS), breit=0.58, hoch=0.22)
    return fuege('verkehrsschild_stop', t)


def einbahn():
    t = []; zc = 2.25
    pfosten(t, zc, rund_rechteck(0.9, 0.32, 0.04, 0, zc), (-0.08, 0.08))
    schild_auf(t, rund_rechteck(0.92, 0.34, 0.045, 0, zc), zc, rund_rechteck(0.86, 0.28, 0.03, 0, zc), SCHWARZ)
    pf = [(-0.37, zc - 0.07), (0.14, zc - 0.07), (0.14, zc - 0.125), (0.39, zc), (0.14, zc + 0.125), (0.14, zc + 0.07), (-0.37, zc + 0.07)]
    t.append(flach(pf, Y0 - 0.008, lack(WEISS)))
    t += schrift('ONE WAY', 1.0, (-0.11, Y0 - 0.013, zc), lack(SCHWARZ), breit=0.42, hoch=0.08)
    return fuege('verkehrsschild_einbahn', t)


def halt_verboten():
    t = []; zc = 2.25; n = fein(16, 40)
    pfosten(t, zc, eck(n, 0.33, 0, zc), (-0.28, 0.28))
    schild_auf(t, eck(n, 0.35, 0, zc), zc, eck(n, 0.33, 0, zc), 'd0302a')
    t.append(flach(eck(n, 0.26, 0, zc), Y0 - 0.008, lack('2a5ab8')))
    o = flach([(-0.27, -0.045), (0.27, -0.045), (0.27, 0.045), (-0.27, 0.045)], Y0 - 0.012, lack('d0302a'))
    t.append(setze(o, ROT(PI / 4, 'Y'), T(0, 0, zc)))
    zz = 1.76                                                       # Zusatzschild
    D = mat('metall', '5f666e')
    t.append(kasten((0.13, 0.12, 0.05), (0, -0.012, zz), D, 0.012))
    t.append(r(W.prisma('t', rund_rechteck(0.52, 0.18, 0.025, 0, zz), Y0, Y0 + 0.02, lack(WEISS)), 0.006))
    t.append(setze(flach(rund_rechteck(0.5, 0.16, 0.02, 0, zz), 0.0, mat('metall', '8a9096')), ROT(PI), T(0, Y0 + 0.023, 0)))
    t.append(flach(rund_rechteck(0.48, 0.14, 0.015, 0, zz), Y0 - 0.003, lack(SCHWARZ)))
    t.append(flach(rund_rechteck(0.45, 0.11, 0.01, 0, zz), Y0 - 0.006, lack(WEISS)))
    t += schrift('TOW AWAY', 1.0, (0, Y0 - 0.01, zz), lack(SCHWARZ), breit=0.38, hoch=0.07)
    return fuege('verkehrsschild_halt_verboten', t)


def fussgaenger():
    t = []; zc = 2.2; S = lack(SCHWARZ)
    pfosten(t, zc, rund_rechteck(0.62, 0.62, 0.04, 0, zc), (-0.27, 0.27))
    schild_auf(t, rund_rechteck(0.66, 0.66, 0.055, 0, zc), zc, rund_rechteck(0.6, 0.6, 0.04, 0, zc), '2a5ab8')
    t.append(flach([(-0.26, zc - 0.22), (0.26, zc - 0.22), (0, zc + 0.25)], Y0 - 0.008, lack(WEISS)))
    figur = [eck(8, 0.036, 0.02, 0.1), [(-0.027, 0.057), (0.032, 0.062), (0.022, -0.046), (-0.037, -0.052)],
             [(-0.005, -0.04), (0.032, -0.035), (0.084, -0.155), (0.05, -0.168)], [(-0.037, -0.046), (0.0, -0.04), (-0.052, -0.165), (-0.09, -0.152)],
             [(0.02, 0.052), (0.047, 0.036), (0.084, -0.032), (0.057, -0.042)], [(-0.02, 0.052), (-0.004, 0.031), (-0.073, -0.021), (-0.09, -0.005)]]
    for p in figur:
        t.append(flach([(x, z + zc) for x, z in p], Y0 - 0.013, S))
    for k in range(4):
        x0 = -0.18 + k * 0.1
        t.append(flach([(x0, zc - 0.21), (x0 + 0.064, zc - 0.21), (x0 + 0.064, zc - 0.186), (x0, zc - 0.186)], Y0 - 0.012, S))
    return fuege('verkehrsschild_fussgaenger', t)


# ---------------------------------------------------------------- Litfaßsäule
R_LF = 0.6


def plakat_lf(nr):
    """Ein Plakat flach (x -0.42..0.42, z 0.5..2.5), wird danach um die Säule gewickelt."""
    t = []; y1, y2, y3 = -0.012, -0.028, -0.045; n = fein(4, 16)
    F = lambda h: mat('lack', h)
    def text(s, z, h, f, b=0.74):
        t.extend(schrift(s, 1.0, (0, y3, z), F(f), breit=b, hoch=h))
    if nr == 0:                                                     # Radio: Klangwellen
        t.append(band(-0.42, 0.42, 0.5, 2.5, y1, F('1d3f8f'), n))
        t.append(faecher(eck(fein(8, 24), 0.13, 0, 1.95), y2, F('ffc93a'), (0, 1.95)))
        for k, rr in enumerate((0.24,) if not FEIN else (0.22, 0.31)):
            bo = [(rr * math.cos(a), 1.95 + rr * math.sin(a)) for a in [PI * (0.25 + 0.5 * i / 5) for i in range(6)]]
            for s in (-1, 1):
                aus = [(s * x, z) for x, z in bo]; inn = [(s * x * (rr - 0.045) / rr, 1.95 + (z - 1.95) * (rr - 0.045) / rr) for x, z in bo]
                t.append(streifen(aus, inn, y2, F('ff7a2a')))
        text('WAVE', 1.38, 0.2, 'f4f1e8'); text('44', 1.05, 0.26, 'ffc93a'); text('RADIO', 0.72, 0.12, 'f4f1e8', 0.5)
    elif nr == 1:                                                   # Limonade: Sonne und Flasche
        t.append(band(-0.42, 0.42, 0.5, 2.5, y1, F('ffc93a'), n))
        t.append(faecher(stern(10, 0.3, 0.2, 0, 2.05), y2, F('ff7a2a'), (0, 2.05)))
        t.append(faecher(eck(fein(8, 24), 0.17, 0, 2.05), y2 - 0.008, F('ffe98a'), (0, 2.05)))
        fl = [(-0.07, 1.12), (0.07, 1.12), (0.07, 1.42), (0.03, 1.52), (0.03, 1.62), (-0.03, 1.62), (-0.03, 1.52), (-0.07, 1.42)]
        t.append(faecher(fl, y2, F('2f8a4a'), (0, 1.35)))
        text('SUNNY', 0.92, 0.15, 'c8302a'); text('FIZZ', 0.66, 0.17, 'c8302a')
    elif nr == 2:                                                   # Theater: großer Stern
        t.append(band(-0.42, 0.42, 0.5, 2.5, y1, F('8a1c2a'), n))
        t.append(faecher(stern(5, 0.3, 0.13, 0, 1.98), y2, F('f0b93a'), (0, 1.98)))
        text('STAR', 1.42, 0.16, 'f4f1e8'); text('THEATER', 1.16, 0.12, 'f4f1e8')
    else:                                                           # Brask Bau: Warnstreifen und Kran
        t.append(band(-0.42, 0.42, 0.5, 2.5, y1, F('f2c21a'), n))
        for k in range(5):
            x0 = -0.42 + k * 0.18
            t.append(flach([(x0, 2.3), (x0 + 0.09, 2.3), (x0 + 0.17, 2.45), (x0 + 0.08, 2.45)], y2, F('23262c')))
        for p in ([(-0.2, 1.42), (-0.14, 1.42), (-0.14, 2.12), (-0.2, 2.12)], [(-0.3, 2.1), (0.3, 2.1), (0.3, 2.16), (-0.3, 2.16)],
                  [(0.2, 1.8), (0.215, 1.8), (0.215, 2.1), (0.2, 2.1)], [(0.16, 1.72), (0.255, 1.72), (0.255, 1.8), (0.16, 1.8)]):
            t.append(flach(p, y2, F('23262c')))
        text('BRASK', 1.2, 0.17, '23262c'); text('WE BUILD', 0.94, 0.085, '23262c', 0.6); text('TOMORROW', 0.8, 0.085, '23262c', 0.6)
    return t


def litfass():
    """Litfaßsäule 3.3 m, Ø 1.2 m: Sockel, vier Plakate, Gesims, Kuppel mit Spitze."""
    G = lack('2f5a46'); _, GOLD = L._e(); t = []; n = fein(10, 40)
    t.append(dreh([(0.7, 0), (0.7, 0.14), (0.62, 0.42)], G, n, deckel=False))
    t.append(dreh([(0.6, 0.42), (0.6, 2.58)], G, n, deckel=False))
    t.append(dreh([(0.6, 2.58), (0.71, 2.7)], G, n, deckel=False))
    t.append(dreh([(0.71, 2.7), (0.71, 2.8)], GOLD, n, deckel=False))
    t.append(dreh([(0.71, 2.8), (0.64, 2.84)], G, n, deckel=False))
    t.append(dreh([(0.64, 2.84), (0.55, 2.95), (0.3, 3.05), (0, 3.09)] if not FEIN else [(0.64, 2.84), (0.56, 2.94), (0.38, 3.03), (0.08, 3.08), (0, 3.09)], G, n, deckel=False))
    t.append(dreh([(0.0, 3.06), (0.08, 3.12), (0.03, 3.2), (0, 3.33)], GOLD, 6, deckel=False))
    for k in range(4):
        t += wickle(plakat_lf(k), R_LF, k * PI / 2)
    return fuege('litfass', t)


# ---------------------------------------------------------------- Plakatwand und Dachreklame
def strahler(t, xs, z, tiefe=0.8):
    """Schwanenhals-Strahler über der Tafel, Glas (leucht) nach unten zur Tafel."""
    D, Lc = lack('2a2d33'), mat('leucht', 'fff1c8')
    for x in xs:
        t.append(rohr([(x, 0.06, z), (x, 0.06, z + 0.3), (x, -tiefe * 0.6, z + 0.42), (x, -tiefe, z + 0.4)], 0.035, D, ecken=4))
        o = kasten((0.44, 0.32, 0.15), (0, 0, 0), D, 0.025); setze(o, ROT(-0.45, 'X'), T(x, -tiefe - 0.08, z + 0.36)); t.append(o)
        o = quader('t', (0.36, 0.24, 0.02), (0, 0, -0.075), Lc); setze(o, ROT(-0.45, 'X'), T(x, -tiefe - 0.08, z + 0.36)); t.append(o)


def plakatwand():
    """Freistehende Plakatwand 6 x 3 m auf zwei Beinen (Tafel 3.3 - 6.3 m), Laufsteg, Leiter, drei Strahler.
    Plakat: Festival of Lights."""
    St, Gr, D = mat('metall', '4a5058'), lack('2f5a46'), lack('2a2d33'); t = []
    for x in (-1.9, 1.9):
        t.append(kasten((0.3, 0.3, 3.3), (x, 0.2, 1.75), St, 0.03))
        t.append(quader('t', (0.75, 0.75, 0.3), (x, 0.2, 0.15), mat('stein', 'b8b2a4')))
    t.append(kasten((6.3, 0.14, 3.3), (0, 0.07, 4.8), D, 0.04))
    t.append(ring_xz([(3.15, 3.15), (-3.15, 3.15), (-3.15, 6.45), (3.15, 6.45)], [(3.0, 3.3), (-3.0, 3.3), (-3.0, 6.3), (3.0, 6.3)], -0.07, 0.0, Gr))
    t.append(quader('t', (6.2, 0.8, 0.07), (0, -0.45, 3.05), mat('metall', '6a7078')))
    for x in (-1.9, 1.9):
        t.append(stab([(x, 0.06, 2.4), (x, -0.8, 3.02)], 0.06, 0.08, St))
    for x in (2.15, 2.5):                                          # Leiter am rechten Bein
        t.append(quader('t', (0.06, 0.06, 3.0), (x, -0.12, 1.5), St))
    for k in range(5):
        t.append(quader('t', (0.4, 0.04, 0.04), (2.325, -0.12, 0.45 + k * 0.55), St))
    y1, y2, y3 = -0.012, -0.024, -0.036; F = lack
    t.append(flach([(-3, 3.3), (3, 3.3), (3, 6.3), (-3, 6.3)], y1, F('1d2f6b')))
    sky = [(-3, 3.3), (3, 3.3), (3, 3.9), (2.5, 3.9), (2.5, 4.15), (2.0, 4.15), (2.0, 3.8), (1.2, 3.8), (1.2, 4.3), (0.9, 4.45), (0.6, 4.3), (0.6, 3.75),
           (-0.6, 3.75), (-0.6, 4.05), (-1.3, 4.05), (-1.3, 3.85), (-2.2, 3.85), (-2.2, 4.25), (-2.6, 4.25), (-2.6, 3.95), (-3, 3.95)]
    t.append(flach(sky, y2, F('141c3e')))
    for (x, z, ra, f) in ((-2.05, 5.55, 0.5, 'ffcf3a'), (2.15, 5.6, 0.42, 'ff5a8a'), (1.25, 4.95, 0.26, '4ad8e8')):
        t.append(faecher(stern(8, ra, ra * 0.35, x, z), y2, F(f), (x, z)))
    t += schrift('FESTIVAL OF LIGHTS', 1.0, (0, y3, 5.0), F('f4f1e8'), breit=4.3, hoch=0.42)
    t += schrift('SATURDAY 8 PM', 1.0, (0, y3, 4.45), F('ffcf3a'), breit=2.6, hoch=0.24)
    strahler(t, (-2.0, 0.0, 2.0), 6.45)
    return fuege('plakatwand', t)


def dachreklame():
    """Dachreklame 8 x 4 m (Tafel 1.9 - 6.1 m über dem Dach) auf drei Gitterböcken. Ursprung auf Dachhöhe.
    Plakat: The Daily Beacon."""
    St, D, C = mat('metall', '3a3f48'), lack('2a2d33'), lack('e9e4d6'); t = []
    for x in (-3.2, 0.0, 3.2):
        t.append(quader('t', (0.16, 0.16, 6.1), (x, 0.25, 3.05), St))
        sy = lambda z: 2.2 - 1.95 * z / 4.8                         # Strebe hinten
        t.append(stab([(x, 2.2, 0.0), (x, 0.25, 4.8)], 0.12, 0.12, St))
        for z in (1.2, 2.6):
            t.append(stab([(x, 0.25, z), (x, sy(z), z)], 0.08, 0.08, St, deckel=False))
        for z0, z1 in ((0.05, 1.2), (1.2, 2.6), (2.6, 3.9)):
            t.append(stab([(x, 0.25, z1), (x, sy(z0), z0)], 0.06, 0.06, St, deckel=False))
        t.append(quader('t', (0.4, 2.4, 0.06), (x, 1.2, 0.03), St))
    t.append(quader('t', (6.6, 0.1, 0.1), (0, 0.25, 1.2), St))
    t.append(kasten((8.2, 0.16, 4.2), (0, 0.03, 4.0), D, 0.04))
    t.append(ring_xz([(4.1, 1.9), (-4.1, 1.9), (-4.1, 6.1), (4.1, 6.1)], [(3.95, 2.05), (-3.95, 2.05), (-3.95, 5.95), (3.95, 5.95)], -0.12, -0.05, C))
    y1, y2, y3 = -0.062, -0.074, -0.086; F = lack
    t.append(flach([(-3.95, 2.05), (3.95, 2.05), (3.95, 5.95), (-3.95, 5.95)], y1, F('f1e6c8')))
    t.append(flach([(-1.95, 5.0), (3.95, 5.0), (3.95, 5.95), (-1.95, 5.95)], y2, F('1e2024')))
    t.append(flach([(-1.6, 3.35), (3.6, 3.35), (3.6, 3.45), (-1.6, 3.45)], y2, F('c8302a')))
    xl = -3.0                                                       # Leuchtturm mit Strahlen
    for k in range(4):
        z0, z1 = 2.2 + k * 0.55, 2.75 + k * 0.55
        w0, w1 = 0.42 - k * 0.07, 0.42 - (k + 1) * 0.07
        t.append(flach([(xl - w0, z0), (xl + w0, z0), (xl + w1, z1), (xl - w1, z1)], y2, F('c8302a' if k % 2 == 0 else 'f4f1e8')))
    t.append(flach([(xl - 0.22, 4.4), (xl + 0.22, 4.4), (xl + 0.22, 4.75), (xl - 0.22, 4.75)], y2, F('ffcf3a')))
    t.append(flach([(xl - 0.3, 4.75), (xl + 0.3, 4.75), (xl, 5.05)], y2, F('1e2024')))
    for s in (-1, 1):
        t.append(flach([(xl + s * 0.2, 4.58), (xl + s * 0.95, 4.25), (xl + s * 0.95, 4.95)], y3 + 0.006, F('ffe98a')))
    t += schrift('THE DAILY BEACON', 1.0, (1.0, y3, 5.47), F('f4f1e8'), breit=5.4, hoch=0.48)
    t += schrift('READ ALL ABOUT IT!', 1.0, (1.0, y3, 3.95), F('1e2024'), breit=5.0, hoch=0.42)
    strahler(t, (-2.6, 0.0, 2.6), 6.1)
    return fuege('dachreklame', t)
