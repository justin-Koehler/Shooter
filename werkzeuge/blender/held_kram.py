"""Bausteine der Heldenporträts: Stoffe, gefaltete Klingen/Federn, Haarsträhnen, Augen, Wurfstern, Kranich."""
import math
import numpy as np
import bpy, bmesh
from mathutils import Vector, Matrix
from helden_teile import kurve
from held_studio import lin
from held_koerper import netz, norm, A

V = lambda *a: Vector(a)
sanft = lambda t: t * t * (3 - 2 * t)


def stoff(name, farbe, rauh=.5, metall=0.0, lack=0.0, leucht=0.0, glut=None, sss=0.0, durch=0.0, faser=0.0, glas=0.0, farbe2=None):
    """Principled-Stoff; faser: Papierfasern und feine Knicke als Relief, farbe2: Verlauf zu den Kanten (Fresnel)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; e = b.inputs; N = nt.nodes.new; L = nt.links.new
    c = (*lin(farbe), 1); e['Base Color'].default_value = c; e['Roughness'].default_value = rauh; e['Metallic'].default_value = metall; e['Coat Weight'].default_value = lack; e['Coat Roughness'].default_value = .12
    if sss: e['Subsurface Weight'].default_value = sss; e['Subsurface Radius'].default_value = (1, .35, .25); e['Subsurface Scale'].default_value = .02
    if leucht: e['Emission Color'].default_value = (*lin(glut or farbe), 1); e['Emission Strength'].default_value = leucht
    if durch: e['Alpha'].default_value = 1 - durch
    if glas: e['Transmission Weight'].default_value = glas; e['IOR'].default_value = 1.45
    if farbe2:
        lw = N('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .35; mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['A'].default_value = c; mx.inputs['B'].default_value = (*lin(farbe2), 1)
        L(lw.outputs['Facing'], mx.inputs['Factor']); L(mx.outputs['Result'], e['Base Color'])
    if faser:
        co = N('ShaderNodeTexCoord'); r = N('ShaderNodeTexNoise'); r.inputs['Scale'].default_value = 260; r.inputs['Detail'].default_value = 5; L(co.outputs['Object'], r.inputs['Vector'])
        b1 = N('ShaderNodeBump'); b1.inputs['Strength'].default_value = .09 * faser; b1.inputs['Distance'].default_value = .002; L(r.outputs['Fac'], b1.inputs['Height'])
        v = N('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 11; L(co.outputs['Object'], v.inputs['Vector']); b2 = N('ShaderNodeBump'); b2.inputs['Strength'].default_value = .16 * faser; b2.inputs['Distance'].default_value = .02
        L(v.outputs['Distance'], b2.inputs['Height']); L(b1.outputs['Normal'], b2.inputs['Normal']); L(b2.outputs['Normal'], e['Normal'])
    return m


def _glatt(o, dicke=.003, kante=.0010, zweites=False, versatz=0):
    if dicke:
        s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = dicke; s.offset = 0
        if kante: b = o.modifiers.new('k', 'BEVEL'); b.width = kante; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(50)
    return o


def klinge(ort, richtung, normal, L, br, mats, kruemm=0.0, quer=0.0, ab=.72, falt=.16, spitz=.42, stumpf=0.0, dreh=0.0, dicke=.0032, n=20):
    """Gefaltete Papierfeder: Mittelgrat, geschwungen (kruemm nach normal, quer seitlich), Spitze ab 'ab' in mats[1] (schräg geschnitten).
    spitz: Stelle der größten Breite, stumpf: Restbreite am Ende, dreh: Verwindung."""
    d = Vector(richtung).normalized(); no = Vector(normal); no = (no - d * no.dot(d)).normalized(); q = d.cross(no); P, F, I = [], [], []
    ts = sorted(set([i / n for i in range(n + 1)] + [ab])); 
    for t in ts:
        m = Vector(ort) + d * L * t + no * L * kruemm * t * t + q * L * quer * t * t
        b = br / 2 * ((.38 + .62 * sanft(min(1, t / spitz))) if t < spitz else (stumpf + (1 - stumpf) * (1 - ((t - spitz) / (1 - spitz)) ** 1.9))); w = dreh * t; qq = q * math.cos(w) + no * math.sin(w); nn = no * math.cos(w) - q * math.sin(w)
        h = br * falt * min(1, t * 6 + .3) * (b / (br / 2)) ** .6
        P += [m - qq * b, m + nn * h - d * 0, m + nn * h, m + qq * b]
    for i in range(len(ts) - 1):
        a, c = 4 * i, 4 * i + 4; z = 1 if ts[i] >= ab - 1e-6 else 0
        F += [(a, c, c + 1, a + 1), (a + 2, c + 2, c + 3, a + 3)]; I += [z, z]
    me = bpy.data.meshes.new('klinge'); me.from_pydata(P, [], F); [me.materials.append(x) for x in mats]; me.polygons.foreach_set('material_index', I); me.polygons.foreach_set('use_smooth', [True] * len(F))
    o = bpy.data.objects.new('klinge', me); bpy.context.scene.collection.objects.link(o)
    return _glatt(o, dicke, .0008)


def straehne(pts, br, mat, zentrum, flach=.35, teil=8, ecken=14, vorn=False):
    """Haarsträhne: linsenförmiger Querschnitt mit Mittelgrat, breite Seite zeigt vom 'zentrum' weg (vorn: feste Richtung)."""
    p = kurve(pts, teil); b = [max(1e-4, x.x) for x in kurve([V(x, 0, 0) for x in br], teil)]; P, F = [], []; N = len(p); q0 = None
    for i, (c, r) in enumerate(zip(p, b)):
        t = (p[min(N - 1, i + 1)] - p[max(0, i - 1)]).normalized(); n = Vector(zentrum) if vorn else (c - Vector(zentrum)); n = (n - t * n.dot(t)).normalized(); q = t.cross(n)
        for j in range(ecken):
            w = 2 * math.pi * j / ecken; x, y = math.cos(w), math.sin(w); g = abs(y) ** 1.25 * math.copysign(1, y) * (1 + .18 * math.cos(3 * w * 2) * abs(y)); P.append(c + q * x * r + n * g * r * flach)
    for i in range(N - 1):
        for j in range(ecken): k = (j + 1) % ecken; F.append((ecken * i + j, ecken * i + k, ecken * i + ecken + k, ecken * i + ecken + j))
    F += [tuple(range(ecken))[::-1], tuple(range(ecken * (N - 1), ecken * N))]
    me = bpy.data.meshes.new('strähne'); me.from_pydata(P, [], F); me.materials.append(mat); me.polygons.foreach_set('use_smooth', [True] * len(F)); o = bpy.data.objects.new('strähne', me); bpy.context.scene.collection.objects.link(o); return o


def auge(k, s, F, ziel, iris=.50):
    """Augapfel mit Iris, dunklem Rand, Pupille, Lichtpunkt; ziel = Blickrichtung (Welt)."""
    ix = range(*[(a, b + 1) for a, b in k.gr['helper-%s-eye' % s]][0]); q = k.V[list(ix)]; c0 = (q.max(0) + q.min(0)) / 2; r = (q.max(0) - q.min(0))[2] / 2 * 1.0; c = V(*k.mit('head', c0)); b = Vector(ziel).normalized(); o = []
    rot = b.to_track_quat('Z', 'Y').to_matrix(); P, Fl, I = [], [], []; g = [0, .16, .22, .225, .40, .48, .50, .56, .8, 1.2, 1.7, 2.3, 3.0]; g = [x * iris / .50 if x < .57 else x for x in g]; m = 40
    for w in g:
        for j in range(m): a = 2 * math.pi * j / m; tief = r * (1.0 - .05 * max(0, 1 - w / .50) ** 1 * 0); P.append(c + rot @ (V(math.sin(w) * math.cos(a), math.sin(w) * math.sin(a), math.cos(w)) * tief))
    for i in range(len(g) - 1):
        for j in range(m): l = (j + 1) % m; Fl.append((m * i + j, m * i + m + j, m * i + m + l, m * i + l)); I.append(3 if g[i + 1] <= .23 * iris / .5 else 1 if g[i + 1] <= .41 * iris / .5 else 2 if g[i + 1] <= .505 * iris / .5 else 0)
    me = bpy.data.meshes.new('auge'); me.from_pydata(P, [], Fl); [me.materials.append(F[x]) for x in ('weiss', 'iris', 'irisrand', 'pupille')]; me.polygons.foreach_set('material_index', I); me.polygons.foreach_set('use_smooth', [True] * len(Fl)); x = bpy.data.objects.new('auge', me); bpy.context.scene.collection.objects.link(x); o.append(x)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r * .10, location=c + rot @ (V(0, 0, 0)) + (b + V(-.17, 0, .24)).normalized() * r * .985, segments=16, ring_count=8); x = bpy.context.active_object; x.data.materials.append(F['licht']); bpy.ops.object.shade_smooth(); o.append(x)
    return o


def falte(name, ort, d, r, h, mat, mat2):
    """Haarband: gewickelte Manschette mit Goldrand."""
    o = []; d = Vector(d).normalized(); q = d.orthogonal().normalized(); w_ = d.cross(q)
    for z0, z1, r0, r1, m in ((-h / 2, h / 2, r, r * 1.18, mat), (h * .30, h * .48, r * 1.17, r * 1.24, mat2)):
        P, F = [], []; n = 28
        for z, x in ((z0, r0), ((z0 + z1) / 2, (r0 + r1) / 2 * 1.05), (z1, r1)):
            P += [Vector(ort) + d * z + (q * math.cos(2 * math.pi * i / n) + w_ * math.sin(2 * math.pi * i / n)) * x for i in range(n)]
        for a in (0, n): F += [(a + i, a + (i + 1) % n, a + n + (i + 1) % n, a + n + i) for i in range(n)]
        x = netz(name, [list(p) for p in P], F, m); _glatt(x, .004, .0012); o.append(x)
    return o[0]


def stern(r, F, M):
    """Vierzackiger gefalteter Wurfstern (Windrad), in der xz-Ebene, blickt nach −y."""
    o = []
    for j in range(4):
        R = M @ Matrix.Rotation(j * math.pi / 2, 4, 'Y'); h = .10 * r
        # Klinge mit Grat: helle und rote Seite, eingeschlagene Ecke
        p = [V(0, -h * 1.1, 0), V(.27 * r, -h * .15, .27 * r), V(.05 * r, 0, r), V(-.27 * r, -h * .15, .27 * r), V(.0, h * 1.1, 0), V(.20 * r, -h * .55, .02 * r)]
        for f, m in (((0, 1, 2), 'papier'), ((0, 2, 3), 'rot'), ((4, 2, 1), 'papier'), ((4, 3, 2), 'rot'), ((0, 5, 1), 'tusche')):
            x = netz('stern', [list(R @ p[i]) for i in f], [(0, 1, 2)], F[m], glatt=False); _glatt(x, .012 * r, .003 * r); o.append(x)
    return o


def kranich(s, F, M):
    """Gefalteter Kranich, Blick −y, mit gebogenen Schwingen und schwarzen Spitzen."""
    o = []; R = M.to_3x3(); k = lambda *a: M @ (V(*a) * s); d = lambda *a: R @ V(*a)
    for x in (-1, 1):
        o.append(klinge(k(x * .03, 0, .06), d(x, .10, .52), d(-x * .5, -.1, 1), 1.05 * s, .50 * s, [F['papier'], F['tusche']], kruemm=-.16, quer=0, ab=.78, falt=.09, spitz=.12, dicke=.012 * s, n=10))
        o.append(klinge(k(0, .30, -.02), d(x * .10, -1, .05), d(x, 0, .55), .62 * s, .26 * s, [F['papier'], F['papier']], falt=.25, spitz=.5, dicke=.012 * s, n=8))
    o.append(klinge(k(0, -.20, 0), d(0, -.70, .72), d(0, -.7, -.7), .62 * s, .15 * s, [F['papier'], F['papier']], kruemm=-.10, falt=.4, spitz=.05, dicke=.012 * s, n=8))
    o.append(klinge(k(0, -.60, .50), d(0, -1, -.45), d(0, -.4, 1), .30 * s, .13 * s, [F['rot'], F['tusche']], falt=.4, ab=.6, spitz=.1, dicke=.012 * s, n=6))
    o.append(klinge(k(0, .22, 0), d(0, .85, .55), d(0, .5, -.8), .62 * s, .17 * s, [F['papier'], F['tusche']], kruemm=-.12, falt=.4, spitz=.05, dicke=.012 * s, n=8))
    return o
