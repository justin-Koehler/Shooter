"""Papierformen für Origami: gefaltete Röhren, Plissees, Blätter, Wellenmuster. Alles flach schattiert, jede Fläche leicht anders getönt."""
import math, random
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix

V = lambda x, y, z: Vector((x, y, z))
ZUFALL = random.Random(7)


# ------------------------------------------------------------------------------------------------ Stoffe

def wellenbild(name, grund, linie, n=512):
    """Kachelbares Seigaiha-Muster (japanische Wellen) als Bild."""
    y, x = np.mgrid[0:n, 0:n] / n
    out = np.zeros((n, n)); fertig = np.zeros((n, n), bool)
    # Reihen von unten nach oben: tiefere Reihen liegen vorn
    for reihe in range(-1, 6):
        cy = reihe * 0.25
        for k in range(-1, 3):
            cx = k * 0.5 + (0.25 if reihe % 2 else 0) + 0.25
            r = np.hypot(x - cx, y - cy) / 0.25
            da = (r <= 1.0) & ~fertig
            ring = ((r > 0.90) | ((r > 0.60) & (r < 0.72)) | (r < 0.36) & (r > 0.24))
            out[da] = ring[da]; fertig |= da
    g, l = np.array(grund), np.array(linie)
    rgba = np.ones((n, n, 4)); rgba[..., :3] = g + (l - g) * out[..., None]
    im = bpy.data.images.new(name, n, n); im.colorspace_settings.name = 'sRGB'
    im.pixels = rgba.astype(np.float32).ravel().tolist(); im.pack()
    return im


def papier(name, farbe, bild=None, rauh=0.62, leucht=0.0, durch=0.12):
    """Papierstoff: Farbe (sRGB 0..1) oder Muster, Tönung je Fläche aus dem Attribut 'ton', feine Fasern."""
    lin = lambda c: tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04 else v / 12.92 for v in c) + (1,)
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    N = nt.nodes.new; L = nt.links.new
    ton = N('ShaderNodeAttribute'); ton.attribute_name = 'ton'
    mix = N('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs['Factor'].default_value = 1
    if bild:
        t = N('ShaderNodeTexImage'); t.image = bild; L(t.outputs['Color'], mix.inputs['A'])
    else:
        mix.inputs['A'].default_value = lin(farbe)
    L(ton.outputs['Color'], mix.inputs['B']); L(mix.outputs['Result'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rauh
    r = N('ShaderNodeTexNoise'); r.inputs['Scale'].default_value = 140; r.inputs['Detail'].default_value = 6
    bu = N('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.10; bu.inputs['Distance'].default_value = 0.002
    L(r.outputs['Fac'], bu.inputs['Height']); L(bu.outputs['Normal'], b.inputs['Normal'])
    if leucht:
        b.inputs['Emission Color'].default_value = lin(farbe); b.inputs['Emission Strength'].default_value = leucht
    return m


# ------------------------------------------------------------------------------------------------ Netze

def _fertig(name, bm, mats, dicke=0.0, uv=6.0, streu=0.07, eigene_uv=None):
    if dicke:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=dicke)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    ton = bm.loops.layers.color.new('ton'); ul = bm.loops.layers.uv.new('uv')
    for f in bm.faces:
        f.smooth = False
        t = 1 - ZUFALL.random() * streu * 2
        n = f.normal; a = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            l[ton] = (t, t, t, 1); c = l.vert.co
            l[ul].uv = ((c.y, c.z) if a == 0 else (c.x, c.z) if a == 1 else (c.x, c.y))
            l[ul].uv *= uv
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in (mats if isinstance(mats, (list, tuple)) else [mats]): me.materials.append(m)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    return o


def netz(name, pts, flaechen, mats, dicke=0.004, idx=None, uv=6.0, streu=0.07):
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in pts]
    for i, f in enumerate(flaechen):
        fa = bm.faces.new([vs[k] for k in f])
        if idx: fa.material_index = idx[i]
    return _fertig(name, bm, mats, dicke, uv, streu)


def falten(name, pts, radien, mat, ecken=6, vorn=(0, -1, 0), uv=6.0, dreh=0.0, idx=None):
    """Gefaltete Röhre: Ringe abwechselnd um einen halben Schritt gedreht, dazwischen Dreiecke. radien: (quer, vorn)."""
    pts = [Vector(p) for p in pts]; bm = bmesh.new(); ringe = []
    for i, (p, r) in enumerate(zip(pts, radien)):
        rq, rv = r if isinstance(r, tuple) else (r, r)
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        o = Vector(vorn); o = (o - t * o.dot(t)).normalized(); q = t.cross(o)
        ringe.append([bm.verts.new(p + q * math.cos(w) * rq + o * math.sin(w) * rv)
                      for w in (2 * math.pi * (k + dreh + (0.5 if i % 2 else 0)) / ecken for k in range(ecken))])
    for i, (a, b) in enumerate(zip(ringe[:-1], ringe[1:])):
        for k in range(ecken):
            j = (k + 1) % ecken
            fl = ((a[k], a[j], b[k]), (a[j], b[j], b[k])) if i % 2 == 0 else ((a[k], b[j], b[k]), (a[k], a[j], b[j]))
            for f in fl:
                fa = bm.faces.new(f)
                if idx: fa.material_index = idx(i, k)
    bm.faces.new(ringe[0]); bm.faces.new(ringe[-1])
    return _fertig(name, bm, mat, 0, uv)


def plissee(name, innen, aussen, tiefe, mats, stufen=(0, 0.78, 1), normal=None, dicke=0.003, wolb=0.0, zacken=0.0):
    """Ziehharmonika zwischen zwei Linienzügen; jede zweite Falte steht um 'tiefe' heraus. stufen/mats: Farbbänder nach außen."""
    bm = bmesh.new(); n = len(innen); spalten = []
    for i in range(n):
        a, b = Vector(innen[i]), Vector(aussen[i])
        qu = (Vector(aussen[min(i + 1, n - 1)]) - Vector(aussen[max(i - 1, 0)]))
        nn = Vector(normal) if normal else qu.cross(b - a).normalized()
        if zacken and i % 2: b = b + (a - b) * zacken
        s = []
        for t in stufen:
            p = a.lerp(b, t) + nn * ((tiefe if i % 2 else -tiefe) * (0.25 + 0.75 * t) + wolb * math.sin(math.pi * t))
            s.append(bm.verts.new(p))
        spalten.append(s)
    for a, b in zip(spalten[:-1], spalten[1:]):
        for j in range(len(stufen) - 1):
            f = bm.faces.new((a[j], b[j], b[j + 1], a[j + 1])); f.material_index = min(j, len(mats) - 1)
    return _fertig(name, bm, mats, dicke, 6.0, 0.05)


def zacke(name, basis, spitze, breite, mat, normal, dick=0.35, knick=0.35, bauch=1.0):
    """Gefaltete Strähne/Klinge: Raute mit Mittelgrat von basis nach spitze."""
    a, s = Vector(basis), Vector(spitze); d = s - a; n = Vector(normal); n = (n - d * n.dot(d) / d.length_squared).normalized()
    q = d.cross(n).normalized() * breite / 2; m = a + d * knick
    p = [a - q * 0.6, a + q * 0.6, m + q * bauch, m - q * bauch, s, a + n * breite * dick * 0.6, m + n * breite * dick, a - n * breite * dick * 0.3, m - n * breite * dick * 0.4]
    f = [(1, 2, 6, 5), (2, 4, 6), (4, 3, 6), (3, 0, 5, 6), (1, 7, 8, 2), (2, 8, 4), (4, 8, 3), (3, 8, 7, 0), (0, 7, 1, 5)]
    return netz(name, p, f, mat, 0)


def bewege(objs, M):
    for o in objs: o.data.transform(M)
    return objs


def stern(r, weiss, rot):
    """Vierzackiger Papierstern (Windrad aus zwei Blättern), in der xz-Ebene um den Ursprung."""
    T = []
    for k in range(4):
        M = Matrix.Rotation(k * math.pi / 2, 4, 'Y')
        p = [V(0, 0, 0), V(.30 * r, 0, .30 * r), V(0.06 * r, 0, r), V(-.30 * r, 0, .30 * r), V(0.02 * r, -.13 * r, .32 * r), V(0.02 * r, .13 * r, .32 * r)]
        o = netz('stern', p, [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 0, 5)], [weiss, rot], 0,
                 idx=[1, 1, 0, 0, 1, 1, 0, 0])
        o.data.transform(M); T.append(o)
    return T


def kranich(s, weiss, rot, schlag=0.55):
    """Gefalteter Kranich, Blick nach −y, Spannweite rund 2·s."""
    k = lambda *a: V(*a) * s
    T = [netz('kr_leib', [k(0, -.28, 0), k(.13, 0, .10), k(0, .28, 0), k(-.13, 0, .10), k(0, 0, .24), k(0, 0, -.14)],
              [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 0, 5)], weiss, 0)]
    for x in (-1, 1):
        w = [k(0, -.22, .08), k(0, .22, .08), k(x * .5, -.15, .08 + .5 * schlag), k(x * .5, .20, .05 + .5 * schlag), k(x * 1.0, .16, .02 + .95 * schlag), k(x * .74, -.02, .06 + .76 * schlag)]
        T.append(netz('kr_flug', w, [(0, 1, 2), (1, 3, 2), (2, 3, 5), (3, 4, 5)], [weiss, rot], 0.012 * s, idx=[0, 0, 0, 1]))
    T.append(zacke('kr_hals', k(0, -.18, .02), k(0, -.62, .52), .11 * s, weiss, (0, -.6, -.6)))
    T.append(zacke('kr_kopf', k(0, -.58, .50), k(0, -.86, .36), .09 * s, rot, (0, -.4, .8)))
    T.append(zacke('kr_schwanz', k(0, .18, .02), k(0, .80, .48), .12 * s, weiss, (0, .6, -.6)))
    return T
