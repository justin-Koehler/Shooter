"""Gemeinsames Kopf-Grundnetz für alle menschlichen Helden: ein zusammenhängendes Netz aus Vierecken mit Muskelschleifen
um Augen, Mund, Nase und Ohren. Jeder Kopf ist ein Rezept (Ziele + Schub + Flächen + Kerben), siehe kopf_funke.py.

Rohdaten: MakeHuman-Grundnetz (CC0) aus dem PyPI-Paket 'anny', Ort über $KOERPER_DATEN (anny/data/mpfb2), nicht im Repo.
Maße in cm um die Mitte zwischen den Augen, Gesicht nach -y, z oben, x = linke Seite der Figur.
"""
import os, gzip, json
import numpy as np
import bpy
from mathutils import Vector

DATEN = os.environ.get('KOERPER_DATEN', '/tmp/anny/anny/data/mpfb2')
A = lambda *v: np.array(v, float)
norm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
stufe = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
MA = 'macrodetails/'


class Kopf:
    def __init__(self, ziele):
        """ziele = {Name unter targets/ (Seiten als '*'): Gewicht}"""
        V, F, g = [], [], None
        for l in open(DATEN + '/3dobjs/base.obj'):
            s = l.split()
            if l.startswith('v '): V.append([float(x) for x in s[1:4]])
            elif l.startswith('g '): g = s[1]
            elif l.startswith('f ') and g == 'body': F.append([int(x.split('/')[0]) - 1 for x in s[1:]])
        V = np.array(V)
        for name, w in ziele.items():
            for n in ([name.replace('*', s) for s in 'lr'] if '*' in name else [name]): V += w * self.ziel(n)
        V = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1) * 10
        self.gr = json.load(open(DATEN + '/mesh_metadata/basemesh_vertex_groups.json'))
        a, b = self.gr['helper-l-eye'][0]; E = V[a:b + 1]
        M = np.c_[2 * E, np.ones(len(E))]; c = np.linalg.lstsq(M, (E ** 2).sum(1), rcond=None)[0]
        self.augr = float(np.sqrt(c[3] + c[:3] @ c[:3])); mitte = A(0, c[1], c[2]); self.auge = c[:3] - mitte
        V = V - mitte; F = np.array(F); self.alle = V                                 # alle: auch Hilfsteile wie Zähne und Zunge
        P = V[F]; drin = (P[:, :, 2].min(1) > -60) & (np.abs(P[:, :, 0]).max(1) < 48)
        idx, inv = np.unique(F[drin], return_inverse=True); self.alt = idx        # alt: Nummer im MakeHuman-Netz, für Mimik-Ziele
        self.V, self.F = V[idx], inv.reshape(-1, 4)

    def ziel(self, name):
        d = np.zeros((19158, 3)); p = DATEN + '/targets/' + name + '.target.gz'; q = DATEN + '/../faceunits01/targets/faceunits/' + name + '.target'
        for l in (gzip.open(p, 'rt') if os.path.exists(p) else open(q)):       # zweites: Mimik-Einheiten wie mouthSmileLeft
            s = l.split()
            if len(s) == 4 and s[0][0] != '#': d[int(s[0])] = [float(x) for x in s[1:]]
        return d

    # ------------------------------------------------------------ Schnitzen
    def normalen(self):
        V, F = self.V, self.F; g = np.cross(V[F[:, 2]] - V[F[:, 0]], V[F[:, 3]] - V[F[:, 1]]); m = np.zeros_like(V)
        for a in range(4): np.add.at(m, F[:, a], g)
        return norm(m)

    def _seiten(self, c, seite):
        return (seite,) if seite else ((1, -1) if abs(c[0]) > 1e-6 else (1,))

    def schub(self, ort, halb, weg, seite=0, hart=2.0):
        """Große weiche Verschiebung um ort (gespiegelt, wenn seite = 0)."""
        for s in self._seiten(ort, seite):
            q = (self.V * [s, 1, 1] - A(*ort)) / A(*halb); g = np.exp(-(q ** 2).sum(1) ** (hart / 2)); self.V = self.V + g[:, None] * A(*weg) * [s, 1, 1]
        return self

    def flaeche(self, ort, richtung, halb, anteil, tief=0., seite=0, hart=4.0):
        """Gesichtsfläche: zieht die Haut um ort zu einer Ebene mit Normale richtung. tief > 0 legt die Ebene tiefer."""
        for s in self._seiten(ort, seite):
            Q = self.V * [s, 1, 1]; n = norm(A(*richtung)); N = self.normalen() * [s, 1, 1]; q = Q - A(*ort)
            r = np.sqrt(((q / A(*halb)) ** 2).sum(1)); g = np.exp(-r ** hart) * stufe(.0, .5, N @ n)
            h = (Q @ n); m = (h * g).sum() / max(g.sum(), 1e-9) - tief
            self.V = self.V + ((m - h) * g * anteil)[:, None] * n * [s, 1, 1]
        return self

    def auf(self, P):
        """Punkte (x, z) von vorn auf die Haut legen."""
        from mathutils.bvhtree import BVHTree
        b = BVHTree.FromPolygons(self.V.tolist(), self.F.tolist()); o = []
        for x, z in P:
            h = b.ray_cast((float(x), -60., float(z)), (0., 1., 0.))[0]
            if h is not None: o.append(np.array(h))
        return np.array(o)

    def anlegen(self, P):
        from mathutils.bvhtree import BVHTree
        b = BVHTree.FromPolygons(self.V.tolist(), self.F.tolist()); return np.array([b.find_nearest(p.tolist())[0] for p in P])

    def augen_groesser(self, f, halb=(2.6, 2.6, 1.9)):
        """Augapfel samt Lidern vergrößern, auslaufend bis zum Rand der Augenhöhle."""
        for s in (1, -1):
            c = self.auge * [s, 1, 1]; g = np.exp(-(((self.V - c) / A(*halb)) ** 2).sum(1) ** 2); self.V = self.V + (self.V - c) * ((f - 1) * g)[:, None]
        self.augr *= f; return self

    def kerbe(self, pts, tief, breit, seite=0, wulst=.35, voll=.6):
        """Falte (tief > 0) oder Grat (tief < 0) entlang einer Linie; pts als (x, z) von vorn oder (x, y, z)."""
        from scipy.interpolate import CubicSpline
        from scipy.spatial import cKDTree
        pts = np.array(pts, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; u = np.linspace(0, t[-1], 160)
        K = CubicSpline(t, pts)(u) if len(pts) > 2 else pts[0] + (u / t[-1])[:, None] * (pts[1] - pts[0])
        for s in ((seite,) if seite else ((1, -1) if np.abs(pts[:, 0]).max() > .01 and pts[:, 0].min() >= -.01 else (1,))):
            k = K * ([s, 1] if K.shape[1] == 2 else [s, 1, 1]); Q = self.auf(k) if k.shape[1] == 2 else self.anlegen(k)
            d, i = cKDTree(Q).query(self.V); st = np.sin(np.pi * (i + .5) / len(Q)) ** voll; N = self.normalen()
            self.V = self.V + N * (st * (-tief * np.exp(-(d / breit) ** 2) + wulst * tief * np.exp(-((d - 1.9 * breit) / breit) ** 2)))[:, None]
        return self

    def glaetten(self, n=1, a=.5, wo=None):
        L = self._nachbar(); w = 1 if wo is None else wo[:, None]
        for _ in range(n):
            for k in (a, -a * 1.04): self.V = self.V + k * w * (L @ self.V - self.V)
        return self

    def form(self, f, w, runden=16):
        """Haut auf eine gewünschte Form f(P, P0) = 0 legen (Abstandsfunktion, innen negativ), Gewicht w je Punkt. P0 = Punkte vor dem Ableitungsschritt. Das Netz bleibt dasselbe."""
        i = np.where(w > .002)[0]; L = self._nachbar(); e = np.eye(3) * .01
        for n in range(runden):
            if n < runden - 2: self.V[i] += .45 * w[i, None] * ((L @ self.V)[i] - self.V[i])
            for _ in range(3):
                P = self.V[i]; d = f(P, P); g = np.stack([f(P + a, P) - f(P - a, P) for a in e], 1) / .02; g /= np.maximum((g ** 2).sum(1, keepdims=True), .25)
                self.V[i] = P - np.clip(d[:, None] * g, -.25, .25) * w[i, None]
        return self

    def nase(self, spitze=(0, -4.02, -3.25), rs=(.80, .74, .64), fluegel=(1.22, -2.85, -3.5), rf=(.55, 1.0, .58), steg=.27, loch=.28, weich=(.5, .20), tief=.55, glatt=30):
        """Nasenspitze, Flügel, Steg und Löcher als Formen auf der geglätteten eigenen Nase; die Haut wird darauf gelegt."""
        from mathutils.bvhtree import BVHTree
        V = self.V.copy(); x, y, z = V.T; ax = np.abs(x); L = self._nachbar()
        b = BVHTree.FromPolygons(V.tolist(), self.F.tolist()); N = self.normalen(); innen = np.zeros(len(V))      # Nasenhöhle des Grundnetzes finden
        for i in np.where((ax < 1.5) & (z < -.5) & (z > -4.35) & (y < -.5))[0]: innen[i] = b.ray_cast((V[i] + N[i] * .02).tolist(), N[i].tolist(), 1.6)[0] is not None
        innen = np.maximum(innen, .999 * (L @ innen > .2)); import scipy.sparse.csgraph as cs                     # eingeschlossene Reste dazu
        a = np.where(innen < .5)[0]; _, t = cs.connected_components(L[a][:, a]); g = np.bincount(t); innen[a[(g[t] < 1500) & (ax[a] < 2) & (z[a] > -5) & (y[a] < 2)]] = 1
        for _ in range(300): self.V = self.V + (innen * .9)[:, None] * (L @ self.V - self.V)                      # und zu einer Haut zusammenziehen
        w = stufe(1.0, .78, np.linalg.norm((V - A(0, -3.2, -3.6)) / A(2.5, 2.9, 1.75), axis=1)); 
        for _ in range(glatt): self.V = self.V + (np.maximum(w, innen) * .6)[:, None] * (L @ self.V - self.V)
        b = BVHTree.FromPolygons(self.V.tolist(), self.F.tolist())
        merk = [None, None, None]
        def haut(P, P0):                                                  # Abstand zur eigenen Haut, um P0 linear
            if merk[0] is not P0:
                o = np.empty(len(P0)); n = np.empty((len(P0), 3))
                for i, p in enumerate(P0.tolist()): h = b.find_nearest(p); q = A(*p) - h[0]; o[i] = h[3] if q @ h[1] > 0 else -h[3]; n[i] = h[1]
                merk[:] = P0, o, n
            return merk[1] + ((P - P0) * merk[2]).sum(1)
        def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
        def ell(P, m, r): q = (P - A(*m)) / A(*r); l = np.linalg.norm(q, axis=1); return l * (l - 1) / np.maximum(np.linalg.norm(q / A(*r), axis=1), 1e-6)
        def stab(P, a, b, r1, r2):
            a, b = A(*a), A(*b); t = np.clip((P - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(P - a - t[:, None] * (b - a), axis=1) - r1 - (r2 - r1) * t
        sy, sz, fx, fy, fz = spitze[1], spitze[2], *fluegel
        def f(P, P0):
            r = haut(P, P0); P = P.copy(); P[:, 0] = np.sqrt(P[:, 0] ** 2 + 1e-4)
            r = smin(r, ell(P, fluegel, rf), weich[1]); r = smin(r, ell(P, spitze, rs), weich[0]); r = smin(r, stab(P, (0, sy + .15, sz - .5), (0, fy + .1, fz - .6), steg, steg * 1.15), .3)
            q = P - A(.66 * fx, (sy + fy) / 2 + .25, fz - .46); w_ = .40; q = np.stack([q[:, 0] * np.cos(w_) - q[:, 1] * np.sin(w_), q[:, 0] * np.sin(w_) + q[:, 1] * np.cos(w_), q[:, 2]], 1)
            l = ell(q, (0, 0, 0), (loch, loch * 2.1, tief)); return -smin(-r, l, .07)                    # Nasenloch schräg nach außen
        return self.form(f, np.maximum(w, innen), 14)

    def betonen(self, staerke, n=40, wo=None):
        """Formen verstärken: Abstand zur stark geglätteten Haut vergrößern. wo = Maske je Punkt."""
        V = self.V; self.glaetten_einfach(n); d = V - self.V; self.V = V + staerke * d * (1 if wo is None else wo[:, None]); return self

    def glaetten_einfach(self, n, wo=None):
        L = self._nachbar(); w = .5 if wo is None else .5 * wo[:, None]
        for _ in range(n): self.V = self.V + w * (L @ self.V - self.V)
        return self

    def _nachbar(self):
        import scipy.sparse as sp
        F = self.F; i = F.ravel(); j = np.roll(F, -1, 1).ravel(); B = sp.coo_matrix((np.ones(len(i)), (i, j)), (len(self.V),) * 2).tocsr(); B = ((B + B.T) > 0).astype(float)
        return sp.diags(1 / np.maximum(np.asarray(B.sum(1)).ravel(), 1)) @ B

    def verfeinern(self, n=1):
        """Catmull-Clark: aus dem Grundnetz wird die Skulptur, die Kantenschleifen bleiben."""
        me = bpy.data.meshes.new('v'); me.from_pydata(self.V.tolist(), [], self.F.tolist()); o = bpy.data.objects.new('v', me); bpy.context.scene.collection.objects.link(o)
        m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = n; m.boundary_smooth = 'PRESERVE_CORNERS'; bpy.context.view_layer.update()
        e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); V = np.zeros(len(e.vertices) * 3); e.vertices.foreach_get('co', V); F = np.zeros(len(e.loops), int); e.loops.foreach_get('vertex_index', F)
        self.V, self.F = V.reshape(-1, 3), F.reshape(-1, 4); bpy.data.objects.remove(o); return self


def augapfel(mitte, r, blick=(0, -1, 0), iris=.47, graviert=True, pupille=.215, tiefe=.05):
    """Augapfel mit Hornhaut; für das Graubild ist die Iris vertieft und die Pupille gebohrt, wie bei einer Büste."""
    n1, n2 = 120, 96; w = np.linspace(0, np.pi, n1) ** 1.0; b = np.linspace(0, 2 * np.pi, n2, endpoint=False); W, B = np.meshgrid(w, b, indexing='ij')
    z = norm(A(*blick)); x = norm(np.cross(z, A(0, 0, 1))); y = np.cross(x, z)
    R = np.full_like(W, r)
    if graviert:
        R -= r * tiefe * stufe(iris + .03, iris - .13, W); R -= r * .28 * stufe(pupille, pupille - .045, W)
        gl = np.hypot(W * np.cos(B) + .13, W * np.sin(B) - .15); R = np.where(gl < .075, r * .99, R)            # Lichtpunkt bleibt stehen
    D = np.cos(W)[..., None] * z + np.sin(W)[..., None] * (np.cos(B)[..., None] * x + np.sin(B)[..., None] * y); V = (A(*mitte) + D * R[..., None]).reshape(-1, 3)
    I = np.arange(n1 * n2).reshape(n1, n2); J = np.roll(I, -1, 1); F = np.stack([I[:-1], I[1:], J[1:], J[:-1]], -1).reshape(-1, 4)
    return V, F


def bueste(V, F, unten=-40.):
    """Unterkante der Büste gerade abschneiden (nur fürs Bild)."""
    import bmesh
    me = bpy.data.meshes.new('b'); me.from_pydata(V.tolist(), [], F.tolist()); bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=(0, 0, unten), plane_no=(0, 0, -1), clear_outer=True)
    bm.to_mesh(me); bm.free(); return me


LICHT = dict(   # Richtung (Grad seitlich, Grad hoch), Abstand, Größe, Stärke, Farbe
    studio=[(42, 32, 95, 34, 1.15, (1, .97, .93)), (-55, 5, 110, 90, .17, (.90, .95, 1)), (155, 35, 90, 30, .9, (1, 1, 1)), (0, 5, 150, 20, .05, (1, 1, 1))],
    streif=[(72, 24, 95, 22, 1.25, (1, 1, 1)), (-60, 0, 110, 90, .14, (1, 1, 1))],
    oben=[(0, 62, 95, 30, 1.2, (1, 1, 1)), (0, -25, 110, 90, .22, (1, 1, 1))],
    flach=[(0, 15, 140, 130, 1.1, (1, 1, 1)), (180, 40, 110, 40, .6, (1, 1, 1))])


def bild(netze, datei, grad=0., licht='studio', hoch=0., brenn=118, abstand=125, mitte=(0, 3, -5.5), groesse=(800, 1000), proben=48, draht=None, lichtfest=True, ton=.42):
    """Ton-Bild. netze = [Mesh oder (V, F) oder (V, F, eigener Grauton)]; grad > 0: Kamera wandert zur linken Gesichtshälfte (+x). Licht steht zur Kamera fest."""
    S = bpy.context.scene
    for o in list(S.collection.objects): bpy.data.objects.remove(o)
    def stoff(t):
        m = bpy.data.materials.new('ton'); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (t, t * .985, t * .96, 1); p.inputs['Roughness'].default_value = .62; p.inputs['Specular IOR Level'].default_value = .3; return m
    for n in netze:
        m = stoff(n[2] if isinstance(n, tuple) and len(n) > 2 else ton)
        if isinstance(n, tuple): me = bpy.data.meshes.new('n'); me.from_pydata(n[0].tolist(), [], n[1].tolist())
        else: me = n
        me.materials.clear(); me.materials.append(m); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); S.collection.objects.link(bpy.data.objects.new('n', me))
    if draht is not None:                                                # Kanten eines Netzes als dünne dunkle Stäbe
        me = bpy.data.meshes.new('d'); me.from_pydata(draht[0].tolist(), [], draht[1].tolist()); o = bpy.data.objects.new('d', me); S.collection.objects.link(o); q = bpy.data.materials.new('d'); q.use_nodes = True; q.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.01, .03, .06, 1)
        me.materials.append(q); w = o.modifiers.new('w', 'WIREFRAME'); w.thickness = .05; w.use_even_offset = False
    g = np.radians(grad); h = np.radians(hoch); M = Vector(mitte)
    def ort(a, b, d): return M + d * Vector((np.sin(a) * np.cos(b), -np.cos(a) * np.cos(b), np.sin(b)))
    def blick(o, z): o.rotation_euler = (z - o.location).to_track_quat('-Z', 'Y').to_euler()
    c = bpy.data.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.lens = brenn; c.clip_end = 1000; k = bpy.data.objects.new('c', c); k.location = ort(g, h, abstand); blick(k, M); S.collection.objects.link(k); S.camera = k
    for a, b, d, gr, st, fa in LICHT[licht]:
        l = bpy.data.lights.new('l', 'AREA'); l.size = gr; l.energy = st * d * d * 9.; l.color = fa; o = bpy.data.objects.new('l', l); o.location = ort((g if lichtfest else 0) - np.radians(a), np.radians(b), d); blick(o, M); S.collection.objects.link(o)
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.10, .104, .112, 1)
    S.render.engine = 'CYCLES'; S.cycles.samples = proben; S.cycles.max_bounces = 3; S.cycles.use_denoising = True; S.view_settings.view_transform = 'Standard'
    S.render.resolution_x, S.render.resolution_y = groesse; S.render.filepath = os.path.abspath(datei); bpy.ops.render.render(write_still=True)


def tafel(dateien, ziel, spalten=None, titel=None):
    from PIL import Image, ImageDraw, ImageFont
    B = [Image.open(d).convert('RGB') for d in dateien]; n = spalten or len(B); z = -(-len(B) // n); w, h = B[0].size; k = 44 if titel else 0
    T = Image.new('RGB', (n * w, z * (h + k)), (34, 34, 37)); D = ImageDraw.Draw(T)
    for i, b in enumerate(B):
        x, y = i % n * w, i // n * (h + k); T.paste(b, (x, y + k))
        if titel: D.text((x + 14, y + 9), titel[i], fill=(235, 232, 226), font=ImageFont.truetype('DejaVuSans-Bold.ttf', 22))
    T.save(ziel, quality=92)
