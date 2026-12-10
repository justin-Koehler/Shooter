"""WAVE 44 RADIO HOUSE (Nordstadt) -> modelle/bau_funkhaus.glb, root 'funkhaus'.

Streamline art deco: a rounded street corner with a drum turret, ribbon windows between cream bands that wrap the
whole house, orange speed lines, three orange fins over the entrance, a canopy with the red ON AIR box, a lit studio
window, and the big neon WAVE 44 sign on the roof. The roof centre stays free: the game sets the radio mast there.
Lot 15.58 x 9.64 m, H 16 m.  Call: python3 bau_funkhaus.py [+bild | +klein]
"""
import math, random
from bau_hilfe_c import *
from wache9 import Seite, prisma, bogenlinie, schneide

B, T, H = 15.58, 9.64, 16.0
R = 3.6                                   # rounded front-left corner
EG, GESCHOSS = 4.75, 3.4                  # ground floor top, storey
CX, CY = -B / 2 + R, -T / 2 + R           # centre of the rounding (the drum turret stands on it)


def plan(d=0.0, r=R):
    return rundplan(B + 2 * d, T + 2 * d, r + d, (1, 0, 0, 0), 8)


def bogen_band(S, xc, zc, r0, r1, a0, a1, m, n=10, a=(0.0, 0.1)):
    """Flat arc band (radio waves) in the wall frame of S."""
    pk = [(xc + r1 * math.cos(a0 + (a1 - a0) * i / n), zc + r1 * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
    pk += [(xc + r0 * math.cos(a1 - (a1 - a0) * i / n), zc + r0 * math.sin(a1 - (a1 - a0) * i / n)) for i in range(n + 1)]
    return S.prisma(pk, a[0], a[1], m)


def baue():
    Hs.farben()
    PUTZ, PUTZH, GRANIT = mat('putz', 'efe1c2'), mat('putz', 'f8f0dc'), mat('stein', '3b4650')
    AKZ, CHROM, DUNKEL = mat('lack', 'e88a2a'), mat('metall', 'c5ccd3'), mat('metall', '30353d')
    NEON, NEON2, ROT = mat('leucht', 'ff9a3c'), mat('leucht', 'ffe2a0'), mat('leucht', 'ff3a22')
    GLAS, LICHT, DACH, BRONZE = W.GLAS, W.LICHT, mat('dach', '4a4f58'), mat('gold', 'c08a3a')
    teile, N = [], Netz()
    P, Pi = plan(), plan(-0.3)

    # ---- body: granite ground floor, then cream spandrels and ribbon windows that wrap the house
    unten = platte(P, 0, EG - 0.3, GRANIT, weich=True)
    teile.append(platte(plan(0.12), EG - 0.3, EG, PUTZH, 0.06, True))
    teile.append(platte(plan(0.16), EG - 0.22, EG - 0.1, AKZ, 0.0, True))
    for i in range(3):
        z = EG + i * GESCHOSS
        teile.append(platte(P, z, z + 1.0, PUTZ, weich=True))
        teile.append(platte(Pi, z + 1.0, z + GESCHOSS, LICHT if i == 1 else GLAS, weich=True))
        pfosten(N, Pi, 1.55, z + 1.0, z + GESCHOSS, PUTZH, 0.24, 0.17)
        teile.append(platte(plan(0.05), z + 0.9, z + 1.0, CHROM, weich=True))           # chrome sill line
    zp = EG + 3 * GESCHOSS
    teile.append(platte(P, zp, H, PUTZ, weich=True))
    for z in (zp + 0.22, zp + 0.47, zp + 0.72):                                      # speed lines round the parapet
        teile.append(platte(plan(0.07), z, z + 0.11, AKZ, weich=True))
    teile.append(platte(plan(0.1), H - 0.06, H + 0.14, PUTZH, 0.05, True))

    V, Hn = Seite(0, (0, 0), T / 2), Seite(PI, (0, 0), T / 2)
    Rt = Seite(PI / 2, (0, 0), B / 2)

    # ================= street front, ground floor =================
    # studio window: four lit panes in chrome, orange sill, chrome lettering above
    x0, x1 = -3.7, 2.9
    V.loch(x0, x1, 0.8, 3.75)
    for (a, c, d, e) in [(x0, x1, 0.8, 0.92), (x0, x1, 3.63, 3.75), (x0, x0 + 0.12, 0.8, 3.75), (x1 - 0.12, x1, 0.8, 3.75)]:
        N.q(V, a, c, d, e, -0.32, -0.12, CHROM)
    for x in (-2.05, -0.4, 1.25):
        N.q(V, x - 0.07, x + 0.07, 0.9, 3.65, -0.3, -0.14, CHROM)
    N.q(V, x0, x1, 0.92, 3.63, -0.26, -0.24, LICHT)
    V.q(x0 - 0.2, x1 + 0.2, 0.55, 0.8, -0.32, 0.26, AKZ, 0.05)
    schrift(V, 'BROADCASTING  HOUSE', (x0 + x1) / 2, 3.93, 0.04, 0.4, CHROM, 0.04, breite=5.6)
    for x in (x0 - 0.45, x1 + 0.45):                                                 # art deco sconces
        V.q(x - 0.16, x + 0.16, 2.3, 3.5, -0.02, 0.08, CHROM, 0.04)
        V.zyl(x, 2.9, 0.2, 0.11, 0.9, NEON2, 'z', 12)
        V.zyl(x, 3.42, 0.2, 0.16, 0.12, CHROM, 'z', 12); V.zyl(x, 2.38, 0.2, 0.16, 0.12, CHROM, 'z', 12)
    # entrance: bronze doors with portholes in three stepped frames
    xe, be, he = 5.6, 2.2, 3.4
    V.loch(xe - be / 2, xe + be / 2, 0.0, he)
    for s in (-1, 1):
        xa = xe + s * 0.02; xb = xe + s * (be / 2 - 0.02)
        V.q(min(xa, xb), max(xa, xb), 0.02, he - 0.02, -0.34, -0.24, BRONZE, 0.03)
        xm = (xa + xb) / 2
        V.zyl(xm, 2.25, -0.24, 0.34, 0.06, CHROM, 'a', 16); V.zyl(xm, 2.25, -0.21, 0.26, 0.04, LICHT, 'a', 16)
        N.q(V, xe + s * 0.12, xe + s * 0.75, 1.15, 1.25, -0.24, -0.16, CHROM)
    for k, m in enumerate((CHROM, PUTZH, AKZ)):
        w, zt, a1 = be / 2 + 0.16 * (k + 1), he + 0.17 * (k + 1), 0.08 + 0.1 * k
        V.q(xe - w, xe - w + 0.16, 0, zt, -0.03, a1, m, 0.03)
        V.q(xe + w - 0.16, xe + w, 0, zt, -0.03, a1, m, 0.03)
        V.q(xe - w, xe + w, zt - 0.16, zt, -0.03, a1, m, 0.03)
    V.q(xe - 1.7, xe + 1.7, 0, 0.14, -0.3, 0.7, GRANIT, 0.04)                            # step
    # canopy with an orange edge, downlights, and the red ON AIR box standing on its front edge
    can = platte(rundplan(3.9, 1.95, 0.7, (1, 1, 1, 1), 5, xe, -T / 2 - 0.55), 3.98, 4.28, PUTZH, 0.06, True)
    teile.append(can)
    teile.append(platte(rundplan(3.98, 2.03, 0.74, (1, 1, 1, 1), 5, xe, -T / 2 - 0.55), 4.05, 4.2, AKZ, 0.0, True))
    for x in (xe - 1.0, xe, xe + 1.0):
        V.zyl(x, 3.95, 0.9, 0.16, 0.06, NEON2, 'z', 12)
    V.q(xe - 1.2, xe + 1.2, 4.28, 5.2, 1.0, 1.28, ROT, 0.05)
    V.q(xe - 1.28, xe + 1.28, 4.24, 4.34, 0.96, 1.32, CHROM, 0.02); V.q(xe - 1.28, xe + 1.28, 5.16, 5.26, 0.96, 1.32, CHROM, 0.02)
    schrift(V, 'ON AIR', xe, 4.47, 1.29, 0.55, PUTZH, 0.03, breite=1.95)
    # three orange fins over the entrance, rising above the parapet
    for k, x in enumerate((xe - 0.78, xe, xe + 0.78)):
        z1 = H + (3.0 if k == 1 else 2.0)
        V.q(x - 0.13, x + 0.13, 4.3, z1, -0.3, 0.78 if k == 1 else 0.62, AKZ, 0.1)
        V.q(x - 0.16, x + 0.16, z1 - 0.12, z1 + 0.1, -0.3, (0.78 if k == 1 else 0.62) + 0.04, CHROM, 0.04)
    V.q(xe - 1.25, xe + 1.25, H + 0.14, H + 0.5, -0.3, 0.3, PUTZH, 0.05)

    # ================= neon sign on the roof: WAVE over a huge 44, broadcast waves =================
    sx, sy = 1.25, -T / 2 + 0.55
    Sg = Seite(0, (0, sy), 0)
    sb, sh = 3.2, 6.7
    for x in (sx - sb + 0.15, sx + sb - 0.15):
        Sg.q(x - 0.14, x + 0.14, H, H + sh, -0.14, 0.14, DUNKEL, 0.03)
    for z in (H + 0.4, H + 4.0, H + sh - 0.15):
        Sg.q(sx - sb, sx + sb, z - 0.09, z + 0.09, -0.12, 0.12, DUNKEL, 0.02)
    for (p, q) in (((sx - sb + 0.2, H + 0.45), (sx + sb - 0.2, H + 3.95)), ((sx + sb - 0.2, H + 0.45), (sx - sb + 0.2, H + 3.95))):
        N.rippe(Sg, p, q, 0.12, -0.34, -0.18, DUNKEL)
    schrift(Sg, '44', sx, H + 0.62, 0.18, 3.6, NEON, 0.14, breite=4.7)
    schrift(Sg, 'WAVE', sx, H + 4.35, 0.18, 1.5, NEON2, 0.12, breite=5.3)
    for (a, c, d, e) in ((sx - sb - 0.05, sx + sb + 0.05, H + sh - 0.08, H + sh + 0.08), (sx - sb - 0.05, sx - sb + 0.11, H + 0.3, H + sh + 0.08), (sx + sb - 0.11, sx + sb + 0.05, H + 0.3, H + sh + 0.08)):
        Sg.q(a, c, d, e, 0.12, 0.26, NEON, 0.02)
    for k, r in enumerate((0.6, 1.15, 1.7)):
        bogen_band(Sg, sx + sb - 0.03, H + sh, r, r + 0.2, 0.12 * PI, 0.5 * PI, NEON, 8, (0.14, 0.28))
    Sg.kugel(sx + sb - 0.03, H + sh, 0.2, 0.22, ROT)

    # ================= drum turret on the rounded corner =================
    rt = 2.45
    teile.append(glatt(rd(zylinder('t', rt, 0.7, (CX, CY, H + 0.35), PUTZ, 24), 0.04), 35))
    teile.append(glatt(zylinder('t', rt - 0.22, 1.5, (CX, CY, H + 1.45), LICHT, 24), 35))
    teile.append(glatt(rd(zylinder('t', rt, 0.8, (CX, CY, H + 2.6), PUTZ, 24), 0.04), 35))
    for z in (H + 2.38, H + 2.62):
        teile.append(glatt(zylinder('t', rt + 0.06, 0.1, (CX, CY, z), AKZ, 24), 35))
    for k in range(12):
        w = 2 * PI * k / 12
        N.kasten((-0.05, -0.2, H + 0.7), (0.05, 0.0, H + 2.2), CHROM, Matrix.Translation((CX + (rt - 0.22) * math.cos(w), CY + (rt - 0.22) * math.sin(w), 0)) @ Matrix.Rotation(w - PI / 2, 4, 'Z'))
    teile.append(glatt(rd(zylinder('t', rt + 0.3, 0.28, (CX, CY, H + 3.14), AKZ, 24), 0.06), 35))   # keeps 0.3 m off the mast
    teile.append(glatt(rd(zylinder('t', rt - 0.4, 0.5, (CX, CY, H + 3.52), PUTZH, 24, r2=rt - 0.9), 0.05), 35))
    teile.append(rd(zylinder('t', 0.08, 2.6, (CX, CY, H + 5.0), CHROM, 8, r2=0.04), 0.01))
    teile.append(kugel('t', 0.2, (CX, CY, H + 6.35), ROT, 1))
    teile.append(kugel('t', 0.14, (CX, CY, H + 4.6), NEON2, 1))

    # portholes round the rounded corner of the ground floor
    kreis = lambda r_, z_, n_=14: [(r_ * math.cos(2 * PI * i / n_), z_ + r_ * math.sin(2 * PI * i / n_)) for i in range(n_)]
    ecke = []
    for w in (-PI / 4 - 0.5, -PI / 4, -PI / 4 + 0.5):
        S = Seite(w, (CX, CY), R); ecke.append(S)
        S.lochform(kreis(0.62, 2.4))
        S.prisma(kreis(0.62, 2.4), -0.24, -0.22, LICHT)
        S.prisma(kreis(0.8, 2.4, 16) + kreis(0.6, 2.4, 16)[::-1][-1:] + kreis(0.6, 2.4, 16)[::-1], -0.3, 0.1, CHROM)
        N.q(S, -0.62, 0.62, 2.36, 2.44, -0.25, -0.18, CHROM)
    # ================= sides, back, roof =================
    Rt.loch(-1.2, 1.2, 0.8, 3.4)                                                        # side window
    Rt.q(-1.2, 1.2, 0.8, 3.4, -0.26, -0.24, LICHT)
    for (a, c, d, e) in [(-1.2, 1.2, 0.8, 0.92), (-1.2, 1.2, 3.28, 3.4), (-1.2, -1.08, 0.8, 3.4), (1.08, 1.2, 0.8, 3.4), (-0.05, 0.05, 0.9, 3.3)]:
        N.q(Rt, a, c, d, e, -0.3, -0.14, CHROM)
    Hn.loch(-4.6, -3.2, 0.0, 2.5)                                                         # back door
    Hn.q(-4.6, -3.2, 0.0, 2.5, -0.3, -0.24, DUNKEL)
    Hn.q(-4.8, -3.0, 2.5, 2.7, -0.03, 0.5, PUTZH, 0.04)
    Hn.zyl(-3.9, 2.95, 0.15, 0.1, 0.4, NEON2, 'z', 10)
    for x in (1.0, 4.0):
        Hn.loch(x - 1.0, x + 1.0, 1.2, 3.2)
        Hn.q(x - 1.0, x + 1.0, 1.2, 3.2, -0.26, -0.24, GLAS)
        N.q(Hn, x - 0.05, x + 0.05, 1.2, 3.2, -0.25, -0.15, CHROM)
    for S in [V, Hn, Rt, Sg] + ecke:
        S.fertig(); teile += S.teile
        for c in S.schnitte:
            schneide(unten, c)
    teile.append(unten)
    # roof: stair hut and two fans at the back right; the centre stays free for the mast
    hx, hy = 5.2, 2.6
    teile.append(rd(quader('t', (2.8, 2.6, 2.4), (hx, hy, H + 1.2), PUTZ), 0.08))
    teile.append(rd(quader('t', (3.1, 2.9, 0.22), (hx, hy, H + 2.5), AKZ), 0.06))
    teile.append(quader('t', (1.0, 0.1, 2.0), (hx - 0.5, hy - 1.33, H + 1.0), DUNKEL))
    for x in (1.9, 3.4):
        teile.append(rd(quader('t', (1.2, 1.0, 0.8), (x, 3.3, H + 0.4), mat('metall', 'c9ccd0')), 0.06))
        teile.append(zylinder('t', 0.36, 0.05, (x, 3.3, H + 0.82), DUNKEL, 12))

    teile += N.objekte()
    return fuege('funkhaus', teile)


if __name__ == '__main__':
    lauf('funkhaus', baue, B, T, dict(mitte=(-0.6, 0, 11.6), weite=17.0, richtung=(-0.72, -1.0, 0.24), brenn=40), saat=4)
