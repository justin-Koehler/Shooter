"""Waffenmodell für die Ich-Sicht: Funkes Impulsgewehr und die beiden Hände des Helden -> modelle/waffe.glb

Bibel: der Impulsblaster ist aus einem Strahlrohr gebaut, ein Schlauch führt zum Brenner auf dem Rücken. Spielerwunsch:
ein normales Gewehr, das Sinn ergibt. Also: Gehäuse in Feuerwehrrot, Magazin (24 Schuss), Handschutz, vorn ein Messing-
Strahlrohr mit Absperrhebel, hinten links der Schlauch zum Brenner. Orange glühende Teile (Kind "glut") zeigen die Hitze.

Aufruf (ohne Argumente):  <python-mit-bpy> werkzeuge/blender/waffe.py

Achsen wie in doku/modelle.md (z oben, Lauf nach +x, links +y). Abweichend von den übrigen Modellen liegt der Ursprung
aller drei Modelle in der Mitte des Pistolengriffs – das Spiel setzt Blaster und Hände an dieselbe Stelle.

  blaster   Kinder: schlitten (fährt beim Schuss ~3 cm nach −x), kern (Signalfarbe), glut (Hitze, orange), muendung (Punkt),
            heiss (Metall, das bei Hitze glüht: Düse, Laufstück, Kühlschlitze – nur diese Stellen, nicht das ganze Gewehr)
  hand_r    rechter Panzerhandschuh am Griff, Unterarm nach hinten-unten-rechts
  hand_l    linker Panzerhandschuh unter dem Vorderschaft, Unterarm nach hinten-unten-links

Eigener Entwurf aus gefasten Platten, Prismen und Drehkörpern; keine Vorlage, keine Schrift.
Umgebungsvariablen zum Prüfen:  WAFFE_TEILE=1 (Dreiecke je Teil),  WAFFE_PRUEF=1 (wie tief stecken die Hände im Blaster).
"""
import os, sys, math, json, re, struct
from collections import defaultdict

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

import bpy, bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from gemeinsam import leeren, mat, fuege, eltern

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'waffe.glb'))
RAD = math.radians
V = lambda x, y, z: Vector((x, y, z))

# So sitzt das Auge im Spiel relativ zum Griff (quelle/schuss.js: RUHE) – nur um Details auf die sichtbare Seite zu legen.
AUGE = V(-0.43, 0.165, 0.20)


# ------------------------------------------------------------------------------------------------ Helfer (Bauart wie kampf.py)

def _obj(name, bm, material, ort=(0, 0, 0), dreh=(0, 0, 0)):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if material is not None:
        me.materials.append(material)
    o.location = ort
    o.rotation_euler = dreh
    return o


def _fase(bm, fase, winkel=28):
    """Einfache Fase (ein Segment) an allen Kanten, die schärfer als 'winkel' Grad sind."""
    if fase <= 0:
        return
    bm.normal_update()
    k = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > RAD(winkel)]
    if k:
        bmesh.ops.bevel(bm, geom=k, offset=fase, offset_type='OFFSET', segments=1, profile=0.5, affect='EDGES', clamp_overlap=True)


def kasten(name, gr, ort, material, fase=0.0, dreh=(0, 0, 0), oben=(1, 1), unten=(1, 1), versatz=(0, 0)):
    """Gefaster Quader, wahlweise verjüngt: 'oben'/'unten' skalieren Deck- und Bodenfläche (x, y), 'versatz' schiebt die Deckfläche."""
    sx, sy, sz = gr
    if not isinstance(oben, (tuple, list)): oben = (oben, oben)
    if not isinstance(unten, (tuple, list)): unten = (unten, unten)
    bm = bmesh.new()
    v = []
    for z, f, d in ((-sz / 2, unten, (0, 0)), (sz / 2, oben, versatz)):
        for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            v.append(bm.verts.new((a * sx / 2 * f[0] + d[0], b * sy / 2 * f[1] + d[1], z)))
    for f in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
        bm.faces.new([v[i] for i in f])
    _fase(bm, fase)
    return _obj(name, bm, material, ort, dreh)


def prisma(name, profil, breite, material, fase=0.0, ort=(0, 0, 0), ebene='xz', skal=1.0, versatz=(0, 0)):
    """Vieleck 'profil' wird quer zur Ebene auf 'breite' ausgezogen (mittig um ort).
    ebene 'xz': Profil (x, z), Breite längs y.  'yz': Profil (y, z), Breite längs x.
    'skal' (Zahl oder (a, b)) verkleinert das Profil auf der +Seite um seinen Schwerpunkt, 'versatz' schiebt es dort."""
    if not isinstance(skal, (tuple, list)): skal = (skal, skal)
    n = len(profil)
    ca = sum(p[0] for p in profil) / n; cb = sum(p[1] for p in profil) / n

    def punkt(a, b, t):
        return (a, t, b) if ebene == 'xz' else (t, a, b)
    bm = bmesh.new()
    u = [bm.verts.new(punkt(a, b, -breite / 2)) for a, b in profil]
    o = [bm.verts.new(punkt(ca + (a - ca) * skal[0] + versatz[0], cb + (b - cb) * skal[1] + versatz[1], breite / 2)) for a, b in profil]
    bm.faces.new(u); bm.faces.new(o)
    for i in range(n):
        k = (i + 1) % n
        bm.faces.new((u[i], u[k], o[k], o[i]))
    _fase(bm, fase)
    return _obj(name, bm, material, ort)


def _richte(o, p1, p2):
    d = Vector(p2) - Vector(p1)
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    o.location = (Vector(p1) + Vector(p2)) / 2
    return o


def stab(name, p1, p2, r, material, ecken=12, r2=None, fase=0.0):
    """Zylinder/Kegelstumpf von p1 (Radius r) nach p2 (Radius r2)."""
    bm = bmesh.new()
    laenge = (Vector(p2) - Vector(p1)).length
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=ecken, radius1=r, radius2=r if r2 is None else r2, depth=laenge)
    _fase(bm, fase, 50)
    return _richte(_obj(name, bm, material), p1, p2)


def rohr(name, p1, p2, ra, ri, material, ecken=12, fase=0.0):
    """Rohrstück (Ring mit Loch) von p1 nach p2."""
    l = (Vector(p2) - Vector(p1)).length
    if fase > 0:
        prof = [(ri, -l / 2), (ra - fase, -l / 2), (ra, -l / 2 + fase), (ra, l / 2 - fase), (ra - fase, l / 2), (ri, l / 2)]
    else:
        prof = [(ri, -l / 2), (ra, -l / 2), (ra, l / 2), (ri, l / 2)]
    bm = bmesh.new()
    ringe = [[bm.verts.new((r * math.cos(2 * math.pi * i / ecken), r * math.sin(2 * math.pi * i / ecken), h)) for i in range(ecken)] for r, h in prof]
    for a, b in list(zip(ringe[:-1], ringe[1:])) + [(ringe[-1], ringe[0])]:
        for i in range(ecken):
            k = (i + 1) % ecken
            bm.faces.new((a[i], a[k], b[k], b[i]))
    return _richte(_obj(name, bm, material), p1, p2)


def ball(name, r, ort, material, stufen=1):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=stufen, radius=r)
    return weich(_obj(name, bm, material, ort))


def huelle(name, punkte, material, fase=0.0):
    """Gefaste konvexe Hülle einer Punktwolke – für Handteller und Ballen."""
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in punkte]
    bmesh.ops.convex_hull(bm, input=vs)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bmesh.ops.dissolve_limit(bm, angle_limit=RAD(3), verts=bm.verts[:], edges=bm.edges[:])
    _fase(bm, fase, 20)
    return _obj(name, bm, material)


def glied(name, p1, p2, r1, r2, material, oben, ecken=8, flach=0.88):
    """Abgerundetes Finger- oder Armglied von p1 nach p2. 'oben' zeigt zum Rücken des Glieds; quer dazu ist es etwas breiter."""
    p1, p2 = Vector(p1), Vector(p2)
    ax = (p2 - p1).normalized()
    o = Vector(oben); o = (o - ax * o.dot(ax)).normalized()
    q = ax.cross(o)
    l = (p2 - p1).length
    bm = bmesh.new()
    ringe = []
    for t, r, f in ((-0.42 * r1, r1, 0.58), (0, r1, 1), (l, r2, 1), (l + 0.42 * r2, r2, 0.58)):
        c = p1 + ax * t
        ringe.append([bm.verts.new(c + (q * math.cos(2 * math.pi * (i + 0.5) / ecken) + o * math.sin(2 * math.pi * (i + 0.5) / ecken) * flach) * r * f) for i in range(ecken)])
    for a, b in zip(ringe[:-1], ringe[1:]):
        for i in range(ecken):
            k = (i + 1) % ecken
            bm.faces.new((a[i], a[k], b[k], b[i]))
    bm.faces.new(ringe[0]); bm.faces.new(ringe[-1])
    return weich(_obj(name, bm, material))


def schlauch(name, start, achse, breit, stationen, material, ecken=12, kappen=True):
    """Rohr mit elliptischem Querschnitt entlang 'achse'. stationen: (Abstand, Halbmesser längs 'breit', Halbmesser quer dazu)."""
    start = Vector(start); achse = Vector(achse).normalized()
    breit = Vector(breit); breit = (breit - achse * breit.dot(achse)).normalized()
    dick = achse.cross(breit)
    bm = bmesh.new()
    ringe = [[bm.verts.new(start + achse * t + breit * math.cos(2 * math.pi * (i + 0.5) / ecken) * rb + dick * math.sin(2 * math.pi * (i + 0.5) / ecken) * rd) for i in range(ecken)] for t, rb, rd in stationen]
    for a, b in zip(ringe[:-1], ringe[1:]):
        for i in range(ecken):
            k = (i + 1) % ecken
            bm.faces.new((a[i], a[k], b[k], b[i]))
    if kappen:
        bm.faces.new(ringe[0]); bm.faces.new(ringe[-1])
    return weich(_obj(name, bm, material), 50)


def an(o, mitte, xa, za):
    """Legt ein um den Ursprung gebautes Teil an 'mitte', seine x-Achse längs xa, seine z-Achse möglichst längs za."""
    xa = Vector(xa).normalized()
    za = Vector(za); za = (za - xa * za.dot(xa)).normalized()
    ya = za.cross(xa)
    m = Matrix((xa, ya, za)).transposed().to_4x4()
    m.translation = Vector(mitte)
    o.matrix_basis = m
    return o


def spiegle(o):
    """Spiegelbild eines Teils (oder einer Liste) an der Ebene y = 0."""
    if isinstance(o, (list, tuple)):
        return [spiegle(x) for x in o]
    bpy.context.view_layer.update()
    me = o.data.copy()
    me.transform(o.matrix_basis)
    me.transform(Matrix.Scale(-1, 4, (0, 1, 0)))
    me.flip_normals()
    n = bpy.data.objects.new(o.name, me)
    if 'winkel' in o: n['winkel'] = o['winkel']
    bpy.context.scene.collection.objects.link(n)
    return n


def paar(o):
    return (o if isinstance(o, list) else [o]) + (spiegle(o) if isinstance(o, list) else [spiegle(o)])


def weich(o, winkel=62):
    """Dieses Teil rundlich schattieren (Finger, Kugeln mit wenigen Flächen)."""
    o['winkel'] = winkel
    return o


def kanten(o, winkel=35):
    """Weiche Schattierung, Kanten ab 'winkel' Grad bleiben hart (ohne Modifikator, direkt im Netz)."""
    me = o.data
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.set_sharp_from_angle(angle=RAD(o.get('winkel', winkel)))
    me.update()
    return o


def verbinde(name, teile, ursprung=(0, 0, 0)):
    for t in teile:
        kanten(t)
    if os.environ.get('WAFFE_TEILE'):
        z = defaultdict(int)
        for t in teile:
            z[t.name.split('.')[0]] += sum(len(p.vertices) - 2 for p in t.data.polygons)
        print('  %-10s %5d  ' % (name, sum(z.values())) + ' '.join('%s:%d' % kv for kv in sorted(z.items(), key=lambda kv: -kv[1])))
    o = fuege(name, teile, ursprung)
    o.data.name = 'netz_' + name
    return o


def leer(name, ort):
    e = bpy.data.objects.new(name, None)
    e.empty_display_type = 'PLAIN_AXES'; e.empty_display_size = 0.05
    e.location = ort
    bpy.context.scene.collection.objects.link(e)
    return e


def dreiecke_netz(o):
    n = sum(len(p.vertices) - 2 for p in o.data.polygons) if o.type == 'MESH' else 0
    return n + sum(dreiecke_netz(k) for k in o.children)


def masse(o):
    bpy.context.view_layer.update()
    lo = Vector((1e9, 1e9, 1e9)); hi = Vector((-1e9, -1e9, -1e9))

    def geh(x):
        if x.type == 'MESH':
            for v in x.data.vertices:
                w = x.matrix_world @ v.co
                for i in range(3):
                    lo[i] = min(lo[i], w[i]); hi[i] = max(hi[i], w[i])
        for k in x.children:
            geh(k)
    geh(o)
    return lo, hi


# ------------------------------------------------------------------------------------------------ Farben

def farben():
    global P1, P2, PR, ME, MD, GU, GH, GF, KERN, MS, RO, SL, GLUT
    P1 = mat('panzer', '2b2e33')      # dunkles Graphit: Gehäuse, Laufmantel
    P2 = mat('panzer', '454b54')      # etwas hellere Platten: Schlitten, Vorderschaft
    PR = mat('panzer', 'c8102e')      # Heldenrot: Akzente am Blaster, Panzerung der Handschuhe
    ME = mat('metall', '9aa0a8')      # blankes Metall
    MD = mat('metall', '17191c')      # dunkles Metall: Fugen, Schlitze, Lauf
    GU = mat('gummi', '1a1b1d')       # Griffschalen
    GH = mat('gummi', '1c1d20')       # Handschuh
    GF = mat('gummi', '0e0f11')       # Fugen und Gelenke am Handschuh
    KERN = mat('lichtkern', '3fd0ff')
    MS = mat('chrom', 'c79a3c')       # Messing: Strahlrohr, Kupplung
    RO = mat('panzer', 'b0141f')      # Feuerwehrrot: Gehäuse des Gewehrs
    SL = mat('matt', '2a2422')        # Schlauch (gummiert)
    GLUT = mat('lichtglut', 'ff7a1a') # Hitze: das Spiel macht sie heller, je heißer der Brenner


# ------------------------------------------------------------------------------------------------ Maße des Blasters

GW = RAD(18)                                      # Neigung des Griffs
GU_ = V(math.sin(GW), 0, math.cos(GW))            # Griffachse nach oben
GA_ = V(math.cos(GW), 0, -math.sin(GW))           # quer dazu nach vorn


def gp(a, s, b=0.0):
    """Punkt am Griff: a nach vorn (quer zur Griffachse), s längs der Griffachse nach oben, b nach links."""
    return GA_ * a + GU_ * s + V(0, b, 0)


ZL = 0.108                    # Höhe der Laufachse
BETT = 0.086                  # Oberkante des Gehäuses, darauf läuft der Schlitten
OBEN = 0.134                  # Oberkante von Schlitten und Laufmantel
HB = 0.031                    # halbe Breite von Schlitten und Laufmantel
MANTEL = [(-HB, 0.087), (-HB, 0.118), (-0.021, OBEN), (0.021, OBEN), (HB, 0.118), (HB, 0.087)]
SCHAFT = [(-0.029, 0.088), (-0.029, 0.052), (-0.012, 0.034), (0.012, 0.034), (0.029, 0.052), (0.029, 0.088)]
SX0, SX1 = -0.170, 0.029      # Schlitten in Ruhe
NUT0, NUT1, NUTB = -0.118, -0.012, 0.012   # Fenster im Schlitten (x von, bis, halbe Breite)
HECK = 0.014                  # Länge des verjüngten Schlittenhecks
HUB = 0.032                   # Rücklauf des Schlittens
MUENDUNG = (0.642, 0, ZL)


def schlittenkoerper(name, material, fase):
    """Schlitten als ein Netz: Profil MANTEL von SX0 bis SX1, oben ein durchgehendes Fenster für die Energiekammer."""
    zb, w = 0.087, NUTB
    prof = [(-HB, zb), (-w, zb), (w, zb), (HB, zb), (HB, 0.118), (0.021, OBEN), (w, OBEN), (-w, OBEN), (-0.021, OBEN), (-HB, 0.118)]
    xs = [SX0, SX0 + HECK, NUT0, NUT1, SX1]
    bm = bmesh.new()
    S = [[bm.verts.new((x, y * (0.84 if j == 0 else 1), zb + (z - zb) * (0.86 if j == 0 else 1))) for y, z in prof] for j, x in enumerate(xs)]
    n = len(prof)
    bm.faces.new(S[0]); bm.faces.new(S[4])
    for j in range(4):
        for i in range(n):
            k = (i + 1) % n
            if j == 2 and i in (1, 6):       # Boden und Decke fehlen über dem Fenster
                continue
            bm.faces.new((S[j][i], S[j][k], S[j + 1][k], S[j + 1][i]))
    bm.faces.new((S[2][1], S[2][2], S[2][6], S[2][7]))      # Stirnwände des Fensters
    bm.faces.new((S[3][1], S[3][2], S[3][6], S[3][7]))
    bm.faces.new((S[2][2], S[3][2], S[3][6], S[2][6]))      # Seitenwände des Fensters
    bm.faces.new((S[2][1], S[3][1], S[3][7], S[2][7]))
    _fase(bm, fase)
    return _obj(name, bm, material)


# ------------------------------------------------------------------------------------------------ Blaster

def blaster():
    """Impulsgewehr: Griff im Ursprung, Laufachse auf ZL, Strahlrohr vorn, Schlauch links hinten."""
    B, S, K, G, H = [], [], [], [], []      # H: metal that glows when the burner is hot (child "heiss")

    # --- Griff (um 18° nach hinten geneigt, Ursprung in seiner Mitte) – wie bisher, damit die rechte Hand passt
    xz = lambda a, s: (gp(a, s).x, gp(a, s).z)
    B.append(prisma('griff', [xz(-0.023, 0.060), xz(-0.0255, 0.0), xz(-0.022, -0.046), xz(0.021, -0.046), xz(0.023, 0.060)], 0.030, P1, 0.005))
    schale = prisma('schale', [xz(-0.019, 0.044), xz(-0.021, 0.0), xz(-0.018, -0.040), xz(0.017, -0.040), xz(0.019, 0.044)], 0.006, GU, 0.002, ort=(0, 0.016, 0))
    schraube = stab('schraube', gp(0, -0.004, 0.018), gp(0, -0.004, 0.0198), 0.0035, ME, 6)
    B += paar([schale, schraube])
    for i in range(4):
        B += paar(kasten('rille', (0.030, 0.0012, 0.0022), gp(0, 0.026 - i * 0.008 if i < 1 else -0.014 - (i - 1) * 0.008, 0.0192), MD, dreh=(0, GW, 0)))
    B.append(kasten('boden', (0.054, 0.036, 0.011), gp(0.001, -0.050), P2, 0.003, dreh=(0, GW, 0)))

    # --- Abzugsbügel und Abzug
    B.append(prisma('buegel', [(0.030, 0.034), (0.030, 0.028), (0.097, 0.024), (0.106, 0.032), (0.113, 0.050), (0.104, 0.050), (0.098, 0.035), (0.095, 0.031)], 0.014, P1, 0.002))
    B.append(prisma('abzug', [(0.054, 0.050), (0.062, 0.050), (0.066, 0.041), (0.064, 0.036), (0.0595, 0.041)], 0.007, ME, 0.001))

    # --- Unteres Gehäuse (Graphit) mit Magazinschacht
    B.append(prisma('unterteil', [(-0.205, BETT), (-0.205, 0.060), (-0.170, 0.047), (0.200, 0.047), (0.200, BETT)], 0.054, P1, 0.004))
    B.append(prisma('schacht', [(0.118, 0.050), (0.190, 0.050), (0.188, 0.030), (0.120, 0.030)], 0.050, P2, 0.004))
    B.append(kasten('magknopf', (0.010, 0.004, 0.010), (0.112, 0.0285, 0.066), ME, 0.002))

    # --- Magazin, leicht nach vorn gebogen, mit Sichtfenster (die Patronen glühen)
    B.append(prisma('magazin', [(0.124, 0.032), (0.186, 0.032), (0.200, -0.040), (0.214, -0.098), (0.156, -0.106), (0.146, -0.044)], 0.036, MD, 0.004))
    B.append(prisma('magboden', [(0.152, -0.100), (0.220, -0.092), (0.218, -0.112), (0.150, -0.120)], 0.042, RO, 0.003))
    for i in range(4):
        B += paar(kasten('magrippe', (0.050, 0.0014, 0.003), (0.168 + i * 0.006, 0.0182, 0.010 - i * 0.022), P2, dreh=(0, RAD(-14), 0)))
    G.append(kasten('magfenster', (0.006, 0.0016, 0.050), (0.178, 0.0185, -0.012), GLUT, dreh=(0, RAD(-12), 0)))

    # --- Oberes Gehäuse in Feuerwehrrot, darauf die Schiene
    B.append(prisma('oberteil', MANTEL, 0.405, RO, 0.004, ort=(-0.0025, 0, 0), ebene='yz'))
    B.append(prisma('auswurf', [(-0.030, 0.094), (0.040, 0.094), (0.040, 0.114), (-0.030, 0.114)], 0.004, MD, ort=(0, -HB, 0)))
    B.append(kasten('schiene', (0.560, 0.018, 0.005), (0.110, 0, OBEN + 0.002), MD, 0.0015))
    for i in range(22):
        B.append(kasten('zahn', (0.012, 0.024, 0.0045), (-0.160 + i * 0.0255, 0, OBEN + 0.0052), P2))
    for x in (-0.150, 0.150):
        B += paar(stab('gehaeuseschraube', (x, HB - 0.001, 0.104), (x, HB + 0.0012, 0.104), 0.0035, ME, 6))
    B.append(kasten('wappen9', (0.020, 0.0016, 0.020), (-0.090, HB + 0.0004, 0.103), ME, 0.002))   # Plakette der Wache 9 (ohne Schrift)

    # --- Hinterschaft: Pufferrohr und kurze Schulterstütze (bleibt unten aus dem Bild)
    B.append(stab('puffer', (-0.205, 0, 0.098), (-0.300, 0, 0.098), 0.0165, MD, 10))
    B.append(prisma('schaftkolben', [(-0.270, 0.118), (-0.345, 0.118), (-0.352, 0.000), (-0.318, 0.000), (-0.292, 0.070), (-0.270, 0.080)], 0.042, P1, 0.006))
    B.append(prisma('kolbenkappe', [(-0.345, 0.118), (-0.358, 0.118), (-0.365, 0.000), (-0.352, 0.000)], 0.046, GU, 0.003))

    # --- Handschutz (Graphit) mit Kühlschlitzen; die linke Hand liegt darauf
    HG = [(-0.033, 0.122), (-0.036, 0.096), (-0.031, 0.044), (0.031, 0.044), (0.036, 0.096), (0.033, 0.122)]
    B.append(prisma('handschutz', HG, 0.250, P2, 0.004, ort=(0.325, 0, 0), ebene='yz'))
    B.append(prisma('kragen', [(y * 1.06, ZL + (z - ZL) * 1.06) for y, z in HG], 0.010, RO, 0.002, ort=(0.205, 0, 0), ebene='yz'))
    B.append(prisma('kragen2', [(y * 1.06, ZL + (z - ZL) * 1.06) for y, z in HG], 0.010, RO, 0.002, ort=(0.445, 0, 0), ebene='yz'))
    for i in range(6):
        H += paar(kasten('schlitz', (0.024, 0.0016, 0.007), (0.240 + i * 0.033, 0.0352, 0.106), MD, dreh=(0, RAD(-25), 0)))
    # Hitzefenster links (zum Auge hin): ein langes Glühen unter den Schlitzen
    G.append(kasten('hitzefenster', (0.170, 0.0016, 0.006), (0.325, 0.0362, 0.084), GLUT))

    # --- Kimme und Korn mit Leuchtpunkten in Heldenfarbe
    B.append(kasten('kimmenfuss', (0.022, 0.030, 0.006), (-0.150, 0, OBEN + 0.008), MD, 0.0015))
    B += paar(kasten('kimme', (0.012, 0.009, 0.014), (-0.150, 0.0095, OBEN + 0.017), MD, 0.0015))
    K += paar(kasten('kimmenpunkt', (0.0012, 0.0036, 0.0036), (-0.157, 0.0095, OBEN + 0.019), KERN))
    B.append(prisma('korn', [(0.418, OBEN + 0.007), (0.444, OBEN + 0.007), (0.438, 0.158), (0.428, 0.158)], 0.005, ME, 0.001))
    B.append(kasten('kornfuss', (0.032, 0.016, 0.006), (0.431, 0, OBEN + 0.006), MD, 0.001))
    K.append(kasten('kornpunkt', (0.002, 0.0034, 0.0034), (0.4235, 0, 0.1545), KERN, dreh=(0, RAD(-20), 0)))
    K.append(kasten('ladeanzeige', (0.002, 0.026, 0.0032), (-0.2058, 0, 0.0795), KERN))

    # --- Lauf und Strahlrohr (Messing) mit Kupplung, Gummigriff und Absperrhebel
    H.append(stab('lauf', (0.450, 0, ZL), (0.482, 0, ZL), 0.0140, MD, 12))
    B.append(rohr('kupplung', (0.478, 0, ZL), (0.502, 0, ZL), 0.0300, 0.0130, MS, 14, fase=0.003))
    for w in (0, math.pi):
        B.append(kasten('klaue', (0.016, 0.010, 0.010), (0.490, 0.031 * math.cos(w), ZL + 0.031 * math.sin(w) * 0 + (0.0 if w == 0 else 0.0)), MS, 0.002))
    B.append(stab('rohrgriff', (0.502, 0, ZL), (0.540, 0, ZL), 0.0255, GU, 14))
    for i in range(4):
        B.append(stab('griffring', (0.506 + i * 0.009, 0, ZL), (0.5095 + i * 0.009, 0, ZL), 0.0272, GH, 14))
    B.append(stab('ventil', (0.540, 0, ZL), (0.556, 0, ZL), 0.0255, MS, 14, fase=0.002))
    H.append(stab('kegel', (0.556, 0, ZL), (0.628, 0, ZL), 0.0225, MS, 16, r2=0.0125))
    H.append(rohr('spitze', (0.626, 0, ZL), (0.640, 0, ZL), 0.0140, 0.0085, ME, 14, fase=0.0015))
    B.append(kasten('hebelbock', (0.016, 0.020, 0.012), (0.548, 0, ZL + 0.029), MS, 0.003))
    B.append(stab('hebelachse', (0.548, -0.013, ZL + 0.031), (0.548, 0.013, ZL + 0.031), 0.0045, ME, 8))
    B.append(stab('hebel', (0.548, 0, ZL + 0.033), (0.505, 0, ZL + 0.066), 0.0055, RO, 8))
    B.append(ball('hebelknauf', 0.0095, (0.502, 0, ZL + 0.068), RO))
    G.append(rohr('kupplungsglut', (0.4995, 0, ZL), (0.5025, 0, ZL), 0.0305, 0.020, GLUT, 14))
    G.append(stab('muendungsglut', (0.636, 0, ZL), (0.641, 0, ZL), 0.0088, GLUT, 12))

    # --- Schlauch zum Brenner: vom Gehäuse links hinten dicht am Gewehr nach hinten-unten aus dem Bild (nicht zur Bildmitte: dort wirkte er wie ein zweiter Arm)
    zug = [V(-0.120, 0.030, 0.072), V(-0.170, 0.058, 0.058), V(-0.235, 0.070, 0.020), V(-0.310, 0.068, -0.050), V(-0.400, 0.058, -0.130), V(-0.520, 0.045, -0.230)]
    B.append(rohr('schlauchanschluss', (-0.112, 0.026, 0.072), (-0.135, 0.046, 0.068), 0.0175, 0.008, MS, 12, fase=0.002))
    for a, b in zip(zug[:-1], zug[1:]):
        B.append(stab('schlauch', a, b, 0.0145, SL, 12))
        B.append(ball('schlauchknie', 0.0145, b, SL))
    for t in (0.35, 0.7):
        for a, b in zip(zug[1:-1], zug[2:]):
            m = a.lerp(b, t)
            G.append(stab('schlauchglut', m - (b - a).normalized() * 0.003, m + (b - a).normalized() * 0.003, 0.0152, GLUT, 12))

    # --- Schlitten (Kind): Verschlussdeckel links über dem Auswurf mit Ladegriff
    S.append(kasten('verschluss', (0.090, 0.004, 0.018), (-0.025, HB + 0.002, 0.104), P2, 0.0015))
    S.append(kasten('ladegriff', (0.014, 0.020, 0.012), (-0.060, HB + 0.012, 0.104), ME, 0.003))
    S.append(kasten('ladegriffmarke', (0.004, 0.0016, 0.008), (-0.060, HB + 0.0225, 0.104), RO))

    wurzel = verbinde('blaster', B, (0, 0, 0))
    schlitten = verbinde('schlitten', S, (-0.025, 0, 0.104))
    kern = verbinde('kern', K, (0, 0, 0))
    glut = verbinde('glut', G, (0, 0, 0))
    heiss = verbinde('heiss', H, (0, 0, 0))
    bpy.context.view_layer.update()
    eltern(schlitten, wurzel); eltern(kern, wurzel); eltern(glut, wurzel); eltern(heiss, wurzel)
    e = leer('muendung', MUENDUNG)
    bpy.context.view_layer.update()
    eltern(e, wurzel)
    bpy.context.view_layer.update()
    return wurzel


# ------------------------------------------------------------------------------------------------ Hände

FINGER = ('zeige', 'mittel', 'ring', 'klein')
FR = {'zeige': 0.0098, 'mittel': 0.0102, 'ring': 0.0098, 'klein': 0.0088}


def hand(name, F, D, innen, n_hand, vor, W, d, teller, wurzel):
    """Panzerhandschuh mit Unterarm.
    F: je Finger vier Punkte (Knöchel, Mittelgelenk, Endgelenk, Spitze);  D: Daumen (Sattelgelenk, Grundgelenk, Endgelenk, Spitze)
    innen(p): Punkt im Inneren der Waffe nahe p – die Fingerrücken zeigen davon weg
    n_hand: Richtung des Handrückens,  vor: Richtung der Grundglieder am Knöchel,  W: Mitte des Handgelenks,  d: Richtung des Unterarms
    teller / wurzel: zusätzliche Punkte für die Hüllen von Handteller (an den Knöcheln) und Handwurzel (am Handgelenk)."""
    T = []
    d = Vector(d).normalized(); n_hand = Vector(n_hand).normalized(); vor = Vector(vor).normalized()
    dick = (n_hand - d * n_hand.dot(d)).normalized()          # am Handgelenk: zum Handrücken
    breit = d.cross(dick)                                     # am Handgelenk: zur Daumen- oder Kleinfingerseite

    # --- Finger: drei Glieder, dunkle Gelenke, Panzerplättchen auf Grund- und Mittelglied
    for f in FINGER:
        p = [Vector(x) for x in F[f]]
        r = FR[f]
        for i in range(3):
            m = (p[i] + p[i + 1]) / 2
            ob = m - innen(m)
            ra, rb = r * (1 - 0.07 * i), r * (1 - 0.07 * (i + 1))
            T.append(glied('glied', p[i], p[i + 1], ra, rb, GH, ob, 8 if f == 'zeige' else 6))
            if i > 0:
                T.append(ball('gelenk', ra * 1.06, p[i], GF))
            if i < 2:
                ax = (p[i + 1] - p[i]).normalized()
                o = (ob - ax * ob.dot(ax)).normalized()
                l = (p[i + 1] - p[i]).length
                T.append(an(kasten('fingerplatte', (l * 0.62, ra * 1.5, 0.005), (0, 0, 0), PR, oben=(0.8, 0.7)), m + o * (ra * 0.88 - 0.0002), ax, o))
    # --- Daumen
    p = [Vector(x) for x in D]
    rd = (0.0140, 0.0120, 0.0110, 0.0098)
    for i in range(3):
        m = (p[i] + p[i + 1]) / 2
        ob = m - innen(m)
        T.append(glied('daumen', p[i], p[i + 1], rd[i], rd[i + 1], GH, ob, 8))
        if i > 0:
            T.append(ball('gelenk', rd[i] * 1.07, p[i], GF))
            ax = (p[i + 1] - p[i]).normalized()
            o = (ob - ax * ob.dot(ax)).normalized()
            l = (p[i + 1] - p[i]).length
            T.append(an(kasten('daumenplatte', (l * 0.66, rd[i] * 1.5, 0.006), (0, 0, 0), PR, 0.0012, oben=(0.8, 0.7)), m + o * (rd[i] * 0.88 - 0.0004), ax, o))

    # --- Handteller (an den Knöcheln) und Handwurzel (zum Handgelenk)
    kn = [Vector(F[f][0]) for f in FINGER]
    quer = (kn[0] - kn[3]).normalized()                       # Knöchelreihe, vom kleinen Finger zum Zeigefinger
    pts = list(teller)
    for i, k in enumerate(kn):
        for s in (1, -1):
            pts.append(k + vor * 0.004 + n_hand * 0.0135 * s)
    for s in (1, -1):
        pts.append(kn[0] + quer * 0.0105 + n_hand * 0.012 * s)
        pts.append(kn[3] - quer * 0.0095 + n_hand * 0.011 * s)
    T.append(weich(huelle('teller', pts, GH, 0.004), 50))
    ring_ = [W + d * 0.012 + breit * math.cos(2 * math.pi * (i + 0.5) / 8) * 0.033 + dick * math.sin(2 * math.pi * (i + 0.5) / 8) * 0.0255 for i in range(8)]
    T.append(weich(huelle('wurzel', list(wurzel) + ring_, GH, 0.004), 50))

    # --- Knöchelplatten und Handrückenplatte
    for i, k in enumerate(kn):
        T.append(an(kasten('knoechel', (0.020, 0.0165, 0.007), (0, 0, 0), PR, 0.002, oben=(0.75, 0.8)), k + n_hand * 0.0138 - vor * 0.001, vor, n_hand))
    # Die Rückenplatte liegt als flache Hülle auf vier Punkten des Handrückens und folgt so seiner Form.
    ecken_ = [kn[0] + quer * 0.002 + n_hand * 0.0135 - vor * 0.013, kn[3] - quer * 0.002 + n_hand * 0.0135 - vor * 0.013,
              W + d * 0.004 + breit * 0.019 + dick * 0.0215, W + d * 0.004 - breit * 0.019 + dick * 0.0215]
    za = (ecken_[0] - ecken_[2]).cross(ecken_[1] - ecken_[3]).normalized()
    if za.dot(n_hand) < 0: za = -za
    T.append(huelle('rueckenplatte', [e + za * h for e in ecken_ for h in (0.0035, -0.004)], PR, 0.002))

    # --- Unterarm: Ärmel, Manschette, Schienen mit dunklen Fugen
    arm = [(0.0, 0.0320, 0.0245), (0.03, 0.0330, 0.0265), (0.13, 0.0450, 0.0400), (0.30, 0.0560, 0.0520), (0.50, 0.0580, 0.0540)]

    def halb(t):
        for (t0, b0, d0), (t1, b1, d1) in zip(arm[:-1], arm[1:]):
            if t <= t1:
                u = (t - t0) / (t1 - t0)
                return b0 + (b1 - b0) * u, d0 + (d1 - d0) * u
        return arm[-1][1], arm[-1][2]
    T.append(schlauch('aermel', W, d, breit, arm, GH, 12))

    def schale(nm, t0, t1, dicke, material, rand=0.006):
        (b0, d0), (b1, d1) = halb(t0), halb(t1)
        (ba, da), (bb, db) = halb(t0 + rand), halb(t1 - rand)
        return schlauch(nm, W, d, breit, [(t0, b0 - 0.002, d0 - 0.002), (t0 + rand * 0.4, ba + dicke, da + dicke),
                                          (t1 - rand * 0.4, bb + dicke, db + dicke), (t1, b1 - 0.002, d1 - 0.002)], material, 12, kappen=False)
    T.append(schale('manschette', 0.014, 0.050, 0.0065, P1, 0.008))
    T.append(schale('manschettenrand', 0.050, 0.060, 0.0085, ME, 0.003))
    m = W + d * 0.031                   # Pulsplatte auf der Manschette, dem Auge zugewandt
    s = AUGE - m
    s = (s - d * s.dot(d)).normalized()
    b, dd = halb(0.031)
    r = 1 / math.sqrt((s.dot(breit) / (b + 0.0065)) ** 2 + (s.dot(dick) / (dd + 0.0065)) ** 2)
    T.append(an(kasten('pulsplatte', (0.024, 0.022, 0.006), (0, 0, 0), PR, 0.0015, oben=(0.8, 0.7)), m + s * (r - 0.0005), -d, s))
    T.append(schale('schiene', 0.068, 0.196, 0.0060, PR))
    T.append(schale('schiene', 0.204, 0.345, 0.0060, PR))
    T.append(schale('schiene', 0.353, 0.498, 0.0060, PR))
    # Grat auf der Seite, die das Auge sieht
    for t0, t1 in ():                 # keine dunklen Grate mehr: sie ließen den Arm wie ein geschlitztes Rohr aussehen
        m = W + d * (t0 + t1) / 2
        s = AUGE - m
        s = (s - d * s.dot(d)).normalized()
        b, dd = halb((t0 + t1) / 2)
        r = 1 / math.sqrt((s.dot(breit) / (b + 0.006)) ** 2 + (s.dot(dick) / (dd + 0.006)) ** 2)
        T.append(an(kasten('grat', (t1 - t0, 0.026, 0.008), (0, 0, 0), P1, 0.002, oben=(0.9, 0.6)), m + s * (r + 0.002), -d, s))
    return verbinde(name, T, (0, 0, 0))


def hand_r():
    """Rechte Hand am Griff: Finger um die Vorderseite, Zeigefinger im Abzugsbügel, Daumen links am Gehäuse."""
    kette = [(-0.004, -0.032), (0.034, -0.022), (0.0355, 0.005), (0.021, 0.024)]
    S = {'mittel': 0.028, 'ring': 0.007, 'klein': -0.013}
    F = {f: [gp(a, S[f], b) for a, b in kette] for f in S}
    F['klein'][3] = F['klein'][2] + (F['klein'][3] - F['klein'][2]) * 0.85
    F['zeige'] = [V(0.0105, -0.0345, 0.0452), V(0.050, -0.0275, 0.0450), V(0.0725, -0.011, 0.0440), V(0.0745, 0.010, 0.0430)]
    D = [V(-0.076, 0.004, 0.004), V(-0.043, 0.034, 0.043), V(-0.006, 0.0388, 0.060), V(0.027, 0.0392, 0.066)]

    def innen(p):
        if p.z > 0.05 or p.x < -0.02:
            return V(p.x, 0, 0.07)
        s = p.dot(GU_)
        return GU_ * s
    W = V(-0.088, -0.012, -0.026)
    d = V(-0.75, -0.35, -0.55)
    n = V(0, -1, 0)
    xr = lambda z: -0.0268 + 0.325 * z - 0.002           # knapp hinter dem Griffrücken
    teller = [V(xr(z), y, z) for z in (0.046, -0.024) for y in (-0.0445, -0.0200)]
    wurzel = [V(xr(z) - 0.001, y, z) for z in (0.045, -0.024) for y in (-0.044, -0.020)]
    wurzel += [V(xr(0.046) - 0.004, 0.016, 0.046), V(-0.046, 0.030, 0.047), V(-0.052, 0.036, 0.036), V(-0.070, 0.016, 0.030), V(-0.030, 0.020, 0.020)]
    return hand('hand_r', F, D, innen, n, GA_, W, d, teller, wurzel)


LX = 0.190   # die linke Hand liegt weit vorn auf dem Handschutz


def hand_l():
    """Linke Hand unter dem Handschutz: Finger rechts am Schaft nach oben, Daumen links."""
    V = lambda x, y, z: Vector((x + LX, y, z))
    kette = [(-0.004, 0.020), (-0.040, 0.043), (-0.0395, 0.069), (-0.0395, 0.092)]
    X = {'zeige': 0.2015, 'mittel': 0.181, 'ring': 0.1605, 'klein': 0.1405}
    F = {f: [V(X[f], y, z) for y, z in kette] for f in X}
    F['klein'][3] = F['klein'][2] + (F['klein'][3] - F['klein'][2]) * 0.8
    D = [V(0.188, 0.058, 0.004), V(0.203, 0.0385, 0.042), V(0.222, 0.0398, 0.068), V(0.236, 0.0402, 0.094)]

    def innen(p):
        return Vector((p.x, 0, 0.066))
    W = V(0.150, 0.080, -0.006)
    d = Vector((-0.26, 0.74, -0.62))      # Unterarm kommt von links ins Bild, wie ein angewinkelter Arm (vorher lang und gerade aus der Bildmitte)
    n = Vector((0, -0.36, -0.93))
    vor = Vector((0, -0.82, 0.57))
    teller = [V(x, 0.030, z) for x in (0.130, 0.211) for z in (0.020, -0.004)]
    wurzel = [V(x, 0.028, z) for x in (0.131, 0.210) for z in (0.019, -0.004)]
    wurzel += [V(0.206, 0.047, 0.040), V(0.196, 0.052, 0.040), V(0.180, 0.056, 0.030), V(0.150, 0.050, 0.022), V(0.212, 0.044, 0.020)]
    return hand('hand_l', F, D, innen, n, vor, W, d, teller, wurzel)


# ------------------------------------------------------------------------------------------------ Prüfen und Ausgabe

def _inseln(o, liste):
    """Zerlegt o samt Kindern in zusammenhängende Einzelteile und legt für jedes einen Suchbaum an."""
    if o.type == 'MESH':
        bm = bmesh.new(); bm.from_mesh(o.data); bm.transform(o.matrix_world)
        offen = set(bm.verts)
        while offen:
            start = offen.pop(); insel = {start}; stapel = [start]
            while stapel:
                for e in stapel.pop().link_edges:
                    for w in e.verts:
                        if w not in insel:
                            insel.add(w); stapel.append(w)
            offen -= insel
            nr = {v: i for i, v in enumerate(insel)}
            flaechen = {f for v in insel for f in v.link_faces}
            liste.append(BVHTree.FromPolygons([v.co.copy() for v in insel], [[nr[v] for v in f.verts] for f in flaechen]))
        bm.free()
    for k in o.children:
        _inseln(k, liste)
    return liste


def _ecken(o, liste):
    if o.type == 'MESH':
        liste.extend(o.matrix_world @ v.co for v in o.data.vertices)
    for k in o.children:
        _ecken(k, liste)
    return liste


def eindringen(a, b):
    """Grobe Probe (WAFFE_PRUEF=1): Wie tief stecken Eckpunkte von a in den Einzelteilen von b?
    Ein Punkt liegt in einem Teil, wenn Strahlen in alle sechs Achsrichtungen dessen Wand von innen treffen."""
    bpy.context.view_layer.update()
    baeume = _inseln(b, [])
    richt = [V(1, 0, 0), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(0, 0, -1)]
    tiefst, wo, anzahl = 0.0, None, 0
    for p in _ecken(a, []):
        t = 0.0
        for baum in baeume:
            if baum.find_nearest(p, 0.03)[0] is None:
                continue
            tb = 1e9
            for r in richt:
                tr = baum.ray_cast(p, r, 0.5)
                if tr[0] is None or tr[1].dot(r) <= 0:     # kein Treffer oder Wand von außen: p liegt nicht in diesem Teil
                    tb = 0.0
                    break
                tb = min(tb, tr[3])
            t = max(t, tb)
        if t > 0.0015:
            anzahl += 1
        if t > tiefst:
            tiefst, wo = t, p.copy()
    print('   %s steckt höchstens %.1f mm in %s%s, %d Punkte tiefer als 1,5 mm' % (
        a.name, tiefst * 1000, b.name, ' bei (%.3f, %.3f, %.3f)' % tuple(wo) if wo else '', anzahl))


def saeubere_glb(pfad):
    """Blender hängt bei gleichen Namen '.001' an; Knoten dürfen keine Drehung oder Skalierung tragen."""
    d = open(pfad, 'rb').read()
    laenge = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + laenge].decode('utf-8'))
    rest = d[20 + laenge:]
    for n in j['nodes']:
        n['name'] = re.sub(r'\.\d{3}$', '', n['name'])
        for k in ('rotation', 'scale'):
            if k in n:
                raise RuntimeError('Knoten %s hat %s' % (n['name'], k))
    js = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode('utf-8')
    js += b' ' * (-len(js) % 4)
    with open(pfad, 'wb') as f:
        f.write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + len(rest)))
        f.write(struct.pack('<I', len(js)) + b'JSON' + js + rest)


def bericht(o):
    lo, hi = masse(o)
    print('%-8s %5d Dreiecke   x %.3f..%.3f  y %.3f..%.3f  z %.3f..%.3f   (L %.2f  B %.2f  H %.2f)' % (
        o.name, dreiecke_netz(o), lo.x, hi.x, lo.y, hi.y, lo.z, hi.z, hi.x - lo.x, hi.y - lo.y, hi.z - lo.z))
    for k in o.children:
        w = k.matrix_world.translation
        print('   %-10s %s (%.3f, %.3f, %.3f)%s' % (k.name, 'Punkt ' if k.type == 'EMPTY' else 'Teil  ', w.x, w.y, w.z,
                                                   '' if k.type == 'EMPTY' else '  %d Dreiecke' % dreiecke_netz(k)))


GRENZEN = {'blaster': 7000, 'hand_r': 2200, 'hand_l': 2200}


def main():
    leeren()
    farben()
    wurzeln = [blaster(), hand_r(), hand_l()]
    if os.environ.get('WAFFE_PRUEF'):
        for h in wurzeln[1:]:
            eindringen(h, wurzeln[0])
            eindringen(wurzeln[0], h)
    os.makedirs(os.path.dirname(ZIEL), exist_ok=True)
    bpy.ops.object.select_all(action='DESELECT')

    def waehle(o):
        o.select_set(True)
        for k in o.children:
            waehle(k)
    for o in wurzeln:
        waehle(o)
    bpy.ops.export_scene.gltf(filepath=ZIEL, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                              export_animations=False, export_materials='EXPORT', export_normals=True, export_texcoords=True)
    saeubere_glb(ZIEL)
    for o in wurzeln:
        bericht(o)
    print('Materialien:', ' '.join(sorted(m.name for m in bpy.data.materials if m.users)))
    print('geschrieben', ZIEL)
    for o in wurzeln:
        if dreiecke_netz(o) > GRENZEN[o.name]:
            raise RuntimeError('%s hat zu viele Dreiecke (Grenze %d)' % (o.name, GRENZEN[o.name]))


if __name__ == '__main__':
    main()
