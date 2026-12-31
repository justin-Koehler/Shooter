"""Levin, der Mann aus dem roten Auto, im gemalten Stil (Baukasten stil_figur.py).  python3 person_levin.py ausgabeordner [grau]
Aussehen ist unser Vorschlag: Mitte 40, weiches volles Gesicht, Knollennase, hohe Stirn, schiefe runde Brille, erschrocken."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stil_figur import *

o = sys.argv[1]; os.makedirs(o, exist_ok=True); GRAU = 'grau' in sys.argv
f = Form(schritt=.11); k = f.koerper; X, Y, Z = f.X, f.Y, f.Z
# ---------------------------------------------------------------- große Formen
schaedel = k([(0,-2.5,4),(3,-2.4,4),(5.4,-1.3,3.4),(0,-1.9,7),(3,-1.6,7),(0,1,10.2),(3.6,2,9.9),(6,2,7),(6.9,5,3),(6.6,7,7),(6,10,2),(0,13,3),(4,12,5),(0,9,10.8),(4,8,9.8),(5,9,-3),(0,9.5,-4),(6.4,.8,2),(5.8,.4,-1)], .9, True)
f.dazu(schaedel)
f.dazu(k([(0,-2.2,3),(4.8,-1.6,2.5),(6.4,1,0),(6.6,3,-3),(0,-2.2,-2),(3.5,-1.7,-3),(6.1,1,-6.5),(4.6,-.6,-9.2),(0,-2,-9),(2.6,-1.7,-10.4),(0,-1.6,-11),(5,4,-8),(0,4,-9)], .5, True), .5)
f.dazu(k([(2.2,-2.2,-3),(4.3,-2.2,-3.2),(5.8,-.4,-3.4),(5.9,0,-7),(3.9,-1.9,-7.8),(2.4,-2.1,-6.2),(6,2,-5),(3,2,-5)], 1.2), 1.6)          # volle Wangen
f.dazu(k([(0,-2.9,-10.3),(1.5,-2.7,-10.4),(2.5,-1.6,-11),(0,-2.8,-11.7),(1.4,-2.3,-12.1),(0,-.5,-12.6),(2.5,1,-11.8),(0,1,-9)], .7, True), 1.3)  # kleines rundes Kinn
f.dazu(k([(0,-.3,-12.4),(3.6,1.6,-11.8),(0,3,-13.6),(3,4,-13),(0,3,-10),(4.2,4,-10)], .9, True), .9)                                      # Doppelkinn
f.dazu(k([(0,.2,-9),(4,1.6,-9),(5.6,5,-7),(5.2,9,-3),(0,10,-3),(0,.6,-22),(5.2,2.6,-22),(6.6,8,-22),(0,13,-22)], .6, True), 1.3)
f.dazu(k([(0,-2.5,1.8),(0,-2.5,3.6),(1.4,-2.95,2.5),(2,-2.85,3.7),(4.6,-2.4,1.9),(4.4,-2.4,3.1),(5.9,-.9,1.4),(5.6,-.5,2.6),(0,0,2),(3,0,2.5)], .45, True), 1.0)
f.dazu(k([(0,-1,-7),(4.6,-.5,-7.5),(6.3,2,-5),(6.4,4,-1),(6.2,7,-1),(4.8,8.5,-6),(0,9,-7),(4.4,4,-11),(0,0,-12),(0,7,-11)], .8, True), 1.1)
f.dazu(f.kugel((5.0,3.6,-3.2), 2.0), .9)
schaedelfeld = f.f.copy()
# ---------------------------------------------------------------- Augen: Höhle, dann weit offene Lider um den Augapfel
AC, AR = A(3.0, -.25, -.1), 1.65
f.weg(f.kugel((3.0,-3.0,-.05), 2.05), .7)
u_ = (X - AC[0]) / (AR + .25); bog = np.sqrt(np.clip(1 - u_ ** 2, 0, 1))
oben = AC[2] + .92 * bog - .10 * u_; unten = AC[2] - .80 * bog - .06 * u_
schale = f.kugel(AC, AR + .27)
f.dazu(smax(schale, oben - Z, .08), .16).dazu(smax(schale, Z - unten, .08), .16)
f.weg(smax(smax(Z - oben, unten - Z, .02), np.maximum(f.kugel(AC, AR + 1.0), Y - AC[1]), .02), .04)
f.dazu(smax(f.kugel(AC + [0, .25, -.55], AR + .25), Z - (unten - .35), .2), .35)                       # Tränensack
# ---------------------------------------------------------------- Knollennase
nase = smin(k([(0,-2.9,1.2),(.5,-2.8,1.2),(0,-3.6,-1.4),(.65,-3.3,-1.4),(0,-4.5,-3.6),(.8,-4.1,-3.6),(1.3,-2.1,-4),(1.1,-2,0),(0,-2,1)], .2, True), f.kugel((0,-4.2,-4.35), 1.2), 1.0)
nase = smin(nase, f.kugel((1.05,-3.3,-4.7), .72), .7); nase = smin(nase, f.kugel((-1.05,-3.3,-4.7), .72), .7)
f.dazu(nase, .5).weg(f.kugel((.78,-4.05,-5.72), .40), .22)
# ---------------------------------------------------------------- Mund, leicht offen und nach unten
f.dazu(k([(0,-3,-6.3),(1.9,-2.7,-6.8),(3.0,-1.7,-8.2),(0,-3.1,-8.4),(1.6,-2.6,-9.4),(0,0,-7),(3,0,-8)], .5, True), .8)
f.dazu(k([(0,-3.55,-7.55),(.9,-3.45,-7.5),(2.5,-2.2,-8.45),(0,-3.15,-7.0),(0,-2.5,-8),(2.3,-1.9,-7.9)], .14, True), .3)
f.dazu(k([(0,-3.45,-8.8),(1.2,-3.2,-8.85),(2.4,-2.2,-8.75),(0,-3.0,-9.45),(0,-2.4,-8.4),(1.5,-2.4,-9.3)], .22, True), .3)
zm = -8.12 - .085 * X ** 2
f.weg(np.maximum(np.abs(Z - zm) - (.17 - .03 * X), np.maximum(X - 2.55, Y + 1.6)), .06)
# ---------------------------------------------------------------- abstehende runde Ohren
ohr = k([(6.0,3.0,1.2),(8.1,4.6,2.0),(8.7,6.2,1.1),(8.6,6.4,-1.2),(7.4,5.2,-3.2),(6.2,3.6,-3.7),(5.7,3.2,-1),(5.6,4.4,1),(7.3,5.6,1.8),(7.5,6.2,-1)], .45)
ohr = smax(ohr, -f.kugel((8.45,4.3,-.3), 1.55), .25); ohr = smax(ohr, -f.kugel((7.6,3.6,-1.5), .8), .2)
f.dazu(ohr, .3).dazu(f.kugel((6.8,3.4,-.9), .45), .3)
V, T = f.netz(); m = Malen(V, T, saat=11); S = m.S; x, y, z = S.T
# ---------------------------------------------------------------- Farbe
def fleck(c, r): return stufe(1, .35, np.linalg.norm((S - A(*c)) / A(*r), axis=1))
def um(c, farbe, t): return mix(c, hexf(farbe), t)
c = np.broadcast_to(hexf('d8a98c'), V.shape).copy()
c = um(c, 'e0b597', stufe(2.5, 4.5, z) * .8); c = um(c, 'b9907c', stufe(5, 6.5, x) * stufe(-1, 1, z) * .5)
c = um(c, 'cd7f6d', fleck((4.2,-2,-4.2), (2.4,2.6,2.0)) * .75); c = um(c, 'c56a58', fleck((0,-4.6,-4.6), (2.3,2,2.0)) * .85)
c = um(c, 'a8685c', fleck((3.0,-2,-.3), (2.6,2.4,2.0)) * .6); c = um(c, '8f5f68', fleck((2.8,-2,-1.9), (1.8,1.8,.7)) * .5)
ohrm = stufe(6.3, 7.0, x) * stufe(-5, -3.5, z) * stufe(3.5, 2.5, z); c = um(c, 'cc7462', ohrm * .7)
bart = stufe(-5.6, -7.6, z) * stufe(3.5, 0, y) * (1 - fleck((0,-4.4,-4.8), (2.6,2.4,2.0))) * stufe(-15, -13, z); c = um(c, '9a7a68', bart * .42)
lippe = fleck((0,-3.2,-7.75), (2.4,1.4,.55)) + fleck((0,-3.1,-8.95), (2.2,1.4,.65)); c = um(c, 'b3645a', np.clip(lippe, 0, 1) * .8)
m.grund(c)
m.richtung(fleck((4.5,-1,-4), (3,4,3.5)), A(.7, .4, .55)); m.richtung(stufe(-6, -9, z), A(.3, .25, -.9)); m.richtung(fleck((0,-4,-2.5), (1.8,3,4)), A(.1, -.3, -1))
rund = S - AC; m.richtung(fleck((3.0,-2,0), (2.8,3,2.3)), np.c_[-rund[:, 2], 0 * x, rund[:, 0]])
vorn = stufe(9, 4, y) * stufe(-16, -14, z); ruhig = 1 - .7 * fleck((3.0,-2,0), (2.4,2.5,1.6))
m.striche(1500, 1.15, .36, .55, vorn * ruhig, warm=.024); m.striche(2600, .6, .17, .45, vorn); m.C = mix(m.C, m.B, .1)
m.striche(1300, .34, .05, .45, bart * vorn, farbe=lambda j: m.B[j] * .74, streu=.12, warm=.01, wink=.25)
# Falten, Lidkanten, Schramme an der Stirn, Ruß
m.linie([(0,-2.6,6.3),(2,-2.6,6.6),(4,-2,6.0)], .09, 'a96f5c', .55); m.linie([(.6,-2.8,5.1),(2.4,-2.9,5.3),(3.6,-2.6,4.7)], .08, 'a96f5c', .5)
m.linie([(1.9,-3.4,-3.9),(3.0,-3.0,-5.6),(3.4,-2.6,-7.8),(3.0,-2.3,-9.0)], .13, '9c5a4c', .6)
m.linie([(1.6,-2.0,-1.75),(3.0,-2.6,-2.1),(4.4,-1.8,-1.6)], .12, '93584f', .55)
for h, br, fa, d in ((.92, .13, '5a2e26', .85), (-.80, .09, '8f4f45', .6)):
    us = np.linspace(-.93, .93, 9); m.linie([(AC[0] + u * (AR + .25), -2.2 + .9 * u * u, AC[2] + h * np.sqrt(1 - u * u) - (.10 if h > 0 else .06) * u) for u in us], br, fa, d)
m.linie([(1.2,-3,1.0),(3,-3.2,1.55),(4.8,-2.4,.9)], .12, '9c6253', .45)
schramme = lambda V_: np.linalg.norm((V_ - A(-3.0, -2.5, 5.4)) / A(1.5, 2.0, .34), axis=1)
m.C = mix(m.C, hexf('c8756a'), stufe(2.2, 1, schramme(V)) * .5); m.C = mix(m.C, hexf('8e2f28'), stufe(1, .55, schramme(V) + .25 * rausch(V, 2.5, 3)) * .85)
russ = stufe(.05, .55, rausch(V, .8, 21)) * stufe(1, .2, np.linalg.norm((V - A(4.6, -2.0, -5.2)) / 2.0, axis=1)); m.C = mix(m.C, hexf('4b3a36'), russ * .6)
for _ in range(90):                                                                                                        # dezente Sommersprossen
    c_ = A(m.rng.uniform(-4.2, 4.2), 0, m.rng.uniform(-4.4, -1.8)); d = np.hypot(V[:, 0] - c_[0], V[:, 2] - c_[2]); m.C = mix(m.C, hexf('8a5540'), stufe(1, .4, d / m.rng.uniform(.07, .14)) * (V[:, 1] < 0) * .45)
teile = {'haut': (V, m.T, m.C, 'haut')}
# ---------------------------------------------------------------- Brauen: dünn, innen hochgezogen
teile['braue'] = (*masse(m, S[:, [0, 2]], [(.8,3.0),(1.6,3.9),(2.6,3.8),(3.8,3.1),(5.0,2.1),(5.6,1.3),(4.6,1.8),(3.4,2.4),(2.2,2.7),(1.2,2.6)], 0.20, (y < .5) & (z > .8) & (z < 5), (.95,-.3), '6b4a30', '9c7750', rund=.45, zahn=.16), 'braue')
for s in (1, -1): teile['auge%d' % s] = (*auge(AC, AR, s, iris=('6b4526', 'b88c55', '2a180c'), blick=(0, -.02), weiss='e6d8c8'), 'auge')
# ---------------------------------------------------------------- Haar: hohe Stirn, Kranz und eine gekämmte Strähne darüber
TOENE = ('7a5433', '452d1c', 'a87a4c', 'd4ad72'); mitte = A(0, 4.5, 3.0)
th = np.degrees(np.arctan2(np.abs(X), -(Y - 4.5)))
linie = np.interp(th, [0, 25, 45, 62, 80, 92, 115, 140, 180], [7.6, 8.4, 8.8, 4.0, -.5, 2.6, -1.5, -4.5, -6])
kv, kt = f.netz(smax(schaedelfeld - .45, (linie - Z) * .8, .25), 8)
az = np.arctan2(kv[:, 0], -(kv[:, 1] - 4)); rr = np.hypot(kv[:, 1] - 5, kv[:, 2] + 13)
kc = haarfarbe(np.clip((kv[:, 1] + 3) / 12, 0, 1), az * 3 + kv[:, 2] * .12, 3., TOENE, .55)
grau = stufe(4.8, 6, np.abs(kv[:, 0])) * stufe(5, 1, kv[:, 2]) * stufe(9, 4, kv[:, 1]); kc = mix(kc, hexf('9a9087'), grau * stufe(-.2, .3, rausch(np.c_[rr * 9, kv[:, 1] * 2, 0 * rr], 1., 4)) * .7)
teile['kappe'] = (kv, kt, kc, 'haar')
def p(name, pts, br, dick, saat, **kw): teile[name] = (*partie([A(*q) for q in pts], mitte, br, dick, saat, TOENE, **kw), 'haar')
p('h1', [(2.8,1.6,6.0),(4.9,.6,7.2),(3.4,-1.4,9.9),(0,-1.7,10.7),(-3.6,-.8,10.0),(-6.4,1.6,7.0)], 1.9, 1.1, 1)
p('h2', [(2.8,3.2,6.8),(4.9,2.4,8.0),(3,1.4,11.0),(-1,1.6,11.6),(-4.8,3,10.0),(-7.2,5,6.0)], 2.2, 1.2, 2)
p('h3', [(2.0,5,7.2),(3.9,4.8,9.4),(1.5,5,11.8),(-2.5,6,11.4),(-5.6,8,8.4),(-6.4,10,4)], 2.6, 1.2, 3)
p('h4', [(1.5,6,7.0),(3.0,7,9.4),(2,10,10.2),(0,12.8,7),(-.5,13.6,2),(-.4,12.6,-2)], 2.8, 1.0, 4)
p('s1', [(2.6,-2.2,9.6),(.6,-3.0,9.4),(-1.0,-3.4,7.9),(-1.2,-3.3,6.6)], .42, .24, 5, spitze=1.3)
p('s2', [(.5,6,10.2),(.2,7,12.6),(-1.0,8.6,13.4),(-2.2,9.6,12.6)], .6, .35, 6, spitze=1.3)
p('t1', [(6.2,2.0,5.0),(7.3,3.2,3.6),(7.4,5.4,3.4),(7.0,7.6,2.0)], 1.0, .6, 7)
p('t2', [(-6.2,2.0,5.0),(-7.3,3.2,3.6),(-7.4,5.4,3.4),(-7.0,7.6,2.0)], 1.0, .6, 8)
# ---------------------------------------------------------------- Brille: rund, verrutscht
def rohr(pts, r, farbe='332a28', zu=False):
    C = F.kurve(pts, 120); n, q = len(C), 14; t = norm(np.gradient(C, axis=0)); a = norm(np.cross(t, A(.3, .5, .8))); b = np.cross(t, a); ph = 2 * np.pi * np.arange(q) / q
    P = (C[:, None] + r * (np.cos(ph)[None, :, None] * a[:, None] + np.sin(ph)[None, :, None] * b[:, None])).reshape(-1, 3); I = np.arange(n * q).reshape(n, q); J = np.roll(I, -1, 1)
    s = np.stack([I[:-1], J[:-1], J[1:], I[1:]], -1).reshape(-1, 4); tr = np.r_[s[:, [0, 1, 2]], s[:, [0, 2, 3]]]
    return P, tr, np.tile(hexf(farbe), (len(P), 1))
def schief(q): w = np.radians(5); x_, y_, z_ = q; return A(x_ * np.cos(w) - (z_ + .5) * np.sin(w), y_, x_ * np.sin(w) + (z_ + .5) * np.cos(w) - .75)
teilchen = [[schief((s * 3.15 + 2.3 * np.cos(a), -4.25 + .25 * np.cos(a) ** 2 * (s * np.cos(a) > 0), 2.05 * np.sin(a))) for a in np.linspace(0, 2 * np.pi, 40)] for s in (1, -1)]
teilchen += [[schief(q) for q in ((-.9,-4.3,.6),(0,-4.6,1.1),(.9,-4.3,.6))]]
teilchen += [[schief((s * a, b, c_)) for a, b, c_ in ((5.4,-4.0,.4),(7.0,-1.6,.5),(8.1,3.5,1.0),(8.3,6.0,.4),(8.0,7.0,-1.2))] for s in (1, -1)]
for i, q in enumerate(teilchen): teile['brille%d' % i] = (*rohr(q, .20 if i < 2 else .17), 'auge')
# ---------------------------------------------------------------- Hemdkragen, Strickjacke
def ring(ph, stufen, fn): return np.stack([fn(s, ph) for s in np.linspace(0, 1, stufen)])
ph = np.radians(np.linspace(22, 338, 180))
teile['kragen'] = (*stoff(ring(ph, 30, lambda s, p_: np.c_[(6.4 + 2.4 * s) * np.sin(p_), 6.4 - (7.3 + 2.4 * s) * np.cos(p_), -13.0 - 2.6 * (np.cos(p_) * .5 + .5) + 1.6 * np.sin(s * np.pi * .9) - 2.2 * s ** 2]), .35, 1, 'ddd5c4', 'f4eee0', 'a89c88'), 'stoff')
ph = np.linspace(0, 2 * np.pi, 160)
teile['jacke'] = (*stoff(ring(ph, 50, lambda s, p_: np.c_[(8.1 + 10.5 * s ** .7) * np.sin(p_), 6.5 - (7.9 + 4.2 * s ** .8) * np.cos(p_), -15.2 - 2.6 * (np.cos(p_) * .5 + .5) - 9 * s ** 1.9 + .2 * np.sin(p_ * 7 + s * 5) * s + .8 * np.exp(-((s - .06) / .07) ** 2)]), .6, 2, '3f5a47', '6f8a68', '22332a'), 'stoff')
from person_teile import formen
teile = formen('levin', teile)
ANS = {'vorn': 0, 'schraeg': 35, 'seite': 90}
zeige(teile, {n + '-grau': g for n, g in ANS.items()}, o, ton=True)
if not GRAU: zeige(teile, ANS, o, proben=24)
print('Dreiecke', sum(len(q[1]) for q in teile.values()))
