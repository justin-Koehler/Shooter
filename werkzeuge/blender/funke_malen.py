"""Malt Funke: ein Texturblatt für die ganze Figur (xatlas), Farbe je Texel aus Ruhelage, Falten, Umgebungsverdeckung und
Kanten – handgemalt: Oberkanten heller, Unterseiten dunkler, Schatten violett, Abrieb und Ruß. Leuchtendes bleibt ohne Bild."""
import os, math
import numpy as np
import bpy
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
from funke_form import norm, stufe, rausch, fbm, eckennormalen, hartnormalen

hexf = lambda h: np.array([int(h[k:k + 2], 16) / 255 for k in (0, 2, 4)])
mix = lambda a, b, t: a * (1 - np.asarray(t)[..., None]) + b * np.asarray(t)[..., None]
VIOLETT = np.array([0.50, 0.40, 0.70])
LEUCHT = ('leucht', 'licht', 'glimm')


def szene(Vs, Fs):
    s = rtcs.EmbreeScene()
    T = np.concatenate([v[f] for v, f in zip(Vs, Fs)]).astype(np.float32)
    TriangleMesh(s, T)
    return s


def _halbkugel(n, k, saat):
    r = np.random.default_rng(saat)
    out = []
    a = norm(np.cross(n, np.where(np.abs(n[:, :1]) < 0.7, [[1.0, 0, 0]], [[0, 1.0, 0]]))); b = np.cross(n, a)
    for j in range(k):
        u, w = (j + r.random(len(n))) / k, r.random(len(n)) * 2 * np.pi
        q = np.sqrt(u)
        out.append(a * (q * np.cos(w))[:, None] + b * (q * np.sin(w))[:, None] + n * np.sqrt(1 - u)[:, None])
    return out


def offen(s, P, N, k, weit, saat=1, ab=0.0012):
    """Anteil freier Strahlen in die Halbkugel um N bis zur Entfernung 'weit' (nahe Treffer zählen voll, ferne weniger)."""
    o = (P + N * ab).astype(np.float32); z = np.zeros(len(P))
    for d in _halbkugel(N, k, saat):
        t = s.run(o, d.astype(np.float32), query='DISTANCE')
        z += np.clip(t / weit, 0, 1) ** 0.8
    return z / k


def verdecktes_weg(netze, k=40):
    """Wirft Dreiecke weg, die von außen nie zu sehen sind (nur gegen das eigene Glied geprüft, denn Glieder schwingen)."""
    s = szene([m.V for m in netze], [m.F for m in netze])
    for m in netze:
        c = m.V[m.F].mean(1); n = norm(np.cross(m.V[m.F[:, 1]] - m.V[m.F[:, 0]], m.V[m.F[:, 2]] - m.V[m.F[:, 0]]))
        frei = np.zeros(len(c), bool); o = (c + n * 0.0006).astype(np.float32)
        for d in _halbkugel(n, k, 3):
            frei |= s.run(o, d.astype(np.float32), query='INTERSECT') < 0
        ecke = np.zeros(len(m.V), bool); ecke[m.F[frei]] = True          # ein Ring Nachbarn bleibt
        ok = ecke[m.F].any(1) & (m.F[:, 0] != m.F[:, 1]) & (m.F[:, 1] != m.F[:, 2]) & (m.F[:, 0] != m.F[:, 2])
        eins = np.zeros(len(m.F), bool); eins[np.unique(np.sort(m.F, 1), axis=0, return_index=True)[1]] = True; ok &= eins      # doppelte Flächen
        m.F = m.F[ok]
        if m.EN is not None: m.EN = m.EN[ok]
        u, inv = np.unique(m.F, return_inverse=True)
        m.V, m.N, m.Q, m.H, m.innen, m.F = m.V[u], m.N[u], m.Q[u], m.H[u], m.innen[u], inv.reshape(-1, 3)
    return [m for m in netze if len(m.F)]


def _raster(UV, F, gr):
    """Texel -> (Dreieck, baryzentrische Gewichte); −1 = leer."""
    tri = np.full((gr, gr), -1, np.int32); bar = np.zeros((gr, gr, 3), np.float32)
    P = UV * gr - 0.5
    for i, (a, b, c) in enumerate(P[F]):
        x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int)
        x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, gr - 1), min(y1, gr - 1)
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        de = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(de) < 1e-12: continue
        u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / de
        v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / de
        w = 1 - u - v
        rand = 0.6 / max(1.0, math.sqrt(abs(de)))
        ok = (u >= -rand) & (v >= -rand) & (w >= -rand)
        neu = ok & ((tri[y0:y1 + 1, x0:x1 + 1] < 0) | ((u >= 0) & (v >= 0) & (w >= 0)))
        tri[y0:y1 + 1, x0:x1 + 1][neu] = i
        bar[y0:y1 + 1, x0:x1 + 1][neu] = np.stack([u, v, w], -1)[neu]
    return tri, bar


class Texel:
    """Was ein Malpinsel sieht: Q Ruhelage, P Ort, N Normale, H Faltenhöhe (m), ao 0..1, kante 0..1, licht (Feinlicht)."""


def blatt(netze, gr=2048, strahlen=40, ueber=1.0):
    """UV für alle Netze ohne Leuchten, malt das Blatt. -> Bild (gr, gr, 3) uint8; setzt je Netz: Fv, Vv (Ecke je UV-Punkt), UV"""
    import xatlas
    M = [m for m in netze if not m.art.startswith(LEUCHT)]
    at = xatlas.Atlas()
    for m in M:
        # Haarrisse zwischen gleichen Orten schließen, damit Karten groß bleiben
        at.add_mesh((m.V * m.dichte).astype(np.float32), m.F.astype(np.uint32), m.N.astype(np.float32))
    co = xatlas.ChartOptions(); co.max_cost = 3.0; co.normal_deviation_weight = 1.2; co.normal_seam_weight = 0.5; co.max_iterations = 2
    po = xatlas.PackOptions(); po.padding = 3; po.bilinear = True; po.create_image = False
    fl = sum((np.linalg.norm(np.cross(m.V[m.F[:, 1]] - m.V[m.F[:, 0]], m.V[m.F[:, 2]] - m.V[m.F[:, 0]]), axis=1).sum() / 2) * m.dichte ** 2 for m in M)
    po.texels_per_unit = math.sqrt(gr * gr * 0.66 / fl)
    at.generate(co, po)
    print('  Blatt %dx%d, Fläche %.2f m², %d Karten, Füllung %.2f' % (at.width, at.height, fl, at.chart_count, at.utilization))
    UV, F, welche, off = [], [], [], 0
    for i, m in enumerate(M):
        vm, fi, uv = at.get_mesh(i)
        m.Vv = vm.astype(np.int64); m.Fv = fi.astype(np.int64); m.UV = uv
        UV.append(uv); F.append(m.Fv + off); welche.append(np.full(len(m.F), i)); off += len(uv)
    UV, F, welche = np.concatenate(UV), np.concatenate(F), np.concatenate(welche)
    ziel, gr = gr, int(gr * ueber) // 2 * 2
    s = szene([m.V for m in netze], [m.F for m in netze])
    ecke = lambda f: np.concatenate([f(m) for m in M])                      # (Dreiecke, 3, k)
    EV, EQ = ecke(lambda m: m.V[m.F]), ecke(lambda m: m.Q[m.F])
    EN = ecke(lambda m: m.EN if m.EN is not None else m.N[m.F]); EH = ecke(lambda m: m.H[m.F])

    def werte(g):
        tri, bar = _raster(UV, F, g); y, x = np.nonzero(tri >= 0); t = tri[y, x]; b = np.clip(bar[y, x], 0, 1); b = b / b.sum(1, keepdims=True)
        ip = lambda E: (E[t] * (b[..., None] if E.ndim == 3 else b)).sum(1)
        return tri, y, x, t, ip
    klein = gr // 2                                                       # Verdeckung und Kanten in halber Auflösung
    tri, y, x, t, ip = werte(klein)
    P, N = ip(EV), norm(ip(EN)); G = norm(np.cross(EV[t, 1] - EV[t, 0], EV[t, 2] - EV[t, 0]))
    ao = offen(s, P + G * 0.001, N, strahlen, 0.22)
    # Kante: wie schnell trifft man von innen wieder nach draußen?
    ka = 1 - offen(s, P, -N, 14, 0.030, 5, 0.0006)
    # Kanten: zurück durch die Wand heißt dünn oder Ecke; Mitte großer Flächen ist 0
    bilder = []
    for w in (ao, ka):
        B = np.zeros((klein, klein)); B[y, x] = w; m0 = tri >= 0
        B = ndimage.gaussian_filter(B * m0, 0.9) / np.maximum(ndimage.gaussian_filter(m0 * 1.0, 0.9), 1e-3)
        i = ndimage.distance_transform_edt(~m0, return_distances=False, return_indices=True)
        bilder.append(B[i[0], i[1]])
    tri, y, x, t, ip = werte(gr)
    f = [ndimage.map_coordinates(B, [(y + 0.5) / 2 - 0.5, (x + 0.5) / 2 - 0.5], order=1, mode='nearest') for B in bilder]
    P, Q, N, H = ip(EV), ip(EQ), norm(ip(EN)), ip(EH)
    bild = np.zeros((gr, gr, 3)); wer = welche[t]; farbe = np.zeros((len(t), 3))
    L = norm(np.array([-0.45, -0.55, 0.75]))
    for i, m in enumerate(M):
        k = np.nonzero(wer == i)[0]
        if not len(k): continue
        T = Texel(); T.P, T.Q, T.N, T.H, T.ao, T.kante = P[k], Q[k], N[k], H[k], f[0][k], np.clip(f[1][k], 0, 1)
        T.licht = np.zeros(len(k)); T.innen = np.zeros(len(k)); T.m = m; T.N0 = T.N @ m.R0 if m.R0 is not None else T.N
        if m.fein is not None:
            d, j = cKDTree(m.fein[0]).query(T.P, k=6)
            g = 1 / (d + 4e-4) * np.clip((m.fein[1][j] * T.N[:, None]).sum(2), 0.02, 1); g /= g.sum(1, keepdims=True)
            nf = norm((m.fein[1][j] * g[..., None]).sum(1)); T.H = (m.fein[2][j] * g).sum(1); T.innen = (m.fein[3][j] * g).sum(1)
            T.licht = (nf - T.N) @ L
        farbe[k] = male(T, m)
    bild[y, x] = farbe
    m0 = tri >= 0
    i = ndimage.distance_transform_edt(~m0, return_distances=False, return_indices=True)
    B = Image.fromarray((np.clip(bild[i[0], i[1]], 0, 1) * 255 + 0.5).astype(np.uint8))
    return B if gr == ziel else B.resize((ziel, ziel), Image.LANCZOS)


# Abrieb je Art: (Kantenfarbe, Stärke, Feinlicht, Pinsel)
ART = {'stoff': ('ffe2c0', 0.10, 0.55, 0.075), 'leder': ('c08a5c', 0.42, 0.40, 0.09), 'gummi': ('8b8694', 0.26, 0.25, 0.06), 'metall': ('ffffff', 0.55, 0.25, 0.08),
       'stahl': ('f2ecff', 0.50, 0.25, 0.09), 'lack': ('ffd9b8', 0.38, 0.20, 0.05), 'haut': ('ffd2b0', 0.0, 0.18, 0.018), 'haar': ('a0705a', 0.25, 0.5, 0.06), 'kunst': ('d8d4de', 0.30, 0.2, 0.04), 'glas': ('ffffff', 0.2, 0.0, 0.0),
       'auge': ('ffffff', 0.0, 0.0, 0.0)}


def male(T, m):
    c = np.broadcast_to(hexf(m.farbe), T.P.shape).copy()
    kf, ks, fl, pi = ART.get(m.art, ('ffffff', 0.2, 0.3, 0.05))
    if m.mal is not None:
        c = m.mal(T, c)
    if m.art == 'auge':
        return c * (0.62 + 0.38 * stufe(0.05, 0.5, T.ao))[:, None]
    # Pinsel: ruhige, gestreckte Farbflecken; dazu wenig feines Korn
    p = fbm(T.Q * [1, 1, 0.55], 26, 7, 3); korn = rausch(T.Q, 420, 3)
    c = c * (1 + pi * p + 0.012 * korn)[:, None]
    # gemaltes Licht: Falten, oben hell, unten dunkel
    c = c * (1 + np.clip(T.H / 0.007, -1.3, 1.2) * (0.17 if m.art == 'stoff' else 0.10) + np.clip(T.licht, -0.5, 0.5) * fl)[:, None]
    c = c * (1 + 0.10 * T.N[:, 2] + 0.05 * np.clip(-T.N[:, 1], -1, 1))[:, None]
    # Kanten: abgerieben, unregelmäßig, oben stärker
    k = stufe(0.42, 0.80, T.kante + 0.16 * fbm(T.Q, 60, 11, 2)) * stufe(0.35, 0.75, T.ao) * (0.6 + 0.4 * np.clip(T.N[:, 2] + 0.5, 0, 1))
    c = mix(c, 1 - (1 - c) * (1 - hexf(kf) * 0.62), k * ks)
    # Verdeckung: violett statt schwarz
    a = 1 - stufe(0.10, 0.74, T.ao)
    if m.art == 'haut':
        c = c * mix(np.ones(3), np.array([0.70, 0.40, 0.42]), a * 0.75)
    else:
        c = c * mix(np.ones(3), VIOLETT, a * 0.85)
    return np.clip(c, 0.012, 1)


# ------------------------------------------------------------------------------------------------ nach Blender

def material(art, farbe, bild=None):
    n = '%s_%s' % (art, farbe)
    m = bpy.data.materials.get(n)
    if m and (bild is None) == (m.get('blatt') is None):
        m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*(hexf(farbe) ** 2.2), 1); return m
    m = bpy.data.materials.new(n)
    c = hexf(farbe) ** 2.2
    m.diffuse_color = (*c, 1); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1)
    if bild is not None:
        m['blatt'] = 1
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bild
        m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m


def objekt(name, netze, pivot, bild):
    """Alle Netze eines Glieds -> ein bpy-Objekt mit Ursprung am Gelenk, UV und fertigen Normalen."""
    V, F, U, EN, mi, mats, off = [], [], [], [], [], [], 0
    for m in netze:
        le = m.art.startswith(LEUCHT)
        mt = material(m.art, m.farbe if le else 'fffffe', None if le else bild)
        if mt not in mats: mats.append(mt)
        V.append(m.V); F.append(m.F + off); off += len(m.V)
        U.append(np.zeros((len(m.F), 3, 2)) if le else m.UV[m.Fv]); EN.append(m.EN if m.EN is not None else m.N[m.F])
        mi.append(np.full(len(m.F), mats.index(mt)))
    V, F, U, EN, mi = [np.concatenate(x) for x in (V, F, U, EN, mi)]
    me = bpy.data.meshes.new('netz_' + name)
    me.from_pydata((V - np.asarray(pivot, float)).tolist(), [], F.tolist())
    for mt in mats: me.materials.append(mt)
    me.polygons.foreach_set('material_index', mi.astype(np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    uv = me.uv_layers.new(name='UVMap'); W = U.reshape(-1, 2).copy(); W[:, 1] = 1 - W[:, 1]
    uv.data.foreach_set('uv', W.astype(np.float32).ravel())
    me.update()
    me.normals_split_custom_set(EN.reshape(-1, 3).tolist())
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = tuple(pivot)
    return o
