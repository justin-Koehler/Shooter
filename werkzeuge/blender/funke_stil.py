"""Funke, Stiltest Kopf im gezeichneten Stil, Runde 2 (nicht im Spiel). Braucht KOERPER_DATEN. Schreibt $SCHMIER/funke_stil/kopf.blend, danach funke_stil_licht.py."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
AUS = os.path.join(os.environ.get('SCHMIER', '/tmp'), 'funke_stil/'); os.makedirs(AUS, exist_ok=True)
import math
import funke_stil_form as form; form.anwenden()
import numpy as np, bpy
from scipy.spatial import cKDTree
import funke_gesicht as G, funke_form as F, funke_malen as M, funke_schau as S
from held_koerper import A, norm
import funke_kopf3 as KO, funke_koerper as K
hexf, mix, stufe, fbm, rausch = KO.hexf, KO.mix, KO.stufe, F.fbm, F.rausch

LICHT = norm(A(-.22, -.74, .63)); GEGEN = norm(A(.82, .45, .34))
KO.BRAUE = {-1: [(.0070, .0080), (.0090, .0300), (.0300, .0400), (.0500, .0440), (.0760, .0250), (.0520, .0270), (.0300, .0220)],
            1: [(.0070, .0040), (.0090, .0260), (.0300, .0345), (.0500, .0370), (.0750, .0165), (.0510, .0185), (.0300, .0160)]}

def bartfeld(Q):
    """0..1: Bartschatten mit ausgefranster, gemalter Kante."""
    x, y, z = Q.T; ax = np.abs(x)
    kante = np.interp(ax, [0, .022, .034, .050, .064, .082], [-.094, -.090, -.076, -.076, -.052, -.030])   # Grenze nach oben
    frans = .0050 * fbm(Q * [1, 1, .35], 190, 11, 3) + .006 * fbm(Q, 60, 12, 2)
    b = stufe(.004, -.004, z - kante + frans) * stufe(-.190, -.150, z) * stufe(.040, .015, y)
    ob = np.exp(-((z + .0665 + .10 * ax) / .0062) ** 4) * stufe(.036, .024, ax) * stufe(-.085, -.100, y)      # Oberlippe
    return np.clip(np.maximum(b, ob), 0, 1), np.clip(z - kante + frans, -.02, .02)

def mal_haut(T, c):
    Q = T.Q; x, y, z = Q.T; ax = np.abs(x)
    fl = lambda p, r: np.exp(-(((np.c_[ax, y, z] - A(*p)) / A(*r)) ** 2).sum(1))
    c = np.broadcast_to(hexf('cf9e82'), Q.shape).copy()
    c = mix(c, hexf('dcb296') + 0 * c, stufe(.02, .07, z))                                        # Stirn heller
    c = mix(c, hexf('bd6f5e') + 0 * c, np.clip(.85 * fl((0, -.135, -.050), (.020, .035, .022)) + .75 * stufe(.080, .094, ax) + .45 * fl((.042, -.085, -.018), (.022, .03, .012)), 0, .85))
    c = mix(c, hexf('9a5a58') + 0 * c, .45 * np.clip(fl((.035, -.09, .002), (.024, .04, .014)), 0, 1))
    bart, _ = bartfeld(Q); bart = bart * (1 - np.clip(T.innen * 2, 0, 1))
    return mix(c, hexf('5e4038') + 0 * c, bart * .72)

def nach_haut(T, c, alt=KO.nach_haut):
    c = alt(T, c); Q = T.Q; x, y, z = Q.T; ax = np.abs(x)
    bart, ab = bartfeld(Q); bart = bart * (1 - np.clip(T.innen * 2, 0, 1))
    richt = Q * [3.2, 3.2, .55] + np.c_[z * 1.4, 0 * z, 0 * z]; haar = rausch(richt, 190, 21)             # kurze Striche nach unten
    rand = np.exp(-(ab / .0075) ** 2) * stufe(-.19, -.16, z) * stufe(.04, .015, y) * (z < -.01)
    c = mix(c, hexf('2a1a1c') + 0 * c, np.clip(rand * .9 + bart * .35, 0, 1) * stufe(.24, .36, haar) * .65)
    c = mix(c, hexf('b99a88') + 0 * c, bart * stufe(.34, .50, rausch(richt, 170, 33)) * .07)
    for z_, w, s_ in ((.050, .034, 1),):
        d = np.abs(z - z_ - .0022 * np.sin(x * 60 * s_)); k = stufe(w, w * .6, ax) * (y < -.03)
        c = mix(c, hexf('94504a') + 0 * c, stufe(.0011, .0006, d) * k * .6); c = mix(c, hexf('f8d2a8') + 0 * c, stufe(.0012, .0006, np.abs(z - z_ + .0022)) * k * .5)
    lip = stufe(.2, .5, T.innen); zm = MUNDZ
    c = mix(c, hexf('9d5750') + 0 * c, lip * .6 * (z > zm)); c = mix(c, hexf('b9776a') + 0 * c, lip * .5 * (z <= zm))
    linie = np.abs(z - zm + 7.0 * np.clip(ax - .006, 0, None) ** 2 * 1.6); c = mix(c, hexf('3a1a20') + 0 * c, stufe(.0019, .0009, linie) * stufe(.031, .024, ax) * (y < -.07) * .92)
    return c

SZENE = None; KANTEN = None

def malen(T, m):
    """Gezeichnet: drei klar begrenzte Töne samt Schlagschatten, breite Pinselstriche entlang der Form, gemalte Kanten."""
    c = np.broadcast_to(hexf(m.farbe), T.P.shape).copy()
    if m.mal is not None: c = m.mal(T, c)
    n = len(c); P = T.P
    if m.art == 'auge': return c * (0.60 + 0.40 * stufe(0.05, 0.5, T.ao))[:, None] * np.array([.93, .88, .86]), np.zeros(n)
    haut = m.art == 'haut'; haar = m.art == 'haar'
    N = norm(.35 * T.N + .65 * T.NF) if haut else norm(.7 * T.N + .3 * T.NF)
    O = (P + T.N * .004).astype(np.float32); D = np.broadcast_to(LICHT, O.shape).astype(np.float32).copy()
    frei = np.ones(n, bool)
    for a in range(0, n, 400000): frei[a:a + 400000] = SZENE.run(O[a:a + 400000], D[a:a + 400000]) < 0
    d = N @ LICHT + .035 * fbm(P * [1, 1, .4], 110, 4, 3)
    hell = stufe(.47, .51, d) * frei; mitte = stufe(.04, .08, d) * (frei * 1.0 + (~frei) * .15)
    if haut: tief, halb, voll = np.array([.64, .48, .52]), np.array([.86, .76, .74]), np.array([1.07, 1.04, .99])
    elif haar: tief, halb, voll = np.array([.55, .46, .56]), np.array([.90, .82, .82]), np.array([1.65, 1.45, 1.25])
    else: tief, halb, voll = np.array([.46, .34, .52]), np.array([.76, .66, .70]), np.array([1.08, 1.02, .95])
    if m.name == 'gesicht':                                  # Wange und Kiefer als wenige entworfene Flächen statt Zufallsschatten
        x, y, z = P.T; ax = np.abs(x)
        welle = .006 * fbm(P, 75, 43, 3)
        wange = stufe(.012, .050, ax + .25 * (z + .03) + welle) * stufe(-.116, -.092, z + welle) * stufe(.010, -.016, z - .10 * (ax - .04) + welle) * stufe(.0, -.04, y)
        zack = .0025 * fbm(P * [1, 1, .4], 130, 41, 3)
        bein = -.020 - .30 * (ax - .060) + zack                              # Unterkante Jochbein
        hohl = -.070 + 1.25 * (ax - .045) + zack                             # Unterkante der Kuhle
        licht_ = (z > bein).astype(float) + (z < hohl - .012) * .0
        dunkel_ = ((z < bein) & (z > hohl) & (ax > .040)).astype(float)
        hell = hell * (1 - wange) + wange * licht_
        mitte = mitte * (1 - wange) + wange * (1 - .80 * dunkel_)
    ton = mix(np.broadcast_to(tief, c.shape), halb, mitte); ton = mix(ton, voll, hell); aus = c * ton
    aus = aus * (1 - (1 - np.array([.80, .70, .80])) * stufe(.55, .20, T.ao)[:, None])        # Fugen
    # breite Pinselstriche entlang der Form
    r = np.random.default_rng(n % 9973 + 5); fl = m.flaeche
    L0, B0, lagen, streu = {'haut': (.034, .0095, 2.2, .018), 'haar': (.030, .0032, 4, .13), 'stoff': (.050, .016, 3, .06)}.get(m.art, (.022, .006, 3, .06))
    for la, (l, b) in enumerate(((L0, B0), (L0 * .5, B0 * .45))):
        k = max(12, int(min(n * .5, fl / (l * b) * lagen * (1 if la == 0 else .35))))
        i = r.choice(n, min(k, n), replace=False); C, Nc = P[i], N[i]
        achse = norm(np.stack([np.ones(len(i)), np.zeros(len(i)), -.55 * np.sign(C[:, 0] + 1e-6)], 1)) if haut else np.broadcast_to(A(.2, .2, 1), C.shape)
        zug = norm(achse - Nc * (achse * Nc).sum(1, keepdims=True) + .25 * r.normal(size=(len(i), 3))); qu = np.cross(Nc, zug)
        f = aus[i] * (1 + streu * r.normal(size=(len(i), 1)) + .25 * streu * r.normal(size=(len(i), 3)))
        ll = l * r.uniform(.6, 1.2, len(i)); bb = b * r.uniform(.6, 1.2, len(i)); rang = r.random(len(i)); neu = aus.copy(); baum = cKDTree(C)
        for a in range(0, n, 150000):
            q = slice(a, a + 150000); dd, j = baum.query(P[q], k=min(14, len(i)), distance_upper_bound=l * .65, workers=-1); gut = np.isfinite(dd); j = np.where(gut, j, 0); gut &= np.abs(aus[q][:, None] - aus[i][j]).max(2) < (.13 if haut else .24)
            e = P[q][:, None] - C[j]; u = (e * zug[j]).sum(2) / (ll[j] * .5); v = (e * qu[j]).sum(2) / (bb[j] * .5); fa = np.sin(v * 9 + rang[j] * 40) * .5 + np.sin(v * 23 + rang[j] * 90) * .5
            inn = np.abs(u + .22 * fa) ** 4 + v * v; ok = gut & (inn < 1) & ((N[q][:, None] * Nc[j]).sum(2) > .70)
            z = np.where(ok, rang[j], -1); g = z.argmax(1); zl = np.arange(len(g)); da = z[zl, g] >= 0; jj = j[zl, g]
            neu[q] = mix(aus[q], f[jj], stufe(1.0, .86, inn[zl, g]) * da * ((.8 if la == 0 else .35) if haut else (.95 if la == 0 else .6)))
        aus = neu
    if getattr(m, 'nach', None) is not None:
        x = m.nach(T, aus if not haar else np.ones_like(aus)); aus = x if not haar else aus
    # gemalte Kanten: helle Linie auf Graten, dunkle in Kehlen
    if haut:
        pts, art = KANTEN; dd, j = cKDTree(pts).query(P, workers=-1); br = stufe(.0011, .0004, dd) * stufe(-.25, .15, fbm(P, 90, 23, 2))
        aus = mix(aus, np.clip(aus * 1.2 + .10, 0, 1), br * (art[j] > 0) * hell * .55)
        aus = mix(aus, aus * np.array([.62, .42, .46]), br * (art[j] < 0) * .5)
    rim = stufe(.90, .93, N @ GEGEN + .05 * fbm(P, 80, 31, 2)) * stufe(-.35, -.10, T.N[:, 1]) * stufe(.35, .65, T.ao)
    aus = mix(aus, np.clip(aus * .45 + np.array([1.0, .56, .26]) * .66, 0, 1), rim * (.75 if not haar else .45))
    return np.clip(aus, .012, 1), np.zeros(n)

def kanten(m):
    """Punkte auf den scharfen Kanten eines Netzes, +1 Grat, -1 Kehle."""
    _, w = np.unique(np.round(m.V, 5), axis=0, return_inverse=True); w = w.ravel(); V = m.V; Fn = norm(np.cross(V[m.F[:, 1]] - V[m.F[:, 0]], V[m.F[:, 2]] - V[m.F[:, 0]]))
    nach = {}
    for t, f in enumerate(m.F):
        for a, b in ((0, 1), (1, 2), (2, 0)): nach.setdefault(tuple(sorted((w[f[a]], w[f[b]]))), []).append((t, f[a], f[b], f[3 - a - b]))
    P, S_ = [], []
    for l in nach.values():
        if len(l) != 2: continue
        t, a, b, _ = l[0]; u, _, _, o = l[1]
        if Fn[t] @ Fn[u] > math.cos(math.radians(32)): continue
        s = 1 if (V[o] - V[a]) @ Fn[t] < 0 else -1
        for q in np.linspace(0, 1, 14): P.append(V[a] * (1 - q) + V[b] * q); S_.append(s)
    return np.array(P), np.array(S_)

def haare():
    """Wenige große, fließende Büschel nach hinten, zwei Strähnen in die Stirn, kurze Seiten."""
    T = [KO.haare()[0]]; T[0].ziel = 1600; T[0].farbe = '1c100f'; T[0].mal = None; P = KO._pol
    q = T[0].V[T[0].F].mean(1); ohr = (np.abs(q[:, 0]) > .058) & ((((q[:, 1] - .012) / .034) ** 2 + ((q[:, 2] + .006) / .046) ** 2) < 1)
    T[0].F = T[0].F[~ohr]; T[0].grobF = None
    def zug(pts, br, dick, saat, dreh=0.0, voll=.7, f='3a231b'):
        m = KO.straehne([P(*q) for q in pts], br, dick, dreh=dreh, saat=saat, voll=voll, farbe=f); m.ziel = 900; m.farbe = f
        def mal(Tx, c, saat=saat):
            x, u = (Tx.Q[:, 0] - saat) * 2, Tx.Q[:, 1]; s = rausch(np.c_[x * 9 + saat, u * 1.1, 0 * u], 1.0, 5)
            c = np.broadcast_to(hexf(f) * (1 + .22 * np.sin(saat * 2.7)), c.shape) * (.75 + .25 * stufe(0, .35, u))[:, None] * (1 + .30 * stufe(.15, .35, s) - .28 * stufe(-.15, -.35, s))[:, None]
            return mix(c, hexf('7a4a32') + 0 * c, stufe(.22, .12, np.abs(x - .25 + .12 * np.sin(u * 5 + saat))) * stufe(.15, .4, u) * stufe(.9, .6, u) * .6)
        m.mal = mal; m.nach = None; T.append(m)
    # Oberkopf: vom Ansatz hoch und nach hinten über seine rechte Seite
    zug([(38, 40, .004), (26, 58, .040), (-30, 70, .046), (-105, 64, .030), (-140, 46, .034)], .038, .018, 1, .25)
    zug([(14, 43, .004), (2, 56, .052), (-48, 62, .056), (-92, 52, .032), (-112, 34, .036)], .040, .019, 2, -.2)
    zug([(-12, 43, .004), (-22, 52, .042), (-60, 50, .040), (-88, 38, .020), (-108, 24, .026)], .034, .015, 3, .2)
    zug([(52, 38, .004), (60, 56, .030), (90, 68, .030), (165, 62, .018), (-165, 46, .028)], .034, .014, 4, -.2)
    zug([(30, 46, .006), (30, 62, .048), (80, 82, .044), (-140, 66, .030)], .036, .015, 5, .3)
    zug([(64, 34, .003), (78, 44, .012), (112, 50, .012), (150, 34, .004)], .026, .010, 6)
    # Stirnsträhnen
    zug([(22, 46, .008), (10, 44, .022), (-2, 32, .018), (-6, 17, .012)], .016, .007, 7, .5, .55)
    zug([(14, 48, .012), (-4, 46, .024), (-22, 36, .018), (-34, 21, .010)], .012, .006, 8, -.4, .55)
    # Seiten und Nacken
    for s in (-1, 1):
        zug([(s * 60, 40, .003), (s * 84, 42, .012), (s * 116, 34, .010), (s * 146, 8, .004)], .020, .008, 10 + s)
    for i, a in enumerate((150, 180, -150)): zug([(a, 50, .008), (a + 4, 16, .016), (a - 3, -20, .005)], .030, .010, 30 + i)
    return T

S._leer()
_g = G.lade(); _l = _g['V'][_g['lippen'] > .5]; MUNDZ = float(_l[:, 2].mean()); print('MUNDZ', MUNDZ)
gs = KO.gesicht(); gs.mal = mal_haut; gs.nach = nach_haut; gs.dichte = 3.0
T = [gs] + KO.zaehne()
for s, b in ((-1, (.24, -1, .03)), (1, (.22, -1, .03))):
    br = KO.braue(s); br.farbe = '2a1a1a'; br.dichte = 3.0; T += [KO.auge(s, b), br]
T += haare()
jacke = [K.mantel(A(-.35, .02, -.94), A(.35, .02, -.94)), K.kragen(), K.shirt()]
def warm(alt):
    def nach(T, c):
        c = alt(T, c) if alt else c; blau = stufe(.02, .08, c[:, 2] - c[:, 0])
        return mix(c, hexf('b4643a') * (.7 + 1.0 * c.mean(1, keepdims=True)), blau * .9)
    return nach
for m in jacke[:2]: m.nach = warm(getattr(m, 'nach', None))
for m in jacke: m.bewege(lambda V: (V - A(0, -.020, 1.709)) / 1.12 + A(0, .004, -.022)); m.dichte = .8
T += jacke
duenn = []
for m in T:
    if m.name == 'gesicht': m = F.ausduennen(m, 1700)
    elif m.ziel and m.ziel > 1: m = F.ausduennen(m, int(m.ziel))
    if m.name in ('gesicht', 'braue'): m.EN = F.hartnormalen(m.V, m.F, 19 if m.name == 'gesicht' else 30)
    duenn.append(m)
T = duenn
SZENE = M.szene([m.V for m in T], [m.F for m in T]); KANTEN = kanten(T[0])
M.gemalt = malen
b, _ = M.blatt(T, 2048, 32, 1.0, True)
b.save(AUS + 'b.png')
M.objekt('kopf', T, (0, 0, 0), bpy.data.images.load(AUS + 'b.png'))
for mat in bpy.data.materials:                                  # ohne Szenenlicht: man sieht genau das Gemalte
    mat.use_nodes = True; nt = mat.node_tree; tex = [t for t in nt.nodes if t.type == 'TEX_IMAGE']
    em = nt.nodes.new('ShaderNodeEmission'); aus = [t for t in nt.nodes if t.type == 'OUTPUT_MATERIAL'][0]
    if tex: nt.links.new(tex[0].outputs['Color'], em.inputs['Color'])
    nt.links.new(em.outputs['Emission'], aus.inputs['Surface'])
print('TRI', sum(len(m.F) for m in T))
bpy.ops.wm.save_as_mainfile(filepath=AUS + 'kopf.blend')
