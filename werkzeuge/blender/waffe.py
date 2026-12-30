"""Waffenmodell für die Ich-Sicht: Funkes Glutgewehr und seine beiden Hände -> modelle/waffe.glb

Das Gewehr baut waffe_gewehr.py (Löschgerät mit Druckflaschen, Manometer, Glutzellen), gemalt wird alles in waffe_malen.py.
Hier stehen die Helfer, die Hände (große Feuerwehrhandschuhe, orange Mantelärmel, links ein Hitzeschild) und die Ausgabe.

Aufruf (ohne Argumente):  <python-mit-bpy> werkzeuge/blender/waffe.py

Achsen wie in doku/modelle.md (z oben, Lauf nach +x, links +y). Abweichend von den übrigen Modellen liegt der Ursprung
aller drei Modelle in der Mitte des Pistolengriffs – das Spiel setzt Blaster und Hände an dieselbe Stelle.

  blaster   Kinder: schlitten und bremse (fahren beim Schuss zurück), lauf, klappe_l1/_l2/_r1 (Kühlklappen, Scharnier vorn),
            kern (Leuchtpunkt im Peilring), glut (Hitze, orange), heiss (Kühlrippen), magazin (Löschkartusche, springt beim Laden heraus),
            zelle_0 … zelle_5 (Glutzellen, 0 = vorn), muendung, visier und ventil_0 … _2 (Punkte)
  hand_r    rechte Hand am Griff, Unterarm nach hinten-unten-rechts
  hand_l    linke Hand unter der vorderen Druckkammer, Unterarm nach hinten-unten zum Betrachter

Braucht für das Malen: numpy scipy scikit-image embreex xatlas pillow (siehe funke_form.py). Dauer etwa 2 Minuten.
Umgebungsvariablen zum Prüfen:  WAFFE_TEILE=1 (Dreiecke je Teil),  WAFFE_PRUEF=1 (wie tief stecken die Hände im Blaster).
"""
import os, sys, math, json, re, struct, tempfile
from collections import defaultdict

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

import numpy as np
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
    """Die Farben des Gewehrs stehen in waffe_gewehr.py; helden_teile.gewehr ruft das noch auf."""


# ------------------------------------------------------------------------------------------------ Maße des Blasters

GW = RAD(18)                                      # Neigung des Griffs
GU_ = V(math.sin(GW), 0, math.cos(GW))            # Griffachse nach oben
GA_ = V(math.cos(GW), 0, -math.sin(GW))           # quer dazu nach vorn


def gp(a, s, b=0.0):
    """Punkt am Griff: a nach vorn (quer zur Griffachse), s längs der Griffachse nach oben, b nach links."""
    return GA_ * a + GU_ * s + V(0, b, 0)


ZL = 0.108                    # Höhe der Laufachse
MUENDUNG = (0.612, 0, ZL)


def blaster():
    """Glutgewehr GG-09, einfache Fassung für die Figur (helden_teile.gewehr). Formen: waffe_gewehr.py"""
    from waffe_gewehr import blaster as b
    return b()


# ------------------------------------------------------------------------------------------------ Hände

FINGER = ('zeige', 'mittel', 'ring', 'klein')
FR = {'zeige': 0.0094, 'mittel': 0.0097, 'ring': 0.0094, 'klein': 0.0087}      # Finger ohne Handschuh
ARM = {}                            # je Hand: Strichrichtung und Faltenhöhe (waffe_malen)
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
    from helden_form import klotz, blob
    from helden_teile import kurve, strang
    from waffe_form import platte, koerper, drehkoerper, runde
    ST, LE, PO, KN = mat('matt', '3d3849'), mat('leder', '9c6230'), mat('gummi', '8f909a'), mat('gummi', 'a4a8b2')      # Gewebe, Leder, Polster, Knöchel
    JA, JD, GB, SI = mat('matt', 'e4560f'), mat('matt', 'a83c0c'), mat('matt', 'e6cb34'), mat('metall', 'e6ebf0')
    SM, AN = mat('metall', '5a5e69'), mat('lichtglut', 'ff8a2a')
    T = []
    d = Vector(d).normalized(); n_hand = Vector(n_hand).normalized(); vor = Vector(vor).normalized()
    weg = lambda p: (Vector(p) - Vector(innen(Vector(p)))).normalized()
    # --- Finger und Daumen: Polster je Glied, Nähte an den Gelenken, innen Leder
    for f, p, r in [(f, [Vector(x) for x in F[f]], FR[f] * 1.5) for f in FINGER] + [('daumen', [Vector(x) for x in D], 0.0172)]:
        dau = f == 'daumen'
        kn = p if dau else [p[0] - (p[1] - p[0]).normalized() * 0.012] + p
        P = kurve(kn, 3); rr = []
        for i in range(len(P)):
            t = (i % 3) / 3; g = i // 3
            rr.append(r * (1.10 - 0.05 * g if not dau else 1.26 - 0.13 * g) * (0.93 if i % 3 == 0 else 1.10))
        rr[-1] = r * (0.80 if dau else 0.82)
        T.append(_zweifarbig(strang('finger', P, rr, ST, n_hand if not dau else weg(p[1]), 8, 2.3, True, 75), weg, LE))
        for i, (a, b) in enumerate(zip(p[:-1], p[1:])):       # Rückenpolster
            if i == 2 and not dau or i == 1 and f in ('ring', 'klein'): continue
            m = (a + b) / 2; w = weg(m); x = (b - a).normalized(); w = (w - x * w.dot(x)).normalized(); l = (b - a).length
            rk = r * (1.26 - 0.13 * i if dau else 1.12)
            T.append(klotz('polster', (max(0.014, l * 0.70), rk * 1.35, rk * 0.8), m + w * rk * 0.80, x, w, PO, 0.0040, 1, oben=(0.82, 0.70)))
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
    for k in kn: T.append(klotz('knoechel', (0.0290, 0.0195, 0.0150), k + n_hand * 0.0185 - vor * 0.001, vor, n_hand, KN, 0.0045, 1, oben=(0.66, 0.70)))      # verstärkte Knöchel: harte Kappen
    for k in kn: T.append(klotz('knoechelstreif', (0.0075, 0.0120, 0.0040), k + n_hand * 0.0262 - vor * 0.001, vor, n_hand, JA, 0, 1))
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
    T.append(rohrfalte('stulpe', [(-0.012, 0.037), (0.004, 0.0425), (0.018, 0.0445), (0.040, 0.0450), (0.052, 0.0490), (0.060, 0.0475), (0.076, 0.0545)] + ([] if schutz else [(0.094, 0.0560)]), ST, 14, kappen=True))
    T.append(rohrfalte('stulpensaum', [(0.076, 0.0535), (0.078, 0.0580), (0.090, 0.0600), (0.094, 0.0570)], LE, 11))
    # Riemen mit Schnalle
    T.append(rohrfalte('riemen', [(0.019, 0.0430), (0.021, 0.0475), (0.037, 0.0485), (0.039, 0.0440)], LE, 10))
    aw = 0.62 if schutz else -0.15
    n_ = punkt(aw, 0.028, 1) - punkt(aw, 0.028, 0); q_ = d.cross(n_)
    for x, y, a, b in ((0, 0.013, 0.026, 0.005), (0, -0.013, 0.026, 0.005), (0.0115, 0, 0.005, 0.030), (-0.0115, 0, 0.005, 0.030)):
        T.append(an(kasten('schnalle', (a, b, 0.005), (0, 0, 0), SI), punkt(aw, 0.028, 0.0505) + d * x + q_ * y, d, n_))
    T.append(an(kasten('dorn', (0.004, 0.026, 0.004), (0, 0, 0), SI), punkt(aw, 0.028, 0.0520), d, n_))
    # Ärmel: dicker Mantelstoff, am Bund zusammengeschoben, schräge Falten
    def falte(a, t):
        b = max(0.0, 1 - (t - 0.10) / 0.09)
        s1 = math.sin(2 * math.pi * (t / 0.040) + 1.1 * math.sin(a + 0.6) + 0.4 * math.sin(2 * a))
        s2 = math.sin(2 * math.pi * (t / 0.105) + 1.8 * math.sin(a - 0.9) + a)
        return 0.075 * b * (abs(s1) ** 0.7 * (1 if s1 > 0 else -0.8)) + 0.062 * s2 * min(1, (t - 0.09) / 0.05) * (0.45 if 0.140 < t < 0.190 else 1)
    rs = lambda t: 0.0690 + 0.030 * min(1, max(0, (t - 0.095) / 0.30))
    ts = [0.098, 0.107, 0.115, 0.123, 0.131, 0.139, 0.148, 0.160, 0.175, 0.190, 0.206, 0.222, 0.240, 0.262, 0.300, 0.560]
    ec = 16
    T.append(rohrfalte('bund', [(0.100, 0.0590), (0.090, 0.0670), (0.091, 0.0725), (0.098, 0.0750), (0.104, 0.0720)], JD, ec, lambda a, t: 0.03 * math.sin(2 * a + 1) + 0.02 * math.sin(3 * a)))
    T.append(rohrfalte('aermel', [(t, rs(t)) for t in ts], JA, ec, falte))
    band = lambda n1, t0, t1, ab, mt: rohrfalte(n1, [(t0, rs(t0) - 0.002), (t0 + 0.0012, rs(t0) + ab), ((t0 + t1) / 2, rs((t0 + t1) / 2) + ab + 0.0006), (t1 - 0.0012, rs(t1) + ab), (t1, rs(t1) - 0.002)], mt, ec, falte)
    T.append(band('streifen', 0.146, 0.184, 0.0030, GB))
    T.append(band('silberband', 0.158, 0.172, 0.0046, SI))
    # Falten: Höhe −1..1 für die Bemalung (Täler dunkel, Grate hell)
    def falten(Q):
        aus = []
        for q in Q:
            x = Vector(q) - W; t = x.dot(d); aus.append(max(-1.0, min(1.0, falte(math.atan2((x - d * t).dot(A1), (x - d * t).dot(A0)), t) / 0.075)))
        return np.array(aus)
    if schutz:
        # --- Hitzeschild: zwei überlappende, schräg geschnittene Bleche, Rippe, drei Hitzeanzeigen; nur an diesem Arm
        fl = lambda r0, r1, w0, w1, sk: (lambda u, v: (punkt(w0 + (w1 - w0) * u + sk * (v - 0.5), 0.044 + 0.070 * v, r0 + (r1 - r0) * v), (punkt(w0 + (w1 - w0) * u + sk * (v - 0.5), 0, 1) - W)))
        T.append(platte('schild', fl(0.0600, 0.0830, -0.95, 1.25, 0.35), [i / 8 for i in range(9)], [0, 0.35, 0.7, 1.0], 0.0060, SM, 0.0022))
        g2 = lambda u, v: (punkt(-1.15 + 1.35 * u, 0.034 + 0.052 * v, 0.0640 + 0.0125 * v), punkt(-1.15 + 1.35 * u, 0, 1) - W)
        T.append(platte('schild2', g2, [i / 4 for i in range(5)], [0, 1.0], 0.0065, SM, 0.0022))
        for i in range(3):
            a = 0.36 + i * 0.27; t = 0.090; n1 = punkt(a, 0, 1) - W; rr = 0.0600 + 0.023 * (t - 0.044) / 0.070 + 0.0065
            T.append(an(kasten('anzeigenrand', (0.034 - i * 0.005, 0.0140, 0.005), (0, 0, 0), SM), punkt(a, t - i * 0.003, rr), d, n1))
            T.append(an(kasten('hitzeanzeige', (0.026 - i * 0.005, 0.0075, 0.004), (0, 0, 0), AN), punkt(a, t - i * 0.003, rr + 0.0022), d, n1))
        for a, t, r in ((-0.98, 0.045, 0.0730), (0.02, 0.078, 0.0812), (-0.78, 0.102, 0.0850), (1.18, 0.108, 0.0870)):
            n1 = punkt(a, 0, 1) - W; p = punkt(a, t, r)
            T.append(drehkoerper('niete', p - n1 * 0.002, p + n1 * 0.0026, [(0, 0.0060), (1, 0.0042)], SI, 6))
    ARM[name] = (np.array([list(d), list(A0), list(A1)]).T, falten)      # Strichrichtung und Faltenhöhe für waffe_malen
    return T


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
    import waffe as W, waffe_gewehr as G, waffe_malen as M
    from waffe_form import EXPORT
    W.SEG = SEG
    T, VENT = G.teile()
    T.update(hand_r=W.hand_r(), hand_l=W.hand_l())
    pfad = os.path.join(tempfile.mkdtemp(prefix='waffe_'), 'waffe.jpg')
    o = M.bemale(T, {**G.PIVOT, 'hand_r': (0, 0, 0), 'hand_l': (0, 0, 0)}, pfad, hand=W.ARM)
    for t in [x for l in T.values() for x in l]: bpy.data.objects.remove(t, do_unlink=True)
    kinder = [k for n, k in o.items() if n not in ('blaster', 'hand_r', 'hand_l')] + [leer(n, p) for n, p in G.punkte(VENT).items()]
    bpy.context.view_layer.update()
    for k in kinder: eltern(k, o['blaster'])
    bpy.context.view_layer.update()
    wurzeln = [o['blaster'], o['hand_r'], o['hand_l']]
    if os.environ.get('WAFFE_PRUEF'):
        for h in wurzeln[1:]: eindringen(h, wurzeln[0]); eindringen(wurzeln[0], h)
    bpy.ops.object.select_all(action='DESELECT')
    for w in wurzeln:
        for x in [w, *w.children_recursive]: x.select_set(True)
    aus = {k: v for k, v in EXPORT.items() if 'vertex_color' not in k}
    bpy.ops.export_scene.gltf(filepath=ZIEL, export_image_format='AUTO', **aus)
    saeubere_glb(ZIEL)
    for w in wurzeln: bericht(w)
    print('geschrieben', ZIEL, '%.2f MB' % (os.path.getsize(ZIEL) / 1e6))
    for w in wurzeln:
        if dreiecke_netz(w) > GRENZEN[w.name]:
            raise RuntimeError('%s hat zu viele Dreiecke (Grenze %d)' % (w.name, GRENZEN[w.name]))


if __name__ == '__main__':
    main()
