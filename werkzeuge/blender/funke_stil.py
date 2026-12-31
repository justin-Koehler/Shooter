"""Funke, Stiltest Kopf, Runde 3 (nicht im Spiel). Braucht KOERPER_DATEN. Schreibt $SCHMIER/funke_stil/kopf.blend, danach funke_stil_licht.py."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
AUS = os.path.join(os.environ.get('SCHMIER', '/tmp'), 'funke_stil/'); os.makedirs(AUS, exist_ok=True)
import funke_stil_form as form; form.anwenden()
import numpy as np, bpy
from mathutils import Vector
from scipy.spatial import cKDTree
import funke_gesicht as G, funke_form as F
from held_koerper import A, norm
import funke_kopf3 as KO
fbm, stufe, hexf = F.fbm, F.stufe, KO.hexf
rng = np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
g = G.lade(); V = g['V'].copy(); Fc = g['F']; lip = g['lippen']
sc = bpy.context.scene

def lin(c): return np.clip(c, 0, 1) ** 2.2
def mix(a, b, t): return a + (b - a) * np.clip(t, 0, 1)[:, None]
def gauss(Q, p, r, sym=True):
    q = np.c_[np.abs(Q[:, 0]), Q[:, 1], Q[:, 2]] if sym else Q
    return np.exp(-(((q - A(*p)) / A(*r)) ** 2).sum(1))
def seg(Q, pts, sym=True):
    q = np.c_[np.abs(Q[:, 0]), Q[:, 1], Q[:, 2]] if sym else Q; d = np.full(len(Q), 9.0)
    for a, b in zip(pts, pts[1:]):
        a, b = A(*a), A(*b); e = b - a; t = np.clip((q - a) @ e / (e @ e), 0, 1); d = np.minimum(d, np.linalg.norm(q - a - t[:, None] * e, axis=1))
    return d
def surf(x, z):
    """Vorderster Hautpunkt an (x, z)."""
    d = (V[:, 0] - x) ** 2 + (V[:, 2] - z) ** 2; near = np.where(d < .004 ** 2)[0]
    return V[near[V[near, 1].argmin()]]

# ---- Landmarken
m = (np.abs(V[:, 0]) < .004) & (V[:, 2] < -.02) & (V[:, 2] > -.09) & (V[:, 1] < -.07); TIP = V[m][V[m, 1].argmin()]
MZ = float(V[lip > .5][:, 2].mean())
m = (np.abs(V[:, 0]) < .02) & (V[:, 1] < -.07); CHIN = float(V[m][:, 2].min())
AUG = g['augen']; print('TIP', TIP, 'MZ', MZ, 'CHIN', CHIN, {s: (a[0], a[1]) for s, a in AUG.items()})
EX, EY, EZ = AUG[1][0]; R = AUG[1][1]

# ---- Modellieren auf dem feinen Netz
def normals(V): return F.eckennormalen(V, Fc)
def schieb(p, r, d, sym=True):
    global V
    w = gauss(V, p, r, sym)[:, None]; D = np.broadcast_to(A(*d), V.shape).copy()
    if sym: D[:, 0] *= np.sign(V[:, 0])
    V = V + w * D
def ebene(p, n, r, staerke, sym=True):
    """Fläche abflachen: Punkte nahe p auf eine Ebene mit Normale n ziehen."""
    global V
    for s in ((1, -1) if sym else (1,)):
        c = A(p[0] * s, p[1], p[2]); nn = norm(A(n[0] * s, n[1], n[2])); w = np.exp(-(np.linalg.norm(V - c, axis=1) / r) ** 4)
        h = (V - c) @ nn; w = w * (np.abs(h) < .016) * stufe(.15, .5, N0 @ nn) * aussen
        for q_ in (-1, 1): w = w * stufe(1.25, 1.55, np.linalg.norm(V - AUG[q_][0], axis=1) / AUG[q_][1]); mh = (h * w).sum() / max(w.sum(), 1e-9)
        V = V - (w * staerke * (h - mh))[:, None] * nn
def rille(pts, br, tief, sym=True):
    global V
    d = seg(V, pts, sym); V = V - normals(V) * (np.exp(-(d / br) ** 2) * tief)[:, None]
def grat(pts, br, hoch, sym=True): rille(pts, br, -hoch, sym)

t = TIP
N0 = normals(V); V0 = V.copy()
aussen = np.ones(len(V), bool)                                       # Innenseiten von Lid und Höhle nicht auf die Ebenen ziehen
for i in np.where((np.abs(V[:, 2]) < .05) & (V[:, 1] < -.02))[0]:
    aussen[i] = g['baum'].ray_cast(Vector(V[i] + A(0, -.0006, 0)), Vector((0, -1, 0)))[0] is None
# Nase: harter Rücken, zwei Seitenflächen, spitze Kuppe, Flügel
grat([(0, surf(0, EZ)[1], EZ), (0, surf(0, (EZ + t[2]) / 2)[1], (EZ + t[2]) / 2), (0, t[1], t[2] + .008)], .0035, .0022, False)
ebene((.0085, (t[1] - .07) / 2, (EZ + t[2]) / 2), (1, -.55, .05), .022, .92)
ebene((0, t[1] + .006, t[2] - .006), (0, -.45, -1), .012, .8, False)
schieb((0, t[1], t[2]), (.008, .010, .008), (0, -.004, -.002), False)
rille([(.010, t[1] + .014, t[2] + .012), (.019, t[1] + .022, t[2] + .004), (.016, t[1] + .022, t[2] - .008)], .0022, .0024)
# Augenhöhlen tief, Brauenwulst darüber, Tränensack
schieb((EX, -.078, EZ + .002), (.022, .060, .015), (0, .0016, 0))
grat([(.008, surf(.008, EZ + .016)[1], EZ + .016), (.030, surf(.030, EZ + .022)[1], EZ + .022), (.056, surf(.056, EZ + .016)[1], EZ + .016)], .0065, .0045)
# Jochbein, Wange, Kieferkante, Kinn
ebene((.052, surf(.052, -.020)[1] + .002, -.022), (.55, -1, .25), .022, .92)
grat([(.064, -.040, -.012), (.048, surf(.048, -.030)[1], -.030), (.036, surf(.036, -.040)[1], -.038)], .006, .0022)
ebene((.040, surf(.040, -.070)[1], -.070), (.6, -1, -.1), .026, .9)
grat([(.070, .000, -.070), (.060, -.022, -.102), (.040, -.062, CHIN + .016), (.020, surf(.020, CHIN + .010)[1], CHIN + .010)], .0065, .0034)
ebene((.0, surf(0, CHIN + .016)[1], CHIN + .016), (0, -1, -.15), .019, .8, False)
ebene((.014, surf(.014, EZ + .048)[1], EZ + .048), (.22, -1, .25), .028, .9)
ebene((.046, surf(.046, EZ + .044)[1], EZ + .044), (.75, -1, .25), .022, .9)
ebene((.064, surf(.060, -.048)[1] + .004, -.052), (1, -.55, -.15), .024, .85)
# Mund: Philtrum, Mundwinkel, Kinnfurche
rille([(.004, surf(.004, MZ + .016)[1], MZ + .018), (.005, surf(.005, MZ + .009)[1], MZ + .009)], .0022, .0013)
schieb((.028, surf(.028, MZ)[1], MZ - .001), (.005, .008, .005), (0, .0035, -.001))
rille([(.0, surf(0, MZ - .019)[1], MZ - .019), (.016, surf(.016, MZ - .018)[1], MZ - .018)], .0045, .0014)
# Falten: Stirn, Zornesfalte, Nasolabial
for z_, w_ in ((EZ + .045, .040), (EZ + .060, .028)):
    rille([(x, surf(x, z_ - .002 * (x / w_) ** 2)[1], z_ - .002 * (x / w_) ** 2) for x in np.linspace(0, w_, 6)], .0013, .0007)
rille([(.006, surf(.006, EZ + .030)[1], EZ + .032), (.009, surf(.009, EZ + .012)[1], EZ + .012)], .0015, .0012)
rille([(.022, surf(.022, t[2] + .002)[1], t[2] + .002), (.031, surf(.031, MZ + .008)[1], MZ + .008), (.036, surf(.036, MZ - .006)[1], MZ - .006)], .0022, .0015)
# schwere Oberlider
for s in (-1, 1):
    U = g['lid'][s, 2]; d, _ = cKDTree(U).query(V); w = np.exp(-(d / .0042) ** 2) * (V[:, 2] > AUG[s][0][2])
    V = V + (normals(V) * .0009 + A(0, -.0003, -.0006)) * w[:, None]
    d2 = np.exp(-((d - .0095) / .0016) ** 2) * (V[:, 2] > AUG[s][0][2] + .004); V = V - normals(V) * (d2 * .0014)[:, None]
# Ohr: tiefe Muschel
schieb((.088, .010, -.010), (.014, .010, .015), (-.0065, 0, 0))
rille([(.092, .004, .016), (.096, .020, .010), (.092, .022, -.012), (.082, .016, -.026)], .0028, .0022)
# Augen, Lider und Lidlinien wandern mit der Haut
D = V - V0; kd = cKDTree(V0)
def mit(P): return P + D[kd.query(P)[1]]
for k_ in list(g['lid']): g['lid'][k_] = mit(g['lid'][k_])
for s in (-1, 1):
    c, r = AUG[s]; AUG[s] = (c + A(0, max(0, mit(g['lid'][s, 2])[:, 1].mean() - g['lid'][s, 2][:, 1].mean()) + .0004, 0), r)
# Falten unter dem Auge glattziehen (sonst faltet sich die Haut durch sich selbst)
E = np.unique(np.sort(np.r_[Fc[:, [0, 1]], Fc[:, [1, 2]], Fc[:, [2, 0]]], 1), axis=0); grad_ = np.zeros(len(V)); np.add.at(grad_, E.ravel(), 1)
w = np.zeros(len(V))
for s_ in (-1, 1):
    c, r = AUG[s_]; q = V - c - A(s_ * .013, 0, -.014); w = np.maximum(w, np.exp(-(np.hypot(q[:, 0], q[:, 2]) / .017) ** 4) * (V[:, 1] < c[1] + .008))
    dl, _ = cKDTree(np.r_[g['lid'][s_, 1], g['lid'][s_, 2]]).query(V); w = w * stufe(.0025, .0055, dl)
for it in range(320):
    M_ = np.zeros_like(V); np.add.at(M_, E[:, 0], V[E[:, 1]]); np.add.at(M_, E[:, 1], V[E[:, 0]]); V = V + (w * .6)[:, None] * (M_ / grad_[:, None] - V)
N = normals(V)

# ---- Haut malen (ruhig, gedämpft, weiche Übergänge)
Q = V; x, y, z = Q.T; ax = np.abs(x)
C = np.broadcast_to(hexf('bd8b70'), Q.shape).copy()
C = mix(C, hexf('c59a7f'), stufe(EZ + .01, EZ + .06, z))
C = mix(C, hexf('b4735f'), .75 * gauss(Q, (0, t[1], t[2]), (.018, .030, .020)) + .6 * stufe(.080, .098, ax) + .35 * gauss(Q, (.044, -.085, -.030), (.022, .035, .016)))
C = mix(C, hexf('9a6660'), .45 * gauss(Q, (EX, -.080, EZ - .002), (.020, .030, .014)))
C = mix(C, hexf('a5776a'), .5 * stufe(MZ + .03, MZ - .02, z) * stufe(.02, -.02, y))
C = C * (1 + .045 * fbm(Q, 55, 3, 3) + .030 * fbm(Q * [1, 1, .35], 170, 5, 2))[:, None]
C = mix(C, hexf('8f5c4c'), np.clip(fbm(Q, 320, 9, 2) - .42, 0, 1) * .7 * gauss(Q, (.02, -.11, -.02), (.05, .05, .04)))     # Sommersprossen
# Bartschatten weich
bart = stufe(.012, -.014, z - np.interp(ax, [0, .022, .036, .052, .066, .084], [t[2] - .040, t[2] - .034, MZ + .006, MZ + .010, MZ + .040, -.020])) * stufe(-.19, -.15, z) * stufe(.040, .000, y)
schnurr = np.exp(-((z - (MZ + .0095 - .006 * np.clip((ax - .012) / .02, 0, 1.5))) / .0062) ** 4) * stufe(.036, .024, ax) * (y < -.08)
bart = np.clip(np.maximum(bart, schnurr), 0, 1) * (1 - np.clip(lip * 2, 0, 1))
C = mix(C, hexf('604844'), bart * .68); C = mix(C, hexf('4f3830'), schnurr * .55 * (1 - np.clip(lip * 2, 0, 1)))
C = mix(C, hexf('96625a'), lip * .7); C = mix(C, hexf('7a4a48'), lip * .5 * (z > MZ))
linie = np.abs(z - MZ + 3.5 * np.clip(ax - .010, 0, None) ** 1.0 * .12)
C = mix(C, hexf('4a2a28'), stufe(.0017, .0006, linie) * stufe(.033, .025, ax) * (y < -.08) * .9)
# Lidrand, Lidfalte
for s in (-1, 1):
    for j, stk, br_ in ((2, .92, .0021), (1, .45, .0014)):
        d, _ = cKDTree(g['lid'][s, j]).query(Q); C = mix(C, hexf('2e1a18'), stufe(br_ + .0008, br_ - .0004, d) * stk)
    d, _ = cKDTree(g['lid'][s, 2]).query(Q); C = mix(C, hexf('865248'), np.exp(-((d - .0095) / .0018) ** 2) * (z > AUG[s][0][2] + .004) * .5)
# Ruß, kleine Brandnarbe, Narbe durch die Braue
russ = np.clip(gauss(Q, (.050, -.075, -.050), (.016, .03, .010), False) + .7 * gauss(Q, (-.030, -.095, EZ + .055), (.022, .03, .007), False), 0, 1) * np.clip(.55 + fbm(Q * [1, 1, 3], 120, 17, 3), 0, 1)
C = mix(C, hexf('5a4440'), russ * .45)
brand = gauss(Q, (-.062, -.052, -.048), (.010, .016, .013), False) * stufe(-.1, .25, fbm(Q, 260, 23, 3))
C = mix(C, hexf('c98a7a'), brand * .8)
narbe = seg(Q, [(-.040, surf(-.040, EZ + .046)[1], EZ + .046), (-.034, surf(-.034, EZ + .018)[1], EZ + .018)], False)
C = mix(C, hexf('dcab98'), np.exp(-(narbe / .0011) ** 2) * .85)
# wenige weiche Pinselstriche, der Form folgend
hn0 = normals(V); vorn = np.where((y < .0) & (z > -.17))[0]; baum = cKDTree(V)
for i in rng.choice(vorn, 900, replace=False):
    nn = hn0[i]; achse = A(-np.sign(V[i, 0]) * .5, 0, 1) if rng.random() < .65 else A(1, 0, -.35 * np.sign(V[i, 0])); zug = norm(achse - nn * (achse @ nn)); quer = np.cross(nn, zug)
    l, b_ = rng.uniform(.007, .016), rng.uniform(.0016, .0036); j = np.array(baum.query_ball_point(V[i], l)); e = V[j] - V[i]
    q = np.abs(e @ zug / l) ** 3 + np.abs(e @ quer / b_) ** 2.5; a_ = np.clip(1.3 - q * 1.3, 0, 1)[:, None]
    C[j] = C[j] * (1 + a_ * (rng.normal(0, .030) + rng.normal(0, .003, 3)))
C = np.clip(C, 0, 1)
# Augenhöhle innen dunkel statt rot
for s_ in (-1, 1):
    dd = np.linalg.norm(Q - AUG[s_][0], axis=1) / AUG[s_][1]; C = mix(C, hexf('4a302c'), stufe(1.14, 1.02, dd))
# Ohr: Muschel dunkel, Rand hell
oh = (ax > .070) & (np.abs(z + .012) < .055) & (np.abs(y - .012) < .040); om = np.array([ax[oh].mean(), y[oh].mean(), z[oh].mean()]); print('OHR', om, ax[oh].max(), z[oh].max(), z[oh].min())
C = mix(C, hexf('7c4038'), .8 * gauss(Q, (om[0], om[1] - .002, om[2] - .002), (.022, .011, .017)))
for dz_ in (0.0,):
    rand_ = np.abs(np.hypot((y - om[1]) / .020, (z - om[2]) / .032) - 1); C = mix(C, hexf('d29078'), np.exp(-(rand_ / .14) ** 2) * stufe(.070, .082, ax) * .6)
# Haaransatz und Schläfen
def haarmaske(Q):
    x, y, z = Q.T
    kante = np.interp(y, [-.090, -.070, -.045, -.022, -.008, .012, .040, .075, .13], [EZ + .082, EZ + .074, EZ + .055, EZ + .012, -.026, .032, .026, -.052, -.074])
    ohr = (((y - .020) / .034) ** 2 + ((z + .006) / .048) ** 2 < 1) & (np.abs(x) > .06)
    return stufe(-.004, .008, z - kante + .004 * fbm(Q * [3, 3, 1], 150, 31, 2)) * (~ohr)
H = haarmaske(Q)
C = mix(C, hexf('2a1b17'), H * .93)

def netz(name, V, Fc, col, mat):
    me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], Fc.tolist())
    a = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[lin(col), np.ones(len(col))].astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth', np.ones(len(Fc), bool)); me.materials.append(mat); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
def mat(name, rough, spec=.3, farbe=None, sss=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec
    if farbe is None:
        a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'c'; nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = (*lin(hexf(farbe)), 1)
    if sss: b.inputs['Subsurface Weight'].default_value = 1.0; b.inputs['Subsurface Scale'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1.0, .45, .25)
    return m
haut = netz('haut', V, Fc, C, mat('haut', .62, .28, sss=.0010))
mo = haut.modifiers.new('s', 'SUBSURF'); mo.levels = 1; mo.render_levels = 1
print('TRI Gesicht', len(Fc))

# ---- Augen
ma = mat('auge', .08, .5)
for s in (-1, 1):
    c, r = AUG[s]; n1, n2 = 96, 72; th = np.linspace(0, 2.2, n2); ph = np.linspace(0, 2 * np.pi, n1, endpoint=False); PH, TH = np.meshgrid(ph, th, indexing='ij')
    b = norm(A(.16, -1, -.03)); Rm = F.rahmen(b, (0, 0, 1)); k = np.stack([np.cos(TH), np.cos(PH) * np.sin(TH), np.sin(PH) * np.sin(TH)], -1)
    P = ((k * (1 + .03 * np.exp(-(TH / .42) ** 4))[..., None]) @ Rm * r + c).reshape(-1, 3)
    I = np.arange(n1 * n2).reshape(n1, n2); a_, b_ = I, np.roll(I, -1, 0); q = np.stack([a_[:, :-1], b_[:, :-1], b_[:, 1:], a_[:, 1:]], -1).reshape(-1, 4); tri = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]
    X = P[tri]; 
    if (np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]) * (X.mean(1) - c)).sum() < 0: tri = tri[:, ::-1]
    rr = (np.sin(TH) * r).ravel(); w = PH.ravel(); zz = (P - c)[:, 2]
    col = np.broadcast_to(hexf('d2c4b6'), P.shape).copy()
    iris = mix(np.broadcast_to(hexf('35696c'), P.shape), hexf('7fc0ba'), .5 - zz / .010 + .2 * np.sin(w * 23))
    iris = mix(iris, hexf('17292b'), stufe(.0050, .0062, rr))
    col = col + (iris - col) * (stufe(.0064, .0059, rr) * (TH.ravel() < 1.2))[:, None]
    col = mix(col, hexf('0c0c10'), stufe(.0027, .0023, rr) * (TH.ravel() < 1.2))
    col = col * (1 - .40 * stufe(.002, .008, zz))[:, None]
    col = mix(col, hexf('fff2dd'), stufe(.0016, .0009, np.hypot(((P - c) @ Rm[1]) - .0030, zz - .0022)))
    netz('auge%d' % s, P, tri, col, ma)

# ---- Haare, Brauen, Bart als Strähnen
def kurven(name, linien, radien, material, res=2):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1.0; cu.bevel_resolution = res; cu.use_fill_caps = True
    for P, r in zip(linien, radien):
        sp = cu.splines.new('POLY'); sp.points.add(len(P) - 1); sp.points.foreach_set('co', np.c_[P, np.ones(len(P))].astype(np.float32).ravel()); sp.points.foreach_set('radius', np.asarray(r, np.float32)); sp.use_smooth = True
    cu.materials.append(material); o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o); return o
haarfarben = ['2a1a14', '39231a', '4a2e1f', '6a4128']
HM = [mat('haar%d' % i, .48, .35, f) for i, f in enumerate(haarfarben)]
kopfmitte = A(0, .025, .030)
def pol(a, h, auf):
    a, h = np.radians(a), np.radians(h); r = A(np.sin(a) * np.cos(h), -np.cos(a) * np.cos(h), np.sin(h)); return G.strahl(kopfmitte, r) + r * auf
L = [[] for _ in HM]; Rr = [[] for _ in HM]
def buschel(pts, br, dick, n=140, ton=1, saat=0):
    C_ = F.kurve([pol(*p) for p in pts], 28); tg = norm(np.gradient(C_, axis=0)); No = C_ - kopfmitte; No = norm(No - tg * (No * tg).sum(1, keepdims=True)); B = np.cross(tg, No); u = np.linspace(0, 1, 28)
    form_ = (.55 + .45 * stufe(0, .3, u)) * np.clip(1 - np.clip((u - .35) / .65, 0, 1) ** 1.7, .03, 1)
    for i in range(n):
        a, b = rng.uniform(-1, 1), rng.uniform(-.6, 1) ; kern = i < n * .55
        off = B * (a * br * form_)[:, None] + No * (dick * form_ * (b * (1 - a * a) ** .5 if not kern else (1 - a * a) * .5 * b))[:, None]
        welle = B * (np.sin(u * rng.uniform(3, 6) + saat) * .0016)[:, None]
        ende = int(28 * rng.uniform(.82, 1.0))
        t = ton if rng.random() > .25 else int(rng.integers(0, 3))
        if rng.random() < .035: t = 3                                                 # angesengte Strähnen
        L[t].append((C_ + off + welle)[:ende]); Rr[t].append((np.clip(1 - u[:ende] / u[ende - 1], .02, 1) ** .6) * rng.uniform(.0008, .0017))
# Oberkopf: große Bahnen vom Ansatz hoch und nach hinten über seine rechte Seite
for i, (a0, h0) in enumerate(((46, 38), (32, 41), (17, 43), (2, 44), (-13, 43), (-28, 41), (-42, 38))):
    hoch = .030 - .002 * abs(i - 2)
    buschel([(a0, h0, .001), (a0 - 10, h0 + 16, hoch), (a0 - 42, h0 + 26, hoch), (a0 - 92, h0 + 22, .016), (a0 - 130, h0 + 4, .006)], .016, .009, 190, (1, 2, 1, 2, 1, 0, 1)[i], i)
for i, (a0, h0) in enumerate(((60, 52), (30, 64), (-10, 68), (-50, 60), (90, 70), (150, 68))):
    buschel([(a0, h0, .006), (a0 - 25, h0 + 8, .026), (a0 - 70, h0 + 4, .022), (a0 - 110, h0 - 14, .006)], .016, .009, 130, (0, 1, 2)[i % 3], 10 + i)
# Stirnsträhnen
buschel([(20, 46, .006), (6, 46, .022), (-8, 34, .016), (-14, 19, .010)], .0060, .004, 40, 2, 21)
buschel([(10, 47, .010), (-12, 46, .024), (-32, 34, .018), (-44, 21, .008)], .0050, .003, 30, 1, 22)
# Seiten und Nacken, kurz und anliegend
for s in (-1, 1):
    for i, (p0, p1, p2) in enumerate((((58, 36), (84, 34), (112, 22)), ((62, 26), (84, 26), (106, 14)), ((70, 40), (100, 38), (140, 16)), ((96, 46), (130, 32), (160, 4)), ((104, 24), (130, 12), (152, -14)), ((120, 14), (146, -6), (170, -24)))):
        buschel([(s * p0[0], p0[1], .001), (s * p1[0], p1[1], .007), (s * p2[0], p2[1], .001)], .012, .004, 110, 0 if i % 3 else 1, 30 + i)
    buschel([(s * 57, 22, .001), (s * 62, 4, .003), (s * 63, -11, .001)], .0045, .002, 60, 0, 50)
for a in (160, 180, -160): buschel([(a, 46, .006), (a + 3, 16, .014), (a, -20, .002)], .020, .008, 130, 0, 60)
# Deckschicht auf der Kopfhaut
hn = normals(V); idx = np.where(H > .5)[0]
for i in rng.choice(idx, min(14000, len(idx)), replace=False):
    d = (A(-.55, .75, .25) if V[i, 2] > EZ + .05 else A(0, .8, -.5)) + rng.normal(0, .28, 3); d = norm(d - hn[i] * (d @ hn[i])); u = np.linspace(0, 1, 5)
    P = V[i] + d * (u * rng.uniform(.006, .020))[:, None] + hn[i] * (.0005 + np.sin(u * 2.4) * .0012)[:, None]
    t = int(rng.integers(0, 2)); L[t].append(P); Rr[t].append((1 - u * .9) * .0006 * (.35 + .65 * H[i] ** 3))
for i in range(len(HM)):
    if L[i]: kurven('haar%d' % i, L[i], Rr[i], HM[i])

# Brauen
BM = [mat('braue0', .55, .2, '241712'), mat('braue1', .55, .2, '3b261b')]
BL = [[], []]; BR = [[], []]
for s in (-1, 1):
    pts = [(.0075, EZ + .0085), (.022, EZ + .0165), (.043, EZ + .0235 + (.0025 if s < 0 else 0)), (.064, EZ + .0145)]
    mitte = F.kurve([A(s * px, surf(s * px, pz)[1] - .0030, pz) for px, pz in pts], 60)
    dick = np.interp(np.linspace(0, 1, 60), [0, .25, .65, 1], [.0078, .0090, .0068, .0014])
    for i in range(900):
        k = rng.integers(0, 56); u = np.linspace(0, 1, 6); dz = rng.uniform(-1, 1) * dick[k]
        j = min(59, k + int(rng.integers(8, 18))); start = mitte[k] + A(0, rng.uniform(-.0006, .0012), dz)
        ende = mitte[j] + A(0, -rng.uniform(0, .0012), dz * .45 + (.0028 * (1 - k / 56)) - .0008)
        if s < 0 and abs(start[0] + .037) < .0026: continue                      # Narbe teilt die rechte Braue
        P = start + (ende - start) * u[:, None] + A(0, -.0016, 0) * np.sin(u * np.pi)[:, None]
        t = int(rng.random() < .25); BL[t].append(P); BR[t].append(np.clip(1 - u, .05, 1) ** .5 * rng.uniform(.00045, .00085))
for t in (0, 1): kurven('brauen%d' % t, BL[t], BR[t], BM[t], 1)
# Lidwulst oben
lm = mat('lid', .6, .25, 'a86e5c', sss=.002); wm = mat('wimper', .5, .2, '1a0f0d')
for s in (-1, 1):
    U = g['lid'][s, 2]; c, r = AUG[s]; xs = np.linspace(U[:, 0].min(), U[:, 0].max(), 24); pts = []
    for xx in xs:
        near = U[np.abs(U[:, 0] - xx) < .0025]
        if len(near): pts.append(A(xx, near[:, 1].min() + .0006, near[:, 2].min() + .0004))
    pts = np.array(pts); xx_ = np.linspace(pts[0, 0], pts[-1, 0], 40); P = np.stack([xx_, np.polyval(np.polyfit(pts[:, 0], pts[:, 1], 2), xx_), np.polyval(np.polyfit(pts[:, 0], pts[:, 2], 3), xx_)], 1)
    q = P - c; dd = np.linalg.norm(q, axis=1); u = np.linspace(0, 1, 40); P = P + A(0, 0, .0011) * (np.sin(u * np.pi) ** .7)[:, None]; ra = .0006 + .0011 * np.sin(u * np.pi) ** .6
    kurven('lid%d' % s, [P + A(0, .0002, .0009)], [ra * .9], lm, 4); kurven('wimper%d' % s, [P + A(0, -.0002, -.0002)], [.00025 + .0006 * np.sin(u * np.pi)], wm, 3)

# Bartstoppeln und Schnurrbart
S_ = [mat('stoppel0', .6, .2, '241715'), mat('stoppel1', .6, .2, '4a302a'), mat('stoppel2', .6, .2, '7a5a4c')]
SL = [[], [], []]; SR = [[], [], []]
tri = V[Fc]; fl = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1) / 2
def streu(gew, n, laenge, rad, richtung, ab=.45):
    w = gew[Fc].mean(1) * fl; w = w / w.sum(); pick = rng.choice(len(Fc), n, p=w); b = rng.dirichlet((1, 1, 1), n)
    P0 = (tri[pick] * b[..., None]).sum(1); Nn = norm((hn[Fc[pick]] * b[..., None]).sum(1)); D = richtung(P0) + rng.normal(0, .25, (n, 3)); D = norm(D - Nn * (D * Nn).sum(1, keepdims=True))
    for p, nn, d in zip(P0, Nn, D):
        l = laenge * rng.uniform(.6, 1.3); u = np.linspace(0, 1, 4); P = p + d * (u * l)[:, None] + nn * (u * l * ab)[:, None]
        t = int(rng.choice(3, p=(.55, .38, .07))); SL[t].append(P); SR[t].append((1 - u * .85) * rad)
streu(bart ** 2 * (1 - schnurr), 17000, .0022, .00016, lambda P: np.c_[P[:, 0] * 2, np.zeros(len(P)) - .01, -np.ones(len(P)) * .1])
streu(np.clip(schnurr * (1 - lip * 2), 0, 1) ** 2, 2800, .0080, .00026, lambda P: np.c_[np.sign(P[:, 0]) * .1, np.zeros(len(P)), -.05 - np.abs(P[:, 0]) * 1.5], .3)
for t in range(3): kurven('stoppel%d' % t, SL[t], SR[t], S_[t], 0)

# ---- Kragen und Schultern
def flaeche(name, P, col, material, dicke):
    n1, n2 = P.shape[:2]; I = np.arange(n1 * n2).reshape(n1, n2); q = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4)
    o = netz(name, P.reshape(-1, 3), q, col.reshape(-1, 3), material)
    if dicke: md = o.modifiers.new('d', 'SOLIDIFY'); md.thickness = dicke; md.offset = 0
    mo = o.modifiers.new('s', 'SUBSURF'); mo.levels = mo.render_levels = 2; return o
stoff = mat('stoff', .8, .2)
phi = np.linspace(.42, 2 * np.pi - .42, 50); v = np.linspace(0, 1, 14); PH, VV = np.meshgrid(phi, v, indexing='ij')
hinten = (1 - np.cos(PH)) / 2; rad = .074 + .030 * VV + .010 * VV ** 3; top = -.150 + .058 * hinten + .012 * np.exp(-((np.abs(np.sin(PH / 2)) - .35) / .3) ** 2)
P = np.stack([np.sin(PH) * rad * 1.05, -.004 - np.cos(PH) * rad, -.215 + VV * (top + .215)], -1)
def stofffarbe(P, VV, base):
    c = np.broadcast_to(hexf(base), P.shape).copy(); c = c * (1 + .09 * fbm(P.reshape(-1, 3), 45, 41, 3).reshape(VV.shape) + .05 * fbm(P.reshape(-1, 3) * [1, 1, .3], 200, 43, 2).reshape(VV.shape))[..., None]
    return np.clip(c, 0, 1)
c = stofffarbe(P, VV, 'b0602e'); c[((np.abs(VV - .85) < .02) | (np.abs(VV - .52) < .02)) & ((PH * 60) % 2 < 1.1)] = hexf('e0b48a'); c0 = c.copy(); c[(VV > .58) & (VV < .74)] = hexf('c9b98a'); c[VV > .91] = hexf('8c4620')
flaeche('kragen', P, c, stoff, .006)
PH, VV = np.meshgrid(np.linspace(0, 2 * np.pi, 60), v, indexing='ij'); rx = .080 + .19 * VV ** .7; ry = .078 + .06 * VV
P = np.stack([np.sin(PH) * rx, .004 - np.cos(PH) * ry, -.208 - .11 * VV ** 1.6], -1)
flaeche('schultern', P, stofffarbe(P, VV, 'a9572a'), stoff, .006)
PH, VV = np.meshgrid(np.linspace(0, 2 * np.pi, 48), v, indexing='ij'); rad = .060 + .022 * (1 - VV)
P = np.stack([np.sin(PH) * rad * 1.05, -.006 - np.cos(PH) * rad, -.235 + VV * .058], -1)
flaeche('shirt', P, stofffarbe(P, VV, '3d3a44'), stoff, .004)
bpy.ops.wm.save_as_mainfile(filepath=AUS + 'kopf.blend')
