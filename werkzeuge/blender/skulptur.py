"""Werkzeugkasten für modellierte Teile: Profile, Drehkörper, Stoff (Simulation), UV, Backen (Lage, AO, Kanten, Normalen) und Malen je Texel.

Weg: hohes Netz bauen -> leichtes Netz mit UVs -> Cycles backt Karten -> numpy malt Farbe/Rauheit/Metall -> GLB mit Texturen.
Punktfarbe 'grund' trägt die Grundfarbe, 'stoff' = (Rauheit, Metall, Nummer/32).
"""
import math, os
import numpy as np
import bpy, bmesh
from mathutils import Vector, Matrix

A = lambda *v: np.array(v, float)


def lin(h):
    c = [int(h.lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return np.array([((v + .055) / 1.055) ** 2.4 if v > .04045 else v / 12.92 for v in c])


def rein(name, me):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o


def netz(name, P, F, glatt=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, p)) for p in P], [], [tuple(map(int, f)) for f in F]); me.validate(); me.polygons.foreach_set('use_smooth', [glatt] * len(me.polygons)); return rein(name, me)


def fest(o):
    """Modifikatoren anwenden."""
    d = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(d)); o.modifiers.clear(); o.data = me; return o


def kante(o, b=.002, seg=3, winkel=35, glatt=True):
    m = o.modifiers.new('k', 'BEVEL'); m.width = b; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(winkel); m.harden_normals = False; m.use_clamp_overlap = True
    w = o.modifiers.new('n', 'WEIGHTED_NORMAL'); w.keep_sharp = True; fest(o); o.data.polygons.foreach_set('use_smooth', [glatt] * len(o.data.polygons)); return o


def profil(name, P, breit, b=.003, x=0, schmal=None, seg=3):
    """Vieleck in der yz-Ebene, nach x ausgezogen (Mitte x). schmal: Faktor f(y,z)->0..1 der halben Breite je Eckpunkt (Verjüngung)."""
    bm = bmesh.new(); V = []
    for s in (-1, 1): V.append([bm.verts.new((x + s * breit / 2 * (schmal(y, z) if schmal else 1), y, z)) for y, z in P])
    bm.faces.new(V[0]); bm.faces.new(V[1][::-1]); n = len(P)
    for i in range(n): bm.faces.new((V[0][(i + 1) % n], V[0][i], V[1][i], V[1][(i + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return kante(rein(name, me), b, seg)


def dreh(name, P, ort=(0, 0, 0), achse=(0, -1, 0), n=40, b=0, ecken=False):
    """Drehkörper: P = [(Weg entlang der Achse, Radius)]. ecken: kantige Seiten."""
    q = Vector((0, 0, 1)).rotation_difference(Vector(achse)); V, F = [], []
    for t, r in P: V += [Vector(ort) + q @ Vector((math.cos(a) * r, math.sin(a) * r, t)) for a in (2 * math.pi * (i + .5) / n for i in range(n))]
    for j in range(len(P) - 1): F += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    F += [tuple(range(n))[::-1], tuple(range((len(P) - 1) * n, len(P) * n))]; o = netz(name, V, F); m = o.data
    bm = bmesh.new(); bm.from_mesh(m); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(m); bm.free(); return kante(o, b or .0012, 2, 30 if not ecken else 12)


def rohr(name, P, r, n=12, zu=False, glied=8):
    """Schlauch durch Punkte (weiche Kurve). r: Zahl oder Liste je Punkt."""
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = max(1, n // 4 - 1); c.use_fill_caps = True; s = c.splines.new('NURBS'); s.points.add(len(P) - 1); s.use_endpoint_u = not zu; s.use_cyclic_u = zu; s.order_u = 4; s.resolution_u = glied
    for i, p in enumerate(P): s.points[i].co = (*p, 1); s.points[i].radius = r[i] if hasattr(r, '__len__') else r
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); d = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(d)); bpy.data.objects.remove(o); q = rein(name, me); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); return q


def lege(o, M=None, ort=None, dreh_=None, mass=None):
    m = M or (Matrix.Translation(ort or (0, 0, 0)) @ (dreh_.to_matrix().to_4x4() if dreh_ is not None else Matrix.Identity(4)) @ Matrix.Diagonal((*(mass or (1, 1, 1)), 1))); o.data.transform(m)
    if m.determinant() < 0: o.data.flip_normals()
    return o


def farbe(o, hex_, rauh=.6, metall=0, nr=0):
    n = len(o.data.vertices)
    for name, w in (('grund', (*lin(hex_), 1)), ('stoff', (rauh, metall, nr / 32, 1))):
        a = o.data.attributes.get(name) or o.data.attributes.new(name, 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.tile(np.array(w, 'f'), n))
    return o


def verbinde(name, L):
    L = [o for o in L if o is not None]; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]
    if len(L) > 1: bpy.ops.object.join()
    o = bpy.context.active_object; o.name = name; return o


def kopie(o, name):
    n = rein(name, o.data.copy()); n.matrix_world = o.matrix_world.copy(); return n


def dreiecke(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)


def leicht(o, n):
    z = dreiecke(o)
    if z > n: m = o.modifiers.new('s', 'DECIMATE'); m.ratio = n / z; m.use_collapse_triangulate = True; fest(o); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    return o


# ---------------------------------------------------------------- Stoff
def faltenrohr(name, achse, radius, falten, n=150, m=150, saat=3, fein=.0012, innen=0):
    """Ärmel/Hosenbein als modellierter Schlauch: achse = Punkte, radius(t). falten = [(t, Winkel°, Breite°, Länge in t, Höhe, Schräge)]:
    gewölbte Bäusche mit scharfen Tälern, wie sie zusammengeschobener Stoff wirft. innen: eingeschlagene Kante."""
    Q = np.array(achse, float); seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; g = seg[-1]; V, F = [], []
    from scipy.interpolate import CubicSpline
    C = CubicSpline(seg / g, Q) if len(Q) > 2 else (lambda t: Q[0] + (Q[-1] - Q[0]) * t); d0 = (Q[-1] - Q[0]) / np.linalg.norm(Q[-1] - Q[0]); u0 = np.cross(d0, A(0, 0, 1)); u0 /= np.linalg.norm(u0)
    for j in range(m + 1):
        t = j / m; d = np.array(C(min(1, t + .01))) - np.array(C(max(0, t - .01))); d /= np.linalg.norm(d); u = u0 - d * u0.dot(d); u /= np.linalg.norm(u); w = np.cross(d, u); a = np.arange(n) / n * 2 * math.pi; r = np.full(n, float(radius(t)))
        h = np.zeros(n)
        for t0, w0, b, l, ho, sch in falten:
            da = (a - math.radians(w0) + math.pi) % (2 * math.pi) - math.pi; fw = np.clip(1 - (np.abs(da) / math.radians(b)) ** 2, 0, 1) ** .7; x = (t - t0 - sch * da) / l; q = np.clip(1 - np.abs(x) ** 1.7, 0, 1) ** .75 * np.where(x > 0, 1, .92); h = np.maximum(h, ho * fw * q) + .25 * np.minimum(h, ho * fw * q)
        r = r + h; c = np.array(C(t)); V.append(c + (u[None] * np.cos(a)[:, None] + w[None] * np.sin(a)[:, None]) * r[:, None])
    if innen: V = [V[0] * 1.0] + V; c = V[1].mean(0); d = np.array(C(.02)) - np.array(C(0)); d /= np.linalg.norm(d); V[0] = c + (V[1] - c) * .84 + d * innen
    P = np.concatenate(V); P = P + (rauschen(P, 55, saat, 2)[:, None] - .5) * fein * 2 * 0; k = len(V) - 1
    for j in range(k): F += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    o = netz(name, P, F); return o


def klare_falten(o, runden=3, sigma=.38, weich=8):
    """Bilaterale Glättung der Flächennormalen: ruhige Flächen, klare Grate. Der Schritt, der Stoff nach Bildhauerei aussehen lässt."""
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); me = o.data; P = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); T = np.zeros(len(me.polygons) * 3, int); me.polygons.foreach_get('vertices', T); T = T.reshape(-1, 3)
    from scipy.sparse import coo_matrix
    e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); fl = np.tile(np.arange(len(T)), 3); k = e[:, 0] * len(P) + e[:, 1]; s = np.argsort(k); k, fl = k[s], fl[s]; g = np.nonzero(k[1:] == k[:-1])[0]; a, b = fl[g], fl[g + 1]; I, J = np.r_[a, b], np.r_[b, a]
    inz = coo_matrix((np.ones(T.size), (T.ravel(), np.repeat(np.arange(len(T)), 3))), shape=(len(P), len(T))).tocsr(); grad = np.maximum(np.asarray(inz.sum(1)).ravel(), 1); ek, ez = np.unique(np.sort(e, 1), axis=0, return_counts=True); rand = np.zeros(len(P), bool); rand[ek[ez == 1].ravel()] = True
    for _ in range(runden):
        n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
        for _ in range(weich): w = np.exp(-np.sum((n[I] - n[J]) ** 2, 1) / (2 * sigma ** 2)); m = n * 1.0; [np.add.at(m[:, c], I, w * n[J, c]) for c in range(3)]; n = m / (np.linalg.norm(m, axis=1, keepdims=True) + 1e-12)
        for _ in range(10): c = P[T].mean(1); Pn = np.stack([np.asarray(inz.multiply((n[:, d] * np.sum(n * c, 1))[None]).sum(1)).ravel() for d in range(3)], 1); NN = [[np.asarray(inz.multiply((n[:, d] * n[:, f])[None]).sum(1)).ravel() for f in range(3)] for d in range(3)]; v = np.stack([Pn[:, d] - sum(NN[d][f] * P[:, f] for f in range(3)) for d in range(3)], 1) / grad[:, None]; v[rand] = 0; P = P + v
    me.vertices.foreach_set('co', P.ravel()); me.update(); return o


# ---------------------------------------------------------------- UV und Backen
def uv(o, winkel=62, rand=.006):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name='uv'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(winkel), island_margin=rand, area_weight=.6, scale_to_bounds=False); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=rand); bpy.ops.object.mode_set(mode='OBJECT'); return o


def _stoff(bau):
    m = bpy.data.materials.new('b'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); aus = t.nodes.new('ShaderNodeOutputMaterial'); e = t.nodes.new('ShaderNodeEmission'); t.links.new(e.outputs[0], aus.inputs[0]); t.links.new(bau(t), e.inputs[0]); return m


def backe(tief, hoch=None, gr=1024, abstand=.012, ao=24, hoehe=None):
    """-> dict lage, normale (Welt), ao, kante, grund, stoff, tn (Tangenten-Normalen) als Felder gr×gr×3; maske."""
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.view_settings.view_transform = 'Raw'; aus = {}; quelle = hoch or tief; andere = [(o, o.hide_render) for o in sc.objects]
    for o, _ in andere: o.hide_render = o not in (tief, quelle)
    lo = [me.vertices for me in (quelle.data,)][0]; P = np.zeros(len(lo) * 3); lo.foreach_get('co', P); P = P.reshape(-1, 3); a, b = P.min(0) - .002, P.max(0) + .002; g = float((b - a).max())
    def lage(t): n = t.nodes.new('ShaderNodeNewGeometry'); v = t.nodes.new('ShaderNodeVectorMath'); v.operation = 'SUBTRACT'; v.inputs[1].default_value = a; w = t.nodes.new('ShaderNodeVectorMath'); w.operation = 'SCALE'; w.inputs[3].default_value = 1 / g; t.links.new(n.outputs['Position'], v.inputs[0]); t.links.new(v.outputs[0], w.inputs[0]); return w.outputs[0]
    def norm_(t): n = t.nodes.new('ShaderNodeNewGeometry'); v = t.nodes.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY_ADD'; v.inputs[1].default_value = v.inputs[2].default_value = (.5,) * 3; t.links.new(n.outputs['Normal'], v.inputs[0]); return v.outputs[0]
    def ao_(t): n = t.nodes.new('ShaderNodeAmbientOcclusion'); n.samples = ao; n.inputs['Distance'].default_value = g * .16; return n.outputs['Color']
    def ka(t): n = t.nodes.new('ShaderNodeNewGeometry'); return n.outputs['Pointiness']
    def att(name): return lambda t: (lambda n: (setattr(n, 'attribute_name', name), n.outputs['Color'])[1])(t.nodes.new('ShaderNodeAttribute'))
    def bild(name): i = bpy.data.images.new(name, gr, gr, float_buffer=True, is_data=True); i.colorspace_settings.name = 'Non-Color'; return i
    def ziel(img): m = tief.data.materials[0]; n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n; return n
    bpy.ops.object.select_all(action='DESELECT'); quelle.select_set(True); tief.select_set(True); bpy.context.view_layer.objects.active = tief; B = sc.render.bake; B.use_selected_to_active = hoch is not None; B.cage_extrusion = abstand; B.max_ray_distance = abstand * 2.5; B.margin = 0
    for name, bau, sp in (('lage', lage, 1), ('normale', norm_, 1), ('ao', ao_, 6), ('kante', ka, 1), ('grund', att('grund'), 1), ('stoff', att('stoff'), 1)):
        m = _stoff(bau); quelle.data.materials.clear(); quelle.data.materials.append(m)
        if hoch: tief.data.materials.clear(); tief.data.materials.append(_stoff(att('leer')))
        i = bild(name); ziel(i); sc.cycles.samples = sp; bpy.ops.object.bake(type='EMIT'); q = np.array(i.pixels[:], 'f').reshape(gr, gr, 4); aus[name] = q[..., :3]
        if name == 'lage': aus['maske'] = q[..., 3] > .5
    aus['lage'] = aus['lage'] * g + a; aus['normale'] = aus['normale'] * 2 - 1
    # Normalen (Tangentenraum): Form des hohen Netzes, dazu Feinheiten aus einem Höhenbild
    def normalen(hoehenbild, tiefe):
        m = bpy.data.materials.new('n'); m.use_nodes = True; t = m.node_tree; bs = t.nodes['Principled BSDF']; quelle.data.materials.clear(); quelle.data.materials.append(m)
        if hoch: tief.data.materials.clear(); tief.data.materials.append(_stoff(att('leer')))
        i = bild('tn'); ziel(i); sc.cycles.samples = 1; bpy.ops.object.bake(type='NORMAL'); return np.array(i.pixels[:], 'f').reshape(gr, gr, 4)[..., :3]
    aus['tn'] = normalen(None, 0) if hoch else np.tile(np.array([.5, .5, 1], 'f'), (gr, gr, 1))
    for o, h in andere: o.hide_render = h
    return aus


def fuelle(bild, maske, n=12):
    """Farbe über die Inselränder hinaus ziehen (gegen Nähte beim Verkleinern)."""
    from scipy.ndimage import distance_transform_edt
    i = distance_transform_edt(~maske, return_distances=False, return_indices=True); return bild[i[0], i[1]]


def hoehe_auf_normale(tn, h, staerke):
    """Höhenbild (Texel) als feine Neigung auf die Tangenten-Normalen legen."""
    dx = np.roll(h, -1, 1) - np.roll(h, 1, 1); dy = np.roll(h, -1, 0) - np.roll(h, 1, 0); n = tn * 2 - 1; n = np.stack([n[..., 0] - dx * staerke, n[..., 1] - dy * staerke, n[..., 2]], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return n * .5 + .5


def rauschen(P, skala, saat=0, okt=3):
    """Weiches 3D-Rauschen an Punkten (…,3) -> 0..1."""
    r = np.random.default_rng(saat); G = r.random((32, 32, 32)); s = 0; w = 1; ges = 0
    for o in range(okt):
        q = P * skala * 2 ** o + o * 7.3; i = np.floor(q).astype(int); f = q - i; f = f * f * (3 - 2 * f); v = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1): v = v + G[(i[..., 0] + a) % 32, (i[..., 1] + b) % 32, (i[..., 2] + c) % 32] * np.where(a, f[..., 0], 1 - f[..., 0]) * np.where(b, f[..., 1], 1 - f[..., 1]) * np.where(c, f[..., 2], 1 - f[..., 2])
        s = s + v * w; ges += w; w *= .5
    return s / ges


def stufe(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def misch(a, b, t): return a + (b - a) * t[..., None]


def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)


def als_bild(name, f, pfad, daten=False, art='WEBP', guete=88):
    from PIL import Image
    b = (np.clip(f if daten else srgb(f), 0, 1) * 255 + .5).astype('uint8')[::-1]; Image.fromarray(b).save(pfad, quality=guete); i = bpy.data.images.load(pfad); i.name = name; i.colorspace_settings.name = 'Non-Color' if daten else 'sRGB'; return i


def material(name, farbe_, orm, tn, alpha=None):
    """PBR-Material aus fertigen Bildern (Farbe, AO/Rauheit/Metall, Normale), so dass der glTF-Export es versteht."""
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; f = t.nodes.new('ShaderNodeTexImage'); f.image = farbe_; t.links.new(f.outputs[0], b.inputs['Base Color']); o = t.nodes.new('ShaderNodeTexImage'); o.image = orm; s = t.nodes.new('ShaderNodeSeparateColor'); t.links.new(o.outputs[0], s.inputs[0]); t.links.new(s.outputs[1], b.inputs['Roughness']); t.links.new(s.outputs[2], b.inputs['Metallic'])
    n = t.nodes.new('ShaderNodeTexImage'); n.image = tn; k = t.nodes.new('ShaderNodeNormalMap'); t.links.new(n.outputs[0], k.inputs[1]); t.links.new(k.outputs[0], b.inputs['Normal']); return m
