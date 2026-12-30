"""Oris rechte Hand für die Ich-Sicht -> modelle/ori_hand.glb (links wird sie im Spiel gespiegelt).

Aufruf:  KOERPER_DATEN=<anny/data/mpfb2> python3 held_ori_hand.py [+glb] [+bild]
Eine Form je Haltung (Shape Keys, das Spiel blendet dazwischen): Grundform = ruhig, dazu wurf, griff, offen, faust.
Ursprung am Handgelenk, Finger nach −y (im Spiel +z), Handrücken nach +z, Daumen nach +x (rechte Hand, Handrücken oben, von hinten gesehen links).
"""
import os, sys, struct, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import bpy
from mathutils import Matrix, Vector
from gemeinsam import leeren
import held_ori as O
from held_koerper import netz, schnitt, normalen, norm, A
import helden_teile as H

#            Zeige-, Mittel-, Ring-, kleiner Finger (Grund, Mitte, Spitze); Daumen; Spreizung
HALTUNG = dict(ruhig=([(14, 24, 14), (20, 28, 16), (27, 34, 18), (34, 38, 20)], (6, 12, 12), 5),
               wurf=([(-4, 4, 2), (-2, 5, 3), (46, 60, 34), (54, 64, 36)], (14, 26, 22), 3),
               griff=([(44, 46, 22), (40, 38, 18), (30, 30, 16), (22, 24, 14)], (20, 24, 26), 4),
               offen=([(-10, 4, 2), (-6, 5, 3), (-5, 6, 4), (-6, 8, 5)], (-12, 2, 0), 13),
               faust=([(66, 82, 44), (70, 86, 46), (72, 86, 46), (72, 84, 44)], (24, 34, 34), 0))


def punkte(k, h):
    """Arm und Hand in der Haltung h, im Rahmen der Hand."""
    K = k.kopf; f, d, sp = HALTUNG[h]; k.eigen, k.fest = {}, {}; v = norm(K['hand_r'] - K['lowerarm_r']); r = norm(K['middle_01_r'] - K['hand_r']); q = norm(K['index_01_r'] - K['pinky_01_r']); n = norm(np.cross(q, r)) * -1
    k.hand('r', r, n, f, d, sp); P = k.verform(k.V); W = k.kopf['hand_r']; b = norm(K['middle_01_r'] - W); n = norm(k.hr - b * b.dot(k.hr)); s = np.cross(n, b)
    M = np.stack([s, -b, n]); return (P - (k.ort['hand_r'])) @ M.T, (K['lowerarm_r'] - W) @ M.T


def main():
    a = sys.argv[1:]; leeren(); F = O.stoffe(); k = O.koerper(); k.stufen = 1; gew = lambda *n: sum(k.W[:, k.namen.index(x)] for x in n)
    fi = [x for x in k.namen if x.endswith('_r') and x[:4] in ('inde', 'midd', 'ring', 'pink', 'thum')]; arm = gew('hand_r', 'lowerarm_r', *fi); fern = gew(*[x for x in fi if '_02_' in x or '_03_' in x])
    L = {h: punkte(k, h) for h in HALTUNG}; P0, ell = L['ruhig']; drin = (arm > .5) & (P0[:, 1] < .17)
    Fl = [f for f in k.F['body'] if all(drin[i] for i in f)]; ix = sorted({i for f in Fl for i in f}); m = {v: i for i, v in enumerate(ix)}; Fl = [[m[i] for i in f] for f in Fl]
    ziel = {}
    for teil in ('haut', 'handschuh'):
        for h in HALTUNG:                                      # je Haltung unterteilen: gleiche Reihenfolge der Punkte
            me = bpy.data.meshes.new('t'); me.from_pydata(L[h][0][ix].tolist(), [], Fl); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); s = o.modifiers.new('s', 'SUBSURF'); s.levels = 1; s.boundary_smooth = 'PRESERVE_CORNERS'
            e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); p = np.array([list(v.co) for v in e.vertices]); e.calc_loop_triangles(); T = np.array([list(t.vertices) for t in e.loop_triangles]); ziel[(teil, h)] = p; bpy.data.objects.remove(o)
    fe = np.zeros(len(k.V)); fe[:] = fern; W0 = k.W, k.namen
    me = bpy.data.meshes.new('t'); me.from_pydata([[fe[i], P0[i][1], 0] for i in ix], [], Fl); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); s = o.modifiers.new('s', 'SUBSURF'); s.levels = 1
    g = np.array([list(v.co) for v in o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh().vertices]); bpy.data.objects.remove(o)
    hand = (g[:, 0] < .62) & (g[:, 1] < .050); teile = []
    for teil, wahl, ab in (('haut', lambda t: ~hand[t].all(1) | (g[t, 0].max(1) > .5), 0), ('handschuh', lambda t: hand[t].all(1), .0026)):
        t = T[wahl(T)]; be, inv = np.unique(t, return_inverse=True); t = inv.reshape(-1, 3); Q = {}
        for h in HALTUNG: p = ziel[(teil, h)]; Q[h] = (p + normalen(p, T) * ab)[be]
        o = netz(teil, Q['ruhig'], t, F[teil if teil == 'haut' else 'handschuh']); o.shape_key_add(name='ruhig')
        for h in list(HALTUNG)[1:]: s = o.shape_key_add(name=h); s.data.foreach_set('co', Q[h].ravel())
        teile.append(o)
    # starr am Unterarm: Stulpe, Bündchen, Faltärmel
    d = norm(ell); B = O.Leib(ziel[('haut', 'ruhig')], T); st = []; c0 = A(0, 0, 0)
    st.append(O.roehre(k, B, d * .012, d * .075, [(0, .006, 0, .027), (.3, .010, 0, .028), (.8, .010, 0, .030), (1, .005, 0, .031)], 14, F, F['tusche2'], muster=0, name='stulpe')); st.append(O.roehre(k, B, d * .034, d * .050, [(0, .013, 0, .028), (1, .013, 0, .029)], 14, F, F['handschuh'], muster=0, name='riemen'))
    st.append(O.roehre(k, B, d * .150, d * .185, [(0, .012, 0, .036), (1, .014, 0, .038)], 14, F, F['tusche2'], muster=0, name='bund'))
    st.append(O.roehre(k, O.Leib(np.zeros((3, 3)), np.array([[0, 1, 2]])), d * .165, d * .46, [(0, .010, 0, .046), (.10, .018, .003, .050), (.32, .024, .005, .054), (.55, .030, .005, .058), (.78, .032, .005, .062), (1, .036, .004, .066)], 9, F, F['papier'], F['rot'], name='aermel'))
    aermel = O.verschmelze('aermel', st, (0, 0, 0)); w = H.wurzel('ori_hand')
    for o in teile + [aermel]: O.eltern(o, w)
    print({o.name: len(o.data.polygons) for o in teile + [aermel]}, 'Ellbogen', ell.round(3))
    if '+glb' in a:
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in teile + [aermel, w]]; ziel_ = os.path.join(os.path.dirname(H.ZIEL), 'ori_hand.glb')
        bpy.ops.export_scene.gltf(filepath=ziel_, export_format='GLB', use_selection=True, export_yup=True, export_apply=False, export_animations=False, export_morph=True, export_morph_normal=True, export_materials='EXPORT', export_normals=True, export_texcoords=False); print(os.path.getsize(ziel_))
    if '+bild' in a:
        import helden_bild as BI
        from held_studio import studio, foto
        BI.stoffe_fuer_bild(); studio('b9aab0', (1, .82, .62), (.75, .8, 1), kraft=.62, umgebung=.6); w.location.z = 1.2
        for h in HALTUNG:
            for o in teile:
                for kb in o.data.shape_keys.key_blocks[1:]: kb.value = 1.0 if kb.name == h else 0
            foto('/tmp/ori/hand_%s.png' % h, (0, .06, 1.2), (-.9, -.35, 1.0) if h != 'x' else (0, 1, .3), 1.6, 130, (400, 400), 8)


if __name__ == '__main__': main()
