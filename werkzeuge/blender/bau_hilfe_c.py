"""Shared helpers for the story buildings markthalle, funkhaus, boerse, brask (bau_<key>.py).

Call a building:  python3 bau_<key>.py          -> modelle/bau_<key>.glb (coarse bevels, checked after export)
                  python3 bau_<key>.py +bild    -> doku/entwuerfe/bau_<key>.png (fine bevels, Cycles)
                  python3 bau_<key>.py +klein   -> same picture at half size, few samples (for iterating)
"""
import os, sys, math, re, json, struct

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy, bmesh
from mathutils import Vector, Matrix
from gemeinsam import leeren, mat, quader, zylinder, kugel, fuege, exportiere, glatt
import wache9 as W
import haeuser as Hs

PI = math.pi
MODELLE = os.path.normpath(os.path.join(HIER, '..', '..', 'modelle'))
ENTWUERFE = os.path.normpath(os.path.join(HIER, '..', '..', 'doku', 'entwuerfe'))
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
ARTEN = r'^(ziegel|stein|putz|lack|matt|metall|gold|dach|glas|licht|leucht)_[0-9a-f]{6}$'


def rd(o, w, seg=2):
    """Round like wache9.runde, looked up late so spielfasen() (coarse game bevels) takes effect."""
    return W.runde(o, w, seg)


def neu(name, v, f, m, recalc=True):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f)
    if recalc:
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if m is not None:
        me.materials.append(m)
    return o


def platte(pkt, z0, z1, m, fase=0.0, weich=False):
    """Plan polygon (list of (x, y)) extruded from z0 to z1. weich: smooth shading on the rounded parts."""
    n = len(pkt)
    v = [(x, y, z0) for x, y in pkt] + [(x, y, z1) for x, y in pkt]
    f = [list(range(n)), list(range(n, 2 * n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    o = neu('p', v, f, m)
    if fase:
        rd(o, fase)
    return glatt(o, 35) if weich else o


def rundplan(B, T, r, ecken=(1, 1, 1, 1), n=6, cx=0.0, cy=0.0):
    """Rectangle B x T with rounded corners (order: front-left, front-right, back-right, back-left; 1 = round)."""
    out = []
    for k, (sx, sy, w0) in enumerate(((-1, -1, PI), (1, -1, 1.5 * PI), (1, 1, 0.0), (-1, 1, 0.5 * PI))):
        if ecken[k]:
            mx, my = cx + sx * (B / 2 - r), cy + sy * (T / 2 - r)
            out += [(mx + r * math.cos(w0 + PI / 2 * i / n), my + r * math.sin(w0 + PI / 2 * i / n)) for i in range(n + 1)]
        else:
            out.append((cx + sx * B / 2, cy + sy * T / 2))
    return out


def fasenplan(B, T, c, cx=0.0, cy=0.0):
    """Rectangle with 45-degree chamfered corners (c = chamfer leg)."""
    x, y = B / 2, T / 2
    p = [(-x + c, -y), (x - c, -y), (x, -y + c), (x, y - c), (x - c, y), (-x + c, y), (-x, y - c), (-x, -y + c)]
    return [(cx + a, cy + b) for a, b in p]


class Netz:
    """Many plain (unrounded) pieces as one mesh per material: fast to build, few objects."""

    def __init__(self):
        self.d = {}

    def _l(self, m):
        return self.d.setdefault(m.name, (m, [], []))

    def flaeche(self, pkt, m):
        _, v, f = self._l(m); n = len(v); v += [tuple(p) for p in pkt]; f.append(list(range(n, n + len(pkt))))

    def kasten(self, p0, p1, m, M=None):
        (x0, y0, z0), (x1, y1, z1) = p0, p1
        c = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
        if M is not None:
            c = [tuple(M @ Vector(p)) for p in c]
        _, v, f = self._l(m); n = len(v); v += c
        f += [[n + i for i in q] for q in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))]

    def q(self, S, x0, x1, z0, z1, a0, a1, m):
        """Like Seite.q (wall frame of S), unrounded."""
        self.kasten((min(x0, x1), -max(a0, a1), min(z0, z1)), (max(x0, x1), -min(a0, a1), max(z0, z1)), m, S.M)

    def rippe(self, S, p, q, w, a0, a1, m):
        """Straight bar in the wall plane of S from p=(x, z) to q=(x, z), width w."""
        dx, dz = q[0] - p[0], q[1] - p[1]; l = math.hypot(dx, dz) or 1e-6
        nx, nz = -dz / l * w / 2, dx / l * w / 2
        ring = [(p[0] + nx, p[1] + nz), (q[0] + nx, q[1] + nz), (q[0] - nx, q[1] - nz), (p[0] - nx, p[1] - nz)]
        c = [S.M @ Vector((x, -a, z)) for a in (a0, a1) for x, z in ring]
        _, v, f = self._l(m); n = len(v); v += [tuple(p_) for p_ in c]
        f += [[n + i for i in q_] for q_ in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0))]

    def tafel(self, S, x0, x1, z0, z1, a, m):
        """Single quad in the wall plane of S at distance a, facing outwards."""
        self.flaeche([S.M @ Vector((x, -a, z)) for x, z in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))], m)

    def objekte(self):
        out = [neu(n, v, f, m, False) for n, (m, v, f) in self.d.items()]
        self.d = {}
        return out


def pfosten(N, plan, abstand, z0, z1, m, tief=0.2, breit=0.1, innen=0.0):
    """Posts along a (counter-clockwise) plan outline every 'abstand' metres, standing out by 'tief'."""
    seg = [(plan[i], plan[(i + 1) % len(plan)]) for i in range(len(plan))]
    lang = [math.hypot(q[0] - p[0], q[1] - p[1]) for p, q in seg]
    n = max(1, round(sum(lang) / abstand)); schritt = sum(lang) / n
    for k in range(n):
        s, i = (k + 0.5) * schritt, 0
        while s > lang[i]:
            s -= lang[i]; i += 1
        (p, q), l = seg[i], lang[i]
        tx, ty = (q[0] - p[0]) / l, (q[1] - p[1]) / l
        M = Matrix.Translation((p[0] + tx * s, p[1] + ty * s, 0)) @ Matrix.Rotation(math.atan2(ty, tx), 4, 'Z')
        N.kasten((-breit / 2, -tief - innen, z0), (breit / 2, -innen, z1), m, M)


def schrift(S, body, xc, z, a, groesse, m, dicke=0.06, breite=None, font=FONT, hoehe=None):
    """Text on the wall of S (bold TTF if present). breite: scale so the text is exactly that wide."""
    bpy.ops.object.text_add(location=(0, 0, 0), rotation=(PI / 2, 0, 0))
    o = bpy.context.active_object; t = o.data
    t.body = body; t.size = groesse; t.align_x = 'CENTER'; t.extrude = dicke; t.resolution_u = 2
    if os.path.exists(font):
        t.font = bpy.data.fonts.load(font, check_existing=True)
    bpy.ops.object.convert(target='MESH')
    if breite:
        k = breite / max(o.dimensions.x, 1e-3); o.scale = (k, k, 1)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if hoehe:                                                    # tall condensed letters: stretch the height only
        o.scale = (1, hoehe / max(o.dimensions.y, 1e-3), 1)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.location = (xc, -a, z)
    o.data.materials.append(m); S.teile.append(o)
    return o


def pyramide(teile, x, y, z0, z1, r0, r1, m, fase=0.04, ecken=4, dreh=PI / 4):
    bpy.ops.mesh.primitive_cone_add(vertices=ecken, radius1=r0, radius2=r1, depth=z1 - z0, location=(x, y, (z0 + z1) / 2), rotation=(0, 0, dreh))
    o = bpy.context.active_object; o.data.materials.append(m)
    teile.append(rd(o, fase) if fase else o)
    return o


# ------------------------------------------------------------------------------------------------ check + render

def pruefe(pfad, key, B, T):
    """Reads the written GLB back: one root named key, valid material names, triangles, bounding box."""
    d = open(pfad, 'rb').read()
    n = struct.unpack('<I', d[12:16])[0]; js = json.loads(d[20:20 + n])
    wurzeln = [js['nodes'][i].get('name') for i in js['scenes'][js.get('scene', 0)]['nodes']]
    falsch = [m['name'] for m in js.get('materials', []) if not re.match(ARTEN, m['name'])]
    tri, lo, hi = 0, [1e9] * 3, [-1e9] * 3
    for me in js['meshes']:
        for p in me['primitives']:
            tri += js['accessors'][p['indices']]['count'] // 3
            a = js['accessors'][p['attributes']['POSITION']]
            lo = [min(u, w) for u, w in zip(lo, a['min'])]; hi = [max(u, w) for u, w in zip(hi, a['max'])]
    print('GLB %s: Wurzel %s, %d Dreiecke, %.0f kB, Stoffe %d' % (os.path.basename(pfad), wurzeln, tri, len(d) / 1024, len(js.get('materials', []))))
    print('  Box x %.2f..%.2f  y %.2f..%.2f  z(Strasse) %.2f..%.2f   (B/2 %.2f, T/2 %.2f)' % (lo[0], hi[0], lo[1], hi[1], lo[2], hi[2], B / 2, T / 2))
    fehler = []
    if wurzeln != [key]: fehler.append('Wurzel')
    if falsch: fehler.append('Stoffe %s' % falsch)
    if lo[0] < -B / 2 - 0.6 or hi[0] > B / 2 + 0.6: fehler.append('Breite')
    if lo[2] < -T / 2 - 0.8 or hi[2] > T / 2 + 1.6: fehler.append('Tiefe')
    if lo[1] < -0.05: fehler.append('unter Boden')
    print('  FEHLER: ' + ', '.join(fehler) if fehler else '  ok')
    return tri


def bild(key, mitte, weite, richtung=(0.85, -1.0, 0.3), brenn=50, aufl=(960, 680), proben=40, suffix=''):
    import entwurf as E
    klein = '+klein' in sys.argv
    for m in bpy.data.materials:                                     # gemeinsam.mat sets only diffuse_color -> nodes
        m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
        if not b:
            continue
        art = m.name.split('_')[0]
        b.inputs['Base Color'].default_value = m.diffuse_color
        b.inputs['Roughness'].default_value = {'glas': 0.12, 'licht': 0.2, 'metall': 0.35, 'gold': 0.3, 'lack': 0.4}.get(art, 0.6)
        b.inputs['Metallic'].default_value = {'glas': 0.5, 'metall': 0.55, 'gold': 0.85}.get(art, 0.0)
        if art in ('licht', 'leucht'):
            b.inputs['Emission Color'].default_value = m.diffuse_color
            b.inputs['Emission Strength'].default_value = 1.6 if art == 'licht' else 7.0
    E.buehne(dict(mitte=mitte, weite=weite, gross=True))
    sc = bpy.context.scene
    for o in sc.objects:
        if o.type == 'MESH' and o.name.startswith('Plane'):
            o.scale = (12, 12, 1)
    sc.cycles.samples = 12 if klein else proben
    sc.render.resolution_x, sc.render.resolution_y = (aufl[0] // 2, aufl[1] // 2) if klein else aufl
    cam = bpy.data.cameras.new('k'); cam.lens = brenn; cam.clip_end = 5000
    o = bpy.data.objects.new('k', cam); sc.collection.objects.link(o)
    m = Vector(mitte); o.location = m + Vector(richtung).normalized() * weite * 2.75
    o.rotation_euler = (m - o.location).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = o
    sc.render.filepath = os.path.join(ENTWUERFE, 'bau_%s%s%s.png' % (key, suffix, '_klein' if klein else ''))
    bpy.ops.render.render(write_still=True)
    print('Bild', sc.render.filepath)


def lauf(key, baue, B, T, info, saat=1):
    """Builds and either exports (default) or renders (+bild / +klein)."""
    fein = '+bild' in sys.argv or '+klein' in sys.argv
    leeren()
    if not fein:
        Hs.spielfasen()
    W.rnd.seed(saat)
    o = baue()
    if fein:
        bild(key, **info)
        return
    pfad = os.path.join(MODELLE, 'bau_%s.glb' % key)
    exportiere(pfad, [o])
    pruefe(pfad, key, B, T)
