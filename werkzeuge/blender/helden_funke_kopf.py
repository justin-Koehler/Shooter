"""Funkes Kopf: offenes Gesicht mit kurzem Bart, zerzaustes dunkles Haar unter dem Rand, Brandnarbe links am Hals; roter Helm
mit hochgestelltem Bernsteinvisier, weißer 9 (Schild vorn und beide Seiten), Kamm und langem Nackenschirm.
Neutral gebaut; helden_funke.py dreht ihn in die Haltung.
"""
import math
import bmesh
from mathutils import Vector
from helden_teile import V, RAD, loft, band, stab, rohr, an, prisma, auf_rumpf, form_bei, _se, _obj
from helden_form import glied, klotz, kugelform, fein, rund, gesicht, verforme, drehung
from waffe import weich

AUGE = V(0, -0.004, 1.698)          # Augenhöhe, Mitte des Kopfs
HALS = V(0, 0.010, 1.530)           # Gelenk 'kopf'


def helm_st(c):
    s = [(0.036, 0.008, 0.099, 0.112, 0.126, 2.2), (0.070, 0.008, 0.106, 0.121, 0.132, 2.25), (0.110, 0.008, 0.105, 0.120, 0.131, 2.25),
         (0.150, 0.010, 0.092, 0.105, 0.115, 2.2), (0.182, 0.012, 0.064, 0.074, 0.082, 2.1), (0.200, 0.014, 0.030, 0.034, 0.038, 2.0), (0.204, 0.014, 0.008, 0.009, 0.010, 2.0)]
    return fein([(c.z + z, c.x, c.y + cy, rx, yv, yh, n) for z, cy, rx, yv, yh, n in s], 2)


def krempe(c, m):
    """Krempe: vorn und seitlich schmal, hinten ein langer, abfallender Nackenschirm."""
    bm = bmesh.new()
    k = 40
    ringe = []
    for i in range(k):
        w = 2 * math.pi * (i + 0.5) / k
        co, si = math.cos(w), math.sin(w)
        hinten = max(si, 0.0)
        mx, my = c.x + 0.097 * co, c.y + 0.008 + (0.124 if si > 0 else 0.110) * si
        weit = 0.022 + 0.022 * abs(co) + 0.078 * hinten ** 1.5
        z0 = c.z + 0.050
        ab = 0.085 * hinten ** 1.7 - 0.006 * max(-si, 0.0)
        r = []
        for t, d in ((0, 0.018), (0.55, 0.017), (1, 0.013), (1, 0.0), (0.55, 0.002), (0, 0.0)):     # oben nach außen, unten zurück
            r.append(bm.verts.new((mx + co * weit * t, my + si * weit * t, z0 - ab * t ** 1.5 + d)))
        ringe.append(r)
    for a, b in zip(ringe, ringe[1:] + ringe[:1]):
        for j in range(5):
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    o = _obj('krempe', bm, m)
    rund(o, 0.005, 2, 50)
    return weich(o, 60)


def visier(c, st, z1, z2, bogen, weit, dicke, material, nz=3, nu=18, r=0.004):
    """Hochgestelltes Visier: gewölbte Scheibe vor dem Helm; unten steht sie 'weit' ab, an den Schläfen liegt sie am Gelenk an."""
    bm = bmesh.new()
    lagen = []
    for dd in (dicke, 0.0):
        g = []
        for j in range(nz + 1):
            t = j / nz
            z = z1 + (z2 - z1) * t
            _, cx, cy, rx, yv, yh, n = form_bei(st, z)
            ring = []
            for i in range(nu + 1):
                q = 2 * i / nu - 1
                a = RAD(270 + bogen * q)
                u, v = _se(math.cos(a), math.sin(a), n)
                vor = 0.006 + weit * (1 - t) ** 1.3 * (1 - q * q) ** 0.7
                eck = (0.45 * abs(q) ** 3) * (z2 - z1) * (0.5 - t)           # an den Enden schmaler
                ring.append(bm.verts.new((cx + (rx + 0.006 + dd) * u, cy + (yv + vor + dd) * v, z + eck)))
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
    o = _obj('visier', bm, material)
    rund(o, r, 1, 50)
    return weich(o, 60)


def ziffer9(mitte, normal, oben, h, m, dick=0.007):
    """Fette, runde 9 der Höhe h als ein Strang: Bauch oben, geschwungener Fuß."""
    n = Vector(normal).normalized(); u = Vector(oben); u = (u - n * u.dot(n)).normalized(); r = u.cross(n)
    R, s = 0.24 * h, 0.105 * h
    pts = []
    for i in range(13):                              # Bauch, vom rechten Rand gegen den Uhrzeigersinn herum
        a = RAD(-20 + 360 * i / 12)
        pts.append((R * math.cos(a), 0.17 * h + R * 1.05 * math.sin(a)))
    fuss = [(R * 0.98, 0.02 * h), (R * 0.80, -0.18 * h), (R * 0.35, -0.33 * h), (-R * 0.55, -0.40 * h)]
    P = lambda q: Vector(mitte) + r * q[0] + u * q[1]
    k = [glied('neun', [P(q) for q in pts], [(s * 1.1, dick)] * 13, m, n, 4, 6.0, False, 1),
         glied('neun', [P((R * 0.97, 0.14 * h))] + [P(q) for q in fuss], [(s * 1.1, dick)] * 5, m, n, 4, 6.0, 'flach', 1)]
    return k


def locke(p, m, r=0.010, oben=(0, -1, 0)):
    """Haarsträhne: dicke Wurzel, spitzes Ende."""
    n = len(p)
    return glied('locke', p, [(r * (1.0 - 0.92 * (i / (n - 1)) ** 1.6), r * 0.62 * (1.0 - 0.9 * (i / (n - 1)) ** 1.6)) for i in range(n)], m, oben, 5, 2.0, True, 2)


def bart(c, st, m, nu=24, nv=5):
    """Kurzer Vollbart als glatte Schale: Oberkante unter der Lippe, am Mundwinkel hoch, weiter bis zur Kotelette."""
    kante = [(0, -0.069), (14, -0.071), (24, -0.060), (34, -0.056), (52, -0.060), (68, -0.046), (80, -0.022), (92, 0.004), (100, 0.012)]
    bm = bmesh.new()
    ringe = []
    for i in range(nu + 1):
        w = -100 + 200 * i / nu; q = abs(w)
        k = next(j for j in range(len(kante) - 1) if kante[j][0] <= q <= kante[j + 1][0])
        (a0, z0), (a1, z1) = kante[k], kante[k + 1]
        oben = z0 + (z1 - z0) * (q - a0) / (a1 - a0)
        unten = -0.121 + 0.062 * max(0.0, (q - 45) / 55) ** 1.3
        r = []
        for j in range(nv + 1):
            t = j / nv
            z = c.z + unten + (oben - unten) * t
            _, cx, cy, rx, yv, yh, n = form_bei(st, z)
            u, v = _se(math.cos(RAD(270 + w)), math.sin(RAD(270 + w)), n)
            d = 0.0075 * math.sin(math.pi * min(1.0, 0.12 + 0.9 * (1 - t)) ** 0.8) * (1 if q < 90 else 0.4) + 0.0004
            r.append(bm.verts.new((cx + (rx + d) * u, cy + ((yv if v < 0 else yh) + d) * v, z)))
        ringe.append(r)
    for a, b in zip(ringe, ringe[1:]):
        for j in range(nv):
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    me = _obj('bart', bm, m)
    if sum(p.normal.y for p in me.data.polygons) > 0: me.data.flip_normals()
    return weich(me, 80)


def kopf(F):
    c = AUGE
    T, st = gesicht(c, F, 1.0, 1.10, 0.75, False, 0.0, 1.0, 0.35)
    # Haarkappe: Flächen des Kopfs färben und leicht aufdicken; Bart als eigene glatte Schale
    me = T[0].data
    me.materials.append(F['haar']); me.materials.append(F['bart'])
    dick = {}
    for p in me.polygons:
        x, y, z = p.center - c
        haar = z > 0.050 or (y > 0.016 and z > -0.052)
        p.material_index = 1 if haar else 2 if z < -0.108 else 0
        if haar:
            for i in p.vertices: dick[i] = 0.007
    nr = [v.normal.copy() for v in me.vertices]
    for i, d in dick.items():
        me.vertices[i].co += nr[i] * d
    fv = lambda x, z, ab: auf_rumpf(st, x, c.z + z, True, ab)[0]
    T.append(bart(c, st, F['bart']))
    T.append(glied('schnauzer', [fv(x, z, 0.002) for x, z in ((-0.036, -0.070), (-0.027, -0.054), (0.0, -0.0455), (0.027, -0.053), (0.036, -0.069))],
                   [(0.0050, 0.003), (0.0054, 0.0040), (0.0046, 0.0040), (0.0054, 0.0040), (0.0050, 0.003)], F['bart'], (0, -1, 0), 7, 2.0, True, 2))
    # Haar: Strähnen in die Stirn, vor den Ohren und im Nacken
    for x0, x1, z1, r in ((-0.058, -0.067, 0.006, 0.014), (-0.040, -0.058, 0.020, 0.015), (-0.020, -0.038, 0.014, 0.015), (0.004, -0.018, 0.030, 0.016),
                          (0.018, 0.030, 0.026, 0.015), (0.036, 0.054, 0.018, 0.015), (0.056, 0.068, 0.004, 0.014)):
        T.append(locke([fv(x0, 0.082, 0.004), fv((x0 + x1) / 2 + 0.004, 0.056, 0.017), fv(x1, z1, 0.008)], F['haar'], r))
    for s in (-1, 1):
        for y0, y1, z1 in ((-0.026, -0.036, -0.010), (0.036, 0.046, -0.050), (0.058, 0.070, -0.066)):
            x = 0.078 if y0 < 0.05 else 0.066
            T.append(locke([c + V(s * x, y0, 0.050), c + V(s * (x + 0.007), (y0 + y1) / 2, 0.012), c + V(s * (x + 0.003), y1, z1)], F['haar'], 0.013, (s, 0, 0)))
    for x0, x1, z1 in ((-0.050, -0.058, -0.082), (-0.026, -0.022, -0.094), (0.0, -0.010, -0.088), (0.026, 0.032, -0.096), (0.050, 0.060, -0.080)):
        yy = c.y + 0.098 - 5.0 * x0 * x0
        T.append(locke([V(x0, yy, c.z + 0.020), V((x0 + x1) / 2, yy + 0.004, c.z - 0.040), V(x1, yy + 0.004, c.z + z1)], F['haar'], 0.016, (0, 1, 0)))
    # Hals mit Brandnarbe (links, zur Kamera): zusammenlaufende Flecken vom Kragen bis an den Kiefer, hellere Rippen
    T.append(glied('hals', [V(0, 0.030, 1.46), V(0, 0.022, 1.56), V(0, 0.010, c.z - 0.070)], [(0.066, 0.066), (0.062, 0.062), (0.059, 0.060)], F['haut'], (0, -1, 0), 18, 2.0, 'flach'))

    def am_hals(w, z, ab=0.0):
        a = RAD(w); t = (z - 1.56) / 0.06
        return V((0.062 + ab) * math.sin(a), 0.022 - 0.012 * max(t, 0) - (0.062 + ab) * math.cos(a), z)
    for w, z, a, b in ((38, 1.566, 0.022, 0.026), (60, 1.588, 0.022, 0.030), (84, 1.612, 0.016, 0.026), (24, 1.545, 0.014, 0.014), (66, 1.555, 0.020, 0.018)):
        n = V(math.sin(RAD(w)), -math.cos(RAD(w)), 0)
        T.append(kugelform('narbe', am_hals(w, z, -0.0015), (a, b, 0.0055), F['narbe'], (V(0, 0, 1).cross(n), (0, 0, 1), n), 10, 5))
    for w0, z0, w1, z1 in ((24, 1.552, 58, 1.602), (40, 1.550, 80, 1.600), (58, 1.546, 88, 1.584)):
        T.append(glied('narbenrippe', [am_hals(w0 + (w1 - w0) * t, z0 + (z1 - z0) * t + 0.003 * math.sin(t * 9), 0.0045) for t in (0, 0.33, 0.66, 1)],
                       [0.0014, 0.0028, 0.0026, 0.001], F['narbe2'], (0, 0, 1), 5, 2.0, True, 1))
    kopfteile, T = T, []
    # Helm: große runde Schale, Leuchtband, Krempe, breiter Kamm
    H = helm_st(c)
    T.append(loft('helm', H, F['rot'], 32, winkel=75))
    T.append(krempe(c, F['rot']))
    T.append(band('helmband', H, c.z + 0.066, c.z + 0.078, 0.003, F['licht'], 36))
    m0 = V(c.x, c.y + 0.012, c.z + 0.080)
    k = [m0 + V(0, math.sin(RAD(a)) * (0.128 if a > 0 else 0.112), math.cos(RAD(a)) * 0.124) for a in range(-52, 93, 16)]
    r = [(0.012, 0.010)] + [(0.021, 0.017)] * (len(k) - 2) + [(0.012, 0.010)]
    T.append(glied('kamm', k, r, F['rot2'], (0, 0, 1), 10, 3.0, True, 1))
    # Visier hochgestellt vor der Stirn, Gelenke an den Schläfen
    T.append(visier(c, H, c.z + 0.052, c.z + 0.112, 74, 0.034, 0.005, F['glas']))
    T.append(visier(c, H, c.z + 0.106, c.z + 0.120, 76, 0.004, 0.012, F['dunkel'], 1, 18, 0.004))
    for s in (-1, 1):
        g = V(c.x + s * 0.105, c.y - 0.026, c.z + 0.084)
        T.append(stab('gelenk', g - V(s * 0.006, 0, 0), g + V(s * 0.018, 0, 0), 0.027, F['dunkel'], 18, fase=0.0028))
        T.append(stab('gelenklicht', g + V(s * 0.016, 0, 0), g + V(s * 0.020, 0, 0), 0.013, F['licht'], 14))
        T += ziffer9(V(c.x + s * 0.1035, c.y + 0.045, c.z + 0.122), V(s, 0.10, 0.22), (0, 0, 1), 0.066, F['weiss2'], 0.005)
    # Helmschild vorn: hoch, unten spitz, weiße 9
    q = V(0, -1, 0.36).normalized(); sm = V(0, c.y - 0.098, c.z + 0.166)
    form = [(-0.030, 0.046), (0.030, 0.046), (0.041, 0.030), (0.037, -0.018), (0.0, -0.048), (-0.037, -0.018), (-0.041, 0.030)]
    fr = V(1, 0, 0); ob = q.cross(fr) * -1
    ob = ob if ob.z > 0 else -ob
    for f, d, dk, mm in ((1.0, 0.0, 0.012, F['weiss2']), (0.86, 0.004, 0.012, F['rot2'])):
        o = prisma('schild', [(a * f, b * f) for a, b in form], dk, mm, 0.0019)
        T.append(an(o, sm + q * d, fr, ob))
    T += ziffer9(sm + q * 0.0100 + ob * 0.004, q, ob, 0.060, F['weiss2'], 0.0045)
    verforme(T, drehung(c + V(0, 0.02, 0.05), (-7.0,), 'X'))        # Helm sitzt etwas im Nacken, die Stirn bleibt frei
    return kopfteile + T
