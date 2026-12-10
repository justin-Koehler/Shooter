"""BELL COURT (glockenhof) -> modelle/bau_glockenhof.glb

Call:  python3 werkzeuge/blender/bau_glockenhof.py [+bild]

Narrow, tall brick house (10.73 x 14.41 m, eave 30 m) that ends in a bell tower: the tower rises flush with the street
front, an open belfry with a huge bronze bell on a dark yoke, a tall copper spire with a gold bell as weather vane.
Below: a big arched court gate with green wooden leaves, a hanging gold bell sign, the name in gold on a stone frieze,
an oriel in pale stone running up five floors, tall quoins at the corners.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bau_hilfe_a as A
from bau_hilfe_a import W, Hs, mat, quader, zylinder, kugel, prisma, PI

KEY = 'glockenhof'
B, T, H = 10.73, 14.41, 30.0
GESCHOSSE = (6.9, 10.3, 13.7, 17.1, 20.5, 23.9)


def glocke_pkt(ac, z0, h, b):
    """Bell outline (a, z) for a sign: crown, shoulder, waist, flared lip."""
    r = [(0.12, 1.0), (0.3, 0.97), (0.42, 0.88), (0.45, 0.6), (0.52, 0.3), (0.72, 0.1), (0.75, 0.0)]
    rechts = [(ac + b * x, z0 + h * z) for x, z in r]
    return rechts + [(ac - b * x, z0 + h * z) for x, z in r[::-1]]


def baue():
    WAND = mat('ziegel', 'a84c36')
    W.STEIN = mat('stein', 'e6d3a3')
    HELL = mat('stein', 'efe2bf')
    G = mat('gold', 'e0b04a')
    W.GOLD = G
    BRONZE = mat('gold', 'dca543')
    KUPFER = mat('matt', '3fb39c')
    HOLZ, HOLZD = mat('lack', '2f5a46'), mat('lack', '24463a')
    BIRNE = mat('leucht', 'ffe2a8')
    V, Hk, R, L = Hs.seiten(B, T)

    # ================= street front =================
    V.q(-B / 2, B / 2, 0, 0.8, -0.03, 0.14, W.STEIN, 0.06)
    # the court gate: big arch, stone ring with a fat keystone, green wooden leaves with iron straps
    xb, bb, zk, st = 0.0, 3.8, 3.5, 1.1
    V.lochform(A.bogen(xb, -0.5, bb, zk, st, 22))
    V.prisma(A.ring(xb, zk, bb / 2, st, 0.5, 22), -0.42, 0.18, W.STEIN, 0.07)
    V.prisma([(xb - 0.36, zk + st - 0.1), (xb + 0.36, zk + st - 0.1), (xb + 0.52, zk + st + 0.85), (xb - 0.52, zk + st + 0.85)], -0.42, 0.36, HELL, 0.07)
    for x in (xb - bb / 2 - 0.25, xb + bb / 2 + 0.25):
        V.q(x - 0.36, x + 0.36, zk - 0.45, zk + 0.02, -0.42, 0.26, W.STEIN, 0.06, schief=1.0)
        V.q(x - 0.3, x + 0.3, 0.8, zk - 0.45, -0.03, 0.16, W.STEIN, 0.06, schief=0.5)
    V.prisma(A.bogen(xb, 0.0, bb, zk, st, 22), -0.5, -0.4, HOLZ, 0.02)
    V.q(xb - 0.05, xb + 0.05, 0.0, zk + st - 0.05, -0.4, -0.34, HOLZD)
    for i in range(1, 6):
        x = xb - bb / 2 + bb * i / 6
        if abs(x - xb) > 0.1:
            V.q(x - 0.025, x + 0.025, 0.05, zk + st * math.sqrt(max(0, 1 - ((x - xb) / (bb / 2)) ** 2)) - 0.1, -0.4, -0.37, HOLZD)
    for z in (0.7, 2.4):
        V.q(xb - bb / 2 + 0.1, xb + bb / 2 - 0.1, z, z + 0.16, -0.4, -0.33, W.DUNKEL, 0.02)
    V.q(xb + 0.35, xb + 1.25, 0.05, 2.2, -0.4, -0.36, HOLZD, 0.02)                      # door in the gate
    V.kugel(xb + 0.5, 1.1, -0.3, 0.07, W.MESSING)
    for x in (-2.85, 2.85):
        A.laterne(V, x, 3.3, 0.45, BIRNE, 1.15)
    # hanging bell sign on an iron bracket
    xs = -3.75
    V.q(xs - 0.05, xs + 0.05, 5.0, 5.12, 0.0, 1.45, W.DUNKEL, 0.02)
    o = quader('t', (0.06, 1.0, 0.06), (xs, -0.35, 4.75), W.DUNKEL, 0, (math.radians(-50), 0, 0)); V.teile.append(o)
    for a in (0.55, 1.15):
        V.q(xs - 0.02, xs + 0.02, 4.68, 5.0, a - 0.02, a + 0.02, W.DUNKEL)
    A.profil(V, glocke_pkt(0.85, 3.55, 1.15, 0.8), xs - 0.07, xs + 0.07, G, 0.03)
    V.kugel(xs, 3.45, 0.85, 0.13, G)
    A.merke(V, xs, 4.2, 0.85)
    # notice board on the right
    V.q(3.05, 4.25, 1.3, 2.75, -0.03, 0.1, G, 0.04)
    V.q(3.15, 4.15, 1.4, 2.65, 0.1, 0.12, HOLZ)
    for (x0, x1, z0, z1) in ((3.25, 3.7, 1.9, 2.5), (3.8, 4.05, 2.0, 2.55), (3.3, 4.0, 1.5, 1.8)):
        V.q(x0, x1, z0, z1, 0.12, 0.135, mat('matt', 'f2ead2'))
    # name frieze
    V.q(-B / 2, B / 2, 5.4, 6.25, -0.03, 0.12, W.STEIN)
    V.q(-B / 2 - 0.1, B / 2 + 0.1, 5.2, 5.45, -0.03, 0.24, W.STEIN, 0.06)
    V.q(-B / 2 - 0.12, B / 2 + 0.12, 6.2, 6.45, -0.03, 0.26, W.STEIN, 0.06)
    for x in (-3.0, 3.0):
        V.prisma(glocke_pkt(x, 5.48, 0.7, 0.55), 0.12, 0.2, G, 0.02)
    # windows beside the oriel; the top floor arched
    for z in GESCHOSSE:
        for x in (-3.15, 3.15):
            V.fenster(x, z, 1.45, 2.1, rund=0.5 if z == GESCHOSSE[-1] else 0.0, rollo=True)
    for z in (9.95, 16.75, 23.55):
        V.q(-B / 2, B / 2, z, z + 0.18, -0.03, 0.1, W.STEIN, 0.05)
    # the oriel: pale stone box on a stepped corbel, a bell relief, glass on three sides, copper lean-to roof
    ox, ob, ot = 0.0, 3.0, 1.0
    V.q(ox - 0.6, ox + 0.6, 6.45, 6.8, -0.03, 0.3, HELL, 0.05)
    V.q(ox - 1.05, ox + 1.05, 6.8, 7.2, -0.03, 0.6, HELL, 0.06)
    V.q(ox - 1.45, ox + 1.45, 7.2, 7.55, -0.03, 0.88, HELL, 0.07)
    V.q(ox - ob / 2, ox + ob / 2, 7.55, 23.7, -0.03, ot, HELL, 0.07)
    V.zyl(ox, 8.85, ot, 0.8, 0.16, W.STEIN, 'a', 24, fase=0.05)
    V.prisma(glocke_pkt(ox, 8.35, 0.95, 0.85), ot + 0.08, ot + 0.15, G, 0.02)
    for z in GESCHOSSE[1:5]:
        an = W.rnd.random() < 0.45
        V.q(ox - 1.15, ox + 1.15, z, z + 2.45, ot, ot + 0.03, W.LICHT if an else W.GLAS)
        for (x0, x1, z0, z1) in ((ox - 1.25, ox + 1.25, z - 0.1, z), (ox - 1.25, ox + 1.25, z + 2.45, z + 2.55), (ox - 1.25, ox - 1.15, z, z + 2.45),
                                 (ox + 1.15, ox + 1.25, z, z + 2.45), (ox - 0.04, ox + 0.04, z, z + 2.45), (ox - 1.15, ox + 1.15, z + 1.6, z + 1.68)):
            V.q(x0, x1, z0, z1, ot, ot + 0.08, W.CREME)
        V.q(ox - 1.4, ox + 1.4, z - 0.32, z - 0.1, -0.03, ot + 0.14, W.STEIN, 0.05)
        for s in (-1, 1):                                                       # side lights of the oriel
            o = quader('t', (0.03, 0.55, 2.2), (ox + s * (ob / 2 + 0.01), -ot / 2 - 0.05, z + 1.25), W.LICHT if an else W.GLAS)
            V.teile.append(o)
    V.q(ox - 1.65, ox + 1.65, 23.15, 23.55, -0.03, ot + 0.25, W.STEIN, 0.06)
    A.profil(V, [(0, 23.55), (ot + 0.35, 23.55), (ot + 0.35, 23.8), (0, 25.3)], ox - 1.75, ox + 1.75, KUPFER, 0.06)
    V.kugel(ox, 23.95, ot + 0.3, 0.2, G)
    V.gesims(B, 27.0)
    A.ecksteine(V, B, 0.8, 27.0, 0.75)
    A.text(V, 'BELL COURT', 0, 28.25, 0.12, 1.9, G, 0.07, 'serif')
    # attic: round windows and pinnacles beside the tower
    for s in (-1, 1):
        V.q(s * 4.3 - 0.75, s * 4.3 + 0.75, H - 0.05, H + 0.2, -1.0, 0.12, W.STEIN, 0.05)
        V.q(s * (B / 2 - 0.3) - 0.3, s * (B / 2 - 0.3) + 0.3, H + 0.2, H + 1.0, -0.6, 0.05, W.STEIN, 0.05)
        V.kugel(s * (B / 2 - 0.3), H + 1.25, -0.27, 0.25, G)

    # ================= sides and rear =================
    for S in (R, L):
        S.q(-T / 2, T / 2, 0, 0.8, -0.03, 0.12, W.STEIN, 0.05)
        S.q(-T / 2, T / 2, 4.85, 5.1, -0.03, 0.2, W.STEIN, 0.05)
        S.q(-T / 2, T / 2, 6.0, 6.25, -0.03, 0.22, W.STEIN, 0.05)
        for z in GESCHOSSE:
            for x in (-4.1, 0.0, 4.1):
                A.fenster_einfach(S, x, z, 1.3, 2.0)
        for x in (-4.1, 4.1):
            A.fenster_einfach(S, x, 1.8, 1.3, 2.2, sims=False)
        S.gesims(T, 27.0, konsolen=False)
    for z in GESCHOSSE:
        for x in (-2.8, 2.8):
            A.fenster_einfach(Hk, x, z, 1.3, 2.0, sims=False)
    Hk.tuer(0, 1.2, 2.3, W.DUNKEL, 0.0, 1)
    A.laterne(Hk, 0, 3.3, 0.4, BIRNE, 0.8)
    Hk.gesims(B, 27.0, konsolen=False)

    # ================= the bell tower =================
    extra = []
    A.deckel(extra, B, T, H, W.STEIN, W.DACH)
    tb, z0, zf, zg = 6.4, H, H + 3.4, H + 9.0                                     # width, foot, belfry, cornice
    ty = -T / 2 + tb / 2
    extra.append(quader('turm', (tb, tb, zf - z0 + 0.1), (0, ty, (z0 + zf) / 2 + 0.05), WAND))
    hohl = quader('glockenstube', (tb, tb, zg - zf), (0, ty, (zf + zg) / 2), WAND)
    A.schneide(hohl, quader('s', (tb - 1.3, tb - 1.3, zg - zf + 2), (0, ty, (zf + zg) / 2), None))
    for dreh in (0, PI / 2):
        c = A.prisma('s', A.bogen(0, zf + 0.05, 4.0, zg - 2.05, 1.25, 18), -tb, tb, None)
        if dreh:
            c.rotation_euler = (0, 0, dreh); bpy_update()
            c.location = (0, ty, 0)
        else:
            c.location = (0, ty, 0)
        bpy_update()
        A.schneide(hohl, c)
    extra.append(hohl)
    for k in range(4):
        S = A.Seite(k * PI / 2, (0, ty), tb / 2)
        S.q(-tb / 2 - 0.1, tb / 2 + 0.1, zf - 0.3, zf + 0.05, -0.03, 0.2, W.STEIN, 0.06)
        S.q(-2.1, 2.1, zf + 0.62, zf + 0.8, -0.5, 0.12, W.STEIN, 0.05)               # balustrade in the opening
        for i in range(8):
            x = -1.75 + 3.5 * i / 7
            S.q(x - 0.1, x + 0.1, zf + 0.05, zf + 0.62, -0.4, -0.2, W.STEIN)
        S.prisma(A.ring(0, zg - 2.05, 2.0, 1.25, 0.38, 18), -0.03, 0.16, W.STEIN, 0.04)
        S.prisma([(-0.3, zg - 0.9), (0.3, zg - 0.9), (0.42, zg - 0.1), (-0.42, zg - 0.1)], -0.03, 0.3, HELL, 0.05)
        for x in (-2.25, 2.25):
            S.q(x - 0.3, x + 0.3, zg - 2.45, zg - 2.05, -0.03, 0.24, W.STEIN, 0.05)
        S.gesims(tb, zg - 0.05, False)
        A.ecksteine(S, tb, z0 + 0.2, zg - 0.05, 0.55, (1.0, 1.3), 0.04)
        if k == 0:                                                              # bell emblem on the shaft
            S.zyl(0, z0 + 1.75, 0.0, 1.05, 0.2, W.STEIN, 'a', 24, fase=0.06)
            S.prisma(glocke_pkt(0, z0 + 1.15, 1.2, 1.05), 0.1, 0.18, G, 0.02)
        S.fertig(); extra += S.teile
    # the bell on its yoke, clapper, a lamp below it
    zb = zf + 0.95
    prof = [(r * 1.1, z * 1.1) for r, z in [(0, -0.05), (1.6, -0.05), (1.62, 0.08), (1.42, 0.3), (1.15, 0.75), (1.02, 1.35), (0.98, 1.95), (0.88, 2.3), (0.55, 2.55), (0, 2.62)]]
    extra.append(A.dreh('glocke', prof, (0, ty, zb), BRONZE, 24))
    extra.append(A.dreh('t', [(0, 0), (1.82, 0), (1.82, 0.18), (0, 0.18)], (0, ty, zb + 0.02), G, 24))
    extra.append(A.rd(quader('t', (0.5, 0.3, 0.55), (0, ty, zb + 3.0), BRONZE), 0.06))
    extra.append(A.rd(quader('t', (tb - 0.5, 0.55, 0.5), (0, ty, zb + 3.35), mat('lack', '4a2e1e')), 0.07))
    extra.append(quader('t', (tb - 0.1, tb - 0.1, 0.8), (0, ty, zg + 0.38), WAND))
    extra.append(kugel('t', 0.28, (0, ty, zb + 0.15), W.DUNKEL, 1 if not A.BILD else 2))
    extra.append(zylinder('t', 0.05, 2.4, (0, ty, zb + 1.4), W.DUNKEL, 8))
    extra.append(kugel('t', 0.16, (0, ty, zf + 0.35), BIRNE, 1 if not A.BILD else 2))
    A.merke(None, 0, ty, zf + 0.6)
    # spire: flared copper pyramid, pinnacles on the corners, gold ball and a gold bell as vane
    for (r1, r2, d, z) in ((tb / 2 + 0.85, tb / 2 - 0.05, 0.75, zg + 0.72 + 0.37), (tb / 2 - 0.05, 0.12, 6.6, zg + 1.1 + 3.3)):
        o = zylinder('t', r1 * math.sqrt(2), d, (0, ty, z), KUPFER, 4, 'z', r2 * math.sqrt(2))
        o.rotation_euler = (0, 0, PI / 4); extra.append(A.rd(o, 0.06))
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * (tb / 2 + 0.25), ty + sy * (tb / 2 + 0.25)
            extra.append(A.rd(quader('t', (0.6, 0.6, 0.5), (x, y, zg + 0.95), W.STEIN), 0.05))
            o = zylinder('t', 0.3 * math.sqrt(2), 1.5, (x, y, zg + 1.95), W.STEIN, 4, 'z', 0.02); o.rotation_euler = (0, 0, PI / 4); extra.append(o)
            extra.append(kugel('t', 0.15, (x, y, zg + 2.75), G, 1))
    zs = zg + 1.1 + 6.6
    extra.append(kugel('t', 0.38, (0, ty, zs + 0.1), G, 1 if not A.BILD else 2))
    extra.append(zylinder('t', 0.05, 2.4, (0, ty, zs + 1.4), G, 8, 'z', 0.02))
    vane = A.Seite(0, (0, ty), 0.0)
    vane.q(0.0, 1.2, zs + 1.6, zs + 1.68, -0.03, 0.03, G)
    vane.prisma([(x, z) for x, z in glocke_pkt(0.9, zs + 0.85, 0.7, 0.5)], -0.04, 0.04, G)
    vane.q(-0.6, -0.05, zs + 1.5, zs + 1.78, -0.02, 0.02, G)
    vane.fertig(); extra += vane.teile
    for x in (-3.4, 3.4):                                                       # chimneys on the rear roof
        extra.append(A.rd(quader('t', (0.9, 0.9, 2.0), (x, T / 2 - 1.4, H + 1.0), mat('ziegel', '8e3c2a')), 0.05))
        extra.append(A.rd(quader('t', (1.1, 1.1, 0.18), (x, T / 2 - 1.4, H + 2.05), W.STEIN), 0.05))
    return Hs.fertigbau(KEY, B, T, H, WAND, [V, Hk, R, L], extra)


def bpy_update():
    import bpy
    bpy.context.view_layer.update()


if __name__ == '__main__':
    A.los(KEY, baue, B, T, H, mitte=(0, -2.0, 23.5), weite=21.5, richtung=(0.8, -1.4, 0.18), brenn=40, aufl=(720, 960))
