"""Volta, "The Storm Wing" (#b48cff): leichter Fluganzug, Perlmutt-Platten, Flugrucken mit zwei gepfeilten Schwingen,
Kupferspulen an den Stulpen (Kettenblitz), Blitzstab in der Rechten, linke Faust in der Hüfte. 1.75 m.
Aufbau wie Funke (helden.py): rumpf -> kopf, arm_l, arm_r, waffe (Blitzstab); bein_l, bein_r.
"""
import math
from mathutils import Vector, Matrix
from gemeinsam import mat, kugel
from helden_teile import (V, RAD, loft, band, auf_rumpf, strang, riemen, schale, faust, ellbogen, spx, backe,
                          kasten, prisma, stab, rohr, ball, huelle, an, weich, glieder, stiefel)

ST = [   # (z, cx, cy, rx, ry_vorn, ry_hinten, n)
    (0.80, 0, 0.010, 0.105, 0.070, 0.085, 2.2),
    (0.86, 0, 0.008, 0.142, 0.096, 0.112, 2.4),
    (0.94, 0, 0.004, 0.144, 0.098, 0.110, 2.4),
    (1.04, 0, 0.000, 0.120, 0.086, 0.090, 2.3),
    (1.14, 0, -0.004, 0.140, 0.104, 0.096, 2.4),
    (1.24, 0, -0.010, 0.166, 0.124, 0.100, 2.5),
    (1.32, 0, -0.008, 0.182, 0.112, 0.096, 2.7),
    (1.39, 0, 0.000, 0.166, 0.092, 0.088, 2.7),
    (1.43, 0, 0.004, 0.120, 0.072, 0.072, 2.4),
    (1.455, 0, 0.006, 0.070, 0.058, 0.058, 2.1),
]


HELM = [
    (1.520, 0, 0.020, 0.068, 0.072, 0.078, 2.2),
    (1.555, 0, 0.012, 0.089, 0.098, 0.108, 2.3),
    (1.600, 0, 0.012, 0.095, 0.104, 0.120, 2.3),
    (1.645, 0, 0.018, 0.089, 0.097, 0.124, 2.2),
    (1.682, 0, 0.026, 0.066, 0.070, 0.104, 2.1),
    (1.704, 0, 0.034, 0.024, 0.028, 0.052, 2.0),
]


def farben():
    return dict(anzug=mat('matt', '262a4c'), anzug2=mat('matt', '1c1f38'), platte=mat('lack', 'ece8f5'), violett=mat('leucht', 'b48cff'),
                kupfer=mat('chrom', 'c8773a'), dunkel=mat('panzer', '2b2e3a'), glas=mat('glas', '150f26'), haar=mat('matt', 'c9b4ff'),
                gurt=mat('gummi', '1a1b22'), stiefel=mat('panzer', '2a2d48'), sohle=mat('gummi', '111214'), hand=mat('gummi', '23243a'))


def linie(name, pts, F, r=0.0042, teil=3):
    """Leuchtende Naht (violett) durch Punkte."""
    from helden_teile import kurve
    p = kurve(pts, teil)
    return strang(name, p, [r] * len(p), F['violett'], (0, 0, 1), 6, kappen='flach', winkel=70)


def bein(sx, F, vor):
    P = V(sx * 0.088, 0, 0.87); K = V(sx * 0.100, -0.015 + vor * 0.55, 0.49); U = V(sx * 0.112, 0.010 + vor * 0.85, 0.30)
    T = [strang('schenkel', [P + V(0, 0, 0.02), P.lerp(K, 0.45) + V(sx * 0.006, -0.004, 0), K], [(0.085, 0.084), (0.073, 0.072), (0.056, 0.056)],
                F['anzug'], (0, -1, 0), 14),
         strang('schienbein', [K, K.lerp(U, 0.35) + V(0, 0.008, 0), U], [(0.057, 0.057), (0.064, 0.064), (0.050, 0.050)], F['anzug'], (0, -1, 0), 14)]
    kn = (K - P).normalized(); vo = V(0, -1, 0) - kn * kn.dot(V(0, -1, 0))
    T.append(schale('knie', K + vo.normalized() * 0.052 + V(0, 0, 0.012), vo, kn.cross(V(0, -1, 0)), (0.085, 0.085, 0.024), F['platte'], 0.008))
    sn = (U - K).normalized(); vs = V(0, -1, 0) - sn * sn.dot(V(0, -1, 0))
    T.append(schale('schiene', K.lerp(U, 0.55) + vs.normalized() * 0.05, vs, sn.cross(V(0, -1, 0)), (0.07, 0.15, 0.022), F['platte'], 0.008))
    T.append(linie('naht', [P + V(sx * 0.085, 0.0, -0.06), P.lerp(K, 0.5) + V(sx * 0.074, 0, 0), K + V(sx * 0.058, 0.004, 0.03)], F))
    st = stiefel(sx * 0.112, F, 0.80, 0.40, laschen=False)
    T += st
    T.append(stab('duese', V(sx * 0.112, 0.075, 0.07), V(sx * 0.112, 0.098, 0.06), 0.026, F['dunkel'], 12, r2=0.022, fase=0.003))
    T.append(stab('duesenlicht', V(sx * 0.112, 0.098, 0.06), V(sx * 0.112, 0.101, 0.059), 0.018, F['violett'], 12))
    for o in st + T[-2:]:
        o.location.y += vor
    return T, P


def arm(sx, S, Wg, pol, F, hand):
    E = ellbogen(S, Wg, 0.29, 0.27, pol)
    u = (E - S).normalized(); f = (Wg - E).normalized()
    T = [ball('schulter', 0.062, S, F['anzug'], 2),
         strang('oberarm', [S, E], [(0.050, 0.049), (0.044, 0.043)], F['anzug'], (0, -1, 0), 12),
         ball('ellbogen', 0.043, E, F['anzug'], 2),
         strang('unterarm', [E, Wg - f * 0.04], [(0.043, 0.042), (0.040, 0.039)], F['anzug'], (0, -1, 0), 12)]
    T.append(strang('kappe', [S + V(sx * 0.006, 0, 0.066), S + V(0, 0, 0.038), S + u * 0.02, S + u * 0.085],
                    [(0.034, 0.03), (0.074, 0.068), (0.082, 0.075), (0.074, 0.068)], F['platte'], (0, -1, 0), 16, n=2.1))
    T.append(strang('kappenrand', [S + u * 0.07, S + u * 0.088], [(0.077, 0.070), (0.075, 0.068)], F['violett'], (0, -1, 0), 16, n=2.1, kappen='flach'))
    # Stulpe mit Kupferspulen (der Kettenblitz)
    a, b = Wg - f * 0.175, Wg + f * 0.004
    T.append(strang('stulpe', [a, a.lerp(b, 0.5), b], [(0.060, 0.056), (0.058, 0.055), (0.052, 0.050)], F['platte'], (0, -1, 0), 14, n=2.3))
    for t in (0.22, 0.42, 0.62):
        T.append(strang('spule', [a.lerp(b, t), a.lerp(b, t + 0.07)], [(0.064, 0.061)] * 2, F['kupfer'], (0, -1, 0), 14, kappen='flach'))
    T.append(strang('spulenlicht', [a.lerp(b, 0.32), a.lerp(b, 0.35)], [(0.062, 0.059)] * 2, F['violett'], (0, -1, 0), 14, kappen='flach'))
    T.append(strang('spulenlicht', [a.lerp(b, 0.52), a.lerp(b, 0.55)], [(0.062, 0.059)] * 2, F['violett'], (0, -1, 0), 14, kappen='flach'))
    return T + hand, E


def kopf(F):
    T = [strang('hals', [V(0, 0.006, 1.40), V(0, 0.006, 1.52)], [0.047, 0.045], F['anzug2'], (0, -1, 0), 12, kappen='flach'),
         loft('helm', HELM, F['platte'], 24, winkel=60)]
    bogen = lambda r, k, z, w0, w1, n=9, dz=0.0: [V(k * r * math.sin(RAD(w)), 0.010 - r * math.cos(RAD(w)), z + dz * (abs(w) / max(abs(w0), abs(w1)))) for w in
                                              [w0 + (w1 - w0) * i / (n - 1) for i in range(n)]]
    T.append(strang('kinn', bogen(0.104, 0.88, 1.543, -80, 80, 9, 0.02), [(0.016, 0.034)] * 9, F['platte'], (0, 0, 1), 10, n=3.0))
    T.append(strang('kinnlicht', bogen(0.118, 0.88, 1.538, -40, 40, 7, 0.01), [(0.004, 0.004)] * 7, F['violett'], (0, 0, 1), 6, kappen='flach'))
    T.append(strang('visier', bogen(0.112, 0.9, 1.596, -76, 76, 9, 0.014), [(0.010, 0.024)] * 9, F['glas'], (0, 0, 1), 10, n=3.0))
    T.append(strang('visierlicht', bogen(0.128, 0.9, 1.592, -68, 68, 9, 0.016), [(0.005, 0.0075)] * 9, F['violett'], (0, 0, 1), 8, kappen='flach'))
    kamm = [V(0, -0.098, 1.640), V(0, -0.070, 1.682), V(0, 0.0, 1.705), V(0, 0.075, 1.684), V(0, 0.115, 1.630)]
    T.append(riemen('kamm', kamm, 0.016, 0.008, F['violett'], V(0, 0.01, 1.588)))
    for sx in (1, -1):        # gepfeilte Flügel an den Schläfen
        prof = [(-0.020, -0.012), (0.030, 0.008), (0.135, 0.062), (0.098, 0.040), (0.145, 0.032), (0.085, 0.006), (0.050, -0.030)]
        o = prisma('schlaefe', prof, 0.012, F['platte'], 0.003, ebene='yz')
        o.location = (sx * 0.094, 0.0, 1.598)
        o.rotation_euler = (0, sx * RAD(10), 0)
        T.append(o)
        T.append(linie('schlaefenlicht', [V(sx * 0.10, 0.03, 1.606), V(sx * 0.104, 0.09, 1.636), V(sx * 0.106, 0.132, 1.659)], F, 0.0035, 2))
    zopf = [V(0, 0.10, 1.625), V(0, 0.145, 1.585), V(0.008, 0.175, 1.50), V(0.016, 0.17, 1.40), V(0.02, 0.15, 1.33)]
    from helden_teile import kurve
    zp = kurve(zopf, 3)
    T.append(strang('zopf', zp, [0.034 - 0.024 * i / (len(zp) - 1) for i in range(len(zp))], F['haar'], (0, 0, 1), 10, n=2.0))
    T.append(rohr('zopfring', zp[1] - (zp[2] - zp[0]).normalized() * 0.012, zp[1] + (zp[2] - zp[0]).normalized() * 0.012, 0.037, 0.02, F['kupfer'], 12))
    return T


def feder(name, wurzel, richtung, normal, L, B, F):
    """Spitze Federklinge (Perlmutt) mit leuchtendem Kiel."""
    r = Vector(richtung).normalized(); n = Vector(normal); n = (n - r * n.dot(r)).normalized()
    prof = [(0.0, -B * 0.5), (L * 0.70, -B * 0.42), (L, 0.0), (L * 0.78, B * 0.30), (0.0, B * 0.5)]
    o = prisma(name, prof, 0.016, F['platte'], 0.004)
    an(o, wurzel, r, r.cross(n))
    return [o, stab('kiel', wurzel + r * L * 0.12 + n * 0.009, wurzel + r * L * 0.80 + n * 0.009, 0.0055, F['violett'], 6)]


def schwinge(F):
    """Linke Schwinge (+x) am Flugrucken: drei gefächerte Federklingen; das Gegenstück entsteht durch Spiegeln."""
    R0 = V(0.085, 0.225, 1.33)
    s = V(0.76, 0.10, 0.64).normalized()
    c = V(0, 0.22, -1.0); c = (c - s * c.dot(s)).normalized()
    nw = s.cross(c)
    T = []
    for k, (w, L, B) in enumerate(((-10, 0.60, 0.088), (14, 0.51, 0.078), (36, 0.40, 0.066))):
        r = Matrix.Rotation(RAD(w), 3, nw) @ s
        T += feder('feder', R0 + c * 0.03 * k + nw * 0.012 * (k - 1), r, nw, L, B, F)
    T.append(stab('gelenk', R0 + c * 0.03 - nw * 0.04, R0 + c * 0.03 + nw * 0.04, 0.042, F['dunkel'], 14, fase=0.004))
    T.append(rohr('gelenkring', R0 + c * 0.03 + nw * 0.026, R0 + c * 0.03 + nw * 0.042, 0.046, 0.02, F['kupfer'], 14))
    return T


def blitzstab(Hc, d, F):
    """Wurfstab: Schaft, Griff, Kupferspule und gegabelte Spitze mit leuchtendem Kern."""
    d = Vector(d).normalized()
    a, b = Hc - d * 0.70, Hc + d * 0.62
    q = d.orthogonal().normalized()
    T = [stab('stab', a + d * 0.03, b - d * 0.10, 0.0145, F['dunkel'], 10),
         stab('griff', Hc - d * 0.08, Hc + d * 0.09, 0.019, F['gurt'], 10),
         stab('fuss', a, a + d * 0.05, 0.004, F['kupfer'], 8, r2=0.016)]
    for t in (0.0, 0.035, 0.07):
        T.append(stab('stabspule', b - d * (0.20 - t), b - d * (0.185 - t), 0.026, F['kupfer'], 12))
    T.append(stab('stablicht', b - d * 0.20, b - d * 0.11, 0.019, F['violett'], 10))
    T.append(stab('kopf', b - d * 0.11, b - d * 0.07, 0.024, F['platte'], 12, r2=0.02))
    for k in range(3):
        w = 2 * math.pi * k / 3
        r = q * math.cos(w) + d.cross(q) * math.sin(w)
        T.append(stab('zinke', b - d * 0.075 + r * 0.012, b + r * 0.032, 0.008, F['kupfer'], 6, r2=0.002))
    T.append(ball('kern', 0.019, b - d * 0.035, F['violett'], 1))
    return T


def volta():
    F = farben()
    S_r, S_l = V(-0.20, 0.0, 1.37), V(0.20, 0.0, 1.37)
    # Rechte Hand am Blitzstab, linke Faust in der Hüfte
    d = V(-0.07, -0.10, 1.0).normalized()
    Hc = V(-0.285, -0.105, 0.93)
    fr, wr = faust('faust', Hc, d, S_r - Hc, F['hand'], F['kupfer'], 0.95)
    Hl = V(0.198, -0.015, 0.985)
    fl, wl = faust('faust', Hl, V(0.15, -1, -0.15), S_l + V(0.15, 0.1, 0) - Hl, F['hand'], F['kupfer'], 0.95, links=True)
    arm_r, _ = arm(-1, S_r, wr, V(-0.6, 0.8, -0.2), F, fr)
    arm_l, _ = arm(1, S_l, wl, V(1.0, 0.35, 0.1), F, fl)
    print('Reichweite rechts %.3f  links %.3f (max 0.56)' % ((wr - S_r).length, (wl - S_l).length))

    R = [loft('anzug', ST, F['anzug'], 26)]
    # Brustplatte (Perlmutt) mit Blitz
    pts = []
    for x in (-0.15, -0.09, 0.0, 0.09, 0.15):
        for z in (1.18, 1.25, 1.32, 1.385):
            if abs(x) > 0.12 and z < 1.2:
                continue
            for ab in (0.0, 0.016):
                pts.append(auf_rumpf(ST, x * (0.92 if z > 1.36 else 1.0), z, True, ab)[0])
    R.append(weich(huelle('brustplatte', pts, F['platte'], 0.008), 38))
    p, n = auf_rumpf(ST, 0.0, 1.28, True, 0.018)
    blitz = [(x * 1.45, z * 1.45) for x, z in [(-0.022, 0.052), (0.016, 0.052), (0.002, 0.012), (0.024, 0.012), (-0.020, -0.058), (-0.005, -0.006), (-0.026, -0.006)]]
    R.append(an(prisma('blitz', blitz, 0.008, F['violett']), p, V(1, 0, 0), V(0, 0, 1)))
    # Leuchtnähte, Gürtel, Gurte zum Flugrucken
    for sx in (-1, 1):
        R.append(linie('naht', [auf_rumpf(ST, sx * 0.155, 1.17, True, 0.003)[0], auf_rumpf(ST, sx * 0.10, 1.07, True, 0.003)[0],
                                auf_rumpf(ST, sx * 0.06, 0.975, True, 0.003)[0]], F))
        x = sx * 0.11
        vorn = [auf_rumpf(ST, x, z, True, 0.016)[0] for z in (1.34, 1.40)]
        hin = [auf_rumpf(ST, x, z, False, 0.004)[0] for z in (1.40, 1.30)]
        R.append(riemen('gurt', vorn + [V(x * 1.05, 0.0, 1.452)] + hin, 0.042, 0.012, F['gurt'], V(0, 0.0, 1.2), 3))
        R.append(an(kasten('schnalle', (0.036, 0.03, 0.01), (0, 0, 0), F['kupfer'], 0.003), vorn[0] + V(0, -0.006, -0.012), V(1, 0, 0), V(0, -1, 0.2)))
    R.append(rohr('kragen', V(0, 0.006, 1.425), V(0, 0.006, 1.505), 0.072, 0.056, F['anzug2'], 18, fase=0.005))
    R.append(rohr('kragenlicht', V(0, 0.006, 1.492), V(0, 0.006, 1.502), 0.0745, 0.058, F['violett'], 18))
    R.append(band('guertel', ST, 0.940, 0.968, 0.010, F['gurt'], 26))
    for sx in (-1, 1):                       # Hüftplatten (Perlmutt) für die Taille
        p, n = auf_rumpf(ST, sx * 0.128, 0.90, True, 0.0)
        hp = V(sx * 0.146, 0.012, 0.895)
        R.append(an(kasten('hueftplatte', (0.12, 0.13, 0.016), (0, 0, 0), F['platte'], 0.006, oben=(0.75, 0.8)), hp, V(0, -1, -0.25), V(sx, 0, 0.32)))
        R.append(an(kasten('hueftlicht', (0.07, 0.006, 0.004), (0, 0, 0), F['violett']), hp + V(sx, 0, 0.32).normalized() * 0.01 + V(0, 0, -0.025), V(0, -1, -0.25), V(sx, 0, 0.32)))
    p, n = auf_rumpf(ST, 0.0, 0.955, True, 0.016)
    R.append(an(prisma('schliesse', [(-0.03, 0.022), (0.02, 0.022), (0.03, 0.0), (0.02, -0.022), (-0.03, -0.022), (-0.02, 0.0)], 0.012, F['kupfer'], 0.002), p, V(1, 0, 0), V(0, 0, 1)))
    # Flugrucken mit Schwingen
    R.append(weich(huelle('rucken', [V(x, y, z) for x in (-0.10, 0.10) for y in (0.10, 0.20) for z in (1.08, 1.40)] +
                         [V(x, 0.235, z) for x in (-0.07, 0.07) for z in (1.12, 1.36)], F['dunkel'], 0.02), 40))
    R.append(an(kasten('ruckendeckel', (0.15, 0.24, 0.014), (0, 0, 0), F['platte'], 0.006, oben=(0.8, 0.9)), V(0, 0.238, 1.24), V(1, 0, 0), V(0, 1, 0)))
    R.append(an(kasten('ruckenlicht', (0.012, 0.16, 0.004), (0, 0, 0), F['violett']), V(0, 0.246, 1.24), V(1, 0, 0), V(0, 1, 0)))
    w = schwinge(F)
    R += w + spx(w)
    for sx in (-1, 1):
        R.append(stab('hauptduese', V(sx * 0.055, 0.175, 1.09), V(sx * 0.06, 0.19, 1.02), 0.034, F['dunkel'], 12, r2=0.028, fase=0.003))
        R.append(stab('hauptlicht', V(sx * 0.06, 0.19, 1.02), V(sx * 0.0605, 0.191, 1.015), 0.022, F['violett'], 12))

    T = {'rumpf': R, 'kopf': kopf(F), 'arm_r': arm_r, 'arm_l': arm_l}
    T['bein_l'], P_l = bein(1, F, -0.05)
    T['bein_r'], P_r = bein(-1, F, 0.03)
    stabteile = blitzstab(Hc, d, F)
    gel = {'rumpf': V(0, 0, 0.90), 'kopf': V(0, 0.006, 1.455), 'arm_l': S_l, 'arm_r': S_r, 'bein_l': P_l, 'bein_r': P_r, 'waffe': Hc}
    return glieder('volta', T, gel, stabteile, Hc + d * 0.62, 1.75) + (ST,)
