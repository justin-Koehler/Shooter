"""Straßenmöbel IV, Kram: Kisten, Palette, Fässer, Müllsäcke, Leiter, Werkzeugkiste, Gasflaschen, Rohrstapel, Bauzaun.
Jedes Teil <= 1200 Dreiecke, Boden z = 0, Vorderseite -y."""
import math, random
from gemeinsam import mat, quader, kugel, fuege
from strasse_hilfe import PI, ROT, T, fein, kasten, bolzen, dreh, stab, rohr, linie, flach, schrift, setze, kanten, netz
from strasse_schilder import lack
import wache9 as W

HOLZ, HOLZ_D = 'c58a4e', '7e5230'
DUNKEL, ZINK = '2a2d33', '9aa3aa'


def oben(pkt, z, m):
    """Flaches Polygon [(x, y)] auf Höhe z, schaut nach oben."""
    a = sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(pkt, pkt[1:] + pkt[:1]))
    return netz([(x, y, z) for x, y in (pkt if a > 0 else pkt[::-1])], [list(range(len(pkt)))], m, normalen=False)


def lage(teile, ort=(0, 0, 0), dreh=0.0, kipp=(0.0, 0.0)):
    for o in teile:
        setze(o, ROT(kipp[0], 'X'), ROT(kipp[1], 'Y'), ROT(dreh), T(*ort))
    return teile


# ---------------------------------------------------------------- Holzkiste
def kiste(gr=(0.9, 0.9, 0.8), voll=True, aufschrift=('HARBOR 44', 'FRAGILE')):
    """Teile einer Kiste um (0, 0, 0): helle Füllung, dunkle Eckpfosten und Rahmen, Strebe hinten und links,
    Schablonenband vorn (voll: auch rechts), Eisenecken oben (voll)."""
    bx, by, bz = gr; B, D, M = mat('matt', HOLZ), mat('matt', HOLZ_D), mat('metall', '3a3f48')
    K = (lambda g, o, m: kasten(g, o, m, 0.012)) if voll else (lambda g, o, m: quader('t', g, o, m))
    w = 0.09; t = [kasten((bx - 0.03, by - 0.03, bz - 0.03), (0, 0, bz / 2), B, 0.015)]
    for sx in (-1, 1):
        for sy in (-1, 1):
            t.append(K((w, w, bz), (sx * (bx / 2 - w / 2 + 0.012), sy * (by / 2 - w / 2 + 0.012), bz / 2), D))
    for z in (w / 2, bz - w / 2):                                   # Rahmen, etwas tiefer als die Pfosten
        for s in (-1, 1):
            t.append(K((bx - 2 * w + 0.04, 0.04, w), (0, s * (by / 2 - 0.012), z), D))
            t.append(K((0.04, by - 2 * w + 0.04, w), (s * (bx / 2 - 0.012), 0, z), D))
    lx, ly, lz = bx - 2 * w, by - 2 * w, bz - 2 * w                 # Streben auf allen Seiten, noch etwas tiefer
    for s in (-1, 1):
        a = math.atan2(lz, lx)
        t.append(setze(K((math.hypot(lx, lz), 0.03, w * 0.85), (0, 0, 0), D), ROT(-s * a, 'Y'), T(0, s * (by / 2 - 0.012), bz / 2)))
        a = math.atan2(lz, ly)
        t.append(setze(K((0.03, math.hypot(ly, lz), w * 0.85), (0, 0, 0), D), ROT(s * a, 'X'), T(s * (bx / 2 - 0.012), 0, bz / 2)))
    for k in (-1, 1):                                               # Fugen im Deckel
        x = k * (bx - 2 * w) / 6
        t.append(oben([(x - 0.008, -by / 2 + w), (x + 0.008, -by / 2 + w), (x + 0.008, by / 2 - w), (x - 0.008, by / 2 - w)], bz - 0.014, D))
    if voll:
        for sx in (-1, 1):
            for sy in (-1, 1):
                t.append(kasten((w + 0.03, w + 0.03, 0.09), (sx * (bx / 2 - w / 2 + 0.014), sy * (by / 2 - w / 2 + 0.014), bz - 0.04), M, 0.012))
    for k, txt in enumerate(aufschrift[:2 if voll else 1]):        # Schablonenband vorn (und rechts)
        b = (bx if k == 0 else by) - 2 * w - 0.02; d = (by if k == 0 else bx) / 2 + 0.005
        S = [flach([(-b / 2, bz * 0.4), (b / 2, bz * 0.4), (b / 2, bz * 0.62), (-b / 2, bz * 0.62)], -d, lack('e2a23a'))]
        S += schrift(txt, 1.0, (0, -d - 0.003, bz * 0.51), lack(DUNKEL), breit=b - 0.08, hoch=0.1)
        t += lage(S, dreh=(PI / 2 if k else 0.0))
    return t


def kiste_holz():
    """Holzkiste ~0.96 x 0.96 x 0.8 mit Schablonenband HARBOR 44 (vorn) / FRAGILE (rechts)."""
    return fuege('kiste_holz', kiste())


def kiste_stapel():
    """Drei Kisten: zwei unten, eine oben schräg, ~1.9 x 1.0 x 1.6."""
    t = lage(kiste((0.9, 0.9, 0.8), False, ('HARBOR 44',)), (-0.49, 0.0, 0), 0.04)
    t += lage(kiste((0.85, 0.85, 0.8), False, ('LH-12',)), (0.5, 0.05, 0), -0.07)
    t += lage(kiste((0.8, 0.8, 0.72), False, ('FRAGILE',)), (0.02, 0.0, 0.8), 0.3)
    return fuege('kiste_stapel', t)


# ---------------------------------------------------------------- Palette mit Säcken
def kissen(o, gr, rnd, roh=0.04, hoch=0.45):
    """Einheitskugel zu einem Kissen drücken (fast kastig, weiche Kanten), Größe gr (Halbachsen), unten flach."""
    for v in o.data.vertices:
        x, y, z = v.co; f = 1 + rnd.uniform(-roh, roh)
        q = lambda c, e: math.copysign(abs(c) ** e, c)
        v.co = (q(x, 0.45) * gr[0] * f, q(y, 0.45) * gr[1] * f, (q(z, hoch) + 1) / 2 * gr[2] * 2)
    return o


def sack(rnd, gr, ort, m, dreh=0.0):
    o = kissen(setze(kugel('t', 1.0, (0, 0, 0), m, 2)), gr, rnd)
    return kanten(setze(o, ROT(dreh), T(*ort)), 70)


def palette():
    """Palette 1.2 x 0.8 mit fünf Mehlsäcken (zwei Rupfentöne)."""
    B, D = mat('matt', 'd4a26a'), mat('matt', '9a6a3e'); rnd = random.Random(7); t = []
    for y in (-0.335, -0.17, 0.0, 0.17, 0.335):
        t.append(kasten((1.2, 0.13, 0.025), (0, y, 0.1315), B, 0.01))
    for x in (-0.55, 0.0, 0.55):
        t.append(quader('t', (0.12, 0.8, 0.022), (x, 0, 0.108), D))
        for y in (-0.34, 0.0, 0.34):
            t.append(quader('t', (0.12, 0.12, 0.075), (x, y, 0.06), B if y else D))
    for y in (-0.34, 0.0, 0.34):
        t.append(quader('t', (1.2, 0.1, 0.022), (0, y, 0.011), D))
    S1, S2 = mat('matt', 'd8c49a'), mat('matt', 'b89a62')
    for k, (x, y, z, d) in enumerate(((-0.29, -0.2, 0.142, 0.04), (0.29, -0.2, 0.142, -0.05), (-0.29, 0.2, 0.142, -0.03),
                                      (0.29, 0.2, 0.142, 0.06), (0.0, 0.0, 0.33, 1.5))):
        t.append(sack(rnd, (0.27, 0.18, 0.1), (x, y, z), S1 if k % 2 else S2, d))
        if k > 1:                                                   # rote Banderole quer über die hinteren und den oberen Sack
            t.append(setze(kasten((0.1, 0.37, 0.205), (0, 0, 0.1), lack('b8322a'), 0.0), ROT(d), T(x, y, z - 0.003)))
    return fuege('palette', t)


# ---------------------------------------------------------------- Fässer
def fass_teile(koerper, ring, n=12, band=True, raute=True):
    """Ölfass Ø 0.6 x 0.9 um (0, 0, 0): Körper, Rollsicken im Zweitton, weißes Band mit Warnraute, Deckel mit Spunden."""
    t = []; R = 0.29
    t.append(dreh([(0.28, 0.0), (0.302, 0.02), (0.302, 0.05), (R, 0.07)], ring, n, deckel='u'))
    stufen = [(R, 0.07), (R, 0.28), (0.304, 0.295), (0.304, 0.315), (R, 0.33), (R, 0.57), (0.304, 0.585), (0.304, 0.605), (R, 0.62), (R, 0.83)]
    for a, b in zip(stufen, stufen[1:]):
        m = ring if (a[0] > R or b[0] > R) else (lack('f4f1e8') if band and a[1] == 0.33 else koerper)
        t.append(dreh([a, b], m, n, deckel=False))
    t.append(dreh([(R, 0.83), (0.302, 0.85), (0.302, 0.88), (0.282, 0.9), (0.27, 0.885), (0, 0.885)], ring, n, deckel=False))
    for x, rr in ((0.16, 0.035), (-0.14, 0.025)):
        t.append(bolzen((x, 0.05, 0.885), mat('metall', ZINK), rr, 0.014, '+z'))
    if band and raute:
        y = -R * math.cos(PI / n) - 0.003
        t.append(flach([(0, 0.385), (0.065, 0.45), (0, 0.515), (-0.065, 0.45)], y, lack('e8641b')))
        t += schrift('OIL', 1.0, (0, y - 0.003, 0.45), lack(DUNKEL), breit=0.07, hoch=0.035)
    return t


def fass():
    """Ölfass, Körper 'putz_ffffff' (das Spiel färbt), Sicken/Deckel 'putz_9a9a9a' (dunklerer Zweitton derselben Farbe)."""
    return fuege('fass', fass_teile(mat('putz', 'ffffff'), mat('putz', '9a9a9a'), fein(14, 32)))


def fass_gruppe():
    """Drei Fässer: rot und blau stehend, gelbes liegt vorn auf Keilen. ~1.4 x 1.35."""
    n = fein(10, 32)
    t = lage(fass_teile(lack('c8302a'), lack('8e1f18'), n, raute=False), (-0.33, 0.25, 0), 0.4)
    t += lage(fass_teile(lack('2a6ab8'), lack('1c4a86'), n), (0.33, 0.3, 0), -0.2)
    t += lage(fass_teile(lack('f2c21a'), lack('b8901a'), n, band=False), (-0.45, -0.45, 0.305), 0.12, (0, PI / 2))
    for x in (-0.3, 0.3):
        t.append(lage([W.prisma('t', [(-0.07, 0), (0.07, 0), (0.0, 0.09)], -0.06, 0.06, mat('matt', HOLZ_D))], (x, -0.62, 0), 0.12 + PI / 2)[0])
    return fuege('fass_gruppe', t)


# ---------------------------------------------------------------- Müllsäcke
def muellsack_haufen():
    """Fünf zugebundene Müllsäcke und ein offener Karton, ~1.6 x 1.0 x 0.85."""
    rnd = random.Random(11); t = []
    farben = ('1e2126', '24282e', '2e4a32', '1e2126', '3a4a5e')
    for k, (x, y, s, d) in enumerate(((-0.35, 0.12, 1.0, 0.3), (0.25, 0.2, 1.1, -0.4), (-0.08, -0.28, 0.9, 1.2), (0.6, -0.22, 0.8, 0.6), (-0.3, 0.1, 0.85, 0.2))):
        m = lack(farben[k])
        prof = [(0, 0), (0.2, 0.0), (0.29, 0.07), (0.31, 0.2), (0.27, 0.33), (0.17, 0.43), (0.06, 0.49), (0.035, 0.52), (0.05, 0.56), (0, 0.6)]
        teile = [dreh([(r_ * s, z * s) for r_, z in prof], m, 8, deckel=False, hart=75)]
        for v in teile[0].data.vertices:                            # verbeulen, oval
            vx, vy, vz = v.co; f = 1 + rnd.uniform(-0.09, 0.09) * min(1, vz * 6)
            v.co = (vx * f * 1.12, vy * f * 0.88, vz * (1 + rnd.uniform(-0.04, 0.04)) if vz > 0.01 else 0)
        for e in (-1, 1):                                           # Zipfel am Knoten
            teile.append(setze(kugel('t', 1.0, (0, 0, 0), m, 1, (0.085 * s, 0.025 * s, 0.045 * s)), ROT(-e * 0.9, 'Y'), T(e * 0.05 * s, 0, 0.58 * s)))
        if k < 4:
            t += lage(teile, (x, y, 0), d)
        else:                                                       # oben liegend
            t += lage(teile, (x, y, 0.62), d, (0, 1.35))
    K, Tb = mat('matt', 'c49a62'), mat('matt', 'e0cc9a')
    klappe = setze(quader('t', (0.48, 0.2, 0.012), (0, -0.1, 0), mat('matt', 'a8804c')), ROT(-0.8, 'X'), T(0, -0.2, 0.34))
    t += lage([kasten((0.5, 0.4, 0.34), (0, 0, 0.17), K, 0.015), quader('t', (0.1, 0.405, 0.345), (0, 0, 0.17), Tb), klappe], (-0.7, -0.38, 0), 0.5)
    return fuege('muellsack_haufen', t)


# ---------------------------------------------------------------- Leiter, Werkzeugkiste
def leiter():
    """Stehleiter 1.95 m (A-Form), Alu, orange Kappe, Farbeimer obenauf. Stufen vorn (-y)."""
    A, O, G = mat('metall', 'b8c0c8'), lack('e8641b'), mat('matt', '23262c'); t = []; kv, kh = 0.18, 0.17
    for sx in (-1, 1):
        t.append(setze(kasten((0.075, 0.035, 1.92), (0, 0, 0.96), A, 0.01), ROT(-kv, 'X'), T(sx * 0.24, -0.36, 0)))
        t.append(setze(kasten((0.06, 0.03, 1.86), (0, 0, 0.93), A, 0.01), ROT(kh, 'X'), T(sx * 0.22, 0.33, 0)))
        t.append(kasten((0.1, 0.1, 0.05), (sx * 0.24, -0.36, 0.025), G, 0.01))
        t.append(kasten((0.09, 0.09, 0.05), (sx * 0.22, 0.33, 0.025), G, 0.01))
        t.append(stab([(sx * 0.235, -0.22, 0.75), (sx * 0.22, 0.2, 0.75)], 0.02, 0.02, A, (0, 0, 1)))
    for k in range(5):
        z = 0.32 + k * 0.32
        t.append(kasten((0.46, 0.11, 0.035), (0, -0.36 + z * math.tan(kv) + 0.03, z), A, 0.01))
    t.append(kasten((0.48, 0.26, 0.09), (0, 0.0, 1.9), O, 0.025))
    t.append(dreh([(0.1, 1.945), (0.12, 2.14), (0.125, 2.15)], mat('metall', ZINK), 8, deckel='u'))
    t.append(dreh([(0.115, 2.12), (0, 2.12)], lack('2a6ab8'), 8, deckel=False))
    return fuege('leiter', t)


def werkzeugkiste():
    """Werkzeugkiste 0.64 x 0.33 x 0.4, roter Stahl, dunklerer Deckel, Griff, Schnallen, Schild; Schlüssel und Hammer obenauf."""
    R, R2, M, D = lack('c8302a'), lack('8e1f18'), mat('metall', 'c9ced4'), lack(DUNKEL); t = []
    t.append(kasten((0.62, 0.3, 0.24), (0, 0, 0.12), R, 0.025))
    t.append(kasten((0.64, 0.32, 0.08), (0, 0, 0.28), R2, 0.02))
    t.append(kasten((0.64, 0.33, 0.03), (0, 0, 0.015), D, 0.01))
    n = fein(6, 14)
    t.append(rohr([(0.15 * math.cos(PI * i / n), 0, 0.33 + 0.07 * math.sin(PI * i / n)) for i in range(n + 1)], 0.018, D, (0, 1, 0), 6))
    for x in (-0.22, 0.22):
        t.append(kasten((0.07, 0.03, 0.09), (x, -0.165, 0.24), M, 0.008))
        t.append(kasten((0.04, 0.05, 0.04), (x * 0.75, 0, 0.32), D, 0.008))
    t.append(kasten((0.22, 0.01, 0.08), (0, -0.152, 0.13), lack('f4f1e8'), 0.003))
    t += schrift('BRASK', 1.0, (0, -0.158, 0.13), D, breit=0.17, hoch=0.045)
    sl = [(-0.03, -0.012), (0.17, -0.012), (0.2, -0.04), (0.24, -0.03), (0.22, 0), (0.24, 0.03), (0.2, 0.04), (0.17, 0.012), (-0.03, 0.012)]
    t.append(setze(W.prisma('t', sl, -0.006, 0.006, M), ROT(PI / 2, 'X'), ROT(0.3), T(-0.22, -0.07, 0.326)))
    t.append(setze(kasten((0.3, 0.03, 0.025), (0, 0, 0), lack('b07e48'), 0.008), ROT(-0.4), T(0.06, 0.1, 0.335)))
    t.append(setze(kasten((0.05, 0.12, 0.04), (0, 0, 0), D, 0.01), ROT(-0.4), T(0.2, 0.04, 0.34)))
    return fuege('werkzeugkiste', t)


# ---------------------------------------------------------------- Gasflaschen, Rohrstapel
def flasche(f1, f2, etikett):
    n = fein(12, 28); y = -0.122 * math.cos(PI / n) - 0.003
    t = [dreh([(0.1, 0.0), (0.12, 0.025), (0.12, 1.05)], lack(f1), n, deckel='u'),
         dreh([(0.12, 1.05), (0.11, 1.13), (0.08, 1.2), (0.05, 1.24)], lack(f2), n, deckel=False),
         dreh([(0.122, 0.62), (0.122, 0.78)], lack('f4f1e8'), n, deckel=False),
         dreh([(0.07, 1.22), (0.075, 1.32), (0.06, 1.4), (0, 1.42)], mat('metall', '3a3f48'), 8, deckel=False)]
    t += schrift(etikett, 1.0, (0, y, 0.7), lack(DUNKEL), breit=0.07, hoch=0.06)
    return t


def gasflaschen():
    """Zwei Gasflaschen (O2 blau, AR grau) in einem Bock, mit Kette gesichert. 0.7 x 0.4 x 1.46."""
    D, KM = mat('metall', '5f666e'), mat('metall', '6a7078'); t = []
    t += lage(flasche('2a6ab8', 'f4f1e8', 'O2'), (-0.15, 0, 0.04), 0.2)
    t += lage(flasche('8a8f96', 'c8302a', 'AR'), (0.15, 0, 0.04), -0.3)
    t.append(kasten((0.7, 0.4, 0.04), (0, 0.05, 0.02), D, 0.012))
    for x in (-0.32, 0.32):
        t.append(kasten((0.05, 0.05, 1.2), (x, 0.2, 0.62), D, 0.012))
    t.append(kasten((0.7, 0.05, 0.06), (0, 0.2, 1.0), D, 0.012))
    m = fein(4, 10); z = 0.95; ket = [(-0.3, 0.17, z)]                   # Kette um die Vorderseite beider Flaschen
    ket += [(-0.15 + 0.135 * math.cos(PI + PI / 2 * i / m), 0.135 * math.sin(PI + PI / 2 * i / m), z) for i in range(m + 1)]
    ket += [(0.15 + 0.135 * math.cos(1.5 * PI + PI / 2 * i / m), 0.135 * math.sin(1.5 * PI + PI / 2 * i / m), z) for i in range(m + 1)]
    ket += [(0.3, 0.17, z)]
    t.append(rohr(ket, 0.012, KM, (0, 0, 1), 4))
    for p in ket[1:-1:2]:
        t.append(setze(kugel('t', 0.02, (0, 0, 0), KM, 1, (1.5, 1.5, 0.6)), T(*p)))
    return fuege('gasflaschen', t)


def rohr_hohl(ra, ri, x0, x1, n, ma, mi):
    """Hohles Rohr entlang x: Mantel und Stirnringe (ma), Innenseite (mi). Windung ergibt Normalen nach außen."""
    v, fa, fi = [], [], []
    for k in range(n):
        a = 2 * PI * k / n
        for x in (x0, x1):
            for rr in (ra, ri):
                v.append((x, rr * math.cos(a), rr * math.sin(a)))
    for k in range(n):
        A, B = 4 * k, 4 * ((k + 1) % n)                               # +0 x0 außen, +1 x0 innen, +2 x1 außen, +3 x1 innen
        fa += [(A, B, B + 2, A + 2), (A + 1, B + 1, B, A), (A + 2, B + 2, B + 3, A + 3)]
        fi.append((A + 1, A + 3, B + 3, B + 1))
    return [kanten(netz(v, fa, ma, normalen=False), 50), kanten(netz(v, fi, mi, normalen=False), 50)]


def rohrstapel():
    """Sechs Rohre (3 m lang entlang x, Ø 0.32) als Pyramide auf zwei Kanthölzern mit Keilen, gelbe Spanngurte. 3.0 x 1.3 x 1.0."""
    D = mat('matt', '23262c'); t = []; R = 0.16; n = fein(10, 24); g = R + 0.012
    farben = ('7a828a', '7a828a', '7a828a', 'e8641b', 'e8641b', '2f8a4a')
    k = 0
    for reihe, anz in enumerate((3, 2, 1)):
        for i in range(anz):
            y = (i - (anz - 1) / 2) * 2 * R; z = 0.12 + R + reihe * R * math.sqrt(3)
            for o in rohr_hohl(R, R - 0.025, -1.5, 1.5, n, lack(farben[k]) if k > 2 else mat('metall', farben[k]), D):
                t.append(setze(o, T(0, y, z)))
            k += 1
    zo = 0.12 + R + 2 * R * math.sqrt(3)
    for x in (-1.0, 1.0):
        t.append(kasten((0.14, 1.3, 0.12), (x, 0, 0.06), mat('matt', HOLZ_D), 0.02))
        for s in (-1, 1):
            t.append(kasten((0.07, 0.09, 0.08), (x - 0.035, s * 0.505, 0.16), mat('matt', HOLZ), 0.015))
        gurt = [(-2 * R - g, 0.12), (-2 * R - g, 0.12 + R), (-2 * R - g * 0.866, 0.12 + R + g * 0.5),
                (-g * 0.866, zo + g * 0.5), (0, zo + g), (g * 0.866, zo + g * 0.5),
                (2 * R + g * 0.866, 0.12 + R + g * 0.5), (2 * R + g, 0.12 + R), (2 * R + g, 0.12)]
        t.append(stab([(x + 0.035, y, z) for y, z in gurt], 0.06, 0.012, lack('f2c21a'), (1, 0, 0)))
    return fuege('rohrstapel', t)


# ---------------------------------------------------------------- Bauzaun
def bauzaun():
    """Bauzaunfeld (Pfosten bei x = ±1.6) auf zwei Fußblöcken, Banner von Brask Bau vorn (-y).
    Raster 3.5 m entlang x: Füße stoßen an, die Klemmen bei +x greifen den Pfosten des Nachbarn."""
    M, F = mat('metall', ZINK), lack('c8462e'); t = []
    for x in (-1.6, 1.6):
        t.append(rohr(linie((x, 0, 0.14), (x, 0, 2.1)), 0.028, M, (0, 1, 0), 6))
        t.append(kasten((0.3, 0.26, 0.16), (x, 0, 0.08), F, 0.03))
    for z in (0.22, 2.06):
        t.append(rohr(linie((-1.6, 0, z), (1.6, 0, z)), 0.024, M, (0, 1, 0), 6))
    for k in range(9):
        x = -1.4 + k * 0.35
        t.append(stab(linie((x, 0, 0.22), (x, 0, 2.06)), 0.02, 0.02, M, (0, 1, 0)))
    t.append(stab(linie((-1.6, 0, 1.14), (1.6, 0, 1.14)), 0.016, 0.02, M, (0, 1, 0)))
    for z in (0.5, 1.8):
        t.append(kasten((0.34, 0.07, 0.08), (1.75, 0, z), mat('metall', '5f666e'), 0.015))
    y1, y2, y3 = -0.03, -0.034, -0.038; G, S = lack('f2c21a'), lack('23262c')
    t.append(flach([(-1.3, 0.55), (1.3, 0.55), (1.3, 1.75), (-1.3, 1.75)], y1, G, dicke=0.012))
    for k in range(9):
        x0 = -1.3 + k * 0.3
        t.append(flach([(x0, 0.55), (x0 + 0.14, 0.55), (min(x0 + 0.26, 1.3), 0.67), (min(x0 + 0.12, 1.3), 0.67)], y2, S))
    t += schrift('BRASK BAU', 1.0, (0, y3, 1.3), S, breit=2.2, hoch=0.3)
    t += schrift('WE BUILD TOMORROW', 1.0, (0, y3, 0.92), S, breit=1.8, hoch=0.12)
    for x in (-1.25, 1.25):
        for z in (0.6, 1.7):
            t.append(bolzen((x, y1 - 0.002, z), mat('metall', 'c9ced4'), 0.02, 0.008))
    return fuege('bauzaun', t)
