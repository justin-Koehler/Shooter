"""Helfer für die Straßenmöbel (strasse.py): Drehkörper, Flacheisen-Schnörkel, flache Schrift, Bildflächen, Wickeln.

Blender: z oben, Vorderseite -y. Alles baut Mesh-Daten direkt (from_pydata), Stoffe über gemeinsam.mat.
'+bild' in sys.argv -> feine Fassung fürs Probebild (mehr Ecken, runde Fasen, glatte Schrift).
"""
import os, sys, math
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
import bpy, bmesh
from mathutils import Matrix, Vector
from gemeinsam import mat, quader, zylinder, kugel, fuege
import wache9 as W

PI = math.pi
FEIN = '+bild' in sys.argv
SCHRIFT = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
ROT = lambda a, ax='Z': Matrix.Rotation(a, 4, ax)
T = lambda x, y, z: Matrix.Translation((x, y, z))


def fein(grob, feiner):
    return feiner if FEIN else grob


def r(o, w, grenze=0.008):
    """Fase: im Bild fein (3 Segmente), im Spiel 1 Segment, ganz kleine fallen weg."""
    if FEIN:
        return W.runde(o, w, 3) if w > 0 else o
    return o if w < grenze else W.runde(o, w, 1)


def kasten(gr, ort, m, fase=0.02, dreh=(0, 0, 0)):
    """Quader mit gefasten Kanten (gewichtete Normalen)."""
    return r(quader('t', gr, ort, m, 0, dreh), fase)


def bolzen(ort, m, rad=0.018, lang=0.012, achse='-y'):
    """Bolzenkopf (Sechskant mit flacher Kuppe), zeigt entlang achse."""
    o = dreh([(rad, -0.004), (rad, lang), (0, lang + rad * 0.35)], m, 6, deckel=False)
    D = {'-y': ROT(PI / 2, 'X'), '+y': ROT(-PI / 2, 'X'), '+x': ROT(PI / 2, 'Y'), '-x': ROT(-PI / 2, 'Y'), '+z': ROT(0), '-z': ROT(PI, 'X')}[achse]
    return setze(o, D, T(*ort))


def kanten(o, grad=40):
    """Weich schattiert, Kanten über 'grad' hart."""
    bm = bmesh.new(); bm.from_mesh(o.data)
    for f in bm.faces:
        f.smooth = True
    g = math.radians(grad)
    for e in bm.edges:
        if len(e.link_faces) != 2 or e.calc_face_angle(0) > g:
            e.smooth = False
    bm.to_mesh(o.data); bm.free()
    return o


def netz(v, f, m, name='t', normalen=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], [tuple(x) for x in f])
    if normalen:
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if m is not None:
        me.materials.append(m)
    return o


def welt(o):
    """Lage und Drehung ins Mesh einrechnen."""
    o.data.transform(o.matrix_world); o.matrix_world = Matrix.Identity(4)
    return o


def setze(o, *mats):
    welt(o)
    for M in mats:
        o.data.transform(M)
    return o


def dreh(profil, m, ecken=12, ort=(0, 0, 0), stern=0.0, phase=None, hart=40, deckel=True):
    """Drehkörper um z. profil [(r, z)] von unten nach oben; r == 0 ist eine Spitze. stern > 0: Kanneluren.
    deckel: True, False, 'u' oder 'o' (nur unten/oben zu; verdeckte Deckel sparen)."""
    n = ecken; ph = (1.5 * PI - PI / n) % (2 * PI / n) if phase is None else phase      # flache Seite nach -y
    v, f, ringe = [], [], []
    for rr, z in profil:
        if rr <= 1e-6:
            ringe.append([len(v)]); v.append((0, 0, z)); continue
        ring = []
        for k in range(n):
            a = ph + 2 * PI * k / n; q = rr * (1 - stern) if stern and k % 2 else rr
            ring.append(len(v)); v.append((q * math.cos(a), q * math.sin(a), z))
        ringe.append(ring)
    for A, B in zip(ringe, ringe[1:]):
        if len(A) == 1 and len(B) == 1:
            continue
        if len(A) == 1:
            f += [(A[0], B[(k + 1) % n], B[k]) for k in range(n)]
        elif len(B) == 1:
            f += [(A[k], A[(k + 1) % n], B[0]) for k in range(n)]
        else:
            f += [(A[k], A[(k + 1) % n], B[(k + 1) % n], B[k]) for k in range(n)]
    if deckel in (True, 'u') and len(ringe[0]) > 1:
        f.append(ringe[0][::-1])
    if deckel in (True, 'o') and len(ringe[-1]) > 1:
        f.append(ringe[-1])
    o = netz([(x + ort[0], y + ort[1], z + ort[2]) for x, y, z in v], f, m, normalen=False)
    return kanten(o, hart)


def zug(pkt, quer, m, normale=(1, 0, 0), deckel=True, hart=50):
    """Querschnitt quer [(a, c)] (a entlang normale, c in der Ebene, gegen den Uhrzeigersinn) entlang der Linie pkt ziehen."""
    P = [Vector(p) for p in pkt]; N = Vector(normale).normalized(); n = len(quer)
    v, f = [], []
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        s = t.cross(N).normalized(); nn = s.cross(t).normalized()
        v += [p + nn * a + s * c for a, c in quer]
    for i in range(len(P) - 1):
        f += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
    if deckel:
        f += [list(range(n))[::-1], [(len(P) - 1) * n + k for k in range(n)]]
    return kanten(netz(v, f, m, normalen=False), hart)


def stab(pkt, b, h, m, normale=(1, 0, 0), deckel=True):
    """Flacheisen: b quer zur Ebene, h in der Ebene."""
    return zug(pkt, [(-b / 2, -h / 2), (b / 2, -h / 2), (b / 2, h / 2), (-b / 2, h / 2)], m, normale, deckel)


def rohr(pkt, rad, m, normale=(1, 0, 0), ecken=6, deckel=True):
    return zug(pkt, [(rad * math.cos(2 * PI * k / ecken), rad * math.sin(2 * PI * k / ecken)) for k in range(ecken)], m, normale, deckel, hart=70)


def spirale(mitte, u, v, r0, r1, a0, a1, n):
    """Punkte einer Spirale in der Ebene (u, v) um mitte, Radius r0 -> r1, Winkel a0 -> a1."""
    M, U, V = Vector(mitte), Vector(u), Vector(v)
    return [M + (r0 + (r1 - r0) * i / n) * (math.cos(a0 + (a1 - a0) * i / n) * U + math.sin(a0 + (a1 - a0) * i / n) * V) for i in range(n + 1)]


def linie(a, b, n=1):
    A, B = Vector(a), Vector(b)
    return [A.lerp(B, i / n) for i in range(n + 1)]


def flach(pkt, y, m, dicke=0.0):
    """Polygon [(x, z)] in der Ebene y, schaut nach -y. dicke > 0: Platte von y bis y + dicke."""
    if dicke:
        return kanten(W.prisma('t', pkt, y, y + dicke, m), 30)
    v = [(x, y, z) for x, z in pkt]
    a = sum(x0 * z1 - x1 * z0 for (x0, z0), (x1, z1) in zip(pkt, pkt[1:] + pkt[:1]))
    f = [list(range(len(v)))] if a > 0 else [list(range(len(v)))[::-1]]        # Normale nach -y
    o = netz(v, f, m, normalen=False)
    for p in o.data.polygons:
        p.use_smooth = False
    return o


def ring_xz(aussen, innen, y0, y1, m):
    """Rahmen zwischen zwei gleich langen Umrissen [(x, z)], von y0 bis y1."""
    n = len(aussen); v = [(x, y0, z) for x, z in aussen] + [(x, y0, z) for x, z in innen] + [(x, y1, z) for x, z in aussen] + [(x, y1, z) for x, z in innen]
    f = []
    for k in range(n):
        j = (k + 1) % n
        f += [(k, j, n + j, n + k), (2 * n + k, 3 * n + k, 3 * n + j, 2 * n + j), (k, 2 * n + k, 2 * n + j, j), (n + k, n + j, 3 * n + j, 3 * n + k)]
    return kanten(netz(v, f, m), 30)


def eck(n, rad, cx=0.0, cz=0.0, phase=0.0, sx=1.0):
    return [(cx + sx * rad * math.cos(phase + 2 * PI * k / n), cz + rad * math.sin(phase + 2 * PI * k / n)) for k in range(n)]


def rund_rechteck(b, h, rad, cx=0.0, cz=0.0, n=None):
    """Rechteck mit runden Ecken, gegen den Uhrzeigersinn."""
    n = n or fein(2, 4); p = []
    for k, (sx, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        mx, mz = cx + sx * (b / 2 - rad), cz + sz * (h / 2 - rad)
        for i in range(n + 1):
            a = k * PI / 2 + i * (PI / 2) / n
            p.append((mx + rad * math.cos(a), mz + rad * math.sin(a)))
    return p


def stern(n, ra, ri, cx=0.0, cz=0.0, phase=PI / 2):
    return [(cx + (ra if k % 2 == 0 else ri) * math.cos(phase + PI * k / n), cz + (ra if k % 2 == 0 else ri) * math.sin(phase + PI * k / n)) for k in range(2 * n)]


def band(x0, x1, z0, z1, y, m, n=1):
    """Flache Bildfläche, in x n-mal geteilt (zum Wickeln), schaut nach -y."""
    v = [(x0 + (x1 - x0) * i / n, y, z) for i in range(n + 1) for z in (z0, z1)]
    f = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]
    o = netz(v, f, m, normalen=False)
    for p in o.data.polygons:
        p.use_smooth = False
    return o


def schrift(text, groesse, ort, m, breit=None, hoch=None, beide=False, aus='CENTER'):
    """Flache Schrift in der x-z-Ebene, schaut nach -y, Mitte des Umrisses bei ort. breit/hoch: höchstens so groß.
    beide: zweite, gespiegelte Kopie bei +y (lesbar von hinten)."""
    bpy.ops.object.text_add(location=(0, 0, 0), rotation=(PI / 2, 0, 0))
    o = bpy.context.active_object; d = o.data
    if os.path.exists(SCHRIFT):
        d.font = bpy.data.fonts.load(SCHRIFT, check_existing=True)
    d.body = text; d.size = groesse; d.align_x = aus; d.resolution_u = fein(1, 3)
    bpy.ops.object.convert(target='MESH'); welt(o)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=groesse * 0.002); bm.to_mesh(o.data); bm.free()
    xs = [v.co.x for v in o.data.vertices]; zs = [v.co.z for v in o.data.vertices]
    s = 1.0
    if breit and max(xs) - min(xs) > breit:
        s = breit / (max(xs) - min(xs))
    if hoch and (max(zs) - min(zs)) * s > hoch:
        s = hoch / (max(zs) - min(zs))
    mx = (max(xs) + min(xs)) / 2 if aus == 'CENTER' else min(xs) if aus == 'LEFT' else max(xs)
    o.data.transform(T(-mx, 0, -(max(zs) + min(zs)) / 2)); o.data.transform(Matrix.Scale(s, 4))
    for v in o.data.vertices:
        v.co.y = 0
    o.data.transform(T(*ort))
    o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = False
    if beide:
        k = o.copy(); k.data = o.data.copy(); bpy.context.collection.objects.link(k)
        k.data.transform(T(-ort[0], -ort[1], 0)); k.data.transform(ROT(PI)); k.data.transform(T(ort[0], -ort[1], 0))
        return [o, k]
    return [o]


def wickle(objekte, R, winkel=0.0):
    """Flaches Bild (x-z-Ebene, y <= 0 vor der Fläche) um einen Zylinder mit Radius R wickeln, dann um z drehen."""
    for o in objekte:
        welt(o)
        for v in o.data.vertices:
            x, y, z = v.co; a = x / R; rr = R - y
            v.co = (rr * math.sin(a), -rr * math.cos(a), z)
        o.data.transform(ROT(winkel))
    return objekte


def kappe_vorn(r_, laenge, ort, m, ecken=None):
    """Schirm über einer Ampellinse: halbe Röhre (oben), offen nach vorn (-y)."""
    n = ecken or fein(5, 10); d = 0.012
    v, f = [], []
    for i in range(n + 1):
        a = PI * i / n
        for rr in (r_, r_ + d):
            for y in (0.0, -laenge):
                v.append((ort[0] + rr * math.cos(a), ort[1] + y, ort[2] + rr * math.sin(a)))
    for i in range(n):
        b, c = 4 * i, 4 * (i + 1)
        f += [(b, b + 1, c + 1, c), (b + 2, c + 2, c + 3, b + 3), (b, c, c + 2, b + 2), (b + 1, b + 3, c + 3, c + 1)]
    f += [(0, 2, 3, 1), (4 * n, 4 * n + 1, 4 * n + 3, 4 * n + 2)]
    return kanten(netz(v, f, m), 50)


def dreiecke(o):
    return sum(len(p.vertices) - 2 for p in o.data.polygons)
