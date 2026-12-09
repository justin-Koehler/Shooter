"""Station 9 (Wache 9), Funke's fire station – the first Lighthaven story building modelled in full detail.

Call:  <python-with-bpy> werkzeuge/blender/wache9.py [target.glb]     ->  modelle/wache9.glb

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
from gemeinsam import leeren, mat, quader, zylinder, kugel, fuege, exportiere, dreiecke

ZIEL = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1].endswith('.glb') else os.path.normpath(os.path.join(HIER, '..', '..', 'modelle', 'wache9.glb'))
PI = math.pi
B, T = 18.0, 11.0            # width, depth
WAND = 0.4
Z_BAND, Z_OG1, Z_OG2, Z_GESIMS, Z_DACH, Z_ATTIKA = 5.0, 5.7, 9.0, 12.2, 12.4, 13.3
rnd = random.Random(9)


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


def bogen(xc, z0, b, zk, stich, n=20, unten=None):
    """Outline of an opening with a segmental-arch top: jambs up to zk, the arch rises by stich."""
    p = [(xc + b / 2, z0 if unten is None else unten), (xc + b / 2, zk)]
    p += [(xc + b / 2 * math.cos(PI * i / n), zk + stich * math.sin(PI * i / n)) for i in range(1, n)]
    p += [(xc - b / 2, zk), (xc - b / 2, z0 if unten is None else unten)]
    return p


class Seite:
    """One wall. Everything is built in the wall's own frame: x to the right as seen from outside, z up,
    a = distance outwards from the wall face (negative = in the reveal). fertig() moves it to its place."""

    def __init__(self, winkel, mitte, abstand):
        self.M = Matrix.Translation((mitte[0], mitte[1], 0)) @ Matrix.Rotation(winkel, 4, 'Z') @ Matrix.Translation((0, -abstand, 0))
        self.teile, self.schnitte = [], []

    def q(self, x0, x1, z0, z1, a0, a1, m, fase=0.0, dreh=0.0):
        o = quader('t', (x1 - x0, a1 - a0, z1 - z0), ((x0 + x1) / 2, -(a0 + a1) / 2, (z0 + z1) / 2), m, fase, (0, dreh, 0))
        self.teile.append(o); return o

    def zyl(self, x, z, a, r, laenge, m, achse='z', ecken=12, r2=None):
        achse = {'z': 'z', 'x': 'x', 'a': 'y'}[achse]
        o = zylinder('t', r, laenge, (x, -a, z), m, ecken, achse, r2); self.teile.append(o); return o

    def kugel(self, x, z, a, r, m, massstab=(1, 1, 1)):
        o = kugel('t', r, (x, -a, z), m, 2, massstab); self.teile.append(o); return o

    def prisma(self, pkt, a0, a1, m):
        o = prisma('t', pkt, -a1, -a0, m); self.teile.append(o); return o

    def loch(self, x0, x1, z0, z1):
        self.schnitte.append(quader('s', (x1 - x0, 2.0, z1 - z0), ((x0 + x1) / 2, 0, (z0 + z1) / 2), None))

    def lochform(self, pkt):
        self.schnitte.append(prisma('s', pkt, -1.0, 1.0, None))

    def text(self, body, xc, z, a, groesse, m, dicke=0.025):
        bpy.ops.object.text_add(location=(xc, -a, z), rotation=(PI / 2, 0, 0))
        o = bpy.context.active_object
        o.data.body = body; o.data.size = groesse; o.data.align_x = 'CENTER'; o.data.extrude = dicke; o.data.resolution_u = 3
        bpy.ops.object.convert(target='MESH'); o.data.materials.append(m)
        self.teile.append(o); return o

    def fertig(self):
        bpy.context.view_layer.update()
        for o in self.teile + self.schnitte:
            o.matrix_world = self.M @ o.matrix_world
        bpy.context.view_layer.update()

    # ---- building blocks -------------------------------------------------------------------------------------
    def fenster(self, xc, z0, b, h, an=None, sturz=True, rollo=True, sprossen=2):
        """Sash window in a reveal: frame, meeting rail, glazing bars, stone sill and lintel with keystone, a blind inside."""
        self.loch(xc - b / 2, xc + b / 2, z0, z0 + h)
        an = rnd.random() < 0.45 if an is None else an
        f, x0, x1, z1 = 0.07, xc - b / 2, xc + b / 2, z0 + h
        for (a, c, d, e) in [(x0, x1, z0, z0 + f), (x0, x1, z1 - f, z1), (x0, x0 + f, z0, z1), (x1 - f, x1, z0, z1)]:
            self.q(a, c, d, e, -0.25, -0.15, CREME)
        zm = z0 + h * 0.5
        self.q(x0 + f, x1 - f, zm - 0.035, zm + 0.035, -0.24, -0.13, CREME)                 # meeting rail, upper sash in front
        for i in range(1, sprossen):
            x = x0 + f + (b - 2 * f) * i / sprossen
            self.q(x - 0.018, x + 0.018, z0 + f, z1 - f, -0.215, -0.175, CREME)
        self.q(x0 + f, x1 - f, zm + (z1 - zm) * 0.5 - 0.016, zm + (z1 - zm) * 0.5 + 0.016, -0.2, -0.165, CREME)
        self.q(x0 + f, x1 - f, z0 + f, z1 - f, -0.2, -0.185, LICHT if an else GLAS)
        if rollo and rnd.random() < 0.7:                                                      # roller blind, pulled down a random bit
            t = rnd.uniform(0.15, 0.6) * h
            self.q(x0 + f, x1 - f, z1 - f - t, z1 - f, -0.23, -0.21, mat('matt', rnd.choice(['e6dcc4', 'd9d2c0', 'c9d2d6'])))
        self.q(x0 - 0.13, x1 + 0.13, z0 - 0.15, z0, -0.3, 0.11, STEIN, 0.015)                 # sill
        self.q(x0 - 0.06, x1 + 0.06, z0 - 0.21, z0 - 0.15, -0.02, 0.05, STEIN)
        if sturz:
            self.q(x0 - 0.2, x1 + 0.2, z1, z1 + 0.34, -0.02, 0.05, STEIN, 0.012)
            self.prisma([(xc - 0.11, z1 - 0.03), (xc + 0.11, z1 - 0.03), (xc + 0.17, z1 + 0.42), (xc - 0.17, z1 + 0.42)], -0.02, 0.09, STEIN)

    def tor(self, xc, b=4.0, zk=3.55, stich=0.75):
        """Apparatus bay: arched opening with stone voussoirs, red sectional door with a row of windows, glazed fanlight."""
        self.lochform(bogen(xc, 0, b, zk, stich, unten=-0.5))
        x0, x1 = xc - b / 2, xc + b / 2
        # stone arch: voussoirs, keystone, impost blocks
        n = 13
        for i in range(n):
            th = PI * (i + 0.5) / n
            nx, nz = math.cos(th) / (b / 2), math.sin(th) / stich
            l = math.hypot(nx, nz); nx, nz = nx / l, nz / l
            px, pz = xc + b / 2 * math.cos(th) + nx * 0.2, zk + stich * math.sin(th) + nz * 0.2
            if i == n // 2:
                continue
            o = quader('t', (0.5, 0.5, 0.4), (px, 0.2, pz), STEIN, 0.02, (0, math.atan2(nx, nz), 0)); self.teile.append(o)
        self.prisma([(xc - 0.2, zk + stich - 0.04), (xc + 0.2, zk + stich - 0.04), (xc + 0.3, zk + stich + 0.62), (xc - 0.3, zk + stich + 0.62)], -0.45, 0.12, STEIN)
        for x in (x0 - 0.2, x1 + 0.2):
            self.q(x - 0.27, x + 0.27, zk - 0.3, zk + 0.02, -0.45, 0.08, STEIN, 0.02)
        # steel jamb guards and the track
        for x, s in ((x0, 1), (x1, -1)):
            self.q(x, x + 0.07 * s, 0, zk, -0.4, -0.26, DUNKEL) if s > 0 else self.q(x - 0.07, x, 0, zk, -0.4, -0.26, DUNKEL)
        # the door: five sections, the fourth one glazed
        hs = zk / 5
        for k in range(5):
            za, zb = k * hs + 0.012, (k + 1) * hs - 0.012
            self.q(x0 + 0.07, x1 - 0.07, za, zb, -0.36, -0.3, ROT, 0.012)
            if k == 3:
                for j in range(4):
                    xa = x0 + 0.07 + (b - 0.14) * j / 4 + 0.13; xb = x0 + 0.07 + (b - 0.14) * (j + 1) / 4 - 0.13
                    self.q(xa - 0.04, xb + 0.04, za + 0.09, zb - 0.09, -0.3, -0.292, DUNKEL)
                    self.q(xa, xb, za + 0.13, zb - 0.13, -0.3, -0.288, LICHT)
            else:
                for zz in (za + (zb - za) / 3, za + (zb - za) * 2 / 3):                        # pressed ribs
                    self.q(x0 + 0.12, x1 - 0.12, zz - 0.012, zz + 0.012, -0.3, -0.292, ROTD)
        self.q(x0 + 0.07, x1 - 0.07, 0, 0.03, -0.37, -0.29, GUMMI)
        self.q(xc - 0.16, xc + 0.16, 0.42, 0.5, -0.3, -0.25, DUNKEL, 0.01)                      # handle
        for j in (-1, 1):                                                                       # hinges between the sections
            for k in range(1, 5):
                self.q(xc + j * (b / 2 - 0.3) - 0.05, xc + j * (b / 2 - 0.3) + 0.05, k * hs - 0.06, k * hs + 0.06, -0.3, -0.285, DUNKEL)
        # fanlight: transom bar, glass, radiating bars, arched frame
        self.q(x0, x1, zk - 0.06, zk + 0.08, -0.37, -0.25, CREME)
        self.prisma(bogen(xc, zk, b - 0.1, zk + 0.02, stich - 0.06)[1:-1], -0.33, -0.31, LICHT)
        for i in range(1, 6):
            th = PI * i / 6
            l = math.hypot(b / 2 * math.cos(th), stich * math.sin(th))
            o = quader('t', (0.04, 0.05, l), (xc + b / 4 * math.cos(th), 0.3, zk + stich / 2 * math.sin(th)), CREME, 0, (0, math.atan2(b / 2 * math.cos(th), stich * math.sin(th)), 0)); self.teile.append(o)
        self.prisma(bogen(xc, zk, b * 0.42, zk, stich * 0.42)[1:-1], -0.31, -0.28, CREME)
        # yellow guard posts at the jambs
        for x in (x0 - 0.02, x1 + 0.02):
            self.zyl(x, 0.55, 0.22, 0.085, 1.1, GELB, 'z', 14)
            self.kugel(x, 1.1, 0.22, 0.085, GELB)
            self.zyl(x, 0.75, 0.22, 0.088, 0.12, DUNKEL, 'z', 14)
            self.zyl(x, 0.04, 0.22, 0.14, 0.08, DUNKEL, 'z', 14)

    def tuer(self, xc, b=1.15, h=2.3, farbe=None, oberlicht=0.55, stufen=2, vordach=False):
        """Door in a stone surround with fanlight, six panels, brass handle and kick plate, steps in front."""
        farbe = farbe or ROT
        z0 = stufen * 0.16
        self.loch(xc - b / 2, xc + b / 2, z0, z0 + h + oberlicht)
        x0, x1 = xc - b / 2, xc + b / 2
        self.q(x0 - 0.22, x0, 0, z0 + h + oberlicht, -0.03, 0.07, STEIN, 0.012); self.q(x1, x1 + 0.22, 0, z0 + h + oberlicht, -0.03, 0.07, STEIN, 0.012)
        self.q(x0 - 0.3, x1 + 0.3, z0 + h + oberlicht, z0 + h + oberlicht + 0.3, -0.03, 0.11, STEIN, 0.015)
        self.q(x0 - 0.36, x1 + 0.36, z0 + h + oberlicht + 0.3, z0 + h + oberlicht + 0.38, -0.03, 0.17, STEIN, 0.01)
        self.q(x0, x1, z0 + h, z0 + h + 0.07, -0.33, -0.2, CREME)
        self.q(x0 + 0.05, x1 - 0.05, z0 + h + 0.07, z0 + h + oberlicht - 0.05, -0.27, -0.255, LICHT)
        self.q(xc - 0.015, xc + 0.015, z0 + h + 0.07, z0 + h + oberlicht, -0.28, -0.24, CREME)
        for (a, c, d, e) in [(x0, x0 + 0.05, z0, z0 + h + oberlicht), (x1 - 0.05, x1, z0, z0 + h + oberlicht), (x0, x1, z0 + h + oberlicht - 0.05, z0 + h + oberlicht)]:
            self.q(a, c, d, e, -0.33, -0.2, CREME)
        self.q(x0 + 0.05, x1 - 0.05, z0, z0 + h, -0.3, -0.25, farbe)
        pw = (b - 0.1 - 0.36) / 2
        for i in range(2):
            for (za, zb) in ((0.28, 0.85), (0.97, 1.55), (1.67, 2.12)):
                xa = x0 + 0.05 + 0.12 + i * (pw + 0.12)
                self.q(xa, xa + pw, z0 + za, z0 + zb, -0.25, -0.235, ROTD if farbe is ROT else DUNKEL, 0.008)
        self.q(x0 + 0.08, x1 - 0.08, z0 + 0.02, z0 + 0.22, -0.25, -0.24, MESSING)
        self.q(x1 - 0.2, x1 - 0.14, z0 + 0.98, z0 + 1.2, -0.25, -0.225, MESSING)
        self.zyl(x1 - 0.17, z0 + 1.06, -0.18, 0.016, 0.1, MESSING, 'a', 8)
        self.q(x1 - 0.27, x1 - 0.1, z0 + 1.02, z0 + 1.06, -0.15, -0.125, MESSING)
        for k in range(stufen):
            self.q(x0 - 0.35, x1 + 0.35, k * 0.16, (k + 1) * 0.16, -0.28, 0.32 + (stufen - 1 - k) * 0.3, STEIN, 0.012)
        if vordach:
            self.q(x0 - 0.4, x1 + 0.4, z0 + h + oberlicht + 0.5, z0 + h + oberlicht + 0.58, 0, 0.9, DUNKEL)
            for x in (x0 - 0.3, x1 + 0.3):
                o = quader('t', (0.03, 1.0, 0.03), (x, -0.45, z0 + h + oberlicht + 0.8), DUNKEL, 0, (math.radians(-33), 0, 0)); self.teile.append(o)

    def lampe(self, x, z, an=True):
        """Gooseneck barn light on the wall."""
        self.zyl(x, z + 0.35, 0.03, 0.06, 0.05, DUNKEL, 'a', 10)
        self.zyl(x, z + 0.35, 0.2, 0.018, 0.36, DUNKEL, 'a', 8)
        self.zyl(x, z + 0.22, 0.38, 0.018, 0.28, DUNKEL, 'z', 8)
        self.zyl(x, z + 0.04, 0.38, 0.19, 0.13, GRUEN, 'z', 16, 0.05)
        self.kugel(x, z - 0.02, 0.38, 0.065, mat('leucht', 'ffe2a8') if an else CREME)

    def fallrohr(self, x, z_oben, a=0.1):
        self.q(x - 0.14, x + 0.14, z_oben - 0.3, z_oben, a - 0.06, a + 0.14, ZINK, 0.01)          # hopper head
        self.zyl(x, (z_oben - 0.3) / 2 + 0.15, a, 0.055, z_oben - 0.6, ZINK, 'z', 10)
        for z in [0.6 + k * 2.4 for k in range(int((z_oben - 1) / 2.4) + 1)]:
            self.q(x - 0.1, x + 0.1, z - 0.03, z + 0.03, 0, a + 0.07, DUNKEL)
        o = quader('t', (0.11, 0.3, 0.11), (x, -(a + 0.1), 0.14), ZINK, 0, (math.radians(55), 0, 0)); self.teile.append(o)

    def gesims(self, L, z, dentil=True):
        """Cornice: three stepped stone courses with a row of dentils under the top one."""
        x0, x1 = -L / 2, L / 2
        self.q(x0 - 0.1, x1 + 0.1, z, z + 0.16, -0.02, 0.1, STEIN)
        self.q(x0 - 0.3, x1 + 0.3, z + 0.34, z + 0.52, -0.02, 0.3, STEIN, 0.015)
        self.q(x0 - 0.42, x1 + 0.42, z + 0.52, z + 0.66, -0.02, 0.42, STEIN, 0.02)
        self.q(x0 - 0.12, x1 + 0.12, z + 0.16, z + 0.34, -0.02, 0.13, STEIN)
        if dentil:
            n = int(L / 0.34)
            for i in range(n + 1):
                x = x0 + 0.05 + (L - 0.1) * i / n
                self.q(x - 0.075, x + 0.075, z + 0.18, z + 0.34, 0.12, 0.26, STEIN)

    def ecksteine(self, L, z0, z1):
        """Quoins: long and short stone blocks, alternating, at both ends of the wall."""
        k, z = 0, z0
        while z + 0.36 <= z1:
            l = 0.62 if k % 2 == 0 else 0.4
            self.q(-L / 2 - 0.045, -L / 2 + l, z + 0.01, z + 0.35, -0.02, 0.045, STEIN, 0.012)
            l = 0.4 if k % 2 == 0 else 0.62
            self.q(L / 2 - l, L / 2 + 0.045, z + 0.01, z + 0.35, -0.02, 0.045, STEIN, 0.012)
            z += 0.36; k += 1


def schneide(ziel, cutter):
    md = ziel.modifiers.new('b', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = cutter; md.solver = 'EXACT'
    bpy.context.view_layer.objects.active = ziel
    bpy.ops.object.modifier_apply(modifier='b')
    bpy.data.objects.remove(cutter, do_unlink=True)


def baue():
    global ZIEGEL, STEIN, ROT, ROTD, CREME, DUNKEL, GLAS, LICHT, GOLD, DACH, GELB, GUMMI, MESSING, ZINK, GRUEN, KUPFER
    ZIEGEL, STEIN = mat('ziegel', '8c3d2e'), mat('stein', 'cfc5b0')
    ROT, ROTD = mat('lack', 'b4211b'), mat('lack', '8f1813')
    CREME, DUNKEL, GUMMI = mat('matt', 'ebe4d2'), mat('metall', '2b2d30'), mat('matt', '151516')
    GLAS, LICHT = mat('glas', '1c2630'), mat('licht', 'ffcf8a')
    GOLD, MESSING, ZINK = mat('gold', 'd6ac3c'), mat('gold', 'b08a3a'), mat('metall', '8d9498')
    DACH, GELB, GRUEN, KUPFER = mat('dach', '3b3c40'), mat('lack', 'e2b21e'), mat('lack', '1f4a3a'), mat('matt', '5f9c88')
    teile = []

    # ---- the shell: a brick box, hollow, open at the top; the roof slab sits inside the parapet
    wand = quader('wand', (B, T, Z_ATTIKA), (0, 0, Z_ATTIKA / 2), ZIEGEL)
    schneide(wand, quader('s', (B - 2 * WAND, T - 2 * WAND, Z_ATTIKA + 4), (0, 0, Z_ATTIKA / 2), None))
    teile.append(quader('dach', (B - 2 * WAND, T - 2 * WAND, 0.2), (0, 0, Z_DACH - 0.1), DACH))
    teile.append(quader('boden', (B - 2 * WAND, T - 2 * WAND, 0.1), (0, 0, 0.05), mat('matt', '55585c')))
    teile.append(quader('dunkel', (B - 2 * WAND - 0.2, T - 2 * WAND - 1.4, 4.8), (0, 0.6, 2.5), mat('matt', '0e0f11')))   # nothing to see behind the gates

    V, H, R, L = Seite(0, (0, 0), T / 2), Seite(PI, (0, 0), T / 2), Seite(PI / 2, (0, 0), B / 2), Seite(-PI / 2, (0, 0), B / 2)

    # ================= street front =================
    tore = (-3.7, 1.0, 5.7)
    for x in tore:
        V.tor(x)
    V.tuer(-7.55)
    # stone plinth between the openings
    for (a, b) in ((-9.0, -8.37), (-6.73, -5.97), (-1.43, -1.27), (3.27, 3.43), (7.97, 9.0)):
        V.q(a, b, 0, 0.9, -0.02, 0.06, STEIN, 0.015)
    # frieze with the name, mouldings above and below
    V.q(-B / 2, B / 2, Z_BAND, Z_OG1, -0.02, 0.08, STEIN)
    V.q(-B / 2 - 0.06, B / 2 + 0.06, Z_BAND - 0.1, Z_BAND, -0.02, 0.14, STEIN, 0.012)
    V.q(-B / 2 - 0.08, B / 2 + 0.08, Z_OG1, Z_OG1 + 0.1, -0.02, 0.17, STEIN, 0.012)
    V.text('LIGHTHAVEN  FIRE  DEPARTMENT', 1.0, Z_BAND + 0.19, 0.085, 0.36, GOLD)
    V.text('9', -7.55, Z_BAND + 0.12, 0.085, 0.52, GOLD)
    for x in tore:                                                                             # bay numbers on small plaques
        V.lampe(x - 2.35, 4.25); V.lampe(x + 2.35, 4.25) if x == tore[-1] else None
    V.lampe(-6.3, 3.4)
    # the red lamp of the station beside the door
    V.q(-8.72, -8.62, 2.5, 2.56, 0, 0.3, DUNKEL); V.zyl(-8.67, 2.47, 0.3, 0.012, 0.16, DUNKEL, 'z', 6)
    V.zyl(-8.67, 2.37, 0.3, 0.08, 0.05, DUNKEL, 'z', 12); V.kugel(-8.67, 2.24, 0.3, 0.11, mat('leucht', 'ff2a1a'), (1, 1, 1.25)); V.zyl(-8.67, 2.1, 0.3, 0.05, 0.04, DUNKEL, 'z', 12)
    # brass plaque, alarm box, dry riser inlet
    V.q(-6.62, -6.18, 1.5, 1.82, 0, 0.025, MESSING, 0.006)
    V.q(-6.55, -6.25, 1.0, 1.4, 0, 0.14, ROT, 0.015); V.q(-6.5, -6.3, 1.12, 1.3, 0.14, 0.15, CREME)
    for x in (8.3, 8.62):
        V.zyl(x, 0.75, 0.1, 0.07, 0.2, MESSING, 'a', 12); V.zyl(x, 0.75, 0.22, 0.09, 0.05, ROT, 'a', 12)
    V.q(8.12, 8.8, 0.55, 0.95, 0, 0.03, ROT, 0.008)
    # upper floors: five windows each, the station's emblem between the floors
    for z in (Z_OG1 + 0.95, Z_OG2 + 0.85):
        for x in (-7.2, -3.6, 0, 3.6, 7.2):
            V.fenster(x, z, 1.5, 2.1)
    V.q(-B / 2, B / 2, Z_OG2 - 0.08, Z_OG2 + 0.1, -0.02, 0.06, STEIN)                           # string course
    V.zyl(-1.8, Z_OG2 + 0.42, 0.04, 0.42, 0.09, STEIN, 'a', 24); V.zyl(-1.8, Z_OG2 + 0.42, 0.1, 0.34, 0.03, ROT, 'a', 24)
    for w in (0, PI / 2):
        o = quader('t', (0.5, 0.03, 0.15), (-1.8, -0.125, Z_OG2 + 0.42), GOLD, 0.01, (0, w, 0)); V.teile.append(o)
    V.zyl(-1.8, Z_OG2 + 0.42, 0.14, 0.1, 0.03, GOLD, 'a', 16)
    # flag pole and flag
    o = quader('t', (0.05, 2.6, 0.05), (1.8, -1.1, Z_OG2 + 1.0), ZINK, 0, (math.radians(-38), 0, 0)); V.teile.append(o)
    V.zyl(1.8, Z_OG2 + 0.22, 0.06, 0.09, 0.12, DUNKEL, 'a', 10); V.kugel(1.8, Z_OG2 + 1.82, 2.13, 0.06, GOLD)
    # the flag: cloth hanging from the outer half of the pole, in soft folds (both sides)
    NS, ND = 12, 8
    pk = lambda s_, d_: (1.8 + math.sin(s_ * 7.5 + d_ * 2.2) * 0.07 * (0.3 + d_), -(0.07 + (2.13 - 0.07) * s_), Z_OG2 + 0.22 + 1.6 * s_ - d_ * 1.15 - 0.03)
    vv = [pk(0.38 + 0.6 * i / NS, j / ND) for j in range(ND + 1) for i in range(NS + 1)]
    for (j0, j1, farbe) in ((0, 3, 'b4211b'), (3, 5, 'f0ece0'), (5, 8, 'b4211b')):
        ff = []
        for j in range(j0, j1):
            for i in range(NS):
                q4 = [j * (NS + 1) + i, j * (NS + 1) + i + 1, (j + 1) * (NS + 1) + i + 1, (j + 1) * (NS + 1) + i]
                ff += [q4, q4[::-1]]
        me = bpy.data.meshes.new('flagge'); me.from_pydata(vv, [], ff); me.materials.append(mat('lack', farbe))
        o = bpy.data.objects.new('flagge', me); bpy.context.collection.objects.link(o); V.teile.append(o)
    V.gesims(B, Z_GESIMS)
    V.q(-B / 2 - 0.07, B / 2 + 0.07, Z_ATTIKA - 0.02, Z_ATTIKA + 0.12, -WAND - 0.05, 0.07, STEIN, 0.02)   # coping
    # raised centre of the parapet with the year
    V.q(-2.4, 2.4, Z_GESIMS + 0.66, Z_ATTIKA + 0.75, -WAND, 0.05, ZIEGEL)
    V.q(-2.55, 2.55, Z_ATTIKA + 0.75, Z_ATTIKA + 0.92, -WAND - 0.06, 0.12, STEIN, 0.02)
    V.prisma([(-2.3, Z_ATTIKA + 0.92), (2.3, Z_ATTIKA + 0.92), (0, Z_ATTIKA + 1.55)], -WAND, 0.05, STEIN)
    V.q(-1.5, 1.5, Z_GESIMS + 0.9, Z_ATTIKA + 0.5, 0.05, 0.09, STEIN, 0.012)
    V.text('STATION 9', 0, Z_GESIMS + 1.3, 0.095, 0.42, GOLD)
    V.text('EST. 1908', 0, Z_GESIMS + 0.98, 0.095, 0.2, GOLD, 0.015)
    V.ecksteine(B, 0.9, Z_BAND - 0.1); V.ecksteine(B, Z_OG1 + 0.1, Z_GESIMS)

    # ================= right side =================
    for z in (Z_OG1 + 0.95, Z_OG2 + 0.85):
        for x in (-3.3, 0, 3.3):
            R.fenster(x, z, 1.4, 2.1)
    for x in (-3.3, 0.6):
        R.fenster(x, 2.3, 1.9, 1.7, an=True, rollo=False, sprossen=4)
    R.tuer(3.9, 1.0, 2.15, DUNKEL, 0.0, 1, True)
    R.lampe(3.9, 3.05)
    R.q(-T / 2, T / 2, Z_BAND, Z_OG1, -0.02, 0.06, STEIN); R.q(-T / 2, T / 2, 0, 0.9, -0.02, 0.05, STEIN)
    R.q(-T / 2, T / 2, Z_OG2 - 0.08, Z_OG2 + 0.1, -0.02, 0.06, STEIN)
    R.gesims(T, Z_GESIMS); R.ecksteine(T, 0.9, Z_BAND); R.ecksteine(T, Z_OG1, Z_GESIMS)
    R.q(-T / 2, T / 2, Z_ATTIKA - 0.02, Z_ATTIKA + 0.12, -WAND - 0.05, 0.07, STEIN, 0.02)
    R.fallrohr(-4.9, Z_GESIMS)
    R.q(-1.6, -0.9, 1.0, 1.9, 0, 0.22, ZINK, 0.01); R.q(-1.5, -1.0, 1.5, 1.8, 0.22, 0.23, GLAS)       # meter cabinet
    for z in (1.1, 1.4):
        R.zyl(-0.6, z, 0.06, 0.03, 0.5, DUNKEL, 'x', 8)
    R.q(1.9, 2.5, 3.9, 4.3, 0, 0.05, ZINK); [R.q(1.93, 2.47, 3.93 + k * 0.07, 3.96 + k * 0.07, 0.05, 0.07, DUNKEL) for k in range(5)]   # vent grille

    # ================= left side =================
    for z in (Z_OG1 + 0.95, Z_OG2 + 0.85):
        for x in (-3.3, 0, 3.3):
            L.fenster(x, z, 1.4, 2.1)
    for x in (-2.6, 1.3, 3.9):
        L.fenster(x, 2.3, 1.9, 1.7, an=True, rollo=False, sprossen=4)
    L.q(-T / 2, T / 2, Z_BAND, Z_OG1, -0.02, 0.06, STEIN); L.q(-T / 2, T / 2, 0, 0.9, -0.02, 0.05, STEIN)
    L.q(-T / 2, T / 2, Z_OG2 - 0.08, Z_OG2 + 0.1, -0.02, 0.06, STEIN)
    L.gesims(T, Z_GESIMS); L.ecksteine(T, 0.9, Z_BAND); L.ecksteine(T, Z_OG1, Z_GESIMS)
    L.q(-T / 2, T / 2, Z_ATTIKA - 0.02, Z_ATTIKA + 0.12, -WAND - 0.05, 0.07, STEIN, 0.02)
    L.fallrohr(4.9, Z_GESIMS)
    # hose rack: wet hoses hang to dry
    L.q(-4.9, -3.9, 3.3, 3.36, 0, 0.5, DUNKEL)
    for x in (-4.85, -3.95):
        o = quader('t', (0.03, 0.6, 0.03), (x, -0.25, 3.12), DUNKEL, 0, (math.radians(40), 0, 0)); L.teile.append(o)
    for k in range(5):
        L.q(-4.82 + k * 0.2, -4.72 + k * 0.2, 1.2 + (k % 2) * 0.3, 3.34, 0.36, 0.385, mat('matt', 'd8cfa8' if k % 2 else 'c94a2a'))

    # ================= rear =================
    for z in (Z_OG1 + 0.95, Z_OG2 + 0.85):
        for x in (-6.6, -2.2, 2.2):
            H.fenster(x, z, 1.5, 2.1, sturz=False)
    H.loch(-7.6, -3.8, 0, 3.7)                                                                  # drive-through gate at the back: steel roller door
    H.q(-7.6, -3.8, 0, 3.7, -0.36, -0.3, ZINK)
    for k in range(24):
        H.q(-7.58, -3.82, 0.05 + k * 0.15, 0.09 + k * 0.15, -0.3, -0.285, mat('metall', '747a7e'))
    H.q(-7.75, -3.65, 3.7, 4.05, -0.3, 0.1, ZINK, 0.01)
    H.q(-7.8, -3.6, 3.7, 3.95, -0.02, 0.05, STEIN)
    H.tuer(-1.4, 1.0, 2.15, DUNKEL, 0.0, 2, True); H.lampe(-1.4, 3.2); H.lampe(-5.7, 4.3)
    for x in (1.2, 4.6):
        H.fenster(x, 2.3, 1.9, 1.7, an=True, rollo=False, sprossen=4, sturz=False)
    H.q(-B / 2, B / 2, Z_BAND + 0.2, Z_OG1, -0.02, 0.05, STEIN)
    H.gesims(B, Z_GESIMS, False)
    H.q(-B / 2, B / 2, Z_ATTIKA - 0.02, Z_ATTIKA + 0.12, -WAND - 0.05, 0.07, STEIN, 0.02)
    H.fallrohr(8.4, Z_GESIMS)
    # steel ladder to the roof with a safety cage at the top
    for x in (6.4, 6.9):
        H.zyl(x, 7.9, 0.22, 0.025, 11.4, DUNKEL, 'z', 8)
    for k in range(34):
        H.zyl(6.65, 2.5 + k * 0.33, 0.22, 0.016, 0.5, DUNKEL, 'x', 6)
    for z in (3.2, 6.2, 9.2, 12.2):
        for x in (6.4, 6.9):
            H.q(x - 0.02, x + 0.02, z - 0.02, z + 0.02, 0, 0.22, DUNKEL)
    for k in range(7):
        z = 8.0 + k * 0.9
        for i in range(8):
            th = PI * i / 7
            H.q(6.65 + 0.36 * math.cos(th) - 0.05, 6.65 + 0.36 * math.cos(th) + 0.05, z, z + 0.04, 0.22 + 0.62 * math.sin(th) - 0.03, 0.22 + 0.62 * math.sin(th) + 0.03, DUNKEL)
    for i in range(1, 7):
        th = PI * i / 7
        H.q(6.65 + 0.36 * math.cos(th) - 0.012, 6.65 + 0.36 * math.cos(th) + 0.012, 8.0, 13.4, 0.22 + 0.62 * math.sin(th) - 0.012, 0.22 + 0.62 * math.sin(th) + 0.012, DUNKEL)
    # two condensers on brackets, conduit
    for x in (3.2, 4.5):
        H.q(x - 0.5, x + 0.5, 5.0, 5.75, 0.08, 0.5, mat('matt', 'd4d6d2'), 0.02); H.zyl(x, 5.38, 0.5, 0.27, 0.02, DUNKEL, 'a', 16)
        H.q(x - 0.5, x + 0.5, 4.95, 5.0, 0, 0.5, DUNKEL)
    H.zyl(5.3, 6.0, 0.05, 0.03, 11.0, ZINK, 'z', 8)

    for S in (V, H, R, L):
        S.fertig()
        teile += S.teile
        for c in S.schnitte:
            schneide(wand, c)
    teile.append(wand)

    # ================= roof =================
    zr = Z_DACH
    # hose tower in the rear left corner
    tx, ty, tb, th_ = -B / 2 + WAND + 1.7, T / 2 - WAND - 1.7, 3.2, 19.2
    teile.append(quader('turm', (tb, tb, th_ - zr), (tx, ty, (th_ + zr) / 2), ZIEGEL))
    for k in range(4):
        S = Seite(k * PI / 2, (tx, ty), tb / 2)
        S.q(-0.85, 0.85, 15.6, 18.0, 0, 0.03, mat('matt', '17181a'))
        for i in range(9):
            o = quader('t', (1.7, 0.16, 0.03), (0, -0.07, 15.75 + i * 0.26), mat('metall', '6d7478'), 0, (math.radians(-38), 0, 0)); S.teile.append(o)
        S.q(-1.0, -0.85, 15.5, 18.1, 0, 0.07, STEIN); S.q(0.85, 1.0, 15.5, 18.1, 0, 0.07, STEIN)
        S.q(-1.1, 1.1, 18.0, 18.3, 0, 0.09, STEIN, 0.012); S.q(-1.05, 1.05, 15.35, 15.55, 0, 0.12, STEIN, 0.012)
        S.q(-tb / 2 - 0.05, tb / 2 + 0.05, 14.4, 14.55, 0, 0.05, STEIN)
        S.gesims(tb, th_ - 0.5, True)
        S.fenster(0, 13.0, 0.7, 1.1, rollo=False, sprossen=1, sturz=False) if k in (0, 3) else None
        for c in S.schnitte:
            bpy.data.objects.remove(c, do_unlink=True)
        S.schnitte = []
        S.fertig(); teile += S.teile
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=(tb + 0.9) / math.sqrt(2), radius2=0.06, depth=2.3, location=(tx, ty, th_ + 0.16 + 1.15), rotation=(0, 0, PI / 4))
    o = bpy.context.active_object; o.data.materials.append(KUPFER); teile.append(o)
    teile.append(zylinder('t', 0.03, 1.5, (tx, ty, th_ + 2.9), DUNKEL, 8)); teile.append(kugel('t', 0.1, (tx, ty, th_ + 2.5), GOLD))
    teile.append(quader('t', (0.7, 0.02, 0.22), (tx + 0.1, ty, th_ + 3.45), GOLD)); teile.append(quader('t', (0.02, 0.5, 0.02), (tx, ty, th_ + 3.1), DUNKEL)); teile.append(quader('t', (0.5, 0.02, 0.02), (tx, ty, th_ + 3.1), DUNKEL))

    # stair hut with a steel door and a lamp
    hx, hy = 5.6, 2.6
    teile.append(quader('t', (2.6, 3.2, 2.3), (hx, hy, zr + 1.15), mat('matt', 'a39a8c')))
    teile.append(quader('t', (2.9, 3.5, 0.12), (hx, hy, zr + 2.36), DACH, 0.02))
    teile.append(quader('t', (0.06, 0.95, 2.0), (hx - 1.31, hy, zr + 1.0), mat('metall', '4a5a66'))); teile.append(quader('t', (0.05, 0.05, 0.16), (hx - 1.36, hy - 0.35, zr + 1.0), ZINK))
    # two skylights
    for sx in (-2.2, 1.6):
        teile.append(quader('t', (2.2, 1.3, 0.3), (sx, -1.4, zr + 0.15), ZINK))
        teile.append(prisma('t', [(sx - 1.05, zr + 0.3), (sx + 1.05, zr + 0.3), (sx + 1.05, zr + 0.34), (sx, zr + 0.78), (sx - 1.05, zr + 0.34)], -2.0, -0.8, LICHT))
        for y in (-2.02, -1.6, -1.2, -0.78):
            teile.append(prisma('t', [(sx - 1.08, zr + 0.3), (sx + 1.08, zr + 0.3), (sx + 1.08, zr + 0.36), (sx, zr + 0.82), (sx - 1.08, zr + 0.36)], y - 0.02, y + 0.02, ZINK))
    # air handlers with fans
    for (ax, ay) in ((2.2, 2.9), (-4.2, -2.6)):
        teile.append(quader('t', (1.7, 1.1, 1.0), (ax, ay, zr + 0.65), mat('matt', 'c9cbc7'), 0.03))
        for f in (-0.4, 0.4):
            teile.append(zylinder('t', 0.33, 0.06, (ax + f, ay, zr + 1.17), DUNKEL, 18)); teile.append(zylinder('t', 0.08, 0.1, (ax + f, ay, zr + 1.19), ZINK, 10))
        for k in range(6):
            teile.append(quader('t', (0.02, 1.0, 0.05), (ax - 0.86, ay, zr + 0.3 + k * 0.13), DUNKEL))
        for (fx, fy) in ((-0.7, -0.4), (0.7, -0.4), (-0.7, 0.4), (0.7, 0.4)):
            teile.append(quader('t', (0.12, 0.12, 0.15), (ax + fx, ay + fy, zr + 0.075), DUNKEL))
        teile.append(quader('t', (0.3, 2.2, 0.25), (ax + 0.2, ay - 1.6, zr + 0.25), ZINK))
    # vents, exhaust stack
    for (vx, vy) in ((-6.0, -3.2), (-0.6, 3.4), (7.2, -3.6), (0.4, 0.6)):
        teile.append(zylinder('t', 0.11, 0.6, (vx, vy, zr + 0.3), ZINK, 10)); teile.append(zylinder('t', 0.22, 0.14, (vx, vy, zr + 0.66), ZINK, 12, 'z', 0.04))
    teile.append(zylinder('t', 0.16, 2.4, (7.6, 3.6, zr + 1.2), mat('metall', '5a5f63'), 12)); teile.append(zylinder('t', 0.24, 0.1, (7.6, 3.6, zr + 2.5), DUNKEL, 12))
    # siren on a mast at the front right
    teile.append(zylinder('t', 0.05, 3.2, (7.4, -3.9, zr + 1.6), ZINK, 10))
    teile.append(zylinder('t', 0.3, 0.5, (7.4, -3.9, zr + 3.35), GELB, 16)); teile.append(zylinder('t', 0.36, 0.06, (7.4, -3.9, zr + 3.63), GELB, 16)); teile.append(zylinder('t', 0.36, 0.06, (7.4, -3.9, zr + 3.07), GELB, 16))
    for k in range(8):
        w = k * PI / 4
        teile.append(quader('t', (0.05, 0.2, 0.36), (7.4 + 0.3 * math.cos(w), -3.9 + 0.3 * math.sin(w), zr + 3.35), DUNKEL, 0, (0, 0, w + PI / 2)))
    # radio mast with whip aerials and a dish
    mx, my = -1.2, 3.9
    teile.append(zylinder('t', 0.045, 5.6, (mx, my, zr + 2.8), ZINK, 8))
    for z, l in ((zr + 4.2, 0.9), (zr + 5.0, 0.7)):
        teile.append(quader('t', (l * 2, 0.03, 0.03), (mx, my, z), ZINK))
        for s in (-1, 1):
            teile.append(zylinder('t', 0.012, 1.3, (mx + s * l, my, z + 0.65), DUNKEL, 6))
    bpy.ops.mesh.primitive_cone_add(vertices=18, radius1=0.42, radius2=0.05, depth=0.16, location=(mx, my - 0.14, zr + 3.2), rotation=(math.radians(70), 0, 0))
    o = bpy.context.active_object; o.data.materials.append(mat('matt', 'dedfdb')); teile.append(o)
    for (gx, gy) in ((1.6, 0), (-1.6, 0), (0, -1.6)):                                           # guy wires
        l = math.hypot(math.hypot(gx, gy), 4.6)
        o = zylinder('t', 0.008, l, (mx + gx / 2, my + gy / 2, zr + 2.3), DUNKEL, 4)
        o.rotation_euler = (0, math.atan2(math.hypot(gx, gy), 4.6), math.atan2(gy, gx) + PI); teile.append(o)
    # duckboard walkway to the hut
    for k in range(14):
        teile.append(quader('t', (0.5, 0.11, 0.04), (3.2 - (k // 14), -3.4 + k * 0.4, zr + 0.05), mat('matt', '8a7a62')))

    for o in teile:
        if not o.data.materials:
            o.data.materials.append(ZIEGEL)
    return fuege('wache9', teile)


if __name__ == '__main__':
    leeren()
    o = baue()
    exportiere(ZIEL, [o])
