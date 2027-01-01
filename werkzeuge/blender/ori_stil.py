"""Oris Kopf bemalt, mit Haaren, Papierkragen und Kranich (Form: ori_form.py, Baukasten: stil_figur.py).

python3 ori_stil.py ausgabeordner [alle]   Entwurf, nicht im Spiel. Kragen und Kranich sind Papier."""
import sys
from ori_form import *

V, T = kopf()
# ---------------------------------------------------------------- Haut: warm, leicht gebraeunt, glatt rasiert
m = Malen(V, T); S = m.S; x, y, z = S.T
nah = lambda p, r: np.linalg.norm((S - A(*p)) / A(*r), axis=1)
C = np.broadcast_to(hexf('cb906c'), V.shape).copy()
C = mix(C, hexf('d8a17a'), stufe(1.4, 3.4, z) * stufe(2, 0, y))
C = mix(C, hexf('c37862'), stufe(1.5, .5, nah((4.3, -.6, -2.9), (1.4, 1.8, 1.2))) * .55)          # Wangen
C = mix(C, hexf('c27a62'), stufe(1.4, .5, nah((0, -3.6, -4.1), (1.3, 1.4, 1.1))) * .55)           # Nasenspitze
C = mix(C, hexf('a96f58'), stufe(1.3, .7, nah((3.1, -1.2, .1), (2.0, 2.0, 1.1))) * .45)           # um die Augen
ohr = stufe(5.8, 6.4, x) * stufe(-5.0, -4.4, z) * stufe(1.4, .8, z) * stufe(8.0, 8.8, y); C = mix(C, hexf('c06e58'), ohr * .55)
C = mix(C, hexf('bb805f'), stufe(-10.8, -13.5, z) * .7)
zl = z + .0; lippe = np.maximum(stufe(1.15, .75, nah((0, -2.3, -6.55), (2.3, 1.6, .40))), stufe(1.15, .75, nah((0, -2.0, -7.42), (2.1, 1.6, .45))))
C = mix(C, hexf('a5705e'), lippe * .5)
C = mix(C, hexf('9c664f'), stufe(1.3, .6, nah((4.4, -.3, -5.4), (1.2, 2.4, 1.3))) * .18)          # Schatten unter dem Wangenknochen
C = mix(C, hexf('dda87e'), stufe(1.3, .6, nah((5.0, -.6, -1.9), (1.5, 2.0, .7))) * .4)           # Licht auf dem Wangenknochen
C = mix(C, hexf('96695e'), stufe(1.2, .6, nah((3.0, -1.6, -1.15), (1.6, 1.6, .5))) * .4)         # kuehl unter den Augen
m.grund(C, tiefe=.06, licht=.05)
m.richtung(stufe(-.5, -3, z), A(.35, .3, -.9)); m.richtung(stufe(2.0, 1.0, np.abs(S[:, 0])) * (y < -2) * stufe(1.5, 0, z), A(.1, -.3, -1))
vorn = stufe(12, 7, y) * stufe(-19, -16, z) * (1 - .7 * stufe(1.4, .9, nah((3.1, -1.2, 0), (1.9, 2, 1))))
m.striche(900, 1.2, .40, .30, wo=vorn, streu=.04, warm=.018); m.striche(1100, .6, .17, .22, wo=vorn, streu=.04, warm=.018)
m.C = mix(m.C, m.B, np.full(len(V), .25))
auf = lambda xs, zs, mehr=0: [(a, AC[1] - np.sqrt(max((AR + .42) ** 2 - (a - AC[0]) ** 2 - (b - AC[2]) ** 2, .3)) - mehr, b) for a, b in zip(xs, zs)]
xs = np.linspace(AC[0] - 1.6, AC[0] + 1.75, 9); bog = np.clip(1 - ((xs - AC[0]) / 1.6) ** 2, 0, 1)
m.linie(auf(xs, lid_z(xs) + .39 * bog + .02), .20, '1c0e0c', 1.0)                   # Lidstrich
m.linie(auf(xs, lid_z(xs) - .43 * bog - .03), .07, '6e4032', .55)
m.linie(auf(xs[1:-1], lid_z(xs[1:-1]) + .72 * bog[1:-1] + .14), .09, '8a5642', .45)  # Lidfalte
m.linie([(0, -2.6, -6.92), (.9, -2.55, -6.97), (1.8, -1.9, -7.06), (2.5, -1.35, -7.18)], .09, '6a2e28', .85)
m.linie([(.3, -4.0, -1.9), (.2, -2.7, -.3)], .14, 'e6b490', .45, spiegel=False)
teile = {'haut': (V, T, m.C, 'haut'), **augen(('2e1a10', '7a4828', '0e0705'), weiss='e6dbd0')}
# Brauen: dicht, flach geschwungen, liegen an
teile['braue'] = (*masse(m, m.S[:, [0, 2]], [(.75,-.05),(.85,.72),(2.2,1.3),(3.8,2.12),(5.1,2.2),(5.9,1.65),(4.7,1.45),(3.3,.98),(2.0,.45),(1.15,-.08)], .22, (y < .0) & (z > .2) & (z < 3.0), (1, .3), '1c1216', '3a2a2e', rund=.45, zahn=.05), 'braue')
# ---------------------------------------------------------------- Haare: wenige grosse Formen
SCHWARZ = ('201b2b', '110e19', '302a40', '524a6c'); WEISS = ('ded5c6', 'a79e9b', 'ece5d8', 'fdf9ef'); GOLD = ('c2964a', '8a6630', 'e0bd70', 'ffe9a8')
# enge, zurueckgefuehrte Seiten: Kopfflaeche oberhalb des Haaransatzes leicht abgehoben
HP = [(-1,5.2),(0,5.1),(1.8,5.5),(3.8,5.3),(5.4,4.0),(6.6,2.2),(7.6,1.6),(8.0,-1.0),(8.5,-2.9),(9.0,-1.0),(9.6,.8),(10.8,1.6),(12.4,1.0),(13.4,-1.2),(14.4,-4.6),(16,-6.4),(20,-7),(20,30),(-1,30)]
winkel = np.arctan2(np.abs(V[:, 0]), -(V[:, 1] - 6)) * 6; dh = poly(winkel, V[:, 2], HP)
idx, inv = np.unique(m.T[(dh < .3)[m.T].all(1)], return_inverse=True); kt = inv.reshape(-1, 3)
e = .02; gw = (poly(winkel + e, V[:, 2], HP) - dh) / e; gz = (poly(winkel, V[:, 2] + e, HP) - dh) / e; raus = np.clip(dh, 0, None)
w2, z2 = winkel - raus * gw, V[:, 2] - raus * gz; rad = np.hypot(V[:, 0], V[:, 1] - 6)
ziehen = np.c_[np.sign(V[:, 0]) * rad * np.sin(w2 / 6), 6 - rad * np.cos(w2 / 6), z2]
for i in np.where(raus > 0)[0]: ziehen[i] = m.baum.find_nearest(ziehen[i].tolist())[0]
kv = ziehen[idx] + m.N[idx] * (.06 + .42 * np.clip(-dh[idx] / 1.3, 0, 1) ** .7)[:, None]
knoten = A(0, 12.8, 11.0)
u = np.clip(1 - np.linalg.norm(kv - knoten, axis=1) / 20, 0, 1); achse = norm(knoten - A(0, 6, 1.5)); e2 = norm(np.cross(achse, A(1, 0, 0)))
q = np.arctan2(kv[:, 0], (kv - A(0, 6, 1.5)) @ e2) * 3          # Straehnen laufen in den Knoten
teile['kappe'] = (kv, kt, haarfarbe(u, q, 3., SCHWARZ, glanz=.45), 'haar')
mk = A(0, 6, 1.5); baum = BVHTree.FromPolygons(V.tolist(), m.T.tolist())
def pol(a, h, hoch):
    a, h = np.radians([a, h]); r = A(np.sin(a) * np.cos(h), -np.cos(a) * np.cos(h), np.sin(h))
    e = baum.ray_cast((mk + r * 30).tolist(), (-r).tolist()); return np.array(e[0]) + r * hoch
def haar(name, pts, breit, dick, saat, toene=SCHWARZ, spitze=1.8, mitte=mk, rillen=1.1):
    teile[name] = (*partie([A(*p) for p in pts], mitte, breit, dick, saat, toene, spitze=spitze, rillen=rillen), 'haar')
ziel = knoten - A(0, 1.2, 1.4)
def beide(name, pts, breit, dick, saat, toene=SCHWARZ, spitze=1.8, n=1, **kw):
    haar(name, pts, breit * 1.12, dick * 1.05, saat, toene, spitze, **kw)
    zuf = np.random.default_rng(saat); P_ = [A(*p) for p in pts]
    for j in range(n):
        d = zuf.uniform(-1, 1, 3) * 1.1; d[2] += (-1) ** j * .7
        q = [p + d * (i / (len(P_) - 1)) ** 1.3 + (p - mk) * .05 for i, p in enumerate(P_)]
        q[-1] = q[-1] + (q[-1] - q[-2]) * zuf.uniform(-.25, .3)
        haar('%s_%d' % (name, j), q, breit * .5, dick * .45, saat + 7 * j + 3, toene, 1.1, **kw)
# Hauptvolumen: drei breite Formen vom Haaransatz in den Knoten
beide('m1', [pol(4, 46, .1), pol(2, 62, 2.0), pol(0, 90, 2.0), ziel], 3.6, 1.7, 1, spitze=4)
beide('m2', [pol(40, 40, .1), pol(50, 56, 1.3), pol(110, 66, 1.2), ziel], 2.8, 1.3, 2, spitze=4)
beide('m3', [pol(-38, 40, .1), pol(-52, 56, 1.8), pol(-108, 64, 1.6), ziel], 3.2, 1.6, 3, spitze=4)
haar('m4', [pol(78, 24, .05), pol(105, 34, .6), pol(150, 46, .7), ziel], 2.2, .7, 4, spitze=4)
haar('m5', [pol(-78, 26, .05), pol(-105, 36, .9), pol(-150, 46, .9), ziel], 2.4, .9, 5, spitze=4)
# grosse Bueschel: Tolle, die zu seiner rechten Seite faellt
beide('b1', [pol(-4, 58, 1.0), pol(-40, 60, 3.2), (-9.6, 1.4, 7.6), (-11.0, 2.0, 3.6)], 2.6, 1.3, 11, spitze=1.5)
beide('b2', [pol(-20, 74, 1.0), pol(-80, 62, 3.0), (-9.8, 7.0, 6.4), (-11.0, 8.6, 3.6)], 2.3, 1.1, 12, spitze=1.5)
beide('b3', [pol(-30, 44, .8), pol(-62, 36, 1.8), (-7.6, -.4, 1.6), (-8.0, -.2, -1.8)], 1.5, .7, 13, spitze=1.4)
beide('b4', [pol(18, 56, 1.0), pol(52, 60, 2.2), (7.6, 2.0, 7.4), (9.4, 3.6, 4.8)], 1.7, .9, 14, spitze=1.5)
beide('b5', [pol(-14, 64, 1.0), pol(-55, 54, 3.4), (-9.4, -.6, 5.0), (-10.4, -.4, 1.6), (-11.8, .4, .6)], 1.9, .9, 15, spitze=1.3)
beide('b6', [pol(-46, 52, 1.0), pol(-80, 42, 2.4), (-9.6, 3.0, 2.0), (-9.2, 3.6, -1.4)], 1.5, .7, 16, spitze=1.3)
beide('b7', [pol(8, 80, 1.0), pol(60, 80, 3.0), (6.4, 8.0, 11.0), (8.6, 10.6, 9.0)], 2.0, 1.0, 17, spitze=1.5)
beide('b8', [pol(-24, 50, 1.0), pol(-60, 44, 3.6), (-10.2, -1.2, 3.6), (-11.6, -.6, 1.6)], 1.3, .6, 18, spitze=1.2)
beide('b9', [pol(-8, 82, 1.0), pol(-70, 74, 4.0), (-11.4, 4.0, 8.4), (-13.0, 5.0, 6.6)], 1.8, .9, 19, spitze=1.2)
beide('b10', [pol(30, 70, 1.0), pol(70, 66, 2.6), (8.6, 4.0, 9.0), (10.4, 5.6, 7.6)], 1.4, .7, 20, spitze=1.2)
# die weisse Straehne: eine Hauptstraehne im S, drei schmalere greifen ein; dunkle Partien ueberlappen sie
haar('w1', [pol(10, 48, .2), (-1.4, -1.6, 8.8), (-4.6, -2.9, 8.2), (-5.9, -3.4, 5.0), (-6.0, -3.3, 2.0), (-7.4, -2.5, -.6), (-8.8, -1.8, -1.8), (-10.0, -1.4, -.8)], 1.35, .7, 21, WEISS, spitze=1.6, rillen=1.6)
haar('w2', [pol(6, 54, .7), (-3.4, -2.4, 9.2), (-7.0, -2.4, 7.4), (-8.2, -1.8, 4.4), (-8.6, -1.6, 1.8), (-10.6, -.8, .2)], .65, .34, 22, WEISS, spitze=1.1)
haar('w3', [pol(14, 44, .3), (-1.8, -2.4, 7.4), (-4.2, -3.2, 5.8), (-4.9, -3.6, 3.0), (-4.7, -3.5, .8), (-5.6, -3.0, -1.6)], .55, .3, 23, WEISS, spitze=1.1)
haar('w4', [pol(0, 56, .8), (-4.0, -.8, 10.2), (-8.4, -.6, 8.4), (-10.0, -.2, 6.0), (-12.0, .4, 5.0)], .7, .34, 24, WEISS, spitze=1.1)
haar('d1', [pol(16, 58, 1.0), (-1.0, -.8, 10.4), (-5.2, -2.6, 9.6), (-7.8, -2.6, 6.8), (-9.8, -2.2, 6.0)], 1.0, .5, 25, spitze=1.1)
haar('d2', [pol(-30, 46, .8), (-6.8, -1.2, 6.4), (-7.6, -1.8, 3.2), (-7.0, -2.2, .4), (-7.8, -1.6, -2.4)], .8, .4, 26, spitze=1.1)
haar('l1', [pol(46, 34, .2), pol(60, 24, .8), (6.9, 1.4, 1.0), (6.9, 1.8, -1.8)], .6, .3, 31, spitze=1.3)
# Zopf: hoch gebunden, aufgefaechert, verschieden lange Spitzen (Richtung und Laenge ab dem Knoten)
for i, (d, br) in enumerate([((-5.4, .2, 2.4), 2.0), ((-2.6, 1.6, 4.4), 2.2), ((.8, 3.2, 3.8), 2.5), ((4.4, 2.4, 1.6), 2.0), ((-3.2, 5.2, -.6), 1.9), ((2.2, 5.6, -2.4), 2.1), ((.0, 3.0, -4.8), 1.7)]):
    d = A(*d); haar('k%d' % i, [ziel, knoten + d * .2 + A(0, 0, 1.0), knoten + d * .65 + A(0, 0, 1.4), knoten + d], br, br * .6, 40 + i, spitze=1.5, mitte=knoten - A(0, 0, 3))
    if i % 2 == 0: haar('k%d_' % i, [ziel, knoten + d * .3 + A(.8, .4, .6), knoten + d * .85 + A(1.3, .6, .4)], br * .38, br * .22, 70 + i, spitze=1.1, mitte=knoten - A(0, 0, 3))
wl = np.linspace(0, 2 * np.pi, 24)
haar('band', [knoten + A(1.9 * np.cos(w), -.9 + .9 * np.sin(w), 1.7 * np.sin(w) - .9) for w in wl], .55, .45, 50, ('17141c', '0b0a0e', '2a2530', '3c3546'), spitze=9, mitte=knoten)
# zwei goldene Nadeln in V an der linken Schlaefe
for i, ende in enumerate([(80, 33), (84, 17)]):
    haar('g%d' % i, [pol(56, 26, .62), pol((56 + ende[0]) / 2, (26 + ende[1]) / 2, .66), pol(ende[0], ende[1], .6)], .20, .18, 61 + i, GOLD, spitze=5, rillen=0)
# ---------------------------------------------------------------- Papier: ebene Flächen, jede Fläche eine eigene Tönung
def papier(name, flaechen, ton, saat=1, werkstoff='stoff'):
    V_, T_, C_ = [], [], []; zuf = np.random.default_rng(saat)
    for fl in flaechen:
        n = len(V_); V_ += [A(*p) for p in fl]; T_ += [(n, n + i, n + i + 1) for i in range(1, len(fl) - 1)]; C_ += [hexf(ton) * (1 + zuf.uniform(-.07, .05))] * len(fl)
    teile[name] = (np.array(V_), np.array(T_), np.clip(np.array(C_), 0, 1), werkstoff)
def falz(name, pts, ton='c9a055', br=.09):
    dicht = [A(*a) * (1 - t) + A(*b) * t for a, b in zip(pts, pts[1:]) for t in np.linspace(0, 1, 12, endpoint=False)] + [A(*pts[-1])]
    teile[name] = (*partie(dicht, A(0, 6, -16), br, br, 1, (ton, ton, ton, ton), spitze=20, rillen=0), 'haar')
streif = lambda o, u: [[o[i], o[i + 1], u[i + 1], u[i]] for i in range(len(o) - 1)]
sp = lambda pts: [(-a, b, c) for a, b, c in pts]
oben = [(3.8,2.4,-19.2),(6.2,4.4,-15.0),(6.9,9,-11.8),(4.8,15.2,-11.0),(0,16.6,-11.4)]
mittl = [(5.0,1.2,-20.8),(9.0,2.8,-17.4),(10.2,9,-15.8),(6.6,16.8,-15.2),(0,18.2,-15.8)]
unten = [(1.6,1.4,-24.5),(12.0,2,-22.5),(16.0,9,-21.5),(9.0,17.4,-21),(0,18.6,-22)]
rund = lambda r: [tuple(p) for p in P(np.arange(len(r)), np.array(r, float))(np.linspace(0, len(r) - 1, 11))]   # Ecken leicht gerundet, Enden exakt
oben, mittl, unten = rund(oben), rund(mittl), rund(unten)
sp = lambda pts: [(-a, b, c) for a, b, c in pts]
for s, seite in ((1, lambda p: p), (-1, sp)):
    o, mi, u = seite(oben), seite(mittl), seite(unten)
    papier('kragen%d' % s, streif(o, mi), 'f1e7d3', 2 + s); papier('mantel%d' % s, streif(mi, u), 'e4d8bf', 5 + s)
    innen = [(a * .95, b * .97 + .2, c - .1) for a, b, c in o]; inn_u = [(a * .9, b * .93 + .4, c - .4) for a, b, c in mi]; papier('futter%d' % s, streif(innen, inn_u), 'b82c32', 9)
    falz('gold%d' % s, o); falz('falz%d' % s, mi, 'b9a98c', .06)
    papier('revers%d' % s, [seite([(3.6,-.6,-19.5),(7.6,-1.6,-18.4),(3.0,-2.6,-24)]), seite([(7.6,-1.6,-18.4),(10.6,-.4,-20.6),(3.0,-2.6,-24)])], 'f0e7d2', 12 + s); falz('rg%d' % s, seite([(3.6,-.65,-19.5),(7.6,-1.7,-18.4),(10.6,-.5,-20.6)]))
# Unterkleid: zwei gekreuzte Bahnen, hinten geschlossen
ko = rund([(.0,3.0,-19.0),(3.3,3.4,-16.2),(5.2,7.8,-13.4),(4.2,13.8,-12.2),(0,15,-12.0)]); ku = rund([(.0,1.6,-25),(6.0,2,-23),(8.2,8,-20),(6,15.4,-20),(0,16.4,-20)])
papier('hemd1', streif(ko, ku), '262030', 3); papier('hemd2', streif(sp(ko), sp(ku)), '211b2c', 4)
papier('bahn1', [[(-3.6,3.3,-15.9),(-2.4,2.6,-16.4),(2.6,1.0,-23),(.6,1.0,-23.6)]], '332c3e', 5); papier('bahn2', [[(3.6,3.3,-15.9),(2.4,2.6,-16.4),(-.2,1.4,-20.3),(1.0,1.3,-21)]], '2e2739', 6)
# Sen, der rote Papierkranich, auf der linken Schulter
def kranich(mitte, s):
    w = np.radians(-50); D = np.array([[np.cos(w), -np.sin(w), 0], [np.sin(w), np.cos(w), 0], [0, 0, 1]])
    P = lambda *p: tuple(A(*mitte) + D @ A(*p) * s)
    r, b, k, sch = P(0, -1.4, 1.2), P(0, 1.6, 1.1), P(0, 0, -.3), P(0, 0, 1.9)
    li, re = P(1.3, 0, .6), P(-1.3, 0, .6)
    papier('sen_leib', [[r, li, k], [r, k, re], [b, k, li], [b, re, k], [r, sch, li], [r, re, sch], [b, li, sch], [b, sch, re]], 'b5262e', 21)
    papier('sen_hals', [[P(0,-1.0,.7), P(0,-3.4,3.8), P(.35,-1.5,1.0)], [P(0,-1.0,.7), P(-.35,-1.5,1.0), P(0,-3.4,3.8)], [P(0,-3.4,3.8), P(0,-4.7,3.0), P(0,-3.1,3.1)]], 'c02a33', 22)
    papier('sen_schwanz', [[P(0,1.0,.8), P(0,4.0,3.6), P(.35,1.6,1.0)], [P(0,1.0,.8), P(-.35,1.6,1.0), P(0,4.0,3.6)]], 'a8222a', 23)
    papier('sen_fluegel', [[r, P(2.0,.6,4.6), b], [r, b, P(-1.6,1.4,4.9)], [r, P(2.0,.6,4.6), P(.9,0,1.6)]], 'c9303a', 24)
kranich((9.7, 5.6, -15.9), 1.45)
def neigen(grad):
    a = np.radians(grad); R = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]); c = A(0, 5, -3)
    return {n: ((v - c) @ R.T + c, t, f_, w) for n, (v, t, f_, w) in teile.items()}
if __name__ == '__main__':
    aus = sys.argv[1]; os.makedirs(aus, exist_ok=True)
    K = dict(brenn=2400, hoehe=-2.4)
    zeige(neigen(-4), {'vorn': 0}, aus, proben=32, **K); zeige(teile, {'seite': 90}, aus, proben=32, **K); zeige(neigen(12), {'schraeg': 32}, aus, proben=32, **K)
    if 'alle' in sys.argv:
        zeige(teile, {'rechts': -90, 'hinten': 180}, aus, proben=16, **K); zeige(neigen(25), {'oben': 25}, aus, proben=16, **K); zeige(neigen(-25), {'unten': 25}, aus, proben=16, **K)
        ton = {n: (v, t, np.full(v.shape, .25 if n.startswith('auge') else .60), w) for n, (v, t, c, w) in teile.items()}
        zeige(ton, {'ton-haar-vorn': 0, 'ton-haar-schraeg': 35}, aus, proben=16, **K)
    print('Teile', len(teile), 'Dreiecke', sum(len(t[1]) for t in teile.values()))
