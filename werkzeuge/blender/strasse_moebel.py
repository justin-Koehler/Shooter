"""Straßenmöbel III: Haltestelle, Telefonzelle, Briefkasten, Bank, Papierkorb, Hydrant, Blumenkübel, Fahrradständer,
Poller und die Vögel (Taube, Möwe; Körper und EIN Flügel, Gelenk im Ursprung, Flügel nach +x, Vorderkante nach -y)."""
import math, random
import bpy
from mathutils import Matrix
from mathutils import Vector
from gemeinsam import mat, quader, zylinder, kugel, fuege
from strasse_hilfe import (FEIN, PI, ROT, T, fein, r, kasten, bolzen, dreh, stab, rohr, spirale, linie, flach, eck, rund_rechteck, stern,
                           schrift, setze, kanten, netz)
import strasse_licht as L
from strasse_schilder import faecher, lack
import wache9 as W

PUTZ = lambda: mat('putz', 'ffffff')
PUTZ2 = lambda: mat('putz', '9a9a9a')                      # dunklerer Zweitton derselben Spielfarbe
SCHULTER = {'taube': (0.0, -0.03, 0.2), 'moewe': (0.0, -0.05, 0.33)}     # Flügelgelenk im Körper (Mitte), Halbbreite 0.06 / 0.1


def quer_x(o, x=0.0):
    """Fläche aus der x-z-Ebene (schaut nach -y) in die y-z-Ebene drehen: schaut dann nach +x, liegt bei x."""
    return setze(o, ROT(PI / 2), T(x, 0, 0))


# ---------------------------------------------------------------- Haltestelle 3.8 x 1.6 x 2.7
def haltestelle():
    """Wartehäuschen, offen nach -y: Glasrückwand, Glasseite links, beleuchtete Werbetafel rechts (licht), Bank,
    Bushaltestellen-Schild vorn links (x = -2.35)."""
    St, G, D = lack('2f5a46'), mat('glas', '9fc4d8'), lack('2a2d33'); t = []
    for x in (-1.85, 0.0, 1.85):
        for y in ((-0.6, 0.62) if x else (0.62,)):
            t.append(kasten((0.1, 0.1, 2.45), (x, y, 1.225), St, 0.025) if x else quader('t', (0.1, 0.1, 2.45), (x, y, 1.225), St))
    bo = [(y, 2.42 + 0.22 * math.cos((y - 0.05) / 0.95 * PI / 2)) for y in [-0.9 + 1.8 * i / fein(5, 12) for i in range(fein(5, 12) + 1)]]
    pr = bo + [(y, z + 0.1) for y, z in bo[::-1]]
    t.append(kanten(setze(W.prisma('t', [(-y, z) for y, z in pr], -2.0, 2.0, St), ROT(-PI / 2)), 30))
    t.append(quader('t', (4.0, 0.06, 0.14), (0, -0.92, 2.5), lack('f2c21a')))
    for x0, x1 in ((-1.8, -0.05), (0.05, 1.8)):                     # Glasrückwand
        t.append(quader('t', (x1 - x0, 0.03, 1.95), ((x0 + x1) / 2, 0.62, 1.3), G))
    t.append(quader('t', (0.03, 1.1, 1.95), (-1.85, 0.0, 1.3), G))
    t.append(quader('t', (3.7, 0.07, 0.09), (0, 0.62, 0.3), St))
    t.append(kasten((0.16, 1.24, 2.0), (1.85, 0.0, 1.3), D, 0.03))   # Werbetafel, beidseitig licht
    Lw, F = mat('licht', 'fff1d8'), lambda h: mat('licht', h)
    for s in (-1, 1):
        bild = [flach([(-0.55, 0.35), (0.55, 0.35), (0.55, 2.25), (-0.55, 2.25)], -0.085, F('2a5ab8')),
                faecher(eck(fein(8, 24), 0.32, 0, 1.75), -0.095, F('ffc93a'), (0, 1.75)),
                flach([(-0.55, 0.35), (0.55, 0.35), (0.55, 0.75), (-0.55, 0.75)], -0.095, F('ff7a2a'))]
        bild += schrift('WAVE 44', 1.0, (0, -0.105, 1.1), F('fff1d8'), breit=0.9, hoch=0.2)
        for o in bild:
            setze(o, ROT(PI / 2 if s > 0 else -PI / 2), T(1.85, 0, 0)); t.append(o)
    for x in (-1.2, 0.6):                                          # Bank an der Rückwand
        t.append(quader('t', (0.07, 0.4, 0.07), (x, 0.4, 0.45), D))
        t.append(quader('t', (0.07, 0.07, 0.46), (x, 0.56, 0.23), D))
    for k in range(3):
        t.append(quader('t', (2.6, 0.12, 0.05), (-0.3, 0.26 + k * 0.14, 0.5), mat('matt', 'b0743c')))
    P, n = mat('metall', '9aa3aa'), fein(12, 32)                   # Haltestellenschild
    t.append(dreh([(0.04, 0), (0.035, 2.95)], P, 8, deckel=False))
    sch = [flach(eck(n, 0.27, 0, 2.62), -0.02, lack('f2c21a')), flach(eck(n, 0.22, 0, 2.62), -0.026, lack('2f8a4a'))]
    sch += schrift('BUS', 1.0, (0, -0.032, 2.62), lack('f4f1e8'), breit=0.3, hoch=0.13)
    for o in list(sch):                                           # Rückseite
        k = o.copy(); k.data = o.data.copy(); bpy.context.collection.objects.link(k); sch.append(setze(k, ROT(PI)))
    sch.append(kanten(W.prisma('t', eck(n, 0.27, 0, 2.62), -0.015, 0.015, P), 30))
    for o in sch:
        setze(o, ROT(PI / 2), T(-2.35, -0.6, 0)); t.append(o)
    t.append(quader('t', (0.07, 0.36, 0.48), (-2.35, -0.6, 1.9), lack('f4f1e8')))
    for s in (-1, 1):                                              # Liniennummer auf dem Fahrplan
        for o in [flach(rund_rechteck(0.2, 0.12, 0.02, 0, 2.05), -0.02, lack('2f8a4a'))] + schrift('44', 1.0, (0, -0.026, 2.05), lack('f4f1e8'), breit=0.14, hoch=0.08):
            setze(o, ROT(PI / 2 if s > 0 else -PI / 2), T(-2.35 + s * 0.016, -0.6, 0)); t.append(o)
    return fuege('haltestelle', t)


# ---------------------------------------------------------------- Telefonzelle 1.1 x 1.1 x 2.95
def telefonzelle():
    """Eigene Zelle im King's-Row-Geist: runde Eckpfosten, Sprossenfenster, Leuchtband TELEPHONE vorn und hinten,
    Kissendach mit Goldknauf. 'putz_ffffff' = Lackfarbe (das Spiel färbt, Probe rot). Tür vorn (-y)."""
    P, G, D, Lw = PUTZ(), mat('glas', 'bcd8e4'), lack('2a2d33'), mat('licht', 'fff6dc'); _, GOLD = L._e(); t = []
    t.append(r(quader('t', (1.12, 1.12, 0.14), (0, 0, 0.07), D), 0.03))
    for sx in (-1, 1):
        for sy in (-1, 1):
            t.append(r(quader('t', (0.15, 0.15, 2.36), (sx * 0.47, sy * 0.47, 1.32), P), 0.04))
    t.append(r(quader('t', (1.08, 1.08, 0.3), (0, 0, 2.6), P), 0.04))
    t.append(r(quader('t', (1.18, 1.18, 0.1), (0, 0, 2.8), P), 0.03))
    t.append(dreh([(0.8, 2.85), (0.76, 2.95), (0.5, 3.04), (0, 3.08)], P, 4, phase=PI / 4, deckel=False, hart=30))
    t.append(dreh([(0, 3.06), (0.07, 3.1), (0.06, 3.17), (0, 3.22)], GOLD, 6, deckel=False))
    for k in range(4):                                             # vier Seiten: Glas, Sprossen, Sockelblech, Leuchtband
        a = k * PI / 2; S = []
        S.append(quader('t', (0.8, 0.02, 1.75), (0, -0.44, 1.32), G))
        S.append(quader('t', (0.82, 0.05, 0.3), (0, -0.45, 0.3), P))
        S.append(quader('t', (0.05, 0.05, 1.8), (0, -0.46, 1.32), P))
        for z in (0.88, 1.44, 2.0):
            S.append(quader('t', (0.82, 0.04, 0.04), (0, -0.46, z), P))
        S.append(quader('t', (0.8, 0.02, 0.17), (0, -0.552, 2.6), Lw))
        if k in (0, 2):
            S += schrift('TELEPHONE', 1.0, (0, -0.567, 2.6), D, breit=0.66, hoch=0.085)
        if k == 0:                                                 # Türgriff
            S.append(quader('t', (0.04, 0.05, 0.2), (0.3, -0.5, 1.15), GOLD))
        for o in S:
            setze(o, ROT(a)); t.append(o)
    t.append(quader('t', (0.3, 0.12, 0.38), (0, 0.36, 1.35), D))   # Apparat an der Rückwand
    t.append(quader('t', (0.07, 0.06, 0.24), (-0.1, 0.27, 1.38), mat('metall', '15161a')))
    return fuege('telefonzelle', t)


# ---------------------------------------------------------------- kleine Dinge
def briefkasten():
    """Säulenbriefkasten Ø 0.56, 1.5 m. 'putz_ffffff' (Probe rot). Einwurf vorn (-y)."""
    P, D = PUTZ(), lack('2a2d33'); _, GOLD = L._e(); n = fein(12, 32); t = []
    t.append(dreh([(0.31, 0), (0.31, 0.08), (0.27, 0.12)], D, n, deckel='u'))
    t.append(dreh([(0.27, 0.12), (0.26, 1.18), (0.3, 1.22), (0.3, 1.29), (0.25, 1.33), (0.2, 1.42), (0.1, 1.49), (0, 1.5)], P, n, deckel=False))
    t.append(dreh([(0.268, 0.28), (0.268, 0.36)], PUTZ2(), n, deckel=False))
    t.append(dreh([(0.305, 1.23), (0.305, 1.28)], PUTZ2(), n, deckel=False))
    t.append(kasten((0.26, 0.03, 0.12), (0, -0.262, 0.62), lack('f4f1e8'), 0.008))
    t += schrift('POST', 1.0, (0, -0.28, 0.62), D, breit=0.2, hoch=0.065)
    for x in (-0.15, 0.15):
        t.append(bolzen((x, -0.255, 0.95), mat('metall', '5a5f66'), 0.016, 0.012))
    t.append(r(quader('t', (0.34, 0.08, 0.07), (0, -0.25, 1.05), D), 0.02))
    t.append(r(quader('t', (0.4, 0.1, 0.04), (0, -0.27, 1.1), P), 0.015))
    t.append(flach(stern(5, 0.07, 0.03, 0, 1.25), -0.27, GOLD))
    return fuege('briefkasten', t)


def bank():
    """Parkbank 1.9 m: gusseiserne Wangen aus Schnörkeln, Holzlatten. Sitz vorn (-y)."""
    E, GOLD = L._e(); H = mat('matt', 'b0743c'); t = []; n = fein(5, 12)
    for x in (-0.86, 0.86):
        wa = [stab([(x, 0.26, 0.03), (x, 0.22, 0.2), (x, 0.19, 0.42), (x, 0.21, 0.6), (x, 0.26, 0.78), (x, 0.3, 0.9)], 0.05, 0.06, E),
              stab([(x, -0.28, 0.03), (x, -0.23, 0.2), (x, -0.21, 0.42), (x, -0.22, 0.62)], 0.05, 0.06, E),
              stab([(x, -0.24, 0.42), (x, 0.2, 0.42)], 0.05, 0.05, E),
              stab([(x, 0.22, 0.64), (x, -0.22, 0.64)] + [p for p in spirale((x, -0.24, 0.57), (0, -1, 0), (0, 0, 1), 0.07, 0.02, PI / 2, PI / 2 - 2 * PI * 0.9, n + 2)][1:], 0.05, 0.05, E),
              stab(spirale((x, 0.0, 0.25), (0, -1, 0), (0, 0, 1), 0.15, 0.03, PI / 2, PI / 2 - 2 * PI * 1.1, n + 4), 0.045, 0.045, E),
              kugel('t', 0.03, (x, 0.0, 0.25), GOLD, 1)]
        t += wa
    for k in range(4):
        t.append(r(quader('t', (1.92, 0.1, 0.04), (0, -0.2 + k * 0.12, 0.46), H), 0.012))
    for k in range(3):
        z = 0.58 + k * 0.12; y = 0.2 + (z - 0.6) * 0.5
        o = r(quader('t', (1.92, 0.1, 0.035), (0, 0, 0), H), 0.012); setze(o, ROT(-1.1, 'X'), T(0, y - 0.02, z)); t.append(o)
    return fuege('bank', t)


def papierkorb():
    """Papierkorb Ø 0.54, 1.05 m: Korb 'putz_ffffff' (Probe grün) in einem Eisenkäfig mit Kuppeldeckel, Einwurf vorn."""
    E, GOLD = L._e(); P = PUTZ(); n = fein(10, 28); t = []
    t.append(dreh([(0.24, 0), (0.24, 0.05), (0.19, 0.09)], E, n, deckel='u'))
    t.append(dreh([(0.19, 0.09), (0.23, 0.2), (0.23, 0.84)], P, n, deckel=False))
    for z in (0.18, 0.84):
        t.append(dreh([(0.25, z - 0.03), (0.25, z + 0.03)], E, n))
    for k in range(6):
        a = PI / 6 + k * PI / 3; c, s = math.cos(a), math.sin(a)
        t.append(stab([(0.24 * c, 0.24 * s, 0.18), (0.25 * c, 0.25 * s, 0.84)], 0.04, 0.03, E, (-s, c, 0), False))
    t.append(dreh([(0.27, 0.87), (0.27, 0.9), (0.22, 0.97), (0.12, 1.01), (0, 1.02)], E, n, deckel='u'))
    t.append(dreh([(0, 1.0), (0.04, 1.03), (0, 1.07)], GOLD, 6, deckel=False))
    t.append(flach([(-0.11, 0.66), (0.11, 0.66), (0.11, 0.8), (-0.11, 0.8)], -0.235, mat('matt', '15161a')))
    t.append(flach(stern(5, 0.06, 0.025, 0, 0.5), -0.238, GOLD))
    t.append(dreh([(0.232, 0.3), (0.232, 0.36)], PUTZ2(), n, deckel=False))
    return fuege('papierkorb', t)


def hydrant():
    """Hydrant 0.85 m: Körper 'putz_ffffff' (Probe rot), Kappen und Muttern Metall. Großer Stutzen vorn (-y)."""
    P, M = PUTZ(), mat('metall', '5a5f66'); n = fein(10, 28); t = []
    t.append(dreh([(0.21, 0), (0.21, 0.06), (0.15, 0.09)], M, n, deckel='u'))
    t.append(dreh([(0.15, 0.09), (0.14, 0.5), (0.17, 0.52)], P, n, deckel=False))
    t.append(dreh([(0.17, 0.52), (0.17, 0.58), (0.14, 0.64), (0.08, 0.72), (0.06, 0.74)], PUTZ2(), n, deckel=False))
    for k in range(6):
        a = k * PI / 3 + PI / 6
        t.append(bolzen((0.175 * math.cos(a), 0.175 * math.sin(a), 0.06), M, 0.018, 0.015, '+z'))
    t.append(dreh([(0.05, 0.73), (0.05, 0.8), (0.0, 0.82)], M, 5, deckel=False))
    for s in (-1, 1):
        o = dreh([(0.0, 0.1), (0.055, 0.1), (0.055, 0.2), (0.065, 0.2), (0.065, 0.24), (0.04, 0.26)], P, 8, deckel=False)
        setze(o, ROT(s * PI / 2, 'Y'), T(0, 0, 0.42)); t.append(o)
        o = dreh([(0.03, 0.24), (0.03, 0.29), (0, 0.29)], M, 5, deckel=False); setze(o, ROT(s * PI / 2, 'Y'), T(0, 0, 0.42)); t.append(o)
    o = dreh([(0.0, 0.1), (0.08, 0.1), (0.08, 0.2), (0.09, 0.2), (0.09, 0.25), (0.05, 0.27)], P, 8, deckel=False)
    setze(o, ROT(PI / 2, 'X'), T(0, 0, 0.36)); t.append(o)
    o = dreh([(0.035, 0.25), (0.035, 0.3), (0, 0.3)], M, 5, deckel=False); setze(o, ROT(PI / 2, 'X'), T(0, 0, 0.36)); t.append(o)
    return fuege('hydrant', t)


def blumenkuebel():
    """Pflanzkübel 1.1 x 1.1 x 0.6 mit Steinkante, Busch und Blüten. Kübel 'putz_ffffff' (Probe blau)."""
    P, S = PUTZ(), mat('stein', 'd9cdb2'); rnd = random.Random(4); t = []
    t.append(kasten((1.0, 1.0, 0.44), (0, 0, 0.3), P, 0.04))
    t.append(kasten((1.04, 1.04, 0.1), (0, 0, 0.05), PUTZ2(), 0.025))
    t.append(kasten((1.14, 1.14, 0.1), (0, 0, 0.55), S, 0.03))
    t.append(quader('t', (0.92, 0.92, 0.04), (0, 0, 0.59), mat('matt', '4a3626')))
    busch = ((0.0, 0.05, 0.4, '3d7a3c'), (0.27, -0.22, 0.28, '5b9b45'), (-0.29, -0.2, 0.27, '4f8c3c'), (-0.22, 0.3, 0.28, '5b9b45'))
    for x, y, rad, f in busch:
        o = setze(kugel('t', rad, (x, y, 0.6 + rad * 0.55), mat('matt', f), 2, (1, 1, 0.8)))
        for v in o.data.vertices:
            v.co.z = max(v.co.z, 0.58)
        t.append(kanten(o, 70))
    def hoehe(x, y):                                                # Oberfläche der Büsche an (x, y)
        return max([0.6 + rad * 0.55 + 0.8 * rad * math.sqrt(max(0.0, 1 - ((x - bx) ** 2 + (y - by) ** 2) / rad ** 2)) for bx, by, rad, f in busch])
    farben = ('e84a8a', 'f2c21a', 'f4f1e8', '8a5aa0', 'ff7a2a')
    for k in range(16):
        a = -PI / 2 + (k * 2.4 % (2 * PI) - PI) * (0.6 if k % 3 else 1.0); d = 0.14 + 0.34 * ((k * 7) % 5) / 4
        x, y = math.cos(a) * d, math.sin(a) * d
        t.append(kanten(kugel('t', 0.075, (x, y, hoehe(x, y) - 0.01), lack(farben[k % 5]), 1, (1, 1, 0.65)), 70))
    return fuege('blumenkuebel', t)


def fahrradstaender():
    """Fahrradständer 2.2 m: vier Bügel auf zwei Schienen, gelbe Manschetten. Bügel quer zur Straße (in y)."""
    M, Y = mat('metall', '9aa3aa'), lack('f2c21a'); t = []; n = fein(5, 12)
    for y in (-0.3, 0.3):
        t.append(kasten((2.3, 0.1, 0.035), (0, y, 0.0175), M, 0.01))
        for x in (-1.1, 1.1):
            t.append(bolzen((x, y, 0.035), mat('metall', '5a5f66'), 0.02, 0.012, '+z'))
    for x in (-0.84, -0.28, 0.28, 0.84):
        pk = [(x, -0.3, 0.0), (x, -0.3, 0.5)] + [(x, -0.3 * math.cos(PI * i / n), 0.5 + 0.3 * math.sin(PI * i / n)) for i in range(1, n)] + [(x, 0.3, 0.5), (x, 0.3, 0.0)]
        t.append(rohr(pk, 0.042, M, ecken=6, deckel=False))
        t.append(rohr(linie((x, -0.3, 0.5), (x, -0.3, 0.64)), 0.05, Y, ecken=6))
    return fuege('fahrradstaender', t)


def poller():
    """Gusseiserner Poller 0.95 m (Kanonenform) mit Goldring und weißem Rückstrahlband."""
    E, GOLD = L._e(); n = fein(10, 28); t = []
    t.append(dreh([(0.16, 0), (0.16, 0.05), (0.125, 0.09), (0.125, 0.13), (0.1, 0.17), (0.095, 0.55)], E, n, deckel='u'))
    t.append(dreh([(0.095, 0.55), (0.093, 0.62)], lack('f4f1e8'), n, deckel=False))
    t.append(dreh([(0.093, 0.62), (0.09, 0.71), (0.115, 0.73)], E, n, deckel=False))
    t.append(dreh([(0.115, 0.73), (0.115, 0.78)], GOLD, n, deckel=False))
    t.append(dreh([(0.115, 0.78), (0.085, 0.81), (0.095, 0.86), (0.06, 0.92), (0, 0.95)], E, n, deckel=False))
    return fuege('poller', t)


# ---------------------------------------------------------------- Vögel
def vogel(name, L_, farben, schnabel, beine):
    """Körper als Drehkörper entlang y (vorn -y), Kopf, Schnabel, Augen, Schwanz, Beine. L_ = Körperlänge."""
    K, Ko, Ha, Sch, Au, Bn = [mat('matt', f) for f in farben]; s = L_ / 0.3; t = []
    pr = [(0.0, -0.12), (0.06, -0.1), (0.083, -0.06), (0.085, -0.01), (0.07, 0.05), (0.045, 0.1), (0.02, 0.14), (0.0, 0.16)]
    o = dreh([(a * s, b * s) for a, b in pr], K, fein(7, 16), deckel=False, hart=80)
    for v in o.data.vertices:
        v.co.x *= 0.85
    setze(o, ROT(-PI / 2 - 0.22, 'X'), T(0, 0, 0.165 * s)); t.append(o)      # Brust vorn oben, Schwanz hinten unten
    o = dreh([(0.0, -0.01), (0.048, 0.0), (0.036, 0.07), (0.0, 0.09)], Ha, fein(6, 12), deckel=False, hart=80)
    o.data.transform(Matrix.Scale(s, 4)); setze(o, ROT(0.3, 'X'), T(0, -0.085 * s, 0.2 * s)); t.append(o)          # Hals
    o = dreh([(0, -0.035), (0.03, -0.02), (0.034, 0.01), (0.022, 0.035), (0, 0.04)], Ko, fein(6, 12), deckel=False, hart=80)
    o.data.transform(Matrix.Scale(s, 4)); setze(o, T(0, -0.11 * s, 0.285 * s)); t.append(o)
    o = dreh([(0.013, 0.0), (0, 0.045)], Sch, 4, deckel=False)
    o.data.transform(Matrix.Scale(s * schnabel, 4)); setze(o, ROT(PI / 2 + 0.25, 'X'), T(0, -0.135 * s, 0.28 * s)); t.append(o)
    for sx in (-1, 1):
        o = flach(eck(6, 0.008 * s), 0, Au); setze(o, ROT(sx * PI / 2), T(sx * 0.034 * s, -0.122 * s, 0.293 * s)); t.append(o)
    o = W.prisma('t', [(-0.03 * s, 0), (0.03 * s, 0), (0.05 * s, 0.11 * s), (-0.05 * s, 0.11 * s)], -0.006 * s, 0.006 * s, Ko)
    setze(o, ROT(-PI / 2 - 0.35, 'X'), T(0, 0.1 * s, 0.135 * s)); t.append(o)  # Schwanzfächer
    for sx in (-1, 1):
        t.append(quader('t', (0.012 * s, 0.012 * s, beine * s), (sx * 0.03 * s, 0.0, beine * s / 2 + 0.004 * s), Bn))
        t.append(flach([(-0.015 * s, -0.025 * s), (0.015 * s, -0.025 * s), (0.0, 0.015 * s)], 0, Bn))
        setze(t[-1], ROT(-PI / 2, 'X'), T(sx * 0.03 * s, -0.005 * s, 0.003))
    return fuege(name, t)


def fluegel(name, pkt, farben, streifen=()):
    """EIN Flügel, ausgebreitet in der x-y-Ebene, Gelenk im Ursprung, nach +x, Vorderkante -y. Geschlossener Körper.
    pkt = [(x, y)] Umriss; streifen = [(farbe, [(x, y)])] dünne Auflagen oben und unten."""
    t = [kanten(setze(W.prisma('t', [(x, -y) for x, y in pkt], -0.005, 0.005, mat('matt', farben)), ROT(PI / 2, 'X')), 50)]
    for f, p in streifen:
        t.append(kanten(setze(W.prisma('t', [(x, -y) for x, y in p], -0.0065, 0.0065, mat('matt', f)), ROT(PI / 2, 'X')), 50))
    return fuege(name, t)


def taube():
    """Taube, stehend, 0.3 m lang. Flügelgelenk: SCHULTER['taube']."""
    return vogel('taube', 0.3, ('9aa3b0', '4a505a', '4f7a72', 'd8c8a8', 'ff7a3a', 'c8504a'), 1.0, 0.07)


def taube_fluegel():
    """Taubenflügel, Spannweite 0.27 je Seite, zwei dunkle Binden, dunkle Handschwingen."""
    um = [(-0.02, -0.035), (0.08, -0.05), (0.18, -0.04), (0.26, 0.0), (0.27, 0.03), (0.24, 0.06), (0.2, 0.05), (0.17, 0.08), (0.13, 0.07),
          (0.09, 0.09), (0.04, 0.08), (-0.02, 0.06)]
    return fluegel('taube_fluegel', um, '8a929e', [('3e4450', [(0.03, 0.02), (0.15, 0.02), (0.15, 0.035), (0.03, 0.035)]),
                                                   ('3e4450', [(0.04, 0.05), (0.14, 0.05), (0.14, 0.065), (0.04, 0.065)]),
                                                   ('4a505a', [(0.18, -0.038), (0.26, 0.0), (0.27, 0.03), (0.24, 0.06), (0.2, 0.05), (0.18, 0.06)])])


def moewe():
    """Möwe, stehend, 0.5 m lang. Flügelgelenk: SCHULTER['moewe']."""
    return vogel('moewe', 0.5, ('f4f1e8', 'f4f1e8', 'e8e6e0', 'f2c21a', 'f2c21a', 'e8a89a'), 1.25, 0.08)


def moewe_fluegel():
    """Möwenflügel, Spannweite 0.62 je Seite: grau, schwarze Spitze mit weißen Flecken."""
    um = [(-0.03, -0.05), (0.12, -0.075), (0.26, -0.07), (0.42, -0.04), (0.56, 0.0), (0.62, 0.04), (0.55, 0.06), (0.42, 0.07), (0.3, 0.08),
          (0.16, 0.1), (0.04, 0.1), (-0.03, 0.07)]
    return fluegel('moewe_fluegel', um, 'aab4bf', [('1e2024', [(0.45, -0.035), (0.56, 0.0), (0.62, 0.04), (0.55, 0.06), (0.45, 0.07)]),
                                                   ('f4f1e8', [(0.53, 0.02), (0.57, 0.02), (0.57, 0.04), (0.53, 0.04)]),
                                                   ('f4f1e8', [(0.02, 0.085), (0.3, 0.07), (0.3, 0.085), (0.02, 0.1)])])
