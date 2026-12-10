"""FISH HALL (fischhalle) -> modelle/bau_fischhalle.glb, root 'fischhalle'.

Call:  python3 bau_fischhalle.py [+bild]
Harbour fish market hall, lot 8.96 x 16.74 m, walls 10 m, barrel vault to 14.8 m, a glazed lantern on the crown.
White tiled walls with teal tile pilasters, dado and a checker frieze. Street front: a big fish sign over the name band,
an arched glazed door between two fish stalls with striped awnings and ice crates, a fan window in the vault gable.
"""
import os, sys, math
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy
from mathutils import Vector
import bau_hilfe_b as H
import wache9 as W, haeuser as Hs
from gemeinsam import mat, quader, zylinder, kugel

PI = math.pi
B, T, HOEHE = 8.96, 16.74, 14.0
ZE = 10.0                    # springing of the vault
R = B / 2 + 0.05             # vault radius (inside of the roof shell)


def farben():
    global WEISS, TEAL, TEALD, ZINK, FISCH, BAUCH, FLOSSE, EIS, HOLZ, CREME
    H.farben(STEIN=('stein', 'ece2c8'), DACH=('dach', '5d6b78'), GLAS=('glas', '2f5f78'))
    WEISS, TEAL, TEALD = mat('stein', 'eef2ee'), mat('lack', '4aa0a0'), mat('lack', '2c6e70')
    ZINK, FISCH, BAUCH = mat('dach', '7d8b96'), mat('lack', '4f86ac'), mat('lack', 'e8eef0')
    FLOSSE, EIS, HOLZ, CREME = mat('lack', 'f08a3a'), mat('matt', 'e2f4f8'), mat('matt', 'c4945a'), mat('matt', 'f4ecda')


def ei(S, x, z, a, r, m, mass, stufen=2):
    """Ellipsoid in the wall frame (gemeinsam.kugel, but with a choice of subdivisions)."""
    o = kugel('t', r, (x, -a, z), m, stufen, mass)
    bpy.ops.object.shade_smooth(); S.teile.append(o); return o


def fisch(S, xc, zc, a0, L, Hh):
    """The big fish sign: blue body, pale belly, orange fins and tail, a fat eye; on two iron brackets."""
    for x in (xc - 0.2 * L, xc + 0.18 * L):
        S.q(x - 0.06, x + 0.06, zc - 0.06, zc + 0.06, 0, a0 + 0.2, W.DUNKEL, 0.02)
    ei(S, xc, zc, a0 + 0.3, 1.0, FISCH, (0.41 * L, 0.26, 0.47 * Hh))
    ei(S, xc - 0.04 * L, zc - 0.17 * Hh, a0 + 0.34, 1.0, BAUCH, (0.33 * L, 0.2, 0.27 * Hh), 1)
    S.prisma([(xc + 0.36 * L, zc), (xc + 0.62 * L, zc + 0.44 * Hh), (xc + 0.54 * L, zc), (xc + 0.62 * L, zc - 0.44 * Hh)], a0 + 0.2, a0 + 0.4, FLOSSE, 0.04)
    S.prisma([(xc - 0.16 * L, zc + 0.36 * Hh), (xc + 0.2 * L, zc + 0.3 * Hh), (xc + 0.06 * L, zc + 0.66 * Hh), (xc - 0.06 * L, zc + 0.6 * Hh)], a0 + 0.22, a0 + 0.38, FLOSSE, 0.04)
    S.prisma([(xc + 0.1 * L, zc - 0.3 * Hh), (xc + 0.24 * L, zc - 0.26 * Hh), (xc + 0.2 * L, zc - 0.56 * Hh)], a0 + 0.24, a0 + 0.36, FLOSSE, 0.03)
    S.prisma([(xc - 0.17 * L, zc - 0.02 * Hh), (xc - 0.04 * L, zc - 0.14 * Hh), (xc - 0.2 * L, zc - 0.3 * Hh)], a0 + 0.5, a0 + 0.56, FLOSSE, 0.02)
    S.zyl(xc - 0.29 * L, zc + 0.08 * Hh, a0 + 0.46, 0.17, 0.08, BAUCH, 'a', 16, fase=0.02)
    S.zyl(xc - 0.3 * L, zc + 0.08 * Hh, a0 + 0.5, 0.09, 0.06, W.DUNKEL, 'a', 12)
    S.prisma(W.bogenlinie(xc - 0.21 * L, zc - 0.02 * Hh, 0.12 * L, 0.36 * Hh, 8, -PI * 0.45, PI * 0.45) +
             W.bogenlinie(xc - 0.21 * L, zc - 0.02 * Hh, 0.1 * L, 0.3 * Hh, 8, -PI * 0.45, PI * 0.45)[::-1], a0 + 0.46, a0 + 0.52, mat('lack', '3a6a8e'))
    S.q(xc - 0.415 * L, xc - 0.34 * L, zc - 0.13 * Hh, zc - 0.07 * Hh, a0 + 0.3, a0 + 0.42, W.DUNKEL)


def eiskiste(S, x, z, a, b, t, h=0.26):
    """Crate full of crushed ice with two fish on top."""
    S.q(x - b / 2, x + b / 2, z, z + h, a, a + t, HOLZ, 0.04)
    S.q(x - b / 2 + 0.05, x + b / 2 - 0.05, z + h - 0.02, z + h + 0.07, a + 0.05, a + t - 0.05, EIS, 0.03)
    for k, (dx, m) in enumerate(((-0.16, mat('metall', 'b8c8d0')), (0.16, mat('lack', 'e8743a')))):
        o = kugel('t', 1.0, (x + dx * b, -(a + t / 2 + (0.08 if k else -0.06)), z + h + 0.1), m, 1, (0.1, 0.32 * t, 0.06))
        o.rotation_euler = (0, 0, 0.5 - k); bpy.ops.object.shade_smooth(); S.teile.append(o)


def stand(S, x0, x1):
    """Fish stall: shop window, display table with ice crates, striped awning."""
    S.loch(x0, x1, 1.12, 3.2)
    for (p, q, r, s) in ((x0, x1, 1.12, 1.24), (x0, x1, 3.08, 3.2), (x0, x0 + 0.12, 1.12, 3.2), (x1 - 0.12, x1, 1.12, 3.2), ((x0 + x1) / 2 - 0.05, (x0 + x1) / 2 + 0.05, 1.12, 3.2)):
        S.q(p, q, r, s, -0.28, -0.12, TEALD)
    S.q(x0 + 0.12, x1 - 0.12, 1.24, 3.08, -0.22, -0.2, W.LICHT)
    S.q(x0 - 0.1, x1 + 0.1, 0.0, 0.08, 0.15, 1.2, W.DUNKEL)
    for x in (x0 + 0.1, x1 - 0.1):
        S.q(x - 0.07, x + 0.07, 0.08, 0.8, 0.3, 1.05, W.DUNKEL)
    S.q(x0 - 0.15, x1 + 0.15, 0.8, 0.92, 0.12, 1.22, HOLZ, 0.03)
    xm = (x0 + x1) / 2
    for dx in (-0.47, 0.47):
        eiskiste(S, xm + dx, 0.92, 0.22, 0.86, 0.9)
    H.markise(S, x0 - 0.25, x1 + 0.25, 3.8, 1.3, TEAL, mat('lack', 'f6f4ee'), 6)


def pilaster(S, xs, z1):
    for x in xs:
        S.q(x - 0.32, x + 0.32, 0, z1, -0.03, 0.16, TEAL, 0.04)
        S.q(x - 0.4, x + 0.4, z1 - 0.32, z1, -0.03, 0.24, W.STEIN, 0.05)
        S.q(x - 0.4, x + 0.4, 0, 0.5, -0.03, 0.24, W.STEIN, 0.05)


def fliesen(S, L, luecken=()):
    """Teal tile dado with a white sill, the checker frieze and a teal band under the cornice."""
    xs = [-L / 2] + [x for g in luecken for x in g] + [L / 2]
    for k in range(0, len(xs), 2):
        S.q(xs[k], xs[k + 1], 0, 1.0, -0.03, 0.08, TEALD, 0.03)
        S.q(xs[k], xs[k + 1], 1.0, 1.12, -0.03, 0.14, W.STEIN, 0.03)
    n = int(L / 0.56)
    for i in range(0, n, 2):
        x = -L / 2 + (L - n * 0.56) / 2 + i * 0.56
        S.q(x, x + 0.56, 4.2, 4.48, -0.03, 0.05, TEAL)
        S.q(x + 0.56, x + 1.12, 4.48, 4.76, -0.03, 0.05, TEAL) if i + 1 < n else None


def baue():
    farben(); W.rnd.seed(53); H.LAMPEN.clear()
    V, Hn, Rs, L = H.seiten(B, T)
    extra = []

    # ================= street front =================
    pilaster(V, (-B / 2 + 0.3, B / 2 - 0.3), ZE - 0.3)
    fliesen(V, B - 1.2, [(-1.75, 1.75)])
    # arched glazed double door
    zk, sti = 3.0, 0.78
    V.lochform(W.bogen(0, -0.5, 3.0, zk, sti, 18))
    V.prisma(W.bogen(0, 0.0, 2.9, zk, sti - 0.05, 18), -0.32, -0.3, W.LICHT)
    for x in (-1.45, -0.06, 1.33):
        V.q(x, x + 0.12, 0, zk, -0.3, -0.18, TEALD)
    for z in (0.0, 1.0, 2.1, zk - 0.1):
        V.q(-1.45, 1.45, z, z + 0.12, -0.3, -0.18, TEALD)
    for th in (PI / 4, PI / 2, 3 * PI / 4):
        H.strebe(V, 0, zk, 1.45 * math.cos(th), zk + (sti - 0.05) * math.sin(th), 0.08, -0.3, -0.2, TEALD)
    V.prisma(W.ring(0, zk, 1.5, sti, 0.4, 18), -0.03, 0.18, W.STEIN, 0.05)
    V.prisma([(-0.3, zk + sti - 0.1), (0.3, zk + sti - 0.1), (0.42, zk + sti + 0.62), (-0.42, zk + sti + 0.62)], -0.03, 0.3, TEAL, 0.05)
    for x in (-1.72, 1.72):
        V.q(x - 0.26, x + 0.26, zk - 0.36, zk + 0.02, -0.03, 0.22, W.STEIN, 0.05, schief=1.0)
    V.q(-1.6, 1.6, 0, 0.1, -0.3, 0.5, W.STEIN, 0.03)
    # fish stalls left and right, lamps over them
    stand(V, -3.7, -2.0); stand(V, 2.0, 3.7)
    V.lampe(-2.85, 4.25, 1.0); V.lampe(2.85, 4.25, 1.0)
    # name band, fish sign, two tall windows
    V.q(-B / 2 + 0.6, B / 2 - 0.6, 4.85, 5.75, -0.03, 0.1, TEAL)
    V.q(-B / 2 + 0.55, B / 2 - 0.55, 4.76, 4.88, -0.03, 0.18, W.STEIN, 0.03); V.q(-B / 2 + 0.55, B / 2 - 0.55, 5.72, 5.86, -0.03, 0.2, W.STEIN, 0.03)
    V.text('FISH HALL', 0, 4.99, 0.1, 0.74, CREME, 0.07)
    fisch(V, 0, 7.75, 0.1, 4.3, 1.75)
    for x in (-3.25, 3.25):
        H.hallenfenster(V, x, 6.2, 0.95, 3.2, 0.475, TEALD, None, 0.35)
    # vault gable: cornice at the springing, fan window, stone arch coping
    V.q(-B / 2 - 0.05, B / 2 + 0.05, ZE - 0.35, ZE + 0.05, -0.03, 0.32, W.STEIN, 0.06)
    rf = 3.0
    V.lochform(W.bogenlinie(0, ZE + 0.05, rf, rf, 20))
    V.prisma(W.bogenlinie(0, ZE + 0.05, rf, rf, 20), -0.24, -0.22, W.GLAS)
    V.prisma(W.bogenlinie(0, ZE + 0.05, 1.2, 1.2, 12), -0.215, -0.2, W.LICHT)
    V.prisma(W.ring(0, ZE + 0.05, rf - 0.12, rf - 0.12, 0.12, 20), -0.27, -0.12, TEALD)
    V.prisma(W.ring(0, ZE + 0.05, 1.2, 1.2, 0.1, 12), -0.25, -0.14, TEALD)
    for k in range(1, 6):
        th = k * PI / 6
        H.strebe(V, 1.3 * math.cos(th), ZE + 0.05 + 1.3 * math.sin(th), (rf - 0.1) * math.cos(th), ZE + 0.05 + (rf - 0.1) * math.sin(th), 0.09, -0.24, -0.14, TEALD)
    V.prisma(W.ring(0, ZE + 0.05, rf, rf, 0.3, 20), -0.03, 0.12, TEAL, 0.03)
    V.prisma(W.ring(0, ZE, R - 0.45, R - 0.45, 0.45, 22), -0.03, 0.24, W.STEIN, 0.05)
    V.prisma([(-0.3, ZE + rf + 0.25), (0.3, ZE + rf + 0.25), (0.4, ZE + R - 0.1), (-0.4, ZE + R - 0.1)], -0.03, 0.3, TEAL, 0.05)

    # ================= long sides: teal pilasters, high arched windows =================
    px = [-T / 2 + 0.3, -5.0, -1.67, 1.67, 5.0, T / 2 - 0.3]
    bx = [-6.54, -3.33, 0, 3.33, 6.54]
    for S, hell in ((Rs, 0.3), (L, 0.12)):
        pilaster(S, px, ZE - 0.75)
        fliesen(S, T - 0.6, [(-7.3, -5.8)] if S is Rs else ())
        for x in bx:
            H.hallenfenster(S, x, 5.1, 1.7, 4.05, 0.85, TEALD, None, hell)
        for x in bx[1:] if S is Rs else bx:
            Hs.fenster_leicht(S, x, 1.5, 1.4, 1.75, rahmen=TEALD, sims=False)
        S.gesims(T, ZE - 0.72, False)
    Rs.tuer(-6.54, 1.25, 2.3, TEAL, 0.5, 1)
    H.markise(Rs, -7.5, -5.6, 3.6, 0.55, TEAL, mat('lack', 'f6f4ee'), 4)
    H.wandlampe(Rs, -5.55, 3.2, 1.1)
    L.fallrohr(-3.33 + 1.66, ZE - 0.8)
    # rear: plain gable with a fan window, delivery door
    pilaster(Hn, (-B / 2 + 0.3, B / 2 - 0.3), ZE - 0.3)
    fliesen(Hn, B - 1.2, [(-1.2, 1.2)])
    Hn.loch(-1.2, 1.2, 0, 3.0); Hn.q(-1.2, 1.2, 0, 3.0, -0.3, -0.25, W.ZINK)
    for k in range(6):
        Hn.q(-1.16, 1.16, 0.12 + k * 0.48, 0.42 + k * 0.48, -0.26, -0.22, mat('metall', '87919a'), 0.03)
    Hn.q(-1.4, 1.4, 3.0, 3.4, -0.03, 0.2, W.STEIN, 0.04)
    H.wandlampe(Hn, 1.75, 3.2, 1.1)
    for x in (-2.9, 2.9):
        Hs.fenster_leicht(Hn, x, 5.4, 1.2, 3.2, rahmen=TEALD)
    Hn.q(-B / 2 - 0.05, B / 2 + 0.05, ZE - 0.35, ZE + 0.05, -0.03, 0.28, W.STEIN, 0.05)
    Hn.lochform(W.bogenlinie(0, ZE + 0.05, 2.5, 2.5, 16))
    Hn.prisma(W.bogenlinie(0, ZE + 0.05, 2.5, 2.5, 16), -0.24, -0.22, W.GLAS)
    Hn.prisma(W.ring(0, ZE, R - 0.4, R - 0.4, 0.4, 22), -0.03, 0.2, W.STEIN, 0.05)

    # ================= barrel vault roof, seams, glazed lantern, fish weather vane =================
    t = extra
    bl = H._bogenlinie
    d = 0.3
    o = W.prisma('t', bl(0, ZE, R + d, R + d, 28) + bl(0, ZE, R, R, 28)[::-1], -T / 2 - 0.35, T / 2 + 0.35, W.DACH)
    t.append(H._glatt(o))
    for y in (-T / 2 + 0.1, -4.2, 0, 4.2, T / 2 - 0.1):
        o = W.prisma('t', bl(0, ZE, R + d + 0.08, R + d + 0.08, 28) + bl(0, ZE, R + d - 0.05, R + d - 0.05, 28)[::-1], y - 0.12, y + 0.12, ZINK)
        t.append(H._glatt(o))
    zc = ZE + R + d
    for y in (-T / 2 + 2.0, T / 2 - 2.0):
        H.st(t, quader('t', (2.1, 0.3, 0.9), (0, y, zc + 0.3), TEALD), 0.04)
    H.st(t, quader('t', (1.9, T - 4.3, 0.7), (0, 0, zc + 0.3), W.LICHT))
    for k in range(9):
        y = -T / 2 + 2.0 + (T - 4.0) * k / 8
        H.st(t, quader('t', (2.0, 0.12, 0.74), (0, y, zc + 0.32), TEALD))
    H.st(t, W.prisma('t', [(-1.35, zc + 0.68), (1.35, zc + 0.68), (0, zc + 1.4)], -T / 2 + 1.8, T / 2 - 1.8, W.DACH), 0.05)
    vy = -T / 2 + 1.9
    H.st(t, zylinder('t', 0.05, 1.8, (0, vy, zc + 2.1), W.DUNKEL, 8), 0.01)
    t.append(kugel('t', 0.1, (0, vy, zc + 1.45), W.GOLD))
    FV = W.Seite(0, (0, vy), 0)
    FV.prisma([(-0.75, zc + 2.6), (-0.2, zc + 2.85), (0.35, zc + 2.75), (0.55, zc + 2.95), (0.6, zc + 2.45), (0.35, zc + 2.6), (-0.2, zc + 2.4)], -0.03, 0.03, W.GOLD, 0.01)
    FV.fertig(); t += FV.teile

    koerper = [quader('wand', (B, T, ZE), (0, 0, ZE / 2), WEISS),
               W.prisma('gewoelbe', W.bogen(0, ZE - 0.01, 2 * R - 0.1, ZE, R - 0.05, 24), -T / 2, T / 2, WEISS)]
    return H.fertig('fischhalle', [V, Hn, Rs, L], koerper, extra)


if __name__ == '__main__':
    H.start('fischhalle', baue, B, T, HOEHE, weite=16.5, blick=(0.9, -1.0, 0.28), brenn=50, mz=7.0)
