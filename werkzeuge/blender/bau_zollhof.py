"""CUSTOMS YARD (zollhof) -> modelle/bau_zollhof.glb, root 'zollhof'.

Call:  python3 bau_zollhof.py [+bild]
Harbour customs house, lot 11.2 x 11.0 m, eaves 14 m. Rusticated slate-grey stone ground floor, warm render above, a central
risalit: yard gate under a fat stone arch with a red-and-white boom barrier, the name band, the officer's balcony, a pediment
with the red customs seal. Slate mansard with dormers, a clock turret with copper cap and the harbour flag on top.
A giant rubber stamp hangs over the office door; stamped crates wait in front of the barred window.
"""
import os, sys, math
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import bpy
from mathutils import Vector
import bau_hilfe_b as H
import wache9 as W, haeuser as Hs
from gemeinsam import mat, quader, zylinder, kugel, fuege

PI = math.pi
B, T, HOEHE = 11.2, 11.0, 14.0
ZS, ZG, ZM, ZT = 4.7, 11.8, 12.52, 14.3     # stone floor top, cornice, mansard foot, mansard top
RX, RA = 2.4, 0.35                         # risalit half width, how far it stands out


def farben():
    global GRAU, PUTZ, BAND, TUER, ROT, WEISS, HOLZ, HOLZD, INNEN, TOR
    H.farben(STEIN=('stein', 'efe4cc'), DACH=('dach', '3e4a5a'), ROT=('lack', 'c83a2a'), GRUEN=('lack', '34557a'))
    GRAU, PUTZ, BAND = mat('stein', '8794a3'), mat('putz', 'e2b878'), mat('lack', '3d4f66')
    TUER, ROT, WEISS = mat('lack', '34557a'), mat('lack', 'd23a2a'), mat('lack', 'f4f1e8')
    HOLZ, HOLZD, INNEN, TOR = mat('matt', 'b8834a'), mat('matt', '7a5230'), mat('matt', '22252c'), mat('lack', '2f6a70')


def stumpf(x0, x1, y0, y1, ein, z0, z1, m):
    """Hip/mansard body: rectangle at z0, inset by ein at z1."""
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0 + ein, y0 + ein, z1), (x1 - ein, y0 + ein, z1), (x1 - ein, y1 - ein, z1), (x0 + ein, y1 - ein, z1)]
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me = bpy.data.meshes.new('t'); me.from_pydata(v, [], f); me.materials.append(m)
    o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o)
    return o


def rustika(S, x0, x1, z0=0.55, z1=ZS - 0.02):
    """Rusticated ground floor: fat stone courses with deep joints, the plinth below."""
    S.q(x0 - 0.04, x1 + 0.04, 0, 0.5, -0.03, 0.16, GRAU, 0.06)
    z = z0
    while z < z1 - 0.2:
        S.q(x0, x1, z, min(z + 0.5, z1), -0.03, 0.08, GRAU, 0.05)
        z += 0.6


def gitter(S, xc, z0, b, h):
    """Iron bars in front of a window."""
    for i in range(5):
        x = xc - b / 2 + 0.2 + (b - 0.4) * i / 4
        S.q(x - 0.03, x + 0.03, z0 + 0.05, z0 + h - 0.05, -0.05, 0.02, W.DUNKEL)
    S.q(xc - b / 2 + 0.1, xc + b / 2 - 0.1, z0 + h * 0.5 - 0.04, z0 + h * 0.5 + 0.04, -0.06, 0.03, W.DUNKEL)


def fries(S, L, text=None):
    S.q(-L / 2, L / 2, ZS, ZS + 0.8, -0.03, 0.1, BAND)
    S.q(-L / 2 - 0.08, L / 2 + 0.08, ZS - 0.1, ZS + 0.12, -0.03, 0.22, W.STEIN, 0.06)
    S.q(-L / 2 - 0.1, L / 2 + 0.1, ZS + 0.74, ZS + 0.98, -0.03, 0.26, W.STEIN, 0.06)
    if text:
        S.text(text, 0, ZS + 0.16, 0.1, 0.62, W.GOLD, 0.06)


def gaube(S, x, licht):
    """Dormer in the mansard: rendered box, window, little slate gable roof."""
    S.q(x - 0.72, x + 0.72, ZM + 0.1, ZM + 1.6, -1.5, 0.0, PUTZ, 0.05)
    S.q(x - 0.58, x + 0.58, ZM + 0.25, ZM + 1.45, 0.0, 0.06, W.CREME, 0.03)
    S.q(x - 0.45, x + 0.45, ZM + 0.37, ZM + 1.33, 0.06, 0.08, W.LICHT if licht else W.GLAS)
    S.q(x - 0.03, x + 0.03, ZM + 0.37, ZM + 1.33, 0.06, 0.1, W.CREME)
    S.prisma([(x - 0.92, ZM + 1.52), (x + 0.92, ZM + 1.52), (x, ZM + 2.2)], -1.5, 0.14, W.DACH, 0.05)


def baue():
    farben(); W.rnd.seed(43); H.LAMPEN.clear()
    V, Hn, R, L = H.seiten(B, T)
    M = W.Seite(0, (0, 0), T / 2 + RA)                                     # the risalit's face
    RU = [W.Seite(0, (0, 0), T / 2), W.Seite(0, (0, 0), T / 2 + RA), W.Seite(PI / 2, (0, 0), B / 2)]
    extra = []

    # ================= rusticated ground floor (its own body, cut with the walls) =================
    for x0, x1 in ((-B / 2, -RX), (RX, B / 2)):
        rustika(RU[0], x0, x1)
    rustika(RU[1], -RX, RX)
    rustika(RU[2], -T / 2, T / 2)
    for S in RU:
        S.fertig()
    rust = fuege('rustika', [o for S in RU for o in S.teile])

    # ================= street front: wings =================
    for xc in (-(B / 2 + RX) / 2, (B / 2 + RX) / 2):
        F = W.Seite(0, (xc, 0), T / 2)
        F.q(-(B / 2 - RX) / 2, (B / 2 - RX) / 2, ZS, ZS + 0.8, -0.03, 0.1, BAND)
        F.q(-(B / 2 - RX) / 2 - 0.08, (B / 2 - RX) / 2 + 0.08, ZS - 0.1, ZS + 0.12, -0.03, 0.22, W.STEIN, 0.06)
        F.q(-(B / 2 - RX) / 2 - 0.1, (B / 2 - RX) / 2 + 0.1, ZS + 0.74, ZS + 0.98, -0.03, 0.26, W.STEIN, 0.06)
        F.gesims(B / 2 - RX, ZG, konsolen=True)
        F.fertig(); extra += F.teile
    V.tuer(-4.0, 1.3, 2.4, TUER, 0.6, 2)
    V.lampe(-2.95, 3.55, 1.1); V.lampe(2.95, 3.55, 1.1)
    # the giant rubber stamp over the office door
    V.q(-4.07, -3.93, 4.3, 4.46, 0, 1.45, W.DUNKEL, 0.03)
    o = quader('t', (0.08, 0.08, 1.0), (-4.0, -0.5, 3.98), W.DUNKEL, 0, (math.radians(52), 0, 0)); V.teile.append(o)
    V.zyl(-4.0, 4.24, 1.05, 0.035, 0.3, W.DUNKEL, 'z', 8)
    V.kugel(-4.0, 3.9, 1.05, 0.27, HOLZ)
    V.zyl(-4.0, 3.45, 1.05, 0.12, 0.5, HOLZ, 'z', 12)
    V.q(-4.62, -3.38, 2.82, 3.22, 0.75, 1.35, HOLZD, 0.07)
    V.q(-4.68, -3.32, 2.68, 2.84, 0.71, 1.39, ROT, 0.04)
    # barred window and stamped crates
    V.fenster(4.0, 1.4, 1.5, 2.1, an=False, rollo=False)
    gitter(V, 4.0, 1.4, 1.5, 2.1)
    for (x, z, a, b) in ((3.25, 0, 0.3, 1.0), (4.45, 0, 0.2, 0.9), (3.35, 1.0, 0.42, 0.72), (4.4, 0.9, 0.3, 0.62)):
        H.kiste(V, x, z, a, b)
    V.zyl(5.15, 0.5, 0.75, 0.33, 1.0, mat('matt', '8a5a34'), 'z', 14, fase=0.05)
    for z in (0.2, 0.8):
        V.zyl(5.15, z, 0.75, 0.345, 0.07, W.DUNKEL, 'z', 14)
    for x in (-4.0, 4.0):
        V.fenster(x, 6.1, 1.5, 2.1)
        V.fenster(x, 9.1, 1.5, 1.85, rund=0.45)
    V.pfeiler(B, ZS + 0.98, ZG, 0.6)

    # ================= risalit: gate, barrier, name, balcony, pediment with seal =================
    zk, sti = 2.9, 0.9
    M.schnitte.append(W.prisma('s', W.bogen(0, -0.5, 3.6, zk, sti, 22), -3.0, 3.0, None))
    M.q(-1.9, 1.9, 0, zk + sti + 0.1, -3.05, -2.9, INNEN)
    M.q(-1.8, 1.8, 0, 0.08, -3.0, 0.2, mat('stein', '9a9a94'), 0.03)
    for s in (-1, 1):                                                       # gate leaves folded open
        M.q(s * 1.72 - 0.07, s * 1.72 + 0.07, 0.1, zk + 0.2, -2.0, -0.15, TOR, 0.03)
        for z in (0.7, 2.4):
            M.q(s * 1.64 - 0.04, s * 1.64 + 0.04, z, z + 0.14, -1.9, -0.25, W.DUNKEL)
    for (x, z, a, b) in ((-0.9, 0.08, -2.9, 1.0), (-0.75, 1.08, -2.8, 0.75)):
        H.kiste(M, x, z, a, b, stempel=False)
    M.zyl(0.4, 3.55, -1.6, 0.02, 0.6, W.DUNKEL, 'z', 6)
    M.kugel(0.4, 3.2, -1.6, 0.13, mat('leucht', 'ffe2a8'))
    H.lampe_bei(M.M @ Vector((0.4, 1.6, 3.2)))
    M.prisma(W.ring(0, zk, 1.8, sti, 0.45, 22), -0.03, 0.16, W.STEIN, 0.06)
    M.prisma([(-0.34, zk + sti - 0.1), (0.34, zk + sti - 0.1), (0.48, ZS + 0.05), (-0.48, ZS + 0.05)], -0.03, 0.34, W.STEIN, 0.07)
    for x in (-2.05, 2.05):
        M.q(x - 0.34, x + 0.34, zk - 0.42, zk + 0.03, -0.03, 0.24, W.STEIN, 0.06, schief=1.2)
    # boom barrier: slate post with a counterweight, red-and-white boom, a fork on the far side
    M.q(2.06, 2.42, 0, 1.15, 0.36, 0.72, TUER, 0.05)
    M.q(2.0, 2.48, 1.15, 1.25, 0.3, 0.78, W.DUNKEL, 0.03)
    M.q(2.3, 2.95, 0.92, 1.32, 0.42, 0.66, W.DUNKEL, 0.05)
    n, xa, xb = 7, 2.06, -2.25
    for i in range(n):
        M.q(xb + (xa - xb) * i / n, xb + (xa - xb) * (i + 1) / n, 0.98, 1.16, 0.45, 0.63, ROT if i % 2 == 0 else WEISS, 0.03)
    M.q(-2.36, -2.26, 0, 0.98, 0.47, 0.61, TUER, 0.02)
    for x in (-2.36, -2.04):
        M.q(x - 0.05, x + 0.05, 0.86, 1.22, 0.47, 0.61, TUER, 0.02)
    fries(M, 2 * RX, 'CUSTOMS YARD')
    M.fenster(0, 6.1, 1.9, 2.5, rund=0.95, an=True, rollo=False)
    M.q(-1.45, 1.45, 5.7, 5.86, -0.03, 0.36, W.STEIN, 0.05)                   # balconette under the big window
    M.q(-1.45, 1.45, 6.62, 6.76, -0.03, 0.3, W.STEIN, 0.04)
    for i in range(6):
        M.zyl(-1.2 + i * 0.48, 6.24, 0.15, 0.09, 0.76, W.STEIN, 'z', 8, 0.06)
    for x in (-1.1, 1.1):
        M.fenster(x, 9.1, 1.15, 1.8, rund=0.4)
    M.pfeiler(2 * RX, ZS + 0.98, ZG, 0.5)
    M.gesims(2 * RX, ZG)
    zp = ZM + 0.02
    M.prisma([(-2.6, zp), (2.6, zp), (0, zp + 1.95)], -0.7, 0.06, PUTZ)
    M.q(-2.95, 2.95, zp - 0.06, zp + 0.3, -0.7, 0.3, W.STEIN, 0.05)
    for s in (-1, 1):
        M.prisma([(s * 2.95, zp - 0.06), (0, zp + 2.2), (0, zp + 1.8), (s * 2.3, zp + 0.26)], -0.7, 0.3, W.STEIN, 0.05)
    zc = zp + 0.95
    M.zyl(0, zc, 0.1, 0.62, 0.1, W.STEIN, 'a', 28, fase=0.04)
    M.zyl(0, zc, 0.16, 0.55, 0.04, ROT, 'a', 28)
    M.zyl(0, zc, 0.18, 0.44, 0.04, W.STEIN, 'a', 28)
    stern = [(0.34 * math.sin(k * PI / 5) * (1 if k % 2 == 0 else 0.42), 0.34 * math.cos(k * PI / 5) * (1 if k % 2 == 0 else 0.42) + zc) for k in range(10)]
    M.prisma(stern, 0.2, 0.25, ROT, 0.02)

    # ================= right side =================
    fries(R, T)
    R.tuer(0, 1.15, 2.3, TUER, 0.0, 1)
    H.wandlampe(R, 1.05, 3.2, 1.2)
    for x in (-3.3, 3.3):
        R.fenster(x, 1.5, 1.4, 2.0, an=False, rollo=False, schmuck=False)
        gitter(R, x, 1.5, 1.4, 2.0)
    for x in (-3.3, 0, 3.3):
        R.fenster(x, 6.1, 1.4, 2.1)
        R.fenster(x, 9.1, 1.4, 1.8, rund=0.4)
    for x in (-T / 2 - 0.02, T / 2 - 0.6):
        R.q(x, x + 0.62, ZS + 0.98, ZG, -0.03, 0.1, W.STEIN, 0.05)
    R.gesims(T, ZG)
    R.fallrohr(4.9, ZG)

    # ================= left side and rear =================
    fries(L, T); fries(Hn, B)
    L.q(-T / 2, T / 2, 0, 0.5, -0.03, 0.14, GRAU, 0.05)
    for x0, x1 in ((-B / 2, -2.75), (-1.25, B / 2)):
        Hn.q(x0, x1, 0, 0.5, -0.03, 0.14, GRAU, 0.05)
    for x in (-3.3, 0, 3.3):
        Hs.fenster_leicht(L, x, 6.1, 1.4, 2.2); Hs.fenster_leicht(L, x, 9.0, 1.4, 1.9)
        Hs.fenster_leicht(Hn, x, 6.1, 1.4, 2.2); Hs.fenster_leicht(Hn, x, 9.0, 1.4, 1.9)
    for x in (-2.6, 2.6):
        Hs.fenster_leicht(L, x, 1.5, 1.4, 2.0)
    Hs.fenster_leicht(Hn, 3.3, 1.5, 1.4, 2.0)
    Hn.tuer(-2.0, 1.3, 2.4, TUER, 0.0, 1)
    H.wandlampe(L, 0, 3.2, 1.2); H.wandlampe(Hn, -0.55, 3.3, 1.2)
    L.gesims(T, ZG); Hn.gesims(B, ZG, False)
    L.fallrohr(-4.9, ZG)

    # ================= roof: slate mansard with dormers, clock turret, flag =================
    t = extra
    H.st(t, stumpf(-B / 2 - 0.15, B / 2 + 0.15, -T / 2 - 0.15, T / 2 + 0.15, 1.25, ZM - 0.05, ZT, W.DACH), 0.08)
    D = W.Seite(0, (0, 0), T / 2)
    for x in (-3.9, 3.9):
        gaube(D, x, x > 0)
    D.fertig(); t += D.teile
    D = W.Seite(PI / 2, (0, 0), B / 2)
    for x in (-2.6, 2.6):
        gaube(D, x, x < 0)
    D.fertig(); t += D.teile
    ty, tb, zt1 = 0.9, 2.8, 17.4
    H.st(t, quader('t', (tb, tb, zt1 - ZT + 0.1), (0, ty, (zt1 + ZT - 0.1) / 2), PUTZ), 0.05)
    H.st(t, quader('t', (tb + 0.3, tb + 0.3, 0.35), (0, ty, ZT + 0.12), W.STEIN), 0.06)
    for k in range(4):
        S = W.Seite(k * PI / 2, (0, ty), tb / 2)
        for x in (-tb / 2 + 0.17, tb / 2 - 0.17):
            S.q(x - 0.2, x + 0.2, ZT + 0.3, zt1, -0.03, 0.08, W.STEIN, 0.04, schief=0.4)
        S.gesims(tb, zt1 - 0.25, False)
        if k in (0, 1, 3):
            H.uhr(S, 0, 15.85, 0.0, 0.85)
        S.fertig(); t += S.teile
    H.st(t, stumpf(-tb / 2 - 0.1, tb / 2 + 0.1, ty - tb / 2 - 0.1, ty + tb / 2 + 0.1, 1.2, zt1 + 0.45, zt1 + 1.85, W.KUPFER), 0.06)
    H.st(t, zylinder('t', 0.3, 0.5, (0, ty, zt1 + 2.05), W.KUPFER, 12), 0.05)
    H.st(t, zylinder('t', 0.06, 2.6, (0, ty, zt1 + 3.5), W.ZINK, 8), 0.02)
    t.append(kugel('t', 0.13, (0, ty, zt1 + 4.85), W.GOLD))
    H.flagge(t, 0.04, ty, zt1 + 4.65, 1.9, 1.15, ['34557a', 'f4f1e8', '34557a'])

    koerper = [quader('sockel', (B, T, ZS), (0, 0, ZS / 2), GRAU), quader('putz', (B, T, ZM - ZS), (0, 0, (ZS + ZM) / 2), PUTZ),
               quader('ris1', (2 * RX, RA + 0.2, ZS), (0, -T / 2 - RA / 2 + 0.1, ZS / 2), GRAU),
               quader('ris2', (2 * RX, RA + 0.2, ZM - ZS), (0, -T / 2 - RA / 2 + 0.1, (ZS + ZM) / 2), PUTZ), rust]
    return H.fertig('zollhof', [V, M, Hn, R, L], koerper, extra)


if __name__ == '__main__':
    H.start('zollhof', baue, B, T, HOEHE, weite=18, blick=(0.85, -1.0, 0.28), brenn=50, mz=10.2)
