"""HELIOS-Fahndungsdrohne im gemalten Stil (doku/art/gemalter-stil.md). Von Justin abgenommen (31.12.). Im Spiel: quelle/drohne.js.

python3 fahndungsdrohne.py ausgabeordner   -> Bilder und fahndungsdrohne.glb
python3 fahndungsdrohne.py spiel           -> modelle/drohne.glb (braucht zusätzlich xatlas), danach npm run bauen
Maße: 1 Einheit = 3 cm im Spiel (Spannweite rund 90 cm). Front nach -y, z oben.
"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stil_figur as S
import bpy
from mathutils import Vector
A, hexf, mix, stufe = S.A, S.hexf, S.mix, S.stufe

ROTOR = (11.2, .9)      # Mitte des Mantelrotors (x, y)
SCHRITT = .11


def form():
    return S.Form((17.2, -10, 12.5, -7, 8.5), SCHRITT)


def rohr(f, cx, cy, z, R, dick, hoch, r=.18):
    """Ringmantel: Wand der Breite 2*dick, Höhe 2*hoch um den Radius R."""
    a = np.abs(np.hypot(f.X - cx, f.Y - cy) - R) - dick + r; b = np.abs(f.Z - z) - hoch + r
    return np.minimum(np.maximum(a, b), 0) + np.hypot(np.maximum(a, 0), np.maximum(b, 0)) - r


def stab(f, a, b, ra, rb=None):
    a, b = np.array(a, 'f'), np.array(b, 'f'); e = b - a; P = np.stack([f.X - a[0], f.Y - a[1], f.Z - a[2]], -1)
    t = np.clip(P @ e / (e @ e), 0, 1); return np.linalg.norm(P - t[..., None] * e, axis=-1) - (ra + ((rb or ra) - ra) * t)


def schale():
    f = form(); k = f.koerper
    # Rumpf: flacher Keil, vorn breit und stumpf, hinten spitz
    f.dazu(k([(0, -6.2, 2.4), (3.4, -5.6, 2.0), (4.9, -2.5, 1.2), (0, -3, 4.4), (3.0, -.5, 3.7), (0, 1, 4.6), (4.4, 1.5, .9), (1.4, 8.6, 1.6), (0, 9.4, 2.0),
               (3.4, -5.6, .4), (4.9, -2.5, -.2), (4.4, 1.5, -.3), (1.4, 8.6, .8), (0, -6.4, .6), (0, 9.4, .9)], .22, True))
    # Brauenhaube über dem Sensor, schiebt sich nach vorn
    f.dazu(k([(0, -8.3, 2.5), (3.2, -7.0, 1.9), (3.9, -4.6, 2.1), (0, -5.0, 4.2), (2.7, -3.6, 3.7), (0, -7.9, 3.2), (3.0, -6.6, 2.5)], .18, True), .25)
    # Wangenplatten neben dem Auge
    f.dazu(k([(3.0, -7.0, .9), (4.4, -5.4, 1.2), (5.0, -2.8, .6), (4.6, -2.6, -1.6), (3.4, -5.8, -2.0), (2.9, -6.8, -.8), (2.6, -4, 0), (3.2, -3, -1.4)], .16), .12)
    # Fugen
    f.weg(np.maximum(np.abs(f.Y - 2.6) - .09, 2.2 - f.Z), .05)
    f.weg(np.maximum(np.abs(f.X - 2.1 - .12 * f.Y) - .08, 2.6 - f.Z), .05)
    # Mantel um den Rotor, außen mit Schulterplatte
    cx, cy = ROTOR
    f.dazu(rohr(f, cx, cy, .6, 4.5, .55, 1.15), .1)
    f.dazu(np.maximum(rohr(f, cx, cy, .75, 4.95, .45, 1.5, .3), (cx + 2.4) - f.X), .15)
    f.weg(np.maximum(np.abs(f.Y - cy) - .1, np.abs(f.X - cx) * 0 + (cx + 2.0) - f.X), .05)
    # Heckflosse
    f.dazu(k([(0, 5.6, 2.6), (.32, 5.8, 2.4), (0, 9.2, 6.4), (.22, 9.0, 6.0), (0, 10.6, 6.2), (.22, 10.4, 6.0), (0, 9.4, 1.9), (.32, 9.2, 1.9)], .08, True), .2)
    return f


def mechanik():
    f = form(); k = f.koerper; cx, cy = ROTOR
    f.dazu(k([(0, -5.8, .9), (3.0, -5.2, .5), (4.0, -1, .2), (3.2, 4, .2), (1.2, 8, .9), (0, 8.4, .9), (0, -5.4, -2.4), (2.4, -4.6, -2.8), (2.9, 0, -2.9), (2.0, 4, -1.6), (0, 4.6, -1.9)], .15, True))
    f.dazu(rohr(f, 0, 0, 0, 0, 0, 0) * 0 + np.maximum(np.abs(np.hypot(f.X, f.Z + .3) - 2.55) - .42, np.abs(f.Y + 6.0) - .9) - .08, .1)   # Fassung des Sensors
    f.weg(np.maximum(np.hypot(f.X, f.Z + .3) - 2.1, np.abs(f.Y + 6.8) - 1.6), .08)
    # Arme: zwei Streben je Seite, nach hinten gepfeilt
    for y0, z0, z1 in ((-2.2, -.2, .5), (2.8, -.6, .2)):
        f.dazu(stab(f, (3.2, y0, z0), (cx - 3.8, cy + (y0 - .3) * .55, z1), .75, .48), .2)
    f.dazu(stab(f, (5.2, -1.5, 0), (5.2, 2.2, -.3), .3), .15)
    # Nabe, Speichen, Gelenk
    f.dazu(stab(f, (cx, cy, -.1), (cx, cy, 1.0), 1.15, .9), .1)
    f.dazu(stab(f, (cx, cy, 1.0), (cx, cy, 1.6), .5, .15), .1)
    for w in (90, 210, 330):
        w = np.radians(w); f.dazu(stab(f, (cx, cy, -.35), (cx + 4.2 * np.cos(w), cy + 4.2 * np.sin(w), -.35), .24), .08)
    f.dazu(f.kugel((3.5, .2, -.3), 1.25), .2)
    # Kinn: kurzer Werfer, darunter nichts Spitzes
    f.dazu(stab(f, (0, -2.5, -3.1), (0, -6.4, -3.4), .75, .55), .2).dazu(stab(f, (0, -6.0, -3.38), (0, -7.0, -3.45), .7), .05)
    f.weg(f.kugel((0, -7.1, -3.45), .38), .05)
    # Landekufen als kurze Krallen
    f.dazu(stab(f, (2.4, .5, -2.4), (4.0, 1.6, -4.8), .48, .3), .2).dazu(stab(f, (4.0, 1.6, -4.8), (3.9, 3.6, -5.0), .3, .16), .1)
    # Antenne
    f.dazu(stab(f, (1.6, 6.0, 1.6), (2.6, 10.8, 4.2), .16, .08), .1)
    return f


def blaetter():
    f = form(); cx, cy = ROTOR; g = None
    for w in (20, 140, 260):
        w = np.radians(w); u = (f.X - cx) * np.cos(w) + (f.Y - cy) * np.sin(w); v = -(f.X - cx) * np.sin(w) + (f.Y - cy) * np.cos(w)
        breit = .35 + .85 * np.sin(np.pi * np.clip((u - .8) / 3.1, 0, 1)) ** .8
        d = np.maximum.reduce([np.abs(v - .12 * u) - breit, np.abs(f.Z - .55 - .10 * v) - .13, .8 - u, u - 3.85])
        g = d if g is None else np.minimum(g, d)
    f.f = g.astype('f'); return f


def zier():
    """Leuchtende Teile: Sensor, Streifen auf den Schulterplatten und am Rumpf."""
    f = form(); cx, cy = ROTOR
    aussen = np.maximum(rohr(f, cx, cy, .75, 5.28, .2, .34, .08), np.maximum((cx + 3.0) - f.X, np.abs(f.Y - cy) - 2.9))
    f.f = aussen.astype('f')
    f.dazu(stab(f, (4.75, -2.4, .75), (4.35, 1.4, .55), .24), .02)
    f.dazu(stab(f, (.0, 8.9, 5.7), (.0, 10.3, 6.1), .36), .02)
    return f


def malen(f, ton, hell, dunkel, saat, n=5200, tiefe=.3, licht=.35):
    V, T = f.netz(glaetten=4); m = S.Malen(V, T, saat); P = V
    c = np.broadcast_to(hexf(ton), P.shape) * (1 + .09 * S.rausch(m.S * [1, 1, 1], .35, saat) + .05 * S.rausch(m.S, 1.1, saat + 1))[:, None]
    c = mix(c, hexf(dunkel), stufe(.2, -.9, m.N[:, 2]) * .45)               # Unterseiten dunkler
    m.grund(c, tiefe, licht)
    m.richtung(1, A(.12, 1, .1)); ring = np.hypot(np.abs(P[:, 0]) - ROTOR[0], P[:, 1] - ROTOR[1])
    m.richtung(stufe(5.9, 5.3, ring), np.c_[-(P[:, 1] - ROTOR[1]), np.abs(P[:, 0]) - ROTOR[0], 0 * ring] / np.maximum(ring, .1)[:, None])
    m.striche(n, 1.9, .55, .55, farbe=None, streu=.11, warm=.035, wink=.2)
    m.striche(n // 3, 1.0, .25, .45, farbe=lambda j: m.C[j] * .7 + hexf(hell) * .3 if m.N[j, 2] > .2 else m.C[j] * .8 + hexf(dunkel) * .2, streu=.04)
    return m


def teile(angriff=False):
    s = malen(schale(), 'd8d1c3', 'fbf3e2', '7d7596', 3)
    V = s.V; X = np.abs(V[:, 0]); ring = np.hypot(X - ROTOR[0], V[:, 1] - ROTOR[1])
    s.C = mix(s.C, hexf('57505f'), stufe(4.45, 4.15, ring) * .9)                        # Innenwand der Mäntel dunkel
    s.C = mix(s.C, hexf('8b8496'), stufe(.55, .2, np.abs(V[:, 1] - 4.9 - .25 * X)) * stufe(5, 4.5, X) * .8)  # dunkles Band am Heck
    s.C = mix(s.C, hexf('3b3540'), np.clip(-s.kante * 1.6 - .25, 0, 1) * .8)             # Fugen nachgezogen
    s.C = mix(s.C, hexf('fff6e4'), np.clip(s.kante * 1.3 - .35, 0, 1) * .6)              # helle Kanten
    for P_, br in (([(.0, -4.6, 4.3), (1.6, -3.9, 4.1), (3.6, -4.8, 2.5)], .09), ([(3.6, -.6, 2.9), (4.4, 1.0, 1.4), (4.0, 2.2, 1.0)], .08),
                   ([(1.0, -1.0, 4.6), (1.5, .4, 4.6)], .06), ([(14.2, -1.6, 1.9), (15.6, .2, 1.9)], .08), ([(7.6, 3.4, 1.8), (9.0, 4.8, 1.8)], .07)):
        s.linie(P_, br, '5a5266', .8)
    d = malen(mechanik(), '37333f', '6d6880', '1b1822', 5, 4200)
    r = malen(blaetter(), '55505f', '9a95a6', '2a2733', 7, 900)
    z = malen(zier(), 'd8231c' if angriff else 'f08a1e', 'ff7a5c' if angriff else 'ffc45e', '7a1410' if angriff else 'a84e0c', 9, 600, .1, .1)
    # Sensor: Linse mit dunklem Rand, heißem Kern und einem Glanzpunkt
    P, T, _ = S.auge((0, -5.7, -.3), 2.15, 1, blick=(.02, 0))
    u, w = P[:, 0], P[:, 2] + .3; rad = np.hypot(u, w); e = ('ff2a1e', 'ffd0b0', '57060a') if angriff else ('ff8d12', 'ffe9a8', '5a2504')
    c = mix(np.broadcast_to(hexf(e[0]), P.shape).copy(), hexf(e[1]), stufe(.85, .25, rad))
    c = mix(c, hexf(e[2]), stufe(1.2, 1.6, rad)); c = mix(c, hexf('140c10'), stufe(.09, .04, np.abs(rad - 1.12)) * .7)
    c = mix(c, hexf('fff8ee'), stufe(.34, .22, np.hypot(u + .55, w - .6)))
    return {'schale': (s.V, s.T, s.C, 'haar'), 'mechanik': (d.V, d.T, d.C, 'stoff'), 'blaetter': (r.V, r.T, r.C, 'stoff'), 'zier': (z.V, z.T, z.C, 'glut'), 'sensor': (P, T, c, 'glut')}


def netz_objekt(name, v, t, c, mat):
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], t.tolist()); me.polygons.foreach_set('use_smooth', np.ones(len(t), bool))
    f = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); f.data.foreach_set('color', np.c_[np.clip(c, 0, 1) ** 2.2, np.ones(len(c))].astype('f').ravel()); me.materials.append(mat)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o


def stoff(name, rau, spiegel, glut=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; at = m.node_tree.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'c'
    b.inputs['Roughness'].default_value = rau; b.inputs['Specular IOR Level'].default_value = spiegel; m.node_tree.links.new(at.outputs[0], b.inputs['Base Color'])
    if glut: m.node_tree.links.new(at.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = glut
    return m


def szene(T_, grau=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mats = {'haar': stoff('schale', .55, .3), 'stoff': stoff('mechanik', .6, .25), 'glut': stoff('glut', .25, .5, 1.0)}
    if grau:
        g = bpy.data.materials.new('grau'); g.use_nodes = True; b = g.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.36, .355, .35, 1); b.inputs['Roughness'].default_value = .9
        mats = dict.fromkeys(mats, g)
    return {n: netz_objekt(n, v, t, c, mats[m]) for n, (v, t, c, m) in T_.items()}


def bild(T_, pfad, grad, hoch, groesse=(1200, 800), grau=False, abstand=110, himmel=(.23, .36, .55)):
    """Kamera kreist um die Drohne: grad = Drehung von vorn, hoch = Blickwinkel (+ von oben)."""
    szene(T_, grau); Sz = bpy.context.scene; a, h = np.radians(grad), np.radians(hoch)
    ziel = Vector((0, .8, .2)); ort = ziel + Vector((np.sin(a) * np.cos(h), -np.cos(a) * np.cos(h), np.sin(h))) * abstand
    cam = bpy.data.cameras.new('c'); cam.lens = 105; cam.sensor_width = 36; c = bpy.data.objects.new('c', cam); c.location = ort; c.rotation_euler = (ziel - ort).to_track_quat('-Z', 'Y').to_euler(); Sz.collection.objects.link(c); Sz.camera = c
    for p, gr, en, fa in (((-56, -38, 44), 22, 58000, (1, .88, .72)), ((48, -46, -4), 50, 11000, (.80, .80, 1)), ((42, 34, 18), 12, 52000, (1, .70, .45)), ((-8, -10, -45), 30, 14000, (1, .66, .45))):
        l = bpy.data.lights.new('l', 'AREA'); l.size = gr; l.energy = en; l.color = fa; q = bpy.data.objects.new('l', l); q.location = p; q.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); Sz.collection.objects.link(q)
    w = bpy.data.worlds.new('w'); Sz.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*himmel, 1)
    Sz.render.engine = 'CYCLES'; Sz.cycles.samples = 24; Sz.cycles.max_bounces = 4; Sz.cycles.use_denoising = True; Sz.view_settings.view_transform = 'Standard'
    Sz.render.resolution_x, Sz.render.resolution_y = groesse; Sz.render.filepath = os.path.abspath(pfad); bpy.ops.render.render(write_still=True)


def glb(T_, pfad, ziel=14000):
    """Vereinfachte Fassung mit Punktfarben, in Metern. Textur und Gelenke kommen beim Einbau."""
    o = szene(T_); alle = sum(len(q[1]) for q in T_.values())
    for x in o.values():
        x.scale = (.03,) * 3; m = x.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, ziel / alle)
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(pfad), export_apply=True)


def spielmodell(pfad, gr=512, m_je_einheit=.03):
    """modelle/drohne.glb fürs Spiel: Rumpf, Leuchtteile und zwei Rotoren, vereinfacht, alle auf einem gemalten Blatt."""
    import xatlas
    from PIL import Image
    from scipy.spatial import cKDTree
    from scipy.ndimage import distance_transform_edt
    T_ = teile(); nabe = np.array([ROTOR[0], ROTOR[1], .55])
    ziel = dict(schale=2600, mechanik=1500, blaetter=300, zier=260, sensor=240)
    bpy.ops.wm.read_factory_settings(use_empty=True)

    def weniger(v, t, n):
        o = netz_objekt('x', v, t, np.ones((len(v), 3)), bpy.data.materials.new('x')); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, n / len(t)); m.use_collapse_triangulate = True
        e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
        a = np.array([q.co[:] for q in e.vertices]); b = np.array([q.vertices[:] for q in e.loop_triangles]); bpy.data.objects.remove(o); return a, b
    stuecke = []
    for name, (v, t, c, _) in T_.items():
        a, b = weniger(v, t, ziel[name])
        if name == 'blaetter':
            for seite, knoten in ((1, 'rotor_l'), (-1, 'rotor_r')):
                wahl = b[(a[b][:, :, 0] * seite > 0).all(1)]; u, inv = np.unique(wahl, return_inverse=True); stuecke.append((knoten, a[u], inv.reshape(-1, 3), v, c))
        else:
            stuecke.append(('glut' if name in ('zier', 'sensor') else 'drohne', a, b, v, c))
    at = xatlas.Atlas()
    for _, a, b, _, _ in stuecke: at.add_mesh(a.astype('f4'), b.astype('u4'))
    po = xatlas.PackOptions(); po.resolution = gr; po.padding = 2; at.generate(pack_options=po)
    bild_ = np.zeros((gr, gr, 3)); da = np.zeros((gr, gr), bool); fertig = []
    for i, (knoten, a, b, v, c) in enumerate(stuecke):
        vm, ti, uv = at.get_mesh(i); ti = ti.astype(int); P = a[vm]; px = uv * [at.width, at.height]; px *= gr / max(at.width, at.height)
        k = cKDTree(v); ort, wo = [], []
        for f in ti:
            p, q, r = px[f]; x0, y0 = np.floor(np.minimum(np.minimum(p, q), r)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(p, q), r)).astype(int); X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); X, Y = X.ravel(), Y.ravel()
            de = (q[1] - r[1]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[1] - r[1])
            if abs(de) < 1e-9: continue
            w0 = ((q[1] - r[1]) * (X + .5 - r[0]) + (r[0] - q[0]) * (Y + .5 - r[1])) / de; w1 = ((r[1] - p[1]) * (X + .5 - r[0]) + (p[0] - r[0]) * (Y + .5 - r[1])) / de; w = np.stack([w0, w1, 1 - w0 - w1], 1); g = (w > -.05).all(1) & (X >= 0) & (Y >= 0) & (X < gr) & (Y < gr)
            ort.append(w[g] @ P[f]); wo.append(np.c_[Y[g], X[g]])
        ort, wo = np.concatenate(ort), np.concatenate(wo); d, j = k.query(ort, k=3); g = 1 / (d + .01); bild_[wo[:, 0], wo[:, 1]] = (c[j] * g[..., None]).sum(1) / g.sum(1)[:, None]; da[wo[:, 0], wo[:, 1]] = True
        fertig.append((knoten, P, ti, px / gr))
    _, (iy, ix) = distance_transform_edt(~da, return_indices=True); bild_ = np.clip(bild_[iy, ix], 0, 1)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    jpg = pfad + '.jpg'; Image.fromarray((bild_ * 255).astype('u1')).save(jpg, quality=90); blatt = bpy.data.images.load(jpg)
    mats = {}
    for name in ('lack_fffffb', 'leucht_fffffb'):
        m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = blatt
        m.node_tree.links.new(t.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); mats[name] = m
    objekte = {}
    for knoten in ('drohne', 'glut', 'rotor_l', 'rotor_r'):
        stk = [f for f in fertig if f[0] == knoten]; V, T, UV, o = [], [], [], 0
        for _, P, ti, uv in stk: V.append(P); T.append(ti + o); UV.append(uv); o += len(P)
        V, T, UV = np.concatenate(V), np.concatenate(T), np.concatenate(UV)
        mitte = nabe * ([1, 1, 1] if knoten == 'rotor_l' else [-1, 1, 1]) if knoten.startswith('rotor') else np.zeros(3)
        me = bpy.data.meshes.new(knoten); me.from_pydata(((V - mitte) * m_je_einheit).tolist(), [], T.tolist()); me.polygons.foreach_set('use_smooth', np.ones(len(T), bool))
        lage = me.uv_layers.new(); st = UV[T.ravel()]; st = np.c_[st[:, 0], 1 - st[:, 1]]; lage.data.foreach_set('uv', st.astype('f').ravel())
        me.set_sharp_from_angle(angle=np.radians(48)); me.materials.append(mats['leucht_fffffb' if knoten == 'glut' else 'lack_fffffb'])
        obj = bpy.data.objects.new(knoten, me); obj.location = (mitte * m_je_einheit).tolist(); bpy.context.scene.collection.objects.link(obj); objekte[knoten] = obj
    for k in ('glut', 'rotor_l', 'rotor_r'): objekte[k].parent = objekte['drohne']
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(pfad), export_apply=True, export_image_format='JPEG', export_jpeg_quality=88, export_yup=True)
    os.remove(jpg); print('Spielmodell', sum(len(f[2]) for f in fertig), 'Dreiecke', os.path.getsize(pfad), 'Bytes')


if __name__ == '__main__':
    if sys.argv[1] == 'spiel': spielmodell(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'modelle', 'drohne.glb')); sys.exit()
    o = sys.argv[1]; os.makedirs(o, exist_ok=True); ruhe = teile()
    for name, grad, hoch in (('schraeg', 35, 12), ('vorn', 0, 0), ('seite', 90, 3), ('unten', 28, -38), ('oben', 30, 48)):
        bild(ruhe, f'{o}/{name}.png', grad, hoch)
    bild(ruhe, f'{o}/grau.png', 35, 12, grau=True)
    bild(teile(True), f'{o}/angriff.png', 35, -8)
    glb(ruhe, f'{o}/fahndungsdrohne.glb')
    print('Dreiecke dicht', sum(len(q[1]) for q in ruhe.values()))
