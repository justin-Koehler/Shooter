"""Nora, die Kioskbesitzerin, im gemalten Stil.  python3 person_nora.py ausgabeordner [grau]
Aussehen ist unser Vorschlag: Mitte 30, herzförmiges Gesicht, große dunkle Augen, Stupsnase, dunkle Locken mit senffarbenem Tuch."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from person_teile import *

o = sys.argv[1]; os.makedirs(o, exist_ok=True)
f = Form(schritt=.11); k = f.koerper; X, Y, Z = f.X, f.Y, f.Z
# runde Stirn, hohe Wangen, spitzes kleines Kinn, schmaler Hals
f.dazu(k([(0,-2.5,4),(3,-2.4,4),(5.4,-1.3,3.4),(0,-1.9,7),(3,-1.6,7),(0,1,10),(3.6,2,9.7),(6,2,7),(6.7,5,3),(6.4,7,7),(5.8,10,2),(0,12.6,3),(3.8,11.6,5),(0,9,10.4),(4,8,9.4),(4.6,9,-2),(0,9,-3),(6.1,.9,1.6),(5.5,.6,-1)], 1.3, True))
f.dazu(k([(0,-2.2,3),(4.6,-1.6,2.6),(6.0,.8,0),(5.8,2.6,-2.6),(0,-2.3,-2),(3.4,-1.9,-3),(4.8,.4,-6),(2.8,-1.2,-9),(0,-2,-9),(1.4,-2.1,-9.8),(0,-2.2,-10.0),(4,4,-6),(0,4,-8)], .7, True), .7)
f.dazu(k([(2.4,-2.2,-2),(4.4,-1.9,-2.2),(5.7,-.2,-2.2),(4.2,-1.8,-4.6),(2.6,-2.1,-4),(5,2,-3)], .9), 1.0)                     # hohe Wangen
f.dazu(k([(0,-2.9,-9.2),(1.3,-2.7,-9.4),(0,-3.0,-10.2),(1.1,-2.6,-10.2),(2.8,0,-9.0),(0,0,-10.4)], .5, True), 1.0)                 # Kinnspitze
f.dazu(k([(4.0,-.8,1.4),(5.9,.8,2),(6.1,2.4,0),(5.8,2.4,-2.4),(4.6,-.6,-2.4),(4,3,0)], .7), .8)
f.dazu(f.kugel((4.4,3.6,-3.0), 1.8), 1.0)
f.dazu(k([(0,.6,-8),(2.8,2,-8),(3.8,5,-6),(3.6,8,-2),(0,9.4,-2),(0,1.4,-22),(3.6,2.8,-22),(4.6,7,-22),(0,11,-22)], .7, True), 1.3)
f.dazu(k([(0,-2.3,2),(0,-2.3,3.6),(2,-2.7,2.4),(2,-2.5,3.7),(4.6,-2.2,2.2),(4.4,-2.2,3.4),(5.6,-.8,1.6),(0,0,2),(3,0,3)], .7, True), 1.0)
f.dazu(k([(2.0,-1.9,-3.6),(4.7,-.4,-3.8),(5.2,1.5,-5),(4.2,-.6,-7.6),(2.0,-2.0,-8.0),(3,2,-6)], 1.0), 1.2)
schaedel = f.f.copy()
AC, AR = A(2.95, -.2, -.1), 1.7
f.weg(f.kugel((2.95,-3.0,-.05), 2.0), .7); lider(f, AC, AR, .68, .66, schraeg=.16, sack=False)
# Stupsnase
nase = smin(k([(0,-2.6,.8),(.35,-2.5,.8),(0,-3.2,-1.8),(.45,-3.0,-1.8),(0,-4.0,-3.7),(.5,-3.7,-3.7),(.9,-2,-4),(0,-2,.5)], .25, True), f.kugel((0,-3.9,-3.9), .82), .7)
nase = smin(nase, f.kugel((.72,-3.15,-4.2), .5), .55); nase = smin(nase, f.kugel((-.72,-3.15,-4.2), .5), .55)
f.dazu(nase, .55).weg(f.kugel((.5,-3.6,-4.85), .26), .18)
# volle Lippen, leichtes Lächeln
f.dazu(k([(0,-3,-6),(1.8,-2.7,-6.4),(2.7,-1.8,-7.4),(0,-3.0,-7.6),(1.4,-2.6,-8.6),(0,0,-6.6),(2.8,0,-7.4)], .6, True), .8)
f.dazu(k([(0,-3.3,-6.75),(.45,-3.45,-6.55),(1.0,-3.3,-6.6),(2.4,-2.3,-7.0),(0,-3.0,-6.2),(0,-2.4,-7.2),(2.2,-2.0,-6.8)], .12, True), .25)
f.dazu(k([(0,-3.45,-7.9),(1.1,-3.2,-7.85),(2.2,-2.4,-7.25),(0,-2.9,-8.6),(0,-2.3,-7.5),(1.4,-2.4,-8.3)], .25, True), .25)
zm = -7.38 + .075 * X ** 2
f.weg(np.maximum(np.abs(Z - zm) - .09, np.maximum(X - 2.35, Y + 2.4)), .05)
ohr = k([(5.9,3.2,.9),(7.0,4.4,1.3),(7.2,5.8,.4),(6.9,5.6,-1.6),(6.2,4.4,-3.0),(5.6,3.2,-2.9),(5.5,3,-1),(5.6,4.4,.6)], .35)
f.dazu(smax(ohr, -f.kugel((7.3,4.0,-.4), 1.0), .2), .3)
V, T = f.netz(); m = Malen(V, T, saat=31); S = m.S; x, y, z = S.T
fleck = haut(m, ('a96f50', 'b37b5a', 'ab5c4c', 'a05a48', '84504a', 'a2604a'), lippen='8e3f44', augen=(2.95,-.1), nase=(-4.0,-4.0), mund=-7.38)
for _ in range(70):                                                                                                        # Sommersprossen
    c = A(m.rng.uniform(-4.4, 4.4), 0, m.rng.uniform(-4.6, -2.2)); d = np.hypot(V[:, 0] - c[0], V[:, 2] - c[2]); m.C = mix(m.C, hexf('6f3f30'), stufe(1, .4, d / m.rng.uniform(.07, .13)) * (V[:, 1] < 0) * .5)
lidkanten(m, AC, AR, .68, .66, schraeg=.16, oben=('2a1512', .17, .95), unten=('6e3a34', .08, .55))
m.linie([(1.2,-2.9,2.5),(3,-3.0,3.1),(4.6,-2.3,2.6)], .14, '7a4636', .35)
teile = {'haut': (V, m.T, m.C, 'haut')}
teile['braue'] = (*masse(m, S[:, [0, 2]], [(.9,2.2),(1.4,2.8),(2.8,3.45),(4.2,3.3),(5.4,2.4),(5.4,2.2),(4.2,2.75),(2.8,2.9),(1.6,2.45),(1.0,2.0)], 0.13, (y < .5) & (z > 1) & (z < 4.6), (.97,.2), '241510', '4a2e22', rund=.3, zahn=.08), 'braue')
for s in (1, -1):
    teile['auge%d' % s] = (*auge(AC, AR, s, iris=('4a2a16', '8f5a30', '1c0e06'), blick=(0, 0), weiss='e4d4c6'), 'auge')
    for i, (u, l) in enumerate(((.45, .5), (.66, .65), (.85, .7))):                                                          # Wimpern
        p0 = A(AC[0] + u * (AR + .25), AC[1] - AR - .28 + .9 * u * u, AC[2] + .68 * np.sqrt(1 - u * u) + .16 * u)
        teile['wimper%d%d' % (s, i)] = (*rohr([p0 * [s, 1, 1], (p0 + [l * .7, -.25, l * .35]) * [s, 1, 1], (p0 + [l * 1.1, -.2, l]) * [s, 1, 1]], .12, '1d0f0c', n=24, duenn=True), 'braue')
    teile['ring%d' % s] = (*rohr([(s * 6.5 + .2 * s * np.sin(a), 3.6 + 1.15 * np.sin(a), -4.0 - 1.15 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 30)], .17, 'd8a23c'), 'auge')
# dunkle Locken: Kappe, große Kringel, Dutt oben, senffarbenes Tuch
TOENE = ('33201a', '180e0b', '583526', '8a583a'); mitte = A(0, 4.5, 2.5)
th = np.degrees(np.arctan2(np.abs(X), -(Y - 4.5))); linie = np.interp(th, [0, 30, 50, 66, 82, 100, 120, 150, 180], [6.6, 6.4, 5.2, 2.2, .8, 1.8, -4, -7, -8])
kv, kt = f.netz(smax(schaedel - .8, (linie - Z) * .8, .3), 8); az = np.arctan2(kv[:, 0], -(kv[:, 1] - 4))
teile['kappe'] = (kv, kt, haarfarbe(np.clip((kv[:, 1] + 3) / 12, 0, 1), az * 6 + kv[:, 2] * .5, 2., TOENE, .5), 'haar')
rng = np.random.default_rng(8)
def locke(name, c, out, r, dreh, dick, lang=1.7):
    """Ein Kringel, der an c ansetzt und sich um seine Fallrichtung windet."""
    c = A(*c); n_ = norm(A(*out)); ab = norm(A(0, 0, -1) + n_ * .25); a = norm(np.cross(ab, n_)); b = np.cross(ab, a)
    pts = [c + ab * lang * r * t * 1.6 + n_ * r * .5 * np.sin(t * np.pi) + (a * np.cos(dreh + t * 7) + b * np.sin(dreh + t * 7)) * r * .75 * min(1, t * 2.2) for t in np.linspace(0, 1, 14)]
    teile[name] = (*partie(pts, c - n_ * 6, dick, dick * .85, int(rng.integers(90)), TOENE, spitze=2.4, rillen=1.6), 'haar')
i = 0
for h, n, rad in ((7.6, 9, 1.0), (4.4, 11, 1.0), (1.0, 10, 1.0), (-2.6, 9, .95), (-5.4, 7, .85)):                              # Ringe von Locken um den Kopf
    for p in np.linspace(62 if h > 6 else 80 if h > 0 else 96, 298 if h > 6 else 280 if h > 0 else 264, n):
        p_ = np.radians(p + rng.uniform(-7, 7)); rx = 7.3 if h > -3 else 6.0; ry = 8.6 if h > -3 else 7.2
        locke('l%d' % i, (rx * np.sin(p_), 4.8 - ry * np.cos(p_), h + rng.uniform(-.7, .7)), (np.sin(p_), -np.cos(p_), .15), 1.35 * rad * rng.uniform(.85, 1.2), rng.uniform(0, 6), 1.05 * rng.uniform(.85, 1.2)); i += 1
for s, lg in ((1, 2.6), (-1, 2.2)): locke('v%d' % s, (s * 5.6, -.9, 6.0), (s * .7, -.7, 0), 1.05, 1.0 * s, .6, lg)            # zwei Strähnen ins Gesicht
for j in range(16):                                                                                                        # Dutt
    a = rng.uniform(0, 2 * np.pi); h = rng.uniform(.1, 1); c = A(3.2 * np.cos(a) * (1.2 - h), 8.0 + 2.6 * np.sin(a) * (1.2 - h), 9.6 + 2.6 * h)
    teile['d%d' % j] = (*partie([c, c + [2.0 * np.cos(a + 1.3), 2.0 * np.sin(a + 1.3), 1.3], c + [2.4 * np.cos(a + 2.7), 2.4 * np.sin(a + 2.7), .2], c + [1.4 * np.cos(a + 4), 1.4 * np.sin(a + 4), -.9]], A(0, 8, 9), 1.5, 1.1, j, TOENE, spitze=2.4), 'haar')
ph = np.linspace(np.pi, 3 * np.pi, 200)
def tuch(s, p):
    vorn = (1 + np.cos(p)) / 2; h = 5.6 + 2.0 * vorn - .6 * (1 - vorn) + 2.2 * s; r = 1 - .24 * s ** 1.5
    return np.c_[7.45 * r * np.sin(p), 4.9 - (8.2 + .3 * vorn) * r * np.cos(p), h + .18 * np.sin(p * 11 + s * 7)]
v, t, c = stoff(np.stack([tuch(s, ph) for s in np.linspace(0, 1, 26)]), .55, 3, 'c9922f', 'eab955', '8a5f1d')
c = mix(c, hexf('efe2bd'), stufe(.55, .8, np.sin(np.arctan2(v[:, 0], -(v[:, 1] - 4.9)) * 26) * np.sin(v[:, 2] * 3.4)) * .8); teile['tuch'] = (v, t, c, 'stoff')
# Strickpullover mit Rollrand und Schürzenträger
def ring(ph, n, fn): return np.stack([fn(s, ph) for s in np.linspace(0, 1, n)])
def roll(s, p):
    a = s * 2 * np.pi * .92; r = 5.0 + .9 * np.cos(a)
    return np.c_[r * np.sin(p), 5.6 - (r + .2) * np.cos(p), -13.6 - 1.6 * (np.cos(p) * .5 + .5) + .9 * np.sin(a) + .1 * np.sin(p * 46)]
teile['kragen'] = (*stoff(ring(ph, 24, roll), .4, 1, 'b0553a', 'c97055', '7a3526'), 'stoff')
def pulli(s, p): return np.c_[(5.2 + 11.5 * s ** .6) * np.sin(p), 5.8 - (5.4 + 5.0 * s ** .8) * np.cos(p), -14.6 - 1.6 * (np.cos(p) * .5 + .5) - 10 * s ** 1.8 + .12 * np.sin(p * 60) * s]
teile['pulli'] = (*stoff(ring(ph, 60, pulli), .5, 2, 'b35a3e', 'b35a3e', '8a3f2c'), 'stoff')
for s in (1, -1): teile['traeger%d' % s] = (*rohr([pulli(t_, np.array([s * (.75 - .2 * t_)]))[0] + [0, -.55, .35] for t_ in np.linspace(.12, .95, 10)], .6, '2f4a52'), 'stoff')
teile = formen('nora', teile)
bilder(teile, o, 'NORA, die Kioskbesitzerin: bemalt', 'grau' in sys.argv)
