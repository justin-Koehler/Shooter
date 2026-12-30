"""Formen für Patch und seine Geräte: runde Kissen (Superellipsoide), Platten und Bildschirme, die ihrer Fläche folgen, Federn, Glieder.

Achsen wie helden_teile: z oben, vorn ist −y, links (vom Helden aus) +x.
"""
import math
import bpy, bmesh
from mathutils import Vector, Matrix
from gemeinsam import mat, eltern
from helden_teile import V, RAD, backe, teil, leer, wurzel
from waffe import _obj, weich, an, prisma, stab
import helden_form as _HF
import held_volta_form as _VF

FEIN = [1.0]                  # Feinheit der Rundungen, je Modell gesetzt (held_patch.py)


def _n(e, mindest=8):
    return max(min(e, mindest), int(round(e * FEIN[0] / 2)) * 2)


def drehteil(name, profil, a, d, material, ecken=20, zu=False, winkel=50):
    return _VF.drehteil(name, profil, a, d, material, _n(ecken), zu, winkel)


def torus(name, mitte, d, R, r, material, ecken=24, quer=10):
    return _VF.torus(name, mitte, d, R, r, material, _n(ecken), quer if quer < 6 else _n(quer, 5))


def klotz(name, gr, mitte, xa, za, material, r=0.008, seg=2, oben=(1, 1), unten=(1, 1)):
    return _HF.klotz(name, gr, mitte, xa, za, material, r, seg if FEIN[0] >= 1 else min(seg, 2), oben, unten)


def kugelform(name, mitte, radien, material, rahmen=((1, 0, 0), (0, 1, 0), (0, 0, 1)), u=16, v=10):
    return _HF.kugelform(name, mitte, radien, material, rahmen, _n(u), _n(v, 6))


def glied(name, pts, radien, material, oben=(0, -1, 0), ecken=16, n=2.0, kappen=True, teil=3):
    return _HF.glied(name, pts, radien, material, oben, _n(ecken, 6), n, kappen, teil)

CREME, ORANGE, ORANGE2, DUNKEL, STAHL, MINT, GELB = 'e9dfc9', 'ff7a1f', 'f08a2c', '2a2d33', '283d54', '42f5be', 'ffc21f'


def stoffe():
    return dict(creme=mat('lack', CREME), creme2=mat('lack', 'cfc1a4'), orange=mat('lack', ORANGE), orange2=mat('lack', ORANGE2),
                dunkel=mat('panzer', DUNKEL), stahl=mat('panzer', STAHL), fuge=mat('gummi', '17191d'), gummi=mat('gummi', '23262b'),
                metall=mat('metall', '9aa3ad'), mint=mat('leucht', MINT), schirm=mat('lack', '0a0d12'), gelb=mat('lack', GELB),
                lampe=mat('leucht', 'fff0c0'), rot=mat('lack', 'e0453a'), display=mat('display', 'ffffff'))


def _netz(name, bm, material, winkel=60):
    """Netz ohne Neuberechnung der Normalen (offene Flächen behalten ihre Richtung)."""
    bm.normal_update()
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    me.materials.append(material)
    return weich(o, winkel)


SEITEN = {'v': ((1, 0, 0), (0, 0, 1)), 'h': ((-1, 0, 0), (0, 0, 1)), 'l': ((0, 1, 0), (0, 0, 1)), 'r': ((0, -1, 0), (0, 0, 1)),
          'o': ((1, 0, 0), (0, 1, 0)), 'u': ((1, 0, 0), (0, -1, 0))}


class Kissen:
    """Superellipsoid |x/a|^n + |y/b|^n + |z/c|^n = 1 um 'mitte', nachgeformt durch form(q) (q in −1..1 je Achse -> Faktoren x, y)."""

    def __init__(self, mitte, r, n=3.5, form=None):
        self.m, self.r, self.n, self.form = Vector(mitte), r, n, form

    def _aus(self, q):
        f = self.form(q) if self.form else (1, 1)
        return self.m + V(q.x * self.r[0] * f[0], q.y * self.r[1] * f[1], q.z * self.r[2])

    def netz(self, name, material, k=10):
        k = max(4, int(round(k * FEIN[0] / 2)) * 2)
        bm = bmesh.new()
        ecken = {}

        def ecke(p):
            s = tuple(round(c, 5) for c in p)
            if s not in ecken:
                q = Vector([math.tan(c * math.pi / 4) if self.n < 3 else c for c in p])
                l = sum(abs(c) ** self.n for c in q) ** (1 / self.n)
                ecken[s] = bm.verts.new(self._aus(q / l))
            return ecken[s]
        w = [-1 + 2 * i / k for i in range(k + 1)]
        # Reihen zu den Rundungen hin verdichten
        w = [math.copysign(abs(c) ** 0.8, c) for c in w]
        for a in range(3):
            for s in (-1, 1):
                b, c = (a + 1) % 3, (a + 2) % 3
                for i in range(k):
                    for j in range(k):
                        q = []
                        for u, v in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                            p = [0, 0, 0]; p[a] = s; p[b] = w[u]; p[c] = w[v]
                            q.append(ecke(p))
                        bm.faces.new(q if s > 0 else q[::-1])
        return _netz(name, bm, material, 80)

    def _roh(self, seite, u, v):
        """u, v in Weltmaß gegenüber der Mitte (u nach rechts, v nach oben, von außen gesehen)."""
        U, W = (Vector(a) for a in SEITEN[seite])
        N = U.cross(W)
        q = U * u + W * v
        q = V(*(min(max(q[i] / self.r[i], -0.985), 0.985) for i in range(3)))
        rest = max(1e-6, 1 - sum(abs(c) ** self.n for c in q)) ** (1 / self.n)
        return self._aus(q + N * rest)

    def p(self, seite, u, v, ab=0.0):
        """-> (Punkt, Normale) auf der Fläche, 'ab' nach außen."""
        e = 0.002 * max(self.r)
        a = self._roh(seite, u, v)
        n = (self._roh(seite, u + e, v) - self._roh(seite, u - e, v)).cross(self._roh(seite, u, v + e) - self._roh(seite, u, v - e)).normalized()
        return a + n * ab, n


class Ebene:
    """Flache Fläche mit derselben Bedienung wie Kissen: mitte, u (rechts), v (oben)."""

    def __init__(self, mitte, u, v):
        self.m, self.u = Vector(mitte), Vector(u).normalized()
        self.v = Vector(v); self.v = (self.v - self.u * self.v.dot(self.u)).normalized()
        self.n_ = self.u.cross(self.v)

    def p(self, seite, u, v, ab=0.0):
        return self.m + self.u * u + self.v * v + self.n_ * ab, self.n_


def _rand(i, n, ecken):
    a = 2 * math.pi * i / ecken
    c, s = math.cos(a), math.sin(a)
    f = lambda x: math.copysign(abs(x) ** (2.0 / n), x)
    return f(c), f(s)


def platte(name, K, seite, uv, r, material, hoehe=0.010, tief=0.004, fase=None, n=3.5, ecken=32, ringe=2, wolbung=0.0, zu=False, ab=0.0):
    """Gerundete Platte (Superellipse r = (ru, rv) um uv), die der Fläche K folgt. zu: mit Rückseite. ab: Abstand der Unterseite."""
    fase = min(hoehe * 0.6, min(r) * 0.3) if fase is None else fase
    ecken = _n(ecken, 10)
    h = lambda t: ab + hoehe + wolbung * (1 - t * t)
    pr = [(1.0, ab - tief), (1.0, ab + hoehe - fase), (1 - 0.3 * fase / min(r), ab + hoehe - fase * 0.3), (1 - fase / min(r), h(1 - fase / min(r)))]
    pr += [(t, h(t)) for t in [(1 - fase / min(r)) * (1 - (i + 1) / (ringe + 1)) for i in range(ringe)]]
    bm = bmesh.new()
    lagen = []
    for t, d in pr:
        lagen.append([bm.verts.new(K.p(seite, uv[0] + r[0] * t * a, uv[1] + r[1] * t * b, d)[0]) for a, b in (_rand(i, n, ecken) for i in range(ecken))])
    for a, b in zip(lagen[:-1], lagen[1:]):
        for i in range(ecken):
            j = (i + 1) % ecken
            bm.faces.new((a[i], a[j], b[j], b[i]))
    m = bm.verts.new(K.p(seite, uv[0], uv[1], h(0))[0])
    for i in range(ecken):
        bm.faces.new((lagen[-1][i], lagen[-1][(i + 1) % ecken], m))
    if zu:
        m = bm.verts.new(K.p(seite, uv[0], uv[1], ab - tief)[0])
        for i in range(ecken):
            bm.faces.new((lagen[0][(i + 1) % ecken], lagen[0][i], m))
    return _netz(name, bm, material, 50)


def wulst(name, K, seite, uv, r, dick, material, n=3.5, ecken=36, quer=6, ab=0.0, flach=1.0):
    """Runder Rahmen (Dichtung, Lippe) längs einer Superellipse auf der Fläche."""
    ecken = _n(ecken, 12)
    pts = [K.p(seite, uv[0] + r[0] * a, uv[1] + r[1] * b, ab) for a, b in (_rand(i, n, ecken) for i in range(ecken))]
    bm = bmesh.new()
    R = []
    for i, (p, nn) in enumerate(pts):
        t = (pts[(i + 1) % ecken][0] - pts[i - 1][0]).normalized()
        q = t.cross(nn).normalized()
        R.append([bm.verts.new(p + (q * math.cos(2 * math.pi * j / quer) + nn * math.sin(2 * math.pi * j / quer) * flach) * dick) for j in range(quer)])
    for i in range(ecken):
        a, b = R[i], R[(i + 1) % ecken]
        for j in range(quer):
            k = (j + 1) % quer
            bm.faces.new((a[j], a[k], b[k], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return _netz(name, bm, material, 80)


def display(K, seite, uv, groesse, material, ab, wolbung=0.0, r=None, nx=12, ny=8, name='display'):
    """Nur die Bildfläche: Gitter mit sauberen UVs 0..1 (u nach rechts von vorn gesehen, v nach oben).
    Blender spiegelt v beim Export; hier vorab gegengespiegelt, damit v auch in der GLB nach oben läuft (CanvasTexture mit flipY)."""
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new('UVMap')
    g = []
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, v = uv[0] + (i / nx - 0.5) * groesse[0], uv[1] + (j / ny - 0.5) * groesse[1]
            t2 = ((u - uv[0]) / r[0]) ** 2 + ((v - uv[1]) / r[1]) ** 2 if r else 0
            g.append((bm.verts.new(K.p(seite, u, v, ab + wolbung * max(0.0, 1 - t2))[0]), (i / nx, j / ny)))
    for j in range(ny):
        for i in range(nx):
            k = j * (nx + 1) + i
            q = [g[k], g[k + 1], g[k + nx + 2], g[k + nx + 1]]
            f = bm.faces.new([a for a, _ in q])
            for l, (_, t) in zip(f.loops, q):
                l[uvl].uv = (t[0], 1 - t[1])
    return _netz(name, bm, material, 180)


def relief(name, K, seite, uv, maske, zelle, material, hoehe=0.008, tief=0.004, fein=1, runden=0.0):
    """Erhabene Form aus Kästchen (Plus, Pfeile), folgt der Fläche. maske: Zeilen von oben nach unten."""
    Z = [z for z in maske]
    hh, bb = len(Z), max(len(z) for z in Z)
    an_ = set()
    for y, z in enumerate(Z):
        for x, c in enumerate(z):
            if c not in ' .':
                for a in range(fein):
                    for b in range(fein):
                        an_.add((x * fein + a, (hh - 1 - y) * fein + b))
    zz = zelle / fein
    ort = lambda x, y, d: K.p(seite, uv[0] + (x - bb * fein / 2) * zz, uv[1] + (y - hh * fein / 2) * zz, d)[0]
    bm = bmesh.new()
    o_, u_ = {}, {}

    def e(d, x, y, h):
        if (x, y) not in d: d[(x, y)] = bm.verts.new(ort(x, y, h))
        return d[(x, y)]
    for x, y in an_:
        bm.faces.new([e(o_, *q, hoehe) for q in ((x, y), (x + 1, y), (x + 1, y + 1), (x, y + 1))])
        for (dx, dy), a, b in (((0, -1), (x, y), (x + 1, y)), ((1, 0), (x + 1, y), (x + 1, y + 1)), ((0, 1), (x + 1, y + 1), (x, y + 1)), ((-1, 0), (x, y + 1), (x, y))):
            if (x + dx, y + dy) not in an_:
                bm.faces.new((e(u_, *a, -tief), e(u_, *b, -tief), e(o_, *b, hoehe), e(o_, *a, hoehe)))
    if runden:
        bm.normal_update()
        k = [q for q in bm.edges if len(q.link_faces) == 2 and q.calc_face_angle(0) > 0.9]
        bmesh.ops.bevel(bm, geom=k, offset=runden, segments=2, profile=0.5, affect='EDGES', clamp_overlap=True)
    return _netz(name, bm, material, 40)


PLUS = ('.#.', '###', '.#.')


def schrauben(K, seite, orte, r, material, schlitz=None):
    T = []
    for i, (u, v) in enumerate(orte):
        p, n = K.p(seite, u, v)
        T.append(drehteil('schraube', [(r, -r * 0.4), (r, r * 0.25), (r * 0.7, r * 0.5), (0, r * 0.55)], p, n, material, 10))
        if schlitz:
            q = Matrix.Rotation(0.6 + i * 1.1, 3, n) @ n.orthogonal().normalized()
            T.append(klotz('schlitz', (r * 1.3, r * 0.3, r * 0.2), p + n * r * 0.52, q, n, schlitz, 0.0005, 1))
    return T


def text(s, K, seite, uv, hoehe, material, dick=0.002, dreh=0.0):
    """Erhabene Schrift (Aufkleber, Typenschild) auf der Fläche."""
    c = bpy.data.curves.new('schrift', 'FONT')
    c.body = s; c.size = hoehe * 1.4; c.extrude = dick; c.resolution_u = 2; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    o = bpy.data.objects.new('schrift', c)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o, do_unlink=True)
    me.materials.clear(); me.materials.append(material)
    R = Matrix.Rotation(dreh, 2)
    for v in me.vertices:
        x, y = R @ Vector((v.co.x, v.co.y))
        v.co = K.p(seite, uv[0] + x, uv[1] + y, v.co.z)[0]
    o = bpy.data.objects.new('schrift', me)
    bpy.context.scene.collection.objects.link(o)
    return weich(o, 30)


def smiley(K, seite, uv, r, F, ab=0.0):
    """Runder Aufkleber: gelbes Gesicht, leicht erhaben."""
    T = [platte('aufkleber', K, seite, uv, (r, r), F['gelb'], 0.0025, 0.004, 0.001, 2.0, 24, 1, ab=ab)]
    for s in (-1, 1):
        T.append(platte('kleberauge', K, seite, (uv[0] + s * r * 0.33, uv[1] + r * 0.25), (r * 0.12, r * 0.2), F['fuge'], 0.0035, 0.002, 0.0005, 2.0, 10, 1, ab=ab))
    pts = [K.p(seite, uv[0] + r * 0.55 * math.sin(a), uv[1] - r * 0.55 * math.cos(a), ab + 0.003)[0] for a in (-1.1, -0.55, 0, 0.55, 1.1)]
    T.append(glied('klebermund', pts, [r * 0.07] * 5, F['fuge'], K.p(seite, *uv)[1], 6, 2.0, True, 2))
    return T


def feder(name, a, b, R, r, windungen, material, je=12, quer=6):
    """Schraubenfeder von a nach b."""
    a, b = Vector(a), Vector(b)
    d = (b - a).normalized(); q = d.orthogonal().normalized(); w = d.cross(q)
    n = int(windungen * je)
    P = []
    for i in range(n + 1):
        t = i / n; g = 2 * math.pi * windungen * t
        P.append(a.lerp(b, t) + (q * math.cos(g) + w * math.sin(g)) * R)
    bm = bmesh.new(); ringe = []
    for i, p in enumerate(P):
        g = 2 * math.pi * windungen * i / n
        aus = q * math.cos(g) + w * math.sin(g)
        ringe.append([bm.verts.new(p + (aus * math.cos(2 * math.pi * j / quer) + d * math.sin(2 * math.pi * j / quer)) * r) for j in range(quer)])
    for x, y in zip(ringe[:-1], ringe[1:]):
        for j in range(quer):
            bm.faces.new((x[j], x[(j + 1) % quer], y[(j + 1) % quer], y[j]))
    bm.faces.new(ringe[0]); bm.faces.new(ringe[-1])
    return weich(_obj(name, bm, material), 80)


def balg(name, a, b, r, falten, material, ecken=16, tiefe=0.18):
    """Faltenbalg/Teleskop aus Ringen von a nach b."""
    a, b = Vector(a), Vector(b); l = (b - a).length
    pr = [(0, 0)]
    for i in range(falten):
        h0, h1 = l * i / falten, l * (i + 1) / falten; s = (h1 - h0) * 0.22
        pr += [(r * (1 - tiefe), h0), (r, h0 + s), (r, h1 - s), (r * (1 - tiefe), h1)] if i == 0 else [(r, h0 + s), (r, h1 - s), (r * (1 - tiefe), h1)]
    pr.append((0, l))
    return drehteil(name, pr, a, b - a, material, ecken, winkel=35)


def buchse(name, a, b, r, material, fase=None, ecken=20, r2=None):
    """Zylinder mit weich gerundeten Kanten von a nach b (r2: anderer Halbmesser am Ende)."""
    a, b = Vector(a), Vector(b); l = (b - a).length; r2 = r if r2 is None else r2
    f = min(r, r2, l) * 0.25 if fase is None else fase
    pr = [(0, 0), (r - f, 0), (r - f * 0.3, f * 0.3), (r, f), (r2, l - f), (r2 - f * 0.3, l - f * 0.3), (r2 - f, l), (0, l)]
    return drehteil(name, pr, a, b - a, material, ecken, winkel=50)


def baue(name, baum):
    """baum: {'teile': [...], 'ort': Gelenk, 'punkt': True für Leerpunkt, 'kinder': {name: baum}} -> Objekt mit Kindern."""
    ort = baum.get('ort', (0, 0, 0))
    if baum.get('teile'):
        o = teil(name, baum['teile'], ort)
    else:
        o = leer(name, ort) if any(ort) or baum.get('punkt') else wurzel(name)
    for n, k in baum.get('kinder', {}).items():
        bpy.context.view_layer.update()
        eltern(baue(n, k), o)
    bpy.context.view_layer.update()
    return o


def hand3(W, vor, ruecken, seite, F, g=1.0, kr=(0.5, 0.6), daumen=(0.4, 0.5), spreiz=0.22):
    """Dunkle Hand mit drei dicken Fingern (zwei und ein Daumen). seite +1 rechts, −1 links."""
    X = Vector(vor).normalized(); Z = Vector(ruecken); Z = (Z - X * Z.dot(X)).normalized(); Y = Z.cross(X) * seite
    W = Vector(W)
    T = [klotz('teller', (0.052 * g, 0.056 * g, 0.034 * g), W + X * 0.030 * g, X, Z, F['dunkel'], 0.012 * g, 3)]
    T.append(klotz('handplatte', (0.034 * g, 0.036 * g, 0.010 * g), W + X * 0.030 * g + Z * 0.018 * g, X, Z, F['orange'], 0.004 * g, 2))

    def finger(p, d, q, winkel, l, r):
        P = [Vector(p)]
        d = Vector(d).normalized()
        for a, s in zip((0,) + tuple(winkel), l):
            d = Matrix.Rotation(a, 3, q) @ d
            P.append(P[-1] + d * s)
        finger_teile(T, P, r, F)
    for s in (-1, 1):
        d = Matrix.Rotation(-spreiz * s * seite, 3, Z) @ X
        q = Z.cross(d)
        finger(W + X * 0.050 * g + Y * s * 0.017 * g, d, q, kr, (0.018 * g, 0.026 * g, 0.022 * g), 0.0125 * g)
    d = (X * 0.75 + Y * 0.75 - Z * 0.25).normalized()
    q = d.cross(X * 0.6 - Y * 0.5 - Z).normalized()
    finger(W + X * 0.018 * g + Y * 0.026 * g - Z * 0.004 * g, d, q, daumen, (0.016 * g, 0.024 * g, 0.020 * g), 0.0130 * g)
    return T


def finger_teile(T, P, r, F, kuppe=True):
    """Finger als Kette dicker, gerundeter Glieder mit sichtbaren Gelenken."""
    P = [Vector(p) for p in P]
    for i, (a, b) in enumerate(zip(P[:-1], P[1:])):
        d = (b - a).normalized()
        letzt = i == len(P) - 2
        e = b if letzt else b - d * r * 0.25
        rr = r * (1 - 0.05 * i)
        l = (e - a).length
        T.append(drehteil('finger', [(0, -rr * 0.5), (rr * 0.65, -rr * 0.3), (rr, rr * 0.2), (rr, l - rr * 0.2), (rr * 0.72, l + rr * 0.35), (0, l + rr * 0.6)], a, d, F['dunkel'], 10, winkel=80))
        if i:
            T.append(torus('fingerring', a, d, rr * 0.86, rr * 0.22, F['stahl'], 8, 4))
    if kuppe:
        d = (P[-1] - P[-2]).normalized()
        T.append(drehteil('fingerkuppe', [(r * 0.99, -r * 0.6), (r * 1.02, -r * 0.1), (r * 0.76, r * 0.42), (0, r * 0.7)], P[-1], d, F['gummi'], 10, winkel=80))
    return T
