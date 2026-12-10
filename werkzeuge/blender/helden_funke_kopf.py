"""Funkes Kopf: Gesicht (Jonas, kantiger Kiefer, Bartschatten), roter Feuerwehrhelm mit langer Krempe hinten, Kamm und
Rippen, Wache-9-Schild, hochgeklappte Schutzbrille, Nackenleder. Neutral gebaut; helden_funke.py dreht ihn in die Haltung.
"""
import math
import bmesh
from mathutils import Vector
from helden_teile import V, RAD, loft, band, riemen, stab, rohr, kasten, an, neun, auf_rumpf, _obj
from helden_form import glied, klotz, kugelform, fein, huellring, gesicht, rund
from waffe import weich

AUGE = V(0, -0.004, 1.652)          # Augenhöhe, Mitte des Kopfs
HALS = V(0, 0.010, 1.515)           # Gelenk 'kopf'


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


def kopf(F):
    c = AUGE
    T, st = gesicht(c, F, 1.0, 1.04, 0.35, True, 0.0, 1.0, 1.0)
    T.append(glied('hals', [V(0, 0.022, 1.46), V(0, 0.016, 1.53), V(0, 0.010, c.z - 0.07)], [0.057, 0.056, 0.052], F['haut'], (0, -1, 0), 16, 2.0, 'flach'))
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
    # hochgeklappte Schutzbrille auf der Helmfront, Band rundherum
    T.append(band('brillenband', H, c.z + 0.064, c.z + 0.080, 0.006, F['gurt'], 32))
    for s in (-1, 1):
        p, n = auf_rumpf(H, s * 0.040, c.z + 0.074, True, 0.008)
        n = (n + V(0, 0, 0.9)).normalized()
        T.append(stab('brille', p - n * 0.006, p + n * 0.012, 0.027, F['gurt'], 16, fase=0.004))
        T.append(stab('brillenglas', p + n * 0.010, p + n * 0.014, 0.021, F['visier'], 16))
        T.append(rohr('brillenring', p + n * 0.011, p + n * 0.016, 0.026, 0.020, F['messing'], 12))
    p0 = auf_rumpf(H, 0.0, c.z + 0.074, True, 0.012)[0]
    T.append(klotz('steg', (0.026, 0.016, 0.014), p0, (1, 0, 0), (0, 0.4, 1), F['gurt'], 0.004))
    # Lampe an der linken Helmseite, warm glühend
    T.append(klotz('lampe', (0.030, 0.062, 0.034), V(c.x + 0.108, c.y - 0.03, c.z + 0.070), (0, 1, 0), (0, 0, 1), F['dunkel'], 0.007))
    T.append(stab('lampenglas', V(c.x + 0.108, c.y - 0.061, c.z + 0.070), V(c.x + 0.108, c.y - 0.066, c.z + 0.070), 0.012, F['licht'], 12))
    # Nackenleder unter der hinteren Krempe
    nl = [(c.z + 0.040, c.x, c.y + 0.004, 0.094, 0.112, 0.118, 2.2, 100), (c.z - 0.015, c.x, c.y + 0.010, 0.100, 0.114, 0.126, 2.2, 104),
          (c.z - 0.065, c.x, c.y + 0.020, 0.108, 0.116, 0.134, 2.2, 108)]
    T.append(huellring('nackenleder', fein(nl, 1), 0.008, F['leder'], 14, 0.003))
    T.append(huellring('nackenband', [(z, *r[1:]) for z, r in ((c.z - 0.050, nl[2]), (c.z - 0.060, nl[2]))], 0.012, F['band'], 18, 0))
    return T
