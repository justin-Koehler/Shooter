"""ST. FLORIAN HOSPITAL (klinikum) -> modelle/bau_klinikum.glb

Call:  python3 werkzeuge/blender/bau_klinikum.py [+bild]

Streamline hospital on an 18.43 x 10.55 m lot, eave 14 m. White walls, teal speed bands and ribbon windows.
Loud parts: a round stair tower in the front that carries the big glowing red cross, the drive-in ambulance bay with
a red EMERGENCY canopy, the main entrance under a teal canopy, the name on the roof parapet, and a raised helipad
with a yellow ring, an H and green edge lights, plus a windsock.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bau_hilfe_a as A
from bau_hilfe_a import W, Hs, mat, quader, zylinder, kugel, prisma, PI

KEY = 'klinikum'
B, T, H = 18.43, 10.55, 14.0
BAENDER = ((5.5, 7.1), (8.7, 10.3), (11.9, 13.35))


def band(S, x0, x1, z0, z1, n, R, TEAL):
    """Ribbon window: one long reveal, teal mullions, panes lit or dark, some with a white blind, teal sill."""
    S.loch(x0, x1, z0, z1)
    w = (x1 - x0) / n
    for i in range(n):
        xa, xb = x0 + i * w, x0 + (i + 1) * w
        an = W.rnd.random() < 0.3
        S.q(xa, xb, z0, z1, -0.22, -0.2, W.LICHT if an else W.GLAS)
        if W.rnd.random() < 0.35:
            S.q(xa + 0.05, xb - 0.05, z1 - (z1 - z0) * W.rnd.uniform(0.25, 0.6), z1, -0.2, -0.18, mat('matt', 'f4f1e6'))
    for i in range(n + 1):
        x = x0 + i * w
        S.q(max(x0, x - 0.06), min(x1, x + 0.06), z0, z1, -0.26, -0.13, R)
    S.q(x0, x1, z1 - 0.08, z1, -0.26, -0.13, R)
    S.q(x0 - 0.12, x1 + 0.12, z0 - 0.16, z0, -0.26, 0.12, TEAL, 0.04)


def baue():
    WAND = mat('putz', 'f2f0ea')
    W.STEIN = mat('stein', 'e2e2dc')
    SOCKEL = mat('stein', 'a9adb2')
    TEAL, TEALD = mat('lack', '2a9d96'), mat('lack', '1d6e6a')
    ROT, KREUZ = mat('lack', 'd8302a'), mat('leucht', 'ff2418')
    WEISS = mat('matt', 'fbfbf8')
    BIRNE = mat('leucht', 'fff1d6')
    W.CREME = TEALD
    V, Hk, R, L = Hs.seiten(B, T)

    # ================= street front =================
    xt, rt = -5.2, 1.6                                                         # stair tower
    for (x0, x1) in ((-B / 2, xt - rt), (xt + rt, -3.2), (0.8, 1.6), (8.0, B / 2)):
        V.q(x0, x1, 0, 0.6, -0.03, 0.12, SOCKEL, 0.05)
    # ambulance bay: deep recess, glass doors at the back, red canopy with EMERGENCY, bollards
    A.nische(V, 1.6, 8.0, -0.5, 4.2, 2.8)
    V.q(1.6, 8.0, -0.1, 0.03, -2.8, 0.0, mat('dach', '50555e'))
    for x in (1.75, 7.85):
        V.q(x - 0.07, x + 0.07, 0.03, 0.05, -2.6, 0.0, W.GELB)
    V.q(3.2, 6.4, 0.03, 3.3, -2.8, -2.74, TEALD, 0.02)
    for (xa, xb) in ((3.3, 4.75), (4.85, 6.3)):
        V.q(xa, xb, 0.1, 3.0, -2.74, -2.71, W.LICHT)
    V.q(3.2, 6.4, 3.3, 3.75, -2.8, -2.7, ROT, 0.03)
    V.q(4.6, 5.0, 3.38, 3.68, -2.7, -2.66, WEISS); V.q(4.65, 4.95, 3.33, 3.73, -2.7, -2.66, WEISS)
    V.q(1.7, 7.9, 4.12, 4.18, -2.6, -0.2, BIRNE)                                # glowing bay ceiling
    V.q(1.2, 8.6, 4.2, 4.6, -0.03, 1.4, W.STEIN, 0.06)                          # canopy slab
    V.q(1.15, 8.65, 4.15, 4.9, 1.3, 1.45, ROT, 0.05)                            # red fascia
    A.text(V, 'EMERGENCY', 5.25, 4.3, 1.45, 0.5, WEISS, 0.03)
    V.q(1.75, 2.55, 4.43, 4.67, 1.45, 1.49, WEISS); V.q(2.03, 2.27, 4.15 + 0.03, 4.92 - 0.03, 1.45, 1.49, WEISS)
    for x in (2.7, 5.0, 7.3):
        V.zyl(x, 4.13, 0.75, 0.2, 0.05, BIRNE, 'z', 12, fase=0.01)
    for x in (1.2, 8.4):
        V.zyl(x, 0.5, 0.5, 0.15, 1.0, ROT, 'z', 12, fase=0.05)
        V.zyl(x, 0.62, 0.5, 0.155, 0.16, WEISS, 'z', 12, fase=0.01)
    A.merke(V, 3.3, 4.1, 0.75); A.merke(V, 6.6, 4.1, 0.75)
    # main entrance: shallow recess, glass doors, teal canopy, two lamps
    A.nische(V, -3.0, 0.6, -0.5, 3.3, 0.6)
    V.q(-3.0, 0.6, -0.1, 0.15, -0.6, 0.6, W.STEIN, 0.03)
    V.q(-2.9, 0.5, 0.15, 3.2, -0.6, -0.56, TEALD)
    for (xa, xb) in ((-2.8, -1.95), (-1.85, -0.25), (-0.15, 0.4)):
        V.q(xa, xb, 0.2, 2.6, -0.56, -0.53, W.LICHT)
    V.q(-2.8, 0.4, 2.7, 3.1, -0.56, -0.53, W.LICHT)
    V.q(-3.3, 0.9, 3.3, 3.62, -0.03, 1.3, TEAL, 0.08)
    V.q(-3.25, 0.85, 3.62, 3.7, -0.03, 1.2, WEISS, 0.02)
    for x in (-3.35, 0.95):
        A.laterne(V, x, 2.5, 0.4, BIRNE, 0.8)
    # ground floor windows left of the tower
    band(V, -8.6, -7.3, 1.2, 3.4, 1, TEALD, TEAL)
    # floor band and speed lines
    for (x0, x1) in ((-B / 2, xt - rt), (xt + rt, B / 2)):
        V.q(x0, x1, 4.6, 4.95, -0.03, 0.16, TEAL, 0.05)
    # ribbon windows on all floors
    for (z0, z1) in BAENDER:
        band(V, -3.2, 8.6, z0, z1, 10, TEALD, TEAL)
        band(V, -8.6, -7.3, z0, z1, 1, TEALD, TEAL)
    for z in (13.6, 13.82):
        V.q(xt + rt, B / 2, z, z + 0.1, -0.03, 0.08, TEAL)
    # the stair tower: white drum, glass-block strip, teal rings, the red cross on top
    zt = 15.6
    at = -0.3                                                                 # centre behind the wall face: front at 1.3 m
    V.zyl(xt, zt / 2, at, rt, zt, WAND, 'z', 24, fase=0.05)
    V.q(xt - 0.38, xt + 0.38, 1.0, 14.6, 1.18, 1.33, TEALD, 0.03)
    for i in range(12):
        z = 1.1 + i * (13.4 / 12)
        V.q(xt - 0.3, xt + 0.3, z, z + 13.4 / 12 - 0.08, 1.3, 1.32, W.LICHT if i % 3 else W.GLAS)
    for z in (4.4, zt - 1.2, zt - 0.7):
        V.zyl(xt, z, at, rt + 0.1, 0.14, TEAL, 'z', 24, fase=0.03)
    V.zyl(xt, zt, at, rt + 0.2, 0.3, TEAL, 'z', 24, fase=0.06)
    zk, ak = zt + 2.0, 0.0
    for x in (xt - 0.5, xt + 0.5):
        V.q(x - 0.08, x + 0.08, zt, zk - 1.0, ak - 0.08, ak + 0.08, TEALD)
    V.zyl(xt, zk, ak, 1.6, 0.26, TEAL, 'a', 32, fase=0.06)
    V.zyl(xt, zk, ak, 1.45, 0.32, WEISS, 'a', 32, fase=0.04)
    for d in (1, -1):
        a0 = ak + d * 0.16
        V.q(xt - 1.05, xt + 1.05, zk - 0.34, zk + 0.34, min(a0, a0 + d * 0.07), max(a0, a0 + d * 0.07), KREUZ)
        V.q(xt - 0.34, xt + 0.34, zk - 1.05, zk + 1.05, min(a0, a0 + d * 0.07), max(a0, a0 + d * 0.07), KREUZ)
    A.merke(V, xt, zk, 0.4)
    # name on a raised parapet
    V.q(-3.4, 8.9, H - 0.05, H + 1.35, -0.35, 0.1, WAND, 0.05)
    V.q(-3.5, 9.0, H + 1.35, H + 1.55, -0.45, 0.18, TEAL, 0.05)
    A.text(V, 'ST. FLORIAN HOSPITAL', 2.75, H + 0.3, 0.1, 0.82, TEALD, 0.05)

    # ================= sides =================
    for S in (R, L):
        S.q(-T / 2, T / 2, 0, 0.6, -0.03, 0.1, SOCKEL, 0.04)
        S.q(-T / 2, T / 2, 4.6, 4.95, -0.03, 0.14, TEAL, 0.04)
        for (z0, z1) in BAENDER:
            band(S, -2.6, 2.6, z0, z1, 4, TEALD, TEAL)
        A.fenster_einfach(S, 0.0, 1.4, 2.4, 2.0, sims=False)
    for z in (13.6, 13.82):
        R.q(-T / 2, T / 2, z, z + 0.1, -0.03, 0.08, TEAL)
    # ================= rear: service door, plain windows =================
    Hk.tuer(-6.0, 1.3, 2.3, TEALD, 0.0, 1)
    A.laterne(Hk, -6.0, 3.3, 0.4, BIRNE, 0.8)
    for (z0, z1) in BAENDER:
        for x in (-6.5, -2.2, 2.2, 6.5):
            A.fenster_einfach(Hk, x, z0, 1.6, z1 - z0, sims=False)
    Hk.q(-B / 2, B / 2, 4.6, 4.95, -0.03, 0.1, TEAL)

    # ================= roof: coping, helipad, windsock, plant =================
    extra = []
    A.deckel(extra, B, T, H, W.STEIN, mat('dach', '6a6f76'))
    zr = H + 0.27
    hx, hy, hr, zh = 3.4, 0.4, 4.4, zr + 1.5
    for k in range(6):
        w = k * PI / 3 + PI / 6
        extra.append(A.rd(quader('t', (0.35, 0.35, zh - zr), (hx + 3.0 * math.cos(w), hy + 3.0 * math.sin(w), (zh + zr) / 2), W.DUNKEL), 0.05))
    extra.append(A.dreh('t', [(0, 0), (hr, 0), (hr + 0.1, 0.15), (hr, 0.32), (0, 0.32)], (hx, hy, zh - 0.32), mat('dach', '50555e'), 28))
    extra.append(A.dreh('t', [(hr - 0.05, -0.02), (hr + 0.16, -0.02), (hr + 0.16, 0.34), (hr - 0.05, 0.34)], (hx, hy, zh - 0.32), W.GELB, 28, True, False))
    extra.append(A.dreh('t', [(3.3, 0.005), (3.75, 0.005), (3.75, 0.035), (3.3, 0.035), (3.3, 0.005)], (hx, hy, zh), W.GELB, 28, False, False))
    for (sx, sy, lx, ly) in ((-0.85, 0, 0.42, 2.7), (0.85, 0, 0.42, 2.7), (0, 0, 1.3, 0.42)):
        extra.append(quader('t', (lx, ly, 0.03), (hx + sx, hy + sy, zh + 0.015), WEISS))
    for k in range(10):
        w = k * PI / 5
        extra.append(kugel('t', 0.09, (hx + (hr - 0.15) * math.cos(w), hy + (hr - 0.15) * math.sin(w), zh + 0.08), mat('leucht', '5cff8a'), 1))
    wx, wy = -1.4, 3.6                                                         # windsock
    extra.append(A.rd(zylinder('t', 0.06, 4.2, (wx, wy, zr + 2.1), W.ZINK, 8), 0.01))
    for k, (farbe, r1, r2) in enumerate((('e8562a', 0.36, 0.3), ('fbfbf8', 0.3, 0.24), ('e8562a', 0.24, 0.18))):
        o = zylinder('t', r1, 0.55, (wx + 0.35 + k * 0.55, wy, zr + 4.0 - k * 0.12), mat('lack', farbe), 12, 'x', r2)
        o.rotation_euler = (0, PI / 2 + 0.2, 0); extra.append(o)
    extra.append(A.rd(quader('t', (2.2, 1.6, 2.2), (xt, T / 2 - 1.6, zr + 1.1), WAND), 0.07))
    extra.append(A.rd(quader('t', (2.5, 1.9, 0.2), (xt, T / 2 - 1.6, zr + 2.3), TEAL), 0.05))
    for x in (-8.0, -2.4):
        extra.append(A.rd(quader('t', (1.4, 1.0, 0.9), (x, -1.0, zr + 0.45), mat('metall', 'c9ccd0')), 0.07))
        extra.append(zylinder('t', 0.32, 0.04, (x, -1.0, zr + 0.92), W.DUNKEL, 14))
    return Hs.fertigbau(KEY, B, T, H, WAND, [V, Hk, R, L], extra)


if __name__ == '__main__':
    A.los(KEY, baue, B, T, H, mitte=(0, -1.0, 9.0), weite=15.5, richtung=(0.8, -1.4, 0.3), brenn=40)
