"""Chalks HAND (Zeichnung) -> bemalt/chalk_hand.glb: große Comic-Hand mit Knochen, bemalt wird sie im Spiel (quelle/chalkhand.js).

Aufruf: KOERPER_DATEN=<anny/data/mpfb2> python3 chalk_hand.py [bild]
Raum im Spiel: y nach oben zu den Fingern, +z = Handfläche, +x = Daumen. Knochen: teller, f<0..3><0..2> (Zeigefinger zuerst), d0, d1.
Punktfarbe: r = Verdeckung, g = Fingernagel, b = Knöchel.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy
from mathutils import Vector
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree
from gemeinsam import leeren
from held_koerper import norm, normalen, netz
import chalk_ego as E

ZIEL = os.path.join(E.hier, '..', '..', 'bemalt', 'chalk_hand.glb'); A = lambda *x: np.array(x, float)
FI = ('index', 'middle', 'ring', 'pinky'); HOCH = 10.6   # Hand in Metern -> Höhe im Spiel


def form():
    k = E.koerper(); K = k.kopf; r = norm(K['middle_01_r'] - K['hand_r']); q = norm(K['index_01_r'] - K['pinky_01_r']); n = -norm(np.cross(q, r))
    k.hand('r', r, n, [(-6, -12, -10), (-6, -14, -10), (-6, -14, -10), (-6, -12, -10)], (-4, 0, 0), 5); P, _, T = k.fein('body', 2); W = k.gewichte_fein('body', 2); nm = k.namen
    b = r; n = norm(k.hr - b * b.dot(k.hr)); s = np.cross(n, b); M = np.stack([s, b, -n]); O = k.ort['hand_r']; zu = lambda X: (X - O) @ M.T
    w = lambda *N: sum(W[:, nm.index(x)] for x in N); L = zu(P); fi = [x for x in nm if x.endswith('_r') and x[:4] in ('inde', 'midd', 'ring', 'pink', 'thum')]; drin = (w('hand_r', 'lowerarm_r', *fi) > .5) & (L[:, 1] > -.055)
    T = T[drin[T].all(1)]; ix = np.unique(T); m = np.zeros(len(P), int); m[ix] = np.arange(len(ix)); T = m[T]; L, W = L[ix], W[ix]; w = lambda *N: sum(W[:, nm.index(x)] for x in N); J = {x: zu(k.ort[x]) for x in fi + ['hand_r']}
    # Comic-Form: Falten glätten, Finger dick und kantig, große Knöchel, Fingerkuppen als Keulen, Handteller breiter
    e = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); a, c = np.concatenate([e, e[:, ::-1]]).T; zahl = np.bincount(a, minlength=len(L))[:, None]; gl = lambda X, k_, f=.6: [X := X + f * (np.stack([np.bincount(a, X[c, i], len(X)) for i in range(X.shape[1])], 1) / zahl - X) for _ in range(k_)][-1]
    L = gl(L, 10); N = normalen(L, T); fern = w(*[x for x in fi if '_03_' in x]); mitte = w(*[x for x in fi if '_02_' in x]); fing = w(*fi); dick = gl((.0025 + .0030 * fing + .0030 * fern)[:, None], 20)[:, 0]
    for x in fi: g = np.exp(-(np.linalg.norm(L - J[x], axis=1) / .012) ** 2); dick += g * (.0034 if '_01_' in x else .0022) * np.clip(.35 - N[:, 2], 0, 1)
    L = L + N * dick[:, None]; L[:, 0] *= 1 + .10 * np.clip(1 - fing, 0, 1); L = gl(L, 3, .4)
    return L, T, W, nm, J


def bauen():
    L, T, W, nm, J = form(); s = HOCH; o = netz('hand', L * s, T, None); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = 4200 / len(T); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='d'); me = o.data
    V = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); print('Dreiecke', sum(len(p.vertices) - 2 for p in me.polygons)); kd = KDTree(len(L)); [kd.insert(Vector(p * s), i) for i, p in enumerate(L)]; kd.balance(); zu = np.array([kd.find(Vector(v))[1] for v in V])
    B = {'teller': (None, A(0, .012, 0))}; von = {'hand_r': 'teller', 'lowerarm_r': 'teller'}
    for i, f in enumerate(FI):
        for j in range(3): B['f%d%d' % (i, j)] = ('teller' if j == 0 else 'f%d%d' % (i, j - 1), J['%s_0%d_r' % (f, j + 1)]); von['%s_0%d_r' % (f, j + 1)] = 'f%d%d' % (i, j)
    B['d0'] = ('teller', J['thumb_01_r'] * .5 + J['thumb_02_r'] * .5); B['d1'] = ('d0', J['thumb_03_r']); von.update(thumb_01_r='teller', thumb_02_r='d0', thumb_03_r='d1')
    # Verdeckung, Nägel, Knöchel als Punktfarbe
    F = np.array([p.vertices[:3] for p in me.polygons]); N = normalen(V, F); bv = BVHTree.FromPolygons(V.tolist(), F.tolist()); R = np.random.default_rng(3).normal(size=(48, 3)); R /= np.linalg.norm(R, axis=1)[:, None]; ao = np.array([np.mean([bv.ray_cast(Vector(p + n * .01), Vector(r if r @ n > 0 else -r), .55)[0] is None for r in R]) for p, n in zip(V, N)])
    nag = np.zeros(len(V)); kno = np.zeros(len(V))
    for f in FI + ('thumb',):
        i = [zu_ for zu_ in range(len(V)) if W[zu[zu_], nm.index(f + '_03_r')] > .6]; q = V[i]; sp = q[np.argmax(q[:, 1] if f != 'thumb' else q @ norm(q.mean(0) - J['thumb_02_r'] * s))]; a = norm(sp - J[f + '_03_r'] * s); mi = sp - a * .115; nag[i] = np.maximum(nag[i], np.clip(1.6 - np.linalg.norm((q - mi) - np.outer((q - mi) @ A(0, 0, 1), A(0, 0, 1)), axis=1) / .075, 0, 1) * (N[i][:, 2] < -.25))
    for f in FI: kno = np.maximum(kno, np.clip(1.5 - np.linalg.norm((V - J[f + '_01_r'] * s)[:, :2], axis=1) / .10, 0, 1) * (N[:, 2] < -.2))
    at = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.stack([ao, nag, kno, ao * 0 + 1], 1).reshape(-1)); me.color_attributes.active_color = at
    # ins Bild von Blender: y (Finger) nach oben = z
    D = lambda X: np.stack([X[..., 0], -X[..., 2], X[..., 1]], -1); me.vertices.foreach_set('co', D(V).reshape(-1)); me.shade_smooth(); me.update()
    ar = bpy.data.armatures.new('chalk_hand'); ao_ = bpy.data.objects.new('chalk_hand', ar); bpy.context.scene.collection.objects.link(ao_); bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = ao_; ao_.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
    for n, (el, p) in B.items(): x = ar.edit_bones.new(n); x.head = Vector(D(p * s)); x.tail = x.head + Vector((0, 0, .1)); x.roll = 0; x.parent = ar.edit_bones[el] if el else None
    bpy.ops.object.mode_set(mode='OBJECT'); G = {n: np.zeros(len(V)) for n in B}
    for i, n in enumerate(nm):
        if n in von: G[von[n]] += W[zu, i]
    ges = sum(G.values())
    for n, g in G.items():
        vg = o.vertex_groups.new(name=n); g = g / np.maximum(ges, 1e-6) + (ges < 1e-6) * (n == 'teller'); [vg.add([int(v)], float(g[v]), 'REPLACE') for v in np.nonzero(g > .01)[0]]
    o.parent = ao_; m = o.modifiers.new('a', 'ARMATURE'); m.object = ao_; mt = bpy.data.materials.new('hand'); mt.use_nodes = True; ca = mt.node_tree.nodes.new('ShaderNodeVertexColor'); ca.layer_name = 'Color'; mt.node_tree.links.new(ca.outputs[0], mt.node_tree.nodes['Principled BSDF'].inputs[0]); me.materials.clear(); me.materials.append(mt); o.select_set(True); ao_.select_set(True)
    bpy.ops.export_scene.gltf(filepath=ZIEL, export_format='GLB', use_selection=True, export_yup=True, export_animations=False, export_skins=True, export_vertex_color='MATERIAL', export_def_bones=False, export_rest_position_armature=True); print(os.path.getsize(ZIEL)); return o, B


if __name__ == '__main__':
    leeren(); o, B = bauen()
    if 'bild' in sys.argv:
        from held_studio import studio, foto
        o.modifiers.clear(); o.parent = None; studio('b9aab0', (1, .82, .62), (.75, .8, 1), kraft=.42, umgebung=.45)
        for i, r in enumerate([(0, -1, .1), (0, 1, .1), (1, -.4, .1)]): foto('%s/hand_%d.png' % (E.TMP, i), (0, 0, .9), r, 9, 75, (560, 700), 10)
