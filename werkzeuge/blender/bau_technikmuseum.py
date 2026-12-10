"""TECH MUSEUM (Lighthouse Way side of Nordstadt) -> modelle/bau_technikmuseum.glb, root 'technikmuseum'.

Streamline art deco exhibition hall: a cream block with rounded front corners and teal speed lines, a tall glazed
bay with chrome fins between two stepped pylons, a giant brass cog with a glowing heart over the bay, TECH MUSEUM
standing on the entrance canopy, the red Brask Bau banners of the new robot show on the pylons, and on the roof a
silver airship moored to its mast. Lot 16.6 x 15.1 m, H 21 m (the attic; pylons, cog and airship stand above).
Call: python3 bau_technikmuseum.py [+bild | +klein]
"""
import math
from bau_hilfe_c import *
from bau_hilfe_a import dreh as drehteil
from wache9 import Seite

B, T, H = 16.6, 15.1, 21.0
RE = 1.3                                     # rounded front corners
ZG, ZK = 1.0, 17.4                           # plinth top, main cornice


def plan(d=0.0, cx=0.0, cy=0.0, b=B, t=T, r=RE):
    return rundplan(b + 2 * d, t + 2 * d, r + d, (1, 1, 0, 0), 5, cx, cy)


def zahnrad(S, xc, zc, r0, r1, n, a0, a1, m):
    """Cog outline in the wall frame of S: n teeth between radius r0 and r1."""
    pk = []
    for i in range(n):
        w = 2 * PI * i / n
        for dw, r in ((-0.3, r0), (-0.17, r1), (0.17, r1), (0.3, r0)):
            pk.append((xc + r * math.cos(w + dw * 2 * PI / n), zc + r * math.sin(w + dw * 2 * PI / n)))
    return S.prisma(pk, a0, a1, m)


def kreis(xc, zc, r, n=24):
    return [(xc + r * math.cos(2 * PI * i / n), zc + r * math.sin(2 * PI * i / n)) for i in range(n)]


def baue():
    Hs.farben()
    CREME, CREMEH, GRANIT = mat('stein', 'e9dcc0'), mat('stein', 'f6efdd'), mat('stein', '4a5058')
    TEAL, ROT, BRONZE, DUNKEL = mat('stein', '17807e'), mat('stein', 'c42a36'), mat('stein', '9a6a32'), mat('stein', '23282f')
    WEISS = mat('stein', 'f4efe6')
    CHROM, MESSING, SILBER = mat('metall', 'c9d0d6'), mat('metall', 'e0a83c'), mat('metall', 'b9c2ca')
    GLUT, NEON, AUGE, LICHT = mat('leucht', 'ffcf6a'), mat('leucht', 'fff3d6'), mat('leucht', '6ff0ff'), mat('licht', 'ffd28a')
    teile, N = [], Netz()

    # ---- body: plinth, cream block, speed lines, cornice, set-back attic
    teile.append(platte(plan(0.12), 0, ZG, GRANIT, 0.05, True))
    teile.append(platte(plan(), ZG, ZK, CREME, weich=True))
    for z in (14.6, 15.05, 15.5):
        teile.append(platte(plan(0.08), z, z + 0.18, TEAL, weich=True))
    teile.append(platte(plan(0.25), ZK, ZK + 0.4, CREMEH, 0.06, True))
    teile.append(platte(plan(-0.8), ZK + 0.4, H - 0.5, CREME, weich=True))
    teile.append(platte(plan(-0.6), H - 0.5, H, CREMEH, 0.05, True))
    teile.append(platte(plan(-0.7), H - 0.95, H - 0.8, TEAL, weich=True))

    V, Hn = Seite(0, (0, 0), T / 2), Seite(PI, (0, 0), T / 2)
    Re, Li = Seite(PI / 2, (0, 0), B / 2), Seite(-PI / 2, (0, 0), B / 2)

    # ---- glazed bay between the pylons: lit glass, chrome fins, transoms
    xb = 3.6
    V.q(-xb, xb, ZG, 14.4, -0.1, 0.02, LICHT)
    for k in range(9):
        x = -xb + 0.05 + k * (2 * xb - 0.1) / 8
        N.q(V, x - 0.07, x + 0.07, ZG + 3.9, 14.4, 0.0, 0.42, CHROM)
    for z in (8.0, 11.2, 14.3):
        N.q(V, -xb, xb, z - 0.07, z + 0.07, 0.0, 0.2, CHROM)
    V.q(-xb - 0.1, xb + 0.1, 14.4, 14.75, -0.05, 0.6, CREMEH, 0.05)
    # ---- pylons with stepped tops, grooves and the Brask banners of the robot show
    for s in (-1, 1):
        xa, xc = s * xb, s * (xb + 1.6)
        lo, hi = min(xa, xc), max(xa, xc)
        V.q(lo, hi, 0.0, 21.8, -0.1, 1.3, CREME, 0.08)
        V.q(lo + 0.2, hi - 0.2, 21.8, 22.7, -0.1, 1.1, CREMEH, 0.06)
        V.q(lo + 0.45, hi - 0.45, 22.7, 23.4, -0.1, 0.85, TEAL, 0.05)
        V.q(lo + 0.6, hi - 0.6, 23.4, 23.9, 0.1, 0.7, GLUT, 0.04)
        for g in (-0.4, 0.0, 0.4):
            N.q(V, (lo + hi) / 2 + g - 0.04, (lo + hi) / 2 + g + 0.04, 15.0, 21.4, 1.28, 1.36, TEAL)
        xm = (lo + hi) / 2
        V.q(xm - 0.7, xm + 0.7, 13.6, 13.75, 1.3, 1.5, MESSING, 0.02)                    # banner rod
        V.q(xm - 0.62, xm + 0.62, 6.6, 13.6, 1.31, 1.37, ROT)
        V.q(xm - 0.62, xm + 0.62, 6.6, 6.78, 1.37, 1.4, WEISS)
        V.q(xm - 0.36, xm + 0.36, 10.9, 11.6, 1.37, 1.45, WEISS, 0.03)                    # robot head with glowing eyes
        V.q(xm - 0.06, xm + 0.06, 11.6, 11.95, 1.37, 1.42, WEISS)
        for e in (-0.15, 0.15):
            V.q(xm + e - 0.08, xm + e + 0.08, 11.2, 11.36, 1.45, 1.49, AUGE)
        V.q(xm - 0.48, xm + 0.48, 9.9, 10.75, 1.37, 1.43, WEISS, 0.03)
        schrift(V, 'ROBOTS', xm, 8.7, 1.37, 0.4, WEISS, 0.03, breite=1.05)
        schrift(V, 'BRASK BAU', xm, 7.2, 1.37, 0.3, NEON, 0.03, breite=1.0)
        V.q(xm - 0.18, xm + 0.18, 3.2, 3.8, 1.3, 1.52, GLUT, 0.03)                       # pylon lamps
        V.q(xm - 0.24, xm + 0.24, 3.8, 3.92, 1.3, 1.56, DUNKEL, 0.02)

    # ---- the cog over the bay: brass teeth, glowing heart, six spokes, teal hub
    zc = 18.4
    zahnrad(V, 0, zc, 2.75, 3.25, 14, 0.75, 1.15, MESSING)
    V.prisma(kreis(0, zc, 2.2), 0.7, 0.95, GLUT)
    for k in range(6):
        w = PI / 6 + k * PI / 3
        N.rippe(V, (0, zc), (2.4 * math.cos(w), zc + 2.4 * math.sin(w)), 0.32, 0.9, 1.15, MESSING)
    V.prisma(kreis(0, zc, 2.5) + kreis(0, zc, 2.15)[::-1][-1:] + kreis(0, zc, 2.15)[::-1], 0.75, 1.15, MESSING)
    V.zyl(0, zc, 1.15, 0.75, 0.3, TEAL, 'a', 16); V.zyl(0, zc, 1.3, 0.32, 0.2, MESSING, 'a', 12)
    V.q(-1.0, 1.0, 14.75, 15.3, 0.3, 1.05, CREMEH, 0.05)                                    # its seat

    # ---- entrance: three bronze doors under a canopy; TECH MUSEUM stands on the canopy
    for x in (-2.3, 0.0, 2.3):
        V.q(x - 0.85, x + 0.85, ZG, ZG + 3.0, 0.0, 0.12, DUNKEL)
        V.q(x - 0.75, x + 0.75, ZG, ZG + 2.9, 0.06, 0.2, BRONZE, 0.03)
        N.q(V, x - 0.03, x + 0.03, ZG, ZG + 2.9, 0.2, 0.24, DUNKEL)
        V.zyl(x, ZG + 2.25, 0.2, 0.3, 0.05, CHROM, 'a', 12)
    can = rundplan(2 * xb + 0.2, 1.5, 0.6, (1, 1, 0, 0), 4, 0, -T / 2 - 0.7)
    teile.append(platte(can, 4.35, 4.7, CREMEH, 0.05, True))
    teile.append(platte(rundplan(2 * xb + 0.3, 1.6, 0.65, (1, 1, 0, 0), 4, 0, -T / 2 - 0.72), 4.44, 4.6, TEAL, 0.0, True))
    for x in (-2.3, 0.0, 2.3):
        V.zyl(x, 4.3, 1.0, 0.2, 0.06, NEON, 'z', 10)
    schrift(V, 'TECH MUSEUM', 0, 4.72, 1.0, 0.8, NEON, 0.1, breite=6.6)
    V.q(-xb - 0.6, xb + 0.6, 0.0, 0.18, -0.1, 1.5, GRANIT, 0.04)                             # step
    V.q(-xb - 0.3, xb + 0.3, 0.18, 0.36, -0.1, 0.9, GRANIT, 0.04)

    # ---- wings: tall slit windows with chrome frames, portholes, plaque
    for s in (-1, 1):
        x = s * 6.0
        V.q(x - 0.5, x + 0.5, 2.6, 13.6, -0.05, 0.02, LICHT)
        for (a, b_, c, d) in ((x - 0.6, x - 0.5, 2.5, 13.7), (x + 0.5, x + 0.6, 2.5, 13.7), (x - 0.6, x + 0.6, 2.5, 2.6), (x - 0.6, x + 0.6, 13.6, 13.7)):
            N.q(V, a, b_, c, d, -0.05, 0.12, CHROM)
        for z in (5.4, 8.2, 11.0):
            N.q(V, x - 0.5, x + 0.5, z - 0.05, z + 0.05, 0.0, 0.1, CHROM)
        V.q(x - 0.8, x + 0.8, 2.25, 2.5, -0.05, 0.25, CREMEH, 0.04)
    # sides: four tall windows each, teal sills; back: loading door
    for S in (Re, Li):
        for y in (-4.5, -1.5, 1.5, 4.5):
            S.q(y - 0.8, y + 0.8, 3.0, 13.6, -0.05, 0.02, LICHT)
            N.q(S, y - 0.9, y - 0.8, 2.9, 13.7, -0.05, 0.12, CHROM); N.q(S, y + 0.8, y + 0.9, 2.9, 13.7, -0.05, 0.12, CHROM)
            for z in (6.5, 10.0):
                N.q(S, y - 0.8, y + 0.8, z - 0.05, z + 0.05, 0.0, 0.1, CHROM)
            S.q(y - 1.0, y + 1.0, 2.7, 2.95, -0.05, 0.25, TEAL, 0.04)
            S.q(y - 1.0, y + 1.0, 13.7, 14.0, -0.05, 0.2, CREMEH, 0.04)
    Hn.q(-2.0, 2.0, ZG, 4.6, -0.05, 0.1, DUNKEL)
    for z in (1.8, 2.6, 3.4, 4.2):
        N.q(Hn, -1.9, 1.9, z - 0.04, z + 0.04, 0.1, 0.14, CHROM)
    Hn.q(-2.3, 2.3, 4.6, 4.9, -0.05, 0.7, CREMEH, 0.04)
    Hn.zyl(0, 4.4, 0.6, 0.18, 0.08, NEON, 'z', 10)
    for S in (V, Hn, Re, Li):
        S.fertig(); teile += S.teile

    # ---- roof: mooring mast at the back right and the silver airship moored to it
    mx, my, z0, z1 = 5.0, -0.6, H, 28.6
    for dx in (-0.7, 0.7):
        for dy in (-0.7, 0.7):
            balken3(N, (mx + dx, my + dy, z0), (mx + dx * 0.3, my + dy * 0.3, z1 - 0.4), 0.16, CHROM)
    for z in (22.4, 24.3, 26.2, 27.9):
        k = 0.7 - (0.7 - 0.21) * (z - z0) / (z1 - 0.4 - z0)
        N.kasten((mx - k - 0.05, my - k - 0.05, z - 0.06), (mx + k + 0.05, my + k + 0.05, z + 0.06), CHROM)
    teile.append(rd(zylinder('t', 0.42, 0.5, (mx, my, z1 - 0.2), DUNKEL, 8, r2=0.3), 0.04))
    teile.append(zylinder('t', 0.05, 1.1, (mx, my, z1 + 0.5), DUNKEL, 6))
    teile.append(kugel('t', 0.16, (mx, my, z1 + 1.1), ROT, 1))
    zs, ys = 28.45, my
    huelle = [(0.0, 0.0), (0.55, 0.35), (1.15, 1.1), (1.6, 2.3), (1.8, 3.7), (1.85, 5.0), (1.85, 8.3), (1.75, 9.9), (1.45, 11.1), (0.95, 11.9), (0.38, 12.3), (0.0, 12.4)]
    xs = mx - 0.35 - 12.4                                     # tail end; the nose touches the mast head
    rumpf = drehteil('t', huelle, (0, 0, 0), SILBER, 16, True)
    rumpf.rotation_euler = (0, PI / 2, 0); rumpf.location = (xs, ys, zs); teile.append(rumpf)
    ring = drehteil('t', [(1.88, 0.0), (1.88, 0.5)], (0, 0, 0), ROT, 16, True, False)
    ring.rotation_euler = (0, PI / 2, 0); ring.location = (xs + 3.2, ys, zs); teile.append(ring)
    for w in (0, PI / 2, PI, 1.5 * PI):                       # four red tail fins
        fl = [(0.3, 0.0), (2.6, 0.0), (2.6, 0.5), (0.3, 2.0)]
        o = neu('f', [(xs + u, ys - 0.06, zs + 1.0 + v) for u, v in fl] + [(xs + u, ys + 0.06, zs + 1.0 + v) for u, v in fl],
                [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]], ROT)
        o.rotation_euler = (w, 0, 0); o.location = (0, 0, 0)
        bpy.context.view_layer.update()
        M = Matrix.Translation((0, ys, zs)) @ Matrix.Rotation(w, 4, 'X') @ Matrix.Translation((0, -ys, -zs))
        o.rotation_euler = (0, 0, 0); o.data.transform(M); teile.append(o)
    gx = xs + 6.0                                             # gondola with lit windows and two engines
    teile.append(rd(quader('t', (3.6, 1.2, 0.8), (gx, ys, zs - 2.15), TEAL), 0.12))
    for x in (-1.1, -0.35, 0.4, 1.15):
        teile.append(quader('t', (0.45, 1.24, 0.3), (gx + x, ys, zs - 2.08), LICHT))
    for s in (-1, 1):
        teile.append(rd(zylinder('t', 0.3, 1.0, (gx - 0.6, ys + s * 2.15, zs - 1.2), SILBER, 10, 'x', 0.2), 0.03))
        teile.append(quader('t', (0.06, 1.4, 0.18), (gx - 1.15, ys + s * 2.15, zs - 1.2), DUNKEL))
        teile.append(quader('t', (0.5, 0.4, 0.08), (gx - 0.6, ys + s * 1.85, zs - 1.2), DUNKEL))
    Lf = Seite(0, (xs + 7.0, ys), 1.86)
    schrift(Lf, 'LIGHTHAVEN', 0, zs - 0.35, 0.0, 0.7, DUNKEL, 0.04, breite=5.2)
    Lf.fertig(); teile += Lf.teile
    teile.append(kugel('t', 0.12, (xs + 12.0, ys, zs + 0.95), GLUT, 1))

    teile += N.objekte()
    o = fuege('technikmuseum', teile)
    while o.data.uv_layers:                                   # the game needs no UVs: smaller file
        o.data.uv_layers.remove(o.data.uv_layers[0])
    return o


def balken3(N, p, q, w, m):
    """Square bar from point p to point q (world), w thick."""
    d = Vector(q) - Vector(p); l = d.length
    M = Matrix.Translation(p) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    N.kasten((-w / 2, -w / 2, 0), (w / 2, w / 2, l), m, M)


if __name__ == '__main__':
    lauf('technikmuseum', baue, B, T, dict(mitte=(0, 0, 13.0), weite=17.0, richtung=(0.75, -1.0, 0.3), brenn=40, aufl=(960, 900)), saat=5)
