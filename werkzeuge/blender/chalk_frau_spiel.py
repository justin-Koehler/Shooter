"""Chalk als Frau ins Spiel: Körper (chalk_frau.py, ohne t_kopf) als Skelettfigur bauen, gemalten Kopf vereinfachen und einsetzen.

    KOERPER_DATEN=<anny/data/mpfb2> SCHMIER=/tmp/frau python3 chalk_frau_spiel.py kopf.npz [ziel.glb]
Vorher: chalk_frau.py koerper hose hemd jacke kleid kram kopf, t_kopf.pkl leeren, hoerer/kabel aus t_kram.pkl nehmen, backen, malen.
Pakete: skimage, scipy, xatlas, anny (mit bpy 5.3 gebaut, das Ergebnis war bis aufs Bild gleich).

Nur den Kopf tauschen (Körper, Skelett und Texturen bleiben, keine Vorarbeit nötig):

    python3 chalk_frau_spiel.py kopf.npz --nur-kopf [ziel.glb]
"""
import io, json, os, pickle, struct, sys, types
import numpy as np
import bpy
import xatlas
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
import held_chalk as H, held_skelett as K
from chalk_frau_mimik import forme

NUR_KOPF = '--nur-kopf' in sys.argv; argv = [a for a in sys.argv[1:] if a != '--nur-kopf']
E = np.load(argv[0]); ZIEL_GLB = argv[1] if len(argv) > 1 else os.path.join(HIER, '..', '..', 'modelle', 'chalk.glb'); ROH = ZIEL_GLB if NUR_KOPF else H.S + 'chalk.glb'
MASS, VOR, AUGE = .0108, -.050, 1.650                 # wie chalk_frau_bild.py
GR = 1024
FORMEN = ('blinzeln', 'grinsen', 'kampfgrinsen', 'lachen', 'ueberrascht', 'schmerz', 'konzentriert', 'stolz', 'laecheln', 'staunen')
norm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
stufe = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
welt = lambda v: v * MASS + [0, -4 * MASS + VOR, AUGE]          # Kopf-cm -> Meter, Blender-Achsen


def normalen(q, T):
    g = np.cross(q[T[:, 1]] - q[T[:, 0]], q[T[:, 2]] - q[T[:, 0]])
    return norm(sum(np.stack([np.bincount(T[:, a], g[:, b], len(q)) for b in range(3)], 1) for a in range(3)))


if not NUR_KOPF:
    # ---- Körper mit Skelett. held_skelett verlangt ein Teil "gesicht"; die Mimik sitzt im neuen Kopf, deshalb ein leeres
    t = H.teile('alle'); m = H.mass(); kr = pickle.load(open(H.S + 'kram.pkl', 'rb'))
    t.append(types.SimpleNamespace(name='gesicht', knochen='kopf', formen={}, leicht=(np.zeros((1, 3)),), P=np.zeros((1, 3))))
    auge = {s: welt(E['auge%d|v' % g].mean(0)) for s, g in (('l', 1), ('r', -1))}
    locke = welt(np.array([7.0, 0, 0.]))
    K.baue(H.S, ROH, t, m, dict(rucksack=('brust', kr['rucksack']), waffe=('hand_r', kr['waffe']), stand=('waffe', kr['stand']), duese=('waffe', kr['duese']), locke=('kopf', locke), auge_l=('kopf', auge['l']), auge_r=('kopf', auge['r'])), .16)
    bpy.ops.wm.open_mainfile(filepath=H.S + 'figur.blend'); co = np.zeros(len(bpy.data.objects['figur'].data.vertices) * 3); bpy.data.objects['figur'].data.vertices.foreach_get('co', co); boden = co.reshape(-1, 3)[:, 2].min()

# ---- Kopf vereinfachen
BUDGET = dict(haut=(6500, 900), kappe=(1100, 300), locke=(260, 70), dutt=(150, 40), braue=(160, 40), wimper=(40, 0), zahn=(24, 0), zunge=(60, 0), auge=(260, 60), creole=(100, 30), band=(200, 60), ph_schale=(1100, 160), ph_deckel=(700, 120), ph_polster=(500, 80), ph_=(280, 60))


def weniger(v, t, n):
    me = bpy.data.meshes.new('x'); me.from_pydata(v.tolist(), [], t.tolist()); me.update(); o = bpy.data.objects.new('x', me); bpy.context.scene.collection.objects.link(o)
    md = o.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, n / len(t)); md.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    a = np.array([q.co[:] for q in e.vertices]); b = np.array([q.vertices[:] for q in e.loop_triangles]); bpy.data.objects.remove(o); return a, b


bpy.ops.wm.read_factory_settings(use_empty=True)
namen = sorted({k.split('|')[0] for k in E.files}); kv, kt = E['kappe|v'].astype(float), E['kappe|t']; kk, kn = cKDTree(kv), normalen(kv, kt)


def ruhig(v, t, runden=4):
    """Punktnormalen des vereinfachten Netzes, über die Nachbarn geglättet."""
    N = normalen(v, t); e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]])
    for _ in range(runden):
        S = N.copy(); np.add.at(S, e[:, 0], N[e[:, 1]]); N = norm(S)
    return N


def teile(stufe_):
    aus = []
    for n in namen:
        art = next(k for k in BUDGET if n.startswith(k)); ziel = BUDGET[art][stufe_]
        if not ziel or (stufe_ and n.startswith(('zahn', 'ph_schraube', 'ph_gelenk', 'ph_naht'))): continue
        v, t_, c = E[n + '|v'].astype(float), E[n + '|t'], E[n + '|c'].astype(float); N = normalen(v, t_); vt = t_
        if n == 'haut':                                                 # unter der Haarkappe und tief im Kragen sieht man nichts
            d, i = kk.query(v); unter = ((v - kv[i]) * kn[i]).sum(1) < -.12; vt = t_[~(unter[t_].all(1) & (d[t_] < 1.2).all(1)) & (v[t_][:, :, 2].max(1) > -18)]
        if n.startswith('auge'): vt = t_[v[t_][:, :, 1].mean(1) < v[:, 1].mean() + .3]
        u, inv = np.unique(vt, return_inverse=True); a, b = weniger(v[u], inv.reshape(-1, 3), ziel)
        k = cKDTree(v); _, i = k.query(a, k=4); an = norm(N[i].mean(1)); g = np.cross(a[b[:, 1]] - a[b[:, 0]], a[b[:, 2]] - a[b[:, 0]])
        if (g * an[b].mean(1)).sum() < 0: b = b[:, ::-1]
        if n == 'haut': an = ruhig(a, b)                                 # unter dem Spiellicht kippen sonst einzelne Flächen (Justin, 31.12.)
        aus.append(dict(n=n, v=a, t=b, N=an, k=k, c=c))
    return aus


def blatt(tl, gr):
    at = xatlas.Atlas()
    for q in tl: at.add_mesh(q['v'].astype('f4') * (1.6 if q['n'].startswith('auge') else 1.25 if q['n'] == 'haut' else .7), q['t'].astype('u4'), q['N'].astype('f4'))
    po = xatlas.PackOptions(); po.resolution = gr; po.padding = 2; po.bruteForce = False; at.generate(pack_options=po); assert at.atlas_count == 1
    bild = np.zeros((gr, gr, 3)); da = np.zeros((gr, gr), bool)
    for i, q in enumerate(tl):
        vm, ti, uv = at.get_mesh(i); ti = ti.astype(int); e1, e2 = uv[ti[:, 1]] - uv[ti[:, 0]], uv[ti[:, 2]] - uv[ti[:, 0]]; ti = ti[np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]) > 1e-9]; u, ti = np.unique(ti, return_inverse=True); ti = ti.reshape(-1, 3); vm, uv = vm[u], uv[u]
        q['uv'], q['vm'], q['ti'] = uv, vm, ti; P, F_ = uv * gr, q['v'][vm]; ort, wo = [], []
        for f in ti:
            a, b, c = P[f]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int); X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); X, Y = X.ravel(), Y.ravel()
            de = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(de) < 1e-9: continue
            w0 = ((b[1] - c[1]) * (X + .5 - c[0]) + (c[0] - b[0]) * (Y + .5 - c[1])) / de; w1 = ((c[1] - a[1]) * (X + .5 - c[0]) + (a[0] - c[0]) * (Y + .5 - c[1])) / de; w = np.stack([w0, w1, 1 - w0 - w1], 1); g = (w > -.02).all(1) & (X >= 0) & (Y >= 0) & (X < gr) & (Y < gr)
            ort.append(w[g] @ F_[f]); wo.append(np.c_[Y[g], X[g]])
        ort, wo = np.concatenate(ort), np.concatenate(wo); d, j_ = q['k'].query(ort, k=3); g = 1 / (d + .01); bild[wo[:, 0], wo[:, 1]] = (q['c'][j_] * g[..., None]).sum(1) / g.sum(1)[:, None]; da[wo[:, 0], wo[:, 1]] = True
    _, (iy, ix) = distance_transform_edt(~da, return_indices=True); bild = bild[iy, ix]; p = io.BytesIO(); Image.fromarray((np.clip(bild, 0, 1) * 255).astype('u1')).save(p, 'JPEG', quality=88, subsampling=1); return p.getvalue()


# ---- in die GLB
d = open(ROH, 'rb').read(); n_ = struct.unpack('<I', d[12:16])[0]; j, bn = json.loads(d[20:20 + n_]), bytearray(d[28 + n_:])
KN = {q.get('name'): i for i, q in enumerate(j['nodes'])}; gelenk = {j['nodes'][i]['name']: k for k, i in enumerate(j['skins'][0]['joints'])}


def anhang(b):
    while len(bn) % 4: bn.append(0)
    j['bufferViews'].append({'buffer': 0, 'byteOffset': len(bn), 'byteLength': len(b)}); bn.extend(b); return len(j['bufferViews']) - 1


def acc(a, typ, ct):
    q = {'bufferView': anhang(a.tobytes()), 'componentType': ct, 'count': len(a), 'type': typ}
    if typ == 'VEC3': q['min'], q['max'] = a.min(0).tolist(), a.max(0).tolist()
    j['accessors'].append(q); return len(j['accessors']) - 1


def welt_lage(i):
    """Ruhelage eines Knotens in der GLB."""
    p = np.zeros(3)
    while i is not None:
        n = j['nodes'][i]; assert 'rotation' not in n or np.allclose(n['rotation'], [0, 0, 0, 1], atol=1e-4), n.get('name')
        p += n.get('translation', (0, 0, 0)); i = next((k for k, q in enumerate(j['nodes']) if i in q.get('children', [])), None)
    return p


if NUR_KOPF:
    # alten Kopf abhängen; boden aus der Augenhöhe im Skelett (auge_l liegt auf der Augenmitte)
    ib = j['accessors'][j['skins'][0]['inverseBindMatrices']]; o = j['bufferViews'][ib['bufferView']].get('byteOffset', 0) + ib.get('byteOffset', 0)
    mats = np.frombuffer(bytes(bn), '<f4', ib['count'] * 16, o).reshape(-1, 4, 4)
    boden = welt(E['auge1|v'].mean(0))[2] - np.linalg.inv(mats[gelenk['auge_l']].T)[1, 3]; print('boden', round(float(boden), 4))
    weg = [KN['kopfnah'], KN['haarnah']]; meshes = {j['nodes'][i]['mesh'] for i in weg}; assert meshes == {len(j['meshes']) - 2, len(j['meshes']) - 1} and weg == [len(j['nodes']) - 2, len(j['nodes']) - 1]
    for q in j['nodes']:
        if 'children' in q: q['children'] = [c for c in q['children'] if c not in weg]
    del j['nodes'][-2:], j['meshes'][-2:]
    kopfm = next(i for i, m_ in enumerate(j['materials']) if m_['name'] == 'kopf_ffffff')
    for me in j['meshes']: me['primitives'] = [p for p in me['primitives'] if not j['materials'][p['material']]['name'] == 'kopf_ffffff']
    assert all(i >= kopfm for i, m_ in enumerate(j['materials']) if m_['name'] == 'kopf_ffffff')
    bild0 = j['textures'][j['materials'][kopfm]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']
    tex0 = j['materials'][kopfm]['pbrMetallicRoughness']['baseColorTexture']['index']
    del j['materials'][kopfm:], j['textures'][tex0:], j['images'][bild0:]


def aufraeumen():
    """Nicht mehr benutzte Accessoren und Puffer des alten Kopfs entfernen."""
    stellen = []
    for me in j['meshes']:
        for p in me['primitives']:
            stellen += [(p['attributes'], k) for k in p['attributes']] + [(p, 'indices')] + [(t, k) for t in p.get('targets', []) for k in t]
    stellen += [(sk, 'inverseBindMatrices') for sk in j['skins']]
    stellen += [(sp, k) for an in j.get('animations', []) for sp in an['samplers'] for k in ('input', 'output')]
    neu = {a: i for i, a in enumerate(sorted({d[k] for d, k in stellen}))}; j['accessors'] = [j['accessors'][a] for a in neu]
    for d, k in stellen: d[k] = neu[d[k]]
    halter = j['accessors'] + j['images']; bv = {v: i for i, v in enumerate(sorted({q['bufferView'] for q in halter}))}
    b2 = bytearray(); views = []
    for v in bv:
        q = dict(j['bufferViews'][v]); o = q.get('byteOffset', 0)
        while len(b2) % 4: b2.append(0)
        q['byteOffset'] = len(b2); b2.extend(bn[o:o + q['byteLength']]); views.append(q)
    for q in halter: q['bufferView'] = bv[q['bufferView']]
    j['bufferViews'] = views; bn[:] = b2


# Silhouette wie im Entwurfsbild: Schultern und Taille schmaler, Hüfte etwas breiter, Brust angedeutet (Positionen der GLB: x, Höhe, -y)
for me in ([] if NUR_KOPF else j['meshes']):      # beim Kopftausch ist der Körper schon geformt
    for p in me['primitives']:
        a = j['accessors'][p['attributes']['POSITION']]; bv = j['bufferViews'][a['bufferView']]; assert bv.get('byteStride', 12) == 12
        o = bv.get('byteOffset', 0) + a.get('byteOffset', 0); v = np.frombuffer(bn, '<f4', a['count'] * 3, o).reshape(-1, 3).astype(float)
        z = v[:, 1] + boden; y = -v[:, 2]; ax = np.abs(v[:, 0]); g = lambda c, r: np.exp(-((z - c) / r) ** 2)
        v[:, 0] += np.sign(v[:, 0]) * np.minimum(ax / .15, 1) * (-.040 * g(1.10, .13) - .030 * g(1.40, .14) + .018 * g(.90, .13))
        v[:, 2] += .030 * np.exp(-(((ax - .065) / .06) ** 2)) * g(1.31, .065) * (y < -.05)
        v = v.astype('<f4'); bn[o:o + v.nbytes] = v.tobytes(); a['min'], a['max'] = v.min(0).tolist(), v.max(0).tolist()
gltf_achsen = lambda p: np.c_[p[:, 0], p[:, 2], -p[:, 1]]


def gewichte(n, v):
    """Kopf-cm -> (Gelenke, Gewichte) je Punkt."""
    G = np.zeros((len(v), len(gelenk))); z = v[:, 2]
    if n.startswith('ph_'): G[:, gelenk['brust']] = 1
    elif n.startswith('auge'): G[:, gelenk['auge_l' if v[:, 0].mean() > 0 else 'auge_r']] = 1
    elif n == 'haut':
        hals = stufe(-6.5, -10, z - .25 * np.clip(v[:, 1], 0, 6)); brust = stufe(-12, -16.5, z)
        G[:, gelenk['kopf']] = 1 - hals; G[:, gelenk['hals']] = hals * (1 - brust); G[:, gelenk['brust']] = hals * brust
    else:
        w = stufe(.5, -8, z) * .8 if n.startswith('locke') and v[:, 0].mean() > 3 else 0 * z      # lange Locken links federn mit
        G[:, gelenk['locke']] = w; G[:, gelenk['kopf']] = 1 - w
    k = np.argsort(-G, 1)[:, :4]; W = np.take_along_axis(G, k, 1); W /= W.sum(1, keepdims=True); return np.where(W > 0, k, 0).astype('u1'), W.astype('<f4')


BILDER = {}


def primitiv(tl, bild, mimik):
    if id(bild) not in BILDER:
        j['images'].append({'name': 'chalk_kopf', 'mimeType': 'image/jpeg', 'bufferView': anhang(bild)}); j['textures'].append({'source': len(j['images']) - 1, **({'sampler': 0} if j.get('samplers') else {})})
        j['materials'].append({'name': 'kopf_ffffff', 'doubleSided': True, 'pbrMetallicRoughness': {'baseColorTexture': {'index': len(j['textures']) - 1}, 'metallicFactor': 0, 'roughnessFactor': .72}}); BILDER[id(bild)] = len(j['materials']) - 1
    V, NN, UV, T, JO, WE, D, o = [], [], [], [], [], [], {f: [] for f in FORMEN}, 0
    for q in tl:
        v = q['v'][q['vm']]; p = welt(v); p[:, 2] -= boden; V.append(gltf_achsen(p)); NN.append(gltf_achsen(q['N'][q['vm']])); UV.append(q['uv']); T.append(q['ti'].astype(int) + o); o += len(v)
        jo, we = gewichte(q['n'], v); JO.append(jo); WE.append(we)
        if mimik:
            for f in FORMEN: D[f].append(gltf_achsen((forme(f, q['n'], v) - v) * MASS))
    f32 = lambda x: np.concatenate(x).astype('<f4')
    pr = {'attributes': {'POSITION': acc(f32(V), 'VEC3', 5126), 'NORMAL': acc(f32(NN), 'VEC3', 5126), 'TEXCOORD_0': acc(f32(UV), 'VEC2', 5126), 'JOINTS_0': acc(np.concatenate(JO), 'VEC4', 5121), 'WEIGHTS_0': acc(np.concatenate(WE), 'VEC4', 5126)},
          'indices': acc(np.concatenate(T).ravel().astype('<u4'), 'SCALAR', 5125), 'material': BILDER[id(bild)]}
    if mimik: pr['targets'] = [{'POSITION': acc(f32(D[f]), 'VEC3', 5126)} for f in FORMEN]
    print('Kopf', len(np.concatenate(T)), 'Dreiecke,', o, 'Punkte, Bild', len(bild) // 1024, 'kB'); return pr


BEWEGT = ('haut', 'braue', 'wimper', 'zahn_u', 'zunge')              # nur diese Teile ändert die Mimik; der Rest bekommt keine Formschlüssel
nah, fern = teile(0), teile(1); bn_ = blatt(nah, GR); pn = primitiv([q for q in nah if q['n'].startswith(BEWEGT)], bn_, True); ph = primitiv([q for q in nah if not q['n'].startswith(BEWEGT)], bn_, False); pf = primitiv(fern, blatt(fern, 512), False)
j['meshes'][j['nodes'][KN['fern']]['mesh']]['primitives'].append(pf)
j['meshes'].append({'name': 'kopfnah', 'extras': {'targetNames': list(FORMEN)}, 'weights': [0] * len(FORMEN), 'primitives': [pn]})
j['nodes'].append({'name': 'kopfnah', 'mesh': len(j['meshes']) - 1, 'skin': 0})
j['meshes'].append({'name': 'haarnah', 'primitives': [ph]}); j['nodes'].append({'name': 'haarnah', 'mesh': len(j['meshes']) - 1, 'skin': 0})
eltern = next(q for q in j['nodes'] if KN['nah'] in q.get('children', [])); eltern['children'] += [len(j['nodes']) - 2, len(j['nodes']) - 1]
if NUR_KOPF: aufraeumen()
while len(bn) % 4: bn.append(0)
j['buffers'][0]['byteLength'] = len(bn); J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
open(ZIEL_GLB, 'wb').write(struct.pack('<4sIIII', b'glTF', 2, 28 + len(J) + len(bn), len(J), 0x4E4F534A) + J + struct.pack('<II', len(bn), 0x004E4942) + bytes(bn)); print('geschrieben', ZIEL_GLB, os.path.getsize(ZIEL_GLB) // 1024, 'kB')
