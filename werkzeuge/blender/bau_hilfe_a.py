"""Shared helper for the story buildings bau_sternentheater/_rathaus/_glockenhof/_praesidium/_klinikum.

Call:  python3 bau_<key>.py          -> modelle/bau_<key>.glb (coarse bevels for the game, prints triangles + lamps)
       python3 bau_<key>.py +bild    -> doku/entwuerfe/bau_<key>.png (fine bevels, Cycles, 3/4 front view)

Same toolkit as wache9.py / haeuser.py (Seite, fenster, gesims, pfeiler …). Blender z up, street front -y,
origin on the ground in the middle of the lot. Lamps are recorded while building and printed in game coordinates.
"""
import os, sys, math, re, json, struct, random

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy, bmesh
from mathutils import Vector, Matrix
from gemeinsam import leeren, mat, quader, zylinder, kugel, fuege, exportiere
import wache9 as W
import haeuser as Hs
from wache9 import Seite, prisma, schneide, bogen, bogenlinie, ring

PI = math.pi
MODELLE = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle'))
ENTWUERFE = os.path.normpath(os.path.join(HIER, '..', '..', 'doku', 'entwuerfe'))
BILD = '+bild' in sys.argv
LAMPEN = []                      # world positions of the lamps (Blender)


def rd(o, w, seg=2):
    """Bevel via W.runde (late binding: spielfasen() swaps it for the game export)."""
    return W.runde(o, w, seg)


def farben():
    W.ZIEGEL, W.STEIN, W.CREME = mat('ziegel', 'b8523a'), mat('stein', 'e4d3b0'), mat('matt', 'f4ecda')
    W.ROT, W.ROTD = mat('lack', 'c8362a'), mat('lack', '9e2419')
    W.DUNKEL, W.GLAS, W.LICHT = mat('metall', '3a3f48'), mat('glas', '35607f'), mat('licht', 'ffd28a')
    W.GOLD, W.MESSING, W.ZINK = mat('gold', 'f0b93a'), mat('gold', 'd69a34'), mat('metall', '9aa4ab')
    W.DACH, W.GELB, W.GRUEN, W.KUPFER = mat('dach', '4a4b54'), mat('lack', 'ffc21a'), mat('lack', '237a62'), mat('matt', '3fb39c')


# ------------------------------------------------------------------------------------------------ parts

def welt(S, x, z, a):
    """Point in the frame of Seite S -> world (Blender)."""
    return S.M @ Vector((x, -a, z))


def merke(S, x, z, a):
    LAMPEN.append(welt(S, x, z, a) if S else Vector((x, z, a)))


def birne(S, x, z, a, r, m):
    """Light bulb: icosahedron in the game (20 triangles), rounder in the picture."""
    o = kugel('t', r, (x, -a, z), m, 2 if BILD else 1)
    S.teile.append(o); return o


def birnen(S, x0, x1, z, a, r, m, abstand=0.42):
    n = max(1, int((x1 - x0) / abstand))
    for i in range(n + 1):
        birne(S, x0 + (x1 - x0) * i / n, z, a, r, m)


def stern_pkt(xc, zc, r, spitzen=5, innen=0.45, dreh=0.0):
    return [(xc + (r if i % 2 == 0 else r * innen) * math.sin(dreh + i * PI / spitzen),
             zc + (r if i % 2 == 0 else r * innen) * math.cos(dreh + i * PI / spitzen)) for i in range(2 * spitzen)]


def stern(S, xc, zc, a0, a1, r, m, spitzen=5, innen=0.45, fase=0.02):
    return S.prisma(stern_pkt(xc, zc, r, spitzen, innen), a0, a1, m, fase)


def dreh(name, profil, ort, m, ecken=16, glatt=True, kappen=True):
    """Lathe around z: profil = [(r, z), …] bottom to top; r = 0 closes the end."""
    bm = bmesh.new()
    ringe = []
    for r, z in profil:
        if r <= 1e-5:
            ringe.append([bm.verts.new((ort[0], ort[1], ort[2] + z))])
        else:
            ringe.append([bm.verts.new((ort[0] + r * math.cos(2 * PI * k / ecken), ort[1] + r * math.sin(2 * PI * k / ecken), ort[2] + z)) for k in range(ecken)])
    for A, B_ in zip(ringe, ringe[1:]):
        for k in range(ecken):
            if len(A) == 1 and len(B_) == 1:
                continue
            if len(A) == 1:
                bm.faces.new((A[0], B_[k], B_[(k + 1) % ecken]))
            elif len(B_) == 1:
                bm.faces.new((A[k], B_[0], A[(k + 1) % ecken]))
            else:
                bm.faces.new((A[k], A[(k + 1) % ecken], B_[(k + 1) % ecken], B_[k]))
    if kappen and len(ringe[0]) > 1:
        bm.faces.new(ringe[0][::-1])
    if kappen and len(ringe[-1]) > 1:
        bm.faces.new(ringe[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if glatt:                                                   # smooth, but edges sharper than 50 degrees stay hard
        for f in bm.faces:
            f.smooth = True
        for e in bm.edges:
            if e.is_manifold and e.calc_face_angle(0) > math.radians(50):
                e.smooth = False
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    me.materials.append(m)
    return o


def saeule(S, x, z0, z1, a, r, m, kapitell=None, ecken=16):
    """Fat column in the frame of S: square plinth, round torus, tapering shaft, round echinus, square abacus."""
    kap = kapitell or m
    S.q(x - r * 1.35, x + r * 1.35, z0, z0 + 0.32, a - r * 1.35, a + r * 1.35, m, 0.05)
    S.zyl(x, z0 + 0.45, a, r * 1.18, 0.26, m, 'z', ecken, fase=0.06)
    S.zyl(x, (z0 + z1) / 2, a, r, z1 - z0 - 1.1, m, 'z', ecken, r2=r * 0.86, fase=0.05)
    S.zyl(x, z1 - 0.48, a, r * 0.95, 0.24, kap, 'z', ecken, r2=r * 1.22, fase=0.05)
    S.q(x - r * 1.4, x + r * 1.4, z1 - 0.36, z1, a - r * 1.4, a + r * 1.4, kap, 0.06)


def laterne(S, x, z, a, m_licht, gross=1.0, arm=True):
    """Wall lantern: bracket, square glass body that glows, pyramid cap, ball. z = centre of the glass."""
    g = gross
    D = W.DUNKEL
    if arm:
        S.q(x - 0.06 * g, x + 0.06 * g, z + 0.45 * g, z + 0.57 * g, 0, a, D, 0.02)
        S.q(x - 0.05 * g, x + 0.05 * g, z - 0.2 * g, z + 0.5 * g, -0.02, 0.1 * g, D, 0.02)
    S.q(x - 0.24 * g, x + 0.24 * g, z - 0.34 * g, z - 0.26 * g, a - 0.24 * g, a + 0.24 * g, D, 0.02)
    S.q(x - 0.19 * g, x + 0.19 * g, z - 0.26 * g, z + 0.3 * g, a - 0.19 * g, a + 0.19 * g, m_licht)
    for dx in (-1, 1):
        for da in (-1, 1):
            S.q(x + dx * 0.2 * g - 0.03 * g, x + dx * 0.2 * g + 0.03 * g, z - 0.26 * g, z + 0.3 * g, a + da * 0.2 * g - 0.03 * g, a + da * 0.2 * g + 0.03 * g, D)
    o = zylinder('t', 0.34 * g, 0.28 * g, (x, -a, z + 0.44 * g), D, 4, 'z', 0.06 * g)
    o.rotation_euler = (0, 0, PI / 4); S.teile.append(o)
    S.kugel(x, z + 0.64 * g, a, 0.07 * g, D)
    merke(S, x, z, a)


def fenster_einfach(S, xc, z0, b, h, an=None, sims=True):
    """Cheap window for long side walls: reveal, glass (some lit), one mullion, a sill."""
    x0, x1 = xc - b / 2, xc + b / 2
    S.loch(x0, x1, z0, z0 + h)
    an = W.rnd.random() < 0.3 if an is None else an
    S.q(x0, x1, z0, z0 + h, -0.22, -0.2, W.LICHT if an else W.GLAS)
    S.q(xc - 0.04, xc + 0.04, z0, z0 + h, -0.2, -0.15, W.CREME)
    if sims:
        S.q(x0 - 0.12, x1 + 0.12, z0 - 0.16, z0, -0.25, 0.14, W.STEIN, 0.04)


def ecksteine(S, L, z0, z1, breit=0.8, hoch=(1.1, 1.5), fase=0.05):
    """Quoins at both ends of S: few tall stone blocks, alternating long and short, a little crooked."""
    for s in (-1, 1):
        z, k = z0, 0
        while z < z1 - 0.3:
            h = min(W.rnd.uniform(*hoch), z1 - z)
            l = breit + (0.35 if k % 2 else 0.0) + W.rnd.uniform(-0.08, 0.08)
            xa = -L / 2 - 0.08 if s < 0 else L / 2 - l
            S.q(xa, xa + l + 0.08, z + 0.02, z + h - 0.02, -0.03, 0.11, W.STEIN, fase, schief=0.4)
            z += h; k += 1


def nische(S, x0, x1, z0, z1, tiefe):
    """Recess cut into the solid body: tiefe metres deep behind the wall face (one cutter, keep it off the others)."""
    S.schnitte.append(quader('s', (x1 - x0, tiefe + 1.0, z1 - z0), ((x0 + x1) / 2, -(1.0 - tiefe) / 2, (z0 + z1) / 2), None))


def profil(S, pkt, x0, x1, m, fase=0.0):
    """Profile in the a-z plane [(a, z), …] of Seite S, pushed along x from x0 to x1."""
    o = prisma('t', [(-a, z) for a, z in pkt], -x1, -x0, m)
    o.rotation_euler = (0, 0, PI / 2); bpy.context.view_layer.update()
    if fase:
        rd(o, fase)
    S.teile.append(o); return o


SCHRIFTEN = {'fett': ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'],
             'serif': ['/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf']}


def schrift(art):
    """Bold font if the system has one, else Blender's built-in font."""
    for p in SCHRIFTEN.get(art, []):
        if os.path.exists(p):
            return bpy.data.fonts.load(p, check_existing=True)
    return None


def _text(S, body, ort, dreh, groesse, m, dicke, art, mitte_y=False):
    bpy.ops.object.text_add(location=ort, rotation=dreh)
    o = bpy.context.active_object
    f = schrift(art)
    if f:
        o.data.font = f
    o.data.body = body; o.data.size = groesse; o.data.align_x = 'CENTER'
    if mitte_y:
        o.data.align_y = 'CENTER'
    o.data.extrude = dicke; o.data.resolution_u = 2; o.data.offset = groesse * 0.004
    bpy.ops.object.convert(target='MESH'); o.data.materials.append(m)
    S.teile.append(o); return o


def text(S, body, xc, z, a, groesse, m, dicke=0.05, art='fett'):
    """Like Seite.text (facing the street side of S, z = baseline) but with a bold font."""
    return _text(S, body, (xc, -a, z), (PI / 2, 0, 0), groesse, m, dicke, art)


def text_quer(S, body, x, z, a, groesse, m, seite=1, dicke=0.05, art='fett'):
    """Text standing across the wall (blade signs): readable from +x (seite=1) or -x (seite=-1) of S, centred at (x, z, a)."""
    return _text(S, body, (x, -a, z), (PI / 2, 0, seite * PI / 2), groesse, m, dicke, art, True)


def deckel(teile, B, T, H, rand, dach, ueber=0.05):
    """Coping slab over the whole roof and a darker roof skin inset on top."""
    teile.append(rd(quader('t', (B + 2 * ueber, T + 2 * ueber, 0.25), (0, 0, H + 0.12), rand), 0.06))
    teile.append(quader('t', (B - 0.8, T - 0.8, 0.06), (0, 0, H + 0.27), dach))


def fahne(teile, x0, y0, z0, laenge, hoehe, streifen, richtung=1.0, ns=10, nd=None, welle=0.18):
    """Flag on a vertical pole at (x0, y0): waves along x (richtung ±1), stripes = [(hex, share), …] top to bottom."""
    gesamt = sum(t for _, t in streifen)
    nd = nd or gesamt * max(1, round(5 / gesamt))
    pk = lambda s, d: (x0 + richtung * laenge * s, y0 + math.sin(s * 5.5 + 0.6) * welle * s, z0 - hoehe * d - 0.25 * s * s)
    vorn = [pk(i / ns, j / nd) for j in range(nd + 1) for i in range(ns + 1)]
    n = len(vorn)
    vv = vorn + [(x, y + 0.012, z) for x, y, z in vorn]                 # own vertices for the back: both sides survive the export
    j0 = 0.0
    for farbe, t in streifen:
        ja, jb = round(j0 / gesamt * nd), round((j0 + t) / gesamt * nd); j0 += t
        ff = []
        for j in range(ja, jb):
            for i in range(ns):
                q4 = [j * (ns + 1) + i, j * (ns + 1) + i + 1, (j + 1) * (ns + 1) + i + 1, (j + 1) * (ns + 1) + i]
                ff += [q4, [k + n for k in q4[::-1]]]
        me = bpy.data.meshes.new('fahne'); me.from_pydata(vv, [], ff); me.materials.append(mat('lack', farbe))
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new('fahne', me); bpy.context.collection.objects.link(o); teile.append(o)


def mast(teile, x, y, z0, h, r=0.09, knopf=None):
    teile.append(rd(zylinder('t', r, h, (x, y, z0 + h / 2), W.ZINK, 10, 'z', r * 0.7), 0.02))
    teile.append(kugel('t', r * 1.8, (x, y, z0 + h + r), knopf or W.GOLD, 1))
    teile.append(rd(zylinder('t', r * 2.4, 0.3, (x, y, z0 + 0.15), W.DUNKEL, 10), 0.04))


# ------------------------------------------------------------------------------------------------ run

ART = re.compile(r'^(ziegel|stein|putz|lack|matt|metall|gold|dach|glas|licht|leucht)_[0-9a-f]{6}$')


def pruefe(pfad, key, B, T):
    """Reads the written GLB: roots, triangles, material names, bounds (glTF: y up, z towards the street)."""
    with open(pfad, 'rb') as f:
        daten = f.read()
    n = struct.unpack('<I', daten[12:16])[0]
    j = json.loads(daten[20:20 + n])
    wurzeln = [j['nodes'][i].get('name') for i in j['scenes'][0]['nodes']]
    dreiecke = sum(j['accessors'][p['indices']]['count'] // 3 for me in j['meshes'] for p in me['primitives'])
    stoffe = sorted(m.get('name', '?') for m in j.get('materials', []))
    falsch = [s for s in stoffe if not ART.match(s)]
    lo = [min(j['accessors'][p['attributes']['POSITION']]['min'][k] for me in j['meshes'] for p in me['primitives']) for k in range(3)]
    hi = [max(j['accessors'][p['attributes']['POSITION']]['max'][k] for me in j['meshes'] for p in me['primitives']) for k in range(3)]
    print('GLB %s: wurzeln %s, %d Dreiecke, %d KB, %d Stoffe%s' % (os.path.basename(pfad), wurzeln, dreiecke, len(daten) // 1024, len(stoffe), (', FALSCH: %s' % falsch) if falsch else ''))
    print('  Grenzen x %.2f..%.2f  y %.2f..%.2f  z %.2f..%.2f  (Los x ±%.2f, z ±%.2f)' % (lo[0], hi[0], lo[1], hi[1], lo[2], hi[2], B / 2, T / 2))
    assert wurzeln == [key], wurzeln
    assert not falsch, falsch
    assert dreiecke <= 20000, dreiecke
    return dreiecke


def stoffe_fuer_cycles():
    """gemeinsam.mat only sets diffuse_color -> Principled BSDF for the picture."""
    for m in bpy.data.materials:
        m.use_nodes = True
        b = m.node_tree.nodes.get('Principled BSDF')
        if not b:
            continue
        art = m.name.split('_')[0]
        c = m.diffuse_color
        b.inputs['Base Color'].default_value = c
        rau, met = {'lack': (0.35, 0.0), 'metall': (0.4, 0.55), 'gold': (0.3, 0.85), 'glas': (0.12, 0.4), 'licht': (0.2, 0.0),
                    'dach': (0.8, 0.0), 'ziegel': (0.85, 0.0), 'putz': (0.8, 0.0)}.get(art, (0.6, 0.0))
        b.inputs['Roughness'].default_value = rau; b.inputs['Metallic'].default_value = met
        if art in ('licht', 'leucht'):
            b.inputs['Emission Color'].default_value = c
            b.inputs['Emission Strength'].default_value = 2.2 if art == 'licht' else 7.0


def bild(key, mitte, weite, richtung, brenn, aufl, proben):
    import entwurf as E
    stoffe_fuer_cycles()
    info = dict(mitte=mitte, weite=weite, gross=True)
    E.buehne(info)
    sc = bpy.context.scene
    sc.cycles.samples = proben
    sc.render.resolution_x, sc.render.resolution_y = aufl
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
    # pavement in front of the lot (picture only)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -T_BILD[1] / 2 - 3.0, 0.02))
    o = bpy.context.active_object; o.scale = (T_BILD[0] + 30, 6.0, 1)
    o.data.materials.append(E.stoff('pflaster', '5a5f68', 0.85))
    m = Vector(mitte)
    cam = bpy.data.cameras.new('kamera'); cam.lens = brenn
    o = bpy.data.objects.new('kamera', cam); sc.collection.objects.link(o)
    o.location = m + Vector(richtung).normalized() * weite * 2.75
    o.rotation_euler = (m - o.location).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = o
    ziel = next((a[6:] for a in sys.argv if a.startswith('+ziel=')), os.path.join(ENTWUERFE, 'bau_%s.png' % key))
    sc.render.filepath = ziel
    bpy.ops.render.render(write_still=True)
    print('Bild', ziel)


T_BILD = (10, 10)


def los(key, baue, B, T, hoehe, mitte, weite, richtung=(0.9, -1.35, 0.32), brenn=40, aufl=(960, 680), proben=24):
    """Builds the house: +bild -> concept picture with fine bevels, otherwise the GLB with coarse bevels."""
    global T_BILD
    T_BILD = (B, T)
    leeren(); farben(); W.rnd.seed(7)
    if not BILD or '+grob' in sys.argv:                         # +grob: picture of the coarse game model
        Hs.spielfasen()
    LAMPEN.clear()
    o = baue()
    if o.name != key:
        o.name = key
    leer = [i for i, m in enumerate(o.data.materials) if m is None]
    if leer:                                                    # slots of the cutters: those faces are reveals of the wall
        print('leere Stoffplätze', leer, sum(1 for p in o.data.polygons if p.material_index in leer), 'Flächen -> Wand')
        for i in leer:
            o.data.materials[i] = o.data.materials[0]
    for m in o.data.materials:
        assert m and ART.match(m.name), m
    print('%s: %d Dreiecke im Blender-Objekt' % (key, sum(len(p.vertices) - 2 for p in o.data.polygons)), flush=True)
    if '+stoffe' in sys.argv:
        from collections import Counter
        c = Counter()
        for p in o.data.polygons:
            c[o.data.materials[p.material_index].name] += len(p.vertices) - 2
        print(c.most_common(14))
    if BILD:
        bild(key, mitte, weite, richtung, brenn, aufl, proben)
        return o
    pfad = os.path.join(MODELLE, 'bau_%s.glb' % key)
    exportiere(pfad, [o])
    n = pruefe(pfad, key, B, T)
    assert n == sum(len(p.vertices) - 2 for p in o.data.polygons), 'GLB hat andere Dreieckszahl als das Blender-Objekt'
    spiel = [[round(p.x, 2), round(p.z, 2), round(-p.y, 2)] for p in LAMPEN[:8]]
    print("  %s: { hoehe: %s, lampen: %s }," % (key, hoehe, json.dumps(spiel)))
    return o
