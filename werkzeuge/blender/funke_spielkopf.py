"""Funkes bemalter Kopf fürs Spiel: vereinfachen, Farben auf ein Texturblatt übertragen, in modelle/helden.glb einsetzen.

Aufruf: python3 funke_spielkopf.py teile.npz [ziel.glb]   (teile.npz aus funke_neu_kopf.py; nach helden.py und glb_klein.py)
Danach hat der Knoten "kopf" zwei Kinder: "einsatz" (Helm und Maske) und "offen" (der bemalte Kopf, mit Kind "schopf" = Deckhaar).
"""
import io, json, os, struct, sys
import numpy as np
import bpy
import xatlas
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
HIER = os.path.dirname(os.path.abspath(__file__)); GLB = os.path.join(HIER, '..', '..', 'modelle', 'helden.glb')
quelle, ziel = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else GLB
GR, GUETE = 1024, 88
E = np.load(quelle); namen = sorted({k.split('|')[0] for k in E.files})
ZIEL = dict(haut=6000, kappe=900, braue=420, bart=1600, h=330, s=110, auge=240); ART = dict(haut='haut', braue='haar', haar='haar', auge='auge')
norm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def normalen(q, T):
    g = np.cross(q[T[:, 1]] - q[T[:, 0]], q[T[:, 2]] - q[T[:, 0]])
    return norm(sum(np.stack([np.bincount(T[:, a], g[:, b], len(q)) for b in range(3)], 1) for a in range(3)))


def weniger(v, t, n):
    me = bpy.data.meshes.new('x'); me.from_pydata(v.tolist(), [], t.tolist()); me.update(); o = bpy.data.objects.new('x', me); bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, n / len(t)); m.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    a = np.array([q.co[:] for q in e.vertices]); b = np.array([q.vertices[:] for q in e.loop_triangles]); bpy.data.objects.remove(o); return a, b


# ---- vereinfachen
bpy.ops.wm.read_factory_settings(use_empty=True); teile = []; kv, kt = E['kappe|v'], E['kappe|t']; kk, kn = cKDTree(kv), normalen(kv, kt)
for n in namen:
    mat = str(E[n + '|m'])
    if mat not in ART: continue                                     # Kragen, Jacke und Hemd hat der Körper schon
    v, t, c = E[n + '|v'], E[n + '|t'], E[n + '|c']; N = normalen(v, t); vt = t
    if n == 'haut':                                                 # unter der Haarkappe und tief im Kragen sieht man nichts
        d, i = kk.query(v); unter = ((v - kv[i]) * kn[i]).sum(1) < -.10; vt = t[~(unter[t].all(1) & (d[t] < 1.2).all(1)) & (v[t][:, :, 2].max(1) > -17)]
    if n.startswith('auge'): vt = t[(v[t][:, :, 1].mean(1) < v[:, 1].mean() - .3)]
    z = ZIEL.get(n) or ZIEL[n.rstrip('-0123456789')]; u, inv = np.unique(vt, return_inverse=True); a, b = weniger(v[u], inv.reshape(-1, 3), z)
    k = cKDTree(v); _, i = k.query(a, k=4); an = norm(N[i].mean(1)); g = np.cross(a[b[:, 1]] - a[b[:, 0]], a[b[:, 2]] - a[b[:, 0]])
    if (g * an[b].mean(1)).sum() < 0: b = b[:, ::-1]
    teile.append(dict(n=n, art=ART[mat], v=a, t=b, N=an, k=k, c=c)); print('%-12s %7d -> %5d' % (n, len(t), len(b)))
print('Dreiecke', sum(len(q['t']) for q in teile))
# ---- Texturblatt
at = xatlas.Atlas()
for q in teile: at.add_mesh(q['v'].astype('f4') * (1.35 if q['art'] == 'auge' else .7 if q['n'] == 'kappe' else 1), q['t'].astype('u4'), q['N'].astype('f4'))
po = xatlas.PackOptions(); po.resolution = GR; po.padding = 3; po.bruteForce = False; at.generate(pack_options=po); W, H = at.width, at.height; print('Blatt', W, H, 'Seiten', at.atlas_count)
bild = np.zeros((GR, GR, 3)); da = np.zeros((GR, GR), bool)
for i, q in enumerate(teile):
    vm, ti, uv = at.get_mesh(i); ti = ti.astype(int); e1, e2 = uv[ti[:, 1]] - uv[ti[:, 0]], uv[ti[:, 2]] - uv[ti[:, 0]]; ti = ti[np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]) > 1e-9]; u, ti = np.unique(ti, return_inverse=True); ti = ti.reshape(-1, 3); vm, uv = vm[u], uv[u];   # Dreiecke ohne Platz im Blatt fallen weg
    q['uv'], q['vm'], q['ti'] = uv, vm, ti; P, F_ = uv * GR, q['v'][vm]; ort, wo = [], []
    for f in ti:
        a, b, c = P[f]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int); X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); X, Y = X.ravel(), Y.ravel()
        de = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(de) < 1e-9: continue
        w0 = ((b[1] - c[1]) * (X + .5 - c[0]) + (c[0] - b[0]) * (Y + .5 - c[1])) / de; w1 = ((c[1] - a[1]) * (X + .5 - c[0]) + (a[0] - c[0]) * (Y + .5 - c[1])) / de; w = np.stack([w0, w1, 1 - w0 - w1], 1); g = (w > -.02).all(1) & (X >= 0) & (Y >= 0) & (X < GR) & (Y < GR)
        ort.append(w[g] @ F_[f]); wo.append(np.c_[Y[g], X[g]])
    ort, wo = np.concatenate(ort), np.concatenate(wo); d, j = q['k'].query(ort, k=3); g = 1 / (d + .01); bild[wo[:, 0], wo[:, 1]] = (q['c'][j] * g[..., None]).sum(1) / g.sum(1)[:, None]; da[wo[:, 0], wo[:, 1]] = True
_, (iy, ix) = distance_transform_edt(~da, return_indices=True); bild = bild[iy, ix]; puffer = io.BytesIO(); Image.fromarray((np.clip(bild, 0, 1) * 255).astype('u1')).save(puffer, 'JPEG', quality=GUETE, subsampling=1); print('Bild', len(puffer.getvalue()), 'gefüllt %.2f' % da.mean())
# ---- in die GLB
d = open(GLB, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j, bn = json.loads(d[20:20 + n]), bytearray(d[28 + n:]); K = {q.get('name'): i for i, q in enumerate(j['nodes'])}
assert 'offen' not in K, 'schon eingesetzt, erst die alte helden.glb zurückholen'


def lies(a):
    a = j['accessors'][a]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s_ = v.get('byteStride', 12); return np.stack([np.frombuffer(bn, '<f4', 3, o + i * s_) for i in range(a['count'])]).astype(float)


kopf = j['nodes'][K['kopf']]; alt = {j['materials'][p['material']]['name'].split('_')[0]: lies(p['attributes']['POSITION']) for p in j['meshes'][kopf['mesh']]['primitives']}
au = alt['auge']; mi = np.median(au[:, 0]); L_, R_ = [au[s].mean(0) for s in (au[:, 0] > au[:, 0].mean(), au[:, 0] <= au[:, 0].mean())]; m = (L_ + R_) / 2; print('alte Augen', L_, R_)
j['meshes'][kopf['mesh']]['primitives'] = [p for p in j['meshes'][kopf['mesh']]['primitives'] if not j['materials'][p['material']]['name'].startswith('auge')]   # alte Augen
G = json.loads(os.environ.get('LAGE', '{}')); s = G.get('s', .0101); sys.path.insert(0, HIER); import math
def dreh(gier, nick, roll):
    a, b, c = map(math.radians, (gier, nick, roll)); Y = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]]); X = np.array([[1, 0, 0], [0, math.cos(b), -math.sin(b)], [0, math.sin(b), math.cos(b)]]); Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]]); return Y @ X @ Z
quer = norm(L_ - R_); D = dreh(G.get('gier', math.degrees(math.atan2(-quer[2], quer[0]))), G.get('nick', 4), G.get('roll', math.degrees(math.asin(quer[1])))); print('Lage', G, 'quer', quer)
welt = lambda p: (np.c_[p[:, 0], p[:, 2], -p[:, 1]] * s) @ D.T; auge = welt(np.array([[0, -1.0, -.42]]))[0]; sch = m - auge + np.array(G.get('schub', [0, .017, .0045]))
def anhang(b):
    while len(bn) % 4: bn.append(0)
    j['bufferViews'].append({'buffer': 0, 'byteOffset': len(bn), 'byteLength': len(b)}); bn.extend(b); return len(j['bufferViews']) - 1
def acc(a, typ, ct):
    q = {'bufferView': anhang(a.tobytes()), 'componentType': ct, 'count': len(a), 'type': typ}
    if typ == 'VEC3': q['min'], q['max'] = a.min(0).tolist(), a.max(0).tolist()
    j['accessors'].append(q); return len(j['accessors']) - 1
j['images'].append({'name': 'funke_offen', 'mimeType': 'image/jpeg', 'bufferView': anhang(puffer.getvalue())}); j['textures'].append({'source': len(j['images']) - 1, **({'sampler': 0} if j.get('samplers') else {})}); tex = len(j['textures']) - 1; prim, schopf = [], []                 # Schopf = Deckhaar, unter dem Helm ausgeblendet
for art, rau, oben in (('haut', .72, False), ('haar', .72, False), ('auge', .15, False), ('haar', .72, True)):
    V, NN, UV, T, o = [], [], [], [], 0
    for q in teile:
        if q['art'] != art or (q['n'].rstrip('0123456789') in ('h', 's')) != oben: continue
        V.append(welt(q['v'][q['vm']]) + sch); N = q['N'][q['vm']]; NN.append(np.c_[N[:, 0], N[:, 2], -N[:, 1]] @ D.T); UV.append(q['uv']); T.append(q['ti'].astype(int) + o); o += len(q['vm'])
    j['materials'].append({'name': art + '_fffffb', 'pbrMetallicRoughness': {'baseColorTexture': {'index': tex}, 'metallicFactor': 0, 'roughnessFactor': rau}})
    (schopf if oben else prim).append({'attributes': {'POSITION': acc(np.concatenate(V).astype('<f4'), 'VEC3', 5126), 'NORMAL': acc(np.concatenate(NN).astype('<f4'), 'VEC3', 5126), 'TEXCOORD_0': acc(np.concatenate(UV).astype('<f4'), 'VEC2', 5126)}, 'indices': acc(np.concatenate(T).ravel().astype('<u4'), 'SCALAR', 5125), 'material': len(j['materials']) - 1})
for n_, p_ in (('offen', prim), ('schopf', schopf)): j['meshes'].append({'name': n_, 'primitives': p_})
N0 = len(j['nodes']); j['nodes'] += [{'name': 'einsatz', 'mesh': kopf.pop('mesh'), 'children': kopf['children']}, {'name': 'offen', 'mesh': len(j['meshes']) - 2, 'children': [N0 + 2]}, {'name': 'schopf', 'mesh': len(j['meshes']) - 1}]; kopf['children'] = [N0, N0 + 1]
while len(bn) % 4: bn.append(0)
j['buffers'][0]['byteLength'] = len(bn); J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
open(ziel, 'wb').write(struct.pack('<4sIIII', b'glTF', 2, 28 + len(J) + len(bn), len(J), 0x4E4F534A) + J + struct.pack('<II', len(bn), 0x004E4942) + bytes(bn)); print('geschrieben', ziel, os.path.getsize(ziel))
