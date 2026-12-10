"""POLICE HQ (praesidium) -> modelle/bau_praesidium.glb

Call:  python3 werkzeuge/blender/bau_praesidium.py [+bild]

Solid stone police headquarters on an 18.64 x 14.39 m lot, eave 14 m. Heavy rusticated ground floor with barred
windows; in the middle a massive arched portal with a navy double door, two big blue lamps, gold HEADQUARTERS,
above it a blue shield with a gold star between giant pilasters, and a raised attic with POLICE in white on blue and
a tall flagpole. On the roof a radio mast with a red light and a searchlight.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bau_hilfe_a as A
from bau_hilfe_a import W, Hs, mat, quader, zylinder, kugel, prisma, PI

KEY = 'praesidium'
B, T, H = 18.64, 14.39, 14.0
ZG = 12.2                         # main cornice


def gitterfenster(S, xc, z0, b, h, D):
    """Ground-floor window behind fat iron bars."""
    S.fenster(xc, z0, b, h, an=W.rnd.random() < 0.5, rollo=False)
    x0, x1 = xc - b / 2, xc + b / 2
    for i in range(1, 6):
        x = x0 + b * i / 6
        S.q(x - 0.035, x + 0.035, z0 + 0.06, z0 + h - 0.06, -0.13, -0.06, D)
    for z in (z0 + h * 0.36, z0 + h * 0.7):
        S.q(x0 + 0.06, x1 - 0.06, z - 0.035, z + 0.035, -0.14, -0.05, D)


def bossen(S, x0, x1, z0, z1, m, n=5):
    """Rustication: big stone bands with deep joints between them."""
    hz = (z1 - z0) / n
    for k in range(n):
        S.q(x0, x1, z0 + k * hz + 0.05, z0 + (k + 1) * hz - 0.05, -0.03, 0.12 + 0.02 * (k % 2), m, 0.04, schief=0.25)


def baue():
    WAND = mat('stein', 'cfc5b0')
    W.STEIN = mat('stein', 'e4ddcc')
    SOCKEL = mat('stein', '8e96a2')
    BLAU, NAVY = mat('lack', '3a6fd0'), mat('lack', '22345a')
    G = W.GOLD
    BLAULICHT = mat('leucht', '4f8dff')
    BIRNE = mat('leucht', 'ffe2a8')
    WEISS = mat('matt', 'f4f2ea')
    D = W.DUNKEL
    V, Hk, R, L = Hs.seiten(B, T)

    # ================= street front: rusticated ground floor with barred windows =================
    V.q(-B / 2, B / 2, 0, 0.9, -0.03, 0.18, SOCKEL, 0.06)
    for s in (-1, 1):
        for x in (4.6, 7.0):
            gitterfenster(V, s * x, 1.55, 1.4, 2.4, D)
        for (a, b_) in ((2.55, 3.65), (5.55, 6.05), (7.95, B / 2)):              # rustication between the openings
            bossen(V, min(s * a, s * b_), max(s * a, s * b_), 0.9, 5.0, SOCKEL)
    V.q(-B / 2 - 0.1, B / 2 + 0.1, 5.0, 5.5, -0.03, 0.3, W.STEIN, 0.07)
    # the portal: arched opening, fat voussoirs, navy double door, fanlight with an iron fan
    xb, bb, zk, st, z0 = 0.0, 3.0, 3.55, 1.0, 0.9
    for k in range(3):
        V.q(-2.7, 2.7, k * 0.3, (k + 1) * 0.3, -0.03, 1.2 - k * 0.4, W.STEIN, 0.05, schief=0.2)
    V.lochform(A.bogen(xb, z0, bb, zk, st, 20))
    V.prisma(A.ring(xb, zk, bb / 2, st, 0.62, 20), -0.45, 0.35, W.STEIN, 0.07)
    V.prisma([(xb - 0.4, zk + st - 0.1), (xb + 0.4, zk + st - 0.1), (xb + 0.58, zk + st + 0.9), (xb - 0.58, zk + st + 0.9)], -0.45, 0.55, W.STEIN, 0.07)
    for s in (-1, 1):
        x = s * 2.05
        V.q(x - 0.45, x + 0.45, z0, zk, -0.03, 0.42, W.STEIN, 0.07)
        for z in (1.6, 2.4, 3.2):
            V.q(x - 0.5, x + 0.5, z - 0.12, z + 0.12, -0.03, 0.48, W.STEIN, 0.05)
        V.q(x - 0.55, x + 0.55, zk - 0.05, zk + 0.3, -0.03, 0.5, W.STEIN, 0.06)
    V.q(xb - bb / 2, xb + bb / 2, z0, zk - 0.1, -0.46, -0.4, NAVY, 0.02)
    for xx in (xb - bb / 4, xb + bb / 4):
        for (za, zb) in ((z0 + 0.25, z0 + 1.2), (z0 + 1.45, zk - 0.35)):
            V.q(xx - bb / 4 + 0.18, xx + bb / 4 - 0.18, za, zb, -0.4, -0.36, mat('lack', '2b4270'), 0.02)
    V.q(xb - 0.04, xb + 0.04, z0, zk - 0.1, -0.4, -0.35, mat('lack', '18243e'))
    for x in (xb - 0.2, xb + 0.2):
        V.zyl(x, z0 + 1.35, -0.3, 0.035, 0.5, W.MESSING, 'z', 10, fase=0.01)
    V.q(xb - bb / 2, xb + bb / 2, zk - 0.1, zk + 0.05, -0.45, -0.36, D)
    V.prisma(A.bogenlinie(xb, zk + 0.05, bb / 2 - 0.05, st - 0.08, 20), -0.42, -0.4, W.LICHT)
    for th in (PI / 6, PI / 3, PI / 2, 2 * PI / 3, 5 * PI / 6):
        l = math.hypot(bb / 2 * math.cos(th), st * math.sin(th))
        o = quader('t', (0.06, 0.05, l), (xb + bb / 4 * math.cos(th), 0.38, zk + 0.05 + st / 2 * math.sin(th)), D, 0, (0, math.atan2(bb / 2 * math.cos(th), st * math.sin(th)), 0)); V.teile.append(o)
    # blue lamps on fat brackets beside the portal
    for s in (-1, 1):
        x = s * 3.1
        V.q(x - 0.18, x + 0.18, 3.0, 3.6, -0.03, 0.12, D, 0.04)
        A.laterne(V, x, 3.55, 0.55, BLAULICHT, 1.55)
    # entablature with HEADQUARTERS, then the shield between giant pilasters
    V.q(-2.9, 2.9, 5.5, 6.2, -0.03, 0.5, W.STEIN, 0.07)
    A.text(V, 'HEADQUARTERS', 0, 5.63, 0.5, 0.48, G, 0.04, 'serif')
    V.q(-2.3, 2.3, 6.2, 9.2, -0.03, 0.1, W.STEIN, 0.05)
    for s in (-1, 1):
        V.q(s * 2.6 - 0.35, s * 2.6 + 0.35, 5.5, ZG, -0.03, 0.3, W.STEIN, 0.07)
        V.q(s * 2.6 - 0.45, s * 2.6 + 0.45, ZG - 0.6, ZG, -0.03, 0.38, W.STEIN, 0.06)
    schild = [(-1.15, 9.0), (1.15, 9.0), (1.15, 7.6), (0.9, 7.0), (0.45, 6.62), (0, 6.45), (-0.45, 6.62), (-0.9, 7.0), (-1.15, 7.6)]
    V.prisma([(x * 1.12, 6.45 + (z - 6.45) * 1.08 - 0.1) for x, z in schild], 0.1, 0.24, G, 0.05)
    V.prisma(schild, 0.24, 0.36, BLAU, 0.05)
    A.stern(V, 0, 7.8, 0.36, 0.46, 0.78, G, 5, 0.48, 0.03)
    V.zyl(0, 7.85, 0.44, 0.3, 0.06, BLAU, 'a', 18, fase=0.01)
    for s in (-1, 1):                                                          # laurel branches
        for k in range(5):
            th = math.radians(150 + k * 25) if s < 0 else math.radians(30 - k * 25)
            cx, cz = 1.6 * math.cos(th), 7.75 + 1.35 * math.sin(th)
            o = kugel('t', 0.2, (cx, -0.2, cz), G, 1, (0.6, 0.35, 1.3)); o.rotation_euler = (0, -th, 0); V.teile.append(o)
    V.fenster(0, 9.65, 1.5, 2.0, rund=0.4, an=True, rollo=False)
    Hs.balkon(V, 0, 9.5, 2.8)
    for s in (-1, 1):                                                          # warm lanterns on the wings
        A.laterne(V, s * 5.8, 4.1, 0.45, BIRNE, 0.95)
    # wings, upper floors
    for s in (-1, 1):
        for x in (4.6, 7.0):
            V.fenster(s * x, 6.2, 1.5, 2.45, rollo=False)
            V.fenster(s * x, 9.65, 1.5, 2.0, rund=0.4, schmuck=False, rollo=True)
    V.q(-B / 2, B / 2, 9.2, 9.4, -0.03, 0.12, W.STEIN, 0.05)
    V.pfeiler(B, 5.5, ZG, 0.85)
    V.gesims(B, ZG)
    # raised attic in the middle: POLICE in white on a blue panel, flagpole on top
    za = ZG + 0.72
    V.q(-3.3, 3.3, za, H + 1.7, -2.0, 0.12, WAND, 0.06)
    V.q(-3.45, 3.45, H + 1.7, H + 2.0, -2.1, 0.25, W.STEIN, 0.07)
    V.q(-2.9, 2.9, za + 0.2, H + 1.45, 0.12, 0.17, BLAU, 0.03)
    A.text(V, 'POLICE', 0, za + 0.55, 0.17, 1.3, WEISS, 0.06)
    for s in (-1, 1):
        V.q(s * 3.3 - 0.4, s * 3.3 + 0.4, za, H + 2.2, -0.4, 0.3, W.STEIN, 0.07)
        V.kugel(s * 3.3, H + 2.45, -0.05, 0.28, G)

    # ================= sides =================
    for S in (R, L):
        S.q(-T / 2, T / 2, 0, 0.9, -0.03, 0.14, SOCKEL, 0.05)
        S.q(-T / 2, T / 2, 5.0, 5.5, -0.03, 0.26, W.STEIN, 0.06)
        S.q(-T / 2, T / 2, 9.2, 9.4, -0.03, 0.1, W.STEIN, 0.04)
        for x in (-4.4, 0.0, 4.4):
            A.fenster_einfach(S, x, 1.8, 1.3, 2.2, sims=False)
            for i in range(1, 4):
                xx = x - 0.65 + 1.3 * i / 4
                S.q(xx - 0.035, xx + 0.035, 1.85, 3.95, -0.12, -0.06, D)
            A.fenster_einfach(S, x, 6.3, 1.4, 2.3)
            A.fenster_einfach(S, x, 9.7, 1.4, 2.0)
        S.gesims(T, ZG, konsolen=False)
    A.laterne(R, -2.2, 3.7, 0.45, BIRNE, 0.9)
    A.laterne(L, 2.2, 3.7, 0.45, BIRNE, 0.9)
    # ================= rear: garage for the patrol cars =================
    Hk.loch(-6.4, -1.6, 0.0, 3.9)
    Hk.q(-6.4, -1.6, 0.0, 3.9, -0.32, -0.28, W.ZINK)
    for k in range(9):
        Hk.q(-6.35, -1.65, 0.1 + k * 0.42, 0.36 + k * 0.42, -0.29, -0.24, mat('metall', '87919a'))
    Hk.q(-6.7, -1.3, 3.9, 4.4, -0.03, 0.25, NAVY, 0.05)
    Hk.tuer(2.6, 1.2, 2.3, NAVY, 0.0, 1)
    A.laterne(Hk, -4.0, 4.9, 0.4, BIRNE, 1.0)
    for x in (-5.4, -1.8, 1.8, 5.4):
        A.fenster_einfach(Hk, x, 6.3, 1.4, 2.3, sims=False)
        A.fenster_einfach(Hk, x, 9.7, 1.4, 2.0, sims=False)
    Hk.gesims(B, ZG, konsolen=False)

    # ================= roof =================
    extra = []
    A.deckel(extra, B, T, ZG + 0.72, W.STEIN, W.DACH)
    for (x0, y0, x1, y1) in ((-B / 2, -T / 2, B / 2, -T / 2 + 0.45), (-B / 2, T / 2 - 0.45, B / 2, T / 2), (-B / 2, -T / 2, -B / 2 + 0.45, T / 2), (B / 2 - 0.45, -T / 2, B / 2, T / 2)):
        extra.append(A.rd(quader('t', (x1 - x0, y1 - y0, H - ZG - 0.95), ((x0 + x1) / 2, (y0 + y1) / 2, (H + ZG + 0.95) / 2), WAND), 0.05))
    extra.append(A.rd(quader('t', (B + 0.1, 0.6, 0.22), (0, -T / 2 + 0.25, H + 0.1), W.STEIN), 0.06))
    for s in (-1, 1):
        extra.append(A.rd(quader('t', (0.6, T + 0.1, 0.22), (s * (B / 2 - 0.25), 0, H + 0.1), W.STEIN), 0.06))
    extra.append(A.rd(quader('t', (B + 0.1, 0.6, 0.22), (0, T / 2 - 0.25, H + 0.1), W.STEIN), 0.06))
    yf = -T / 2 + 1.0                                                          # flagpole on the attic
    A.mast(extra, 0, yf, H + 2.0, 5.2, 0.09)
    A.fahne(extra, 0, yf, H + 7.0, 2.9, 1.9, [('3a6fd0', 2), ('f4f2ea', 1), ('3a6fd0', 2)], 1)
    # radio mast with crossbars, two whips and a red light
    mx, my, zr = 6.2, 3.8, ZG + 0.99
    extra.append(A.rd(zylinder('t', 0.12, 7.5, (mx, my, zr + 3.75), W.ZINK, 10, 'z', 0.07), 0.02))
    for z, l in ((zr + 3.6, 2.2), (zr + 5.8, 1.6)):
        extra.append(A.rd(quader('t', (l, 0.1, 0.1), (mx, my, z), W.ZINK), 0.03))
        for s in (-1, 1):
            extra.append(zylinder('t', 0.03, 1.8, (mx + s * l / 2, my, z + 0.9), D, 6))
    extra.append(kugel('t', 0.16, (mx, my, zr + 7.6), mat('leucht', 'ff3a22'), 1 if not A.BILD else 2))
    extra.append(A.rd(zylinder('t', 0.5, 0.25, (mx, my, zr + 0.12), D, 12), 0.04))
    # searchlight on the front right corner
    sx, sy = -6.4, -3.6
    extra.append(A.rd(quader('t', (1.0, 1.0, 0.9), (sx, sy, zr + 0.45), W.STEIN), 0.06))
    extra.append(A.rd(zylinder('t', 0.12, 0.7, (sx, sy, zr + 1.2), D, 10), 0.02))
    ax = (0.94 * math.sin(math.radians(20)), -0.94 * math.cos(math.radians(20)), 0.34)
    kz = zr + 1.9
    o = zylinder('t', 0.5, 0.9, (sx, sy, kz), D, 18, 'z', 0.6); o.rotation_euler = (math.radians(70), 0, math.radians(20)); extra.append(A.rd(o, 0.05))
    o = zylinder('t', 0.52, 0.06, (sx + 0.47 * ax[0], sy + 0.47 * ax[1], kz + 0.47 * ax[2]), mat('leucht', 'fff4d6'), 18, 'z'); o.rotation_euler = (math.radians(70), 0, math.radians(20)); extra.append(o)
    extra.append(A.rd(quader('t', (1.5, 1.1, 0.9), (2.0, 2.6, zr + 0.45), mat('metall', 'c9ccd0')), 0.07))
    A.merke(None, 0, -T / 2 - 0.4, 6.5)
    return Hs.fertigbau(KEY, B, T, ZG + 0.72, WAND, [V, Hk, R, L], extra)


if __name__ == '__main__':
    A.los(KEY, baue, B, T, H, mitte=(0, -1.0, 10.0), weite=16.5, richtung=(0.8, -1.4, 0.3), brenn=40)
