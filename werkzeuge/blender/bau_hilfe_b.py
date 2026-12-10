"""Shared helpers for the story buildings bau_<key>.py (umspannwerk, zollhof, werft, fischhalle, zentralstation).

Call:  python3 bau_<key>.py          -> modelle/bau_<key>.glb (coarse bevels, checks, lamp list in game coordinates)
       python3 bau_<key>.py +bild    -> doku/entwuerfe/bau_<key>.png (fine bevels, Cycles, 3/4 front view)
Toolkit is wache9.py (Seite …) and haeuser.py (fenster_leicht, schale, fertigbau …); colours live on the wache9 module.
"""
import os, sys, re, json, struct, math
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy
from mathutils import Vector
from gemeinsam import leeren, mat, quader, zylinder, kugel, fuege, exportiere, dreiecke
import wache9 as W
import haeuser as Hs

PI = math.pi
MODELLE = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle'))
ENTWUERFE = os.path.normpath(os.path.join(HIER, '..', '..', 'doku', 'entwuerfe'))
BILD = '+bild' in sys.argv
GROB = '+grob' in sys.argv          # render the coarse export model (check only)
ARTEN = r'^(ziegel|stein|putz|lack|matt|metall|gold|dach|glas|licht|leucht)_[0-9a-f]{6}$'
LAMPEN = []


def farben(**f):
    """Palette on the wache9 module (Seite reads it). f: NAME=('art', 'hex') overrides."""
    p = dict(ZIEGEL=('ziegel', 'b8523a'), STEIN=('stein', 'e4d3b0'), CREME=('matt', 'f4ecda'), ROT=('lack', 'c8362a'), ROTD=('lack', '9e2419'),
             DUNKEL=('metall', '3a3f48'), GLAS=('glas', '35607f'), LICHT=('licht', 'ffd28a'), GOLD=('gold', 'f0b93a'), MESSING=('gold', 'd69a34'),
             ZINK=('metall', '9aa4ab'), DACH=('dach', '4a4b54'), GELB=('lack', 'ffc21a'), GRUEN=('lack', '237a62'), KUPFER=('matt', '3fb39c'))
    p.update(f)
    for k, (a, h) in p.items():
        setattr(W, k, mat(a, h))


# ---- coarse bevels for the game: 1 segment, tiny bevels gone (smooth by angle instead), arcs with fewer points
_runde, _bogenlinie = W.runde, W.bogenlinie


def _glatt(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    return o


def grob():
    def r(o, w, seg=2):
        return _glatt(o) if w < 0.05 else _runde(o, w, 1)
    W.runde = r; Hs.runde = r
    W.bogenlinie = lambda xc, zk, rx, rz, n=18, a0=0.0, a1=PI: _bogenlinie(xc, zk, rx, rz, max(6, round(n * 0.5)), a0, a1)


def rd(o, w):
    """Round with whatever runde is active (fine for the picture, coarse for the game)."""
    return W.runde(o, w)


def st(teile, o, w=0.0):
    if w:
        rd(o, w)
    teile.append(o); return o


# ---- lamps: every Seite.lampe is logged in world space (bulb centre)
_lampe = W.Seite.lampe


def _lampe_log(self, x, z, gross=1.0):
    LAMPEN.append(self.M @ Vector((x, -0.56 * gross, z)))
    return _lampe(self, x, z, gross)


W.Seite.lampe = _lampe_log


def lampe_bei(p):
    LAMPEN.append(Vector(p))


def wandlampe(S, x, z, g=1.0):
    """Flat caged bulkhead light for side and rear walls (sticks out only 0.35 m)."""
    D = W.DUNKEL
    S.q(x - 0.17 * g, x + 0.17 * g, z - 0.24 * g, z + 0.24 * g, 0, 0.08, D, 0.03)
    S.zyl(x, z, 0.17, 0.14 * g, 0.18, mat('leucht', 'ffe2a8'), 'a', 12)
    S.q(x - 0.22 * g, x + 0.22 * g, z + 0.17 * g, z + 0.25 * g, 0, 0.34, D, 0.03)
    S.q(x - 0.025, x + 0.025, z - 0.16 * g, z + 0.17 * g, 0.08, 0.3, D)
    S.q(x - 0.16 * g, x + 0.16 * g, z - 0.025, z + 0.025, 0.08, 0.3, D)
    LAMPEN.append(S.M @ Vector((x, -0.2, z)))


def uhr(S, x, z, a, r, rand=None, blatt=None):
    """Big clock face: fat rim, glowing cream dial, 12 chunky ticks, hands at ten past ten."""
    S.zyl(x, z, a + 0.07, r + 0.16, 0.14, rand or W.DUNKEL, 'a', 24, fase=0.05)
    S.zyl(x, z, a + 0.15, r, 0.04, blatt or mat('leucht', 'fff1d0'), 'a', 24)
    for k in range(12):
        th = k * PI / 6; l = 0.22 * r if k % 3 == 0 else 0.13 * r; w = 0.07 * r if k % 3 == 0 else 0.045 * r
        rm = r * 0.86 - l / 2
        S.q(x + rm * math.sin(th) - w, x + rm * math.sin(th) + w, z + rm * math.cos(th) - l / 2, z + rm * math.cos(th) + l / 2, a + 0.16, a + 0.19, W.DUNKEL, dreh=th)
    for th, l, w in ((-PI / 3, 0.5 * r, 0.06 * r), (PI / 3, 0.75 * r, 0.04 * r)):
        S.q(x + l / 2 * math.sin(th) - w, x + l / 2 * math.sin(th) + w, z + l / 2 * math.cos(th) - l / 2, z + l / 2 * math.cos(th) + l / 2, a + 0.19, a + 0.23, W.DUNKEL, dreh=th)
    S.zyl(x, z, a + 0.24, 0.07 * r, 0.06, W.GOLD, 'a', 10)


def kiste(S, x, z, a, b, h=None, t=None, holz='b8834a', dunkel='7a5230', stempel=True):
    """Wooden crate: body, fat dark edge battens on the street face, a diagonal brace and a red stamp mark."""
    h, t = h or b, t or b
    H_, D_ = mat('matt', holz), mat('matt', dunkel)
    teile = [S.q(x - b / 2, x + b / 2, z, z + h, a, a + t, H_, 0.04)]
    f = 0.1
    for (x0, x1, z0, z1) in ((x - b / 2, x + b / 2, z, z + f), (x - b / 2, x + b / 2, z + h - f, z + h), (x - b / 2, x - b / 2 + f, z, z + h), (x + b / 2 - f, x + b / 2, z, z + h)):
        teile.append(S.q(x0, x1, z0, z1, a + t - 0.02, a + t + 0.04, D_))
    L = math.hypot(b - 2 * f, h - 2 * f)
    teile.append(S.q(x - 0.05, x + 0.05, z + h / 2 - L / 2, z + h / 2 + L / 2, a + t - 0.02, a + t + 0.03, D_, dreh=math.atan2(b - 2 * f, h - 2 * f)))
    if stempel:
        teile.append(S.q(x + b * 0.08, x + b * 0.36, z + h * 0.56, z + h * 0.8, a + t + 0.03, a + t + 0.05, mat('lack', 'c83a2a'), dreh=0.12))
    return teile


def flagge(teile, x, y, z, L, h, farben, phase=0.0):
    """Cloth on a pole: waving grid in the x-z plane, hanging from (x, y, z) towards +x, one band per colour, two-sided."""
    NS, ND = 9, len(farben)
    pk = lambda s, d: (x + L * s, y + math.sin(s * 5.0 + d * 1.5 + phase) * 0.16 * s, z - h * d - 0.12 * s * s)
    vv = [pk(i / NS, j / ND) for j in range(ND + 1) for i in range(NS + 1)]
    for j, f in enumerate(farben):
        ff = []
        for i in range(NS):
            q4 = [j * (NS + 1) + i, j * (NS + 1) + i + 1, (j + 1) * (NS + 1) + i + 1, (j + 1) * (NS + 1) + i]
            ff += [q4, q4[::-1]]
        me = bpy.data.meshes.new('flagge'); me.from_pydata(vv, [], ff); me.materials.append(mat('lack', f))
        o = bpy.data.objects.new('flagge', me); bpy.context.collection.objects.link(o); teile.append(o)


def hallenfenster(S, xc, z0, b, h, rund, rahmen, bogen_m=None, hell=0.2):
    """Tall arched steel window of a hall: steel grid, a few lit panes, stone sill, optional arch band with keystone."""
    x0, x1, zk, f = xc - b / 2, xc + b / 2, z0 + h - rund, 0.1
    S.lochform(W.bogen(xc, z0, b, zk, rund, 16))
    S.prisma(W.bogen(xc, z0 + 0.05, b - 0.1, zk, rund - 0.05, 16), -0.24, -0.22, W.GLAS)
    S.prisma(W.ring(xc, zk, b / 2 - f, rund - f, f, 16), -0.27, -0.13, rahmen)
    for (a, c) in ((x0, x0 + f), (x1 - f, x1)):
        S.q(a, c, z0, zk, -0.27, -0.13, rahmen)
    S.q(x0, x1, z0, z0 + f, -0.27, -0.13, rahmen)
    nz = max(2, round((zk - z0) / 0.95))
    for k in (1, 2):
        x = x0 + b * k / 3; dx = (x - xc) / (b / 2 - f)
        S.q(x - 0.04, x + 0.04, z0, zk + (rund - f) * math.sqrt(max(0, 1 - dx * dx)), -0.22, -0.15, rahmen)
    for j in range(1, nz + 1):
        zz = z0 + (zk - z0) * j / nz
        S.q(x0 + f, x1 - f, zz - 0.04, zz + 0.04, -0.22, -0.15, rahmen)
    for i in range(3):
        for j in range(nz):
            if W.rnd.random() < hell:
                S.q(x0 + f + (b - 2 * f) * i / 3 + 0.05, x0 + f + (b - 2 * f) * (i + 1) / 3 - 0.05, z0 + (zk - z0) * j / nz + 0.06, z0 + (zk - z0) * (j + 1) / nz - 0.05, -0.215, -0.205, W.LICHT)
    S.q(x0 - 0.2, x1 + 0.2, z0 - 0.26, z0, -0.3, 0.2, W.STEIN, 0.05, schief=0.6)
    if bogen_m:
        S.prisma(W.ring(xc, zk, b / 2, rund, 0.34, 16), -0.03, 0.08, bogen_m, 0.03)
        S.prisma([(xc - 0.2, zk + rund - 0.05), (xc + 0.2, zk + rund - 0.05), (xc + 0.3, zk + rund + 0.55), (xc - 0.3, zk + rund + 0.55)], -0.03, 0.18, W.STEIN, 0.045)


def strebe(S, x0, z0, x1, z1, d, a0, a1, m, fase=0.0):
    """Straight member between two points of the wall plane."""
    L = math.hypot(x1 - x0, z1 - z0); xc, zc = (x0 + x1) / 2, (z0 + z1) / 2
    return S.q(xc - d / 2, xc + d / 2, zc - L / 2, zc + L / 2, a0, a1, m, fase, dreh=math.atan2(x1 - x0, z1 - z0))


def nieten(S, xs, z, a, r=0.07, m=None):
    for x in xs:
        S.zyl(x, z, a + 0.03, r, 0.06, m or W.DUNKEL, 'a', 6, r * 0.6)


def kette(teile, x, y, z0, n, r=0.11, m=None):
    """Hanging chain of n oval links from z0 down."""
    for k in range(n):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=r * 0.3, major_segments=8, minor_segments=4,
                                         location=(x, y, z0 - r * 1.25 - k * r * 1.75), rotation=(PI / 2, 0, (PI / 2) * (k % 2)))
        o = bpy.context.active_object; o.scale = (1, 1.45, 1)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        bpy.ops.object.shade_smooth()
        o.data.materials.append(m or W.DUNKEL); teile.append(o)
    return z0 - n * r * 1.75 - r * 0.5


def anker(S, xc, zc, g, a0, a1, m):
    """Anchor glyph: ring, stock, shank, curved arms with flukes (zc = middle of the shank)."""
    S.q(xc - 0.08 * g, xc + 0.08 * g, zc - 0.85 * g, zc + 0.62 * g, a0, a1, m, 0.03)
    S.q(xc - 0.42 * g, xc + 0.42 * g, zc + 0.36 * g, zc + 0.5 * g, a0, a1, m, 0.03)
    S.prisma(W.ring(xc, zc + 0.75 * g, 0.12 * g, 0.12 * g, 0.07 * g, 10), a0, a1, m)
    S.prisma([(x, 2 * (zc + 0.75 * g) - z) for x, z in W.ring(xc, zc + 0.75 * g, 0.12 * g, 0.12 * g, 0.07 * g, 10)], a0, a1, m)
    zb = zc - 0.3 * g
    S.prisma(W.bogenlinie(xc, zb, 0.64 * g, 0.64 * g, 12, PI, 2 * PI) + W.bogenlinie(xc, zb, 0.5 * g, 0.5 * g, 12, PI, 2 * PI)[::-1], a0, a1, m, 0.02)
    for s in (-1, 1):
        S.prisma([(xc + s * 0.76 * g, zb - 0.06 * g), (xc + s * 0.38 * g, zb - 0.06 * g), (xc + s * 0.7 * g, zb + 0.3 * g)], a0, a1, m, 0.02)


def markise(S, x0, x1, zt, tief, m1, m2, n=None):
    """Striped awning (profile as in haeuser.ladenfront)."""
    n = n or max(4, int((x1 - x0) / 0.5))
    for i in range(n):
        xa, xb = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
        o = W.prisma('t', [(0.0, zt), (-tief, zt - 0.6), (-tief, zt - 0.86), (-tief + 0.07, zt - 0.86), (-tief + 0.07, zt - 0.66), (0.0, zt - 0.08)], -xb, -xa, m1 if i % 2 == 0 else m2)
        o.rotation_euler = (0, 0, PI / 2); bpy.context.view_layer.update(); rd(o, 0.02); S.teile.append(o)


def fertig(name, seiten, koerper, extra, schnitte=()):
    """Like haeuser.fertigbau, but several solid bodies (stone base, render upper floors, risalit …) share one cut.
    schnitte: extra cutters already in world space (from Seiten finished elsewhere)."""
    teile, schnitte = [], list(schnitte)
    for S in seiten:
        S.fertig(); teile += S.teile; schnitte += S.schnitte
    if schnitte:
        c = fuege('schnitt', schnitte)
        for k in koerper:
            md = k.modifiers.new('b', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = c; md.solver = 'EXACT'
            bpy.context.view_layer.objects.active = k
            bpy.ops.object.modifier_apply(modifier='b')
        bpy.data.objects.remove(c, do_unlink=True)
    for o in teile + extra:
        if not o.data.materials:
            o.data.materials.append(W.STEIN)
    if '+zaehl' in sys.argv:                                         # triangle tally per side / roof / bodies
        n = lambda ts: sum(dreiecke(o) for o in ts)
        print('Dreiecke je Teil:', [n(S.teile) for S in seiten], 'Dach', n(extra), 'Koerper', [dreiecke(k) for k in koerper])
    return fuege(name, koerper + teile + extra)


def seiten(B, T):
    return Hs.seiten(B, T)


# ---- checks and export
def pruefe(o, B, T, vorn=1.6):
    for m in o.data.materials:
        assert m and re.match(ARTEN, m.name), 'material %s' % (m and m.name)
    assert all(p.material_index < len(o.data.materials) for p in o.data.polygons)
    xs = [v.co.x for v in o.data.vertices]; ys = [v.co.y for v in o.data.vertices]; zs = [v.co.z for v in o.data.vertices]
    print('Box x %.2f..%.2f  y %.2f..%.2f  z %.2f..%.2f' % (min(xs), max(xs), min(ys), max(ys), min(zs), max(zs)))
    assert min(xs) > -B / 2 - 0.6 and max(xs) < B / 2 + 0.6, 'x'
    assert min(ys) > -T / 2 - vorn and max(ys) < T / 2 + 0.6, 'y'
    assert min(zs) > -0.1, 'z'


def glb_pruefen(pfad, key):
    with open(pfad, 'rb') as f:
        d = f.read()
    n = struct.unpack_from('<I', d, 12)[0]
    j = json.loads(d[20:20 + n])
    wurzeln = j['scenes'][0]['nodes']
    assert len(wurzeln) == 1 and j['nodes'][wurzeln[0]]['name'] == key, [j['nodes'][i]['name'] for i in wurzeln]
    tri = sum(j['accessors'][p['indices']]['count'] // 3 for me in j['meshes'] for p in me['primitives'])
    return tri, len(d)


def spiel(key, bau, B, T):
    grob()
    leeren()
    o = bau()
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.material_slot_remove_unused()                     # the boolean leaves an empty slot behind
    pruefe(o, B, T)
    n = dreiecke(o)
    ziel = os.path.join(MODELLE, 'bau_%s.glb' % key)
    exportiere(ziel, [o])
    tri, groesse = glb_pruefen(ziel, key)
    print('GLB %s: %d Dreiecke, %.0f kB' % (key, tri, groesse / 1024))
    assert tri <= 20000 and n <= 20000, 'zu viele Dreiecke'
    print('lampen', json.dumps([[round(p.x, 2), round(p.z, 2), round(-p.y, 2)] for p in LAMPEN[:8]]))


# ---- concept render
def knoten():
    for m in bpy.data.materials:
        m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
        if not b:
            continue
        b.inputs['Base Color'].default_value = m.diffuse_color
        art = m.name.split('_')[0]
        b.inputs['Roughness'].default_value = {'metall': 0.4, 'gold': 0.35, 'glas': 0.1, 'licht': 0.2, 'lack': 0.35}.get(art, 0.6)
        b.inputs['Metallic'].default_value = {'metall': 0.5, 'gold': 0.6, 'glas': 0.3}.get(art, 0.0)
        if art in ('licht', 'leucht'):
            b.inputs['Emission Color'].default_value = m.diffuse_color
            b.inputs['Emission Strength'].default_value = 2.5 if art == 'licht' else 6


def bild(key, bau, H, weite, blick=(0.85, -1.0, 0.3), brenn=50, proben=40, mz=None):
    import entwurf as E
    if GROB:
        grob()

    def f():
        bau(); knoten()
        return dict(name='bau_' + key, mitte=(0, 0, mz or H * 0.55), weite=weite, gross=True, blicke=[('vorn', blick, brenn)])
    _buehne = E.buehne

    def buehne(info):
        _buehne(info)
        sc = bpy.context.scene
        sc.cycles.samples = proben; sc.render.threads_mode = 'FIXED'; sc.render.threads = 3
    E.buehne = buehne
    E.BAUER[key] = f
    E.baue(key)
    ziel = os.path.join(ENTWUERFE, 'bau_%s%s.png' % (key, '_grob' if GROB else ''))
    os.replace(os.path.join(E.ZIEL, '_bau_%s_vorn.png' % key), ziel)
    print('Bild', ziel)


def start(key, bau, B, T, H, **bild_opt):
    if BILD or GROB:
        bild(key, bau, H, **bild_opt)
    else:
        spiel(key, bau, B, T)
