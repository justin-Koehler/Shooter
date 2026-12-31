"""Gemalter Figurenstil als Baukasten (Verfahren von Funkes Kopf, siehe doku/art/gemalter-stil.md).

Form: kantige Körper weich verschmelzen -> Netz.   Malen: gerichtete Pinselstriche auf Punktfarben.
partie / masse / stoff / auge: Haare, Brauen und Bart, Kleidung, Augen.   zeige: Bilder rendern.
Maße in cm, Gesicht nach -y, z oben, x = linke Seite der Figur.   Probe: python3 stil_figur.py ausgabeordner
"""
import os, sys
import numpy as np
import scipy.sparse as sp
from scipy.spatial import ConvexHull, cKDTree
from skimage import measure
import bpy                                      # vor mathutils laden
from mathutils import Vector
from mathutils.bvhtree import BVHTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import funke_form as F
A = lambda *a: np.array(a, float)
hexf = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
stufe = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a + (b - a) * np.broadcast_to(np.clip(t, 0, 1), (len(a),))[:, None]
norm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
rausch = F.rausch


def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def smax(a, b, k): return -smin(-a, -b, k)


def poly(u, v, P):
    """Abstand zu einem Umriss (innen negativ)."""
    P = np.array(P, float); d = np.full(np.shape(u), 1e9); inn = np.zeros(np.shape(u), bool)
    for a, b in zip(P, np.roll(P, -1, 0)):
        e = b - a; t = np.clip(((u - a[0]) * e[0] + (v - a[1]) * e[1]) / max(e @ e, 1e-9), 0, 1)
        d = np.minimum(d, np.hypot(u - a[0] - t * e[0], v - a[1] - t * e[1]))
        inn ^= ((a[1] > v) != (b[1] > v)) & (u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1] + 1e-12) + a[0])
    return np.where(inn, -d, d)


def normalen(q, T):
    g = np.cross(q[T[:, 1]] - q[T[:, 0]], q[T[:, 2]] - q[T[:, 0]]); m = np.zeros_like(q)
    for a in range(3): m += np.stack([np.bincount(T[:, a], g[:, b], len(q)) for b in range(3)], 1)
    return norm(m)


def richten(q, T):
    n = normalen(q, T)
    return (T, n) if ((q - q.mean(0)) * n).sum() > 0 else (T[:, ::-1], -n)


def nachbar(T, n):
    i = np.r_[T[:, 0], T[:, 1], T[:, 2]]; j = np.r_[T[:, 1], T[:, 2], T[:, 0]]
    B = sp.coo_matrix((np.ones(len(i)), (i, j)), (n, n)).tocsr(); B = ((B + B.T) > 0).astype(float)
    return sp.diags(1 / np.maximum(np.asarray(B.sum(1)).ravel(), 1)) @ B


def glatt(q, T, n):
    """Glätten ohne Schrumpfen; wenig nehmen, sonst verschwinden die Flächen."""
    L = nachbar(T, len(q))
    for a in [.5, -.52] * n: q = q + a * (L @ q - q)
    return q


class Form:
    """Halber Raum x >= 0; das Netz wird gespiegelt. kasten = (x1, y0, y1, z0, z1)."""
    def __init__(self, kasten=(11.5, -7, 15, -21, 11.5), schritt=.1):
        x1, y0, y1, z0, z1 = kasten; self.d = D = schritt
        self.ax = [np.arange(-D / 2, x1, D, 'f'), np.arange(y0, y1, D, 'f'), np.arange(z0, z1, D, 'f')]
        self.X, self.Y, self.Z = np.meshgrid(*self.ax, indexing='ij'); self.f = None

    def koerper(self, pts, r=.12, mitte=False):
        """Konvexer Körper aus Eckpunkten, Kanten mit r gerundet. mitte=True: Teil geht über die Gesichtsmitte."""
        pts = [tuple(p) for p in pts]; pts += [(-a, b, c) for a, b, c in pts if a > 0] if mitte else []; e = []
        for q in ConvexHull(np.array(pts, float), qhull_options='QJ Pp').equations:
            if not any(q[:3] @ a[:3] > .995 and abs(q[3] - a[3]) < .08 for a in e): e.append(q)
        s = None
        for q in np.array(e, 'f'):
            d = q[0] * self.X + q[1] * self.Y + q[2] * self.Z + q[3]; s = d if s is None else smax(s, d, r)
        return s

    def kugel(self, c, r): return np.sqrt((self.X - c[0]) ** 2 + (self.Y - c[1]) ** 2 + (self.Z - c[2]) ** 2) - r
    def dazu(self, g, k=.4): self.f = g if self.f is None else smin(self.f, g, k); return self
    def weg(self, g, k=.15): self.f = smax(self.f, -g, k); return self

    def netz(self, f=None, glaetten=6):
        f = np.array(self.f if f is None else f); f[:, :, 0] = 5; D = self.d
        v, t, _, _ = measure.marching_cubes(f, 0, spacing=(D, D, D)); v = v + [a[0] for a in self.ax]; v[v[:, 0] < D * .5 + 1e-4, 0] = 0
        V = np.r_[v, v * [-1, 1, 1]]; T = np.r_[t, t[:, ::-1] + len(v)]; V, i = np.unique(np.round(V, 4), axis=0, return_inverse=True); T = i.ravel()[T]
        T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]) & (np.abs(V[T][:, :, 0]).max(1) > 1e-6)]
        V = glatt(V, T, glaetten); return V, richten(V, T)[0]


class Malen:
    """Farbe auf einem dichten Netz. Erst grund() (lokale Farben ohne Schatten), dann richtung(), dann striche()."""
    def __init__(self, V, T, saat=4):
        self.V = V; self.T, self.N = richten(V, T); self.S = V * [1, 1, 1]; self.S[:, 0] = np.abs(V[:, 0]); self.L = nachbar(self.T, len(V)); self.K = cKDTree(V); self.rng = np.random.default_rng(saat)
        self.baum = BVHTree.FromPolygons(V.tolist(), self.T.tolist()); self.fl = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1)
        G = V.copy()
        for _ in range(30): G = self.L @ G
        k = ((V - G) * self.N).sum(1)
        for _ in range(3): k = self.L @ k
        self.kante = np.clip(k / .05, -1, 1); self.R = np.broadcast_to(A(1, 0, .12), V.shape).copy()

    def grund(self, C, tiefe=.24, licht=.18):
        """C = lokale Farbe je Punkt. Vertiefungen werden warm dunkler, Kanten etwas heller."""
        t = np.clip(-self.kante, 0, 1); C = C * (1 - tiefe * t)[:, None] * (1 - t[:, None] * A(0, .10, .13))
        self.B = mix(C, hexf('f0cfa8'), np.clip(self.kante, 0, 1) * licht); self.C = self.B.copy()

    def richtung(self, maske, v): self.R = mix(self.R, np.broadcast_to(v, self.V.shape), maske)

    def striche(self, n, lang, breit, deck, wo=None, farbe=None, streu=.085, warm=.025, wink=.25):
        """n Striche; jeder zieht die Farbe seiner Mitte (oder farbe(index)) in Richtung R über die Fläche."""
        R = self.R * np.where(self.V[:, :1] < 0, [-1, 1, 1], [1, 1, 1]); N, V, B = self.N, self.V, self.B; R = norm(R - N * (R * N).sum(1, keepdims=True)); rng = self.rng
        g = self.fl * (wo[self.T].mean(1) if wo is not None else 1)
        for j in self.T[rng.choice(len(self.T), n, p=g / g.sum()), 0]:
            l, b = lang * rng.uniform(.55, 1.4), breit * rng.uniform(.6, 1.4); k = np.array(self.K.query_ball_point(V[j], l + b)); k = k[(N[k] @ N[j]) > .55]
            a = rng.normal(0, wink); t = R[j] * np.cos(a) + np.cross(N[j], R[j]) * np.sin(a); D = V[k] - V[j]; u, v = D @ t / l, D @ np.cross(N[j], t) / b
            v = v + .35 * rng.normal() * u * u; borst = .22 * np.sin(v * 9 + j) + .14 * np.sin(v * 23 + 2 * j)
            m = stufe(1, .72, np.abs(v)) * stufe(1, .8, np.abs(u) + np.where(u > 0, borst, borst * .4)) * deck * rng.uniform(.6, 1)
            c = (self.C[j] * .4 + B[j] * .6 if farbe is None else farbe(j)) * (1 + rng.normal(0, streu)) + A(1, .1, -.8) * rng.normal(0, warm); self.C[k] = mix(self.C[k], c, m)

    def linie(self, P, breit, farbe, deck=.6, spiegel=True):
        """Gemalte Linie durch 3D-Punkte nahe der Fläche (Falten, Lidkante); läuft an den Enden aus."""
        Q = F.kurve(P, 90); dd, ii = cKDTree(Q).query(self.S if spiegel else self.V); self.C = mix(self.C, hexf(farbe), np.exp(-(dd / (breit * (.35 + .65 * np.sin(np.pi * (ii + .5) / len(Q))))) ** 2) * deck)


def masse(m, uv, P, dick, wo, wuchs, ton, hell, rund=.7, zahn=.13, dicht=7):
    """Braue oder Schnurrbart: Umriss P in der Ebene uv (cm, je Punkt von m.S), wird aus der Kopffläche herausgezogen."""
    a = norm(A(*wuchs)); la, lq = uv @ a, uv @ A(-a[1], a[0]); dd = poly(uv[:, 0], uv[:, 1], P) + zahn * (rausch(np.c_[lq * dicht, la * .8, 0 * la], 1., 5) * .6 + rausch(np.c_[lq * 16, la * .8, 0 * la], 1., 6) * .7)
    idx, inv = np.unique(m.T[((dd < 0) & wo)[m.T].all(1)], return_inverse=True); t = inv.reshape(-1, 3); n = m.N[idx].copy(); L = nachbar(t, len(idx))
    for _ in range(25): n = norm(L @ n)
    r1 = rausch(np.c_[lq * dicht * .8, la * .55, 0 * la], 1., 8)[idx]; r2 = rausch(np.c_[lq * dicht * 2.2, la * .9, 0 * la], 1., 9)[idx]
    v = m.V[idx] + n * (dick * np.clip(-dd[idx] / rund, 0, 1) ** .55 * (1 + .16 * r1 + .07 * r2) + .015)[:, None]
    for _ in range(3): v = v * .5 + .5 * (L @ v)
    c = np.broadcast_to(hexf(ton), v.shape) * (1 + .22 * r1)[:, None]; c = mix(c, hexf(hell), stufe(.12, .5, r2 * .6 + r1 * .5) * .55); return v, t, mix(c, hexf(ton) * .5, stufe(0, -.5, r1) * .6)


def haarfarbe(u, q, saat, toene, glanz=.42):
    """toene = (Grund, dunkel, hell, Glanz); u entlang, q quer zur Wuchsrichtung."""
    g, du, he, gl = map(hexf, toene); s1 = rausch(np.c_[q * 5 + saat, u * 1.6, 0 * u], 1., 5); s2 = rausch(np.c_[q * 14 + saat, u * 2.6, 0 * u], 1., 8)
    c = np.broadcast_to(g, (len(u), 3)) * (1 - .35 * stufe(.3, 0, u))[:, None]; c = mix(c, du, stufe(-.05, -.4, s1) * .8); c = mix(c, he, stufe(.05, .4, s1) * .75)
    return mix(c, gl, np.exp(-((u - glanz - .06 * np.sin(q * 5 + saat)) / .13) ** 2) * stufe(-.15, .3, s2) * .75)


def partie(pts, mitte, breit, dick, saat, toene, spitze=1.9, rillen=2.4):
    """Eine große geschwungene Haarpartie durch 3D-Punkte. mitte = Schädelmitte, breit = halbe Breite."""
    C = F.kurve(pts, 90); n, k = len(C), 72; u = np.linspace(0, 1, n); tg = norm(np.gradient(C, axis=0)); aus = C - mitte; No = norm(aus - tg * (aus * tg).sum(1, keepdims=True)); Bi = np.cross(tg, No)
    b = breit * (.3 + .7 * stufe(0, .26, u)) * np.clip(1 - np.clip((u - .3) / .7, 0, 1) ** spitze, .015, 1); dk = dick * (.35 + .65 * stufe(0, .2, u)) * np.clip(1 - np.clip((u - .45) / .55, 0, 1) ** 1.6, .03, 1)
    ph = 2 * np.pi * np.arange(k) / k; x, y = np.cos(ph), np.sin(ph); fu = 1.08 - .30 * np.abs(np.sin(x[None] * rillen * 1.6 + saat + u[:, None] * 1.8)) ** .5; h = np.where(y > 0, np.abs(y) ** .75 * fu * (1 + .25 * x), .3 * y)
    P = C[:, None] + Bi[:, None] * (x[None] * b[:, None])[..., None] + No[:, None] * (h * dk[:, None])[..., None]; I = np.arange(n * k).reshape(n, k); J = np.roll(I, -1, 1)
    q = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; P = P.reshape(-1, 3); X = P[t]
    if (np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]) * (X.mean(1) - C[t[:, 0] // k])).sum() < 0: t = t[:, ::-1]
    return P, t, haarfarbe(np.repeat(u, k), np.tile(x, n), saat, toene)


def stoff(P, dicke, saat, ton, hell, dunkel):
    """Schwerer Stoff aus einem Punktraster P (Zeilen, Spalten, 3) mit Dicke, heller Kante und Naht."""
    n, k = P.shape[:2]; I = np.arange(n * k).reshape(n, k); q = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; v = P.reshape(-1, 3); nn = normalen(v, t); o = n * k
    ra = np.r_[I[0], I[1:, -1], I[-1, -2::-1], I[-2:0:-1, 0]]; rb = np.roll(ra, -1); T = np.r_[t, t[:, ::-1] + o, np.c_[ra, rb, rb + o], np.c_[ra, rb + o, ra + o]]; v = np.r_[v + nn * dicke / 2, v - nn * dicke / 2]; L = nachbar(T, len(v))
    for _ in range(4): v = .5 * v + .5 * (L @ v)
    u, w = np.meshgrid(np.arange(k) / k, np.arange(n) / n); u, w = np.tile(u.ravel(), 2), np.tile(w.ravel(), 2); c = hexf(ton) * (1 + .13 * rausch(np.c_[u * 9, w * 2.2, 0 * u + saat], 1., 3) + .07 * rausch(np.c_[u * 60, w * 5, 0 * u + saat], 1., 4))[:, None]
    r = np.minimum(np.minimum(u, 1 - u) * 3, np.minimum(w, 1 - w)); c = mix(c, hexf(hell), stufe(.045, .01, r) * .55); return v, T, mix(c, hexf(dunkel), np.exp(-((r - .075) / .012) ** 2) * .55)


def auge(mitte, radius, seite, iris=('316468', '78a8a2', '123338'), blick=(.10, -.06), weiss='d9c8b6'):
    """Augapfel mit gemalter Iris (dunkel, hell, Rand). Der Lidschatten ist mitgemalt."""
    n1, n2 = 96, 200; a, b = np.meshgrid(np.linspace(0, np.pi, n1), np.linspace(0, 2 * np.pi, n2, endpoint=False), indexing='ij'); bl = norm(A(blick[0] - seite * .02, -1, blick[1])); e1 = norm(np.cross(bl, A(0, 0, 1))); e2 = np.cross(e1, bl)
    D = np.cos(a)[..., None] * bl + np.sin(a)[..., None] * (np.cos(b)[..., None] * e1 + np.sin(b)[..., None] * e2); m = np.array(mitte) * [seite, 1, 1]; P = (m + D * radius).reshape(-1, 3); w, b = a.ravel(), b.ravel(); st = .5 + .5 * rausch(np.c_[np.cos(b) * 5, np.sin(b) * 5, w * 3], 1., 3)
    c = mix(np.broadcast_to(hexf(weiss), P.shape).copy(), hexf('b98a78'), stufe(.5, 1.1, w) * .7); i = mix(np.broadcast_to(hexf(iris[0]), P.shape), hexf(iris[1]), stufe(.1, -1, np.sin(b)) * .75 * st + .15); i = mix(i, hexf(iris[2]), stufe(.36, .43, w))
    c = mix(mix(c, i, stufe(.455, .425, w)), hexf('0c0a0b'), stufe(.185, .165, w)) * (1 - .6 * stufe(-.05, .30, P[:, 2] - m[2]))[:, None]
    I = np.arange(n1 * n2).reshape(n1, n2); J = np.roll(I, -1, 1); q = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; return P, richten(P, t)[0], c


RAU = dict(haut=(.72, .28), braue=(.85, .12), haar=(.70, .25), stoff=(.82, .15), auge=(.12, .5))


def zeige(teile, ansichten, ordner, ton=False, hoehe=-3.2, brenn=2650, groesse=(640, 800), proben=16):
    """teile = {name: (V, T, C, material aus RAU)}, ansichten = {bildname: Grad}. ton=True: einheitlich grau, für den Schritt vor der Farbe."""
    for name, grad in ansichten.items():
        bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; a = np.radians(grad); R = np.array([[np.cos(a), np.sin(a), 0], [-np.sin(a), np.cos(a), 0], [0, 0, 1]]); mats = {}
        for m, (ro, sz) in RAU.items():
            q = bpy.data.materials.new(m); q.use_nodes = True; b = q.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = ro; b.inputs['Specular IOR Level'].default_value = sz; mats[m] = q
            if ton: b.inputs['Base Color'].default_value = (.36, .355, .35, 1); b.inputs['Roughness'].default_value = .9; continue
            at = q.node_tree.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'c'; q.node_tree.links.new(at.outputs[0], b.inputs['Base Color'])
        for n, (v, t, c, mat) in teile.items():
            me = bpy.data.meshes.new(n); me.vertices.add(len(v)); me.vertices.foreach_set('co', (v @ R.T).astype('f').ravel()); me.loops.add(len(t) * 3); me.loops.foreach_set('vertex_index', t.astype('i').ravel()); me.polygons.add(len(t)); me.polygons.foreach_set('loop_start', np.arange(len(t), dtype='i') * 3); me.update(calc_edges=True)
            me.polygons.foreach_set('use_smooth', np.ones(len(t), bool)); l = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); l.data.foreach_set('color', np.c_[np.clip(c, 0, 1) ** 2.2, np.ones(len(c))].astype('f').ravel()); me.materials.append(mats[mat]); S.collection.objects.link(bpy.data.objects.new(n, me))
        cam = bpy.data.cameras.new('c'); cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; cam.lens = brenn / groesse[0] * 36; cam.clip_end = 1000; c = bpy.data.objects.new('c', cam); c.location = (float(R[0] @ [0, 4, 0]), -110, hoehe); c.rotation_euler = (np.pi / 2, 0, 0); S.collection.objects.link(c); S.camera = c
        for ort, gr, en, fa in (((-56, -38, 44), 22, 78000, (1, .91, .79)), ((48, -46, -4), 50, 9500, (1, .82, .74)), ((42, 34, 18), 12, 56000, (1, .74, .50)), ((10, -26, -40), 26, 3500, (1, .62, .40))):
            l = bpy.data.lights.new('l', 'AREA'); l.size = gr; l.energy = en; l.color = fa; q = bpy.data.objects.new('l', l); q.location = ort; q.rotation_euler = (Vector((0, 0, -3)) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(q)
        w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (.10, .09, .10, 1)
        S.render.engine = 'CYCLES'; S.cycles.samples = proben; S.cycles.max_bounces = 4; S.cycles.use_denoising = True; S.view_settings.view_transform = 'Standard'; S.render.resolution_x, S.render.resolution_y = groesse; S.render.filepath = os.path.abspath(os.path.join(ordner, name + '.png')); bpy.ops.render.render(write_still=True)


if __name__ == '__main__':                      # kleine Probe: alle Bausteine einmal, absichtlich schlicht
    o = sys.argv[1]; os.makedirs(o, exist_ok=True); f = Form(schritt=.16)
    f.dazu(f.koerper([(0, -2.8, 3), (3, -2.6, 3), (5.4, -1.4, 3), (0, -1, 8), (3, 3, 10), (6.4, 5, 5), (3, 11, 5), (0, 12, 3), (5, 8, -3), (0, 9, -4)], .5, True))
    f.dazu(f.koerper([(0, -2.4, 3), (5, -1, 2), (5.6, 1, -3), (2, -2, -10), (2, 0, -10.5), (5, 4, -7), (0, 5, -7)], .3, True), .5).dazu(f.koerper([(0, 1, -8), (3.4, 3, -8), (4, 7, -4), (0, 9, -3), (3.6, 5, -20), (0, 2, -20), (0, 10, -20)], .3, True), 1.)
    f.weg(f.kugel((2.8, -2.8, -.3), 1.35), .4).dazu(f.koerper([(.4, -2.6, 1.5), (.6, -4.2, -3.6), (1.4, -2, -4), (1, -1.5, 0), (0, -4.3, -3.8)], .1, True), .2); V, T = f.netz(); m = Malen(V, T)
    z = V[:, 2]; m.grund(mix(np.broadcast_to(hexf('cfa07f'), V.shape).copy(), hexf('d3ad88'), stufe(1, 3, z))); m.richtung(stufe(-1, -4, z), A(.3, .3, -.9)); m.striche(1500, 1.1, .36, .5); m.linie([(.8, -3, 2.6), (2.5, -2.8, 2.9)], .1, '9a6650')
    t = {'haut': (V, T, m.C, 'haut')}; t['braue'] = (*masse(m, m.S[:, [0, 2]], [(.9, 1.0), (4.6, 1.9), (4.8, 2.4), (1, 1.9)], .3, (V[:, 1] < 1) & (z > 0), (.9, .4), '2c1e19', '5c4333'), 'braue')
    for s in (1, -1): t['auge%d' % s] = (*auge((2.8, -.6, -.4), 1.2, s), 'auge')
    for i, a in enumerate((-2.6, 0, 2.6)): t['haar%d' % i] = (*partie([(a, -2, 6), (a, -1, 10), (a * 1.1, 5, 11.5), (a, 11, 7)], A(0, 4, 3), 2.2, 1.3, i, ('35231b', '1d120e', '5a3d2c', '8a6348')), 'haar')
    ph = np.radians(np.linspace(30, 330, 90)); t['kragen'] = (*stoff(np.stack([np.c_[(6 + r) * np.sin(ph), 6 - (6 + r) * np.cos(ph), -15 + h + 0 * ph] for r, h in F.kurve([A(0, 0, 0), A(.6, 4, 0), A(2, 4, 0), A(3, 0, 0)], 30)[:, :2]]), .4, 1, 'a9603a', 'e6a071', '7d3e22'), 'stoff')
    zeige(t, {'probe': 35}, o); zeige(t, {'probe-grau': 35}, o, ton=True); print('Probe', sum(len(q[1]) for q in t.values()), 'Dreiecke')
