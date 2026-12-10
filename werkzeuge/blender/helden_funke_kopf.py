"""Funkes Kopf, ganz verhüllt: dunkle Haube, Visierschlitz mit gefasstem Rahmen und cyan Glut, Atemschutzmaske mit
Lungenautomat und rundem Messingfilter, roter Feuerwehrhelm (lange Krempe hinten, Kamm, Rippen, Wache-9-Schild, Visier-
gelenke), Nackenleder. Neutral gebaut; helden_funke.py dreht ihn in die Haltung.
"""
import math
import bmesh
from mathutils import Vector
from helden_teile import V, RAD, loft, band, riemen, stab, rohr, neun, auf_rumpf, form_bei, _se, _obj
from helden_form import glied, klotz, kugelform, fein, huellring, rund, KOPF
from waffe import weich

AUGE = V(0, -0.004, 1.652)          # Augenhöhe, Mitte des Kopfs
HALS = V(0, 0.010, 1.515)           # Gelenk 'kopf'
ANSCHLUSS = V(-0.050, -0.122, 1.548)  # Schlauchanschluss unten rechts an der Maske (neutral)


def helm_st(c):
    s = [(0.038, 0.004, 0.096, 0.114, 0.121, 2.2), (0.070, 0.004, 0.098, 0.117, 0.123, 2.2), (0.105, 0.006, 0.090, 0.107, 0.114, 2.2),
         (0.138, 0.008, 0.070, 0.084, 0.090, 2.1), (0.160, 0.010, 0.040, 0.048, 0.052, 2.0), (0.168, 0.010, 0.012, 0.014, 0.016, 2.0)]
    return fein([(c.z + z, c.x, c.y + cy, rx, yv, yh, n) for z, cy, rx, yv, yh, n in s], 2)


def krempe(c, m):
    """Krempe: vorn kurz, an den Seiten schmal, hinten lang und abfallend (Wasserablauf)."""
    bm = bmesh.new()
    k = 40
    innen, aussen = [], []
    for i in range(k):
        w = 2 * math.pi * (i + 0.5) / k
        co, si = math.cos(w), math.sin(w)
        hinten = max(si, 0.0)
        ri = (c.x + 0.093 * co, c.y + 0.004 + (0.119 if si > 0 else 0.112) * si)
        weit = 0.030 + 0.010 * abs(co) + 0.082 * hinten ** 1.6
        ra = (ri[0] + co * weit, ri[1] + si * weit)
        z0 = c.z + 0.040
        z = z0 - 0.050 * hinten ** 2 + 0.010 * max(-si, 0.0)
        innen.append([bm.verts.new((ri[0], ri[1], z0 + d)) for d in (0.0, 0.016)])
        aussen.append([bm.verts.new((ra[0], ra[1], z + d)) for d in (0.0, 0.011)])
    for i in range(k):
        j = (i + 1) % k
        a, b, cc, d = innen[i], innen[j], aussen[j], aussen[i]
        bm.faces.new((a[1], b[1], cc[1], d[1]))
        bm.faces.new((d[0], cc[0], b[0], a[0]))
        bm.faces.new((d[1], cc[1], cc[0], d[0]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    o = _obj('krempe', bm, m)
    rund(o, 0.004, 2, 45)
    return weich(o, 50)


def vorschale(name, st, z1, z2, bogen, d, dicke, material, nz=8, nu=16, r=0.004, seg=1):
    """Schale vorn auf dem Kopf-Loft zwischen z1 und z2, ±bogen(z)° um vorn, d bis d+dicke vor der Fläche."""
    bm = bmesh.new()
    lagen = []
    for dd in (d + dicke, d):
        g = []
        for j in range(nz + 1):
            z = z1 + (z2 - z1) * j / nz
            _, cx, cy, rx, yv, yh, n = form_bei(st, z)
            b = bogen(z) if callable(bogen) else bogen
            ring = []
            for i in range(nu + 1):
                a = RAD(270 - b + 2 * b * i / nu)
                u, v = _se(math.cos(a), math.sin(a), n)
                ring.append(bm.verts.new((cx + (rx + dd) * u, cy + (yv + dd) * v, z)))
            g.append(ring)
        lagen.append(g)
    A, I = lagen
    for j in range(nz):
        for i in range(nu):
            bm.faces.new((A[j][i], A[j][i + 1], A[j + 1][i + 1], A[j + 1][i]))
            bm.faces.new((I[j + 1][i], I[j + 1][i + 1], I[j][i + 1], I[j][i]))
    for j in (0, nz):
        for i in range(nu):
            bm.faces.new((A[j][i], I[j][i], I[j][i + 1], A[j][i + 1]))
    for i in (0, nu):
        for j in range(nz):
            bm.faces.new((A[j][i], A[j + 1][i], I[j + 1][i], I[j][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    o = _obj(name, bm, material)
    if r:
        rund(o, r, seg, 50)
    return weich(o, 60)


def kopf(F):
    c = AUGE
    st = fein([(c.z + z, c.x, c.y + cy, rx, yv, yh, n) for z, cy, rx, yv, yh, n in reversed(KOPF)], 2)
    T = [loft('haube', [s for s in st if s[0] < c.z + 0.075], F['haube'], 24, winkel=80)]       # oben steckt sie im Helm
    T.append(glied('hals', [V(0, 0.022, 1.46), V(0, 0.016, 1.53), V(0, 0.010, c.z - 0.07)], [0.060, 0.058, 0.054], F['haube'], (0, -1, 0), 10, 2.0, 'flach'))
    # Visier: gefasster Schlitz in Augenhöhe, Glut zweifarbig (heller Kern), Rahmen oben und unten wulstig
    T.append(vorschale('visierrahmen', st, c.z - 0.024, c.z + 0.026, 68, 0.003, 0.011, F['rahmen'], 3, 16, 0.004))
    for z1, z2 in ((c.z + 0.013, c.z + 0.029), (c.z - 0.027, c.z - 0.012)):
        T.append(vorschale('visierwulst', st, z1, z2, 70, 0.004, 0.017, F['rahmen'], 1, 16, 0.006))
    T.append(vorschale('visier', st, c.z - 0.013, c.z + 0.014, 58, 0.012, 0.004, F['cyan2'], 2, 18, 0.0))
    T.append(vorschale('visierkern', st, c.z - 0.0045, c.z + 0.0055, 50, 0.0155, 0.002, F['cyan'], 1, 16, 0.0))
    # Atemschutzmaske über Nase, Mund und Kinn; Schnauze mit Lungenautomat, Messingfilter links, Anschluss rechts unten
    T.append(vorschale('maske', st, c.z - 0.122, c.z - 0.026, lambda z: 56 + 22 * (z - c.z + 0.122) / 0.096, 0.004, 0.014, F['maske'], 6, 14, 0.005))
    T.append(vorschale('maskenrand', st, c.z - 0.034, c.z - 0.022, 80, 0.002, 0.020, F['maske2'], 1, 16, 0.004))
    sn = [c + V(0, -0.080, -0.075), c + V(0, -0.118, -0.080), c + V(0, -0.136, -0.084)]
    T.append(glied('schnauze', sn, [(0.050, 0.044), (0.040, 0.036), (0.029, 0.026)], F['maske'], (0, 0, 1), 14, 2.4, True, 2))
    vp = sn[2] + V(0, -0.004, 0)
    T.append(rohr('automatring', vp + V(0, 0.006, 0), vp + V(0, -0.006, 0), 0.031, 0.020, F['messing'], 16))
    T.append(stab('automat', vp, vp + V(0, -0.014, 0), 0.021, F['rot'], 18, r2=0.018, fase=0.003))
    for i, z in enumerate((-0.0055, 0.0055)):
        T.append(klotz('lamelle', (0.024, 0.004, 0.004), vp + V(0, -0.0155, z), (1, 0, 0), (0, 0, 1), F['dunkel'], 0.0015, 1))
    fd = V(0.78, -0.50, -0.30).normalized()                   # runder Filter auf der linken Wange
    fp = c + V(0.050, -0.096, -0.078)
    T.append(stab('filteransatz', fp - fd * 0.012, fp + fd * 0.006, 0.026, F['maske2'], 18))
    T.append(stab('filter', fp + fd * 0.004, fp + fd * 0.030, 0.036, F['messing'], 24, fase=0.004))
    for t in (0.015,):
        T.append(rohr('filterrippe', fp + fd * t, fp + fd * (t + 0.004), 0.0385, 0.030, F['messing2'], 18))
    T.append(stab('filtergitter', fp + fd * 0.030, fp + fd * 0.033, 0.027, F['dunkel'], 20))
    T.append(rohr('gitterring', fp + fd * 0.031, fp + fd * 0.035, 0.016, 0.010, F['messing'], 16))
    T.append(stab('filterkappe', fp + fd * 0.030, fp + fd * 0.036, 0.0065, F['messing'], 10))
    ad = (ANSCHLUSS - (c + V(-0.020, -0.100, -0.082))).normalized()
    T.append(stab('anschluss', ANSCHLUSS - ad * 0.024, ANSCHLUSS, 0.016, F['maske2'], 14, r2=0.014))
    T.append(rohr('anschlussring', ANSCHLUSS - ad * 0.008, ANSCHLUSS, 0.0175, 0.010, F['messing'], 14))
    for s in (-1, 1):                                        # Kopfbänderung mit Schnallen an den Schläfen
        p = c + V(s * 0.080, -0.022, -0.050)
        T.append(riemen('maskenband', [c + V(s * 0.068, -0.068, -0.060), p, c + V(s * 0.084, 0.030, -0.012), c + V(s * 0.072, 0.080, 0.020)],
                        0.016, 0.004, F['gurt'], c + V(0, 0, -0.03), 3))
        T.append(klotz('bandschnalle', (0.006, 0.020, 0.016), p + V(s * 0.004, 0, 0), (0, 1, 0), (0, 0, 1), F['stahl'], 0.002, 1))
    # Helm: Schale, Kamm und Rippen, Krempe, Band
    H = helm_st(c)
    T.append(loft('helm', H, F['helm'], 32, winkel=70))
    T.append(band('helmband', H, c.z + 0.044, c.z + 0.060, 0.003, F['band'], 32))
    T.append(krempe(c, F['helm']))
    m0 = V(c.x, c.y + 0.006, c.z + 0.046)
    for w in (0.0, -40.0, 40.0):
        k = []
        for t in range(11):
            a = RAD(-82 + 164 * t / 10)
            d = V(math.sin(RAD(w)) * math.cos(a), math.sin(a), math.cos(RAD(w)) * math.cos(a))
            k.append(m0 + V(d.x * 0.096, d.y * (0.120 if d.y > 0 else 0.113), d.z * 0.121))
        T.append(riemen('kamm' if w == 0 else 'rippe', k, 0.032 if w == 0 else 0.016, 0.017 if w == 0 else 0.009, F['helm'], m0, 2))
    # Schild der Wache 9 vorn am Helm
    sm = V(0, c.y - 0.112, c.z + 0.112); nz = V(0, -1, 0.55).normalized()
    T.append(klotz('schild', (0.074, 0.088, 0.012), sm, (1, 0, 0), nz, F['messing'], 0.005, 2, oben=(0.78, 0.8)))
    T.append(klotz('schildfeld', (0.054, 0.064, 0.008), sm + nz * 0.004, (1, 0, 0), nz, F['rot2'], 0.003, 2, oben=(0.8, 0.8)))
    T += neun(sm + nz * 0.008, nz, (0, 0, 1), 0.012, F['messing'])
    # Visiergelenke an den Schläfen (Enden des Rahmens), Bügel hinauf unter die Krempe
    for s in (-1, 1):
        g = c + V(s * 0.093, -0.030, 0.002)
        T.append(stab('gelenk', g - V(s * 0.010, 0, 0), g + V(s * 0.006, 0, 0), 0.019, F['dunkel'], 12))
        T.append(stab('gelenkniet', g + V(s * 0.005, 0, 0), g + V(s * 0.010, 0, 0), 0.011, F['messing'], 12, fase=0.002))
        T.append(riemen('buegel', [g + V(s * 0.002, 0.006, 0.006), c + V(s * 0.097, -0.012, 0.024), c + V(s * 0.097, 0.004, 0.044)],
                        0.014, 0.005, F['rahmen'], c + V(0, 0, 0.02), 3))
    # Lampe an der linken Helmseite, warm glühend
    T.append(klotz('lampe', (0.030, 0.062, 0.034), V(c.x + 0.112, c.y + 0.020, c.z + 0.072), (0, 1, 0), (0, 0, 1), F['dunkel'], 0.007, 1))
    T.append(stab('lampenglas', V(c.x + 0.112, c.y - 0.011, c.z + 0.072), V(c.x + 0.112, c.y - 0.016, c.z + 0.072), 0.012, F['licht'], 12))
    # Nackenleder unter der hinteren Krempe
    nl = [(c.z + 0.040, c.x, c.y + 0.004, 0.094, 0.112, 0.118, 2.2, 100), (c.z - 0.015, c.x, c.y + 0.010, 0.100, 0.114, 0.126, 2.2, 104),
          (c.z - 0.065, c.x, c.y + 0.020, 0.108, 0.116, 0.134, 2.2, 108)]
    T.append(huellring('nackenleder', fein(nl, 1), 0.008, F['haube2'], 10, 0.003))
    T.append(huellring('nackenband', [(z, *r[1:]) for z, r in ((c.z - 0.050, nl[2]), (c.z - 0.060, nl[2]))], 0.012, F['band'], 18, 0))
    return T
