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
    assert min(zs) > -0.05, 'z'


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
