"""Straßenmöbel I: Laternen (King's Row), Wandlaterne, Straßenuhr, Ampel. Helfer in strasse_hilfe.py."""
import math
from mathutils import Vector
from gemeinsam import mat, quader, zylinder, kugel, fuege
from strasse_hilfe import (FEIN, PI, ROT, T, fein, r, kasten, bolzen, dreh, stab, rohr, spirale, linie, flach, ring_xz, eck, rund_rechteck,
                           stern, setze, kappe_vorn, kanten)
import wache9 as W

EISEN, GOLDF, GLUT = '1e2b27', 'd9a83a', 'ffd9a0'


def _e():
    return mat('lack', EISEN), mat('gold', GOLDF)


# ---------------------------------------------------------------- Teile
def fuss(t, h=1.0, spar=False):
    """Zierfuß: achteckiger Sockel, Glocke mit Goldband, vier Rippen (nicht bei spar). Oben Radius 0.125 bei z = h."""
    E, G = _e(); n = fein(8 if spar else 10, 20); s = h / 1.0
    t.append(dreh([(0.4, 0), (0.4, 0.11), (0.35, 0.15), (0.31, 0.28)] if not spar else [(0.4, 0), (0.4, 0.11), (0.31, 0.28)], E, 8, deckel='o'))
    pr = [(0.29, 0.28), (0.26, 0.36 * s), (0.2, 0.52 * s), (0.155, 0.7 * s), (0.15, 0.8 * s), (0.21, 0.83 * s), (0.21, 0.92 * s), (0.15, 0.95 * s), (0.125, h)]
    t.append(dreh([pr[k] for k in ((0, 2, 3, 5, 6, 8) if spar else (0, 1, 2, 3, 5, 6, 7, 8))], E, n, deckel=False))
    t.append(dreh([(0.218, 0.85 * s), (0.218, 0.9 * s)], G, n))
    if not spar:
        pr = [(0.2, 0.28), (0.385, 0.28), (0.385, 0.37), (0.33, 0.42 * s), (0.26, 0.55 * s), (0.2, 0.68 * s), (0.155, 0.79 * s), (0.15, 0.6 * s)]
        for k in range(4):
            t.append(setze(W.prisma('t', pr, -0.03, 0.03, E), ROT(PI / 4 + k * PI / 2)))


def schaft(t, z0, z1, r0=0.12, r1=0.1, ringe=()):
    E, G = _e()
    t.append(dreh([(r0, z0), (r1, z1)], E, 16, stern=0.16, deckel=False, hart=30))
    for z in ringe:
        rr = r0 + (r1 - r0) * (z - z0) / (z1 - z0) + 0.03
        t.append(dreh([(rr, z - 0.04), (rr, z + 0.04)], G, fein(10, 20)))


def kapitell(t, z, r0=0.1, breit=0.2, spar=False):
    E, G = _e()
    pr = [(r0, z), (r0 + 0.04, z + 0.06), (breit, z + 0.13), (breit + 0.02, z + 0.17), (breit + 0.02, z + 0.23), (r0 + 0.03, z + 0.27), (0.085, z + 0.3)]
    t.append(dreh([pr[k] for k in ((0, 2, 3, 4, 6) if spar else (0, 1, 2, 4, 5, 6))], E, fein(8 if spar else 10, 20), deckel=False))


def spitze(t, z, rad=0.085, spar=False):
    """Bekrönung: Kragen, Goldkugel, Spitze. Gibt die Höhe der Spitze zurück."""
    E, G = _e(); n = fein(6 if spar else 8, 16)
    t.append(dreh([(rad, z), (rad + 0.05, z + 0.05), (rad + 0.05, z + 0.11), (0.06, z + 0.15)], E, n, deckel='o'))
    pr = [(0.06, z + 0.14), (0.1, z + 0.18), (0.12, z + 0.25), (0.1, z + 0.31), (0.045, z + 0.35), (0.03, z + 0.39), (0, z + 0.5)]
    t.append(dreh([pr[k] for k in ((0, 2, 4, 6) if spar else (0, 1, 2, 3, 4, 6))], G, n, deckel=False))
    return z + 0.5


def arm(t, z, lang=0.95, s=-1, n=None, m=None, ende=True, balken=True):
    """Schnörkelarm in der y-z-Ebene nach s*y: Balken mit Einrollung am Ende, darunter eine große Volute,
    die Pfosten und Balken berührt. Gibt den Hängepunkt der Laterne zurück."""
    E, G = _e(); n = n or fein(5, 12); m = m or fein(9, 30)
    Y = lambda y: s * y
    aus, auf = Vector((0, s, 0)), Vector((0, 0, 1))
    if balken:
        t.append(stab([(0, Y(0.05), z - 0.02)] + [(0, Y(0.05 + (lang - 0.05) * i / n), z + 0.07 * math.sin(PI * i / n)) for i in range(1, n + 1)], 0.065, 0.08, E))
    if ende:                                                     # Einrollung nach oben und zurück
        c = Vector((0, Y(lang), z + 0.11))
        t.append(stab(spirale(c, aus, auf, 0.11, 0.035, -PI / 2, -PI / 2 + 2 * PI * 0.9, fein(6, 16)), 0.06, 0.06, E))
        t.append(kugel('t', 0.04, c, G, 1))
    rv = 0.25 * lang / 0.95                                      # Volute: am Pfosten hoch, unter dem Balken, außen runter, einrollen
    c3 = Vector((0, Y(0.06 + rv), z + 0.01 - rv * 0.8))
    t.append(stab(spirale(c3, aus, auf, rv, 0.05, -5 * PI / 6, -5 * PI / 6 - 2 * PI * 1.35, m), 0.055, 0.06, E))
    t.append(kugel('t', 0.045, c3, G, 1))
    return Vector((0, Y(lang - 0.06), z + 0.04))


def kaefig(t, oben, gr=1.0, leicht=False):
    """Käfiglaterne, hängt am Punkt oben. Sechseckig, Glas leuchtet. Gibt die Mitte des Glases zurück."""
    E, G = _e(); L = mat('leucht', GLUT); x, y, z = oben; g = gr
    t.append(stab(linie((x, y, z + 0.02), (x, y, z - 0.09)), 0.035, 0.035, E, (1, 0, 0)))
    z0 = z - 0.1
    krone = [(0, z0 + 0.08), (0.045, z0 + 0.04), (0.035, z0), (0.09 * g, z0 - 0.03), (0.29 * g, z0 - 0.17 * g), (0.33 * g, z0 - 0.2 * g),
             (0.33 * g, z0 - 0.25 * g), (0.25 * g, z0 - 0.27 * g)]
    if leicht or not FEIN:
        krone = krone[:3] + krone[4:]
    t.append(dreh([(a, b) for a, b in krone], E, 6, ort=(x, y, 0)))
    zt, zb = z0 - 0.27 * g, z0 - 0.27 * g - 0.46 * g
    rt, rb = 0.24 * g, 0.175 * g
    t.append(dreh([(rt, zt), (rb, zb)], L, 6, ort=(x, y, 0)))
    t.append(dreh([(rt + 0.025, zt + 0.01), (rt + 0.02, zt - 0.05)], G, 6, ort=(x, y, 0)))
    ph = 0.0
    if not leicht:
        for k in range(6):
            a = ph + k * PI / 3; ca, sa = math.cos(a), math.sin(a)
            t.append(stab([(x + ca * (rt + 0.01), y + sa * (rt + 0.01), zt), (x + ca * (rb + 0.01), y + sa * (rb + 0.01), zb)], 0.035, 0.035, E, (-sa, ca, 0), False))
    t.append(dreh([(rb + 0.03, zb + 0.02), (rb + 0.03, zb - 0.03), (0.12 * g, zb - 0.1 * g), (0.05, zb - 0.15 * g)] + ([] if leicht or not FEIN else [(0.04, zb - 0.18 * g)]) + ([] if leicht else [(0.065, zb - 0.21 * g)]) + [(0, zb - 0.27 * g)], E, 6, ort=(x, y, 0), deckel=False))
    return Vector((x, y, (zt + zb) / 2))


def banner(t, z0, z1, y0=0.12, y1=0.62):
    """Stadtbanner nach +y, Fläche in der y-z-Ebene. 'putz_ffffff': das Spiel färbt je Laterne."""
    E, G = _e(); P = mat('putz', 'ffffff')
    for z in (z1 + 0.06, z0 + 0.1):
        t.append(stab(linie((0, 0.06, z), (0, y1 + 0.04, z)), 0.04, 0.045, E))
        t.append(kugel('t', 0.045, (0, y1 + 0.07, z), G, 1))
    pr = [(y0, z1), (y1, z1), (y1, z0), ((y0 + y1) / 2, z0 + 0.16), (y0, z0)]
    t.append(setze(W.prisma('t', [(-a, b) for a, b in pr], -0.012, 0.012, P), ROT(-PI / 2)))
    ym, zm = (y0 + y1) / 2, (z0 + z1) / 2 + 0.12                 # Goldstern beidseitig
    for s in (-1, 1):
        o = flach(stern(5, 0.12, 0.05), -0.02, G)
        t.append(setze(o, ROT(PI / 2 if s < 0 else -PI / 2), T(s * 0.0, ym, zm)))


# ---------------------------------------------------------------- Laternen
def laterne():
    """King's-Row-Laterne, 4.8 m: Zierfuß, kannelierter Schaft, Schnörkelarm nach -y, Käfiglaterne, Banner nach +y."""
    t = []
    fuss(t)
    schaft(t, 1.0, 3.5, ringe=(1.6,))
    kapitell(t, 3.5)
    E, G = _e()
    t.append(dreh([(0.085, 3.8), (0.075, 4.27)], E, 8, deckel=False))
    spitze(t, 4.27)
    h = arm(t, 4.12)
    kaefig(t, h)
    banner(t, 2.05, 3.2)
    return fuege('laterne', t)


def laterne_doppel():
    """Doppellaterne für Alleen, 5.4 m: durchgehender Querbalken nach -y und +y, zwei Voluten, zwei Laternen."""
    t = []; E, G = _e()
    fuss(t, 1.1, spar=True)
    schaft(t, 1.1, 4.0, 0.13, 0.105, ringe=(1.7,))
    kapitell(t, 4.0, 0.105, 0.22, spar=True)
    t.append(dreh([(0.085, 4.3), (0.075, 4.85)], E, 8, deckel=False))
    spitze(t, 4.85, spar=True)
    n = fein(4, 20)
    t.append(stab([(0, -1.05 + 2.1 * i / n, 4.62 + 0.06 * math.cos(PI * (i / n - 0.5) * 2) ** 2) for i in range(n + 1)], 0.065, 0.08, E))
    for s in (-1, 1):
        h = arm(t, 4.62, 1.05, s, n=fein(4, 12), m=fein(7, 30), ende=False, balken=False)
        kaefig(t, h + Vector((0, s * 0.02, 0)), 1.0, leicht=True)
    return fuege('laterne_doppel', t)


def wandlaterne():
    """Wandlaterne: Ursprung an der Wand (y = 0) in Höhe des Arms, ragt nach -y."""
    E, G = _e(); t = []
    pl = W.prisma('t', rund_rechteck(0.22, 0.5, 0.06, 0, -0.08), -0.05, 0.0, E); t.append(kanten(pl, 30))
    t.append(setze(dreh([(0.07, 0), (0.07, 0.02), (0.045, 0.04), (0, 0.05)], G, 8), ROT(PI / 2, 'X'), T(0, -0.05, -0.08)))
    h = arm(t, 0.0, 0.68, -1, n=fein(4, 10), m=fein(9, 26))
    kaefig(t, h, 0.85)
    return fuege('wandlaterne', t)


def uhr():
    """Straßenuhr auf Säule, 4.4 m: Trommel mit zwei Zifferblättern (Licht nachts), Goldkranz, Bekrönung."""
    E, G = _e(); D = mat('licht', 'fff4dc'); S = mat('lack', '1c1f24'); t = []
    fuss(t, spar=True)
    schaft(t, 1.0, 2.95)
    kapitell(t, 2.95, 0.1, 0.22, spar=True)
    zc, R = 3.85, 0.44; n = fein(16, 40)
    t.append(dreh([(0.1, 3.24), (0.085, 3.42)], E, 8, deckel=False))
    t.append(setze(dreh([(R, -0.13), (R, 0.13)], E, n, deckel=False), ROT(PI / 2, 'X'), T(0, 0, zc)))
    for s in (-1, 1):                                              # zwei Voluten tragen die Trommel
        c = Vector((s * 0.3, 0, 3.4))
        t.append(stab(spirale(c, Vector((s, 0, 0)), Vector((0, 0, 1)), 0.16, 0.04, -5 * PI / 6, -5 * PI / 6 - 2 * PI * 1.3, fein(9, 26)), 0.07, 0.05, E, (0, 1, 0)))
    for s in (-1, 1):
        t.append(setze(dreh([(R + 0.035, 0.1), (R + 0.035, 0.155), (R - 0.05, 0.155)], G, n, deckel=False), ROT(-PI / 2 * s, 'X'), T(0, 0, zc)))
        bl = [flach(eck(n, R - 0.05), -0.135, D)]
        for k in range(12):                                        # Stundenstriche, groß bei 12/3/6/9
            a = k * PI / 6; gross = k % 3 == 0; lg, br = (0.09, 0.04) if gross else (0.05, 0.02)
            rr = R - 0.1 - lg / 2
            o = flach([(-br / 2, -lg / 2), (br / 2, -lg / 2), (br / 2, lg / 2), (-br / 2, lg / 2)], -0.142, S)
            bl.append(setze(o, ROT(a, 'Y'), T(rr * math.sin(a), 0, rr * math.cos(a))))
        for lg, br, a in ((0.2, 0.05, -PI / 3), (0.3, 0.035, PI / 3)):        # Zeiger: zehn nach zehn
            o = flach([(-br / 2, -0.04), (br / 2, -0.04), (br / 2, lg - 0.05), (0, lg), (-br / 2, lg - 0.05)], -0.15, S)
            bl.append(setze(o, ROT(a, 'Y')))
        bl.append(flach(eck(8, 0.03), -0.158, G))
        for o in bl:
            setze(o, T(0, 0, zc), *([ROT(PI)] if s > 0 else []))
            t.append(o)
    t.append(dreh([(0.16, zc + R - 0.04), (0.2, zc + R + 0.03), (0.09, zc + R + 0.13)], E, 8, deckel=False))
    spitze(t, zc + R + 0.12, 0.08, spar=True)
    return fuege('uhr', t)


# ---------------------------------------------------------------- Ampel
def ampel():
    """Ampel 6 m: Mast mit Ausleger nach -y über die Fahrbahn. ACHTUNG: die Signalköpfe schauen nach -x (zum Verkehr).
    Fußgängerampel und Drücker schauen nach -y."""
    M, Y, K = mat('lack', '2c3136'), mat('lack', 'f2c21a'), mat('lack', '1e2024')
    WEISS = mat('lack', 'f4f1e8'); t = []
    t.append(dreh([(0.26, 0), (0.26, 0.1), (0.2, 0.14), (0.18, 0.42), (0.13, 0.48)], M, 8))
    t.append(dreh([(0.105, 0.48), (0.085, 5.75)], M, fein(10, 20), deckel=False))
    t.append(dreh([(0.11, 0.9), (0.11, 1.0)], Y, fein(10, 20)))
    t.append(dreh([(0.085, 5.75), (0.11, 5.8), (0.11, 5.86), (0.05, 5.92), (0, 6.0)], M, fein(8, 16)))
    n = fein(5, 12)
    t.append(rohr([(0, -0.05, 5.3)] + [(0, -3.7 * i / n, 5.3 + 0.18 * math.sin(PI / 2 * i / n)) for i in range(1, n + 1)], 0.065, M, ecken=fein(6, 10)))
    t.append(rohr(linie((0, -0.05, 5.82), (0, -2.0, 5.44)), 0.035, M, ecken=4))
    t.append(stab(spirale((0, -0.36, 5.02), (0, -1, 0), (0, 0, 1), 0.24, 0.05, -5 * PI / 6, -5 * PI / 6 - 2 * PI * 1.3, fein(9, 24)), 0.05, 0.05, M))
    # Signalkopf am Ausleger, Linsen nach -x
    y0, zc = -3.3, 4.62
    t.append(rohr(linie((0, y0, 5.42), (0, y0, 5.12)), 0.035, M, ecken=4))
    t.append(r(quader('t', (0.32, 0.38, 1.04), (0, y0, zc), K), 0.05))
    pl = W.prisma('t', rund_rechteck(0.62, 1.3, 0.08, 0, zc), -0.02, 0.02, Y)
    t.append(setze(kanten(pl, 30), ROT(PI / 2), T(0.18, y0, 0)))
    for zz, f in ((zc + 0.32, 'ff3a2a'), (zc, 'ffb21e'), (zc - 0.32, '3ee07a')):
        t.append(zylinder('t', 0.12, 0.03, (-0.165, y0, zz), mat('leucht', f), fein(10, 20), 'x'))
        t.append(setze(kappe_vorn(0.135, 0.2, (0, 0, 0), K), ROT(-PI / 2), T(-0.16, y0, zz)))
    # Fußgängerampel am Mast, nach -y
    t.append(r(quader('t', (0.34, 0.26, 0.62), (0, -0.25, 2.75), K), 0.04))
    t.append(quader('t', (0.08, 0.16, 0.08), (0, -0.1, 2.75), M))
    for zz, f in ((2.9, 'ff5a2a'), (2.6, 'dff8ea')):
        t.append(quader('t', (0.24, 0.02, 0.22), (0, -0.385, zz), mat('leucht', f)))
        t.append(quader('t', (0.3, 0.12, 0.03), (0, -0.43, zz + 0.13), K))
    # Drücker
    t.append(r(quader('t', (0.18, 0.12, 0.3), (0, -0.15, 1.15), Y), 0.03))
    t.append(zylinder('t', 0.045, 0.03, (0, -0.215, 1.1), mat('metall', 'c9ced4'), 10, 'y'))
    t.append(kasten((0.14, 0.016, 0.08), (0, -0.212, 1.23), WEISS, 0.004))
    t.append(setze(flach([(-0.05, -0.012), (0.02, -0.012), (0.02, -0.03), (0.055, 0), (0.02, 0.03), (0.02, 0.012), (-0.05, 0.012)], -0.22, K), T(0, 0, 1.23)))
    return fuege('ampel', t)
