"""Die gemalten Köpfe der Story-Personen fürs Spiel: vereinfachen, Farben auf je ein Texturblatt, nach modelle/koepfe.glb.

Aufruf (nach leute.py und feuerwehr.py): python3 person_spielkopf.py [name ...]
Die Köpfe kommen aus person_<name>.py. Jeder Knoten liegt im Koordinatensystem des Knotens "kopf" seines Körpers, Augen
auf Augen; quelle/koepfe.js tauscht im Spiel nur den Inhalt. Kragen und Jacke hat der Körper schon, sie bleiben weg.
Vereinfachen und Backen wie in funke_spielkopf.py.
"""
import io, json, os, re, runpy, struct, sys, tempfile
import numpy as np
import bpy
import xatlas
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
HIER = os.path.dirname(os.path.abspath(__file__)); MODELLE = os.path.join(HIER, '..', '..', 'modelle'); sys.path.insert(0, HIER)
import stil_figur, person_teile
stil_figur.zeige = person_teile.zeige = person_teile.bilder = lambda *a, **k: None    # nur die Teile, keine Bilder

# Name -> (Körper, Knoten darin, Material der alten Augen)
KOERPER = dict(levin=('leute', 'buerger_a', 'glanz_f4eee6'), nora=('leute', 'buerger_b', 'glanz_f4eee6'), aydin=('leute', 'buerger_d', 'glanz_f4eee6'),
               mara=('leute', 'buerger_e', 'glanz_f4eee6'), ben=('leute', 'buerger_a', 'glanz_f4eee6'), oskar=('leute', 'techniker', 'glanz_f4eee6'),
               ruiz=('feuerwehr', 'ruiz', 'auge_'), alvarez=('leute', 'buerger_d', 'glanz_f4eee6'),
               **{'buerger_' + c: ('leute', 'buerger_' + c, 'glanz_f4eee6') for c in 'abcdef'},
               gala_holm=('gala', 'gala_holm', 'glanz_f4eee6'), gala_teo=('gala', 'gala_teo', 'glanz_f4eee6'), gala_vale=('gala', 'gala_vale', 'glanz_f4eee6'))   # die Straße (person_buerger.py)
# cm -> m und wie weit die Augen über den alten liegen: etwas größer als echt, wie die Comic-Körper, das Kinn über dem Kragen
MASS = dict(alvarez=(.0118, .03), levin=(.0128, .03), nora=(.0130, .03), aydin=(.0122, .03), mara=(.0128, .03), ben=(.0130, .035), oskar=(.0124, .025), ruiz=(.0132, .005),
            buerger_a=(.0128, .03), buerger_b=(.0124, .03), buerger_c=(.0132, .03), buerger_d=(.0122, .03), buerger_e=(.0124, .03), buerger_f=(.0128, .03),
            gala_holm=(.0122, .03), gala_teo=(.0128, .03), gala_vale=(.0130, .03))
KLEIDUNG = re.compile(r'(kragen|jacke|bluse|rolli|revers|mantel|hemd|pulli|traeger|overall|latz|abz|neun|gurt)')
GR, GUETE = 768, 86
norm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def normalen(q, T):
    g = np.cross(q[T[:, 1]] - q[T[:, 0]], q[T[:, 2]] - q[T[:, 0]])
    return norm(sum(np.stack([np.bincount(T[:, a], g[:, b], len(q)) for b in range(3)], 1) for a in range(3)))


def weniger(v, t, n):
    me = bpy.data.meshes.new('x'); me.from_pydata(v.tolist(), [], t.tolist()); me.update(); o = bpy.data.objects.new('x', me); bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, n / len(t)); m.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    a = np.array([q.co[:] for q in e.vertices]); b = np.array([q.vertices[:] for q in e.loop_triangles]); bpy.data.objects.remove(o); return a, b


def alt(datei, figur, augen):
    """Augenmitte und Kopfbreite des bisherigen Kopfs, im Koordinatensystem seines Knotens."""
    d = open(os.path.join(MODELLE, datei + '.glb'), 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j, bn = json.loads(d[20:20 + n]), d[28 + n:]; N = j['nodes']

    def lies(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        typ = {5126: ('<f4', 1), 5122: ('<i2', 32767), 5120: ('i1', 127), 5123: ('<u2', 65535)}[a['componentType']]; s = v.get('byteStride') or 3 * np.dtype(typ[0]).itemsize
        p = np.stack([np.frombuffer(bn, typ[0], 3, o + k * s) for k in range(a['count'])]).astype(float)
        return p / typ[1] if a.get('normalized') else p

    def suche(i, name):
        if N[i].get('name') == name: return i
        for c in N[i].get('children', []):
            f = suche(c, name)
            if f is not None: return f
    wurzel = next(i for i, q in enumerate(N) if q.get('name') == figur and q.get('children')); k = N[suche(wurzel, 'kopf')]
    P = {}
    for p in j['meshes'][k['mesh']]['primitives']:
        P.setdefault(j['materials'][p['material']]['name'], []).append(lies(p['attributes']['POSITION']) * k.get('scale', [1, 1, 1]))
    auge = np.concatenate([q for m, l in P.items() if m.startswith(augen) for q in l]); haut = np.concatenate([q for m, l in P.items() if m.startswith('haut') for q in l])
    mitte = (auge.max(0) + auge.min(0)) / 2; return mitte, np.ptp(haut[np.abs(haut[:, 1] - mitte[1]) < .02][:, 0])


def teile_von(name):
    sys.argv = ['x', tempfile.mkdtemp(), name]
    return runpy.run_path(os.path.join(HIER, 'person_%s.py' % ('buerger' if name == 'alvarez' or name.startswith('gala_') else name.split('_')[0])))['teile']


def ziel(n, art, anteil):
    fest = dict(haut=2400, kappe=500, bart=350, schnurrbart=300, helm=600, krempe=300, schild=150)
    if n in fest: return fest[n]
    if n.startswith(('auge', 'braue')): return 160
    if art == 'haar': return max(40, int(1800 * anteil))
    return 150


def kopf(name):
    menge = name.startswith(('buerger', 'gala')); GR = 512 if menge else globals()['GR']
    E = teile_von(name); bpy.ops.wm.read_factory_settings(use_empty=True)
    E = {n: q for n, q in E.items() if not (q[3] == 'stoff' and KLEIDUNG.match(n))}
    kurz = lambda n: n in ('haut', 'kappe', 'bart', 'schnurrbart') or n.startswith(('auge', 'braue'))
    haare = sum(len(q[1]) for n, q in E.items() if q[3] in ('haar', 'braue') and not kurz(n)); teile = []
    augen = np.concatenate([q[0] for n, q in E.items() if re.match(r'auge-?1$', n)]); mitte = (augen.max(0) + augen.min(0)) / 2
    for n, (v, t, c, mat) in E.items():
        art = dict(braue='haar').get(mat, mat); N = normalen(v, t); vt = t
        if n == 'haut': vt = t[v[t][:, :, 2].max(1) > mitte[2] - 17]                       # tief im Kragen sieht man nichts
        if re.match(r'auge-?1$', n): vt = t[v[t][:, :, 1].mean(1) < v[:, 1].mean() - .3]   # nur die vordere Hälfte der Augen
        u, inv = np.unique(vt, return_inverse=True); a, b = weniger(v[u], inv.reshape(-1, 3), max(40, int(ziel(n, art, len(t) / max(haare, 1)) * (.6 if menge else 1))))
        k = cKDTree(v); _, i = k.query(a, k=4); an = norm(N[i].mean(1)); g = np.cross(a[b[:, 1]] - a[b[:, 0]], a[b[:, 2]] - a[b[:, 0]])
        if (g * an[b].mean(1)).sum() < 0: b = b[:, ::-1]
        teile.append(dict(n=n, art=art, v=a, t=b, N=an, k=k, c=c))
    # Texturblatt
    at = xatlas.Atlas()
    for q in teile: at.add_mesh(q['v'].astype('f4') * (1.35 if q['n'].startswith('auge') else .7 if q['n'] == 'kappe' else 1), q['t'].astype('u4'), q['N'].astype('f4'))
    po = xatlas.PackOptions(); po.resolution = GR; po.padding = 3; po.bruteForce = False; at.generate(pack_options=po)
    bild = np.zeros((GR, GR, 3)); da = np.zeros((GR, GR), bool)
    for i, q in enumerate(teile):
        vm, ti, uv = at.get_mesh(i); ti = ti.astype(int); e1, e2 = uv[ti[:, 1]] - uv[ti[:, 0]], uv[ti[:, 2]] - uv[ti[:, 0]]
        ti = ti[np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]) > 1e-9]; u, ti = np.unique(ti, return_inverse=True); ti = ti.reshape(-1, 3); vm, uv = vm[u], uv[u]   # Dreiecke ohne Platz fallen weg
        q['uv'], q['vm'], q['ti'] = uv, vm, ti; P, F_ = uv * GR, q['v'][vm]; ort, wo = [], []
        for f in ti:
            a, b, c = P[f]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int); X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); X, Y = X.ravel(), Y.ravel()
            de = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(de) < 1e-9: continue
            w0 = ((b[1] - c[1]) * (X + .5 - c[0]) + (c[0] - b[0]) * (Y + .5 - c[1])) / de; w1 = ((c[1] - a[1]) * (X + .5 - c[0]) + (a[0] - c[0]) * (Y + .5 - c[1])) / de; w = np.stack([w0, w1, 1 - w0 - w1], 1); g = (w > -.02).all(1) & (X >= 0) & (Y >= 0) & (X < GR) & (Y < GR)
            ort.append(w[g] @ F_[f]); wo.append(np.c_[Y[g], X[g]])
        ort, wo = np.concatenate(ort), np.concatenate(wo); d, j = q['k'].query(ort, k=3); g = 1 / (d + .01); bild[wo[:, 0], wo[:, 1]] = (q['c'][j] * g[..., None]).sum(1) / g.sum(1)[:, None]; da[wo[:, 0], wo[:, 1]] = True
    _, (iy, ix) = distance_transform_edt(~da, return_indices=True); puffer = io.BytesIO()
    Image.fromarray((np.clip(bild[iy, ix], 0, 1) * 255).astype('u1')).save(puffer, 'JPEG', quality=GUETE, subsampling=1)
    # Augen auf Augen, Breite wie der alte Kopf; Blick nach -z wie die Körper
    datei, figur, au = KOERPER[name]; ort, breit = alt(datei, figur, au); m, heben = MASS[name]; ort = ort + [0, heben, 0]
    dreh = lambda p: np.c_[-p[:, 0], p[:, 2], p[:, 1]]
    for q in teile: q['welt'] = dreh(q['v'] - mitte) * m + ort; q['n3'] = dreh(q['N'])
    print('%-6s Dreiecke %5d  Bild %6d B  Maß %.4f (alter Kopf %.3f m breit)' % (name, sum(len(q['ti']) for q in teile), len(puffer.getvalue()), m, breit))
    return teile, puffer.getvalue()


bn = bytearray(); j = dict(asset={'version': '2.0'}, scene=0, scenes=[{'nodes': []}], nodes=[], meshes=[], materials=[], textures=[], images=[], samplers=[{}], accessors=[], bufferViews=[])


def anhang(b):
    while len(bn) % 4: bn.append(0)
    j['bufferViews'].append({'buffer': 0, 'byteOffset': len(bn), 'byteLength': len(b)}); bn.extend(b); return len(j['bufferViews']) - 1


def acc(a, typ, ct):
    q = {'bufferView': anhang(a.tobytes()), 'componentType': ct, 'count': len(a), 'type': typ}
    if typ == 'VEC3': q['min'], q['max'] = a.min(0).tolist(), a.max(0).tolist()
    j['accessors'].append(q); return len(j['accessors']) - 1


for name in sys.argv[1:] or list(KOERPER):
    teile, jpg = kopf(name)
    j['images'].append({'name': name, 'mimeType': 'image/jpeg', 'bufferView': anhang(jpg)}); j['textures'].append({'source': len(j['images']) - 1, 'sampler': 0}); prim = []
    for art, rau in (('haut', .72), ('haar', .72), ('stoff', .7), ('auge', .2)):
        V, NN, UV, T, o = [], [], [], [], 0
        for q in teile:
            if q['art'] != art: continue
            V.append(q['welt'][q['vm']]); NN.append(q['n3'][q['vm']]); UV.append(q['uv']); T.append(q['ti'].astype(int) + o); o += len(q['vm'])
        if not V: continue
        j['materials'].append({'name': art + '_fffffb', 'pbrMetallicRoughness': {'baseColorTexture': {'index': len(j['textures']) - 1}, 'metallicFactor': 0, 'roughnessFactor': rau}})
        prim.append({'attributes': {'POSITION': acc(np.concatenate(V).astype('<f4'), 'VEC3', 5126), 'NORMAL': acc(np.concatenate(NN).astype('<f4'), 'VEC3', 5126), 'TEXCOORD_0': acc(np.concatenate(UV).astype('<f4'), 'VEC2', 5126)},
                     'indices': acc(np.concatenate(T).ravel().astype('<u4'), 'SCALAR', 5125), 'material': len(j['materials']) - 1})
    j['meshes'].append({'name': name, 'primitives': prim}); j['nodes'].append({'name': name, 'mesh': len(j['meshes']) - 1}); j['scenes'][0]['nodes'].append(len(j['nodes']) - 1)
while len(bn) % 4: bn.append(0)
j['buffers'] = [{'byteLength': len(bn)}]; J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
ZIEL = os.path.join(MODELLE, 'koepfe.glb')
open(ZIEL, 'wb').write(struct.pack('<4sIIII', b'glTF', 2, 28 + len(J) + len(bn), len(J), 0x4E4F534A) + J + struct.pack('<II', len(bn), 0x004E4942) + bytes(bn)); print('geschrieben', ZIEL, os.path.getsize(ZIEL))
