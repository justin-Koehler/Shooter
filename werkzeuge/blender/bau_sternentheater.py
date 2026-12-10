"""STAR THEATER (sternentheater), theater district -> modelle/bau_sternentheater.glb

Call:  python3 werkzeuge/blender/bau_sternentheater.py [+bild]

Art-deco cinema on a narrow lot (11.51 x 10.87 m, eave 15 m). Everything loud sits at the entrance: a recessed lobby with
a round ticket booth, a fat purple marquee with two rows of bulbs and the name, poster cases on the piers, and the
vertical blade sign STAR with bulbs on its edge and a big gold star on top in front of a sunburst crown.
Calm peach walls in between, tall window strips with purple spandrels, stepped pier tops with gold stars.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bau_hilfe_a as A
from bau_hilfe_a import W, Hs, mat, quader, zylinder, prisma, PI

KEY = 'sternentheater'
B, T, H = 11.51, 10.87, 15.0


def fenster_deko(S, xc, z0, z1, b, LILAD, G):
    """Tall art-deco window strip: gold frame and bars, purple spandrel with a star, stepped stone head."""
    x0, x1 = xc - b / 2, xc + b / 2
    zs0, zs1 = 9.95, 10.8
    S.loch(x0, x1, z0, z1)
    for (za, zb) in ((z0, zs0), (zs1, z1)):
        S.q(x0, x1, za, zb, -0.22, -0.2, W.LICHT if W.rnd.random() < 0.3 else W.GLAS)
        n = max(2, round((zb - za) / 0.8))
        for i in range(1, n):
            z = za + (zb - za) * i / n
            S.q(x0, x1, z - 0.03, z + 0.03, -0.2, -0.16, G)
    for (a, c) in ((x0, x0 + 0.09), (x1 - 0.09, x1), (xc - 0.03, xc + 0.03)):
        S.q(a, c, z0, z1, -0.26, -0.15, G)
    S.q(x0, x1, zs0, zs1, -0.26, -0.08, LILAD)
    A.stern(S, xc, (zs0 + zs1) / 2, -0.08, -0.03, 0.3, G, fase=0.0)
    S.q(x0 - 0.14, x1 + 0.14, z0 - 0.2, z0, -0.26, 0.16, W.STEIN, 0.05)
    S.q(x0 - 0.2, x1 + 0.2, z1, z1 + 0.3, -0.03, 0.16, W.STEIN, 0.05)
    S.q(x0 + 0.1, x1 - 0.1, z1 + 0.3, z1 + 0.52, -0.03, 0.11, W.STEIN, 0.05)


def baue():
    WAND = mat('putz', 'f2d0ae')
    W.STEIN = mat('stein', 'f8ebd3')
    LILA, LILAD, NACHT = mat('lack', '8a4fc0'), mat('lack', '5b2d8c'), mat('lack', '33204f')
    G, BIRNE, TAFEL = W.GOLD, mat('leucht', 'ffe2a8'), mat('leucht', 'fff1d0')
    V, Hk, R, L = Hs.seiten(B, T)
    xp = B / 2 - 0.95                                                         # inner edge of the corner piers

    # ================= street front =================
    # recessed lobby with doors and the round ticket booth
    A.nische(V, -3.4, 3.4, -0.5, 4.2, 1.4)
    V.q(-3.4, 3.4, -0.1, 0.1, -1.4, 0.05, NACHT)
    V.q(-3.4, 3.4, 0.1, 4.2, -1.4, -1.36, LILAD)
    V.q(-3.3, 3.3, 4.1, 4.2, -1.36, 0.0, BIRNE)                               # glowing lobby ceiling
    for (x0, x1) in ((-3.15, -1.25), (1.25, 3.15)):
        V.q(x0, x1, 0.1, 3.75, -1.36, -1.3, G, 0.02)
        w = (x1 - x0 - 0.3) / 2
        for k in (0, 1):
            xa = x0 + 0.1 + k * (w + 0.1)
            V.q(xa, xa + w, 0.2, 2.7, -1.3, -1.27, W.LICHT)
            V.q(xa + 0.15, xa + w - 0.15, 1.12, 1.2, -1.27, -1.2, G)
        V.q(x0 + 0.1, x1 - 0.1, 2.85, 3.65, -1.3, -1.27, W.LICHT)
        A.stern(V, (x0 + x1) / 2, 3.25, -1.27, -1.22, 0.28, G, fase=0.0)
    bx, ba = 0.0, -0.45                                                        # ticket booth
    for prof, m in (([(0, 0.1), (0.98, 0.1), (0.98, 0.42), (0.88, 0.5), (0, 0.5)], LILAD),
                    ([(0, 0.5), (0.86, 0.5), (0.86, 1.15), (0, 1.15)], LILA),
                    ([(0, 1.15), (0.97, 1.15), (0.97, 1.27), (0, 1.27)], G),
                    ([(0, 1.27), (0.8, 1.27), (0.8, 2.12), (0, 2.12)], W.LICHT),
                    ([(0, 2.12), (1.0, 2.12), (1.0, 2.28), (0.74, 2.5), (0.38, 2.72), (0, 2.78)], G)):
        V.teile.append(A.dreh('t', prof, (bx, -ba, 0), m, 20))
    for th in (-0.9, -0.3, 0.3, 0.9):
        V.q(bx + 0.82 * math.sin(th) - 0.035, bx + 0.82 * math.sin(th) + 0.035, 1.27, 2.12, ba + 0.82 * math.cos(th) - 0.035, ba + 0.82 * math.cos(th) + 0.035, G)
    A.stern(V, bx, 3.2, ba - 0.06, ba + 0.06, 0.36, G)
    # plinth and poster cases on the piers beside the lobby
    for s in (-1, 1):
        V.q(min(s * 3.4, s * B / 2), max(s * 3.4, s * B / 2), 0, 0.6, -0.03, 0.14, LILAD, 0.05)
        xc = s * 4.1
        V.q(xc - 0.58, xc + 0.58, 0.8, 3.05, -0.03, 0.15, G, 0.05)
        V.q(xc - 0.46, xc + 0.46, 0.92, 2.93, 0.15, 0.18, mat('matt', 'e8563a' if s < 0 else '2fa3a0'))
        A.stern(V, xc, 2.25, 0.18, 0.21, 0.34, mat('matt', 'fff1d0'), fase=0.0)
        V.q(xc - 0.38, xc + 0.38, 1.05, 1.32, 0.18, 0.2, NACHT)
        V.q(xc - 0.62, xc + 0.62, 3.05, 3.2, -0.03, 0.3, G, 0.03)
        for k in (-1, 0, 1):
            A.birne(V, xc + k * 0.36, 3.12, 0.3, 0.08, BIRNE)
    # the marquee: fat purple box, glowing reader board with the name, gold lips with a row of bulbs each
    A.profil(V, [(0, 4.2), (1.3, 4.2), (1.42, 4.34), (1.42, 5.81), (1.3, 5.95), (0, 5.95)], -4.75, 4.75, LILA, 0.06)
    V.q(-4.3, 4.3, 4.42, 5.73, 1.42, 1.45, TAFEL)
    A.text(V, 'STAR THEATER', 0, 4.72, 1.45, 0.92, LILAD, 0.05)
    V.q(-4.85, 4.85, 5.95, 6.1, -0.03, 1.5, G, 0.05)
    V.q(-4.85, 4.85, 4.06, 4.2, -0.03, 1.5, G, 0.05)
    V.q(-4.5, 4.5, 4.04, 4.06, 0.15, 1.3, BIRNE)
    A.birnen(V, -4.65, 4.65, 6.19, 1.36, 0.075, BIRNE, 0.4)
    A.birnen(V, -4.65, 4.65, 3.97, 1.36, 0.075, BIRNE, 0.4)
    for x in (-4.55, 4.55):                                                   # bulbs up the ends: the board is framed in light
        for k in range(4):
            A.birne(V, x, 4.45 + k * 0.42, 1.45, 0.075, BIRNE)
    for x in (-3.0, 3.0):
        A.merke(V, x, 4.0, 1.4)
    A.merke(V, 0, 3.9, 0.0)
    # corner piers: one big stone shaft each with a gold groove, stepped tops with gold stars above the roof
    for s in (-1, 1):
        x0, x1 = (xp, B / 2) if s > 0 else (-B / 2, -xp)
        V.q(x0, x1, 0.6, H, -0.03, 0.3, W.STEIN, 0.07)
        V.q((x0 + x1) / 2 - 0.06, (x0 + x1) / 2 + 0.06, 6.3, 14.3, 0.3, 0.34, G)
        V.q(x0 - 0.04, x1 + 0.04, H, H + 0.7, -0.95, 0.32, W.STEIN, 0.07, schief=0.6)
        V.q(x0 + 0.12, x1 - 0.12, H + 0.7, H + 1.25, -0.8, 0.22, W.STEIN, 0.06, schief=0.8)
        V.q(x0 + 0.2, x1 - 0.2, H + 1.25, H + 1.4, -0.7, 0.14, G, 0.04)
        A.stern(V, (x0 + x1) / 2, H + 1.88, -0.3, -0.06, 0.48, G)
    # bands, middle pilaster, window strips with thin pilasters between them
    V.q(-xp, xp, 6.1, 6.35, -0.03, 0.18, W.STEIN, 0.05)
    V.q(-0.65, 0.65, 6.35, H, -0.03, 0.14, W.STEIN, 0.05)
    for s in (-1, 1):
        for xc in (1.82, 3.58):
            fenster_deko(V, s * xc, 6.95, 13.55, 1.1, LILAD, G)
        V.q(s * 2.7 - 0.18, s * 2.7 + 0.18, 6.35, 14.0, -0.03, 0.1, W.STEIN, 0.05)
    V.q(-xp, xp, 14.0, 14.75, -0.03, 0.06, LILA)
    for x in (-3.6, -1.8, 1.8, 3.6):
        A.stern(V, x, 14.38, 0.06, 0.12, 0.24, G, fase=0.0)
    V.q(-xp, xp, 14.75, 14.95, -0.03, 0.14, W.STEIN, 0.05)
    # sunburst crown on the parapet behind the star
    zc = H + 0.15
    V.prisma(A.bogenlinie(0, zc, 2.9, 2.9, 20) + [(-2.9, zc - 0.3), (2.9, zc - 0.3)], -0.45, 0.04, LILA, 0.05)
    V.prisma(A.ring(0, zc, 2.9, 2.9, 0.24, 20), -0.5, 0.12, W.STEIN, 0.05)
    for k in range(7):
        th = PI * (k + 0.5) / 7
        c, s_ = math.cos(th), math.sin(th)
        V.prisma([(0.75 * c - 0.05 * s_, zc + 0.75 * s_ + 0.05 * c), (0.75 * c + 0.05 * s_, zc + 0.75 * s_ - 0.05 * c),
                  (2.7 * c + 0.2 * s_, zc + 2.7 * s_ - 0.2 * c), (2.7 * c - 0.2 * s_, zc + 2.7 * s_ + 0.2 * c)], 0.04, 0.1, G)
    V.prisma(A.bogenlinie(0, zc, 0.7, 0.7, 12), 0.04, 0.12, G, 0.03)
    # the blade sign STAR: purple fin with a slanted foot, gold front edge with bulbs, glowing letters on both faces
    A.profil(V, [(0.15, 7.4), (1.42, 6.45), (1.42, 16.4), (0.15, 16.4)], -0.28, 0.28, LILA, 0.07)
    A.profil(V, [(1.36, 6.4), (1.5, 6.3), (1.5, 16.5), (1.36, 16.5)], -0.33, 0.33, G, 0.04)
    V.q(-0.33, 0.33, 16.4, 16.55, 0.1, 1.5, G, 0.04)
    for z in (7.7, 15.6):
        V.q(-0.12, 0.12, z, z + 0.16, -0.03, 0.2, W.DUNKEL, 0.03)
    n = 22
    for i in range(n + 1):
        A.birne(V, 0, 6.65 + (16.2 - 6.65) * i / n, 1.47, 0.085, BIRNE)
    for k, ch in enumerate('STAR'):
        for seite in (-1, 1):
            A.text_quer(V, ch, seite * 0.29, 14.95 - k * 2.15, 0.8, 1.4, TAFEL, seite, 0.05)
    V.q(-0.1, 0.1, 16.55, 16.75, 0.7, 0.9, G)
    zs = 17.5
    A.stern(V, 0, zs, 0.62, 0.98, 1.1, G, innen=0.46, fase=0.05)
    A.stern(V, 0, zs, 0.98, 1.02, 0.5, BIRNE, innen=0.46, fase=0.0)
    for k in range(5):
        A.birne(V, 1.1 * math.sin(k * 2 * PI / 5), zs + 1.1 * math.cos(k * 2 * PI / 5), 0.8, 0.12, BIRNE)
    A.merke(V, 0, 9.0, 1.5); A.merke(V, 0, 13.5, 1.5)
    A.merke(V, -4.1, 3.12, 0.3); A.merke(V, 4.1, 3.12, 0.3)
    A.merke(V, 0, zs, 1.0)

    # ================= sides: calm wall, plinth, bands, a pilaster at the front corner =================
    for S, vorn in ((R, -1), (L, 1)):
        S.q(-T / 2, T / 2, 0, 0.6, -0.03, 0.12, LILAD, 0.05)
        S.q(-T / 2, T / 2, 6.1, 6.35, -0.03, 0.14, W.STEIN, 0.05)
        S.q(-T / 2, T / 2, 14.75, 14.95, -0.03, 0.12, W.STEIN, 0.05)
        xv = vorn * (T / 2 - 0.5)
        S.q(xv - 0.5, xv + 0.5, 0.6, H, -0.03, 0.12, W.STEIN, 0.06)
        if S is L:                                                          # two tall blind panels with a star
            for x in (-1.6, 1.6):
                S.q(x - 1.1, x + 1.1, 7.0, 13.6, -0.03, 0.05, mat('putz', 'e9c3a0'))
                A.stern(S, x, 12.4, 0.05, 0.1, 0.32, G, fase=0.0)
        Hs.fenster_leicht(S, vorn * 3.3, 7.6, 1.0, 1.8)
        Hs.fenster_leicht(S, vorn * 3.3, 11.0, 1.0, 1.8)
    # painted advert on the right side wall (seen from the street corner)
    R.q(-2.5, 3.9, 6.9, 13.7, -0.03, 0.04, W.STEIN)
    R.q(-2.3, 3.7, 7.1, 13.5, 0.04, 0.06, LILA)
    A.stern(R, 0.7, 11.6, 0.06, 0.1, 1.15, G, fase=0.0)
    A.text(R, 'NOW', 0.7, 9.0, 0.08, 1.35, mat('matt', 'fff1d0'), 0.03)
    A.text(R, 'SHOWING', 0.7, 7.65, 0.08, 1.0, mat('matt', 'fff1d0'), 0.03)
    L.tuer(-2.4, 1.5, 2.3, LILAD, 0.0, 1)
    A.laterne(L, -2.4, 3.45, 0.45, BIRNE, 0.9)
    # ================= rear: stage door and a loading door =================
    Hk.loch(-4.2, -1.6, 0.0, 3.6)
    Hk.q(-4.2, -1.6, 0.0, 3.6, -0.3, -0.26, W.ZINK)
    for k in range(8):
        Hk.q(-4.15, -1.65, 0.12 + k * 0.43, 0.38 + k * 0.43, -0.27, -0.22, mat('metall', '87919a'))
    Hk.q(-4.4, -1.4, 3.6, 4.0, -0.03, 0.25, W.STEIN, 0.05)
    Hk.tuer(2.6, 1.2, 2.3, W.DUNKEL, 0.0, 1)
    A.laterne(Hk, 2.6, 3.3, 0.4, BIRNE, 0.8)
    for x in (-2.9, 2.6):
        Hs.fenster_leicht(Hk, x, 8.0, 1.2, 1.6, sims=False)
        Hs.fenster_leicht(Hk, x, 11.4, 1.2, 1.6, sims=False)

    # ================= roof: coping, fly tower over the stage, one air handler =================
    extra = []
    A.deckel(extra, B, T, H, W.STEIN, W.DACH)
    extra.append(A.rd(quader('t', (7.6, 4.6, 3.0), (0, T / 2 - 2.6, H + 1.6), mat('putz', 'e6bf9c')), 0.08))
    extra.append(A.rd(quader('t', (7.9, 4.9, 0.25), (0, T / 2 - 2.6, H + 3.2), W.STEIN), 0.06))
    extra.append(A.rd(quader('t', (1.6, 1.2, 1.0), (3.2, -1.2, H + 0.75), mat('metall', 'c9ccd0')), 0.08))
    extra.append(zylinder('t', 0.38, 0.05, (3.2, -1.2, H + 1.27), W.DUNKEL, 16))
    return Hs.fertigbau(KEY, B, T, H, WAND, [V, Hk, R, L], extra)


if __name__ == '__main__':
    A.los(KEY, baue, B, T, H, mitte=(0, -1.0, 8.9), weite=12.8, richtung=(0.85, -1.4, 0.3), brenn=40)
