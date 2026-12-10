"""WEST SUBSTATION (umspannwerk) -> modelle/bau_umspannwerk.glb, root 'umspannwerk'.

Call:  python3 bau_umspannwerk.py [+bild]
Brick substation, lot 9.44 x 10.32 m, eaves 14 m. Street front (-y): a deep transformer bay under a fat stone arch, hazard
stripes and warning signs at the foot, the yellow name band, three tall arched steel windows, a round-topped gable with the
lightning medallion and a copper lightning rod. On the roof a steel gantry with insulator strings and copper busbars that feed
a finned transformer; a cable tray climbs the right side.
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
B, T, HOEHE = 9.44, 10.32, 14.0
ZG, ZD = 12.2, 13.4             # cornice, roof surface


def farben():
    global NAVY, TRAFO, TRAFOD, PORZ, KUPF, STAHL, BETON, SCHWARZ, FENST, ZIEGELD, INNEN
    H.farben(ZIEGEL=('ziegel', 'a9503a'), STEIN=('stein', 'e2d2ae'), DUNKEL=('metall', '313844'), GELB=('lack', 'e0d040'))
    NAVY, TRAFO, TRAFOD = mat('lack', '24344c'), mat('lack', '4f8a80'), mat('lack', '3a6a63')
    PORZ, KUPF, STAHL = mat('lack', 'f0e8d4'), mat('gold', 'd07a3a'), mat('metall', '687886')
    BETON, SCHWARZ, FENST = mat('stein', 'a9a49a'), mat('metall', '23262d'), mat('lack', '2e6a5e')
    ZIEGELD, INNEN = mat('ziegel', '8e3f2e'), mat('matt', '22252c')


# ------------------------------------------------------------------------------------------------ parts
def streifen(S, x0, x1, z0, z1, a0, a1):
    """Hazard bar: yellow box with fat dark diagonal stripes on its face."""
    S.q(x0, x1, z0, z1, a0, a1, W.GELB, 0.03)
    w, h = x1 - x0, z1 - z0
    if w >= h:
        n = max(2, round(w / (h * 1.3))); s = h * 0.35; d = w / n * 0.22
        for j in range(n):
            xm = x0 + s + d + (w - 2 * (s + d)) * (j + 0.5) / n
            S.prisma([(xm - d - s, z0 + 0.02), (xm + d - s, z0 + 0.02), (xm + d + s, z1 - 0.02), (xm - d + s, z1 - 0.02)], a1 - 0.01, a1 + 0.012, SCHWARZ)
    else:
        n = max(2, round(h / (w * 1.3))); s = w * 0.35; d = h / n * 0.22
        for j in range(n):
            zm = z0 + s + d + (h - 2 * (s + d)) * (j + 0.5) / n
            S.prisma([(x0 + 0.02, zm - d - s), (x1 - 0.02, zm - d + s), (x1 - 0.02, zm + d + s), (x0 + 0.02, zm + d - s)], a1 - 0.01, a1 + 0.012, SCHWARZ)


BLITZ = [(-0.05, 0.5), (0.25, 0.5), (0.05, 0.1), (0.22, 0.1), (-0.2, -0.5), (-0.02, -0.05), (-0.2, -0.05)]


def blitz(S, x, z, a0, a1, g, m):
    S.prisma([(x + px * g, z + pz * g) for px, pz in BLITZ], a0, a1, m, 0.02)


def warnschild(S, x, z, a, g=1.0):
    """Yellow high-voltage triangle with a fat dark border and the bolt."""
    tri = lambda r: [(x - r * 0.866, z - r * 0.5), (x + r * 0.866, z - r * 0.5), (x, z + r)]
    S.prisma(tri(0.55 * g), a, a + 0.06, SCHWARZ, 0.03)
    S.prisma(tri(0.43 * g), a + 0.06, a + 0.08, W.GELB)
    blitz(S, x, z - 0.02 * g, a + 0.08, a + 0.1, 0.42 * g, SCHWARZ)


def isolator(S, x, z, a, n=4, r=0.2, haengend=False):
    """Stack of fat ceramic discs on a core; returns the far end (top, or bottom when hanging)."""
    s = -1 if haengend else 1
    S.zyl(x, z + s * n * 0.11, a, r * 0.42, n * 0.22, PORZ, 'z', 10)
    for k in range(n):
        S.zyl(x, z + s * (0.12 + k * 0.22), a, r, 0.09, PORZ, 'z', 12, r * 0.75 if not haengend else None, fase=0.03)
    e = z + s * (n * 0.22 + 0.07)
    S.zyl(x, e, a, r * 0.55, 0.14, STAHL, 'z', 10)
    return e + s * 0.07


def hallenfenster(S, xc, z0, b, h, rund, hell=0.3, schmuck=True):
    """Tall arched steel window of a hall: green steel grid, a few lit panes, stone sill, brick-and-stone arch band."""
    x0, x1, zk, f = xc - b / 2, xc + b / 2, z0 + h - rund, 0.1
    S.lochform(W.bogen(xc, z0, b, zk, rund, 16))
    S.prisma(W.bogen(xc, z0 + 0.05, b - 0.1, zk, rund - 0.05, 16), -0.24, -0.22, W.GLAS)
    S.prisma(W.ring(xc, zk, b / 2 - f, rund - f, f, 16), -0.27, -0.13, FENST)
    for (a, c) in ((x0, x0 + f), (x1 - f, x1)):
        S.q(a, c, z0, zk, -0.27, -0.13, FENST)
    S.q(x0, x1, z0, z0 + f, -0.27, -0.13, FENST)
    nz = max(2, round((zk - z0) / 0.95))
    for k in (1, 2):
        x = x0 + b * k / 3; dx = (x - xc) / (b / 2 - f)
        S.q(x - 0.04, x + 0.04, z0, zk + (rund - f) * math.sqrt(max(0, 1 - dx * dx)), -0.22, -0.15, FENST)
    for j in range(1, nz + 1):
        zz = z0 + (zk - z0) * j / nz
        S.q(x0 + f, x1 - f, zz - 0.04, zz + 0.04, -0.22, -0.15, FENST)
    for i in range(3):
        for j in range(nz):
            if W.rnd.random() < hell:
                S.q(x0 + f + (b - 2 * f) * i / 3 + 0.05, x0 + f + (b - 2 * f) * (i + 1) / 3 - 0.05, z0 + (zk - z0) * j / nz + 0.06, z0 + (zk - z0) * (j + 1) / nz - 0.05, -0.215, -0.205, W.LICHT)
    S.q(x0 - 0.2, x1 + 0.2, z0 - 0.26, z0, -0.3, 0.2, W.STEIN, 0.05, schief=0.6)
    if schmuck:
        S.prisma(W.ring(xc, zk, b / 2, rund, 0.34, 16), -0.03, 0.08, ZIEGELD, 0.03)
        S.prisma([(xc - 0.2, zk + rund - 0.05), (xc + 0.2, zk + rund - 0.05), (xc + 0.3, zk + rund + 0.55), (xc - 0.3, zk + rund + 0.55)], -0.03, 0.18, W.STEIN, 0.045)


def band(S, L, luecken=()):
    """Name band level, plinth and corner lesenes: the same on all four sides (plinth broken at the openings)."""
    xs = [-L / 2 - 0.06] + [x for g in luecken for x in g] + [L / 2 + 0.06]
    for k in range(0, len(xs), 2):
        S.q(xs[k], xs[k + 1], 0, 0.9, -0.03, 0.14, W.STEIN, 0.06)
    S.q(-L / 2, L / 2, 5.35, 6.35, -0.03, 0.1, NAVY)
    S.q(-L / 2 - 0.1, L / 2 + 0.1, 5.2, 5.42, -0.03, 0.2, W.STEIN, 0.06)
    S.q(-L / 2 - 0.12, L / 2 + 0.12, 6.3, 6.55, -0.03, 0.24, W.STEIN, 0.06)
    for x in (-L / 2 - 0.02, L / 2 - 0.6):
        S.q(x, x + 0.62, 6.55, ZG, -0.03, 0.12, ZIEGELD, 0.04)


def kabeltrasse(S, x, z0, z1, a=0.0):
    """Vertical ladder cable tray with three fat cables, the yellow one on the outside."""
    S.q(x - 0.34, x - 0.28, z0, z1, a, a + 0.32, STAHL); S.q(x + 0.28, x + 0.34, z0, z1, a, a + 0.32, STAHL)
    z = z0 + 0.2
    while z < z1 - 0.1:
        S.q(x - 0.3, x + 0.3, z - 0.03, z + 0.03, a, a + 0.06, STAHL); z += 0.6
    for dx, r, m in ((-0.16, 0.08, SCHWARZ), (0.02, 0.09, SCHWARZ), (0.18, 0.07, W.GELB)):
        S.zyl(x + dx, (z0 + z1) / 2, a + 0.16, r, z1 - z0, m, 'z', 8)
    for z in (z0 + 0.5, (z0 + z1) / 2, z1 - 0.5):
        S.q(x - 0.38, x + 0.38, z - 0.05, z + 0.05, a, a + 0.36, SCHWARZ, 0.02)


def stab(t, a, b, d, m):
    a, b = Vector(a), Vector(b); v = b - a
    o = quader('t', (d, d, v.length), tuple((a + b) / 2), m)
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = v.to_track_quat('Z', 'Y')
    t.append(o); return o


# ------------------------------------------------------------------------------------------------ building
def baue():
    farben(); W.rnd.seed(41); H.LAMPEN.clear()
    V, Hn, R, L = H.seiten(B, T)
    extra = []

    # ================= street front =================
    band(V, B, [(-2.12, 2.12)])
    bb, zk, sti = 4.2, 3.4, 0.8
    V.schnitte.append(W.prisma('s', W.bogen(0, -0.5, bb, zk, sti, 22), -2.6, 2.6, None))      # deep transformer bay
    V.q(-bb / 2 - 0.1, bb / 2 + 0.1, 0, zk + sti + 0.1, -2.62, -2.5, INNEN)
    V.q(-bb / 2, bb / 2, 0, 0.12, -2.6, 0.25, BETON, 0.04)
    V.prisma(W.ring(0, zk, bb / 2, sti, 0.5, 22), -0.03, 0.16, W.STEIN, 0.06)
    V.prisma([(-0.36, zk + sti - 0.1), (0.36, zk + sti - 0.1), (0.52, zk + sti + 0.8), (-0.52, zk + sti + 0.8)], -0.03, 0.34, W.STEIN, 0.07)
    blitz(V, 0, zk + sti + 0.38, 0.34, 0.4, 0.62, W.GELB)
    for x in (-bb / 2 - 0.25, bb / 2 + 0.25):
        V.q(x - 0.34, x + 0.34, zk - 0.42, zk + 0.03, -0.03, 0.24, W.STEIN, 0.06, schief=1.2)
    for x in (-bb / 2 - 0.2, bb / 2 - 0.02):
        streifen(V, x, x + 0.22, 0.15, 2.4, -0.02, 0.08)
    # the transformer in the bay: finned front, lid, three bushings, conservator tank, copper leads into the vault
    V.q(-1.5, 1.5, 0.12, 0.42, -2.45, -0.3, BETON, 0.05)
    V.q(-1.25, 1.25, 0.42, 2.3, -2.25, -0.7, TRAFO, 0.08)
    V.q(-1.38, 1.38, 2.3, 2.46, -2.35, -0.6, TRAFOD, 0.05)
    for k in range(9):
        x = -1.0 + k * 0.25
        V.q(x - 0.04, x + 0.04, 0.6, 2.15, -0.72, -0.28, TRAFOD, 0.02)
    for z in (0.62, 2.12):
        V.zyl(0, z, -0.42, 0.08, 2.3, TRAFOD, 'x', 10)
    for x in (-0.75, 0, 0.75):
        e = isolator(V, x, 2.46, -1.3, 3, 0.17)
        V.zyl(x, e + 0.5, -1.3, 0.05, 1.0, KUPF, 'z', 8)
    V.zyl(0, 2.95, -2.0, 0.3, 1.9, TRAFO, 'x', 16, fase=0.06)
    for x in (-0.6, 0.6):
        V.q(x - 0.06, x + 0.06, 2.46, 2.7, -2.1, -1.9, SCHWARZ)
    # barrier: two striped posts and a striped rail with the danger sign
    for x in (-1.85, 1.85):
        V.zyl(x, 0.6, 0.45, 0.1, 1.2, W.GELB, 'z', 12, fase=0.04); V.zyl(x, 1.24, 0.45, 0.13, 0.1, SCHWARZ, 'z', 12)
        V.zyl(x, 0.06, 0.45, 0.17, 0.12, SCHWARZ, 'z', 12)
    streifen(V, -1.8, 1.8, 0.82, 1.04, 0.38, 0.52)
    V.q(-0.06, 0.06, 1.04, 1.25, 0.42, 0.5, SCHWARZ)
    warnschild(V, 0, 1.55, 0.5, 0.85)
    # left: big warning sign under a lamp; right: switch cabinet under a lamp
    warnschild(V, -3.45, 2.35, 0.0, 1.2)
    V.lampe(-3.45, 3.85, 1.15)
    V.q(2.85, 4.0, 0.9, 2.6, 0, 0.36, mat('metall', '8d9aa0'), 0.06)
    V.q(3.4, 3.45, 1.0, 2.5, 0.36, 0.38, SCHWARZ)
    V.q(2.95, 3.3, 2.1, 2.4, 0.36, 0.39, W.GELB, 0.02)
    V.zyl(3.6, 1.8, 0.4, 0.04, 0.12, W.MESSING, 'a', 8)
    V.lampe(3.45, 3.85, 1.15)
    V.pfeiler(B, 0.9, 5.2, 0.55)
    V.text('WEST SUBSTATION', 0, 5.56, 0.1, 0.56, W.GELB, 0.06)
    for x in (-4.15, 4.15):
        blitz(V, x, 5.85, 0.1, 0.16, 0.62, W.GELB)
    # upper hall: three tall arched steel windows, the middle one taller
    for x, h in ((-2.75, 4.7), (0, 5.15), (2.75, 4.7)):
        hallenfenster(V, x, 7.0, 2.05, h, 1.02, 0.16)
    for x in (-1.38, 1.38):
        V.q(x - 0.26, x + 0.26, 6.55, ZG, -0.03, 0.1, ZIEGELD, 0.04)
    V.gesims(B, ZG)
    # round-topped gable with the lightning medallion, the lightning rod on top
    zg0, zm, rg = ZG + 0.7, 15.0, 1.65
    V.prisma([(-2.7, zg0), (2.7, zg0), (2.7, 14.25), (rg, 14.25)] + W.bogenlinie(0, zm, rg, rg, 16) + [(-rg, 14.25), (-2.7, 14.25)], -0.45, 0.06, W.ZIEGEL)
    V.prisma(W.ring(0, zm, rg, rg, 0.26, 16), -0.5, 0.18, W.STEIN, 0.05)
    for x in (-2.2, 2.2):
        V.q(x - 0.62, x + 0.62, 14.2, 14.48, -0.5, 0.2, W.STEIN, 0.05, schief=0.8)
    V.q(-rg - 0.3, rg + 0.3, zm - 0.2, zm - 0.02, -0.03, 0.14, W.STEIN, 0.04)
    V.zyl(0, zm, 0.08, 1.12, 0.16, W.STEIN, 'a', 28, fase=0.05)
    V.zyl(0, zm, 0.17, 0.98, 0.06, W.GELB, 'a', 28)
    V.zyl(0, zm, 0.19, 0.88, 0.07, NAVY, 'a', 28)
    blitz(V, 0, zm, 0.22, 0.3, 1.35, W.GELB)
    V.zyl(0, zm + rg + 0.62, -0.2, 0.05, 1.3, KUPF, 'z', 8)
    V.kugel(0, zm + rg + 1.3, -0.2, 0.13, KUPF)
    for s in (-1, 1):
        o = quader('t', (0.05, 0.05, 0.7), (s * 0.2, 0.2, zm + rg + 1.05), KUPF, 0, (0, s * 0.45, 0)); V.teile.append(o)

    # ================= right side (seen with the front) =================
    band(R, T, [(-4.0, -2.6)])
    R.tuer(-3.3, 1.2, 2.3, W.DUNKEL, 0.0, 1)
    warnschild(R, -3.3, 3.15, 0.0, 0.8)
    H.wandlampe(R, -1.95, 3.3, 1.2)
    warnschild(R, -1.95, 1.9, 0.0, 0.9)
    Hs.fenster_leicht(R, 2.6, 1.6, 1.6, 2.6, rahmen=FENST, glas_an=True)
    for x in (-2.4, 2.4):
        hallenfenster(R, x, 7.0, 1.9, 4.7, 0.95, 0.16)
    R.pfeiler(T, 0.9, 5.2, 0.55)
    R.gesims(T, ZG)
    kabeltrasse(R, 0.0, 0.9, ZD + 0.35)
    R.q(-T / 2 - 0.1, 0.34, 4.45, 4.55, 0, 0.36, SCHWARZ, 0.02)                                 # tray along the wall from the bay
    R.q(-T / 2 - 0.1, 0.34, 4.55, 4.85, 0, 0.32, STAHL)
    R.fallrohr(4.5, ZG)

    # ================= left side and rear: calmer =================
    band(L, T)
    for x in (-2.4, 2.4):
        hallenfenster(L, x, 7.0, 1.9, 4.7, 0.95, 0.15)
    for x in (-2.6, 2.6):
        Hs.fenster_leicht(L, x, 1.6, 1.6, 2.6, rahmen=FENST)
    L.gesims(T, ZG); L.fallrohr(0.0, ZG)
    H.wandlampe(L, 0.0, 3.2, 1.2)
    band(Hn, B, [(-3.62, -0.38)])
    Hn.loch(-3.6, -0.4, 0, 3.6)
    Hn.q(-3.6, -0.4, 0, 3.6, -0.36, -0.3, W.ZINK)
    for k in range(8):
        Hn.q(-3.56, -0.44, 0.1 + k * 0.44, 0.38 + k * 0.44, -0.31, -0.26, mat('metall', '87919a'), 0.03)
    Hn.q(-3.9, -0.1, 3.6, 4.1, -0.3, 0.2, W.ZINK, 0.06)
    H.wandlampe(Hn, -2.0, 4.5, 1.2)
    Hs.fenster_leicht(Hn, 2.4, 1.6, 1.6, 2.6, rahmen=FENST)
    for x in (-2.4, 2.4):
        Hs.fenster_leicht(Hn, x, 7.2, 1.8, 4.0, rahmen=FENST, sims=True)
    Hn.gesims(B, ZG, False)

    # ================= roof =================
    t = extra
    H.st(t, quader('t', (B - 0.5, T - 0.5, 0.12), (0, 0, ZD + 0.05), W.DACH))
    for (sx, sy, x, y) in ((B + 0.2, 0.55, 0, -T / 2 + 0.22), (B + 0.2, 0.55, 0, T / 2 - 0.22), (0.55, T, -B / 2 + 0.22, 0), (0.55, T, B / 2 - 0.22, 0)):
        H.st(t, quader('t', (sx, sy, 0.34), (x, y, ZD + 0.17), W.STEIN), 0.06)
    F = W.Seite(0, (0, -T / 2 + 0.3), 0)
    for x in (-B / 2 + 0.35, B / 2 - 0.35):
        F.q(x - 0.32, x + 0.32, ZD + 0.3, ZD + 0.85, -0.32, 0.32, W.STEIN, 0.06, schief=1.0)
        F.zyl(x, ZD + 0.95, 0, 0.26, 0.2, STAHL, 'z', 12, fase=0.04)
        e = isolator(F, x, ZD + 1.05, 0, 4, 0.26)
        F.kugel(x, e + 0.12, 0, 0.16, KUPF)
    F.fertig(); t += F.teile
    # steel gantry (H-frame with a truss beam) over the front half
    gy, zb = -1.7, 17.0
    for sx in (-3.55, 3.55):
        for dy in (-0.28, 0.28):
            H.st(t, quader('t', (0.24, 0.24, zb + 0.6 - ZD), (sx, gy + dy, (zb + 0.6 + ZD) / 2), STAHL), 0.05)
        for k in range(3):
            z0 = ZD + 0.3 + k * 1.1
            stab(t, (sx, gy - 0.28, z0), (sx, gy + 0.28, z0 + 1.1), 0.11, STAHL); stab(t, (sx, gy + 0.28, z0), (sx, gy - 0.28, z0 + 1.1), 0.11, STAHL)
        H.st(t, quader('t', (0.7, 0.9, 0.16), (sx, gy, ZD + 0.08), SCHWARZ), 0.05)
    for z in (zb, zb + 0.5):
        H.st(t, quader('t', (7.9, 0.24, 0.22), (0, gy, z), STAHL), 0.05)
    for k in range(9):
        x0 = -3.55 + 7.1 * k / 9; x1 = -3.55 + 7.1 * (k + 1) / 9
        stab(t, (x0, gy, zb if k % 2 == 0 else zb + 0.5), (x1, gy, zb + 0.5 if k % 2 == 0 else zb), 0.12, STAHL)
    H.st(t, kugel('t', 0.12, (3.55, gy, zb + 0.75), mat('leucht', 'ff3a22')))
    # insulator strings hang from the beam and carry the copper busbars back to the transformer
    G = W.Seite(0, (0, gy), 0)
    for x in (-1.4, 0, 1.4):
        isolator(G, x, zb - 0.08, 0, 3, 0.19, haengend=True)
    G.fertig(); t += G.teile
    zs = zb - 0.08 - 3 * 0.22 - 0.21
    for x in (-1.4, 0, 1.4):
        H.st(t, zylinder('t', 0.075, 4.2, (x, gy + 2.1, zs), KUPF, 10, 'y'), 0.02)
    P = W.Seite(0, (0, 0.6), 0)
    for x in (-1.4, 0, 1.4):
        P.q(x - 0.16, x + 0.16, ZD, ZD + 1.6, -0.16, 0.16, STAHL, 0.03)
        isolator(P, x, ZD + 1.6, 0, 4, 0.18)
    P.fertig(); t += P.teile
    # finned transformer at the back
    ty = 3.0
    H.st(t, quader('t', (3.6, 2.4, 0.3), (0, ty, ZD + 0.15), BETON), 0.05)
    H.st(t, quader('t', (2.6, 1.8, 1.9), (0, ty, ZD + 1.25), TRAFO), 0.08)
    H.st(t, quader('t', (2.8, 2.0, 0.16), (0, ty, ZD + 2.28), TRAFOD), 0.05)
    for s in (-1, 1):
        for k in range(6):
            H.st(t, quader('t', (0.5, 0.07, 1.5), (s * 1.55, ty - 0.75 + k * 0.3, ZD + 1.2), TRAFOD), 0.02)
        H.st(t, zylinder('t', 0.07, 1.8, (s * 1.5, ty, ZD + 1.95), TRAFOD, 8, 'y'), 0.02)
    Tr = W.Seite(0, (0, ty - 0.3), 0)
    for x in (-1.0, 0, 1.0):
        e = isolator(Tr, x, ZD + 2.36, 0, 3, 0.17)
    Tr.zyl(0, ZD + 2.95, -0.95, 0.3, 2.0, TRAFO, 'x', 16, fase=0.06)
    for x in (-0.7, 0.7):
        Tr.q(x - 0.06, x + 0.06, ZD + 2.36, ZD + 2.7, -1.05, -0.85, SCHWARZ)
    warnschild(Tr, 0, ZD + 1.25, 0.6, 0.8)
    Tr.fertig(); t += Tr.teile
    for x, xb in ((-1.4, -1.0), (0, 0), (1.4, 1.0)):
        stab(t, (x, gy + 4.2, zs), (xb, ty - 0.3, e), 0.09, KUPF)

    for o in V.teile + R.teile + L.teile + Hn.teile + t:
        if not o.data.materials:
            o.data.materials.append(W.ZIEGEL)
    return Hs.fertigbau('umspannwerk', B, T, ZD, W.ZIEGEL, [V, Hn, R, L], extra)


if __name__ == '__main__':
    H.start('umspannwerk', baue, B, T, HOEHE, weite=16, blick=(0.8, -1.0, 0.3), brenn=50, mz=8.4)
