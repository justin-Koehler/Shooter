"""Waffenmodell für die Ich-Sicht: Funkes Glutgewehr und seine beiden Hände -> modelle/waffe.glb

Breites, rundes cremeweißes Gewehr auf dunklem Rahmen, links sechs große Glutzellen (die Anzeige der Ultimate), Kühlklappen,
schwere Mündungsbremse; dazu gepolsterte Feuerwehrhandschuhe und der orange Mantelärmel mit Leuchtstreifen, links ein Hitzeschild.

Aufruf (ohne Argumente):  <python-mit-bpy> werkzeuge/blender/waffe.py

Achsen wie in doku/modelle.md (z oben, Lauf nach +x, links +y). Abweichend von den übrigen Modellen liegt der Ursprung
aller drei Modelle in der Mitte des Pistolengriffs – das Spiel setzt Blaster und Hände an dieselbe Stelle.

  blaster   Kinder: schlitten und bremse (fahren beim Schuss zurück), lauf, klappe_l1/_l2/_r1 (Kühlklappen, Scharnier vorn),
            kern (Leuchtpunkt im Visier), glut (Hitze, orange), heiss (Kühlrippen), magazin (springt beim Laden heraus),
            zelle_0 … zelle_5 (Glutzellen, 0 = vorn), muendung, visier und ventil_0 … _2 (Punkte)
  hand_r    rechte Hand am Griff, Unterarm nach hinten-unten-rechts
  hand_l    linke Hand am Handschutz, Unterarm nach hinten-unten zum Betrachter

Formen und Bemalung (Eckfarben, Umgebungsverdeckung) stehen in waffe_form.py, die Schrift malt schuss.js (tafelBild).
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
    """Runde Kante (SEG Segmente) an allen Kanten, die schärfer als 'winkel' Grad sind. Die Flächen merken sich 'kante' (waffe_form.male)."""
    mk = bm.faces.layers.int.get('kante') or bm.faces.layers.int.new('kante')
    if fase <= 0:
        return
    bm.normal_update()
    k = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > RAD(winkel)]
    if k:
        neu = bmesh.ops.bevel(bm, geom=k, offset=fase * (RUND if fase >= 0.003 else 1), offset_type='OFFSET', segments=SEG if fase >= 0.003 else 1, profile=0.5, affect='EDGES', clamp_overlap=True)
        for f in neu['faces']: f[mk] = 1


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
    """Die Fläche steht in der Bemalung unter der Materialfarbe (waffe_form.GRUND), deshalb sind die dunklen Töne hier heller als im Bild."""
    global P1, P1M, P2, CR, CI, OR, GE, ZE, OP, ME, MD, MS, GU, GLUT, FASS, AUF, KR, GB
    CR = mat('schale', 'eddcb8')      # cremeweiße Schalen
    CI = mat('panzer', '8b7a66')      # Schnittkanten in der Schale
    P1 = mat('panzer', '5b616e')      # dunkler Innenrahmen
    P1M = mat('metall', '46454b')     # Mündungsbremse: dunkler Stahl, solange sie kalt ist
    P2 = mat('panzer', '7e8796')      # hellere Platten
    FASS = mat('metall', '565b68')    # Fassungen der Glutzellen
    OR = mat('lack', 'ff7a1f')        # Sicherheitsorange
    GE = mat('gold', 'd8963e')        # Messing: Ventile
    ZE = mat('lichtkern', 'ff6a14')   # Glutzellen (das Spiel gibt ihnen einen eigenen Stoff)
    OP = mat('lichtkern', 'ff7a1f')   # Leuchtpunkt im Visier
    ME = mat('metall', 'c4c9d1')
    MD = mat('metall', '3a3d44')      # Fugen, Lauf
    MS = mat('metall', '57545a')      # Kühlrippen und Lauf
    KR = mat('metall', '8d877f')      # warmer Stahl: Krone, Klaue
    GB = mat('lack', 'f2b705')        # Warnband
    GU = mat('gummi', '40434a')       # Griffgummi
    GLUT = mat('lichtglut', 'ff7a1a') # Hitze: das Spiel macht sie heller, je heißer das Gewehr
    AUF = mat('aufkleber', 'ffffff')  # Beschriftung (Bildtafel in schuss.js)


# ------------------------------------------------------------------------------------------------ Maße des Blasters

GW = RAD(18)                                      # Neigung des Griffs
GU_ = V(math.sin(GW), 0, math.cos(GW))            # Griffachse nach oben
GA_ = V(math.cos(GW), 0, -math.sin(GW))           # quer dazu nach vorn


def gp(a, s, b=0.0):
    """Punkt am Griff: a nach vorn (quer zur Griffachse), s längs der Griffachse nach oben, b nach links."""
    return GA_ * a + GU_ * s + V(0, b, 0)


ZL = 0.108                    # Höhe der Laufachse
MUENDUNG = (0.612, 0, ZL)
ZELL_NEIG, ZELL_KIPP = RAD(10), RAD(9)     # Zellen lehnen nach vorn und mit dem Kopf nach innen (dieselbe Achse steht in schuss.js: ZELLACHSE)
SCH = [(-0.036, 0.048, 0.010), (-0.054, 0.066, 0.014), (-0.054, 0.112, 0.018), (-0.030, 0.138, 0.012), (0.030, 0.138, 0.012), (0.054, 0.112, 0.018), (0.054, 0.066, 0.014), (0.036, 0.048, 0.010)]
FENSTER = SCH[:5] + [(0.0525, 0.1175, 0.004), (0.0490, 0.1150, 0.002), (0.016, 0.1240, 0.0), (0.016, 0.0600, 0.0), (0.0500, 0.0605, 0.002), (0.0500, 0.0560, 0.003), (0.036, 0.048, 0.008)]
HAND_O = [(-0.044, 0.078, 0.003), (-0.050, 0.086, 0.006), (-0.050, 0.111, 0.015), (-0.028, 0.135, 0.011), (0.028, 0.135, 0.011), (0.050, 0.111, 0.015), (0.050, 0.086, 0.006), (0.044, 0.078, 0.003)]
HAND_U = [(-0.040, 0.088, 0.0), (-0.040, 0.060, 0.012), (-0.024, 0.043, 0.010), (0.024, 0.043, 0.010), (0.040, 0.060, 0.012), (0.040, 0.088, 0.0)]


def blaster():
    """Glutgewehr: runde cremeweiße Schalen auf dunklem Rahmen, links sechs große Glutzellen, Kühlklappen, schwere Mündungsbremse.
    SEG 1 (die Figur in helden_teile.gewehr) lässt Aufkleber und Kleinteile weg."""
    from waffe_form import runde, koerper, drehkoerper, schneide, langloch, dreh2, aufkleber
    from helden_teile import strang, kurve
    FEIN = SEG > 1; sg = 2 if FEIN else 1
    B, S, K, G, H, M, R, L = [], [], [], [], [], [], [], []      # H: Kühlrippen, die bei Hitze glühen ("heiss"), L: Lauf, M: Magazin
    KL = {'klappe_l1': [], 'klappe_l2': [], 'klappe_r1': []}      # Kühlklappen, öffnen sich bei Weißglut (Scharnier vorn)
    rp = lambda pts, r=0.006, seg=None: runde(pts, r, seg or sg); s3 = 3 if FEIN else 1
    kp = lambda name, prof, a, b, m, **k: koerper(name, prof, a, b, m, **{'seg': sg, **k})

    def schraube(p, n, r=0.0052, m=None, dreh=0.6):
        if not FEIN: return []
        p, n = Vector(p), Vector(n).normalized(); t = n.orthogonal().normalized()
        t = Matrix.Rotation(dreh, 3, n) @ t
        return [drehkoerper('schraube', p - n * 0.001, p + n * 0.0024, [(0, r * 1.2), (0.45, r * 1.2), (0.5, r), (1, r * 0.85)], m or ME, 7),
                an(kasten('schraubschlitz', (r * 1.5, 0.0016, 0.0008), (0, 0, 0), MD), p + n * 0.0024, t, n)]

    # --- Griff: dunkler Kern, umlaufend geriffeltes Gummi, Fußplatte
    xz = lambda a, s: (gp(a, s).x, gp(a, s).z)
    B.append(kp('griff', rp([xz(-0.023, 0.062), xz(-0.024, -0.044), xz(0.021, -0.044), xz(0.023, 0.062)], 0.006), -0.0155, 0.0155, P1, ebene='xz', r=0.005))
    rip = [(-0.040, 0.0215, 0.0165)]
    n = 6 if FEIN else 1
    for q in range(n):
        s0 = -0.038 + q * 0.078 / n; h = 0.078 / n; bau = 0.0225 + 0.002 * math.sin(q / max(1, n - 1) * math.pi)
        rip += [(s0 + h * 0.18, bau + 0.0024, 0.0200), (s0 + h * 0.62, bau + 0.0024, 0.0200), (s0 + h * 0.80, bau - 0.0004, 0.0176)] if FEIN else [(s0, 0.0245, 0.0195), (s0 + h, 0.0240, 0.0195)]
    B.append(schlauch('griffgummi', gp(0, 0), GU_, GA_, rip, GU, 12 if FEIN else 8))
    B.append(kp('griffuss', rp([xz(-0.027, -0.040), xz(-0.027, -0.052), xz(0.025, -0.052), xz(0.025, -0.040)], 0.004), -0.0195, 0.0195, P2, ebene='xz', r=0.003))
    B.append(strang('buegel', kurve([V(0.026, 0, 0.032), V(0.060, 0, 0.019), V(0.096, 0, 0.020), V(0.114, 0, 0.036), V(0.112, 0, 0.052)], 2 if FEIN else 1), [(0.0075, 0.0034)] * (9 if FEIN else 5), P1, (0, 0, 1), 6, 3.0, 'flach'))
    B.append(prisma('abzug', [(0.052, 0.052), (0.062, 0.052), (0.067, 0.041), (0.064, 0.031), (0.0585, 0.040)], 0.009, OR, 0.0015))

    # --- Dunkler Innenrahmen: ein durchgehender Block, der in allen Fugen zu sehen ist
    B.append(kp('innenrahmen', rp([(a * 0.90, 0.092 + (b - 0.092) * 0.90, r) if len(p) > 2 else p for p in SCH for a, b, r in [p]]), -0.252, 0.214, P1, r=0.003))
    B.append(kp('wanne', rp([(-0.030, 0.060, 0.0), (-0.030, 0.042, 0.006), (-0.022, 0.036, 0.004), (0.022, 0.036, 0.004), (0.030, 0.042, 0.006), (0.030, 0.060, 0.0)]), -0.226, 0.208, P1, r=0.004))
    if FEIN:
        for q in range(5): B += paar(kasten('wannenrippe', (0.007, 0.004, 0.013), (-0.206 + q * 0.018, 0.0300, 0.048), P2))
    B.append(kp('schacht', rp([(0.108, 0.052), (0.206, 0.052), (0.202, 0.020), (0.112, 0.020)], 0.005), -0.031, 0.031, P2, ebene='xz', r=0.004))
    B.append(drehkoerper('magknopf', (0.099, 0.029, 0.047), (0.099, 0.0345, 0.047), [(0, 0.0065), (1, 0.0055)], OR, 8))
    # Sicherungshebel: orange, mit Drehpunkt
    B.append(drehkoerper('sicherung', (0.024, 0.028, 0.050), (0.024, 0.0350, 0.050), [(0, 0.0075), (0.8, 0.0075), (1, 0.006)], ME, 8))
    B.append(kasten('hebel', (0.024, 0.0035, 0.0065), (0.033, 0.0350, 0.0475), OR, 0.0016, dreh=(0, RAD(16), 0)))

    # --- Magazin (Kind): dunkel, gerundet, mit glühendem Sichtfenster
    M.append(kp('magazin', rp([(0.122, 0.040), (0.192, 0.040), (0.204, -0.040), (0.214, -0.094), (0.152, -0.102), (0.140, -0.044)], 0.008), -0.0235, 0.0235, P2, ebene='xz', r=0.005))
    M.append(kp('magboden', rp([(0.143, -0.090), (0.224, -0.079), (0.223, -0.105), (0.143, -0.117)], 0.008), -0.0285, 0.0285, OR, ebene='xz', r=0.005))
    for q in range(3):
        M += paar(kasten('magrippe', (0.040, 0.0030, 0.0050), (0.162 + q * 0.0050, 0.0238, 0.004 - q * 0.026), P1, dreh=(0, RAD(-10), 0)))
    M += paar(kasten('magfenster', (0.0090, 0.0020, 0.066), (0.1965, 0.0234, -0.026), GLUT, dreh=(0, RAD(-9), 0)))
    M += paar(kasten('magrahmen', (0.0150, 0.0014, 0.074), (0.1965, 0.0236, -0.026), MD, dreh=(0, RAD(-9), 0)))

    # --- Cremeweiße Schalen: Heckblock, Zellenfenster, Frontblock; dazwischen Fugen auf den Innenrahmen
    voll = rp(SCH, seg=s3)
    hinten = lambda x: (0.90 + 0.10 * min(1, (x + 0.252) / 0.045), 0.93 + 0.07 * min(1, (x + 0.252) / 0.045), 0, 0)
    B.append(kp('schale_h', voll, -0.250, -0.186, CR, seg=s3, r=0.005, form=hinten, zwischen=2))
    B.append(kp('schale_m', rp(FENSTER, seg=s3), -0.181, 0.076, CR, r=0.0025, zwischen=4 if FEIN else 0))
    front = kp('schale_v', voll, 0.081, 0.207, CR, seg=s3, r=0.005, zwischen=1 if FEIN else 0)
    tasche = lambda x0, x1, z0, z1, y0, y1, r=0.006: koerper('tasche', runde([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], r, 2), y0, y1, CI, ebene='xz', r=0)
    if FEIN: schneide(front, [tasche(0.089, 0.197, 0.0695, 0.1075, 0.0385, 0.08)] + [koerper('loch', dreh2(langloch(0.012, 0.012), 0, (0.112 + 0.022 * (q % 4) + 0.011 * (q // 4), 0.099 - 0.018 * (q // 4))), -0.08, -0.047, MD, ebene='xz', r=0) for q in range(7)])
    B.append(front)

    def klappe(name, x0, x1, z0, z1, y, seite, lam):
        """Kühlklappe mit Scharnier an der vorderen Kante; innen Rippen und Glut."""
        T = KL[name]; d = 0.0055
        a, b = (y - 0.0025, y + d - 0.0025) if seite > 0 else (-y - d + 0.0025, -y + 0.0025)
        T.append(kp(name, rp([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], 0.007), a, b, CR, ebene='xz', r=0.0022))
        yo = seite * (y + d - 0.0025); yi = seite * (y - 0.0030)
        T.append(kasten('klappeninnen', (x1 - x0 - 0.012, 0.0012, z1 - z0 - 0.010), ((x0 + x1) / 2, yi, (z0 + z1) / 2), MD))
        T.append(kasten('klappenglut', (x1 - x0 - 0.026, 0.0012, (z1 - z0) * 0.34), ((x0 + x1) / 2, yi - seite * 0.0008, (z0 + z1) / 2), GLUT))
        for q in range(lam):                      # Lamellen außen am hinteren Ende
            T.append(kasten('lamelle', (0.0040, 0.0020, (z1 - z0) * 0.56), (x0 + 0.010 + q * 0.0085, yo + seite * 0.0002, (z0 + z1) / 2), P1, dreh=(0, RAD(-14), 0)))
        for z in (z0 + 0.007, z1 - 0.007):
            B.append(stab('scharnier', (x1 - 0.001, seite * (y + 0.002), z - 0.005), (x1 - 0.001, seite * (y + 0.002), z + 0.005), 0.0036, ME, 6))
        nr = 6 if x1 - x0 > 0.1 else 5
        for q in range(nr):
            H.append(kasten('rippe', (0.0050, 0.0085, z1 - z0 - 0.005), (x0 + 0.009 + (x1 - x0 - 0.018) * q / (nr - 1), seite * (y - 0.0090), (z0 + z1) / 2), MS))
        G.append(kasten('rippenglut', (x1 - x0 - 0.006, 0.0012, z1 - z0 - 0.006), ((x0 + x1) / 2, seite * (y - 0.0136), (z0 + z1) / 2), GLUT))
    klappe('klappe_l1', 0.0895, 0.1965, 0.0700, 0.1070, 0.054, 1, 4)
    KL['klappe_l1'] += schraube((0.187, 0.0570, 0.0765), (0, 1, 0), 0.0042) + schraube((0.187, 0.0570, 0.1005), (0, 1, 0), 0.0042, dreh=1.9)
    # Wartungsklappe rechts mit Griffmulde und vier Schrauben
    B.append(kp('wartung', rp([(0.090, 0.0665), (0.160, 0.0665), (0.160, 0.0765), (0.150, 0.0865), (0.090, 0.0865)], 0.003), -0.0562, -0.050, P2, ebene='xz', r=0.0015))
    for x, z in ((0.096, 0.0725), (0.150, 0.0725)): B += schraube((x, -0.0562, z), (0, -1, 0), 0.0038)
    for x, z, a in ((-0.236, 0.074, 0.3), (-0.196, 0.076, 1.2), (-0.236, 0.106, 2.1)):
        B += schraube((x, 0.0515 if x < -0.23 else 0.0540, z), (0, 1, 0), dreh=a) + (schraube((x, -0.0515, z), (0, -1, 0), dreh=a) if x < -0.23 else [])

    # --- Zellenfenster: Rückwand, Rahmen, je Zelle eine Mulde und eine Patrone (Kind) mit dunkler Fassung, Glas und Verriegelung
    FX0, FX1 = -0.180, 0.075
    B.append(kasten('rueckwand', (FX1 - FX0, 0.002, 0.064), ((FX0 + FX1) / 2, 0.0170, 0.0920), MD))
    for x in (FX0 + 0.003, FX1 - 0.003): B.append(kasten('rahmenstueck', (0.008, 0.032, 0.060), (x, 0.0330, 0.0895), P1, 0.002))
    B.append(kp('sims_u', rp([(0.018, 0.0590), (0.018, 0.0640), (0.0455, 0.0640), (0.0495, 0.0615), (0.0495, 0.0590)], 0.0012), FX0, FX1, P1, r=0))
    B.append(kp('sims_o', rp([(0.018, 0.1195), (0.018, 0.1245), (0.0480, 0.1165), (0.0480, 0.1135)], 0.0012), FX0, FX1, P1, r=0))
    zellen = []; ax = V(math.sin(ZELL_NEIG), -math.sin(ZELL_KIPP), math.cos(ZELL_NEIG) * math.cos(ZELL_KIPP)).normalized()
    ec = 14 if FEIN else 10
    for q in range(6):
        m = V(-0.1545 + q * 0.0405, 0.0425, 0.0905)
        if q: B.append(an(kasten('trennsteg', (0.0045, 0.016, 0.054), (0, 0, 0), P1), m - V(0.0202, 0.0175, 0), (math.cos(ZELL_NEIG), 0, -math.sin(ZELL_NEIG)), ax))
        aussen = (V(0, 1, 0) - ax * ax.y).normalized(); laengs = aussen.cross(ax)
        T = [drehkoerper('zellglas', m - ax * 0.0190, m + ax * 0.0190, [(0, 0.0148), (1, 0.0148)], ZE, ec, kante=False)]
        for vz in (-1, 1):
            T.append(drehkoerper('fassung', m + ax * vz * 0.0175, m + ax * vz * 0.0330, [(0, 0.0158), (0.08, 0.0174), (0.34, 0.0174), (0.42, 0.0152), (0.52, 0.0172), (0.80, 0.0172), (1, 0.0135)] if FEIN else [(0, 0.0170), (0.8, 0.0170), (1, 0.0120)], FASS, ec))
        if FEIN:
            for w in (-0.9, 0.9):                 # zwei Stege halten das Glas
                rr = (aussen * math.cos(w * 1.35) + laengs * math.sin(w * 1.35))
                T.append(an(kasten('steg', (0.0030, 0.0026, 0.040), (0, 0, 0), FASS), m + rr * 0.0156, rr.cross(ax), ax))
            T.append(an(kasten('riegel', (0.0085, 0.0045, 0.0100), (0, 0, 0), OR, 0.0014, oben=(0.7, 0.8)), m + ax * 0.0245 + aussen * 0.0178, laengs, ax))   # kleine Verriegelung
        for t in T[1:3]:                          # Rückseite steckt in der Mulde
            bm = bmesh.new(); bm.from_mesh(t.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if (t.matrix_basis.to_3x3() @ f.normal).dot(aussen) < -0.45], context='FACES'); bm.to_mesh(t.data); bm.free()
        zellen.append(verbinde('zelle_%d' % (5 - q), T, tuple(m)))      # 0 = vorn

    # --- Rücken: gestufte dunkle Abdeckung, Anzeigegehäuse, Schiene
    B.append(kp('ruecken', rp([(-0.240, 0.128), (-0.232, 0.146), (-0.206, 0.152), (-0.166, 0.152), (-0.156, 0.142), (-0.036, 0.142), (-0.028, 0.128)], 0.005), -0.029, 0.029, P1, ebene='xz', r=0.006))
    if FEIN:
        for q in range(3): B.append(kasten('rueckenschlitz', (0.007, 0.034, 0.003), (-0.222 + q * 0.016, 0, 0.1515), MD, dreh=(0, 0, RAD(12))))
    B.append(kasten('schiene', (0.400, 0.024, 0.010), (0.205, 0, 0.1400), P1, 0.002))
    for q in range(10 if FEIN else 5):
        B.append(kasten('zahn', (0.0215, 0.031, 0.0070), (0.012 + q * (0.0395 if FEIN else 0.075), 0, 0.1480), P2, 0.0015 if FEIN else 0))
    if FEIN:                                      # Gehäuse der Ladeanzeige, zum Betrachter gekippt (schuss.js legt das Bild darauf: LCD)
        n_ = V(-0.42, 0.62, 0.66).normalized(); q_ = V(0, 0, 1).cross(n_).normalized()
        B.append(an(kasten('anzeige', (0.050, 0.030, 0.016), (0, 0, 0), P1, 0.003), V(-0.158, 0.0440, 0.1330), q_, n_))

    # --- Reflexvisier: runde cremeweiße Haube auf dunklem Fuß, Leuchtpunkt
    VX, VZ = 0.050, 0.183
    B.append(kasten('visierfuss', (0.082, 0.042, 0.014), (VX, 0, 0.1500), P1, 0.004))
    B.append(drehkoerper('visierschraube', (VX - 0.012, 0.019, 0.1505), (VX - 0.012, 0.0275, 0.1505), [(0, 0.0085), (0.5, 0.0085), (0.55, 0.0100), (0.9, 0.0100), (1, 0.0085)], ME, 10))
    ru = lambda pts, r: runde([(a, b, r) for a, b in pts], r, sg)
    aussen = [(-0.031, 0.152), (-0.036, 0.206), (-0.024, 0.219), (0.024, 0.219), (0.036, 0.206), (0.031, 0.152)]
    innen_ = [(-0.0235, 0.158), (-0.0250, 0.200), (-0.0180, 0.2080), (0.0180, 0.2080), (0.0250, 0.200), (0.0235, 0.158)]
    B.append(rahmen('visierrahmen', ru(aussen, 0.010), ru(innen_, 0.005), 0.044, CR, (VX, 0, 0)))
    B.append(rahmen('visierblende', ru([(y * 0.88, 0.183 + (z - 0.183) * 0.88) for y, z in aussen], 0.008), ru([(y * 0.93, 0.183 + (z - 0.183) * 0.95) for y, z in innen_], 0.004), 0.052, P1, (VX, 0, 0)))
    if FEIN: B.append(kasten('visiermarke', (0.018, 0.0014, 0.005), (VX, 0.0342, 0.170), OR, dreh=(RAD(-5), 0, 0)))
    K.append(stab('leuchtpunkt', (VX + 0.012, 0, VZ), (VX + 0.0125, 0, VZ), 0.0011, OP, 8))

    # --- Hinterschaft: kurz, dick und rund, dunkle Einlage, Gummikappe
    B.append(kp('schafthals', rp([(-0.225, 0.116), (-0.268, 0.116), (-0.268, 0.056), (-0.225, 0.062)], 0.005), -0.026, 0.026, P1, ebene='xz', r=0.005))
    schaft = kp('schaft', rp([(-0.254, 0.131, 0.018), (-0.340, 0.133, 0.014), (-0.353, 0.002, 0.012), (-0.314, -0.004, 0.012), (-0.292, 0.044, 0.022), (-0.254, 0.053, 0.014)]), -0.036, 0.036, CR, ebene='xz', seg=s3, r=0.006, rl=0.010)
    if FEIN: schneide(schaft, [koerper('ausschnitt', runde([(-0.274, 0.106), (-0.326, 0.106), (-0.331, 0.070), (-0.290, 0.076)], 0.007, 2), s * 0.029, s * 0.06, P1, ebene='xz', r=0) if s > 0 else koerper('ausschnitt', runde([(-0.274, 0.106), (-0.326, 0.106), (-0.331, 0.070), (-0.290, 0.076)], 0.007, 2), -0.06, -0.029, P1, ebene='xz', r=0) for s in (1, -1)])
    B.append(schaft)
    B.append(kp('kappe', rp([(-0.337, 0.134), (-0.356, 0.128), (-0.369, 0.004), (-0.350, -0.003)], 0.007), -0.032, 0.032, GU, ebene='xz', r=0.007))
    B += schraube((-0.301, 0.029, 0.091), (0, 1, 0), 0.0075, GE)

    # --- Handschutz: runde Schale oben, dunkle geriffelte Unterseite, links eine Klappe und drei schräge Schlitze, rechts eine lange Klappe
    vorn = lambda x: (1 - 0.06 * max(0, (x - 0.30) / 0.13), 1, 0, 0)
    schutz = kp('handschutz', rp(HAND_O), 0.213, 0.432, CR, r=0.005, form=vorn, zwischen=1 if FEIN else 0)
    if FEIN:
        schneide(schutz, [tasche(0.2225, 0.3275, 0.0840, 0.1100, 0.0350, 0.08), koerper('tasche', runde([(0.2325, 0.0840), (0.3975, 0.0840), (0.3975, 0.1100), (0.2325, 0.1100)], 0.006, 2), -0.08, -0.0350, CI, ebene='xz', r=0)]
                 + [koerper('schlitz', dreh2(langloch(0.026 - 0.003 * q, 0.0090), -62, (0.350 + q * 0.021, 0.0985)), 0.0385, 0.08, MD, ebene='xz', r=0) for q in range(3)])
        for q in range(3): G.append(an(kasten('schlitzglut', (0.0200, 0.0012, 0.0050), (0, 0, 0), GLUT), V(0.350 + q * 0.021, 0.0390, 0.0985), (math.cos(RAD(62)), 0, -math.sin(RAD(62))), (0.88, 0, 0.47)))
    B.append(schutz)
    klappe('klappe_l2', 0.2230, 0.3270, 0.0845, 0.1095, 0.050, 1, 3)
    klappe('klappe_r1', 0.2330, 0.3970, 0.0845, 0.1095, 0.050, -1, 7)
    B.append(kp('handschutz_u', rp(HAND_U), 0.214, 0.428, P1, r=0.005))
    if FEIN:
        for q in range(6): B.append(kasten('griffleiste', (0.010, 0.052, 0.006), (0.236 + q * 0.021, 0, 0.0430), GU))
    # Stahlkragen mit orangen Marken
    kr = [(a * 1.03, 0.092 + (b - 0.092) * 1.02, r) for a, b, r in ((-0.040, 0.046, 0.010), (-0.050, 0.064, 0.012), (-0.049, 0.112, 0.016), (-0.028, 0.136, 0.012), (0.028, 0.136, 0.012), (0.049, 0.112, 0.016), (0.050, 0.064, 0.012), (0.040, 0.046, 0.010))]
    B.append(kp('kragen', rp(kr), 0.424, 0.446, P1M, seg=1, r=0.004))
    B.append(kp('kragenmarke', rp([(a * 1.015, 0.092 + (b - 0.092) * 1.015, r) for a, b, r in kr]), 0.4315, 0.4385, OR, r=0))
    B.append(prisma('korn', [(0.398, 0.140), (0.430, 0.140), (0.424, 0.158), (0.408, 0.158)], 0.020, P1, 0.0028))
    B.append(kasten('kornstift', (0.004, 0.004, 0.012), (0.416, 0, 0.161), OR))

    # --- Ventile (Messing) oben an der Schale, dazu ein Druckschlauch links vom Frontblock in den Handschutz
    n_ = V(-0.25, 0.70, 0.66).normalized()
    VENT = [(V(0.066, 0.0440, 0.1255), n_), (V(0.336, 0.0400, 0.1230), n_), (V(0.215, -0.0420, 0.1250), V(-0.2, -0.70, 0.68).normalized())]
    for p, n in VENT:
        B.append(drehkoerper('ventil', p - n * 0.004, p + n * 0.0120, [(0.2, 0.0088), (0.42, 0.0088), (0.46, 0.0062), (0.62, 0.0062), (0.66, 0.0076), (0.92, 0.0076), (1, 0.0060)] if FEIN else [(0, 0.0085), (1, 0.0065)], GE, 7 if FEIN else 6))
    if FEIN:
        pf = kurve([V(0.158, 0.041, 0.1270), V(0.176, 0.046, 0.1330), V(0.208, 0.048, 0.1330), V(0.240, 0.046, 0.1320), V(0.256, 0.038, 0.1280)], 3)
        B.append(strang('druckschlauch', pf, [0.0052 + (0.0007 if i % 2 else 0) for i in range(len(pf))], GU, (0, 0, 1), 6))
        for p, d in ((pf[0], pf[1] - pf[0]), (pf[-1], pf[-2] - pf[-1])): B.append(drehkoerper('tuelle', p - d.normalized() * 0.004, p + d.normalized() * 0.008, [(0, 0.0072), (0.7, 0.0072), (1, 0.0060)], GE, 6))

    # --- Lauf (Kind, fährt bei Weißglut vor) und schwere Mündungsbremse (Kind)
    L.append(drehkoerper('lauf', (0.405, 0, ZL), (0.560, 0, ZL), [(0, 0.0190), (0.26, 0.0190)] + [w for q in range(3) for w in ((0.29 + q * 0.070, 0.0250), (0.325 + q * 0.070, 0.0250), (0.340 + q * 0.070, 0.0190), (0.355 + q * 0.070, 0.0190))] + [(1, 0.0190)] if FEIN else [(0, 0.0215), (1, 0.0190)], MS, 12 if FEIN else 10))
    okt = lambda r, k=0.42: rp([(r * a, ZL + r * b, r * 0.20) for a, b in ((-1, -k), (-1, k), (-k, 1), (k, 1), (1, k), (1, -k), (k, -1), (-k, -1))])
    brems = kp('bremse', okt(0.0420), 0.488, 0.598, P1M, r=0.006, form=lambda x: (1 - 0.07 * (x > 0.56), 1 - 0.07 * (x > 0.56), 0, 0), zwischen=2 if FEIN else 0)
    if FEIN:
        sch = [koerper('schlitz', dreh2(langloch(0.036, 0.0110), 68, (0.516 + q * 0.0225, ZL)), 0.026, 0.06, MD, ebene='xz', r=0) for q in range(3)]
        sch += [koerper('schlitz', dreh2(langloch(0.046, 0.0130), 0, (0.545, ZL + 0.009 * s)), -0.06, -0.026, MD, ebene='xz', r=0) for s in (-1, 1)]
        sch += [koerper('schlitz', runde([(0.505 + q * 0.026, -0.012), (0.519 + q * 0.026, -0.012), (0.519 + q * 0.026, 0.012), (0.505 + q * 0.026, 0.012)], 0.004, 2), ZL + 0.026, ZL + 0.06, MD, ebene='xy', r=0) for q in range(3)]
        sch.append(koerper('bohrung', [(0.0220 * math.cos(w * math.pi / 8), ZL + 0.0220 * math.sin(w * math.pi / 8)) for w in range(16)], 0.572, 0.65, MD, r=0))
        schneide(brems, sch)
        G.append(drehkoerper('bremsglut', (0.500, 0, ZL), (0.574, 0, ZL), [(0, 0.0265), (1, 0.0265)], GLUT, 12, kante=False))
    R.append(brems)
    R.append(kp('bremsband', okt(0.0445), 0.486, 0.501, P2, seg=1, r=0.003))
    R.append(rohr('krone', (0.590, 0, ZL), (0.6115, 0, ZL), 0.0335, 0.0215, KR, 16 if FEIN else 10, fase=0.004))
    if FEIN:
        for q in range(4):
            w = math.pi / 2 * q; R += schraube((0.4935, 0.0445 * math.cos(w), ZL + 0.0445 * math.sin(w)), (0, math.cos(w), math.sin(w)), 0.0042)
    G.append(stab('muendungsglut', (0.574, 0, ZL), (0.5905, 0, ZL), 0.0205, GLUT, 14))

    # --- Rettungswerkzeug (Justin, 31.12.): Brechklaue unter der Mündung, verschraubt in einem Stahlschuh mit Warnband
    # (Druckflasche und Druckmesser zeichnet funkeanzeige.js)
    for s in (-1, 1):      # zwei geschmiedete Zinken, nach vorn und unten
        B.append(prisma('zinke', [(0.418, 0.068), (0.515, 0.064), (0.575, 0.038), (0.600, -0.030), (0.560, 0.008), (0.505, 0.028), (0.418, 0.036)], 0.016, KR, ort=(0, s * 0.020, 0)))
    B.append(kasten('klauenschuh', (0.064, 0.062, 0.040), (0.430, 0, 0.052), P1M))
    B.append(kasten('warnband', (0.016, 0.0645, 0.042), (0.430, 0, 0.052), GB))

    # --- Schlitten (Kind): der Block obendrauf fährt bei jedem Schuss sichtbar zurück
    S.append(kp('verschluss', rp([(-0.150, 0.139), (-0.144, 0.156), (-0.132, 0.161), (-0.074, 0.161), (-0.054, 0.152), (-0.046, 0.139)], 0.005), -0.022, 0.022, P2, ebene='xz', r=0.005))
    for q in range(4): S.append(kasten('griffrippe', (0.0055, 0.046, 0.012), (-0.134 + q * 0.0115, 0, 0.1545), P1))
    S += paar(kasten('ladegriff', (0.018, 0.018, 0.012), (-0.064, 0.029, 0.148), OR, 0.0029))

    # --- Beschriftung: Seriennummer, Überhitzungswarnung, Patchs Marke, Sicherheitsstreifen, Kratzer
    if FEIN:
        schr = V(0, -0.0235, 0.0210).normalized()            # die Schräge links oben, vom Rand nach innen
        mitte = lambda x, t=0.5: V(x, 0.0530 - 0.0235 * t, 0.1170 + 0.0210 * t)
        B.append(aufkleber('serie', (0, 0, 256, 44), mitte(-0.075), (-1, 0, 0), schr, 0.094, AUF))
        B.append(aufkleber('streifen', (0, 48, 192, 28), mitte(0.012, 0.48), (-1, 0, 0), schr, 0.058, AUF))
        B.append(aufkleber('patch', (256, 0, 256, 112), mitte(0.119, 0.52), (-1, 0, 0), schr, 0.054, AUF))
        KL['klappe_l1'].append(aufkleber('hitze', (0, 80, 128, 128), V(0.1645, 0.0565, 0.0885), (-1, 0, 0), (0, 0, 1), 0.030, AUF))
        KL['klappe_l1'].append(aufkleber('kratzer', (256, 256, 256, 128), V(0.142, 0.0565, 0.0885), (-1, 0, 0), (0, 0, 1), 0.070, AUF, 0.0004))
        KL['klappe_l2'].append(aufkleber('auslass', (128, 80, 128, 48), V(0.292, 0.0525, 0.0970), (-1, 0, 0), (0, 0, 1), 0.036, AUF))
        B.append(aufkleber('neun', (128, 128, 96, 96), V(-0.216, 0.0528, 0.0900), (-1, 0, 0), (0, 0, 1), 0.030, AUF, 0.0012))
        B.append(aufkleber('kratzer2', (0, 256, 256, 128), mitte(-0.03, 0.5), (-1, 0, 0), schr, 0.060, AUF, 0.0003))
        B.append(aufkleber('patch_r', (256, 112, 256, 112), V(-0.020, -0.0540, 0.0900), (1, 0, 0), (0, 0, 1), 0.066, AUF, 0.0008))
        B.append(aufkleber('streifen_r', (0, 48, 192, 28), V(0.040, -0.0540, 0.0900), (1, 0, 0), (0, 0, 1), 0.050, AUF, 0.0008))
        for a, b in (((-0.176, 0.076), (-0.070, 0.076)), ((-0.070, 0.076), (-0.050, 0.104)), ((-0.050, 0.104), (0.070, 0.104))):      # Plattenfuge
            B.append(stab('fuge', (a[0], -0.0538, a[1]), (b[0], -0.0538, b[1]), 0.0009, MD, 4))
        B.append(aufkleber('serie_r', (0, 0, 256, 44), V(-0.122, -0.0540, 0.0920), (1, 0, 0), (0, 0, 1), 0.080, AUF, 0.0008))

    wurzel = verbinde('blaster', B, (0, 0, 0))
    kinder = [verbinde('schlitten', S, (-0.098, 0, 0.150)), verbinde('bremse', R, (0.545, 0, ZL)), verbinde('lauf', L, (0.480, 0, ZL)), verbinde('kern', K, (0, 0, 0)), verbinde('glut', G, (0, 0, 0)),
              verbinde('heiss', H, (0, 0, 0)), verbinde('magazin', M, (0.156, 0, 0.040))] + zellen
    for n, ort in (('klappe_l1', (0.1955, 0.056, 0.0885)), ('klappe_l2', (0.3260, 0.052, 0.0970)), ('klappe_r1', (0.3960, -0.052, 0.0970))): kinder.append(verbinde(n, KL[n], ort))
    kinder.append(leer('muendung', MUENDUNG)); kinder.append(leer('visier', (VX, 0, VZ)))
    for i, (p, n) in enumerate(VENT): kinder.append(leer('ventil_%d' % i, p + n * 0.013))
    bpy.context.view_layer.update()
    for k in kinder: eltern(k, wurzel)
    bpy.context.view_layer.update()
    if not FEIN: _ohne_bemalung(wurzel)
    return wurzel


def _ohne_bemalung(wurzel):
    """Die Figur trägt keine Eckfarben: Grundwert der Bemalung in die Materialfarbe rechnen, Arten auf die der Figuren abbilden."""
    from waffe_form import GRUND
    for o in [wurzel] + list(wurzel.children):
        if o.type != 'MESH': continue
        for i, m in enumerate(o.data.materials):
            art, h = m.name.split('_')
            if art.startswith('licht'): continue
            f = GRUND.get(art, (1,))[0] ** (1 / 2.2)
            o.data.materials[i] = mat({'schale': 'panzer', 'gold': 'metall'}.get(art, art), ''.join('%02x' % round(int(h[k:k + 2], 16) * f) for k in (0, 2, 4)))


def rahmen(name, aussen, innen, tiefe, material, ort):
    """Fensterrahmen in der yz-Ebene: gleich viele Punkte außen und innen."""
    bm = bmesh.new(); n = len(aussen)
    R = [[bm.verts.new((x, y, z)) for y, z in p] for x, p in ((-tiefe / 2, aussen), (tiefe / 2, aussen), (tiefe / 2, innen), (-tiefe / 2, innen))]
    for a in range(4):
        for i in range(n):
            k = (i + 1) % n
            bm.faces.new((R[a][i], R[a][k], R[(a + 1) % 4][k], R[(a + 1) % 4][i]))
    _fase(bm, 0.0022, 50)
    return _obj(name, bm, material, ort)


# ------------------------------------------------------------------------------------------------ Hände

FINGER = ('zeige', 'mittel', 'ring', 'klein')
FR = {'zeige': 0.0094, 'mittel': 0.0097, 'ring': 0.0094, 'klein': 0.0087}      # Finger ohne Handschuh
TON = {}                            # Sonderbemalung je Modell (waffe_form.male: extra)
AUGE = V(-0.441, 0.435, 0.225)      # so sitzt das Auge im Spiel relativ zum Griff (schuss.js: RUHE und DREH)


def _zweifarbig(o, aussen, m2, ab=-0.25):
    """Flächen, die von 'aussen'(Mitte) weg zeigen, bekommen das zweite Material (Leder innen, Gewebe außen)."""
    me = o.data; me.materials.append(m2)
    for p in me.polygons:
        if p.normal.dot(aussen(p.center)) < ab: p.material_index = 1
    return o


def hand(name, F, D, innen, n_hand, vor, W, d, teller, wurzel):
    """Großer Feuerwehrhandschuh mit gepolsterten Fingern, dazu der orange Mantelärmel mit Leuchtstreifen.
    F: je Finger vier Punkte (Knöchel, Mittelgelenk, Endgelenk, Spitze);  D: Daumen (Sattelgelenk, Grundgelenk, Endgelenk, Spitze)
    innen(p): Punkt im Inneren der Waffe nahe p – die Fingerrücken zeigen davon weg
    n_hand: Richtung des Handrückens,  vor: Richtung der Grundglieder am Knöchel,  W: Mitte des Handgelenks,  d: Richtung des Unterarms
    teller / wurzel: zusätzliche Punkte für die Hüllen von Handteller und Handwurzel; der linke Unterarm trägt den Hitzeschild"""
    schutz = name == 'hand_l'
    from helden_form import klotz, blob, kugelform
    from helden_teile import kurve, strang
    from waffe_form import platte, koerper, drehkoerper, runde
    ST, LE, PO, KN = mat('matt', '35353d'), mat('leder', '9c6230'), mat('gummi', '8f909a'), mat('gummi', 'a4a8b2')      # Gewebe, Leder, Polster, Knöchel
    JA, JD, GB, SI = mat('matt', 'e4560f'), mat('matt', 'a83c0c'), mat('leucht', 'e8d23a'), mat('metall', 'e6ebf0')
    SM, AN, SN = mat('metall', '5a5e69'), mat('lichtglut', 'ff8a2a'), mat('metall', 'c0a468')
    T = []
    d = Vector(d).normalized(); n_hand = Vector(n_hand).normalized(); vor = Vector(vor).normalized()
    weg = lambda p: (Vector(p) - Vector(innen(Vector(p)))).normalized()
    # --- Finger und Daumen: Polster je Glied, Nähte an den Gelenken, innen Leder
    for f, p, r in [(f, [Vector(x) for x in F[f]], FR[f] * 1.4) for f in FINGER] + [('daumen', [Vector(x) for x in D], 0.0160)]:
        dau = f == 'daumen'
        kn = p if dau else [p[0] - (p[1] - p[0]).normalized() * 0.012] + p
        P = kurve(kn, 3); rr = []
        for i in range(len(P)):
            t = (i % 3) / 3; g = i // 3
            rr.append(r * (1.10 - 0.05 * g if not dau else 1.26 - 0.13 * g) * (0.93 if i % 3 == 0 else 1.10))
        rr[-1] = r * (0.80 if dau else 0.82)
        T.append(_zweifarbig(strang('finger', P, rr, ST, n_hand if not dau else weg(p[1]), 8, 2.3, True, 75), weg, LE))
        for i, (a, b) in enumerate(zip(p[:-1], p[1:])):       # Rückenpolster
            if i == 2 and not dau: continue
            m = (a + b) / 2; w = weg(m); x = (b - a).normalized(); w = (w - x * w.dot(x)).normalized(); l = (b - a).length
            rk = r * (1.26 - 0.13 * i if dau else 1.12)
            T.append(klotz('polster', (max(0.014, l * 0.70), rk * 1.35, rk * 0.8), m + w * rk * 0.80, x, w, PO, 0.0040, 1, oben=(0.82, 0.70)))
            if dau and i < 2:                     # Daumenpolster: Griffrippen und helle Stiche an der Naht
                y = w.cross(x)
                for k in (-0.22, 0, 0.22): T.append(an(kasten('polsterrippe', (0.0028, rk * 0.80, 0.0024), (0, 0, 0), LE), m + x * l * k + w * rk * 1.21, x, w))
                for k in (-0.24, 0, 0.24): T += [an(kasten('stich', (0.0058, 0.0013, 0.0013), (0, 0, 0), SN), m + x * l * k + w * rk * 0.62 + y * v * rk * 0.86, x, w) for v in (-1, 1)]
    # --- Handteller und Handwurzel, Handrücken aus Gewebe, innen Leder; harte Knöchelkappen auf einer Leiste
    kn = [Vector(F[f][0]) for f in FINGER]; quer = (kn[0] - kn[3]).normalized()
    pts = list(teller)
    for k in kn: pts += [k + vor * 0.004 + n_hand * 0.017, k + vor * 0.004 - n_hand * 0.014]
    pts += [kn[0] + quer * 0.012 + n_hand * 0.013, kn[3] - quer * 0.011 + n_hand * 0.012]
    T.append(_zweifarbig(blob('teller', pts, ST), lambda p: n_hand, LE, -0.35))
    dick = (n_hand - d * n_hand.dot(d)).normalized(); breit = d.cross(dick)
    ring_ = [W + d * 0.012 + breit * math.cos(2 * math.pi * (i + 0.5) / 8) * 0.037 + dick * math.sin(2 * math.pi * (i + 0.5) / 8) * 0.030 for i in range(8)]
    T.append(blob('wurzel', list(wurzel) + ring_, ST))
    T.append(strang('knoechelleiste', [k + n_hand * 0.0150 - vor * 0.006 for k in reversed(kn)], [(0.0150, 0.0065)] * 4, LE, n_hand, 8, 2.6))
    for k in kn: T.append(kugelform('knoechel', k + n_hand * 0.0175, (0.0120, 0.0100, 0.0095), KN, (vor, quer, n_hand), 7, 4))
    hr = sum((k for k in kn), V(0, 0, 0)) / 4 - vor * 0.034 + n_hand * 0.0165
    T.append(klotz('ruecken', (0.034, 0.052, 0.010), hr, vor, n_hand, PO, 0.004, 1, oben=(0.8, 0.8)))

    # --- Unterarm: alles als Rohr um die Achse, a = Winkel, 0 zeigt zum Auge
    sicht = AUGE - (W + d * 0.10); A0 = (sicht - d * sicht.dot(d)).normalized(); A1 = d.cross(A0)
    punkt = lambda a, t, r: W + d * t + (A0 * math.cos(a) + A1 * math.sin(a)) * r

    def rohrfalte(name, st, mt, ecken, falte=None, kappen=False):
        bm = bmesh.new()
        R_ = [[bm.verts.new(punkt(2 * math.pi * i / ecken, t, r * (1 + (falte(2 * math.pi * i / ecken, t) if falte else 0)))) for i in range(ecken)] for t, r in st]
        for x, y in zip(R_[:-1], R_[1:]):
            for i in range(ecken): bm.faces.new((x[i], x[(i + 1) % ecken], y[(i + 1) % ecken], y[i]))
        if kappen: bm.faces.new(R_[0]); bm.faces.new(R_[-1])
        return weich(_obj(name, bm, mt), 70)
    T.append(rohrfalte('stulpe', [(-0.012, 0.037), (0.004, 0.0425), (0.018, 0.0445), (0.040, 0.0450), (0.052, 0.0490), (0.060, 0.0475), (0.076, 0.0545)] + ([] if schutz else [(0.094, 0.0560)]), ST, 16, kappen=True))
    T.append(rohrfalte('stulpensaum', [(0.076, 0.0535), (0.078, 0.0580), (0.090, 0.0600), (0.094, 0.0570)], LE, 16))
    # Riemen mit Schnalle
    T.append(rohrfalte('riemen', [(0.019, 0.0430), (0.021, 0.0475), (0.037, 0.0485), (0.039, 0.0440)], LE, 16))
    aw = 0.62 if schutz else -0.15
    n_ = punkt(aw, 0.028, 1) - punkt(aw, 0.028, 0); q_ = d.cross(n_)
    for x, y, a, b in ((0, 0.013, 0.026, 0.005), (0, -0.013, 0.026, 0.005), (0.0115, 0, 0.005, 0.030), (-0.0115, 0, 0.005, 0.030)):
        T.append(an(kasten('schnalle', (a, b, 0.005), (0, 0, 0), SI), punkt(aw, 0.028, 0.0505) + d * x + q_ * y, d, n_))
    T.append(an(kasten('dorn', (0.004, 0.026, 0.004), (0, 0, 0), SI), punkt(aw, 0.028, 0.0520), d, n_))
    if True:
        for i in range(8) if not schutz else ():      # Zierstiche am Saum
            a = -1.7 + i * 0.38; n1 = punkt(a, 0, 1) - W
            T.append(an(kasten('stich', (0.0022, 0.0075, 0.0018), (0, 0, 0), SN), punkt(a, 0.084, 0.0594), d, n1))
    # Ärmel: dicker Mantelstoff, am Bund zusammengeschoben, schräge Falten
    def falte(a, t):
        b = max(0.0, 1 - (t - 0.10) / 0.09)
        s1 = math.sin(2 * math.pi * (t / 0.040) + 1.1 * math.sin(a + 0.6) + 0.4 * math.sin(2 * a))
        s2 = math.sin(2 * math.pi * (t / 0.105) + 1.8 * math.sin(a - 0.9) + a)
        return 0.075 * b * (abs(s1) ** 0.7 * (1 if s1 > 0 else -0.8)) + 0.062 * s2 * min(1, (t - 0.09) / 0.05) * (0.45 if 0.140 < t < 0.190 else 1)
    rs = lambda t: 0.0690 + 0.030 * min(1, max(0, (t - 0.095) / 0.30))
    ts = [0.098, 0.107, 0.115, 0.123, 0.131, 0.139, 0.148, 0.160, 0.175, 0.190, 0.206, 0.222, 0.240, 0.262, 0.300, 1.000 if schutz else 0.560]   # links länger: beim Betrachten des Gewehrs war sonst das offene Ende zu sehen
    ec = 18 if name == 'hand_l' else 16
    T.append(rohrfalte('bund', [(0.100, 0.0590), (0.090, 0.0670), (0.091, 0.0725), (0.098, 0.0750), (0.104, 0.0720)], JD, ec, lambda a, t: 0.03 * math.sin(2 * a + 1) + 0.02 * math.sin(3 * a)))
    T.append(rohrfalte('aermel', [(t, rs(t)) for t in ts], JA, ec, falte))
    band = lambda n1, t0, t1, ab, mt: rohrfalte(n1, [(t0, rs(t0) - 0.002), (t0 + 0.0012, rs(t0) + ab), ((t0 + t1) / 2, rs((t0 + t1) / 2) + ab + 0.0006), (t1 - 0.0012, rs(t1) + ab), (t1, rs(t1) - 0.002)], mt, ec, falte)
    T.append(band('streifen', 0.146, 0.184, 0.0030, GB))
    T.append(band('silberband', 0.158, 0.172, 0.0046, SI))
    # Falten bemalen: Täler dunkel und rotviolett, Grate hell
    def faltenton(q, n, name, c):
        if name not in (JA.name,): return c
        x = q - W; t = x.dot(d); a = math.atan2((x - d * t).dot(A1), (x - d * t).dot(A0))
        f = max(-1.0, min(1.0, falte(a, t) / 0.075))
        return Vector((c.x * (0.80 + 0.34 * f), c.y * (0.66 + 0.46 * f), c.z * (0.90 + 0.10 * f)))
    if schutz:
        # --- Hitzeschild: zwei überlappende, schräg geschnittene Bleche, Rippe, drei Hitzeanzeigen; nur an diesem Arm
        fl = lambda r0, r1, w0, w1, sk: (lambda u, v: (punkt(w0 + (w1 - w0) * u + sk * (v - 0.5), 0.044 + 0.070 * v, r0 + (r1 - r0) * v), (punkt(w0 + (w1 - w0) * u + sk * (v - 0.5), 0, 1) - W)))
        T.append(platte('schild', fl(0.0600, 0.0830, -0.95, 1.25, 0.35), [i / 8 for i in range(9)], [0, 0.35, 0.7, 1.0], 0.0060, SM, 0.0022))
        g2 = lambda u, v: (punkt(-1.15 + 1.35 * u, 0.034 + 0.052 * v, 0.0640 + 0.0125 * v), punkt(-1.15 + 1.35 * u, 0, 1) - W)
        T.append(platte('schild2', g2, [i / 5 for i in range(6)], [0, 0.5, 1.0], 0.0065, SM, 0.0022))
        for i in range(3):
            a = 0.36 + i * 0.27; t = 0.090; n1 = punkt(a, 0, 1) - W; rr = 0.0600 + 0.023 * (t - 0.044) / 0.070 + 0.0065
            T.append(an(kasten('anzeigenrand', (0.034 - i * 0.005, 0.0140, 0.005), (0, 0, 0), SM), punkt(a, t - i * 0.003, rr), d, n1))
            T.append(an(kasten('hitzeanzeige', (0.026 - i * 0.005, 0.0075, 0.004), (0, 0, 0), AN), punkt(a, t - i * 0.003, rr + 0.0022), d, n1))
        for a, t, r in ((-0.98, 0.045, 0.0730), (0.02, 0.078, 0.0812), (-0.78, 0.102, 0.0850), (1.18, 0.108, 0.0870)):
            n1 = punkt(a, 0, 1) - W; p = punkt(a, t, r)
            T.append(drehkoerper('niete', p - n1 * 0.002, p + n1 * 0.0026, [(0, 0.0058), (0.5, 0.0056), (1, 0.0034)], SI, 7))
    TON[name] = faltenton
    return verbinde(name, T, (0, 0, 0))


def hand_r():
    """Rechte Hand am Griff: Finger um die Vorderseite, Zeigefinger im Abzugsbügel, Daumen links unter dem Gehäuse."""
    kette = [(-0.004, -0.036), (0.036, -0.026), (0.0390, 0.004), (0.022, 0.028)]
    S = {'mittel': 0.026, 'ring': 0.0005, 'klein': -0.0240}
    F = {f: [gp(a, S[f], b) for a, b in kette] for f in S}
    F['klein'][3] = F['klein'][2] + (F['klein'][3] - F['klein'][2]) * 0.85
    F['zeige'] = [V(0.0115, -0.0385, 0.0480), V(0.050, -0.0310, 0.0440), V(0.0755, -0.013, 0.0400), V(0.0775, 0.008, 0.0390)]
    D = [V(-0.074, 0.006, 0.000), V(-0.046, 0.034, 0.022), V(-0.012, 0.0430, 0.0320), V(0.018, 0.0405, 0.0280)]

    def innen(p):
        if p.y > 0.016: return V(p.x, 0, p.z - 0.022)          # Daumen
        if p.z > 0.05 or p.x < -0.02: return V(p.x, 0, 0.05)
        return GU_ * p.dot(GU_)
    W = V(-0.088, -0.012, -0.026)
    d = V(-0.75, -0.35, -0.55)
    xr = lambda z: -0.0288 + 0.325 * z - 0.002           # knapp hinter dem Griffrücken
    teller = [V(xr(z), y, z) for z in (0.044, -0.030) for y in (-0.0460, -0.0200)]
    wurzel = [V(xr(z) - 0.001, y, z) for z in (0.043, -0.028) for y in (-0.046, -0.020)]
    wurzel += [V(-0.036, 0.016, 0.034), V(-0.050, 0.030, 0.032), V(-0.056, 0.036, 0.022), V(-0.072, 0.018, 0.016), V(-0.032, 0.022, 0.012)]
    return hand('hand_r', F, D, innen, V(0, -1, 0), GA_, W, d, teller, wurzel)


LX = 0.190   # die linke Hand liegt weit vorn auf dem Handschutz


def hand_l():
    """Linke Hand unter dem Handschutz: Finger rechts am Schaft nach oben, Daumen links."""
    V = lambda x, y, z: Vector((x + LX, y, z))
    kette = [(-0.004, 0.0200), (-0.041, 0.0360), (-0.0555, 0.0640), (-0.0560, 0.0880)]
    X = {'zeige': 0.2065, 'mittel': 0.1815, 'ring': 0.1565, 'klein': 0.1325}
    F = {f: [V(X[f], y, z) for y, z in kette] for f in X}
    F['klein'][3] = F['klein'][2] + (F['klein'][3] - F['klein'][2]) * 0.8
    D = [V(0.182, 0.060, -0.004), V(0.200, 0.0540, 0.0300), V(0.216, 0.0580, 0.0560), V(0.226, 0.0600, 0.0800)]

    def innen(p):
        return Vector((p.x, 0, 0.066))
    W = V(0.150, 0.082, -0.012)
    d = Vector((-0.70, 0.30, -0.65))      # Unterarm kommt von links ins Bild, wie ein angewinkelter Arm
    n = Vector((0, -0.36, -0.93)); vor = Vector((0, -0.82, 0.57))
    teller = [V(x, 0.030, z) for x in (0.124, 0.215) for z in (0.018, -0.008)] + [V(0.145, 0.066, 0.026), V(0.200, 0.062, 0.026), V(0.205, 0.056, 0.042), V(0.135, 0.075, -0.004)]
    wurzel = [V(x, 0.028, z) for x in (0.126, 0.213) for z in (0.017, -0.008)]
    wurzel += [V(0.206, 0.050, 0.034), V(0.194, 0.056, 0.034), V(0.180, 0.060, 0.026), V(0.150, 0.054, 0.018), V(0.214, 0.046, 0.014)]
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


GRENZEN = {'blaster': 13000, 'hand_r': 3500, 'hand_l': 3500}


def main():
    global SEG
    SEG = 2
    leeren()
    farben()
    wurzeln = [blaster(), hand_r(), hand_l()]
    if os.environ.get('WAFFE_PRUEF'):
        for h in wurzeln[1:]:
            eindringen(h, wurzeln[0])
            eindringen(wurzeln[0], h)
    from waffe_form import male, ausmisten, EXPORT
    for w in wurzeln:
        fest = bpy.data.objects.new('fest', w.data.copy()); bpy.context.scene.collection.objects.link(fest)      # das feste Teil ohne die beweglichen Kinder
        for o in [w] + list(w.children):
            if o.type == 'MESH' and o.name != 'glut': ausmisten(o, [o] if o is not w else [fest])
        bpy.data.objects.remove(fest, do_unlink=True)
    male(wurzeln[0], [wurzeln[0]])
    for h in wurzeln[1:]: male(h, [h, wurzeln[0]], extra=TON.get(h.name))
    bpy.ops.object.select_all(action='DESELECT')

    def waehle(o):
        o.select_set(True)
        for k in o.children:
            waehle(k)
    for o in wurzeln:
        waehle(o)
    bpy.ops.export_scene.gltf(filepath=ZIEL, **EXPORT)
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
