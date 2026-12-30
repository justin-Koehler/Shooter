"""Skelett, Gewichte, Mimik und Detailstufen für Figuren aus held_back; schreibt eine GLB mit einem Netz und einem Material."""
import json, os
import numpy as np
import bpy
from mathutils import Vector
from mathutils.kdtree import KDTree
from held_koerper import A, norm

# Knochen: Name -> (Eltern, Gelenk). Die Namen der alten Teile (rumpf, kopf, arm_l ...) bleiben, damit das Spiel sie weiter findet.
BAUM = [('rumpf', None, 'pelvis'), ('bauch', 'rumpf', 'spine_01'), ('brust', 'bauch', 'spine_02'), ('hals', 'brust', 'neck_01'), ('kopf', 'hals', 'head')]
for s in 'lr': BAUM += [('schulter_' + s, 'brust', 'clavicle_' + s), ('arm_' + s, 'schulter_' + s, 'upperarm_' + s), ('unterarm_' + s, 'arm_' + s, 'lowerarm_' + s), ('hand_' + s, 'unterarm_' + s, 'hand_' + s), ('finger_' + s, 'hand_' + s, 'middle_01_' + s), ('spitzen_' + s, 'finger_' + s, 'middle_02_' + s), ('daumen_' + s, 'hand_' + s, 'thumb_01_' + s), ('bein_' + s, 'rumpf', 'thigh_' + s), ('schenkel_' + s, 'bein_' + s, 'calf_' + s), ('fuss_' + s, 'schenkel_' + s, 'foot_' + s)]
VON = {'Root': 'rumpf', 'pelvis': 'rumpf', 'spine_01': 'bauch', 'spine_02': 'brust', 'spine_03': 'brust', 'neck_01': 'hals', 'head': 'kopf'}
for s in 'lr':
    VON.update({'clavicle_' + s: 'schulter_' + s, 'upperarm_' + s: 'arm_' + s, 'lowerarm_' + s: 'unterarm_' + s, 'hand_' + s: 'hand_' + s, 'thigh_' + s: 'bein_' + s, 'calf_' + s: 'schenkel_' + s, 'foot_' + s: 'fuss_' + s, 'ball_' + s: 'fuss_' + s})
    for f in ('index', 'middle', 'ring', 'pinky'): VON.update({f + '_01_' + s: 'finger_' + s, f + '_02_' + s: 'spitzen_' + s, f + '_03_' + s: 'spitzen_' + s})
    for i in '123': VON['thumb_0%s_%s' % (i, s)] = 'daumen_' + s


def ori_knochen(b, z, pk, teile, mass, J, zh):
    kra = pk('kranich')
    for n, x, y in (('schoss_vl', .12, -.09), ('schoss_vr', -.12, -.09), ('schoss_hl', .10, .11), ('schoss_hr', -.10, .11)): b.append((n, 'rumpf', None)); z[n] = A(J['pelvis'][0] + x, y, zh)
    zk = kra[:, 2].min(); mk = kra.mean(0); b += [('tuch', 'brust', None), ('knoten', 'kopf', None), ('locke', 'kopf', None), ('auge_l', 'kopf', None), ('auge_r', 'kopf', None), ('kranich', 'brust', None), ('schwinge_l', 'kranich', None), ('schwinge_r', 'kranich', None), ('klinge', 'hand_r', None)]
    kl = next(t.P for t in teile if t.name == 'klinge'); z.update(tuch=J['upperarm_l'] + A(-.05, 0, .05), knoten=mass['knoten'], locke=(mass['auge'] * A(0, 1, 1) + A(0, .02, .115) - mass['ko']) @ mass['R'].T + mass['o'], auge_l=mass['augen']['l'][0], auge_r=mass['augen']['r'][0], kranich=A(mk[0], mk[1], zk), schwinge_l=A(mk[0], mk[1], zk) + A(0, 0, .035), schwinge_r=A(mk[0], mk[1], zk) + A(0, 0, .035), klinge=kl.mean(0))
    return b, z


def baue(S, ziel, teile, mass, extra=None, ferne=.24):
    """extra: eigene Knochen {Name: (Eltern, Ort)} statt Oris Mantel, Tuch, Kranich und Klinge."""
    bpy.ops.wm.open_mainfile(filepath=S + 'figur.blend'); o = bpy.data.objects['figur']; me = o.data; D = np.load(S + 'karten.npz'); teil = D['teil']; K = np.load(S + 'koerper.npz'); J = {n[2:]: K[n] for n in K.files if n[:2] == 'j_'}; namen = list(K['namen']); sc = bpy.context.scene; name = os.path.basename(ziel)[:-4]
    V = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); lv = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', lv); vt = np.zeros(len(V), int); vt[lv] = np.repeat(teil, 3)
    b = list(BAUM); zh = 1.20; z = {n: J[g] for n, _, g in b}; pk = lambda t: np.concatenate([x.P for x in teile if x.knochen == t])
    if extra is not None:
        for n, (el, ort) in extra.items(): b.append((n, el, None)); z[n] = ort
    else: b, z = ori_knochen(b, z, pk, teile, mass, J, zh)
    idx = {n: i for i, (n, _, _) in enumerate(b)}; G = np.zeros((len(V), len(b)))
    # Gewichte vom Körper: Mittel der nächsten Hautpunkte
    W = np.zeros((len(K['P']), len(b))); [np.add.at(W, (slice(None), idx[VON[n]]), K['W'][:, i]) for i, n in enumerate(namen)]; P = K['P']; kd = KDTree(len(P)); [kd.insert(Vector(p), i) for i, p in enumerate(P)]; kd.balance()
    # glatte Körpergewichte: über die Fläche verteilen
    T = K['T']; e = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); a_, b_ = np.concatenate([e, e[:, ::-1]]).T; zahl = np.maximum(np.bincount(a_, minlength=len(P)), 1)[:, None]
    for _ in range(6): M = np.stack([np.bincount(a_, W[b_, j], len(P)) for j in range(W.shape[1])], 1) / zahl; W = .5 * W + .5 * M
    def koerper(i):
        q = kd.find_n(Vector(V[i]), 10); g = np.array([1 / (x[2] + .004) for x in q]); return (W[[x[1] for x in q]] * g[:, None]).sum(0) / g.sum()
    weich = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    for ti, t in enumerate(teile):
        i = np.nonzero(vt == ti)[0]
        if not len(i): continue
        kn = t.knochen if t.name != 'klinge' else 'klinge'
        if kn[:6] == 'schoss':   # Bahnen, die bis über die Brust reichen, folgen oben der Wirbelsäule
            w = weich(zh - .02, zh - .20, V[i, 2]); hz = V[i, 2]; G[i, idx[kn]] = w; b1 = weich(zh, zh + .10, hz); b2 = weich(zh + .10, zh + .26, hz); G[i, idx['rumpf']] = (1 - w) * (1 - b1); G[i, idx['bauch']] = (1 - w) * b1 * (1 - b2); G[i, idx['brust']] = (1 - w) * b1 * b2
        elif kn == 'gurt':                                         # Schultergurt: folgt nur dem Rumpf
            h1, h2 = J['spine_01'][2], J['spine_02'][2]; w = np.clip((V[i, 2] - J['pelvis'][2]) / (h1 - J['pelvis'][2]), 0, 1); u = np.clip((V[i, 2] - h1) / (h2 + .08 - h1), 0, 1); G[i, idx['rumpf']] = 1 - w; G[i, idx['bauch']] = w * (1 - u); G[i, idx['brust']] = w * u
        elif kn in ('koerper', 'tuch'):
            G[i] = [koerper(j) for j in i]
            if t.name in ('gesicht',): hoch = weich(J['head'][2] - .05, J['head'][2] + .01, V[i, 2] - .35 * (V[i, 1] - J['head'][1])); G[i] *= (1 - hoch)[:, None]; G[i, idx['kopf']] += hoch
            if t.name in ('jacke', 'revers', 'kragen', 'ruecken', 'kranichfeld', 'hemd', 'wickel', 'kante', 'reiss', 'reissband'):                # Mantel folgt Beinen und Händen nicht
                for s in 'lr':
                    for n in ('hand_', 'finger_', 'spitzen_', 'daumen_'): G[i, idx['unterarm_' + s]] += G[i, idx[n + s]]; G[i, idx[n + s]] = 0
                    G[i, idx['rumpf']] += G[i, idx['bein_' + s]]; G[i, idx['bein_' + s]] = 0
            if t.name in ('jacke', 'revers', 'ruecken', 'kranichfeld', 'hemd', 'wickel', 'kante', 'reiss', 'reissband') or kn == 'tuch':   # der herabhängende Arm zieht den Rumpfstoff nicht mit, der Rumpf nicht den Ärmel
                ia = [idx[k + s] for k in ('arm_', 'unterarm_') for s in 'lr']; ir = [idx['rumpf'], idx['bauch'], idx['brust']]; a = G[i][:, ia].sum(1); q = np.abs(V[i, 0] - J['spine_03'][0]); hz = V[i, 2]
                f = weich(.215, .250, q) if kn != 'tuch' else np.minimum(a, .8); m = weich(1.55, 1.48, hz); so = a * (1 - m) + f * m; g = V[i, 0] > J['spine_03'][0]
                B = np.zeros((len(i), len(b))); u = weich(1.40, 1.32, hz)
                for s, w in (('l', g), ('r', ~g)): B[w, idx['unterarm_' + s]] = u[w]; B[w, idx['arm_' + s]] = 1 - u[w]
                AR = np.zeros_like(B); AR[:, ia] = G[i][:, ia]; sa = AR.sum(1); AR = np.where((sa > .05)[:, None], AR / np.maximum(sa, 1e-6)[:, None], B)
                RU = np.zeros_like(B); RU[:, ir] = G[i][:, ir]; sr = RU.sum(1); r2 = np.zeros_like(B); v2 = weich(1.12, 1.24, hz); r2[:, idx['brust']] = v2; r2[:, idx['bauch']] = 1 - v2; RU = np.where((sr > .05)[:, None], RU / np.maximum(sr, 1e-6)[:, None], r2)
                rest = G[i].copy(); rest[:, ia + ir] = 0; k = rest.sum(1) * (1 - m); rest = rest / np.maximum(rest.sum(1), 1e-6)[:, None] * k[:, None]
                G[i] = rest + (1 - k)[:, None] * (AR * so[:, None] + RU * (1 - so)[:, None])
            if t.name == 'riemen': G[i] = 0; G[i, idx['rumpf']] = 1
            if t.name == 'hose':
                for s in 'lr':
                    for n in ('arm_', 'unterarm_', 'hand_', 'finger_', 'spitzen_', 'daumen_'): G[i, idx['rumpf']] += G[i, idx[n + s]]; G[i, idx[n + s]] = 0
            if t.name == 'kragen': G[i] = 0; G[i, idx['brust']] = 1
            if kn == 'tuch': w = weich(z['tuch'][2] + .02, z['tuch'][2] - .22, V[i, 2]) * .75; G[i] *= (1 - w)[:, None]; G[i, idx['tuch']] += w
        elif kn == 'locke': w = weich(z['locke'][2] + .01, z['locke'][2] - .10, V[i, 2]); G[i, idx['locke']] = w; G[i, idx['kopf']] = 1 - w
        else: G[i, idx[kn]] = 1
    for v in range(len(V)):
        k = np.argsort(-G[v])[4:]; G[v, k] = 0
    G /= np.maximum(G.sum(1, keepdims=True), 1e-9)
    # Skelett: alle Knochen ohne Drehung (Achsen wie die Welt), damit das Spiel sie wie Teile drehen kann
    ar = bpy.data.armatures.new('held_' + name); ao = bpy.data.objects.new('held_' + name, ar); sc.collection.objects.link(ao); bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = ao; ao.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); boden = V[:, 2].min()
    for n, el, _ in b: x = ar.edit_bones.new(n); x.head = Vector(z[n] - A(0, 0, boden)); x.tail = x.head + Vector((0, 0, .06)); x.roll = 0; x.parent = ar.edit_bones[el] if el else None
    bpy.ops.object.mode_set(mode='OBJECT'); V[:, 2] -= boden; me.vertices.foreach_set('co', V.reshape(-1)); me.update()
    for n, i in idx.items():
        g = o.vertex_groups.new(name=n); w = G[:, i]
        for v in np.nonzero(w > .004)[0]: g.add([int(v)], float(w[v]), 'REPLACE')
    # Mimik: dieselben Punkte wie im leichten Gesicht (nach der Sichtbarkeitsprüfung über die Lage zugeordnet)
    gi = next(i for i, t in enumerate(teile) if t.name == 'gesicht'); ge = teile[gi]; L = ge.leicht[0]; k2 = KDTree(len(L)); [k2.insert(Vector(p), i) for i, p in enumerate(L)]; k2.balance(); vi = np.nonzero(vt == gi)[0]; zu = np.array([k2.find(Vector(V[v] + A(0, 0, boden)))[1] for v in vi]); o.shape_key_add(name='Basis')
    wi = [i for i, t in enumerate(teile) if t.name == 'wimper']; wv = np.nonzero(np.isin(vt, wi))[0]; wz = np.array([k2.find(Vector(V[v] + A(0, 0, boden)))[1] for v in wv], dtype=int)
    for n, d in ge.formen.items():
        X = V.copy(); X[vi] += d[zu]; X[wv] += d[wz]; s = o.shape_key_add(name=n); s.value = 0; s.data.foreach_set('co', X.reshape(-1))
    # Material
    m = bpy.data.materials.new('bild_ffffff'); m.use_nodes = True; nt = m.node_tree; bs = nt.nodes['Principled BSDF']
    def tex(p, cs): t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(S + p); t.image.colorspace_settings.name = cs; return t
    f, r, nn = tex('farbe.png', 'sRGB'), tex('orm.png', 'Non-Color'), tex('normal.png', 'Non-Color'); nt.links.new(f.outputs[0], bs.inputs['Base Color']); se = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(r.outputs[0], se.inputs[0]); nt.links.new(se.outputs[1], bs.inputs['Roughness']); nt.links.new(se.outputs[2], bs.inputs['Metallic']); q = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(nn.outputs[0], q.inputs['Color']); nt.links.new(q.outputs[0], bs.inputs['Normal'])
    gr = bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree'); gr.interface.new_socket('Occlusion', in_out='INPUT', socket_type='NodeSocketFloat'); gn = nt.nodes.new('ShaderNodeGroup'); gn.node_tree = gr; nt.links.new(se.outputs[0], gn.inputs[0]); me.materials.clear(); me.materials.append(m)
    # leichte Stufe: dieselbe Karte, ein Viertel der Dreiecke, ohne Mimik
    fern = o.copy(); fern.data = me.copy(); sc.collection.objects.link(fern); fern.shape_key_clear(); fern.name = 'fern'; bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = fern; fern.select_set(True); d = fern.modifiers.new('d', 'DECIMATE'); d.ratio = ferne; d.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); o.name = 'nah'
    for x in (o, fern): x.parent = ao; y = x.modifiers.new('s', 'ARMATURE'); y.object = ao
    for x in list(sc.objects):
        if x not in (o, fern, ao): bpy.data.objects.remove(x, do_unlink=True)
    bpy.ops.wm.save_as_mainfile(filepath=S + 'fertig.blend'); bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=ziel, export_format='GLB', use_selection=True, export_yup=True, export_apply=False, export_animations=False, export_image_format='JPEG', export_jpeg_quality=86, export_skins=True, export_morph=True, export_morph_normal=False, export_tangents=False, export_def_bones=False, export_rest_position_armature=True)
    print('fertig', os.path.getsize(ziel) // 1024, 'kB', [(x.name, len(x.data.polygons)) for x in (o, fern)], len(b), 'Knochen')
