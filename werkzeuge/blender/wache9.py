"""Station 9 (Wache 9), Funke's fire station – the style sample for Lighthaven's story buildings.

Call:  <python-with-bpy> werkzeuge/blender/wache9.py [target.glb]     ->  modelle/wache9.glb

Style (agreed with the player): stylised, not architectural. Thick clear shapes, rounded edges that catch the light,
few but big details bundled at the gates, the sign and the tower – calm wall in between. Nothing is perfectly straight:
stone blocks sit a little crooked, keystones and lamps are oversized.

Footprint 18 m x 11 m (the lot of the grey box), origin on the ground in the middle. Blender: z up, the street front faces -y.
Brick walls 0.4 m thick with real openings (boolean cuts), so every window and gate sits in a reveal.
Material names "<art>_<rrggbb>" as everywhere (gemeinsam.py): ziegel = brick wall (the game paints the bond),
stein, lack, matt, metall, dach, gold, glas = dark window, licht = window that is lit at night, leucht = lamp.
"""
import os, sys, math, random

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy, bmesh
from mathutils import Matrix
from gemeinsam import leeren, mat, quader, zylinder, kugel, fuege, exportiere

ZIEL = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1].endswith('.glb') else os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'wache9.glb'))
PI = math.pi
B, T = 18.0, 11.0            # width, depth
WAND = 0.4
Z_BAND, Z_OG1, Z_OG2, Z_GESIMS, Z_DACH, Z_ATTIKA = 4.9, 5.9, 9.1, 12.1, 12.4, 13.4
rnd = random.Random(9)


def runde(o, w, seg=2):
    """Round the edges and keep the big faces flat (weighted normals): the edge catches the light."""
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    md = o.modifiers.new('f', 'BEVEL'); md.width = w; md.segments = seg; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(40)
    bpy.ops.object.modifier_apply(modifier='f')
    bpy.ops.object.shade_smooth()
    try:
        md = o.modifiers.new('n', 'WEIGHTED_NORMAL'); md.keep_sharp = False; md.weight = 100
        bpy.ops.object.modifier_apply(modifier='n')
    except Exception as e:
        print('weighted normal:', e)
    return o


def prisma(name, pkt, y0, y1, material):
    """Polygon in the x-z plane (list of (x, z)), pushed from y0 to y1."""
    n = len(pkt)
    v = [(x, y0, z) for x, z in pkt] + [(x, y1, z) for x, z in pkt]
    f = [list(range(n)), list(range(2 * n - 1, n - 1, -1))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if material is not None:
        me.materials.append(material)
    return o


def bogenlinie(xc, zk, rx, rz, n=18, a0=0.0, a1=PI):
    return [(xc + rx * math.cos(a0 + (a1 - a0) * i / n), zk + rz * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]


def bogen(xc, z0, b, zk, stich, n=18):
    """Outline of an opening with an arched top: jambs up to zk, the arch rises by stich."""
    return [(xc + b / 2, z0)] + bogenlinie(xc, zk, b / 2, stich, n) + [(xc - b / 2, z0)]


def ring(xc, zk, rx, rz, dick, n=18):
    """Arch band: outer curve, then the inner curve back."""
    return bogenlinie(xc, zk, rx + dick, rz + dick, n) + bogenlinie(xc, zk, rx, rz, n)[::-1]


class Seite:
    """One wall. Everything is built in the wall's own frame: x to the right as seen from outside, z up,
    a = distance outwards from the wall face (negative = in the reveal). fertig() moves it to its place."""

    def __init__(self, winkel, mitte, abstand):
        self.M = Matrix.Translation((mitte[0], mitte[1], 0)) @ Matrix.Rotation(winkel, 4, 'Z') @ Matrix.Translation((0, -abstand, 0))
        self.teile, self.schnitte = [], []

    def q(self, x0, x1, z0, z1, a0, a1, m, fase=0.0, dreh=0.0, schief=0.0):
        """Box. fase rounds it; schief = how crooked it may sit (degrees, random)."""
        if schief:
            dreh += math.radians(rnd.uniform(-schief, schief))
        o = quader('t', (x1 - x0, a1 - a0, z1 - z0), ((x0 + x1) / 2, -(a0 + a1) / 2, (z0 + z1) / 2), m, 0, (0, dreh, 0))
        if fase:
            runde(o, fase)
        self.teile.append(o); return o

    def zyl(self, x, z, a, r, laenge, m, achse='z', ecken=16, r2=None, fase=0.0):
        achse = {'z': 'z', 'x': 'x', 'a': 'y'}[achse]
        o = zylinder('t', r, laenge, (x, -a, z), m, ecken, achse, r2)
        runde(o, fase or min(r, laenge) * 0.12, 2)
        self.teile.append(o); return o

    def kugel(self, x, z, a, r, m, massstab=(1, 1, 1)):
        o = kugel('t', r, (x, -a, z), m, 2, massstab)
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_smooth()
        self.teile.append(o); return o

    def prisma(self, pkt, a0, a1, m, fase=0.0):
        o = prisma('t', pkt, -a1, -a0, m)
        if fase:
            runde(o, fase)
        self.teile.append(o); return o

    def loch(self, x0, x1, z0, z1):
        self.schnitte.append(quader('s', (x1 - x0, 2.0, z1 - z0), ((x0 + x1) / 2, 0, (z0 + z1) / 2), None))

    def lochform(self, pkt):
        self.schnitte.append(prisma('s', pkt, -1.0, 1.0, None))

    def text(self, body, xc, z, a, groesse, m, dicke=0.05):
        bpy.ops.object.text_add(location=(xc, -a, z), rotation=(PI / 2, 0, 0))
        o = bpy.context.active_object
        o.data.body = body; o.data.size = groesse; o.data.align_x = 'CENTER'; o.data.extrude = dicke; o.data.resolution_u = 2
        o.data.offset = groesse * 0.004                                                        # fatter letters
        bpy.ops.object.convert(target='MESH'); o.data.materials.append(m)
        self.teile.append(o); return o

    def fertig(self):
        bpy.context.view_layer.update()
        for o in self.teile + self.schnitte:
            o.matrix_world = self.M @ o.matrix_world
        bpy.context.view_layer.update()

    # ---- building blocks -------------------------------------------------------------------------------------
    def fenster(self, xc, z0, b, h, rund=0.0, an=None, rollo=True, schmuck=True):
        """Big window in a reveal: fat frame with one cross, chunky sill, lintel (or arch band) with an oversized keystone."""
        x0, x1, z1 = xc - b / 2, xc + b / 2, z0 + h
        an = rnd.random() < 0.5 if an is None else an
        f = 0.12
        if rund:
            self.lochform(bogen(xc, z0, b, z1 - rund, rund))
            self.prisma(ring(xc, z1 - rund, b / 2 - f, rund - f, f), -0.28, -0.14, CREME)
            self.prisma(bogen(xc, z0 + f, b - 2 * f, z1 - rund, rund - f), -0.21, -0.19, LICHT if an else GLAS)
            for (a, c, d, e) in [(x0, x1, z0, z0 + f), (x0, x0 + f, z0, z1 - rund), (x1 - f, x1, z0, z1 - rund)]:
                self.q(a, c, d, e, -0.28, -0.14, CREME)
        else:
            self.loch(x0, x1, z0, z1)
            for (a, c, d, e) in [(x0, x1, z0, z0 + f), (x0, x1, z1 - f, z1), (x0, x0 + f, z0, z1), (x1 - f, x1, z0, z1)]:
                self.q(a, c, d, e, -0.28, -0.14, CREME)
            self.q(x0 + f, x1 - f, z0 + f, z1 - f, -0.21, -0.19, LICHT if an else GLAS)
        zq = z0 + (h - rund) * 0.62
        self.q(x0 + f, x1 - f, zq - 0.045, zq + 0.045, -0.26, -0.13, CREME)
        self.q(xc - 0.04, xc + 0.04, z0 + f, z1 - (rund * 0.15 + f), -0.25, -0.14, CREME)
        if rollo and rnd.random() < 0.55:
            t = rnd.uniform(0.2, 0.5) * (h - rund)
            self.q(x0 + f, x1 - f, z1 - rund - t, z1 - rund - f * 0.5, -0.24, -0.215, mat('matt', rnd.choice(['f2e3b8', 'e8d8c0', 'cfe0e0'])))
        if not schmuck:
            self.q(x0 - 0.12, x1 + 0.12, z0 - 0.2, z0, -0.3, 0.14, STEIN, 0.04, schief=0.5)
            return
        self.q(x0 - 0.26, x1 + 0.26, z0 - 0.26, z0, -0.3, 0.24, STEIN, 0.06, schief=0.6)       # sill
        if rund:
            self.prisma(ring(xc, z1 - rund, b / 2, rund, 0.32), -0.03, 0.1, STEIN, 0.035)
            for x in (x0 - 0.17, x1 + 0.17):
                self.q(x - 0.24, x + 0.24, z1 - rund - 0.3, z1 - rund + 0.02, -0.03, 0.15, STEIN, 0.04, schief=1.5)
        else:
            self.q(x0 - 0.3, x1 + 0.3, z1, z1 + 0.42, -0.03, 0.1, STEIN, 0.04, schief=0.5)
        self.prisma([(xc - 0.19, z1 - 0.05), (xc + 0.19, z1 - 0.05), (xc + 0.3, z1 + 0.55), (xc - 0.3, z1 + 0.55)], -0.03, 0.2, STEIN, 0.045)

    def tor(self, xc, b=4.0, zk=3.4, stich=0.85):
        """Apparatus bay: arch with a thick stone band and a huge keystone, red sectional door with three round-cornered windows."""
        self.lochform(bogen(xc, -0.5, b, zk, stich, 22))
        x0, x1 = xc - b / 2, xc + b / 2
        self.prisma(ring(xc, zk, b / 2, stich, 0.5, 22), -0.42, 0.16, STEIN, 0.06)
        self.prisma([(xc - 0.34, zk + stich - 0.1), (xc + 0.34, zk + stich - 0.1), (xc + 0.5, zk + stich + 0.82), (xc - 0.5, zk + stich + 0.82)], -0.42, 0.34, STEIN, 0.07)
        for x in (x0 - 0.25, x1 + 0.25):                                                        # impost blocks
            self.q(x - 0.34, x + 0.34, zk - 0.42, zk + 0.03, -0.42, 0.24, STEIN, 0.06, schief=1.2)
        for x, s in ((x0, 1), (x1, -1)):                                                        # steel jambs
            self.q(min(x, x + 0.1 * s), max(x, x + 0.1 * s), 0, zk, -0.4, -0.24, DUNKEL)
        # the door: four fat sections, the third one glazed; hazard stripe at the foot
        hs = (zk - 0.3) / 4
        for k in range(4):
            za, zb = 0.3 + k * hs + 0.02, 0.3 + (k + 1) * hs - 0.02
            self.q(x0 + 0.1, x1 - 0.1, za, zb, -0.38, -0.3, ROT, 0.03)
            if k == 2:
                for j in range(3):
                    xa = x0 + 0.1 + (b - 0.2) * j / 3 + 0.2; xb = x0 + 0.1 + (b - 0.2) * (j + 1) / 3 - 0.2
                    self.q(xa - 0.07, xb + 0.07, za + 0.1, zb - 0.1, -0.31, -0.275, CREME, 0.03)
                    self.q(xa, xb, za + 0.17, zb - 0.17, -0.3, -0.268, LICHT, 0.02)
            else:
                self.q(x0 + 0.3, x1 - 0.3, (za + zb) / 2 - 0.05, (za + zb) / 2 + 0.05, -0.31, -0.282, ROTD, 0.02)
        self.q(x0 + 0.1, x1 - 0.1, 0.02, 0.3, -0.38, -0.3, GELB, 0.02)
        n = 7
        for j in range(n):
            xm = x0 + 0.1 + (b - 0.2) * (j + 0.5) / n
            self.prisma([(xm - 0.2, 0.05), (xm - 0.02, 0.05), (xm + 0.2, 0.27), (xm + 0.02, 0.27)], -0.3, -0.288, DUNKEL)
        self.q(xc - 0.3, xc + 0.3, 0.52, 0.66, -0.3, -0.2, DUNKEL, 0.03)                         # fat handle
        # fanlight: fat transom, glass, three spokes, hub
        self.q(x0, x1, zk - 0.1, zk + 0.1, -0.39, -0.23, CREME, 0.03)
        self.prisma(bogenlinie(xc, zk + 0.05, b / 2 - 0.05, stich - 0.08, 22), -0.33, -0.31, LICHT)
        for th in (PI / 4, PI / 2, 3 * PI / 4):
            l = math.hypot(b / 2 * math.cos(th), stich * math.sin(th))
            o = quader('t', (0.09, 0.07, l), (xc + b / 4 * math.cos(th), 0.29, zk + stich / 2 * math.sin(th)), CREME, 0, (0, math.atan2(b / 2 * math.cos(th), stich * math.sin(th)), 0)); self.teile.append(o)
        self.prisma(bogenlinie(xc, zk + 0.05, b * 0.17, stich * 0.36, 12), -0.31, -0.25, CREME, 0.02)
        # fat yellow guard posts
        for x in (x0 - 0.06, x1 + 0.06):
            self.zyl(x, 0.5, 0.3, 0.14, 1.0, GELB, 'z', 18, fase=0.06)
            self.zyl(x, 0.68, 0.3, 0.147, 0.16, DUNKEL, 'z', 18, fase=0.01)
            self.zyl(x, 0.06, 0.3, 0.21, 0.12, DUNKEL, 'z', 18, fase=0.03)

    def tuer(self, xc, b=1.25, h=2.35, farbe=None, oberlicht=0.6, stufen=2, markise=False):
        """Door in a fat stone surround with fanlight, two big panels, a big brass handle, steps; optionally a striped awning."""
        farbe = farbe or ROT
        z0 = stufen * 0.18
        zo = z0 + h + oberlicht
        self.loch(xc - b / 2, xc + b / 2, z0, zo)
        x0, x1 = xc - b / 2, xc + b / 2
        self.q(x0 - 0.34, x0, 0, zo, -0.03, 0.12, STEIN, 0.045, schief=0.4); self.q(x1, x1 + 0.34, 0, zo, -0.03, 0.12, STEIN, 0.045, schief=0.4)
        self.q(x0 - 0.46, x1 + 0.46, zo, zo + 0.46, -0.03, 0.2, STEIN, 0.06, schief=0.5)
        for (a, c, d, e) in [(x0, x0 + 0.09, z0, zo), (x1 - 0.09, x1, z0, zo), (x0, x1, zo - 0.09, zo), (x0, x1, z0 + h, z0 + h + 0.1)]:
            self.q(a, c, d, e, -0.34, -0.2, CREME)
        if oberlicht:
            self.q(x0 + 0.09, x1 - 0.09, z0 + h + 0.1, zo - 0.09, -0.27, -0.255, LICHT)
        self.q(x0 + 0.09, x1 - 0.09, z0, z0 + h, -0.31, -0.24, farbe, 0.02)
        for (za, zb) in ((0.38, 1.02), (1.2, 2.12)):
            self.q(x0 + 0.26, x1 - 0.26, z0 + za, z0 + zb, -0.25, -0.215, ROTD if farbe is ROT else DUNKEL, 0.03)
        self.q(x0 + 0.12, x1 - 0.12, z0 + 0.03, z0 + 0.27, -0.25, -0.225, MESSING, 0.015)
        self.zyl(x1 - 0.25, z0 + 1.1, -0.15, 0.03, 0.16, MESSING, 'a', 10)
        self.kugel(x1 - 0.25, z0 + 1.1, -0.06, 0.075, MESSING)
        for k in range(stufen):
            self.q(x0 - 0.5, x1 + 0.5, k * 0.18, (k + 1) * 0.18, -0.28, 0.4 + (stufen - 1 - k) * 0.36, STEIN, 0.045, schief=0.3)
        if markise:                                                                             # striped awning on two brackets
            n, zt, tief = 6, zo + 0.95, 1.15
            for i in range(n):
                xa, xb = x0 - 0.45 + (b + 0.9) * i / n, x0 - 0.45 + (b + 0.9) * (i + 1) / n
                m = ROT if i % 2 == 0 else mat('lack', 'f6eedc')
                o = prisma('t', [(0.0, zt), (-tief, zt - 0.55), (-tief, zt - 0.8), (-tief + 0.06, zt - 0.8), (-tief + 0.06, zt - 0.6), (0.0, zt - 0.08)], -xb, -xa, m)
                o.rotation_euler = (0, 0, PI / 2)                                               # the profile was drawn along the depth
                bpy.context.view_layer.update(); runde(o, 0.02, 2); self.teile.append(o)

    def lampe(self, x, z, gross=1.0):
        """Oversized gooseneck barn light."""
        g = gross
        self.zyl(x, z + 0.5 * g, 0.05, 0.1 * g, 0.1, DUNKEL, 'a', 12)
        self.zyl(x, z + 0.5 * g, 0.3 * g, 0.03 * g, 0.55 * g, DUNKEL, 'a', 8, fase=0.004)
        self.zyl(x, z + 0.34 * g, 0.56 * g, 0.03 * g, 0.36 * g, DUNKEL, 'z', 8, fase=0.004)
        self.kugel(x, z + 0.5 * g, 0.56 * g, 0.045 * g, DUNKEL)
        self.zyl(x, z + 0.1 * g, 0.56 * g, 0.3 * g, 0.2 * g, GRUEN, 'z', 20, 0.08 * g, fase=0.012)
        self.kugel(x, z, 0.56 * g, 0.11 * g, mat('leucht', 'ffe2a8'))

    def fallrohr(self, x, z_oben, a=0.14):
        self.q(x - 0.22, x + 0.22, z_oben - 0.42, z_oben, a - 0.12, a + 0.2, KUPFER, 0.05)        # fat hopper head
        self.zyl(x, (z_oben - 0.4) / 2 + 0.2, a, 0.09, z_oben - 0.8, KUPFER, 'z', 12, fase=0.005)
        for z in (1.4, 5.4, 9.4):
            if z < z_oben - 1:
                self.q(x - 0.15, x + 0.15, z - 0.06, z + 0.06, 0, a + 0.11, DUNKEL, 0.02)
        o = quader('t', (0.17, 0.42, 0.17), (x, -(a + 0.14), 0.2), KUPFER, 0, (math.radians(55), 0, 0)); runde(o, 0.03); self.teile.append(o)

    def gesims(self, L, z, konsolen=True):
        """Cornice: two fat rounded bands and a few chunky brackets instead of a row of small teeth."""
        x0, x1 = -L / 2, L / 2
        self.q(x0 - 0.16, x1 + 0.16, z, z + 0.3, -0.03, 0.16, STEIN, 0.06)
        self.q(x0 - 0.5, x1 + 0.5, z + 0.3, z + 0.72, -0.03, 0.5, STEIN, 0.09)
        if konsolen:
            n = max(2, round(L / 1.9))
            for i in range(n + 1):
                x = x0 + 0.35 + (L - 0.7) * i / n
                o = prisma('t', [(0.0, z + 0.32), (-0.44, z + 0.32), (-0.44, z + 0.1), (-0.22, z - 0.3), (0.0, z - 0.42)], -x - 0.16, -x + 0.16, STEIN)
                o.rotation_euler = (0, 0, PI / 2); bpy.context.view_layer.update(); runde(o, 0.035); self.teile.append(o)

    def pfeiler(self, L, z0, z1, breit=0.8):
        """Corner piers: a stack of a few big stone blocks, each a little different and a little crooked."""
        for s in (-1, 1):
            z = z0
            while z < z1 - 0.2:
                h = min(rnd.uniform(0.75, 1.05), z1 - z)
                l = breit + rnd.uniform(-0.12, 0.16)
                xa = -L / 2 - 0.1 if s < 0 else L / 2 - l
                self.q(xa, xa + l + 0.1, z + 0.015, z + h - 0.015, -0.03, 0.1 + rnd.uniform(0, 0.03), STEIN, 0.05, schief=0.5)
                z += h


def schneide(ziel, cutter):
    md = ziel.modifiers.new('b', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = cutter; md.solver = 'EXACT'
    bpy.context.view_layer.objects.active = ziel
    bpy.ops.object.modifier_apply(modifier='b')
    bpy.data.objects.remove(cutter, do_unlink=True)


def stueck(teile, o, fase=0.0):
    if fase:
        runde(o, fase)
    teile.append(o); return o


def baue():
    global ZIEGEL, STEIN, ROT, ROTD, CREME, DUNKEL, GLAS, LICHT, GOLD, DACH, GELB, MESSING, ZINK, GRUEN, KUPFER
    # few main colours (warm brick, cream stone, fire red) and two accents (yellow, copper green); no pure black
    ZIEGEL, STEIN = mat('ziegel', 'b8523a'), mat('stein', 'ead9b6')
    ROT, ROTD = mat('lack', 'd42b1f'), mat('lack', 'ab1f17')
    CREME, DUNKEL = mat('matt', 'f6eedc'), mat('metall', '3a3f48')
    GLAS, LICHT = mat('glas', '35607f'), mat('licht', 'ffd28a')
    GOLD, MESSING, ZINK = mat('gold', 'f0b93a'), mat('gold', 'd69a34'), mat('metall', '9aa4ab')
    DACH, GELB, GRUEN, KUPFER = mat('dach', '4a4b54'), mat('lack', 'ffc21a'), mat('lack', '237a62'), mat('matt', '3fb39c')
    teile = []

    # ---- the shell: a brick box, hollow, open at the top; the roof slab sits inside the parapet
    wand = quader('wand', (B, T, Z_ATTIKA), (0, 0, Z_ATTIKA / 2), ZIEGEL)
    schneide(wand, quader('s', (B - 2 * WAND, T - 2 * WAND, Z_ATTIKA + 4), (0, 0, Z_ATTIKA / 2), None))
    teile.append(quader('dach', (B - 2 * WAND, T - 2 * WAND, 0.2), (0, 0, Z_DACH - 0.1), DACH))
    teile.append(quader('dunkel', (B - 2 * WAND - 0.2, T - 2 * WAND - 1.4, 4.6), (0, 0.6, 2.4), mat('matt', '1c1f26')))   # nothing to see behind the gates

    V, H, R, L = Seite(0, (0, 0), T / 2), Seite(PI, (0, 0), T / 2), Seite(PI / 2, (0, 0), B / 2), Seite(-PI / 2, (0, 0), B / 2)

    # ================= street front =================
    tore = (-3.7, 1.0, 5.7)
    for x in tore:
        V.tor(x)
    V.tuer(-7.35, markise=True)
    # fat stone plinth between the openings
    for (a, b) in ((-6.3, -5.95), (-1.45, -1.25), (3.25, 3.45), (7.95, 9.0)):
        V.q(a, b, 0, 1.1, -0.03, 0.16, STEIN, 0.06, schief=0.4)
    # frieze with the name: a tall band between two rounded mouldings
    V.q(-B / 2, B / 2, Z_BAND + 0.1, Z_OG1 - 0.1, -0.03, 0.1, STEIN)
    V.q(-B / 2 - 0.12, B / 2 + 0.12, Z_BAND - 0.12, Z_BAND + 0.12, -0.03, 0.22, STEIN, 0.07)
    V.q(-B / 2 - 0.14, B / 2 + 0.14, Z_OG1 - 0.12, Z_OG1 + 0.12, -0.03, 0.26, STEIN, 0.07)
    V.text('LIGHTHAVEN  FIRE  DEPT.', 1.0, Z_BAND + 0.24, 0.12, 0.52, GOLD)
    V.lampe(-1.35, 3.85, 1.25); V.lampe(3.35, 3.85, 1.25); V.lampe(8.25, 3.85, 1.25)
    # the red lamp of the station beside the door – big, it is the sign of the house
    V.q(-8.75, -8.63, 2.75, 2.87, 0, 0.46, DUNKEL, 0.03); V.zyl(-8.69, 2.66, 0.4, 0.02, 0.22, DUNKEL, 'z', 8, fase=0.003)
    V.zyl(-8.69, 2.55, 0.4, 0.14, 0.09, DUNKEL, 'z', 16); V.kugel(-8.69, 2.33, 0.4, 0.2, mat('leucht', 'ff3a22'), (1, 1, 1.2)); V.zyl(-8.69, 2.1, 0.4, 0.09, 0.07, DUNKEL, 'z', 16)
    # brass plaque and a chunky alarm box on the pier, dry riser inlets on the right
    V.q(8.1, 8.9, 1.2, 1.75, 0, 0.06, ROT, 0.03)
    for x in (8.3, 8.7):
        V.zyl(x, 1.47, 0.14, 0.11, 0.24, MESSING, 'a', 14); V.zyl(x, 1.47, 0.28, 0.14, 0.07, ROT, 'a', 14)
    # upper floors: three big windows over the gates and one over the door; arched on top
    for x in tore:
        V.fenster(x, Z_OG1 + 0.85, 2.3, 2.15)
        V.fenster(x, Z_OG2 + 0.55, 2.3, 2.15, rund=0.55)
    V.fenster(-7.35, Z_OG1 + 0.85, 1.3, 2.15); V.fenster(-7.35, Z_OG2 + 0.55, 1.3, 2.15, rund=0.4)
    V.q(-B / 2, B / 2, Z_OG2 - 0.1, Z_OG2 + 0.12, -0.03, 0.12, STEIN, 0.05)                      # string course
    # flag pole (fat) and flag
    o = quader('t', (0.09, 2.7, 0.09), (-1.35, -1.12, Z_OG2 + 1.02), ZINK, 0, (math.radians(-38), 0, 0)); runde(o, 0.03); V.teile.append(o)
    V.zyl(-1.35, Z_OG2 + 0.2, 0.08, 0.16, 0.16, DUNKEL, 'a', 12); V.kugel(-1.35, Z_OG2 + 1.86, 2.2, 0.12, GOLD)
    NS, ND = 12, 8
    pk = lambda s_, d_: (-1.35 + math.sin(s_ * 6.0 + d_ * 2.0) * 0.1 * (0.3 + d_), -(0.07 + (2.13 - 0.07) * s_), Z_OG2 + 0.22 + 1.6 * s_ - d_ * 1.35 - 0.04)
    vv = [pk(0.34 + 0.64 * i / NS, j / ND) for j in range(ND + 1) for i in range(NS + 1)]
    for (j0, j1, farbe) in ((0, 3, 'd42b1f'), (3, 5, 'f6eedc'), (5, 8, 'd42b1f')):
        ff = []
        for j in range(j0, j1):
            for i in range(NS):
                q4 = [j * (NS + 1) + i, j * (NS + 1) + i + 1, (j + 1) * (NS + 1) + i + 1, (j + 1) * (NS + 1) + i]
                ff += [q4, q4[::-1]]
        me = bpy.data.meshes.new('flagge'); me.from_pydata(vv, [], ff); me.materials.append(mat('lack', farbe))
        o = bpy.data.objects.new('flagge', me); bpy.context.collection.objects.link(o); V.teile.append(o)
    V.gesims(B, Z_GESIMS)
    V.q(-B / 2 - 0.1, B / 2 + 0.1, Z_ATTIKA - 0.04, Z_ATTIKA + 0.2, -WAND - 0.08, 0.1, STEIN, 0.07)   # coping
    # big gable in the middle of the parapet with the emblem of the house
    V.prisma([(-3.6, Z_GESIMS + 0.7), (3.6, Z_GESIMS + 0.7), (3.6, Z_ATTIKA + 0.3), (0.9, Z_ATTIKA + 2.3), (-0.9, Z_ATTIKA + 2.3), (-3.6, Z_ATTIKA + 0.3)], -WAND, 0.06, ZIEGEL)
    V.prisma([(-3.85, Z_ATTIKA + 0.12), (-3.6, Z_ATTIKA + 0.48), (-0.95, Z_ATTIKA + 2.45), (0.95, Z_ATTIKA + 2.45), (3.6, Z_ATTIKA + 0.48), (3.85, Z_ATTIKA + 0.12),
              (3.85, Z_ATTIKA + 0.5), (1.0, Z_ATTIKA + 2.8), (-1.0, Z_ATTIKA + 2.8), (-3.85, Z_ATTIKA + 0.5)], -WAND - 0.08, 0.2, STEIN, 0.07)
    zc = Z_ATTIKA + 0.75
    V.zyl(0, zc, 0.1, 1.12, 0.14, STEIN, 'a', 32, fase=0.05); V.zyl(0, zc, 0.19, 0.95, 0.08, ROT, 'a', 32, fase=0.025); V.zyl(0, zc, 0.2, 1.0, 0.04, GOLD, 'a', 32, fase=0.012)
    V.zyl(0, zc, 0.215, 0.9, 0.05, ROT, 'a', 32, fase=0.015)
    V.text('9', 0, zc - 0.56, 0.25, 1.5, GOLD, 0.06)
    V.pfeiler(B, 1.1, Z_BAND - 0.12, 0.5); V.pfeiler(B, Z_OG1 + 0.12, Z_GESIMS, 0.5)
    V.q(7.95, 9.0, 0, 1.1, -0.03, 0.16, STEIN, 0.06); V.q(-9.0, -8.4, 0, 1.1, -0.03, 0.16, STEIN, 0.06)

    # ================= right side =================
    for x in (-2.9, 2.6):
        R.fenster(x, Z_OG1 + 0.85, 2.0, 2.15); R.fenster(x, Z_OG2 + 0.55, 2.0, 2.15, rund=0.5)
    R.fenster(-2.6, 1.9, 2.4, 2.0, an=True, rollo=False)
    R.tuer(3.3, 1.2, 2.3, DUNKEL, 0.0, 1); R.lampe(3.3, 3.2)
    R.q(-T / 2, T / 2, Z_BAND + 0.1, Z_OG1 - 0.1, -0.03, 0.1, STEIN)
    R.q(-T / 2, T / 2, Z_BAND - 0.12, Z_BAND + 0.12, -0.03, 0.22, STEIN, 0.07); R.q(-T / 2, T / 2, Z_OG1 - 0.12, Z_OG1 + 0.12, -0.03, 0.26, STEIN, 0.07)
    R.q(-T / 2, T / 2, 0, 1.1, -0.03, 0.14, STEIN, 0.06); R.q(-T / 2, T / 2, Z_OG2 - 0.1, Z_OG2 + 0.12, -0.03, 0.12, STEIN, 0.05)
    R.gesims(T, Z_GESIMS); R.pfeiler(T, 1.1, Z_BAND - 0.12); R.pfeiler(T, Z_OG1 + 0.12, Z_GESIMS)
    R.q(-T / 2, T / 2, Z_ATTIKA - 0.04, Z_ATTIKA + 0.2, -WAND - 0.08, 0.1, STEIN, 0.07)
    R.fallrohr(0.1, Z_GESIMS)
    R.q(0.9, 1.9, 1.3, 2.5, 0, 0.3, ZINK, 0.05); R.q(1.05, 1.75, 1.9, 2.35, 0.3, 0.32, GLAS, 0.02)       # meter cabinet

    # ================= left side =================
    for x in (-2.9, 2.6):
        L.fenster(x, Z_OG1 + 0.85, 2.0, 2.15); L.fenster(x, Z_OG2 + 0.55, 2.0, 2.15, rund=0.5)
    for x in (-2.2, 2.4):
        L.fenster(x, 1.9, 2.4, 2.0, an=True, rollo=False)
    L.q(-T / 2, T / 2, Z_BAND + 0.1, Z_OG1 - 0.1, -0.03, 0.1, STEIN)
    L.q(-T / 2, T / 2, Z_BAND - 0.12, Z_BAND + 0.12, -0.03, 0.22, STEIN, 0.07); L.q(-T / 2, T / 2, Z_OG1 - 0.12, Z_OG1 + 0.12, -0.03, 0.26, STEIN, 0.07)
    L.q(-T / 2, T / 2, 0, 1.1, -0.03, 0.14, STEIN, 0.06); L.q(-T / 2, T / 2, Z_OG2 - 0.1, Z_OG2 + 0.12, -0.03, 0.12, STEIN, 0.05)
    L.gesims(T, Z_GESIMS); L.pfeiler(T, 1.1, Z_BAND - 0.12); L.pfeiler(T, Z_OG1 + 0.12, Z_GESIMS)
    L.q(-T / 2, T / 2, Z_ATTIKA - 0.04, Z_ATTIKA + 0.2, -WAND - 0.08, 0.1, STEIN, 0.07)
    L.fallrohr(0.1, Z_GESIMS)
    # hose rack: fat rolled hoses hang to dry
    L.q(-5.0, -3.9, 4.25, 4.4, 0, 0.6, DUNKEL, 0.04)
    for k in range(4):
        L.q(-4.9 + k * 0.26, -4.72 + k * 0.26, 1.9 + (k % 2) * 0.5, 4.3, 0.36, 0.44, mat('matt', 'f0e2b0' if k % 2 else 'e0562e'), 0.03, schief=1.5)

    # ================= rear =================
    for x in (-5.6, 0, 5.6):
        H.fenster(x, Z_OG1 + 0.85, 2.0, 2.15, schmuck=False); H.fenster(x, Z_OG2 + 0.55, 2.0, 2.15, schmuck=False)
    H.loch(-7.6, -3.6, 0, 3.8)                                                                  # drive-through gate at the back: roller door
    H.q(-7.6, -3.6, 0, 3.8, -0.36, -0.3, ZINK)
    for k in range(9):
        H.q(-7.56, -3.64, 0.1 + k * 0.4, 0.34 + k * 0.4, -0.31, -0.26, mat('metall', '87919a'), 0.03)
    H.q(-7.9, -3.3, 3.8, 4.4, -0.3, 0.2, ZINK, 0.06)
    H.tuer(-1.4, 1.2, 2.3, DUNKEL, 0.0, 2); H.lampe(-1.4, 3.3); H.lampe(-5.6, 4.6, 1.2)
    H.fenster(3.6, 1.9, 2.4, 2.0, an=True, rollo=False, schmuck=False)
    H.q(-B / 2, B / 2, Z_BAND - 0.12, Z_BAND + 0.12, -0.03, 0.14, STEIN, 0.05); H.q(-B / 2, B / 2, 0, 1.1, -0.03, 0.1, STEIN, 0.05)
    H.gesims(B, Z_GESIMS, False)
    H.q(-B / 2, B / 2, Z_ATTIKA - 0.04, Z_ATTIKA + 0.2, -WAND - 0.08, 0.1, STEIN, 0.07)
    H.fallrohr(8.3, Z_GESIMS)
    # fat steel ladder to the roof
    for x in (6.5, 7.2):
        H.q(x - 0.05, x + 0.05, 2.4, 14.3, 0.2, 0.3, DUNKEL, 0.02)
    for k in range(17):
        H.zyl(6.85, 2.8 + k * 0.66, 0.25, 0.035, 0.7, DUNKEL, 'x', 8, fase=0.004)
    for z in (4.0, 8.0, 12.0):
        for x in (6.5, 7.2):
            H.q(x - 0.05, x + 0.05, z - 0.05, z + 0.05, 0, 0.25, DUNKEL)
    # one big condenser on a bracket
    H.q(2.2, 3.8, 5.0, 6.2, 0.1, 0.75, mat('matt', 'dfe3e0'), 0.07); H.zyl(3.0, 5.6, 0.76, 0.46, 0.05, DUNKEL, 'a', 20); H.zyl(3.0, 5.6, 0.8, 0.12, 0.05, ZINK, 'a', 12)
    H.q(2.1, 3.9, 4.88, 5.0, 0, 0.75, DUNKEL, 0.03)

    for S in (V, H, R, L):
        S.fertig()
        teile += S.teile
        for c in S.schnitte:
            schneide(wand, c)
    teile.append(wand)

    # ================= roof =================
    zr = Z_DACH
    # hose tower in the rear left corner: stout, with four fat slats and a flared copper hat
    tx, ty, tb, th_ = -B / 2 + WAND + 2.0, T / 2 - WAND - 2.0, 3.8, 19.4
    teile.append(quader('turm', (tb, tb, th_ - zr), (tx, ty, (th_ + zr) / 2), ZIEGEL))
    for k in range(4):
        S = Seite(k * PI / 2, (tx, ty), tb / 2)
        S.prisma(bogen(0, 15.4, 1.9, 17.6, 0.7), 0, 0.04, mat('matt', '23262e'))
        for i in range(4):
            o = quader('t', (1.86, 0.34, 0.09), (0, -0.14, 15.75 + i * 0.6), ZINK, 0, (math.radians(-35), 0, 0)); runde(o, 0.03); S.teile.append(o)
        S.prisma(ring(0, 17.6, 0.95, 0.7, 0.32), 0, 0.14, STEIN, 0.045)
        for x in (-1.11, 1.11):
            S.q(x - 0.16, x + 0.16, 15.3, 17.62, 0, 0.14, STEIN, 0.045, schief=0.5)
        S.q(-1.4, 1.4, 15.05, 15.4, 0, 0.24, STEIN, 0.06, schief=0.4)
        S.prisma([(-0.2, 18.2), (0.2, 18.2), (0.3, 18.85), (-0.3, 18.85)], 0, 0.22, STEIN, 0.045)
        S.q(-tb / 2 - 0.06, tb / 2 + 0.06, 14.2, 14.45, 0, 0.1, STEIN, 0.05)
        S.gesims(tb, th_ - 0.55, False)
        S.pfeiler(tb, zr, 14.2, 0.55); S.pfeiler(tb, 14.45, th_ - 0.55, 0.55)
        S.fertig(); teile += S.teile
    for (r1, r2, d, z) in ((tb * 0.5 + 0.75, tb * 0.5 - 0.35, 0.8, th_ + 0.17 + 0.4), (tb * 0.5 - 0.35, 0.16, 2.9, th_ + 0.97 + 1.45)):
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=r1 * math.sqrt(2), radius2=r2 * math.sqrt(2), depth=d, location=(tx, ty, z), rotation=(0, 0, PI / 4))
        o = bpy.context.active_object; o.data.materials.append(KUPFER); stueck(teile, o, 0.05)
    stueck(teile, zylinder('t', 0.07, 1.4, (tx, ty, th_ + 4.4), DUNKEL, 10), 0.01); teile.append(kugel('t', 0.26, (tx, ty, th_ + 3.95), GOLD))
    stueck(teile, prisma('t', [(tx - 0.75, th_ + 4.75), (tx + 0.2, th_ + 4.75), (tx + 0.75, th_ + 4.95), (tx + 0.2, th_ + 5.15), (tx - 0.75, th_ + 5.15), (tx - 0.5, th_ + 4.95)], ty - 0.03, ty + 0.03, GOLD), 0.012)

    # stair hut with a steel door
    hx, hy = 5.4, 2.4
    stueck(teile, quader('t', (2.8, 3.3, 2.4), (hx, hy, zr + 1.2), mat('matt', 'd9c9a8')), 0.06)
    stueck(teile, quader('t', (3.3, 3.8, 0.28), (hx, hy, zr + 2.5), DACH), 0.08)
    stueck(teile, quader('t', (0.1, 1.1, 2.0), (hx - 1.42, hy, zr + 1.0), mat('lack', '2f6f8f')), 0.03)
    teile.append(kugel('t', 0.08, (hx - 1.5, hy - 0.38, zr + 1.0), MESSING))
    # one big skylight
    sx = -1.6
    stueck(teile, quader('t', (3.2, 1.9, 0.4), (sx, -1.5, zr + 0.2), ZINK), 0.06)
    teile.append(prisma('t', [(sx - 1.45, zr + 0.4), (sx + 1.45, zr + 0.4), (sx, zr + 1.15)], -2.3, -0.7, LICHT))
    for y in (-2.36, -1.5, -0.64):
        stueck(teile, prisma('t', [(sx - 1.55, zr + 0.4), (sx + 1.55, zr + 0.4), (sx + 1.55, zr + 0.5), (sx, zr + 1.3), (sx - 1.55, zr + 0.5)], y - 0.06, y + 0.06, ZINK), 0.02)
    # one big air handler with a big fan
    ax, ay = 1.9, 2.9
    stueck(teile, quader('t', (2.2, 1.5, 1.3), (ax, ay, zr + 0.85), mat('matt', 'dfe3e0')), 0.1)
    stueck(teile, zylinder('t', 0.55, 0.14, (ax, ay, zr + 1.55), DUNKEL, 24), 0.03); stueck(teile, zylinder('t', 0.16, 0.2, (ax, ay, zr + 1.58), ZINK, 12), 0.03)
    for k in range(3):
        stueck(teile, quader('t', (0.05, 1.2, 0.16), (ax - 1.11, ay, zr + 0.5 + k * 0.32), DUNKEL), 0.02)
    for (fx, fy) in ((-0.85, -0.55), (0.85, -0.55), (-0.85, 0.55), (0.85, 0.55)):
        teile.append(quader('t', (0.22, 0.22, 0.2), (ax + fx, ay + fy, zr + 0.1), DUNKEL))
    # two fat vents and the exhaust stack
    for (vx, vy) in ((-5.6, -3.2), (7.3, -0.8)):
        stueck(teile, zylinder('t', 0.2, 0.7, (vx, vy, zr + 0.35), ZINK, 14), 0.02); stueck(teile, zylinder('t', 0.42, 0.3, (vx, vy, zr + 0.82), ZINK, 16, 'z', 0.1), 0.04)
    stueck(teile, zylinder('t', 0.26, 2.6, (7.5, 3.5, zr + 1.3), mat('metall', '6f767e'), 14), 0.03); stueck(teile, zylinder('t', 0.4, 0.22, (7.5, 3.5, zr + 2.7), DUNKEL, 14), 0.05)
    # the siren: fat, yellow, on a stout mast at the front right
    stueck(teile, zylinder('t', 0.1, 2.6, (7.3, -3.7, zr + 1.3), ZINK, 12), 0.01)
    stueck(teile, zylinder('t', 0.5, 0.75, (7.3, -3.7, zr + 2.95), GELB, 20), 0.08)
    for z in (zr + 2.52, zr + 3.38):
        stueck(teile, zylinder('t', 0.62, 0.14, (7.3, -3.7, z), GELB, 20), 0.045)
    for k in range(6):
        w = k * PI / 3
        stueck(teile, quader('t', (0.09, 0.3, 0.5), (7.3 + 0.48 * math.cos(w), -3.7 + 0.48 * math.sin(w), zr + 2.95), DUNKEL, 0, (0, 0, w + PI / 2)), 0.03)
    stueck(teile, zylinder('t', 0.3, 0.3, (7.3, -3.7, zr + 3.55), GELB, 16, 'z', 0.08), 0.04)
    # short radio mast: two whips and a dish
    mx, my = -1.0, 3.8
    stueck(teile, zylinder('t', 0.08, 4.2, (mx, my, zr + 2.1), ZINK, 10), 0.01)
    stueck(teile, quader('t', (1.9, 0.08, 0.08), (mx, my, zr + 3.9), ZINK), 0.03)
    for s in (-1, 1):
        stueck(teile, zylinder('t', 0.028, 1.9, (mx + s * 0.9, my, zr + 4.8), DUNKEL, 8), 0.004); teile.append(kugel('t', 0.07, (mx + s * 0.9, my, zr + 5.78), mat('leucht', 'ff3a22')))
    bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=0.6, radius2=0.08, depth=0.24, location=(mx, my - 0.22, zr + 2.9), rotation=(math.radians(70), 0, 0))
    o = bpy.context.active_object; o.data.materials.append(mat('matt', 'f1f1ec')); stueck(teile, o, 0.02)

    for o in teile:
        if not o.data.materials:
            o.data.materials.append(ZIEGEL)
    return fuege('wache9', teile)


if __name__ == '__main__':
    leeren()
    o = baue()
    exportiere(ZIEL, [o])
