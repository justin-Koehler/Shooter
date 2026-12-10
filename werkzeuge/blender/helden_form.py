"""Runde, polierte Formen für die überarbeiteten Helden: glatte Glieder mit Verlauf, abgerundete Klötze, Schalen,
eingebackene Unterteilung, Haltung (Verbiegen des Rumpfs), gewichtete Normalen.

Nur von den neuen Heldenbauern benutzt (helden_funke.py ...); helden_teile.py bleibt für die übrigen unverändert.
Achsen wie helden_teile: z oben, der Held blickt nach −y, seine Rechte ist −x.
"""
import math
import bpy, bmesh
from mathutils import Vector, Matrix
from helden_teile import V, RAD, kurve, strang, loft, backe, _se, _flaechen
from waffe import kasten, an, weich, _obj, huelle


def unterteile(o, stufen=1):
    """Catmull-Clark fest ins Netz backen (teil() fügt Teile ohne Modifikatoren zusammen)."""
    m = o.modifiers.new('unterteilung', 'SUBSURF')
    m.levels = m.render_levels = stufen
    deps = bpy.context.evaluated_depsgraph_get()
    neu = bpy.data.meshes.new_from_object(o.evaluated_get(deps))
    o.modifiers.remove(m)
    alt = o.data
    o.data = neu
    bpy.data.meshes.remove(alt)
    return o


def rund(o, breite, segmente=2, winkel=40):
    """Kanten schärfer als 'winkel' mit 'segmente' Stufen abrunden (Klötze, Platten)."""
    bm = bmesh.new(); bm.from_mesh(o.data)
    k = [e for e in bm.edges if e.is_manifold and e.calc_face_angle(0) > RAD(winkel)]
    if k:
        bmesh.ops.bevel(bm, geom=k, offset=breite, segments=segmente, profile=0.5, affect='EDGES', clamp_overlap=True)
    bm.to_mesh(o.data); bm.free()
    return weich(o, 50)


def klotz(name, gr, mitte, xa, za, material, r=0.008, seg=2, oben=(1, 1), unten=(1, 1)):
    """Abgerundeter Quader gr=(x, y, z) um 'mitte', x-Achse längs xa, z-Achse möglichst längs za."""
    o = kasten(name, gr, (0, 0, 0), material, 0.0, oben=oben, unten=unten)
    rund(o, min(r, min(gr) * 0.45), seg)
    return an(o, mitte, xa, za)


def glied(name, pts, radien, material, oben=(0, -1, 0), ecken=16, n=2.0, kappen=True, teil=3):
    """Glattes Glied: Achse und Halbmesser (r oder (r_quer, r_oben)) als Catmull-Rom durch die Stützpunkte."""
    rr = [(r, r) if not isinstance(r, (tuple, list)) else r for r in radien]
    P = kurve(pts, teil) if len(pts) > 2 else [Vector(pts[0]).lerp(Vector(pts[1]), i / teil) for i in range(teil + 1)]
    R = kurve([V(a, b, 0) for a, b in rr], teil) if len(rr) > 2 else [V(*rr[0], 0).lerp(V(*rr[1], 0), i / teil) for i in range(teil + 1)]
    return weich(strang(name, P, [(max(r.x, 0.001), max(r.y, 0.001)) for r in R], material, oben, ecken, n, kappen), 80)


def fein(st, teil=3):
    """Loft-Stationen (z, cx, cy, rx, yv, yh, n) weich interpolieren (Catmull-Rom je Wert)."""
    pts = kurve([Vector(s[:4]) for s in st], teil)
    rest = kurve([Vector(s[4:]) for s in st], teil)
    return [tuple(a) + tuple(b) for a, b in zip(pts, rest)]


def schale(name, mitte, rahmen, radien, u, v, dicke, material, nu=8, nv=5, stufen=1, oben_zu=False):
    """Stück einer Ellipsoidschale (Polster, Knieschutz, Visier). rahmen = (X, Y, Z) Achsen, radien = (a, b, c) innen,
    u = (u0, u1) Winkel um Z (0 = +X, 90° = +Y), v = (v0, v1) Breite (−90 unten, 90 oben). Gerundet durch Unterteilung."""
    X, Y, Z = (Vector(a).normalized() for a in rahmen)
    c = Vector(mitte)
    bm = bmesh.new()

    def p(a, b, d):
        ca, sa, cb, sb = math.cos(a), math.sin(a), math.cos(b), math.sin(b)
        return c + X * (radien[0] + d) * cb * ca + Y * (radien[1] + d) * cb * sa + Z * (radien[2] + d) * sb
    gitter = []
    for d in (0.0, dicke):
        g = []
        for j in range(nv + 1):
            b = RAD(v[0] + (v[1] - v[0]) * j / nv)
            g.append([bm.verts.new(p(RAD(u[0] + (u[1] - u[0]) * i / nu), b, d)) for i in range(nu + 1)])
        gitter.append(g)
    gi, ga = gitter
    for j in range(nv):
        for i in range(nu):
            bm.faces.new((ga[j][i], ga[j][i + 1], ga[j + 1][i + 1], ga[j + 1][i]))
            bm.faces.new((gi[j][i], gi[j + 1][i], gi[j + 1][i + 1], gi[j][i + 1]))
    rand = [(0, j) for j in range(nv)] + [(i, nv) for i in range(nu)] + [(nu, j) for j in range(nv, 0, -1)] + [(i, 0) for i in range(nu, 0, -1)]
    rand.append(rand[0])
    for (i, j), (k, l) in zip(rand[:-1], rand[1:]):
        bm.faces.new((gi[j][i], gi[l][k], ga[l][k], ga[j][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    o = _obj(name, bm, material)
    if stufen:
        unterteile(o, stufen)
    return weich(o, 70)


def kugelform(name, mitte, radien, material, rahmen=((1, 0, 0), (0, 1, 0), (0, 0, 1)), u=16, v=10):
    """Glattes Ellipsoid (Augen, Ohren, Knöpfe)."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=1.0)
    X, Y, Z = (Vector(a).normalized() for a in rahmen)
    for q in bm.verts:
        x, y, z = q.co
        q.co = Vector(mitte) + X * x * radien[0] + Y * y * radien[1] + Z * z * radien[2]
    return weich(_obj(name, bm, material), 80)


def blob(name, pts, material, stufen=1):
    """Konvexe Hülle, geglättet (Nase, Daumenballen, Kappen)."""
    o = huelle(name, pts, material, 0.0)
    unterteile(o, stufen)
    return weich(o, 80)


def verforme(objs, f):
    """Weltlage backen, dann jede Ecke durch f(Vector) -> Vector schicken (Haltung)."""
    backe(objs)
    for o in objs:
        for q in o.data.vertices:
            q.co = f(q.co.copy())
        o.data.update()


def haltung(mitte, becken, brust, z0, z1, schub=(0, 0, 0)):
    """Contrapposto für den Rumpf: unterhalb z0 dreht das Becken (roll, gier), oberhalb z1 die Brust; dazwischen weich.
    Winkel in Grad: roll um y (+ hebt die rechte Seite, −x), gier um z (+ dreht die Front zur linken Seite, +x)."""
    C = Vector(mitte); S = Vector(schub)

    def f(p):
        t = min(max((p.z - z0) / (z1 - z0), 0.0), 1.0)
        t = t * t * (3 - 2 * t)
        r = RAD(becken[0] + (brust[0] - becken[0]) * t)
        g = RAD(becken[1] + (brust[1] - becken[1]) * t)
        q = Matrix.Rotation(g, 3, 'Z') @ Matrix.Rotation(r, 3, 'Y') @ (p - C)
        return C + q + S
    return f


def drehung(piv, grad, achsen='ZYX'):
    """Starre Drehung um piv; grad = Winkel je Achse in der Reihenfolge von 'achsen'."""
    M = Matrix.Identity(3)
    for a, w in zip(achsen, grad):
        M = Matrix.Rotation(RAD(w), 3, a) @ M
    P = Vector(piv)
    return lambda p: P + M @ (p - P)


def gewichtet(teile):
    """Gewichtete Normalen (flache Flächen bleiben flach, Rundungen weich); der Export wendet den Modifikator an."""
    for o in teile:
        if o.type == 'MESH':
            m = o.modifiers.new('normalen', 'WEIGHTED_NORMAL')
            m.keep_sharp = True
            m.weight = 50


def huellring(name, st, dicke, material, ecken=32, r=None):
    """Offener Mantel (Rock, Kragen): Stationen (z, cx, cy, rx, yv, yh, n, luecke°) – vorn eine Lücke von 2·luecke Grad."""
    bm = bmesh.new()
    lagen = []
    for d in (dicke / 2, -dicke / 2):
        ringe = []
        for z, cx, cy, rx, yv, yh, n, lk in st:
            a0, a1 = RAD(270 + lk), RAD(270 + 360 - lk)
            ring = []
            for i in range(ecken + 1):
                a = a0 + (a1 - a0) * i / ecken
                u, v = _se(math.cos(a), math.sin(a), n)
                ring.append(bm.verts.new((cx + (rx + d) * u, cy + ((yv if v < 0 else yh) + d) * v, z)))
            ringe.append(ring)
        lagen.append(ringe)
    A, I = lagen
    for a, b in zip(A[:-1], A[1:]):
        for i in range(ecken):
            bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    for a, b in zip(I[:-1], I[1:]):
        for i in range(ecken):
            bm.faces.new((b[i], b[i + 1], a[i + 1], a[i]))
    for j in (0, -1):                              # oberer und unterer Rand
        for i in range(ecken):
            bm.faces.new((A[j][i], I[j][i], I[j][i + 1], A[j][i + 1]))
    for i in (0, -1):                              # Kanten an der Lücke
        for j in range(len(st) - 1):
            bm.faces.new((A[j][i], A[j + 1][i], I[j + 1][i], I[j][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    o = _obj(name, bm, material)
    r = dicke * 0.45 if r is None else r
    if r > 0:
        rund(o, r, 2, 50)
    return weich(o, 50)


# ------------------------------------------------------------------------------------------------ Gesicht

KOPF = [   # (z über Augenhöhe, cy, rx, ry_vorn, ry_hinten, n) – stilisierter Männerkopf, Gesicht nach −y
    (0.118, 0.010, 0.020, 0.022, 0.026, 2.0), (0.108, 0.008, 0.052, 0.060, 0.070, 2.0), (0.085, 0.006, 0.070, 0.085, 0.095, 2.1),
    (0.055, 0.004, 0.075, 0.093, 0.100, 2.2), (0.028, 0.002, 0.075, 0.097, 0.099, 2.3), (0.008, 0.002, 0.073, 0.092, 0.097, 2.4),
    (-0.014, 0.000, 0.072, 0.093, 0.093, 2.5), (-0.036, -0.002, 0.069, 0.096, 0.084, 2.6), (-0.058, -0.006, 0.066, 0.095, 0.068, 2.7),
    (-0.080, -0.010, 0.064, 0.093, 0.050, 2.9), (-0.100, -0.014, 0.054, 0.092, 0.034, 2.7), (-0.116, -0.017, 0.040, 0.087, 0.022, 2.4),
    (-0.126, -0.019, 0.022, 0.070, 0.012, 2.2)]


def gesicht(c, F, k=1.0, kiefer=1.0, laecheln=0.25, bart_zonen=True, weich_=0.0, offen=0.0, tiefe=0.0):
    """Kopf mit Gesicht um c (Augenhöhe, Mitte). F: haut, bart, auge, weiss, braue, lippe. weich_ 0..1: zarter (Frau):
    flacheres Kinn, kleinere Nase, schmale geschwungene Brauen, größere Augen mit Lidstrich, vollere Lippen. -> (teile, stationen)"""
    w_, o_, t_ = weich_, offen, tiefe             # offen: offene Augen, Brauen höher; tiefe: Wangenknochen, Nase, Kinn plastischer
    c = Vector(c)
    st = []
    for z, cy, rx, yv, yh, n in reversed(KOPF):        # aufsteigend (form_bei)
        j = kiefer if z < -0.05 else 1.0
        zk = z * k * (1 - 0.08 * w_) if w_ and z < 0 else z * k      # zart: kürzeres Untergesicht
        st.append((c.z + zk, c.x, c.y + cy * k, rx * k * j, yv * k, yh * k, n))
    st = fein(st, 2)
    o = loft('kopf', st, F['haut'], 32, winkel=80)
    me = o.data

    def g(a, s):
        return math.exp(-(a / s) ** 2)
    for q in me.vertices:                         # Brauenwulst, Augenhöhlen, Wangenknochen, Kinn
        x, y, z = (q.co - c) / k
        vorn = max(0.0, -y / 0.09)
        d = V(0, 0, 0)
        d.y -= 0.0055 * (1 - 0.5 * o_) * g(z - 0.020, 0.010) * max(0.0, 1 - (abs(x) / 0.072) ** 4) * vorn
        d.y += 0.0045 * (1 - 0.5 * o_) * g(abs(x) - 0.033, 0.016) * g(z + 0.002, 0.011) * vorn
        d.x += math.copysign(0.0045, x) * g(abs(x) - 0.062, 0.016) * g(z + 0.024, 0.014) * vorn
        d.y -= 0.0060 * (1 - 0.6 * w_) * g(x, 0.022) * g(z + 0.103, 0.012) * vorn
        d.y -= 0.0030 * g(x, 0.016) * g(z + 0.068, 0.006) * vorn        # Unterlippe
        if t_:
            d.y -= 0.0045 * t_ * g(abs(x) - 0.050, 0.014) * g(z + 0.022, 0.014) * vorn     # Wangenknochen vor
            d.y += 0.0030 * t_ * g(abs(x) - 0.050, 0.012) * g(z + 0.050, 0.012) * vorn     # Wangen darunter hohl
            d.y -= 0.0040 * t_ * g(x, 0.020) * g(z + 0.100, 0.014) * vorn                  # Kinn vor
            d.y += 0.0020 * t_ * g(x, 0.012) * g(z + 0.084, 0.006) * vorn                  # Kinnfalte
            d.y += 0.0025 * t_ * g(abs(x) - 0.033, 0.013) * g(z + 0.002, 0.010) * vorn     # tiefere Augenhöhlen
        q.co += d * k
    if bart_zonen and 'bart' in F:                # Bartschatten und Koteletten als eigene Farbe
        me.materials.append(F['bart'])
        for p in me.polygons:
            x, y, z = (p.center - c) / k
            if z < -0.047 and y < 0.045 or (abs(x) > 0.066 and -0.047 <= z < 0.0 and -0.004 < y < 0.03):
                p.material_index = 1
    T = [o]
    fv = lambda x, z, ab=0.0: H_auf(st, c.x + x * k, c.z + z * k, ab * k)
    # Nase
    b0, _ = fv(0, 0.012, -0.002 + 0.003 * t_); sp, _ = fv(0, -0.030, 0.024 - 0.006 * w_ + 0.007 * t_); fl, _ = fv(0.015, -0.038, 0.004); fr, _ = fv(-0.015, -0.038, 0.004)
    T.append(blob('nase', [b0 + V(0.006 * k, 0, 0), b0 - V(0.006 * k, 0, 0), sp, sp + V(0.009 * k, 0.006 * k, -0.006 * k),
                           sp + V(-0.009 * k, 0.006 * k, -0.006 * k), fl, fr, fl + V(0, 0.012 * k, 0.004 * k), fr + V(0, 0.012 * k, 0.004 * k),
                           fv(0, -0.040, 0.000)[0]], F['haut']))
    # Augen (dunkle Mandeln, leicht eingelassen) und kräftige Brauen
    for s in (-1, 1):
        p, n = fv(s * 0.033, -0.002, -0.0018 + 0.0012 * o_)
        ra = ((1, 0, 0), n.cross(V(1, 0, 0)).cross(n), n)
        e = 1 + 0.22 * w_
        ri = 1 - 0.12 * w_
        if o_:                                    # offene Augen: Rahmen Breite/Höhe/Tiefe, Iris, Pupille, Glanzpunkt
            ra = ((1, 0, 0), n.cross(V(1, 0, 0)), n)
            ip = p + V(-s * 0.0010 * k, 0, 0.0004 * k)
            T.append(kugelform('auge', p, (0.0128 * k * e, 0.0074 * k * e, 0.0060 * k), F['weiss'], ra, 12, 8))
            T.append(kugelform('iris', ip + n * 0.0036 * k, (0.0058 * k * e * ri, 0.0062 * k * e * ri, 0.0030 * k), F['auge'], ra, 10, 6))
            T.append(kugelform('pupille', ip + n * 0.0058 * k, (0.0024 * k * e, 0.0026 * k * e, 0.0012 * k), F['braue'], ra, 8, 5))
            T.append(kugelform('glanz', ip + n * 0.0064 * k + V(0.0016 * k, 0, 0.0026 * k), (0.0010 * k, 0.0010 * k, 0.0005 * k), F['weiss'], ra, 6, 4))
        else:
            T.append(kugelform('auge', p, (0.0128 * k * e, 0.0060 * k, 0.0082 * k * e), F['weiss'], ra, 10, 6))
            T.append(kugelform('iris', p + n * 0.0038 * k + V(-s * 0.0012 * k, 0, 0), (0.0056 * k * e * ri, 0.0030 * k, 0.0066 * k * e * ri), F['auge'], ra, 8, 5))
        br = [fv(s * x, z + w_ * h + 0.004 * o_, 0.0095 - 0.003 * o_)[0] for x, z, h in ((0.010, 0.017, 0.004), (0.024, 0.021, 0.008), (0.040, 0.022, 0.009), (0.056, 0.016, 0.005))]
        bb = 1 - 0.6 * w_
        if w_ > 0:
            ea, eh = 0.0128 * e, (0.0074 if o_ else 0.0082) * e                   # Lidstrich auf der Oberkante, außen kleiner Schwung
            lid = [fv(s * (0.033 + ea * t), -0.002 + eh * 0.95 * math.sqrt(max(0.0, 1 - t * t)) + (0.0016 if t > 1 else 0), 0.0010 + 0.0012 * o_)[0]
                   for t in (-0.9, -0.45, 0.0, 0.45, 0.9, 1.22)]
            T.append(glied('lid', lid, [(0.0011 * k, 0.0009 * k)] * 5 + [(0.0005 * k, 0.0005 * k)], F['braue'], (0, -1, 0), 6, 2.0, True, 2))
        T.append(glied('braue', br, [(0.0055 * k * bb, 0.0032 * k * bb), (0.0068 * k * bb, 0.0036 * k * bb), (0.0062 * k * bb, 0.0034 * k * bb), (0.004 * k * bb, 0.0025 * k * bb)],
                       F['braue'], (0, -1, 0), 8, 2.2, True, 2))
    # Mund: schmal, ein Mundwinkel etwas höher (schiefes Grinsen)
    mp = [fv(x, -0.058 + laecheln * 0.016 * max(x / 0.022, 0) ** 2, -0.0008)[0] for x in (-0.022, -0.011, 0.0, 0.011, 0.023)]
    lr = [(0.0026 * k * (1 + 0.6 * w_ * (1 - abs(i - 2) / 2)), 0.0016 * k * (1 + 0.8 * w_)) for i in range(5)]
    T.append(glied('mund', mp, lr, F['lippe'], (0, -1, 0), 6, 2.0, True, 2))
    # Ohren
    for s in (-1, 1):
        e = V(c.x + s * 0.074 * k, c.y + 0.010 * k, c.z - 0.016 * k)
        T.append(kugelform('ohr', e, (0.010 * k, 0.020 * k, 0.029 * k), F['haut'], ((1, 0, 0), (0, 1, 0), (0, 0, 1)), 10, 6))
    return T, st


def H_auf(st, x, z, ab):
    from helden_teile import auf_rumpf
    return auf_rumpf(st, x, z, True, ab)


# ------------------------------------------------------------------------------------------------ Hände

def hand(W, vor, ruecken, seite, m, r=1.0, kr=(0.3, 0.4, 0.3), spreiz=0.0, daumen=(0.5, 0.4, 0.3), dicke=0.0105, ecken=8):
    """Hand am Handgelenk W: vor = zu den Knöcheln, ruecken = Handrücken, seite +1 rechte / −1 linke Hand.
    kr: Beugung (rad) der drei Fingergelenke (0 offen, ~1.5/1.7/1.2 Faust), spreiz: Fächer der Finger (rad), daumen: Beugung.
    -> (teile, knöchel)"""
    X = Vector(vor).normalized(); Z = Vector(ruecken); Z = (Z - X * Z.dot(X)).normalized(); Y = Z.cross(X)
    W = Vector(W)
    T, kn = [], []
    lang = (0.078, 0.085, 0.080, 0.064)
    for i, yi in enumerate((0.030, 0.010, -0.010, -0.029)):
        K = W + X * (0.083 - 0.006 * abs(i - 1.2)) * r + Y * seite * yi * r
        kn.append(K)
        d = Matrix.Rotation(-seite * spreiz * (i - 1.2) * 0.5, 3, Z) @ X
        q = d.cross(Z).normalized() * -1                      # Beugeachse quer zum Finger
        p = [K - d * 0.014 * r, K]
        for j, a in enumerate(kr):
            d = Matrix.Rotation(a, 3, q) @ d
            p.append(p[-1] + d * lang[i] * (0.45, 0.30, 0.25)[j] * r)
        rf = dicke * r * (0.92 if i == 3 else 1.0)
        T.append(glied('finger', p, [rf * 1.08, rf * 1.05, rf, rf * 0.94, rf * 0.86], m, Z, ecken, 2.0, True, 2))
    t0 = W + X * 0.024 * r + Y * seite * 0.026 * r - Z * 0.010 * r
    d = (X * 0.62 + Y * seite * 0.70 - Z * 0.35).normalized()
    q = (d.cross(-Z) * seite).normalized()
    p = [t0, t0 + d * 0.012 * r]
    for j, a in enumerate(daumen):
        d = Matrix.Rotation(-a * seite, 3, X) @ d
        p.append(p[-1] + d * (0.040, 0.032, 0.026)[j] * r)
    T.append(glied('daumen', p, [x * r for x in (0.016, 0.0150, 0.0138, 0.0125, 0.0112)], m, Z, ecken, 2.0, True, 2))
    pts = [W + Y * s * 0.030 * r + Z * h * 0.016 * r for s in (-1, 1) for h in (-1, 1)]
    for K in kn:
        pts += [K + Z * 0.015 * r, K - Z * 0.013 * r]
    pts += [t0 + Y * seite * 0.010 * r - Z * 0.006 * r, W + X * 0.045 * r + Y * seite * 0.032 * r - Z * 0.012 * r]
    T.append(blob('handteller', pts, m))
    return T, kn
