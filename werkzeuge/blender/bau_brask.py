"""BRASK TOWER (Münzviertel) -> modelle/bau_brask.glb, root 'brask'.

HQ of Brask Construction, the city's landmark: a hammer silhouette. A slim chamfered glass shaft with cold steel fins
and glowing edge lines, a neck of yellow steel X-braces, then a dark head that flares out to the full lot with the
giant yellow BRASK logo on all four faces, a lit visor line and hazard stripes, four claws at the corners and a
striped antenna mast. At the foot a lit lobby behind V-struts, a canopy with hazard stripes, yellow bollards.
Lot 18.48 x 17.66 m, H 170 m (claws and mast above).  Call: python3 bau_brask.py [+bild | +klein]
"""
import math, random
from bau_hilfe_c import *
from wache9 import Seite, prisma, schneide

B, T, H = 18.48, 17.66, 170.0
ZP, ZS, ZN, ZF, ZK = 14.0, 118.0, 138.0, 144.0, 162.0     # podium, shaft, neck, flare, head top
STOCK = 3.8


def kanten(plan):
    """Edges of a chamfered plan (fasenplan order): (p, q, tangent, outward normal, length, is_face)."""
    out = []
    for i in range(len(plan)):
        p, q = plan[i], plan[(i + 1) % len(plan)]
        l = math.hypot(q[0] - p[0], q[1] - p[1]); t = ((q[0] - p[0]) / l, (q[1] - p[1]) / l)
        out.append((p, q, t, (t[1], -t[0]), l, i % 2 == 0))
    return out


def am(p, t, nrm, s, aus, z):
    return Vector((p[0] + t[0] * s + nrm[0] * aus, p[1] + t[1] * s + nrm[1] * aus, z))


def leiste(N, p, t, nrm, s, z0, z1, breit, aus0, aus1, m):
    """Box standing on an edge at distance s from p, from aus0 to aus1 outwards."""
    M = Matrix.Translation(am(p, t, nrm, s, 0, 0)) @ Matrix.Rotation(math.atan2(t[1], t[0]), 4, 'Z')
    N.kasten((-breit / 2, -aus1, z0), (breit / 2, -aus0, z1), m, M)


def warnband(S, x0, x1, z0, z1, a0, a1, w=0.6):
    """Hazard stripes: yellow and black slanted slabs side by side (no overlapping faces)."""
    sch = (z1 - z0) * 0.9

    def clip(poly, xc, innen):
        out = []
        for i in range(len(poly)):
            a, b = poly[i], poly[(i + 1) % len(poly)]
            ia, ib = innen(a[0], xc), innen(b[0], xc)
            if ia:
                out.append(a)
            if ia != ib:
                out.append((xc, a[1] + (b[1] - a[1]) * (xc - a[0]) / (b[0] - a[0])))
        return out
    k = -2
    while x0 + k * w < x1:
        xa = x0 + k * w
        pk = [(xa, z0), (xa + w, z0), (xa + w + sch, z1), (xa + sch, z1)]
        pk = clip(pk, x0, lambda x, c: x >= c - 1e-6)
        pk = clip(pk, x1, lambda x, c: x <= c + 1e-6) if len(pk) > 2 else []
        if len(pk) > 2:
            S.prisma(pk, a0, a1, GELB if k % 2 == 0 else SCHWARZ)
        k += 1


def schaft(teile, N, plan, z0, z1, rnd, abstand=2.3, an=0.1):
    """Glass body with steel fins on the faces, glowing lines on the chamfers, scattered lit window runs."""
    teile.append(platte(plan, z0, z1, GLAS))
    nst = int((z1 - z0) / STOCK)
    for p, q, t, nrm, l, flaeche in kanten(plan):
        if not flaeche:
            leiste(N, p, t, nrm, l / 2, z0 + 0.5, z1 - 0.3, 0.42, -0.05, 0.38, NEON)
            for s in (0.25, l - 0.25):
                leiste(N, p, t, nrm, s, z0, z1, 0.5, -0.05, 0.3, DUNKEL)
            continue
        n = max(2, round(l / abstand))
        for i in range(n + 1):
            leiste(N, p, t, nrm, l * i / n, z0 + 0.3, z1, 0.32, -0.05, 0.8, STAHL)
        for i in range(n):                                                   # lit offices in short vertical runs
            if rnd.random() < 0.4:
                j = rnd.randrange(nst)
                for jj in range(j, min(nst, j + rnd.randint(1, 3))):
                    zz = z0 + jj * STOCK
                    if rnd.random() < 0.85:
                        N.flaeche([am(p, t, nrm, l * (i + f) / n, 0.25, z) for f, z in ((0.1, zz + 0.6), (0.9, zz + 0.6), (0.9, zz + 3.4), (0.1, zz + 3.4))], LICHT)


def baue():
    global GLAS, STAHL, DUNKEL, GRAPHIT, GELB, SCHWARZ, LICHT, NEON
    Hs.farben()
    GLAS, STAHL, DUNKEL, GRAPHIT = mat('glas', '46607e'), mat('metall', '9fb4d8'), mat('metall', '1f2530'), mat('metall', '3a414c')
    GELB, SCHWARZ, LICHT, NEON = mat('lack', 'ffc21a'), mat('lack', '1a1c20'), mat('licht', 'dceaff'), mat('leucht', 'cfe6ff')
    LOGO, ROT = mat('leucht', 'ffc21a'), mat('leucht', 'ff2a1a')
    W.DUNKEL, W.GRUEN = DUNKEL, GRAPHIT
    rnd = random.Random(170)
    teile, N = [], Netz()

    # ================= podium with the lit lobby =================
    P0 = fasenplan(B, T, 2.0)
    sockel = platte(P0, 0, ZP, GRAPHIT)
    V, Hn = Seite(0, (0, 0), T / 2), Seite(PI, (0, 0), T / 2)
    R, L = Seite(PI / 2, (0, 0), B / 2), Seite(-PI / 2, (0, 0), B / 2)
    xl, zl, tl = 6.6, 10.4, 1.8
    V.loch(-xl, xl, 0, zl); V.schnitte[-1].scale.y = tl
    for i in range(7):                                                       # lobby glass wall in a steel grid
        x0 = -xl + i * 2 * xl / 7
        for z0, z1 in ((0.0, 4.0), (4.0, zl - 0.1)):
            N.tafel(V, x0 + 0.08, x0 + 2 * xl / 7 - 0.08, z0 + 0.08, z1 - 0.08, -tl + 0.05, LICHT)
        N.q(V, x0 - 0.08, x0 + 0.08, 0, zl, -tl + 0.04, -tl + 0.22, STAHL)
    N.q(V, -xl, xl, 3.92, 4.08, -tl + 0.04, -tl + 0.25, STAHL)
    N.q(V, -xl, xl, zl - 0.02, zl + 0.0, -tl, 0.0, DUNKEL)
    for x in (-4.4, 0.0, 4.4):                                                  # ceiling lights of the recess
        N.q(V, x - 1.4, x + 1.4, zl - 0.12, zl - 0.02, -1.4, -0.3, NEON)
    # revolving door
    V.zyl(0, 1.7, -tl + 1.2, 1.35, 3.4, LICHT, 'z', 20)
    V.zyl(0, 3.55, -tl + 1.2, 1.5, 0.3, STAHL, 'z', 20, fase=0.06)
    V.zyl(0, 0.06, -tl + 1.2, 1.5, 0.12, STAHL, 'z', 20)
    for k in range(4):
        w = PI / 4 + k * PI / 2
        o = quader('t', (2.6, 0.08, 3.2), (0, -(-tl + 1.2), 1.7), STAHL, 0, (0, 0, w)); V.teile.append(o)
    # V-struts carrying the canopy: robot legs with yellow joints
    for s in (-1, 1):
        N.rippe(V, (s * 3.0, 0.4), (s * 5.6, zl + 0.6), 0.7, 0.2, 0.95, DUNKEL)
        N.rippe(V, (s * 3.0, 0.4), (s * 1.2, zl + 0.6), 0.55, 0.3, 0.85, DUNKEL)
        V.zyl(s * 3.0, 0.62, 0.58, 0.55, 0.9, GELB, 'a', 16, fase=0.05)
        V.q(s * 3.0 - 0.7, s * 3.0 + 0.7, 0, 0.25, 0.1, 1.05, SCHWARZ, 0.04)
    # canopy: a sharp steel slab with hazard stripes on its edge, lights underneath
    V.prisma([(-xl - 1.0, zl + 0.3), (xl + 1.0, zl + 0.3), (xl + 1.0, zl + 1.3), (-xl - 1.0, zl + 1.3)], -0.2, 1.1, DUNKEL)
    warnband(V, -xl - 1.0, xl + 1.0, zl + 0.45, zl + 1.15, 1.1, 1.45, 0.55)
    for x in (-5.0, -2.5, 0.0, 2.5, 5.0):
        V.zyl(x, zl + 0.26, 0.7, 0.28, 0.08, NEON, 'z', 12)
    # fascia with the company name
    V.q(-B / 2 + 2.0, B / 2 - 2.0, zl + 1.3, ZP, -0.03, 0.12, DUNKEL)
    schrift(V, 'BRASK  CONSTRUCTION', 0, zl + 1.75, 0.16, 1.0, STAHL, 0.08, breite=11.0)
    # yellow bollards along the pavement
    for x in (-8.0, -6.0, 6.0, 8.0):
        V.zyl(x, 0.5, 1.25, 0.24, 1.0, GELB, 'z', 14, fase=0.06)
        V.zyl(x, 0.72, 1.25, 0.25, 0.14, SCHWARZ, 'z', 14, fase=0.01)
        V.zyl(x, 1.02, 1.25, 0.12, 0.08, NEON, 'z', 10)
    # sides and back: dark glass panels between fins, a loading door with hazard stripes
    for S, Lw in ((R, T - 4.0), (L, T - 4.0), (Hn, B - 4.0)):
        n = 6
        for i in range(n):
            x0 = -Lw / 2 + i * Lw / n
            N.q(S, x0 + 0.2, x0 + Lw / n - 0.2, 1.0, zl, -0.05, 0.2, LICHT if (S is not Hn and rnd.random() < 0.35) else GLAS)
            N.q(S, x0 - 0.12, x0 + 0.12, 0.0, ZP, -0.05, 0.4, STAHL)
        N.q(S, Lw / 2 - 0.12, Lw / 2 + 0.12, 0.0, ZP, -0.05, 0.4, STAHL)
        N.q(S, -Lw / 2, Lw / 2, zl + 0.3, zl + 0.6, -0.05, 0.4, DUNKEL)
    Hn.q(-2.6, 2.6, 0, 4.4, 0.15, 0.32, mat('metall', '87919a'))
    warnband(Hn, -3.0, 3.0, 4.4, 5.0, 0.15, 0.4, 0.45)
    Hn.lampe(3.4, 4.6, 0.9)
    for S in (V, Hn, R, L):
        S.fertig(); teile += S.teile
        for c in S.schnitte:
            schneide(sockel, c)
    teile.append(sockel)
    teile.append(platte(fasenplan(B + 0.2, T + 0.2, 2.05), ZP - 0.1, ZP + 0.5, STAHL, 0.06))
    teile.append(platte(fasenplan(B - 0.6, T - 0.6, 1.8), ZP + 0.5, ZP + 1.5, GRAPHIT))

    # ================= shaft and neck =================
    ZM = 78.0                                                                 # setback in the shaft
    for (bx, by, c), z0, z1, zb in (((15.8, 15.0, 2.7), ZP + 1.5, ZM, 46.0), ((14.4, 13.6, 2.4), ZM + 0.9, ZS, 100.0)):
        schaft(teile, N, fasenplan(bx, by, c), z0, z1, rnd)
        teile.append(platte(fasenplan(bx + 0.3, by + 0.3, c + 0.06), zb, zb + 1.7, DUNKEL))   # mechanical floor
        teile.append(platte(fasenplan(bx + 0.38, by + 0.38, c + 0.1), zb - 0.4, zb - 0.1, GELB))
        teile.append(platte(fasenplan(bx + 0.5, by + 0.5, c + 0.1), z1 - 0.2, z1 + 0.9, STAHL, 0.06))
        teile.append(platte(fasenplan(bx + 0.58, by + 0.58, c + 0.14), z1 - 0.55, z1 - 0.25, GELB))
    PN = fasenplan(12.0, 11.2, 1.8)
    teile.append(platte(PN, ZS + 0.9, ZN, GRAPHIT))
    for p, q, t, nrm, l, flaeche in kanten(PN):
        if not flaeche:
            leiste(N, p, t, nrm, l / 2, ZS + 1.2, ZN, 0.42, -0.05, 0.38, NEON)
            continue
        for s_ in (0.2, l - 0.2):                                             # black columns at the face edges
            leiste(N, p, t, nrm, s_, ZS + 0.9, ZN, 0.6, -0.05, 0.7, SCHWARZ)
        for z0, z1 in ((ZS + 0.9, (ZS + ZN) / 2), ((ZS + ZN) / 2, ZN)):         # two yellow X-braces per face
            for a_, b_ in ((0.3, l - 0.3), (l - 0.3, 0.3)):
                pa, pb = am(p, t, nrm, a_, 0.45, z0 + 0.4), am(p, t, nrm, b_, 0.45, z1 - 0.4)
                d = pb - pa; mid = (pa + pb) / 2
                M = Matrix.Translation(mid) @ Matrix.Rotation(math.atan2(t[1], t[0]), 4, 'Z') @ Matrix.Rotation(-math.atan2(d.z, (d.x * t[0] + d.y * t[1])), 4, 'Y')
                N.kasten((-d.length / 2, -0.3, -0.3), (d.length / 2, 0.3, 0.3), GELB, M)
            leiste(N, p, t, nrm, l / 2, z0, z0 + 0.6, l - 0.4, -0.05, 0.6, SCHWARZ)

    # ================= flare and head =================
    PH = fasenplan(B, T, 1.6)
    v = [(x, y, ZN) for x, y in PN] + [(x, y, ZF) for x, y in PH]
    f = [list(range(8)), list(range(8, 16))] + [[i, (i + 1) % 8, 8 + (i + 1) % 8, 8 + i] for i in range(8)]
    teile.append(neu('kragen', v, f, DUNKEL))
    teile.append(platte(PH, ZF, ZF + 1.2, DUNKEL))
    teile.append(platte(fasenplan(B - 0.6, T - 0.6, 1.45), ZF + 1.2, ZF + 2.4, LICHT))          # visor line
    teile.append(platte(PH, ZF + 2.4, ZK - 4.0, DUNKEL))
    teile.append(platte(fasenplan(B - 0.8, T - 0.8, 1.6), ZK - 4.0, ZK - 1.0, SCHWARZ))   # core behind the stripes
    teile.append(platte(PH, ZK - 1.0, ZK, DUNKEL))
    teile.append(platte(fasenplan(B + 0.2, T + 0.2, 1.65), ZK - 0.1, ZK + 0.5, STAHL, 0.06))
    for p, q, t, nrm, l, flaeche in kanten(PH):                                # lights along the lower edge
        for i in range(max(1, int(l / 2.2))):
            leiste(N, p, t, nrm, l * (i + 0.5) / max(1, int(l / 2.2)), ZF - 0.25, ZF + 0.05, 0.5, -0.4, 0.1, NEON)
    for k, (S, Lw) in enumerate(((Seite(0, (0, 0), T / 2), B), (Seite(PI / 2, (0, 0), B / 2), T), (Seite(PI, (0, 0), T / 2), B), (Seite(-PI / 2, (0, 0), B / 2), T))):
        fl = Lw - 3.2
        warnband(S, -fl / 2, fl / 2, ZK - 4.0, ZK - 1.0, -0.4, 0.06, 0.75)
        schrift(S, 'BRASK', 0, ZF + 4.6, 0.2, 6.0, LOGO, 0.18, breite=fl - 1.6, hoehe=7.2)
        S.q(-fl / 2 + 0.5, fl / 2 - 0.5, ZF + 3.3, ZF + 3.7, -0.03, 0.22, GELB)
        S.fertig(); teile += S.teile
    # claws on the four corners, leaning inwards, with yellow tips
    for sx, sy in ((1, -1), (-1, -1), (1, 1), (-1, 1)):
        d0 = math.hypot(B / 2 - 0.8, T / 2 - 0.8)
        o = prisma('klaue', [(d0 + 0.2, ZK + 0.5), (d0, ZK + 9.0), (d0 - 2.0, ZK + 20.0), (d0 - 3.2, ZK + 11.0), (d0 - 6.0, ZK + 0.5)], -0.6, 0.6, DUNKEL)
        o.rotation_euler = (0, 0, math.atan2(sy * (T / 2 - 0.8), sx * (B / 2 - 0.8))); teile.append(rd(o, 0.06))
        o = prisma('spitze', [(d0 - 0.88, ZK + 14.6), (d0 - 2.0, ZK + 20.0), (d0 - 2.72, ZK + 14.9)], -0.65, 0.65, GELB)
        o.rotation_euler = (0, 0, math.atan2(sy * (T / 2 - 0.8), sx * (B / 2 - 0.8))); teile.append(o)

    # ================= roof and antenna mast =================
    teile.append(platte(fasenplan(12.4, 11.6, 1.8), ZK + 0.5, H, GRAPHIT))
    teile.append(platte(fasenplan(12.8, 12.0, 1.9), H - 0.4, H + 0.3, STAHL, 0.05))
    teile.append(rd(zylinder('t', 1.8, 4.0, (0, 0, H + 2.3), DUNKEL, 8, r2=1.2), 0.08))
    teile.append(rd(zylinder('t', 0.75, 26.0, (0, 0, H + 17.3), STAHL, 8, r2=0.28), 0.04))
    for k in range(6):
        teile.append(zylinder('t', 0.34, 1.0, (0, 0, H + 26.8 + k), GELB if k % 2 == 0 else SCHWARZ, 8))
    teile.append(zylinder('t', 0.14, 6.0, (0, 0, H + 35.3), STAHL, 6, r2=0.03))
    for z, r in ((H + 12.0, 0.55), (H + 22.0, 0.45)):
        teile.append(rd(zylinder('t', r + 0.35, 0.5, (0, 0, z), DUNKEL, 8), 0.05))
    for dreh in (0, PI / 2):
        teile.append(quader('t', (6.0, 0.18, 0.18), (0, 0, H + 15.0), STAHL, 0, (0, 0, dreh)))
        for s in (-1, 1):
            teile.append(kugel('t', 0.32, (s * 3.0 * math.cos(dreh), s * 3.0 * math.sin(dreh), H + 15.0), ROT, 1))
    for z in (H + 12.6, H + 22.6, H + 38.4):
        teile.append(kugel('t', 0.45 if z < H + 30 else 0.3, (0, 0, z), ROT, 1))

    teile += N.objekte()
    return fuege('brask', teile)


if __name__ == '__main__':
    lauf('brask', baue, B, T, dict(mitte=(0.0, 0, 104.0), weite=92.0, richtung=(0.8, -1.0, 0.06), brenn=40, aufl=(960, 1200)), saat=3)
