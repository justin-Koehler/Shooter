"""Kampf-Modelle: Gegner-Roboter, Impulsblaster der Spielerhand und Missionsobjekte -> modelle/kampf.glb

Aufruf (ohne Argumente):  <python-mit-bpy> werkzeuge/blender/kampf.py

Regeln siehe doku/modelle.md: z oben, vorn +x, links +y. Bewegliche Teile sind Kind-Objekte mit Ursprung im Gelenk und
ohne Drehung/Skalierung (nur Verschiebung). Punkte (Mündungen) sind leere Objekte.
Alle Entwürfe sind eigene Formen aus gefasten Platten, Prismen und Drehkörpern.
"""
import os, sys, math, json, re, struct
from collections import defaultdict

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

import bpy, bmesh
from mathutils import Vector, Matrix, Euler
from gemeinsam import leeren, mat, fuege, eltern, dreiecke, exportiere

ZIEL = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'kampf.glb'))
RAD = math.radians


# ------------------------------------------------------------------------------------------------ Helfer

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
    kanten_ = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > RAD(winkel)]
    if kanten_:
        bmesh.ops.bevel(bm, geom=kanten_, offset=fase, offset_type='OFFSET', segments=1, profile=0.5,
                        affect='EDGES', clamp_overlap=True)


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


def prisma(name, profil, breite, material, fase=0.0, ort=(0, 0, 0), ebene='xz', skal=1.0, dreh=(0, 0, 0), versatz=(0, 0), richten=False):
    """Vieleck 'profil' wird quer zur Ebene auf 'breite' ausgezogen (mittig um ort).
    ebene 'xz': Profil (x, z), Breite längs y.  'yz': Profil (y, z), Breite längs x.  'xy': Profil (x, y), Breite längs z.
    'skal' (Zahl oder (a, b)) verkleinert das Profil auf der +Seite um seinen Schwerpunkt, 'versatz' schiebt es dort."""
    if not isinstance(skal, (tuple, list)): skal = (skal, skal)
    n = len(profil)
    ca = sum(p[0] for p in profil) / n; cb = sum(p[1] for p in profil) / n

    def punkt(a, b, t):
        if ebene == 'xz': return (a, t, b)
        if ebene == 'yz': return (t, a, b)
        return (a, b, t)
    bm = bmesh.new()
    u = [bm.verts.new(punkt(a, b, -breite / 2)) for a, b in profil]
    o = [bm.verts.new(punkt(ca + (a - ca) * skal[0] + versatz[0], cb + (b - cb) * skal[1] + versatz[1], breite / 2)) for a, b in profil]
    bm.faces.new(u); bm.faces.new(o)
    for i in range(n):
        k = (i + 1) % n
        bm.faces.new((u[i], u[k], o[k], o[i]))
    if richten:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    _fase(bm, fase)
    return _obj(name, bm, material, ort, dreh)


def profilteil(*a, **k):
    """Wie prisma, richtet aber die Flächen vor dem Fasen aus. (prisma fast eine der beiden Deckflächen nach außen statt nach
    innen – am Fuß ragt das 1–2 cm unter den Boden. Der Läufer bleibt, wie er ist; alle neueren Modelle nehmen profilteil.)"""
    return prisma(*a, richten=True, **k)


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


def drehteil(name, profil, material, ort=(0, 0, 0), ecken=12, achse='z', zu=False, phase=0.0, ohne=()):
    """Drehkörper: Profil aus (Radius, Höhe) um die Achse gedreht. zu=True schließt das Profil zum Ring.
    Offene Enden mit Radius > 0 werden mit einer Fläche geschlossen. achse: 'x', 'y', 'z' oder ein Richtungsvektor.
    'ohne': Felder (Band, Segment), die offen bleiben (Luke)."""
    bm = bmesh.new()
    ringe = []
    for r, h in profil:
        if r <= 1e-9:
            ringe.append([bm.verts.new((0, 0, h))])
        else:
            ringe.append([bm.verts.new((r * math.cos(phase + 2 * math.pi * i / ecken), r * math.sin(phase + 2 * math.pi * i / ecken), h)) for i in range(ecken)])
    paare = list(zip(ringe[:-1], ringe[1:])) + ([(ringe[-1], ringe[0])] if zu else [])
    for band, (a, b) in enumerate(paare):
        for i in range(ecken):
            k = (i + 1) % ecken
            if (band, i) in ohne: continue
            if len(a) == 1 and len(b) == 1: continue
            if len(a) == 1: bm.faces.new((a[0], b[k], b[i]))
            elif len(b) == 1: bm.faces.new((a[i], a[k], b[0]))
            else: bm.faces.new((a[i], a[k], b[k], b[i]))
    if not zu:
        for e in (ringe[0], ringe[-1]):
            if len(e) > 1: bm.faces.new(e)
    o = _obj(name, bm, material)
    if isinstance(achse, str):
        o.rotation_euler = {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (-math.pi / 2, 0, 0)}[achse]
    else:
        o.rotation_mode = 'QUATERNION'
        o.rotation_quaternion = Vector(achse).to_track_quat('Z', 'Y')
    o.location = ort
    return o


def ring(name, p1, p2, ra, ri, material, ecken=12, fase=0.0):
    """Rohrstück (Ring mit Loch) von p1 nach p2."""
    l = (Vector(p2) - Vector(p1)).length
    if fase > 0:
        prof = [(ri, -l / 2), (ra - fase, -l / 2), (ra, -l / 2 + fase), (ra, l / 2 - fase), (ra - fase, l / 2), (ri, l / 2)]
    else:
        prof = [(ri, -l / 2), (ra, -l / 2), (ra, l / 2), (ri, l / 2)]
    return _richte(drehteil(name, prof, material, ecken=ecken, zu=True), p1, p2)


def ball(name, r, ort, material, stufen=2, massstab=(1, 1, 1)):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=stufen, radius=r)
    for v in bm.verts:
        v.co.x *= massstab[0]; v.co.y *= massstab[1]; v.co.z *= massstab[2]
    return _obj(name, bm, material, ort)


def spiegle(o):
    """Spiegelbild eines Teils (oder einer Liste) an der Ebene y = 0."""
    if isinstance(o, (list, tuple)):
        return [spiegle(x) for x in o]
    me = o.data.copy()
    me.transform(o.matrix_basis)
    me.transform(Matrix.Scale(-1, 4, (0, 1, 0)))
    me.flip_normals()
    n = bpy.data.objects.new(o.name, me)
    if 'winkel' in o: n['winkel'] = o['winkel']
    bpy.context.scene.collection.objects.link(n)
    return n


def drehe(objekte, um, winkel):
    """Dreht fertige Teile gemeinsam um den Punkt 'um' (Euler xyz, Bogenmaß)."""
    m = Matrix.Translation(um) @ Euler(winkel).to_matrix().to_4x4() @ Matrix.Translation(-Vector(um))
    for o in objekte:
        o.matrix_basis = m @ o.matrix_basis
    return objekte


def schiebe(objekte, v):
    """Verschiebt fertige Teile gemeinsam."""
    for o in objekte:
        o.matrix_basis = Matrix.Translation(v) @ o.matrix_basis
    return objekte


def um_z(objekte, grad):
    """Dreht fertige Teile um die Hochachse durch den Ursprung."""
    return drehe(objekte, (0, 0, 0), (0, 0, RAD(grad)))


def schale(name, profil, material, w0, w1, teile=1, dicke=0.03):
    """Gewölbte Platte auf einem Drehkörper um z: Profilstück aus (Radius, Höhe), Winkel w0..w1 (Grad) in 'teile' Feldern,
    um 'dicke' von der Fläche abgehoben, ringsum geschlossen (Vorder-, Rückseite und Rand)."""
    n = len(profil)
    nor = []
    for j in range(n):
        a, b = profil[max(j - 1, 0)], profil[min(j + 1, n - 1)]
        d = Vector((b[0] - a[0], b[1] - a[1])).normalized()
        nor.append((d.y, -d.x))                    # zeigt nach außen, wenn das Profil von unten nach oben läuft
    bm = bmesh.new()
    lagen = []
    for t in (dicke, -0.01):
        lage = []
        for j, (r, h) in enumerate(profil):
            rr, hh = r + nor[j][0] * t, h + nor[j][1] * t
            lage.append([bm.verts.new((rr * math.cos(RAD(w0 + (w1 - w0) * i / teile)), rr * math.sin(RAD(w0 + (w1 - w0) * i / teile)), hh)) for i in range(teile + 1)])
        lagen.append(lage)
    A, I = lagen
    for j in range(n - 1):
        for i in range(teile):
            bm.faces.new((A[j][i], A[j][i + 1], A[j + 1][i + 1], A[j + 1][i]))
            bm.faces.new((I[j][i + 1], I[j][i], I[j + 1][i], I[j + 1][i + 1]))
        bm.faces.new((A[j][0], A[j + 1][0], I[j + 1][0], I[j][0]))
        bm.faces.new((A[j + 1][teile], A[j][teile], I[j][teile], I[j + 1][teile]))
    for i in range(teile):
        bm.faces.new((A[0][i + 1], A[0][i], I[0][i], I[0][i + 1]))
        bm.faces.new((A[n - 1][i], A[n - 1][i + 1], I[n - 1][i + 1], I[n - 1][i]))
    return _obj(name, bm, material)


def roh(name, punkte, flaechen, material, zu=None):
    """Netz aus Punkten und Flächen (Punktnummern) ohne Ausrichten. Mit 'zu' zeigen alle Flächen zu diesem Punkt hin
    (Innenwände, die man durch eine Öffnung sieht)."""
    bm = bmesh.new()
    v = [bm.verts.new(q) for q in punkte]
    for f in flaechen:
        fl = bm.faces.new([v[i] for i in f])
        if zu is not None:
            fl.normal_update()
            if fl.normal.dot(Vector(zu) - fl.calc_center_median()) < 0:
                fl.normal_flip()
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    me.materials.append(material)
    return o


def kanten(o, winkel=35):
    """Weiche Schattierung, Kanten ab 'winkel' Grad bleiben hart (ohne Modifikator, direkt im Netz).
    Wird je Teil vor dem Zusammenfügen gesetzt; mit weich(teil) bekommt ein Teil einen eigenen Winkel."""
    me = o.data
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.set_sharp_from_angle(angle=RAD(o.get('winkel', winkel)))
    me.update()
    return o


def weich(o, winkel=62):
    """Dieses Teil rundlich schattieren (z. B. Finger, Kugeln mit wenigen Flächen)."""
    o['winkel'] = winkel
    return o


def verbinde(name, teile, ursprung=(0, 0, 0)):
    for t in teile:
        kanten(t)
    if os.environ.get('KAMPF_TEILE'):
        z = defaultdict(int)
        for t in teile:
            z[t.name.split('.')[0]] += sum(len(p.vertices) - 2 for p in t.data.polygons)
        print('  %-12s %5d  ' % (name, sum(z.values())) + ' '.join('%s:%d' % kv for kv in sorted(z.items(), key=lambda kv: -kv[1])))
    return fuege(name, teile, ursprung)


def schneide_boden(o, z=0.0):
    """Schneidet alles unterhalb von z ab (für eingeschlagene Teile) und schließt nichts – die Unterseite sieht man nicht."""
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1), clear_inner=True)
    bm.to_mesh(o.data); bm.free()
    return o


def leer(name, ort):
    e = bpy.data.objects.new(name, None)
    e.empty_display_type = 'PLAIN_AXES'; e.empty_display_size = 0.05
    e.location = ort
    bpy.context.scene.collection.objects.link(e)
    return e


def einzeln(name, teile, ursprung=(0, 0, 0)):
    """Ein Netz ohne Kinder."""
    o = verbinde(name, teile, ursprung)
    o.data.name = 'netz_' + name
    return o


def baue(name, teile, gelenk, baum, punkte=None):
    """Setzt ein Gliedermodell zusammen.
    teile:  {teilname: [objekte]} (der Schlüssel 'name' ist die Wurzel),  gelenk: {teilname: (x, y, z)} in Weltkoordinaten,
    baum:   {kind: mutter},  punkte: {leername: (ort, mutter)}"""
    fertig = {}
    for t, liste in teile.items():
        fertig[t] = verbinde(t, liste, gelenk.get(t, (0, 0, 0)))
    for t, o in fertig.items():
        o.data.name = 'netz_%s_%s' % (name, t) if t != name else 'netz_%s' % name
    for kind, mutter in baum.items():
        bpy.context.view_layer.update()
        eltern(fertig[kind], fertig[mutter])
    for n, (ort, mutter) in (punkte or {}).items():
        e = leer(n, ort)
        bpy.context.view_layer.update()
        eltern(e, fertig[mutter])
    bpy.context.view_layer.update()
    return fertig[name]


def masse(o):
    """Gesamtmaße samt Kindern (Weltkoordinaten): (min, max)."""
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
    global P1, P2, P3, PR, ME, MD, CH, GU, AUGE, SCHUB, KERN, KERN2, ROT, BLAU, GRUEN, ZBLAU, WAFFE
    global P0, GIFT, ORANGE, AUGE2, KERN3, SENDER, WARN, KAPSEL, KAPSEL2, HEIL, ZELLE, RUSS, BETON, WEISS
    global GRAU1, GRAU2, GELB, SCHWARZ, MESSING, BAUGELB, BAUGELB2, KRATZER, LEUCHTE, MESSGELB
    P1 = mat('panzer', '2a2d33')      # dunkle Panzerung
    P2 = mat('panzer', '3a3f47')      # hellere Platten
    P3 = mat('panzer', '4b515b')      # Kanten, Deckplatten
    PR = mat('panzer', '8a1818')      # rote Akzente
    ME = mat('metall', '5c6068')      # Gelenke
    MD = mat('metall', '1d1f24')      # Rohre, Läufe
    CH = mat('chrom', '9aa0a8')       # Kolben
    GU = mat('gummi', '141518')
    AUGE = mat('lichtauge', 'ff3020')
    SCHUB = mat('lichtschub', 'ff6020')
    KERN = mat('lichtkern', 'ff4030')
    KERN2 = mat('lichtkern', 'ff5020')
    ROT = mat('lichtrot', 'ff2020')
    BLAU = mat('lichtblau', '40a0ff')
    GRUEN = mat('lichtgruen', '40ff70')
    ZBLAU = mat('lichtblau', '40c0ff')
    WAFFE = mat('lichtwaffe', '40d0ff')
    # Stahllegion (Brecher, Koloss) und Missionsobjekte
    P0 = mat('panzer', '1f2227')      # sehr dunkles Gunmetal
    GIFT = mat('panzer', 'b6d21c')    # giftiges Gelbgrün
    ORANGE = mat('panzer', 'e2701a')  # Warn-Orange
    AUGE2 = mat('lichtauge', 'ff2a1a')
    KERN3 = mat('lichtkern', 'ff7a1a')
    SENDER = mat('lichtsender', 'ff7a1a')
    WARN = mat('lichtsender', 'ff2a1a')
    KAPSEL = mat('lichtkapsel', 'ff7a1a')
    KAPSEL2 = mat('lichtkapsel', 'a8440e')   # schwächerer Schein an den Kammerwänden
    HEIL = mat('lichtheil', '3dff8a')
    ZELLE = mat('lichtzelle', '3fd0ff')
    RUSS = mat('matt', '2b1e17')      # Brandspuren
    BETON = mat('matt', '77777a')
    WEISS = mat('matt', 'e4e8e2')
    # the city's work crews (player's table): fire service grey with warning stripes, survey, demolition yellow
    GRAU1 = mat('panzer', '7d848b')   # fire crew housing, darker
    GRAU2 = mat('panzer', 'aab0b6')   # fire crew housing, lighter
    GELB = mat('panzer', 'f2c21a')    # warning stripes
    SCHWARZ = mat('panzer', '16171a')
    MESSING = mat('metall', 'b8892e') # hose nozzle
    BAUGELB = mat('panzer', 'e3a90f') # demolition yellow
    BAUGELB2 = mat('panzer', 'b9860c')
    KRATZER = mat('matt', '6b5a3a')   # scratches
    LEUCHTE = mat('lichtsender', 'ff8a14')   # orange beacon
    MESSGELB = mat('panzer', 'e8b623')       # survey head


# ------------------------------------------------------------------------------------------------ Späher-Drohne

def spaeher():
    """Survey and traffic watch: a flying disc the size of a manhole cover, a surveying head hanging below,
    three small rotors, one red eye that measures you with a red beam."""
    T = defaultdict(list)
    R = T['spaeher']
    # the disc: flat, ribbed on top like a manhole cover, orange rim
    R.append(drehteil('scheibe', [(0, -0.035), (0.29, -0.035), (0.325, -0.012), (0.325, 0.018), (0.30, 0.036), (0.10, 0.05), (0, 0.052)], GRAU2, ecken=24))
    R.append(drehteil('rand', [(0.326, -0.008), (0.338, -0.004), (0.338, 0.014), (0.326, 0.018)], ORANGE, ecken=24, zu=True))
    for k in range(8):
        w = 2 * math.pi * k / 8
        R.append(kasten('rippe', (0.20, 0.016, 0.012), (math.cos(w) * 0.19, math.sin(w) * 0.19, 0.046), GRAU1, dreh=(0, 0, w)))
    R.append(drehteil('nabe', [(0, 0.05), (0.075, 0.05), (0.07, 0.066), (0, 0.07)], GRAU1, ecken=12))
    R.append(drehteil('bauch', [(0, -0.075), (0.09, -0.07), (0.12, -0.035), (0, -0.035)], GRAU1, ecken=12))
    R.append(stab('antenne', (-0.05, 0.03, 0.06), (-0.07, 0.04, 0.18), 0.005, MD, 5, r2=0.002))
    # rotor arms
    ROT_ORT = {'rotor_l': (math.cos(RAD(60)) * 0.43, math.sin(RAD(60)) * 0.43), 'rotor_r': (math.cos(RAD(-60)) * 0.43, math.sin(RAD(-60)) * 0.43), 'rotor_h': (-0.43, 0.0)}
    for n, (x, y) in ROT_ORT.items():
        R.append(stab('arm', (x * 0.7, y * 0.7, 0.0), (x, y, 0.0), 0.016, MD, 6))
        R.append(drehteil('gondel', [(0, -0.03), (0.035, -0.03), (0.035, 0.02), (0, 0.03)], GRAU1, (x, y, 0), 8))
        r = T[n]
        r.append(stab('welle', (x, y, 0.02), (x, y, 0.05), 0.01, ME, 6))
        for k in range(3):
            w = 2 * math.pi * k / 3
            r.append(kasten('blatt', (0.08, 0.022, 0.005), (x + math.cos(w) * 0.045, y + math.sin(w) * 0.045, 0.05), MD, dreh=(RAD(14), 0, w)))
    # surveying head under the disc (the eye): a yellow instrument with a telescope and the red lens in front
    A = T['auge']
    A.append(stab('haenger', (0.04, 0, -0.07), (0.04, 0, -0.13), 0.014, MD, 6))
    A.append(kasten('messkopf', (0.10, 0.085, 0.075), (0.04, 0, -0.165), MESSGELB, 0.01))
    A.append(stab('fernrohr', (0.0, 0, -0.165), (0.135, 0, -0.165), 0.024, GRAU1, 10))
    A.append(drehteil('linse', [(0, 0.0), (0.02, 0.0), (0.017, 0.012), (0, 0.016)], AUGE, (0.135, 0, -0.165), 10, 'x'))
    A.append(kasten('libelle', (0.04, 0.02, 0.012), (0.04, 0, -0.122), GRUEN))
    gel = {'auge': (0.04, 0, -0.07), 'rotor_l': ROT_ORT['rotor_l'] + (0.03,), 'rotor_r': ROT_ORT['rotor_r'] + (0.03,), 'rotor_h': ROT_ORT['rotor_h'] + (0.03,)}
    baum = {'auge': 'spaeher', 'rotor_l': 'spaeher', 'rotor_r': 'spaeher', 'rotor_h': 'spaeher'}
    return baue('spaeher', T, gel, baum, {'muendung': ((0.152, 0, -0.165), 'spaeher')})


# ------------------------------------------------------------------------------------------------ Zweibeiner

def paar(o):
    """Teil und sein Spiegelbild."""
    return [o, spiegle(o)] if not isinstance(o, list) else o + spiegle(o)


def beidseits(T, links):
    """links: {teil_l: [objekte]} – trägt die Teile links ein und gespiegelt als teil_r."""
    for n, liste in links.items():
        T[n] += liste
        T[n[:-2] + '_r'] += spiegle(liste)


def gelenke(g):
    """Ergänzt zu jedem Gelenk '…_l' das gespiegelte '…_r'."""
    out = dict(g)
    for n, (x, y, z) in g.items():
        if n.endswith('_l'):
            out[n[:-2] + '_r'] = (x, -y, z)
    return out


def glieder(w):
    return {'rumpf': w, 'bein_l': w, 'bein_r': w, 'kopf': 'rumpf', 'arm_l': 'rumpf', 'arm_r': 'rumpf',
            'unterarm_l': 'arm_l', 'unterarm_r': 'arm_r', 'schenkel_l': 'bein_l', 'schenkel_r': 'bein_r'}


def auf_schraege(p1, p2, dicke, raus=0.0):
    """Mitte und Drehung (um y) für eine Platte, die auf der Profilkante p1->p2 (x, z) liegt; 'raus' = Überstand nach außen."""
    dx, dz = p2[0] - p1[0], p2[1] - p1[1]
    l = math.hypot(dx, dz)
    nx, nz = dz / l, -dx / l                      # Normale (rechts der Laufrichtung)
    if nx < 0: nx, nz = -nx, -nz                  # zeigt nach vorn
    mx, mz = (p1[0] + p2[0]) / 2 + nx * (raus - dicke / 2), (p1[1] + p2[1]) / 2 + nz * (raus - dicke / 2)
    return (mx, mz), -math.atan2(nz, nx), l


def laeufer():
    """Clearance crew of the fire service, 1.9 m: slim, smooth helmet without a face and one horizontal light band,
    grey housing with warning stripes on shoulders and shins, a hose nozzle built into the right forearm."""
    P1, P2, PR = GRAU1, GRAU2, GELB
    T = defaultdict(list)
    HY, SY = 0.15, 0.31
    G = gelenke({'rumpf': (0, 0, 1.03), 'bein_l': (0, HY, 0.94), 'schenkel_l': (0, HY, 0.50), 'kopf': (0, 0, 1.62),
                 'arm_l': (0, SY, 1.50), 'unterarm_l': (0, 0.335, 1.18)})
    # --- Becken
    B = T['laeufer']
    B.append(prisma('becken', [(-0.05, 0.85), (0.05, 0.85), (0.09, 0.93), (0.09, 1.0), (0.06, 1.04), (-0.06, 1.04), (-0.09, 1.0), (-0.09, 0.93)], 0.17, P1, 0.015, ebene='yz'))
    B.append(stab('achse', (0, -0.11, 0.94), (0, 0.11, 0.94), 0.045, ME, 8))
    B.append(kasten('schurz', (0.035, 0.085, 0.16), (0.10, 0, 0.93), PR, 0.01, dreh=(0, RAD(8), 0), unten=(1, 0.55)))
    B.append(kasten('heck', (0.035, 0.10, 0.12), (-0.10, 0, 0.95), P2, 0.01, unten=(1, 0.6)))
    B.append(weich(ball('taille', 0.066, (0, 0, 1.03), ME, 2)))
    # --- Bein links
    L = defaultdict(list)
    y = HY + 0.005
    L['bein_l'] += [
        stab('huefte', (0, 0.10, 0.94), (0, 0.215, 0.94), 0.075, P2, 10, fase=0.012),
        kasten('schenkel', (0.14, 0.115, 0.36), (0.0, y, 0.73), P1, 0.018, unten=(0.78, 0.85)),
        kasten('platte', (0.035, 0.095, 0.25), (0.072, y, 0.75), P2, 0.01, unten=(1, 0.75), dreh=(0, RAD(-4), 0)),
        kasten('streif', (0.07, 0.012, 0.16), (0, 0.213, 0.77), PR, 0.004),
        stab('knie', (0, 0.09, 0.50), (0, 0.22, 0.50), 0.052, ME, 10, fase=0.008),
    ]
    schien = [(0.075, 0.47), (0.09, 0.40), (0.055, 0.15), (-0.045, 0.15), (-0.085, 0.36), (-0.06, 0.47)]
    (mx, mz), w, l = auf_schraege(schien[1], schien[2], 0.02, 0.008)
    L['schenkel_l'] += [
        prisma('schiene', schien, 0.105, P1, 0.015, ort=(0, y, 0)),
        prisma('knieschutz', [(0.07, 0.42), (0.115, 0.47), (0.11, 0.585), (0.078, 0.55)], 0.09, P2, 0.01, ort=(0, y, 0)),
        kasten('streif', (0.02, 0.05, 0.17), (mx, y, mz), PR, 0.005, dreh=(0, w, 0)),
        kasten('schwarzstreif', (0.022, 0.052, 0.045), (mx + 0.002, y, mz), SCHWARZ, dreh=(0, w, 0)),
        stab('kolben', (-0.068, y, 0.44), (-0.047, y, 0.17), 0.014, CH, 6),
        stab('knoechel', (0, 0.095, 0.115), (0, 0.215, 0.115), 0.042, ME, 8),
        prisma('fuss', [(-0.10, 0.0), (0.19, 0.0), (0.215, 0.03), (0.12, 0.095), (-0.06, 0.095), (-0.115, 0.05)], 0.125, P2, 0.012, ort=(0, y, 0)),
        prisma('zehe', [(0.14, 0.0), (0.235, 0.0), (0.245, 0.028), (0.17, 0.075)], 0.085, P1, 0.008, ort=(0, y, 0)),
        kasten('ferse', (0.05, 0.07, 0.11), (-0.085, y, 0.11), P1, 0.008, dreh=(0, RAD(-18), 0)),
    ]
    # --- Arm links (Oberarm)
    schulter = [kasten('schulter', (0.21, 0.16, 0.15), (0, 0.355, 1.535), P2, 0.02, oben=(0.7, 0.6)),
                kasten('schulterstreif', (0.15, 0.10, 0.02), (0, 0.355, 1.612), PR, 0.006),
                kasten('schulterschwarz', (0.04, 0.102, 0.022), (0, 0.355, 1.613), SCHWARZ)]
    drehe(schulter, (0, 0.33, 1.52), (RAD(-18), 0, 0))
    L['arm_l'] += schulter + [
        kasten('oberarm', (0.095, 0.09, 0.27), (0, 0.335, 1.335), P1, 0.014, unten=0.85),
        stab('ellbogen', (0, 0.28, 1.18), (0, 0.39, 1.18), 0.046, ME, 8, fase=0.006),
    ]
    beidseits(T, L)
    # --- Unterarm links: Hand mit Greifklaue
    T['unterarm_l'] += [
        kasten('unterarm', (0.105, 0.095, 0.27), (0.005, 0.335, 1.02), P1, 0.014, oben=0.8),
        kasten('schiene', (0.085, 0.02, 0.20), (0.005, 0.388, 1.0), P2, 0.006),
        stab('handgelenk', (0.005, 0.335, 0.90), (0.005, 0.335, 0.855), 0.034, ME, 8),
        kasten('hand', (0.075, 0.05, 0.085), (0.005, 0.335, 0.825), P2, 0.01),
        kasten('finger', (0.028, 0.018, 0.095), (0.02, 0.320, 0.745), ME, 0.005, unten=0.6),
        kasten('finger', (0.028, 0.018, 0.095), (0.02, 0.350, 0.745), ME, 0.005, unten=0.6),
        kasten('daumen', (0.02, 0.02, 0.07), (0.05, 0.335, 0.785), ME, 0.005, dreh=(0, RAD(-25), 0), unten=0.6),
    ]
    # --- Unterarm rechts: Kanone
    yr = -0.335
    T['unterarm_r'] += [
        kasten('gehaeuse', (0.13, 0.11, 0.25), (0.01, yr, 1.035), P2, 0.016, oben=0.8),
        kasten('streif', (0.02, 0.07, 0.15), (0.078, yr, 1.03), PR, 0.005),
        kasten('schiene', (0.10, 0.02, 0.18), (0.01, yr - 0.058, 1.03), P1, 0.006),
        stab('zelle', (-0.068, yr, 0.93), (-0.068, yr, 1.10), 0.024, CH, 8, fase=0.005),
        stab('rohr', (0.01, yr, 0.92), (0.01, yr, 0.75), 0.03, MESSING, 10),
        ring('kupplung', (0.01, yr, 0.93), (0.01, yr, 0.875), 0.05, 0.028, MESSING, 10, fase=0.006),
        drehteil('duese', [(0.036, 0.765), (0.026, 0.71), (0.019, 0.68), (0.011, 0.68)], MESSING, (0.01, yr, 0), 10),
        kasten('hebel', (0.012, 0.014, 0.10), (0.058, yr, 0.86), MD, dreh=(0, RAD(-22), 0)),
        stab('griff', (0.078, yr, 0.82), (0.078, yr, 0.80), 0.014, GU, 6),
    ]
    # --- Rumpf
    R = T['rumpf']
    R.append(drehteil('bauch', [(0, 1.03), (0.08, 1.04), (0.08, 1.075), (0.066, 1.085), (0.066, 1.10), (0.088, 1.11), (0.088, 1.15), (0, 1.16)], ME, ecken=10))
    R.append(prisma('brust', [(-0.10, 1.14), (0.10, 1.14), (0.25, 1.44), (0.23, 1.55), (0.10, 1.59), (-0.10, 1.59), (-0.23, 1.55), (-0.25, 1.44)], 0.22, P1, 0.02, ort=(-0.01, 0, 0), ebene='yz'))
    R.append(prisma('brustplatte', [(-0.08, 1.20), (0.08, 1.20), (0.21, 1.44), (0.19, 1.53), (-0.19, 1.53), (-0.21, 1.44)], 0.08, P2, 0.012, ort=(0.125, 0, 0), ebene='yz', skal=0.62))
    R.append(drehteil('kernfassung', [(0.036, 0), (0.058, 0), (0.058, 0.02), (0.046, 0.032), (0.036, 0.032)], ME, (0.15, 0, 1.40), 6, 'x', zu=True))
    R.append(drehteil('kern', [(0, 0), (0.04, 0), (0.036, 0.03), (0, 0.04)], KERN, (0.15, 0, 1.40), 6, 'x'))
    R.append(stab('schulterachse', (0, -0.30, 1.50), (0, 0.30, 1.50), 0.045, ME, 8))
    R.append(kasten('kragen', (0.17, 0.21, 0.055), (-0.01, 0, 1.60), P2, 0.012, oben=0.7))
    R.append(stab('hals', (0, 0, 1.60), (0, 0, 1.67), 0.04, ME, 8))
    R.append(kasten('tornister', (0.11, 0.24, 0.28), (-0.165, 0, 1.40), P2, 0.016, oben=(1, 0.8), unten=(0.7, 0.6)))
    R.append(kasten('rueckenstreif', (0.02, 0.24, 0.05), (-0.222, 0, 1.47), PR, 0.004))
    # --- Head: a smooth helmet without a face, one horizontal light band all round
    K = T['kopf']
    K.append(drehteil('helm', [(0, 1.645), (0.092, 1.648), (0.111, 1.69), (0.115, 1.75), (0.104, 1.805), (0.074, 1.84), (0.03, 1.856), (0, 1.858)], P2, (0.01, 0, 0), 16))
    K.append(drehteil('lichtband', [(0.112, 1.722), (0.121, 1.727), (0.121, 1.752), (0.112, 1.757)], AUGE, (0.01, 0, 0), 16, zu=True))
    K.append(drehteil('kinnring', [(0.07, 1.64), (0.095, 1.645), (0.095, 1.665), (0.07, 1.67)], GU, (0.01, 0, 0), 12, zu=True))
    return baue('laeufer', T, G, glieder('laeufer'), {'muendung': ((0.01, yr, 0.68), 'unterarm_r')})


# ------------------------------------------------------------------------------------------------ Brecher

def brecher():
    """Demolition and building, 2.5 m: twice as wide as a Walker, short thick legs, one arm a demolition hammer,
    the other a gripping claw. Construction yellow, scratched, an orange rotating beacon on top."""
    P1, P2, ORANGE = BAUGELB, BAUGELB2, SCHWARZ
    T = defaultdict(list)
    HY = 0.30
    G = gelenke({'rumpf': (0, 0, 1.12), 'bein_l': (0, HY, 1.00), 'schenkel_l': (0, HY, 0.52), 'kopf': (0.08, 0, 2.12),
                 'arm_l': (0, 0.74, 1.90), 'unterarm_l': (0, 0.80, 1.36)})
    # --- Becken
    B = T['brecher']
    B.append(profilteil('becken', [(-0.10, 0.84), (0.10, 0.84), (0.15, 0.96), (0.15, 1.08), (0.11, 1.16), (-0.11, 1.16), (-0.15, 1.08), (-0.15, 0.96)], 0.42, P1, 0.03, ebene='yz'))
    B.append(stab('achse', (0, -0.26, 1.00), (0, 0.26, 1.00), 0.10, ME, 8))
    B.append(kasten('schurz', (0.07, 0.24, 0.34), (0.235, 0, 0.97), ORANGE, 0.02, dreh=(0, RAD(8), 0), unten=(1, 0.5)))
    B.append(kasten('heck', (0.07, 0.26, 0.26), (-0.235, 0, 1.0), P2, 0.02, unten=(1, 0.6)))
    B.append(weich(ball('taille', 0.15, (0, 0, 1.12), ME, 2)))
    # --- Bein links
    L = defaultdict(list)
    y = HY + 0.01
    L['bein_l'] += [
        stab('huefte', (0, 0.16, 1.00), (0, 0.47, 1.00), 0.165, P2, 10, fase=0.025),
        kasten('schenkel', (0.30, 0.27, 0.42), (0.0, y, 0.76), P1, 0.035, unten=(0.8, 0.88)),
        kasten('platte', (0.07, 0.22, 0.32), (0.155, y, 0.78), P2, 0.02, unten=(1, 0.75), dreh=(0, RAD(-4), 0)),
        kasten('streif', (0.15, 0.022, 0.20), (0, 0.452, 0.77), ORANGE, 0.006),
        stab('knie', (0, 0.17, 0.52), (0, 0.45, 0.52), 0.115, ME, 10, fase=0.015),
    ]
    schien = [(0.15, 0.49), (0.19, 0.39), (0.13, 0.17), (-0.11, 0.17), (-0.18, 0.37), (-0.13, 0.49)]
    (mx, mz), w, l = auf_schraege(schien[1], schien[2], 0.03, 0.012)
    L['schenkel_l'] += [
        profilteil('schiene', schien, 0.25, P1, 0.03, ort=(0, y, 0)),
        profilteil('knieschutz', [(0.14, 0.41), (0.235, 0.48), (0.225, 0.68), (0.155, 0.60)], 0.22, P2, 0.02, ort=(0, y, 0)),
        kasten('streif', (0.03, 0.12, 0.17), (mx, y, mz), ORANGE, 0.008, dreh=(0, w, 0)),
        stab('kolben', (-0.15, y, 0.45), (-0.115, y, 0.19), 0.03, CH, 6),
        stab('knoechel', (0, 0.18, 0.135), (0, 0.44, 0.135), 0.085, ME, 8),
        profilteil('fuss', [(-0.20, 0.0), (0.30, 0.0), (0.34, 0.045), (0.20, 0.16), (-0.10, 0.16), (-0.225, 0.075)], 0.31, P2, 0.022, ort=(0, y, 0)),
        profilteil('zehe', [(0.24, 0.0), (0.42, 0.0), (0.44, 0.04), (0.30, 0.125)], 0.115, P1, 0.015, ort=(0, y - 0.075, 0)),
        profilteil('zehe', [(0.24, 0.0), (0.42, 0.0), (0.44, 0.04), (0.30, 0.125)], 0.115, P1, 0.015, ort=(0, y + 0.075, 0)),
        profilteil('ferse', [(-0.16, 0.0), (-0.27, 0.0), (-0.29, 0.05), (-0.19, 0.20), (-0.12, 0.20)], 0.16, P1, 0.015, ort=(0, y, 0)),
    ]
    # --- Arm links: Schulterpanzer aus zwei Lagen, Oberarm
    schulter = [kasten('schulter', (0.66, 0.50, 0.40), (0, 0.86, 2.04), P2, 0.05, oben=(0.62, 0.5)),
                kasten('schulterstreif', (0.36, 0.20, 0.03), (0, 0.86, 2.25), ORANGE, 0.01),
                kasten('lamelle', (0.54, 0.09, 0.34), (0, 1.12, 1.80), P1, 0.025, unten=(0.8, 1), dreh=(RAD(8), 0, 0)),
                kasten('niete', (0.70, 0.10, 0.07), (0, 0.70, 1.90), P3, 0.02)]
    drehe(schulter, (0, 0.74, 1.95), (RAD(-16), 0, 0))
    L['arm_l'] += schulter + [
        stab('schulterkugel', (0, 0.60, 1.90), (0, 0.90, 1.90), 0.17, ME, 10, fase=0.02),
        kasten('oberarm', (0.25, 0.24, 0.44), (0, 0.79, 1.62), P1, 0.035, unten=0.88),
        stab('ellbogen', (0, 0.655, 1.36), (0, 0.945, 1.36), 0.12, ME, 10, fase=0.015),
    ]
    beidseits(T, L)
    # --- left forearm: gripping claw
    ya = 0.80
    U = T['unterarm_l']
    U += [
        kasten('unterarm', (0.31, 0.30, 0.42), (0.01, ya, 1.10), P1, 0.035, oben=0.72),
        stab('zylinder', (-0.17, ya, 1.28), (-0.17, ya, 0.86), 0.045, CH, 8),
        kasten('drehkranz', (0.34, 0.34, 0.10), (0.02, ya, 0.86), ME, 0.02),
    ]
    for s_, n in ((1, 'backe_a'), (-1, 'backe_b')):
        backe = [(0.0, 0.84), (0.10 * s_, 0.80), (0.22 * s_, 0.62), (0.20 * s_, 0.48), (0.13 * s_, 0.50), (0.12 * s_, 0.62), (0.0, 0.76)]
        U.append(prisma(n, [(x + 0.02, z) for x, z in backe], 0.09, MD, 0.012, ort=(0, ya, 0)))
        U.append(kasten('zahn', (0.05, 0.10, 0.06), (0.02 + 0.17 * s_, ya, 0.50), ME, 0.008))
    # --- right forearm: demolition hammer (hydraulic breaker)
    yr = -0.80
    T['unterarm_r'] += [
        kasten('unterarm', (0.31, 0.30, 0.42), (0.01, yr, 1.10), P1, 0.035, oben=0.72),
        kasten('hammerkasten', (0.30, 0.28, 0.46), (0.02, yr, 0.74), P2, 0.03, unten=(0.8, 0.8)),
        kasten('warnstreif', (0.31, 0.29, 0.05), (0.02, yr, 0.86), SCHWARZ),
        stab('schlauch', (-0.16, yr, 1.25), (-0.16, yr, 0.70), 0.03, GU, 6),
        ring('fuehrung', (0.02, yr, 0.52), (0.02, yr, 0.44), 0.10, 0.06, ME, 10, fase=0.01),
        stab('meissel', (0.02, yr, 0.50), (0.02, yr, 0.12), 0.05, MD, 10, r2=0.014),
    ]
    # --- Rumpf
    R = T['rumpf']
    R.append(drehteil('bauch', [(0, 1.12), (0.18, 1.13), (0.18, 1.19), (0.15, 1.20), (0.15, 1.23), (0.20, 1.24), (0.20, 1.31), (0, 1.32)], ME, ecken=10))
    R.append(profilteil('brust', [(-0.26, 1.28), (0.26, 1.28), (0.56, 1.74), (0.56, 2.00), (0.40, 2.14), (-0.40, 2.14), (-0.56, 2.00), (-0.56, 1.74)], 0.56, P1, 0.04, ort=(-0.02, 0, 0), ebene='yz'))
    R.append(profilteil('brustplatte', [(-0.20, 1.36), (0.20, 1.36), (0.48, 1.76), (0.46, 2.04), (-0.46, 2.04), (-0.48, 1.76)], 0.20, P2, 0.025, ort=(0.34, 0, 0), ebene='yz', skal=0.62))
    for i in range(4):
        R.append(kasten('schlitz', (0.03, 0.04, 0.24), (0.438, -0.105 + i * 0.07, 1.74), MD))
    R.append(kasten('riegel', (0.03, 0.40, 0.045), (0.44, 0, 1.895), P3, 0.008))
    for (y_, z_, w_) in ((0.18, 1.62, 25), (-0.22, 1.85, -35), (0.05, 1.98, 60), (-0.1, 1.5, 10)):
        R.append(kasten('kratzer', (0.012, 0.16, 0.014), (0.48 - abs(y_) * 0.25, y_, z_), KRATZER, dreh=(RAD(w_), 0, 0)))
    R.append(stab('schulterachse', (0, -0.62, 1.90), (0, 0.62, 1.90), 0.11, ME, 8))
    R += paar(kasten('kragen', (0.36, 0.12, 0.22), (-0.03, 0.27, 2.20), P2, 0.03, oben=(0.75, 0.6)))
    R.append(kasten('nacken', (0.13, 0.60, 0.25), (-0.215, 0, 2.21), P2, 0.03, oben=(0.7, 0.85)))
    R.append(stab('hals', (0.08, 0, 2.10), (0.08, 0, 2.17), 0.085, ME, 8))
    R += paar(kasten('rippe', (0.26, 0.03, 0.10), (0.02, 0.44, 1.55), ORANGE, 0.008, dreh=(RAD(-33), 0, 0)))
    # Rückenaggregat mit Abluft
    R.append(kasten('aggregat', (0.30, 0.66, 0.64), (-0.43, 0, 1.80), P2, 0.04, oben=(0.9, 0.85), unten=(0.7, 0.7)))
    for i in range(4):
        R.append(kasten('kuehlrippe', (0.045, 0.42, 0.035), (-0.585, 0, 1.63 + i * 0.075), MD))
    R.append(kasten('aggregatstreif', (0.03, 0.30, 0.05), (-0.582, 0, 1.97), ORANGE, 0.008))
    for s in (1, -1):
        a, b = Vector((-0.46, 0.21 * s, 2.02)), Vector((-0.60, 0.25 * s, 2.44))
        r = (b - a).normalized()
        R.append(stab('abluft', a, b, 0.075, MD, 8))
        R.append(ring('abluftkragen', b - r * 0.10, b + r * 0.03, 0.098, 0.062, P1, 8, fase=0.012))
        R.append(drehteil('glut', [(0, 0), (0.062, 0), (0, 0.004)], SCHUB, b + r * 0.006, 8, tuple(r)))
    # --- Kopf: flacher Keil, tief zwischen den Kragenplatten, Sehschlitz
    K = T['kopf']
    kopf = [(-0.11, 2.15), (-0.11, 2.28), (0.0, 2.335), (0.15, 2.295), (0.215, 2.205), (0.19, 2.15)]
    K.append(profilteil('kopf', kopf, 0.25, P1, 0.022))
    (mx, mz), w, l = auf_schraege(kopf[3], kopf[4], 0.02, 0.007)
    K.append(kasten('visier', (0.02, 0.21, 0.034), (mx, 0, mz), AUGE2, 0.004, dreh=(0, w, 0)))
    K.append(kasten('braue', (0.13, 0.27, 0.035), (0.105, 0, 2.325), P2, 0.01, dreh=(0, RAD(15), 0), oben=(0.8, 0.85)))
    K.append(kasten('kinn', (0.08, 0.21, 0.07), (0.18, 0, 2.165), P2, 0.012))
    K.append(stab('ohren', (-0.02, -0.14, 2.22), (-0.02, 0.14, 2.22), 0.045, ME, 8, fase=0.008))
    # orange rotating beacon on top
    K.append(drehteil('leuchtsockel', [(0, 2.32), (0.075, 2.32), (0.075, 2.35), (0, 2.35)], MD, (0.0, 0, 0), 10))
    K.append(drehteil('leuchte', [(0, 2.35), (0.06, 2.35), (0.06, 2.42), (0.04, 2.45), (0, 2.46)], LEUCHTE, (0.0, 0, 0), 10))
    return baue('brecher', T, G, glieder('brecher'))


# ------------------------------------------------------------------------------------------------ Koloss

def koloss():
    """Endgegner, 5,5 m: Reaktorkern in der Brust (Schwachstelle), Raketenkästen auf den Schultern, rechts Kanone, links Klaue."""
    T = defaultdict(list)
    HY = 0.64
    G = gelenke({'rumpf': (0, 0, 2.55), 'bein_l': (0, HY, 2.30), 'schenkel_l': (0, HY, 1.20), 'kopf': (0.16, 0, 4.66),
                 'arm_l': (0, 1.42, 4.15), 'unterarm_l': (0, 1.58, 3.00), 'rakete_l': (0.05, 0.86, 4.90)})
    G['kern'] = (0.90, 0, 3.74)
    # --- Becken
    B = T['koloss']
    B.append(profilteil('becken', [(-0.22, 1.92), (0.22, 1.92), (0.32, 2.18), (0.32, 2.46), (0.24, 2.62), (-0.24, 2.62), (-0.32, 2.46), (-0.32, 2.18)], 0.92, P1, 0.06, ebene='yz'))
    B.append(stab('achse', (0, -0.56, 2.30), (0, 0.56, 2.30), 0.22, ME, 10))
    B.append(kasten('schurz', (0.14, 0.52, 0.78), (0.51, 0, 2.20), P2, 0.04, dreh=(0, RAD(8), 0), unten=(1, 0.5)))
    B.append(kasten('schurzstreif', (0.04, 0.16, 0.56), (0.585, 0, 2.21), GIFT, 0.012, dreh=(0, RAD(8), 0), unten=(1, 0.5)))
    B.append(kasten('heck', (0.14, 0.56, 0.60), (-0.51, 0, 2.26), P2, 0.04, unten=(1, 0.6)))
    B.append(weich(ball('taille', 0.31, (0, 0, 2.55), ME, 2)))
    # --- Bein links
    L = defaultdict(list)
    y = HY + 0.02
    L['bein_l'] += [
        stab('huefte', (0, 0.34, 2.30), (0, 1.02, 2.30), 0.35, P2, 12, fase=0.05),
        kasten('schenkel', (0.64, 0.58, 0.96), (0.0, y, 1.76), P1, 0.07, unten=(0.8, 0.88)),
        kasten('platte', (0.15, 0.48, 0.72), (0.335, y, 1.80), P2, 0.04, unten=(1, 0.75), dreh=(0, RAD(-4), 0)),
        kasten('seitenplatte', (0.44, 0.07, 0.62), (0, y + 0.30, 1.76), P2, 0.03, unten=(0.7, 1)),
        kasten('streif', (0.16, 0.03, 0.44), (0, y + 0.345, 1.78), GIFT, 0.01, unten=(0.6, 1)),
        stab('knie', (0, 0.36, 1.20), (0, 0.96, 1.20), 0.25, ME, 12, fase=0.03),
    ]
    schien = [(0.32, 1.13), (0.40, 0.90), (0.28, 0.38), (-0.24, 0.38), (-0.38, 0.84), (-0.28, 1.13)]
    (mx, mz), w, l = auf_schraege(schien[1], schien[2], 0.06, 0.02)
    zehe = [(0.50, 0.0), (0.92, 0.0), (0.96, 0.08), (0.64, 0.28)]
    L['schenkel_l'] += [
        profilteil('schiene', schien, 0.54, P1, 0.06, ort=(0, y, 0)),
        profilteil('knieschutz', [(0.30, 0.94), (0.51, 1.10), (0.48, 1.58), (0.34, 1.38)], 0.46, P2, 0.04, ort=(0, y, 0)),
        kasten('kniestreif', (0.04, 0.16, 0.26), (0.515, y, 1.34), GIFT, 0.012, dreh=(0, RAD(-4), 0)),
        kasten('streif', (0.06, 0.26, 0.36), (mx, y, mz), GIFT, 0.016, dreh=(0, w, 0)),
        kasten('wade', (0.12, 0.40, 0.44), (-0.30, y, 0.86), P2, 0.035, dreh=(0, RAD(-15), 0), unten=(1, 0.7)),
        stab('kolben', (-0.27, y - 0.14, 0.66), (-0.22, y - 0.14, 0.36), 0.05, CH, 6),
        stab('kolben', (-0.27, y + 0.14, 0.66), (-0.22, y + 0.14, 0.36), 0.05, CH, 6),
        stab('knoechel', (0, 0.38, 0.30), (0, 0.94, 0.30), 0.18, ME, 10),
        profilteil('fuss', [(-0.42, 0.0), (0.62, 0.0), (0.70, 0.09), (0.42, 0.36), (-0.22, 0.36), (-0.47, 0.16)], 0.68, P2, 0.045, ort=(0, y, 0)),
        profilteil('zehe', zehe, 0.26, P1, 0.03, ort=(0, y - 0.17, 0)),
        profilteil('zehe', zehe, 0.26, P1, 0.03, ort=(0, y + 0.17, 0)),
        kasten('zehenplatte', (0.20, 0.50, 0.04), (0.50, y, 0.305), GIFT, 0.012, dreh=(0, RAD(42), 0)),
        profilteil('ferse', [(-0.34, 0.0), (-0.60, 0.0), (-0.64, 0.10), (-0.42, 0.46), (-0.26, 0.46)], 0.34, P1, 0.03, ort=(0, y, 0)),
    ]
    # --- Arm links: Schulterpanzer mit Finne, Oberarm
    ys = 1.66
    schulter = [kasten('schulter', (1.34, 0.96, 0.78), (0, ys, 4.42), P2, 0.09, oben=(0.6, 0.5)),
                kasten('schulterstreif', (0.70, 0.34, 0.05), (0, ys, 4.825), GIFT, 0.016),
                kasten('lamelle', (1.10, 0.16, 0.66), (0, ys + 0.50, 3.96), P1, 0.05, unten=(0.8, 1), dreh=(RAD(8), 0, 0)),
                kasten('riegel', (1.42, 0.18, 0.14), (0, ys - 0.34, 4.14), P3, 0.04),
                profilteil('finne', [(-0.46, 4.74), (0.28, 4.74), (0.06, 5.02), (-0.40, 5.14)], 0.09, P1, 0.02, ort=(0, ys + 0.10, 0)),
                profilteil('finnenspitze', [(-0.19, 4.975), (0.085, 4.99), (-0.405, 5.16), (-0.44, 5.06)], 0.11, GIFT, 0.015, ort=(0, ys + 0.10, 0))]
    drehe(schulter, (0, 1.42, 4.25), (RAD(-16), 0, 0))
    yo = 1.52
    L['arm_l'] += schulter + [
        stab('schulterkugel', (0, 1.14, 4.15), (0, 1.80, 4.15), 0.36, ME, 12, fase=0.04),
        kasten('oberarm', (0.50, 0.48, 0.92), (0, yo, 3.58), P1, 0.06, unten=0.88),
        kasten('armstreif', (0.04, 0.20, 0.50), (0.262, yo, 3.60), GIFT, 0.012),
        stab('ellbogen', (0, 1.29, 3.00), (0, 1.87, 3.00), 0.26, ME, 12, fase=0.03),
    ]
    beidseits(T, L)
    # --- Unterarm links: Greifklaue mit drei Haken
    ya = 1.58
    U = T['unterarm_l']
    U += [
        kasten('unterarm', (0.58, 0.56, 0.86), (0.02, ya, 2.50), P1, 0.06, oben=0.75),
        kasten('schiene', (0.44, 0.08, 0.60), (0.02, ya + 0.29, 2.46), P2, 0.03),
        kasten('schienenstreif', (0.14, 0.03, 0.46), (0.02, ya + 0.34, 2.46), GIFT, 0.01),
        stab('kolben', (-0.33, ya, 2.84), (-0.33, ya, 2.22), 0.06, CH, 6),
        stab('handgelenk', (0.02, ya, 2.10), (0.02, ya, 1.94), 0.22, ME, 10),
        drehteil('nabe', [(0, 2.0), (0.30, 2.0), (0.36, 1.94), (0.36, 1.82), (0.26, 1.72), (0, 1.72)], P2, (0.02, ya, 0), 9, phase=RAD(10)),
    ]
    haken = [(0.20, 1.92), (0.44, 1.84), (0.56, 1.48), (0.40, 0.98), (0.30, 0.94), (0.36, 1.42), (0.24, 1.66)]
    for i in range(3):
        h = [profilteil('haken', haken, 0.17, P1, 0.03, ort=(0.02, ya, 0)),
             profilteil('hakenspitze', [(0.415, 1.20), (0.50, 1.24), (0.40, 0.96), (0.29, 0.92)], 0.19, GIFT, 0.02, ort=(0.02, ya, 0)),
             stab('hakenbolzen', (0.02 + 0.36, ya - 0.12, 1.84), (0.02 + 0.36, ya + 0.12, 1.84), 0.07, ME, 6)]
        U += drehe(h, (0.02, ya, 0), (0, 0, RAD(120 * i)))
    # --- Unterarm rechts: Kanone
    yr = -ya
    T['unterarm_r'] += [
        kasten('gehaeuse', (0.68, 0.62, 0.84), (0.02, yr, 2.52), P2, 0.07, oben=0.8),
        kasten('streif', (0.04, 0.30, 0.50), (0.365, yr, 2.52), GIFT, 0.012),
        kasten('schiene', (0.50, 0.08, 0.62), (0.02, yr - 0.32, 2.50), P1, 0.03),
        stab('zelle', (-0.40, yr - 0.13, 2.26), (-0.40, yr - 0.13, 2.82), 0.10, CH, 8, fase=0.02),
        stab('zelle', (-0.40, yr + 0.13, 2.26), (-0.40, yr + 0.13, 2.82), 0.10, CH, 8, fase=0.02),
        stab('lauf', (0.02, yr, 2.12), (0.02, yr, 1.50), 0.19, MD, 10),
        ring('huelse', (0.02, yr, 2.12), (0.02, yr, 1.96), 0.29, 0.17, ME, 10, fase=0.03),
        ring('kuehlring', (0.02, yr, 1.90), (0.02, yr, 1.84), 0.25, 0.17, P1, 10),
        ring('kuehlring', (0.02, yr, 1.78), (0.02, yr, 1.72), 0.25, 0.17, P1, 10),
        ring('muendung', (0.02, yr, 1.64), (0.02, yr, 1.36), 0.29, 0.14, P1, 10, fase=0.04),
        ring('muendungsring', (0.02, yr, 1.50), (0.02, yr, 1.44), 0.305, 0.27, GIFT, 10),
    ]
    # --- Rumpf
    R = T['rumpf']
    R.append(drehteil('bauch', [(0, 2.55), (0.37, 2.57), (0.37, 2.70), (0.31, 2.72), (0.31, 2.78), (0.42, 2.80), (0.42, 2.94), (0, 2.96)], ME, ecken=12))
    R.append(profilteil('brust', [(-0.50, 2.88), (0.50, 2.88), (1.05, 3.74), (1.05, 4.30), (0.76, 4.58), (-0.76, 4.58), (-1.05, 4.30), (-1.05, 3.74)], 1.15, P1, 0.08, ort=(-0.05, 0, 0), ebene='yz'))
    R.append(profilteil('brustplatte', [(-0.40, 3.02), (0.40, 3.02), (0.94, 3.76), (0.90, 4.42), (-0.90, 4.42), (-0.94, 3.76)], 0.38, P2, 0.05, ort=(0.71, 0, 0), ebene='yz', skal=0.64))
    R.append(drehteil('kernfassung', [(0.42, -0.06), (0.60, -0.06), (0.60, 0.05), (0.50, 0.12), (0.42, 0.12)], ME, (0.90, 0, 3.74), 8, 'x', zu=True, phase=RAD(22.5)))
    for i in range(4):
        w = RAD(45 + 90 * i)
        R.append(kasten('kernriegel', (0.10, 0.16, 0.16), (0.96, math.cos(w) * 0.60, 3.74 + math.sin(w) * 0.60), GIFT, 0.02, dreh=(w, 0, 0)))
    R.append(stab('schulterachse', (0, -1.18, 4.15), (0, 1.18, 4.15), 0.24, ME, 10))
    R += paar(kasten('kragen', (0.62, 0.22, 0.30), (-0.12, 0.44, 4.60), P2, 0.05, oben=(0.75, 0.6)))
    R.append(kasten('nacken', (0.26, 1.06, 0.46), (-0.52, 0, 4.72), P2, 0.05, oben=(0.7, 0.8)))
    R.append(stab('hals', (0.16, 0, 4.56), (0.16, 0, 4.72), 0.17, ME, 10))
    R += paar(kasten('rippe', (0.56, 0.05, 0.20), (0.05, 0.80, 3.34), GIFT, 0.016, dreh=(RAD(-32.5), 0, 0)))
    R += paar(kasten('sockel', (0.34, 0.36, 0.36), (0.05, 0.86, 4.72), ME, 0.04, oben=(0.8, 0.7)))
    R += paar(stab('zapfen', (0.05, 0.62, 4.90), (0.05, 1.10, 4.90), 0.10, MD, 8))
    # Rücken: Reaktorgehäuse, Kühlrippen, Abluft, Klingen
    R.append(kasten('aggregat', (0.62, 1.36, 1.34), (-0.90, 0, 3.82), P2, 0.08, oben=(0.9, 0.85), unten=(0.7, 0.7)))
    for i in range(5):
        R.append(kasten('kuehlrippe', (0.09, 0.84, 0.07), (-1.215, 0, 3.42 + i * 0.15), MD))
    R.append(kasten('aggregatstreif', (0.05, 0.60, 0.10), (-1.21, 0, 4.24), GIFT, 0.012))
    for s in (1, -1):
        a, b = Vector((-0.96, 0.40 * s, 4.30)), Vector((-1.30, 0.50 * s, 5.02))
        r = (b - a).normalized()
        R.append(stab('abluft', a, b, 0.15, MD, 8))
        R.append(ring('abluftkragen', b - r * 0.22, b + r * 0.06, 0.20, 0.125, P1, 8, fase=0.025))
        R.append(drehteil('glut', [(0, 0), (0.125, 0), (0, 0.006)], SCHUB, b + r * 0.012, 8, tuple(r)))
    klinge = [profilteil('klinge', [(-1.00, 3.30), (-1.16, 3.24), (-1.62, 2.74), (-1.56, 2.62), (-1.04, 3.02)], 0.07, P1, 0.016, ort=(0, 0.50, 0)),
              profilteil('klingenspitze', [(-1.36, 2.86), (-1.63, 2.73), (-1.56, 2.60), (-1.31, 2.80)], 0.085, GIFT, 0.012, ort=(0, 0.50, 0))]
    drehe(klinge, (-1.0, 0.50, 3.2), (RAD(14), 0, 0))
    R += paar(klinge)
    # --- Kern: großer, leuchtender Reaktor – eigenes Teil, damit das Spiel ihn pulsieren lassen und treffen kann
    T['kern'].append(drehteil('kern', [(0, -0.02), (0.43, -0.02), (0.43, 0.04), (0.36, 0.13), (0.20, 0.20), (0, 0.22)], KERN3, (0.90, 0, 3.74), 8, 'x', phase=RAD(22.5)))
    # --- Raketenwerfer
    for s, n in ((1, 'rakete_l'), (-1, 'rakete_r')):
        yk = 0.86 * s
        W = T[n]
        W.append(kasten('kasten', (1.06, 0.60, 0.48), (0.05, yk, 5.20), P2, 0.05))
        W.append(kasten('deckel', (0.80, 0.50, 0.06), (0.0, yk, 5.47), P1, 0.02, oben=(0.9, 0.8)))
        W.append(kasten('blende', (0.06, 0.52, 0.40), (0.595, yk, 5.20), P0, 0.012))
        W.append(kasten('seitenstreif', (0.46, 0.03, 0.10), (0.16, yk + 0.305 * s, 5.20), GIFT, 0.01))
        W.append(kasten('heckgitter', (0.05, 0.44, 0.30), (-0.495, yk, 5.20), MD, 0.012))
        W.append(kasten('gabel', (0.30, 0.44, 0.12), (0.05, yk, 4.93), ME, 0.03))
        for i in range(3):
            for k in range(2):
                p = Vector((0.625, yk + (i - 1) * 0.165, 5.11 + k * 0.18))
                W.append(ring('rohr', p - Vector((0.02, 0, 0)), p + Vector((0.025, 0, 0)), 0.068, 0.046, MD, 6))
                W.append(drehteil('rakete', [(0.046, -0.02), (0.046, 0.0), (0, 0.045)], ORANGE, p, 6, 'x'))
    baum = glieder('koloss')
    baum.update({'kern': 'rumpf', 'rakete_l': 'rumpf', 'rakete_r': 'rumpf'})
    # --- Kopf: breiter Keil mit Visierband, Kinnschutz und Doppelkamm
    K = T['kopf']
    kopf = [(-0.22, 4.70), (-0.24, 4.99), (-0.04, 5.12), (0.30, 5.04), (0.46, 4.86), (0.40, 4.70)]
    K.append(profilteil('kopf', kopf, 0.52, P1, 0.045))
    (mx, mz), w, l = auf_schraege(kopf[3], kopf[4], 0.04, 0.014)
    K.append(kasten('visier', (0.04, 0.46, 0.085), (mx, 0, mz), AUGE2, 0.008, dreh=(0, w, 0)))
    K.append(kasten('braue', (0.30, 0.58, 0.07), (0.20, 0, 5.11), P2, 0.02, dreh=(0, RAD(14), 0), oben=(0.8, 0.85)))
    K.append(kasten('kinn', (0.16, 0.42, 0.16), (0.40, 0, 4.75), P2, 0.025, unten=(1, 0.7)))
    K.append(stab('ohren', (-0.02, -0.30, 4.88), (-0.02, 0.30, 4.88), 0.10, ME, 8, fase=0.02))
    kamm = [profilteil('kamm', [(-0.22, 5.02), (0.10, 5.09), (-0.18, 5.50), (-0.50, 5.44)], 0.05, P1, 0.012, ort=(0, 0.17, 0)),
            profilteil('kammspitze', [(-0.085, 5.36), (-0.175, 5.51), (-0.51, 5.45), (-0.415, 5.30)], 0.065, GIFT, 0.01, ort=(0, 0.17, 0))]
    drehe(kamm, (-0.1, 0.17, 5.02), (RAD(-16), 0, 0))
    K += paar(kamm)
    return baue('koloss', T, G, baum, {'muendung': ((0.02, yr, 1.36), 'unterarm_r'),
                                       'muendung_l': ((0.67, 0.86, 5.20), 'rakete_l'), 'muendung_r': ((0.67, -0.86, 5.20), 'rakete_r')})


# ------------------------------------------------------------------------------------------------ Läufer, sparsame Fassung

def laeufer_lod1():
    """Läufer für die Ferne: gleiche Pose und gleicher Umriss, ein Netz, keine Fasen, keine verdeckten Kleinteile."""
    P1, P2, PR = GRAU1, GRAU2, GELB
    t = []
    y = 0.155
    t.append(kasten('becken', (0.17, 0.18, 0.19), (0, 0, 0.945), P1))
    t.append(kasten('schurz', (0.035, 0.085, 0.16), (0.10, 0, 0.93), PR, dreh=(0, RAD(8), 0), unten=(1, 0.55)))
    t.append(stab('bauch', (0, 0, 1.0), (0, 0, 1.16), 0.082, ME, 5))
    schien = [(0.075, 0.47), (0.09, 0.40), (0.055, 0.15), (-0.045, 0.15), (-0.085, 0.36), (-0.06, 0.47)]
    (mx, mz), w, l = auf_schraege(schien[1], schien[2], 0.02, 0.008)
    links = [
        kasten('schenkel', (0.14, 0.12, 0.47), (0.0, y, 0.785), P1, unten=(0.78, 0.85)),
        kasten('streif', (0.07, 0.012, 0.16), (0, 0.218, 0.77), PR),
        stab('knie', (0, 0.09, 0.50), (0, 0.22, 0.50), 0.055, ME, 5),
        profilteil('schiene', schien, 0.105, P1, ort=(0, y, 0)),
        profilteil('knieschutz', [(0.07, 0.42), (0.115, 0.47), (0.11, 0.585), (0.078, 0.55)], 0.09, P2, ort=(0, y, 0)),
        kasten('streif', (0.02, 0.05, 0.17), (mx, y, mz), PR, dreh=(0, w, 0)),
        profilteil('fuss', [(-0.115, 0.05), (-0.10, 0.0), (0.235, 0.0), (0.245, 0.028), (0.12, 0.095), (-0.06, 0.095)], 0.125, P2, ort=(0, y, 0)),
    ]
    schulter = [kasten('schulter', (0.21, 0.16, 0.15), (0, 0.355, 1.535), P2, oben=(0.7, 0.6)),
                kasten('schulterstreif', (0.11, 0.075, 0.02), (0, 0.355, 1.612), PR)]
    drehe(schulter, (0, 0.33, 1.52), (RAD(-18), 0, 0))
    links += schulter + [kasten('oberarm', (0.095, 0.09, 0.36), (0, 0.335, 1.32), P1, unten=0.85)]
    t += links + spiegle(links)
    # Unterarme: links Hand, rechts Kanone
    yr = -0.335
    t += [
        kasten('unterarm', (0.105, 0.095, 0.29), (0.005, 0.335, 1.03), P1, oben=0.8),
        kasten('hand', (0.075, 0.05, 0.20), (0.01, 0.335, 0.80), P2, unten=(0.6, 0.9)),
        kasten('gehaeuse', (0.13, 0.11, 0.27), (0.01, yr, 1.045), P2, oben=0.8),
        kasten('streif', (0.02, 0.07, 0.15), (0.078, yr, 1.03), PR),
        stab('rohr', (0.01, yr, 0.92), (0.01, yr, 0.68), 0.032, MESSING, 5),
    ]
    # Rumpf
    t.append(profilteil('brust', [(-0.10, 1.14), (0.10, 1.14), (0.25, 1.44), (0.23, 1.55), (0.10, 1.59), (-0.10, 1.59), (-0.23, 1.55), (-0.25, 1.44)], 0.22, P1, ort=(-0.01, 0, 0), ebene='yz'))
    t.append(profilteil('brustplatte', [(-0.08, 1.20), (0.08, 1.20), (0.21, 1.44), (0.19, 1.53), (-0.19, 1.53), (-0.21, 1.44)], 0.08, P2, ort=(0.125, 0, 0), ebene='yz', skal=0.62))
    t.append(drehteil('kern', [(0.045, 0.0), (0, 0.04)], KERN, (0.163, 0, 1.40), 6, 'x'))
    t.append(kasten('tornister', (0.11, 0.24, 0.28), (-0.165, 0, 1.40), P2, oben=(1, 0.8), unten=(0.7, 0.6)))
    # Kopf
    t.append(drehteil('helm', [(0, 1.62), (0.10, 1.64), (0.115, 1.75), (0.075, 1.84), (0, 1.858)], P2, (0.01, 0, 0), 7))
    t.append(drehteil('lichtband', [(0.116, 1.722), (0.122, 1.74), (0.116, 1.757)], AUGE, (0.01, 0, 0), 7, zu=True))
    return einzeln('laeufer_lod1', t)


# ------------------------------------------------------------------------------------------------ Missionsobjekte

def stoersender():
    """Störsender, 2,2 m: Panzersockel mit drei Krallen, Mast, Leuchtring, drei schräg stehende Antennenpaneele."""
    t = []
    t.append(drehteil('sockel', [(0, 0), (0.56, 0), (0.60, 0.05), (0.60, 0.13), (0.44, 0.36), (0.30, 0.43), (0, 0.43)], P1, ecken=6))
    t.append(drehteil('sockelband', [(0.605, 0.07), (0.625, 0.07), (0.625, 0.12), (0.605, 0.12)], ORANGE, ecken=6, zu=True))
    for i in range(3):
        kralle = [profilteil('kralle', [(0.34, 0.0), (0.84, 0.0), (0.88, 0.05), (0.60, 0.27), (0.38, 0.36)], 0.22, P2, 0.025),
                  kasten('krallenplatte', (0.30, 0.13, 0.03), (0.685, 0, 0.215), ORANGE, 0.008, dreh=(0, RAD(38), 0))]
        t += um_z(kralle, 60 + 120 * i)
    t.append(stab('manschette', (0, 0, 0.42), (0, 0, 0.74), 0.13, P2, 8, r2=0.10, fase=0.02))
    t.append(stab('mast', (0, 0, 0.70), (0, 0, 1.98), 0.06, ME, 8))
    # Leuchtring auf drei Speichen
    t.append(ring('leuchtring', (0, 0, 0.93), (0, 0, 1.03), 0.30, 0.22, SENDER, 12))
    t.append(ring('ringfassung', (0, 0, 0.90), (0, 0, 0.935), 0.315, 0.205, P2, 12))
    for i in range(3):
        t += um_z([kasten('speiche', (0.20, 0.05, 0.035), (0.13, 0, 0.918), ME)], 60 + 120 * i)
    # Antennenpaneele: oben nach außen geneigt, unten schmaler
    for i in range(3):
        paneel = [kasten('paneel', (0.07, 0.56, 0.84), (0.40, 0, 1.56), P2, 0.02, unten=(1, 0.55)),
                  kasten('paneelfeld', (0.03, 0.44, 0.60), (0.445, 0, 1.60), P0, 0.008, unten=(1, 0.6)),
                  kasten('paneelstreif', (0.035, 0.30, 0.05), (0.447, 0, 1.87), ORANGE),
                  kasten('paneelstreif', (0.035, 0.16, 0.05), (0.447, 0, 1.30), ORANGE),
                  kasten('paneelrippe', (0.06, 0.08, 0.60), (0.345, 0, 1.56), ME, 0.012)]
        drehe(paneel, (0.40, 0, 1.16), (0, RAD(22), 0))
        paneel.append(stab('ausleger', (0.0, 0, 1.40), (0.43, 0, 1.50), 0.03, ME, 5))
        paneel.append(stab('ausleger', (0.0, 0, 1.86), (0.60, 0, 1.76), 0.022, ME, 5))
        t += um_z(paneel, 120 * i)
    t.append(drehteil('knauf', [(0, 1.84), (0.10, 1.86), (0.10, 1.94), (0.06, 2.0), (0, 2.0)], P2, ecken=6))
    t.append(stab('spitze', (0, 0, 1.98), (0, 0, 2.20), 0.022, MD, 5, r2=0.008))
    t.append(kasten('schaltkasten', (0.16, 0.24, 0.20), (-0.36, 0, 0.36), P3, 0.02, dreh=(0, RAD(-35), 0)))
    return einzeln('stoersender', t)


def sendemast():
    """Großer Sendemast, 9 m: Gitterfuß auf vier Fundamenten, Plattform mit Geländer, drei Schüsseln, Spitze mit Warnlicht."""
    t = []
    ebenen = [0.22, 1.9, 3.4, 4.6, 5.4]

    def hw(z):
        return 1.05 - (z - ebenen[0]) / (ebenen[-1] - ebenen[0]) * 0.65
    ecken4 = [(1, 1), (-1, 1), (-1, -1), (1, -1)]
    for a, b in ecken4:
        t.append(kasten('fundament', (0.56, 0.56, 0.26), (a * 1.07, b * 1.07, 0.13), BETON, oben=0.8))
        t.append(stab('holm', (a * hw(0.22), b * hw(0.22), 0.22), (a * hw(5.4), b * hw(5.4), 5.4), 0.075, P1, 4))
    for k in range(4):
        (a0, b0), (a1, b1) = ecken4[k], ecken4[(k + 1) % 4]
        for z in ebenen[1:-1]:
            t.append(stab('riegel', (a0 * hw(z), b0 * hw(z), z), (a1 * hw(z), b1 * hw(z), z), 0.045, P2, 4))
        for z0, z1 in zip(ebenen[:-1], ebenen[1:]):
            t.append(stab('strebe', (a0 * hw(z0), b0 * hw(z0), z0), (a1 * hw(z1), b1 * hw(z1), z1), 0.03, ME, 4))
            t.append(stab('strebe', (a1 * hw(z0), b1 * hw(z0), z0), (a0 * hw(z1), b0 * hw(z1), z1), 0.03, ME, 4))
    # Schaltschrank und Steigleitung
    t.append(kasten('schrank', (0.70, 0.90, 1.05), (0, 0, 0.525), P2, 0.05, oben=(0.85, 0.9)))
    t.append(kasten('schrankstreif', (0.03, 0.60, 0.10), (0.335, 0, 0.78), ORANGE, 0.008))
    t.append(kasten('schranktuer', (0.03, 0.50, 0.50), (0.345, 0, 0.40), P0, 0.008))
    t.append(stab('leitung', (0, 0, 1.0), (0, 0, 5.4), 0.08, MD, 6))
    # Plattform mit Geländer
    t.append(drehteil('plattform', [(0, 5.36), (0.96, 5.36), (1.06, 5.43), (1.06, 5.52), (0, 5.52)], P2, ecken=8))
    t.append(drehteil('plattformband', [(1.065, 5.44), (1.085, 5.44), (1.085, 5.50), (1.065, 5.50)], ORANGE, ecken=8, zu=True))
    for i in range(8):
        w = RAD(45 * i)
        t.append(stab('pfosten', (math.cos(w) * 1.0, math.sin(w) * 1.0, 5.52), (math.cos(w) * 1.0, math.sin(w) * 1.0, 6.26), 0.024, ME, 4))
    t.append(ring('handlauf', (0, 0, 6.23), (0, 0, 6.28), 1.03, 0.97, P3, 8))
    # Mittelmast
    t.append(stab('mast', (0, 0, 5.5), (0, 0, 8.32), 0.18, ME, 8, r2=0.09))
    for z, r in ((5.56, 0.26), (6.55, 0.22), (7.50, 0.18)):
        t.append(ring('schelle', (0, 0, z), (0, 0, z + 0.12), r, 0.05, P2, 8, fase=0.02))
    # Schüsseln: (Radius, Höhe, Richtung in Grad, Neigung in Grad)
    for R, z, wg, ng in ((0.62, 6.50, 0, 8), (0.48, 7.10, 135, 12), (0.42, 6.85, 250, 5)):
        d = Vector((math.cos(RAD(wg)) * math.cos(RAD(ng)), math.sin(RAD(wg)) * math.cos(RAD(ng)), math.sin(RAD(ng))))
        m = Vector((0, 0, z))
        c = m + d * (0.34 + R * 0.25)
        t.append(stab('arm', m, c - d * 0.03, 0.05, ME, 5))
        t.append(drehteil('schuessel', [(0, -0.05), (R * 0.55, -0.01), (R, R * 0.24), (R, R * 0.24 + 0.03), (R * 0.55, 0.035), (0, 0.0)], P3, tuple(c), 12, tuple(d)))
        t.append(drehteil('schuesselrand', [(R + 0.004, R * 0.24 - 0.03), (R + 0.02, R * 0.24 - 0.03), (R + 0.02, R * 0.24 + 0.035), (R + 0.004, R * 0.24 + 0.035)], ORANGE, tuple(c), 12, tuple(d), zu=True))
        t.append(stab('speiser', c, c + d * (R * 0.62), 0.016, MD, 4))
        t.append(drehteil('horn', [(0, -0.05), (0.05, -0.05), (0.03, 0.03), (0, 0.03)], MD, tuple(c + d * (R * 0.62)), 6, tuple(d)))
    # Sektorantennen und Stabantennen
    for i in range(3):
        sektor = [kasten('sektor', (0.09, 0.24, 0.72), (0.27, 0, 7.82), P3, 0.02),
                  kasten('sektorstreif', (0.02, 0.16, 0.05), (0.318, 0, 8.08), ORANGE),
                  kasten('halter', (0.20, 0.05, 0.05), (0.16, 0, 7.82), ME)]
        t += um_z(sektor, 70 + 120 * i)
    for wg, h in ((22.5, 1.9), (202.5, 1.4)):
        x, y2 = math.cos(RAD(wg)) * 0.86, math.sin(RAD(wg)) * 0.86
        t.append(stab('stabantenne', (x, y2, 5.52), (x, y2, 5.52 + h), 0.02, MD, 4, r2=0.008))
    # Spitze mit Warnlicht
    t.append(stab('spitze', (0, 0, 8.30), (0, 0, 8.80), 0.055, MD, 6, r2=0.035))
    t.append(drehteil('lampenfuss', [(0, 8.74), (0.10, 8.74), (0.10, 8.80), (0, 8.80)], P2, ecken=8))
    t.append(drehteil('warnlicht', [(0, 8.80), (0.085, 8.80), (0.105, 8.86), (0.105, 8.92), (0.06, 8.985), (0, 9.0)], WARN, ecken=8))
    return einzeln('sendemast', t)


def kapsel():
    """Landekapsel, 3 m: eiförmiger Panzerkörper auf drei Beinen, Luke nach +x als Rampe heruntergeklappt, innen glimmt es."""
    t = []
    P = [(0, 0.50), (0.42, 0.52), (0.78, 0.70), (1.00, 1.05), (1.08, 1.50), (1.02, 1.98), (0.84, 2.42), (0.56, 2.76), (0.26, 2.95), (0, 3.0)]
    N = 16
    luke = {(b, i) for b in range(2, 6) for i in (0, N - 1)}          # Bänder 2..5 (z 0,70–2,42), zwei Felder um +x
    t.append(drehteil('huelle', P, P2, ecken=N, ohne=luke))
    # Kammer hinter der Luke: vorn dunkle Wände, hinten glimmt es
    cw, sw = math.cos(RAD(22.5)), math.sin(RAD(22.5))
    rand = [(r * cw, r * sw, h) for r, h in P[2:7]] + [(r * cw, -r * sw, h) for r, h in reversed(P[2:7])]
    hinten = [(-0.30, q[1] * 0.80, 1.56 + (q[2] - 1.56) * 0.86) for q in rand]
    halb = [tuple(Vector(a).lerp(Vector(b), 0.5)) for a, b in zip(rand, hinten)]
    n = len(rand)
    mitte = (0.4, 0, 1.56)
    waende = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    t.append(roh('kammer', rand + halb, waende, RUSS, zu=mitte))
    t.append(roh('schein', halb + hinten, waende, KAPSEL2, zu=mitte))
    t.append(roh('glut', hinten, [tuple(range(n))], KAPSEL, zu=mitte))
    for z, b in ((0.95, 0.52), (1.26, 0.64), (1.57, 0.68), (1.88, 0.64), (2.19, 0.52)):
        t.append(kasten('lamelle', (0.10, b, 0.06), (-0.26, 0, z), P0, dreh=(0, RAD(-25), 0)))
    # Lukenrahmen
    oben = (0.795, 2.474); unten = (0.717, 0.669)
    t.append(schale('rahmen', P[2:7], ORANGE, 22.5, 27.5, 1, 0.05))
    t.append(schale('rahmen', P[2:7], ORANGE, -27.5, -22.5, 1, 0.05))
    t.append(schale('rahmen', [P[6], oben], ORANGE, -27.5, 27.5, 2, 0.05))
    t.append(schale('rahmen', [unten, P[2]], ORANGE, -27.5, 27.5, 2, 0.05))
    # Luke als Rampe
    tuer = [schale('rampe', P[2:7], P2, -21.5, 21.5, 2, 0.05),
            schale('rampenstreif', P[3:6], ORANGE, -7, 7, 1, 0.065)]
    drehe(tuer, (P[2][0] + 0.03, 0, P[2][1]), (0, RAD(109.5), 0))
    t += tuer
    t += paar(stab('rampenkolben', (0.93, 0.36, 1.05), (1.52, 0.30, 0.53), 0.025, CH, 5))
    # Panzerplatten und Brandspuren
    for w0, w1, j0, j1, m, d in ((40, 80, 3, 5, P1, 0.045), (100, 140, 4, 6, P1, 0.045), (160, 200, 3, 5, P1, 0.045), (220, 260, 4, 6, P1, 0.045),
                                 (280, 320, 3, 5, P1, 0.045), (35, 75, 5, 6, P3, 0.03), (150, 215, 5, 6, P3, 0.03), (285, 325, 5, 6, P3, 0.03),
                                 (30, 100, 1, 3, RUSS, 0.035), (125, 170, 1, 2, RUSS, 0.035), (175, 240, 1, 3, RUSS, 0.035), (255, 330, 1, 3, RUSS, 0.035),
                                 (95, 130, 2, 4, RUSS, 0.03), (215, 262, 2, 4, RUSS, 0.03)):
        t.append(schale('platte', P[j0:j1 + 1], m, w0, w1, max(1, round((w1 - w0) / 22.5)), d))
    t.append(schale('band', P[6:8], ORANGE, 27.5, 332.5, 14, 0.025))
    # Kappe und Bremsdüse
    t.append(drehteil('kappe', [(0.30, 2.93), (0.34, 2.96), (0.30, 3.0), (0.16, 3.0), (0.16, 2.96)], P3, ecken=8, zu=True))
    t.append(drehteil('duese', [(0.30, 0.54), (0.40, 0.30), (0.34, 0.30), (0.26, 0.50)], RUSS, ecken=10, zu=True))
    t.append(drehteil('duesenglut', [(0, 0.44), (0.27, 0.44), (0, 0.445)], KAPSEL, ecken=10))
    # Landebeine
    for i in range(3):
        bein = [stab('strebe', (0.94, 0, 1.30), (1.10, 0, 0.66), 0.055, ME, 6),
                stab('strebe', (0.70, 0, 0.68), (1.10, 0, 0.62), 0.045, ME, 6),
                stab('federbein', (1.09, 0, 0.70), (1.13, 0, 0.06), 0.06, CH, 6),
                kasten('knieplatte', (0.12, 0.26, 0.40), (1.15, 0, 0.74), P1, 0.03, dreh=(0, RAD(-10), 0), unten=(1, 0.7)),
                kasten('kniestreif', (0.03, 0.14, 0.10), (1.222, 0, 0.80), ORANGE, 0.006, dreh=(0, RAD(-10), 0)),
                drehteil('teller', [(0, 0), (0.20, 0), (0.22, 0.03), (0.13, 0.09), (0, 0.09)], P1, (1.13, 0, 0), 8)]
        t += um_z(bein, 60 + 120 * i)
    return einzeln('kapsel', t)


def herz():
    """Heil-Aufsammler: weißer Medizin-Kanister mit grün leuchtendem Kreuz auf beiden Seiten. Ursprung in der Körpermitte."""
    t = []
    t.append(kasten('kanister', (0.20, 0.32, 0.34), (0, 0, -0.03), WEISS, 0.035))
    t.append(kasten('boden', (0.215, 0.335, 0.05), (0, 0, -0.195), P3))
    t.append(kasten('schulter', (0.215, 0.335, 0.035), (0, 0, 0.125), P3))
    t.append(drehteil('verschluss', [(0, 0.13), (0.045, 0.13), (0.045, 0.185), (0.062, 0.185), (0.062, 0.24), (0, 0.24)], ME, (0, 0.085, 0), 6))
    t.append(kasten('griff', (0.045, 0.17, 0.03), (0, -0.06, 0.225), ME))
    t += [kasten('griffsteg', (0.04, 0.03, 0.09), (0, -0.13, 0.18), ME), kasten('griffsteg', (0.04, 0.03, 0.09), (0, 0.01, 0.18), ME)]
    a, b = 0.036, 0.105
    kreuz = [(-a, -b), (a, -b), (a, -a), (b, -a), (b, a), (a, a), (a, b), (-a, b), (-a, a), (-b, a), (-b, -a), (-a, -a)]
    for s in (1, -1):
        t.append(profilteil('kreuz', kreuz, 0.022, HEIL, ort=(0.104 * s, 0, -0.035), ebene='yz'))
    return einzeln('herz', t)


def zelle():
    """Energiezelle: sechseckiger Leuchtkörper zwischen zwei Metallkappen, drei Halteschienen. Ursprung in der Mitte."""
    t = []
    t.append(drehteil('leuchtkoerper', [(0, -0.145), (0.118, -0.145), (0.128, 0), (0.118, 0.145), (0, 0.145)], ZELLE, ecken=6))
    kappe = [(0, 0.13), (0.15, 0.13), (0.162, 0.145), (0.162, 0.195), (0.135, 0.215), (0.07, 0.215), (0.07, 0.25), (0, 0.25)]
    t.append(drehteil('kappe', kappe, P2, ecken=6))
    t.append(drehteil('kappe', [(r, -h) for r, h in reversed(kappe)], P2, ecken=6))
    t.append(drehteil('pol', [(0.071, 0.222), (0.085, 0.222), (0.085, 0.24), (0.071, 0.24)], ORANGE, ecken=6, zu=True))
    for i in range(3):
        t += um_z([kasten('schiene', (0.03, 0.05, 0.27), (0.145, 0, 0), ME)], 120 * i)
    return einzeln('zelle', t)


def truemmer1():
    """Abgerissene, geknickte Panzerplatte."""
    t = [profilteil('platte', [(-0.20, -0.13), (0.05, -0.17), (0.21, -0.06), (0.16, 0.10), (-0.02, 0.15), (-0.22, 0.07)], 0.035, P2, 0.01, ebene='xy')]
    knick = [profilteil('knick', [(0.05, -0.17), (0.21, -0.06), (0.27, -0.16), (0.17, -0.24)], 0.03, P1, ebene='xy')]
    drehe(knick, (0.13, -0.115, 0), Matrix.Rotation(RAD(-42), 3, Vector((0.16, 0.11, 0)).normalized()).to_euler())
    t += knick
    t.append(kasten('streif', (0.20, 0.05, 0.012), (-0.03, 0.0, 0.021), ORANGE, dreh=(0, 0, RAD(12))))
    t.append(kasten('rippe', (0.24, 0.025, 0.05), (-0.04, 0.02, -0.04), ME, dreh=(0, 0, RAD(-20))))
    t.append(stab('bolzen', (-0.13, -0.05, -0.02), (-0.13, -0.05, 0.06), 0.022, CH, 5))
    return einzeln('truemmer1', t)


def truemmer2():
    """Stück eines Roboterarms: Schale mit Gelenk und abgerissenem Kolben."""
    t = [kasten('schale', (0.13, 0.12, 0.27), (0, 0, 0.0), P1, 0.018, oben=0.8),
         stab('gelenk', (0, -0.075, -0.15), (0, 0.075, -0.15), 0.06, ME, 6),
         kasten('streif', (0.012, 0.07, 0.15), (0.066, 0, -0.02), ORANGE),
         stab('kolben', (-0.05, 0.0, 0.05), (-0.10, 0.03, 0.24), 0.018, CH, 5),
         profilteil('bruch', [(-0.045, 0.13), (0.045, 0.13), (0.055, 0.20), (0.01, 0.165), (-0.02, 0.215)], 0.08, P2),
         stab('kabel', (0.02, 0.02, 0.14), (0.06, 0.07, 0.235), 0.01, MD, 3)]
    return einzeln('truemmer2', t)


def truemmer3():
    """Getriebeteil: Zahnrad mit sechs Zähnen auf einem abgebrochenen Wellenstück."""
    rand = []
    for i in range(6):
        for dw, r in ((-22, 0.13), (-12, 0.19), (12, 0.19), (22, 0.13)):
            w = RAD(60 * i + dw)
            rand.append((math.cos(w) * r, math.sin(w) * r))
    t = [profilteil('zahnrad', rand, 0.06, ME, ebene='xy'),
         stab('nabe', (0, 0, -0.06), (0, 0, 0.06), 0.075, P2, 6),
         stab('welle', (0, 0, 0.05), (0.03, 0.01, 0.20), 0.032, CH, 5),
         kasten('keil', (0.05, 0.03, 0.02), (0.085, 0, 0.04), ORANGE)]
    return einzeln('truemmer3', schiebe(t, (0, 0, -0.06)))


# ------------------------------------------------------------------------------------------------ Ausgabe

def saeubere_glb(pfad, reihenfolge=None):
    """Blender hängt bei gleichen Namen '.001' an – im GLB sollen die Teile aller Roboter gleich heißen.
    'reihenfolge' legt die Folge der Wurzeln in der Szene fest (sonst alphabetisch): Der Lader im Spiel (GLTFLoader) zählt gleiche
    Knotennamen in Lesefolge durch (rumpf, rumpf_1, rumpf_2 …) – so behalten die älteren Modelle ihre bisherigen Namen."""
    d = open(pfad, 'rb').read()
    laenge = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + laenge].decode('utf-8'))
    rest = d[20 + laenge:]
    for n in j['nodes']:
        n['name'] = re.sub(r'\.\d{3}$', '', n['name'])
        for k in ('rotation', 'scale'):
            if k in n:
                raise RuntimeError('Knoten %s hat %s' % (n['name'], k))
    if reihenfolge:
        for sz in j['scenes']:
            sz['nodes'].sort(key=lambda i: reihenfolge.index(j['nodes'][i]['name']))
    js = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode('utf-8')
    js += b' ' * (-len(js) % 4)
    with open(pfad, 'wb') as f:
        f.write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + len(rest)))
        f.write(struct.pack('<I', len(js)) + b'JSON' + js + rest)


def bericht(o, tiefe=0):
    bpy.context.view_layer.update()
    if tiefe == 0:
        lo, hi = masse(o)
        print('%-12s %5d Dreiecke   x %.2f..%.2f  y %.2f..%.2f  z %.2f..%.2f   (L %.2f  B %.2f  H %.2f)' % (
            o.name, dreiecke_netz(o), lo.x, hi.x, lo.y, hi.y, lo.z, hi.z, hi.x - lo.x, hi.y - lo.y, hi.z - lo.z))
    for k in o.children:
        w = k.matrix_world.translation
        print('   %s%-12s %s (%.3f, %.3f, %.3f)' % ('  ' * tiefe, re.sub(r'\.\d{3}$', '', k.name), 'Punkt ' if k.type == 'EMPTY' else 'Gelenk', w.x, w.y, w.z))
        bericht(k, tiefe + 1)


def dreiecke_netz(o):
    n = sum(len(p.vertices) - 2 for p in o.data.polygons) if o.type == 'MESH' else 0
    return n + sum(dreiecke_netz(k) for k in o.children)


# Die Folge ist zugleich die Folge der Wurzeln in der GLB (siehe saeubere_glb); Läufer und Späher bleiben vorn.
MODELLE = [laeufer, spaeher, brecher, koloss, laeufer_lod1, stoersender, sendemast, kapsel, herz, zelle, truemmer1, truemmer2, truemmer3]


def main():
    leeren()
    farben()
    wurzeln = [f() for f in MODELLE]
    os.makedirs(os.path.dirname(ZIEL), exist_ok=True)
    exportiere_alle(wurzeln)


def exportiere_alle(wurzeln):
    bpy.ops.object.select_all(action='DESELECT')

    def waehle(o):
        o.select_set(True)
        for k in o.children:
            waehle(k)
    for o in wurzeln:
        waehle(o)
    bpy.ops.export_scene.gltf(filepath=ZIEL, export_format='GLB', use_selection=True, export_yup=True, export_apply=True,
                              export_animations=False, export_materials='EXPORT', export_normals=True, export_texcoords=True)
    saeubere_glb(ZIEL, [f.__name__ for f in MODELLE])
    for o in wurzeln:
        bericht(o)
    print('Materialien:', ' '.join(sorted(m.name for m in bpy.data.materials if m.users)))
    print('geschrieben', ZIEL)


if __name__ == '__main__':
    main()
