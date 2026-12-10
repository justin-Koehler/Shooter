"""Die spielbaren Helden als stilisierte Figuren -> modelle/helden.glb (Menü-Vitrine, Mitspieler im Koop).

Aufruf:  python3 helden.py [funke|volta|granit ...] [+bild]
  ohne Namen: alle Helden, schreibt modelle/helden.glb; mit Namen: nur diese (glb nur mit +glb)
  +bild: Vorschau nach doku/entwuerfe/held_<name>.png (Cycles, 16 Proben)

Achsen: z oben, der Held blickt nach −y, Füße auf z = 0, Ursprung zwischen den Füßen. Je Held eine Wurzel held_<name>:
  rumpf (Gelenk Hüfte) -> kopf (Hals), arm_l / arm_r (Schulter), waffe (Griff, Kind 'muendung');  bein_l / bein_r (Hüftgelenk)
Arme und Beine schwingen um x (±0.6 rad); Kugelkappen an den Gelenken decken die Fugen.
Stoffe "<art>_<rrggbb>" wie im Spiel (material.js: matt, gummi, lack, panzer, metall, chrom, glas, leucht = leuchtet).
"""
import os, sys, math
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

import bpy
from mathutils import Vector, Matrix
from gemeinsam import leeren, mat, eltern, kugel
import helden_teile as H
from helden_teile import (V, RAD, loft, band, auf_rumpf, strang, schlauchzug, riemen, schale, faust, ellbogen, spx, beide,
                          teil, gewehr, kasten, prisma, stab, rohr, ball, huelle, glied, an, leer)


def wurzel(name):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    return e


def glieder(name, teile, gelenke, waffe_teile=None, muendung=None, hoehe=None):
    """teile: {glied: [objekte]}, gelenke: {glied: ort}. Baut den Baum held_<name>; 'hoehe' skaliert alles auf diese Höhe."""
    if hoehe:
        alle = [o for l in list(teile.values()) + [waffe_teile or []] for o in l if o is not None]
        H.backe(alle)
        k = hoehe / max(v.co.z for o in alle for v in o.data.vertices)
        for o in alle:
            o.data.transform(Matrix.Scale(k, 4))
        gelenke = {g: Vector(p) * k for g, p in gelenke.items()}
        muendung = Vector(muendung) * k if muendung is not None else None
        print('  Maßstab %.3f' % k)
    w = wurzel('held_' + name)
    w['massstab'] = k if hoehe else 1.0
    o = {g: teil(g, teile[g], gelenke[g]) for g in ('rumpf', 'kopf', 'arm_l', 'arm_r', 'bein_l', 'bein_r')}
    if waffe_teile:
        o['waffe'] = teil('waffe', waffe_teile, gelenke['waffe'])
    bpy.context.view_layer.update()
    for g in ('rumpf', 'bein_l', 'bein_r'):
        eltern(o[g], w)
    for g in ('kopf', 'arm_l', 'arm_r', 'waffe'):
        if g in o:
            eltern(o[g], o['rumpf'])
    if muendung is not None:
        e = leer('muendung', muendung)
        bpy.context.view_layer.update()
        eltern(e, o['waffe'])
    bpy.context.view_layer.update()
    return w, o


def neun(mitte, normal, oben, s, material):
    """Die Ziffer 9 als erhabenes Relief (Höhe ~ 2.2 s)."""
    n = Vector(normal).normalized(); u = Vector(oben); u = (u - n * u.dot(n)).normalized(); r = u.cross(n)
    c = Vector(mitte)
    T = [rohr('neun', c + u * 0.5 * s, c + u * 0.5 * s + n * 0.3 * s, 0.75 * s, 0.36 * s, material, 14)]
    a = c + u * 0.5 * s + r * 0.56 * s; b = c - u * 1.25 * s + r * 0.12 * s
    T.append(an(kasten('neun', ((a - b).length, 0.36 * s, 0.3 * s), (0, 0, 0), material), (a + b) / 2 + n * 0.15 * s, a - b, n))
    return T


# ================================================================================================ Funke

FUNKE_ST = [   # Mantel: (z, cx, cy, rx, ry_vorn, ry_hinten, n)
    (0.80, 0, 0.012, 0.236, 0.180, 0.192, 2.6),
    (0.87, 0, 0.006, 0.222, 0.160, 0.170, 2.6),
    (0.95, 0, 0.000, 0.195, 0.136, 0.142, 2.6),
    (1.03, 0, 0.000, 0.178, 0.124, 0.128, 2.6),
    (1.13, 0, -0.004, 0.204, 0.143, 0.135, 2.7),
    (1.26, 0, -0.010, 0.240, 0.166, 0.142, 2.8),
    (1.36, 0, -0.006, 0.254, 0.158, 0.138, 3.0),
    (1.44, 0, 0.000, 0.236, 0.135, 0.125, 3.0),
    (1.50, 0, 0.004, 0.185, 0.108, 0.105, 2.6),
    (1.545, 0, 0.008, 0.115, 0.088, 0.088, 2.2),
]
HELM_ST = [
    (1.690, 0, 0.012, 0.128, 0.150, 0.160, 2.3),
    (1.735, 0, 0.012, 0.131, 0.153, 0.162, 2.3),
    (1.785, 0, 0.016, 0.116, 0.136, 0.144, 2.2),
    (1.822, 0, 0.020, 0.080, 0.096, 0.102, 2.1),
    (1.842, 0, 0.022, 0.030, 0.040, 0.040, 2.0),
]


def funke_farben():
    return dict(
        mantel=mat('matt', '2b3038'), mantel2=mat('matt', '22262d'), haube=mat('matt', '1c1f24'),
        band=mat('lack', 'ff7a1f'), silber=mat('lack', 'dfe3e8'), helm=mat('lack', 'c8102e'),
        messing=mat('chrom', 'c79a3c'), gurt=mat('gummi', '1a1b1d'), hand=mat('gummi', '23252a'), sohle=mat('gummi', '111214'),
        stiefel=mat('gummi', '1d1f22'), platte=mat('panzer', 'c8102e'), dunkel=mat('panzer', '2b2e33'), stahl=mat('metall', '9aa0a8'),
        flasche=mat('metall', 'b9c0c8'), glas=mat('glas', '0b0d12'), cyan=mat('leucht', '3fd0ff'), schlauch=mat('matt', '2a2422'),
        maske=mat('gummi', '202328'), knoechel=mat('panzer', '3a3f48'))


def reflex(name, pts, radien, F, oben=(0, 0, 1), ecken=14):
    """Reflexstreifen um ein Glied: orange mit silberner Mittellinie."""
    a, b = Vector(pts[0]), Vector(pts[1])
    m = (a + b) / 2; d = (b - a) * 0.16
    return [strang(name, [a, b], [(r + 0.006) for r in radien], F['band'], oben, ecken, kappen='flach'),
            strang(name, [m - d, m + d], [(r + 0.009) for r in ((radien[0] + radien[1]) / 2,) * 2], F['silber'], oben, ecken, kappen='flach')]


def stiefel(x, F):
    T = []
    um = []
    for i in range(24):                       # Umriss: Ferse hinten (+y), Kappe vorn (−y)
        w = 2 * math.pi * i / 24
        hinten = math.sin(w) > 0
        cy, r = (0.035, 0.064) if hinten else (-0.135, 0.070)
        um.append((x + math.cos(w) * r, cy + math.sin(w) * r * (1.0 if hinten else 1.15)))
    pts = [V(a, b, 0.032) for a, b in um] + [V(x + (a - x) * 0.9, b * 0.92 + 0.004, 0.105 if b < -0.06 else 0.15) for a, b in um]
    pts += [V(x + 0.088 * math.cos(2 * math.pi * i / 12), 0.02 + 0.084 * math.sin(2 * math.pi * i / 12), 0.17) for i in range(12)]
    T.append(H.weich(huelle('stiefel', pts, F['stiefel'], 0.012), 48))
    T.append(H.weich(huelle('sohle', [V(x + (a - x) * 1.06, b * 1.05 + 0.002, z) for a, b in um for z in (0.0, 0.036)], F['sohle'], 0.008), 40))
    T.append(strang('schaft', [V(x, 0.02, 0.12), V(x, 0.02, 0.40)], [(0.088, 0.086), (0.094, 0.092)], F['stiefel'], (0, -1, 0), 16, kappen='flach'))
    T.append(strang('rand', [V(x, 0.02, 0.385), V(x, 0.02, 0.415)], [(0.099, 0.097)] * 2, F['sohle'], (0, -1, 0), 16, kappen='flach'))
    for s in (-1, 1):                        # Zuglaschen
        T.append(kasten('lasche', (0.012, 0.026, 0.05), (x + s * 0.096, 0.02, 0.43), F['gurt'], 0.004))
    T.append(an(kasten('kappe', (0.10, 0.07, 0.012), (0, 0, 0), F['sohle'], 0.005, oben=(0.8, 0.7)), V(x, -0.19, 0.075), (1, 0, 0), (0, -0.85, 0.5)))
    return T


def funke_bein(sx, F, vor=0.0):
    """vor: Fuß nach vorn (−) oder hinten (+) – Standbein und Spielbein."""
    P = V(sx * 0.105, 0, 0.93); K = V(sx * 0.125, -0.02 + vor * 0.55, 0.52); A = V(sx * 0.145, 0.02 + vor, 0.12)
    U = V(sx * 0.14, 0.012 + vor * 0.85, 0.36)
    T = [strang('schenkel', [P + V(0, 0, 0.02), (P + K) / 2 + V(sx * 0.008, -0.006, 0), K], [(0.108, 0.106), (0.099, 0.097), (0.080, 0.080)],
                F['mantel'], (0, -1, 0), 16),
         strang('schienbein', [K, K.lerp(U, 0.4) + V(0, 0.006, 0), U], [(0.080, 0.080), (0.087, 0.087), (0.078, 0.078)], F['mantel'], (0, -1, 0), 16)]
    kn = (K - P).normalized()
    T.append(schale('knie', K + V(0, -0.068, 0.012), V(0, -1, 0) - kn * kn.dot(V(0, -1, 0)), kn.cross(V(0, -1, 0)), (0.13, 0.10, 0.026), F['gurt'], 0.008))
    T += reflex('reflex', [K.lerp(U, 0.52), K.lerp(U, 0.68)], (0.085, 0.083), F, (0, -1, 0))
    T.append(kasten('tasche', (0.03, 0.10, 0.12), (sx * 0.236, -0.005 + vor * 0.3, 0.70), F['mantel2'], 0.008))   # Beintasche außen
    st = stiefel(sx * 0.145, F)
    for o in st:
        o.location.y += vor
    return T + st, P


def funke_arm(sx, S, Wg, pol, F, faust_teile):
    E = ellbogen(S, Wg, 0.31, 0.30, pol)
    u = (E - S).normalized(); f = (Wg - E).normalized()
    T = [ball('schulterkugel', 0.088, S, F['mantel'], 2),
         strang('oberarm', [S, E], [(0.064, 0.062), (0.058, 0.056)], F['mantel'], (0, -1, 0), 14),
         ball('ellbogen', 0.057, E, F['mantel'], 2),
         strang('unterarm', [E, Wg - f * 0.05], [(0.058, 0.056), (0.053, 0.051)], F['mantel'], (0, -1, 0), 14),
         strang('stulpe', [Wg - f * 0.10, Wg + f * 0.005], [(0.060, 0.058), (0.069, 0.065)], F['hand'], (0, -1, 0), 14, kappen='flach')]
    T += reflex('reflex', [E + f * 0.10, E + f * 0.16], (0.055, 0.054), F, (0, -1, 0))
    T += reflex('reflex', [S + u * 0.15, S + u * 0.20], (0.061, 0.060), F, (0, -1, 0))
    # Schulterpolster mit Rand in Orange
    top = S + V(sx * 0.008, 0, 0.088)
    T.append(strang('polster', [top, S + V(0, 0, 0.05), S + u * 0.03, S + u * 0.115], [(0.042, 0.038), (0.098, 0.090), (0.108, 0.100), (0.100, 0.093)],
                    F['mantel2'], (0, -1, 0), 18, n=2.15))
    T.append(strang('polsterrand', [S + u * 0.092, S + u * 0.118], [(0.104, 0.097), (0.102, 0.095)], F['band'], (0, -1, 0), 18, n=2.15, kappen='flach'))
    if sx < 0:                                 # Abzeichen der Wache 9 auf der rechten Schulter
        T += abzeichen(S + u * 0.035 + V(-0.108, -0.012, 0.0), V(-1, -0.25, 0.12), F)
    pd = (E - (S + Wg) / 2); pd = (pd - f * pd.dot(f)).normalized()
    T.append(schale('ellbogenschutz', E + pd * 0.05, pd, f, (0.085, 0.09, 0.024), F['gurt'], 0.007))
    T.append(stab('druckknopf', Wg - f * 0.06 + pd * 0.066, Wg - f * 0.06 + pd * 0.074, 0.011, F['messing'], 8))
    T += faust_teile
    return T, E


def funke_kopf(F):
    T = [strang('hals', [V(0, 0.008, 1.48), V(0, 0.006, 1.60)], [0.062, 0.062], F['haube'], (0, -1, 0), 14, kappen='flach'),
         kugel('haube', 1.0, (0, 0.002, 1.655), F['haube'], 2, (0.093, 0.105, 0.115))]
    H.weich(T[-1], 70)
    bogen = lambda r, rx, z, w0, w1, k=9: [V(rx * math.sin(RAD(w)), 0.004 - r * math.cos(RAD(w)), z) for w in [w0 + (w1 - w0) * i / (k - 1) for i in range(k)]]
    ws = [-80, -62, -42, -22, 0, 22, 42, 62, 80]
    mz = [1.668, 1.660, 1.650, 1.642, 1.640, 1.642, 1.650, 1.660, 1.668]
    mh = [0.058, 0.070, 0.080, 0.088, 0.092, 0.088, 0.080, 0.070, 0.058]
    rr = [0.104, 0.108, 0.113, 0.118, 0.120, 0.118, 0.113, 0.108, 0.104]
    mp = [V(r * 0.86 * math.sin(RAD(w)), 0.004 - r * math.cos(RAD(w)), z) for w, z, r in zip(ws, mz, rr)]
    T.append(strang('maske', mp, [(0.017, h) for h in mh], F['maske'], (0, 0, 1), 12, n=3.0))
    T.append(strang('linse', bogen(0.131, 0.113, 1.678, -56, 56), [(0.008, 0.038)] * 9, F['glas'], (0, 0, 1), 10, n=3.0, kappen='flach'))
    T.append(strang('sichtlinie', bogen(0.144, 0.123, 1.677, -52, 52), [(0.005, 0.0078)] * 9, F['cyan'], (0, 0, 1), 8, n=2.0, kappen='flach'))
    T.append(stab('regler', V(0, -0.118, 1.597), V(0, -0.162, 1.582), 0.036, F['dunkel'], 14, r2=0.031, fase=0.004))
    T.append(rohr('reglerring', V(0, -0.150, 1.586), V(0, -0.160, 1.583), 0.037, 0.02, F['messing'], 14))
    T.append(stab('reglergitter', V(0, -0.160, 1.5825), V(0, -0.166, 1.581), 0.022, F['gurt'], 12))
    for s in (-1, 1):
        T.append(stab('filter', V(s * 0.072, -0.085, 1.585), V(s * 0.098, -0.108, 1.58), 0.022, F['dunkel'], 10, fase=0.003))
    # Helm: Schale, Kamm, Krempe hinten lang, Reflexband, Schild mit der 9, Lampe links
    T.append(loft('helm', HELM_ST, F['helm'], 28, winkel=55))
    T.append(band('helmband', HELM_ST, 1.700, 1.722, 0.004, F['band'], 28))
    kamm = [V(0, -0.150, 1.738), V(0, -0.128, 1.790), V(0, -0.070, 1.828), V(0, 0.020, 1.845), V(0, 0.110, 1.826), V(0, 0.168, 1.780), V(0, 0.176, 1.735)]
    T.append(riemen('kamm', kamm, 0.036, 0.018, F['helm'], V(0, 0.012, 1.66)))
    T.append(krempe(F['helm']))
    sm = V(0, -0.166, 1.742)
    T.append(an(kasten('schild', (0.074, 0.084, 0.010), (0, 0, 0), F['messing'], 0.004, oben=(0.8, 0.8)), sm, (1, 0, 0), (0, -1, 0.32)))
    T.append(an(kasten('schildfeld', (0.054, 0.062, 0.006), (0, 0, 0), F['platte'], 0.002), sm + V(0, -0.007, 0.002), (1, 0, 0), (0, -1, 0.32)))
    T += neun(sm + V(0, -0.010, 0.003), (0, -1, 0.32), (0, 0.32, 1), 0.012, F['messing'])
    T.append(kasten('lampe', (0.034, 0.070, 0.036), (0.142, -0.035, 1.718), F['dunkel'], 0.006))
    T.append(stab('lampenglas', V(0.142, -0.071, 1.718), V(0.142, -0.075, 1.718), 0.013, F['cyan'], 12))
    H.backe(T)                                 # Kopf etwas größer (Heldenmaß), um den Hals
    hp = V(0, 0.006, 1.535)
    for o in T:
        o.data.transform(Matrix.Translation(hp) @ Matrix.Scale(1.1, 4) @ Matrix.Translation(-hp))
    return T


def krempe(m):
    """Helmkrempe: vorn kurz, hinten lang und abfallend."""
    import bmesh
    bm = bmesh.new()
    k = 32
    innen, aussen = [], []
    for i in range(k):
        w = 2 * math.pi * (i + 0.5) / k
        c, s = math.cos(w), math.sin(w)
        hinten = max(s, 0)
        ri = (0.124 * c, 0.010 + (0.157 if s > 0 else 0.147) * s)
        weit = 0.030 + 0.020 * abs(c) + 0.075 * hinten ** 2
        ra = (ri[0] + c * weit, ri[1] + s * weit)
        z = 1.700 - 0.042 * hinten ** 2 + 0.006 * max(-s, 0)
        innen.append([bm.verts.new((ri[0], ri[1], 1.700 + d)) for d in (0.0, 0.014)])
        aussen.append([bm.verts.new((ra[0], ra[1], z + d)) for d in (0.0, 0.011)])
    for i in range(k):
        j = (i + 1) % k
        a, b, c_, d = innen[i], innen[j], aussen[j], aussen[i]
        bm.faces.new((a[1], b[1], c_[1], d[1]))           # oben
        bm.faces.new((d[0], c_[0], b[0], a[0]))           # unten
        bm.faces.new((d[1], c_[1], c_[0], d[0]))          # Rand
    H.W._fase(bm, 0.003, 30)
    return H.weich(H._obj('krempe', bm, m), 50)


def funke():
    F = funke_farben()
    ST = FUNKE_ST
    S_r, S_l = V(-0.255, 0.0, 1.43), V(0.255, 0.0, 1.43)
    # --- Feuergewehr tief vor dem Körper: Griff an der rechten Hüfte, Mündung nach vorn links unten
    G = V(-0.130, -0.235, 1.115)
    d = V(0.50, -0.60, -0.62)
    waffe, M, mpos = gewehr(G, d, (0, 0, 1), 1.05, RAD(-20))
    R3 = M.to_3x3().normalized()
    gu = R3 @ Vector(H.W.GU_); ga = R3 @ Vector(H.W.GA_); rx = R3 @ V(1, 0, 0)
    fr, wr = faust('faust', G + gu * 0.002, gu, -ga, F['hand'], F['knoechel'], 1.15)
    hl = M @ V(0.27, 0.0, 0.066)
    hdir = S_l - hl
    fl, wl = faust('faust', hl, rx, hdir, F['hand'], F['knoechel'], 1.15, links=True)
    arm_r, E_r = funke_arm(-1, S_r, wr, V(-0.5, 0.8, -0.1), F, fr)
    arm_l, E_l = funke_arm(1, S_l, wl, V(0.9, 0.3, -0.3), F, fl)
    print('Reichweite rechts %.3f  links %.3f (max 0.59)' % ((wr - S_r).length, (wl - S_l).length))

    # --- Rumpf: Mantel, Bänder, Kragen, Atemschutz, Gurt, Flasche, Halligan, Schlauch
    R = [loft('mantel', ST, F['mantel'], 28)]
    R.append(band('saumband', ST, 0.826, 0.866, 0.006, F['band'], 28))
    R.append(band('saumlinie', ST, 0.841, 0.851, 0.009, F['silber'], 28))
    R.append(band('brustband', ST, 1.165, 1.205, 0.006, F['band'], 28))
    R.append(band('brustlinie', ST, 1.180, 1.190, 0.009, F['silber'], 28))
    R.append(band('guertel', ST, 0.995, 1.050, 0.016, F['gurt'], 28))
    R.append(rohr('kragen', V(0, 0.008, 1.50), V(0, 0.008, 1.615), 0.114, 0.094, F['mantel'], 22, fase=0.006))
    R.append(rohr('kragenrand', V(0, 0.008, 1.600), V(0, 0.008, 1.616), 0.117, 0.096, F['band'], 22))
    leiste = [auf_rumpf(ST, 0.0, z, True, 0.0)[0] for z in (0.805, 0.90, 1.0, 1.13, 1.26, 1.36, 1.44, 1.50)]
    R.append(riemen('leiste', leiste, 0.058, 0.012, F['mantel2'], V(0, 0.1, 1.15), 2))
    for z in (1.43, 1.30, 0.94):
        p, n = auf_rumpf(ST, -0.024, z, True, 0.012)
        R.append(an(kasten('haken', (0.030, 0.018, 0.010), (0, 0, 0), F['messing'], 0.003), p, (1, 0, 0), n))
    p, n = auf_rumpf(ST, 0.0, 1.022, True, 0.022)
    R.append(an(kasten('schnalle', (0.072, 0.046, 0.014), (0, 0, 0), F['messing'], 0.004, oben=(0.85, 0.8)), p, (1, 0, 0), n))
    for sx in (-1, 1):
        p, n = auf_rumpf(ST, sx * 0.125, 0.935, True, 0.006)
        R.append(an(kasten('taschendeckel', (0.115, 0.075, 0.014), (0, 0, 0), F['mantel2'], 0.005), p, (1, 0, 0), n))
        # Schultergurte des Atemschutzes
        x = sx * 0.125
        vorn = [auf_rumpf(ST, x, z, True, 0.004)[0] for z in (1.03, 1.18, 1.32, 1.44)]
        hin = [auf_rumpf(ST, x, z, False, 0.004)[0] for z in (1.44, 1.36)]
        R.append(riemen('gurt', vorn + [V(x * 1.06, 0.0, 1.535)] + hin, 0.062, 0.016, F['gurt'], V(0, 0.0, 1.18), 3))
    pa, _ = auf_rumpf(ST, -0.125, 1.29, True, 0.018); pb, _ = auf_rumpf(ST, 0.125, 1.29, True, 0.018)
    R.append(riemen('brustgurt', [pa, V(0, pa.y - 0.012, 1.29), pb], 0.032, 0.010, F['gurt'], V(0, 0.1, 1.29), 4))
    R.append(an(kasten('brustschnalle', (0.04, 0.03, 0.014), (0, 0, 0), F['dunkel'], 0.004), V(0, pa.y - 0.026, 1.29), (1, 0, 0), (0, -1, 0)))
    p, n = auf_rumpf(ST, 0.125, 1.355, True, 0.045)              # Funkgerät am linken Gurt
    R.append(an(kasten('funk', (0.056, 0.098, 0.034), (0, 0, 0), F['dunkel'], 0.007), p, (1, 0, 0), n))
    R.append(stab('antenne', p + V(0.016, 0, 0.045), p + V(0.022, 0.0, 0.13), 0.006, F['gurt'], 6))
    R.append(an(kasten('funklicht', (0.030, 0.008, 0.004), (0, 0, 0), F['cyan']), p + n * 0.018 + V(0, 0, 0.028), (1, 0, 0), n))
    # Rückenplatte, Flasche, Manometer, Halteringe
    R.append(kasten('rueckenplatte', (0.30, 0.040, 0.48), (0, 0.162, 1.22), F['dunkel'], 0.012, oben=(0.9, 1.0)))
    FL = V(0, 0.272, 0)
    R.append(strang('flasche', [FL + V(0, 0, 0.93), FL + V(0, 0, 0.955), FL + V(0, 0, 1.0), FL + V(0, 0, 1.42), FL + V(0, 0, 1.465), FL + V(0, 0, 1.49)],
                    [(0.05, 0.05), (0.078, 0.078), (0.09, 0.09), (0.09, 0.09), (0.075, 0.075), (0.042, 0.042)], F['flasche'], (0, -1, 0), 22, kappen='flach'))
    R.append(strang('flaschenband', [FL + V(0, 0, 1.30), FL + V(0, 0, 1.36)], [0.093, 0.093], F['band'], (0, -1, 0), 22, kappen='flach'))
    for z in (1.06, 1.40):
        R.append(strang('flaschengurt', [FL + V(0, 0, z), FL + V(0, 0, z + 0.035)], [0.096, 0.096], F['gurt'], (0, -1, 0), 22, kappen='flach'))
    R.append(stab('ventil', FL + V(0, 0, 0.94), FL + V(0, 0, 0.88), 0.036, F['messing'], 12, fase=0.004))
    R.append(stab('handrad', FL + V(0, 0, 0.885), FL + V(0, 0, 0.870), 0.05, F['platte'], 12, fase=0.003))
    mm = FL + V(-0.07, 0.065, 1.47)
    R.append(stab('manometer', mm, mm + V(-0.03, 0.03, 0.0), 0.034, F['messing'], 14, fase=0.004))
    R.append(stab('anzeige', mm + V(-0.03, 0.03, 0), mm + V(-0.033, 0.033, 0), 0.026, F['cyan'], 14))
    # Halligan schräg über der Flasche, Kopf über der linken Schulter
    ha, hb = V(-0.16, 0.40, 0.97), V(0.235, 0.335, 1.68)
    R += halligan(ha, hb, V(0.25, 1.0, 0.0), F)
    for t in (0.30, 0.62):
        q = ha.lerp(hb, t)
        R.append(riemen('halteriemen', [q + V(-0.03, -0.09, 0.05), q + V(0, 0.028, 0.0), q + V(0.03, -0.09, -0.05)], 0.034, 0.009, F['gurt'], q + V(0, -0.2, 0), 3))
    # Schlauch: Flaschenventil -> um die rechte Hüfte -> Anschluss hinten links am Gewehr
    an_s = M @ V(-0.135, 0.046, 0.068); an_d = (R3 @ V(-0.023, 0.020, -0.004)).normalized()
    R.append(schlauchzug('schlauch', [FL + V(0, 0, 0.885), FL + V(-0.10, -0.04, 0.86), V(-0.235, 0.12, 0.86), V(-0.27, -0.05, 0.93),
                                      an_s + an_d * 0.10 + V(0, 0, -0.04), an_s + an_d * 0.02], 0.017, F['schlauch'], 10, 5))
    # Kurzer Tragegurt: Gewehr hinten am rechten Schultergurt eingehängt
    sg = M @ V(-0.22, 0.0, 0.125)
    gp, _ = auf_rumpf(ST, -0.125, 1.30, True, 0.02)
    R.append(riemen('trageriemen', [sg, sg.lerp(gp, 0.5) + V(0, -0.02, 0.0), gp], 0.028, 0.007, F['gurt'], V(-0.05, 0.2, 1.2), 4))

    T = {'rumpf': R, 'kopf': funke_kopf(F), 'arm_r': arm_r, 'arm_l': arm_l}
    T['bein_l'], P_l = funke_bein(1, F, -0.05)
    T['bein_r'], P_r = funke_bein(-1, F, 0.035)
    gel = {'rumpf': V(0, 0, 0.95), 'kopf': V(0, 0.006, 1.535), 'arm_l': S_l, 'arm_r': S_r, 'bein_l': P_l, 'bein_r': P_r, 'waffe': G}
    return glieder('funke', T, gel, waffe, mpos, 1.85) + (ST,)


def abzeichen(m, n, F):
    """Rundes Abzeichen: Messingrand, rotes Feld, erhabene 9."""
    m, n = Vector(m), Vector(n).normalized()
    T = [stab('abzeichen', m - n * 0.006, m + n * 0.004, 0.042, F['messing'], 18, fase=0.003),
         stab('abzeichenfeld', m + n * 0.004, m + n * 0.006, 0.033, F['platte'], 18)]
    T += neun(m + n * 0.006, n, (0, 0, 1), 0.011, F['messing'])
    return T


def halligan(a, b, quer, F):
    a, b = Vector(a), Vector(b)
    ax = (b - a).normalized(); q = Vector(quer); q = (q - ax * q.dot(ax)).normalized(); w = ax.cross(q)
    T = [strang('halligan', [a + ax * 0.05, b - ax * 0.035], [0.0165, 0.0165], F['stahl'], q, 8, kappen='flach', winkel=30)]
    T.append(strang('halligan', [b - ax * 0.11, b - ax * 0.07], [0.0185, 0.0185], F['band'], q, 8, kappen='flach', winkel=30))
    for s in (-1, 1):            # Gabel
        T.append(an(kasten('gabel', (0.080, 0.016, 0.024), (0, 0, 0), F['stahl'], 0.003, oben=(1, 0.4)), a + ax * 0.03 + w * s * 0.014 - q * 0.012, ax - q * 0.25, w * s))
    T.append(an(kasten('dechsel', (0.105, 0.048, 0.014), (0, 0, 0), F['stahl'], 0.004, oben=(0.75, 1.0)), b + w * 0.05, w, q))
    T.append(stab('dorn', b - w * 0.005, b - w * 0.10, 0.017, F['stahl'], 8, r2=0.003))
    T.append(stab('kopf', b - ax * 0.035, b + ax * 0.02, 0.022, F['stahl'], 8, fase=0.004))
    return T


# ================================================================================================ Ablauf

HELDEN = {'funke': funke}


def main():
    args = sys.argv[1:]
    namen = [a for a in args if a in HELDEN] or list(HELDEN)
    mit_bild = '+bild' in args
    leeren()
    wurzeln = []
    for n in namen:
        w, teile, st = HELDEN[n]()
        wurzeln.append(w)
        koerper = loft('pruefkoerper', st, None, 24)        # geschlossener Rumpf ohne Anbauten, nur für die Prüfung
        koerper.data.transform(Matrix.Scale(w['massstab'], 4))
        for g in ('bein_l', 'bein_r', 'arm_l', 'arm_r'):
            print('  Schwung %-6s ±0.6: tiefste Ecke im Mantel %s' % (g, H.schwung(teile[g], [koerper])))
        bpy.data.objects.remove(koerper, do_unlink=True)
    zahlen = {}
    for w in wurzeln:
        n, hoehe, zmin = H.bericht(w)
        zahlen[w.name] = n
        assert n <= 25000, '%s: %d Dreiecke' % (w.name, n)
        assert abs(zmin) < 0.003, '%s steht nicht auf z = 0 (%.4f)' % (w.name, zmin)
    if len(namen) == len(HELDEN) or '+glb' in args:
        H.exportiere(wurzeln)
    if mit_bild:
        H.stoffe_fuer_bild()
        H.buehne()
        for w in wurzeln:
            name = w.name[5:]
            hoehe = {'granit': 2.1, 'volta': 1.75}.get(name, 1.85)
            H.bild(w, os.path.join(H.BILDER, 'held_%s.png' % name), hoehe)
            if '+nah' in args:
                H.bild(w, os.path.join('/tmp/claude-0/s/982775109149/scratchpad', 'held_%s_nah.png' % name), hoehe, aufl=(480, 480), nah=True)
            if '+hinten' in args:
                H.bild(w, os.path.join('/tmp/claude-0/s/982775109149/scratchpad', 'held_%s_hinten.png' % name), hoehe, (0.62, 0.78, 0.0), (288, 360))


if __name__ == '__main__':
    main()
