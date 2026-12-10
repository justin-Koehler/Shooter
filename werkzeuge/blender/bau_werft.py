"""OLD SHIPYARD (werft) -> modelle/bau_werft.glb, root 'werft'.

Call:  python3 bau_werft.py [+bild]
Shipyard workshop hall, lot 14.01 x 9.38 m, eaves 10.5 m, ridge 14.5 m (gable to the street). Brick hall with buttresses,
a glazed gable with a riveted steel truss and the anchor medallion. Two huge sliding doors on a riveted track: the left one
pushed open shows the red bow of a boat on its cradle. An orange crane girder runs over the ridge and juts out over the
street with trolley, chain and hook. A big anchor leans by the office window, a brick chimney stands at the back.
"""
import os, sys, math
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy
from mathutils import Vector, Matrix
import bau_hilfe_b as H
import wache9 as W, haeuser as Hs
from gemeinsam import mat, quader, zylinder, kugel, fuege

PI = math.pi
B, T, HOEHE = 14.01, 9.38, 14.0
ZE, ZF = 10.5, 14.5          # eaves, ridge


def farben():
    global HOLZ, HOLZD, STAHL, KRAN, BRETT, INNEN, ZIEGELD, TEAL
    H.farben(ZIEGEL=('ziegel', 'a24c36'), STEIN=('stein', 'dccaa4'), DACH=('dach', '4a5560'), DUNKEL=('metall', '343a44'), GRUEN=('lack', '2f5a55'))
    HOLZ, HOLZD, STAHL = mat('lack', '8a6a4a'), mat('lack', '6a4e34'), mat('metall', '3b4654')
    KRAN, BRETT, INNEN = mat('lack', 'd8742e'), mat('lack', '2f5a55'), mat('matt', '1f2228')
    ZIEGELD, TEAL = mat('ziegel', '86402e'), mat('lack', '26677a')


def dachz(x):
    return ZE + (B / 2 - abs(x)) * (ZF - ZE) / (B / 2)


def schiebetor(S, x0, x1, tuerchen=False):
    """One huge sliding leaf: brown planks in a riveted steel frame, X brace, two fat wheels on the track."""
    a0, a1, z1 = 0.14, 0.3, 6.92
    S.q(x0, x1, 0.06, z1, a0, a1 - 0.04, HOLZ, 0.03)
    for k in range(1, 6):
        x = x0 + (x1 - x0) * k / 6
        S.q(x - 0.025, x + 0.025, 0.2, z1 - 0.2, a1 - 0.05, a1 - 0.03, HOLZD)
    for (p, q, r, s) in ((x0, x1, 0.06, 0.3), (x0, x1, z1 - 0.26, z1), (x0, x0 + 0.24, 0.06, z1), (x1 - 0.24, x1, 0.06, z1), (x0, x1, 3.3, 3.5)):
        S.q(p, q, r, s, a1 - 0.04, a1 + 0.02, STAHL, 0.02)
    for (za, zb) in ((0.3, 3.3), (3.5, z1 - 0.26)):
        H.strebe(S, x0 + 0.24, za, x1 - 0.24, zb, 0.16, a1 - 0.04, a1, STAHL)
    H.nieten(S, [x0 + 0.12, x1 - 0.12], 0.18, a1 + 0.02); H.nieten(S, [x0 + 0.12, x1 - 0.12], z1 - 0.13, a1 + 0.02)
    for x in (x0 + 0.6, x1 - 0.6):
        S.zyl(x, 7.12, 0.36, 0.24, 0.16, STAHL, 'a', 14, fase=0.04)
        S.q(x - 0.06, x + 0.06, z1 - 0.1, 7.1, 0.3, 0.38, STAHL)
    S.q(x1 - 0.5, x1 - 0.34, 2.9, 3.9, a1 + 0.02, a1 + 0.12, W.DUNKEL, 0.03)                      # fat handle
    if tuerchen:                                                                              # wicket door in the leaf
        xm = (x0 + x1) / 2
        for (p, q, r, s) in ((xm - 0.6, xm + 0.6, 2.25, 2.35), (xm - 0.6, xm - 0.5, 0.3, 2.35), (xm + 0.5, xm + 0.6, 0.3, 2.35)):
            S.q(p, q, r, s, a1 - 0.04, a1 + 0.03, STAHL)
        S.zyl(xm + 0.35, 1.2, a1 + 0.02, 0.06, 0.1, W.MESSING, 'a', 8)


def bug(S, xc):
    """Red-and-navy bow of a boat on wooden blocks, deep in the open gate."""
    def loft(pkt, a_hinten, a_vorn, m):
        v = [(xc + x, a_hinten, z) for x, z in pkt] + [(xc + x * 0.3, a_vorn, z + 0.25 * (1 - (z - 0.6) / 3.2)) for x, z in pkt]
        n = len(pkt); f = [list(range(n))[::-1], list(range(n, 2 * n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
        v = [(x, -a, z) for x, a, z in v]
        me = bpy.data.meshes.new('t'); me.from_pydata(v, [], f)
        import bmesh
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
        me.materials.append(m); o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o)
        H.rd(o, 0.04); S.teile.append(o)
    loft([(0, 0.6), (0.9, 1.0), (1.4, 1.7), (1.55, 2.3), (-1.55, 2.3), (-1.4, 1.7), (-0.9, 1.0)], -3.2, -0.3, W.ROT)
    loft([(1.55, 2.3), (1.65, 3.5), (-1.65, 3.5), (-1.55, 2.3)], -3.2, -0.3, mat('lack', '23344a'))
    S.q(xc - 0.12, xc + 0.12, 0.7, 4.3, -0.42, -0.2, mat('lack', 'f4f1e8'), 0.04)
    for a in (-2.7, -1.6):
        S.q(xc - 0.9, xc + 0.9, 0, 0.7, a - 0.25, a + 0.25, HOLZD, 0.05)


def propeller(S, xc, zc, R, a0, m):
    """Ship's screw: fat hub and three broad blades."""
    S.zyl(xc, zc, a0 + 0.17, 0.2 * R, 0.4, m, 'a', 12, fase=0.04)
    S.kugel(xc, zc, a0 + 0.38, 0.16 * R, m, (1, 0.7, 1))
    umriss = [(0.15, -0.16), (0.5, -0.3), (0.85, -0.27), (1.0, -0.06), (0.96, 0.12), (0.62, 0.23), (0.22, 0.15)]
    for k in range(3):
        th = k * 2 * PI / 3 + PI / 2
        S.prisma([(xc + R * (rr * math.cos(th) - tt * math.sin(th)), zc + R * (rr * math.sin(th) + tt * math.cos(th))) for rr, tt in umriss], a0 + 0.12, a0 + 0.22, m, 0.03)


def baue():
    farben(); W.rnd.seed(47); H.LAMPEN.clear()
    V, Hn, R, L = H.seiten(B, T)
    extra = []

    # ================= street front =================
    V.schnitte.append(quader('s', (7.0, 6.4, 7.5), (0, -0.0, 3.25), None))                    # deep gate (3.2 m into the hall)
    V.q(-3.6, 3.6, 0, 7.0, -3.25, -3.15, INNEN)
    for x in (-3.5, 3.42):
        V.q(x, x + 0.08, 0, 7.0, -3.2, 0.0, INNEN)
    V.q(-3.5, 3.5, 6.92, 7.0, -3.2, 0.0, INNEN)
    V.q(-3.5, 3.5, 0, 0.06, -3.2, 0.1, mat('stein', '8e8a80'))
    bug(V, -1.75)
    V.zyl(-1.6, 6.6, -1.6, 0.02, 0.8, W.DUNKEL, 'z', 6)
    V.zyl(-1.6, 6.15, -1.6, 0.26, 0.18, W.GRUEN, 'z', 14, 0.07)
    V.kugel(-1.6, 6.0, -1.6, 0.1, mat('leucht', 'ffe2a8'))
    H.lampe_bei(V.M @ Vector((-1.6, 1.6, 6.0)))
    # riveted lintel girder, track, the two leaves (left pushed open, right closed with a wicket)
    V.q(-3.75, 3.75, 7.0, 7.75, -0.03, 0.14, STAHL, 0.04)
    V.q(-3.75, 3.75, 7.0, 7.14, -0.03, 0.22, STAHL, 0.03); V.q(-3.75, 3.75, 7.62, 7.76, -0.03, 0.22, STAHL, 0.03)
    H.nieten(V, [-3.4 + 0.62 * k for k in range(12)], 7.38, 0.14, 0.075)
    V.q(-7.0, 7.0, 7.16, 7.36, 0.14, 0.5, W.DUNKEL, 0.04)
    for x in (-6.4, -3.2, 3.2, 6.4):
        V.q(x - 0.1, x + 0.1, 7.0, 7.5, 0.0, 0.5, W.DUNKEL, 0.03)
    V.q(-7.0, 7.0, 0, 0.08, 0.1, 0.45, W.DUNKEL)
    schiebetor(V, -6.95, -3.4)
    schiebetor(V, -0.05, 3.6, tuerchen=True)
    for x0 in (-B / 2 - 0.02, B / 2 - 0.62):
        V.q(x0, x0 + 0.64, 0, ZE - 0.6, -0.03, 0.12, ZIEGELD, 0.04)
    # right of the gate: office window, a leaning anchor with its chain, bollard
    H.hallenfenster(V, 5.3, 3.4, 1.7, 2.6, 0.5, STAHL, None, 0.5)
    A = W.Seite(0, (0, 0), T / 2)
    A.M = A.M @ Matrix.Translation((0, -0.8, 0)) @ Matrix.Rotation(-0.16, 4, 'X')
    H.anker(A, 5.3, 1.45, 1.6, 0.0, 0.2, mat('metall', '2c3138'))
    A.fertig(); extra += A.teile
    P = W.Seite(0, (0, 0), T / 2)
    P.M = P.M @ Matrix.Translation((0, -0.95, 0)) @ Matrix.Rotation(-0.18, 4, 'X')
    propeller(P, -5.1, 1.5, 1.42, 0.0, mat('gold', 'c88a34'))
    P.q(-5.9, -4.3, 0, 0.2, -0.1, 0.4, HOLZD, 0.04)
    P.fertig(); extra += P.teile
    V.q(6.3, 6.5, 3.4, 3.6, 0, 0.2, W.DUNKEL, 0.03)
    H.kette(extra, 6.4, -T / 2 - 0.16, 3.45, 7, 0.12)
    V.zyl(4.25, 0.4, 0.55, 0.26, 0.8, W.DUNKEL, 'z', 12, fase=0.06); V.zyl(4.25, 0.85, 0.55, 0.36, 0.12, W.DUNKEL, 'z', 12, fase=0.04)
    # sign board and lamps
    V.q(-4.1, 4.1, 7.95, 9.15, -0.03, 0.2, BRETT, 0.07)
    V.q(-4.2, 4.2, 7.88, 8.0, -0.03, 0.26, W.GOLD, 0.03); V.q(-4.2, 4.2, 9.1, 9.22, -0.03, 0.26, W.GOLD, 0.03)
    V.text('OLD SHIPYARD', 0, 8.2, 0.2, 0.78, mat('matt', 'f4ecda'), 0.06)
    V.lampe(-5.1, 7.95, 1.25); V.lampe(5.1, 7.95, 1.25)
    V.q(-B / 2 - 0.12, B / 2 + 0.12, ZE - 0.55, ZE, -0.03, 0.26, W.STEIN, 0.06)
    # glazed gable with a riveted steel truss and the anchor medallion
    top = lambda x: ZE + (B / 2 - abs(x)) * (ZF - ZE) / (B / 2)
    V.prisma([(-B / 2 + 0.2, ZE), (B / 2 - 0.2, ZE), (0, ZF - 0.12)], -0.3, -0.24, W.GLAS)
    for x0, x1 in ((-4.67, -2.33), (2.33, 4.67)):
        V.prisma([(x0 + 0.1, ZE + 0.35), (x1 - 0.1, ZE + 0.35), (x1 - 0.1, top(x1) - 0.3), (x0 + 0.1, top(x0) - 0.3)], -0.24, -0.23, W.LICHT)
    V.q(-B / 2, B / 2, ZE, ZE + 0.32, -0.3, 0.12, STAHL, 0.03)
    for s in (-1, 1):
        H.strebe(V, s * (B / 2 - 0.05), ZE + 0.1, 0, ZF + 0.1, 0.32, -0.3, 0.14, STAHL)
    for x in (-4.67, -2.33, 0, 2.33, 4.67):
        V.q(x - 0.1, x + 0.1, ZE + 0.3, top(x), -0.3, 0.06, STAHL)
    for s in (-1, 1):
        H.strebe(V, s * 4.67, ZE + 0.32, s * 2.33, top(2.33) - 0.05, 0.12, -0.3, 0.04, STAHL)
        H.strebe(V, s * 2.33, ZE + 0.32, 0, ZF - 0.5, 0.12, -0.3, 0.04, STAHL)
        H.nieten(V, [s * 4.67, s * 2.33], ZE + 0.16, 0.12, 0.07)
    zm = 12.05
    V.zyl(0, zm, 0.04, 0.98, 0.16, W.GOLD, 'a', 28, fase=0.05)
    V.zyl(0, zm, 0.12, 0.86, 0.06, TEAL, 'a', 28)
    H.anker(V, 0, zm + 0.02, 0.88, 0.15, 0.22, W.GOLD)
    # bargeboards along the roof edge
    for s in (-1, 1):
        H.strebe(V, s * (B / 2 + 0.2), ZE - 0.05, 0, ZF + 0.42, 0.3, -0.1, 0.42, HOLZD, 0.04)

    # ================= sides: buttresses, tall arched windows =================
    for S, hell, tuer in ((R, 0.25, True), (L, 0.1, False)):
        for x in (-T / 2 + 0.32, -1.56, 1.56, T / 2 - 0.32):
            S.q(x - 0.32, x + 0.32, 0, 4.6, -0.03, 0.45, ZIEGELD, 0.05)
            S.q(x - 0.28, x + 0.28, 4.6, ZE - 0.6, -0.03, 0.28, ZIEGELD, 0.05)
            for (z, a, d) in ((4.6, 0.45, 0.28), (ZE - 0.6, 0.28, 0.0)):
                o = quader('t', (0.66, 0.5, 0.14), (x, -(a + d) / 2 + 0.05, z + 0.02), W.STEIN, 0, (math.radians(38), 0, 0)); H.rd(o, 0.03); S.teile.append(o)
        for x in (-2.97, 2.97):
            H.hallenfenster(S, x, 1.6, 1.8, 6.6, 0.9, STAHL, ZIEGELD, hell)
        if tuer:
            S.tuer(0, 1.2, 2.3, W.DUNKEL, 0.0, 1)
            H.hallenfenster(S, 0, 4.0, 1.8, 4.2, 0.9, STAHL, ZIEGELD, hell)
            H.wandlampe(S, 0, 3.45, 1.1)
        else:
            H.hallenfenster(S, 0, 1.6, 1.8, 6.6, 0.9, STAHL, ZIEGELD, hell)
        S.gesims(T, ZE - 0.72, False)
        S.q(-T / 2, T / 2, 0, 0.6, -0.03, 0.12, W.STEIN, 0.05)
    R.fallrohr(-0.9, ZE - 0.6); L.fallrohr(0.9, ZE - 0.6)
    # rear: plain, a door and a round window in the gable
    Hn.q(-B / 2, B / 2, 0, 0.6, -0.03, 0.12, W.STEIN, 0.05)
    Hn.q(-B / 2 - 0.1, B / 2 + 0.1, ZE - 0.55, ZE, -0.03, 0.22, W.STEIN, 0.05)
    for x in (-4.6, 4.6):
        Hs.fenster_leicht(Hn, x, 2.0, 1.6, 4.5, rahmen=STAHL)
    Hn.tuer(0, 1.4, 2.6, W.DUNKEL, 0.0, 1); H.wandlampe(Hn, 1.25, 3.3, 1.2)
    Hn.lochform(W.bogenlinie(0, 12.0, 0.9, 0.9, 15, 0, 2 * PI * 15 / 16))
    Hn.zyl(0, 12.0, -0.2, 0.86, 0.04, W.GLAS, 'a', 16)
    rg = W.ring(0, 12.0, 0.9, 0.9, 0.26, 16)
    Hn.prisma(rg, -0.03, 0.12, W.STEIN, 0.03); Hn.prisma([(x, 24.0 - z) for x, z in rg], -0.03, 0.12, W.STEIN, 0.03)

    # ================= roof, crane girder, chimney =================
    t = extra
    a = math.atan2(ZF - ZE, B / 2); l = math.hypot(B / 2, ZF - ZE) + 0.36
    for s in (-1, 1):
        H.st(t, quader('t', (l, T + 0.9, 0.24), (s * (B / 4 + 0.05), 0, (ZE + ZF) / 2 + 0.16), W.DACH, 0, (0, s * a, 0)), 0.05)
        for y in (-1.8, 1.8):                                                                      # skylights in the slopes
            H.st(t, quader('t', (2.4, 1.6, 0.12), (s * 3.3, y, dachz(3.3) + 0.36), W.GLAS, 0, (0, s * a, 0)), 0.03)
    H.st(t, quader('t', (0.5, T + 1.0, 0.3), (0, 0, ZF + 0.32), W.DUNKEL), 0.06)
    # crane: two portal frames on the slopes, the box girder over the ridge, trolley, chain and hook in front of the gable
    zg = 16.3
    for y in (-2.6, 2.4):
        for s in (-1, 1):
            H.st(t, quader('t', (0.3, 0.3, zg - dachz(1.6)), (s * 1.6, y, (zg + dachz(1.6)) / 2), KRAN), 0.05)
            H.st(t, quader('t', (0.7, 0.7, 0.24), (s * 1.6, y, dachz(1.6) + 0.4), W.DUNKEL), 0.05)
        H.st(t, quader('t', (3.7, 0.34, 0.34), (0, y, zg - 0.1), KRAN), 0.05)
        for s in (-1, 1):
            o = quader('t', (0.14, 0.14, 1.6), (s * 1.05, y, zg - 0.6), KRAN, 0, (0, s * 0.8, 0)); H.rd(o, 0.03); t.append(o)
    y0, y1 = -T / 2 - 1.42, 3.3
    H.st(t, quader('t', (0.36, y1 - y0, 0.8), (0, (y0 + y1) / 2, zg + 0.5), KRAN), 0.05)
    for z in (zg + 0.06, zg + 0.94):
        H.st(t, quader('t', (0.8, y1 - y0, 0.13), (0, (y0 + y1) / 2, z), KRAN), 0.04)
    for s in (-1, 1):
        S = W.Seite(PI / 2 if s > 0 else -PI / 2, (0, 0), 0.4)
        ys = [y0 + 0.4 + k * 1.15 for k in range(9)]
        for y in ys:
            S.q(s * y - 0.06, s * y + 0.06, zg + 0.12, zg + 0.88, -0.22, 0.0, KRAN)
        H.nieten(S, [s * y for y in ys], zg + 0.5, -0.04, 0.07)
        S.fertig(); t += S.teile
    H.st(t, quader('t', (0.9, 0.12, 1.0), (0, y0 + 0.05, zg + 0.5), W.DUNKEL), 0.03)
    # trolley
    ty = -T / 2 - 0.85
    H.st(t, quader('t', (1.2, 1.0, 0.5), (0, ty, zg - 0.3), W.GELB), 0.06)
    for s in (-1, 1):
        for dy in (-0.3, 0.3):
            H.st(t, zylinder('t', 0.16, 0.12, (s * 0.46, ty + dy, zg - 0.0), W.DUNKEL, 12, 'x'), 0.03)
    H.st(t, zylinder('t', 0.24, 0.5, (0, ty, zg - 0.62), W.DUNKEL, 14, 'x'), 0.04)
    ze = H.kette(t, 0, ty, zg - 0.8, 5, 0.12)
    H.st(t, quader('t', (0.62, 0.42, 0.6), (0, ty, ze - 0.26), W.GELB), 0.07)
    hk = W.Seite(0, (0, ty), 0)
    zh = ze - 1.05
    hk.prisma(W.bogenlinie(0.05, zh, 0.5, 0.5, 12, PI * 0.95, 2 * PI) + W.bogenlinie(0.05, zh, 0.28, 0.28, 12, PI * 0.95, 2 * PI)[::-1], -0.12, 0.12, W.DUNKEL, 0.04)
    hk.q(0.33, 0.55, zh, ze - 0.5, -0.12, 0.12, W.DUNKEL, 0.04)
    hk.fertig(); t += hk.teile
    # brick chimney at the back left
    cx, cy = -4.6, 2.6
    H.st(t, zylinder('t', 0.75, 19.6 - dachz(cx) + 0.5, (cx, cy, (19.6 + dachz(cx) - 0.5) / 2), W.ZIEGEL, 14, 'z', 0.58), 0.04)
    for z, r in ((19.3, 0.72), (18.4, 0.68), (dachz(cx) + 0.3, 0.86)):
        H.st(t, zylinder('t', r, 0.3, (cx, cy, z), W.STEIN, 14), 0.05)

    koerper = [quader('wand', (B, T, ZE), (0, 0, ZE / 2), W.ZIEGEL),
               W.prisma('giebel', [(-B / 2, ZE - 0.01), (B / 2, ZE - 0.01), (0, ZF)], -T / 2 + 0.3, T / 2, W.ZIEGEL)]
    return H.fertig('werft', [V, Hn, R, L], koerper, extra)


if __name__ == '__main__':
    H.start('werft', baue, B, T, HOEHE, weite=17.5, blick=(0.8, -1.0, 0.26), brenn=50, mz=8.7)
