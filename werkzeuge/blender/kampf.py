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


def prisma(name, profil, breite, material, fase=0.0, ort=(0, 0, 0), ebene='xz', skal=1.0, dreh=(0, 0, 0), versatz=(0, 0)):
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
    _fase(bm, fase)
    return _obj(name, bm, material, ort, dreh)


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


def drehteil(name, profil, material, ort=(0, 0, 0), ecken=12, achse='z', zu=False, phase=0.0):
    """Drehkörper: Profil aus (Radius, Höhe) um die Achse gedreht. zu=True schließt das Profil zum Ring.
    Offene Enden mit Radius > 0 werden mit einer Fläche geschlossen. achse: 'x', 'y', 'z' oder ein Richtungsvektor."""
    bm = bmesh.new()
    ringe = []
    for r, h in profil:
        if r <= 1e-9:
            ringe.append([bm.verts.new((0, 0, h))])
        else:
            ringe.append([bm.verts.new((r * math.cos(phase + 2 * math.pi * i / ecken), r * math.sin(phase + 2 * math.pi * i / ecken), h)) for i in range(ecken)])
    paare = list(zip(ringe[:-1], ringe[1:])) + ([(ringe[-1], ringe[0])] if zu else [])
    for a, b in paare:
        for i in range(ecken):
            k = (i + 1) % ecken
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


# ------------------------------------------------------------------------------------------------ Späher-Drohne

def spaeher():
    T = defaultdict(list)
    R = T['spaeher']
    # Rumpf: flacher, nach oben verjüngter Keil mit Bauchwanne
    umriss = [(0.21, 0.065), (0.10, 0.125), (-0.15, 0.125), (-0.25, 0.07), (-0.25, -0.07), (-0.15, -0.125), (0.10, -0.125), (0.21, -0.065)]
    R.append(prisma('rumpf', umriss, 0.10, P1, 0.012, ort=(0, 0, 0.035), ebene='xy', skal=(0.72, 0.5)))
    R.append(prisma('bauch', umriss, 0.07, P2, 0.010, ort=(0, 0, -0.05), ebene='xy', skal=(0.8, 0.6), dreh=(math.pi, 0, 0)))
    R.append(kasten('ruecken', (0.20, 0.07, 0.03), (-0.05, 0, 0.09), PR, 0.008, oben=(0.8, 0.6)))
    # V-Leitwerk
    flosse = [(-0.12, 0.05), (-0.25, 0.05), (-0.33, 0.24), (-0.25, 0.24)]
    f = prisma('flosse', flosse, 0.014, P2, 0.004, ort=(0, 0.075, 0))
    drehe([f], (-0.2, 0.075, 0.05), (RAD(-28), 0, 0))
    spitze = prisma('flossenspitze', [(-0.262, 0.19), (-0.325, 0.19), (-0.345, 0.25), (-0.262, 0.25)], 0.018, PR, 0.003, ort=(0, 0.075, 0))
    drehe([spitze], (-0.2, 0.075, 0.05), (RAD(-28), 0, 0))
    R += [f, spitze] + spiegle([f, spitze])
    # Triebwerksringe mit Auslegern
    for s in (1, -1):
        y = 0.30 * s
        R.append(drehteil('mantel', [(0.120, -0.045), (0.142, -0.045), (0.150, -0.015), (0.150, 0.03), (0.124, 0.045)], P2, (-0.02, y, 0), 14, zu=True))
        R.append(drehteil('lippe', [(0.121, 0.044), (0.149, 0.03), (0.137, 0.054)], PR, (-0.02, y, 0), 14, zu=True))
        R.append(kasten('ausleger', (0.10, 0.08, 0.035), (-0.02, 0.15 * s, 0.01), ME, 0.008))
        R.append(kasten('strebe', (0.26, 0.016, 0.012), (-0.02, y, 0.034), MD))
        R.append(kasten('strebe', (0.016, 0.26, 0.012), (-0.02, y, 0.034), MD))
    # Waffe unter dem Rumpf
    R.append(kasten('waffenblock', (0.17, 0.06, 0.045), (0.0, 0, -0.105), ME, 0.008, unten=(0.85, 0.7)))
    R.append(stab('lauf', (0.06, 0, -0.118), (0.20, 0, -0.118), 0.013, MD, 8))
    R.append(ring('muendung', (0.185, 0, -0.118), (0.215, 0, -0.118), 0.02, 0.011, MD, 8))
    R.append(stab('antenne', (-0.12, 0, 0.09), (-0.16, 0, 0.21), 0.005, MD, 5, r2=0.002))
    # Sensorkopf
    A = T['auge']
    A.append(drehteil('kopf', [(0, -0.02), (0.05, -0.02), (0.072, 0.0), (0.072, 0.07), (0.058, 0.092), (0.04, 0.092), (0.04, 0.085), (0, 0.085)], P2, (0.2, 0, -0.005), 8, 'x', phase=RAD(22.5)))
    A.append(drehteil('linse', [(0, 0.08), (0.04, 0.08), (0.034, 0.098), (0, 0.104)], AUGE, (0.2, 0, -0.005), 8, 'x', phase=RAD(22.5)))
    A.append(kasten('braue', (0.09, 0.15, 0.022), (0.255, 0, 0.066), P1, 0.006, dreh=(0, RAD(14), 0), oben=(0.8, 0.8)))
    for s in (1, -1):
        A.append(kasten('wange', (0.06, 0.016, 0.05), (0.245, 0.074 * s, -0.01), PR, 0.004))
    # Rotoren
    for s, n in ((1, 'rotor_l'), (-1, 'rotor_r')):
        y = 0.30 * s
        r = T[n]
        r.append(stab('nabe', (-0.02, y, -0.026), (-0.02, y, 0.04), 0.028, ME, 8))
        for i in range(3):
            w = 2 * math.pi * i / 3
            b = kasten('blatt', (0.085, 0.034, 0.006), (-0.02 + math.cos(w) * 0.068, y + math.sin(w) * 0.068, 0.012), MD, dreh=(RAD(18) * s, 0, w))
            r.append(b)
        r.append(drehteil('schub', [(0, -0.036), (0.108, -0.036), (0.108, -0.026), (0, -0.026)], SCHUB, (-0.02, y, 0), 14))
        r.append(drehteil('duese', [(0, -0.052), (0.036, -0.042), (0.036, -0.03), (0, -0.03)], MD, (-0.02, y, 0), 8))
    gel = {'auge': (0.2, 0, -0.005), 'rotor_l': (-0.02, 0.30, 0), 'rotor_r': (-0.02, -0.30, 0)}
    baum = {'auge': 'spaeher', 'rotor_l': 'spaeher', 'rotor_r': 'spaeher'}
    return baue('spaeher', T, gel, baum, {'muendung': ((0.215, 0, -0.118), 'spaeher')})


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
    """Schlanker Zweibeiner, 1,9 m: V-Brust, Rückenklingen, Kammflosse am Kopf, rechts Armkanone."""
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
        stab('kolben', (-0.068, y, 0.44), (-0.047, y, 0.17), 0.014, CH, 6),
        stab('knoechel', (0, 0.095, 0.115), (0, 0.215, 0.115), 0.042, ME, 8),
        prisma('fuss', [(-0.10, 0.0), (0.19, 0.0), (0.215, 0.03), (0.12, 0.095), (-0.06, 0.095), (-0.115, 0.05)], 0.125, P2, 0.012, ort=(0, y, 0)),
        prisma('zehe', [(0.14, 0.0), (0.235, 0.0), (0.245, 0.028), (0.17, 0.075)], 0.085, P1, 0.008, ort=(0, y, 0)),
        kasten('ferse', (0.05, 0.07, 0.11), (-0.085, y, 0.11), P1, 0.008, dreh=(0, RAD(-18), 0)),
    ]
    # --- Arm links (Oberarm)
    schulter = [kasten('schulter', (0.21, 0.16, 0.15), (0, 0.355, 1.535), P2, 0.02, oben=(0.7, 0.6)),
                kasten('schulterstreif', (0.11, 0.075, 0.02), (0, 0.355, 1.612), PR, 0.006)]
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
        stab('lauf', (0.01, yr, 0.92), (0.01, yr, 0.74), 0.034, MD, 8),
        ring('huelse', (0.01, yr, 0.915), (0.01, yr, 0.86), 0.052, 0.03, ME, 8, fase=0.008),
        ring('muendung', (0.01, yr, 0.76), (0.01, yr, 0.68), 0.05, 0.026, P1, 8, fase=0.008),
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
    klinge = [prisma('klinge', [(-0.16, 1.44), (-0.215, 1.42), (-0.37, 1.67), (-0.34, 1.72), (-0.19, 1.54)], 0.026, P1, 0.006, ort=(0, 0.085, 0)),
              prisma('klingenspitze', [(-0.30, 1.585), (-0.375, 1.665), (-0.34, 1.73), (-0.285, 1.655)], 0.032, PR, 0.005, ort=(0, 0.085, 0))]
    drehe(klinge, (-0.18, 0.085, 1.45), (RAD(-14), 0, 0))
    R += paar(klinge)
    R += paar(kasten('rippe', (0.10, 0.014, 0.05), (0.02, 0.2, 1.36), PR, 0.004, dreh=(RAD(-25), 0, 0)))
    # --- Kopf: Keil mit Visierband und Kammflosse
    K = T['kopf']
    kopf = [(-0.10, 1.66), (-0.095, 1.79), (-0.01, 1.84), (0.085, 1.80), (0.125, 1.725), (0.105, 1.66)]
    K.append(prisma('kopf', kopf, 0.165, P1, 0.016))
    (mx, mz), w, l = auf_schraege(kopf[3], kopf[4], 0.02, 0.006)
    K.append(kasten('visier', (0.02, 0.172, 0.042), (mx, 0, mz), AUGE, 0.004, dreh=(0, w, 0)))
    K.append(kasten('kinn', (0.05, 0.12, 0.05), (0.10, 0, 1.678), P2, 0.008))
    K.append(prisma('kamm', [(-0.09, 1.80), (0.03, 1.825), (-0.05, 1.905), (-0.15, 1.89)], 0.022, PR, 0.005))
    K.append(stab('ohren', (-0.02, -0.095, 1.73), (-0.02, 0.095, 1.73), 0.032, ME, 8, fase=0.006))
    return baue('laeufer', T, G, glieder('laeufer'), {'muendung': ((0.01, yr, 0.68), 'unterarm_r')})


# ------------------------------------------------------------------------------------------------ Ausgabe

def saeubere_glb(pfad):
    """Blender hängt bei gleichen Namen '.001' an – im GLB sollen die Teile aller Roboter gleich heißen."""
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


MODELLE = [spaeher, laeufer]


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
    saeubere_glb(ZIEL)
    for o in wurzeln:
        bericht(o)
    print('Materialien:', ' '.join(sorted(m.name for m in bpy.data.materials if m.users)))
    print('geschrieben', ZIEL)


if __name__ == '__main__':
    main()
