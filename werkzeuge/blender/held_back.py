"""Backstube für hochwertige Figuren: aus feinen Bauteilen (Teil) wird ein leichtes Netz mit einer UV-Karte; Normalen, Lage, Verdeckung und
Materialnummer werden mit Cycles gebacken. Gemalt wird danach je Bildpunkt mit numpy (siehe ori_malen.py)."""
import math, time
import numpy as np
import bpy, bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from held_koerper import netz, normalen, norm

WEIT = 4.0                                                     # Bauteile zum Backen auseinanderziehen, damit sich Lagen nicht gegenseitig treffen
versatz = lambda i: np.array([(i % 12) * WEIT, (i // 12) * WEIT, 0.])


def dreiecke(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)


def aus(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o


def verdeckt(o, bvh, strahlen=40, weit=.05, ab=.0015):
    """Flächen entfernen, die von keiner Seite zu sehen sind."""
    g = np.random.default_rng(1); d = g.normal(size=(strahlen, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; me = o.data; raus = []
    for p in me.polygons:
        n = np.array(p.normal); frei = False
        for c in [p.center] + [p.center.lerp(me.vertices[v].co, .8) for v in p.vertices]:
            c = Vector(c) + p.normal * ab
            for r in d:
                if r @ n > .08 and bvh.ray_cast(c, Vector(r), weit)[0] is None: frei = True; break
            if frei: break
        if not frei: raus.append(p.index)
    if len(raus) == len(me.polygons): raus = raus[1:]                       # ganz verdeckt: eine Fläche bleibt, sonst bricht das Abwickeln ab
    if raus:
        bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[i] for i in raus], context='FACES'); bm.to_mesh(me); bm.free()
    return len(raus)


def leicht(t, nr, bvh=None):
    """Bauteil auf sein Budget verkleinern und abwickeln."""
    o = netz('leicht%d' % nr, *getattr(t, 'leicht', (t.P, t.T)), []); n = 0 if hasattr(t, 'leicht') else len(t.T)
    if n > t.budget:
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bm.to_mesh(o.data); bm.free()              # Deckel aus vielen Punkten an einer Stelle fielen sonst beim Verkleinern weg
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = t.budget / n; m.use_collapse_triangulate = True; aus(o); bpy.ops.object.modifier_apply(modifier='d')
    if bvh is not None: verdeckt(o, bvh, ab=.0045 if t.name == 'gesicht' else .0015)       # grobe Lippen liegen etwas unter dem feinen Netz
    me = o.data; me.uv_layers.new(name='UV'); aus(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    naht = getattr(t, 'naht', None)
    if naht:
        bm = bmesh.from_edit_mesh(me); 
        for e in bm.edges: e.seam = bool(naht(np.array(e.verts[0].co), np.array(e.verts[1].co)))
        bmesh.update_edit_mesh(me); bpy.ops.uv.unwrap(method='ANGLE_BASED', margin=.002)
    else: bpy.ops.uv.smart_project(angle_limit=math.radians(84), island_margin=.002, area_weight=.3)
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    # Flächenmaß je Bauteil angleichen, dann nach Wichtigkeit (dichte) vergrößern
    uv = np.zeros(len(me.loops) * 2); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 3, 2) if len(uv) == len(me.polygons) * 6 else uv.reshape(-1, 2); q = uv.reshape(-1, 3, 2); x, y = q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]; a = np.abs(x[:, 0] * y[:, 1] - x[:, 1] * y[:, 0]).sum(); w = sum(p.area for p in me.polygons) * 2
    s = math.sqrt(w / max(a, 1e-12)) * t.dichte; me.uv_layers[0].data.foreach_set('uv', (q * s).reshape(-1)); return o


def fein(t, nr, matnr, wo):
    """Feines Netz zum Backen, mit Merkmalen je Punkt/Fläche."""
    o = netz('fein%d' % nr, t.P + wo, t.T, []); me = o.data; k = np.concatenate([t.P, np.ones((len(t.P), 1))], 1); a = me.color_attributes.new('ort', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', k.reshape(-1))
    m = np.repeat([matnr[x] / 32 for x in t.mat], 3); c = np.zeros((len(m), 4)); c[:, 0] = m; c[:, 1] = (nr % 256) / 256; c[:, 3] = 1; a = me.color_attributes.new('art', 'FLOAT_COLOR', 'CORNER')
    if len(me.loops) != len(m):                                # beim Prüfen sind entartete Dreiecke weggefallen
        d = {tuple(sorted(x)): i * 3 for i, x in enumerate(t.T.tolist())}; c = c[np.array([d.get(tuple(sorted(p.vertices)), 0) for p in me.polygons for _ in range(3)])]
    a.data.foreach_set('color', c.reshape(-1))
    par = getattr(t, 'par', None); c = np.zeros((len(t.P), 4)); c[:, :2] = par if par is not None else 0; a = me.color_attributes.new('par', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', c.reshape(-1)); return o


def stoffe(namen):
    """Hilfsstoffe zum Backen: Leuchten = Merkmal."""
    aus_ = {}
    for n in namen:
        m = bpy.data.materials.new('b_' + n); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = nt.nodes.new('ShaderNodeEmission'); q = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], q.inputs[0])
        if n == 'rund': g = nt.nodes.new('ShaderNodeNewGeometry'); nt.links.new(g.outputs['Pointiness'], e.inputs[0])
        else: a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = n; nt.links.new(a.outputs['Color'], e.inputs[0])
        aus_[n] = m
    return aus_


def bild(name, n, gleit=True, farbe=(0, 0, 0, 0)):
    b = bpy.data.images.new(name, n, n, alpha=True, float_buffer=gleit); b.colorspace_settings.name = 'Non-Color'; b.generated_color = farbe; return b


def hole(b): a = np.zeros(b.size[0] * b.size[1] * 4, np.float32); b.pixels.foreach_get(a); return a.reshape(b.size[1], b.size[0], 4)


def backe(teile, matnamen, n=2048, sicht=True, ao_n=1024, offen=()):
    """-> (leichtes Objekt, Karten, Teilnummer je Fläche). Karten: normal, ort, art, par, rund, ao, objn"""
    t0 = time.time(); matnr = {m: i + 1 for i, m in enumerate(matnamen)}; sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 1; sc.cycles.use_denoising = False
    P, T, k = [], [], 0
    for t in teile:                                                            # Arme und Klinge bewegen sich: sie verdecken nichts auf Dauer
        if t.knochen[:5] in ('hand_', 'unter', 'finge') or t.name in ('handschuh', 'polster', 'stulpe', 'klinge', 'tasche'): continue
        P.append(t.P); T.append(t.T + k); k += len(t.P)
    bvh = BVHTree.FromPolygons(np.concatenate(P).tolist(), np.concatenate(T).tolist()) if sicht else None; L = []
    for i, t in enumerate(teile): L.append(leicht(t, i, bvh if t.knochen[:6] != 'schoss' and t.name not in ('handhaut', 'hoerer', *offen) else None))
    print('leicht: %d Dreiecke, %.0f s' % (sum(dreiecke(o) for o in L), time.time() - t0), flush=True)
    for i, o in enumerate(L): a = o.data.attributes.new('teil', 'INT', 'FACE'); a.data.foreach_set('value', np.full(len(o.data.polygons), i, np.int32)); o.select_set(True)
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.join(); o = bpy.context.active_object; o.name = 'figur'; me = o.data
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=.0022, shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT'); print('gepackt %.0f s' % (time.time() - t0), flush=True)
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); teil = np.zeros(len(me.polygons), np.int32); me.attributes['teil'].data.foreach_get('value', teil); ma = bpy.data.materials.new('ziel'); ma.use_nodes = True; nt = ma.node_tree; ziel = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = ziel; me.materials.clear(); me.materials.append(ma); K = {}
    # Verdeckung in der echten Anordnung
    sc.render.bake.use_selected_to_active = False; sc.render.bake.margin = 6; sc.world = sc.world or bpy.data.worlds.new('w'); sc.cycles.samples = 48; b = bild('ao', ao_n); ziel.image = b; aus(o); sc.world.light_settings.distance = .22; arme = np.array([t.knochen[:5] in ('hand_', 'unter', 'finge') or t.name in ('handhaut', 'handschuh', 'polster', 'stulpe', 'klinge') for t in teile]); lv = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', lv); vt = np.zeros(len(me.vertices), int); vt[lv] = np.repeat(teil, 3); V0 = np.zeros(len(vt) * 3); me.vertices.foreach_get('co', V0); V = V0.copy().reshape(-1, 3); V[arme[vt], 0] += 3 * np.sign(V[arme[vt], 0]); [V.__setitem__((vt == i, 0), V[vt == i, 0] + 8 + 2 * i) for i, t in enumerate(teile) if t.name == 'bahn'];   # bewegliche Bahnen werfen keine festen Schatten
    me.vertices.foreach_set('co', V.reshape(-1)); me.update(); bpy.ops.object.bake(type='AO'); me.vertices.foreach_set('co', V0); me.update(); K['ao'] = hole(b)[..., 0]; print('ao %.0f s' % (time.time() - t0), flush=True)
    # auseinanderziehen und vom feinen Netz backen
    vt = np.zeros(len(me.vertices), int); lv = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', lv); vt[lv] = np.repeat(teil, 3); V = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', V); V0 = V.copy(); wo = np.array([versatz(i) for i in range(len(teile))]); me.vertices.foreach_set('co', (V.reshape(-1, 3) + wo[vt]).reshape(-1)); me.update()
    H = [fein(t, i, matnr, wo[i]) for i, t in enumerate(teile)]; S = stoffe(['ort', 'art', 'par', 'rund']); bpy.ops.object.select_all(action='DESELECT'); [h.select_set(True) for h in H]; bpy.context.view_layer.objects.active = H[0]; bpy.ops.object.join(); H = [bpy.context.active_object]; H[0].data.materials.append(S['ort']); sc.cycles.samples = 1; bk = sc.render.bake; bk.use_selected_to_active = True; bk.cage_extrusion = .007; bk.max_ray_distance = .02
    def los(name, art, stoff=None, raum=None, proben=1):
        b = bild(name, n); ziel.image = b; sc.cycles.samples = proben
        if stoff:
            for h in H: h.data.materials[0] = S[stoff]
        bpy.ops.object.select_all(action='DESELECT'); [h.select_set(True) for h in H]; o.select_set(True); bpy.context.view_layer.objects.active = o
        if raum: bk.normal_space = raum
        bk.margin = 5; bpy.ops.object.bake(type=art); K[name] = hole(b); bpy.data.images.remove(b); print(name, '%.0f s' % (time.time() - t0), flush=True)
    los('normal', 'NORMAL', None, 'TANGENT', 4); los('objn', 'NORMAL', None, 'OBJECT', 1)
    for x in ('ort', 'art', 'par', 'rund'): los(x, 'EMIT', x)
    [bpy.data.objects.remove(h, do_unlink=True) for h in H]; me.vertices.foreach_set('co', V0); me.update(); return o, K, teil, matnr
