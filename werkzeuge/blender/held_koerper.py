"""Körper für die Heldenporträts: MakeHuman-Grundnetz (CC0) mit Formzielen, Skelett, Haltung (IK) und zugeschnittenen Platten.

Die Rohdaten (base.obj, targets, rigs) stammen aus dem PyPI-Paket 'anny' (Ordner data/mpfb2, dort CC0) und liegen NICHT im Repo;
Ort über $KOERPER_DATEN. Achsen wie helden_teile: z oben, Blick nach −y, linke Hand +x. Maße in Metern.
"""
import os, json, gzip, math
import numpy as np
import bpy, bmesh
from mathutils import Vector, Matrix

DATEN = os.environ.get('KOERPER_DATEN', '/tmp/pk/an/anny/data/mpfb2')
A = lambda *v: np.array(v, float)
norm = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)


def drehmatrix(achse, w):
    return np.array(Matrix.Rotation(w, 3, Vector(achse)))


def von_nach(a, b):
    return np.array(Vector(a).rotation_difference(Vector(b)).to_matrix())


class Koerper:
    def __init__(self, ziele, hoehe, beine=1.0, kopf=1.0, augen=1.0):
        V, F, g = [], {}, None; UV, self.uv = [], {}
        for l in open(DATEN + '/3dobjs/base.obj'):
            if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
            elif l.startswith('vt '): UV.append([float(x) for x in l.split()[1:3]])
            elif l.startswith('g '): g = l.split()[1]
            elif l.startswith('f ') and [self.uv.setdefault(int(x.split('/')[0]) - 1, UV[int(x.split('/')[1]) - 1]) for x in l.split()[1:]] and 0: pass
            if l.startswith('f '): F.setdefault(g, []).append([int(x.split('/')[0]) - 1 for x in l.split()[1:]])
        V = np.array(V)
        for name, w in ziele.items():
            p = DATEN + '/targets/' + name + '.target.gz'
            if not os.path.exists(p): p = DATEN + '/../faceunits01/targets/faceunits/' + name + '.target'
            for l in (gzip.open(p, 'rt') if p.endswith('gz') else open(p)):
                s = l.split()
                if len(s) == 4 and s[0][0] != '#': V[int(s[0])] += w * np.array([float(x) for x in s[1:]])
        V = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1)
        b = V[:13380]; V[:, 2] -= b[:, 2].min(); self.s = hoehe / (b[:, 2].max() - b[:, 2].min()); V *= self.s
        self.V, self.F = V, F; self.versatz = np.zeros(3)
        self.gr = json.load(open(DATEN + '/mesh_metadata/basemesh_vertex_groups.json'))
        self.rig = json.load(open(DATEN + '/rigs/standard/rig.game_engine.json'))
        w = json.load(open(DATEN + '/rigs/standard/weights.game_engine.json'))['weights']
        self.namen = [n for n in self.rig]
        if beine != 1:                                                  # längere Beine: alles unter der Hüfte strecken
            h = self.punkt('joint-l-upper-leg')[2]; V[:, 2] = np.where(V[:, 2] < h, V[:, 2] * beine, V[:, 2] + h * (beine - 1))
        if kopf != 1:                                                   # Kopf um den Halsansatz vergrößern, weich in den Hals
            c = self.punkt('joint-head'); t = np.clip((V[:, 2] - c[2] + .03) / .06, 0, 1)[:, None] * (np.abs(V[:, :1]) < .13); V += (V - c) * (kopf - 1) * t
        self.W = np.zeros((len(V), len(self.namen)))
        for i, n in enumerate(self.namen):
            for v, x in w.get(n, []): self.W[int(v), i] = x
        self.W /= np.maximum(self.W.sum(1, keepdims=True), 1e-9)
        if augen != 1:                                                  # Comic-Augen: Umgebung der Augen im Gesicht aufweiten
            for s in 'lr':
                c = self.punkt('joint-%s-eye' % s); e = self.gr['helper-%s-eye' % s][0]; u = np.arange(len(V)); w = np.exp(-(((V[:, 0] - c[0]) / .023) ** 2 + ((V[:, 2] - c[2]) / .019) ** 2) ** 1.5) * (V[:, 1] < c[1] + .02); w[e[0]:e[1] + 1] = 1
                V += (V - c) * A(1, .55, 1.12) * ((augen - 1) * w)[:, None]
        self.kopf = {n: self._ort(d['head']) for n, d in self.rig.items()}
        self.ende = {n: self._ort(d['tail']) for n, d in self.rig.items()}
        self.R = {n: np.eye(3) for n in self.namen}                     # Drehung gegen die Ruhelage (Welt)
        self.eigen = {}
        self.rechne()

    def _ort(self, d):
        if d['strategy'] == 'CUBE': return self.punkt(d['cube_name'])
        return self.V[d['vertex_indices']].mean(0)

    def punkt(self, gruppe):
        return np.mean([self.V[a:b + 1].mean(0) for a, b in self.gr[gruppe]], 0)

    # ---------------------------------------------------------------- Haltung
    def rechne(self):
        self.ort = {}
        def los(n):
            if n in self.ort: return
            e = self.rig[n]['parent']
            if e:
                los(e); self.R[n] = self.R[e] @ self.eigen.get(n, np.eye(3)) if n not in self.fest else self.fest[n]
                self.ort[n] = self.ort[e] + self.R[e] @ (self.kopf[n] - self.kopf[e])
            else: self.R[n] = self.eigen.get(n, np.eye(3)); self.ort[n] = self.kopf[n] + self.versatz
        self.fest = getattr(self, 'fest', {})
        for n in self.namen: los(n)

    def dreh(self, n, x=0, y=0, z=0):
        """Drehung in Grad um die Weltachsen der Ruhelage (x: nach vorn beugen +, y: seitlich, z: drehen)."""
        self.eigen[n] = drehmatrix((0, 0, 1), math.radians(z)) @ drehmatrix((0, 1, 0), math.radians(y)) @ drehmatrix((1, 0, 0), math.radians(x)) ; self.rechne()

    def greif(self, a, b, c, ziel, pol):
        """Zweigelenk-IK: Glied a->b->c endet bei ziel, Gelenk b zeigt nach pol."""
        S = self.ort[a]; l1 = np.linalg.norm(self.kopf[b] - self.kopf[a]); l2 = np.linalg.norm(self.kopf[c] - self.kopf[b])
        d = ziel - S; D = min(np.linalg.norm(d), (l1 + l2) * .999); u = norm(d); x = (l1 * l1 - l2 * l2 + D * D) / (2 * D); h = math.sqrt(max(0, l1 * l1 - x * x))
        p = np.array(pol, float); p = norm(p - u * p.dot(u)); E = S + u * x + p * h; Z = S + u * D
        # Beugeebene mitdrehen: Ruhe-Normale -> neue Normale
        def rahmen(t, n): n = norm(n - t * n.dot(t)); return np.stack([t, n, np.cross(t, n)], 1)
        r1, r2 = norm(self.kopf[b] - self.kopf[a]), norm(self.kopf[c] - self.kopf[b]); nr = np.cross(r1, r2)
        nn = np.cross(norm(E - S), norm(Z - E))
        if np.linalg.norm(nn) < 1e-4: nn = np.cross(u, p) * -1
        self.fest[a] = rahmen(norm(E - S), nn) @ rahmen(r1, nr).T; self.fest[b] = rahmen(norm(Z - E), nn) @ rahmen(r2, nr).T
        self.rechne(); return E, Z

    def fuss(self, s, neig, gier=0, zehen=0):
        """Fuß ausrichten: neig = Spitze nach unten (Grad), gier = Auswärtsdrehung, zehen = Zehen zurückbiegen."""
        M = drehmatrix((0, 0, 1), math.radians(gier)) @ drehmatrix((1, 0, 0), math.radians(neig)); self.fest['foot_' + s] = M; self.eigen['ball_' + s] = drehmatrix((1, 0, 0), math.radians(-zehen)); self.rechne()

    def gewichte_fein(self, gruppe='body', stufen=2):
        """Gewichte auf dem unterteilten Netz (über Punktgruppen-Interpolation von Hilfsnetzen, je 3 Knochen als xyz)."""
        F = self.F[gruppe]; ix = sorted({i for f in F for i in f}); m = {v: i for i, v in enumerate(ix)}; Fl = [[m[i] for i in f] for f in F]; aus = []; W = self.W[ix]; W = np.concatenate([W, np.zeros((len(W), -W.shape[1] % 3))], 1)
        for j in range(0, W.shape[1], 3):
            me = bpy.data.meshes.new('w'); me.from_pydata(W[:, j:j + 3].tolist(), [], Fl); o = bpy.data.objects.new('w', me); bpy.context.scene.collection.objects.link(o); s = o.modifiers.new('s', 'SUBSURF'); s.levels = stufen; s.boundary_smooth = 'PRESERVE_CORNERS'
            e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); v = np.zeros(len(e.vertices) * 3); e.vertices.foreach_get('co', v); aus.append(v.reshape(-1, 3)); bpy.data.objects.remove(o)
        return np.concatenate(aus, 1)[:, :len(self.namen)]

    def feld_fein(self, ziele, gruppe='body', stufen=2):
        """Wie stark Formziele die Punkte bewegen, auf dem unterteilten Netz (z. B. Lippen aus mouthRoll*)."""
        d = np.zeros(len(self.V))
        for n, w in ziele.items():
            for l in open(DATEN + '/../faceunits01/targets/faceunits/' + n + '.target'):
                s = l.split()
                if len(s) == 4 and s[0][0] != '#': d[int(s[0])] += w * np.linalg.norm([float(x) for x in s[1:]])
        alt = self.W; self.W = np.repeat(d[:, None], 3, 1); nn = self.namen; self.namen = [0, 1, 2]
        try: return self.gewichte_fein(gruppe, stufen)[:, 0]
        finally: self.W = alt; self.namen = nn

    def maske_fein(self, bild, gruppe='body', stufen=2):
        """Graustufenmaske (textures/*.jpg) über die UV-Koordinaten auf das unterteilte Netz."""
        im = bpy.data.images.load(DATEN + '/textures/' + bild); b, h = im.size; p = np.array(im.pixels[:]).reshape(h, b, -1)[..., 0]; d = np.zeros(len(self.V))
        for v, (x, y) in self.uv.items(): d[v] = p[min(h - 1, max(0, int(y * h))), min(b - 1, max(0, int(x * b)))]
        alt, nn = self.W, self.namen; self.W = np.repeat(d[:, None], 3, 1); self.namen = [0, 1, 2]
        try: return self.gewichte_fein(gruppe, stufen)[:, 0]
        finally: self.W, self.namen = alt, nn

    def schuh(self, s, mat, weit, spitze, sohle=0):
        """Glatter Schuh: Hülle um den Fuß mit etwas Spitze; sohle > 0: nur der unterste Streifen."""
        i = [self.namen.index(n + s) for n in ('foot_', 'ball_')]; w = self.W[:13380, i].sum(1) > .6; q = self.V[:13380][w]; z0 = q[:, 2].min()
        q = q[q[:, 2] < self.kopf['foot_' + s][2] + .035]; vi = np.argmin(q[:, 1]); sp = q[vi] * 1.0; sp[0] = q[q[:, 1] < sp[1] + .03][:, 0].mean(); sp[1] -= spitze; sp[2] = z0 + .014
        q = np.concatenate([q, [sp, sp + A(.006, .004, .004), sp + A(-.006, .004, .004)]]); c = q.mean(0); w1 = np.zeros(len(self.namen)); b = self.kopf['ball_' + s]
        bm = bmesh.new(); [bm.verts.new(x) for x in q]; r = bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
        me = bpy.data.meshes.new('schuh'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('schuh', me); bpy.context.scene.collection.objects.link(o)
        m = o.modifiers.new('v', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .005; m = o.modifiers.new('g', 'SMOOTH'); m.iterations = 14; m.factor = .5
        e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P = np.zeros(len(e.vertices) * 3); e.vertices.foreach_get('co', P); P = P.reshape(-1, 3); e.calc_loop_triangles(); T = np.zeros(len(e.loop_triangles) * 3, int); e.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); bpy.data.objects.remove(o)
        P = P + normalen(P, T) * weit
        if sohle: P, _, T = schnitt(P, P, T, P[:, 2].min() + sohle + np.clip(P[:, 1] - b[1], 0, 1) * .06 - P[:, 2])
        W = np.zeros((len(P), len(self.namen))); t = np.clip((b[1] - P[:, 1]) / .05 + .5, 0, 1); W[:, i[1]] = t; W[:, i[0]] = 1 - t
        return netz('schuh', self.verform(P, W), T, mat)

    def hand(self, s, vor, ruecken, finger, daumen=(10, 10, 10), spreiz=0):
        """Hand ausrichten; finger: vier Beugungen (Grad) je Finger als (Grund, Mitte, Spitze), Zeigefinger zuerst."""
        h, k = 'hand_' + s, self.kopf
        rv = norm(k['middle_01_' + s] - k[h]); q = norm(k['index_01_' + s] - k['pinky_01_' + s]); rn = norm(np.cross(q, rv)) * (1 if s == 'l' else -1)
        self.hr = rn
        f = lambda t, n: np.stack([norm(t), norm(n - norm(t) * n.dot(norm(t))), np.cross(norm(t), norm(n - norm(t) * n.dot(norm(t))))], 1)
        M = f(np.array(vor, float), np.array(ruecken, float)) @ f(rv, rn).T
        self.fest[h] = M
        beuge = np.cross(rn, rv)                                             # Achse: Finger zur Handfläche
        for n, kr, sp in zip(('index', 'middle', 'ring', 'pinky'), finger, (1, .2, -.5, -1.2)):
            for j, w in enumerate(kr, 1):
                r = drehmatrix(beuge, math.radians(w))
                if j == 1: r = drehmatrix(rn, math.radians(spreiz * sp * (1 if s == 'l' else -1))) @ r
                self.eigen['%s_%02d_%s' % (n, j, s)] = r
        da = norm(np.cross(norm(k['thumb_03_' + s] - k['thumb_01_' + s]), -rn))
        for j, w in enumerate(daumen, 1): self.eigen['thumb_%02d_%s' % (j, s)] = drehmatrix(rv if j == 1 else da, math.radians(w) * (1 if s == 'l' or j > 1 else -1))
        self.rechne()

    def verform(self, P, W=None):
        """Skelettverformung für Punkte der Ruhelage (Gewichte je Punkt)."""
        W = self.W if W is None else W; o = np.zeros_like(P)
        for i, n in enumerate(self.namen):
            w = W[:, i:i + 1]
            if w.any(): o += w * ((P - self.kopf[n]) @ self.R[n].T + self.ort[n])
        return o

    def mit(self, n, p):
        """Ein Punkt/Feld der Ruhelage starr am Knochen n."""
        return (np.asarray(p, float) - self.kopf[n]) @ self.R[n].T + self.ort[n]

    # ---------------------------------------------------------------- Netze
    def fein(self, gruppe='body', stufen=2):
        """Unterteiltes Netz: (Lage in der Haltung, Lage in Ruhe, Dreiecke)."""
        F = self.F[gruppe]; ix = sorted({i for f in F for i in f}); m = {v: i for i, v in enumerate(ix)}; Fl = [[m[i] for i in f] for f in F]
        aus = []
        for P in (self.verform(self.V), self.V):
            me = bpy.data.meshes.new('t'); me.from_pydata(P[ix].tolist(), [], Fl); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o)
            if stufen:
                s = o.modifiers.new('s', 'SUBSURF'); s.levels = stufen; s.boundary_smooth = 'PRESERVE_CORNERS'
            e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); n = len(e.vertices); v = np.zeros(n * 3); e.vertices.foreach_get('co', v); aus.append(v.reshape(-1, 3))
            if len(aus) == 1:
                e.calc_loop_triangles(); t = np.zeros(len(e.loop_triangles) * 3, int); e.loop_triangles.foreach_get('vertices', t); T = t.reshape(-1, 3)
            bpy.data.objects.remove(o)
        return aus[0], aus[1], T

    def lage(self, n, Q):
        """Koordinaten am Glied n (Ruhe): t 0..1 entlang, Winkel in Grad (0 = vorn, + = außen/links), Abstand."""
        a, e = self.kopf[n], self.ende[n]; d = e - a; L = np.linalg.norm(d); d = d / L; r = Q - a; t = r @ d; r = r - t[:, None] * d
        v = A(0, -1, 0); v = norm(v - d * v.dot(d)); q = np.cross(v, d); q = q * (1 if q[0] > 0 else -1)
        return t / L, np.degrees(np.arctan2(r @ q, r @ v)), np.linalg.norm(r, axis=1)


def netz(name, P, T, mats, idx=None, glatt=True):
    me = bpy.data.meshes.new(name); me.from_pydata(np.asarray(P).tolist(), [], [list(map(int, t)) for t in T])
    for m in (mats if isinstance(mats, (list, tuple)) else [mats]): me.materials.append(m)
    me.polygons.foreach_set('use_smooth', [glatt] * len(me.polygons))
    if idx is not None: me.polygons.foreach_set('material_index', np.asarray(idx, dtype=np.int32))
    me.validate(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o


def schnitt(P, Q, T, g):
    """Dreiecke genau an g = 0 schneiden, g > 0 bleibt. -> (P, Q, T) ohne lose Punkte."""
    g = np.where(np.abs(g) < 1e-7, 1e-7, g); drin = g[T] > 0; n = drin.sum(1)
    P, Q = list(P), list(Q); neu = {}; aus = [tuple(t) for t in T[n == 3]]

    def k(a, b):
        s = (a, b) if a < b else (b, a)
        if s not in neu:
            t = g[a] / (g[a] - g[b]); neu[s] = len(P); P.append(P[a] + (P[b] - P[a]) * t); Q.append(Q[a] + (Q[b] - Q[a]) * t)
        return neu[s]
    for t, dr in zip(T[(n == 1) | (n == 2)], drin[(n == 1) | (n == 2)]):
        if dr.sum() == 1:
            i = int(np.argmax(dr)); a, b, c = t[i], t[(i + 1) % 3], t[(i + 2) % 3]; aus.append((a, k(a, b), k(a, c)))
        else:
            i = int(np.argmin(dr)); a, b, c = t[i], t[(i + 1) % 3], t[(i + 2) % 3]; x, y = k(a, b), k(a, c); aus += [(x, b, c), (x, c, y)]
    aus = np.array(aus, int).reshape(-1, 3); be, inv = np.unique(aus, return_inverse=True)
    return np.array(P)[be], np.array(Q)[be], inv.reshape(-1, 3)


def normalen(P, T):
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); o = np.zeros_like(P)
    for i in range(3): np.add.at(o, T[:, i], n)
    return norm(o)


def kanten_rand(T):
    e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), axis=1); u, c = np.unique(e, axis=0, return_counts=True); return u, u[c == 1]


def glaette(P, T, n, rand=.5):
    """Laplace-Glättung; Randpunkte laufen nur entlang des Randes."""
    e, r = kanten_rand(T); P = P.copy(); am = np.zeros(len(P), bool); am[r] = True
    for _ in range(n):
        s = np.zeros_like(P); c = np.zeros(len(P))
        for a, b in ((0, 1), (1, 0)): np.add.at(s, e[:, a], P[e[:, b]]); np.add.at(c, e[:, a], 1)
        sr = np.zeros_like(P); cr = np.zeros(len(P))
        for a, b in ((0, 1), (1, 0)): np.add.at(sr, r[:, a], P[r[:, b]]); np.add.at(cr, r[:, a], 1)
        z = np.where(am[:, None], sr / np.maximum(cr, 1)[:, None], s / np.maximum(c, 1)[:, None])
        P += (z - P) * np.where(am, rand, .5)[:, None]
    return P


def platte(name, netz_, g, mat, ab=.004, dicke=.004, glatt=6, kante=.0016, stufen=2, form=None):
    """Platte aus der Körperfläche: g(Q) > 0 ausschneiden, glätten, um ab (Zahl oder f(Q)) anheben, Dicke und gerundete Kante."""
    P, Q, T = schnitt(*netz_, g(netz_[1]))
    if not len(T): print('leere Platte', name); return None
    if glatt:                                                          # glätten, aber nie unter die Haut: Einziehungen entlang der Normale zurücknehmen
        P0 = P; n0 = normalen(P0, T)
        for m in (glatt, 6):
            P = glaette(P, T, m); s = ((P - P0) * n0).sum(1); P = P - n0 * np.minimum(s, 0)[:, None]
    n = normalen(P, T)
    if glatt: n = norm(glaette(n, T, 4))
    P = P + n * (ab(Q)[:, None] if callable(ab) else ab)
    if form: P = form(P, Q, n)
    o = netz(name, P, T, mat)
    if dicke:
        s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = dicke; s.offset = 1; s.use_even_offset = False
        if kante: b = o.modifiers.new('k', 'BEVEL'); b.width = kante; b.segments = stufen; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(55)
        w = o.modifiers.new('n', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 90
    return o
