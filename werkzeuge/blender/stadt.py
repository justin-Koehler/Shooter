"""Straßenmöbel und Bäume für die Stadt -> modelle/stadt.glb

Aufruf (ohne Argumente):  <python-mit-bpy> werkzeuge/blender/stadt.py
Zum Ausprobieren einzelner Modelle:  stadt.py hydrant,poller /tmp/probe.glb

Achsen (siehe doku/modelle.md): z oben, +x zeigt zur Straße, Ursprung am Boden. Jedes Modell ist ein
zusammengefügtes Netz auf oberster Ebene. Materialnamen "<art>_<rrggbb>".
"""
import sys, os, math, random

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

import bpy, bmesh
from mathutils import Vector, Matrix, Euler, noise
from mathutils.bvhtree import BVHTree
from gemeinsam import leeren, mat, fuege, dreiecke, exportiere

PI = math.pi
rad = math.radians


# ------------------------------------------------------------------------------------------------
# Helfer
# ------------------------------------------------------------------------------------------------

def _objekt(name, bm, materialien, knick=None):
    """bmesh -> Objekt in der Szene. knick (Grad): Kanten ab diesem Winkel werden hart."""
    me = bpy.data.meshes.new(name)
    for f in bm.faces:
        f.smooth = True
    bm.to_mesh(me)
    bm.free()
    for m in materialien:
        me.materials.append(m)
    if knick is not None:
        me.set_sharp_from_angle(angle=rad(knick))
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def _achse(achse):
    """Drehung, die die z-Achse auf die gewünschte Achse legt."""
    if isinstance(achse, str):
        achse = {'z': (0, 0, 1), '-z': (0, 0, -1), 'x': (1, 0, 0), '-x': (-1, 0, 0), 'y': (0, 1, 0), '-y': (0, -1, 0)}[achse]
    v = Vector(achse).normalized()
    if v.z > 0.99999:
        return Matrix.Identity(4)
    return v.to_track_quat('Z', 'Y').to_matrix().to_4x4()


def dreh(name, profil, material, n=12, ort=(0, 0, 0), achse='z', unten=True, oben=True, knick=30, phase=0.0, oval=(1, 1)):
    """Drehkörper. profil = [(r, h) oder (r, h, material)], von unten nach oben an der Außenseite entlang
    (läuft das Profil innen wieder hinunter, zeigen die Flächen dort nach innen – für offene Rohre).
    Ein Material im Profilpunkt gilt ab diesem Abschnitt. Ringkanten werden hart, wenn das Profil dort
    um mehr als 'knick' Grad abknickt; rundherum bleibt alles weich."""
    bm = bmesh.new()
    mats = []

    def mi(m):
        if m not in mats:
            mats.append(m)
        return mats.index(m)
    akt = mi(material)
    ringe, segmat = [], []
    for p in profil:
        r, h = p[0], p[1]
        if len(p) > 2:
            akt = mi(p[2])
        segmat.append(akt)
        if r < 1e-6:
            ringe.append([bm.verts.new((0, 0, h))])
        else:
            ringe.append([bm.verts.new((r * oval[0] * math.cos(phase + 2 * PI * j / n), r * oval[1] * math.sin(phase + 2 * PI * j / n), h)) for j in range(n)])
    for i in range(len(ringe) - 1):
        a, b = ringe[i], ringe[i + 1]
        if len(a) == 1 and len(b) == 1:
            continue
        for j in range(n):
            k = (j + 1) % n
            if len(a) == 1:
                f = bm.faces.new((a[0], b[k], b[j]))
            elif len(b) == 1:
                f = bm.faces.new((a[j], a[k], b[0]))
            else:
                f = bm.faces.new((a[j], a[k], b[k], b[j]))
            f.material_index = segmat[i]
    if unten and len(ringe[0]) > 1:
        bm.faces.new(list(reversed(ringe[0]))).material_index = segmat[0]
    if oben and len(ringe[-1]) > 1:
        bm.faces.new(ringe[-1]).material_index = segmat[-2]
    for i, ring in enumerate(ringe):
        if len(ring) == 1:
            continue
        if i == 0 or i == len(ringe) - 1:
            hart = True
        else:
            d1 = Vector((profil[i][0] - profil[i - 1][0], profil[i][1] - profil[i - 1][1]))
            d2 = Vector((profil[i + 1][0] - profil[i][0], profil[i + 1][1] - profil[i][1]))
            hart = d1.length < 1e-9 or d2.length < 1e-9 or d1.angle(d2) > rad(knick)
        if hart:
            for j in range(n):
                e = bm.edges.get((ring[j], ring[(j + 1) % n]))
                if e:
                    e.smooth = False
    bm.transform(Matrix.Translation(ort) @ _achse(achse))
    return _objekt(name, bm, mats)


def rohr(name, punkte, r, material, n=6, zu=(True, True), knick=40, start=None):
    """Rohr entlang einer Punktfolge. r = Zahl oder Liste (ein Radius je Punkt)."""
    P = [Vector(p) for p in punkte]
    m = len(P)
    R = list(r) if isinstance(r, (list, tuple)) else [r] * m
    T = [(P[min(i + 1, m - 1)] - P[max(i - 1, 0)]).normalized() for i in range(m)]
    N = Vector(start) if start else (Vector((0, 1, 0)) if abs(T[0].y) < 0.9 else Vector((1, 0, 0)))
    bm = bmesh.new()
    ringe, hart = [], []
    for i in range(m):
        N = (N - T[i] * N.dot(T[i])).normalized()
        B = T[i].cross(N)
        streck, mv = 0.0, None
        if 0 < i < m - 1:
            d1, d2 = (P[i] - P[i - 1]).normalized(), (P[i + 1] - P[i]).normalized()
            w = d1.angle(d2)
            hart.append(w > rad(knick))
            if w > 1e-3:
                mv = (d1 - d2).normalized()
                streck = 1 / math.cos(w / 2) - 1
        else:
            hart.append(zu[0] if i == 0 else zu[1])
        ring = []
        for j in range(n):
            a = 2 * PI * j / n
            v = (N * math.cos(a) + B * math.sin(a)) * R[i]
            if mv is not None:
                v += mv * v.dot(mv) * streck
            ring.append(bm.verts.new(P[i] + v))
        ringe.append(ring)
    for i in range(m - 1):
        a, b = ringe[i], ringe[i + 1]
        for j in range(n):
            k = (j + 1) % n
            bm.faces.new((a[j], a[k], b[k], b[j]))
    if zu[0]:
        bm.faces.new(list(reversed(ringe[0])))
    if zu[1]:
        bm.faces.new(ringe[-1])
    for i, ring in enumerate(ringe):
        if hart[i]:
            for j in range(n):
                bm.edges.get((ring[j], ring[(j + 1) % n])).smooth = False
    return _objekt(name, bm, [material])


def _kanten(bm, welche):
    """Kanten eines achsparallelen Quaders auswählen: 'alle', 'x', 'y', 'z', 'oben', 'unten', mit + verbunden."""
    if welche == 'alle':
        return list(bm.edges)
    zmax = max(v.co.z for v in bm.verts)
    zmin = min(v.co.z for v in bm.verts)
    out = []
    for e in bm.edges:
        d = e.verts[1].co - e.verts[0].co
        ax = 'x' if abs(d.x) > 1e-9 else ('y' if abs(d.y) > 1e-9 else 'z')
        for w in welche.split('+'):
            if w == ax or (w == 'oben' and e.verts[0].co.z == zmax and e.verts[1].co.z == zmax) or \
                    (w == 'unten' and e.verts[0].co.z == zmin and e.verts[1].co.z == zmin):
                out.append(e)
                break
    return out


def kiste(name, groesse, ort, material, fase=0.0, kanten='alle', grad=(0, 0, 0), knick=60, zieh=None):
    """Quader (volle Kantenlängen, ort = Mitte). fase bricht die gewählten Kanten mit einer Fläche; mit weicher
    Schattierung und gewichteten Normalen wirkt das wie eine runde Kante. zieh = (sx, sy) zieht die Oberseite
    zusammen/auseinander (Kegelstumpf)."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * groesse[0], v.co.y * groesse[1], v.co.z * groesse[2]))
        if zieh and v.co.z > 0:
            v.co.x *= zieh[0]
            v.co.y *= zieh[1]
    if fase > 0:
        bmesh.ops.bevel(bm, geom=_kanten(bm, kanten), offset=fase, offset_type='OFFSET', segments=1, profile=0.5, affect='EDGES', clamp_overlap=True)
    bm.transform(Matrix.Translation(ort) @ Euler((rad(grad[0]), rad(grad[1]), rad(grad[2]))).to_matrix().to_4x4())
    return _objekt(name, bm, [material], knick)


def _ebene(ebene, a, b, c):
    return {'xy': (a, b, c), 'xz': (a, c, b), 'yz': (c, a, b)}[ebene]


def loft(name, ringe, material, zu=(True, True), knick=35, materialien=None):
    """Verbindet Ringe aus gleich vielen 3D-Punkten zu einem Körper; Normalen werden nach außen gerichtet.
    materialien: optional ein Material je Band (zwischen Ring i und i+1)."""
    bm = bmesh.new()
    mats = [material]
    V = [[bm.verts.new(p) for p in ring] for ring in ringe]
    n = len(V[0])
    for i in range(len(V) - 1):
        for j in range(n):
            k = (j + 1) % n
            f = bm.faces.new((V[i][j], V[i][k], V[i + 1][k], V[i + 1][j]))
            if materialien:
                if materialien[i] not in mats:
                    mats.append(materialien[i])
                f.material_index = mats.index(materialien[i])
    if zu[0]:
        bm.faces.new(list(reversed(V[0])))
    if zu[1]:
        bm.faces.new(V[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _objekt(name, bm, mats, knick)


def prisma(name, umriss, tiefe, material, ebene='xz', mitte=0.0, knick=35, fase=0.0):
    """Umriss (a, b) in der Ebene, 'tiefe' entlang der dritten Achse um 'mitte'. fase zieht die Stirnflächen ein."""
    c0, c1 = mitte - tiefe / 2, mitte + tiefe / 2
    if fase > 0:
        sx = sum(p[0] for p in umriss) / len(umriss)
        sy = sum(p[1] for p in umriss) / len(umriss)
        # Umriss um 'fase' nach innen versetzen (einfach über die Eckennormalen)
        innen = _versetzt(umriss, -fase)
        ringe = [[_ebene(ebene, a, b, c0) for a, b in innen], [_ebene(ebene, a, b, c0 + fase) for a, b in umriss],
                 [_ebene(ebene, a, b, c1 - fase) for a, b in umriss], [_ebene(ebene, a, b, c1) for a, b in innen]]
        return loft(name, ringe, material, knick=knick)
    return loft(name, [[_ebene(ebene, a, b, c0) for a, b in umriss], [_ebene(ebene, a, b, c1) for a, b in umriss]], material, knick=knick)


def _versetzt(umriss, d):
    """Geschlossenen 2D-Umriss um d nach außen (d > 0) oder innen versetzen."""
    n = len(umriss)
    fl = sum(umriss[i][0] * umriss[(i + 1) % n][1] - umriss[(i + 1) % n][0] * umriss[i][1] for i in range(n))
    s = 1 if fl > 0 else -1
    out = []
    for i in range(n):
        p0, p1, p2 = Vector(umriss[i - 1]), Vector(umriss[i]), Vector(umriss[(i + 1) % n])
        d1, d2 = (p1 - p0).normalized(), (p2 - p1).normalized()
        n1, n2 = Vector((d1.y, -d1.x)) * s, Vector((d2.y, -d2.x)) * s
        mnorm = (n1 + n2)
        if mnorm.length < 1e-6:
            mnorm = n1
        mnorm.normalize()
        k = d / max(0.35, mnorm.dot(n1))
        out.append((p1.x + mnorm.x * k, p1.y + mnorm.y * k))
    return out


def band(name, linie, breite, dicke, material, ebene='yz', mitte=0.0, knick=35, fase=0.0):
    """Flacher Stab entlang einer 2D-Linie (für Gusseisen-Wangen, Bügel). breite = Zahl oder Liste je Punkt."""
    P = [Vector(p) for p in linie]
    m = len(P)
    W = list(breite) if isinstance(breite, (list, tuple)) else [breite] * m
    li, re = [], []
    for i in range(m):
        d1 = (P[i] - P[i - 1]).normalized() if i > 0 else (P[1] - P[0]).normalized()
        d2 = (P[i + 1] - P[i]).normalized() if i < m - 1 else d1
        n1, n2 = Vector((-d1.y, d1.x)), Vector((-d2.y, d2.x))
        nm = (n1 + n2).normalized()
        k = W[i] / 2 / max(0.4, nm.dot(n1))
        li.append((P[i].x + nm.x * k, P[i].y + nm.y * k))
        re.append((P[i].x - nm.x * k, P[i].y - nm.y * k))
    return prisma(name, li + list(reversed(re)), dicke, material, ebene, mitte, knick, fase)


def klumpen(name, ort, radien, material, stufen=2, rausch=0.18, freq=1.3, saat=0.0, grad=(0, 0, 0), unten=1.0, knick=None):
    """Unregelmäßiger Klumpen (Laub, Müllsack): Ikosaeder-Kugel, mit Rauschen verbeult, unten abgeflacht."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=stufen, radius=1.0)
    for v in bm.verts:
        p = v.co.copy()
        f = 1 + rausch * 2.2 * noise.noise(p * freq + Vector((saat * 7.31, saat * 3.17, saat * 5.93)))
        f += rausch * 0.9 * noise.noise(p * freq * 2.7 + Vector((saat * 1.7, 9.1, saat)))
        p *= f
        if p.z < 0:
            p.z *= unten
        v.co = Vector((p.x * radien[0], p.y * radien[1], p.z * radien[2]))
    bm.transform(Matrix.Translation(ort) @ Euler((rad(grad[0]), rad(grad[1]), rad(grad[2]))).to_matrix().to_4x4())
    return _objekt(name, bm, [material], knick)


def uv_wuerfel(o, massstab=0.4):
    """UVs aus drei Richtungen (je Fläche die Achse, in die sie am meisten zeigt) – für die Blatt-Textur."""
    me = o.data
    uv = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        nx, ny, nz = abs(p.normal.x), abs(p.normal.y), abs(p.normal.z)
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co
            if nz >= nx and nz >= ny:
                uv.data[li].uv = (c.x * massstab, c.y * massstab)
            elif nx >= ny:
                uv.data[li].uv = (c.y * massstab, c.z * massstab)
            else:
                uv.data[li].uv = (c.x * massstab, c.z * massstab)


def fertig(name, teile, gewichtet=True):
    """Fügt die Teile zusammen. gewichtet: Normalen nach Flächengröße gewichten – große Flächen bleiben eben,
    gefaste Kanten wirken rund."""
    o = fuege(name, teile)
    if gewichtet:
        md = o.modifiers.new('wn', 'WEIGHTED_NORMAL')
        md.keep_sharp = True
        md.weight = 50
        md.mode = 'FACE_AREA'
        bpy.ops.object.modifier_apply(modifier=md.name)
    return o


def schraube(ort, r, material, achse='z', h=None, n=6):
    """Kleiner Schrauben-/Mutternkopf."""
    h = h or r * 0.8
    return dreh('schraube', [(r, 0), (r, h)], material, n=n, ort=ort, achse=achse, unten=False)


def kreis(n, r, phase=0.0):
    return [(r * math.cos(phase + 2 * PI * j / n), r * math.sin(phase + 2 * PI * j / n)) for j in range(n)]


# Farben, die öfter vorkommen
EISEN = '1c1e20'
STAHL = '8e9296'
DUNKEL = '101010'


# ------------------------------------------------------------------------------------------------
# Laternen und Ampel
# ------------------------------------------------------------------------------------------------

def laterne():
    g = mat('metall', '2c3a32')
    k = mat('metall', '6a6e70')
    T = []
    # Fuß (zehneckig, eine Fläche zeigt zum Gehweg) mit Wartungsklappe und Ankerschrauben
    ph = rad(18)
    T.append(dreh('fuss', [(0.2, 0), (0.2, 0.035), (0.158, 0.06), (0.145, 0.52), (0.125, 0.64), (0.1, 0.72), (0.1, 0.75)], g, n=10, phase=ph, unten=False, oben=False))
    T.append(kiste('klappe', (0.012, 0.085, 0.26), (-0.146, 0, 0.3), g, fase=0.004, grad=(0, -3.2, 0)))
    T.append(schraube((-0.153, 0, 0.385), 0.009, mat('chrom', 'b0b4b8'), achse='-x', h=0.006))
    for j in range(4):
        a = rad(45 + 90 * j)
        T.append(schraube((0.178 * math.cos(a), 0.178 * math.sin(a), 0.035), 0.017, k, h=0.022))
    # Mast und Peitschen-Ausleger in einem Zug
    P = [(0, 0, 0.7), (0, 0, 7.72)]
    R = [0.088, 0.062]
    for w in (22, 42, 60, 76):
        P.append((0.9 * (1 - math.cos(rad(w))), 0, 7.72 + 0.78 * math.sin(rad(w))))
        R.append(0.06 - 0.008 * w / 76)
    ex, ez = P[-1][0], P[-1][2]
    P.append((2.16, 0, ez + (2.16 - ex) * 0.184))
    R.append(0.046)
    T.append(rohr('mast', P, R, g, n=10, zu=(False, False), start=(0, 1, 0)))
    zh = P[-1][2]            # Höhe, in der der Ausleger im Kopf ankommt (≈ 8,75)
    # Lampenkopf ("Cobra head"): flache Unterseite, gewölbter Rücken
    def schnitt(x, w, zb, zm, h):
        pts = [(x, w * 0.86, zb), (x, w, zm - (zm - zb) * 0.25)]
        for i in range(1, 6):
            a = PI * i / 6
            pts.append((x, w * math.cos(a) * (1.0 if i in (1, 5) else 1.0), zm + h * math.sin(a) ** 0.8))
        pts += [(x, -w, zm - (zm - zb) * 0.25), (x, -w * 0.86, zb)]
        return pts
    S = [schnitt(2.07, 0.058, zh - 0.05, zh - 0.005, 0.06), schnitt(2.17, 0.1, 8.664, 8.735, 0.078), schnitt(2.36, 0.168, 8.66, 8.722, 0.11),
         schnitt(2.62, 0.178, 8.66, 8.716, 0.118), schnitt(2.86, 0.165, 8.66, 8.708, 0.098), schnitt(2.965, 0.105, 8.668, 8.702, 0.055)]
    T.append(loft('kopf', S, k, knick=50))
    # Leuchtscheibe an der Unterseite
    aussen = [(2.2, -0.072), (2.31, -0.128), (2.84, -0.13), (2.905, -0.082), (2.905, 0.082), (2.84, 0.13), (2.31, 0.128), (2.2, 0.072)]
    innen = _versetzt(aussen, -0.018)
    T.append(loft('licht', [[(x, y, 8.667) for x, y in aussen], [(x, y, 8.64) for x, y in innen]], mat('lichtlampe', 'ffffff'), knick=30))
    # Dämmerungsschalter auf dem Rücken, Klemmschelle am Hals
    T.append(dreh('schalter', [(0.028, 8.80), (0.028, 8.865), (0.018, 8.88)], mat('matt', '2a3440'), n=6, ort=(2.52, 0, 0), unten=False))
    T.append(dreh('schelle', [(0.058, -0.05), (0.066, -0.04), (0.066, 0.04), (0.058, 0.05)], k, n=10, ort=(2.05, 0, zh - 0.02), achse=(1, 0, 0.184), unten=False, oben=False))
    return fertig('laterne', T)


def _ampelkasten(T, x, y_vorn, zs, gelb, schwarz):
    """Gelbes Gehäuse mit drei dunklen Linsenmulden, Schirmen und schwarzem Rückblech. Vorderseite bei y_vorn, zeigt nach +y."""
    zo, zu = zs[0] + 0.18, zs[-1] - 0.18
    zm, h = (zo + zu) / 2, zo - zu
    T.append(kiste('kasten', (0.34, 0.19, h), (x, y_vorn - 0.095, zm), gelb, fase=0.018))
    # Rückblech (Kontrastblende) und drei Wartungsdeckel hinten
    T.append(kiste('blech', (0.58, 0.012, h + 0.2), (x, y_vorn - 0.105, zm), schwarz, fase=0.05, kanten='y'))
    for z in zs:
        T.append(kiste('deckel', (0.27, 0.012, 0.25), (x, y_vorn - 0.193, z), gelb, fase=0.006, kanten='y'))
        # Mulde: dunkler Teller, vor dem das Spiel die leuchtende Scheibe setzt
        T.append(dreh('mulde', [(0.121, 0), (0.118, 0.022)], schwarz, n=10, ort=(x, y_vorn, z), achse='y', unten=False, phase=rad(18)))
        # Schirm: außen gelb, innen schwarz, vorn schräg abgeschnitten
        bm = bmesh.new()
        auss, inn, n = [], [], 6
        for i in range(n + 1):
            a = rad(-25 + 230 * i / n)
            lang = 0.085 + 0.125 * max(0.0, math.sin(a)) ** 0.7
            for liste, r in ((auss, 0.131), (inn, 0.123)):
                cx, cz = x + r * math.cos(a), z + r * math.sin(a)
                liste.append((bm.verts.new((cx, y_vorn - 0.004, cz)), bm.verts.new((cx, y_vorn + lang, cz))))
        for i in range(n):
            bm.faces.new((auss[i][0], auss[i + 1][0], auss[i + 1][1], auss[i][1])).material_index = 0
            bm.faces.new((inn[i][1], inn[i + 1][1], inn[i + 1][0], inn[i][0])).material_index = 1
            bm.faces.new((auss[i][1], auss[i + 1][1], inn[i + 1][1], inn[i][1])).material_index = 0
        for i in (0, n):
            f = bm.faces.new((auss[i][0], auss[i][1], inn[i][1], inn[i][0]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        T.append(_objekt('schirm', bm, [gelb, schwarz], 50))


def ampel():
    s = mat('metall', '7d8286')
    gelb = mat('metall', 'd9a30b')
    schwarz = mat('matt', DUNKEL)
    T = []
    T.append(dreh('mast', [(0.21, 0), (0.21, 0.04), (0.16, 0.075), (0.14, 0.62), (0.1, 0.8), (0.078, 6.56), (0.09, 6.585), (0.09, 6.64), (0, 6.7)], s, n=10, unten=False))
    for j in range(4):
        a = rad(45 + 90 * j)
        T.append(schraube((0.185 * math.cos(a), 0.185 * math.sin(a), 0.04), 0.018, s, h=0.024))
    # Ausleger mit Schelle am Mast und Zugstange von der Mastspitze
    T.append(rohr('arm', [(0, 0, 6.3), (6.6, 0, 6.3)], [0.066, 0.044], s, n=8, zu=(False, True), start=(0, 1, 0)))
    T.append(dreh('schelle', [(0.082, 6.19), (0.097, 6.205), (0.097, 6.395), (0.082, 6.41)], s, n=10, unten=False, oben=False))
    T.append(rohr('zug', [(0.04, 0, 6.62), (2.7, 0, 6.34)], 0.013, s, n=4, zu=(False, False)))
    # Gehäuse am Ausleger: Linsen bei y = 0,03, Vorderseite y = 0
    _ampelkasten(T, 6.0, 0.0, (5.85, 5.55, 5.25), gelb, schwarz)
    T.append(kiste('haenger', (0.07, 0.07, 0.3), (6.0, -0.075, 6.17), s, fase=0.012, kanten='z'))
    T.append(dreh('klemme', [(0.062, -0.06), (0.062, 0.06)], s, n=8, ort=(6.0, 0, 6.3), achse='x'))
    # Gehäuse am Mast: Linsen bei y = 0,43, Vorderseite y = 0,40
    _ampelkasten(T, 0.0, 0.40, (3.85, 3.55, 3.25), gelb, schwarz)
    for z in (3.93, 3.17):
        T.append(kiste('halter', (0.06, 0.2, 0.05), (0, 0.13, z), s))
    # Fußgänger-Taster
    T.append(kiste('taster', (0.1, 0.06, 0.15), (0, -0.115, 1.12), gelb, fase=0.012))
    T.append(dreh('knopf', [(0.024, 0), (0.02, 0.012)], mat('chrom', 'c0c4c8'), n=8, ort=(0, -0.145, 1.1), achse='-y', unten=False))
    return fertig('ampel', T)


def parklaterne():
    e = mat('metall', EISEN)
    T = []
    T.append(dreh('pfahl', [(0.2, 0), (0.2, 0.05), (0.165, 0.085), (0.15, 0.3), (0.172, 0.335), (0.172, 0.375), (0.122, 0.45), (0.105, 0.9), (0.122, 0.935),
                            (0.122, 0.975), (0.078, 1.05), (0.055, 3.13), (0.078, 3.17), (0.078, 3.21), (0.055, 3.25), (0.05, 3.37), (0.095, 3.45), (0.15, 3.515),
                            (0.162, 3.555), (0.13, 3.59)], e, n=10, unten=False))
    # Leitersprosse unter dem Kopf (klassisch an alten Laternen)
    T.append(rohr('sprosse', [(0, -0.3, 2.98), (0, 0.3, 2.98)], 0.016, e, n=6))
    for sy in (-1, 1):
        T.append(klumpen('knauf', (0, sy * 0.3, 2.98), (0.032, 0.032, 0.032), e, stufen=1, rausch=0))
    # Leuchtkugel
    prof = [(0, 3.56)] + [(0.26 * math.sin(PI * i / 8), 3.82 - 0.26 * math.cos(PI * i / 8)) for i in range(1, 8)] + [(0, 4.08)]
    T.append(dreh('kugel', prof, mat('lichtlampe', 'ffffff'), n=12, knick=80))
    # Haube mit Spitze
    T.append(dreh('haube', [(0.158, 4.015), (0.125, 4.06), (0.05, 4.085), (0.028, 4.1), (0.036, 4.115), (0, 4.14)], e, n=10, unten=False))
    return fertig('parklaterne', T)


# ------------------------------------------------------------------------------------------------
# Kleinteile
# ------------------------------------------------------------------------------------------------

def hydrant():
    rot = mat('metall', 'b0241c')
    silber = mat('metall', 'b8bab4')
    T = []
    T.append(dreh('rumpf', [(0.168, 0), (0.168, 0.034), (0.118, 0.05), (0.106, 0.075), (0.106, 0.36), (0.126, 0.38), (0.126, 0.4), (0.118, 0.42), (0.118, 0.545),
                            (0.138, 0.56), (0.138, 0.585), (0.118, 0.595, silber), (0.1, 0.655), (0.062, 0.7), (0.034, 0.715)], rot, n=10, unten=False))
    T.append(dreh('mutter', [(0.03, 0.71), (0.03, 0.755)], silber, n=5, unten=False))
    for j in range(6):
        a = rad(30 + 60 * j)
        T.append(schraube((0.145 * math.cos(a), 0.145 * math.sin(a), 0.034), 0.014, rot, h=0.016, n=5))
    # zwei Schlauchanschlüsse seitlich, ein großer Anschluss zur Straße
    for achse, r, l in (('y', 0.05, 0.19), ('-y', 0.05, 0.19), ('x', 0.066, 0.2)):
        T.append(dreh('stutzen', [(r, 0.08), (r, l - 0.045), (r * 1.3, l - 0.04), (r * 1.3, l)], rot, n=8, ort=(0, 0, 0.475), achse=achse, unten=False))
        T.append(dreh('kappe', [(r * 0.52, l), (r * 0.52, l + 0.022)], silber, n=5, ort=(0, 0, 0.475), achse=achse, unten=False))
    return fertig('hydrant', T)


# ------------------------------------------------------------------------------------------------
# Zusammenbau
# ------------------------------------------------------------------------------------------------

GRENZEN = {}
MODELLE = [(laterne, 900), (ampel, 900), (parklaterne, 900), (hydrant, 700)]


def main():
    nur = sys.argv[1].split(',') if len(sys.argv) > 1 else None
    ziel = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HIER, '..', '..', 'modelle', 'stadt.glb')
    leeren()
    wurzeln = []
    for bau, grenze in MODELLE:
        if nur and bau.__name__ not in nur:
            continue
        o = bau()
        if isinstance(o, (list, tuple)):
            wurzeln += list(o)
        else:
            wurzeln.append(o)
            GRENZEN[o.name] = grenze
    os.makedirs(os.path.dirname(os.path.abspath(ziel)), exist_ok=True)
    exportiere(os.path.abspath(ziel), wurzeln)
    zu_viel = False
    for o in wurzeln:
        ecken = [o.matrix_world @ v.co for v in o.data.vertices]
        lo = [min(c[i] for c in ecken) for i in range(3)]
        hi = [max(c[i] for c in ecken) for i in range(3)]
        n, g = dreiecke(o), GRENZEN.get(o.name, 0)
        print('%-14s %5d/%-5d x %6.2f..%5.2f  y %6.2f..%5.2f  z %6.2f..%5.2f  %s' % (
            o.name, n, g, lo[0], hi[0], lo[1], hi[1], lo[2], hi[2], ','.join(sorted(m.name for m in o.data.materials))))
        if n > g:
            zu_viel = True
            print('   !!! zu viele Dreiecke')
    if zu_viel:
        sys.exit(1)


if __name__ == '__main__':
    main()
