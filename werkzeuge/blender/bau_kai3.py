"""PIER 3 FERRY TERMINAL (Harbor Front, across from the piers) -> modelle/bau_kai3.glb, root 'kai3'.

Streamline art deco like a ship: a white hull with a rounded bow front, a navy ground floor, red speed stripes,
ribbon windows, a set-back bridge deck with ship railings, PIER 3 in red letters on the roof edge, and behind it the
clock tower crowned by a glowing ring with a huge 3 (a beacon you see from the whole harbour) and a red pennant.
FERRIES stands on the entrance canopy; life rings and ship lanterns beside the doors. The front looks over
Harbor Front to the water. Lot 8.5 x 13 m, H 14 m.   Call: python3 bau_kai3.py [+bild | +klein]
"""
import math
from bau_hilfe_c import *
from wache9 import Seite

B, T, H = 8.5, 13.0, 14.0
RB = 2.0                                     # rounded bow corners at the front
YT0, YT1 = 2.9, 6.5                          # clock tower at the back, full width minus 1.5 m
XT = 1.8                                     # its half width
YD = YT0                                     # the bridge deck runs from the front to the tower


def plan(d=0.0, t=T, cy=0.0, b=B, r=RB):
    return rundplan(b + 2 * d, t + 2 * d, r + d, (1, 1, 0, 0), 6, 0.0, cy)


def kreis(xc, zc, r, n=24):
    return [(xc + r * math.cos(2 * PI * i / n), zc + r * math.sin(2 * PI * i / n)) for i in range(n)]


def ring(S, xc, zc, r0, r1, a0, a1, m, n=24):
    aussen, innen = kreis(xc, zc, r1, n), kreis(xc, zc, r0, n)
    return S.prisma(aussen + [aussen[0]] + [innen[0]] + innen[::-1], a0, a1, m)


def rettungsring(S, x, z, ROT, WEISS):
    ring(S, x, z, 0.32, 0.55, 0.0, 0.14, ROT, 16)
    for k in range(4):
        w = PI / 4 + k * PI / 2
        S.q(x + 0.43 * math.cos(w) - 0.09, x + 0.43 * math.cos(w) + 0.09, z + 0.43 * math.sin(w) - 0.09, z + 0.43 * math.sin(w) + 0.09, 0.0, 0.17, WEISS)


def reling(aussen, innen, z0, z1, m):
    """Closed flat band between two outlines with the same number of points (a rail round the roof)."""
    n = len(aussen)
    v = [(x, y, z) for z in (z0, z1) for x, y in aussen] + [(x, y, z) for z in (z0, z1) for x, y in innen]
    f = []
    for i in range(n):
        j = (i + 1) % n
        f += [[i, j, n + j, n + i], [2 * n + j, 2 * n + i, 3 * n + i, 3 * n + j], [n + i, n + j, 3 * n + j, 3 * n + i], [j, i, 2 * n + i, 2 * n + j]]
    return neu('r', v, f, m)


def baue():
    Hs.farben()
    WEISS, NAVY, GRANIT = mat('stein', 'f2efe6'), mat('stein', '23385c'), mat('stein', '3e4650')
    ROT, LACKW, DUNKEL, MESSING = mat('stein', 'd8382c'), mat('stein', 'f6f3ec'), mat('stein', '1e252d'), mat('stein', 'e2a83a')
    NEON, GLUT, LICHT = mat('leucht', 'f4fbff'), mat('leucht', 'ffd27a'), mat('licht', 'ffd28a')
    teile, N = [], Netz()

    # ---- hull: plinth, navy ground floor, white upper floors with ribbon windows, red stripes
    teile.append(platte(plan(0.1), 0, 0.45, GRANIT, 0.05, True))
    teile.append(platte(plan(), 0.45, 4.6, NAVY, weich=True))
    teile.append(platte(plan(0.14), 4.6, 5.0, WEISS, 0.05, True))
    teile.append(platte(plan(0.18), 4.72, 4.84, ROT, 0.0, True))
    teile.append(platte(plan(), 5.0, 6.0, WEISS, weich=True))
    teile.append(platte(plan(-0.25), 6.0, 7.9, LICHT, weich=True))
    pfosten(N, plan(-0.25), 1.4, 6.0, 7.9, WEISS, 0.22, 0.16)
    teile.append(platte(plan(), 7.9, 9.0, WEISS, weich=True))
    for z in (8.2, 8.5):
        teile.append(platte(plan(0.06), z, z + 0.1, ROT, 0.0, True))
    teile.append(platte(plan(0.16), 9.0, 9.3, WEISS, 0.05, True))
    # bridge deck, set back from the front and sides, up to the tower: ribbon window, white cap, ship railing round the roof
    td, cd = YD - (-T / 2 + 0.6), (YD + (-T / 2 + 0.6)) / 2
    teile.append(platte(plan(0, td, cd, B - 1.2, RB - 0.6), 9.3, 10.3, WEISS, weich=True))
    teile.append(platte(plan(-0.2, td, cd, B - 1.2, RB - 0.6), 10.3, 11.9, LICHT, weich=True))
    pfosten(N, plan(-0.2, td, cd, B - 1.2, RB - 0.6), 1.2, 10.3, 11.9, WEISS, 0.2, 0.14)
    teile.append(platte(plan(0, td, cd, B - 1.2, RB - 0.6), 11.9, 12.7, WEISS, weich=True))
    teile.append(platte(plan(0.15, td, cd, B - 1.2, RB - 0.6), 12.7, 13.0, NAVY, 0.04, True))
    pfosten(N, plan(-0.15), 1.0, 9.3, 10.4, LACKW, 0.08, 0.07, -0.15)
    for z in (9.85, 10.35):
        teile.append(reling(plan(-0.1), plan(-0.22), z, z + 0.08, LACKW))

    V, Hn = Seite(0, (0, 0), T / 2), Seite(PI, (0, 0), T / 2)
    Re = Seite(PI / 2, (0, 0), B / 2)
    Vt = Seite(0, (0, 0), -YT0)                                             # the tower front, seen over the deck

    # ---- clock tower with navy fins, clock, beacon ring with a huge 3, pennant
    yc = (YT0 + YT1) / 2
    teile.append(rd(quader('t', (2 * XT, YT1 - YT0, 19.6), (0, yc, 9.8), WEISS), 0.08))
    for x in (-XT + 0.25, XT - 0.25):
        Vt.q(x - 0.22, x + 0.22, 9.3, 19.9, -0.05, 0.35, NAVY, 0.05)
    teile.append(rd(quader('t', (2 * XT + 0.4, YT1 - YT0 + 0.4, 0.5), (0, yc, 19.85), NAVY), 0.06))
    teile.append(rd(quader('t', (2 * XT - 0.6, YT1 - YT0 - 0.6, 0.6), (0, yc, 20.4), WEISS), 0.05))
    ring(Vt, 0, 16.0, 1.1, 1.35, 0.25, 0.45, MESSING)
    Vt.prisma(kreis(0, 16.0, 1.1), 0.2, 0.3, LACKW)
    for k in range(12):
        w = 2 * PI * k / 12
        Vt.q(0.92 * math.cos(w) - 0.05, 0.92 * math.cos(w) + 0.05, 16.0 + 0.92 * math.sin(w) - 0.05, 16.0 + 0.92 * math.sin(w) + 0.05, 0.3, 0.34, DUNKEL)
    N.rippe(Vt, (0, 16.0), (0.1, 16.7), 0.1, 0.34, 0.4, DUNKEL); N.rippe(Vt, (0, 16.0), (0.5, 15.8), 0.08, 0.34, 0.4, DUNKEL)
    Vt.q(-0.12, 0.12, 13.0, 14.5, -0.05, 0.25, NAVY, 0.04)
    for k, S in enumerate((Seite(0, (0, yc), 0), Seite(PI, (0, yc), 0))):  # beacon ring, 3 on both faces
        if k == 0:
            ring(S, 0, 23.0, 1.6, 1.95, -0.2, 0.2, NAVY, 28)
            ring(S, 0, 23.0, 1.32, 1.6, -0.12, 0.12, NEON, 28)
            S.prisma(kreis(0, 23.0, 1.32, 24), -0.04, 0.04, NAVY)
        schrift(S, '3', 0, 21.95, 0.08, 2.2, GLUT, 0.06, hoehe=2.1)
        S.fertig(); teile += S.teile
    teile.append(rd(quader('t', (0.5, 0.5, 1.4), (0, yc, 20.95), NAVY), 0.05))
    teile.append(zylinder('t', 0.07, 3.6, (0, yc, 26.4), DUNKEL, 6))
    teile.append(kugel('t', 0.15, (0, yc, 28.25), MESSING, 1))
    teile.append(neu('w', [(0.05, yc, 27.9), (2.4, yc, 27.55), (0.05, yc, 27.2)], [[0, 1, 2]], ROT))
    teile.append(neu('w', [(0.05, yc + 0.02, 27.9), (0.05, yc + 0.02, 27.2), (2.4, yc + 0.02, 27.55)], [[0, 1, 2]], ROT))
    Vd = Seite(0, (0, 0), T / 2 - 0.6)                                      # PIER 3 on the white cap of the bridge deck
    schrift(Vd, 'PIER 3', 0, 11.98, 0.02, 0.62, ROT, 0.05, breite=3.6)
    Vd.fertig(); teile += Vd.teile

    # ---- entrance: glass doors, streamline canopy with FERRIES on it, ship lanterns, life rings
    V.q(-1.5, 1.5, 0.45, 3.4, -0.05, 0.03, LICHT)
    for x in (-1.5, -0.5, 0.5, 1.5):
        N.q(V, x - 0.07, x + 0.07, 0.45, 3.4, -0.05, 0.12, MESSING)
    N.q(V, -1.5, 1.5, 2.55, 2.65, 0.0, 0.1, MESSING)
    can = rundplan(4.2, 1.5, 0.6, (1, 1, 0, 0), 4, 0, -T / 2 - 0.7)
    teile.append(platte(can, 3.55, 3.85, WEISS, 0.05, True))
    teile.append(platte(rundplan(4.3, 1.6, 0.65, (1, 1, 0, 0), 4, 0, -T / 2 - 0.72), 3.62, 3.78, ROT, 0.0, True))
    for x in (-1.2, 0.0, 1.2):
        V.zyl(x, 3.5, 1.0, 0.18, 0.06, GLUT, 'z', 10)
    schrift(V, 'FERRIES', 0, 3.87, 1.0, 0.7, NEON, 0.1, breite=3.6)
    for x in (-1.92, 1.92):
        V.q(x - 0.08, x + 0.08, 2.3, 3.2, -0.05, 0.1, DUNKEL, 0.02)
        V.q(x - 0.16, x + 0.16, 2.35, 2.9, 0.1, 0.4, GLUT, 0.03)
        V.q(x - 0.21, x + 0.21, 2.9, 3.0, 0.08, 0.44, DUNKEL, 0.02)
        rettungsring(V, x, 1.3, ROT, LACKW)
    # ---- back: lit windows; side: portholes and a door
    Hn.q(-2.6, 2.6, 1.0, 3.6, -0.05, 0.03, LICHT)
    for x in (-2.6, -0.87, 0.87, 2.6):
        N.q(Hn, x - 0.07, x + 0.07, 1.0, 3.6, -0.05, 0.12, MESSING)
    for S in (Re, Seite(-PI / 2, (0, 0), B / 2)):
        for y in (-4.0, -1.5, 1.0):
            S.zyl(y, 2.4, 0.0, 0.5, 0.2, MESSING, 'a', 14); S.zyl(y, 2.4, 0.06, 0.38, 0.16, LICHT, 'a', 14)
        if S is not Re:
            S.fertig(); teile += S.teile
    Re.q(3.0, 4.6, 0.45, 3.0, -0.05, 0.08, DUNKEL)
    rettungsring(Re, -2.8, 5.5, ROT, LACKW)
    for S in (V, Vt, Hn, Re):
        S.fertig(); teile += S.teile

    teile += N.objekte()
    o = fuege('kai3', teile)
    while o.data.uv_layers:                                                 # the game needs no UVs: smaller file
        o.data.uv_layers.remove(o.data.uv_layers[0])
    return o


if __name__ == '__main__':
    lauf('kai3', baue, B, T, dict(mitte=(0, 0, 12.0), weite=15.0, richtung=(0.7, -1.0, 0.3), brenn=40, aufl=(960, 900)), saat=6)
