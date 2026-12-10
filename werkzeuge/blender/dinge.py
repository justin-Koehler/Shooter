"""Die Dinge der Stadt im Overwatch-Stil -> modelle/dinge.glb: Bäume, Betonbarrikaden, Autowracks, Container,
das Laternen-Denkmal am Platz der Lichter und das Gerüst der großen Bildschirme.

Aufruf:  python3 werkzeuge/blender/dinge.py [nur_name ...] [+bild]
Blender: z oben, Vorderseite -y (im Spiel +z), Ursprung Boden-Mitte. Maße wie die Teile in lichtgrau.js.
Stoffe '<art>_<hex>' (gemeinsam.mat). 'putz_ffffff' färbt das Spiel je Exemplar (Wrack-Lack, Container),
'laub_…' wiegt im Wind und wird je Baum anders getönt.
"""
import os, sys, math, random
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
import bpy
from mathutils import Matrix, Vector
from gemeinsam import leeren, mat, quader, zylinder, kugel, fuege, exportiere
import wache9 as W
from wache9 import prisma

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'dinge.glb'))
PI = math.pi
FEIN = '+bild' in sys.argv


def r(o, w):
    """Fase: im Bild fein, fürs Spiel 1 Segment und kleine weg."""
    if FEIN:
        return W.runde(o, w, 2)
    return o if w < 0.04 else W.runde(o, w, 1)


def glatt(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.shade_smooth(); return o


def profil_x(name, pkt, x0, x1, m):
    """Polygon in der y-z-Ebene [(y, z)], entlang x von x0 bis x1 gezogen."""
    o = prisma(name, [(-y, z) for y, z in pkt], x0, x1, m)      # prisma: (x, z) entlang y -> drehen
    o.data.transform(Matrix.Rotation(-PI / 2, 4, 'Z'))
    return o


def klumpen(rnd, ort, rad, m, stufen=2, platt=0.85):
    o = kugel('k', rad, ort, m, stufen, (1, 1, platt))
    for v in o.data.vertices:                                      # beulig wie gemalt
        v.co *= 1 + rnd.uniform(-0.09, 0.09)
    return glatt(o)


# ---------------------------------------------------------------- Bäume (Bezug 9 m, das Spiel skaliert auf die Höhe)
def baum(name, saat, form='rund'):
    rnd = random.Random(saat)
    STAMM, DUNKEL = mat('matt', '6b4a32'), mat('metall', '3a3f48')
    L1, L2, L3 = mat('laub', '3d7a3c'), mat('laub', '5b9b45'), mat('laub', '8cc057')
    t = []
    # Pflanzring: Steinkante mit Eisengitter
    t.append(r(zylinder('t', 0.95, 0.22, (0, 0, 0.11), mat('stein', 'cfc6b2'), 12), 0.05))
    t.append(zylinder('t', 0.8, 0.05, (0, 0, 0.2), DUNKEL, 12))
    hs = 3.2 if form == 'rund' else 2.4
    t.append(zylinder('t', 0.26, hs, (0, 0, hs / 2), STAMM, 8, r2=0.17))
    for k in range(3):                                             # drei Äste in die Krone
        a = k * 2.1 + rnd.uniform(-0.3, 0.3)
        ast = zylinder('t', 0.12, 1.8, (0, 0, 0), STAMM, 6, r2=0.07)
        ast.data.transform(Matrix.Translation((0, 0, 0.9)))
        ast.data.transform(Matrix.Rotation(0.6, 4, 'X')); ast.data.transform(Matrix.Rotation(a, 4, 'Z'))
        ast.data.transform(Matrix.Translation((0, 0, hs - 0.4))); t.append(ast)
    if form == 'rund':
        lagen = [(L1, 4.6, 1.75, 5, 2.0), (L2, 6.0, 1.9, 4, 1.6), (L3, 7.3, 1.5, 2, 0.9), (L3, 8.1, 1.05, 1, 0.0)]
    else:                                                          # Pappel: schmal und hoch
        lagen = [(L1, 3.8, 1.15, 3, 0.9), (L2, 5.2, 1.2, 3, 0.8), (L2, 6.5, 1.05, 2, 0.6), (L3, 7.6, 0.9, 2, 0.4), (L3, 8.5, 0.65, 1, 0.0)]
    for m, z, rad, n, weit in lagen:
        for k in range(n):
            a = k / max(n, 1) * 2 * PI + rnd.uniform(0, 1)
            x, y = math.cos(a) * weit, math.sin(a) * weit
            t.append(klumpen(rnd, (x, y, z + rnd.uniform(-0.3, 0.3)), rad * rnd.uniform(0.85, 1.1), m, 2 if rad > 1.2 else 1))
    return fuege(name, t)


# ---------------------------------------------------------------- Betonbarrikade 3.2 x 0.9 x 1.2
def barrikade():
    BETON, GELB, SCHWARZ = mat('stein', 'cbc5b6'), mat('lack', 'ffc21a'), mat('lack', '2a2d33')
    t = []
    pr = [(-0.45, 0), (0.45, 0), (0.42, 0.14), (0.2, 0.5), (0.16, 1.2), (-0.16, 1.2), (-0.2, 0.5), (-0.42, 0.14)]
    t.append(r(profil_x('t', pr, -1.6, 1.6, BETON), 0.05))
    for s in (-1, 1):                                              # Warnband vorn und hinten
        for k in range(8):
            x0 = -1.5 + k * 0.375
            t.append(quader('t', (0.375, 0.04, 0.28), (x0 + 0.1875, s * 0.185, 0.93), GELB if k % 2 == 0 else SCHWARZ))
        for x in (-1.35, 1.35):                                    # Rückstrahler
            t.append(r(quader('t', (0.16, 0.05, 0.1), (x, s * 0.205, 0.62), mat('leucht', 'ff4a22')), 0.02))
    for x in (-0.9, 0.9):                                          # Hebeösen oben, Staplerschlitz unten
        t.append(zylinder('t', 0.09, 0.08, (x, 0, 1.24), mat('metall', '7a828a'), 8, 'x'))
        t.append(quader('t', (0.5, 0.95, 0.12), (x, 0, 0.07), mat('matt', '4a4640')))
    return fuege('barrikade', t)


# ---------------------------------------------------------------- Autowrack 4.4 x 1.9 x 1.5 (Lack färbt das Spiel)
def wrack():
    rnd = random.Random(5)
    LACK, RUSS, ROST = mat('putz', 'ffffff'), mat('matt', '2c2724'), mat('matt', '8a4a2a')
    REIF, FELGE, DUNKEL = mat('matt', '1e1f22'), mat('metall', '6a7078'), mat('matt', '15161a')
    t = []
    unten = r(quader('t', (4.3, 1.85, 0.62), (0, 0, 0.62), LACK), 0.12); t.append(unten)
    t.append(r(quader('t', (1.4, 1.82, 0.2), (1.45, 0, 0.98), LACK, 0, (0, -0.18, 0.06)), 0.06))       # Motorhaube aufgebogen
    kab = prisma('t', [(-1.55, 0.9), (0.55, 0.9), (0.05, 1.48), (-1.25, 1.48)], -0.82, 0.82, LACK); r(kab, 0.1); t.append(kab)
    for x0, x1 in ((-1.45, -0.62), (-0.52, 0.42)):                 # leere Fensterhöhlen
        for s in (-1, 1):
            t.append(quader('t', (x1 - x0, 0.06, 0.42), ((x0 + x1) / 2, s * 0.82, 1.18), DUNKEL))
    t.append(quader('t', (0.06, 1.5, 0.42), (0.3, 0, 1.2), DUNKEL, 0, (0, 0.78, 0)))
    for x, y, z, s in ((0.6, -0.4, 1.0, 0.8), (-0.8, 0.5, 1.49, 1.0), (1.8, 0.3, 0.95, 0.6)):          # Brandflecken
        o = klumpen(rnd, (x, y, z), 0.45 * s, RUSS, 1, 0.25); t.append(o)
    t.append(klumpen(rnd, (-1.9, -0.93, 0.55), 0.35, ROST, 1, 0.5))
    for x, y, fehlt in ((1.35, -0.95, False), (1.35, 0.95, False), (-1.35, -0.95, True), (-1.35, 0.95, False)):
        if fehlt:                                                  # ein Rad fehlt: die Ecke sackt auf die Bremsscheibe
            t.append(zylinder('t', 0.2, 0.12, (x, y, 0.2), FELGE, 10, 'y')); continue
        t.append(r(zylinder('t', 0.4, 0.3, (x, y, 0.4), REIF, 14, 'y'), 0.05))
        t.append(zylinder('t', 0.2, 0.32, (x, y, 0.4), FELGE, 8, 'y'))
    t.append(r(quader('t', (0.16, 1.9, 0.22), (2.2, 0, 0.45), mat('metall', '9aa4ab')), 0.05))         # Stoßstangen
    t.append(r(quader('t', (0.16, 1.9, 0.22), (-2.2, 0, 0.45), mat('metall', '9aa4ab'), 0, (0, 0, 0.12)), 0.05))
    o = fuege('wrack', t)
    o.rotation_euler = (0.03, -0.05, 0); bpy.ops.object.transform_apply(rotation=True)                    # liegt schief
    return o


# ---------------------------------------------------------------- Container 12 x 2.5 x 2.6 (Farbe vom Spiel)
def container():
    WAND, DUNKEL, STAHL = mat('putz', 'ffffff'), mat('metall', '3a3f48'), mat('metall', '8a9299')
    t = [r(quader('t', (12, 2.44, 2.5), (0, 0, 1.3), WAND), 0.04)]
    for k in range(22):                                            # Sicken an den Längsseiten
        x = -5.5 + k * (11.0 / 21)
        for s in (-1, 1):
            t.append(quader('t', (0.22, 0.06, 2.2), (x, s * 1.23, 1.3), WAND))
    for s in (-1, 1):                                              # Rahmen und Eckbeschläge
        for z in (0.06, 2.54):
            t.append(quader('t', (12, 0.1, 0.12), (0, s * 1.2, z), DUNKEL))
        for x in (-5.94, 5.94):
            for z in (0.12, 2.48):
                t.append(r(quader('t', (0.18, 0.18, 0.18), (x, s * 1.16, z), STAHL), 0.03))
    for y in (-0.6, 0.6):                                          # Tür am Ende mit Riegelstangen
        t.append(quader('t', (0.05, 1.12, 2.3), (6.02, y, 1.3), WAND))
        for dy in (-0.3, 0.25):
            t.append(zylinder('t', 0.04, 2.3, (6.07, y + dy, 1.3), STAHL, 6))
    t.append(quader('t', (0.06, 1.0, 0.34), (6.06, -0.6, 2.0), mat('matt', 'f4ecda')))                    # Nummernschild
    return fuege('container', t)


# ---------------------------------------------------------------- Laternen-Denkmal 5 x 5 x 8 (Platz der Lichter)
def denkmal():
    STEIN, HELL, BRONZE = mat('stein', 'd9cdb2'), mat('stein', 'efe4cc'), mat('gold', 'b9853a')
    GOLD, LICHT = mat('gold', 'f0b93a'), mat('leucht', 'ffd28a')
    t = []
    for k, (b, h) in enumerate(((5.0, 0.35), (4.3, 0.35), (3.6, 0.35))):                             # Stufen
        t.append(r(quader('t', (b, b, h), (0, 0, k * 0.35 + h / 2), STEIN), 0.06))
    t.append(r(quader('t', (2.2, 2.2, 2.0), (0, 0, 2.05), HELL), 0.1))                                # Sockel
    for s in range(4):
        a = s * PI / 2
        x, y = math.sin(a) * 1.12, -math.cos(a) * 1.12
        t.append(r(quader('t', (1.2, 0.08, 0.7), (x, y, 2.2), BRONZE, 0, (0, 0, a)), 0.03))          # Tafeln
        cx, cy = math.cos(a + PI / 4) * 1.95, math.sin(a + PI / 4) * 1.95                               # Eckleuchten
        t.append(zylinder('t', 0.12, 1.2, (cx, cy, 1.65), BRONZE, 10))
        t.append(kugel('t', 0.26, (cx, cy, 2.4), LICHT, 2))
        t.append(zylinder('t', 0.22, 0.12, (cx, cy, 2.68), BRONZE, 10, r2=0.06))
    t.append(r(zylinder('t', 0.95, 0.3, (0, 0, 3.2), STEIN, 16), 0.05))
    t.append(zylinder('t', 0.62, 3.2, (0, 0, 4.9), HELL, 12, r2=0.42))                               # Säule
    for z in (3.6, 4.9, 6.2):
        t.append(r(zylinder('t', 0.62 - (z - 3.3) * 0.06 + 0.1, 0.16, (0, 0, z), BRONZE, 12), 0.04))
    t.append(r(zylinder('t', 0.7, 0.25, (0, 0, 6.6), BRONZE, 12), 0.05))                               # Laterne oben
    t.append(zylinder('t', 0.5, 1.0, (0, 0, 7.2), LICHT, 8, r2=0.5))
    for k in range(4):
        a = k * PI / 2 + PI / 4
        t.append(quader('t', (0.12, 0.12, 1.05), (math.cos(a) * 0.52, math.sin(a) * 0.52, 7.2), BRONZE))
    t.append(r(zylinder('t', 0.72, 0.5, (0, 0, 7.9), GOLD, 8, r2=0.05), 0.03))
    t.append(kugel('t', 0.14, (0, 0, 8.25), GOLD, 1))
    return fuege('denkmal', t)


# ---------------------------------------------------------------- Gerüst der Platz-Bildschirme (Schirm 18 x 14 von 18 bis 32 m)
def schirmgeruest():
    STAHL, DUNKEL, GELB, LICHT = mat('metall', '4a5260'), mat('metall', '2c3038'), mat('lack', 'ffc21a'), mat('leucht', 'cfe8ff')
    t = []
    for z in (17.55, 32.45):                                       # Rahmen um den Schirm
        t.append(r(quader('t', (19.4, 1.1, 0.9), (0, 0.1, z), STAHL), 0.08))
    for x in (-9.45, 9.45):
        t.append(r(quader('t', (0.9, 1.1, 15.8), (x, 0.1, 25.0), STAHL), 0.08))
    t.append(quader('t', (19.0, 0.12, 0.18), (0, -0.48, 17.25), GELB))
    for x in (-6.0, 6.0):                                          # zwei Gittermasten bis zum Boden
        y0 = 1.3
        for dx in (-0.55, 0.55):
            for dy in (-0.55, 0.55):
                t.append(quader('t', (0.16, 0.16, 17.6), (x + dx, y0 + dy, 8.8), DUNKEL))
        for k in range(8):
            z = 1.2 + k * 2.1
            for (dx, dy, rz) in ((0, -0.55, 0), (0, 0.55, 0), (-0.55, 0, PI / 2), (0.55, 0, PI / 2)):
                o = quader('t', (1.45, 0.08, 0.08), (0, 0, 0), DUNKEL)
                o.data.transform(Matrix.Rotation(0.95 if k % 2 else -0.95, 4, 'Y'))
                o.data.transform(Matrix.Rotation(rz, 4, 'Z'))
                o.data.transform(Matrix.Translation((x + dx, y0 + dy, z + 1.05))); t.append(o)
        t.append(r(quader('t', (1.8, 1.8, 0.5), (x, y0, 0.25), mat('stein', 'b8b2a4')), 0.06))         # Fundament
        t.append(quader('t', (1.4, 1.4, 0.3), (x, y0 - 0.4, 17.4), STAHL))                              # Konsole
    for x in (-7.5, -2.5, 2.5, 7.5):                               # Strahler oben auf dem Rahmen
        t.append(zylinder('t', 0.08, 0.6, (x, 0.2, 33.1), DUNKEL, 6))
        o = zylinder('t', 0.3, 0.5, (x, -0.1, 33.4), DUNKEL, 10, 'y', r2=0.36); t.append(o)
        t.append(zylinder('t', 0.3, 0.05, (x, -0.37, 33.4), LICHT, 10, 'y'))
    return fuege('schirmgeruest', t)


def stellung():
    """Verteidigungsposten der Bürgerwehr an den Kampfplätzen (statt der nackten Bohlentreppe).
    Passt genau auf die Kollision aus lichtgrau.js rampe(): 6 Stufen à 1,2 m (je 0,45 m höher) entlang +x,
    dann die Plattform x 7,2..11,2 auf 2,7 m; Breite 2,6 m (y -1,3..1,3). Ursprung am Fuß der ersten Stufe."""
    STAHL, DUNKEL, GELB = mat('metall', '5a6470'), mat('metall', '30353d'), mat('lack', 'ffc21a')
    BLECH, PLANE, SACK = mat('metall', '7d8792'), mat('matt', '2f5f9e'), mat('matt', 'c9b48a')
    ROT, LICHT, HOLZ = mat('lack', 'c8302a'), mat('leucht', 'fff2c8'), mat('lack', '9a6a3c')
    t = []
    H, X0, X1 = 2.7, 7.2, 11.2
    for k in range(6):                                              # Stufen: Riffelblech mit gelber Kante
        z = (k + 1) * 0.45
        t.append(r(quader('t', (1.2, 2.3, 0.08), (k * 1.2 + 0.6, 0, z - 0.04), BLECH), 0.02))
        t.append(quader('t', (0.12, 2.3, 0.09), (k * 1.2 + 0.06, 0, z - 0.035), GELB))
    for y in (-1.22, 1.22):                                         # Wangen: geschlossene Stahlplatten, Warnstreifen unten
        pkt = [(0, 0), (X0, 0), (X0, H), (0, 0.45)]
        o = prisma('t', [(x, z) for x, z in pkt], y - 0.08, y + 0.08, STAHL); t.append(o)
        for i in range(6):
            t.append(quader('t', (0.5, 0.18, 0.22), (0.4 + i * 1.15, y * 1.02, 0.12), GELB if i % 2 == 0 else DUNKEL))
    for y in (-1.2, 1.2):                                           # Handlauf mit Pfosten
        for k in (0, 3, 6):
            z = (k + 1) * 0.45 if k < 6 else H
            t.append(zylinder('t', 0.045, 1.0, (k * 1.2 + 0.2, y, z + 0.5), GELB, 6))
        o = quader('t', (math.hypot(X0, H - 0.45), 0.09, 0.09), (0, 0, 0), GELB)
        o.data.transform(Matrix.Rotation(-math.atan2(H - 0.45, X0), 4, 'Y'))
        o.data.transform(Matrix.Translation((X0 / 2 + 0.2, y, (0.45 + H) / 2 + 1.0))); t.append(o)
    # Plattform: Unterbau mit Plane verkleidet, Gerüstbeine an den Ecken
    t.append(r(quader('t', (X1 - X0, 2.6, 0.16), ((X0 + X1) / 2, 0, H - 0.08), BLECH), 0.03))
    t.append(quader('t', (X1 - X0 - 0.3, 2.5, H - 0.3), ((X0 + X1) / 2, 0, (H - 0.3) / 2), PLANE))
    for x in (X0 + 0.12, X1 - 0.12):
        for y in (-1.22, 1.22):
            t.append(quader('t', (0.14, 0.14, H + 1.1), (x, y, (H + 1.1) / 2), DUNKEL))
    for y in (-1.27, 1.27):                                          # Kreuzstreben vor der Plane
        for sx in (-1, 1):
            o = quader('t', (math.hypot(X1 - X0, H) - 0.3, 0.06, 0.08), (0, 0, 0), DUNKEL)
            o.data.transform(Matrix.Rotation(sx * math.atan2(H, X1 - X0), 4, 'Y'))
            o.data.transform(Matrix.Translation(((X0 + X1) / 2, y, H / 2))); t.append(o)
        t.append(quader('t', (1.8, 0.03, 0.5), ((X0 + X1) / 2, y * 1.01, H * 0.55), mat('lack', 'f4f0e6')))   # Schild auf der Plane
        t.append(quader('t', (1.8, 0.04, 0.14), ((X0 + X1) / 2, y * 1.012, H * 0.55), ROT))
    for y in (-1.25, 1.25):                                          # Geländer oben
        t.append(zylinder('t', 0.05, X1 - X0, ((X0 + X1) / 2, y, H + 1.05), GELB, 6, 'x'))
    t.append(zylinder('t', 0.05, 2.5, (X1 - 0.1, 0, H + 1.05), GELB, 6, 'y'))
    rnd = random.Random(4)                                          # Sandsackwall an der Stirnseite
    for lage in range(3):
        n = 5 - lage % 2
        for i in range(n):
            y = -1.0 + (i + (0.5 if lage % 2 else 0)) * 0.5
            o = kugel('t', 0.38, (X1 - 0.38 + rnd.uniform(-0.03, 0.03), y, H + 0.14 + lage * 0.22), SACK, 1, (0.55, 0.95, 0.42))
            t.append(o)
    for y in (-0.7, 0.75):                                          # Munitionskisten
        t.append(r(quader('t', (0.7, 0.45, 0.4), (X0 + 1.2, y, H + 0.2), HOLZ), 0.03))
    t.append(zylinder('t', 0.05, 2.2, (X0 + 0.25, 1.1, H + 1.1), DUNKEL, 6))   # Suchscheinwerfer
    o = zylinder('t', 0.3, 0.45, (X0 + 0.25, 1.1 - 0.2, H + 2.25), DUNKEL, 12, 'y', r2=0.36); t.append(o)
    t.append(zylinder('t', 0.3, 0.05, (X0 + 0.25, 1.1 - 0.45, H + 2.25), LICHT, 12, 'y'))
    t.append(zylinder('t', 0.04, 3.4, (X1 - 0.2, -1.15, H + 1.7), DUNKEL, 6))   # Fahne
    t.append(quader('t', (1.2, 0.04, 0.75), (X1 - 0.85, -1.15, H + 3.0), ROT))
    t.append(quader('t', (0.55, 0.05, 0.14), (X1 - 0.85, -1.15, H + 3.0), GELB))
    return fuege('stellung', t)


def tor(name='tor', gitter=True):
    """Toreinfahrt zwischen zwei Reihenhäusern: 1 m breit gebaut, das Spiel streckt sie in x auf die Lücke (0,3–5,8 m).
    Bündig mit den Fassaden (Vorderseite -y), 4,4 m hoch; ohne Gitter: geschlossene Mauer mit Fallrohr."""
    ZIEGEL, STEIN, EISEN, DUNKEL = mat('stein', 'a5533c'), mat('stein', 'd8cdb4'), mat('metall', '262b30'), mat('matt', '1c1f24')
    t = [quader('t', (1.0, 0.5, 4.2), (0, 0, 2.1), ZIEGEL)]
    t.append(r(quader('t', (1.04, 0.62, 0.22), (0, -0.02, 4.31), STEIN), 0.04))           # Mauerkrone
    t.append(quader('t', (1.02, 0.56, 0.35), (0, -0.01, 0.175), STEIN))                    # Sockel
    if gitter:
        t.append(quader('t', (0.8, 0.58, 3.0), (0, -0.01, 1.5), DUNKEL))                  # Öffnung (dunkel dahinter)
        o = zylinder('t', 0.4, 0.58, (0, -0.01, 3.0), DUNKEL, 12, 'y'); t.append(o)
        bogen = zylinder('t', 0.5, 0.54, (0, 0.0, 3.0), STEIN, 12, 'y', r2=0.5)
        t.append(bogen)
        t.append(quader('t', (0.82, 0.6, 0.12), (0, -0.03, 0.06), STEIN))
        for i in range(7):                                                                 # Torgitter
            x = -0.36 + i * 0.12
            t.append(quader('t', (0.025, 0.04, 2.9 + 0.3 * math.cos((x / 0.4) * PI / 2)), (x, -0.32, 1.45 + 0.15 * math.cos((x / 0.4) * PI / 2)), EISEN))
        for z in (0.5, 2.2):
            t.append(quader('t', (0.8, 0.05, 0.05), (0, -0.33, z), EISEN))
        t.append(quader('t', (0.22, 0.06, 0.22), (0, -0.33, 3.55), mat('gold', 'd4a640')))  # Schlussstein-Plakette
    else:
        t.append(zylinder('t', 0.05, 4.2, (0.3, -0.3, 2.1), mat('metall', '3c6e5a'), 8))  # Fallrohr
        t.append(quader('t', (0.6, 0.04, 0.8), (-0.1, -0.27, 2.2), mat('lack', 'c8302a')))  # altes Plakat
    return fuege(name, t)


BAUER = {
    'baum_rund': lambda: baum('baum_rund', 3, 'rund'), 'baum_pappel': lambda: baum('baum_pappel', 8, 'pappel'),
    'barrikade': barrikade, 'wrack': wrack, 'container': container, 'denkmal': denkmal, 'schirmgeruest': schirmgeruest, 'stellung': stellung,
    'tor': tor, 'mauer': lambda: tor('mauer', False),
}


def main():
    nur = [a for a in sys.argv[1:] if not a.startswith('+')]
    leeren()
    wurzeln = []
    for n, f in BAUER.items():
        if nur and n not in nur:
            continue
        o = f(); o.name = n; wurzeln.append(o)
        print('%-14s %6d Dreiecke' % (n, sum(len(p.vertices) - 2 for p in o.data.polygons)), flush=True)
    if FEIN:
        return wurzeln
    exportiere(ZIEL, wurzeln)
    return wurzeln


if __name__ == '__main__':
    main()
