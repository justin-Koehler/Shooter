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
                lampe=mat('leucht', 'fff0c0'), rot=mat('lack', 'd8432f'), display=mat('display', 'ffffff'),
                messing=mat('metall', 'c9973f'), kupfer=mat('metall', 'c4683a'), gruen=mat('lack', '3f7a63'), blau=mat('lack', '3b6ea8'), weiss=mat('lack', 'f6f1e4'),
                band=mat('panzer', 'b9b6aa'), haut=mat('panzer', 'e0a878'), tinte=mat('gummi', '26304a'), rosa=mat('lack', 'f08aa0'), baumgruen=mat('gummi', '4fae6a'), panzer2=mat('panzer', '34495c'), mintlack=mat('lack', '56cfa8'), taxi=mat('taxi', 'ffffff'), warn=mat('leucht', 'ff4a2e'))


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


def platte(name, K, seite, uv, r, material, hoehe=0.010, tief=0.004, fase=None, n=3.5, ecken=32, ringe=2, wolbung=0.0, zu=False, ab=0.0, dreh=0.0):
    """Gerundete Platte (Superellipse r = (ru, rv) um uv), die der Fläche K folgt. zu: mit Rückseite. ab: Abstand der Unterseite. dreh: Winkel auf der Fläche."""
    cd, sd = math.cos(dreh), math.sin(dreh)
    o = lambda a, b: (uv[0] + a * cd - b * sd, uv[1] + a * sd + b * cd)
    fase = min(hoehe * 0.6, min(r) * 0.3) if fase is None else fase
    ecken = _n(ecken, 10)
    h = lambda t: ab + hoehe + wolbung * (1 - t * t)
    pr = [(1.0, ab - tief), (1.0, ab + hoehe - fase), (1 - 0.3 * fase / min(r), ab + hoehe - fase * 0.3), (1 - fase / min(r), h(1 - fase / min(r)))]
    pr += [(t, h(t)) for t in [(1 - fase / min(r)) * (1 - (i + 1) / (ringe + 1)) for i in range(ringe)]]
    bm = bmesh.new()
    lagen = []
    for t, d in pr:
        lagen.append([bm.verts.new(K.p(seite, *o(r[0] * t * a, r[1] * t * b), d)[0]) for a, b in (_rand(i, n, ecken) for i in range(ecken))])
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


# ---------------------------------------------------------------- Persönliches und Geflicktes

def form(name, K, seite, uv, pts, material, dreh=0.0, ab=0.003, tief=0.004):
    """Flacher Aufkleber mit beliebigem Umriss (sternförmig um seine Mitte), folgt der Fläche."""
    c, s = math.cos(dreh), math.sin(dreh)
    ort = lambda x, y, d: K.p(seite, uv[0] + x * c - y * s, uv[1] + x * s + y * c, d)[0]
    bm = bmesh.new()
    if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1])) < 0: pts = pts[::-1]
    mx, my = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
    m = bm.verts.new(ort(mx, my, ab)); o = [bm.verts.new(ort(x, y, ab)) for x, y in pts]; u = [bm.verts.new(ort(x, y, -tief)) for x, y in pts]
    for i in range(len(pts)):
        j = (i + 1) % len(pts)
        bm.faces.new((m, o[i], o[j])); bm.faces.new((u[i], u[j], o[j], o[i]))
    return _netz(name, bm, material, 40)


def pflaster(K, seite, uv, l, F, dreh=0.0, ab=0.0):
    T = [platte('pflaster', K, seite, uv, (l, l * 0.34), F['haut'], 0.0035, 0.003, 0.0012, 5.0, 26, 2, ab=ab, dreh=dreh),
         platte('pflasterkissen', K, seite, uv, (l * 0.33, l * 0.29), F['weiss'], 0.0052, 0.002, 0.001, 5.0, 18, 1, ab=ab, dreh=dreh)]
    c, s = math.cos(dreh), math.sin(dreh)
    for x in (-0.74, -0.56, 0.56, 0.74):
        for y in (-0.14, 0.14):
            a, b = x * l, y * l
            T.append(platte('pflasterloch', K, seite, (uv[0] + a * c - b * s, uv[1] + a * s + b * c), (l * 0.03, l * 0.03), F['fuge'], 0.0042, 0.0, 0.0004, 2.0, 10, 1, ab=ab))
    return T


def klebeband(K, seite, uv, r, F, dreh=0.0, ab=0.0, farbe='band'):
    return platte('klebeband', K, seite, uv, r, F[farbe], 0.0028, 0.003, 0.0008, 12.0, 24, 2, ab=ab, dreh=dreh)


def katze(K, seite, uv, r, F, dreh=0.0, ab=0.0):
    c, s = math.cos(dreh), math.sin(dreh)
    o = lambda x, y: (uv[0] + (x * c - y * s) * r, uv[1] + (x * s + y * c) * r)
    T = []
    for g, f, h in ((1.18, 'weiss', 0.002), (1.0, 'tinte', 0.0032)):
        T.append(platte('katze', K, seite, uv, (r * g, r * 0.84 * g), F[f], h, 0.003, 0.0006, 2.2, 24, 1, ab=ab, dreh=dreh))
        for x in (-1, 1):
            T.append(form('katzenohr', K, seite, uv, [(r * g * a * x, r * g * b) for a, b in ((0.90, 0.42), (0.80, 1.28), (0.22, 0.74))], F[f], dreh, h + ab))
    for x in (-1, 1):
        T.append(platte('katzenauge', K, seite, o(x * 0.42, 0.10), (r * 0.17, r * 0.24), F['gelb'], 0.0045, 0.0, 0.0004, 2.0, 12, 1, ab=ab, dreh=dreh))
        T.append(platte('katzenpupille', K, seite, o(x * 0.42, 0.10), (r * 0.05, r * 0.19), F['fuge'], 0.0052, 0.0, 0.0003, 2.0, 8, 1, ab=ab, dreh=dreh))
    T.append(platte('katzennase', K, seite, o(0, -0.22), (r * 0.10, r * 0.07), F['rosa'], 0.0045, 0.0, 0.0003, 2.0, 8, 1, ab=ab))
    return T


def zahnrad_pts(r, z=9, tief=0.78):
    P = []
    for i in range(z):
        for d, q in ((-0.32, tief), (-0.20, 1), (0.20, 1), (0.32, tief)):
            w = 2 * math.pi * (i + d) / z
            P.append((math.cos(w) * r * q, math.sin(w) * r * q))
    return P


def zahnradkleber(K, seite, uv, r, F, dreh=0.4, ab=0.0):
    """Aufkleber: Zahnrad mit gekreuztem Schraubenschlüssel."""
    T = [platte('kleberscheibe', K, seite, uv, (r * 1.18, r * 1.18), F['weiss'], 0.002, 0.003, 0.0006, 2.0, 26, 1, ab=ab),
         form('kleberrad', K, seite, uv, zahnrad_pts(r), F['orange'], 0, 0.0032 + ab),
         platte('kleberloch', K, seite, uv, (r * 0.38, r * 0.38), F['weiss'], 0.0040, 0.0, 0.0004, 2.0, 16, 1, ab=ab)]
    T.append(platte('kleberstiel', K, seite, uv, (r * 0.78, r * 0.12), F['tinte'], 0.0048, 0.0, 0.0004, 8.0, 12, 1, ab=ab, dreh=dreh))
    for q in (-1, 1):
        u = (uv[0] + math.cos(dreh) * r * 0.78 * q, uv[1] + math.sin(dreh) * r * 0.78 * q)
        T.append(form('klebermaul', K, seite, u, [(math.cos(a) * r * 0.27, math.sin(a) * r * 0.27) for a in (0.7, 1.6, 2.5, 3.5, 4.4, 5.5)] + [(r * 0.04, 0)], F['tinte'], dreh + (math.pi if q < 0 else 0), 0.0048 + ab))
    return T


def handschrift(s, K, seite, uv, h, F, farbe='tinte', dreh=0.0, ab=0.004):
    """Von Hand geschrieben: jeder Buchstabe tanzt ein wenig."""
    T = []; b = h * 0.80; x = -b * (len(s) - 1) / 2
    for i, c in enumerate(s):
        if c != ' ':
            y = math.sin(i * 2.3) * h * 0.09; w = dreh + math.sin(i * 1.7 + 1) * 0.13
            T.append(text(c, K, seite, (uv[0] + x * math.cos(dreh) - y * math.sin(dreh), uv[1] + x * math.sin(dreh) + y * math.cos(dreh)), h * (1 + 0.10 * math.sin(i * 2.9)), F[farbe], ab, w))
        x += b * (0.62 if c in 'I1! ' else 1.0)
    return T


def gemalt(K, seite, uv, r, F, farbe='rot', ab=0.002, dick=0.09):
    """Funkes Smiley: mit dem Finger gemalt, nicht ganz rund, der Strich trifft sich nicht."""
    n = K.p(seite, *uv)[1]
    q = lambda P, d: glied('malstrich', [K.p(seite, uv[0] + x * r, uv[1] + y * r, ab)[0] for x, y in P], [(r * d, 0.0022)] * len(P), F[farbe], n, 6, 2.0, True, 2)
    T = [q([(math.cos(a) * (1 + 0.06 * math.sin(3 * a)), math.sin(a) * (0.94 + 0.05 * math.cos(2 * a))) for a in [1.9 + 5.9 * i / 12 for i in range(13)]], dick),
         q([(math.cos(a) * 0.55, 0.05 + math.sin(a) * 0.62) for a in [3.5 + 2.4 * i / 5 for i in range(6)]], dick)]
    for x in (-0.33, 0.36):
        T.append(q([(x, 0.18), (x + 0.03, 0.46)], dick * 1.15))
    return T


def stationsschild(K, seite, uv, b, F, wort='FULTON AV', dreh=0.12, ab=0.0):
    h = b * 0.30; c, s = math.cos(dreh), math.sin(dreh)
    return [platte('stationsschild', K, seite, uv, (b, h), F['fuge'], 0.0030, 0.003, 0.0008, 9.0, 26, 2, ab=ab, dreh=dreh),
            platte('stationslinie', K, seite, (uv[0] - s * h * 0.70, uv[1] + c * h * 0.70), (b * 0.93, h * 0.07), F['weiss'], 0.0040, 0.0, 0.0004, 9.0, 16, 1, ab=ab, dreh=dreh),
            text(wort, K, seite, (uv[0] + s * h * 0.12, uv[1] - c * h * 0.12), h * 0.72, F['weiss'], 0.0042 + ab, dreh)]


def naht(K, seite, pts, r, F, material='metall', perlen=None):
    """Schweißnaht: ungleiche Perlen entlang der Punkte (u, v)."""
    P = [K.p(seite, *p)[0] for p in pts]; n = K.p(seite, *pts[len(pts) // 2])[1]
    L = [0]
    for a, b in zip(P[:-1], P[1:]): L.append(L[-1] + (b - a).length)
    z = perlen or max(3, int(L[-1] / (r * 1.7))); Q = []
    for i in range(z * 2 + 1):
        t = L[-1] * i / (z * 2); k = max(0, min(len(P) - 2, next((j for j in range(len(L) - 1) if t <= L[j + 1]), len(P) - 2)))
        u = (t - L[k]) / max(1e-6, L[k + 1] - L[k]); uv = [pts[k][0] * (1 - u) + pts[k + 1][0] * u, pts[k][1] * (1 - u) + pts[k + 1][1] * u]
        Q.append(K.p(seite, *uv)[0])
    return glied('naht', Q, [r * ((0.62 if i % 2 else 1.0) + 0.14 * math.sin(i * 2.7)) for i in range(len(Q))], F[material], n, 6, 2.0, True, 1)


def rahmennaht(K, seite, uv, r, d, F, dreh=0.0, n=5.0, ecken=20):
    c, s = math.cos(dreh), math.sin(dreh)
    P = [(uv[0] + a * r[0] * c - b * r[1] * s, uv[1] + a * r[0] * s + b * r[1] * c) for a, b in (_rand(i % ecken, n, ecken) for i in range(ecken + 1))]
    return naht(K, seite, P, d, F)


def flicken(K, seite, uv, r, F, farbe='metall', dreh=0.0, bolzen=4, d=0.006, naehte=True, br=None):
    """Aufgeschweißtes Blech: Platte, Naht rundherum, ungleiche Schrauben."""
    T = [platte('flicken', K, seite, uv, r, F[farbe], d, d, d * 0.4, 7.0, 28, 2, dreh=dreh)]
    if naehte: T.append(rahmennaht(K, seite, uv, r, d * 0.75, F, dreh))
    c, s = math.cos(dreh), math.sin(dreh); br = br or min(r) * 0.13
    for i, (a, b) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1))[:bolzen]):
        x, y = a * r[0] * 0.74, b * r[1] * 0.70
        p, nn = K.p(seite, uv[0] + x * c - y * s, uv[1] + x * s + y * c, d)
        if i % 2: T.append(drehteil('mutter', [(br * 1.25, -br * 0.4), (br * 1.25, br * 0.7), (br * 0.6, br * 0.8), (br * 0.6, br * 1.3), (0, br * 1.4)], p, nn, F['messing' if i == 1 else 'metall'], 6 if FEIN[0] >= 1 else 8, winkel=30))
        else: T.append(drehteil('niete', [(br * 1.1, -br * 0.4), (br * 1.0, br * 0.35), (br * 0.5, br * 0.7), (0, br * 0.8)], p, nn, F['kupfer' if i == 2 else 'metall'], 10))
    return T


def zahnrad(name, r, dick, mitte, d, material, F, z=10):
    d = Vector(d).normalized(); x = d.orthogonal().normalized()
    o = prisma(name, zahnrad_pts(r, z), dick, material, dick * 0.12)
    return [an(o, mitte, x, d.cross(x)), buchse('nabe', Vector(mitte) - d * dick * 0.75, Vector(mitte) + d * dick * 0.75, r * 0.30, F['dunkel'], r * 0.05, 12)]


def spule(mitte, d, r, l, F, draht='kupfer', lagen=6):
    """Kabelrolle oder Magnetspule: zwei Scheiben, dazwischen Windungen."""
    m, d = Vector(mitte), Vector(d).normalized()
    T = [buchse('spulenscheibe', m + d * s * l * 0.5, m + d * s * (l * 0.5 + r * 0.14), r, F['dunkel'], r * 0.05, 22) for s in (-1, 1)]
    T.append(balg('windungen', m - d * l * 0.5, m + d * l * 0.5, r * 0.84, lagen, F[draht], 20, 0.12))
    T.append(buchse('spulenkern', m - d * (l * 0.5 + r * 0.22), m + d * (l * 0.5 + r * 0.22), r * 0.26, F['metall'], r * 0.04, 12))
    return T


def rolle(mitte, d, R, r, b, F, farbe='band'):
    """Klebebandrolle: hohler Ring."""
    return drehteil('bandrolle', [(r, -b / 2), (R, -b / 2), (R, b / 2), (r, b / 2)], mitte, d, F[farbe], 26, zu=True, winkel=30)


def dreh_teile(T, orte, achse, winkel, um):
    """Fertige Teile (und Orte) gemeinsam drehen, etwa den Kopf schief legen."""
    M = Matrix.Translation(Vector(um)) @ Matrix.Rotation(winkel, 4, Vector(achse)) @ Matrix.Translation(-Vector(um))
    backe([o for o in T if o is not None])
    for o in T: o.data.transform(M)
    return [M @ Vector(p) for p in orte]


def groesser(T, um, f):
    """Teile um einen Punkt vergrößern, f je Achse."""
    um = Vector(um); f = f if isinstance(f, (tuple, list)) else (f, f, f)
    backe([o for o in T if o is not None])
    for o in T:
        for v in o.data.vertices: v.co = um + V(*((v.co[i] - um[i]) * f[i] for i in range(3)))


# ---------------------------------------------------------------- Bemalung: Schatten in Fugen, helle Kanten, Verlauf

def bemale(wurzel, strahlen=26, weit=0.30):
    """Schreibt Eckfarben (Tönung) und Kanten (Alpha) in alle Netze des Modells: eingebackene Schatten in Violett, Verlauf nach unten,
    aufgehellte Kanten. modelle.js multipliziert sie auf die Grundfarbe, patchbild.js setzt die Abnutzung auf die Kanten."""
    from mathutils.bvhtree import BVHTree
    bpy.context.view_layer.update()
    L = []
    def geh(o):
        if o.type == 'MESH': L.append(o)
        for k in o.children: geh(k)
    geh(wurzel)
    licht = lambda o, p: o.data.materials[p.material_index].name.split('_')[0] in ('leucht', 'display', 'taxi', 'scheibe')
    VV, FF = [], []
    for o in L:
        n = len(VV); VV += [o.matrix_world @ v.co for v in o.data.vertices]
        FF += [[n + i for i in p.vertices] for p in o.data.polygons if not licht(o, p)]
    B = BVHTree.FromPolygons(VV, FF, epsilon=0.0)
    S = []
    for i in range(strahlen):
        q = (i + 0.5) / strahlen; w = i * 2.39996; e = math.sqrt(q); S.append((e * math.cos(w), e * math.sin(w), math.sqrt(1 - q)))
    z0, z1 = min(p.z for p in VV), max(p.z for p in VV)
    for o in L:
        me = o.data; M = o.matrix_world; R = M.to_3x3()
        kr = [0.0] * len(me.vertices); nn = [0] * len(me.vertices); wink = [0.0] * len(me.vertices)
        fl = {}
        for p in me.polygons:
            for e in p.edge_keys: fl.setdefault(e, []).append(p)
        for (a, b), P in fl.items():
            if len(P) != 2: continue
            c = P[0].normal.dot(P[1].normal); aus = (P[1].center - P[0].center).dot(P[0].normal) < 0
            w = math.acos(max(-1, min(1, c))) * (1 if aus else -1)
            for i in (a, b): wink[i] = max(wink[i], w)
        att = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
        AO = [0.0] * len(me.vertices)
        for v in me.vertices:
            n = (R @ v.normal).normalized(); p = M @ v.co + n * weit * 0.012
            a = n.orthogonal().normalized(); b = n.cross(a); frei = 0.0
            for x, y, w in S:
                t = B.ray_cast(p, a * x + b * y + n * w, weit)
                frei += 1.0 if t[0] is None else 0.9 * min(1.0, t[3] / weit) ** 0.7
            ao = min(1.0, frei / strahlen * 1.10); ao = 1 - (1 - ao) * 0.92
            AO[v.index] = ao
        kanten = [e.vertices for e in me.edges]                         # Nachbarn mitteln: sonst zacken grobe Flächen neben kleinen Teilen
        for _ in range(3):
            su, nz = list(AO), [1] * len(AO)
            for i, j in kanten: su[i] += AO[j]; su[j] += AO[i]; nz[i] += 1; nz[j] += 1
            AO = [x / y for x, y in zip(su, nz)]
        for v in me.vertices:
            ao = AO[v.index]; p = M @ v.co
            h = (p.z - z0) / max(1e-3, z1 - z0); k = min(1.0, max(0.0, (wink[v.index] - 0.35) / 0.75))
            g = (0.90 + 0.10 * h) * (1.0 + 0.16 * k * ao)
            att.data[v.index].color = tuple(min(1.0, g * (s + (1 - s) * ao)) for s in (0.36, 0.28, 0.50)) + (k * ao,)
        me.color_attributes.active_color = att
