"""Waffenmodell für die Ich-Sicht: Funkes Glutgewehr und seine beiden Hände -> modelle/waffe.glb

Vorbild ist Justins Konzeptbild (doku/bilder/pantheon-brooklyn-zielbild.jpg): cremeweißes Gewehr mit dunklem Rahmen, Reflexvisier,
sechs Glutzellen links im Gehäuse (die Anzeige der Ultimate), dazu Funkes dunkelblauer Jackenärmel mit gelbem Leuchtstreifen und schwarzer Handschuh.

Aufruf (ohne Argumente):  <python-mit-bpy> werkzeuge/blender/waffe.py

Achsen wie in doku/modelle.md (z oben, Lauf nach +x, links +y). Abweichend von den übrigen Modellen liegt der Ursprung
aller drei Modelle in der Mitte des Pistolengriffs – das Spiel setzt Blaster und Hände an dieselbe Stelle.

  blaster   Kinder: schlitten und bremse (fahren beim Schuss ~3 cm nach −x), kern (Leuchtpunkt im Visier), glut (Hitze, orange),
            heiss (Metall, das bei Hitze glüht), magazin (springt beim Laden heraus), zelle_0 … zelle_5 (Glutzellen, 0 = vorn),
            muendung und visier (Punkte)
  hand_r    rechte Hand am Griff, Unterarm nach hinten-unten-rechts
  hand_l    linke Hand am Handschutz, Unterarm nach hinten-unten zum Betrachter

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


SEG, RUND = 3, 1.5     # Ich-Sicht: Kanten rund (3 Segmente, breiter); die Figur (helden_teile.gewehr) nimmt 1 und 1.0


def _fase(bm, fase, winkel=28):
    """Runde Kante (SEG Segmente) an allen Kanten, die schärfer als 'winkel' Grad sind."""
    if fase <= 0:
        return
    bm.normal_update()
    k = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > RAD(winkel)]
    if k:
        bmesh.ops.bevel(bm, geom=k, offset=fase * (RUND if fase >= 0.003 else 1), offset_type='OFFSET', segments=SEG if fase >= 0.003 else 1, profile=0.5, affect='EDGES', clamp_overlap=True)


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


def rohrzug(name, start, achse, breit, stationen, material, ecken=22):
    """Wie schlauch, aber die Stationen weich verbunden (Catmull-Rom): Stoff ohne Knicke."""
    from helden_teile import kurve
    st = [tuple(p) for p in kurve([Vector(q) for q in stationen], 2)]
    return weich(schlauch(name, start, achse, breit, st, material, ecken), 85)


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
    global P1, P1M, P2, CR, OR, GE, ZE, OP, ME, MD, GU, GLUT
    # Farben wie doku/stil.md (Thread Gesamtdesign): cremeweiß, dunkler Rahmen, Zellen und Feuer orange
    P1 = mat('panzer', '2a2d33')      # dunkler Rahmen
    P1M = mat('metall', '2a2d33')     # Mündungsbremse
    P2 = mat('panzer', '454b54')      # hellere Platten
    CR = mat('panzer', 'dccba6')      # cremeweiße Schalen (#e9dfc9 im Spiel: das Licht hellt sie auf)
    OR = mat('lack', 'ff7a1f')        # Feuerorange
    GE = mat('lack', 'ffb21f')        # gelbes Dreieck
    ZE = mat('lichtkern', 'ff6a14')   # Glutzellen (das Spiel schaltet sie einzeln)
    OP = mat('lichtkern', 'ff7a1f')   # Leuchtpunkt im Visier
    ME = mat('metall', '9aa0a8')
    MD = mat('metall', '17191c')      # Fugen, Lauf
    GU = mat('gummi', '1a1b1d')       # Griffschalen
    GLUT = mat('lichtglut', 'ff7a1a') # Hitze: das Spiel macht sie heller, je heißer das Gewehr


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


def blaster():
    """Glutgewehr nach dem Konzeptbild: cremeweiße Schalen auf dunklem Rahmen, Reflexvisier, links sechs Glutzellen in einem Fenster."""
    B, S, K, G, H, M, R = [], [], [], [], [], [], []      # H: Metall, das bei Hitze glüht (Kind "heiss"), M: Magazin (eigenes Kind, springt beim Laden heraus)

    # --- Griff (um 18° nach hinten geneigt, Ursprung in seiner Mitte), damit die rechte Hand passt
    xz = lambda a, s: (gp(a, s).x, gp(a, s).z)
    B.append(prisma('griff', [xz(-0.023, 0.060), xz(-0.0255, 0.0), xz(-0.022, -0.046), xz(0.021, -0.046), xz(0.023, 0.060)], 0.032, P1, 0.006))
    B += paar(prisma('schale', [xz(-0.019, 0.044), xz(-0.021, 0.0), xz(-0.018, -0.040), xz(0.017, -0.040), xz(0.019, 0.044)], 0.006, GU, 0.002, ort=(0, 0.017, 0)))
    B.append(prisma('buegel', [(0.030, 0.034), (0.030, 0.027), (0.097, 0.023), (0.108, 0.032), (0.115, 0.050), (0.105, 0.050), (0.098, 0.035), (0.095, 0.031)], 0.016, P1, 0.002))
    B.append(prisma('abzug', [(0.054, 0.050), (0.062, 0.050), (0.066, 0.041), (0.064, 0.036), (0.0595, 0.041)], 0.007, OR, 0.001))

    # --- Dunkler Rahmen, Magazinschacht, gelbes Dreieck wie auf dem Konzeptbild
    B.append(prisma('rahmen', [(-0.215, 0.090), (-0.215, 0.062), (-0.170, 0.044), (0.205, 0.044), (0.215, 0.058), (0.215, 0.090)], 0.060, P1, 0.005))
    B.append(prisma('schacht', [(0.112, 0.050), (0.200, 0.050), (0.196, 0.022), (0.116, 0.022)], 0.054, P2, 0.005))
    B += paar(prisma('dreieck', [(0.062, 0.064), (0.098, 0.064), (0.098, 0.047)], 0.0016, GE, ort=(0, 0.0304, 0)))
    B.append(kasten('magknopf', (0.012, 0.004, 0.012), (0.105, 0.0310, 0.056), ME, 0.002))

    # --- Magazin (Kind): dunkel, mit glühendem Sichtfenster
    M.append(prisma('magazin', [(0.122, 0.040), (0.190, 0.040), (0.203, -0.040), (0.215, -0.096), (0.153, -0.104), (0.142, -0.044)], 0.046, P2, 0.006))
    M.append(prisma('magboden', [(0.146, -0.096), (0.222, -0.086), (0.220, -0.110), (0.146, -0.120)], 0.056, OR, 0.005))
    for q in range(3):
        M += paar(kasten('magrippe', (0.052, 0.0016, 0.004), (0.172 + q * 0.007, 0.0234, -0.010 - q * 0.024), P1, dreh=(0, RAD(-12), 0)))
    M += paar(kasten('magfenster', (0.008, 0.0016, 0.056), (0.190, 0.0236, -0.022), GLUT, dreh=(0, RAD(-12), 0)))

    # --- Cremeweiße Schale in drei Stücken; das mittlere hat links das Fenster für die Zellen
    A = [(-0.035, 0.062), (-0.040, 0.074), (-0.040, 0.108), (-0.029, 0.126), (0.029, 0.126), (0.040, 0.108), (0.040, 0.074), (0.035, 0.062)]
    N = [(-0.035, 0.062), (-0.040, 0.074), (-0.040, 0.108), (-0.029, 0.126), (0.029, 0.126), (0.0385, 0.1165), (0.020, 0.1165), (0.020, 0.0685), (0.0375, 0.0685), (0.035, 0.062)]
    FX0, FX1 = -0.160, 0.058
    B.append(prisma('schale_h', A, FX0 + 0.212, CR, 0.004, ort=((FX0 - 0.212) / 2, 0, 0), ebene='yz'))
    B.append(prisma('schale_m', N, FX1 - FX0 + 0.004, CR, 0.0, ort=((FX0 + FX1) / 2, 0, 0), ebene='yz'))
    B.append(prisma('schale_v', A, 0.205 - FX1, CR, 0.004, ort=((0.205 + FX1) / 2, 0, 0), ebene='yz'))
    B.append(prisma('fugenband', [(y * 1.03, 0.094 + (z - 0.094) * 1.03) for y, z in A], 0.006, P1, 0.0, ort=(0.128, 0, 0), ebene='yz'))
    # Fensterrahmen und Rückwand
    B.append(kasten('rueckwand', (FX1 - FX0, 0.002, 0.050), ((FX0 + FX1) / 2, 0.0205, 0.0925), MD))
    for x in (FX0 + 0.002, FX1 - 0.002):
        B.append(kasten('rahmenstueck', (0.008, 0.022, 0.054), (x, 0.0305, 0.0925), P1, 0.002))
    for z in (0.0680, 0.1175):
        B.append(kasten('rahmenleiste', (FX1 - FX0 + 0.004, 0.021, 0.004), ((FX0 + FX1) / 2, 0.0302, z), P1, 0.0012))
    zellen = []
    neig = RAD(12)
    for q in range(6):
        x = FX0 + 0.0265 + q * 0.0330
        m = V(x, 0.0315, 0.0925); a = V(math.sin(neig), 0, math.cos(neig))
        for vz in (-1, 1):
            B.append(stab('zellkappe', m + a * vz * 0.0125, m + a * vz * 0.0215, 0.0145, P2, 14, r2=0.0115, fase=0.0020))
        z = stab('zellglas', m - a * 0.0130, m + a * 0.0130, 0.0125, ZE, 14)
        zellen.append(verbinde('zelle_%d' % (5 - q), [weich(z)], tuple(m)))      # 0 = vorn
    for x, z in ((-0.190, 0.100), (0.090, 0.092), (0.150, 0.100), (0.186, 0.078)):
        B += paar(stab('schraube', (x, 0.0385, z), (x, 0.0425, z), 0.0066, ME, 6, fase=0.0012))
    B.append(kasten('plakette', (0.030, 0.0024, 0.018), (0.108, 0.0404, 0.099), OR, 0.001))
    B += paar(prisma('sicke', [(0.140, 0.076), (0.196, 0.076), (0.196, 0.083), (0.147, 0.083)], 0.0016, P2, ort=(0, 0.0404, 0)))

    # --- Dunkler Rücken mit Stufen, davor die Schiene
    B.append(prisma('ruecken', [(-0.222, 0.122), (-0.214, 0.137), (-0.190, 0.141), (-0.040, 0.137), (-0.026, 0.122)], 0.050, P1, 0.006))
    B += paar(kasten('rueckenschlitz', (0.040, 0.004, 0.006), (-0.066, 0.0225, 0.132), MD))
    B.append(kasten('schiene', (0.450, 0.022, 0.007), (0.200, 0, 0.1285), P1, 0.0015))
    for q in range(17):
        B.append(kasten('zahn', (0.013, 0.028, 0.0060), (0.000 + q * 0.0262, 0, 0.1340), P2, 0.0))

    # --- Reflexvisier: cremeweißer Rahmen auf dunklem Fuß, Leuchtpunkt
    VX, VZ = 0.050, 0.183
    B.append(kasten('visierfuss', (0.078, 0.036, 0.016), (VX, 0, 0.1440), P1, 0.003))
    B += paar(stab('visierschraube', (VX - 0.012, 0.018, 0.145), (VX - 0.012, 0.0235, 0.145), 0.0095, ME, 12, fase=0.0015))
    aussen = [(-0.030, 0.150), (-0.034, 0.200), (-0.025, 0.216), (0.025, 0.216), (0.034, 0.200), (0.032, 0.150)]
    innen_ = [(-0.0235, 0.158), (-0.0245, 0.197), (-0.0190, 0.2060), (0.0190, 0.2060), (0.0245, 0.197), (0.0235, 0.158)]
    B.append(rahmen('visierrahmen', aussen, innen_, 0.040, CR, (VX, 0, 0)))
    B.append(rahmen('visierblende', [(y * 0.90, 0.182 + (z - 0.182) * 0.90) for y, z in aussen], [(y * 0.93, 0.182 + (z - 0.182) * 0.95) for y, z in innen_], 0.047, P1, (VX, 0, 0)))
    K.append(stab('leuchtpunkt', (VX + 0.012, 0, VZ), (VX + 0.0125, 0, VZ), 0.0011, OP, 8))

    # --- Hinterschaft: cremeweiß und kantig
    B.append(prisma('schafthals', [(-0.205, 0.112), (-0.262, 0.112), (-0.262, 0.056), (-0.205, 0.066)], 0.044, P1, 0.004))
    B.append(prisma('schaft', [(-0.238, 0.126), (-0.352, 0.126), (-0.362, 0.000), (-0.318, 0.000), (-0.296, 0.050), (-0.238, 0.060)], 0.062, CR, 0.004))
    B.append(prisma('kappe', [(-0.350, 0.128), (-0.366, 0.124), (-0.377, 0.002), (-0.360, -0.002)], 0.058, GU, 0.004))
    B += paar(prisma('schaftsicke', [(-0.262, 0.100), (-0.334, 0.100), (-0.338, 0.070), (-0.276, 0.078)], 0.002, P2, ort=(0, 0.0308, 0)))

    # --- Handschutz: cremeweiße Schale, unten dunkel, Kühlschlitze (glühen)
    HG = [(-0.037, 0.082), (-0.037, 0.112), (-0.026, 0.127), (0.026, 0.127), (0.037, 0.112), (0.037, 0.082)]
    HU = [(-0.034, 0.090), (-0.034, 0.062), (-0.022, 0.046), (0.022, 0.046), (0.034, 0.062), (0.034, 0.090)]
    B.append(prisma('handschutz', HG, 0.225, CR, 0.004, ort=(0.322, 0, 0), ebene='yz'))
    B.append(prisma('handschutz_u', HU, 0.236, P1, 0.004, ort=(0.322, 0, 0), ebene='yz'))
    B.append(prisma('bund', [(y * 1.05, 0.092 + (z - 0.092) * 1.05) for y, z in HG[1:5] + HU[4:5] + HU[3:4] + HU[2:3] + HU[1:2]], 0.012, OR, 0.003, ort=(0.440, 0, 0), ebene='yz'))
    for q in range(4):
        H += paar(kasten('schlitz', (0.030, 0.0016, 0.0085), (0.252 + q * 0.045, 0.0374, 0.101), MD, dreh=(0, RAD(-25), 0)))
        G += paar(kasten('schlitzglut', (0.022, 0.0016, 0.0035), (0.252 + q * 0.045, 0.0379, 0.101), GLUT, dreh=(0, RAD(-25), 0)))
    B.append(prisma('korn', [(0.408, 0.136), (0.436, 0.136), (0.430, 0.155), (0.418, 0.155)], 0.018, P1, 0.002))
    B.append(kasten('kornstift', (0.004, 0.004, 0.012), (0.424, 0, 0.160), ME))

    # --- Lauf und Mündungsbremse
    H.append(stab('lauf', (0.444, 0, ZL), (0.560, 0, ZL), 0.0135, MD, 12))
    B.append(rohr('laufring', (0.462, 0, ZL), (0.482, 0, ZL), 0.0250, 0.0130, ME, 18, fase=0.004))
    R.append(rohr('bremse', (0.545, 0, ZL), (0.638, 0, ZL), 0.0315, 0.0130, P1M, 18, fase=0.006))
    for q in range(3):
        R.append(rohr('bremsring', (0.564 + q * 0.022, 0, ZL), (0.571 + q * 0.022, 0, ZL), 0.0322, 0.024, MD, 18))
    G.append(stab('muendungsglut', (0.630, 0, ZL), (0.6415, 0, ZL), 0.0095, GLUT, 12))

    # --- Schlitten (Kind): der Block obendrauf fährt bei jedem Schuss sichtbar zurück
    S.append(prisma('verschluss', [(-0.150, 0.134), (-0.143, 0.151), (-0.130, 0.156), (-0.072, 0.156), (-0.052, 0.147), (-0.046, 0.134)], 0.040, P2, 0.005))
    for q in range(4):
        S.append(kasten('griffrippe', (0.005, 0.042, 0.012), (-0.134 + q * 0.011, 0, 0.149), P1, 0.0))
    S += paar(kasten('ladegriff', (0.016, 0.014, 0.012), (-0.062, 0.025, 0.143), OR, 0.003))

    wurzel = verbinde('blaster', B, (0, 0, 0))
    kinder = [verbinde('schlitten', S, (-0.098, 0, 0.146)), verbinde('bremse', R, (0.590, 0, ZL)), verbinde('kern', K, (0, 0, 0)), verbinde('glut', G, (0, 0, 0)), verbinde('heiss', H, (0, 0, 0)),
              verbinde('magazin', M, (0.156, 0, 0.040))] + zellen
    kinder.append(leer('muendung', MUENDUNG)); kinder.append(leer('visier', (VX, 0, VZ)))
    bpy.context.view_layer.update()
    for k in kinder: eltern(k, wurzel)
    bpy.context.view_layer.update()
    return wurzel


def rahmen(name, aussen, innen, tiefe, material, ort):
    """Fensterrahmen in der yz-Ebene: gleich viele Punkte außen und innen."""
    bm = bmesh.new(); n = len(aussen)
    R = [[bm.verts.new((x, y, z)) for y, z in p] for x, p in ((-tiefe / 2, aussen), (tiefe / 2, aussen), (tiefe / 2, innen), (-tiefe / 2, innen))]
    for a in range(4):
        for i in range(n):
            k = (i + 1) % n
            bm.faces.new((R[a][i], R[a][k], R[(a + 1) % 4][k], R[(a + 1) % 4][i]))
    _fase(bm, 0.0016, 50)
    return _obj(name, bm, material, ort)


# ------------------------------------------------------------------------------------------------ Hände

FINGER = ('zeige', 'mittel', 'ring', 'klein')
FR = {'zeige': 0.0098, 'mittel': 0.0102, 'ring': 0.0098, 'klein': 0.0088}


def hand(name, F, D, innen, n_hand, vor, W, d, teller, wurzel):
    """Panzerhandschuh mit Unterarm.
    F: je Finger vier Punkte (Knöchel, Mittelgelenk, Endgelenk, Spitze);  D: Daumen (Sattelgelenk, Grundgelenk, Endgelenk, Spitze)
    innen(p): Punkt im Inneren der Waffe nahe p – die Fingerrücken zeigen davon weg
    n_hand: Richtung des Handrückens,  vor: Richtung der Grundglieder am Knöchel,  W: Mitte des Handgelenks,  d: Richtung des Unterarms
    teller / wurzel: zusätzliche Punkte für die Hüllen von Handteller (an den Knöcheln) und Handwurzel (am Handgelenk)."""
    from helden_form import glied as rund_glied, blob      # runde Formen wie Funkes Handschuhe im Menü (helden_funke.py)
    LE, BU, JA, JD, GB, GL = mat('gummi', '1d1e23'), mat('gummi', '30333b'), mat('matt', '1a2d5e'), mat('matt', '121e3f'), mat('lack', 'b87a0c'), mat('leucht', 'ffd040')
    T = []
    d = Vector(d).normalized(); n_hand = Vector(n_hand).normalized(); vor = Vector(vor).normalized()
    # --- Finger und Daumen: je ein glatter Strang durch die Gelenkpunkte (Lederhandschuh)
    for f in FINGER:
        p = [Vector(x) for x in F[f]]
        r = FR[f] * 1.4
        T.append(rund_glied('finger', [p[0] - (p[1] - p[0]).normalized() * 0.010] + p, [r * 1.08, r * 1.05, r, r * 0.95, r * 0.9], LE, n_hand, 8, 2.0, True, 2))
    p = [Vector(x) for x in D]
    T.append(rund_glied('daumen', p, [0.0230, 0.0205, 0.0180, 0.0155], LE, n_hand, 8, 2.0, True, 2))
    # --- Handteller und Handwurzel, geglättet; Knöchelpolster
    kn = [Vector(F[f][0]) for f in FINGER]
    quer = (kn[0] - kn[3]).normalized()
    pts = list(teller)
    for k in kn:
        pts += [k + vor * 0.004 + n_hand * 0.016, k + vor * 0.004 - n_hand * 0.014]
    pts += [kn[0] + quer * 0.011 + n_hand * 0.013, kn[3] - quer * 0.010 + n_hand * 0.012]
    T.append(blob('teller', pts, LE))
    dick = (n_hand - d * n_hand.dot(d)).normalized(); breit = d.cross(dick)
    ring_ = [W + d * 0.012 + breit * math.cos(2 * math.pi * (i + 0.5) / 8) * 0.035 + dick * math.sin(2 * math.pi * (i + 0.5) / 8) * 0.028 for i in range(8)]
    T.append(blob('wurzel', list(wurzel) + ring_, LE))                # schwarzes Bündchen am Handgelenk
    T.append(rund_glied('knoechel', [k + n_hand * 0.0175 for k in reversed(kn)], [(0.011, 0.0075)] * 4, BU, n_hand, 10, 2.4, True, 2))
    # --- schwarze Stulpe des Handschuhs mit Klettriegel, darüber der dunkelblaue Jackenärmel mit gelbem Leuchtstreifen
    T.append(rohrzug('stulpe', W, d, breit, [(-0.012, 0.040, 0.034), (0.010, 0.046, 0.040), (0.040, 0.050, 0.045), (0.070, 0.060, 0.055), (0.090, 0.060, 0.055)], LE, 18))
    T.append(schlauch('riegel', W, d, breit, [(0.012, 0.042, 0.037), (0.016, 0.0510, 0.0455), (0.040, 0.0550, 0.0500), (0.044, 0.048, 0.043)], BU, 18))
    auge = Vector((-0.43, 0.165, 0.20)) - (W + d * 0.04)          # Lasche auf der Seite, die man sieht
    oben = (auge - d * auge.dot(d)).normalized()
    lasche = kasten('lasche', (0.024, 0.034, 0.008), (0, 0, 0), LE, 0.003, oben=(0.9, 0.9))
    T.append(an(lasche, W + d * 0.028 + oben * 0.0525, d, oben))
    T.append(schlauch('saum', W, d, breit, [(0.080, 0.062, 0.057), (0.074, 0.070, 0.065), (0.078, 0.077, 0.072), (0.092, 0.078, 0.073), (0.098, 0.074, 0.069)], JD, 20))
    T.append(schlauch('aermel', W, d, breit, [(0.092, 0.073, 0.068), (0.120, 0.078, 0.072), (0.190, 0.081, 0.075), (0.235, 0.077, 0.071), (0.280, 0.087, 0.080), (0.335, 0.081, 0.075),
                                             (0.385, 0.090, 0.083), (0.560, 0.094, 0.087)], JA, 20))
    T.append(schlauch('streifenrand', W, d, breit, [(0.122, 0.074, 0.068), (0.124, 0.0815, 0.0755), (0.168, 0.0835, 0.0775), (0.170, 0.076, 0.070)], GB, 20))
    T.append(schlauch('streifen', W, d, breit, [(0.130, 0.076, 0.070), (0.132, 0.0840, 0.0780), (0.160, 0.0852, 0.0792), (0.162, 0.078, 0.072)], GL, 20))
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
    d = Vector((-0.70, 0.30, -0.65))      # Unterarm kommt von links ins Bild, wie ein angewinkelter Arm (vorher lang und gerade aus der Bildmitte)
    n = Vector((0, -0.36, -0.93))
    vor = Vector((0, -0.82, 0.57))
    teller = [V(x, 0.030, z) for x in (0.130, 0.211) for z in (0.020, -0.004)] + [V(0.150, 0.066, 0.030), V(0.200, 0.062, 0.030), V(0.205, 0.056, 0.048), V(0.140, 0.075, 0.000)]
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


GRENZEN = {'blaster': 13000, 'hand_r': 3000, 'hand_l': 3000}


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
