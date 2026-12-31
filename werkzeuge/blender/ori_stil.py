"""Oris Kopf im gemalten Stil (Baukasten stil_figur.py, doku/art/gemalter-stil.md). Eigene Grundformen.

Maße aus doku/bilder/helden/ori-konzept.jpg (cm, x = seine linke Seite, Nasenwurzel bei z=0).
python3 ori_stil.py ausgabeordner [grau]   Entwurf, nicht im Spiel. Mantelkragen und Kranich sind Papier (Flächen und Falze)."""
import sys
from stil_figur import *

aus = sys.argv[1]; os.makedirs(aus, exist_ok=True)
f = Form(kasten=(11.5, -7, 17, -21, 11.5), schritt=.12)
K = lambda pts, r=.14: f.koerper(pts, r, mitte=True)
# ---------------------------------------------------------------- große Formen: schmal, hohe Wangenknochen, Kiefer läuft spitz zu
schaedel = K([(0,-2.3,3.4),(2.7,-2.2,3.4),(4.8,-1.1,3.0),(0,-2.0,6.0),(2.6,-1.8,6.0),(4.7,-.5,5.8),(0,.2,8.6),(2.8,.5,8.3),(0,4,10),(3.2,4.4,9.3),
    (5.8,1.8,5.6),(6.0,1.5,2.0),(6.6,5,2.2),(6.3,7,6),(6.2,10,3),(4.2,12.2,5.5),(0,13.3,4.5),(3.9,11.8,.3),(0,12.4,0),(0,10,9.3),(3.6,9,8.6),(5.6,8.4,-2),(2.8,9.3,-3.4),(0,9.3,-4)], .7)
gesicht = K([(0,-1.5,2.8),(5.0,-.7,2.0),(5.5,.6,-1.6),(3.0,-1.3,-6.2),(0,-2.3,-6.2),(6.0,4,-1.8),(6.0,4,2),(4.8,3.4,-6),(0,4,-7),(4.2,-.7,-4.2)], .25)
joch = K([(2.8,-1.25,-2.0),(4.6,-.75,-1.6),(5.7,.3,-1.5),(6.15,2.0,-1.3),(6.2,3.8,-1.2),(6.2,3.6,-2.6),(5.7,.9,-3.0),(4.4,-.7,-3.9),(2.8,-1.0,-3.6),(3,2,-2)], .3)
kiefer = K([(1.9,-1.9,-9.3),(1.6,-1.5,-11.1),(2.6,.6,-10.3),(4.1,.0,-7.2),(5.5,4.6,-7.2),(5.9,3.8,-3.4),(5.0,5.4,-6.6),(5.6,1.2,-3.6),(5.6,4.6,0),(4.2,-.7,-5.0),(1,2,-7.5),(1,4.5,-8)])
mund = K([(0,-2.65,-5.3),(1.4,-2.4,-5.3),(0,-2.7,-7.0),(1.5,-2.3,-7.0),(2.9,-1.3,-6.8),(2.6,-1.4,-5.2),(2.6,-1.2,-8.8),(0,-2.4,-8.4),(1.5,-2.1,-8.6),(0,2,-6),(3,1,-6)], .16)
kinn = K([(0,-2.85,-9.2),(1.25,-2.75,-9.3),(1.85,-2.25,-10.1),(1.5,-2.15,-11.2),(0,-2.5,-11.35),(0,-2.8,-10.4),(1.7,.5,-11.0),(2.8,-.2,-9.3),(0,1,-10.6),(1,-1.4,-8.6),(0,2,-8)], .12)
kuhle = K([(3.3,-4,-3.6),(5.6,-2.6,-3.4),(6.8,.5,-4.4),(5.6,-.5,-6.6),(4.0,-2.5,-6.8),(8,-4,-5),(8,1,-4)], .3)
braue = K([(0,-2.6,.8),(0,-2.4,2.6),(1.0,-2.95,.45),(1.2,-2.65,2.3),(3.6,-2.7,1.55),(3.3,-2.35,3.2),(5.4,-1.5,1.95),(4.9,-1.3,2.9),(5.6,.2,1.9),(0,0,1.0),(3,0,1)])
f.dazu(schaedel).dazu(gesicht, .5).dazu(joch, 1.3).dazu(kiefer, .4).dazu(mund, .8).dazu(kinn, .45)
f.weg(kuhle + 1.1, 1.2).dazu(braue + .18, 1.5)
f.weg(K([(1.35,-6,.35),(3.2,-6,.85),(5.0,-6,1.2),(5.6,-6,.6),(4.8,-6,-1.1),(3.3,-6,-1.5),(1.9,-6,-1.2),(1.35,-6,-.5),
    (1.6,-.6,.3),(4.7,-.2,.8),(4.8,-.1,.1),(4.0,-.5,-1.0),(2.5,-.7,-1.0),(1.6,-.6,-.4)], .15), .35)
f.dazu(K([(0,-2.55,2.0),(.5,-2.5,2.0),(.42,-2.75,.3),(.52,-3.35,-1.5),(.58,-3.9,-3.2),(.65,-4.3,-3.95),(.48,-4.2,-4.5),(0,-4.5,-3.85),(0,-4.2,-4.6),
    (1.3,-2.9,-4.15),(1.2,-2.8,-4.8),(1.05,-1.8,.2),(1.45,-1.7,-2.6),(0,-.5,0),(1.25,-1.6,-5.25),(0,-1.5,-5.4)], .09), .22)
f.dazu(K([(.6,-2.0,.6),(1.65,-1.55,.4),(1.75,-1.35,-1.0),(.8,-2.3,-1.6),(0,-1,0),(1.6,.2,.2),(1.6,.2,-1.2)], .2), .4)
# glatte, junge Wangenfläche unter dem Auge, ohne Querrille
f.dazu(K([(.6,-2.2,-1.8),(3.0,-1.75,-1.75),(4.5,-.8,-2.0),(5.0,-.3,-3.6),(3.9,-1.0,-5.9),(2.2,-1.9,-6.2),(.8,-2.3,-5.2),(3,1,-2),(3,1,-6),(0,0,-3)], .35), 1.1)
f.dazu(K([(5.4,4.2,.6),(6.3,5.4,.2),(6.0,5.6,-2.4),(5.0,3.8,-2.2),(3.8,5,.6),(3.8,5,-2)], .2), .8)   # Fuge vor dem Ohr schliessen
# ---------------------------------------------------------------- Lider um den Augapfel, äußerer Winkel höher
AC, AR = A(3.05, .05, -.22), 1.55
lid = -.30 + .17 * (f.X - 3.1); bog = np.clip(1 - ((f.X - 3.05) / 1.55) ** 2, 0, 1)
ober, unter = f.Z - (lid + .20 * bog + .02), (lid - .34 * bog) - f.Z
schale = smax(f.kugel(AC, AR + .19), f.X - 4.6, .15)
f.dazu(smax(schale, -ober, .05), .10).dazu(smax(schale, -unter, .05), .10).weg(np.maximum(np.maximum(ober, unter), f.kugel(AC, AR + 1.0)), .04)
# ---------------------------------------------------------------- Lippen und Mundspalt
mz = -7.0
f.dazu(K([(0,-2.75,mz+.55),(.55,-2.85,mz+.62),(2.3,-1.9,mz-.05),(0,-2.7,mz+.02),(0,-2,mz+.8),(1.8,-1.6,mz+.5)], .08), .25)
f.dazu(K([(0,-2.65,mz-.15),(1.1,-2.45,mz-.2),(2.2,-1.9,mz-.2),(0,-2.45,mz-.85),(1.0,-2.2,mz-.85),(0,-1.8,mz-.5),(2,-1.4,mz-.4)], .10), .25)
f.weg(np.maximum(np.abs(f.Z - (mz - .03 * f.X ** 2)) - .08, np.maximum(f.X - 2.45, f.Y - (-2.0 + .2 * f.X ** 2))), .05)
f.weg(K([(.35,-4.2,-5.55),(1.0,-3.75,-5.4),(1.25,-3.0,-5.15),(.6,-3.0,-5.45),(.5,-4.0,-4.85),(1.0,-3.45,-4.75)], .06), .06)
f.dazu(K([(0,.4,-8),(2.6,1.3,-8),(4.0,4.6,-6),(4.2,7.6,-3),(2.4,9.2,-2.5),(0,9.6,-2.5),(0,1.7,-13),(0,1.3,-15),(3.3,3.0,-15),(0,2.2,-22),(3.5,3.6,-22),(5.0,7.6,-22),(4.0,11,-22),(0,12,-22)], .5), .9)
f.dazu(K([(3.0,7.6,-12),(1.2,9,-12),(10,7,-21.5),(9,10,-22),(2,12,-20),(3.5,6,-21),(2,7,-15)], .5), 2.2)
f.dazu(K([(4.6,4.8,-4),(5.2,6.2,-3),(4.4,6.8,-4),(.7,1.1,-20),(2.0,1.6,-21),(1.2,3,-21.5)], .25), .5)
kopf_f = f.f.copy()
# ---------------------------------------------------------------- Ohr
c = A(6.35, 6.4, -2.3); U = (f.X - c[0]) * .36 + (f.Y - c[1]) * .93; Vv = f.Z - c[2]; Nn = (f.X - c[0]) * .93 - (f.Y - c[1]) * .36
o = smax(poly(U, Vv, [(-1.3,1.7),(-.6,2.8),(.7,3.0),(1.55,2.3),(1.5,.6),(.8,-1.2),(.2,-2.7),(-.8,-2.8),(-1.3,-1.4)]).astype('f'), np.abs(Nn - .1) - .5, .15)
o = smax(o, -smax(poly(U, Vv, [(-.8,1.6),(-.3,2.3),(.6,2.3),(1.0,1.6),(.7,.2),(.2,-.6),(-.4,-.4),(.1,.8),(-.2,1.4)]).astype('f'), -(Nn - .25), .1), .1)
o = smax(o, -smax(poly(U, Vv, [(-1.0,.3),(-.1,.5),(.2,-.6),(-.1,-1.6),(-.8,-1.2)]).astype('f'), -(Nn - .05), .1), .1)
f.dazu(o, .35)
V, T = f.netz(glaetten=5)
# Junge Haut: nur die Wangen und den Mundbogen nachglaetten, Kiefer, Nase und Brauen bleiben kantig
ax = np.abs(V[:, 0]); w = stufe(1.1, 2.0, ax) * stufe(6.6, 5.4, ax) * stufe(-1.1, -1.8, V[:, 2]) * stufe(-9.6, -8.0, V[:, 2]) * stufe(2.5, .5, V[:, 1])
w *= 1 - stufe(1.3, .7, np.linalg.norm((np.abs(V * [1, 0, 0]) + V * [0, 1, 1] - A(1.0, -2.6, -7.0)) / A(1.6, 2, .9), axis=1))
L = nachbar(T, len(V))
for _ in range(220): V = V + .6 * w[:, None] * (L @ V - V)
# ---------------------------------------------------------------- Haaransatz und Kappe
HP = [(-1,5.3),(0,5.2),(1.8,5.7),(3.8,5.5),(5.2,4.3),(6.2,2.6),(7.2,1.8),(7.6,-1.6),(8.4,-1.4),(8.9,1.0),(10,1.6),(11.2,1.2),(12,-.6),(13.2,-3.6),(15,-4.6),(20,-5.0),(20,30),(-1,30)]
winkel = lambda x, y: np.arctan2(np.abs(x), -(y - 4)) * 6
dh = poly(winkel(f.X, f.Y), f.Z, HP).astype('f')
kv, kt = f.netz(smax(kopf_f - (.05 + .45 * np.clip(-dh / 1.6, 0, 1) ** .7), dh * .8, .1).astype('f'), glaetten=8)
teile = {}; augen = {'auge%d' % s: (*auge(AC, AR, s, iris=('4a2a1a', '9a6a40', '1d0f0a'), blick=(.04, -.04)), 'auge') for s in (1, -1)}
if 'grau' in sys.argv:
    g = {'haut': (V, T, V * 0, 'haut'), **augen}; zeige(g, {'grau-vorn': 0, 'grau-seite': 90, 'grau-schraeg': 35}, aus, ton=True, brenn=2400, hoehe=-2.4); sys.exit()
# ---------------------------------------------------------------- Haut
m = Malen(V, T); S = m.S; x, y, z = S.T
nah = lambda p, r: np.linalg.norm((S - A(*p)) / A(*r), axis=1)
C = np.broadcast_to(hexf('c99271'), V.shape).copy()
C = mix(C, hexf('d6a27f'), stufe(1.8, 3.6, z) * stufe(1, -.6, y)); C = mix(C, hexf('b97a5e'), stufe(1.5, .7, nah((4.4, -.9, -2.8), (1.3, 1.4, 1))) * .7)
nase = stufe(1.9, 1.0, np.abs(S[:, 0])) * (y < -2.2) * stufe(-6, -5.2, z) * stufe(1, -.5, z); C = mix(C, hexf('bd7b60'), nase * .6 + nase * stufe(-3.4, -4.6, z) * .4)
augn = stufe(1.3, .8, nah((3.1, -1.1, -.2), (1.8, 2.0, 1.15))); C = mix(C, hexf('9a6350'), augn * .65)
ohr = stufe(5.9, 6.4, x) * stufe(-5.6, -5.0, z) * stufe(1.2, .6, z) * (y > 4.5); C = mix(C, hexf('b5705a'), ohr * .7)
bart = stufe(-5.6, -7.6, z) * stufe(2.5, .5, y) * stufe(-12, -11, z); C = mix(C, hexf('9b7565'), bart * .38)
C = mix(C, hexf('b07a60'), stufe(-10.6, -13, z) * .75)
lippe = np.exp(-(((z - (mz - .03 * x ** 2)) / .55) ** 2)) * stufe(2.5, 1.7, x) * (y < -1.3); C = mix(C, hexf('a35f55'), lippe * .9)
m.grund(C, tiefe=.11, licht=.12)
m.richtung(stufe(-.5, -3, z), A(.35, .3, -.9)); m.richtung(stufe(2.3, 1.2, np.abs(S[:, 0])) * (y < -2) * stufe(1.5, 0, z), A(.1, -.3, -1)); m.richtung(augn, A(1, 0, .2))
vorn = stufe(10, 5, y) * stufe(-19, -16, z)
m.striche(1100, 1.1, .36, .42, streu=.055, wo=vorn * (1 - .8 * augn)); m.striche(1800, .6, .16, .32, wo=vorn, streu=.055); m.striche(240, .4, .12, .45, wo=(augn + nase * .4) * vorn, wink=.12)
m.C = mix(m.C, m.B, np.full(len(V), .3))
m.striche(1300, .3, .045, .28, wo=bart * vorn * (1 - lippe), farbe=lambda j: m.B[j] * .74, wink=.2)
dH = poly(winkel(V[:, 0], V[:, 1]), z, HP); m.striche(500, .45, .06, .6, wo=stufe(.4, .1, np.abs(dH)) * (z > -2) * (1 - ohr) + 1e-6, farbe=lambda j: hexf('3a2a26'), wink=.3)
m.linie([(.3, -3.1, mz - .02), (1.3, -2.65, mz - .07), (2.35, -2.0, mz - .2)], .09, '5a2a24', .85)
m.linie([(1.55, -1.5, -.32), (2.6, -1.95, -.05), (3.7, -1.75, .24), (4.6, -1.0, -.02)], .1, '2a1512', .85)   # Lidstrich
m.linie([(1.7, -1.5, -.85), (3.0, -1.85, -.95), (4.3, -1.3, -.3)], .07, '7c4436', .45)
m.linie([(1.1, -3.3, -5.2), (1.9, -2.7, -6.0), (2.6, -1.9, -6.6)], .08, '9c5f4a', .3)
m.linie([(.3, -4.3, -1.8), (.25, -3.2, .2)], .12, 'e0ad8a', .4, spiegel=False)
teile['haut'] = (V, T, m.C, 'haut'); teile.update(augen)
# Brauen: gerade, kräftig, zur Mitte hin tief (Konzept)
teile['braue'] = (*masse(m, m.S[:, [0, 2]], [(.75,-.2),(.95,.75),(2.6,1.65),(4.2,2.4),(5.7,2.25),(5.0,1.8),(3.3,1.25),(1.7,.05)], .28, (y < -.4) & (z > -.5) & (z < 3.6), (1, .35), '17121a', '34293a', rund=.5, zahn=.03), 'braue')
# ---------------------------------------------------------------- Haare
SCHWARZ = ('221d27', '0f0d13', '393242', '5f576c'); WEISS = ('cfc8c6', '948d98', 'e8e3df', 'fbf8f4'); GOLD = ('c2964a', '8a6630', 'e0bd70', 'ffe9a8')
def kappenfarbe(q):
    zum_knoten = np.clip(1 - np.linalg.norm(q - A(0, 10, 9), axis=1) / 16, 0, 1)
    return haarfarbe(zum_knoten, np.arctan2(q[:, 0], q[:, 2] + 1) * 5, 3., SCHWARZ, glanz=.35)
teile['kappe'] = (kv, kt, kappenfarbe(kv), 'haar')
mk = A(0, 4.5, 3.0); baeume = [BVHTree.FromPolygons(kv.tolist(), kt.tolist()), m.baum]
def pol(a, h, auf):
    a, h = np.radians([a, h]); r = A(np.sin(a) * np.cos(h), -np.cos(a) * np.cos(h), np.sin(h))
    w = [np.array(e[0]) for e in (b.ray_cast((mk + r * 30).tolist(), (-r).tolist()) for b in baeume) if e[0] is not None]
    return max(w, key=lambda e: (e - mk) @ r) + r * auf
def haar(name, pts, breit, dick, saat, toene=SCHWARZ, spitze=1.8, mitte=mk):
    teile[name] = (*partie([A(*p) for p in pts], mitte, breit, dick, saat, toene, spitze=spitze), 'haar')
# zurückgekämmte Partien, alle laufen in den Knoten
ziel = pol(180, 54, .7)
for i, (a, h) in enumerate([(14, 40), (38, 39), (58, 32), (82, 22), (112, 12), (146, -6), (-148, -6), (-112, 12), (-84, 22), (-60, 32)]):
    mitte_h = max(h, 8) + 20; mitte_a = a + (180 - abs(a)) * .42 * np.sign(a)
    haar('z%d' % i, [pol(a, h, .05), pol(a * 1.04, h + 9, 1.0), pol(mitte_a, mitte_h, 2.0 if i % 2 else 1.3), ziel], 2.05 if i % 2 else 1.75, 1.35 if i % 2 else 1.0, i, spitze=2.4)
# Tolle oben: hohe Partien, die nach seiner rechten Seite fallen
haar('t1', [pol(32, 52, .2), pol(8, 68, 3.0), pol(-45, 66, 3.6), pol(-80, 46, 3.8), (-11.6, 3.0, 3.4)], 2.5, 1.7, 11)
haar('t2', [pol(55, 62, .2), pol(10, 80, 2.8), pol(-80, 74, 3.0), pol(-118, 52, 2.2), (-10.4, 10, 2.6)], 2.4, 1.5, 12)
haar('t3', [pol(30, 47, .1), pol(24, 62, 2.0), pol(70, 72, 1.8), pol(150, 68, .8)], 2.2, 1.4, 13)
# weiße Strähne: von der Mitte über die rechte Stirnseite bis neben die Wange
haar('w1', [pol(10, 48, .3), pol(1, 60, 3.3), pol(-24, 49, 3.3), (-5.4, -3.6, 4.0), (-6.9, -3.2, .8), (-6.4, -2.9, -2.0), (-7.0, -2.4, -4.2)], 1.45, .8, 21, WEISS, spitze=1.5)
haar('w2', [pol(4, 46, .2), pol(-8, 55, 2.0), pol(-30, 43, 2.0), (-6.8, -2.8, 2.2), (-8.6, -1.8, -.4), (-9.9, -1.0, -1.4)], .95, .55, 22, WEISS, spitze=1.4)
haar('w3', [pol(14, 50, .5), pol(-2, 54, 2.0), (-2.8, -3.9, 6.0), (-4.8, -3.9, 3.0), (-4.4, -3.7, .9)], .55, .35, 23, WEISS, spitze=1.3)
# lose dunkle Strähnen
haar('l5', [pol(-20, 58, 1.0), pol(-58, 56, 3.4), (-10.8, -.6, 5.4), (-12.6, .4, 3.2)], 1.3, .7, 35, spitze=1.3)
haar('l6', [pol(20, 56, 1.0), pol(60, 52, 2.6), (8.6, 2.0, 5.4), (9.6, 3.0, 3.0)], 1.1, .6, 36, spitze=1.3)
haar('v1', [pol(-6, 56, 1.0), pol(-38, 56, 4.6), (-9.0, -3.4, 6.4), (-11.2, -2.4, 3.2), (-13.0, -1.6, 2.8)], 1.7, .9, 71, spitze=1.3)
haar('v2', [pol(-36, 50, 1.0), pol(-70, 46, 3.8), (-11.4, -.2, 3.0), (-11.0, -.6, -.6), (-12.6, -.4, -2.2)], 1.5, .8, 72, spitze=1.3)
haar('v3', [pol(8, 66, 1.0), pol(-30, 78, 3.6), pol(-90, 62, 4.6), (-12.8, 6.0, 4.6)], 1.8, 1.0, 73, spitze=1.3)
haar('v4', [pol(16, 50, 1.0), pol(44, 56, 3.0), (7.6, -1.4, 6.0), (9.4, -.4, 3.4), (10.6, .2, 3.4)], 1.1, .6, 74, spitze=1.3)
haar('v5', [pol(-120, 30, 1.0), pol(-108, 14, 2.4), (-9.6, 7.0, -1.0), (-10.6, 7.0, -3.0)], 1.0, .55, 75, spitze=1.3)
haar('l1', [pol(-42, 46, .6), pol(-60, 36, 1.9), (-8.2, -.6, 1.6), (-8.4, -.6, -1.6), (-9.8, -.4, -3.4)], 1.0, .55, 31, spitze=1.3)
haar('l2', [pol(-55, 52, 1.0), pol(-80, 38, 2.4), (-10.6, 2.4, 1.0), (-12.0, 2.0, -.8)], 1.05, .55, 32, spitze=1.3)
haar('l3', [pol(-30, 41, .4), pol(-42, 30, 1.2), (-6.9, -1.2, .6), (-7.6, -1.0, -1.0)], .6, .35, 33, spitze=1.3)
haar('l4', [pol(48, 40, .3), pol(64, 28, 1.1), (7.3, 2.2, .8), (7.0, 2.8, -1.6), (7.5, 2.8, -3.0)], .75, .42, 34, spitze=1.3)
# Knoten: Band und abstehende Büschel
kn = ziel + A(0, 1.0, 1.0)
for i, (dx, dy, dz, br) in enumerate([(-2.8, 1.0, 3.0, 1.1), (.4, 2.4, 3.6, 1.3), (2.9, 1.8, 2.0, 1.1), (-3.0, 4.0, .4, 1.1), (1.4, 4.8, .6, 1.3), (.0, 4.2, -3.2, 1.2), (2.8, 3.4, -2.2, .9), (-1.2, -.6, 3.0, .8)]):
    d = A(dx, dy, dz); haar('k%d' % i, [ziel - A(0, .8, .6), kn + d * .25 + A(0, 0, .9), kn + d * .65 + A(0, 0, 1.0), kn + d + A(0, 0, -.2)], br * 1.7, br * 1.3, 40 + i, spitze=1.4, mitte=kn - A(0, 0, 3))
wl = np.linspace(0, 2 * np.pi, 24)
haar('band', [kn + A(1.5 * np.cos(w), -.7 + .5 * np.sin(w), 1.5 * np.sin(w) - .6) for w in wl], .5, .4, 50, ('17141c', '0b0a0e', '2a2530', '3c3546'), spitze=9, mitte=kn)
# goldene Nadel an der linken Schläfe
haar('g1', [pol(52, 30, .75), pol(68, 27, 1.0), pol(84, 25, 1.0), pol(100, 22, .7)], .17, .14, 61, GOLD)
haar('g2', [pol(70, 27, 1.0), pol(80, 31, 1.1), pol(90, 35, .9)], .14, .12, 62, GOLD)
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
oben = [(3.6,-.6,-19.5),(6.4,1.4,-13.6),(7.0,6.6,-10.4),(4.6,11.6,-9.8),(0,13.0,-10.2)]
mittl = [(4.6,-1.6,-20.4),(9.0,.4,-17.0),(10.0,7.0,-15.0),(6.4,13.6,-14.6),(0,15.0,-15.4)]
unten = [(1.6,-1.0,-24),(12.0,.0,-22),(16.0,7.0,-21),(9.0,15,-21),(0,16,-22)]
for s, seite in ((1, lambda p: p), (-1, sp)):
    o, mi, u = seite(oben), seite(mittl), seite(unten)
    papier('kragen%d' % s, streif(o, mi), 'e9dfc8', 2 + s); papier('mantel%d' % s, streif(mi, u), 'e4d8bf', 5 + s)
    innen = [(a * .95, b * .97 + .2, c - .1) for a, b, c in o]; inn_u = [(a * .9, b * .93 + .4, c - .4) for a, b, c in mi]; papier('futter%d' % s, streif(innen, inn_u), 'b82c32', 9)
    falz('gold%d' % s, o); falz('falz%d' % s, mi, 'b9a98c', .06)
    papier('revers%d' % s, [seite([(3.6,-.6,-19.5),(7.6,-1.6,-18.4),(3.0,-2.6,-24)]), seite([(7.6,-1.6,-18.4),(10.6,-.4,-20.6),(3.0,-2.6,-24)])], 'f0e7d2', 12 + s); falz('rg%d' % s, seite([(3.6,-.65,-19.5),(7.6,-1.7,-18.4),(10.6,-.5,-20.6)]))
# Unterkleid: zwei gekreuzte Bahnen, hinten geschlossen
ko = [(.0,.6,-19.0),(3.1,1.2,-15.6),(4.6,4.6,-12.6),(3.8,9.4,-11.0),(0,10.6,-10.8)]; ku = [(.0,-.8,-25),(6.0,.0,-23),(8.0,5.5,-20),(6,12,-20),(0,13,-20)]
papier('hemd1', streif(ko, ku), '262030', 3); papier('hemd2', streif(sp(ko), sp(ku)), '211b2c', 4)
papier('bahn1', [[(-3.4,1.0,-15.4),(-2.2,.3,-15.9),(2.6,-1.6,-23),(.6,-1.6,-23.6)]], '332c3e', 5); papier('bahn2', [[(3.4,1.0,-15.4),(2.2,.3,-15.9),(-.2,-1.2,-20.3),(1.0,-1.3,-21)]], '2e2739', 6)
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
kranich((9.5, 3.4, -15.7), 1.35)
zeige(teile, {'vorn': 0, 'seite': 90, 'schraeg': 35}, aus, brenn=2400, hoehe=-2.4, proben=32)
print('Teile', len(teile), 'Dreiecke', sum(len(t[1]) for t in teile.values()))
