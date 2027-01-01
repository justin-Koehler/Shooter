"""Fernstufe der Heldenköpfe aus dem nahen Kopf, der schon in der GLB liegt; am nahen ändert sich nichts. Beliebig oft aufrufbar.

Aufruf: python3 kopf_fern.py [helden.glb]      danach npm run bauen
Legt in modelle/helden.glb die Knoten "kopffern" (an "offen") und "schopffern" (an "schopf") an. Nach jedem Lauf von kopf_funke_spiel.py erneut starten.
Chalk und Ori bekommen ihre Fernstufe aus den eigenen Rezepten (kopf_chalk_spiel.py, kopf_ori_spiel.py).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kopf_spiel import *
from kopf_ori_spiel import roh, inseln_

GLB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'modelle', 'helden.glb')
HAUT, MUND, HAAR = 2400, 90, 1700                                            # Dreiecke
WIMPERN = [*range(0, 52, 4), 51]                                             # Reihen von 52, die der ferne Strich behält


def lies(g, knoten):
    """Netz eines Knotens als {'V', 'N', 'uv', 'ao', 'T', 'glatt': Verschiebung oder None} und sein Werkstoff."""
    k = g.j['nodes'][g.knoten(knoten)]; p = g.j['meshes'][k['mesh']]['primitives'][0]; a = p['attributes']; z = dict(V=g.lies(a['POSITION']), N=g.lies(a['NORMAL']), uv=g.lies(a['TEXCOORD_0']), ao=roh(g, a['COLOR_0'], 4)[:, 0] / 255, T=roh(g, p['indices']).reshape(-1, 3).astype(int))
    z['glatt'] = g.lies(p['targets'][k['extras']['kopf']['formen'].index('glatt')]['POSITION']) if p.get('targets') else None; return z, p['material']


def teil(z, m):
    u, T = np.unique(z['T'][m], return_inverse=True); return {k: v[u] for k, v in z.items() if k != 'T' and v is not None} | dict(T=T.reshape(-1, 3))


def grob(z, ziel):
    """Auf etwa ziel Dreiecke verkleinern. Punkte mit gleichem Ort vorher verschweißen, sonst reißt das Netz an den Nähten der Textur auf."""
    V, nr = np.unique(np.round(z['V'], 6), axis=0, return_inverse=True); T = nr.ravel()[z['T']]; gut = (T != np.roll(T, 1, 1)).all(1); T, U = T[gut], z['uv'][z['T'][gut]]
    me = bpy.data.meshes.new('f'); me.from_pydata((V * 100).tolist(), [], T.tolist()); me.uv_layers.new(name='u').data.foreach_set('uv', U.ravel()); o = bpy.data.objects.new('f', me); bpy.context.scene.collection.objects.link(o)
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, ziel / len(T)); d.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    P = np.array([v.co[:] for v in e.vertices]) / 100; L = np.array([t.loops[:] for t in e.loop_triangles]); i = np.array([l.vertex_index for l in e.loops]); u = np.zeros(len(i) * 2); e.uv_layers[0].data.foreach_get('uv', u)
    key, inv = np.unique(np.c_[i, np.round(u.reshape(-1, 2), 5)], axis=0, return_inverse=True); v = P[key[:, 0].astype(int)]; q, j = cKDTree(z['V']).query(v, k=3); w = 1 / (q + 1e-5); w /= w.sum(1, keepdims=True); bpy.data.objects.remove(o)
    misch = lambda a: np.einsum('ij,ij...->i...', w, a[j]); return dict(V=v, N=norm(misch(z['N'])), uv=key[:, 1:], ao=misch(z['ao']), T=inv.ravel()[L]) | ({'glatt': misch(z['glatt'])} if 'glatt' in z else {})


def zusammen(L):
    o = np.cumsum([0] + [len(t['V']) for t in L]); return {k: np.concatenate([t[k] for t in L]) for k in L[0] if k != 'T'} | dict(T=np.concatenate([t['T'] + a for t, a in zip(L, o)]))


def wimpern(z):
    """Jede vierte Reihe des Strichs, beide Seiten."""
    r = np.array(WIMPERN); i = (r[:, None] * 3 + np.arange(3)); u = i.ravel(); n = np.arange(len(u)).reshape(-1, 3); a, b, c, d = n[:-1, :-1].ravel(), n[1:, :-1].ravel(), n[1:, 1:].ravel(), n[:-1, 1:].ravel(); T = np.r_[np.c_[a, b, c], np.c_[a, c, d]]; return {k: v[u] for k, v in z.items() if k != 'T'} | dict(T=np.r_[T, T[:, ::-1]])


if __name__ == '__main__':
    ziel = sys.argv[1] if len(sys.argv) > 1 else GLB; bpy.ops.wm.read_factory_settings(use_empty=True); g = Glb(ziel); z, stoff = lies(g, 'offen'); c = inseln_(z['V'], z['T'])[z['T'][:, 0]]; n = np.bincount(c)
    groesste = np.argsort(-n)[:2]; strich = [i for i in np.where(n == 408)[0]]; assert len(strich) == 2, 'zwei Wimpernstriche erwartet'
    kopf_ = zusammen([grob(teil(z, c == groesste[0]), HAUT), grob(teil(z, c == groesste[1]), MUND)] + [wimpern(teil(z, c == i)) for i in strich])     # Zähne, Zunge, Tränenlinie sieht man von weitem nicht
    haar, hstoff = lies(g, 'schopf'); haar = grob({k: v for k, v in haar.items() if v is not None}, HAAR)
    for name, an, q, st in (('kopffern', 'offen', kopf_, stoff), ('schopffern', 'schopf', haar, hstoff)):
        f4 = lambda a: a.astype('<f4'); ao = np.repeat(np.round(q['ao'] * 255).astype('u1')[:, None], 4, 1); ao[:, 3] = 255
        p = {'attributes': {'POSITION': g.feld(f4(q['V']), 'VEC3'), 'NORMAL': g.feld(f4(q['N']), 'VEC3'), 'TEXCOORD_0': g.feld(f4(q['uv']), 'VEC2'), 'COLOR_0': g.feld(ao, 'VEC4', 5121, True)}, 'indices': g.feld(q['T'].ravel().astype('<u4'), 'SCALAR', 5125), 'material': st}
        if 'glatt' in q: p['targets'] = [{'POSITION': g.feld(f4(q['glatt']), 'VEC3'), 'NORMAL': g.feld(f4(0 * q['glatt']), 'VEC3')}]          # unter Helm und Maske liegt der Bart an
        g.j['meshes'].append({'name': name, 'primitives': [p]}); i = g.knoten(name)
        if i is None: i = len(g.j['nodes']); g.j['nodes'].append({}); g.j['nodes'][g.knoten(an)].setdefault('children', []).append(i)
        g.j['nodes'][i] = {'name': name, 'mesh': len(g.j['meshes']) - 1}; print(name, len(q['T']), 'Dreiecke')
    g.schreibe(ziel)
