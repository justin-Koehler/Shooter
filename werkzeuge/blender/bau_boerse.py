"""EXCHANGE HALL (Münzviertel) -> modelle/bau_boerse.glb, root 'boerse'.

Art deco exchange tower in cream stone, blue and gold: a stone podium with a deep bronze portal behind four giant
columns, a glowing ticker band round the podium, a shaft of continuous stone piers with blue spandrels, two setbacks
with stepped pinnacles, and a crown of three tiers of lit sunburst arches under a gold spire with a blue beacon.
Lot 12.69 x 11.98 m, H 71 m (crown and spire above).  Call: python3 bau_boerse.py [+bild | +klein]
"""
import math, random
from bau_hilfe_c import *
from wache9 import Seite, prisma, bogen, bogenlinie, ring, schneide

B, T, H = 12.69, 11.98, 71.0
ZP = 14.2                                  # top of the podium
STOCK = 3.4


def seiten(bx, by, cx=0.0, cy=0.0):
    """The four wall frames of a box bx x by (front, right, back, left) with their widths."""
    return [(Seite(0, (cx, cy), by / 2), bx), (Seite(PI / 2, (cx, cy), bx / 2), by), (Seite(PI, (cx, cy), by / 2), bx), (Seite(-PI / 2, (cx, cy), bx / 2), by)]


def schaft(teile, N, bx, by, z0, z1, buchten, rnd, eck=1.1, w=0.62, an=0.28, spitzen=0.0):
    """Shaft section: dark core, window panels (some lit) and blue spandrels between continuous stone piers.
    spitzen > 0: the corner piers rise that far above z1 as stepped pinnacles."""
    teile.append(quader('kern', (bx - 0.8, by - 0.8, z1 - z0), (0, 0, (z0 + z1) / 2), KERN))
    n_st = max(1, int((z1 - z0 - 0.6) / STOCK))
    hs = (z1 - z0 - 0.6) / n_st
    for k, (S, L) in enumerate(seiten(bx, by)):
        nb = buchten[k % 2]
        grenzen = [-L / 2 + eck] + [-L / 2 + eck + (L - 2 * eck) * i / nb for i in range(1, nb)] + [L / 2 - eck]
        for i in range(nb):
            xa, xb = grenzen[i] + (w / 2 if i else 0), grenzen[i + 1] - (w / 2 if i < nb - 1 else 0)
            for j in range(n_st):
                zz = z0 + 0.3 + j * hs
                N.tafel(S, xa, xb, zz + 0.95, zz + hs, -0.12, LICHT if rnd.random() < an else GLAS)
                N.q(S, xa - 0.02, xb + 0.02, zz, zz + 0.95, -0.42, 0.02, BLAU)
            N.tafel(S, xa, xb, z0, z0 + 0.3, -0.12, KERNH)
        for x in grenzen[1:-1]:
            N.q(S, x - w / 2, x + w / 2, z0, z1 + 0.25, -0.42, 0.3, STEIN)
            N.q(S, x - w / 2 - 0.04, x + w / 2 + 0.04, z1 + 0.25, z1 + 0.45, -0.42, 0.36, GOLD)
        for s in (-1, 1):                                                        # wide corner piers
            xa, xb = sorted((s * L / 2, s * (L / 2 - eck)))
            N.q(S, xa, xb, z0, z1 + spitzen, -0.42, 0.34, STEIN)
            N.q(S, xa + 0.3, xb - 0.3, z0 + 1.0, z1 + spitzen - 0.6, 0.2, 0.5, GOLD if spitzen else STEIN)
        S.fertig(); teile += S.teile
    # cornice of the section, gold lip
    teile.append(rd(quader('t', (bx + 0.5, by + 0.5, 0.45), (0, 0, z1 + 0.22), STEIN), 0.08))
    teile.append(quader('t', (bx + 0.62, by + 0.62, 0.12), (0, 0, z1 + 0.06), GOLD))
    if spitzen:                                                                  # stepped caps on the corner pinnacles
        for sx in (-1, 1):
            for sy in (-1, 1):
                x, y = sx * (bx / 2 - eck / 2), sy * (by / 2 - eck / 2)
                zt = z1 + spitzen
                for k, (d, h) in enumerate(((eck + 0.84, 0.5), (eck + 0.4, 0.6), (eck - 0.1, 0.7))):
                    teile.append(rd(quader('t', (d, d, h), (x, y, zt + h / 2), GOLD if k == 1 else STEIN), 0.05))
                    zt += h
                teile.append(kugel('t', 0.32, (x, y, zt + 0.25), GOLD, 1))


def bogenkrone(teile, N, bx, by, z0, zs, rz):
    """Crown tier: box from z0 to zs, then two crossing barrel arches (rise rz) - an arched gable on every face,
    each with a gold band, a lit sunburst field and gold rays."""
    teile.append(quader('krone', (bx, by, zs - z0), (0, 0, (z0 + zs) / 2), BLAU))
    for (L, D, dreh) in ((bx, by, 0), (by, bx, PI / 2)):
        o = prisma('bogen', [(-L / 2, zs)] + bogenlinie(0, zs, L / 2, rz, 16)[1:-1] + [(L / 2, zs)], -D / 2, D / 2, BLAU)
        o.rotation_euler = (0, 0, dreh); teile.append(o)
    for S, L in seiten(bx, by):
        hw = L / 2
        S.prisma(ring(0, zs, hw - 0.32, rz - 0.32, 0.32, 16), -0.05, 0.22, GOLD)
        S.prisma(bogenlinie(0, zs, hw - 0.45, rz - 0.45, 14), -0.05, 0.26, LICHTK)
        for k in range(1, 6):
            wk = PI * k / 6
            N.rippe(S, (0, zs), ((hw - 0.4) * math.cos(wk), zs + (rz - 0.4) * math.sin(wk)), 0.2, 0.2, 0.4, GOLD)
        S.prisma(bogenlinie(0, zs, 0.75, 0.75, 8), -0.05, 0.48, GOLD)
        S.q(-hw - 0.08, hw + 0.08, zs - 0.28, zs, -0.03, 0.3, GOLD)
        for x in (-hw * 0.55, 0, hw * 0.55):                                   # gold strips down the tier
            N.q(S, x - 0.12, x + 0.12, z0 + 0.2, zs - 0.28, -0.03, 0.22, GOLD)
        S.fertig(); teile += S.teile


def baue():
    global STEIN, BLAU, KERN, KERNH, GOLD, BRONZE, GLAS, LICHT, LICHTK
    Hs.farben()
    STEIN, BLAU, GOLD, BRONZE = mat('stein', 'e6dcc4'), mat('lack', '5080c0'), mat('gold', 'e9b545'), mat('gold', 'a8743a')
    KERN, KERNH, DUNKEL = mat('lack', '23324c'), mat('lack', '33466a'), mat('metall', '1e2430')
    GLAS, LICHT, LICHTK = W.GLAS, W.LICHT, mat('licht', 'd8e8ff')
    W.STEIN = STEIN
    rnd = random.Random(71)
    teile, N = [], Netz()

    # ================= podium =================
    sockel = quader('sockel', (B, T, ZP - 1.8), (0, 0, (ZP - 1.8) / 2), STEIN)
    V, R, Hn, L = [S for S, _ in seiten(B, T)]
    # the portal: a deep recess, bronze screen with lit glass, three bronze doors, four giant columns
    xp, zp = 4.3, 10.2
    V.loch(-xp, xp, 0.0, zp); V.schnitte[-1].scale.y = 1.3                      # recess 1.3 m deep
    V.q(-xp, xp, 0, zp, -1.25, -1.15, BRONZE)
    for j in range(5):
        for i in range(4):
            x0 = -xp + 0.3 + i * (2 * xp - 0.6) / 4; x1 = x0 + (2 * xp - 0.6) / 4
            z0 = 4.3 + j * (zp - 4.6) / 5; z1 = z0 + (zp - 4.6) / 5
            N.tafel(V, x0 + 0.08, x1 - 0.08, z0 + 0.08, z1 - 0.08, -1.12, LICHT)
    for x in (-2.0, 0.0, 2.0):
        V.q(x - 0.75, x + 0.75, 0.48, 3.9, -1.15, -1.02, BRONZE, 0.03)
        N.q(V, x - 0.05, x + 0.05, 0.6, 3.8, -1.02, -0.96, GOLD)
        V.q(x - 0.62, x + 0.62, 2.8, 3.7, -1.02, -0.98, LICHT)
    V.q(-xp, xp, 3.9, 4.3, -1.15, -0.9, GOLD, 0.03)
    for k in range(3):                                                           # steps, the lowest the widest
        V.q(-xp - 0.9 + k * 0.3, xp + 0.9 - k * 0.3, k * 0.16, (k + 1) * 0.16, -1.2, 1.4 - k * 0.42, STEIN, 0.04, schief=0.2)
    for x in (-3.0, -1.0, 1.0, 3.0):
        V.zyl(x, 0.48 + 0.3, -0.45, 0.62, 0.6, STEIN, 'z', 16, fase=0.05)
        V.zyl(x, 5.0, -0.45, 0.42, 8.4, STEIN, 'z', 14)
        for z in (2.2, 7.4):
            V.zyl(x, z, -0.45, 0.45, 0.14, GOLD, 'z', 14, fase=0.01)
        V.zyl(x, 9.5, -0.45, 0.6, 0.42, GOLD, 'z', 14, r2=0.42, fase=0.04)
        V.q(x - 0.62, x + 0.62, 9.7, zp, -0.95, 0.05, STEIN, 0.04)
    # entablature: gold letters, a gold chevron frieze, the podium corners
    V.q(-xp - 0.4, xp + 0.4, zp, zp + 0.3, -0.03, 0.3, GOLD, 0.04)
    schrift(V, 'EXCHANGE  HALL', 0, zp + 0.55, 0.06, 0.75, GOLD, 0.06, breite=8.4)
    for s in (-1, 1):
        V.q(s * (xp + 0.15), s * (B / 2 + 0.05), 0, ZP - 1.8, -0.03, 0.18, STEIN, 0.05)
        for k in range(4):
            z = 1.6 + k * 2.4
            N.q(V, s * (xp + 0.45), s * (B / 2 - 0.3), z, z + 0.12, 0.18, 0.26, GOLD)
        # bronze torch on a stone pedestal beside the steps (a lamp)
        x = s * 5.6
        V.q(x - 0.45, x + 0.45, 0, 1.1, 0.2, 1.1, STEIN, 0.05)
        V.zyl(x, 2.1, 0.65, 0.1, 2.0, BRONZE, 'z', 10, fase=0.01)
        V.zyl(x, 3.25, 0.65, 0.42, 0.4, GOLD, 'z', 14, r2=0.22, fase=0.02)
        V.kugel(x, 3.55, 0.65, 0.3, mat('leucht', 'ffd690'))
    # side and back: tall bronze-framed windows, a door at the back
    for S, Lw in ((R, T), (L, T), (Hn, B)):
        for x in ((-3.4, 0.0, 3.4) if S is not Hn else (-3.8, 3.8)):
            S.loch(x - 0.9, x + 0.9, 1.2, ZP - 3.2)
            S.q(x - 0.9, x + 0.9, 1.2, ZP - 3.2, -0.3, -0.26, BRONZE)
            for j in range(4):
                z0 = 1.4 + j * (ZP - 4.8) / 4
                N.tafel(S, x - 0.75, x + 0.75, z0, z0 + (ZP - 4.8) / 4 - 0.2, -0.25, LICHT if rnd.random() < 0.3 else GLAS)
            S.q(x - 1.1, x + 1.1, 0.9, 1.2, -0.3, 0.2, STEIN, 0.04)
            S.q(x - 1.1, x + 1.1, ZP - 3.2, ZP - 2.85, -0.03, 0.2, GOLD, 0.03)
        S.q(-Lw / 2, Lw / 2, 0, 0.9, -0.03, 0.12, STEIN, 0.04)
    Hn.loch(-0.9, 0.9, 0, 2.8); Hn.q(-0.9, 0.9, 0, 2.8, -0.3, -0.24, BRONZE)
    Hn.lampe(1.4, 3.1, 0.8)
    for S in (V, R, Hn, L):
        S.fertig(); teile += S.teile
        for c in S.schnitte:
            schneide(sockel, c)
    teile.append(sockel)
    # ticker band round the podium: dark frame, glowing tape, quotes on the front
    zt0, zt1 = ZP - 1.8, ZP - 0.3
    teile.append(quader('t', (B + 0.3, T + 0.3, zt1 - zt0), (0, 0, (zt0 + zt1) / 2), DUNKEL))
    TICK, GRUEN, ROT = mat('leucht', 'ffb040'), mat('leucht', '4cff7a'), mat('leucht', 'ff4a3a')
    for k, (S, Lw) in enumerate(seiten(B + 0.3, T + 0.3)):
        if k == 0:
            for x, txt, m in ((-4.0, 'BRSK ▲ 2.4', GRUEN), (0.15, 'LHV ▼ 0.8', ROT), (4.2, 'IRN ▲ 1.1', TICK)):
                schrift(S, txt, x, zt0 + 0.42, 0.02, 0.7, m, 0.03, breite=3.5)
        else:
            n = int(Lw / 0.9)
            for i in range(n):
                x = -Lw / 2 + 0.3 + i * (Lw - 0.6) / n
                N.tafel(S, x, x + (Lw - 0.6) / n * rnd.uniform(0.35, 0.8), zt0 + 0.5, zt1 - 0.5, -0.02 + 0.06, [TICK, GRUEN, TICK, ROT][rnd.randrange(4)])
        S.fertig(); teile += S.teile
    for z in (zt0 - 0.02, zt1 - 0.1):
        teile.append(quader('t', (B + 0.5, T + 0.5, 0.12), (0, 0, z + 0.06), GOLD))
    teile.append(rd(quader('t', (B + 0.6, T + 0.6, 0.5), (0, 0, ZP - 0.05), STEIN), 0.08))

    # ================= shaft, setbacks =================
    schaft(teile, N, B - 1.0, T - 1.0, ZP + 0.2, 48.0, (5, 5), rnd, spitzen=2.4)
    schaft(teile, N, B - 3.1, T - 3.0, 48.45, 58.4, (4, 4), rnd, eck=0.95, spitzen=1.8)
    schaft(teile, N, B - 5.0, T - 4.9, 58.85, 63.6, (3, 3), rnd, eck=0.8)

    # ================= crown: three tiers of sunburst arches, spire with a blue beacon =================
    bx, by = B - 5.0, T - 4.9
    bogenkrone(teile, N, bx, by, 63.6, 64.1, 3.3)
    bogenkrone(teile, N, bx - 2.1, by - 2.0, 64.1, 67.6, 2.5)
    bogenkrone(teile, N, bx - 3.9, by - 3.7, 67.6, 70.3, 1.7)
    zs = 72.0
    teile.append(rd(zylinder('t', 0.55, 1.2, (0, 0, zs + 0.6), GOLD, 8, r2=0.4), 0.04))
    teile.append(rd(zylinder('t', 0.32, 11.0, (0, 0, zs + 6.7), GOLD, 8, r2=0.05), 0.02))
    for z, r in ((zs + 2.6, 0.5), (zs + 5.2, 0.36)):
        teile.append(rd(zylinder('t', r, 0.22, (0, 0, z), STEIN, 8), 0.03))
    teile.append(kugel('t', 0.55, (0, 0, zs + 3.9), mat('leucht', '6aa8ff'), 2))
    teile.append(kugel('t', 0.16, (0, 0, zs + 12.3), mat('leucht', 'ff3a22'), 1))

    teile += N.objekte()
    return fuege('boerse', teile)


if __name__ == '__main__':
    lauf('boerse', baue, B, T, dict(mitte=(0.0, 0, 40.0), weite=36.0, richtung=(0.8, -1.0, 0.1), brenn=40, aufl=(960, 1100)), saat=5)
