"""Funkes Gewehr an der Figur: übernimmt modelle/waffe.glb (Knoten blaster samt Kindern, ohne Hände), verkleinert es auf das Budget
und gibt Netze für das Figurenblatt. Ändert sich waffe.py, genügt ein neuer Lauf von helden.py."""
import os
import numpy as np
import bpy
from funke_form import A, Netz, norm, eckennormalen, zu_bpy, von_bpy, hartnormalen
from funke_koerper import russ

GLB = os.environ.get('FUNKE_WAFFE', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'modelle', 'waffe.glb'))
ART = {'schale': 'kunst', 'panzer': 'stahl', 'gold': 'metall', 'aufkleber': 'kunst', 'matt': 'kunst', 'lichtkern': 'leucht', 'lichtglut': 'leucht', 'licht': 'leucht', 'glimm': 'leucht'}
TUERKIS = '35e0d0'


def gewehr(M, budget=3400):
    """M: 3x4 (Gewehr -> Körper; x Lauf, y links, z oben, Griff im Ursprung). -> (Netze, Mündung)"""
    vor = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=GLB); neu = [o for o in bpy.data.objects if o not in vor]; bpy.context.view_layer.update()
    wurz = next(o for o in neu if o.name.split('.')[0] == 'blaster'); W = wurz.matrix_world.inverted(); gr, mund = {}, None
    for o in [wurz] + list(wurz.children_recursive):
        n = o.name.split('.')[0]; X = np.array(W @ o.matrix_world)
        if n == 'muendung': mund = X[:3, 3]
        if o.type != 'MESH': continue
        me = o.data; me.calc_loop_triangles(); V = np.array([v.co for v in me.vertices]) @ X[:3, :3].T + X[:3, 3]
        for t in me.loop_triangles:
            k = me.materials[t.material_index].name.split('.')[0]; gr.setdefault(('zelle' if n.startswith('zelle') else 'teil', k), []).append(V[list(t.vertices)])
    ge = {k: np.array(v) for k, v in gr.items()}; n0 = sum(len(v) for v in ge.values()); q = min(1, budget / n0); T = []
    for (g, k), D in ge.items():
        art, farbe = k.rsplit('_', 1); le = art.startswith(('licht', 'leucht', 'glimm')); art = ART.get(art, art)
        if g == 'zelle' and le: farbe = TUERKIS
        V, i = np.unique(np.round(D.reshape(-1, 3), 5), axis=0, return_inverse=True); F = i.reshape(-1, 3); F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
        ziel = max(12, int(len(F) * (min(1, q * 2.2) if g == 'zelle' and le else q)))
        if len(F) > ziel and len(F) > 24:
            o = zu_bpy(V, F); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = ziel / len(F); m.use_collapse_triangulate = True; bpy.context.view_layer.update(); V, F = von_bpy(o)
        a = V[F]; F = F[np.linalg.norm(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]), axis=1) > 1e-12]
        if not len(F): continue
        N = Netz(V @ M[:, :3].T + M[:, 3], F, art=art, farbe=farbe, name='gewehr_' + k, dichte=.85); N.EN = hartnormalen(N.V, N.F); N.N = eckennormalen(N.V, N.F); N.Q = V.copy()
        N.mal = lambda T_, c: russ(c, T_.Q, .30 + 0 * T_.Q[:, 0], 91, 14); T.append(N)
    for o in neu: bpy.data.objects.remove(o, do_unlink=True)
    return T, M[:, :3] @ mund + M[:, 3]
