"""CENTRAL STATION (zentralstation) -> modelle/bau_zentralstation.glb, root 'zentralstation'.

Call:  python3 bau_zentralstation.py [+bild]
Railway station front, lot 17.95 x 13.89 m, eaves 19.5 m (collision 21 m). Brick and cream stone. Between two towers with
belfries and slate pyramid caps sits the grand arched window with its iron grid; above it the round gable with the big
clock. Three arched doors under a long glass-and-iron canopy with globe lamps, the gold lettering on the stone frieze,
a rail roundel on the right tower, a glazed train-shed roof behind the gable (the elevated railway stops here).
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
B, T, HOEHE = 17.95, 13.89, 21.0
ZE, ZS = 19.5, 4.8               # main eaves, top of the stone ground floor
TX0, TT = 5.6, 4.05              # towers: from |x| = 5.6 to the edge, depth 4.05 (0.45 of it in front of the facade)
TV, ZT, ZB = 0.45, 21.6, 24.4    # tower jut, belfry foot, belfry top


def farben():
    global EISEN, TUERF, SCHIEFER, ROTR, BLAU
    H.farben(ZIEGEL=('ziegel', 'b0563c'), STEIN=('stein', 'eadcb8'), GOLD=('gold', 'c89a50'), DACH=('dach', '4a5160'), GRUEN=('lack', '24453c'))
    EISEN, TUERF, SCHIEFER = mat('lack', '24453c'), mat('lack', '2f5a44'), mat('dach', '35505a')
    ROTR, BLAU = mat('lack', 'c8362a'), mat('lack', '2a4a8a')


def ecksteine(S, x, z0, z1, rechts):
    """Quoins: alternating long and short stone blocks on a corner (cheap: tiny bevel)."""
    z, k = z0, 0
    while z < z1 - 0.3:
        h = min(0.9, z1 - z); l = 0.75 if k % 2 == 0 else 0.45
        x0 = x - l if rechts else x
        S.q(x0, x0 + l, z + 0.02, z + h - 0.02, -0.03, 0.09, W.STEIN, 0.04)
        z += h; k += 1


def bogenfenster(S, xc, z0, b, h, rund, hell=None):
    """Narrow arched tower window: reveal, glass, stone arch band and sill."""
    zk = z0 + h - rund
    S.lochform(W.bogen(xc, z0, b, zk, rund, 12))
    an = W.rnd.random() < 0.4 if hell is None else hell
    S.prisma(W.bogen(xc, z0, b, zk, rund, 12), -0.22, -0.2, W.LICHT if an else W.GLAS)
    S.q(xc - 0.03, xc + 0.03, z0, zk + rund, -0.2, -0.14, EISEN)
    S.prisma(W.ring(xc, zk, b / 2, rund, 0.26, 12), -0.03, 0.1, W.STEIN, 0.04)
    S.q(xc - b / 2 - 0.16, xc + b / 2 + 0.16, z0 - 0.22, z0, -0.03, 0.16, W.STEIN, 0.04)


def tuerbogen(S, xc, b, zk, sti):
    """Arched glazed double door in a fat stone arch with keystone."""
    S.lochform(W.bogen(xc, -0.5, b, zk, sti, 16))
    S.prisma(W.bogen(xc, 0.0, b, zk, sti, 16), -0.36, -0.34, W.LICHT)
    for x in (xc - b / 2, xc - 0.06, xc + b / 2 - 0.12):
        S.q(x, x + 0.12, 0, zk, -0.34, -0.2, TUERF)
    for z in (0.0, 0.9, zk - 0.12):
        S.q(xc - b / 2, xc + b / 2, z, z + 0.12, -0.34, -0.2, TUERF)
    for th in (PI / 4, PI / 2, 3 * PI / 4):
        H.strebe(S, xc, zk, xc + b / 2 * math.cos(th), zk + sti * math.sin(th), 0.07, -0.34, -0.24, TUERF)
    S.zyl(xc - 0.25, 1.4, -0.18, 0.04, 0.6, W.MESSING, 'z', 8); S.zyl(xc + 0.25, 1.4, -0.18, 0.04, 0.6, W.MESSING, 'z', 8)
    S.prisma(W.ring(xc, zk, b / 2, sti, 0.36, 16), -0.03, 0.18, W.STEIN, 0.05)
    S.prisma([(xc - 0.26, zk + sti - 0.08), (xc + 0.26, zk + sti - 0.08), (xc + 0.36, zk + sti + 0.55), (xc - 0.36, zk + sti + 0.55)], -0.03, 0.3, W.STEIN, 0.05)


def turm(t, sch, xc):
    """One tower: stone ground floor with door, quoins, narrow windows, string courses, belfry, slate pyramid, finial."""
    yc = -T / 2 - TV + TT / 2; hb = (B / 2 - TX0) / 2
    for k in range(4):
        tief = TT / 2 if k % 2 == 0 else hb
        S = W.Seite(k * PI / 2, (xc, yc), tief)
        L = 2 * hb if k % 2 == 0 else TT
        innen = (k == 1 and xc < 0) or (k == 3 and xc > 0)
        z_ab = ZE - 0.3 if (k == 2 or innen) else 0.0                       # what stands free of the hall
        if z_ab == 0.0:
            S.q(-L / 2 - 0.02, L / 2 + 0.02, 0, 0.8, -0.03, 0.2, W.STEIN, 0.05)
            S.q(-L / 2 - 0.05, L / 2 + 0.05, ZS - 0.1, ZS + 0.2, -0.03, 0.26, W.STEIN, 0.05)
            for z in (10.4, 14.8):
                S.q(-L / 2 - 0.03, L / 2 + 0.03, z, z + 0.24, -0.03, 0.16, W.STEIN, 0.04)
            for s in (-1, 1):
                ecksteine(S, s * L / 2, ZS + 0.2, ZE - 0.3, s > 0)
            if k == 0:
                tuerbogen(S, 0, 1.6, 2.6, 0.5)
                for z0, h in ((7.0, 2.6), (11.4, 2.6), (15.6, 2.4)):
                    bogenfenster(S, 0, z0, 1.15, h, 0.575)
            else:
                for z0, h in ((7.0, 2.6), (11.4, 2.6), (15.6, 2.4)):
                    bogenfenster(S, 0, z0, 1.0, h, 0.5)
        S.q(-L / 2 - 0.08, L / 2 + 0.08, ZE - 0.55, ZE + 0.05, -0.03, 0.3, W.STEIN, 0.05)
        for s in (-1, 1):
            ecksteine(S, s * L / 2, ZE + 0.05, ZT, s > 0)
        # belfry: arched louvred opening, stone band, cornice
        S.lochform(W.bogen(0, ZT + 0.25, 1.5, ZB - 1.15, 0.75, 12))
        S.q(-0.8, 0.8, ZT + 0.2, ZB - 0.3, -0.62, -0.55, mat('matt', '1c1f26'))
        for i in range(4):
            o = quader('t', (1.5, 0.34, 0.08), (0, 0.32, ZT + 0.55 + i * 0.48), W.DUNKEL, 0, (math.radians(-35), 0, 0)); S.teile.append(o)
        S.prisma(W.ring(0, ZB - 1.15, 0.75, 0.75, 0.28, 12), -0.03, 0.14, W.STEIN, 0.04)
        S.q(-0.95, 0.95, ZT, ZT + 0.28, -0.03, 0.24, W.STEIN, 0.04, schief=0.4)
        S.gesims(L, ZB, False)
        S.fertig(); t += S.teile; sch += S.schnitte
    # slate pyramid with a little round dormer, gold finial
    x0, x1 = xc - hb - 0.35, xc + hb + 0.35; y0, y1 = yc - TT / 2 - 0.35, yc + TT / 2 + 0.35
    v = [(x0, y0, ZB + 0.7), (x1, y0, ZB + 0.7), (x1, y1, ZB + 0.7), (x0, y1, ZB + 0.7), (xc, yc, ZB + 4.6)]
    me = bpy.data.meshes.new('t'); me.from_pydata(v, [], [(3, 2, 1, 0), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]); me.materials.append(SCHIEFER)
    o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o); H.st(t, o, 0.06)
    D = W.Seite(0, (xc, y0 + 0.9), 0)
    D.q(-0.45, 0.45, ZB + 0.9, ZB + 1.8, 0.0, 0.9, W.STEIN, 0.04)
    D.zyl(0, ZB + 1.35, 0.9, 0.28, 0.06, W.GLAS, 'a', 12)
    D.prisma([(-0.6, ZB + 1.75), (0.6, ZB + 1.75), (0, ZB + 2.35)], -0.2, 1.0, SCHIEFER, 0.04)
    D.fertig(); t += D.teile
    H.st(t, zylinder('t', 0.22, 0.4, (xc, yc, ZB + 4.6), W.GOLD, 10), 0.04)
    H.st(t, zylinder('t', 0.16, 1.6, (xc, yc, ZB + 5.5), W.GOLD, 10, 'z', 0.02), 0.02)
    t.append(kugel('t', 0.2, (xc, yc, ZB + 5.0), W.GOLD))


def baue():
    farben(); W.rnd.seed(59); H.LAMPEN.clear()
    V, Hn, R, L = H.seiten(B, T)
    extra = []
    t = extra
    tl = TX0 - 0.0

    # ================= street front, central block =================
    for x0, x1 in ((-tl, -4.35), (-2.05, -1.15), (1.15, 2.05), (4.35, tl)):
        V.q(x0, x1, 0, 0.8, 0.1, 0.3, W.STEIN, 0.05)
    for x in (-3.2, 0.0, 3.2):
        tuerbogen(V, x, 2.1, 3.1, 0.7)
    for x in (-4.85, -1.6, 1.6, 4.85):                                                   # rusticated piers between the doors
        for k in range(6):
            V.q(x - 0.42, x + 0.42, 0.85 + k * 0.6, 1.4 + k * 0.6, 0.1, 0.2, W.STEIN, 0.04)
    # canopy: glass roof on iron, saw-tooth valance, struts, globe lamps
    zc, tf = 4.45, 1.45
    V.q(-5.35, 5.35, zc + 0.12, zc + 0.18, 0.12, tf - 0.06, W.GLAS)
    V.q(-5.45, 5.45, zc - 0.05, zc + 0.35, tf - 0.14, tf, EISEN, 0.03)
    V.q(-5.45, 5.45, zc + 0.3, zc + 0.38, tf - 0.16, tf + 0.02, W.GOLD, 0.02)
    for x in [-5.35 + 10.7 * k / 8 for k in range(9)]:
        V.q(x - 0.06, x + 0.06, zc, zc + 0.15, 0.12, tf - 0.1, EISEN)
    zz = []
    for k in range(22):
        x = -5.4 + 10.8 * k / 21
        zz.append((x, zc - 0.05) if k % 2 == 0 else (x, zc - 0.32))
    V.prisma(zz + [(5.4, zc - 0.02), (-5.4, zc - 0.02)][::-1][::-1], tf - 0.11, tf - 0.07, EISEN)
    for x in (-4.85, -1.6, 1.6, 4.85):
        o = quader('t', (0.1, 0.1, 1.6), (x, -0.62, zc - 0.55), EISEN, 0, (math.radians(62), 0, 0)); V.teile.append(o)
        V.zyl(x, zc - 0.3, 0.85, 0.02, 0.5, EISEN, 'z', 6)
        V.zyl(x, zc - 0.58, 0.85, 0.12, 0.1, W.GOLD, 'z', 10)
        V.kugel(x, zc - 0.84, 0.85, 0.23, mat('leucht', 'fff0c8'))
        H.lampe_bei(V.M @ Vector((x, -0.85, zc - 0.84)))
    # name frieze
    V.q(-tl, tl, ZS, 6.1, -0.03, 0.12, W.STEIN, 0.05)
    V.q(-tl - 0.05, tl + 0.05, 6.05, 6.35, -0.03, 0.28, W.STEIN, 0.05)
    V.text('CENTRAL STATION', 0, 5.1, 0.12, 0.8, W.GOLD, 0.07)
    # the grand arched window
    zk, rr = 12.9, 4.0
    V.lochform(W.bogen(0, 6.6, 2 * rr, zk, rr, 28))
    V.prisma(W.bogen(0, 6.6, 2 * rr, zk, rr, 28), -0.3, -0.28, W.GLAS)
    for x in (-2.67, -1.33, 0, 1.33, 2.67):
        V.q(x - 0.06, x + 0.06, 6.6, zk + math.sqrt(rr * rr - x * x) - 0.05, -0.28, -0.16, EISEN)
    for z in (8.7, 10.8):
        V.q(-rr, rr, z - 0.05, z + 0.05, -0.28, -0.16, EISEN)
    V.q(-rr, rr, zk - 0.1, zk + 0.1, -0.29, -0.14, EISEN)
    V.prisma(W.ring(0, zk, 1.3, 1.3, 0.14, 16), -0.29, -0.14, EISEN)
    V.prisma(W.bogenlinie(0, zk, 1.3, 1.3, 16), -0.28, -0.26, W.LICHT)
    for k in range(1, 6):
        th = k * PI / 6
        H.strebe(V, 1.42 * math.cos(th), zk + 1.42 * math.sin(th), (rr - 0.05) * math.cos(th), zk + (rr - 0.05) * math.sin(th), 0.11, -0.28, -0.16, EISEN)
    for (i, j) in ((0, 0), (4, 1), (2, 2)):
        x0 = -rr + 0.08 + i * 1.33; z0 = 6.65 + j * 2.1
        V.q(x0 + 0.05, x0 + 1.17, z0 + 0.05, z0 + 1.95, -0.275, -0.27, W.LICHT)
    V.q(-rr - 0.3, rr + 0.3, 6.3, 6.6, -0.03, 0.3, W.STEIN, 0.05)
    V.prisma(W.ring(0, zk, rr, rr, 0.62, 28), -0.03, 0.22, W.STEIN, 0.05)
    V.prisma([(-0.42, zk + rr + 0.45), (0.42, zk + rr + 0.45), (0.58, zk + rr + 1.35), (-0.58, zk + rr + 1.35)], -0.03, 0.4, W.STEIN, 0.06)
    for x in (-rr - 0.35, rr + 0.35):
        V.q(x - 0.45, x + 0.45, zk - 0.45, zk + 0.05, -0.03, 0.3, W.STEIN, 0.05, schief=0.8)
    # cornice, the round gable with the big clock
    V.q(-tl, tl, ZE - 1.1, ZE - 0.6, -0.03, 0.22, W.STEIN, 0.05)
    V.q(-tl, tl, ZE - 0.6, ZE - 0.1, -0.03, 0.45, W.STEIN, 0.06)
    rg, zg = 2.5, ZE + 0.85
    V.prisma([(-tl, ZE - 0.2), (tl, ZE - 0.2), (tl, zg), (rg, zg)] + W.bogenlinie(0, zg, rg, rg, 20) + [(-rg, zg), (-tl, zg)], -0.7, 0.05, W.ZIEGEL)
    V.prisma(W.ring(0, zg, rg, rg, 0.3, 20), -0.75, 0.2, W.STEIN, 0.05)
    for s in (-1, 1):
        V.q(s * (rg + 1.55) - 1.6, s * (rg + 1.55) + 1.6, zg - 0.05, zg + 0.25, -0.75, 0.2, W.STEIN, 0.05)
    zu = zg + 0.35
    V.zyl(0, zu, 0.06, 1.95, 0.12, W.STEIN, 'a', 28, fase=0.04)
    H.uhr(V, 0, zu, 0.06, 1.45, rand=W.GOLD)
    V.q(-0.3, 0.3, zg + rg + 0.2, zg + rg + 0.55, -0.45, 0.0, W.STEIN, 0.04)
    V.kugel(0, zg + rg + 0.8, -0.22, 0.28, W.GOLD)

    # ================= towers =================
    sch = []
    for xc in (-(TX0 + B / 2) / 2, (TX0 + B / 2) / 2):
        turm(t, sch, xc)
    # rail roundel on the right tower
    RT = W.Seite(0, ((TX0 + B / 2) / 2, 0), T / 2 + TV)
    RT.zyl(0, 5.9, 0.08, 0.66, 0.1, ROTR, 'a', 24, fase=0.03)
    RT.zyl(0, 5.9, 0.14, 0.44, 0.04, mat('matt', 'f4ecda'), 'a', 24)
    RT.q(-0.95, 0.95, 5.68, 6.12, 0.08, 0.22, BLAU, 0.03)
    RT.text('TRAINS', 0, 5.77, 0.22, 0.3, mat('matt', 'f4ecda'), 0.02)
    RT.fertig(); t += RT.teile

    # ================= sides (behind the towers) and rear =================
    yl0 = -T / 2 + TT - TV                                               # side wall starts behind the tower
    for S, hell in ((R, 0.25), (L, 0.1)):
        F = W.Seite(S is R and PI / 2 or -PI / 2, (0, (yl0 + T / 2) / 2 * (1 if S is R else 1)), B / 2)
        Lf = T / 2 - yl0
        sgn = 1 if S is R else -1
        xs = [sgn * c for c in (-Lf / 3, 0, Lf / 3)]
        F.q(-Lf / 2, Lf / 2, 0, 0.8, -0.03, 0.2, W.STEIN, 0.05)
        F.q(-Lf / 2, Lf / 2, ZS - 0.1, ZS + 0.2, -0.03, 0.26, W.STEIN, 0.05)
        for x in xs:
            if S is R:
                H.hallenfenster(F, x, 6.6, 2.1, 9.4, 1.05, EISEN, W.STEIN, hell)
            else:
                Hs.fenster_leicht(F, x, 6.6, 2.1, 9.4, rahmen=EISEN)
            if x == 0:
                tuerbogen(F, x, 1.7, 2.7, 0.55)
            else:
                bogenfenster(F, x, 1.3, 1.5, 2.6, 0.75, True)
        F.q(-Lf / 2, Lf / 2, ZE - 1.1, ZE - 0.6, -0.03, 0.22, W.STEIN, 0.05)
        F.q(-Lf / 2, Lf / 2, ZE - 0.6, ZE - 0.1, -0.03, 0.45, W.STEIN, 0.06)
        F.fertig(); t += F.teile; sch += F.schnitte
    H.wandlampe(R, 2.6, 3.3, 1.2)
    Hn.q(-B / 2, B / 2, 0, 0.8, -0.03, 0.2, W.STEIN, 0.05)
    Hn.q(-B / 2, B / 2, ZE - 0.6, ZE - 0.1, -0.03, 0.3, W.STEIN, 0.05)
    for x in (-5.6, 0, 5.6):
        Hs.fenster_leicht(Hn, x, 7.0, 1.8, 7.5, rahmen=EISEN)
    Hn.tuer(0, 1.6, 2.6, TUERF, 0.6, 1); H.wandlampe(Hn, 1.6, 3.6, 1.2)
    for x in (-5.6, 5.6):
        Hs.fenster_leicht(Hn, x, 1.4, 1.6, 2.4, rahmen=EISEN)

    # ================= roof: glazed train shed behind the gable, parapet =================
    ys0, ys1 = -T / 2 + 1.2, T / 2 - 0.8
    H.st(t, quader('t', (B - 0.4, T - 0.4, 0.1), (0, 0, ZE + 0.05), W.DACH))
    H.st(t, W.prisma('t', [(-4.6, ZE), (4.6, ZE), (0, ZE + 2.3)], ys0, ys1, W.GLAS), 0.0)
    for k in range(7):
        y = ys0 + (ys1 - ys0) * k / 6
        H.st(t, W.prisma('t', [(-4.7, ZE), (-4.4, ZE), (0, ZE + 2.2), (4.4, ZE), (4.7, ZE), (0, ZE + 2.45)], y - 0.07, y + 0.07, EISEN))
    H.st(t, quader('t', (0.3, ys1 - ys0 + 0.2, 0.25), (0, (ys0 + ys1) / 2, ZE + 2.38), EISEN), 0.03)
    for (sx, sy, x, y) in ((B, 0.5, 0, T / 2 - 0.25), (0.5, T - TT, B / 2 - 0.25, (yl0 + T / 2) / 2), (0.5, T - TT, -B / 2 + 0.25, (yl0 + T / 2) / 2)):
        H.st(t, quader('t', (sx, sy, 0.5), (x, y, ZE + 0.2), W.STEIN), 0.05)

    hb = (B / 2 - TX0) / 2
    koerper = [quader('halle', (2 * TX0, T, ZE), (0, 0, ZE / 2), W.ZIEGEL),     # no coplanar overlaps with the towers
               quader('erdgeschoss', (2 * TX0, 0.14, ZS), (0, -T / 2 - 0.05, ZS / 2), W.STEIN)]
    for s in (-1, 1):
        xc = s * (TX0 + hb)
        koerper.append(quader('turm', (2 * hb, TT, ZB), (xc, -T / 2 - TV + TT / 2, ZB / 2), W.ZIEGEL))
        koerper.append(quader('fluegel', (2 * hb, T / 2 - yl0, ZE), (xc, (yl0 + T / 2) / 2, ZE / 2), W.ZIEGEL))
        koerper.append(quader('turmfuss', (2 * hb + 0.1, 0.14, ZS), (xc, -T / 2 - TV - 0.05, ZS / 2), W.STEIN))
    return H.fertig('zentralstation', [V, Hn, R, L], koerper, extra, sch)


if __name__ == '__main__':
    H.start('zentralstation', baue, B, T, HOEHE, weite=25, blick=(0.8, -1.0, 0.22), brenn=50, mz=15.0)
