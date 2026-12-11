"""Volta's head: open, cocky face; silver-white hair standing up in charged spikes (static from the storm), shaved dark
sides, flight goggles pushed up on the forehead (violet lenses), lineworker's radio headset on the left ear only.
Everything here goes into the 'kopf' part (it turns ±0.22 rad in the lobby). Axes as helden.py: z up, she faces −y.
"""
import math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from helden_teile import V, RAD, loft, stab
from helden_form import glied, kugelform, gesicht, H_auf
from held_volta_form import drehteil


def _kappe(c, st, F):
    """Hair volume over the skull; below the hairline it is pulled into the head. Sides (temples, above the ears) shaved:
    second material. -> (object, bvh of the unpulled cap for placing spikes)"""
    kap = []
    for z, cx, cy, rx, yv, yh, n in st:
        if z > c.z - 0.095:
            t = max(0.4, min(1.0, (z - (c.z - 0.095)) / 0.06))
            kap.append((z, cx, cy + 0.004, rx + 0.004 * t + 0.001, yv + 0.006 * t, yh + 0.010 * t, n))
    kap.append((c.z + 0.122 * 0.95 + 0.010, c.x, c.y + 0.012, 0.010, 0.010, 0.012, 2.0))
    o = loft('haar', kap, F['haar'], 30, winkel=80)
    bvh = BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons])
    m = V(c.x, c.y + 0.010, 0)

    def linie(f):                                     # hairline over the yaw angle (0 front, 180 back)
        if f < 50:
            return c.z + 0.050
        if f < 95:
            return c.z + 0.050 - (f - 50) / 45 * 0.050
        return c.z - min(1.0, (f - 95) / 40) * 0.085
    for q in o.data.vertices:
        x, y, z = q.co
        f = math.degrees(math.atan2(abs(x - m.x), -(y - m.y)))
        if z < linie(f):
            q.co.x, q.co.y = m.x + (x - m.x) * 0.80, m.y + (y - m.y) * 0.80
    o.data.materials.append(F['haar2'])               # undercut: shaved sides below the parting
    for p in o.data.polygons:
        x, y, z = p.center
        if abs(x - c.x) > 0.058 and z < c.z + 0.058 and y > c.y - 0.06:
            p.material_index = 1
    return o, bvh


def _spitzen(bvh, hc, F):
    """Charged locks: flat, tapering, with a lightning kink, all swept up and back."""
    rich = lambda f, t: V(math.sin(RAD(f)) * math.cos(RAD(t)), -math.cos(RAD(f)) * math.cos(RAD(t)), math.sin(RAD(t)))

    def auf(d):
        d = d.normalized()
        hit = bvh.ray_cast(hc + d * 0.3, -d)[0]
        return hit if hit else hc + d * 0.09
    T = []

    def zug(knoten, flick, b, kn):
        """Lock along the scalp through (yaw°, elev°, height above the scalp, width factor), then a kinked flick up and back."""
        P, R = [], []
        for i in range(len(knoten) - 1):
            a, c2 = knoten[i], knoten[i + 1]
            for j in range(3):
                t = j / 3
                d = rich(a[0], a[1]).slerp(rich(c2[0], c2[1]), t).normalized()
                P.append(auf(d) + d * (a[2] + (c2[2] - a[2]) * t))
                w = a[3] + (c2[3] - a[3]) * t
                R.append((b * w, b * 0.38))
        e = knoten[-1]; d = rich(e[0], e[1]).normalized()
        p = auf(d) + d * e[2]
        fl = (d * 0.45 + V(-0.10, 0.80, 0.40)).normalized()
        sd = fl.cross(d).normalized()
        for t, sv, w in ((0.0, 0.0, 0.85), (0.35, 0.014, 0.70), (0.60, -0.012, 0.52), (0.82, 0.006, 0.30), (1.0, 0.0, 0.05)):
            P.append(p + fl * flick * t + sd * sv * kn)
            R.append((max(0.0015, b * w), max(0.0012, b * 0.36 * w)))
        T.append(glied('locke', P, R, F['haar'], (P[0] - hc).normalized(), 8, 2.2, True, 1))
    # swept-back pompadour: big volume at the front, the ends flick up behind the crown like sparks
    for f0, hub, fl, b, kn in ((-46, 0.014, 0.085, 0.042, 1), (-22, 0.026, 0.120, 0.048, -1), (4, 0.030, 0.130, 0.050, 1), (28, 0.020, 0.100, 0.044, -1),
                               (50, 0.010, 0.075, 0.038, 1), (-68, 0.006, 0.065, 0.032, -1), (70, 0.004, 0.055, 0.030, 1)):
        hb = math.copysign(180, f0 if f0 else 1) - f0 * 0.8
        zug([(f0, 44, 0.002, 0.75), (f0 * 0.95, 60, 0.018 + hub, 1.0), (f0 * 0.7, 82, 0.016 + hub, 1.0), (hb, 70, 0.010 + hub * 0.6, 0.95),
             (hb, 52, 0.006 + hub * 0.3, 0.9)], fl, b, kn)
    for f0, kn in ((-150, 1), (150, -1), (180, 1)):                                  # nape flicks
        zug([(f0, 40, 0.002, 0.7), (f0, 28, 0.008, 0.9)], 0.050, 0.026, kn)
    for f, t, L, kn in ((-34, 72, 0.085, 1), (-12, 80, 0.070, -1)):                 # two static spikes standing up on her right
        p0 = auf(rich(f, t)); n = rich(f, t).normalized()
        dr = (n + V(-0.15, 0.25, 0.9)).normalized(); sd = dr.cross(n).normalized()
        pts = [p0 - n * 0.01, p0 + dr * L * 0.4 + sd * 0.012 * kn, p0 + dr * L * 0.6 - sd * 0.010 * kn, p0 + dr * L]
        T.append(glied('funke', pts, [(0.020, 0.008), (0.015, 0.006), (0.010, 0.005), (0.0015, 0.0012)], F['haar'], n, 8, 2.2, True, 2))
    # one loose lock falls over the right brow (her left is the headset side)
    p0 = auf(rich(-22, 40))
    pts = [p0 + V(0, 0.004, 0.006), p0 + V(-0.012, -0.022, -0.004), p0 + V(-0.026, -0.028, -0.030), p0 + V(-0.036, -0.022, -0.056)]
    T.append(glied('strähne', pts, [(0.012, 0.005), (0.011, 0.005), (0.007, 0.004), (0.0015, 0.0012)], F['haar'], (0, -1, 0), 8, 2.2, True, 2))
    return T


def kopf(F, AUGE):
    c = AUGE
    T, st = gesicht(c, F, 0.95, 0.80, 0.55, False, 1.25, 1.0, 0.5)
    schaedel = T[0]
    T.append(glied('hals', [V(0, 0.014, 1.38), V(0, 0.010, 1.45), V(0, 0.006, c.z - 0.07)], [0.041, 0.040, 0.038], F['haut'], (0, -1, 0), 14, 2.0, 'flach'))
    kap, bvh = _kappe(c, st, F)
    T.append(kap)
    T += _spitzen(bvh, c + V(0, 0.012, 0.024), F)
    # Flight goggles pushed up on the hairline: copper cups, violet lenses, leather strap round the head
    for s in (-1, 1):
        p, n = H_auf(st, c.x + s * 0.036, c.z + 0.062, 0.006)
        a = (n + V(0, 0, 0.55)).normalized()
        T.append(drehteil('brillenrand', [(0.0, -0.002), (0.024, -0.002), (0.025, 0.006), (0.023, 0.016), (0.018, 0.018)], p, a, F['kupfer'], 18))
        T.append(drehteil('brillenglas', [(0.018, 0.012), (0.017, 0.0175), (0.0, 0.019)], p, a, F['violett'], 18))
    T.append(drehteil('brillensteg', [(0.006, -0.012), (0.006, 0.012)], H_auf(st, c.x, c.z + 0.064, 0.012)[0], V(1, 0, 0), F['leder'], 8))
    gurt = []
    for i in range(25):
        w = 2 * math.pi * i / 24
        x, y = math.sin(w), -math.cos(w)
        rx = 0.078 * 0.95 + 0.006
        gurt.append(V(c.x + x * (rx + (0.004 if abs(x) > 0.7 else 0)), c.y + 0.004 + y * ((0.096 if y < 0 else 0.106) * 0.95 + 0.010), c.z + 0.050 - 0.008 * (1 - y) * 0.5))
    T.append(glied('brillengurt', gurt[3:22], [(0.0035, 0.009)] * 19, F['leder'], (0, 0, 1), 6, 2.0, 'flach', 1))
    # Headset on the left ear: copper-rimmed cup, violet light, mic boom to the mouth corner
    e = V(c.x + 0.074 * 0.95 + 0.004, c.y + 0.010, c.z - 0.016)
    T.append(drehteil('hoerer', [(0.0, 0.0), (0.026, 0.0), (0.030, 0.008), (0.028, 0.020), (0.020, 0.024), (0.0, 0.025)], e, V(1, 0, 0), F['dunkel'], 20))
    T.append(drehteil('hoererring', [(0.031, 0.006), (0.032, 0.012), (0.030, 0.016)], e, V(1, 0, 0), F['kupfer'], 20))
    T.append(drehteil('hoererlicht', [(0.013, 0.024), (0.0, 0.027)], e, V(1, 0, 0), F['violett'], 14))
    T.append(glied('buegel', [e + V(0.012, 0.004, 0.024), e + V(-0.004, 0.006, 0.090), e + V(-0.040, 0.010, 0.128)], [(0.006, 0.003)] * 3, F['dunkel'], (1, 0, 0), 6, 2.0, True, 2))
    mund = H_auf(st, c.x + 0.030, c.z - 0.060, 0.016)[0]
    T.append(glied('mikro', [e + V(0.006, -0.018, -0.012), e + V(-0.004, -0.060, -0.040), mund + V(0.010, 0.0, 0.0)], [0.0032, 0.0030, 0.0028], F['kupfer'], (1, 0, 0), 6, 2.0, True, 3))
    T.append(kugelform('mikrokopf', mund + V(0.006, 0.0, 0.0), (0.008, 0.008, 0.008), F['dunkel'], u=10, v=6))
    return T, schaedel
