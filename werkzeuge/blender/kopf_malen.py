"""Bemalung für die Köpfe aus kopf_basis.py: Haut mit Farbbereichen und Pinselstrichen, Augen mit Hornhaut, Lidschatten und Wimpern, Haarfarbe.

Gilt für jede Figur; Töne und Stellen kommen aus dem Rezept (siehe kopf_funke_farbe.py). Alle Farben sRGB 0..1 je Punkt, ohne gerichteten Schatten.
Jedes Teil ist ein dict: V, F, C (Farbe), rau (Rauheit je Punkt), art (haut, haar, auge, hornhaut, nass).
"""
import os
import numpy as np
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree
from kopf_basis import Kopf, A, norm, stufe, LICHT, DATEN
from stil_figur import Malen, hexf, mix, rausch

dreiecke = lambda F: np.r_[F[:, [0, 1, 2]], F[:, [0, 2, 3]]]
ton = lambda h, n: np.broadcast_to(hexf(h), (n, 3)).copy()
glocke = lambda P, ort, halb, hart=2: np.exp(-(((P - A(*ort)) / A(*halb)) ** 2).sum(1) ** (hart / 2))


def dicht(V, F, n=1, werte=None):
    """Netz verfeinern. werte: je Punkt des Grundnetzes eine Zahl, läuft durch dieselbe Unterteilung."""
    k = Kopf.__new__(Kopf); k.F = F; k.V = V if werte is None else np.c_[werte, 0 * werte, 0 * werte]; k.verfeinern(n)
    return (k.V if werte is None else k.V[:, 0]), k.F


def lippen(alt, F0, stufen):
    """Lippenrot 0..1 je Punkt der verfeinerten Haut, aus der Lippenmaske des MakeHuman-Netzes (CC0)."""
    from PIL import Image
    B = np.asarray(Image.open(DATEN + '/textures/mpfb_lips.jpg').convert('L'), float) / 255; vt, uv, g = [], {}, None
    for l in open(DATEN + '/3dobjs/base.obj'):
        s = l.split()
        if l.startswith('vt '): vt.append((float(s[1]), float(s[2])))
        elif l.startswith('g '): g = s[1]
        elif l.startswith('f ') and g == 'body':
            for e in s[1:]: a = e.split('/'); uv[int(a[0]) - 1] = int(a[1]) - 1
    q = np.array([vt[uv[i]] for i in alt]); h, b = B.shape
    w = B[np.clip(((1 - q[:, 1]) * h).astype(int), 0, h - 1), np.clip((q[:, 0] * b).astype(int), 0, b - 1)]
    for _ in range(stufen): w, F0 = dicht(None, F0, 1, w)                 # einzeln, damit die Punktfolge der des Kopfs gleicht
    return np.clip(w, 0, 1)


def wurzelnah(m, breite, n=60):
    """Vertiefung (-1) bis Kante (+1) in der Größenordnung breite (cm)."""
    G = m.V.copy()
    for _ in range(n): G = m.L @ G
    k = ((m.V - G) * m.N).sum(1)
    for _ in range(4): k = m.L @ k
    return np.clip(k / breite, -1, 1)


# ---------------------------------------------------------------- Augen
def lidrand(V, F, mitte, r, n=120):
    """Sichtbarer Rand der Lidspalte von vorn: n Punkte auf der Lidkante, ab innerem Augenwinkel über das Oberlid (erste Hälfte), zurück über das Unterlid."""
    b = BVHTree.FromPolygons(V.tolist(), F.tolist()); s = np.sign(mitte[0]); c = np.array([mitte[0], mitte[2] - .2]); aus = []
    def haut(x, z):
        h = b.ray_cast((float(x), -60., float(z)), (0., 1., 0.))[0]; q = r * r - (x - mitte[0]) ** 2 - (z - mitte[2]) ** 2
        return h is not None and h[1] < (mitte[1] - np.sqrt(q) if q > 0 else 1e3), h
    for a in np.linspace(np.pi, -np.pi, n, endpoint=False):
        d = A(s * np.cos(a), np.sin(a)); lo, hi = 0., 2.6
        for t in np.arange(.05, 2.6, .05):
            if haut(*(c + d * t))[0]: hi = t; break
            lo = t
        for _ in range(12):
            t = (lo + hi) / 2
            if haut(*(c + d * t))[0]: hi = t
            else: lo = t
        aus.append(np.array(haut(*(c + d * (hi + .004)))[1]))
    P = np.array(aus)
    for _ in range(2): P = .5 * P + .25 * (np.roll(P, 1, 0) + np.roll(P, -1, 0))
    return P


def rohr(P, r, k=10, flach=1.):
    """Dünner Wulst entlang P, läuft an den Enden aus."""
    n = len(P); T = norm(np.gradient(P, axis=0)); N = norm(np.cross(T, A(0, -1, 0))); B = np.cross(T, N); a = np.linspace(0, 2 * np.pi, k, endpoint=False); w = r * np.sin(np.pi * np.linspace(.02, .98, n)) ** .4
    V = P[:, None] + w[:, None, None] * (np.cos(a)[None, :, None] * N[:, None] * flach + np.sin(a)[None, :, None] * B[:, None]); I = np.arange(n * k).reshape(n, k); J = np.roll(I, -1, 1)
    return V.reshape(-1, 3), np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4)


def _kappe(mitte, blick, W, n2, R):
    b = np.linspace(0, 2 * np.pi, n2, endpoint=False); z = norm(A(*blick)); x = norm(np.cross(z, A(0, 0, 1))); y = np.cross(x, z); w, b = [q for q in np.meshgrid(W, b, indexing='ij')]
    D = np.cos(w)[..., None] * z + np.sin(w)[..., None] * (np.cos(b)[..., None] * x + np.sin(b)[..., None] * y); V = (mitte + D * R(w)[..., None]).reshape(-1, 3)
    I = np.arange(w.size).reshape(w.shape); J = np.roll(I, -1, 1); return V, np.stack([I[:-1], I[1:], J[1:], J[:-1]], -1).reshape(-1, 4), w.ravel(), b.ravel()


def auge(V, F, mitte, r, toene, blick=(0, -1, -.1), iris=.44, pupille=.17, wimpern=.26, saat=1, licht=(-.36, .30), mit_iris=True):
    """Ein Auge in der Lidspalte von (V, F). toene = dict(weiss, rand, tief, mitte, hell, kranz, wimper, rosa). licht = Ort des gemalten Lichtpunkts in Irisradien.
    mit_iris=False: nur Augenweiß mit Lidschatten, für das Spiel (dort zeichnet der Shader die Iris).
    Liefert Teile: Augapfel mit vertiefter Iris, gewölbte Hornhaut, Tränenlinie, Tränenkarunkel, Wimpernkranz."""
    t = {k: hexf(v) for k, v in toene.items()}; s = np.sign(mitte[0]); rand = lidrand(V, F, mitte, r); n = len(rand); z = np.random.default_rng(saat)
    oben, unten = rand[:n // 2 + 1], np.r_[rand[n // 2:], rand[:1]]
    W = np.r_[np.linspace(0, iris * 1.15, 90), np.linspace(iris * 1.15, np.pi, 60)[1:]]
    P, Q, w, b = _kappe(mitte, blick, W, 240, lambda w: r * (1 - .085 * stufe(iris, iris * .80, w) + .035 * stufe(iris * .8, pupille, w)))
    # Augenweiß: warm gebrochen, zu den Winkeln rosig
    innen, aussen = rand[0], rand[n // 2]; C = np.broadcast_to(t['weiss'], P.shape).copy()
    d = np.minimum(np.linalg.norm(P - innen, axis=1) / 1.0, np.linalg.norm(P - aussen, axis=1) / .8); C = mix(C, t['rosa'], stufe(1.15, .1, d) * .55)
    # Iris: Farbverlauf, Pinselstreifen strahlenförmig, Kranz um die Pupille, dunkler Rand
    u = np.clip((w - pupille) / (iris - pupille), 0, 1); hoch = np.sin(b) * np.clip(w / iris, 0, 1)                      # hoch: -1 unten .. 1 oben
    st = rausch(np.c_[np.cos(b) * 7, np.sin(b) * 7, u * 1.1], 1., saat); st2 = rausch(np.c_[np.cos(b) * 17, np.sin(b) * 17, u * 1.6], 1., saat + 1)
    I = mix(np.broadcast_to(t['mitte'], P.shape), t['hell'], stufe(.25, -.95, hoch) * .85); I = mix(I, t['tief'], stufe(.0, .9, hoch) * .75)
    I = mix(I, t['hell'], stufe(.05, .6, st) * .55 * stufe(1, .5, u)); I = mix(I, t['tief'], stufe(.0, .6, -st2) * .5); I = mix(I, t['kranz'], stufe(.42 + .16 * st, .05, u) * .6)
    I = mix(I, t['rand'], stufe(.70 + .08 * st2, .95, u) * .92); I = mix(I, hexf('0d0a0b'), stufe(pupille + .012, pupille - .012, w))
    C = mix(C, I, stufe(iris + .025, iris - .02, w) * mit_iris); vorn = P[:, 1] < mitte[1]
    # Schatten des Oberlids, am Lidrand fest
    o = np.argsort(oben[:, 0]); zo = np.interp(P[:, 0], oben[o, 0], oben[o, 2]); sch = stufe(.62, .0, zo - P[:, 2]) * vorn; C = C * (1 - sch[:, None] * A(.60, .64, .60))
    o = np.argsort(unten[:, 0]); zu = np.interp(P[:, 0], unten[o, 0], unten[o, 2]); C = mix(C, C * A(.80, .66, .62), stufe(.14, .0, P[:, 2] - zu) * vorn)
    teile = {'augapfel': dict(V=P, F=Q, C=C, rau=np.full(len(P), .38), art='auge')}
    # Hornhaut: klare Wölbung vor der Iris, trägt die gemalten Lichtpunkte (Alpha in der vierten Spalte)
    c = iris * 1.28; P, Q, w, b = _kappe(mitte, blick, np.linspace(0, c, 90), 200, lambda w: r * (1.004 + .055 * np.cos(np.clip(w / c, 0, 1) * np.pi / 2) ** 1.3))
    gx, gz = w * np.cos(b) / iris, w * np.sin(b) / iris; a = stufe(1.05, .85, np.hypot((gx - licht[0]) / .125, (gz - licht[1]) / .15)) + .35 * stufe(1.1, .6, np.hypot((gx + licht[0] * 1.1) / .11, (gz + licht[1] * 1.5) / .08))
    teile['hornhaut'] = dict(V=P, F=Q, C=np.c_[np.broadcast_to(hexf('fff4e4'), P.shape), np.clip(a, 0, 1)], rau=np.full(len(P), .06), art='hornhaut')
    # Tränenlinie auf dem Unterlid und Karunkel im inneren Winkel
    L = unten[6:-4]; L = mitte + norm(L - mitte) * r * 1.012; v, f = rohr(L + A(0, 0, .01), .020); teile['traene'] = dict(V=v, F=f, C=np.broadcast_to(t['rosa'] * 1.02, v.shape).copy(), rau=np.full(len(v), .30), art='nass')
    th, ph = np.meshgrid(np.linspace(.01, np.pi - .01, 24), np.linspace(0, 2 * np.pi, 32, endpoint=False), indexing='ij'); K = np.stack([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)], -1).reshape(-1, 3)
    I_ = np.arange(24 * 32).reshape(24, 32); J_ = np.roll(I_, -1, 1); f = np.stack([I_[:-1], J_[:-1], J_[1:], I_[1:]], -1).reshape(-1, 4)
    teile['karunkel'] = dict(V=innen + A(s * .10, .17, -.02) + K * A(.17, .14, .10), F=f[:, ::-1], C=ton('b9695c', len(K)), rau=np.full(len(K), .25), art='nass')
    # Wimpernkranz: ein zusammenhängendes dunkles Band am Oberlid, außen in wenige Spitzen auslaufend
    m = 260; x = np.linspace(0, 1, m); E = oben[3:-1]; e = np.linspace(0, 1, len(E)); K = np.stack([np.interp(x, e, E[:, a]) for a in range(3)], 1); aus = norm((K - mitte) * A(1, 1, .3))
    zack = (x * 15 + .25 * np.sin(x * 9)) % 1; zack = np.where(zack < .72, (zack / .72) ** 1.5, (1 - zack) / .28); lang = wimpern * (.30 + .70 * stufe(.1, .85, x)) * (.50 + .50 * zack) * stufe(0, .06, x) * (1 - .6 * stufe(.95, 1, x))
    rt = A(s * .55, 0, 0) * stufe(.35, 1, x)[:, None] + A(0, -.35, -.10) + aus * .8; rt = norm(rt); dick = .045 * (.35 + .65 * stufe(0, .6, x)); ho = norm(np.cross(np.gradient(K, axis=0), rt)); ho *= np.sign(ho[:, 2:3] + 1e-9)
    R = [K - aus * .04 + A(0, -.02, -.025) + h * ho * dick[:, None] + rt * (q * lang)[:, None] + A(0, 0, .22) * (q ** 2 * lang)[:, None] for q, h in ((0, -1), (.5, -.6), (1, 0), (.5, .7), (0, 1.3))]; v = np.stack(R, 1); I_ = np.arange(m * 5).reshape(m, 5); J_ = np.roll(I_, -1, 1)
    f = np.stack([I_[:-1], J_[:-1], J_[1:], I_[1:]], -1).reshape(-1, 4); teile['wimpern'] = dict(V=v.reshape(-1, 3), F=f, C=np.broadcast_to(t['wimper'], (m * 5, 3)).copy(), rau=np.full(m * 5, .6), art='haar')
    return teile, oben, unten


# ---------------------------------------------------------------- Haar
def straehnig(V, N, R, fein, saat, lang=1.2, schritte=10):
    """Rauschen, das entlang der Wuchsrichtung R verschmiert ist: -1..1, Korngröße quer = 1/fein cm."""
    K = cKDTree(V); w = rausch(V, fein, saat); R = norm(R - N * (R * N).sum(1, keepdims=True)); s = w.copy()
    for v in (1, -1):
        p = V.copy(); r = R
        for _ in range(schritte): p = p + v * r * lang / schritte / 2; j = K.query(p, workers=-1)[1]; r = R[j]; s += w[j]; p = V[j]
    s -= s.mean(); return np.clip(s / (2.2 * s.std()), -1, 1)


def fellfarbe(V, F, M, R, toene, haut=None, hell=None, saat=3, franse=(.30, .75)):
    """Farbe einer Schale aus kopf_haar.fell. toene = (Grund, dunkel, hell, Glanz). haut = (KDTree, Farben) für den weichen Rand, hell = Maske für hellere Haargruppen mit Farbe."""
    m = Malen(V, dreiecke(F)); k = wurzelnah(m, .035, 24); g, d, h, gl = map(hexf, toene); n = len(V)
    a, b = straehnig(V, m.N, R, 3.0, saat, 1.6), straehnig(V, m.N, R, 7.5, saat + 1, 1.0)
    C = mix(np.broadcast_to(g, V.shape), h, stufe(-.1, .9, a) * .55 + stufe(.2, 1, b) * .25); C = mix(C, d, stufe(.1, -.8, a) * .45)
    C = mix(C, d, stufe(.05, -.75, k) * .80); C = mix(C, gl, stufe(.15, .9, k) * .22 * stufe(-.5, .4, b))
    if hell is not None: C = mix(C, hexf(hell[1]), hell[0] * stufe(.0, .7, .6 * a + .5 * b) * .75)
    if haut is not None:
        i = haut[0].query(V, workers=-1)[1]; C = mix(haut[1][i] * (1 - .16 * stufe(0, .3, M))[:, None], C, stufe(franse[0], franse[1], M + .26 * b * stufe(.02, .15, M)))
    return C


def schopffarbe(V, toene, n=48, m=44, saat=0):
    """Farbe der Strähnen aus kopf_haar.straehne: Wurzel dunkel, Glanzband quer zur Strähne, jede Strähne etwas anders."""
    from stil_figur import haarfarbe
    o = []; je = n * m + 2; z = np.random.default_rng(saat); u = np.r_[np.repeat(np.linspace(0, 1, n), m), 0, 1]; q = np.r_[np.tile(np.cos(np.linspace(0, 2 * np.pi, m, endpoint=False)), n), 0, 0]
    for i in range(len(V) // je): o.append(haarfarbe(u, q * .8, 7.3 * i, toene, z.uniform(.26, .42)) * z.uniform(.86, 1.12))
    return np.concatenate(o)


# ---------------------------------------------------------------- Bilder
LICHT = dict(LICHT,
    portraet=[(40, 30, 95, 42, 1.10, (1, .93, .84)), (-50, 4, 110, 90, .24, (.80, .88, 1)), (152, 32, 90, 26, 1.1, (1, .72, .48)), (-150, 20, 90, 30, .45, (.70, .80, 1)), (0, 4, 150, 24, .05, (1, .95, .9))],
    sonne=[(55, 42, 120, 5, 2.0, (1, .86, .66)), (-60, 10, 110, 100, .30, (.62, .74, 1)), (0, -40, 110, 90, .12, (1, .75, .55))],
    hochbahn=[(-20, 70, 110, 80, .34, (.66, .76, 1)), (100, 10, 110, 40, .55, (1, .76, .50)), (0, 0, 130, 120, .14, (.74, .80, 1))])
GRUND = dict(rot=('2a1419', '7a3a26'), grau=('3a3b40', '6a6b70'))


def _werkstoff(art):
    m = bpy.data.materials.new(art); m.use_nodes = True; T = m.node_tree; p = T.nodes['Principled BSDF']; I = p.inputs
    c = T.nodes.new('ShaderNodeVertexColor'); c.layer_name = 'c'; r = T.nodes.new('ShaderNodeAttribute'); r.attribute_name = 'rau'; T.links.new(c.outputs[0], I['Base Color']); T.links.new(r.outputs['Fac'], I['Roughness'])
    I['Specular IOR Level'].default_value = dict(haut=.34, haar=.22, auge=.35, nass=.6).get(art, .5)
    if art == 'haut': I['Subsurface Weight'].default_value = .16; I['Subsurface Radius'].default_value = (.36, .12, .06); I['Subsurface Scale'].default_value = .9
    if art == 'metall': I['Metallic'].default_value = .85
    if art == 'hornhaut':                                              # durchsichtig, schwache Spiegelung, gemalter Lichtpunkt leuchtet schwach
        N = T.nodes; t, g, e, a, b = (N.new('ShaderNode' + x) for x in ('BsdfTransparent', 'BsdfGlossy', 'Emission', 'MixShader', 'MixShader')); g.inputs['Roughness'].default_value = .05; a.inputs[0].default_value = .010
        T.links.new(c.outputs[0], e.inputs[0]); e.inputs[1].default_value = .85; T.links.new(t.outputs[0], a.inputs[1]); T.links.new(g.outputs[0], a.inputs[2]); T.links.new(c.outputs[1], b.inputs[0]); T.links.new(a.outputs[0], b.inputs[1]); T.links.new(e.outputs[0], b.inputs[2])
        T.links.new(b.outputs[0], N['Material Output'].inputs[0])
    return m


def aufbau(teile, weg=(), nur_farbe=False):
    """Teile als Netze in die Szene stellen; einmal je Lauf, danach beliebig viele bild()."""
    S = bpy.context.scene
    for o in list(S.collection.objects): bpy.data.objects.remove(o)
    st = {}
    for name, t in teile.items():
        if name in weg: continue
        V, F, C = t['V'], t['F'], t['C']; me = bpy.data.meshes.new(name); k = F.shape[1]; me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype('f').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype('i').ravel())
        me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(len(F), dtype='i') * k); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
        C = C if C.shape[1] == 4 else np.c_[C, np.ones(len(C))]; l = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); l.data.foreach_set('color', np.c_[np.clip(C[:, :3], 0, 1) ** 2.2, C[:, 3]].astype('f').ravel())
        r = me.attributes.new('rau', 'FLOAT', 'POINT'); r.data.foreach_set('value', t['rau'].astype('f')); a = t['art']
        if a not in st: st[a] = _werkstoff(a)
        me.materials.append(st[a]); S.collection.objects.link(bpy.data.objects.new(name, me))


def bild(datei, grad=0., licht='portraet', hoch=0., brenn=112, abstand=125, mitte=(0, 4, -3.2), groesse=(800, 1000), proben=32, grund='rot'):
    """Wie kopf_basis.bild, aber farbig. Das Licht steht zur Kamera fest."""
    S = bpy.context.scene
    for o in [o for o in S.collection.objects if o.type != 'MESH']: bpy.data.objects.remove(o)
    g, h, M = np.radians(grad), np.radians(hoch), Vector(mitte); ort = lambda a, b, d: M + d * Vector((np.sin(a) * np.cos(b), -np.cos(a) * np.cos(b), np.sin(b)))
    def blick(o): o.rotation_euler = (M - o.location).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
    c = bpy.data.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.lens = brenn; c.clip_end = 1000; k = bpy.data.objects.new('c', c); k.location = ort(g, h, abstand); blick(k); S.camera = k
    for a, b, d, gr, st, fa in LICHT[licht]:
        l = bpy.data.lights.new('l', 'AREA'); l.shape = 'DISK'; l.size = gr * 1.1; l.energy = st * d * d * 9.; l.color = fa; o = bpy.data.objects.new('l', l); o.location = ort(g - np.radians(a), np.radians(b), d); blick(o)
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.11, .10, .11, 1)
    R = S.render; R.engine = 'CYCLES'; S.cycles.samples = proben; S.cycles.max_bounces = 4; S.cycles.transparent_max_bounces = 8; S.cycles.use_denoising = True; S.view_settings.view_transform = 'Standard'; R.use_persistent_data = True
    R.film_transparent = True; R.image_settings.color_mode = 'RGBA'; R.resolution_x, R.resolution_y = groesse; R.filepath = os.path.abspath(datei); bpy.ops.render.render(write_still=True)
    from PIL import Image
    b, h_ = groesse; x, y = np.meshgrid(np.linspace(-1, 1, b), np.linspace(-1, 1, h_)); t = np.exp(-((x * .8) ** 2 + (y * .75 + .05) ** 2) * 1.3)[..., None]; a, e = (hexf(q) for q in GRUND[grund]); H = (a + (e - a) * t) * 255
    f = np.asarray(Image.open(datei).convert('RGBA'), float); al = f[..., 3:] / 255; Image.fromarray(np.clip(f[..., :3] * al + H * (1 - al) + np.random.default_rng(0).uniform(-.5, .5, H.shape), 0, 255).astype('u1')).save(datei)
