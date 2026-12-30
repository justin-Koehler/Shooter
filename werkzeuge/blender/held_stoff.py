"""Schneiderei für hochwertige Figuren: Hüllen um den Körper, Stoffsimulation (echte Falten), Schnittteile, Säume.

Ablauf: huelle() legt einen glatten Mantel um den Körper, schneide() trennt Öffnungen, tuch() lässt ihn als Stoff fallen,
teil() schneidet aus dem gefallenen Stoff aufgesetzte Lagen. Alles in Metern, z oben, Blick nach −y.
"""
import math, time
import numpy as np
import bpy, bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
from held_koerper import netz, schnitt, normalen, norm, glaette, kanten_rand, A


def lies(o, ausgewertet=True):
    """Objekt -> (Punkte, Dreiecke) in Weltlage."""
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()) if ausgewertet else o; me = e.to_mesh(); n = len(me.vertices); P = np.zeros(n * 3); me.vertices.foreach_get('co', P); me.calc_loop_triangles()
    T = np.zeros(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', T); M = np.array(o.matrix_world); P = P.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]; e.to_mesh_clear(); return P, T.reshape(-1, 3)


def weg(o): me = o.data; bpy.data.objects.remove(o, do_unlink=True); bpy.data.meshes.remove(me)


def voxel(P, T, gr, glatt=6):
    o = netz('v', P, T, []); m = o.modifiers.new('v', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = gr
    if glatt: m = o.modifiers.new('g', 'SMOOTH'); m.iterations = glatt; m.factor = .5
    r = lies(o); weg(o); return r


def huelle(P, T, ab, gr=.009, dazu=(), glatt=8, vor=10):
    """Geschlossene glatte Hülle: Körper um ab (Feld je Punkt) entlang geglätteter Normalen anheben, Zusatzkörper vereinen, neu vernetzen."""
    n = norm(glaette(normalen(P, T), T, vor)); X = P + n * np.asarray(ab)[:, None]; Pa, Ta = [X], [T]; k = len(X)
    for p, t in dazu: Pa.append(p); Ta.append(np.asarray(t) + k); k += len(p)
    return voxel(np.concatenate(Pa), np.concatenate(Ta), gr, glatt)


def schneide(P, T, *g):
    for f in g:
        P, _, T = schnitt(P, P, T, f(P))
    return P, T


def groesstes(P, T, anzahl=1):
    """Nur die größten zusammenhängenden Stücke behalten."""
    e = np.arange(len(P))
    while True:
        m = e[T].min(1); n = e.copy()
        for j in range(3): np.minimum.at(n, T[:, j], m)
        n = n[n]
        if (n == e).all(): break
        e = n
    u, c = np.unique(e[T[:, 0]], return_counts=True); gut = np.isin(e[T[:, 0]], u[np.argsort(-c)[:anzahl]]); T = T[gut]; b, i = np.unique(T, return_inverse=True); return P[b], i.reshape(-1, 3)


def gleichmaessig(P, T, laenge, runden=4):
    """Gleich große Dreiecke (Kanten teilen/zusammenziehen), damit Stoff in keine Richtung bevorzugt knickt."""
    bm = bmesh.new(); [bm.verts.new(p) for p in P]; bm.verts.ensure_lookup_table()
    for t in T:
        try: bm.faces.new([bm.verts[i] for i in t])
        except ValueError: pass
    for _ in range(runden):
        e = [e for e in bm.edges if e.calc_length() > laenge * 1.35]
        if e: bmesh.ops.subdivide_edges(bm, edges=e, cuts=1); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
        e = [e for e in bm.edges if e.calc_length() < laenge * .62 and not e.is_boundary and not any(v.is_boundary for v in e.verts)]; benutzt = set(); w = []
        for x in e:
            if x.verts[0] in benutzt or x.verts[1] in benutzt: continue
            w.append(x); [benutzt.add(v) for y in x.verts for z in y.link_edges for v in z.verts]
        if w: bmesh.ops.collapse(bm, edges=w)
        bmesh.ops.beautify_fill(bm, faces=bm.faces[:], edges=[e for e in bm.edges if not e.is_boundary]); bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=.4, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.verts.index_update(); P = np.array([v.co[:] for v in bm.verts]); T = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); return P, T


def tuch(P, T, koerper, halt, bilder=50, wachs=.0, steif=15, biegung=.5, masse=.3, abstand=.004, eigen=False, quali=6, schwer=1.0, luft=1.0, druck=0):
    """Stoff fallen lassen. halt: Festhaltegewicht je Punkt (1 = fest). wachs > 0: Stoff ist länger als die Hülle, er wirft Falten."""
    t0 = time.time(); sc = bpy.context.scene; hinder = []
    for kp, kt in koerper:
        o = netz('hindernis', kp, kt, []); o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = abstand; o.collision.cloth_friction = 12; hinder.append(o)
    o = netz('tuch', P, T, []); g = o.vertex_groups.new(name='h')
    for i in np.nonzero(halt > 0)[0]: g.add([int(i)], float(halt[i]), 'REPLACE')
    m = o.modifiers.new('t', 'CLOTH'); s = m.settings; s.quality = quali; s.mass = masse; s.tension_stiffness = s.compression_stiffness = steif; s.shear_stiffness = steif * .6; s.bending_stiffness = biegung; s.tension_damping = s.compression_damping = 8; s.shear_damping = 8; s.bending_damping = 1; s.air_damping = luft
    s.vertex_group_mass = 'h'; s.pin_stiffness = 5; s.shrink_min = -(wachs if np.isscalar(wachs) else np.min(wachs)); s.effector_weights.gravity = schwer
    if not np.isscalar(wachs):                                                 # Stofflänge je Punkt
        a, b = np.min(wachs), np.max(wachs); s.shrink_max = -b; gw = o.vertex_groups.new(name='w'); s.vertex_group_shrink = 'w'
        for i, x in enumerate((wachs - a) / max(b - a, 1e-6)): gw.add([i], float(x), 'REPLACE')
    if druck: s.use_pressure = True; s.uniform_pressure_force = druck
    c = m.collision_settings; c.use_collision = True; c.distance_min = abstand; c.collision_quality = 3; c.use_self_collision = eigen; c.self_distance_min = abstand
    m.point_cache.frame_start = 1; m.point_cache.frame_end = bilder + 1; sc.frame_start = 1; sc.frame_end = bilder + 1
    for f in range(1, bilder + 1): sc.frame_set(f)
    R, _ = lies(o); print('Tuch %d Punkte, %d Bilder, %.0f s, Bewegung %.1f cm' % (len(P), bilder, time.time() - t0, np.linalg.norm(R - P, axis=1).max() * 100), flush=True); sc.frame_set(1); weg(o); [weg(x) for x in hinder]; return R


def raus(P, T, baum, ab, weit=.09, runden=14):
    """Punkte, die unter die Fläche 'baum' geraten sind, weich davor holen: der Schub wird auf die Nachbarschaft verteilt, damit keine Beulen entstehen."""
    P = P.copy(); ab = np.broadcast_to(ab, (len(P),)); e = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); a, b = np.concatenate([e, e[:, ::-1]]).T; z = np.maximum(np.bincount(a, minlength=len(P)), 1)
    for _ in range(3):
        S = np.zeros_like(P)
        for i, p in enumerate(P):
            q, n, _, d = baum.find_nearest(Vector(p))
            if q is not None and d < weit:
                h = (Vector(p) - q).dot(n)
                if h < ab[i]: S[i] = np.array(n) * (ab[i] - h)
        s0 = np.linalg.norm(S, axis=1)
        if s0.max() < 1e-4: break
        W = S.copy()
        for _ in range(runden):
            M = np.stack([np.bincount(a, W[b, j], len(P)) for j in range(3)], 1) / z[:, None]; W = np.where((np.linalg.norm(M, axis=1) > s0)[:, None], M, np.maximum(s0, 0)[:, None] * norm(S + M * 1e-3))
        P += W
    return P


def verfeinere(P, T, n=1):
    o = netz('s', P, T, []); m = o.modifiers.new('s', 'SUBSURF'); m.levels = n; m.subdivision_type = 'CATMULL_CLARK'; m.boundary_smooth = 'PRESERVE_CORNERS'; r = lies(o); weg(o); return r


def kantig(P, T, sigma=.35, runden=12, folgen=15, fest=None):
    """Gezielt kantige Formen: glättet Flächen, lässt aber die großen Knicke stehen (bilaterale Filterung der Flächennormalen)."""
    P = P.copy(); m = len(T); vf = [[] for _ in range(len(P))]
    for f, t in enumerate(T):
        for v in t: vf[v].append(f)
    a, b = [], []
    for l in vf:
        for x in l: a += [x] * len(l); b += l
    a, b = np.array(a), np.array(b); u = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); fl = np.linalg.norm(u, axis=1); n = u / np.maximum(fl, 1e-12)[:, None]
    for _ in range(runden):
        g = fl[b] * np.exp(-((n[a] - n[b]) ** 2).sum(1) / (2 * sigma ** 2)); s = np.stack([np.bincount(a, g * n[b, j], m) for j in range(3)], 1); n = norm(s)
    vi = np.concatenate([T[:, 0], T[:, 1], T[:, 2]]); fi = np.tile(np.arange(m), 3); z = np.bincount(vi, minlength=len(P)); 
    for _ in range(folgen):
        c = P[T].mean(1); d = ((c[fi] - P[vi]) * n[fi]).sum(1); s = np.stack([np.bincount(vi, d * n[fi, j], len(P)) for j in range(3)], 1) / z[:, None]; P += s if fest is None else s * (1 - fest)[:, None]
    return P


def nachbarn(T):
    """Je Dreieck die drei Nachbarn über Kanten (-1 = Rand)."""
    e = {}; N = -np.ones((len(T), 3), int)
    for f, t in enumerate(T.tolist()):
        for j in range(3):
            a, b = t[j], t[(j + 1) % 3]; k = (a, b) if a < b else (b, a)
            if k in e: g, i = e.pop(k); N[f, j] = g; N[g, i] = f
            else: e[k] = (f, j)
    return N


def faltflaechen(P, T, anzahl, saat=1, runden=7, folgen=60, streck=.0, bleib=.0):
    """Origami: teilt die Fläche in 'anzahl' ebene Felder (Region Growing nach Lloyd) und legt die Punkte auf deren Ebenen.
    -> (Punkte, Feldnummer je Dreieck). streck: bevorzugt kompakte Felder."""
    import heapq
    P = P.copy(); N = nachbarn(T); C = P[T].mean(1); u = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); ar = np.linalg.norm(u, axis=1); n = u / np.maximum(ar, 1e-12)[:, None]; rng = np.random.default_rng(saat)
    s = [int(rng.integers(len(T)))]; d = np.full(len(T), 9.)
    while len(s) < anzahl: d = np.minimum(d, np.linalg.norm(C - C[s[-1]], axis=1) + .05 * np.linalg.norm(n - n[s[-1]], axis=1)); s.append(int(d.argmax()))
    for r in range(runden):
        L = -np.ones(len(T), int); pn = n[s].copy() if r == 0 else pn; pc = C[s]; h = []
        for i, f in enumerate(s): heapq.heappush(h, (0., f, i))
        while h:
            e, f, i = heapq.heappop(h)
            if L[f] >= 0: continue
            L[f] = i
            for g in N[f]:
                if g >= 0 and L[g] < 0: heapq.heappush(h, (ar[g] * 0 + ((n[g] - pn[i]) ** 2).sum() + streck * ((C[g] - pc[i]) ** 2).sum(), int(g), i))
        if (L < 0).any(): g = np.nonzero(L >= 0)[0]; x = np.nonzero(L < 0)[0]; L[x] = [L[g[np.argmin(((C[g] - C[y]) ** 2).sum(1))]] for y in x]
        pn = norm(np.stack([np.bincount(L, ar * n[:, j], anzahl) for j in range(3)], 1)); q = ((n - pn[L]) ** 2).sum(1) + streck * 2 * ((C - np.stack([np.bincount(L, ar * C[:, j], anzahl) for j in range(3)], 1)[L] / np.bincount(L, ar, anzahl)[L][:, None]) ** 2).sum(1)
        o = np.lexsort((q, L)); _, k = np.unique(L[o], return_index=True); s = [int(x) for x in o[k]]
    L[L < 0] = 0; g = np.bincount(L, ar, anzahl); pc = np.stack([np.bincount(L, ar * C[:, j], anzahl) for j in range(3)], 1) / np.maximum(g, 1e-12)[:, None]
    vi = np.concatenate([T[:, 0], T[:, 1], T[:, 2]]); fi = np.tile(L, 3); z = np.bincount(vi, np.tile(ar, 3), len(P)); aw = np.tile(ar, 3); P0 = P.copy()
    for _ in range(folgen):
        d = ((pc[fi] - P[vi]) * pn[fi]).sum(1) * aw; P += np.stack([np.bincount(vi, d * pn[fi, j], len(P)) for j in range(3)], 1) / z[:, None]; P += (P0 - P) * bleib
    return P, L


def faltnetz(P, T, L, abw=.012, eben=25, kipp=.0, saat=3, heb=0, halt=.06):
    """Aus der Feldaufteilung ein klares Faltnetz bauen: Ecken nur dort, wo Felder zusammenstoßen, dazwischen gerade Knicke.
    -> (Punkte, Dreiecke, Feld je Dreieck)."""
    from mathutils.geometry import tessellate_polygon
    he = {}
    for f, t in enumerate(T.tolist()):
        for j in range(3): he[(t[j], t[(j + 1) % 3])] = L[f]
    feld = [set() for _ in P]; rnd = np.zeros(len(P), int); nach = {}
    for (a, b), l in he.items():
        g = he.get((b, a), -1)
        if g != l: feld[a] |= {l, g}; feld[b] |= {l, g}; nach.setdefault(l, {}).setdefault(a, []).append(b)
    ecke = {v for v in range(len(P)) if len(feld[v]) >= 3}
    schleifen = []
    for l, m in nach.items():
        while m:
            a = next(iter(m)); s = [a]
            while True:
                b = m[s[-1]].pop()
                if not m[s[-1]]: del m[s[-1]]
                if b == s[0] or b not in m: break
                s.append(b)
            if len(s) > 2: schleifen.append((l, s))
    def teilen(z):                                               # Bogen zwischen zwei Ecken, wo nötig, einmal weiter unterteilen
        a, b = P[z[0]], P[z[-1]]; q = P[z]; d = b - a; n = d @ d
        if len(z) < 3: return
        e = np.linalg.norm(q - a - np.outer(np.clip((q - a) @ d / max(n, 1e-9), 0, 1), d), axis=1); i = int(e.argmax())
        if e[i] > abw: ecke.add(z[i]); teilen(z[:i + 1]); teilen(z[i:])
    for l, s in schleifen:
        i = [j for j, v in enumerate(s) if v in ecke]
        if len(i) < 2:
            j0 = i[0] if i else 0; ecke.add(s[j0]); j = max(range(len(s)), key=lambda j: np.linalg.norm(P[s[j]] - P[s[j0]])); ecke.add(s[j]); i = sorted({j0, j})
        r = s[i[0]:] + s[:i[0]]; i = [j for j, v in enumerate(r) if v in ecke] + [len(r)]; r.append(r[0])
        for x, y in zip(i, i[1:]): teilen(r[x:y + 1]) if (r[x], r[y]) == (r[x], r[y]) and r[x] < r[y] or feld[r[(x + y) // 2]] >= {-1} else teilen(r[x:y + 1][::-1])
    F, G = [], []
    for l in {l for l, _ in schleifen}:
        pol = sorted([[v for v in s if v in ecke] for k, s in schleifen if k == l], key=len, reverse=True); pol = [p for p in pol if len(p) > 2]
        if not pol: continue
        fl = [v for p in pol for v in p]; q = P[fl]; c = q.mean(0); _, _, Vt = np.linalg.svd(q - c); flach = (q - c) @ Vt[:2].T; k = 0; dr = []
        for p in pol: dr.append([Vector((*flach[k + i], 0)) for i in range(len(p))]); k += len(p)
        n0 = np.zeros(3); p = P[pol[0]]
        for i in range(len(p)): n0 += np.cross(p[i] - c, p[(i + 1) % len(p)] - c)
        for t in tessellate_polygon(dr):
            t = [fl[i] for i in t]; n = np.cross(P[t[1]] - P[t[0]], P[t[2]] - P[t[0]])
            if np.linalg.norm(n) < 1e-9: continue
            F.append(t if n @ n0 > 0 else t[::-1]); G.append(l)
    F = np.array(F); u, i = np.unique(F, return_inverse=True); X = P[u].copy(); F = i.reshape(-1, 3); G = np.array(G); X0 = X.copy(); vi = F.reshape(-1); gi = np.repeat(G, 3)
    paare = np.unique(np.stack([vi, gi], 1), axis=0); v, g = paare.T; m = g.max() + 1
    if heb: X = X + heb * norm(np.stack([np.bincount(vi, np.repeat(np.cross(X[F[:, 1]] - X[F[:, 0]], X[F[:, 2]] - X[F[:, 0]])[:, j], 3), len(X)) for j in range(3)], 1)); X0 = X.copy()
    e, r = kanten_rand(F); hf = np.full((len(X), 1), float(halt)); hf[np.unique(r)] = .6
    kn = kipp * np.random.default_rng(saat).normal(size=(m, 3)).clip(-1.6, 1.6)          # Felder leicht kippen: ausgeprägtere Knicke
    for _ in range(eben):                                        # Felder eben ziehen
        nn = np.cross(X[F[:, 1]] - X[F[:, 0]], X[F[:, 2]] - X[F[:, 0]]); pn = norm(np.stack([np.bincount(G, nn[:, j], m) for j in range(3)], 1)); pn = norm(pn + kn); z = np.maximum(np.bincount(g, minlength=m), 1); pc = np.stack([np.bincount(g, X[v, j], m) for j in range(3)], 1) / z[:, None]
        d = ((pc[g] - X[v]) * pn[g]).sum(1); X += np.stack([np.bincount(v, d * pn[g, j], len(X)) for j in range(3)], 1) / np.bincount(v, minlength=len(X))[:, None] * .8; X += (X0 - X) * hf
    return X, F, G
