"""MARKET HALL (Nordstadt) -> modelle/bau_markthalle.glb, root 'markthalle'.

Brick-and-iron market hall: a huge arched glass gable with an iron sunburst between two brick towers with copper caps,
a big clock in the rounded gable, an iron-ribbed slate barrel vault with a glass ridge lantern; at the foot the
entrance arch, the sign frieze, two fruit stalls under striped awnings and crates. Lot 13.65 x 16.84 m, H 24 m.
Call: python3 bau_markthalle.py [+bild | +klein]
"""
import math, random
from bau_hilfe_c import *
from wache9 import Seite, prisma, bogen, bogenlinie, ring, schneide

B, T, H = 13.65, 16.84, 24.0
XS = B / 2 - 0.2            # side walls sit 0.2 m inside the lot: pilasters stay on it
WAND, ZE = 0.45, 14.0       # wall, eave
XG, ZG, RG = B / 2 - 2.1, 17.0, 7.0          # gable between the towers: vertical to ZG, then an ellipse to ZG + RG
WB, WZ0, WZK, WST = 7.8, 6.3, 13.5, 3.9      # big window: width, sill, springing, rise
VRX, VRZ = XS + 0.12, 7.6   # vault (outer)


def eisenfenster(S, N, xc, z0, b, h, stich, an=None, n=6):
    """Arched window with a green iron frame and grid, stone sill, dark brick arch band and a stone keystone."""
    zk, f = z0 + h - stich, 0.12
    S.lochform(bogen(xc, z0, b, zk, stich, n))
    S.prisma(ring(xc, zk, b / 2 - f, stich - f, f, n), -0.3, -0.14, EISEN)
    for x0 in (xc - b / 2, xc + b / 2 - f):
        N.q(S, x0, x0 + f, z0, zk, -0.3, -0.14, EISEN)
    N.q(S, xc - b / 2, xc + b / 2, z0, z0 + f, -0.3, -0.14, EISEN)
    an = W.rnd.random() < 0.45 if an is None else an
    S.prisma(bogen(xc, z0 + f, b - 2 * f, zk, stich - f, n), -0.25, -0.23, LICHT if an else GLAS)
    for x in (xc - b / 6, xc + b / 6):
        N.q(S, x - 0.04, x + 0.04, z0 + f, zk + stich * 0.9 * math.sqrt(max(0, 1 - ((x - xc) / (b / 2)) ** 2)), -0.27, -0.17, EISEN)
    for z in (zk, (z0 + zk) / 2) if h > 4.5 else (zk,):
        N.q(S, xc - b / 2, xc + b / 2, z - 0.05, z + 0.05, -0.27, -0.17, EISEN)
    S.q(xc - b / 2 - 0.2, xc + b / 2 + 0.2, z0 - 0.24, z0, -0.3, 0.2, STEIN, 0.045, schief=0.6)
    S.prisma(ring(xc, zk, b / 2, stich, 0.32, n), -0.03, 0.08, ZIE2, 0.03)
    S.prisma([(xc - 0.16, zk + stich - 0.05), (xc + 0.16, zk + stich - 0.05), (xc + 0.26, zk + stich + 0.5), (xc - 0.26, zk + stich + 0.5)], -0.03, 0.17, STEIN, 0.04)


def ecksteine(S, L, z0, z1, kanten=(-1, 1)):
    """Quoins: big stone blocks, long and short in turn, a little crooked (fine bevel only in the picture)."""
    k, z = 0, z0
    while z < z1 - 0.3:
        h = min(1.05, z1 - z) if z1 - z - 1.05 > 0.5 else z1 - z
        for s in kanten:
            l = 0.58 if k % 2 == 0 else 0.34
            xa = -L / 2 - 0.08 if s < 0 else L / 2 + 0.08 - l
            S.q(xa, xa + l, z + 0.02, z + h - 0.02, -0.03, 0.11, STEIN, 0.04, schief=0.6)
        z += h; k += 1


def stand(S, N, xc, farben_obst, rnd):
    """Fruit stall: lit shop window, wooden counter with crates of fruit, striped awning on two iron poles."""
    S.loch(xc - 1.0, xc + 1.0, 1.0, 3.7)
    for (a, c, d, e) in [(xc - 1.0, xc + 1.0, 1.0, 1.12), (xc - 1.0, xc + 1.0, 3.58, 3.7), (xc - 1.0, xc - 0.88, 1.0, 3.7), (xc + 0.88, xc + 1.0, 1.0, 3.7), (xc - 0.04, xc + 0.04, 1.1, 3.6)]:
        N.q(S, a, c, d, e, -0.3, -0.14, EISEN)
    N.q(S, xc - 0.9, xc + 0.9, 1.1, 3.6, -0.24, -0.22, LICHT)
    S.q(xc - 1.2, xc + 1.2, 0, 0.92, -0.02, 0.85, HOLZ, 0.04)
    S.q(xc - 1.28, xc + 1.28, 0.92, 1.0, -0.02, 0.92, HOLZD, 0.03)
    for k in range(3):                                                       # three crates, the front row a bit lower
        x = xc - 0.8 + k * 0.8 + rnd.uniform(-0.05, 0.05)
        S.q(x - 0.36, x + 0.36, 1.0, 1.26, 0.2, 0.78, HOLZD if k % 2 else HOLZH, 0.03, schief=4)
        fm = mat('matt', farben_obst[k % len(farben_obst)])
        for i in range(4):
            S.teile.append(kugel('o', 0.13, (x - 0.2 + i * 0.13 + rnd.uniform(-0.03, 0.03), -(0.35 + (i % 2) * 0.24), 1.33 + rnd.uniform(0, 0.05)), fm, 1))
    n, zt, tief = 5, 4.55, 1.45                                              # awning
    for i in range(n):
        xa, xb = xc - 1.25 + 2.5 * i / n, xc - 1.25 + 2.5 * (i + 1) / n
        o = prisma('t', [(0.0, zt), (-tief, zt - 0.7), (-tief, zt - 0.98), (-tief + 0.07, zt - 0.98), (-tief + 0.07, zt - 0.76), (0.0, zt - 0.1)], -xb, -xa, AKZ if i % 2 == 0 else CREME)
        o.rotation_euler = (0, 0, PI / 2); bpy.context.view_layer.update(); rd(o, 0.02); S.teile.append(o)
    for x in (xc - 1.15, xc + 1.15):
        S.zyl(x, (zt - 0.7) / 2, 1.38, 0.045, zt - 0.7, EISEN, 'z', 8, fase=0.01)
        S.teile.append(kugel('t', 0.08, (x, -1.38, zt - 0.62), GOLD, 1))


def baue():
    global ZIE, ZIE2, STEIN, STEIN2, EISEN, AKZ, CREME, DACH, HOLZ, HOLZD, HOLZH, LICHT, GLAS, GOLD
    Hs.farben()
    ZIE, ZIE2 = mat('ziegel', 'ad573d'), mat('ziegel', '8a3e2c')
    STEIN, STEIN2 = W.STEIN, mat('stein', 'cf9f68')
    EISEN, AKZ, CREME, DACH = mat('lack', '2d5b52'), mat('lack', 'b07a40'), W.CREME, mat('dach', '4d5868')
    HOLZ, HOLZD, HOLZH = mat('lack', '7a4a2a'), mat('lack', '5e3a22'), mat('lack', '9a6a3e')
    LICHT, GLAS, GOLD = W.LICHT, W.GLAS, W.GOLD
    W.GRUEN = EISEN
    rnd = random.Random(44)
    teile, N = [], Netz()

    # ---- shell: U of side and back walls, the front wall with its rounded gable as one slab
    wand = quader('wand', (2 * XS, T, ZE), (0, 0, ZE / 2), ZIE)
    schneide(wand, quader('s', (2 * XS - 2 * WAND, T + 1 - WAND, ZE + 4), (0, (-1 - WAND) / 2, ZE / 2), None))
    gz = [(XG * math.cos(PI * i / 20), ZG + RG * math.sin(PI * i / 20)) for i in range(21)]
    front = prisma('front', [(-XS, 0), (XS, 0), (XS, ZE), (XG, ZE)] + gz + [(-XG, ZE), (-XS, ZE)], -T / 2, -T / 2 + WAND, ZIE)
    teile.append(quader('dunkel', (2 * XS - 1.2, T - 2, 9), (0, 0.5, 4.5), mat('matt', '2a2420')))

    V, Hn = Seite(0, (0, 0), T / 2), Seite(PI, (0, 0), T / 2)
    R, L = Seite(PI / 2, (0, 0), XS), Seite(-PI / 2, (0, 0), XS)

    # ================= street front =================
    # the big window: lit glass, iron frame, grid below the springing, sunburst fan above
    V.lochform(bogen(0, WZ0, WB, WZK, WST, 24))
    V.prisma(bogen(0, WZ0, WB, WZK, WST, 24), -0.27, -0.25, LICHT)
    V.prisma(ring(0, WZK, WB / 2 - 0.18, WST - 0.18, 0.18, 24), -0.34, -0.12, EISEN)
    for x0 in (-WB / 2, WB / 2 - 0.18):
        N.q(V, x0, x0 + 0.18, WZ0, WZK, -0.34, -0.12, EISEN)
    for x in (-2.6, -1.3, 0, 1.3, 2.6):
        N.q(V, x - 0.06, x + 0.06, WZ0, WZK, -0.31, -0.15, EISEN)
    for z in (WZ0, 8.7, 11.1, WZK):
        N.q(V, -WB / 2, WB / 2, z - 0.07, z + 0.07, -0.32, -0.14, EISEN)
    for k in range(1, 8):
        w = PI * k / 8
        N.rippe(V, (0.75 * math.cos(w), WZK + 0.75 * math.sin(w)), ((WST - 0.1) * math.cos(w), WZK + (WST - 0.1) * math.sin(w)), 0.12, -0.31, -0.15, EISEN)
    V.prisma(ring(0, WZK, 2.3, 2.3, 0.12, 16), -0.31, -0.15, EISEN)
    V.prisma(bogenlinie(0, WZK, 0.78, 0.78, 10), -0.33, -0.1, GOLD, 0.03)
    # oversized voussoirs, stone and warm stone in turn, a big keystone; impost blocks
    nv = 13
    for k in range(nv):
        t0, t1 = PI * k / nv + 0.012, PI * (k + 1) / nv - 0.012
        ro = WST + (1.15 if k == nv // 2 else 0.68)
        pk = [((WST + 0.02) * math.cos(t), WZK + (WST + 0.02) * math.sin(t)) for t in (t0, (t0 + t1) / 2, t1)]
        pk += [(ro * math.cos(t), WZK + ro * math.sin(t)) for t in (t1, (t0 + t1) / 2, t0)]
        V.prisma(pk, -0.04, 0.24 if k == nv // 2 else 0.14, STEIN if k % 2 == 0 else STEIN2, 0.045)
    for s in (-1, 1):
        V.q(s * (WB / 2 + 0.02), s * (WB / 2 + 0.78), WZK - 0.45, WZK + 0.02, -0.03, 0.26, STEIN, 0.06, schief=1.0)
        V.q(s * (WB / 2 + 0.02), s * (WB / 2 + 0.6), WZ0 - 0.15, WZK - 0.45, -0.03, 0.1, STEIN2, 0.05, schief=0.4)
    # the clock in the gable
    zc = 20.55
    V.zyl(0, zc, 0.12, 1.88, 0.24, STEIN, 'a', 32)
    V.zyl(0, zc, 0.27, 1.62, 0.1, GOLD, 'a', 32)
    V.zyl(0, zc, 0.33, 1.44, 0.06, mat('leucht', 'fff0cc'), 'a', 32, fase=0.01)
    for k in range(12):
        w = PI / 2 - k * PI / 6; l0 = 1.02 if k % 3 == 0 else 1.14
        N.rippe(V, (l0 * math.cos(w), zc + l0 * math.sin(w)), (1.32 * math.cos(w), zc + 1.32 * math.sin(w)), 0.13 if k % 3 == 0 else 0.08, 0.35, 0.4, EISEN)
    for w, l, d, a in ((math.radians(140), 0.78, 0.16, 0.4), (math.radians(28), 1.18, 0.11, 0.44)):
        N.rippe(V, (-0.18 * math.cos(w), zc - 0.18 * math.sin(w)), (l * math.cos(w), zc + l * math.sin(w)), d, 0.36, a, EISEN)
    V.zyl(0, zc, 0.46, 0.12, 0.08, GOLD, 'a', 12)
    # gable coping, apex finial
    V.prisma(ring(0, ZG, XG - 0.22, RG - 0.22, 0.38, 20), -0.05, 0.28, STEIN, 0.045)
    V.q(-0.45, 0.45, ZG + RG + 0.05, ZG + RG + 0.65, -0.3, 0.32, STEIN, 0.06)
    V.zyl(0, ZG + RG + 1.15, -0.02, 0.07, 1.0, EISEN, 'z', 8, fase=0.01)
    V.kugel(0, ZG + RG + 1.0, -0.02, 0.26, GOLD)
    # sign frieze between two mouldings
    V.q(-XG, XG, 4.7, 4.95, -0.03, 0.26, STEIN, 0.06)
    V.q(-XG, XG, 4.95, 5.95, -0.03, 0.1, EISEN)
    V.q(-XG, XG, 5.95, 6.2, -0.03, 0.3, STEIN, 0.06)
    schrift(V, 'MARKET  HALL', 0, 5.16, 0.12, 0.7, GOLD, 0.05, breite=6.4)
    for s in (-1, 1):
        V.zyl(s * 4.1, 5.45, 0.12, 0.26, 0.08, GOLD, 'a', 16)
    # entrance: arch with a stone band and keystone, lit hall behind, folded iron gates, fan light
    xe, zk, st = 1.7, 3.5, 0.9
    V.lochform(bogen(0, -0.5, 2 * xe, zk, st, 16))
    V.prisma(bogen(0, 0, 2 * xe, zk, st, 16), -0.45, -0.43, LICHT)
    V.prisma(ring(0, zk, xe, st, 0.42, 16), -0.05, 0.18, STEIN, 0.045)
    V.prisma([(-0.28, zk + st - 0.1), (0.28, zk + st - 0.1), (0.4, zk + st + 0.55), (-0.4, zk + st + 0.55)], -0.05, 0.3, STEIN2, 0.05)
    V.q(-xe, xe, zk - 0.08, zk + 0.08, -0.4, -0.25, EISEN)
    for k in range(1, 6):
        w = PI * k / 6
        N.rippe(V, (0, zk), ((xe - 0.05) * math.cos(w), zk + (st - 0.05) * math.sin(w)), 0.07, -0.38, -0.3, EISEN)
    for s in (-1, 1):
        for i in range(5):
            x = s * (xe - 0.12 - i * 0.12)
            N.q(V, x - 0.03, x + 0.03, 0.05, zk - 0.1, -0.4 + i * 0.04, -0.34 + i * 0.04, EISEN)
        N.q(V, s * (xe - 0.7), s * (xe - 0.05), 0.4, 0.48, -0.42, -0.24, EISEN)
        N.q(V, s * (xe - 0.7), s * (xe - 0.05), zk - 0.5, zk - 0.42, -0.42, -0.24, EISEN)
        V.q(s * xe, s * (xe + 0.5), 0, zk - 0.05, -0.03, 0.12, STEIN, 0.05, schief=0.5)
    V.q(-xe - 0.3, xe + 0.3, 0, 0.16, -0.4, 0.5, STEIN, 0.05)
    # plinth, stalls, crates on the pavement
    for s in (-1, 1):
        V.q(s * (xe + 0.5), s * XG, 0, 0.9, -0.03, 0.12, STEIN, 0.05)
        stand(V, N, s * 3.42, (['f08a24', 'd8322a', 'f2c230'] if s < 0 else ['7ab83a', 'd8322a', 'f08a24']), rnd)
    for (x, z, a, w, fm) in ((-6.0, 0, 0.9, 0.72, 'd8322a'), (-6.1, 0.42, 0.95, 0.66, 'f2c230'), (5.9, 0, 0.9, 0.7, '7ab83a')):
        V.q(x - w / 2, x + w / 2, z, z + 0.4, a - 0.25, a + 0.27, HOLZH if z else HOLZD, 0.03, schief=5)
        for i in range(4):
            V.teile.append(kugel('o', 0.13, (x - 0.2 + i * 0.13, -(a + rnd.uniform(-0.1, 0.1)), z + 0.48), mat('matt', fm), 1))
    V.zyl(-5.35, 0.45, 0.8, 0.32, 0.9, HOLZ, 'z', 12, fase=0.04)                       # barrel
    for z in (0.15, 0.75):
        V.zyl(-5.35, z, 0.8, 0.335, 0.07, EISEN, 'z', 12, fase=0.01)

    # ================= long sides =================
    w = (T - 2.1) / 4
    for S, sg in ((R, 1), (L, -1)):
        xs = [sg * (-T / 2 + 2.1 + k * w) for k in range(5)]
        for k in range(4):
            xc = (xs[k] + xs[k + 1]) / 2
            eisenfenster(S, N, xc, 1.0, 2.3, 3.9, 1.0)
            eisenfenster(S, N, xc, 6.3, 2.3, 6.4, 1.15)
        for x in xs:
            S.q(x - 0.42, x + 0.42, 0, ZE - 0.75, -0.03, 0.17, ZIE2, 0.05)
            S.q(x - 0.5, x + 0.5, ZE - 1.15, ZE - 0.75, -0.03, 0.2, STEIN, 0.045, schief=0.6)
        L_ = T
        S.q(-L_ / 2, L_ / 2, 0, 0.8, -0.03, 0.12, STEIN, 0.05)
        S.q(-L_ / 2, L_ / 2, 5.2, 5.55, -0.03, 0.16, STEIN, 0.05)
        S.q(-L_ / 2, L_ / 2, ZE - 0.75, ZE, -0.03, 0.2, STEIN, 0.07)
        S.lampe(xs[1], 4.3, 0.8)

    # ================= rear =================
    for x in (-3.6, 0, 3.6):
        eisenfenster(Hn, N, x, 6.6, 2.0, 5.0, 1.0, an=x == 0)
    Hn.loch(-2.0, 2.0, 0, 3.8)                                                 # loading door
    Hn.q(-2.0, 2.0, 0, 3.8, -0.36, -0.3, W.ZINK)
    for k in range(9):
        N.q(Hn, -1.96, 1.96, 0.1 + k * 0.4, 0.34 + k * 0.4, -0.31, -0.26, mat('metall', '87919a'))
    Hn.q(-2.3, 2.3, 3.8, 4.35, -0.3, 0.2, STEIN, 0.06)
    Hn.lampe(2.8, 3.6, 0.85)
    Hn.q(-XS, XS, 0, 0.8, -0.03, 0.12, STEIN, 0.05)
    Hn.q(-XS, XS, ZE - 0.75, ZE, -0.03, 0.2, STEIN, 0.07)

    for S in (V, Hn, R, L):
        S.fertig(); teile += S.teile
    for c in V.schnitte:
        schneide(front, c)
    for S in (Hn, R, L):
        for c in S.schnitte:
            schneide(wand, c)
    teile += [wand, front]

    # ================= towers =================
    for s in (-1, 1):
        x0, x1 = (XG, B / 2) if s > 0 else (-B / 2, -XG)
        tx, ty, zt, ty0, ty1 = (x0 + x1) / 2, -T / 2 + 0.9, 24.6, -T / 2 - 0.3, -T / 2 + 2.1
        tk = quader('turm', (x1 - x0, ty1 - ty0, zt), (tx, ty, zt / 2), ZIE2)
        TV, TA = Seite(0, (tx, ty), (ty1 - ty0) / 2), Seite(s * PI / 2, (tx, ty), (x1 - x0) / 2)
        for S, Lt in ((TV, x1 - x0), (TA, ty1 - ty0)):
            S.q(-Lt / 2 - 0.08, Lt / 2 + 0.08, 0, 0.95, -0.03, 0.14, STEIN, 0.045)
            for z0, z1 in ((4.7, 6.2), (ZE - 0.75, ZE + 0.1)):
                S.q(-Lt / 2 - 0.1, Lt / 2 + 0.1, z0, z1, -0.03, 0.2, STEIN, 0.06)
            S.q(-Lt / 2 - 0.12, Lt / 2 + 0.12, zt - 0.5, zt, -0.03, 0.3, STEIN, 0.07)
            S.q(-Lt / 2 - 0.22, Lt / 2 + 0.22, zt, zt + 0.32, -0.03, 0.38, STEIN, 0.07)
            kn = (-1, 1) if S is TV else ((-1,) if s > 0 else (1,))
            ecksteine(S, Lt, 0.95, 4.7, kn); ecksteine(S, Lt, 6.2, ZE - 0.75, kn); ecksteine(S, Lt, ZE + 0.1, zt - 0.5, kn)
            for z0, h in ((7.6, 3.8), (15.4, 5.0)):
                S.lochform(bogen(0, z0, 0.8, z0 + h - 0.4, 0.4, 8))
                S.prisma(bogen(0, z0, 0.8, z0 + h - 0.4, 0.4, 8), -0.24, -0.22, LICHT if z0 > 10 else GLAS)
                S.prisma(ring(0, z0 + h - 0.4, 0.4, 0.4, 0.26, 8), -0.03, 0.1, STEIN, 0.03)
                S.q(-0.58, 0.58, z0 - 0.22, z0, -0.25, 0.2, STEIN, 0.04)
            S.zyl(0, 22.6, 0.06, 0.5, 0.16, STEIN, 'a', 16)
            S.zyl(0, 22.6, 0.16, 0.36, 0.08, AKZ, 'a', 16)
        TV.lampe(0, 3.9, 1.3)
        for S in (TV, TA):
            S.fertig(); teile += S.teile
            for c in S.schnitte:
                schneide(tk, c)
        teile.append(tk)
        r = 1.2 * math.sqrt(2)
        pyramide(teile, tx, ty, zt + 0.32, zt + 0.95, r + 0.3, r - 0.05, W.KUPFER, 0.05)
        pyramide(teile, tx, ty, zt + 0.95, zt + 4.0, r - 0.05, 0.12, W.KUPFER, 0.05)
        teile.append(rd(zylinder('t', 0.05, 1.1, (tx, ty, zt + 4.4), EISEN, 8), 0.01))
        teile.append(kugel('t', 0.24, (tx, ty, zt + 4.05), GOLD))

    # ================= vault, ribs, lantern =================
    zo = [(x, z) for x, z in bogenlinie(0, ZE, VRX, VRZ, 20)]
    zi = [(x, z) for x, z in bogenlinie(0, ZE, XS - WAND + 0.05, VRZ - 0.45, 20)][::-1]
    teile.append(prisma('gewoelbe', zo + zi, -T / 2 + WAND, T / 2 + 0.15, DACH))
    teile.append(prisma('giebel', bogenlinie(0, ZE, XS - 0.02, VRZ - 0.1, 20), T / 2 - WAND, T / 2, ZIE))
    for k in range(6):
        y = -T / 2 + 2.4 + k * (T - 2.9) / 5
        teile.append(rd(prisma('rippe', ring(0, ZE, VRX - 0.02, VRZ - 0.02, 0.16, 14), y - 0.16, y + 0.16, EISEN), 0.03))
    teile.append(rd(prisma('traufe', ring(0, ZE, VRX + 0.04, VRZ + 0.04, 0.12, 14), T / 2 + 0.1, T / 2 + 0.3, EISEN), 0.03))
    # oculus in the rear gable
    O = Seite(PI, (0, 0), T / 2)
    O.zyl(0, ZE + 3.6, 0.05, 1.5, 0.2, STEIN, 'a', 24)
    O.zyl(0, ZE + 3.6, 0.16, 1.2, 0.04, LICHT, 'a', 24)
    for k in range(6):
        w = PI * k / 6
        N.rippe(O, (-1.2 * math.cos(w), ZE + 3.6 - 1.2 * math.sin(w)), (1.2 * math.cos(w), ZE + 3.6 + 1.2 * math.sin(w)), 0.09, 0.17, 0.24, EISEN)
    O.fertig(); teile += O.teile
    yl0, yl1, zl0, zl1 = -T / 2 + 1.6, T / 2 - 1.2, 20.9, 23.0
    teile.append(quader('laterne', (2.9, yl1 - yl0, zl1 - zl0), (0, (yl0 + yl1) / 2, (zl0 + zl1) / 2), LICHT))
    for s in (-1, 1):
        N.kasten((s * 1.45 - 0.08, yl0, zl1 - 0.14), (s * 1.45 + 0.08, yl1, zl1 + 0.02), EISEN)
        n = int((yl1 - yl0) / 1.1)
        for i in range(n + 1):
            y = yl0 + (yl1 - yl0) * i / n
            N.kasten((s * 1.45 - 0.07, y - 0.06, zl0 + 0.3), (s * 1.45 + 0.07, y + 0.06, zl1), EISEN)
    for y in (yl0, yl1):
        N.kasten((-1.45, y - 0.07, zl0 + 0.3), (1.45, y + 0.07, zl1), EISEN)
    teile.append(rd(prisma('ldach', [(-1.9, zl1), (1.9, zl1), (1.9, zl1 + 0.12), (0.12, zl1 + 0.95), (-0.12, zl1 + 0.95), (-1.9, zl1 + 0.12)], yl0 - 0.35, yl1 + 0.35, DACH), 0.04))
    for y in (yl0 - 0.3, yl1 + 0.3):
        teile.append(kugel('t', 0.16, (0, y, zl1 + 1.08), GOLD, 1))

    teile += N.objekte()
    for o in teile:
        if not o.data.materials:
            o.data.materials.append(ZIE)
    return fuege('markthalle', teile)


if __name__ == '__main__':
    lauf('markthalle', baue, B, T, dict(mitte=(0.3, 0, 12.3), weite=19.5, richtung=(0.75, -1.0, 0.28), brenn=40), saat=7)
