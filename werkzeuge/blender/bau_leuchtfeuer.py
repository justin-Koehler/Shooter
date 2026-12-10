"""OLD LIGHTHOUSE on the spit (Hafen) -> modelle/bau_leuchtfeuer.glb, root 'leuchtfeuer'.

A tapering octagonal brick tower with cream corner piers and three cream bands, a stepped art deco portal,
small lit windows climbing round the shaft, a stepped corbel crown, the gallery with its railing, the glowing
lantern and a red dome with a gold ball and wind vane. Beside it the keeper's cottage, and on its fence the
red Brask Bau hoarding: BRASK MARINA, COMING SOON. The front (-y) looks down Lighthouse Way.
Collision in the game (lichtgrau.js): tower 7 x 7 m up to the gallery 40.4 m, lantern 4.4 x 4.4 m up to 47.6 m,
cottage 6.6 x 6.2 m.   Call: python3 bau_leuchtfeuer.py [+bild | +klein]
"""
import math
from bau_hilfe_c import *
from bau_hilfe_a import dreh as drehteil
from wache9 import Seite

B, T = 20.0, 9.0                    # only for the bounds check (cottage on the left)
Z0, Z1, R0, R1 = 0.9, 40.0, 3.3, 2.35   # shaft: bottom/top height, circumradius at the bottom/top
CO = math.cos(PI / 8)


def R(z):
    return R0 + (R1 - R0) * (z - Z0) / (Z1 - Z0)


def acht(profil, m, ecken=8, glatt=False, kappen=True):
    """Lathe; with 8 corners a flat face looks to the front (-y)."""
    o = drehteil('t', profil, (0, 0, 0), m, ecken, glatt, kappen)
    if ecken == 8:
        o.rotation_euler = (0, 0, PI / 8)
        bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    return o


def balken(N, p, q, w, t0, t1, m):
    """Pier along a tapering corner: from p=(r, z) to q=(r, z) at angle phi, w wide, radially t0..t1 around r."""
    phi, (ra, za), (rb, zb) = p[0], p[1], q
    c, s = math.cos(phi), math.sin(phi)
    v = []
    for r, z in ((ra, za), (rb, zb)):
        for dt in (t0, t1):
            for dw in (-w / 2, w / 2):
                v.append(((r + dt) * c - dw * s, (r + dt) * s + dw * c, z))
    _, vv, f = N._l(m); n = len(vv); vv += v
    f += [[n + i for i in q_] for q_ in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]


def fenster(S, N, x, z, b, h, STEIN, LICHT, DUNKEL):
    """Small lit window with a stone frame, sill and keystone, in the wall frame of S."""
    N.q(S, x - b / 2, x + b / 2, z, z + h, -0.05, 0.02, LICHT)
    N.q(S, x - b / 2 - 0.18, x - b / 2, z - 0.1, z + h + 0.1, -0.05, 0.14, STEIN)
    N.q(S, x + b / 2, x + b / 2 + 0.18, z - 0.1, z + h + 0.1, -0.05, 0.14, STEIN)
    S.q(x - b / 2 - 0.32, x + b / 2 + 0.32, z - 0.26, z - 0.08, -0.05, 0.24, STEIN, 0.05)
    S.q(x - b / 2 - 0.26, x + b / 2 + 0.26, z + h + 0.08, z + h + 0.3, -0.05, 0.2, STEIN, 0.05)
    S.q(x - 0.16, x + 0.16, z + h + 0.1, z + h + 0.5, -0.05, 0.26, STEIN, 0.04)
    N.q(S, x - 0.03, x + 0.03, z, z + h, -0.04, 0.05, DUNKEL)


def baue():
    Hs.farben()
    ZIEGEL, CREME, GRANIT, SCHIEFER = mat('ziegel', 'b0482f'), mat('stein', 'eee3c8'), mat('stein', '948e86'), mat('stein', '39434f')
    SAND = mat('stein', 'd6c3a0')
    TEAL, DUNKEL, ROT, GOLD = mat('stein', '1f6e70'), mat('stein', '262b31'), mat('stein', 'c8302a'), mat('stein', 'e8ad3a')
    BRASK, WEISS = mat('stein', 'b0203a'), mat('stein', 'f4efe6')
    LEUCHT, LAMPE, SCHILD, LICHT = mat('leucht', 'fff2c0'), mat('leucht', 'ffd27a'), mat('leucht', 'fff6ee'), mat('leucht', 'ffd98e')
    teile, N = [], Netz()

    # ---- plinth with three steps to the door, the shaft, cream bands, corner piers
    teile.append(rd(acht([(4.05, 0.0), (4.05, 0.75), (3.85, 0.9)], GRANIT), 0.06))
    for k, (y0, z1) in enumerate(((-4.95, 0.3), (-4.6, 0.6))):
        teile.append(rd(quader('t', (3.6 - 0.4 * k, 1.4, z1), (0, y0 + 0.7, z1 / 2), GRANIT), 0.05))
    zs = [Z0, 6.0, 15.4, 17.6, 27.0, 29.2, 38.0]                       # sandstone base, brick, cream bands
    for i in range(len(zs) - 1):
        a, b_ = zs[i], zs[i + 1]
        m = SAND if i == 0 else CREME if i in (2, 4) else ZIEGEL
        d = 0.07 if i in (2, 4) else 0.03 if i == 0 else 0.0
        teile.append(acht([(R(a) + d, a), (R(b_) + d, b_)], m))
    for z in (6.0, 15.4, 17.6, 27.0, 29.2):                             # thin dark lines on the band edges
        teile.append(acht([(R(z) + 0.1, z - 0.06), (R(z) + 0.1, z + 0.06)], DUNKEL))
    for k in range(8):
        phi = PI / 8 + k * PI / 4
        balken(N, (phi, (R(Z0), Z0)), (R(37.6), 37.6), 0.5, -0.12, 0.2, CREME)
        balken(N, (phi, (R(Z0) + 0.05, Z0)), (R(2.2) + 0.05, 2.2), 0.7, -0.1, 0.28, GRANIT)   # pier feet

    # ---- corbel crown, gallery deck and railing
    for k, (a, b_, d) in enumerate(((37.6, 38.3, 0.3), (38.3, 38.9, 0.65), (38.9, 39.5, 1.0), (39.5, 40.0, 1.35))):
        teile.append(rd(acht([(R(a) + d, a), (R(b_) + d, b_)], CREME if k != 1 else TEAL), 0.04))
    teile.append(rd(acht([(3.9, 40.0), (3.9, 40.4)], CREME), 0.05))
    for k in range(16):
        w = 2 * PI * (k + 0.5) / 16
        N.kasten((-0.06, -0.06, 40.4), (0.06, 0.06, 41.5), DUNKEL, Matrix.Translation((3.62 * math.cos(w), 3.62 * math.sin(w), 0)))
    for z, h in ((41.4, 0.14), (40.92, 0.07)):
        teile.append(acht([(3.68, z), (3.68, z + h), (3.56, z + h), (3.56, z), (3.68, z)], DUNKEL, kappen=False))

    # ---- lantern: teal base, glowing glazing with dark mullions, red dome, gold ball, wind vane
    teile.append(rd(acht([(2.4, 40.4), (2.4, 41.3)], TEAL), 0.05))
    teile.append(acht([(2.2, 41.3), (2.2, 44.9)], LEUCHT))
    for k in range(8):
        phi = PI / 8 + k * PI / 4
        balken(N, (phi, (2.24, 41.3)), (2.24, 44.9), 0.16, -0.06, 0.09, DUNKEL)
    teile.append(acht([(2.27, 43.05), (2.27, 43.17)], DUNKEL))
    teile.append(rd(acht([(2.6, 44.9), (2.6, 45.25)], DUNKEL), 0.04))
    dom = [(2.48, 45.25), (2.4, 45.7), (2.13, 46.45), (1.67, 47.1), (1.0, 47.62), (0.4, 47.92), (0.0, 48.0)]
    teile.append(drehteil('t', dom, (0, 0, 0), ROT, 16, True))
    for k in range(8):                                                  # gold ribs on the dome
        phi = PI / 8 + k * PI / 4
        for (ra, za), (rb, zb) in zip(dom[1:-2], dom[2:-1]):
            balken(N, (phi, (ra, za)), (rb, zb), 0.1, -0.02, 0.05, GOLD)
    teile.append(glatt(kugel('t', 0.42, (0, 0, 48.3), GOLD, 2)))
    teile.append(zylinder('t', 0.06, 2.0, (0, 0, 49.4), DUNKEL, 6))
    teile.append(rd(quader('t', (1.6, 0.07, 0.32), (0.25, 0, 49.65), GOLD), 0.02))     # vane
    teile.append(quader('t', (0.34, 0.07, 0.6), (-0.6, 0, 49.65), GOLD))
    for x, y in ((0.45, 0), (-0.45, 0), (0, 0.45), (0, -0.45)):         # compass arms
        teile.append(quader('t', (0.05 + abs(x) * 1.2, 0.05 + abs(y) * 1.2, 0.05), (x / 2, y / 2, 49.05), DUNKEL))

    # ---- front: stepped art deco portal with a teal door, fanlight, lamps, date plaque; windows up the shaft
    a0 = R(2.0) * CO
    V = Seite(0, (0, 0), a0)
    for s in (-1, 1):                                                   # stepped jambs, door recessed between them
        V.q(s * 1.3, s * 1.65, Z0, 4.55, -0.1, 0.32, CREME, 0.06)
        V.q(s * 0.85, s * 1.3, Z0, 4.85, -0.05, 0.5, CREME, 0.06)
    V.q(-1.3, 1.3, 4.45, 4.85, -0.05, 0.5, CREME, 0.06)
    V.q(-0.95, 0.95, 4.85, 5.2, -0.05, 0.42, CREME, 0.05)
    V.q(-0.85, 0.85, Z0, 3.55, -0.05, 0.1, DUNKEL)
    V.q(-0.72, 0.72, Z0, 3.45, 0.0, 0.16, TEAL, 0.03)
    for x in (-0.36, 0.36):
        N.q(V, x - 0.25, x + 0.25, 1.4, 2.2, 0.15, 0.2, DUNKEL); N.q(V, x - 0.25, x + 0.25, 2.5, 3.2, 0.15, 0.2, DUNKEL)
    V.zyl(0.0, 2.3, 0.2, 0.07, 0.04, GOLD, 'a', 8)
    V.prisma([(0.75 * math.cos(PI * i / 8), 3.62 + 0.75 * math.sin(PI * i / 8)) for i in range(9)], -0.05, 0.06, LICHT)
    for i in range(5):
        w = PI * (i + 0.5) / 5
        N.rippe(V, (0, 3.62), (0.75 * math.cos(w), 3.62 + 0.75 * math.sin(w)), 0.06, 0.06, 0.1, DUNKEL)
    N.q(V, -0.8, 0.8, 3.55, 3.66, 0.0, 0.14, DUNKEL)
    for x in (-1.95, 1.95):                                             # lamps beside the portal
        V.q(x - 0.12, x + 0.12, 3.0, 3.75, -0.05, 0.1, DUNKEL, 0.02)
        V.q(x - 0.2, x + 0.2, 3.1, 3.6, 0.14, 0.52, LAMPE, 0.03)
        V.q(x - 0.25, x + 0.25, 3.6, 3.72, 0.1, 0.56, DUNKEL, 0.02)
    V.q(-0.8, 0.8, 5.5, 6.3, -0.05, 0.12, GOLD, 0.03)
    schrift(V, '1874', 0, 5.62, 0.12, 0.55, DUNKEL, 0.04, breite=1.2)
    for k, z in enumerate((9.4, 12.4, 19.8, 23.2, 31.6, 34.6)):       # windows climbing round with the stair
        w = (0, 1, 7, 2, 0, 6)[k] * PI / 4
        S = Seite(w, (0, 0), R(z + 1.0) * CO)
        fenster(S, N, 0.0, z, 0.66, 1.5, CREME, LICHT, DUNKEL)
        S.fertig(); teile += S.teile
    for z in (16.5, 28.1):                                              # round portholes in the bands, all round
        for w in (0, PI / 2, PI, 1.5 * PI):
            S = Seite(w, (0, 0), R(z) * CO + 0.07)
            S.zyl(0, z, 0.0, 0.62, 0.2, DUNKEL, 'a', 12); S.zyl(0, z, 0.07, 0.46, 0.16, LICHT, 'a', 12)
            S.fertig(); teile += S.teile
    V.fertig(); teile += V.teile

    # ---- keeper's cottage on the left: brick, cream trim, gable to the front, slate roof, chimney
    x0, x1, y0, y1, h = -9.4, -2.9, -2.6, 3.6, 3.7
    cx = (x0 + x1) / 2
    teile.append(rd(quader('t', (x1 - x0 + 0.3, y1 - y0 + 0.3, 0.55), (cx, (y0 + y1) / 2, 0.275), GRANIT), 0.05))
    teile.append(quader('t', (x1 - x0, y1 - y0, h - 0.55), (cx, (y0 + y1) / 2, (h + 0.55) / 2), ZIEGEL))
    teile.append(rd(quader('t', (x1 - x0 + 0.24, y1 - y0 + 0.24, 0.3), (cx, (y0 + y1) / 2, h), CREME), 0.05))
    hw, auf, ue = (x1 - x0) / 2, 2.5, 0.4
    al = math.atan2(auf, hw)
    G = Seite(0, (cx, 0), -y0)
    G.prisma([(-hw, h), (hw, h), (0, h + auf)], -(y1 - y0), 0.02, ZIEGEL)
    for s in (-1, 1):                                                   # roof planes resting on the gables
        l = (hw + ue) / math.cos(al)
        zc = (h - ue * math.tan(al) + h + auf) / 2 + 0.11 / math.cos(al)
        o = quader('t', (l, y1 - y0 + 0.9, 0.22), (cx + s * (hw + ue) / 2, (y0 + y1) / 2, zc), SCHIEFER, 0, (0, s * al, 0))
        teile.append(rd(o, 0.05))
    teile.append(rd(quader('t', (0.3, y1 - y0 + 1.0, 0.3), (cx, (y0 + y1) / 2, h + 2.55), CREME), 0.05))
    teile.append(rd(quader('t', (0.8, 0.8, 2.2), (cx + 1.6, y1 - 1.2, h + 2.2), ZIEGEL), 0.05))
    teile.append(rd(quader('t', (1.0, 1.0, 0.2), (cx + 1.6, y1 - 1.2, h + 3.35), CREME), 0.04))
    G.q(-0.6 - 1.2, 0.6 - 1.2, 0.55, 2.75, -0.05, 0.08, TEAL, 0.03)          # door
    G.q(-0.8 - 1.2, 0.8 - 1.2, 2.75, 3.0, -0.05, 0.22, CREME, 0.04)
    G.q(-0.25 - 1.2 - 0.9, 0.25 - 1.2 - 0.9, 2.3, 2.75, 0.05, 0.36, LAMPE, 0.03)
    G.q(0.55, 2.15, 1.3, 2.7, -0.05, 0.04, LICHT)                         # window with shutters
    for x in (0.3, 2.4):
        G.q(x - 0.25, x + 0.25, 1.25, 2.75, -0.05, 0.08, TEAL, 0.02)
    N.q(G, 1.32, 1.38, 1.3, 2.7, -0.04, 0.06, DUNKEL)
    G.q(0.4, 2.3, 1.12, 1.28, -0.05, 0.22, CREME, 0.03)
    G.zyl(0.0, h + 0.95, 0.0, 0.42, 0.14, CREME, 'a', 12); G.zyl(0.0, h + 0.95, 0.05, 0.3, 0.12, LICHT, 'a', 12)
    L = Seite(-PI / 2, (0, (y0 + y1) / 2), -x0)
    for x in (-1.6, 1.6):
        L.q(x - 0.7, x + 0.7, 1.3, 2.7, -0.05, 0.04, LICHT)
        L.q(x - 0.85, x + 0.85, 1.12, 1.28, -0.05, 0.22, CREME, 0.03)
        N.q(L, x - 0.03, x + 0.03, 1.3, 2.7, -0.04, 0.06, DUNKEL)
    for S in (G, L):
        S.fertig(); teile += S.teile

    # ---- Brask Bau hoarding on two posts, right of the tower, turned towards Lighthouse Way
    H = Seite(-0.35, (6.4, -2.2), 0)
    for x in (-1.9, 1.9):
        H.q(x - 0.07, x + 0.07, 0.0, 2.9, -0.18, -0.04, DUNKEL)
    H.q(-2.3, 2.3, 1.15, 2.95, -0.04, 0.06, BRASK, 0.04)
    H.q(-2.3, 2.3, 1.15, 1.32, 0.06, 0.1, WEISS)
    schrift(H, 'BRASK MARINA', 0, 2.2, 0.06, 0.5, SCHILD, 0.03, breite=4.0)
    schrift(H, 'COMING SOON', 0, 1.5, 0.06, 0.3, WEISS, 0.03, breite=2.6)
    H.fertig(); teile += H.teile

    teile += N.objekte()
    o = fuege('leuchtfeuer', teile)
    while o.data.uv_layers:                                             # the game needs no UVs: smaller file
        o.data.uv_layers.remove(o.data.uv_layers[0])
    return o


if __name__ == '__main__':
    lauf('leuchtfeuer', baue, B, T, dict(mitte=(-2.5, 0, 24.0), weite=24.0, richtung=(-0.55, -1.0, 0.18), brenn=40, aufl=(720, 1000)), saat=3)
