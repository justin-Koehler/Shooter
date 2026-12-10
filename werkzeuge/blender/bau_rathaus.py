"""CITY HALL (rathaus) -> modelle/bau_rathaus.glb

Call:  python3 werkzeuge/blender/bau_rathaus.py [+bild]

Civic building on a 17.83 x 13.40 m lot, eave 17 m. Sandstone body, ivory trim, gold and a copper dome.
The loud part is the middle: a wide flight of steps, four fat columns in front of a recessed loggia with three doors,
gold CITY HALL on the entablature, a pediment with the city seal; above the roof a drum with a big glowing clock
and a copper dome with a gold lantern. Wings stay calm: arched windows, balconies, quoins, a balustrade, two flags.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bau_hilfe_a as A
from bau_hilfe_a import W, Hs, mat, quader, zylinder, kugel, prisma, PI

KEY = 'rathaus'
B, T, H = 17.83, 13.40, 17.0
ZK = 15.4                       # top of the body (cornice); the balustrade reaches H


def uhr(S, z, a, r, G, D):
    """Clock: gold ring, glowing dial, twelve gold marks, two dark hands, gold hub."""
    S.zyl(0, z, a + 0.05, r + 0.14, 0.12, G, 'a', 32, fase=0.04)
    S.zyl(0, z, a + 0.12, r, 0.06, mat('leucht', 'fff4d6'), 'a', 32, fase=0.01)
    for k in range(12):
        w = k * PI / 6
        l = 0.26 if k % 3 == 0 else 0.14
        o = quader('t', (0.07 if k % 3 else 0.11, 0.04, l), (r * 0.8 * math.sin(w), -(a + 0.17), z + r * 0.8 * math.cos(w)), G, 0, (0, w, 0)); S.teile.append(o)
    for w, l, d in ((math.radians(305), r * 0.55, 0.11), (math.radians(60), r * 0.8, 0.07)):
        o = quader('t', (d, 0.04, l), (l / 2 * math.sin(w), -(a + 0.2), z + l / 2 * math.cos(w)), D, 0, (0, w, 0)); S.teile.append(o)
    S.zyl(0, z, a + 0.22, 0.09, 0.06, G, 'a', 12, fase=0.01)


def baue():
    WAND = mat('stein', 'ddbf8c')
    W.STEIN = mat('stein', 'f6eedb')
    SOCKEL = mat('stein', 'c4ae86')
    G = mat('gold', 'e0b23c')
    W.GOLD = G
    HOLZ = mat('lack', '6e3b22')
    BLAU = mat('lack', '2b4c8c')
    BIRNE = mat('leucht', 'ffe2a8')
    V, Hk, R, L = Hs.seiten(B, T)

    # ================= street front: steps, loggia with four columns, pediment =================
    for k in range(5):
        V.q(-5.3, 5.3, k * 0.22, (k + 1) * 0.22, -0.03, 1.5 - k * 0.3, W.STEIN, 0.05, schief=0.15)
    for s in (-1, 1):                                                          # stair cheeks with lantern posts
        x = s * 5.75
        V.q(x - 0.45, x + 0.45, 0, 1.45, -0.03, 1.5, SOCKEL, 0.07, schief=0.4)
        V.q(x - 0.52, x + 0.52, 1.45, 1.62, -0.03, 1.57, W.STEIN, 0.05)
        V.zyl(x, 2.4, 0.78, 0.1, 1.6, W.DUNKEL, 'z', 10, fase=0.02)
        V.zyl(x, 1.75, 0.78, 0.2, 0.3, W.DUNKEL, 'z', 12, fase=0.04)
        A.laterne(V, x, 3.55, 0.78, BIRNE, 1.45, arm=False)
    A.nische(V, -4.4, 4.4, 1.1, 9.9, 1.6)
    V.q(-4.4, 4.4, 1.0, 1.14, -1.6, 0.05, SOCKEL)
    # back wall of the loggia: three doors, windows above, all on the wall (no cuts)
    for x, b, h, rund in ((0, 2.0, 3.6, 0.7), (-2.75, 1.35, 3.0, 0.5), (2.75, 1.35, 3.0, 0.5)):
        z0 = 1.14
        V.prisma(A.bogen(x, z0, b + 0.5, z0 + h - rund + 0.1, rund + 0.25), -1.6, -1.5, W.STEIN, 0.03)
        V.prisma(A.bogen(x, z0, b, z0 + h - rund, rund), -1.5, -1.44, HOLZ, 0.02)
        V.q(x - 0.03, x + 0.03, z0 + 0.1, z0 + h - rund, -1.44, -1.4, mat('lack', '4f2a18'))
        for xx in (x - b / 4, x + b / 4):
            V.q(xx - b / 6, xx + b / 6, z0 + 0.4, z0 + 1.3, -1.44, -1.41, mat('lack', '5a3019'), 0.02)
            V.q(xx - b / 6, xx + b / 6, z0 + 1.6, z0 + h - rund - 0.3, -1.44, -1.41, mat('lack', '5a3019'), 0.02)
        V.kugel(x + 0.18, z0 + 1.45, -1.36, 0.07, W.MESSING); V.kugel(x - 0.18, z0 + 1.45, -1.36, 0.07, W.MESSING)
        zf = z0 + h + 0.9                                                      # window above each door
        V.q(x - b / 2 - 0.15, x + b / 2 + 0.15, zf - 0.15, zf + 2.6 - (0.6 if x else 0), -1.6, -1.52, W.STEIN, 0.02)
        V.q(x - b / 2, x + b / 2, zf, zf + 2.45 - (0.6 if x else 0), -1.52, -1.49, W.LICHT if x == 0 else W.GLAS)
        V.q(x - 0.03, x + 0.03, zf, zf + 2.45 - (0.6 if x else 0), -1.49, -1.45, W.STEIN)
    for x in (-2.2, 2.2):                                                     # pendant lanterns
        V.q(x - 0.03, x + 0.03, 8.75, 9.9, -0.85, -0.79, W.DUNKEL)
        A.laterne(V, x, 8.25, -0.82, BIRNE, 1.1, arm=False)
    for x in (-3.3, -1.1, 1.1, 3.3):
        A.saeule(V, x, 1.1, 9.25, 0.05, 0.44, W.STEIN, ecken=16)
    V.q(-5.0, 5.0, 9.25, 10.5, -0.03, 0.62, W.STEIN, 0.07)                       # entablature with the name
    A.text(V, 'CITY HALL', 0, 9.47, 0.62, 1.02, G, 0.06, 'serif')
    V.q(-5.3, 5.3, 10.5, 10.8, -0.03, 0.86, W.STEIN, 0.07)
    V.prisma([(-4.9, 10.8), (4.9, 10.8), (0, 13.15)], -0.03, 0.5, W.STEIN, 0.04)  # tympanum
    for s in (-1, 1):                                                          # raking cornices
        V.prisma([(s * 5.45, 10.75), (s * 4.55, 10.75), (0, 12.95), (0, 13.6)][::s], 0.45, 0.85, W.STEIN, 0.06)
    V.zyl(0, 11.75, 0.5, 0.82, 0.12, G, 'a', 28, fase=0.04)                       # city seal
    V.zyl(0, 11.75, 0.58, 0.66, 0.08, BLAU, 'a', 28, fase=0.02)
    A.stern(V, 0, 11.75, 0.62, 0.7, 0.48, G, fase=0.0)
    for x, z in ((0, 13.75), (-5.25, 11.05), (5.25, 11.05)):                   # acroteria
        V.q(x - 0.28, x + 0.28, z - 0.2, z + 0.15, 0.2, 0.75, W.STEIN, 0.05)
        V.kugel(x, z + 0.42, 0.48, 0.27, G)
    for s in (-1, 1):                                                          # giant pilasters beside the loggia
        V.q(s * 4.45 - 0.32, s * 4.45 + 0.32, 1.1, 9.25, -0.03, 0.22, W.STEIN, 0.06)

    # ================= wings =================
    for s in (-1, 1):
        x = s * 6.75
        V.fenster(x, 1.75, 1.8, 2.9, rund=0.6, an=True, rollo=False)
        V.fenster(x, 6.75, 1.8, 3.3, rund=0.0, rollo=False)
        V.prisma([(x - 1.35, 10.5), (x + 1.35, 10.5), (x, 11.12)], -0.03, 0.3, W.STEIN, 0.05)     # pediment hood
        Hs.balkon(V, x, 6.55, 2.6)
        V.fenster(x, 11.8, 1.6, 2.2, rund=0.0, rollo=False, schmuck=False)
        A.laterne(V, s * 4.95, 4.2, 0.45, BIRNE, 0.95)
    V.q(-B / 2, B / 2, 0, 0.9, -0.03, 0.14, SOCKEL, 0.06)
    for s in (-1, 1):
        V.q(min(s * 5.3, s * B / 2), max(s * 5.3, s * B / 2), 5.5, 5.95, -0.03, 0.22, W.STEIN, 0.06)
    V.q(-B / 2, B / 2, 11.15, 11.4, -0.03, 0.12, W.STEIN, 0.05)
    V.pfeiler(B, 0.9, 14.6, 0.85)
    V.gesims(B, 14.6)

    # ================= sides =================
    for S in (R, L):
        for x in (-4.0, 0.0, 4.0):
            Hs.fenster_leicht(S, x, 1.8, 1.4, 2.4)
            Hs.fenster_leicht(S, x, 6.8, 1.5, 3.0)
            Hs.fenster_leicht(S, x, 11.8, 1.4, 2.2)
        S.q(-T / 2, T / 2, 0, 0.9, -0.03, 0.12, SOCKEL, 0.05)
        S.q(-T / 2, T / 2, 5.5, 5.95, -0.03, 0.18, W.STEIN, 0.05)
        S.q(-T / 2, T / 2, 11.15, 11.4, -0.03, 0.1, W.STEIN, 0.04)
        S.gesims(T, 14.6, konsolen=False)
    # ================= rear =================
    for x in (-6.0, -2.0, 2.0, 6.0):
        for z in (1.8, 6.8, 11.8):
            Hs.fenster_leicht(Hk, x, z, 1.4, 2.4, sims=False)
    Hk.q(-B / 2, B / 2, 0, 0.9, -0.03, 0.1, SOCKEL)
    Hk.gesims(B, 14.6, konsolen=False)

    # ================= roof: balustrade at the front, parapet elsewhere, flags, drum with clock, copper dome =========
    extra = []
    extra.append(quader('t', (B - 0.6, T - 0.6, 0.1), (0, 0, ZK + 0.05), W.DACH))
    yb = -T / 2 + 0.3
    for x0, x1 in ((-B / 2, B / 2),):
        extra.append(A.rd(quader('t', (x1 - x0, 0.6, 0.3), ((x0 + x1) / 2, yb, ZK + 0.15), W.STEIN), 0.06))
        extra.append(A.rd(quader('t', (x1 - x0 + 0.1, 0.7, 0.26), ((x0 + x1) / 2, yb, H - 0.13), W.STEIN), 0.06))
    n = 34
    for i in range(n):
        x = -B / 2 + 0.75 + (B - 1.5) * (i + 0.5) / n
        if min(abs(abs(x) - 4.45), abs(abs(x) - (B / 2 - 0.42))) < 0.5:
            continue
        prof = [(0, 0), (0.12, 0), (0.09, 0.16), (0.17, 0.5), (0.09, 0.84), (0.12, 1.0), (0, 1.0)]
        extra.append(A.dreh('t', [(r, z * (H - 0.26 - ZK - 0.3)) for r, z in prof], (x, yb, ZK + 0.3), W.STEIN, 6))
    for x in (-B / 2 + 0.42, -4.45, 4.45, B / 2 - 0.42):                     # pedestals with gold balls
        extra.append(A.rd(quader('t', (0.75, 0.75, H - ZK + 0.1), (x, yb, (ZK + H) / 2 + 0.05), W.STEIN), 0.06))
        extra.append(kugel('t', 0.28, (x, yb, H + 0.36), G, 1 if not A.BILD else 2))
    for (x0, y0, x1, y1) in ((-B / 2, -T / 2 + 0.6, -B / 2 + 0.5, T / 2), (B / 2 - 0.5, -T / 2 + 0.6, B / 2, T / 2), (-B / 2, T / 2 - 0.5, B / 2, T / 2)):
        extra.append(A.rd(quader('t', (x1 - x0, y1 - y0, 0.95), ((x0 + x1) / 2, (y0 + y1) / 2, ZK + 0.47), W.STEIN), 0.05))
    for s in (-1, 1):                                                          # flags on the front corners
        A.mast(extra, s * (B / 2 - 0.42), yb, H + 0.6, 5.6, 0.08)
        A.fahne(extra, s * (B / 2 - 0.42), yb, H + 6.0, 2.6, 1.7, [('2b4c8c', 1), ('e0b23c', 1), ('2b4c8c', 1)], -s)
    # drum, clock aedicule, dome, lantern
    dy, rt = -0.4, 3.0
    zt = ZK + 0.1
    extra.append(A.dreh('t', [(0, 0), (rt + 0.25, 0), (rt + 0.25, 0.5), (rt, 0.55), (rt, 3.0), (rt + 0.25, 3.05), (rt + 0.3, 3.4), (0, 3.4)], (0, dy, zt), W.STEIN, 24))
    for k in range(8):
        w = (k + 0.5) * PI / 4
        if abs(math.sin(w) + 1) < 0.3:
            continue
        extra.append(A.rd(quader('t', (0.42, 0.3, 2.5), ((rt + 0.08) * math.cos(w), dy + (rt + 0.08) * math.sin(w), zt + 1.8), W.STEIN, 0, (0, 0, w + PI / 2)), 0.05))
        if k % 2 == 0:
            extra.append(quader('t', (0.7, 0.1, 1.5), ((rt + 0.01) * math.cos(w + PI / 8), dy + (rt + 0.01) * math.sin(w + PI / 8), zt + 1.75), W.LICHT, 0, (0, 0, w + PI / 8 + PI / 2)))
    U = A.Seite(0, (0, dy), rt)
    U.q(-1.55, 1.55, zt, zt + 3.9, -0.8, 0.45, W.STEIN, 0.07)
    U.q(-1.75, 1.75, zt + 3.9, zt + 4.15, -0.9, 0.6, W.STEIN, 0.06)
    U.prisma([(-1.75, zt + 4.15), (1.75, zt + 4.15), (0, zt + 5.0)], -0.85, 0.55, W.STEIN, 0.05)
    U.kugel(0, zt + 5.2, -0.1, 0.24, G)
    uhr(U, zt + 2.05, 0.45, 1.12, G, W.DUNKEL)
    U.fertig(); extra += U.teile
    zd = zt + 3.4
    kup = [(rt + 0.1, 0), (rt, 0.45), (rt - 0.15, 1.25), (rt - 0.5, 2.2), (rt - 1.1, 3.0), (rt - 1.85, 3.55), (0.6, 3.8)]
    extra.append(A.dreh('t', [(0, 0)] + kup + [(0, 3.85)], (0, dy, zd), A.mat('matt', '3fb39c'), 24))
    for k in range(8):                                                         # gold ribs on the dome
        w = k * PI / 4 + PI / 8
        pts = [(r + 0.03, z) for r, z in kup[1:]]
        for (r0, z0), (r1, z1) in zip(pts, pts[1:]):
            rm, zm = (r0 + r1) / 2 + 0.04, (z0 + z1) / 2
            l = math.hypot(r1 - r0, z1 - z0)
            o = quader('t', (0.14, 0.12, l + 0.05), (rm * math.cos(w), dy + rm * math.sin(w), zd + zm), G, 0, (0, math.atan2(r1 - r0, z1 - z0), 0))
            o.rotation_euler = (0, math.atan2(r1 - r0, z1 - z0), w); extra.append(o)
    zl = zd + 3.75
    extra.append(A.dreh('t', [(0, 0), (0.85, 0), (0.85, 0.2), (0, 0.2)], (0, dy, zl), W.STEIN, 16))
    extra.append(A.dreh('t', [(0, 0.2), (0.55, 0.2), (0.55, 1.4), (0, 1.4)], (0, dy, zl), BIRNE, 12))
    for k in range(6):
        w = k * PI / 3
        extra.append(quader('t', (0.14, 0.14, 1.2), (0.66 * math.cos(w), dy + 0.66 * math.sin(w), zl + 0.8), G))
    extra.append(A.dreh('t', [(0, 1.4), (0.9, 1.4), (0.9, 1.55), (0.55, 1.9), (0.2, 2.2), (0, 2.3)], (0, dy, zl), G, 16))
    extra.append(kugel('t', 0.22, (0, dy, zl + 2.5), G, 1 if not A.BILD else 2))
    extra.append(zylinder('t', 0.05, 1.0, (0, dy, zl + 3.1), G, 8, 'z', 0.01))
    A.merke(None, 0, dy - rt - 0.7, zt + 2.05)
    A.merke(None, 0, dy, zl + 0.8)
    return Hs.fertigbau(KEY, B, T, ZK, WAND, [V, Hk, R, L], extra)


if __name__ == '__main__':
    A.los(KEY, baue, B, T, H, mitte=(0, -1.0, 11.8), weite=17.2, richtung=(0.8, -1.4, 0.3), brenn=40)
