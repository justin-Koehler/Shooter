"""Lighthaven's elevated railway -> modelle/bahn.glb: bahn_kopf, bahn_mitte, bahn_gleis, bahn_gelaender, bahn_mast, bahn_draht.

Call:  python3 bahn.py           (writes the GLB)
       python3 bahn.py +bild     (preview doku/entwuerfe/bahn.png, with +nah the cab close-up bahn_nah.png; Cycles, 2 cores)
Blender: z up, front -y (in game +z), metres. Cars: origin on the rail top at the car centre, the cab of bahn_kopf at -y;
the game puts one kopf at each end of a train (the rear one turned round), the bogies pivot at y = +-4.45.
Track piece, parapet, mast, wire: origin on the deck top (10.4 m in game); track and wire centred on the track,
parapet and mast at the deck edge (x = 0, deck inside +x). Track and parapet are 6 m long, a wire span 36 m.
Livery: cream body, deep green skirt, a gold belt line and gold doors. 'leucht': window glass (dark) and the amber destination
sign; the game gives them one material that glows warm at night and goes dark without power.
Materials '<art>_<hex>': lack (cars, also bogies and glass), matt (viaduct parts), leucht, licht, lichtvorn, lichthinten.
"""
import os, sys, math, re
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
import bpy, bmesh
from mathutils import Vector
from gemeinsam import leeren, mat, quader, zylinder, fuege, exportiere
from strasse_hilfe import PI, ROT, T, FEIN, kasten, dreh, rohr, linie, netz, kanten, setze, schrift, dreiecke

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'bahn.glb'))
BILD = os.path.normpath(os.path.join(HIER, '..', '..', 'doku', 'entwuerfe'))
STOFF = re.compile(r'^(lack|matt|leucht|licht|lichtvorn|lichthinten)_[0-9a-f]{6}$')   # the cars: all 'lack' (fewer draw calls), glossy glass too
GRENZE = {'bahn_kopf': 6000, 'bahn_mitte': 5000, 'bahn_gleis': 260, 'bahn_gelaender': 420, 'bahn_mast': 700, 'bahn_draht': 260}

CREME, GRUEN, GOLD, DACH = 'efe3c4', '1d5a46', 'f0a020', '50565e'
DUNKEL, FUGE, STAHL, STAHL_D, BETON = '2a2d33', '1e2126', '2f5b4c', '24463b', 'd4cab2'
F = {}


def farben():
    """The body colours (after leeren(): it empties the materials too)."""
    F.update({'unten': mat('lack', DUNKEL), 'dach': mat('lack', DACH), 'gruen': mat('lack', GRUEN), 'gold': mat('lack', GOLD), 'creme': mat('lack', CREME),
              'tuer': mat('lack', GOLD), 'fuge': mat('lack', FUGE), 'fenster': mat('leucht', '2b3846'), 'scheibe': mat('lack', '1a2430'), 'schild': mat('leucht', 'ffb648')})

# ---------------------------------------------------------------- car body: one loft of a rounded profile
# half profile (x, z) from the bottom edge to the roof ridge; the colour bands follow the heights
PROFIL = [(1.22, 0.95), (1.32, 1.06), (1.335, 1.55), (1.335, 1.70), (1.32, 1.95), (1.25, 2.80), (1.16, 3.10), (1.0, 3.30), (0.7, 3.45), (0.0, 3.53)]
RING = [(0.0, 0.95)] + PROFIL[:-1] + [PROFIL[-1]] + [(-x, z) for x, z in reversed(PROFIL[:-1])]   # 20 points, closed
BAENDER = [(1.55, 'gruen'), (1.70, 'gold'), (1.95, 'creme_u'), (2.80, 'fenster'), (3.10, 'creme_o'), (9.0, 'dach')]
YB, YN = -5.0, -6.92                                       # the cab: nose from YB to the tip YN
NASE = [(-5.0, 1.0), (-5.6, 0.99), (-6.1, 0.965), (-6.45, 0.925), (-6.7, 0.87), (-6.85, 0.8), (YN, 0.74)]


def band(k):
    (x0, z0), (x1, z1) = RING[k], RING[(k + 1) % len(RING)]
    if z0 == z1 == 0.95:
        return 'unten'
    zm = (z0 + z1) / 2
    return next(n for h, n in BAENDER if zm < h)


def farbe(b, typ):
    """Colour of a face: height band b, kind of the stretch along the car (wand, fenster, tuer, fuge, scheibe; front, ende for the caps)."""
    if b in ('unten', 'dach'):
        return b
    if typ == 'front':
        return {'fenster': 'scheibe', 'creme_o': 'schild'}.get(b, {'creme_u': 'creme'}.get(b, b))
    if typ == 'fuge' and b != 'creme_o':
        return 'fuge'
    if typ == 'tuer':
        return 'fenster' if b == 'fenster' else 'creme' if b == 'creme_o' else 'tuer'
    if b == 'fenster':
        return {'fenster': 'fenster', 'scheibe': 'scheibe'}.get(typ, 'creme')
    return {'creme_u': 'creme', 'creme_o': 'creme'}.get(b, b)


def rake(z):
    """How much of the nose length the cab front loses at height z: the windscreen leans back, the roof rounds down."""
    t = max(0.0, min(1.0, (z - 1.9) / 1.65))
    return 0.42 * t * t * (3 - 2 * t)


def nase_x(y):
    for (y0, s0), (y1, s1) in zip(NASE, NASE[1:]):
        if y1 <= y <= y0:
            return s0 + (s1 - s0) * (y0 - y) / (y0 - y1)
    return 1.0


def nase_y(y, z):
    return y if y >= YB else YB + (y - YB) * (1 - rake(z))


def strecken(y0, teile):
    """[(kind, length)] from y0 on -> ring positions and the kind of each stretch."""
    ys, typen = [y0], []
    for typ, l in teile:
        ys.append(ys[-1] + l); typen.append(typ)
    return ys, typen


def tuer():
    return [('fuge', 0.05), ('tuer', 1.3), ('fuge', 0.05)]


def koerper(ys, typen, front):
    """Loft along y through the rings ys (ascending); caps at both ends (front=True: the first is the cab front)."""
    n = len(RING); v, f, m = [], [], []
    for y in ys:
        sx = nase_x(y)
        v += [(x * sx, nase_y(y, z), z) for x, z in RING]
    for i, typ in enumerate(typen):
        for k in range(n):
            f.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k)); m.append(farbe(band(k), typ))
    for r, typ in ((0, 'front' if front else 'ende'), (len(ys) - 1, 'ende')):   # caps: horizontal strips across the end
        b = r * n
        for j in range(1, n // 2):
            jj = n - j
            q = (b + j, b + j + 1, b + jj - 1, b + jj) if j + 1 < n // 2 else (b + j, b + j + 1, b + jj)
            f.append(q if r else q[::-1]); m.append(farbe(band(j), typ))
    me = bpy.data.meshes.new('k'); me.from_pydata(v, [], f)
    keys = sorted(set(m))
    for k in keys:
        me.materials.append(F[k])
    for p, k in zip(me.polygons, m):
        p.material_index = keys.index(k)
    o = bpy.data.objects.new('k', me); bpy.context.collection.objects.link(o)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    return kanten(o, 38)


def drehgestell(y):
    """Bogie at y: frame, side frames, four wheels, gold springs, axle boxes."""
    D, R = mat('lack', '2b2f35'), mat('lack', '3d4147'); t = [kasten((2.1, 2.7, 0.22), (0, y, 0.66), D, 0.04)]
    for sx in (-1, 1):
        t.append(kasten((0.16, 3.0, 0.34), (sx * 1.0, y, 0.56), D, 0.05))
        for dy in (-1.05, 1.05):
            t.append(zylinder('r', 0.42, 0.13, (sx * 0.72, y + dy, 0.42), R, ecken=14, achse='x'))
            t.append(zylinder('n', 0.12, 0.14, (sx * 0.8, y + dy, 0.42), mat('lack', 'a9adb2'), ecken=8, achse='x'))
            t.append(zylinder('f', 0.09, 0.2, (sx * 1.0, y + dy * 0.55, 0.86), mat('lack', GOLD), ecken=8))
            t.append(kasten((0.24, 0.3, 0.26), (sx * 1.1, y + dy, 0.42), D, 0.03))
    return t


def balg(y, s):
    """Rubber gangway bellows at the car end y, reaching s * 0.3 outward."""
    G = mat('lack', '1b1c1f'); t = [kasten((1.9, 0.3, 2.3), (0, y + s * 0.15, 2.17), G, 0.05)]
    for k in range(3):
        t.append(kasten((1.98, 0.04, 2.38), (0, y + s * (0.05 + 0.1 * k), 2.17), G, 0.0))
    return t


def unterbau(y0, y1):
    D = mat('lack', '33373d')
    return [kasten((2.0, y1 - y0, 0.32), (0, (y0 + y1) / 2, 0.8), D, 0.03), kasten((1.4, (y1 - y0) * 0.5, 0.2), (0, (y0 + y1) / 2, 0.56), mat('lack', '45494f'), 0.03)]


def wappen(y):
    """Lighthaven roundel on both sides of the skirt: gold ring, cream disc, a green lighthouse wedge."""
    t = []
    for sx in (-1, 1):
        x = sx * 1.34
        t.append(zylinder('w', 0.24, 0.03, (x, y, 1.27), mat('lack', GOLD), ecken=fein_n(16), achse='x'))
        t.append(zylinder('w', 0.18, 0.02, (x + sx * 0.02, y, 1.27), mat('lack', CREME), ecken=fein_n(16), achse='x'))
        t.append(kasten((0.02, 0.09, 0.22), (x + sx * 0.032, y, 1.25), mat('lack', GRUEN), 0.0))
        t.append(kasten((0.02, 0.16, 0.05), (x + sx * 0.032, y, 1.385), mat('lack', GOLD), 0.0))
    return t


def fein_n(n):
    return n * 2 if FEIN else n


# ---------------------------------------------------------------- cab car and middle car
def kopf():
    teile = [('scheibe', 0.85), ('wand', 0.2)] + tuer() + [('wand', 0.2), ('fenster', 1.4), ('wand', 0.2), ('fenster', 1.4), ('wand', 0.2), ('fenster', 1.4), ('wand', 0.2)] \
        + tuer() + [('wand', 0.2), ('fenster', 1.9), ('wand', 0.65)]   # rear end at 6.6: 0.6 m to the middle car
    ys, typen = strecken(YB, teile)
    ys = [y for y, _ in reversed(NASE[1:])] + ys; typen = ['scheibe'] * (len(NASE) - 1) + typen
    hinten = ys[-1]
    t = [koerper(ys, typen, True)] + drehgestell(-4.45) + drehgestell(4.45) + balg(hinten, 1) + unterbau(-2.9, 2.9) + wappen(0.9)
    D, C = mat('lack', DUNKEL), mat('lack', 'c9ccd0')
    # front: apron with a gold anticlimber, the big headlight in a chrome ring, lamp clusters, centre post and wipers
    t += [kasten((2.0, 0.32, 0.5), (0, YN + 0.1, 0.78), D, 0.06), kasten((1.9, 0.08, 0.06), (0, YN - 0.07, 1.0), mat('lack', GOLD), 0.02)]
    t.append(zylinder('h', 0.23, 0.1, (0, YN - 0.02, 1.3), C, ecken=fein_n(20), achse='y'))
    t.append(zylinder('h', 0.17, 0.06, (0, YN - 0.06, 1.3), mat('lichtvorn', 'fff6e0'), ecken=fein_n(20), achse='y'))
    for sx in (-1, 1):
        t.append(kasten((0.38, 0.06, 0.2), (sx * 0.71, YN - 0.01, 1.3), D, 0.04))
        t.append(zylinder('l', 0.06, 0.04, (sx * 0.62, YN - 0.05, 1.3), mat('lichtvorn', 'ffffff'), ecken=10, achse='y'))
        t.append(zylinder('l', 0.06, 0.04, (sx * 0.8, YN - 0.05, 1.3), mat('lichthinten', 'ff2a1a'), ecken=10, achse='y'))
        t.append(kasten((0.32, 0.06, 0.05), (sx * 1.42, -5.35, 2.6), D, 0.0))                 # mirror arm and camera head
        t.append(kasten((0.09, 0.2, 0.26), (sx * 1.6, -5.35, 2.55), D, 0.03))
    a = math.atan2(nase_y(YN, 2.8) - nase_y(YN, 1.95), 0.85)                                   # windscreen tilt
    yw = (nase_y(YN, 1.95) + nase_y(YN, 2.8)) / 2 - 0.02
    t.append(setze(quader('p', (0.08, 0.03, 0.9), (0, 0, 0), D), ROT(-a, 'X'), T(0, yw, 2.37)))
    for sx in (-1, 1):
        t.append(setze(quader('w', (0.03, 0.02, 0.62), (0, 0, 0), D), ROT(sx * 0.55, 'Y'), ROT(-a, 'X'), T(sx * 0.42, yw - 0.02, 2.2)))
    # destination sign text on the lit band above the windscreen
    s0, s1 = nase_y(YN, 2.8), nase_y(YN, 3.1); b = math.atan2(s1 - s0, 0.3)
    for o in schrift('CENTRAL', 1.0, (0, 0, 0), mat('lack', FUGE), breit=1.1, hoch=0.16):
        t.append(setze(o, ROT(-b, 'X'), T(0, (s0 + s1) / 2 - 0.012 * math.cos(b), 2.95 + 0.012 * math.sin(b))))
    # roof: air conditioning with grilles, a horn
    t.append(kasten((1.7, 2.6, 0.3), (0, 1.6, 3.6), mat('lack', 'b9bdc2'), 0.08))
    for k in range(4):
        t.append(kasten((1.2, 0.08, 0.04), (0, 0.65 + k * 0.6, 3.76), D, 0.0))
    t.append(kasten((1.2, 1.4, 0.22), (0, -2.6, 3.58), mat('lack', '6a6f76'), 0.06))
    t.append(zylinder('t', 0.07, 0.4, (0.3, -4.4, 3.56), C, ecken=8, achse='y', r2=0.12))
    return fuege('bahn_kopf', t)


def pantograph():
    """Single-arm pantograph, raised to the contact wire (5.3 m above the rail), on four ribbed insulators."""
    D, I, C = mat('lack', '2b2f35'), mat('lack', 'b5462e'), mat('lack', 'c8ccd0'); t = []
    rippen = [(0.07, 0), (0.09, 0.03), (0.055, 0.06), (0.09, 0.09), (0.055, 0.12), (0.09, 0.15), (0.055, 0.18), (0.06, 0.24)]
    for sx in (-1, 1):
        for sy in (-1, 1):
            t.append(dreh(rippen, I, fein_n(8), (sx * 0.45, sy * 0.6, 3.47)))
    t.append(kasten((1.15, 1.45, 0.08), (0, 0, 3.75), D, 0.02))
    knie, kopf_ = (0, -0.75, 4.62), (0, 0.15, 5.2)
    t.append(rohr(linie((0, 0.55, 3.84), knie), 0.055, D, (1, 0, 0), 8))
    t.append(rohr(linie((0, 0.35, 3.82), (0, -0.2, 4.2)), 0.03, C, (1, 0, 0), 6))
    for sx in (-1, 1):
        t.append(rohr(linie(knie, (sx * 0.32, kopf_[1], kopf_[2])), 0.03, D, (0, 1, 0), 6))
    t.append(zylinder('a', 0.07, 0.3, (0, 0.55, 3.84), D, ecken=8, achse='x'))
    for y in (0.0, 0.3):
        t.append(kasten((1.3, 0.07, 0.06), (0, y, 5.27), C, 0.015))
        for sx in (-1, 1):
            t.append(rohr([Vector((sx * 0.62, y, 5.27)), Vector((sx * 0.8, y, 5.22)), Vector((sx * 0.9, y, 5.08))], 0.025, C, (0, 1, 0), 6))
    t.append(kasten((0.7, 0.4, 0.05), (0, 0.15, 5.2), D, 0.01))
    return t


def mitte():
    teile = [('wand', 0.4), ('fenster', 1.4), ('wand', 0.2)] + tuer() + [('wand', 0.2), ('fenster', 2.55), ('wand', 0.2), ('fenster', 2.55), ('wand', 0.2)] \
        + tuer() + [('wand', 0.2), ('fenster', 1.4), ('wand', 0.4)]
    ys, typen = strecken(0, teile)
    ys = [y - ys[-1] / 2 for y in ys]
    t = [koerper(ys, typen, False)] + drehgestell(-4.45) + drehgestell(4.45) + balg(ys[0], -1) + balg(ys[-1], 1) + unterbau(-2.9, 2.9) + pantograph()
    t.append(kasten((1.5, 1.6, 0.26), (0, -3.4, 3.58), mat('lack', 'b9bdc2'), 0.07))
    t.append(kasten((1.5, 1.6, 0.26), (0, 3.4, 3.58), mat('lack', 'b9bdc2'), 0.07))
    return fuege('bahn_mitte', t)


# ---------------------------------------------------------------- track, parapet, mast, wire
def strang(pkt, m, y0=-3.0, y1=3.0, flach=True):
    """Profile [(x, z)] pushed along y, open at both ends (pieces butt against each other)."""
    n = len(pkt); v = [(x, y0, z) for x, z in pkt] + [(x, y1, z) for x, z in pkt]
    f = [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n if not flach else n - 1)]
    o = netz(v, f, m)
    return kanten(o, 30)


def gleis():
    t = [strang([(-1.65, 0.0), (-1.32, 0.22), (1.32, 0.22), (1.65, 0.0)], mat('matt', '6c665e')),
         strang([(-0.62, 0.222), (0.62, 0.222)], mat('matt', '57524b'))]
    for k in range(10):
        t.append(quader('s', (2.5, 0.24, 0.12), (0, -2.7 + 0.6 * k, 0.23), mat('matt', 'aba599')))
    for sx in (-0.7175, 0.7175):
        prof = [(-0.075, 0.29), (0.075, 0.29), (0.075, 0.31), (0.013, 0.33), (0.013, 0.42), (0.035, 0.43), (0.035, 0.462),
                (-0.035, 0.462), (-0.035, 0.43), (-0.013, 0.42), (-0.013, 0.33), (-0.075, 0.31)]
        t.append(strang([(sx + x, z) for x, z in prof], mat('matt', '5e544c'), flach=False))
        t.append(strang([(sx + 0.03, 0.47), (sx - 0.03, 0.47), (sx - 0.035, 0.462), (sx + 0.035, 0.462)][::-1], mat('matt', 'd8dadc')))
    return fuege('bahn_gleis', t)


def gelaender():
    """Painted steel fascia over the deck edge (stiffeners every 1.5 m), a cream concrete curb, a railing with cross braces."""
    S, SD = mat('matt', STAHL), mat('matt', STAHL_D)
    t = [quader('f', (0.1, 6.0, 1.51), (-0.08, 0, -0.705), S), quader('u', (0.22, 6.0, 0.1), (-0.13, 0, -1.45), SD),
         kasten((0.5, 6.0, 0.4), (0.05, 0, 0.2), mat('matt', BETON), 0.04), quader('g', (0.04, 6.0, 0.06), (-0.22, 0, 0.36), mat('matt', GOLD))]
    for y in (-2.25, -0.75, 0.75, 2.25):
        t.append(quader('r', (0.08, 0.12, 1.38), (-0.17, y, -0.71), SD))
        t.append(quader('p', (0.08, 0.08, 0.84), (0.06, y, 0.82), SD))
    for y in (-1.5, 0.0, 1.5, 3.0):                                  # one cross per bay, the bays meet at the joints
        for s in (-1, 1):
            t.append(setze(quader('x', (0.025, 0.04, 1.45), (0, 0, 0), S), ROT(s * 1.02, 'X'), T(0.06, y - 0.75, 0.78)))
    t.append(kasten((0.11, 6.0, 0.08), (0.06, 0, 1.24), SD, 0.02))
    t.append(quader('m', (0.05, 6.0, 0.05), (0.06, 0, 0.45), SD))
    return fuege('bahn_gelaender', t)


def mast():
    """Octagonal steel mast on the curb, gold band; cantilever with insulators over the track (2.5 m in); a lamp on top."""
    S, D, I = mat('matt', STAHL), mat('matt', '3a3f46'), mat('matt', 'b5462e')
    t = [kasten((0.42, 0.42, 0.08), (0.1, 0, 0.44), D, 0.02),
         dreh([(0.17, 0.48), (0.17, 0.75), (0.13, 0.9), (0.115, 7.3), (0.15, 7.38), (0.15, 7.5), (0.0, 7.62)], S, 8, (0.1, 0, 0)),
         zylinder('b', 0.15, 0.16, (0.1, 0, 2.3), mat('matt', GOLD), ecken=8)]
    t.append(rohr(linie((0.1, 0, 7.0), (2.75, 0, 7.0)), 0.05, D, (0, 1, 0), 6))
    t.append(rohr(linie((0.1, 0, 6.15), (2.1, 0, 7.0)), 0.04, D, (0, 1, 0), 6))
    for x in (0.45, 0.7):
        t.append(setze(dreh([(0.06, 0), (0.09, 0.03), (0.06, 0.06), (0.09, 0.09), (0.06, 0.12), (0.06, 0.15)], I, 6), ROT(PI / 2, 'Y'), T(x - 0.07, 0, 7.0)))
    t.append(rohr(linie((2.5, 0, 6.97), (2.5, 0, 5.9)), 0.022, D, (0, 1, 0), 4))
    t.append(rohr(linie((2.2, 0, 5.95), (2.55, 0, 5.8)), 0.022, D, (0, 1, 0), 4))
    t.append(rohr(linie((0.1, 0, 7.42), (0.75, 0, 7.6)), 0.035, S, (0, 1, 0), 6))
    t.append(kasten((0.36, 0.24, 0.13), (0.82, 0, 7.6), D, 0.03))
    t.append(quader('l', (0.28, 0.17, 0.02), (0.82, 0, 7.53), mat('matt', 'ffe2a8')))   # a pale lens: no own glowing layer (draw calls)
    return fuege('bahn_mast', t)


def draht():
    """One catenary span (36 m, centred): contact wire at 5.77 m above the deck, the sagging messenger, droppers."""
    K, Me = mat('matt', '6a4a32'), mat('matt', '33363b')
    t = [rohr(linie((0, -18, 5.77), (0, 18, 5.77), 8), 0.022, K, (1, 0, 0), 4)]
    seil = lambda y: 6.95 - 0.45 * (1 - (y / 18) ** 2)
    t.append(rohr([Vector((0, -18 + 4.5 * k, seil(-18 + 4.5 * k))) for k in range(9)], 0.018, Me, (1, 0, 0), 4))
    for k in range(1, 8):
        y = -18 + 4.5 * k
        t.append(quader('d', (0.015, 0.015, seil(y) - 5.79), (0, y, (seil(y) + 5.79) / 2), Me))
    return fuege('bahn_draht', t)


BAUER = {'bahn_kopf': kopf, 'bahn_mitte': mitte, 'bahn_gleis': gleis, 'bahn_gelaender': gelaender, 'bahn_mast': mast, 'bahn_draht': draht}


def pruefe(o):
    d = dreiecke(o)
    assert FEIN or d <= GRENZE[o.name], '%s: %d Dreiecke' % (o.name, d)   # the preview is finer
    for m in o.data.materials:
        assert m and STOFF.match(m.name), '%s: Stoff %s' % (o.name, m and m.name)
    return d


def main():
    leeren(); farben()
    wurzeln, summe = [], 0
    for n, f in BAUER.items():
        o = f(); o.name = n; o.data.name = n
        summe += pruefe(o); wurzeln.append(o)
        print('%-16s %5d Dreiecke' % (n, dreiecke(o)), flush=True)
    print('zusammen %d Dreiecke' % summe)
    if not FEIN:
        exportiere(ZIEL, wurzeln)
        print('GLB %.0f KB' % (os.path.getsize(ZIEL) / 1024))
    return wurzeln


def bild():
    """Preview: a stretch of viaduct with both tracks, parapets, masts and wires, the train on the near track."""
    import strasse_bild as SB
    alt = SB.stoffe

    def stoffe():
        alt()
        for m in bpy.data.materials:
            b = m.node_tree.nodes.get('Principled BSDF') if m.node_tree else None
            if b and m.name.startswith(('lichtvorn', 'lichthinten', 'leucht_2b3846')):   # lamps; the dark window glass glows warm (as at dusk in game)
                b.inputs['Emission Color'].default_value = (1.0, 0.62, 0.3, 1) if m.name.startswith('leucht') else m.diffuse_color
                b.inputs['Emission Strength'].default_value = 1.5 if m.name.startswith('leucht') else 5.0
    SB.stoffe = stoffe
    w = {o.name: o for o in main()}

    def kopie(n, ort, dz=0.0):
        o = w[n].copy(); bpy.context.collection.objects.link(o); o.location = ort; o.rotation_euler = (0, 0, dz); o.hide_render = False
        return o
    for o in w.values():
        o.hide_render = True
    quader('deck', (9, 80, 1.4), (0, 12, -0.7), mat('matt', '8a8478'))
    quader('grund', (200, 200, 0.1), (0, 12, -10.45), mat('matt', '5b5e63'))
    for y in (-14, 8, 30, 52):
        for x in (-3.2, 3.2):
            quader('st', (1.3, 1.3, 9), (x, y, -5.9), mat('matt', '77716a'))
    for y in range(-25, 52, 6):
        for x in (-2.0, 2.0):
            kopie('bahn_gleis', (x, y, 0))
        kopie('bahn_gelaender', (-4.5, y, 0)); kopie('bahn_gelaender', (4.5, y, 0), PI)
    for y in (-18, 18, 54):
        kopie('bahn_mast', (-4.5, y, 0)); kopie('bahn_mast', (4.5, y, 0), PI)
    for y in (0, 36):
        kopie('bahn_draht', (-2.0, y, 0)); kopie('bahn_draht', (2.0, y, 0))
    kopie('bahn_kopf', (-2.0, 0, 0.47)); kopie('bahn_mitte', (-2.0, 13.45, 0.47)); kopie('bahn_kopf', (-2.0, 26.9, 0.47), PI)
    os.makedirs(BILD, exist_ok=True)
    nah = '+nah' in sys.argv
    if not nah:
        SB.buehne((-15.0, -22.0, 5.5), (-1.5, 5.0, 1.8), 32, os.path.join(BILD, 'bahn.png'), sonne=(-0.5, -0.7, 0.8))
    else:
        SB.buehne((-6.2, -13.5, 2.6), (-2.0, -6.0, 2.0), 38, os.path.join(BILD, 'bahn_nah.png'), sonne=(-0.5, -0.7, 0.8))


if __name__ == '__main__':
    bild() if FEIN else main()
